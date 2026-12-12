"""Mechanical audit of the contour-built NOVA-07 Blender/GLB character.

This checks the actual scene and GLB bytes. Visual approval stays separate.
"""

import argparse
import json
import math
import struct
import sys
from pathlib import Path


def glb_json(path):
    raw=path.read_bytes()
    if raw[:4]!=b'glTF' or len(raw)<20:
        raise ValueError('Not a glTF binary file')
    magic,version,total=struct.unpack_from('<III',raw,0)
    if version!=2 or total!=len(raw):
        raise ValueError('Invalid GLB version or declared size')
    length,chunk_type=struct.unpack_from('<II',raw,12)
    if chunk_type!=0x4e4f534a:
        raise ValueError('Missing GLB JSON chunk')
    return json.loads(raw[20:20+length])


def run(source,glb,report):
    import bpy

    if not source.is_file() or not glb.is_file() or report.exists():
        raise ValueError('Existing input files and a new-only report are required')
    bpy.ops.wm.open_mainfile(filepath=str(source))
    scene=bpy.context.scene
    rig=bpy.data.objects.get('NOVA_ARMATURE')
    assert rig is not None and len(rig.data.bones)==23
    objects=[o for o in scene.objects if o.type=='MESH' and
             o.name.startswith(('BODY_','FACE_','HAIR_','CLOTH_','SUIT_','EQUIP_'))]
    assert len(objects)>=25
    joints={bone.name for bone in rig.data.bones}
    inspected=0
    total_vertices=0
    max_error=0
    for obj in objects:
        assert any(mod.type=='ARMATURE' and mod.object==rig for mod in obj.modifiers),obj.name
        assert obj.parent==rig,obj.name
        assert all(face.area>1e-11 for face in obj.data.polygons),obj.name
        group_names={group.index:group.name for group in obj.vertex_groups}
        for vertex in obj.data.vertices:
            values=[member.weight for member in vertex.groups
                    if group_names[member.group] in joints]
            assert values and all(weight>0 for weight in values),obj.name
            difference=abs(1-sum(values))
            max_error=max(max_error,difference)
            assert difference<.0001,obj.name
            total_vertices+=1
        inspected+=1

    morphs=[o for o in objects if o.data.shape_keys and
            'Blink' in o.data.shape_keys.key_blocks]
    assert len(morphs)==10,len(morphs)
    blink_values={}
    for frame,expected in ((1,0),(14,1),(17,0),(96,0)):
        scene.frame_set(frame)
        values=[o.data.shape_keys.key_blocks['Blink'].value for o in morphs]
        assert all(abs(v-expected)<.001 for v in values),(frame,values)
        blink_values[frame]=values[0]

    rig.pose.bones['forearm.R'].rotation_mode='XYZ'
    scene.frame_set(1)
    rest=rig.pose.bones['forearm.R'].matrix.copy()
    scene.frame_set(49)
    wave=rig.pose.bones['forearm.R'].matrix.copy()
    movement=sum(abs(rest[i][j]-wave[i][j]) for i in range(3) for j in range(4))
    assert movement>.1,'Wave bone did not move'

    data=glb_json(glb)
    assert len(data.get('skins',[]))==1
    assert len(data['skins'][0]['joints'])==23
    primitives=[p for mesh in data.get('meshes',[]) for p in mesh['primitives']]
    assert len(primitives)>=25
    assert all({'JOINTS_0','WEIGHTS_0'}<=set(p.get('attributes',{})) for p in primitives)
    morph_primitives=sum(bool(p.get('targets')) for p in primitives)
    assert morph_primitives>=10
    channels=sum(len(action.get('channels',[])) for action in data.get('animations',[]))
    assert channels>10
    assert all(not node.get('name','').startswith('GUIDE_') for node in data['nodes'])
    result={'status':'MECHANICAL_AUDIT_PASS_VISUAL_APPROVAL_PENDING',
            'source':str(source),'glb':str(glb),
            'armature_bones':len(rig.data.bones),
            'skinned_character_meshes':inspected,
            'weighted_vertices':total_vertices,
            'max_weight_normalization_error':round(max_error,8),
            'animated_wave_matrix_delta':round(movement,5),
            'blink_keyframe_values':blink_values,
            'glb_skins':len(data['skins']),
            'glb_joints':len(data['skins'][0]['joints']),
            'glb_skinned_primitives':len(primitives),
            'glb_morph_primitives':morph_primitives,
            'glb_animation_channels':channels,
            'not_tested':['human art approval','in-engine live playback',
                          'mobile memory and FPS','IK foot contact']}
    report.write_text(json.dumps(result,indent=2)+'\n')
    print('NOVA_ORGANIC_QA_RESULT='+json.dumps(result,sort_keys=True))


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--scene',type=Path,required=True)
    p.add_argument('--glb',type=Path,required=True)
    p.add_argument('--report',type=Path,required=True)
    args=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    if not all(v.is_absolute() for v in (args.scene,args.glb,args.report)):
        raise ValueError('Absolute paths required')
    run(args.scene,args.glb,args.report)


if __name__=='__main__':
    main()
