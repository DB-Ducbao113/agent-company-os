"""Compose a visual original V4/plush/vinyl comparison from saved PNG renders.

Uses Pillow, never downloads images and will not replace an existing review.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path


def compose(original,plush,vinyl,output):
    from PIL import Image,ImageDraw,ImageFont
    for source in (original,plush,vinyl):
        if not source.is_absolute() or not source.is_file() or source.suffix.lower()!='.png':
            raise ValueError('A real absolute PNG image is required')
    if not output.is_absolute() or not output.parent.is_dir() or output.suffix.lower()!='.png':
        raise ValueError('Output must be an absolute PNG under an existing folder')
    if output.exists():raise FileExistsError('Refusing overwrite: '+str(output))

    board=Image.new('RGB',(2130,830),(13,20,24))
    draw=ImageDraw.Draw(board)
    try:font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',26)
    except OSError:font=ImageFont.load_default()
    pictures=[('V4 / ORIGINAL',original,(210,213,209)),
              ('A / SOFT PLUSH',plush,(177,220,211)),
              ('B / COLLECTIBLE',vinyl,(194,181,239))]
    for i,(label,path,color) in enumerate(pictures):
        x=18+i*710
        with Image.open(path) as frame:
            resized=frame.convert('RGB').resize((690,690),Image.Resampling.LANCZOS)
        board.paste(resized,(x,24))
        draw.text((x+4,736),label,font=font,fill=color)
    draw.text((24,788),'NOVA-07  /  SAME CHARACTER   -   THREE DIFFERENT STYLES',
              font=font,fill=(150,175,174))
    board.save(output,'PNG',optimize=True)
    result={'status':'ORIGINAL_3D_RENDER_COMPARISON_READY',
            'size':[2130,830],'sha256':hashlib.sha256(output.read_bytes()).hexdigest(),
            'bytes':output.stat().st_size}
    return result


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--original',required=True,type=Path)
    parser.add_argument('--plush',required=True,type=Path)
    parser.add_argument('--vinyl',required=True,type=Path)
    parser.add_argument('--output',required=True,type=Path)
    args=parser.parse_args()
    print('CHIBI_CONTACT_RESULT='+json.dumps(compose(args.original,args.plush,
                                                      args.vinyl,args.output),sort_keys=True))


if __name__=='__main__':
    try:main()
    except (OSError,ValueError,ImportError) as e:
        print('CHIBI_CONTACT_ERROR='+str(e),file=sys.stderr)
        raise SystemExit(2) from e
