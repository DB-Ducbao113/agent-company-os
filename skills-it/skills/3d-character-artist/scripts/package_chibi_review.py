"""Create a deterministic two-style offline chibi gallery and owner ZIP.

The source is a locally rendered Blender project with independently checked
still images. This script never fetches files, publishes assets or overwrites
another review. The large 96-frame PNG sequence remains task-local QA data.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED,ZipFile,ZipInfo


SHOTS=('hero','portrait','greeting','profile','rear','equipment','blink','reopen')
STYLES=('soft','vinyl')
ORIGINS={
    'sources/stylize_nova_chibi.py':'skills-it/skills/3d-character-artist/scripts/stylize_nova_chibi.py',
    'sources/make_chibi_comparison.py':'skills-it/skills/3d-character-artist/scripts/make_chibi_comparison.py',
    'sources/package_chibi_review.py':'skills-it/skills/3d-character-artist/scripts/package_chibi_review.py',
    'sources/animate_nova.py':'skills-it/skills/3d-character-rigger/scripts/animate_nova.py',
    'sources/render_nova_review.py':'skills-it/skills/3d-character-artist/scripts/render_nova_review.py',
    'sources/audit_chibi.py':'skills-it/skills/3d-scene-qa/scripts/audit_chibi.py',
    'sources/build_nova.py':'skills-it/skills/3d-character-artist/scripts/build_nova.py',
    'sources/render_camera.py':'skills-it/skills/3d-cinematic-production/scripts/render_camera.py',
    'sources/encode_frames_macos.swift':'skills-it/skills/3d-cinematic-production/scripts/encode_frames_macos.swift',
    'sources/verify_video_macos.swift':'skills-it/skills/3d-cinematic-production/scripts/verify_video_macos.swift',
}


HTML='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="color-scheme" content="dark"/><title>NOVA-07 / CHIBI STUDIO — Owner Review</title>
<style>
:root{color-scheme:dark;--bg:#0d1418;--pane:#172026;--line:#344249;--white:#edf3ef;--muted:#afc1c0;--mint:#a2d8c9;--lav:#c2bbf7}
*{box-sizing:border-box}body{background:var(--bg);color:var(--white);font:14px/1.6 -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;margin:0}
.wrap{max-width:1320px;width:94%;margin:auto}header{padding:37px 0 26px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:20px;align-items:end}
.eyebrow{color:var(--mint);font-size:11px;letter-spacing:.20em;text-transform:uppercase}.title{font-weight:400;letter-spacing:-.055em;line-height:1.04;font-size:clamp(40px,7vw,92px);margin:12px 0 10px}
header p{color:var(--muted);margin:6px 0;max-width:660px}.status{border:1px solid var(--line);padding:12px 18px;white-space:nowrap;color:var(--muted);font-size:11px;letter-spacing:.06em}
.stats{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid var(--line);margin:24px 0 35px}.stat{padding:16px;border-right:1px solid var(--line)}.stat:last-child{border-right:0}.stat b{font-weight:500;font-size:26px;letter-spacing:-.03em;display:block}.stat small{font-size:10px;color:var(--muted);letter-spacing:.1em;text-transform:uppercase}
h2{font-size:28px;letter-spacing:-.035em;font-weight:400;margin:0 0 8px}.sub{color:var(--muted);margin:0 0 18px}.section{font-size:11px;color:var(--mint);text-transform:uppercase;letter-spacing:.16em;margin:30px 0 11px}
.shots{display:flex;flex-wrap:wrap;gap:7px;margin:15px 0}.shot{background:#162229;color:var(--white);border:1px solid var(--line);padding:10px 12px;cursor:pointer;border-radius:3px;font:inherit}.shot[aria-pressed=true],.shot:hover{border-color:var(--mint);background:#28403b}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:18px}.panel{background:var(--pane);border:1px solid var(--line);overflow:hidden}.panel img{display:block;width:100%;aspect-ratio:1/1;object-fit:contain;cursor:zoom-in;background:#1a2026}.panel .foot{display:flex;justify-content:space-between;gap:8px;align-items:baseline;padding:16px 18px;border-top:1px solid var(--line)}.panel b{font-size:16px;font-weight:500}.panel small{color:var(--muted)}.accent-mint{color:var(--mint)}.accent-violet{color:var(--lav)}
.split{display:grid;grid-template-columns:1.1fr .9fr;gap:22px;margin-top:40px}.film{background:var(--pane);padding:20px;border:1px solid var(--line)}video{max-height:460px;object-fit:contain;width:100%;aspect-ratio:1;background:#171f22}.info{padding:20px;background:var(--pane);border:1px solid var(--line)}.info p,.info li{color:var(--muted);line-height:1.65}.info ul{padding-left:20px}.links{display:flex;flex-wrap:wrap;gap:8px;margin:17px 0}.links a,.btn{padding:9px 13px;border:1px solid var(--line);background:#202c31;text-decoration:none;color:var(--white);font:inherit;cursor:pointer}.links a:hover,.btn:hover{border-color:var(--mint)}
.review{display:grid;grid-template-columns:1fr 1fr;gap:22px;border-top:1px solid var(--line);margin-top:42px;padding:32px 0}.score{display:flex;align-items:center;justify-content:space-between;margin:10px 0;padding:10px 0;border-bottom:1px solid var(--line)}select,textarea{border:1px solid var(--line);background:#202c31;color:var(--white);padding:10px;font:inherit}textarea{width:100%;min-height:167px;resize:vertical}.caution{border-left:2px solid var(--lav);padding-left:14px;color:var(--muted);font-size:13px}footer{border-top:1px solid var(--line);padding:25px 0;color:var(--muted);font-size:12px}
dialog{border:0;max-width:95vw;max-height:96vh;background:#0a0f11;padding:8px}dialog img{max-width:90vw;max-height:88vh;object-fit:contain;display:block}dialog button{position:absolute;top:9px;right:9px;background:#1c292b;color:white;border:1px solid #576366;padding:7px 12px;cursor:pointer}dialog::backdrop{background:#000e}
@media(max-width:900px){.stats{grid-template-columns:repeat(3,1fr)}.split,.review{grid-template-columns:1fr}}@media(max-width:600px){header{display:block}.status{display:inline-block;margin:20px 0 0}.pair{grid-template-columns:1fr}.stats{grid-template-columns:repeat(2,1fr)}.shot{font-size:12px;padding:8px}.foot{font-size:12px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head><body><div class="wrap">
<header><div><div class="eyebrow">Original Blender Character / Study 02</div><h1 class="title">NOVA / <span class="accent-mint">CHIBI</span></h1><p>Two original softer variants of NOVA-07 V4: oversized heads, shorter round limbs, broader hair clumps and a simpler costume. Actual skeletal skinning, Blink and pose animations are preserved. The original V4 remains intact.</p></div><div class="status">VISUAL REVIEW · NOT APPROVED</div></header>
<div class="stats"><div class="stat"><b>02</b><small>3D Styles</small></div><div class="stat"><b>23</b><small>Rig bones per character</small></div><div class="stat"><b>60</b><small>Skinned meshes per character</small></div><div class="stat"><b>10</b><small>Eye morph meshes</small></div><div class="stat"><b>08</b><small>Angles per variant</small></div></div>
<p class="section">01 / Interactive side-by-side</p><h2>Compare matching camera views</h2><p class="sub">Every image is an original 960 x 960 Blender EEVEE render, not downloaded reference artwork.</p>
<nav class="shots" aria-label="Choose the same view for both chibi figures">
<button class="shot" data-shot="hero" aria-pressed="true">Full body</button><button class="shot" data-shot="portrait" aria-pressed="false">Face</button><button class="shot" data-shot="greeting" aria-pressed="false">Wave</button><button class="shot" data-shot="profile" aria-pressed="false">Side</button><button class="shot" data-shot="rear" aria-pressed="false">Rear</button><button class="shot" data-shot="equipment" aria-pressed="false">Costume</button><button class="shot" data-shot="blink" aria-pressed="false">Blink closed</button><button class="shot" data-shot="reopen" aria-pressed="false">Eyes reopened</button>
</nav>
<div class="pair">
 <article class="panel"><img id="soft-image" src="soft/stills/hero.png" alt="NOVA plush mint chibi 3D, full body"/><div class="foot"><div><b class="accent-mint">A. Soft Plush</b><small> · Matte mint plush</small></div><small id="soft-state">Full-body view</small></div></article>
 <article class="panel"><img id="vinyl-image" src="vinyl/stills/hero.png" alt="NOVA lavender collectible chibi 3D, full body"/><div class="foot"><div><b class="accent-violet">B. Collectible</b><small> · Lavender vinyl figure</small></div><small id="vinyl-state">Full-body view</small></div></article>
</div>
<section class="split"><div class="film"><p class="section">02 / Real skeleton animation</p><h2>Wave / Blink / Return</h2><video controls playsinline muted preload="metadata" poster="soft/stills/greeting.png"><source src="soft/NOVA-Chibi-plush-4s.mp4" type="video/mp4"/>This browser cannot play H.264 MP4</video><p class="sub">Four seconds at 24 fps, H.264; real camera/bone motion and eye closure/reopening. Silent video.</p></div>
<div class="info"><p class="section">03 / Download original assets</p><h2>Editable character sources</h2><ul><li>Each variant retains a real 23-bone rig and animations, not a 2D overlay.</li><li>Ten eye meshes have actual Blink morphs: frame 14 closed, frame 17 reopened.</li><li>Bulky metal parts and unwanted spherical cheek badges were removed.</li><li>No third-party downloaded character, texture or motion-capture assets.</li></ul>
<div class="links"><a href="soft/chibi-animated.blend" download>Plush .blend</a><a href="soft/chibi-rigged.glb" download>Plush GLB</a><a href="vinyl/chibi-animated.blend" download>Collectible .blend</a><a href="vinyl/chibi-rigged.glb" download>Collectible GLB</a><a href="soft/NOVA-Chibi-plush-4s.mp4" download>Download MP4</a><a href="NOVA-Chibi-Comparison.png" download>Contact sheet</a></div>
<p class="caution">This is a chibi art study. No verified mobile Three.js/WebGL frame rate, IK locomotion, full FACS, cloth/hair simulation or production certification.</p>
</div></section>
<section class="review"><div><p class="section">04 / Owner feedback</p><h2>Rate the two art directions</h2><p class="sub">The owner can score each version separately. The feedback exports only a local JSON and is never submitted to a server.</p><label class="score">Plush softness<select id="soft-score"><option value="">Not rated</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label><label class="score">Collectible softness<select id="vinyl-score"><option value="">Not rated</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label><label class="score">Preferred style<select id="favorite"><option value="unselected">Not selected</option><option value="soft">A / Plush</option><option value="vinyl">B / Collectible</option><option value="neither">Neither ready</option></select></label></div><div><p class="section">05 / Changes requested</p><h2>Revisions requested</h2><textarea id="notes" aria-label="Review notes about face, proportions, eyes, hair and pose" placeholder="Eyes, hair, head/body ratio, costume, palette, limb length, movement..."></textarea><div class="links"><button id="export" class="btn" type="button">Export feedback JSON</button><a href="soft/mechanical-qa.json" download>Plush QA</a><a href="vinyl/mechanical-qa.json" download>Collectible QA</a></div></div></section>
<footer>NOVA CHIBI · Original procedural Blender character · Mechanical pass / Owner artistic approval pending · No online dependencies.</footer>
</div><dialog id="zoom"><button id="close">Close</button><img id="large" alt="Enlarged NOVA chibi render"/></dialog>
<script>
const names={hero:'Full-body',portrait:'Face',greeting:'Greeting pose',profile:'Profile',rear:'Rear',equipment:'Outfit',blink:'Closed eyes',reopen:'Eyes reopened'};
document.querySelectorAll('[data-shot]').forEach(b=>b.addEventListener('click',()=>{
  let shot=b.dataset.shot;
  for(let kind of ['soft','vinyl']){let im=document.getElementById(kind+'-image');im.src=kind+'/stills/'+shot+'.png';im.alt='NOVA '+kind+' original 3D '+names[shot];document.getElementById(kind+'-state').textContent=names[shot];}
  document.querySelectorAll('[data-shot]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
}));
const dialog=document.getElementById('zoom');for(let kind of ['soft','vinyl'])document.getElementById(kind+'-image').addEventListener('click',e=>{document.getElementById('large').src=e.target.src;dialog.showModal();});document.getElementById('close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
document.getElementById('export').addEventListener('click',()=>{
  const score=id=>{const x=document.getElementById(id).value;return x?Number(x):null};
  const review={name:'NOVA-07-Chibi',status:'owner-feedback-not-approval',source_revision:'NOVA-V4',timestamp:new Date().toISOString(),scores:{soft_plush:score('soft-score'),vinyl_collectible:score('vinyl-score')},favorite:document.getElementById('favorite').value,notes:document.getElementById('notes').value};
  const blob=new Blob([JSON.stringify(review,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='NOVA-Chibi-owner-feedback.json';a.click();URL.revokeObjectURL(url);
});
</script></body></html>'''


def sha(contents):return hashlib.sha256(contents).hexdigest()


def collect(root,repository):
    # Keep localized review copy as task-local data, not canonical OS source.
    # The English built-in page is a reproducible fallback for new tasks.
    localized=root/'review.html'
    page=localized.read_bytes() if localized.is_file() else HTML.encode('utf-8')
    if b'https://' in page or b'http://' in page:
        raise ValueError('Offline review must not load network resources')
    files={'review.html':page}
    required=[]
    for kind in STYLES:
        required.extend(f'{kind}/{p}' for p in (
            'chibi-base.blend','chibi-animated.blend','chibi-rigged.glb',
            'mechanical-qa.json','model.json','rig.json','stills/render-manifest.json',
            *(f'stills/{s}.png' for s in SHOTS)))
    required+=['soft/NOVA-Chibi-plush-4s.mp4','NOVA-Chibi-Comparison.png']
    for name in required:
        p=root/name
        if not p.is_file() or not p.stat().st_size:raise ValueError('Missing review artifact: '+name)
        files[name]=p.read_bytes()
    for name,source in ORIGINS.items():
        p=repository/source
        if not p.is_file():raise ValueError('Missing source pipeline: '+source)
        files[name]=p.read_bytes()
    text='''NOVA-07 Chibi — Two original Blender styles

Open `review.html` in a browser to compare 8 camera angles and play the
4-second silent H.264 chibi animation. The review form exports a local JSON.

`soft/` — mint-green matte plush style; `vinyl/` — purple collectible style.
Both are independent editable .blend sources and skinned/morph animated GLBs
derived from an unchanged original NOVA-07 V4. QA reports are mechanical
checks, not subjective art approvals. Actual scene source is 23 bones,
60 skinned meshes, 10 facial morph meshes per style. Raw cinematic frames
remain local for SHA audit but are omitted from this review ZIP.

Avoid asserting photoreal anatomy, IK locomotion, game-ready mobile runtime,
human art approval or licensed third-party assets. No outside assets used.
'''
    files['README.txt']=text.encode('utf-8')
    for ref in ('soft/stills/hero.png','vinyl/stills/hero.png',
                'soft/NOVA-Chibi-plush-4s.mp4','soft/chibi-animated.blend',
                'vinyl/chibi-animated.blend','soft/chibi-rigged.glb',
                'vinyl/chibi-rigged.glb'):
        if ref not in page.decode('utf-8'):
            raise ValueError('Broken HTML source reference: '+ref)
    check_report(files)
    return files


def check_report(content):
    for style in STYLES:
        report=json.loads(content[f'{style}/mechanical-qa.json'])
        if report['status']!='STRUCTURAL_QA_PASS_OWNER_VISUAL_REVIEW_PENDING':
            raise ValueError('Unverified skinned character in '+style)
        if report['scene']['bones']!=23 or report['scene']['blink_meshes']!=10:
            raise ValueError('Incomplete character rig in '+style)


def package(content,path):
    if not path.is_absolute() or path.suffix.lower()!='.zip' or not path.parent.is_dir():
        raise ValueError('ZIP destination must be absolute with existing directory')
    if path.exists():raise FileExistsError('Never overwrite a prior owner review: '+str(path))
    for name in content:
        item=Path(name)
        if item.is_absolute() or '..' in item.parts:
            raise ValueError('Unsafe archive entry: '+name)
    with ZipFile(path,'w',ZIP_DEFLATED,compresslevel=6) as z:
        for name,data in sorted(content.items()):
            info=ZipInfo(name,date_time=(1980,1,1,0,0,0))
            info.compress_type=ZIP_DEFLATED
            info.external_attr=0o644<<16
            z.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=6)
    with ZipFile(path) as z:
        if z.testzip() is not None:raise ValueError('Corrupt review archive')
    return {'state':'OFFLINE_CHIBI_OWNER_PREVIEW_READY_NOT_APPROVED',
            'entries':len(content),'bytes':path.stat().st_size,
            'sha256':sha(path.read_bytes())}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--review-root',required=True,type=Path)
    parser.add_argument('--repo-root',required=True,type=Path)
    parser.add_argument('--output',required=True,type=Path)
    args=parser.parse_args()
    if not args.review_root.is_absolute() or not args.repo_root.is_absolute():
        raise ValueError('Absolute paths required')
    content=collect(args.review_root,args.repo_root)
    gallery=args.review_root/'review.html'
    if not gallery.exists():
        gallery.write_bytes(content['review.html'])
    report=package(content,args.output)
    print('NOVA_CHIBI_REVIEW_RESULT='+json.dumps(report,sort_keys=True))


if __name__=='__main__':
    try:main()
    except (OSError,ValueError,KeyError,FileExistsError) as e:
        print('NOVA_CHIBI_REVIEW_ERROR='+str(e),file=sys.stderr)
        raise SystemExit(2) from e
