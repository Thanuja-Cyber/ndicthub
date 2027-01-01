"""ND ICT HUB. WSGI endpoint shared by the local server and Vercel."""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from contextlib import closing
from http import HTTPStatus
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import parse_qs, urlsplit, urlencode
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
CLOUD = bool(os.getenv('VERCEL'))
def redis_settings():
    # Accept direct Upstash and Vercel Marketplace connections as complete pairs.
    # Never send the token of one database to the URL of a different database.
    problem = ''
    for prefix in ('UPSTASH_REDIS_REST', 'KV_REST_API', 'STORAGE_KV_REST_API'):
        url = os.getenv(prefix + '_URL', '').strip().rstrip('/')
        token = os.getenv(prefix + '_TOKEN', '').strip()
        if not url and not token:
            continue
        if not url:
            problem = problem or f'Missing {prefix}_URL. Connect Upstash Redis and redeploy.'
            continue
        try:
            endpoint = urlsplit(url)
            valid = (endpoint.scheme == 'https' and endpoint.hostname and not endpoint.username
                     and not endpoint.password and not endpoint.query and not endpoint.fragment
                     and not any(c.isspace() for c in url))
        except ValueError:
            valid = False
        if not valid:
            problem = problem or f'Use the HTTPS REST endpoint for {prefix}_URL and redeploy.'
            continue
        if not token:
            problem = problem or f'Missing {prefix}_TOKEN. Use the read/write REST token and redeploy.'
            continue
        return url, token, ''
    return '', '', problem


URL, TOKEN, REDIS_CONFIG_ERROR = redis_settings()
PREFIX = os.getenv('ND_NAMESPACE', 'ndict') + ':'
DB = os.getenv('ND_DB', str(ROOT / 'nd-hub.sqlite3'))
PASSWORD = os.getenv('ND_ADMIN_PASSWORD', '')
# The installation password is stored as a salted verifier. A server setting takes precedence.
ADMIN_SALT = bytes.fromhex('1fe1bb7f4f976a6d4746a051b3566f7f')
ADMIN_VERIFIER = bytes.fromhex('ca4b1c3622ed82e6aa11a8a830795a281ab4a738342e6fc2065ec3e32f2ed23b')
ADMIN_ITERATIONS = 600000
SESSION_PREFIX = 'session:' + ADMIN_SALT.hex() + ':'
SESSION = 3600
LIMIT = 2000000
GRADES = ['Grade 10', 'Grade 11', 'Both']
CATEGORIES = ('questions', 'lessons', 'posts', 'papers', 'recordings', 'announcements')
def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))

class Error(Exception):
    def __init__(self, message, code=400):
        super().__init__(message)
        self.code = code

def redis(*command):
    if REDIS_CONFIG_ERROR:
        raise Error(REDIS_CONFIG_ERROR, 503)
    if not URL or not TOKEN:
        raise Error('Connect Upstash Redis to this Vercel project for the current environment, then redeploy.', 503)
    req = Request(URL, encode([str(v) for v in command]).encode(),
                  {'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json'})
    try:
        with urlopen(req, timeout=7) as resp:
            result = json.load(resp)
    except HTTPError as exc:
        if exc.code in (401, 403):
            raise Error('Upstash denied access. Check the REST URL and read/write token, then redeploy.', 503) from None
        if exc.code == 429:
            raise Error('Upstash request limit reached. Please try again later.', 503) from None
        raise Error('Upstash request failed. Check the Redis connection.', 503) from None
    except (OSError, ValueError):
        raise Error('Could not reach Upstash Redis. Check the HTTPS REST endpoint.', 503) from None
    if 'error' in result or 'result' not in result:
        raise Error('Redis command failed. Check that your REST token allows writes and EVAL.', 503)
    return result['result']

def storage(key, value=None, ttl=0, expected=None, delete=False, count=False):
    """Atomic revision check. Each group has its own revision."""
    key = PREFIX + key
    if CLOUD or URL or REDIS_CONFIG_ERROR:
        if delete:
            return redis('DEL', key)
        if count:
            return redis('EVAL', "local n=redis.call('incr',KEYS[1]); if n==1 then redis.call('expire',KEYS[1],300) end; return n", 1, key)
        if value is None:
            return redis('GET', key)
        if expected is None:
            return redis('SET', key, value, *(['EX', ttl] if ttl else []))
        script = """local s=redis.call('GET',KEYS[1])
        local v=0
        if s then v=cjson.decode(s).revision end
        if v~=tonumber(ARGV[1]) then return 0 end
        redis.call('SET',KEYS[1],ARGV[2]); return 1"""
        return redis('EVAL', script, 1, key, expected, value)
    with closing(sqlite3.connect(DB,timeout=10)) as db, db:
        db.execute('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT,expires INTEGER)')
        now = int(time.time())
        if value is not None or delete or count:
            db.execute('BEGIN IMMEDIATE')
            db.execute('DELETE FROM kv WHERE expires>0 AND expires<=?', (now,))
        if delete:
            db.execute('DELETE FROM kv WHERE k=?', (key,))
            return
        row = db.execute('SELECT v FROM kv WHERE k=? AND (expires=0 OR expires>?)', (key,now)).fetchone()
        if count:
            value, ttl = str(int(row[0]) + 1 if row else 1), 300
        if value is None:
            return row[0] if row else None
        if expected is not None and (json.loads(row[0])['revision'] if row else 0) != expected:
            return False
        db.execute('INSERT OR REPLACE INTO kv VALUES(?,?,?)', (key,value,now+ttl if ttl else 0))
        return int(value) if count else True

def read_group(name):
    s = storage(name)
    return json.loads(s or (ROOT / 'public' / 'data' / (name+'.json')).read_text(encoding='utf-8'))

def field(data, name, limit=300, optional=False, choices=None):
    value = data.get(name, '')
    if not isinstance(value, str) or len(value)>limit or (not optional and not value.strip()) or (choices and value not in choices):
        raise Error('Check field – '+name)
    return value.strip()

def link(data,key,optional=False):
    url = field(data,key,2048,optional)
    if url:
        try:
            parsed = urlsplit(url)
            if parsed.scheme!='https' or not parsed.hostname or parsed.username or any(c.isspace() or c=='\\' for c in url):
                raise ValueError
        except ValueError:
            raise Error('Enter a valid HTTPS link.')
    return url

def video_id(url):
    try:
        p = urlsplit(url)
        parts = p.path.strip('/').split('/')
        if p.scheme not in ('https','http'):
            raise ValueError
        if p.hostname in ('youtu.be','www.youtu.be'):
            vid = parts[0]
        elif p.hostname in ('youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com'):
            vid = parse_qs(p.query).get('v',[''])[0] if parts[0]=='watch' else parts[1] if parts[0] in ('embed','live','shorts') else ''
        else:
            raise ValueError
        if re.fullmatch(r'[a-zA-Z0-9_-]{11}',vid):
            return vid
    except (ValueError,IndexError):
        pass
    raise Error('Enter a YouTube video link.')

def metadata(vid):
    url = 'https://www.youtube.com/watch?v='+vid
    endpoint = 'https://www.youtube.com/oembed?'+urlencode({'url':url,'format':'json'})
    try:
        with urlopen(Request(endpoint,headers={'User-Agent':'NDICTHub/2.0'}), timeout=10) as resp:
            info = json.loads(resp.read(65536))
        return {'title':info['title'], 'channel':info.get('author_name',''), 'url':url, 'videoId':vid}
    except Exception:
        raise Error('YouTube details unavailable. Enter the title manually.', 502)

def thumbnail(vid):
    # Fixed provider path and a validated YouTube ID. No arbitrary URL fetching.
    if not re.fullmatch('[a-zA-Z0-9_-]{11}',vid):
        raise Error('Invalid video ID.')
    key='thumbnail:'+vid
    cached=storage(key)
    if cached:
        return base64.b64decode(cached)
    if not storage('preview:'+vid) and not any(v.get('videoId')==vid for v in read_group('catalog')['recordings']):
        raise Error('Unknown video.',404)
    try:
        with urlopen('https://i.ytimg.com/vi/'+vid+'/mqdefault.jpg',timeout=10) as resp:
            img=resp.read(256001)
        if not img.startswith(b'\xff\xd8\xff') or len(img)>256000:
            raise ValueError
        storage(key,base64.b64encode(img).decode(),ttl=86400)
        return img
    except Exception:
        raise Error('Thumbnail unavailable.',502)

def validate(category, item, old=None):
    if not isinstance(item,dict):
        raise Error('Invalid item.')
    out = {'id':old['id'] if old else secrets.token_hex(12)}
    def take(*keys, limit=300, optional=False):
        for key in keys:
            out[key] = field(item,key,limit,optional)
    if category in ('lessons','questions','papers','recordings'):
        out['grade'] = field(item,'grade',choices=GRADES)
    if category in ('lessons','papers','recordings','announcements'):
        take('title')
    if category in ('posts','recordings','announcements'):
        take('date',limit=60)
    if category=='questions':
        take('topic',limit=100)
        take('question',limit=3000)
        take('explanation',limit=3000,optional=True)
        out['type'] = field(item,'type',choices=('tf','mcq'))
        out['source'] = old['source'] if old else 'teacher'
        n = 2 if out['type']=='tf' else 4
        opts = item.get('options')
        ans = item.get('answer')
        if not isinstance(opts,list) or len(opts)!=n or not all(isinstance(x,str) and 0<len(x.strip())<=800 for x in opts):
            raise Error('Complete all answer choices.')
        opts = [x.strip() for x in opts]
        if len(set(opts))!=n or type(ans)!=int or not 0<=ans<n:
            raise Error('Use distinct options and choose the correct answer.')
        out.update(options=opts,answer=ans)
        if old and old.get('en') and all(out[k]==old[k] for k in ('question','explanation','options','answer')):
            out['en'] = old['en']
        if old and old.get('id','').startswith('gate-') and old['question']!=out['question']:
            out['edited'] = True
        if old and old.get('edited'):
            out['edited'] = True
    elif category=='recordings':
        vid = video_id(field(item,'url',2048))
        out.update(videoId=vid,url='https://www.youtube.com/watch?v='+vid)
        take('channel',optional=True)
    elif category=='lessons':
        take('unit','si')
        take('summary',limit=3000)
        out['videoUrl']=link(item,'videoUrl',True)
    elif category=='papers':
        take('category','duration')
        out['topic']=field(item,'topic',choices=('all','numbers','logic','hardware','programming','teacher'))
        out['videoUrl']=link(item,'videoUrl',True)
        out['paperUrl']=link(item,'paperUrl',True)
    elif category=='announcements':
        take('body',limit=3000)
    elif category=='posts':
        take('caption',limit=3000)
        if old:
            out['image']=old['image']
        if item.get('imageData'):
            raw=field(item,'imageData',850000)
            try:
                img=base64.b64decode(raw,validate=True)
            except ValueError:
                raise Error('Invalid image.')
            if not img.startswith(b'\xff\xd8\xff') or len(img)>600000:
                raise Error('Choose a smaller JPEG image.')
            out['image']=secrets.token_hex(16)
            storage('photo:'+out['image'],raw)
        if not out.get('image'):
            raise Error('Choose an image.')
    return out

def update(data):
    op=data['op']
    cat=field(data,'category',choices=(*CATEGORIES,'settings'))
    group='questions' if cat=='questions' else 'catalog'
    obj=read_group(group)
    revision=obj['revision']
    conflict=Error('The list changed. Reopen Admin and try again.',409)
    if revision!=data.get('revision'):
        raise conflict
    old=None
    row={}
    if cat=='settings' and op=='save':
        obj['zoomUrl']=link(data,'zoomUrl')
        if data.get('clearCode'):
            obj.pop('privateCode',None)
        elif data.get('code'):
            obj['privateCode']=field(data,'code',80).upper()
        obj['codeRequired']=bool(obj.get('privateCode'))
    elif cat=='questions' and op=='import':
        rows=data.get('items')
        if not isinstance(rows,list) or not 1<=len(rows)<=500:
            raise Error('Import 1 to 500 questions.')
        seen={q['question'] for q in obj[cat]}
        added=[]
        for q in rows:
            v=validate(cat,q)
            if v['question'] not in seen:
                seen.add(v['question'])
                added.append(v)
        obj[cat]=added+obj[cat]
    elif cat!='settings' and op in ('save','delete'):
        key=field(data,'id',60,True)
        old=next((x for x in obj[cat] if x['id']==key),None)
        if (key or op=='delete') and not old:
            raise conflict
        if op=='delete':
            obj[cat].remove(old)
        else:
            row=validate(cat,data.get('item'),old)
            if old:
                obj[cat][obj[cat].index(old)]=row
            else:
                obj[cat].insert(0,row)
    else:
        raise Error('Unknown operation.')
    obj['revision']+=1
    payload=encode(obj)
    if len(payload.encode())>LIMIT or not storage(group,payload,expected=revision):
        if row.get('image') and row['image']!=(old or {}).get('image'):
            storage('photo:'+row['image'],delete=True)
        if len(payload.encode())>LIMIT:
            raise Error('Collection size limit reached.')
        raise conflict
    if old and old.get('image') and old['image']!=row.get('image'):
        storage('photo:'+old['image'],delete=True)
    obj.pop('privateCode',None)
    return obj

def dispatch(env, extra):
    query = parse_qs(env.get('QUERY_STRING',''))
    if env['REQUEST_METHOD']=='GET':
        op=query.get('op',['catalog'])[0]
        if op=='thumbnail':
            return thumbnail(query.get('id',[''])[0])
        if op=='image':
            key=query.get('id',[''])[0]
            img=storage('photo:'+key) if re.fullmatch('[0-9a-f]{32}',key) else None
            if not img:
                raise Error('Image not found.',404)
            return base64.b64decode(img)
        if op not in ('catalog','questions'):
            raise Error('Unsupported request.')
        obj=read_group(op)
        obj.pop('privateCode',None)
        return obj
    if env['REQUEST_METHOD']!='POST' or env.get('HTTP_X_ND_HUB')!='1' or env.get('CONTENT_TYPE','').split(';')[0]!='application/json':
        raise Error('Invalid request.',403)
    if env.get('HTTP_SEC_FETCH_SITE','same-origin')!='same-origin':
        raise Error('Origin rejected.',403)
    size=int(env.get('CONTENT_LENGTH') or 0)
    if not 0<size<=LIMIT:
        raise Error('Invalid request size.',413)
    data=json.loads(env['wsgi.input'].read(size))
    if not isinstance(data,dict):
        raise Error('Invalid request.')
    op=field(data,'op')
    cookies=SimpleCookie(env.get('HTTP_COOKIE',''))
    sid=cookies['nd_admin'].value if 'nd_admin' in cookies else ''
    cookie='; HttpOnly; SameSite=Strict; Path=/api' + ('; Secure' if CLOUD or env.get('wsgi.url_scheme')=='https' else '')
    if op=='register':
        code=read_group('catalog').get('privateCode')
        if code and not hmac.compare_digest(code.encode(),field(data,'code',80,True).upper().encode()):
            raise Error('Incorrect class code.',403)
        return {'ok':True}
    if op=='login':
        if CLOUD and PASSWORD and len(PASSWORD)<12:
            raise Error('Set ND_ADMIN_PASSWORD (at least 12 characters) on the server.',503)
        ip=(env.get('HTTP_X_REAL_IP') if CLOUD else env.get('REMOTE_ADDR')) or 'local'
        rate='attempt:'+ip
        if storage(rate,count=True)>12:
            raise Error('Too many attempts. Try again in five minutes.',429)
        pwd=field(data,'password',512).encode()
        if PASSWORD:
            ok = hmac.compare_digest(PASSWORD.encode(), pwd)
        else:
            check = hashlib.pbkdf2_hmac('sha256', pwd, ADMIN_SALT, ADMIN_ITERATIONS)
            ok = hmac.compare_digest(check, ADMIN_VERIFIER)
        if not ok:
            raise Error('Incorrect admin code.',401)
        storage(rate,delete=True)
        sid=secrets.token_hex(32)
        storage(SESSION_PREFIX+sid,'1',ttl=SESSION)
        extra.append(('Set-Cookie','nd_admin='+sid+cookie+'; Max-Age='+str(SESSION)))
        return {'ok':True}
    if op=='logout':
        if re.fullmatch('[a-f0-9]{64}',sid):
            storage(SESSION_PREFIX+sid,delete=True)
        extra.append(('Set-Cookie','nd_admin='+cookie+'; Max-Age=0'))
        return {'ok':True}
    signed_in=bool(re.fullmatch('[a-f0-9]{64}',sid) and storage(SESSION_PREFIX+sid))
    if op=='session':
        return {'ok':signed_in}
    if not signed_in:
        raise Error('Sign in to Teacher Admin again.',401)
    if op=='video':
        video=metadata(video_id(field(data,'url',2048)))
        storage('preview:'+video['videoId'],'1',ttl=900)
        return video
    return update(data)

def app(environ,start_response):
    extra=[('X-Content-Type-Options','nosniff')]
    status=200
    try:
        result=dispatch(environ,extra)
    except Error as e:
        status,result=e.code,{'error':str(e)}
    except (ValueError,UnicodeError):
        status,result=400,{'error':'Invalid data.'}
    except Exception:
        status,result=503,{'error':'Storage unavailable. Check server settings.'}
    photo=isinstance(result,bytes)
    body=result if photo else encode(result).encode()
    extra.extend([('Content-Type','image/jpeg' if photo else 'application/json; charset=utf-8'),
                  ('Content-Length',str(len(body))),('Cache-Control','private, max-age=3600' if photo else 'no-store')])
    start_response(str(status)+' '+HTTPStatus(status).phrase,extra)
    return [body]
