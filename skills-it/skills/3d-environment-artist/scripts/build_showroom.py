"""Original editorial showroom scene for review. Blender 5.x only; no downloads.

Example:
  blender -b --factory-startup --python-exit-code 3 --python build_showroom.py -- \
    --output /absolute/showroom.blend --glb /absolute/showroom.glb
"""

import argparse
import json
import math
import sys
from pathlib import Path


def parse(argv):
    parser = argparse.ArgumentParser(description="Build an original detailed 3D gallery")
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--glb", type=Path)
    parser.add_argument("--manifest", type=Path)
    return parser.parse_args(argv[argv.index("--") + 1:] if "--" in argv else [])


def validate_destination(opts):
    for key, ext in (("output", ".blend"), ("glb", ".glb"), ("manifest", ".json")):
        path = getattr(opts, key)
        if path is None:
            continue
        if not path.is_absolute() or path.suffix.lower() != ext or not path.parent.is_dir():
            raise ValueError(f"{key} must be absolute, end with {ext}, and have an existing parent")
        if path.exists():
            raise FileExistsError(f"Refusing to overwrite: {path}")


def create(opts):
    import bpy
    from mathutils import Vector

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1
    scene.frame_start, scene.frame_end, scene.render.fps = 1, 120, 24
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x, scene.render.resolution_y = 1280, 720
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.render.film_transparent = False
    world = bpy.data.worlds.new("warm_dark_gallery_environment")
    scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = (.12, .14, .18, 1)
    background.inputs["Strength"].default_value = .25

    collections = {}
    for name in ("01_Architecture", "02_Cladding", "03_Luminaires",
                 "04_Exhibition", "05_Lounge", "06_Plants",
                 "07_Wayfinding", "08_Cameras"):
        group = bpy.data.collections.new(name)
        scene.collection.children.link(group)
        collections[name] = group

    def link(obj, group):
        for original in list(obj.users_collection):
            original.objects.unlink(obj)
        collections[group].objects.link(obj)
        return obj

    def mat(name, base, metal=0.0, rough=.5, emit=None, emit_power=0.0):
        m = bpy.data.materials.new(name)
        m.diffuse_color = (*base, 1)
        m.use_nodes = True
        bsdf = m.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (*base, 1)
        bsdf.inputs["Metallic"].default_value = metal
        bsdf.inputs["Roughness"].default_value = rough
        if emit:
            bsdf.inputs["Emission Color"].default_value = (*emit, 1)
            bsdf.inputs["Emission Strength"].default_value = emit_power
        return m

    dark = mat("01_Obsidian_Anodized", (.034, .038, .042), .35, .31)
    plaster = mat("02_Warm_Limestone_Plaster", (.39, .36, .32), 0, .84)
    timber = mat("03_Smoked_Walnut", (.105, .067, .041), 0, .46)
    grain = mat("04_Walnut_Variable_Grain", (.16, .098, .056), 0, .55)
    brass = mat("05_Brushed_Champagne_Brass", (.65, .40, .20), .88, .28)
    silver = mat("06_Satin_Brushed_Titanium", (.48, .56, .59), .9, .25)
    terracotta = mat("07_Ceramic_Clay", (.48, .18, .11), 0, .60)
    leather = mat("08_Oxblood_Leather", (.20, .045, .035), 0, .45)
    textile = mat("09_Oat_Linen", (.26, .23, .19), 0, .88)
    glass = mat("10_Smoked_Glass", (.075, .13, .17), .24, .13)
    floor = mat("11_Basalt_Polished", (.135, .145, .15), .12, .25)
    darkfloor = mat("12_Basalt_Joints", (.045, .048, .052), 0, .8)
    white = mat("13_Off_White_Type", (.90, .82, .68), .12, .37)
    leaf = mat("14_Emerald_Foliage", (.065, .19, .105), .05, .60)
    leaf2 = mat("15_Olive_Foliage", (.11, .17, .078), .0, .70)
    glow = mat("16_Warm_Linear_2700K", (.85, .45, .19), .05, .30,
               emit=(1.0, .54, .22), emit_power=2.5)
    glowwhite = mat("17_Diffuse_Panel_Light", (.8, .8, .72), .02, .3,
                    emit=(.85, .76, .61), emit_power=1.4)

    def box(name, center, size, material, group, bevel=0):
        bpy.ops.mesh.primitive_cube_add(size=1, location=center)
        obj = link(bpy.context.object, group)
        obj.name = name
        obj.dimensions = size
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(material)
        if bevel:
            modifier = obj.modifiers.new("Soft_Manufactured_Edge", "BEVEL")
            modifier.width = bevel
            modifier.segments = 3
            modifier.affect = "EDGES"
            smoothing = obj.modifiers.new("Planar_Weighted_Normals", "WEIGHTED_NORMAL")
            smoothing.keep_sharp = True
        return obj

    def cyl(name, center, radius, depth, material, group, vertices=64, bevel=0):
        bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth,
                                            location=center)
        obj = link(bpy.context.object, group)
        obj.name = name
        obj.data.materials.append(material)
        for face in obj.data.polygons:
            face.use_smooth = face.loop_total == 4
        if bevel:
            edge = obj.modifiers.new("Turned_Edge", "BEVEL")
            edge.width = bevel
            edge.segments = 3
            obj.modifiers.new("Turned_Weighted_Normals", "WEIGHTED_NORMAL")
        return obj

    def tube(name, points, thickness, material, group, cyclic=False):
        curve = bpy.data.curves.new(name + "_profile", "CURVE")
        curve.dimensions = "3D"
        curve.resolution_u = 12
        curve.bevel_depth = thickness
        curve.bevel_resolution = 3
        spline = curve.splines.new("POLY")
        spline.points.add(len(points) - 1)
        for p, xyz in zip(spline.points, points):
            p.co = (*xyz, 1)
        spline.use_cyclic_u = cyclic
        obj = bpy.data.objects.new(name, curve)
        collections[group].objects.link(obj)
        obj.data.materials.append(material)
        return obj

    def text(name, content, location, size, material, group,
             rotation=(math.pi / 2, 0, 0), align="CENTER", extrude=.002):
        font = bpy.data.curves.new(name + "_text", "FONT")
        font.body = content
        font.size = size
        font.align_x = align
        font.extrude = extrude
        font.bevel_depth = .0004
        obj = bpy.data.objects.new(name, font)
        collections[group].objects.link(obj)
        obj.location = location
        obj.rotation_euler = rotation
        obj.data.materials.append(material)
        return obj

    def look(obj, at):
        obj.rotation_euler = (Vector(at) - obj.location).to_track_quat("-Z", "Y").to_euler()

    def light(name, position, at, power, color, size, shape="DISK"):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = power
        data.color = color
        data.shape = shape
        data.size = size
        obj = bpy.data.objects.new(name, data)
        collections["03_Luminaires"].objects.link(obj)
        obj.location = position
        look(obj, at)
        return obj

    def camera(name, position, at, focal=30):
        data = bpy.data.cameras.new(name)
        data.lens = focal
        data.clip_end = 130
        obj = bpy.data.objects.new(name, data)
        collections["08_Cameras"].objects.link(obj)
        obj.location = position
        look(obj, at)
        return obj

    # 10 × 14 × 4.6 m room, open to the south to allow an editorial camera.
    w, d, h = 10.0, 14.0, 4.6
    scene["room_meters_width"] = w
    scene["room_meters_depth"] = d
    scene["room_meters_height"] = h
    scene["design_stage"] = "Detailed original procedural showroom — art review"
    scene["asset_provenance"] = "All geometry and materials generated in this script"
    box("A01_Structural_Floor", (0, 0, -.18), (10.4, 14.4, .36), darkfloor, "01_Architecture")
    box("A02_Continuous_Basalt_Top", (0, 0, -.005), (10.05, 14.05, .015), floor, "01_Architecture")
    box("A03_North_Structure", (0, 7.02, 2.3), (10.4, .34, 4.6), plaster, "01_Architecture")
    box("A04_West_Structure", (-5.02, 0, 2.3), (.34, 14.4, 4.6), plaster, "01_Architecture")
    box("A05_East_Structure", (5.02, 0, 2.3), (.34, 14.4, 4.6), plaster, "01_Architecture")
    box("A06_Ceiling_Field", (0, 0, 4.62), (10.38, 14.4, .18), dark, "01_Architecture")

    # Polished basalt grid: applied micro-thin dark grout lines.
    for x in range(-5, 6):
        box(f"A07_Floor_Grid_X_{x}", (x, 0, .003), (.009, 14.0, .007), darkfloor, "02_Cladding")
    for y in range(-7, 8):
        box(f"A08_Floor_Grid_Y_{y}", (0, y, .003), (10.0, .009, .007), darkfloor, "02_Cladding")

    # Wall panel cadence, integrated reveals, copper/brass edges and raised plinths.
    for i in range(24):
        x = -4.81 + i * .42
        box(f"W01_North_Timber_Rib_{i:02d}", (x, 6.80, 2.30),
            (.13, .09, 4.3), timber if i % 4 else grain, "02_Cladding", .018)
        if i % 6 == 5:
            box(f"W02_North_Satin_Inlay_{i:02d}", (x + .10, 6.733, 2.3),
                (.014, .013, 4.1), brass, "02_Cladding")

    box("W03_Backlit_Brand_Header", (0, 6.63, 3.42),
        (6.25, .12, 1.17), dark, "02_Cladding", .055)
    box("W04_Brand_Brass_Outline", (0, 6.555, 3.42),
        (6.37, .025, 1.29), brass, "02_Cladding", .018)
    box("W05_Brand_Inner_Dark", (0, 6.526, 3.42),
        (6.20, .028, 1.12), dark, "02_Cladding", .012)
    text("W06_Identity_Main", "MONOLITH", (0, 6.50, 3.60), .61, white, "07_Wayfinding")
    text("W07_Identity_Sub", "S P A T I A L   A T E L I E R   /   0 8",
         (0, 6.50, 3.17), .155, brass, "07_Wayfinding")

    # Left wall: architectural acoustic fins + a recessed technical gallery.
    box("W08_West_Charcoal_Cladding", (-4.80, .0, 2.25),
        (.13, 12.7, 4.25), dark, "02_Cladding")
    for i in range(44):
        y = -6.4 + i * .29
        box(f"W09_Linear_Walnut_Fin_{i:02d}", (-4.665, y, 2.25),
            (.18, .055, 4.0), timber if i % 3 else grain, "02_Cladding", .008)
    for idx, yy in enumerate((-4.8, 0.0, 4.8)):
        box(f"W10_Recessed_Light_Left_{idx}", (-4.52, yy, 2.26),
            (.024, .033, 3.32), glow, "03_Luminaires", .011)

    # Right wall: tall window modules, mullions, sill bench and smoked glazing.
    box("W11_East_Microcement_Field", (4.81, 0.0, 2.3),
        (.14, 13.9, 4.38), plaster, "02_Cladding")
    for idx, yy in enumerate((-4.9, -2.05, .80, 3.65)):
        box(f"W12_Window_Frame_{idx}", (4.67, yy, 2.5),
            (.14, 2.35, 3.22), dark, "02_Cladding", .012)
        box(f"W13_Window_Glass_{idx}", (4.578, yy, 2.5),
            (.019, 2.08, 2.96), glass, "02_Cladding", .006)
        box(f"W14_Transom_{idx}", (4.53, yy, 1.45),
            (.04, 2.20, .033), brass, "02_Cladding")
        box(f"W15_Glazing_Rail_{idx}", (4.525, yy, 2.5),
            (.038, .026, 3.11), silver, "02_Cladding")
        box(f"W16_Recess_LED_{idx}", (4.57, yy, 4.02),
            (.05, 2.20, .025), glowwhite, "03_Luminaires")
    box("W17_Window_Seat_Stone", (4.23, .45, .49),
        (1.05, 12.3, .14), dark, "02_Cladding", .05)

    # Floating ceiling bands with regular recessed bars and radial end trim.
    for i in range(17):
        x = -4.6 + i * .575
        box(f"C01_Acoustic_Ceiling_Baffle_{i:02d}",
            (x, -.05, 4.30), (.115, 13.58, .26),
            timber if i % 4 else grain, "02_Cladding", .018)
    for x in (-3.15, 0, 3.15):
        for y in (-4.35, .0, 4.35):
            box(f"C02_Suspended_Panel_{x}_{y}",
                (x, y, 4.17), (.88, 2.0, .10), dark, "03_Luminaires", .027)
            box(f"C03_Linear_Light_{x}_{y}",
                (x, y, 4.108), (.048, 1.78, .022), glowwhite, "03_Luminaires", .01)
    for x in (-3.85, 3.85):
        box(f"C04_Warm_Perimeter_Cove_{x}",
            (x, 0, 4.12), (.023, 13.2, .025), glow, "03_Luminaires")

    # Circle-defined central exhibition island with CNC edge reveals.
    cyl("P01_Island_Concrete", (0, -.12, .16), 2.04, .31, dark, "04_Exhibition", 128, .07)
    cyl("P02_Island_Satin_Rim", (0, -.12, .327), 2.065, .035, brass,
        "04_Exhibition", 128, .014)
    cyl("P03_Island_Graphite_Inlay", (0, -.12, .353), 1.97, .025, dark,
        "04_Exhibition", 128, .012)
    cyl("P04_Floating_Dais_Base", (0, -.12, .55), .81, .39, silver,
        "04_Exhibition", 96, .065)
    cyl("P05_Sculpture_Mount", (0, -.12, .76), .62, .045, brass,
        "04_Exhibition", 96, .014)

    # Three precisely intersecting anodized rings and a faceted metallic core.
    ring_specs = [(.94, .078, (0, -.12, 1.74), (1.18, .22, .14), brass),
                  (.81, .051, (0, -.12, 1.74), (.41, 1.29, -.25), silver),
                  (1.07, .031, (0, -.12, 1.74), (.12, .58, .83), glow)]
    for i, (major, minor, pos, rot, material) in enumerate(ring_specs):
        bpy.ops.mesh.primitive_torus_add(major_segments=96, minor_segments=12,
                                         location=pos, major_radius=major,
                                         minor_radius=minor)
        o = link(bpy.context.object, "04_Exhibition")
        o.name = f"P06_Kinetic_Ring_{i:02d}"
        o.rotation_euler = rot
        o.data.materials.append(material)
        for poly in o.data.polygons:
            poly.use_smooth = True
        o.keyframe_insert(data_path="rotation_euler", frame=1)
        # Slow opposing kinetic movement, not a static product with camera-only animation.
        o.rotation_euler = (rot[0] + ((.29, -.22, .18)[i]),
                            rot[1] + ((-.24, .31, -.21)[i]),
                            rot[2] + ((.10, .17, -.16)[i]))
        o.keyframe_insert(data_path="rotation_euler", frame=120)

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=.35,
                                          location=(0, -.12, 1.74))
    core = link(bpy.context.object, "04_Exhibition")
    core.name = "P07_Faceted_Precision_Core"
    core.rotation_euler = (.33, .21, .14)
    core.data.materials.append(silver)
    core.keyframe_insert(data_path="rotation_euler", frame=1)
    core.rotation_euler = (.56, .34, .81)
    core.keyframe_insert(data_path="rotation_euler", frame=120)

    for i in range(20):
        theta = 2 * math.pi * i / 20
        x, y = 1.96 * math.cos(theta), -.12 + 1.96 * math.sin(theta)
        cyl(f"P08_Island_Indicator_{i:02d}", (x, y, .379), .027, .012,
            glow if i % 5 == 0 else brass, "04_Exhibition", 12)

    # Exhibit placards and exploded technical data markers.
    box("P09_Gallery_Plaque_Base", (-3.15, .75, .76), (.94, .52, 1.39),
        dark, "04_Exhibition", .036)
    box("P10_Gallery_Plaque_Face", (-3.15, .456, 1.07),
        (.86, .035, .68), glass, "04_Exhibition", .01)
    text("P11_Gallery_Plaque_Number", "01", (-3.15, .422, 1.14),
         .37, white, "07_Wayfinding")
    text("P12_Gallery_Plaque_Caption", "KINETIC  /  STUDY", (-3.15, .416, .91),
         .068, brass, "07_Wayfinding")

    # Lounge: upholstered curved sectional, individually separated cushions.
    box("L01_Rug_Inset_Dark", (3.0, 3.56, .05),
        (3.65, 3.15, .07), darkfloor, "05_Lounge", .045)
    box("L02_Sofa_Recessed_Base", (2.85, 4.61, .24),
        (2.30, .82, .16), dark, "05_Lounge", .05)
    for leg in (1.77, 3.94):
        for front in (4.23, 4.95):
            cyl(f"L02_Sofa_Chrome_Foot_{leg}_{front}",
                (leg, front, .11), .047, .20, brass, "05_Lounge", 16)
    for i in range(4):
        seat = box(f"L02_Modular_Seat_{i}", (2.09 + i * .55, 4.60, .42),
            (.56, .95, .38), textile if i != 2 else leather,
            "05_Lounge", .16)
        back = box(f"L03_Back_Cushion_{i}", (2.09 + i * .55, 5.04, .94),
            (.53, .18, .68), textile if i != 2 else leather,
            "05_Lounge", .085)
        for poly in seat.data.polygons:
            poly.use_smooth = True
        for poly in back.data.polygons:
            poly.use_smooth = True
        seam_color = brass if i == 2 else timber
        # Fine visible cushion welting/piping and a sewn front seam.
        cx = 2.09 + i * .55
        tube(f"L03_Seat_Edge_Piping_{i}",
             [(cx - .25, 4.16, .603), (cx + .25, 4.16, .603),
              (cx + .25, 5.03, .603), (cx - .25, 5.03, .603)],
             .009, seam_color, "05_Lounge", cyclic=True)
        tube(f"L03_Back_Edge_Piping_{i}",
             [(cx - .22, 4.937, .70), (cx + .22, 4.937, .70),
              (cx + .22, 4.937, 1.20), (cx - .22, 4.937, 1.20)],
             .006, seam_color, "05_Lounge", cyclic=True)
    box("L04_Bench_Arm_Left", (1.67, 4.58, .57),
        (.16, .96, .72), leather, "05_Lounge", .07)
    box("L05_Bench_Arm_Right", (4.02, 4.58, .57),
        (.16, .96, .72), leather, "05_Lounge", .07)
    cyl("L06_Coffee_Table_Solid", (3, 2.87, .47), .57, .07,
        brass, "05_Lounge", 64, .02)
    cyl("L07_Coffee_Table_Foot", (3, 2.87, .24), .17, .41,
        dark, "05_Lounge", 48)
    for i, width in enumerate((.34, .27, .40)):
        box(f"L08_Object_Book_{i}", (2.73, 2.9 + i * .07, .525 + i * .027),
            (width, .25, .048), white if i != 1 else terracotta,
            "05_Lounge", .008)
    cyl("L09_Espresso_Cup", (3.34, 2.83, .55), .085, .12,
        plaster, "05_Lounge", 32, .012)
    cyl("L09_Espresso_Surface", (3.34, 2.83, .62), .068, .012,
        timber, "05_Lounge", 32)
    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=8,
                                     major_radius=.063, minor_radius=.012,
                                     location=(3.445, 2.83, .563))
    mug = link(bpy.context.object, "05_Lounge")
    mug.name = "L09_Cup_Handle_Ceramic"
    mug.rotation_euler = (math.pi / 2, 0, 0)
    mug.data.materials.append(plaster)

    # Side exhibition: wall-mounted modular technical works and illuminated tags.
    for i in range(3):
        y = -4.1 + i * 2.0
        box(f"D01_Wall_Technical_Canvas_{i}", (-4.44, y, 1.75),
            (.08, 1.42, 1.65), dark, "04_Exhibition", .012)
        for j in range(6):
            yy = y - .5 + j * .20
            box(f"D02_Pattern_Plate_{i}_{j}", (-4.365, yy, 1.82),
                (.025, .14, .35 + .11 * (j % 3)),
                silver if j % 3 else terracotta, "04_Exhibition", .006)
        box(f"D03_Artwork_Light_{i}", (-4.40, y, 2.72),
            (.08, 1.25, .025), glow, "03_Luminaires")

    # Planters with curved stems, natural variation and organic clustered leaves.
    for seed, (px, py, height) in enumerate(((-3.85, 5.68, 1.7),
                                            (3.97, -5.95, 1.50),
                                            (3.95, 5.50, 1.35))):
        cyl(f"G01_Planter_{seed}", (px, py, .32), .26, .63,
            terracotta if seed != 1 else dark, "06_Plants", 32, .035)
        for branch in range(9):
            a = 2 * math.pi * branch / 9
            length = height * (.60 + .28 * ((branch * 3) % 5) / 5)
            end = (px + .40 * math.cos(a), py + .38 * math.sin(a),
                   .6 + length)
            tube(f"G02_Stem_{seed}_{branch}",
                 [(px, py, .58), (px + .10 * math.cos(a), py + .10 * math.sin(a),
                                   .6 + length * .5), end],
                 .014, leaf2, "06_Plants")
            for split in (0, 1, 2):
                pos = (end[0] + .12 * math.cos(a + split * 1.8),
                       end[1] + .14 * math.sin(a + split * 1.8),
                       end[2] + .07 * (split - 1))
                bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8,
                                                     radius=1, location=pos)
                obj = link(bpy.context.object, "06_Plants")
                obj.name = f"G03_Foliage_{seed}_{branch}_{split}"
                obj.scale = (.20, .065, .11)
                obj.rotation_euler = (a * .3, .42 + split * .33, a + split)
                obj.data.materials.append(leaf if split % 2 else leaf2)
                for polygon in obj.data.polygons:
                    polygon.use_smooth = True

    # Wall signage and floor safety indicators.
    text("T01_Zone_Label_Left", "MATERIAL LIBRARY  /  02", (-2.38, 6.48, .91),
         .12, white, "07_Wayfinding", align="LEFT")
    text("T02_Zone_Label_Right", "PRIVATE LOUNGE  /  03", (2.30, 6.48, .91),
         .12, white, "07_Wayfinding", align="LEFT")
    text("T03_Central_Exhibit_Subtitle", "SCULPTURE IN MOTION",
         (0, 6.48, 2.38), .12, white, "07_Wayfinding")
    text("T04_Signature_01", "FORM / LIGHT / SPACE", (-3.96, -6.70, .55),
         .16, brass, "07_Wayfinding", align="LEFT")

    # Light placement intentionally focuses product and displays.
    light("E01_Hero_Key_Warm", (-2.7, -2.0, 3.7), (0, 0, 1.9),
          1250, (1.0, .79, .64), 3.9)
    light("E02_Hero_Fill_Cool", (3.3, -.6, 3.85), (0, -.12, 1.72),
          1100, (.69, .81, 1.0), 3.3)
    light("E03_Back_Wash", (0, 4.3, 4.1), (0, 6.0, 2.45),
          650, (1.0, .75, .58), 4.0)
    light("E04_Lounge_Amber", (3.25, 3.3, 3.7), (3, 4.1, .5),
          600, (1.0, .71, .48), 2.7)
    light("E05_Foreground_Camera_Fill", (0, -6.2, 3.7), (0, 1.3, 1.6),
          750, (.81, .9, 1.0), 4.0)
    light("E06_West_Accent", (-4, 0, 3.5), (-3.8, .5, 1.5),
          470, (1, .53, .30), 2.5)

    camera("CAM_HERO", (0.0, -6.25, 2.20), (0, .70, 1.93), 29)
    camera("CAM_PRODUCT", (2.4, -2.5, 2.0), (0, -.08, 1.73), 44)
    camera("CAM_LOUNGE", (3.55, -.55, 1.75), (3, 3.80, .9), 35)
    camera("CAM_MATERIAL", (-1.8, -3.1, 1.90), (-4.2, -.85, 1.66), 39)
    camera("CAM_ARCHITECTURE", (9.6, -13.5, 11.0), (0, 0, 1.0), 34)
    cinema = camera("CAM_CINEMATIC", (-1.7, -6.0, 2.27), (0, .6, 1.88), 31)
    for frame, position, target in (
        (1, (-1.7, -6.0, 2.27), (0, 1.45, 1.90)),
        (30, (-.8, -4.0, 2.25), (0, 1.0, 1.74)),
        (60, (1.6, -2.8, 2.04), (0, -.08, 1.75)),
        (90, (2.1, -1.5, 2.12), (0, -.12, 1.76)),
        (120, (1.75, -.55, 2.30), (-.12, -.1, 1.75))
    ):
        cinema.location = position
        look(cinema, target)
        cinema.keyframe_insert(data_path="location", frame=frame)
        cinema.keyframe_insert(data_path="rotation_euler", frame=frame)
    scene.camera = bpy.data.objects["CAM_HERO"]
    scene.frame_set(1)
    return scene, collections


def main():
    opts = parse(sys.argv)
    validate_destination(opts)
    scene, collections = create(opts)
    import bpy
    bpy.ops.wm.save_as_mainfile(filepath=str(opts.output))
    if opts.glb:
        bpy.ops.export_scene.gltf(filepath=str(opts.glb), export_format="GLB",
                                  export_cameras=True, export_animations=True,
                                  export_animation_mode="SCENE",
                                  export_lights=False)
    report = {
        "status": "DETAILED_SCENE_BUILT_AWAITING_VISUAL_REVIEW",
        "room_meters": [10, 14, 4.6],
        "collections": {k: len(v.objects) for k, v in collections.items()},
        "objects": len(scene.objects),
        "materials": len(bpy.data.materials),
        "mesh_objects": len([o for o in scene.objects if o.type == "MESH"]),
        "cameras": sorted(o.name for o in scene.objects if o.type == "CAMERA"),
        "animation_frames": [1, 120],
        "fps": 24,
        "licensed_external_assets": 0,
        "source": str(opts.output), "glb": str(opts.glb) if opts.glb else None,
    }
    if opts.manifest:
        opts.manifest.write_text(json.dumps(report, indent=2) + "\n")
    print("SHOWROOM_RESULT=" + json.dumps(report, sort_keys=True))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        print("SHOWROOM_ERROR=" + str(error), file=sys.stderr)
        raise SystemExit(2) from error
