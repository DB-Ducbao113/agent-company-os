"""Author an original stylized humanoid with real skinned Blender meshes.

No downloaded assets/addons. Rigged for the companion animation script.
Example: blender -b --factory-startup --python-exit-code 3 --python build_nova.py -- --output /absolute/NOVA-base.blend
"""

import argparse
import json
import math
import sys
from pathlib import Path


def arguments(argv):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--manifest", type=Path)
    return p.parse_args(argv[argv.index("--") + 1:] if "--" in argv else [])


def check(paths):
    for file, suffix in paths:
        if file is None:
            continue
        if not file.is_absolute() or file.suffix.lower() != suffix:
            raise ValueError(f"Expected absolute {suffix} destination")
        if not file.parent.is_dir():
            raise ValueError(f"Missing output parent: {file.parent}")
        if file.exists():
            raise FileExistsError(f"Refusing overwrite: {file}")


def create_scene():
    import bpy
    from mathutils import Vector

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    scene.frame_start, scene.frame_end, scene.render.fps = 1, 96, 24
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x, scene.render.resolution_y = 1280, 720
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = -.42
    scene.render.film_transparent = False
    scene["character_name"] = "NOVA-07 / Field Navigator"
    scene["character_height_meters"] = 1.84
    scene["character_provenance"] = "Generated original procedural geometry; no external textures, mesh or addon"
    scene["creative_stage"] = "Stylized rigged humanoid — visual review, not feature film/game-ready"

    world = bpy.data.worlds.new("NOVA_WarmCharcoal_World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (.13, .15, .17, 1)
    bg.inputs["Strength"].default_value = .50

    col = {}
    for name in ("01_Skeleton", "02_Anatomy", "03_Face", "04_Hair",
                 "05_Suit", "06_Suit_Details", "07_Equipment",
                 "08_Studio", "09_Cameras", "10_Lighting"):
        c = bpy.data.collections.new(name)
        scene.collection.children.link(c)
        col[name] = c

    def rehome(obj, collection):
        for c in list(obj.users_collection):
            c.objects.unlink(obj)
        col[collection].objects.link(obj)
        return obj

    def mat(name, color, metal=0.0, rough=.55, emission=None, strength=0):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        m.diffuse_color = (*color, 1)
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = (*color, 1)
        b.inputs["Metallic"].default_value = metal
        b.inputs["Roughness"].default_value = rough
        if emission:
            b.inputs["Emission Color"].default_value = (*emission, 1)
            b.inputs["Emission Strength"].default_value = strength
        return m

    skin = mat("NOVA_Skin_Warm_Clay", (.52, .29, .20), 0, .59)
    flush = mat("NOVA_Skin_Cheek_Shadow", (.43, .21, .17), 0, .7)
    lips = mat("NOVA_Lips_DustyRose", (.41, .17, .16), 0, .6)
    white = mat("NOVA_Eye_Sclera", (.81, .81, .73), 0, .27)
    iris = mat("NOVA_Iris_Petrol", (.037, .25, .23), .22, .25)
    pupil = mat("NOVA_Pupil_Black", (.015, .018, .023), 0, .18)
    hair = mat("NOVA_Hair_Espresso", (.059, .039, .035), .1, .37)
    hair_highlight = mat("NOVA_Hair_Copper_Ribbon", (.17, .082, .058), .07, .44)
    suit = mat("NOVA_FieldSuit_StormTeal", (.045, .092, .095), .08, .54)
    charcoal = mat("NOVA_Suit_CharcoalPanels", (.043, .051, .056), .12, .60)
    cloth = mat("NOVA_Tech_Fabric_Obsidian", (.022, .026, .028), .05, .70)
    trousers = mat("NOVA_Pants_Graphite", (.076, .075, .077), .05, .72)
    boots = mat("NOVA_Boots_CinderLeather", (.075, .055, .049), .10, .47)
    leather = mat("NOVA_Harness_RustLeather", (.29, .105, .060), .10, .53)
    copper = mat("NOVA_Safety_Orange", (.85, .31, .13), .13, .40)
    titanium = mat("NOVA_SatinTitanium", (.43, .51, .52), .81, .26)
    brass = mat("NOVA_Burnished_Brass", (.52, .34, .20), .74, .30)
    glow = mat("NOVA_Signal_Emitter", (.24, .8, .72), .15, .18,
               emission=(.2, .8, .75), strength=3)
    stage = mat("NOVA_Studio_Obsidian", (.032, .038, .043), .16, .31)
    stage_rim = mat("NOVA_Studio_Champagne", (.48, .31, .17), .72, .29)
    backdrop = mat("NOVA_Studio_Backdrop", (.055, .060, .065), .04, .88)
    materials = locals()

    def smooth(obj):
        if obj.type == "MESH":
            for poly in obj.data.polygons:
                poly.use_smooth = True
        return obj

    def cube(name, loc, scale, material, group, bevel=.015):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
        obj = rehome(bpy.context.object, group)
        obj.name = name
        obj.dimensions = scale
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(material)
        if bevel:
            edge = obj.modifiers.new("RoundedFabricatedEdges", "BEVEL")
            edge.width = bevel
            edge.segments = 3
            obj.modifiers.new("WeightedFlatNormals", "WEIGHTED_NORMAL")
        return obj

    def ellipse(name, position, scale, material, group, segments=32, rings=20):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings,
                                             radius=1, location=position)
        obj = rehome(bpy.context.object, group)
        obj.name = name
        obj.scale = scale
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(material)
        return smooth(obj)

    def cylinder(name, position, radius, depth, material, group, bevel=.0, vertices=64):
        bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth,
                                            location=position)
        obj = rehome(bpy.context.object, group)
        obj.name = name
        obj.data.materials.append(material)
        if bevel:
            edge = obj.modifiers.new("SoftMachinedBevel", "BEVEL")
            edge.width = bevel
            edge.segments = 3
            obj.modifiers.new("WeightedNormals", "WEIGHTED_NORMAL")
        return obj

    def tubing(name, locations, radius, material, group, close=False):
        points = bpy.data.curves.new(name + "_curve", "CURVE")
        points.dimensions = "3D"
        points.bevel_depth = radius
        points.bevel_resolution = 3
        spline = points.splines.new("POLY")
        spline.points.add(len(locations) - 1)
        for target, xyz in zip(spline.points, locations):
            target.co = (*xyz, 1)
        spline.use_cyclic_u = close
        obj = bpy.data.objects.new(name, points)
        col[group].objects.link(obj)
        # Mesh conversion makes the asset reliable for GLB + skinning.
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.convert(target="MESH")
        mesh = bpy.context.object
        mesh.name = name
        mesh.data.materials.append(material)
        return smooth(mesh)

    def label(name, body, loc, size, material, group, rotation=(math.pi/2,0,0)):
        font = bpy.data.curves.new(name + "_font", "FONT")
        font.body = body
        font.size = size
        font.extrude = .001
        font.align_x = "CENTER"
        obj = bpy.data.objects.new(name, font)
        col[group].objects.link(obj)
        obj.location = loc
        obj.rotation_euler = rotation
        obj.data.materials.append(material)
        # Convert all typeface data to meshes to survive GLB export.
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.convert(target="MESH")
        return bpy.context.object

    # Skeleton (real named Blender bones, parented with an armature modifier).
    arm_data = bpy.data.armatures.new("NOVA_HumanoidSkeleton_Data")
    rig = bpy.data.objects.new("NOVA_ARMATURE", arm_data)
    col["01_Skeleton"].objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")

    bones = [
        ("root", (0,0,1.00), (0,0,1.14), None),
        ("spine", (0,0,1.10), (0,0,1.35), "root"),
        ("chest", (0,0,1.35), (0,0,1.48), "spine"),
        ("neck", (0,0,1.48), (0,0,1.58), "chest"),
        ("head", (0,0,1.56), (0,0,1.79), "neck"),
    ]
    for s, sign in (("L",-1), ("R",1)):
        bones += [
            (f"shoulder.{s}", (sign*.18,0,1.45), (sign*.29,0,1.45), "chest"),
            (f"upper_arm.{s}", (sign*.29,0,1.45), (sign*.42,0,1.20), f"shoulder.{s}"),
            (f"forearm.{s}", (sign*.42,0,1.20), (sign*.47,-.012,.98), f"upper_arm.{s}"),
            (f"hand.{s}", (sign*.47,-.012,.98), (sign*.48,-.045,.885), f"forearm.{s}"),
            (f"thumb.{s}", (sign*.46,-.07,.932), (sign*.42,-.094,.88), f"hand.{s}"),
            (f"thigh.{s}", (sign*.117,0,1.025), (sign*.135,0,.565), "root"),
            (f"shin.{s}", (sign*.135,0,.565), (sign*.14,0,.155), f"thigh.{s}"),
            (f"foot.{s}", (sign*.14,0,.155), (sign*.14,-.15,.08), f"shin.{s}"),
            (f"toe.{s}", (sign*.14,-.15,.08), (sign*.14,-.25,.08), f"foot.{s}"),
        ]
    for name, start, end, parent in bones:
        b = arm_data.edit_bones.new(name)
        b.head = start
        b.tail = end
        b.use_connect = False
        if parent:
            b.parent = arm_data.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    rig.show_in_front = False

    bound_meshes = []

    def bind(obj, weights):
        if obj.type != "MESH":
            raise TypeError("Only mesh objects may be bound")
        if isinstance(weights, str):
            weights = {weights: [1.0] * len(obj.data.vertices)}
        for bone_name, values in weights.items():
            group = obj.vertex_groups.new(name=bone_name)
            if isinstance(values, (int, float)):
                group.add(list(range(len(obj.data.vertices))), float(values), "REPLACE")
            else:
                for index, value in enumerate(values):
                    if value > 1e-6:
                        group.add([index], value, "REPLACE")
        modifier = obj.modifiers.new("NOVA_Real_Armature_Skinning", "ARMATURE")
        modifier.object = rig
        obj.parent = rig
        bound_meshes.append(obj)
        return obj

    # Smooth lofts are deformable, with blended ring weights at joint loops.
    def loft(name, rings, material, group, weight_rows):
        vertices = []
        faces = []
        segments = 20
        for cx, cy, z, rx, ry in rings:
            for n in range(segments):
                theta = 2*math.pi*n/segments
                vertices.append((cx+rx*math.cos(theta), cy+ry*math.sin(theta), z))
        for i in range(len(rings)-1):
            for j in range(segments):
                a = i*segments+j
                b = i*segments+(j+1)%segments
                c = (i+1)*segments+(j+1)%segments
                d = (i+1)*segments+j
                faces.append((a,b,c,d))
        faces.extend([tuple(reversed(range(segments))),
                      tuple((len(rings)-1)*segments+n for n in range(segments))])
        mesh = bpy.data.meshes.new(name + "_mesh")
        mesh.from_pydata(vertices, [], faces)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        col[group].objects.link(obj)
        mesh.materials.append(material)
        smooth(obj)
        weights = {}
        for index, row in enumerate(weight_rows):
            for bone_name, influence in row.items():
                weights.setdefault(bone_name, [0.0]*len(vertices))
                for vertex in range(index*segments,(index+1)*segments):
                    weights[bone_name][vertex] = influence
        bind(obj, weights)
        return obj

    # Core anatomy + fitted jacket body, shaped by many cross-sections.
    torso_rings = [
        (0,0,1.04,.152,.111), (0,0,1.09,.167,.117),
        (0,0,1.19,.178,.130), (0,0,1.31,.185,.139),
        (0,0,1.39,.218,.146), (0,0,1.44,.248,.138),
        (0,0,1.49,.236,.129), (0,0,1.515,.150,.098),
    ]
    torso_rows = [{"root":1}, {"root":.5,"spine":.5},
                  {"spine":1}, {"spine":.85,"chest":.15},
                  {"chest":.8,"spine":.2}, {"chest":1},
                  {"chest":1}, {"chest":1}]
    loft("BODY_Torso_Organic_SkinUnderSuit", torso_rings, skin, "02_Anatomy", torso_rows)
    outer = [(cx,cy,z,rx+(.025 if z<1.43 else .025),ry+.023)
             for cx,cy,z,rx,ry in torso_rings[:-1]]
    loft("CLOTH_Jacket_MainTailoredShell", outer, suit, "05_Suit", torso_rows[:-1])
    bind(ellipse("CLOTH_Mockneck_InnerLayer", (0,-.005,1.484), (.135,.12,.094),
                 charcoal, "05_Suit"), "chest")
    bind(ellipse("BODY_Neck", (0,0,1.535), (.079,.076,.096), skin, "02_Anatomy"), "neck")
    bind(ellipse("BODY_Head", (0,-.006,1.680), (.145,.126,.190), skin,
                 "03_Face", 48, 32), "head")
    # V4 owner correction: never attach two spherical cheek badges to the face.
    # Skin's base head surface carries the cheeks; exaggerated dots read as bugs.
    for s, sign in (("L",-1),("R",1)):
        bind(ellipse(f"FACE_Ear_{s}", (sign*.149,-.008,1.660),(.035,.032,.066),
                     skin,"03_Face",24,16),"head")
        bind(ellipse(f"FACE_Ear_Inner_{s}",(sign*.175,-.033,1.658),(.010,.013,.033),
                     flush,"03_Face",24,16),"head")
    bind(ellipse("FACE_Nose_Bridge",(0,-.139,1.647),(.019,.018,.047),skin,
                 "03_Face",24,16),"head")
    bind(ellipse("FACE_Nose_Tip",(0,-.152,1.625),(.027,.020,.020),skin,
                 "03_Face",24,16),"head")
    bind(ellipse("FACE_Lower_Lip",(0,-.123,1.575),(.039,.012,.010),lips,
                 "03_Face",24,16),"head")
    bind(tubing("FACE_Smile_Contour", [(-.038,-.120,1.578),(-.021,-.135,1.575),
                                     (0,-.138,1.573),(.021,-.135,1.575),
                                     (.038,-.120,1.578)], .0038, flush,"03_Face"),"head")

    # Eye mesh shape keys are true vertex morph targets (not visibility tricks).
    expression_objects=[]
    for s, sign in (("L",-1),("R",1)):
        eye = ellipse(f"FACE_Eye_Sclera_{s}", (sign*.058,-.139,1.693),
                      (.034,.021,.022),white,"03_Face",32,20)
        eye.shape_key_add(name="Basis",from_mix=False)
        closed = eye.shape_key_add(name="Blink",from_mix=False)
        for v in closed.data:
            # Hide the eyeball inside the socket at peak blink, not as a
            # visible white stripe behind a static upper-eyelid decoration.
            v.co.z *= .012
            v.co.y += .028
        bind(eye,"head")
        expression_objects.append(eye)
        for component, offset, size, material in (
            ("Iris", -.158, (.017,.008,.018), iris),
            ("Pupil", -.167, (.008,.005,.010), pupil),
            ("Catchlight", -.172, (.004,.003,.004), white),
        ):
            part = ellipse(f"FACE_Eye_{component}_{s}",
                           (sign*.058 - .003,offset,1.695), size,
                           material,"03_Face",24,16)
            basis = part.shape_key_add(name="Basis",from_mix=False)
            blink = part.shape_key_add(name="Blink",from_mix=False)
            for v in blink.data:
                v.co.z *= .012
                v.co.y += .034
            bind(part,"head")
            expression_objects.append(part)
        bind(tubing(f"FACE_Brow_{s}",
                    [(sign*.023,-.137,1.734),(sign*.045,-.147,1.741),
                     (sign*.072,-.146,1.745),(sign*.09,-.134,1.738)],
                    .007,hair,"03_Face"),"head")
        lid = tubing(f"FACE_Eye_UpperLid_{s}",
                     [(sign*.027,-.164,1.699),
                      (sign*.059,-.178,1.719),
                      (sign*.091,-.164,1.699)],
                     .0034,flush,"03_Face")
        lid.shape_key_add(name="Basis",from_mix=False)
        lid_closed = lid.shape_key_add(name="Blink",from_mix=False)
        for v in lid_closed.data:
            # A thin eyelid crease becomes horizontal when shut. A large
            # spherical "lid" would turn into two conspicuous discs.
            v.co.z = 1.698 + .07*(v.co.z-1.709)
        bind(lid,"head")
        expression_objects.append(lid)

    # Hair volume + individually tapered sweeping locks in differing tones.
    bind(ellipse("HAIR_Crown_SculptedCap",(0,.011,1.802),(.154,.138,.112),
                 hair,"04_Hair",48,24),"head")
    for i in range(24):
        phase=2*math.pi*i/24
        x=.130*math.cos(phase)
        y=.112*math.sin(phase)+.006
        front=(-.92 < math.sin(phase) < -.05)
        z=1.835 - (.067 if front else .054) - .008*(i%3)
        lock=ellipse(f"HAIR_HandSculpted_Lock_{i:02d}",(x,y,z),
                     (.041,.047,.11 if front else .086),
                     hair_highlight if i%6==0 else hair,"04_Hair",24,14)
        lock.rotation_euler=(.15+.17*(i%3),.20*math.cos(phase),-.25*math.sin(phase))
        bind(lock,"head")
    for i in range(7):
        x=-.123+.041*i
        bind(ellipse(f"HAIR_Forehead_Swept_Bang_{i}",
                     (x,-.115,1.804+ .012*math.sin(i*.65)),
                     (.033,.034,.045),hair if i!=2 else hair_highlight,
                     "04_Hair",24,14),"head")

    # Real blend-weight limb shells, with elbow/knee transition rows.
    for s, sign in (("L",-1),("R",1)):
        arm_rings = [
            (sign*.29,0,1.45,.084,.080),
            (sign*.342,0,1.34,.087,.082),
            (sign*.409,0,1.22,.079,.074),
            (sign*.422,-.01,1.195,.073,.073),
            (sign*.444,-.005,1.138,.075,.069),
            (sign*.46,-.01,1.06,.068,.064),
            (sign*.47,-.015,.985,.053,.050),
        ]
        # A compact elbow hinge with local deformation, rather than a long
        # rubber-hose arc. Keep only a single narrow blending ring at the
        # joint; upper/lower segments follow their actual bones rigidly.
        rows=[{f"upper_arm.{s}":1},{f"upper_arm.{s}":1},
              {f"upper_arm.{s}":1},
              {f"upper_arm.{s}":.50,f"forearm.{s}":.50},
              {f"forearm.{s}":1},
              {f"forearm.{s}":1},{f"forearm.{s}":1}]
        loft(f"CLOTH_Sleeve_Weighted_{s}",arm_rings,suit,"05_Suit",rows)
        bind(ellipse(f"CLOTH_Elbow_Reinforcement_{s}",
                     (sign*.416,-.04,1.205),(.072,.048,.089),charcoal,"05_Suit"),
             f"upper_arm.{s}")
        bind(ellipse(f"CLOTH_Cuff_Refined_{s}",
                     (sign*.472,-.014,.997),(.060,.063,.043),leather,"06_Suit_Details"),
             f"forearm.{s}")
        bind(ellipse(f"BODY_Glove_Palm_{s}",
                     (sign*.479,-.022,.933),(.051,.053,.065),boots,"02_Anatomy"),
             f"hand.{s}")
        # Defined finger silhouettes and tactile glove knuckles.
        for f in range(4):
            bind(ellipse(f"BODY_Glove_Finger_{s}_{f}",
                         (sign*(.447+.019*f),-.050,.880-.005*(f%2)),
                         (.011,.021,.046),boots,"02_Anatomy",16,12),f"hand.{s}")
        bind(ellipse(f"BODY_Thumb_{s}",
                     (sign*.425,-.078,.898),(.018,.024,.044),boots,"02_Anatomy"),
             f"thumb.{s}")

        leg_rings=[
            (sign*.12,0,1.04,.110,.102),
            (sign*.126,0,.925,.119,.106),
            (sign*.13,0,.710,.095,.102),
            (sign*.138,0,.590,.092,.091),
            (sign*.139,0,.545,.087,.088),
            (sign*.139,0,.415,.091,.085),
            (sign*.14,0,.245,.069,.074),
            (sign*.14,0,.150,.075,.073),
        ]
        leg_rows=[{f"thigh.{s}":1},{f"thigh.{s}":1},
                  {f"thigh.{s}":1},{f"thigh.{s}":.66,f"shin.{s}":.34},
                  {f"thigh.{s}":.35,f"shin.{s}":.65},
                  {f"shin.{s}":1},{f"shin.{s}":1},{f"shin.{s}":1}]
        loft(f"CLOTH_Pants_Weighted_{s}",leg_rings,trousers,"05_Suit",leg_rows)
        bind(ellipse(f"CLOTH_Knee_Plate_{s}",
                     (sign*.140,-.083,.552),(.084,.044,.082),charcoal,
                     "06_Suit_Details"),f"shin.{s}")
        shoe=ellipse(f"EQUIP_Boot_Sculpted_{s}",
                     (sign*.14,-.105,.111),(.098,.195,.100),boots,"05_Suit")
        bind(shoe,f"foot.{s}")
        bind(ellipse(f"EQUIP_Boot_Toecap_{s}",(sign*.14,-.234,.09),
                     (.092,.08,.054),charcoal,"06_Suit_Details"),f"toe.{s}")
        bind(ellipse(f"EQUIP_Boot_Sole_{s}",(sign*.14,-.114,.045),
                     (.106,.192,.026),cloth,"06_Suit_Details"),f"foot.{s}")
        for lace in range(4):
            bind(tubing(f"EQUIP_Boot_Lacing_{s}_{lace}",
                        [(sign*(.112 if lace%2 else .166),-.178,.112+lace*.025),
                         (sign*(.167 if lace%2 else .110),-.178,.112+lace*.025)],
                        .0035,copper,"06_Suit_Details"),f"foot.{s}")

        # Tailored shoulder guards and jacket panel seams.
        bind(ellipse(f"SUIT_Padded_Shoulder_{s}",
                     (sign*.270,-.011,1.440),(.109,.120,.061),
                     charcoal,"06_Suit_Details"),f"shoulder.{s}")
        bind(tubing(f"SUIT_Trim_Deltoid_{s}",
                    [(sign*.17,-.094,1.448),(sign*.27,-.11,1.470),
                     (sign*.356,-.09,1.432)],.008,copper,"06_Suit_Details"),
             f"shoulder.{s}")

    # Jacket placket, piping, structured hem and contrasting pocket flaps.
    for s, sign in (("L",-1),("R",1)):
        bind(tubing(f"SUIT_Front_Seam_{s}",
                    [(sign*.059,-.153,1.465),(sign*.057,-.164,1.335),
                     (sign*.052,-.152,1.19),(sign*.053,-.141,1.085)],
                    .006,leather,"06_Suit_Details"),"chest")
        for yy in [1.19,1.26]:
            bind(cube(f"SUIT_Pocket_{s}_{yy}",(sign*.142,-.146,yy),
                      (.115,.020,.085),charcoal,"06_Suit_Details",.012),"spine")
            bind(tubing(f"SUIT_Pocket_Welt_{s}_{yy}",
                        [(sign*.09,-.16,yy+.033),(sign*.192,-.16,yy+.033)],
                        .004,copper,"06_Suit_Details"),"spine")
    bind(tubing("SUIT_Standing_Collar_Stitched_Rim",
                [(-.124,-.037,1.52),(-.100,-.10,1.544),
                 (0,-.123,1.56),(.100,-.10,1.544),(.124,-.037,1.52)],
                .009,copper,"06_Suit_Details"),"chest")
    bind(tubing("SUIT_Hem_Piping",
                [(-.176,-.075,1.073),(-.145,-.12,1.073),
                 (0,-.140,1.072),(.145,-.12,1.073),(.176,-.075,1.073)],
                .005,brass,"06_Suit_Details"),"root")

    # Cross-body harness and utility kit. Rigid body equipment follows chest.
    bind(tubing("EQUIP_Crossbody_Equipment_Strapping",
                [(-.205,-.070,1.462),(-.163,-.123,1.399),
                 (-.065,-.166,1.291),(.054,-.167,1.183),
                 (.127,-.120,1.099)],.023,leather,"07_Equipment"),"chest")
    bind(cube("EQUIP_Chest_Recorder",(-.095,-.182,1.297),
              (.143,.059,.119),charcoal,"07_Equipment",.017),"chest")
    bind(cube("EQUIP_Recorder_Front_Display",(-.095,-.219,1.309),
              (.110,.007,.045),glow,"07_Equipment",.005),"chest")
    for i in range(4):
        bind(cube(f"EQUIP_Recorder_MicroButton_{i}",
                  (-.140+i*.03,-.223,1.274),(.009,.009,.011),
                  titanium,"07_Equipment",.001),"chest")
    bind(tubing("EQUIP_Belt",[(-.160,-.055,1.069),(-.112,-.126,1.069),
                             (0,-.146,1.069),(.112,-.126,1.069),
                             (.160,-.055,1.069)],.025,leather,"07_Equipment"),"root")
    bind(cube("EQUIP_Belt_Industrial_Buckle",(0,-.162,1.070),
              (.074,.018,.058),titanium,"07_Equipment",.008),"root")
    bind(cube("EQUIP_Hip_Capsule",(.200,-.045,.989),
              (.096,.095,.176),charcoal,"07_Equipment",.022),"root")
    bind(cube("EQUIP_Hip_Capsule_Latch",(.204,-.098,1.016),
              (.045,.010,.036),copper,"07_Equipment",.005),"root")

    # The communicator must sit over the actual outer ear canal/inner ear
    # centre (x=.175, y=-.033, z=1.658), not 26mm above it.
    bind(ellipse("EQUIP_Comms_Earpiece",(.182,-.032,1.658),
                 (.018,.029,.034),titanium,"07_Equipment"),"head")
    bind(ellipse("EQUIP_Earpiece_Luminous_Pulse",(.198,-.046,1.658),
                 (.009,.014,.015),glow,"07_Equipment"),"head")
    bind(tubing("EQUIP_Comms_Microphone_Boom",
                [(.195,-.046,1.644),(.181,-.088,1.620),
                 (.132,-.141,1.594)],.004,titanium,"07_Equipment"),"head")
    bind(cube("EQUIP_Torso_Emblem",(.143,-.157,1.394),
              (.050,.015,.048),copper,"07_Equipment",.006),"chest")
    bind(label("EQUIP_Chest_ID", "07",(.146,-.168,1.389),.020,
               charcoal,"07_Equipment"),"chest")

    # Studio is not part of the skinned character export.
    cylinder("STUDIO_Pedestal_Base",(0,0,-.13),.74,.22,stage,"08_Studio",.04)
    cylinder("STUDIO_Pedestal_BrassRing",(0,0,-.012),.75,.027,stage_rim,
             "08_Studio",.007)
    cylinder("STUDIO_Pedestal_DarkCap",(0,0,.007),.72,.028,stage,
             "08_Studio",.008)
    cylinder("STUDIO_Environment_Floor",(0,0,-.266),50,.05,backdrop,
             "08_Studio",0,64)
    label("STUDIO_Brand", "N O V A / 0 7",(0,-.67,-.041),.076,
          stage_rim,"08_Studio",rotation=(0,0,0))

    def look_at(obj, target):
        obj.rotation_euler=(Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()

    def camera(name, position, target, lens=45):
        cam = bpy.data.cameras.new(name)
        cam.lens = lens
        cam.clip_end = 200
        obj = bpy.data.objects.new(name,cam)
        col["09_Cameras"].objects.link(obj)
        obj.location = position
        look_at(obj,target)
        return obj

    scene.camera = camera("CAM_Hero",(1.65,-3.22,1.95),(0,0,1.04),50)
    camera("CAM_Front",(0,-3.62,1.55),(0,0,1.08),50)
    camera("CAM_Profile",(3.66,0,1.63),(0,0,1.05),50)
    camera("CAM_Back",(0,3.70,1.59),(0,0,1.08),49)
    camera("CAM_Portrait",(.66,-1.32,1.77),(0,-.06,1.67),75)
    camera("CAM_Equipment",(1.55,-2.55,1.48),(0,-.11,1.25),75)
    camera("CAM_Action",(2.28,-3.25,1.97),(0,0,1.05),44)

    def lamp(name, pos, target, power, color, size):
        data = bpy.data.lights.new(name,"AREA")
        data.energy = power
        data.color = color
        data.shape="DISK"
        data.size=size
        obj=bpy.data.objects.new(name,data)
        col["10_Lighting"].objects.link(obj)
        obj.location=pos
        look_at(obj,target)

    lamp("LIGHT_Key_CinemaWarm",(-2.8,-3.0,4.0),(0,0,1.0),1000,(1,.80,.65),3.4)
    lamp("LIGHT_Fill_StudioSoft",(3,-2.6,2.8),(0,0,1.1),840,(.73,.88,1),3.5)
    lamp("LIGHT_Rim_Azure",(2.0,2.1,3.0),(0,0,1.15),950,(.61,.85,1),2.7)
    lamp("LIGHT_Rim_Amber",(-2.7,1.5,2.4),(0,0,1.2),680,(1,.65,.40),2.3)

    rig["is_organic_deform_rig"] = True
    rig["rig_author"] = "Agent Company OS — original procedural authoring"
    rig["rig_limitations"] = "Demo FK + vertex blend skinning, not production IK/retarget"
    scene.frame_set(1)
    stats={"status":"CHARACTER_AUTHORED_RIGGED_AWAITING_MOTION",
           "character":"NOVA-07 / Field Navigator",
           "height_meters":1.84,
           "rig_bones":len(arm_data.bones),
           "skinned_meshes":len(bound_meshes),
           "facial_morph_meshes":len(expression_objects),
           "material_count":len(bpy.data.materials),
           "objects_total":len(scene.objects),
           "camera_count":len([o for o in scene.objects if o.type=="CAMERA"]),
           "collections":{name:len(group.objects) for name,group in col.items()},
           "external_assets":0,
           "review_status":"ART_APPROVAL_PENDING"}
    return stats


def main():
    opts=arguments(sys.argv)
    check(((opts.output,".blend"),(opts.manifest,".json")))
    report=create_scene()
    import bpy
    bpy.ops.wm.save_as_mainfile(filepath=str(opts.output))
    if opts.manifest:
        opts.manifest.write_text(json.dumps(report,indent=2)+"\n")
    print("CHARACTER_BUILD_RESULT="+json.dumps(report,sort_keys=True))


if __name__=="__main__":
    try:
        main()
    except (OSError,ValueError,TypeError) as exc:
        print("CHARACTER_BUILD_ERROR="+str(exc),file=sys.stderr)
        raise SystemExit(2) from exc
