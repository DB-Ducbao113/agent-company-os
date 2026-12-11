"""Mechanical QA for a real skinned character, facial morphs and final video.

Run inside Blender 5.x; source checking and exported GLB checking are separate.
No artistic signoff or independent human reviewer is asserted by this script.
"""

import argparse
import hashlib
import json
import math
import struct
import sys
from pathlib import Path


def must(condition, reason):
    if not condition:
        raise ValueError(reason)


def sha(path):
    with path.open("rb") as handle:
        return hashlib.file_digest(handle,"sha256").hexdigest()


def glb_inspect(path, revision='v3'):
    must(path.is_file(),"Missing character GLB")
    data=path.read_bytes()
    must(len(data)>4096 and data[:4]==b'glTF',"Invalid GLB signature")
    version, length, json_len=struct.unpack_from('<III',data,4)
    must(version==2 and length==len(data),"Invalid GLB version/length")
    must(data[16:20]==b'JSON',"Missing GLB JSON chunk")
    doc=json.loads(data[20:20+json_len])
    must(doc.get('asset',{}).get('version')=='2.0',"Not glTF 2.0")
    skins=doc.get('skins',[])
    must(len(skins)==1,"Character GLB must contain exactly one skin")
    skin=skins[0]
    must(len(skin.get('joints',[]))==23,"Unexpected joint count")
    must('inverseBindMatrices' in skin,"Missing inverse bind matrices")
    names={n.get('name') for n in doc['nodes']}
    must({'head','chest','upper_arm.R','forearm.R','thigh.L','shin.R'} <= names,
         "Required skeleton joint names missing")
    meshes=doc.get('meshes',[])
    weighted=0
    morph=0
    for mesh in meshes:
        for primitive in mesh['primitives']:
            attributes=primitive.get('attributes',{})
            if 'JOINTS_0' in attributes and 'WEIGHTS_0' in attributes:
                weighted+=1
            if primitive.get('targets'):
                morph+=1
    must(weighted>=120,"Too few skinned primitives in GLB")
    must(morph >= (10 if revision == 'v4' else 8), "Blink facial morphs missing")
    morph_channels=0
    bone_channels=0
    for clip in doc.get('animations',[]):
        for channel in clip['channels']:
            kind=channel['target'].get('path')
            if kind=='weights':morph_channels+=1
            if kind=='rotation':bone_channels+=1
    must(bone_channels>=8,"Actual animated bones missing from GLB")
    must(morph_channels >= (10 if revision == 'v4' else 8),
         "Animated facial blendshape tracks missing")
    must(not doc.get('extensionsRequired'),"Unsupported required glTF extension")
    return {'skins':len(skins),'joints':len(skin['joints']),
            'skinned_primitives':weighted,'morph_primitives':morph,
            'skeleton_rotation_channels':bone_channels,
            'facial_morph_animation_channels':morph_channels,
            'animations':len(doc.get('animations',[])),
            'meshes':len(meshes),'materials':len(doc.get('materials',[])),
            'bytes':len(data),'sha256':sha(path)}


def video_inspect(root, revision='v3'):
    receipt=root/'video-verification.log'
    movie=root/('NOVA-07-salute-4s-v4.mp4' if revision == 'v4' else 'NOVA-07-salute-4s.mp4')
    must(receipt.is_file() and movie.is_file(),"Missing MP4 or decode receipt")
    with movie.open('rb') as fp:
        head=fp.read(8)
    must(head[4:8]==b'ftyp',"Video does not contain MP4 ftyp signature")
    raw=receipt.read_text(encoding='utf-8')
    marker='VIDEO_VERIFICATION_RESULT='
    must(marker in raw,"No real video decode receipt")
    video=json.loads(raw.split(marker,1)[1].strip())
    must(video['codec_fourcc']=='avc1',"Video is not H.264")
    must(abs(video['duration_seconds']-4)<.04 and abs(video['frame_rate']-24)<.05,
         "Incorrect video duration/fps")
    must(video['width']==640 and video['height']==640,"Wrong square video frame")
    samples=video['decoded_timestamps_seconds']
    must(len(samples)==3 and samples[0]<samples[1]<samples[2],
         "Video did not decode three time-separated frames")
    return {'codec':video['codec_fourcc'],'duration_seconds':video['duration_seconds'],
            'fps':video['frame_rate'],'decoded_timestamps':samples,
            'bytes':movie.stat().st_size,'sha256':sha(movie)}


def png_dimensions(path):
    with path.open('rb') as fp:
        header=fp.read(24)
    must(len(header)==24 and header[:8]==b'\x89PNG\r\n\x1a\n',
         "Bad PNG header: "+path.name)
    return struct.unpack('>II',header[16:24])


def images_inspect(root, source_sha, revision='v3'):
    path=root/f'stills-{revision}/render-manifest.json'
    must(path.is_file(),"Missing stills manifest")
    stills=json.loads(path.read_text())
    must(stills.get('source_sha256')==source_sha,"Stills source does not match Blender file")
    required={'hero','greeting','portrait','profile','rear','equipment','blink'}
    if revision == 'v4':
        required.add('reopen')
    must({x['shot'] for x in stills['images']}==required,
         "Required camera views missing")
    for item in stills['images']:
        image=root/f'stills-{revision}'/item['filename']
        must(image.is_file() and png_dimensions(image)==(1024,1024),"Missing or wrongly-sized image")
        must(image.stat().st_size==item['bytes'] and sha(image)==item['sha256'],
             "Corrupt still: "+item['shot'])
    anim=root/f'motion-frames-{revision}/render-manifest.json'
    must(anim.is_file(),"Missing animation frame manifest")
    doc=json.loads(anim.read_text())
    must(doc.get('source_sha256')==source_sha,"Frame animation uses wrong scene revision")
    must(doc['camera']=='CAM_Action' and doc['resolution']==[640,640],"Wrong animated camera/resolution")
    must(doc['range']==[1,96] and doc['fps']==24,"Wrong 4-second animation timeline")
    must(len(doc['files'])==96,"Missing one or more original rendered frames")
    for n,item in enumerate(doc['files'],1):
        name=f'frame_{n:04d}.png'
        must(item['name']==name,"Frame index gap")
        frame=root/f'motion-frames-{revision}'/name
        must(frame.is_file() and png_dimensions(frame)==(640,640),"Frame missing/invalid: "+name)
        must(frame.stat().st_size==item['bytes'] and sha(frame)==item['sha256'],
             "Frame checksum changed: "+name)
    must(doc['files'][0]['sha256']!=doc['files'][-1]['sha256'],"No visible frame change")
    return {'still_count':len(required),'frame_count':96,'video_resolution':[640,640],
            'still_resolution':[1024,1024],'fps':24,'duration_seconds':4}


def blender_inspect(source, revision='v3'):
    import bpy
    bpy.ops.wm.open_mainfile(filepath=str(source))
    rig=bpy.data.objects.get('NOVA_ARMATURE')
    must(rig is not None and rig.type=='ARMATURE',"Missing actual Blender armature")
    must(len(rig.data.bones)==23,"Blender skeleton bone count mismatch")
    candidates=[]
    weight_samples=0
    total_vertices=0
    for obj in bpy.context.scene.objects:
        if obj.type!='MESH' or not obj.name.startswith(('BODY_','FACE_','HAIR_','CLOTH_','SUIT_','EQUIP_')):
            continue
        modifiers=[m for m in obj.modifiers if m.type=='ARMATURE' and m.object==rig]
        must(len(modifiers)==1,"Mesh lacks an armature modifier: "+obj.name)
        must(obj.vertex_groups,"Mesh has no bone weight groups: "+obj.name)
        groups={g.index:g.name for g in obj.vertex_groups}
        for vertex in obj.data.vertices:
            weights=[item.weight for item in vertex.groups if groups.get(item.group) in rig.data.bones]
            must(weights,"Unweighted vertex in "+obj.name)
            must(all(0<=w<=1.00001 for w in weights) and abs(sum(weights)-1)<.005,
                 "Bone weights are not normalized: "+obj.name)
            total_vertices+=1
        candidates.append(obj)
    must(len(candidates)>=125,"Unexpected skinned geometry count")
    morphs=[obj for obj in candidates if obj.data.shape_keys and
            'Blink' in obj.data.shape_keys.key_blocks]
    must(len(morphs) == (10 if revision == 'v4' else 8),
         "Blender Blink shape key count mismatch")
    if revision == 'v4':
        must(not any(o.name.startswith('FACE_Cheek_') for o in bpy.context.scene.objects),
             'Owner-requested cheek dots still exist')
        earpiece=bpy.data.objects.get('EQUIP_Comms_Earpiece')
        inner=bpy.data.objects.get('FACE_Ear_Inner_R')
        must(earpiece is not None and inner is not None,'Missing ear or headset')
        ear_offset=(earpiece.location-inner.location).length
        must(ear_offset<.012,'Comms headset is off-center from ear canal')
    else:
        ear_offset=None
    scene=bpy.context.scene
    scene.frame_set(1)
    p1=rig.pose.bones['hand.R'].head.copy()
    stable=rig.pose.bones['hand.L'].head.copy()
    original_morph=morphs[0].data.shape_keys.key_blocks['Blink'].value
    scene.frame_set(49)
    p2=rig.pose.bones['hand.R'].head.copy()
    stable2=rig.pose.bones['hand.L'].head.copy()
    must(p2.z-p1.z>.55,"Armature greeting does not lift hand near face")
    must((stable2-stable).length<.2,"Left hand unexpected large deformation")
    scene.frame_set(14)
    must(all(obj.data.shape_keys.key_blocks['Blink'].value>.99 for obj in morphs),
         "Blink morph not active in closed-eye frame")
    scene.frame_set(1)
    must(all(obj.data.shape_keys.key_blocks['Blink'].value<.01 for obj in morphs),
         "Blink morph not reset on frame 1")
    if revision == 'v4':
        scene.frame_set(17)
        must(all(obj.data.shape_keys.key_blocks['Blink'].value<.01 for obj in morphs),
             'Blink does not reopen on frame 17')
        scene.frame_set(96)
        must(all(obj.data.shape_keys.key_blocks['Blink'].value<.01 for obj in morphs),
             'Blink remains shut at end of clip')
        scene.frame_set(49)
        upper=rig.pose.bones['upper_arm.R']
        lower=rig.pose.bones['forearm.R']
        flex=math.degrees((upper.tail-upper.head).angle(lower.tail-lower.head))
        must(65 <= flex <= 125,
             'Right elbow lacks a clear angular fold: %.1f degrees' % flex)
    else:
        flex=None
    # Position of one real mesh vertex moves as a consequence of the bone rig.
    mesh=next(obj for obj in candidates if obj.name=='CLOTH_Sleeve_Weighted_R')
    scene.frame_set(1)
    deps=bpy.context.evaluated_depsgraph_get()
    v0=mesh.evaluated_get(deps).to_mesh()
    first=mesh.matrix_world @ v0.vertices[0].co.copy()
    scene.frame_set(49)
    deps=bpy.context.evaluated_depsgraph_get()
    v1=mesh.evaluated_get(deps).to_mesh()
    latter=mesh.matrix_world @ v1.vertices[0].co.copy()
    must((latter-first).length>.14,"Rig is not actually deforming the arm sleeve mesh")
    return {'bones':len(rig.data.bones),'skinned_meshes':len(candidates),
            'verified_vertex_weights':total_vertices,'facial_morph_meshes':len(morphs),
            'hand_raise_meters':round(p2.z-p1.z,4),
            'deforming_sleeve_vertex_motion_meters':round((latter-first).length,4),
            'blink_active_at_frame':14,
            'blink_reopen_verified_at_frames':[17,96] if revision=='v4' else [],
            'earpiece_offset_meters':round(ear_offset,4) if ear_offset is not None else None,
            'right_elbow_fold_degrees':round(flex,2) if flex is not None else None}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,required=True)
    parser.add_argument('--output',type=Path)
    parser.add_argument('--revision',choices=['v3','v4'],default='v3')
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    root=args.root
    must(root.is_absolute() and root.is_dir(),"Absolute review directory required")
    source=root/f'NOVA-07-animated-{args.revision}.blend'
    must(source.is_file(),"Missing editable animated Blender source")
    source_sha=sha(source)
    report={'state':'CHARACTER_MECHANICAL_QA_PASS_OWNER_ART_APPROVAL_PENDING',
            'source_sha256':source_sha,
            'blender':blender_inspect(source,args.revision),
            'glb':glb_inspect(root/f'NOVA-07-rigged-{args.revision}.glb',args.revision),
            'images':images_inspect(root,source_sha,args.revision),
            'video':video_inspect(root,args.revision),
            'limitations':['NOT_PHOTOREAL','NO_FULL_FACS','NO_HAIR_OR_CLOTH_SIM',
                           'NO_IK_ROOT_MOTION_VALIDATION','NO_TARGET_BROWSER_RUNTIME',
                           'NO_INDEPENDENT_ART_OR_GATES_APPROVAL']}
    serialized=json.dumps(report,indent=2)+'\n'
    if args.output:
        must(args.output.is_absolute() and args.output.parent.is_dir() and not args.output.exists(),
             "Output report requires an absolute new-only file")
        args.output.write_text(serialized)
    print('CHARACTER_QA_RESULT='+json.dumps(report,sort_keys=True))


if __name__=='__main__':
    try:main()
    except (OSError,ValueError,KeyError,TypeError,IndexError) as exc:
        print('CHARACTER_QA_ERROR='+str(exc),file=sys.stderr)
        raise SystemExit(2) from exc
