"""Exercise the actual WSGI app, always using an isolated temporary database."""
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from api import hub


class Portal(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        config = patch.multiple(hub, DB=str(Path(tmp.name)/'tests.sqlite3'), URL='', CLOUD=False,
                                PASSWORD='temporary-test-value')
        config.start()
        self.addCleanup(config.stop)
        self.cookie = ''

    def request(self, data=None, query='catalog', status=200, guest=False):
        body = json.dumps(data).encode() if data else b''
        env = {'REQUEST_METHOD':'POST' if data else 'GET', 'QUERY_STRING':'op='+query,
               'CONTENT_LENGTH':str(len(body)), 'CONTENT_TYPE':'application/json',
               'HTTP_X_ND_HUB':'1', 'HTTP_COOKIE':'' if guest else self.cookie,
               'wsgi.input':io.BytesIO(body)}
        def response(code, headers):
            self.assertEqual(int(code.split()[0]),status)
            for name,value in headers:
                if name=='Set-Cookie':
                    self.assertIn('HttpOnly',value)
                    self.cookie=value.split(';')[0]
        result=b''.join(hub.app(env,response))
        return json.loads(result) if not result.startswith(b'\xff\xd8') else result

    def login(self):
        self.request({'op':'login','password':hub.PASSWORD})

    def test_bank(self):
        q = self.request(query='questions')['questions'][0]
        payload = dict(op='save',category='questions',item=q,revision=0,id=q['id'])
        self.request(payload,status=401)
        self.login()
        self.request(dict(payload,item=dict(q,options=['a','a','b','c'])),status=400)
        self.request(dict(payload,item=dict(q,answer=4)),status=400)
        self.request(dict(payload,item=dict(q,question='Updated question')))
        self.assertEqual(self.request(query='questions',guest=True)['questions'][0]['question'],'Updated question')
        self.request(payload,status=409)
        self.request(dict(payload,op='delete',revision=1))
        after=self.request(query='questions',guest=True)['questions']
        self.assertEqual(len(after),137)
        self.assertTrue(all(v['id']!=q['id'] for v in after))
        self.request({'op':'logout'})
        self.request(payload,status=401)

    def test_class_settings(self):
        self.login()
        self.request(dict(op='save',category='settings',code='Class-42',zoomUrl='https://zoom.us',revision=0))
        public=self.request(guest=True)
        self.assertTrue(public['codeRequired'])
        self.assertNotIn('privateCode',public)
        self.request(dict(op='register',code='other'),status=403,guest=True)
        self.request(dict(op='register',code='class-42'),guest=True)

    def test_video(self):
        vid='aqz-KE-bpKQ'
        for link in ['youtu.be/','youtube.com/watch?v=','www.youtube.com/shorts/','m.youtube.com/live/','www.youtube-nocookie.com/embed/']:
            self.assertEqual(hub.video_id('https://'+link+vid),vid)
        with self.assertRaises(hub.Error):
            hub.video_id('https://example.com/watch?v='+vid)

    def test_image_post(self):
        self.login()
        photo=(hub.ROOT/'public/images/intro.jpg').read_bytes()
        post={'caption':'සිංහල','date':'01 Jan','imageData':hub.base64.b64encode(photo).decode()}
        res=self.request(dict(op='save',category='posts',item=post,revision=0))
        item=res['posts'][0]
        self.assertNotIn('imageData',item)
        query='image&id='+item['image']
        self.assertEqual(self.request(query=query,guest=True),photo)
        self.request(dict(op='delete',category='posts',id=item['id'],revision=1))
        self.request(query=query,guest=True,status=404)


if __name__=='__main__':
    unittest.main()

