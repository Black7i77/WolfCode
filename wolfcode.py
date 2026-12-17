"""Run WolfCode on the loopback interface. Only Python's standard library is required."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import http.client
import json
import threading
import webbrowser
import sys

ASSETS = Path(__file__).resolve().parent / 'app/src/main/assets'
ALLOWED = set('index.html cm.css cm.js wolf.svg icons.js sample.js modes.js tools.js languages.js engines.js runner.js studio.js agent.js preview.js boot.js skin.css ui.ttf bold.ttf mono.ttf notices.txt'.split())
TYPES = {'html':'text/html; charset=utf-8', 'js':'text/javascript; charset=utf-8',
         'css':'text/css; charset=utf-8', 'svg':'image/svg+xml', 'ttf':'font/ttf', 'txt':'text/plain; charset=utf-8'}
MAX_REPLY = 2_000_000

def agent_call(args):
    url = urlsplit(args['url'])
    token = args.get('token','')
    if (not url.hostname or url.username is not None or url.password is not None
        or url.query or url.fragment or not url.path.startswith('/') or '\\' in url.netloc
        or '\r' in token or '\n' in token):
        raise ValueError('Invalid endpoint or token.')
    if url.scheme == 'https':
        client = http.client.HTTPSConnection(url.hostname, url.port, timeout=110)
    elif url.scheme == 'http' and url.hostname in ('localhost','127.0.0.1','::1'):
        client = http.client.HTTPConnection(url.hostname,url.port,timeout=110)
    else:
        raise ValueError('HTTPS is required outside localhost.')
    headers = {'Content-Type': 'application/json', 'Accept':'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    try:
        client.request('POST',url.path,body=json.dumps(args['body']).encode(),headers=headers)
        res = client.getresponse()
        if res.status < 200 or res.status >= 300:
            return 502, ('Agent returned HTTP %d. Check URL, model and credentials.' % res.status).encode()
        data = res.read(MAX_REPLY + 1)
        if len(data)>MAX_REPLY:
            return 502,b'Agent response exceeds 2 MB.'
        return 200,data
    finally:
        client.close()

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, status, data, mime='text/plain; charset=utf-8'):
        try:
            self.send_response(status)
            self.send_header('Content-Type',mime)
            self.send_header('Content-Length',str(len(data)))
            self.send_header('Cache-Control','no-store')
            self.send_header('X-Content-Type-Options','nosniff')
            sandbox = self.path=='/compute.html'
            if not sandbox:
                self.send_header('X-Frame-Options','DENY')
            self.send_header('Referrer-Policy','no-referrer')
            # The preview inherits these policies and adds its own tighter CSP.
            if sandbox:
                self.send_header('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:; child-src blob:; connect-src 'none'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'; sandbox allow-scripts")
            else:
                self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-src 'self' about:; object-src 'none'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
            self.end_headers()
            self.wfile.write(data)
        except (BrokenPipeError,ConnectionResetError):
            pass

    def do_GET(self):
        name = 'index.html' if self.path == '/' else self.path[1:]
        if name=='compute.html' and self.headers.get('Host')==self.server.host:
            page=b'<!doctype html><meta charset="utf-8"><script>'+(ASSETS/'runner.js').read_bytes()+b';isolatedRunner()</script>'
            return self.reply(200,page,TYPES['html'])
        if self.headers.get('Host') != self.server.host or name not in ALLOWED:
            return self.reply(404,b'No such asset.')
        self.reply(200,(ASSETS/name).read_bytes(),TYPES[name.rsplit('.',1)[-1]])

    def do_POST(self):
        if (self.path!='/api/agent' or self.headers.get('Host')!=self.server.host
            or self.headers.get('Origin')!='http://'+self.server.host
            or self.headers.get('X-WolfCode')!='1' or self.headers.get_content_type()!='application/json'):
            return self.reply(403,b'Only the local editor can send prompts.')
        try:
            length = int(self.headers.get('Content-Length','0'))
            if not 0<length<=1_000_000:
                return self.reply(413,b'Prompt is too large.')
            data = json.loads(self.rfile.read(length))
            status, msg = agent_call(data)
        except (ValueError, KeyError, TypeError, AttributeError):
            return self.reply(400,b'Invalid request or endpoint.')
        except (OSError,http.client.HTTPException):
            return self.reply(502,b'Provider unreachable. Check the endpoint, certificate and network.')
        self.reply(status,msg,'application/json' if status==200 else 'text/plain')

def main():
    port=48741
    try:
        server=ThreadingHTTPServer(('127.0.0.1',port),Handler)
    except OSError:
        sys.exit('Local port 48741 is in use. Close the other instance first.')
    server.host='127.0.0.1:%d'%port
    url='http://'+server.host+'/'
    print('WolfCode is running at',url,'\nPress Ctrl+C to stop.',flush=True)
    if '--no-browser' not in sys.argv:
        threading.Timer(0.3,webbrowser.open,args=[url]).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

if __name__=='__main__':
    main()
