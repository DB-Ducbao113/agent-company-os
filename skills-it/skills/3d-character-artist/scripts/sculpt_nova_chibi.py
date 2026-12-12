"""Build an original rounded NOVA-07 from editable silhouette strokes.

The original V4 and earlier chibi variants remain untouched. This study
reuses their skeleton and studio but authors new smoothly lofted surfaces.
The contours are intentionally kept as editable Blender curves.
"""

import argparse
import json
import math
import sys
from pathlib import Path


HEAD_PROFILE = [
    (.508, .015, .024, -.010),
    (.529, .147, .130, -.009),
    (.593, .239, .197, -.007),
    (.696, .280, .238, -.006),
    (.798, .295, .250, -.003),
    (.907, .273, .238, -.001),
    (1.010, .178, .168, .004),
    (1.068, .004, .006, .007),
]
BODY_PROFILE = [
    (.252, .009, .018, .000),
    (.280, .112, .097, .003),
    (.325, .178, .140, .007),
    (.415, .194, .153, .012),
    (.492, .168, .135, .012),
    (.548, .104, .100, .006),
    (.569, .007, .012, .003),
]


def parse(argv):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scene", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--manifest", type=Path)
    return parser.parse_args(argv[argv.index("--") + 1:] if "--" in argv else [])


def smooth_component(a, b, c, d, t):
    return .5 * ((2 * b) + (c-a)*t + (2*a-5*b+4*c-d)*t*t
                 + (-a+3*b-3*c+d)*t*t*t)


def interpolate(profile, z):
    if z <= profile[0][0]:
        return profile[0][1:]
    if z >= profile[-1][0]:
        return profile[-1][1:]
    for index in range(len(profile)-1):
        lower, upper = profile[index:index+2]
        if lower[0] <= z <= upper[0]:
            t = (z-lower[0])/(upper[0]-lower[0])
            previous = profile[max(0,index-1)]
            following = profile[min(len(profile)-1,index+2)]
            return tuple(smooth_component(previous[k],lower[k],upper[k],following[k],t)
                         for k in (1,2,3))
    raise ValueError("Outside silhouette profile")


def front_y(x, z, profile=HEAD_PROFILE):
    rx, ry, cy = interpolate(profile,z)
    return cy - ry*math.sqrt(max(.004,1-(x/max(.01,rx))**2))


def draw_sculpt(opts):
    import bpy
    from mathutils import Vector

    for supplied, ext in ((opts.scene,'.blend'),(opts.output,'.blend'),
                          (opts.manifest,'.json')):
        if supplied is None:
            continue
        if not supplied.is_absolute() or supplied.suffix.lower()!=ext:
            raise ValueError("Expected absolute "+ext+" path")
    if not opts.scene.is_file() or not opts.output.parent.is_dir() or opts.output.exists():
        raise ValueError("Existing source and new-only output required")
    if opts.manifest and (not opts.manifest.parent.is_dir() or opts.manifest.exists()):
        raise ValueError("Manifest must be a new file in an existing directory")

    bpy.ops.wm.open_mainfile(filepath=str(opts.scene))
    scene=bpy.context.scene
    rig=bpy.data.objects.get("NOVA_ARMATURE")
    if rig is None or rig.type!='ARMATURE' or len(rig.data.bones)!=23:
        raise ValueError("NOVA-07 23-bone rig required")
    original=[obj for obj in scene.objects if obj.type in {'MESH','CURVE'} and
              obj.name.startswith(('BODY_','FACE_','HAIR_','CLOTH_','SUIT_','EQUIP_'))]
    for obj in original:
        bpy.data.objects.remove(obj,do_unlink=True)
    scene['character_style']='chibi-sculpt'
    scene['character_variant']='NOVA-07 / contour-guided organic sculpt'
    scene['silhouette_source']='hand-authored planar profiles and Bezier guide strokes'
    scene['rights']='Original procedural sculpture; no external model assets'

    guides=bpy.data.collections.new('08_Editable_Sculpt_Contours')
    scene.collection.children.link(guides)
    guide_names=[]
    new_meshes=[]

    def material(name, color, rough=.83, subsurface=0):
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=(*color,1)
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=(*color,1)
        shader.inputs['Roughness'].default_value=rough
        shader.inputs['Subsurface Weight'].default_value=subsurface
        return mat

    skin=material('NOVA_Sculpt_PeachPorcelain',(.80,.52,.45),.83,.075)
    hair=material('NOVA_Sculpt_SoftCocoa',(.106,.069,.092),.8)
    hair_light=material('NOVA_Sculpt_HairHighlight',(.14,.090,.119),.8)
    suit=material('NOVA_Sculpt_SeaGlassCloth',(.20,.62,.56),.87)
    pants=material('NOVA_Sculpt_LightSage',(.35,.59,.57),.9)
    boot=material('NOVA_Sculpt_BlueCharcoal',(.19,.26,.31),.75)
    collar=material('NOVA_Sculpt_DeepTeal',(.12,.35,.38),.82)
    eye_white=material('NOVA_Sculpt_WarmEyeWhite',(.89,.90,.86),.55)
    iris=material('NOVA_Sculpt_AquaIris',(.09,.44,.52),.50)
    pupil=material('NOVA_Sculpt_Pupil',(.018,.040,.060),.49)
    white=material('NOVA_Sculpt_Catchlight',(.99,.96,.91),.37)
    blush=material('NOVA_Sculpt_LipLine',(.53,.26,.29),.88)
    accent=material('NOVA_Sculpt_PeachThread',(.94,.56,.40),.81)

    def mesh_object(name, vertices, faces, mat, collection, weights, morph=False):
        mesh=bpy.data.meshes.new(name+'_Surface')
        mesh.from_pydata(vertices,[],faces)
        mesh.update()
        obj=bpy.data.objects.new(name,mesh)
        bpy.data.collections[collection].objects.link(obj)
        mesh.materials.append(mat)
        for poly in mesh.polygons:
            poly.use_smooth=True
        if morph:
            obj.shape_key_add(name='Basis',from_mix=False)
        group_weights={}
        for index,values in enumerate(weights):
            for bone_name,value in values.items():
                if value>1e-6:
                    group_weights.setdefault(bone_name,[]).append((index,value))
        for bone_name,entries in group_weights.items():
            group=obj.vertex_groups.new(name=bone_name)
            for index,value in entries:
                group.add([index],value,'REPLACE')
        modifier=obj.modifiers.new('NOVA_Organic_Skin','ARMATURE')
        modifier.object=rig
        obj.parent=rig
        new_meshes.append(name)
        return obj

    def guide(name,points):
        curve=bpy.data.curves.new(name+'_PlanarStroke','CURVE')
        curve.dimensions='3D'
        spline=curve.splines.new('BEZIER')
        spline.bezier_points.add(len(points)-1)
        for node,loc in zip(spline.bezier_points,points):
            node.co=loc
            node.handle_left_type='AUTO'
            node.handle_right_type='AUTO'
        obj=bpy.data.objects.new('GUIDE_'+name,curve)
        guides.objects.link(obj)
        obj.hide_render=True
        obj.hide_set(True)
        guide_names.append(obj.name)

    def loft(name,profile,mat,collection,bone_at,offset_x=0):
        guide(name+'_front_right',[(rx+offset_x,-.35,z) for z,rx,ry,cy in profile])
        guide(name+'_front_left',[(-rx+offset_x,-.35,z) for z,rx,ry,cy in profile])
        guide(name+'_side_front',[(.40+offset_x,cy-ry,z) for z,rx,ry,cy in profile])
        zs=[]
        for index in range(len(profile)-1):
            start,end=profile[index][0],profile[index+1][0]
            zs.extend(start+(end-start)*j/9 for j in range(9))
        zs.append(profile[-1][0])
        vertices=[]
        faces=[]
        weights=[]
        n=72
        for z in zs:
            rx,ry,cy=interpolate(profile,z)
            for theta in range(n):
                angle=2*math.pi*theta/n
                x=offset_x+max(.002,rx)*math.cos(angle)
                y=cy+max(.002,ry)*math.sin(angle)
                if name=='BODY_Sculpt_HeartShapedHead':
                    # Nose and cheekbone are sculpted into one continuous skin.
                    front=max(0,-math.sin(angle))
                    nose=.013*math.exp(-(x/.028)**2-((z-.702)/.035)**2)
                    y-=nose*front**6
                    at_side=abs(math.cos(angle))**12
                    ear=.015*math.exp(-((z-.719)/.051)**2)*at_side
                    x+=math.copysign(ear,x)
                vertices.append((x,y,z))
                weights.append(bone_at(z))
        for index in range(len(zs)-1):
            for j in range(n):
                a=index*n+j
                b=index*n+(j+1)%n
                faces.append((a,b,b+n,a+n))
        faces.append(tuple(reversed(range(n))))
        faces.append(tuple((len(zs)-1)*n+j for j in range(n)))
        return mesh_object(name,vertices,faces,mat,collection,weights)

    def body_weights(z):
        t=max(0,min(1,(z-.30)/.23))
        if t<.45:
            q=t/.45
            return {'root':1-q,'spine':q}
        q=(t-.45)/.55
        return {'spine':1-q,'chest':q}

    loft('BODY_Sculpt_HeartShapedHead',HEAD_PROFILE,skin,'03_Face',lambda z:{'head':1})
    loft('CLOTH_Sculpt_RoundedBody',BODY_PROFILE,suit,'05_Suit',body_weights)

    def capsule(name,points,radii,mat,collection,weight_at,sections=48,sides=32):
        # A single rounded silhouette surface follows a drawn centerline.
        coords=[Vector(p) for p in points]
        centerline=[]
        for index in range(len(coords)-1):
            for sub in range(sections//(len(coords)-1)):
                t=sub/(sections//(len(coords)-1))
                prev=coords[max(index-1,0)]
                nextp=coords[min(index+2,len(coords)-1)]
                centerline.append(Vector([smooth_component(prev[d],coords[index][d],
                                    coords[index+1][d],nextp[d],t) for d in range(3)]))
        centerline.append(coords[-1])
        guide(name+'_center',points)
        vertices=[]
        faces=[]
        weights=[]
        for i,location in enumerate(centerline):
            t=i/(len(centerline)-1)
            radial=t*(len(radii)-1)
            part=min(int(radial),len(radii)-2)
            radius=(1-(radial-part))*radii[part]+(radial-part)*radii[part+1]
            tangent=(centerline[min(len(centerline)-1,i+1)]-
                     centerline[max(0,i-1)]).normalized()
            normal=tangent.cross(Vector((0,1,0))).normalized()
            side=tangent.cross(normal).normalized()
            for j in range(sides):
                angle=2*math.pi*j/sides
                p=location+radius*(math.cos(angle)*normal+math.sin(angle)*side)
                vertices.append(tuple(p))
                weights.append(weight_at(t))
        for i in range(len(centerline)-1):
            for j in range(sides):
                a=i*sides+j
                b=i*sides+(j+1)%sides
                faces.append((a,b,b+sides,a+sides))
        faces.append(tuple(reversed(range(sides))))
        faces.append(tuple((len(centerline)-1)*sides+j for j in range(sides)))
        return mesh_object(name,vertices,faces,mat,collection,weights)

    # Hair is one continuous crown, with later face-hugging drawn hair strokes.
    crown_vertices=[]
    crown_faces=[]
    crown_weights=[]
    bands=33
    around=80
    for band in range(bands):
        t=(band+.004)/(bands-1)
        for j in range(around):
            angle=2*math.pi*j/around
            front=max(0,-math.sin(angle))
            back=max(0,math.sin(angle))
            max_phi=1.49-.35*front+.23*back+.065*front*math.sin(3*angle+.7)
            phi=t*max_phi
            # Keep the hair shell outside the skull at every angle; without
            # this clearance the scalp clips through at the rear crown.
            crown_vertices.append((.334*math.sin(phi)*math.cos(angle),
                                   -.002+.289*math.sin(phi)*math.sin(angle),
                                   .790+.303*math.cos(phi)))
            crown_weights.append({'head':1})
    for band in range(bands-1):
        for j in range(around):
            a=band*around+j
            b=band*around+(j+1)%around
            crown_faces.append((a,b,b+around,a+around))
    crown_faces.append(tuple(reversed(range(around))))
    mesh_object('HAIR_Sculpt_ContinuousCrown',crown_vertices,crown_faces,hair,
                '04_Hair',crown_weights)
    def skin_oval(name,cx,cz,rx,rz,mat,blink=True,layer=.006):
        # A thin contour-conforming patch; eyes sit on the face, not atop it.
        vertices=[(cx,front_y(cx,cz)-layer,cz)]
        faces=[]
        weights=[{'head':1}]
        rings=9
        sides=48
        for ring in range(1,rings+1):
            radius=ring/rings
            for i in range(sides):
                angle=2*math.pi*i/sides
                x=cx+rx*radius*math.cos(angle)
                z=cz+rz*radius*math.sin(angle)
                y=front_y(x,z)-layer-.0015*(1-radius*radius)
                vertices.append((x,y,z))
                weights.append({'head':1})
        for j in range(sides):
            faces.append((0,1+j,1+(j+1)%sides))
        for ring in range(rings-1):
            start=1+ring*sides
            next_start=start+sides
            for j in range(sides):
                faces.append((start+j,next_start+j,next_start+(j+1)%sides,
                              start+(j+1)%sides))
        obj=mesh_object(name,vertices,faces,mat,'03_Face',weights,morph=blink)
        if blink:
            key=obj.shape_key_add(name='Blink',from_mix=False)
            for vertex in key.data:
                vertex.co.z=cz+(vertex.co.z-cz)*.012
                vertex.co.y+=.032
            key.value=0.0
        return obj

    def ink_stroke(name,points,radius,mat,blink=False,collection='03_Face'):
        coords=[Vector(p) for p in points]
        samples=[]
        for j in range(len(coords)-1):
            for k in range(12):
                t=k/12
                a,b=coords[j],coords[j+1]
                before,after=coords[max(0,j-1)],coords[min(len(coords)-1,j+2)]
                samples.append(Vector([smooth_component(before[d],a[d],b[d],after[d],t)
                                       for d in range(3)]))
        samples.append(coords[-1])
        vertices=[]
        faces=[]
        weights=[]
        sides=10
        for i,center in enumerate(samples):
            tangent=(samples[min(i+1,len(samples)-1)]-
                     samples[max(i-1,0)]).normalized()
            normal=tangent.cross(Vector((0,1,0))).normalized()
            side=tangent.cross(normal).normalized()
            for j in range(sides):
                angle=2*math.pi*j/sides
                taper=.32+.68*math.sin(math.pi*i/max(1,len(samples)-1))**.40
                pos=center+radius*taper*(normal*math.cos(angle)+side*math.sin(angle))
                vertices.append(tuple(pos))
                weights.append({'head':1})
        for i in range(len(samples)-1):
            for j in range(sides):
                a=i*sides+j
                b=i*sides+(j+1)%sides
                faces.append((a,b,b+sides,a+sides))
        obj=mesh_object(name,vertices,faces,mat,collection,weights,morph=blink)
        if blink:
            key=obj.shape_key_add(name='Blink',from_mix=False)
            for v in key.data:
                v.co.z=.777+(v.co.z-.809)*.03
                v.co.y+=.001
            key.value=0.0
        return obj

    # Fine calligraphic curves traced directly over the crown are hair flow,
    # rather than freestanding spheres, spikes or angular wedge meshes.
    def crown_front(x,z):
        sin_phi_sq=max(.001,1-((z-.790)/.286)**2)
        y_term=max(.001,sin_phi_sq-(x/.309)**2)
        return -.002-.262*math.sqrt(y_term)-.006

    for index,path in enumerate((
        [(-.190,.996),(-.149,.974),(-.120,.947),(-.099,.924)],
        [(-.041,1.035),(.005,.988),(.042,.946),(.079,.917)],
        [(.085,1.025),(.134,.990),(.170,.953),(.194,.929)],
    )):
        ink_stroke('HAIR_Sculpt_DrawnFlow_'+str(index),
                   [(x,crown_front(x,z),z) for x,z in path],
                   .0030,hair_light,collection='04_Hair')

    for name,sign in (('L',-1),('R',1)):
        x=sign*.120
        skin_oval('FACE_Eye_Sclera_'+name,x,.785,.063,.071,eye_white)
        skin_oval('FACE_Eye_Iris_'+name,x-sign*.002,.772,.037,.047,iris,layer=.009)
        skin_oval('FACE_Eye_Pupil_'+name,x-sign*.002,.769,.020,.031,pupil,layer=.012)
        skin_oval('FACE_Eye_Catchlight_'+name,x-sign*.015,.790,.009,.012,white,layer=.015)
        eyelid=[]
        for dx,dz in ((-.058,.800),(-.028,.841),(.010,.846),(.053,.799)):
            xx=x+dx
            eyelid.append((xx,front_y(xx,dz)-.010,dz))
        ink_stroke('FACE_Eye_UpperLid_'+name,eyelid,.0035,hair,blink=True)
        brow=[]
        for dx,dz in ((-.052,.874),(-.016,.886),(.028,.883),(.051,.871)):
            xx=x+dx
            brow.append((xx,front_y(xx,dz)-.009,dz))
        ink_stroke('FACE_BrowPaint_'+name,brow,.004,hair)

    # Restrained graphic linework follows the continuous head surface.
    ink_stroke('FACE_Sculpt_SmallSmile',
               [(x,front_y(x,z)-.008,z) for x,z in
                ((-.055,.647),(-.026,.635),(0,.631),(.026,.635),(.055,.647))],
               .0033,blush)

    def arm_weights(side,t):
        if t<.40:
            return {'upper_arm.'+side:1}
        if t>.62:
            return {'forearm.'+side:1}
        p=(t-.40)/.22
        return {'upper_arm.'+side:1-p,'forearm.'+side:p}

    for label,sign in (('L',-1),('R',1)):
        capsule('CLOTH_Sculpt_RoundedSleeve_'+label,
                [(sign*.161,-.003,.485),(sign*.238,-.006,.404),
                 (sign*.266,-.010,.335),(sign*.256,-.013,.257)],
                [.027,.078,.067,.029],suit,'05_Suit',
                lambda t:arm_weights(label,t),sections=48)
        capsule('BODY_Sculpt_SeamlessMitten_'+label,
                [(sign*.255,-.015,.269),(sign*.272,-.019,.224),
                 (sign*.270,-.035,.185)],
                [.023,.069,.013],skin,'02_Anatomy',
                lambda t:{'hand.'+label:1},sections=48)
        capsule('CLOTH_Sculpt_SoftLeg_'+label,
                [(sign*.099,.002,.301),(sign*.101,.004,.245),
                 (sign*.107,.006,.180),(sign*.109,-.005,.121)],
                [.046,.084,.074,.027],pants,'05_Suit',
                lambda t:({'thigh.'+label:1} if t<.40 else
                           {'shin.'+label:1} if t>.62 else
                           {'thigh.'+label:1-(t-.40)/.22,
                            'shin.'+label:(t-.40)/.22}),
                sections=48)
        # The shoe is a lofted hand-drawn teardrop, with no capped tube/toe.
        loft('EQUIP_Sculpt_PlushBoot_'+label,
             [(.024,.006,.009,-.068),(.037,.070,.117,-.078),
              (.067,.092,.158,-.085),(.092,.096,.154,-.079),
              (.119,.079,.110,-.035),(.147,.046,.070,.004),
              (.163,.005,.007,.006)],boot,'05_Suit',
             lambda z:{'foot.'+label:1},offset_x=sign*.105)

    # A curved neckline and front thread keep the explorer silhouette legible.
    capsule('CLOTH_Sculpt_Neckline',
            [(0,.007,.543),(0,-.106,.544),(0,-.145,.526)],
            [.017,.025,.005],collar,'06_Suit_Details',
            lambda t:{'chest':1},sections=36,sides=24)
    capsule('EQUIP_Sculpt_CrossbodyCord',
            [(-.118,-.095,.495),(-.062,-.151,.456),(.041,-.157,.381),
             (.120,-.110,.322)],
            [.003,.012,.012,.003],accent,'07_Equipment',
            lambda t:body_weights(.495-.17*t),sections=48,sides=20)

    # Saved cameras are re-aimed at the redesigned, slightly wider head.
    for name,position,target in (
        ('CAM_Hero',(1.18,-1.94,1.03),(0,-.018,.555)),
        ('CAM_Front',(0,-2.12,.87),(0,-.015,.555)),
        ('CAM_Portrait',(.30,-1.37,.99),(0,-.054,.790)),
        ('CAM_Profile',(2.03,0,.83),(0,0,.59)),
        ('CAM_Back',(0,2.03,.88),(0,0,.54)),
        ('CAM_Equipment',(.85,-1.45,.86),(0,-.03,.52)),
        ('CAM_Action',(1.14,-2.02,1.10),(0,-.01,.55)),
    ):
        obj=bpy.data.objects.get(name)
        if obj:
            obj.location=position
            obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=bpy.data.objects['CAM_Hero']
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(opts.output))
    return {'status':'ORGANIC_SCULPT_BUILT_VISUAL_APPROVAL_PENDING',
            'method':'editable planar Bezier guides + smooth section lofts + surface-conforming eye paintings',
            'input':str(opts.scene),'source_preserved':True,
            'removed_old_meshes':len(original),'sculpt_meshes':len(new_meshes),
            'editable_guides':len(guide_names),'rig_bones':len(rig.data.bones),
            'blink_morph_meshes':sum(1 for obj in scene.objects if obj.type=='MESH' and
                                    obj.data.shape_keys and
                                    'Blink' in obj.data.shape_keys.key_blocks),
            'mesh_names':new_meshes,'external_assets':0}


def main():
    args=parse(sys.argv)
    report=draw_sculpt(args)
    if args.manifest:
        args.manifest.write_text(json.dumps(report,indent=2)+'\n')
    print('NOVA_ORGANIC_SCULPT_RESULT='+json.dumps(report))


if __name__=='__main__':
    main()
