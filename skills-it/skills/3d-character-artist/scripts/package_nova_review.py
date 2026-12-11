"""Package an offline NOVA character preview, source, GLB, MP4, QA and scripts."""

import argparse
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED


SHOTS=("hero","greeting","portrait","profile","rear","equipment","blink")


def artifact_names(revision):
    if revision not in ('v3','v4'):
        raise ValueError('Unsupported character revision')
    shots=SHOTS + (("reopen",) if revision=='v4' else ())
    movie='NOVA-07-salute-4s-v4.mp4' if revision=='v4' else 'NOVA-07-salute-4s.mp4'
    image='NOVA-contact-sheet-v4.png' if revision=='v4' else 'NOVA-contact-sheet.png'
    items=('review.html',f'NOVA-07-base-{revision}.blend',
           f'NOVA-07-animated-{revision}.blend',f'NOVA-07-rigged-{revision}.glb',
           movie,image,'mechanical-audit.json',
           f'NOVA-base-{revision}.json',f'NOVA-rig-{revision}.json',
           f'stills-{revision}/render-manifest.json',
           *(f'stills-{revision}/{shot}.png' for shot in shots))
    if revision=='v4':
        items+=('original-owner-feedback.json','V4-CHANGELOG.md')
    return items
SOURCES={
 "sources/build_nova.py":"skills-it/skills/3d-character-artist/scripts/build_nova.py",
 "sources/animate_nova.py":"skills-it/skills/3d-character-rigger/scripts/animate_nova.py",
 "sources/render_nova_review.py":"skills-it/skills/3d-character-artist/scripts/render_nova_review.py",
 "sources/audit_nova.py":"skills-it/skills/3d-scene-qa/scripts/audit_nova.py",
 "sources/render_camera.py":"skills-it/skills/3d-cinematic-production/scripts/render_camera.py",
 "sources/encode_frames_macos.swift":"skills-it/skills/3d-cinematic-production/scripts/encode_frames_macos.swift",
 "sources/verify_video_macos.swift":"skills-it/skills/3d-cinematic-production/scripts/verify_video_macos.swift",
}


def digest(blob):
    return hashlib.sha256(blob).hexdigest()


def collect(root,repo,revision='v3'):
    data={}
    for name in artifact_names(revision):
        path=root/name
        if not path.is_file():
            raise ValueError('Missing review file: '+name)
        data[name]=path.read_bytes()
    for name,relative in SOURCES.items():
        path=repo/relative
        if not path.is_file():
            raise ValueError('Missing pipeline source: '+relative)
        data[name]=path.read_bytes()
    html=data['review.html'].decode('utf-8')
    for name in [f'NOVA-07-animated-{revision}.blend',
                 f'NOVA-07-rigged-{revision}.glb',
                 'NOVA-07-salute-4s-v4.mp4' if revision=='v4' else 'NOVA-07-salute-4s.mp4',
                 'mechanical-audit.json',f'stills-{revision}/portrait.png']:
        if name not in html:raise ValueError('Broken owner review reference: '+name)
    if 'https://' in html or 'http://' in html:
        raise ValueError('Offline review must not make remote requests')
    intro=f'''# NOVA-07 — Original rigged character / Owner art review ({revision})

Open `review.html` locally in a browser. It has {'eight' if revision=='v4' else 'seven'} real Blender EEVEE
images, an actual silent H.264/MP4, eye open/closed morph comparison, source
downloads and a local JSON rating form; it sends no review data to servers.

Sources:
- `NOVA-07-base-{revision}.blend`: editable geometry, costume, hair, face and armature.
- `NOVA-07-animated-{revision}.blend`: the original 96-frame FK gesture and Blink pose.
- `NOVA-07-rigged-{revision}.glb`: character-only export, 1 skin, 23 joints and
  animated morph targets, no studio geometry.
- `sources/`: pure original Python/Swift workflow implementations.
- `mechanical-audit.json`: independent mechanical QA script result.

The ~45MB raw PNG frame sequence stays in the original task QA folder rather
than being shipped in this small review archive.

Design: an original non-photoreal near-future field navigator. 23 bones, {'125' if revision=='v4' else '127'}
skinned meshes, {'ten' if revision=='v4' else 'eight'} Blink morph meshes, H.264 video four seconds at 24fps.
This demo does NOT establish realistic anatomy, advanced facial FACS,
professional mocap retargeting, IK locomotion, hair/cloth simulation or
AAA/photoreal release approval. Owner art assessment remains pending.
'''
    data['README.md']=intro.encode('utf-8')
    return data


def package(content,output):
    if not output.is_absolute() or output.suffix.lower()!='.zip' or not output.parent.is_dir():
        raise ValueError('Absolute .zip output path with existing parent required')
    if output.exists():raise FileExistsError('Refusing to overwrite '+str(output))
    with ZipFile(output,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for name,bytestring in sorted(content.items()):
            if Path(name).is_absolute() or '..' in Path(name).parts:
                raise ValueError('Unsafe ZIP member: '+name)
            info=ZipInfo(filename=name,date_time=(1980,1,1,0,0,0))
            info.compress_type=ZIP_DEFLATED
            info.external_attr=0o644<<16
            z.writestr(info,bytestring,compress_type=ZIP_DEFLATED,compresslevel=6)
    return {'state':'CHARACTER_REVIEW_ZIP_BUILT_PENDING_OWNER_APPROVAL',
            'file':str(output),'bytes':output.stat().st_size,
            'sha256':digest(output.read_bytes()),'entries':len(content)}


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--review-root',type=Path,required=True)
    p.add_argument('--repo-root',type=Path,required=True)
    p.add_argument('--output',type=Path,required=True)
    p.add_argument('--revision',choices=['v3','v4'],default='v3')
    opts=p.parse_args()
    if not opts.review_root.is_dir() or not opts.repo_root.is_dir():
        raise ValueError('Review root or repository unavailable')
    report=package(collect(opts.review_root,opts.repo_root,opts.revision),opts.output)
    print('NOVA_PACKAGE_RESULT='+json.dumps(report,sort_keys=True))


if __name__=='__main__':
    try:main()
    except (OSError,ValueError,FileExistsError) as e:
        print('NOVA_PACKAGE_ERROR='+str(e),file=sys.stderr)
        raise SystemExit(2) from e
