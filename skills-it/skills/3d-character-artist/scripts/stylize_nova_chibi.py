"""Make a softer 2.5-head chibi from the original NOVA V4 Blender rig.

Converts all bound mesh vertices, shape keys and *rest bone endpoints* through
one piecewise continuous proportion map. No rig removal, external assets,
unsafe overwrite or claim that a chibi stylization is human anatomy.

blender -b --factory-startup --python-exit-code 3 --python stylize_nova_chibi.py --
    --scene /absolute/NOVA-07-base-v4.blend --output /absolute/NOVA-chibi.blend
    --style plush --manifest /absolute/NOVA-chibi.json
"""

import argparse
import json
import math
import sys
from pathlib import Path


def arguments(argv):
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--scene',type=Path,required=True)
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--manifest',type=Path)
    parser.add_argument('--style',choices=['plush','collectible'],default='plush')
    return parser.parse_args(argv[argv.index('--')+1:] if '--' in argv else [])


def validate(options):
    if not options.scene.is_absolute() or options.scene.suffix.lower()!='.blend' or not options.scene.is_file():
        raise ValueError('An existing absolute source .blend is required')
    for path,suffix in ((options.output,'.blend'),(options.manifest,'.json')):
        if path is None:continue
        if not path.is_absolute() or path.suffix.lower()!=suffix or not path.parent.is_dir():
            raise ValueError('Output must have an existing absolute parent and '+suffix+' extension')
        if path.exists():raise FileExistsError('Refusing to overwrite '+str(path))
    if options.output.resolve()==options.scene.resolve():
        raise ValueError('Do not overwrite source character')


# Measured vertical body zones: foot | short legs | small torso | oversized
# head. The curve is continuous, avoiding a seam across skin-bound meshes.
ZONE_Z=(0.0,.16,1.03,1.56,1.97)
PLUSH_Z=(0.0,.090,.310,.525,1.045)
VINYL_Z=(0.0,.095,.360,.575,1.105)


def map_height(z,style):
    dest=PLUSH_Z if style=='plush' else VINYL_Z
    if z<=ZONE_Z[0]:return dest[0]+.68*z
    if z>=ZONE_Z[-1]:return dest[-1]+(z-ZONE_Z[-1])*1.10
    for i in range(len(ZONE_Z)-1):
        if z<=ZONE_Z[i+1]:
            alpha=(z-ZONE_Z[i])/(ZONE_Z[i+1]-ZONE_Z[i])
            return dest[i]*(1-alpha)+dest[i+1]*alpha
    raise AssertionError('unreachable')


def scale_xy(z,style):
    if z<=.20:return .84 if style=='plush' else .81
    if z<=1.03:return .86 if style=='plush' else .83
    if z<=1.56:return 1.03 if style=='plush' else .94
    return 1.83 if style=='plush' else 1.70


def remap_xyz(co,style):
    from mathutils import Vector
    x,y,z=co
    # Mildly enlarged belly and hips soften the stiff V4 uniform silhouette.
    waist=1+.12*math.exp(-((z-1.14)/.24)**2)
    scale=scale_xy(z,style)*waist
    if .75<z<1.56 and abs(x)>.20:
        # Soft, short chibi arms: squeeze horizontal arm reach outward of the
        # torso, applying exactly the same map to armature rest endpoints.
        x=math.copysign(.20+(abs(x)-.20)*.68,x)
    return Vector((x*scale,y*scale,map_height(z,style)))


def do_stylization(options):
    import bpy
    from mathutils import Vector

    bpy.ops.wm.open_mainfile(filepath=str(options.scene))
    scene=bpy.context.scene
    rig=bpy.data.objects.get('NOVA_ARMATURE')
    if not rig or rig.type!='ARMATURE' or len(rig.data.bones)!=23:
        raise ValueError('V4 humanoid rig with 23 bones is required')

    style=options.style
    scene['character_style']='chibi-'+style
    scene['proportion_design']='2.4-2.6-head original stylized doll; no measured human anatomy'
    scene['style_asset_rights']='Generated locally from original NOVA V4; no internet assets'

    # Physical stage/camera/light are unchanged by this map; remove the old
    # large stage text and small parts that make a toy look like a hard robot.
    removable_prefixes=(
        'HAIR_HandSculpted_Lock_', 'HAIR_Forehead_Swept_Bang_',
        'CLOTH_Elbow_Reinforcement_', 'CLOTH_Knee_Plate_',
        'SUIT_Padded_Shoulder_', 'SUIT_Trim_Deltoid_',
        'EQUIP_Boot_Lacing_', 'BODY_Glove_Finger_',
        'SUIT_Pocket_Welt_', 'SUIT_Pocket_', 'SUIT_Front_Seam_', 'BODY_Thumb_',
        'FACE_Brow_', 'FACE_Nose_Tip', 'FACE_Lower_Lip',
        'FACE_Smile_Contour', 'CLOTH_Cuff_Refined_',
    )
    removed=[]
    for obj in list(scene.objects):
        if obj.name.startswith(removable_prefixes):
            removed.append(obj.name)
            bpy.data.objects.remove(obj,do_unlink=True)

    # Retain the soft armor-free suit, smart ear radio, belt and face morphs.
    # Convert mesh and every shape key in the same rest space as bone endpoints.
    modified=[]
    for obj in list(scene.objects):
        if obj.type!='MESH' or not obj.name.startswith(('BODY_','FACE_','HAIR_','CLOTH_','SUIT_','EQUIP_')):
            continue
        old_matrix=obj.matrix_world.copy()
        old_matrix_inverse=old_matrix.inverted()
        mesh=obj.data
        if mesh.shape_keys:
            blocks=mesh.shape_keys.key_blocks
            for key in blocks:
                for vert in key.data:
                    before=old_matrix@vert.co
                    vert.co=old_matrix_inverse@remap_xyz(before,style)
        else:
            for vert in mesh.vertices:
                vert.co=old_matrix_inverse@remap_xyz(old_matrix@vert.co,style)
        mesh.update()
        modified.append(obj.name)

    bpy.ops.object.select_all(action='DESELECT')
    rig.select_set(True)
    bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode='EDIT')
    # Edit joints explicitly, rather than stretching a child armature object:
    # the glTF inverse bind matrices must match the new skinned mesh positions.
    for bone in rig.data.edit_bones:
        head=remap_xyz(bone.head.copy(),style)
        tail=remap_xyz(bone.tail.copy(),style)
        if (head-tail).length<.004:
            raise ValueError('Rest bone collapsed after proportion map: '+bone.name)
        bone.head=head
        bone.tail=tail
    bpy.ops.object.mode_set(mode='OBJECT')

    def color_material(name,rgb,metal=None,rough=None):
        mat=bpy.data.materials.get(name)
        if not mat:return
        mat.diffuse_color=(*rgb,1)
        if mat.use_nodes:
            bsdf=mat.node_tree.nodes.get('Principled BSDF')
            if bsdf:
                bsdf.inputs['Base Color'].default_value=(*rgb,1)
                if metal is not None:bsdf.inputs['Metallic'].default_value=metal
                if rough is not None:bsdf.inputs['Roughness'].default_value=rough

    skin=(.82,.53,.42) if style=='plush' else (.88,.60,.46)
    eyes=(.93,.91,.85)
    main=(.22,.60,.53) if style=='plush' else (.39,.38,.66)
    secondary=(.115,.30,.30) if style=='plush' else (.22,.19,.41)
    accent=(.95,.61,.39) if style=='plush' else (.99,.73,.49)
    boots=(.29,.26,.30) if style=='plush' else (.28,.23,.38)
    for name,properties in {
        'NOVA_Skin_Warm_Clay':(skin,0,.65),
        'NOVA_Eye_Sclera':(eyes,0,.25),
        'NOVA_Iris_Petrol':((.05,.40,.47) if style=='plush' else (.21,.35,.68),.13,.18),
        'NOVA_Pupil_Black':((.012,.020,.028),0,.16),
        'NOVA_Hair_Espresso':((.05,.026,.028) if style=='plush' else (.055,.038,.090),.02,.61),
        'NOVA_Hair_Copper_Ribbon':((.24,.13,.11),.04,.45),
        'NOVA_FieldSuit_StormTeal':(main,.02,.78 if style=='plush' else .32),
        'NOVA_Suit_CharcoalPanels':(secondary,.05,.68),
        'NOVA_Tech_Fabric_Obsidian':(secondary,.03,.65),
        'NOVA_Pants_Graphite':((.36,.54,.54) if style=='plush' else (.54,.51,.74),.02,.77),
        'NOVA_Boots_CinderLeather':(boots,.05,.68),
        'NOVA_Harness_RustLeather':(accent,.05,.60),
        'NOVA_Safety_Orange':(accent,.03,.54),
        'NOVA_SatinTitanium':((.72,.78,.79),.32,.35),
        'NOVA_Burnished_Brass':(accent,.30,.40),
        'NOVA_Lips_DustyRose':((.60,.30,.34),0,.70),
        'NOVA_Studio_Backdrop':((.77,.80,.79) if style=='plush' else (.16,.20,.28),0,.84),
        'NOVA_Studio_Obsidian':((.70,.71,.70) if style=='plush' else (.13,.15,.21),.10,.50),
    }.items():color_material(name,*properties)

    hairmat=bpy.data.materials.get('NOVA_Hair_Espresso')
    skinmat=bpy.data.materials.get('NOVA_Skin_Warm_Clay')
    if not hairmat or not skinmat:raise ValueError('Missing expected original PBR materials')

    def sphere(name,world_position,scale,material,collection_name,bone):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=28,radius=1,location=world_position)
        obj=bpy.context.object
        obj.name=name
        obj.scale=scale
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        for coll in list(obj.users_collection):coll.objects.unlink(obj)
        collection=bpy.data.collections.get(collection_name)
        if not collection:raise ValueError('Missing intended collection: '+collection_name)
        collection.objects.link(obj)
        obj.data.materials.append(material)
        for face in obj.data.polygons:face.use_smooth=True
        group=obj.vertex_groups.new(name=bone)
        group.add(list(range(len(obj.data.vertices))),1.0,'REPLACE')
        mod=obj.modifiers.new('NOVA_Chibi_Skinned','ARMATURE')
        mod.object=rig
        obj.parent=rig
        return obj

    def source_position_to_chibi(x,y,z):
        return remap_xyz(Vector((x,y,z)),style)

    # Replace V4's thirty sausage-like hair spikes by a few broad soft bangs.
    # Their geometry is real bound mesh and follows the chibi head bone.
    hair_specs=[
        ('cap',(0,.016,1.82),(.154,.132,.112)),
        ('fringe_center',(0,-.095,1.81),(.068,.043,.064)),
        ('fringe_left',(-.068,-.086,1.801),(.070,.042,.064)),
        ('fringe_right',(.072,-.086,1.804),(.072,.041,.061)),
        ('side_left',(-.129,-.009,1.754),(.055,.083,.081)),
        ('side_right',(.131,-.005,1.755),(.054,.083,.081)),
        ('back_left',(-.074,.103,1.78),(.073,.062,.097)),
        ('back_right',(.074,.103,1.78),(.073,.062,.097)),
    ]
    added=[]
    for name,position,dimensions in hair_specs:
        location=source_position_to_chibi(*position)
        ratio=1.83 if style=='plush' else 1.70
        shape=(dimensions[0]*ratio,dimensions[1]*ratio,dimensions[2]*1.11)
        obj=sphere('HAIR_Chibi_'+name,location,shape,hairmat,'04_Hair','head')
        if name.startswith('fringe'):
            obj.rotation_euler[1]=-.12 if 'left' in name else .12
        added.append(obj.name)

    # Softer cheeks are shallow ellipsoids integrated with the large head,
    # never the previously rejected protruding circular badge-mesh defects.
    # The cheek blush is a material tint rather than two actual small balls.
    cheek_mat=bpy.data.materials.new('NOVA_Chibi_Cheek_Tint')
    cheek_mat.diffuse_color=(.94,.44,.44,1)
    cheek_mat.use_nodes=True
    shade=cheek_mat.node_tree.nodes.get('Principled BSDF')
    shade.inputs['Base Color'].default_value=(.94,.44,.44,1)
    shade.inputs['Roughness'].default_value=.87
    # No cheek sphere is created. The natural complexion is kept smooth.

    # Existing eye groups become visibly larger and lower on the enlarged
    # face. Apply to each morph block too, preserving open/closed topology.
    for obj in list(scene.objects):
        if obj.type!='MESH' or not obj.name.startswith('FACE_Eye_'):
            continue
        mat=obj.matrix_world.copy()
        inv=mat.inverted()
        # IMPORTANT: the source object transform is still in V4 world space.
        # After remapping the mesh, its *new* pivot is the centre of its
        # transformed Basis vertices. Using mat @ (0,0,0) here would scale
        # the eyes around the OLD head position, dropping them onto the chest.
        basis=obj.data.shape_keys.key_blocks['Basis'].data if obj.data.shape_keys else obj.data.vertices
        cx=sum((mat@v.co).x for v in basis)/len(basis)
        cy=sum((mat@v.co).y for v in basis)/len(basis)
        cz=sum((mat@v.co).z for v in basis)/len(basis)
        center=Vector((cx,cy,cz))
        if 'Sclera' in obj.name:factor=(1.42,.63,2.3)
        elif 'Iris' in obj.name:factor=(1.70,.67,2.48)
        elif 'Pupil' in obj.name:factor=(1.78,.67,2.55)
        elif 'Catchlight' in obj.name:factor=(1.70,.7,2.0)
        else:factor=(1.34,.68,.72)
        blocks=obj.data.shape_keys.key_blocks if obj.data.shape_keys else None
        points=(key.data for key in blocks) if blocks else (obj.data.vertices,)
        for vertices in points:
            for v in vertices:
                p=mat@v.co
                local=p-center
                lid='UpperLid' in obj.name
                depth_shift=.003 if lid else .022
                height_shift=.022 if lid else -.032
                v.co=inv@Vector((center.x+local.x*factor[0],
                                 center.y+local.y*factor[1]+depth_shift,
                                 center.z+local.z*factor[2]+height_shift))
        if obj.data.shape_keys and 'UpperLid' not in obj.name:
            # V4 adult's compressed Blink geometry leaves an aqua strip in a
            # chibi eye because the sclera/iris become much larger. Retire
            # all closed-eye vertices behind the skinned head surface.
            hidden=obj.data.shape_keys.key_blocks.get('Blink')
            if hidden:
                for vertex in hidden.data:
                    p=mat@vertex.co
                    p.y+=.12
                    vertex.co=inv@p

    # Tiny button nose and genuine curved smile are skinned to the same head.
    # Existing exaggerated spherical V4 nose/lips were explicitly removed.
    bridge=bpy.data.objects.get('FACE_Nose_Bridge')
    if bridge:
        removed.append(bridge.name)
        bpy.data.objects.remove(bridge,do_unlink=True)
    skin_shell=bpy.data.objects.get('BODY_Head')
    if not skin_shell:raise ValueError('Missing chibi source head')
    # Anchor face marks on the forward cheek surface of the NEW head.
    nose_height=map_height(1.634,style)
    mouth_height=map_height(1.625,style)
    forward=-.235 if style=='plush' else -.220
    sphere('FACE_Chibi_ButtonNose',(0,forward-.008,nose_height),
           (.016,.012,.014),skinmat,'03_Face','head')
    smile_curve=bpy.data.curves.new('FACE_Chibi_Smile_Curve','CURVE')
    smile_curve.dimensions='3D'
    smile_curve.bevel_depth=.0030
    smile_curve.bevel_resolution=4
    points=smile_curve.splines.new('POLY')
    points.points.add(6)
    for cp,(x,z) in zip(points.points,[(-.050,.013),(-.035,.003),(-.019,-.004),
                                    (0,-.006),(.019,-.004),(.035,.003),(.050,.013)]):
        cp.co=(x,forward-.009+(.003 if abs(x)>.038 else -.004),mouth_height+z,1)
    grin=bpy.data.objects.new('FACE_Chibi_Smile',smile_curve)
    bpy.data.collections['03_Face'].objects.link(grin)
    bpy.ops.object.select_all(action='DESELECT')
    grin.select_set(True)
    bpy.context.view_layer.objects.active=grin
    bpy.ops.object.convert(target='MESH')
    grin=bpy.context.object
    mouth_mat=bpy.data.materials.get('NOVA_Lips_DustyRose')
    grin.data.materials.append(mouth_mat)
    smile_grp=grin.vertex_groups.new(name='head')
    smile_grp.add(list(range(len(grin.data.vertices))),1.0,'REPLACE')
    grin.modifiers.new('NOVA_Chibi_FacialRig','ARMATURE').object=rig
    grin.parent=rig

    # Short soft mittens: original segmented glove fingers were deliberately
    # removed. Existing palms are real weighted meshes, and stay animateable.
    for s in ('L','R'):
        hand=bpy.data.objects.get(f'BODY_Glove_Palm_{s}')
        if hand:
            hand.data.materials.clear()
            hand.data.materials.append(skinmat)
            centre=sum((v.co for v in hand.data.vertices),Vector())/len(hand.data.vertices)
            for vertex in hand.data.vertices:
                vertex.co=centre+1.31*(vertex.co-centre)

    for name,p,target,lens in (
        ('CAM_Hero',(1.00,-1.88,1.10),(0,-.01,.53),55),
        ('CAM_Front',(0,-2.19,.83),(0,-.02,.53),54),
        ('CAM_Profile',(2.18,0,.82),(0,0,.54),54),
        ('CAM_Back',(0,2.20,.82),(0,0,.54),53),
        ('CAM_Portrait',(.42,-1.45,.96),(0,-.08,.72),53),
        ('CAM_Equipment',(.91,-1.48,.84),(0,-.06,.53),65),
        ('CAM_Action',(1.10,-2.03,1.14),(0,-.02,.57),54),
    ):
        obj=bpy.data.objects.get(name)
        if not obj:raise ValueError('Missing named review camera '+name)
        obj.location=p
        obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
        obj.data.lens=lens
    scene.camera=bpy.data.objects['CAM_Hero']

    # A collectible gets studio light with low-glare shading and a paper-like
    # background; a vinyl toy gets gentle saturated color and glossy body.
    if scene.world and scene.world.use_nodes:
        background=scene.world.node_tree.nodes.get('Background')
        background.inputs['Color'].default_value=((.67,.73,.72,1) if style=='plush'
                                                    else (.28,.31,.45,1))
        background.inputs['Strength'].default_value=.65
    for obj in scene.objects:
        if obj.type=='LIGHT' and obj.data.type=='AREA':
            obj.data.energy *= .70 if style=='plush' else .82
    scene.view_settings.exposure=-.60 if style=='plush' else -.48
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(options.output))
    names=[o.name for o in scene.objects if o.type=='MESH' and o.name.startswith(('BODY_','FACE_','HAIR_','CLOTH_','SUIT_','EQUIP_'))]
    morphs=[o for o in scene.objects if o.type=='MESH' and o.data.shape_keys and
            'Blink' in o.data.shape_keys.key_blocks]
    return {'status':'CHIBI_RIG_BASE_AUTHORED_PENDING_VISUAL_REVIEW',
            'style':style,'new_height_meters':PLUSH_Z[-1] if style=='plush' else VINYL_Z[-1],
            'reference_height_meters':1.97,
            'rig_bones':len(rig.data.bones),'character_meshes':len(names),
            'blink_morph_meshes':len(morphs),'removed_hard_parts':len(removed),
            'added_soft_hair_parts':len(added),'external_assets':0,
            'original_source':str(options.scene),
            'source_preserved':True,
            'limits':['stylized-not-photoreal','FK-only','head-body-ratio-approximate',
                      'not-engine-performance-tested']}


def main():
    options=arguments(sys.argv)
    validate(options)
    result=do_stylization(options)
    if options.manifest:
        options.manifest.write_text(json.dumps(result,indent=2)+'\n')
    print('NOVA_CHIBI_BUILD_RESULT='+json.dumps(result,sort_keys=True))


if __name__=='__main__':
    try:main()
    except (ValueError,OSError,RuntimeError) as error:
        print('NOVA_CHIBI_BUILD_ERROR='+str(error),file=sys.stderr)
        raise SystemExit(2) from error
