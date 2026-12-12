"""Create a drawn-contour comparison and offline review ZIP for NOVA-07."""

import argparse
import hashlib
import json
import sys
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

from sculpt_nova_chibi import BODY_PROFILE, HEAD_PROFILE, interpolate


SHOTS=('hero','portrait','greeting','profile','rear','equipment','blink','reopen')
SOURCE=('NOVA-07-OrganicSculpt-base.blend',
        'NOVA-07-OrganicSculpt-animated.blend',
        'NOVA-07-OrganicSculpt-rigged.glb',
        'NOVA-07-OrganicSculpt-4s.mp4',
        'model.json','rig.json','mechanical-qa.json')


def font(size):
    for candidate in ('/System/Library/Fonts/Supplemental/Arial.ttf',
                      '/Library/Fonts/Arial.ttf'):
        if Path(candidate).is_file():
            return ImageFont.truetype(candidate,size)
    return ImageFont.load_default()


def sketch_panel(width=540,height=690):
    result=Image.new('RGB',(width,height),'#f9f6f1')
    draw=ImageDraw.Draw(result)
    cx=width//2
    base=655
    scale=565

    def polygon_from_profile(profile,fill):
        outline=[]
        lower,upper=profile[0][0],profile[-1][0]
        for j in range(101):
            z=lower+(upper-lower)*j/100
            rx,_,_=interpolate(profile,z)
            outline.append((cx+rx*scale,base-z*scale))
        for j in reversed(range(101)):
            z=lower+(upper-lower)*j/100
            rx,_,_=interpolate(profile,z)
            outline.append((cx-rx*scale,base-z*scale))
        draw.polygon(outline,fill=fill)
        draw.line(outline+[outline[0]],fill='#57434f',width=5,joint='curve')

    # Layered illustration is built from the SAME control points as the mesh.
    for sign in (-1,1):
        sx=cx+sign*.104*scale
        draw.ellipse((sx-58,base-.16*scale-20,sx+58,base-.16*scale+68),
                     fill='#9caebb',outline='#57434f',width=4)
        draw.rounded_rectangle((sx-43,base-.30*scale,sx+43,base-.105*scale),
                               radius=28,fill='#8ec6bc',outline='#57434f',width=4)
    polygon_from_profile(BODY_PROFILE,'#8bd1c6')
    for sign in (-1,1):
        ax=cx+sign*.232*scale
        draw.rounded_rectangle((ax-34,base-.47*scale,ax+34,base-.267*scale),
                               radius=28,fill='#8bd1c6',outline='#57434f',width=4)
        draw.ellipse((ax-30,base-.267*scale-24,ax+30,base-.267*scale+24),
                     fill='#f3c8ba',outline='#57434f',width=3)
    polygon_from_profile(HEAD_PROFILE,'#f3c8ba')
    # A single swept hair contour follows the forehead (no stacked spheres).
    hairline_y=base-.88*scale
    draw.pieslice((cx-174,base-1.083*scale,cx+174,base-.556*scale),
                  180,360,fill='#77657b')
    draw.arc((cx-170,base-1.080*scale,cx+170,base-.566*scale),
             180,357,fill='#57434f',width=5)
    for sign in (-1,1):
        ex=cx+sign*.12*scale
        ez=base-.783*scale
        draw.ellipse((ex-38,ez-45,ex+38,ez+45),fill='#f9fcfa',
                     outline='#57434f',width=4)
        draw.ellipse((ex-22,ez-26,ex+22,ez+27),fill='#70c5ca')
        draw.ellipse((ex-12,ez-18,ex+12,ez+20),fill='#204f62')
        draw.ellipse((ex-10,ez-19,ex-1,ez-8),fill='#f9fcfa')
    mouth_y=base-.645*scale
    draw.arc((cx-40,mouth_y-23,cx+40,mouth_y+18),
             8,173,fill='#b87580',width=4)
    draw.text((17,15),'PLANAR SILHOUETTE / BEZIER GUIDE',font=font(17),fill='#57434f')
    draw.text((17,height-27),'Editable contour landmarks',font=font(16),fill='#756b73')
    return result


def label_image(image,label):
    image=ImageOps.exif_transpose(image.convert('RGB'))
    draw=ImageDraw.Draw(image)
    draw.rectangle((0,image.height-46,image.width,image.height),fill='#19252b')
    draw.text((15,image.height-36),label,font=font(24),fill='#f6f3ed')
    return image


def contact_sheet(root):
    size=418
    panel_h=459
    canvas=Image.new('RGB',(4*(size+18)+18,2*(panel_h+18)+120),'#172229')
    draw=ImageDraw.Draw(canvas)
    draw.text((26,21),'NOVA-07 / ORGANIC CHIBI',font=font(34),fill='#f2f0ea')
    draw.text((27,67),'Contour-built Blender sculpt  |  original owner art review',
              font=font(19),fill='#a4bfc1')
    for idx,name in enumerate(SHOTS):
        render=Image.open(root/'stills'/f'{name}.png')
        shot=ImageOps.fit(render,(size,size),method=Image.Resampling.LANCZOS)
        x=18+(idx%4)*(size+18)
        y=120+(idx//4)*(panel_h+18)
        canvas.paste(shot,(x,y))
        draw.text((x+8,y+size+9),name.upper(),font=font(20),fill='#e7e4e0')
    draw.text((26,canvas.height-33),'PRIVATE REVIEW • SCULPT STUDY • ART APPROVAL PENDING',
              font=font(16),fill='#9cb6b7')
    return canvas


def drawing_to_3d(root,previous):
    panel=540
    height=735
    canvas=Image.new('RGB',(panel*3+48,height+140),'#16242c')
    draw=ImageDraw.Draw(canvas)
    draw.text((28,21),'FROM DRAWN CURVES TO A SOFTER 3D CHARACTER',
              font=font(30),fill='#f3f1ea')
    draw.text((29,67),'Original NOVA-07 identity • Blender source remains editable',
              font=font(19),fill='#aec5c8')
    old=ImageOps.fit(Image.open(previous).convert('RGB'),(panel,height),
                     method=Image.Resampling.LANCZOS)
    sketch=sketch_panel(panel,height)
    rendered=ImageOps.fit(Image.open(root/'stills'/'hero.png').convert('RGB'),
                          (panel,height),method=Image.Resampling.LANCZOS)
    for index,(src,title) in enumerate(((old,'BEFORE / REMAPPED MESH'),
                                        (sketch,'DRAWN CONTOUR GUIDE'),
                                        (rendered,'AFTER / LOFTED SCULPT'))):
        x=12+index*(panel+12)
        canvas.paste(src,(x,116))
        draw.rectangle((x,116+height-46,x+panel,116+height),fill='#16242c')
        draw.text((x+12,116+height-37),title,font=font(20),fill='#fff9ec')
    return canvas


def package(root,previous,output_zip):
    if any(path.exists() for path in (
        root/'NOVA-07-Organic-Contact-Sheet.png',
        root/'NOVA-07-Drawing-to-3D.png',output_zip)):
        raise FileExistsError('Preview/package output already exists')
    required=[root/name for name in SOURCE]
    required += [root/'stills'/f'{shot}.png' for shot in SHOTS]
    required.append(root/'stills'/'render-manifest.json')
    required.append(previous)
    absent=[str(p) for p in required if not p.is_file()]
    if absent:
        raise FileNotFoundError('Missing exact inputs: '+str(absent))
    contact_sheet(root).save(root/'NOVA-07-Organic-Contact-Sheet.png')
    drawing_to_3d(root,previous).save(root/'NOVA-07-Drawing-to-3D.png')
    sources=[
        Path(__file__),
        Path(__file__).with_name('sculpt_nova_chibi.py'),
        Path(__file__).parents[2]/'3d-character-rigger/scripts/animate_nova.py',
        Path(__file__).parents[2]/'3d-scene-qa/scripts/audit_organic_sculpt.py',
    ]
    zip_sources=[(path,path.name) for path in required if path!=previous]
    zip_sources += [(root/name,name) for name in
                    ('NOVA-07-Organic-Contact-Sheet.png','NOVA-07-Drawing-to-3D.png')]
    zip_sources += [(p,'source/'+p.name) for p in sources]
    with zipfile.ZipFile(output_zip,'x',compression=zipfile.ZIP_DEFLATED) as archive:
        for path,name in zip_sources:
            relative=name if name.startswith('source/') else (
                'stills/'+path.name if path.parent.name=='stills' else path.name)
            archive.write(path,relative)
    with zipfile.ZipFile(output_zip) as archive:
        bad=archive.testzip()
        if bad:
            raise RuntimeError('Archive CRC mismatch: '+bad)
        members=len(archive.namelist())
    return {'state':'ORGANIC_ART_REVIEW_PACKAGED_NOT_OWNER_APPROVED',
            'archive':str(output_zip),'files':members,
            'archive_sha256':hashlib.sha256(output_zip.read_bytes()).hexdigest()}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,required=True)
    parser.add_argument('--previous-hero',type=Path,required=True)
    parser.add_argument('--zip',type=Path,required=True)
    args=parser.parse_args()
    if not args.root.is_absolute() or not args.root.is_dir():
        raise ValueError('Absolute existing artifact root required')
    if not args.zip.is_absolute() or args.zip.parent!=args.root:
        raise ValueError('Output ZIP must be a new file in artifact root')
    if not args.previous_hero.is_absolute():
        raise ValueError('Absolute previous render path required')
    print('NOVA_ORGANIC_PACKAGE='+json.dumps(package(args.root,args.previous_hero,args.zip)))


if __name__=='__main__':
    main()
