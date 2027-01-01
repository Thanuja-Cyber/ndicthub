"""Start the local edition. Only public/ is web-accessible."""
from wsgiref.simple_server import make_server, WSGIServer
from socketserver import ThreadingMixIn
from pathlib import Path
import mimetypes, sys
from api.hub import app

ROOT = Path(__file__).resolve().parent/'public'
class Server(ThreadingMixIn,WSGIServer):
    daemon_threads=True

def local(env,send):
    path=env['PATH_INFO']
    if path=='/api/hub':
        return app(env,send)
    if path in ('/admin','/admin/'):
        send('302 Found',[('Location','/#admin')])
        return [b'']
    file=(ROOT/path.lstrip('/')).resolve()
    if file==ROOT:
        file=ROOT/'index.html'
    status='200 OK'
    if ROOT not in file.parents or not file.is_file():
        file=ROOT/'404.html'
        status='404 Not Found'
    mime={'.mjs':'text/javascript','.wasm':'application/wasm','.js':'text/javascript'}.get(file.suffix) or mimetypes.guess_type(str(file))[0] or 'application/octet-stream'
    headers=[('Content-Type',mime),('Content-Length',str(file.stat().st_size)),('Cross-Origin-Opener-Policy','same-origin'),('Cross-Origin-Embedder-Policy','credentialless'),('X-Content-Type-Options','nosniff'),('Cache-Control','no-cache' if file.suffix in ('.js','.css','.html','.json') else 'public,max-age=86400')]
    if path=='/js/python-worker.js':
        headers.append(('Content-Security-Policy',"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src blob:"))
    send(status,headers)
    return [file.read_bytes()] if env['REQUEST_METHOD']!='HEAD' else []

if __name__=='__main__':
    port=int(sys.argv[1]) if len(sys.argv)>1 else 8080
    with make_server('127.0.0.1',port,local,server_class=Server) as server:
        print('Open http://localhost:%d  |  Teacher Admin http://localhost:%d/admin'%(port,port),flush=True)
        server.serve_forever()
