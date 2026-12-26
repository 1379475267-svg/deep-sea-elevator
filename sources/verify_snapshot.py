"""可选核对工具。按快照清单把原始响应重新整理，绝不写回离线成品。
只能在有访问权限并遵守提供者条款时使用 --fetch，联网得到的数据可能已经改变。
"""
from pathlib import Path
import argparse
import json
import tempfile
import hashlib
from urllib.parse import urlsplit, unquote, urlparse
from urllib.request import Request, urlopen
from collections import Counter
import re

if not __debug__:
    raise RuntimeError("请关闭 -O，保留筛选器中的完整性断言")

HERE = Path(__file__).resolve().parent
INDEX = HERE.parent / "src" / "records.json"
manifest = json.loads((HERE / "queries.json").read_text(encoding="utf-8"))
cli = argparse.ArgumentParser(description=__doc__)
group = cli.add_mutually_exclusive_group(required=True)
group.add_argument("--cache", type=Path, help="含清单所列原始响应的本地目录")
group.add_argument("--fetch", action="store_true", help="临时下载原始响应，结束时自动清理，不下载图像")
args = cli.parse_args()
cache = tempfile.TemporaryDirectory(prefix="marine-source-") if args.fetch else None
A = B = Path(cache.name) if cache else args.cache
links = {}
if not A.is_dir():
    cli.error("目录不存在")
for key, spec in manifest.items():
    url = spec["url"]
    if Path(key).name != key or not key.endswith(".json"):
        raise ValueError("清单中的文件名无效")
    u = urlsplit(url)
    if u.scheme != "https" or u.hostname not in {"database.fathomnet.org", "paleobiodb.org"}:
        raise ValueError("清单中的来源不符")
    links[key] = url
    target = A / key
    if args.fetch:
        print("获取", key)
        req = Request(url, headers={"User-Agent": "OceanFieldNotes-SnapshotAudit/1.0", "Accept": "application/json"})
        with urlopen(req, timeout=65) as resp:
            raw = resp.read(48 * 1024**2)
        if len(raw) >= 48 * 1024**2:
            raise ValueError("响应超出预期，请人工复核来源")
        json.loads(raw)
        target.write_bytes(raw)
    if not target.is_file():
        raise FileNotFoundError("缺少清单中的原始响应 " + key)
    if hashlib.sha256(target.read_bytes()).hexdigest() != spec["sha256"]:
        print(key, "与抓取时的原始字节不同，继续检查整理后的内容。")


def read(p):
    return json.loads(p.read_text(encoding="utf-8"))


def compare(new):
    expected = read(INDEX)
    if expected != new:
        raise SystemExit("来源在更新，或字段/许可已变化，本次整理结果与随附快照不同。没有覆盖成品。")
    print("所有整理后的字段、顺序与随附快照一致。")
    if cache:
        cache.cleanup()


route=[s['id'] for s in read(INDEX.parent/'route.json')['stations'] if 'm' not in s]
records={}
stats={}
src={}
for key,stem,concept in [('atolla','Atolla','Atolla'),('barrel','Macropinna','Macropinna microstoma'),('vampire','Vampyroteuthis','Vampyroteuthis infernalis'),('dumbo','Grimpoteuthis','Grimpoteuthis')]:
 name='obs-'+stem+'.json'
 src[key]=links[name]
 frames=read(A/name)
 n=0
 for a in frames:
  if a['imagingType']!='ROV' or not a.get('timestamp') or a.get('depthMeters')is None:continue
  box=[b for b in a['boundingBoxes']if b['concept']==concept]
  assert a['imageLicense']=='CC-BY-NC-ND-4.0' and a['contributorsEmail'].endswith('@mbari.org')
  assert box and all(b['annotationLicense']=='CC-BY-NC-4.0' for b in box)
  url=a['url']
  assert url.startswith('https://') and urlparse(url).hostname in ['database.fathomnet.org','search.mbari.org']
  vehicle=next((n for n in ['Ventana','Tiburon','Doc Ricketts'] if n in unquote(url)), 'ROV')
  uid=a['uuid']
  assert uid not in records
  records[uid]=[uid,key,round(a['depthMeters'],1),a['timestamp'],int(any(b['reviewState']=='VERIFIED'for b in box)),vehicle,url]
  n+=1
 stats[key]={'input':len(frames),'depth':sum(a['depthMeters']is not None for a in frames),'count':n}
 assert n==len([a for a in records.values()if a[1]==key])
assert len(records)==2155
short=[next(a for a in records.values() if a[0].startswith(i)) for i in route]
assert len(short)==8 and sum(a[4]for a in short)==5
print('ROV',len(records),Counter(x[5] for x in records.values()),'verified',sum(x[4]for x in records.values()))
print('range',min(a[2]for a in records.values()),max(a[2]for a in records.values()))

compare({'meta':stats,'queries':src,'rows':sorted(records.values(),key=lambda a:(a[3],a[0]))})
