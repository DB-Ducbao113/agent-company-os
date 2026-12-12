"""Pose NOVA's real armature, animate facial morphs and export skinned glTF.

Creates a new editable .blend; never modifies the source nor overwrites output.
"""

import argparse
import json
import math
import sys
from pathlib import Path


def parse(argv):
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--scene',type=Path,required=True)
    p.add_argument('--output',type=Path,required=True)
    p.add_argument('--glb',type=Path)
    p.add_argument('--manifest',type=Path)
    return p.parse_args(argv[argv.index('--')+1:] if '--' in argv else [])


def preflight(opts):
    if not opts.scene.is_absolute() or opts.scene.suffix.lower()!='.blend' or not opts.scene.is_file():
        raise ValueError('Must supply an existing absolute source .blend')
    for path,suffix in ((opts.output,'.blend'),(opts.glb,'.glb'),(opts.manifest,'.json')):
        if path is None:continue
        if not path.is_absolute() or path.suffix.lower()!=suffix or not path.parent.is_dir():
            raise ValueError(f'Output must be absolute and end with {suffix}')
        if path.exists():raise FileExistsError('Refusing overwrite: '+str(path))


def animate(opts):
    import bpy
    from mathutils import Vector

    bpy.ops.wm.open_mainfile(filepath=str(opts.scene))
    scene=bpy.context.scene
    rig=bpy.data.objects.get('NOVA_ARMATURE')
    if not rig or rig.type!='ARMATURE':raise ValueError('NOVA_ARMATURE not found')
    required={'root','spine','chest','neck','head','upper_arm.L','upper_arm.R',
              'forearm.L','forearm.R','thigh.L','thigh.R','shin.L','shin.R'}
    if not required <= set(rig.pose.bones.keys()):
        raise ValueError('Incomplete humanoid skeleton')
    scene.frame_start,scene.frame_end,scene.render.fps=1,96,24

    # FK action with restrained weight transfer, chest/breathing and an arm
    # greeting. This is NOT a certified production locomotion/IK rig.
    degrees=math.radians
    poses={
        1:{'root':(0,0,0),'spine':(0,0,0),'chest':(0,0,0),'head':(0,0,0),
           'upper_arm.R':(0,0,0),'forearm.R':(0,0,0),'upper_arm.L':(0,0,0),
           'forearm.L':(0,0,0),'thigh.L':(0,0,0),'thigh.R':(0,0,0)},
        19:{'root':(0,0,0),'spine':(1,0,0),'chest':(-2,0,0),'head':(-3,2,0),
            'upper_arm.R':(-6,-4,3),'forearm.R':(0,2,0),'upper_arm.L':(3,0,0),
            'forearm.L':(0,0,0),'thigh.L':(0,0,0),'thigh.R':(0,0,0)},
        42:{'root':(0,0,0),'spine':(-2,0,0),'chest':(-4,3,4),'head':(-4,-3,4),
            'upper_arm.R':(-30,0,-120),'forearm.R':(-25,-57,-57),
            'upper_arm.L':(6,10,-5),'forearm.L':(-7,0,0),
            'thigh.L':(3,0,0),'thigh.R':(-4,0,0)},
        59:{'root':(0,0,0),'spine':(-1,0,0),'chest':(-2,2,2),'head':(-5,0,1),
            'upper_arm.R':(-30,0,-120),'forearm.R':(-30,-60,-60),
            'upper_arm.L':(5,6,-3),'forearm.L':(-5,0,0),
            'thigh.L':(3,0,0),'thigh.R':(-3,0,0)},
        80:{'root':(0,0,0),'spine':(1,0,0),'chest':(1,0,0),'head':(0,2,0),
            'upper_arm.R':(-8,0,-25),'forearm.R':(0,-4,0),
            'upper_arm.L':(0,0,0),'forearm.L':(0,0,0),
            'thigh.L':(0,0,0),'thigh.R':(0,0,0)},
        96:{'root':(0,0,0),'spine':(0,0,0),'chest':(0,0,0),'head':(0,0,0),
            'upper_arm.R':(0,0,0),'forearm.R':(0,0,0),'upper_arm.L':(0,0,0),
            'forearm.L':(0,0,0),'thigh.L':(0,0,0),'thigh.R':(0,0,0)},
    }
    bones=set()
    for frame, action in poses.items():
        for bone_name, xyz in action.items():
            bone=rig.pose.bones[bone_name]
            bone.rotation_mode='XYZ'
            bone.rotation_euler=tuple(degrees(v) for v in xyz)
            bone.keyframe_insert(data_path='rotation_euler',frame=frame,group=bone_name)
            bones.add(bone_name)
    # V4 owner correction: pivot the forearm at a clearly angular ~75-degree
    # elbow rather than sweeping an almost-straight arm as one rubber arc.
    # Keep the elbow hinge stable and animate the wrist independently.
    for frame, rot in ((42,(-25,-57,-57)),(49,(-30,-60,-60)),
                       (53,(-30,-60,-60)),(59,(-30,-60,-60))):
        arm=rig.pose.bones['forearm.R']
        arm.rotation_euler=tuple(degrees(v) for v in rot)
        arm.keyframe_insert(data_path='rotation_euler',frame=frame,group='forearm.R')
    is_chibi=scene.get('character_style','').startswith('chibi-')
    if is_chibi:
        # Short-armed figures need a small wave next to the ear, not an adult
        # salute bringing the enlarged mitten in front of the face.
        for frame,rotation in ((42,(30,0,-180)),(49,(20,0,-170)),
                               (53,(30,0,-180)),(59,(25,0,-175))):
            arm=rig.pose.bones['forearm.R']
            arm.rotation_euler=tuple(degrees(v) for v in rotation)
            arm.keyframe_insert(data_path='rotation_euler',frame=frame,group='forearm.R')
    for frame, gesture in ((1,0),(19,0),(42,0),(49,24),
                           (53,-15),(59,18),(80,0),(96,0)):
        hand=rig.pose.bones['hand.R']
        hand.rotation_mode='XYZ'
        hand.rotation_euler=(0,0,degrees(gesture))
        hand.keyframe_insert(data_path='rotation_euler',frame=frame,group='hand.R')

    # True per-vertex shape key animation, triggered on both eyes and pupils.
    expression=[]
    for obj in bpy.data.objects:
        if not obj.name.startswith('FACE_Eye_') or obj.type!='MESH':continue
        if not obj.data.shape_keys or 'Blink' not in obj.data.shape_keys.key_blocks:continue
        morph=obj.data.shape_keys.key_blocks['Blink']
        for t,value in ((1,0),(12,0),(14,1),(17,0),(42,0),
                        (44,1),(47,0),(71,0),(73,1),(76,0),(96,0)):
            morph.value=value
            morph.keyframe_insert(data_path='value',frame=t)
        expression.append(obj.name)

    # Camera travel is dimensioned for the actual rig variant. Do not reuse
    # the human-sized travel radius for a 1.1 m chibi character.
    camera=bpy.data.objects.get('CAM_Action')
    if not camera or camera.type!='CAMERA':raise ValueError('Action camera missing')
    if is_chibi:
        camera_locs=((1,(1.22,-2.08,1.10)),(32,(.98,-2.15,1.10)),
                     (65,(.24,-2.20,1.06)),(96,(-.80,-2.16,1.07)))
        look_target=Vector((0,-.03,.55))
    else:
        camera_locs=((1,(1.82,-3.00,1.92)),(32,(1.23,-3.10,1.92)),
                     (65,(.25,-3.24,1.88)),(96,(-.80,-3.12,1.91)))
        look_target=Vector((0,-.05,1.12))
    for frame,pos in camera_locs:
        camera.location=pos
        camera.rotation_euler=(look_target-camera.location).to_track_quat('-Z','Y').to_euler()
        camera.keyframe_insert(data_path='location',frame=frame)
        camera.keyframe_insert(data_path='rotation_euler',frame=frame)
    scene.camera=camera
    scene['character_animation']='NOVA-07 / idle → look → greet → return'
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(opts.output))

    if opts.glb:
        # Export only character mesh and skeleton; studio floor, lights and
        # review cameras stay in Blender so the GLB can be used in Three.js.
        bpy.ops.object.select_all(action='DESELECT')
        selections=[]
        for obj in scene.objects:
            if obj.type=='ARMATURE' and obj == rig:
                obj.select_set(True);selections.append(obj.name)
            elif obj.type=='MESH' and obj.name.startswith((
                'BODY_','FACE_','HAIR_','CLOTH_','SUIT_','EQUIP_')):
                obj.select_set(True);selections.append(obj.name)
        min_exported=(26 if scene.get('character_style')=='chibi-sculpt'
                      else 60 if is_chibi else 100)
        if len(selections)<min_exported:
            raise ValueError('Not enough skinned mesh objects selected')
        bpy.context.view_layer.objects.active=rig
        bpy.ops.export_scene.gltf(filepath=str(opts.glb),export_format='GLB',
                                  use_selection=True,export_animations=True,
                                  export_animation_mode='SCENE',
                                  export_morph=True,export_skins=True,
                                  export_cameras=False,export_lights=False)

    report={'state':'RIG_ANIMATED_AND_EXPORTED_NOT_INDEPENDENTLY_ACCEPTED',
            'character':'NOVA-07 / Field Navigator',
            'armature_name':rig.name,'bones':len(rig.data.bones),
            'animated_bones':sorted(bones),'facial_morph_meshes':sorted(expression),
            'frames':[1,96],'fps':24,'sequence':'idle-look-greet-return',
            'exported_character_only':True,'source':str(opts.output),
            'glb':str(opts.glb) if opts.glb else None}
    if opts.manifest:opts.manifest.write_text(json.dumps(report,indent=2)+'\n')
    print('NOVA_RIG_RESULT='+json.dumps(report,sort_keys=True))


def main():
    options=parse(sys.argv)
    preflight(options)
    animate(options)


if __name__=='__main__':
    try:main()
    except (OSError,ValueError,RuntimeError) as error:
        print('NOVA_RIG_ERROR='+str(error),file=sys.stderr)
        raise SystemExit(2) from error
