#!/usr/bin/env python3
"""Collect a bounded, public iPhone reference corpus for local design study."""
import argparse
import hashlib
import html
import io
import json
from pathlib import Path
from datetime import datetime, timezone
from urllib.request import urlopen
from urllib.parse import urljoin, urlparse
from PIL import Image

APPS = [1576857102,426826309,1454778585,387771637,405075943,1499198946,904237743,1358823008,1232780281,493145008,570060128,1511601750,324684580,401626263,961390574]
TOPICS = ["tab-bars","layout","search-fields","sheets","typography","materials","accessibility","color","motion","charts","onboarding","toolbars","lists-and-tables","buttons","alerts"]
LIMIT = 16 * 1024 * 1024

def get(url):
    host = urlparse(url).hostname or ""
    if urlparse(url).scheme != "https" or not (host in {"itunes.apple.com","developer.apple.com","devimages-cdn.apple.com"} or host.endswith(".mzstatic.com")):
        raise ValueError("source outside approved public hosts")
    with urlopen(url, timeout=15) as response:
        final = urlparse(response.geturl())
        if final.scheme != "https" or not (final.hostname in {"itunes.apple.com","developer.apple.com","devimages-cdn.apple.com"} or (final.hostname or "").endswith(".mzstatic.com")):
            raise ValueError("unexpected redirect")
        data = response.read(LIMIT + 1)
        if len(data) > LIMIT:
            raise ValueError("response exceeds size cap")
        return data

def ids_in(node, found):
    if isinstance(node, dict):
        if node.get("type") == "image" and isinstance(node.get("identifier"),str):
            found.append(node["identifier"])
        for value in node.values():
            ids_in(value,found)
    elif isinstance(node,list):
        for value in node:
            ids_in(value,found)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output",type=Path,required=True)
    args=parser.parse_args()
    out=args.output.resolve()
    if out.exists():
        parser.error("choose a new output directory")
    out.mkdir(parents=True)
    (out/"images").mkdir()
    timestamp=datetime.now(timezone.utc).isoformat()
    records,failures,apps=[],[],[]
    def save(ref,kind,name,page,url,**extra):
        try:
            data=get(url)
            with Image.open(io.BytesIO(data)) as im:
                im.verify()
            with Image.open(io.BytesIO(data)) as im:
                im.load()
                w,h=im.size
                fmt=im.format
            if kind=="app-store" and h<=w:
                raise ValueError("not a portrait screenshot")
            ext={"JPEG":"jpg","PNG":"png","WEBP":"webp"}.get(fmt)
            if not ext:
                raise ValueError("unsupported raster format")
            path=f"images/{ref}.{ext}"
            (out/path).write_bytes(data)
            records.append(dict(id=ref,kind=kind,name=name,page_url=page,source_url=url,path=path,width=w,height=h,sha256=hashlib.sha256(data).hexdigest(),captured_at=timestamp,**extra))
            print("OK",ref,w,h,flush=True)
        except Exception as e:
            failures.append(dict(id=ref,source_url=url,error=str(e)))
            print("FAIL",ref,str(e),flush=True)
    try:
        lookup="https://itunes.apple.com/lookup?id="+",".join(map(str,APPS))+"&country=us&entity=software"
        result=json.loads(get(lookup))
        by_id={a["trackId"]:a for a in result.get("results",[]) if a.get("kind")=="software"}
        for app_id in APPS:
            a=by_id.get(app_id)
            if not a:
                failures.append(dict(id=str(app_id),error="app not returned"))
                continue
            name=a["trackName"]
            urls=a.get("screenshotUrls",[])[:4]
            apps.append(dict(id=app_id,name=name,version=a.get("version"),available=len(a.get("screenshotUrls",[])),requested=len(urls)))
            if not urls:
                failures.append(dict(id=str(app_id),error="no iPhone screenshots"))
            for n,url in enumerate(urls,1):
                save(f"app-{app_id}-{n:02d}","app-store",name,a["trackViewUrl"],url,app_id=app_id,version=a.get("version"),ordinal=n)
    except Exception as e:
        failures.append(dict(id="app-lookup",error=str(e)))
    for topic in TOPICS:
        page="https://developer.apple.com/design/human-interface-guidelines/"+topic
        try:
            doc=json.loads(get("https://developer.apple.com/tutorials/data/design/human-interface-guidelines/"+topic+".json"))
            found=[]
            ids_in(doc.get("primaryContentSections",[]),found)
            refs=doc.get("references",{})
            choices=[]
            for key in dict.fromkeys(found):
                ref=refs.get(key,{})
                alt=ref.get("alt") or ""
                if ref.get("type")!="image" or not alt or not key.lower().endswith((".png",".jpg",".jpeg",".webp")):
                    continue
                if any(word in alt.lower() for word in ["apple watch","vision pro","mac window","ipad"]) and "iphone" not in alt.lower():
                    continue
                variants=[v for v in ref.get("variants",[]) if "dark" not in v.get("traits",[]) and v.get("url")]
                if variants:
                    choices.append((key,alt,variants[-1]["url"]))
            choices.sort(key=lambda x:("iphone" not in x[1].lower(),))
            if not choices:
                failures.append(dict(id="hig-"+topic,error="no suitable inline raster illustration"))
            for i,(key,alt,url) in enumerate(choices[:2],1):
                # DocC image paths are relative to its public tutorials mount.
                asset_url = urljoin("https://developer.apple.com", "/tutorials" + url if url.startswith("/images/") else url)
                save(f"hig-{topic}-{i:02d}","apple-hig",topic,page,asset_url,alt=alt,figure=key)
        except Exception as e:
            failures.append(dict(id="hig-"+topic,error=str(e)))
            print("FAIL",topic,str(e),flush=True)
    manifest=dict(captured_at=timestamp,requested_apps=APPS,requested_topics=TOPICS,apps=apps,records=records,failures=failures)
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n")
    (out/"collection.log").write_text("\n".join([f"OK {r['id']} {r['width']}x{r['height']} {r['sha256']}" for r in records]+[f"FAIL {r['id']} {r['error']}" for r in failures]+[f"Collected {len(records)} images; {len(failures)} gaps"])+"\n")
    esc=html.escape
    cards=[]
    for r in records:
        cards.append(f'<article data-kind="{esc(r["kind"])}"><a href="{esc(r["path"])}"><img loading="lazy" src="{esc(r["path"])}" alt="{esc(r.get("alt",r["name"]))}"></a><h2>{esc(r["name"])}</h2><p>{esc(r["id"])} · {r["width"]} × {r["height"]}</p><a href="{esc(r["page_url"])}">Source page</a></article>')
    (out/"index.html").write_text("""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>iOS reference library</title><style>*{box-sizing:border-box}body{font:15px system-ui;background:#f3f4f6;color:#17181b;margin:0}header{padding:32px 24px;max-width:1400px;margin:auto}h1{font-size:34px;letter-spacing:-1px;margin:0 0 10px}input{padding:12px;border:1px solid #c7c9cd;border-radius:10px;width:min(360px,100%)}main{padding:0 24px 40px;max-width:1400px;margin:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:16px}article{background:white;padding:12px;border-radius:14px;min-width:0}article img{width:100%;height:330px;object-fit:contain;background:#e9eaed;border-radius:8px}h2{font-size:15px;margin:10px 0 4px}p{color:#555;font-size:13px;overflow-wrap:anywhere}a{color:#1755a0}article[hidden]{display:none}</style><header><h1>iOS reference library</h1><p>Local design research · App Store marketing images and Apple HIG illustrations. Source rights remain with their respective owners.</p><input id="filter" placeholder="Filter app, ID or pattern" aria-label="Filter references"></header><main>"""+''.join(cards)+"""</main><script>document.querySelector('#filter').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q));});</script></html>""")
    print(f"Collected {len(records)} images; {len(failures)} gaps; {out}",flush=True)
    return 0 if records else 1

if __name__=="__main__":
    raise SystemExit(main())
