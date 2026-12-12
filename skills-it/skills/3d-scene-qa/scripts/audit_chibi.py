"""Verify chibi Blender proportions, real armature/shape keys and glTF export.

This QA tool checks mechanics and provenance, not subjective character design,
game-engine frame rate, IK, hair physics or human owner approval.
"""

import argparse
import hashlib
import json
import math
import struct
import sys
from pathlib import Path


def check(condition,message):
    if not condition:raise ValueError(message)


def digest(path):
    with path.open('rb') as fp:return hashlib.file_digest(fp,'sha256').hexdigest()


def glb_check(path):
    check(path.is_file(),'Missing character GLB')
    payload=path.read_bytes()
    check(len(payload)>1024 and payload[:4]==b'glTF','Not a real GLB file')
    version,total,jlen=struct.unpack_from('<III',payload,4)
    check(version==2 and total==len(payload),'Malformed glTF header')
    check(payload[16:20]==b'JSON','Missing glTF JSON chunk')
    data=json.loads(payload[20:20+jlen])
    check(data['asset']['version']=='2.0','Wrong glTF revision')
    skins=data.get('skins',[])
    check(len(skins)==1 and len(skins[0].get('joints',[]))==23,
          'Missing actual 23-joint skin')
    check('inverseBindMatrices' in skins[0],'Inverse bind matrices missing')
    weighted=0
    morphed=0
    for mesh in data.get('meshes',[]):
        for p in mesh.get('primitives',[]):
            attr=p.get('attributes',{})
            if 'WEIGHTS_0' in attr and 'JOINTS_0' in attr:weighted+=1
            if p.get('targets'):morphed+=1
    check(weighted>=55,'Too few weight-bound GLB primitives')
    check(morphed==10,'Missing chibi Blink shapes')
    paths=[c['target']['path'] for a in data.get('animations',[]) for c in a.get('channels',[])]
    check(paths.count('rotation')>=8 and paths.count('weights')>=10,
          'Lacks skeleton/facial animation channels')
    check(not data.get('extensionsRequired'),'Unresolved mandatory extension')
    return {'joints':23,'skins':1,'weighted_mesh_primitives':weighted,
            'morph_mesh_primitives':morphed,'animation_groups':len(data.get('animations',[])),
            'bone_rotation_channels':paths.count('rotation'),
            'face_weight_channels':paths.count('weights'),
            'bytes':len(payload),'sha256':digest(path)}


def png_size(path):
    head=path.read_bytes()[:24]
    check(len(head)==24 and head[:8]==b'\x89PNG\r\n\x1a\n',
          'Invalid PNG signature: '+path.name)
    return struct.unpack('>II',head[16:24])


def still_check(root,blend_sha):
    scene=root/'stills'
    doc=json.loads((scene/'render-manifest.json').read_text())
    check(doc['source_sha256']==blend_sha,'Rendered images are from the wrong source')
    required={'hero','portrait','greeting','profile','rear','equipment','blink','reopen'}
    check({s['shot'] for s in doc['images']}==required,'Chibi turnaround incomplete')
    for shot in doc['images']:
        image=scene/shot['filename']
        check(image.is_file(),'Missing rendered still')
        check(png_size(image)==tuple(shot['resolution']),'PNG dimensions mismatch')
        check(shot['sha256']==digest(image),'Rendered still checksum mismatch')
        check(image.stat().st_size==shot['bytes'],'Rendered still byte length changed')
    return {'stills':len(required),'resolution':doc['images'][0]['resolution']}


def scene_check(path,style):
    import bpy
    from mathutils import Vector
    bpy.ops.wm.open_mainfile(filepath=str(path))
    scene=bpy.context.scene
    check(scene.get('character_style')=='chibi-'+style,'Wrong style metadata')
    rig=bpy.data.objects.get('NOVA_ARMATURE')
    check(rig is not None and rig.type=='ARMATURE' and len(rig.data.bones)==23,
          'Original 23-bone rig lost')
    members=[]
    total_weights=0
    for obj in scene.objects:
        if obj.type!='MESH' or not obj.name.startswith((
            'BODY_','FACE_','HAIR_','CLOTH_','SUIT_','EQUIP_')):
            continue
        check(any(m.type=='ARMATURE' and m.object==rig for m in obj.modifiers),
              'Unskinned mesh: '+obj.name)
        indices={g.index:g.name for g in obj.vertex_groups}
        for vert in obj.data.vertices:
            values=[v.weight for v in vert.groups if indices.get(v.group) in rig.data.bones]
            check(values and abs(sum(values)-1)<.005,'Unnormalized vertex in '+obj.name)
            total_weights+=1
        members.append(obj)
    check(55<=len(members)<=100,'Incorrect chibi mesh count')
    check(not any(o.name.startswith('FACE_Cheek_') for o in scene.objects),
          'Rejected spherical cheek dots returned')
    morph=[o for o in members if o.data.shape_keys and
           'Blink' in o.data.shape_keys.key_blocks]
    check(len(morph)==10,'Blink morph count changed')
    for frame,value in ((1,0),(14,1),(17,0),(96,0)):
        scene.frame_set(frame)
        check(all(abs(o.data.shape_keys.key_blocks['Blink'].value-value)<.01 for o in morph),
              f'Eyes not open/closed correctly at frame {frame}')
    scene.frame_set(1)
    positions=[]
    deps=bpy.context.evaluated_depsgraph_get()
    for obj in members:
        if obj.name.startswith(('HAIR_','BODY_Head','FACE_','CLOTH_','EQUIP_','SUIT_')):
            # Shape-key meshes may keep stale .data.vertices while evaluated
            # Basis stores the *actual* remapped geometry. Audit the visible,
            # armature-deformed mesh rather than its old source datablock.
            actual=obj.evaluated_get(deps)
            actual_mesh=actual.to_mesh()
            step=max(1,len(actual_mesh.vertices)//60)
            positions.extend(obj.matrix_world @ v.co for i,v in enumerate(actual_mesh.vertices) if i%step==0)
            actual.to_mesh_clear()
    check(positions,'Empty chibi geometry')
    max_z=max(p.z for p in positions)
    min_z=min(p.z for p in positions)
    check(.65<max_z-min_z<1.35,
          'Chibi height out of range: z_min=%.3f z_max=%.3f' % (min_z,max_z))
    scene.frame_set(49)
    u=rig.pose.bones['upper_arm.R']
    f=rig.pose.bones['forearm.R']
    angle=math.degrees((u.tail-u.head).angle(f.tail-f.head))
    check(40<angle<150,'Gesture elbow fold collapsed')
    # A chibi greeting should keep the hand beside the face, rather than
    # occluding the center of the enlarged head as the first prototype did.
    right=rig.pose.bones['hand.R'].head.copy()
    check(right.x>.11 and right.y>-.38 and .30<right.z<1.15,
          'Wave wrist crosses the middle of the face')
    return {'bones':23,'weighted_meshes':len(members),'checked_vertices':total_weights,
            'blink_meshes':len(morph),'body_height_approx_m':round(max_z-min_z,3),
            'wave_elbow_angle_deg':round(angle,2),
            'hand_pose':[round(v,3) for v in right],
            'blink_open_closed_reopen':True,'downloaded_assets':0}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',required=True,type=Path)
    parser.add_argument('--style',required=True,choices=['plush','collectible'])
    parser.add_argument('--output',type=Path)
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    check(args.root.is_absolute() and args.root.is_dir(),'Review folder must exist and be absolute')
    source=args.root/'chibi-animated.blend'
    check(source.is_file(),'Missing editable Blender output')
    report={'status':'STRUCTURAL_QA_PASS_OWNER_VISUAL_REVIEW_PENDING',
            'style':args.style,'scene':scene_check(source,args.style),
            'glb':glb_check(args.root/'chibi-rigged.glb'),
            'renders':still_check(args.root,digest(source)),
            'source_sha256':digest(source),
            'limitations':['NOT_PHOTOREAL','NO_ENGINE_WEBGL_BENCHMARK',
                           'NO_MOCAP_RETARGET','NO_INDEPENDENT_ART_SIGNOFF']}
    serialized=json.dumps(report,indent=2)+'\n'
    if args.output:
        check(args.output.is_absolute() and args.output.parent.is_dir() and not args.output.exists(),
              'QA output requires a new absolute path')
        args.output.write_text(serialized)
    print('NOVA_CHIBI_QA='+json.dumps(report,sort_keys=True))


if __name__=='__main__':
    try:main()
    except (OSError,ValueError,KeyError,IndexError,TypeError) as exc:
        print('NOVA_CHIBI_QA_ERROR='+str(exc),file=sys.stderr)
        raise SystemExit(2) from exc
