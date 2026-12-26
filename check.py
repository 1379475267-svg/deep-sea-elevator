"""离线检查当前版本的关联关系、授权记录与最终成品。Python 3.9+ 标准库。"""
from collections import Counter
from hashlib import sha256
from pathlib import Path
import json, sys
from urllib.parse import urlsplit
from build import build
from datetime import datetime
from uuid import UUID

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"


def read(path):
    return json.loads((SRC / path).read_text(encoding="utf-8"))


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check_build():
    filename, content = build()
    require((ROOT / filename).read_bytes() == content, "成品与源文件不同，请先运行 python build.py")
    text = content.decode("utf-8")
    require("default-src 'none'" in text and "@@" not in text and "src=\"https:" not in text, "引用了外部资源或模板未展开")
    print("HTML", len(content), "bytes  SHA-256", sha256(content).hexdigest())


PHOTO_HASH = {
    "casper": "d01ca71afa559cc752673c5ffe09e1d5c92b794e657bcab8d264eff44b4545b7",
    "cosmic": "ba24f1ffd0b22b00c8d372d591d4dff69abf93b58df08d703edb2ee0d5e86508",
    "crossota": "40eb8c8d5fa5d22f415d29e8d1f6dded0f4ec094e22f0588307ee38812735f2f",
    "gummy": "78b993deef109eac5fcfd46364e4d6cadd628da925f28700a93b92663bc38c21",
}


def audit():
    db, route = read("records.json"), read("route.json")
    rows, groups = db["rows"], db["meta"]
    require(len(rows) == len({r[0] for r in rows}) == 2155, "影像 UUID 数量错误")
    require(sum(g["input"] for g in groups.values()) == 2194 and
            sum(g["depth"] for g in groups.values()) == 2163, "筛选前数量不同")
    counts = Counter(r[1] for r in rows)
    require(counts == {k: g["count"] for k, g in groups.items()}, "标注数量不符")
    require(Counter(r[1] for r in rows if r[4]) == {"vampire": 111, "atolla": 21}, "审核状态不符")
    require(len({r[3][:10] for r in rows if r[1] == "barrel"}) == 5 and counts["barrel"] == 121, "管眼鱼日期数错误")
    for uid, key, depth, iso, verified, rov, url in rows:
        require(str(UUID(uid)) == uid and key in route["organisms"], "未知编号或分类")
        require(287.4 <= depth <= 3533.4 and verified in [0, 1], "数值范围错误")
        require(iso.endswith("Z") and datetime.fromisoformat(iso[:-1]) and rov, "时间或 ROV 缺失")
        link = urlsplit(url)
        require(link.scheme == "https" and link.hostname in ("database.fathomnet.org", "search.mbari.org"), "非来源外链")
    stops, missions, photos = route["stations"], route["missions"], read("photos/链接.json")
    require(len(stops) == len({s["id"] for s in stops}) == 19, "站点编号错误")
    selected, depths, used, stills = [], [], set(), set()
    for s in stops:
        if "m" in s:
            key = s.get("key", s["id"])
            m = s["m"]
            require(s["kind"] and s["org"] and s["place"], "缺来源")
        else:
            matches = [r for r in rows if r[0].startswith(s["id"])]
            require(len(matches) == 1, "UUID 短码不唯一")
            selected += matches
            key, m = matches[0][1:3]
        used.add(key)
        depths.append(m)
        require(route["organisms"][key][3].startswith("https://"), "缺少出处")
        if "photo" in s:
            key = s["photo"]
            stills.add(key)
            filename = key + ".jpg"
            require(s["credit"] and urlsplit(photos[filename]).hostname == "oceanexplorer.noaa.gov", "实拍缺署名")
            require(sha256((SRC / "photos" / filename).read_bytes()).hexdigest() == PHOTO_HASH[key], "实拍文件变化")
    require(used == set(route["organisms"]) and len(used) == 14, "形态图不全")
    require(sorted(set(depths)) == depths and depths[0] == 410.8 and depths[-1] == 10897, "水深顺序错误")
    require(len(selected) == 8 and sum(r[4] for r in selected) == 5, "示例审核数不同")
    require({q["id"] for q in missions} == stills == set(PHOTO_HASH) and len(missions) == 4, "挑战和照片不匹配")
    for q in missions:
        x, y, a, b = q["target"]
        require(0 < a <= min(x, 1-x) and 0 < b <= min(y, 1-y), "目标越界")
        require(0 <= q["choice"] < len(q["answers"]) == 3, "文字选项不完整")
    print("2,155 条唯一影像记录、132 条目标标注已审核、19 站、14 类插画、4 张实拍和挑战通过检查")
    check_build()


if __name__ == "__main__":
    audit()
