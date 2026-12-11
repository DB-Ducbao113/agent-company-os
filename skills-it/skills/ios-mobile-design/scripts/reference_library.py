#!/usr/bin/env python3
"""Build a richer local iPhone reference library from public storefront assets."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html.parser import HTMLParser
import hashlib
import html
import io
import json
from pathlib import Path
import re
import shutil
from urllib.parse import urlparse
from urllib.request import urlopen

from PIL import Image
from collect import APPS, get

EXTRA = [585027354,1130498044,375380948,1044867788,1016366447,572688855,571800810,429047995,368677368]
MAX_PAGE = 8 * 1024 * 1024

class Storefront(HTMLParser):
    def __init__(self):
        super().__init__()
        self.variants = {}
        self.phone_depth = 0
        self.phone_variants = {}
    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "section":
            if self.phone_depth:
                self.phone_depth += 1
            elif attributes.get("id") == "product_media_phone_":
                self.phone_depth = 1
        if tag not in ("source", "img"):
            return
        for part in attributes.get("srcset","").split(","):
            match = re.fullmatch(r"\s*(https://\S+)\s+(\d+)w\s*", part)
            if not match:
                continue
            url, width = match.group(1), int(match.group(2))
            if not (urlparse(url).hostname or "").endswith(".mzstatic.com"):
                continue
            self.variants.setdefault(url.rsplit("/",1)[0], []).append((width,url))
            if self.phone_depth:
                self.phone_variants.setdefault(url.rsplit("/",1)[0], []).append((width,url))
    def handle_endtag(self, tag):
        if tag == "section" and self.phone_depth:
            self.phone_depth -= 1

def storefront_variants(app_id, phone_only=False):
    url = f"https://apps.apple.com/us/app/id{app_id}"
    with urlopen(url, timeout=20) as response:
        if urlparse(response.geturl()).hostname != "apps.apple.com":
            raise ValueError("unexpected storefront redirect")
        raw = response.read(MAX_PAGE+1)
    if len(raw)>MAX_PAGE:
        raise ValueError("storefront exceeds size cap")
    parser = Storefront()
    parser.feed(raw.decode("utf-8"))
    return parser.phone_variants if phone_only else parser.variants

def sha(data):
    return hashlib.sha256(data).hexdigest()

def image_info(data):
    with Image.open(io.BytesIO(data)) as im:
        im.verify()
    with Image.open(io.BytesIO(data)) as im:
        im.load()
        return im.width, im.height, {"JPEG":"jpg","PNG":"png","WEBP":"webp"}[im.format]

def collect(base, out):
    if out.exists():
        raise ValueError("choose a new output directory")
    prior=json.loads((base/"manifest.json").read_text())
    verify(base, prior)
    out.mkdir(parents=True)
    (out/"images").mkdir()
    timestamp=datetime.now(timezone.utc).isoformat()
    ids=APPS+EXTRA
    lookup="https://itunes.apple.com/lookup?id="+",".join(map(str,ids))+"&country=us&entity=software"
    result=json.loads(get(lookup))
    by_id={a["trackId"]:a for a in result["results"] if a.get("kind")=="software"}
    records=[]; failures=[]; apps=[]
    for r in prior["records"]:
        if r["kind"]=="apple-hig":
            shutil.copy2(base/r["path"],out/r["path"])
            records.append(r)
    def fetch_app(app_id):
        a=by_id.get(app_id)
        if not a:
            return [],[{"id":str(app_id),"error":"app missing from lookup"}],None
        urls=a.get("screenshotUrls",[])[:10]
        errors=[]; images=[]
        try:
            variants=storefront_variants(app_id)
        except Exception as e:
            variants={}
            errors.append({"id":str(app_id),"error":"storefront: "+str(e)})
        if not urls:
            errors.append({"id":str(app_id),"error":"no iPhone screenshots"})
        for ordinal,thumb in enumerate(urls,1):
            ref=f"app-{app_id}-{ordinal:02d}"
            stem=thumb.rsplit("/",1)[0]
            choices=variants.get(stem,[])
            # Use only URLs advertised by the public listing, never guessed sizes.
            selected=max(choices,key=lambda x:(x[0],x[1].endswith(".webp")))[1] if choices else thumb
            try:
                data=get(selected)
                w,h,ext=image_info(data)
                if h<=w:
                    raise ValueError("not portrait")
                path=f"images/{ref}.{ext}"
                (out/path).write_bytes(data)
                images.append(dict(id=ref,kind="app-store",name=a["trackName"],page_url=a["trackViewUrl"],source_url=selected,lookup_url=thumb,asset_key=stem,quality="storefront" if choices else "lookup-thumbnail",path=path,width=w,height=h,sha256=sha(data),captured_at=timestamp,app_id=app_id,version=a.get("version"),ordinal=ordinal))
            except Exception as e:
                errors.append({"id":ref,"error":str(e),"source_url":selected})
        print(a["trackName"],len(images),"images",len(errors),"gaps",flush=True)
        return images,errors,dict(id=app_id,name=a["trackName"],version=a.get("version"),requested=len(urls))
    with ThreadPoolExecutor(max_workers=4) as pool:
        for images,errors,app in pool.map(fetch_app,ids):
            records.extend(images); failures.extend(errors)
            if app: apps.append(app)
    manifest=dict(captured_at=timestamp,requested_apps=ids,apps=apps,records=records,failures=failures,base_snapshot=str(base.name))
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n")
    # Carry observations only when the published source identity is unchanged.
    old_records={r["id"]:r for r in prior["records"]}
    old_obs={r["id"]:r for r in json.loads((base/"observations.json").read_text())}
    observations=[]
    for r in records:
        previous=old_records.get(r["id"])
        observation=old_obs.get(r["id"])
        if not previous or not observation or observation.get("sha256")!=previous.get("sha256"):
            continue
        same=r["sha256"]==previous["sha256"] or r.get("asset_key")==previous["source_url"].rsplit("/",1)[0]
        if same:
            observations.append(dict(id=r["id"],sha256=r["sha256"],tags=observation["tags"],review="prior-reviewed-source",prior_sha256=previous["sha256"]))
    (out/"observations.json").write_text(json.dumps(observations,indent=2,ensure_ascii=False)+"\n")
    verify(out,manifest)
    print(f"Collected {len(records)} files; {len(failures)} collection gaps.",flush=True)
    return manifest

def verify(root, manifest):
    seen=set()
    for r in manifest["records"]:
        if r["id"] in seen:
            raise ValueError("duplicate reference ID: "+r["id"])
        seen.add(r["id"])
        p=(root/r["path"]).resolve()
        if not p.is_relative_to(root.resolve()):
            raise ValueError("invalid image path")
        data=p.read_bytes()
        if sha(data)!=r["sha256"] or image_info(data)[:2]!=(r["width"],r["height"]):
            raise ValueError("image mismatch: "+r["id"])
    return len(seen)

def collect_storefront(base, out):
    """Prefer the public iPhone shelf; distinguish alternative device assets."""
    if out.exists():
        raise ValueError("choose a new output directory")
    prior=json.loads((base/"manifest.json").read_text())
    verify(base,prior)
    out.mkdir(parents=True)
    (out/"images").mkdir()
    timestamp=datetime.now(timezone.utc).isoformat()
    records=[]; failures=[]
    old_by_asset={r.get("asset_key",r["source_url"].rsplit("/",1)[0]):r for r in prior["records"] if r["kind"]=="app-store"}
    old_obs={r["id"]:r for r in json.loads((base/"observations.json").read_text())}
    observations=[]
    for r in prior["records"]:
        if r["kind"]=="apple-hig":
            shutil.copy2(base/r["path"],out/r["path"])
            records.append(r)
            if r["id"] in old_obs:
                observations.append(old_obs[r["id"]])
    def fetch_app(a):
        images=[]; errors=[]; notes=[]
        try:
            variants=storefront_variants(a["id"],phone_only=True)
            if not variants:
                raise ValueError("public iPhone screenshot shelf not found")
            for n,(asset,choices) in enumerate(list(variants.items())[:12],1):
                selected=max(choices,key=lambda x:(x[0],x[1].endswith(".webp")))[1]
                previous=old_by_asset.get(asset)
                ref=previous["id"] if previous else f"store-{a['id']}-{n:02d}"
                try:
                    if previous and previous["source_url"]==selected:
                        data=(base/previous["path"]).read_bytes()
                    else:
                        data=get(selected)
                    w,h,ext=image_info(data)
                    if min(w,h)<100:
                        raise ValueError("image is too small for research")
                    path=f"images/{ref}.{ext}"
                    (out/path).write_bytes(data)
                    r=dict(id=ref,kind="app-store",name=a["name"],page_url=f"https://apps.apple.com/us/app/id{a['id']}",source_url=selected,asset_key=asset,quality="storefront",path=path,width=w,height=h,orientation="portrait" if h>w else "landscape-or-composite",sha256=sha(data),captured_at=timestamp,app_id=a["id"],version=a.get("version"),ordinal=n)
                    images.append(r)
                    if previous and (o:=old_obs.get(previous["id"])) and o["sha256"]==previous["sha256"]:
                        notes.append(dict(id=ref,sha256=r["sha256"],tags=o["tags"],review="prior-reviewed-source",prior_sha256=previous["sha256"]))
                except Exception as e:
                    errors.append(dict(id=ref,error=str(e),source_url=selected))
        except Exception as e:
            errors.append(dict(id=str(a["id"]),error=str(e)))
        print(a["name"],len(images),"shelf images",len(errors),"gaps",flush=True)
        return images,errors,notes
    with ThreadPoolExecutor(max_workers=4) as pool:
        for images,errors,notes in pool.map(fetch_app,prior["apps"]):
            records.extend(images); failures.extend(errors); observations.extend(notes)
    manifest=dict(captured_at=timestamp,requested_apps=prior["requested_apps"],apps=prior["apps"],records=records,failures=failures,base_snapshot=base.name,collection="public iPhone shelf; alternative device assets have new IDs")
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n")
    (out/"observations.json").write_text(json.dumps(observations,indent=2,ensure_ascii=False)+"\n")
    verify(out,manifest)
    print(f"Collected {len(records)} files; {len(failures)} collection gaps.",flush=True)
    return manifest

def load(root):
    m=json.loads((root/"manifest.json").read_text())
    observations={r["id"]:r for r in json.loads((root/"observations.json").read_text())}
    items=[]
    for r in m["records"]:
        o=observations.get(r["id"],{})
        reviewed=o.get("sha256")==r["sha256"] and bool(o.get("tags"))
        items.append({**r,"tags":o["tags"] if reviewed else "","review":o.get("review","reviewed") if reviewed else "unreviewed"})
    return m,items

def search(items, query, kind=None, reviewed=False, exclude_marketing=False):
    words=query.lower().split()
    result=[]
    for r in items:
        if kind and r["kind"]!=kind:
            continue
        if reviewed and r["review"]=="unreviewed":
            continue
        if exclude_marketing and "marketing" in r.get("tags","").lower():
            continue
        haystack=" ".join(str(r.get(k,"")) for k in ("id","name","tags","alt")).lower()
        if all(w in haystack for w in words):
            result.append(r)
    return result

def render(root):
    m,items=load(root)
    esc=html.escape
    cards=[]
    for r in sorted(items,key=lambda item:item["kind"]!="app-store"):
        status=r["review"]
        category="marketing" if "marketing" in r["tags"].lower() else "reference"
        tags=r["tags"] or "Awaiting visual review"
        searchable=" ".join(str(r.get(k,"")) for k in ("id","name","tags","alt")).lower()
        cards.append(f'<article data-kind="{esc(r["kind"])}" data-review="{esc(status)}" data-category="{category}" data-search="{esc(searchable)}"><button class="preview" data-image="{esc(r["path"])}" aria-label="Open {esc(r["id"])}"><img loading="lazy" src="{esc(r["path"])}" alt="{esc(r["name"])}"></button><div class="meta"><h2>{esc(r["name"])}</h2><p class="id">{esc(r["id"])} · {r["width"]} × {r["height"]}</p><p class="tags" title="{esc(tags)}">{esc(tags)}</p><p class="status">{esc(status)}</p><a href="{esc(r["page_url"])}">Source</a></div></article>')
    doc=r"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>iOS Reference Library</title><style>
*{box-sizing:border-box}body{margin:0;background:#f3f4f6;color:#181a1e;font:15px system-ui,sans-serif}header,main{max-width:1560px;margin:auto;padding:24px}header{position:sticky;top:0;background:#f3f4f6f5;z-index:2;border-bottom:1px solid #ddd}h1{font-size:28px;letter-spacing:-.8px;margin:0 0 8px}p{margin:5px 0;overflow-wrap:anywhere}.filters{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}input,select{font:inherit;padding:10px 12px;border:1px solid #bfc3c9;border-radius:9px;background:white;color:#17191e}#q{flex:1;min-width:min(240px,100%)}.filters label{display:flex;align-items:center;gap:8px;white-space:nowrap;padding:0 4px}.filters input[type=checkbox]{flex:none;margin:0;min-width:0;accent-color:#1755a0}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}article{min-width:0;background:#fff;border:1px solid #e0e2e6;border-radius:14px;overflow:hidden}.preview{display:block;width:100%;border:0;background:#e8eaee;padding:10px;cursor:zoom-in}.preview img{width:100%;height:340px;object-fit:contain;display:block}.meta{padding:12px}h2{font-size:15px;margin:0}.id,.status{color:#565c65;font-size:12px}.tags{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-height:3.6em}a{color:#1656a6}article[hidden]{display:none}dialog{max-width:96vw;max-height:96vh;padding:12px;border:0;border-radius:12px;background:#202124;color:white}dialog img{display:block;max-width:90vw;max-height:83vh;margin:auto;object-fit:contain}dialog button{font:inherit;padding:8px 14px;cursor:pointer;margin-bottom:8px}dialog::backdrop{background:#000b}@media(max-width:480px){header,main{padding:12px}main{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.preview img{height:220px}.meta{padding:8px}}@media(prefers-color-scheme:dark){body,header{background:#15171a;color:#eee}article,input,select{background:#24272d;color:#eee;border-color:#454950}.preview{background:#1d2025}.id,.status{color:#c0c5cc}a{color:#a4c8ff}}
</style><header><h1>iOS Reference Library</h1><p>Local design research · Public storefront screenshots and Apple design guidance.</p><div class="filters"><input id="q" placeholder="Search app, pattern or ID" aria-label="Search"><select id="kind" aria-label="Source"><option value="">All sources</option><option value="app-store">App Store</option><option value="apple-hig">Apple HIG</option></select><select id="review" aria-label="Review status"><option value="">All review states</option><option value="reviewed">Reviewed only</option><option value="unreviewed">Unreviewed</option></select><label><input type="checkbox" id="marketing" checked> Hide marketing</label></div><p id="count" role="status"></p></header><main>"""+''.join(cards)+r"""</main><dialog id="viewer"><button id="close">Close</button><img id="large" alt="Selected reference"></dialog><script>
const $=id=>document.getElementById(id);const articles=[...document.querySelectorAll('article')];function filter(){const words=$('q').value.toLowerCase().trim().split(/\s+/).filter(Boolean),kind=$('kind').value,review=$('review').value;let n=0;for(const a of articles){const show=words.every(w=>a.dataset.search.includes(w))&&(!kind||a.dataset.kind===kind)&&(!review||(review==='reviewed'?a.dataset.review!=='unreviewed':a.dataset.review==='unreviewed'))&&(!$('marketing').checked||a.dataset.category!=='marketing');a.hidden=!show;if(show)n++;}$('count').textContent=n+' of '+articles.length+' references';}for(const id of ['q','kind','review','marketing'])$(id).addEventListener('input',filter);document.querySelectorAll('.preview').forEach(b=>b.addEventListener('click',()=>{$('large').src=b.dataset.image;$('viewer').showModal();}));$('close').addEventListener('click',()=>$('viewer').close());filter();
</script></html>"""
    (root/"index.html").write_text(doc)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest="action",required=True)
    for name in ("collect","collect-storefront"):
        c=sub.add_parser(name);c.add_argument("--base",type=Path,required=True);c.add_argument("--output",type=Path,required=True)
    for name in ("verify","render"):
        p=sub.add_parser(name);p.add_argument("--library",type=Path,required=True)
    p=sub.add_parser("search")
    source=p.add_mutually_exclusive_group(required=True)
    source.add_argument("--library",type=Path)
    source.add_argument("--catalog",type=Path)
    p.add_argument("query");p.add_argument("--kind",choices=("app-store","apple-hig"));p.add_argument("--reviewed",action="store_true");p.add_argument("--exclude-marketing",action="store_true")
    a=parser.parse_args()
    if a.action in ("collect","collect-storefront"):
        method=collect if a.action=="collect" else collect_storefront
        m=method(a.base.resolve(),a.output.resolve());render(a.output)
        return 1 if m["failures"] else 0
    if a.action=="search" and a.catalog:
        items=json.loads(a.catalog.read_text())["records"]
        for r in search(items,a.query,a.kind,a.reviewed,a.exclude_marketing):
            print(json.dumps({k:r.get(k) for k in ("id","name","source_url","tags","review","page_url","width","height")},ensure_ascii=False))
        return 0
    m,items=load(a.library)
    if a.action=="verify":
        print(f"Verified {verify(a.library,m)} images; {len(m['failures'])} collection gaps")
    elif a.action=="render":
        render(a.library)
    else:
        for r in search(items,a.query,a.kind,a.reviewed,a.exclude_marketing):
            print(json.dumps({k:r.get(k) for k in ("id","name","path","tags","review","page_url","width","height")},ensure_ascii=False))
    return 0

if __name__=="__main__":
    raise SystemExit(main())
