"""Generate a portable desktop copy using only checked-in files."""
from pathlib import Path
import re
import base64
import json
import sys

base = Path(__file__).resolve().parent / 'app/src/main/assets'
def data(name,mime):
    return 'data:'+mime+';base64,'+base64.b64encode((base/name).read_bytes()).decode()

def build(dest):
    out=(base/'index.html').read_text(encoding='utf-8')
    svg=data('wolf.svg','image/svg+xml')
    out=out.replace('"wolf.svg"','"'+svg+'"')
    def css(match):
        text=(base/match[1]).read_text(encoding='utf-8')
        for font in ['mono.ttf','ui.ttf','bold.ttf']:
            text=text.replace('url('+font+')','url('+data(font,'font/ttf')+')')
        return '<style>'+text+'</style>'
    def js(match):
        source=(base/match[1]).read_text(encoding='utf-8').replace('"wolf.svg"','"'+svg+'"')
        return '<script>'+source.replace('</script','<\\/script')+'</script>'
    out=re.sub('<link rel="stylesheet" href="(.*?)">',css,out)
    out=re.sub('<script src="(.*?)"></script>',js,out)
    notices=json.dumps((base/'notices.txt').read_text(encoding='utf-8')).replace('<','\\u003c')
    out=out.replace('</body></html>', '<script>window.wolfNotices='+notices+';</script></body></html>')
    dest.write_text(out,encoding='utf-8')

if __name__=='__main__':
    build(Path(sys.argv[1] if len(sys.argv)>1 else 'WolfCode-Desktop.html'))
