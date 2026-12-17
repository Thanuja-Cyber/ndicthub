#!/usr/bin/env python3
"""Local dev server with the custom error pages (python3 server.py -> http://localhost:8080)."""
import http.server, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(ROOT)
class H(http.server.SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        page = os.path.join(ROOT, '%d.html' % code)
        if self.command != 'HEAD' and os.path.exists(page):
            body = open(page, 'rb').read()
            self.send_response(code)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers(); self.wfile.write(body)
        else:
            super().send_error(code, message, explain)
if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    print('Open http://localhost:%d' % port)
    http.server.ThreadingHTTPServer(('', port), H).serve_forever()
