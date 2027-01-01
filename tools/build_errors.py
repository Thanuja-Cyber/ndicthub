#!/usr/bin/env python3
"""Generates the self-contained error pages (404.html, 500.html ...) into the site root.
Edit the texts / scenes below, then run:  python3 tools/build_errors.py"""
import json, os, html
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(os.path.dirname(HERE),'public')
CSS = open(os.path.join(HERE, 'error.css'), encoding='utf8').read()
JS = open(os.path.join(HERE, 'error.js'), encoding='utf8').read()
R = 'style="stroke:#F43F5E"'

def node(x, w=44, extra=''):
    return (f'<rect class="s f" x="{x}" y="76" width="{w}" height="48" rx="8" {extra}/>'
            f'<path class="s d" d="M{x+10} 92h{w-20}M{x+10} 108h{w-20}"/>')
def pkt(path, dur='1.4s', fade=''):
    return (f'<circle r="4" style="fill:var(--a)"><animateMotion dur="{dur}" repeatCount="indefinite" path="{path}"/>{fade}</circle>')

S = {
'404': '''<circle class="s d" cx="120" cy="100" r="82"/><circle class="s d" cx="120" cy="100" r="54"/><circle class="s d" cx="120" cy="100" r="26"/>
<path class="s d" d="M38 100h164M120 18v164"/>
<g class="sp" style="transform-origin:120px 100px;animation-duration:3.2s"><path d="M120 100V18A82 82 0 0 1 178 42Z" style="fill:var(--a);opacity:.22"/><path class="s" d="M120 100V18"/></g>
<circle class="bl" cx="168" cy="64" r="4" style="fill:var(--a)"/><circle class="bl" cx="78" cy="132" r="3" style="fill:var(--a);animation-delay:.6s"/>
<text class="t" x="120" y="109" style="font-size:28px">?</text>''',
'403': '''<path class="s fl" d="M16 66h96M16 100h96M16 134h96"/>
<rect class="s f" x="118" y="34" width="14" height="132" rx="3"/><path class="s d" d="M118 66h14M118 100h14M118 134h14"/>
<path class="s bl" d="M104 58l10 16m0-16-10 16M104 126l10 16m0-16-10 16" '''+R+'''/>
<g class="sh" style="animation-duration:1.6s"><rect class="s f" x="152" y="92" width="52" height="42" rx="8"/><path class="s" d="M162 92V80a16 16 0 0 1 32 0v12"/><circle cx="178" cy="111" r="5" style="fill:var(--a)"/><path class="s" d="M178 114v8"/></g>''',
'401': '''<rect class="s f" x="66" y="28" width="108" height="144" rx="14"/><circle class="s" cx="120" cy="76" r="20"/><path class="s" d="M82 136a38 30 0 0 1 76 0"/><path class="s d" d="M90 156h60"/>
<path class="s sc" d="M58 0h124" style="stroke-width:3"/>
<g transform="translate(150 128)"><rect class="s" x="0" y="14" width="34" height="28" rx="6" style="fill:#0B1224"/><path class="s bl" d="M7 14V8a10 10 0 0 1 20 0" style="stroke:#F59E0B"/><circle cx="17" cy="28" r="3" style="fill:var(--a)"/></g>''',
'400': '''<g class="s f"><rect x="15" y="84" width="30" height="32" rx="5"/><rect x="51" y="84" width="30" height="32" rx="5"/><rect x="87" y="84" width="30" height="32" rx="5"/>
<rect class="sh" x="123" y="84" width="30" height="32" rx="5" '''+R+'''/><rect x="159" y="84" width="30" height="32" rx="5"/><rect x="195" y="84" width="30" height="32" rx="5"/></g>
<text class="t" x="30" y="105">48</text><text class="t" x="66" y="105">54</text><text class="t" x="102" y="105">54</text><text class="t bl" x="138" y="105" style="fill:#F43F5E">##</text><text class="t" x="174" y="105">2F</text><text class="t" x="210" y="105">31</text>
<path class="s d" d="M15 70h210M15 70v8M225 70v8M15 134v-8h210v8"/><path class="s fl" d="M15 156h210"/><path class="s bl" d="M138 52v10m0 24" '''+R+'''/>''',
'408': '''<circle class="s d" cx="120" cy="100" r="64" style="stroke-dasharray:2 10.2"/><circle class="s" cx="120" cy="100" r="78" style="stroke-dasharray:490;animation:dr 4s linear infinite" transform="rotate(-90 120 100)"/>
<circle class="s f" cx="120" cy="100" r="52"/><path class="s sp" d="M120 100V62" style="transform-origin:120px 100px;animation-duration:4s"/><path class="s sp" d="M120 100V80" style="transform-origin:120px 100px;animation-duration:48s"/>
<circle cx="120" cy="100" r="4" style="fill:var(--a)"/><path class="s bl" d="M120 14v-6M196 36l8-8" style="stroke:#F59E0B"/><style>@keyframes dr{from{stroke-dashoffset:490}to{stroke-dashoffset:0}}</style>''',
'429': '''<path class="s" d="M20 150A100 100 0 0 1 70 63.4" style="stroke:#10B981;stroke-width:8"/><path class="s" d="M70 63.4A100 100 0 0 1 170 63.4" style="stroke:#F59E0B;stroke-width:8"/><path class="s" d="M170 63.4A100 100 0 0 1 220 150" style="stroke:#F43F5E;stroke-width:8"/>
<g class="nd" style="transform-origin:120px 150px"><path class="s" d="M120 150V66" style="stroke:#fff;stroke-width:3"/></g><circle cx="120" cy="150" r="9" style="fill:#fff"/>
<path class="s fl" d="M40 178h160"/>''',
'500': '''<g class="s f"><rect x="50" y="22" width="140" height="40" rx="7"/><rect class="sh" x="50" y="72" width="140" height="40" rx="7" '''+R+'''/><rect x="50" y="122" width="140" height="40" rx="7"/></g>
<path class="s d" d="M92 42h60M92 92h60M92 142h60"/><circle class="bl" cx="68" cy="42" r="4" style="fill:var(--a)"/><circle class="bl" cx="68" cy="92" r="4" style="fill:#F43F5E;animation-delay:.3s"/><circle class="bl" cx="68" cy="142" r="4" style="fill:var(--a);animation-delay:.6s"/>
<path class="s bl" d="M206 74l-12 20h16l-12 22" style="stroke:#F59E0B"/><path class="s d" d="M36 176h168"/>''',
'502': node(14)+node(182)+'''<path class="s f" d="M120 68l32 32-32 32-32-32z" '''+R+'''/><text class="t bl" x="120" y="107" style="fill:#F43F5E;font-size:20px">!</text>
<path class="s fl" d="M58 100H88"/>'''+pkt('M58 100H88')+'''<path class="s d" d="M152 100h10M174 100h8"/><path class="s bl" d="M168 88l-4 10h8l-4 12" style="stroke:#F59E0B"/>''',
'503': '''<g class="s f"><rect x="22" y="50" width="104" height="44" rx="8"/><rect x="22" y="104" width="104" height="44" rx="8"/></g><path class="s d" d="M60 72h50M60 126h50"/><circle class="bl" cx="40" cy="72" r="4" style="fill:#F59E0B"/><circle class="bl" cx="40" cy="126" r="4" style="fill:#F59E0B;animation-delay:.5s"/>
<g class="sp" style="transform-origin:180px 100px;animation-duration:7s"><circle class="s" cx="180" cy="100" r="30" style="stroke-width:10;stroke-dasharray:6.8 6.8"/><circle class="s" cx="180" cy="100" r="16"/></g><circle cx="180" cy="100" r="4" style="fill:var(--a)"/>
<rect class="s" x="22" y="172" width="196" height="8" rx="4"/><rect class="pr" x="22" y="172" width="196" height="8" rx="4" style="fill:var(--a);stroke:none"/>''',
'504': node(14)+node(182)+'''<rect class="s f" x="96" y="76" width="48" height="48" rx="8"/><path class="s" d="M110 100l7 7 13-14"/>
<path class="s fl" d="M58 100H96M144 100H182" style="opacity:.6"/>'''+pkt('M144 100H172', '2.6s', '<animate attributeName="opacity" values="1;1;0" dur="2.6s" repeatCount="indefinite"/>')+'''<circle class="s" cx="204" cy="46" r="14" '''+R+'''/><path class="s sp" d="M204 46v-8" style="transform-origin:204px 46px;animation-duration:3s;stroke:#F43F5E"/>''',
'OFF': '''<path class="s bl" d="M70 112a70 70 0 0 1 100 0" style="animation-delay:.1s"/><path class="s bl" d="M88 130a44 44 0 0 1 64 0" style="animation-delay:.5s"/><path class="s bl" d="M104 146a20 20 0 0 1 32 0" style="animation-delay:.9s"/>
<circle cx="120" cy="162" r="5" style="fill:var(--a)"/><path class="s" d="M62 38l116 140" style="stroke:#F43F5E;stroke-width:3"/>''',
}

# code, accent, retry-seconds, retry-button, si title, en title, si desc, en desc, status, log
P = [
('400','amb',0,0,'වැරදි ඉල්ලීමක්','Bad request','ඔබේ ඉල්ලීම server එකට තේරුම් ගත නොහැකි විය. Page එක refresh කර නැවත උත්සාහ කරන්න, නැත්නම් Home වෙත යන්න.','The server could not understand the request. Refresh the page and try again, or return home.','Bad Request',
 ['$ curl -i {path}','> parsing request headers ... [fail]','> malformed token at byte 0x2F','> HTTP/1.1 400 Bad Request','> action: fix the request and resend']),
('401','amb',0,0,'පිවිසීම අවශ්‍යයි','Authentication required','මෙම පිටුව බැලීමට පළමුව පිවිසිය (sign in) යුතුයි. ඔබේ session එක කල් ඉකුත් වී ඇති විය හැක.','You need to sign in to view this page. Your session may have expired.','Unauthorized',
 ['$ auth --verify session','> token ............ [fail]','> credentials missing or expired','> HTTP/1.1 401 Unauthorized','> action: sign in, then retry']),
('403','rose',0,0,'ප්‍රවේශය තහනම්','Access forbidden','මෙම පිටුවට පිවිසීමට ඔබට අවසරයක් නැත. අවශ්‍ය නම් ගුරුවරයාගෙන් අවසර ඉල්ලන්න.','You do not have permission to open this page. Ask your teacher for access if you need it.','Forbidden',
 ['$ firewall --check {path}','> rule #12 deny policy ... [warn]','> role ............ insufficient','> HTTP/1.1 403 Forbidden','> action: request access or go home']),
('404','sky',0,0,'පිටුව හමු නොවීය','Page not found','ඔබ සොයන පිටුව ඉවත් කර ඇත, නම වෙනස් කර ඇත, නැත්නම් link එක වැරදියි.','The page you are looking for was removed, renamed, or the link is incorrect.','Not Found',
 ['$ traceroute nd-ict-hub{path}','> hop 1 gateway .......... [ok]','> hop 2 router ............ [ok]','> hop 3 * * *  route lost . [fail]','> HTTP/1.1 404 Not Found']),
('408','amb',15,1,'ඉල්ලීම කල් ඉකුත් විය','Request timeout','ඔබේ ඉල්ලීම නියමිත වේලාවට server එකට ලැබුණේ නැත. Internet connection එක පරීක්ෂා කර නැවත උත්සාහ කරන්න.','Your request did not reach the server in time. Check your internet connection and try again.','Request Timeout',
 ['$ ping -c 4 nd-ict-hub','> reply from server ...... [fail]','> no data received in time','> HTTP/1.1 408 Request Timeout','> action: check your connection']),
('429','amb',30,1,'ඉල්ලීම් ඕනෑවට වඩා','Too many requests','කෙටි කාලයක් තුළ ඉල්ලීම් බොහෝමයක් යැවූ නිසා තාවකාලිකව නවත්වා ඇත. මඳ වේලාවකින් නැවත උත්සාහ කරන්න.','You sent too many requests in a short time, so access is paused. Wait a moment and try again.','Too Many Requests',
 ['$ rate-limit --status','> window 60s, quota exceeded [warn]','> requests blocked temporarily','> HTTP/1.1 429 Too Many Requests','> cooling down ...']),
('500','rose',0,1,'Server දෝෂයක්','Internal server error','අපේ පැත්තෙන් අනපේක්ෂිත දෝෂයක් සිදු විය. ඔබේ වරදක් නොවේ. මඳ වේලාවකින් නැවත උත්සාහ කරන්න.','Something unexpected went wrong on our side. It is not your fault. Please try again shortly.','Internal Server Error',
 ['$ systemctl status web-app','> process crashed ........ [fail]','> unhandled exception in handler','> HTTP/1.1 500 Internal Server Error','> incident logged, {ref}']),
('502','rose',20,1,'Gateway දෝෂයක්','Bad gateway','Server දෙකක් අතර සන්නිවේදනයේදී වැරදි ප්‍රතිචාරයක් ලැබුණි. ටික වේලාවකින් නැවත උත්සාහ කරන්න.','A server received an invalid response from another server. Please try again in a moment.','Bad Gateway',
 ['$ gateway --probe upstream','> client -> gateway ...... [ok]','> gateway -> upstream ..... [fail]','> invalid upstream response','> HTTP/1.1 502 Bad Gateway']),
('503','amb',30,1,'සේවාව තාවකාලිකව නැත','Service unavailable','නඩත්තු කටයුතු හෝ අධික භාරය නිසා site එක දැන් ලබාගත නොහැක. ඉක්මනින් නැවත පැමිණෙනවා.','The site is down for maintenance or heavy load. It will be back shortly.','Service Unavailable',
 ['$ service --health','> maintenance mode ........ [warn]','> workers 0/8 available','> HTTP/1.1 503 Service Unavailable','> estimated recovery: shortly']),
('504','rose',20,1,'Gateway කල් ඉකුත් විය','Gateway timeout','Upstream server එකෙන් නියමිත වේලාවට පිළිතුරක් නොලැබුණි. මඳ වේලාවකින් නැවත උත්සාහ කරන්න.','The upstream server did not answer in time. Please try again shortly.','Gateway Timeout',
 ['$ gateway --probe upstream','> client -> gateway ...... [ok]','> upstream reply > 30s .... [fail]','> HTTP/1.1 504 Gateway Timeout','> action: retry shortly']),
('OFF','rose',0,1,'අන්තර්ජාලය නැත','You are offline','ඔබේ connection එක නැති වී ඇත. Wi-Fi හෝ mobile data පරීක්ෂා කරන්න. නැවත සම්බන්ධ වූ විට page එක ස්වයංක්‍රීයව load වේ.','Your connection was lost. Check Wi-Fi or mobile data. This page reloads automatically when you are back online.','No Connection',
 ['$ ping 1.1.1.1','> network interface ........ [fail]','> no route to host','> waiting for connection ...','> auto-reload when online']),
]

FAV = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230B1224'/%3E%3Ctext x='32' y='42' font-family='monospace' font-size='26' font-weight='700' fill='%2338BDF8' text-anchor='middle'%3END%3C/text%3E%3C/svg%3E"
T = '''<!DOCTYPE html>
<html lang="si"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0B1224">
<title>@CODE@ @EN@ | ND ICT HUB</title><link rel="icon" href="@FAV@">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700;800&family=Noto+Sans+Sinhala:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet">
<style>@CSS@</style></head>
<body class="a-@A@"><canvas id="rain" aria-hidden="true"></canvas>
<main class="wrap">
<div class="top"><a class="brand" href="/">ND <span>ICT</span> HUB</a><div class="pill">HTTP @CODE@ @STATUS@</div></div>
<section class="card"><div class="art"><svg viewBox="0 0 240 200" role="img" aria-label="@CODE@ @EN@">@SVG@</svg></div>
<div class="body"><div class="code" data-t="@CODE@">@CODE@</div>
<h1 data-si="@SIT@" data-en="@EN@">@EN@</h1>
<p class="d" data-si="@SID@" data-en="@END@">@END@</p>
<pre class="term" id="term" aria-label="diagnostic log"></pre>
<div class="acts">@RETRY@<a class="btn@HM@" href="/" data-si="මුල් පිටුව" data-en="Go home">Go home</a>
<button class="btn" id="back" type="button" data-si="ආපසු යන්න" data-en="Go back">Go back</button>
<button class="btn" id="copy" type="button" data-si="විස්තර පිටපත් කරන්න" data-en="Copy error details">Copy error details</button></div>
<div class="auto" id="auto" aria-live="polite"></div></div></section>
<div class="foot"><span id="ref"></span><button id="lang" type="button">සිංහල / English</button></div></main>
<script>window.ERR=@ERR@;</script><script>@JS@</script></body></html>'''

for (c, a, retry, rb, sit, en, sid, end, st, log) in P:
    fn = 'offline.html' if c == 'OFF' else c + '.html'
    btn = ('<button class="btn main" id="retry" type="button" data-si="නැවත උත්සාහ කරන්න" data-en="Try again">Try again</button>' if rb else '')
    out = T
    for k, v in {'@CSS@': CSS, '@JS@': JS, '@FAV@': FAV, '@CODE@': c, '@EN@': en, '@SIT@': sit, '@SID@': sid, '@END@': end,
                 '@A@': a, '@STATUS@': st, '@SVG@': S[c], '@RETRY@': btn, '@HM@': '' if rb else ' main',
                 '@ERR@': json.dumps({'code': c, 'retry': retry, 'log': log}, ensure_ascii=False)}.items():
        out = out.replace(k, v)
    open(os.path.join(ROOT, fn), 'w', encoding='utf8').write(out)
    print(fn, len(out) // 1024, 'KB')
