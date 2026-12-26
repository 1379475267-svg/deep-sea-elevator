"""用 Python 3.9+ 标准库将离线应用封装为一个 HTML 文件。"""
import base64, argparse, hashlib, json, re
from pathlib import Path
root=Path(__file__).resolve().parent
src=root/'src'
read=lambda f:(src/f).read_text(encoding='utf8')
def build():
    settings=json.loads(read('app.json'))
    def inline(m):
        f=m[1]
        if f=='photos.json':
            sources=json.loads(read('photos/链接.json'))
            assert set(sources)=={'casper.jpg','cosmic.jpg','crossota.jpg','gummy.jpg'}
            raw=json.dumps({Path(name).stem:'data:image/jpeg;base64,'+base64.b64encode((src/'photos'/name).read_bytes()).decode('ascii') for name in sorted(sources)})
        else:
            raw=read(f).strip()
        if f.endswith('.json'):
            return json.dumps(json.loads(raw),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
        if '</script' in raw.lower():raise ValueError(f)
        return raw
    doc=re.sub(r'@@([a-z0-9_.-]+)@@',inline,read('index.html'))
    assert '@@' not in doc and 'src="http' not in doc and 'http-equiv="Content-Security-Policy"' in doc
    return settings['name']+'.html',doc.replace('\r\n','\n').encode('utf8')
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--check',action='store_true',help='和现有成品逐字节比对，不写入')
    ap.add_argument('--out',type=Path,help='可选输出目录')
    a=ap.parse_args();name,data=build()
    dest=(a.out or root)/name
    if a.check:
        if not dest.exists() or dest.read_bytes()!=data:raise SystemExit('成品和源文件不一致')
    else:
        dest.parent.mkdir(exist_ok=True,parents=True)
        dest.write_bytes(data)
    print(name,len(data),hashlib.sha256(data).hexdigest())
