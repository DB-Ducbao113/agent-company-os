"""Create a small, measured, editable interior. Run with Blender --python FILE -- ARGS."""

import argparse
import json
import math
import sys
from pathlib import Path


def args_after_separator(argv):
    return argv[argv.index("--") + 1:] if "--" in argv else []


def positive_dimension(value):
    try:
        number = float(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("dimension must be numeric") from exc
    if not math.isfinite(number) or not 2.5 <= number <= 40:
        raise argparse.ArgumentTypeError("dimension must be finite and 2.5..40 m")
    return number


def parse_args(argv):
    parser = argparse.ArgumentParser(description="Create a measured procedural room in Blender")
    parser.add_argument("--width", type=positive_dimension, default=6.0)
    parser.add_argument("--depth", type=positive_dimension, default=8.0)
    parser.add_argument("--height", type=positive_dimension, default=3.2)
    parser.add_argument("--output", type=Path, required=True, help="absolute destination .blend")
    parser.add_argument("--preview", type=Path, help="optional local still .png")
    parser.add_argument("--glb", type=Path, help="optional glTF binary export .glb")
    return parser.parse_args(argv)


def checked_destinations(options):
    destinations = ((options.output, ".blend"), (options.preview, ".png"),
                    (options.glb, ".glb"))
    resolved = []
    for path, extension in destinations:
        if path is None:
            continue
        if not path.is_absolute() or path.suffix.lower() != extension:
            raise ValueError(f"Output must be an absolute {extension} path: {path}")
        dest = path.resolve()
        if dest.exists():
            raise FileExistsError(f"Refusing to overwrite: {dest}")
        if not dest.parent.is_dir():
            raise ValueError(f"Output parent must already exist: {dest.parent}")
        resolved.append(dest)
    if len(set(resolved)) != len(resolved):
        raise ValueError("Output files must be different")
    return resolved


def build_scene(options, bpy, Vector):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for collection in list(bpy.data.collections):
        if collection.name != "Collection" and collection.users == 0:
            bpy.data.collections.remove(collection)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    scene.render.resolution_x, scene.render.resolution_y = 320, 180
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = False
    scene.frame_start, scene.frame_end = 1, 60
    scene.render.fps = 24

    collections = {}
    for name in ("Architecture", "Furniture", "Lighting", "Cameras"):
        col = bpy.data.collections.new(name)
        scene.collection.children.link(col)
        collections[name] = col

    def material(name, color, roughness=0.7):
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*color, 1)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = (*color, 1)
            bsdf.inputs["Roughness"].default_value = roughness
        return mat

    walls = material("mat_warm_gypsum", (0.69, 0.66, 0.60))
    floor = material("mat_oak_floor", (0.40, 0.26, 0.15))
    textile = material("mat_charcoal_fabric", (0.12, 0.16, 0.20))
    wood = material("mat_walnut_furniture", (0.28, 0.15, 0.08))
    glass = material("mat_window_placeholder", (0.28, 0.52, 0.58), 0.25)

    def cube(name, center, size, mat, group):
        if any(v <= 0 for v in size):
            raise ValueError(f"Invalid geometry size: {name}")
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=center)
        obj = bpy.context.object
        obj.name = name
        obj.dimensions = size
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(mat)
        for col in list(obj.users_collection):
            col.objects.unlink(obj)
        collections[group].objects.link(obj)
        return obj

    w, d, h = options.width, options.depth, options.height
    t = 0.15
    cube("Floor_Slab", (0, 0, -0.075), (w, d, 0.15), floor, "Architecture")
    cube("Ceiling_Slab", (0, 0, h + .06), (w, d, .12), walls, "Architecture")
    cube("Wall_North", (0, d / 2 - t / 2, h / 2), (w, t, h), walls, "Architecture")
    cube("Wall_West", (-w / 2 + t / 2, 0, h / 2), (t, d, h), walls, "Architecture")

    door_width = min(1.2, w * .36)
    door_height = min(2.15, h - .35)
    side = (w - door_width) / 2
    for direction in (-1, 1):
        cube(f"Wall_South_Panel_{'L' if direction < 0 else 'R'}",
             (direction * (door_width / 2 + side / 2), -d / 2 + t / 2, h / 2),
             (side, t, h), walls, "Architecture")
    cube("Wall_South_Door_Header", (0, -d / 2 + t / 2,
         door_height + (h - door_height) / 2),
         (door_width, t, h - door_height), walls, "Architecture")

    window_width = min(1.6, d * .43)
    sill = min(1.05, h * .30)
    window_height = min(1.20, h - sill - .25)
    east_x = w / 2 - t / 2
    end_panel = (d - window_width) / 2
    for direction in (-1, 1):
        cube(f"Wall_East_Panel_{'S' if direction < 0 else 'N'}",
             (east_x, direction * (window_width / 2 + end_panel / 2), h / 2),
             (t, end_panel, h), walls, "Architecture")
    cube("Wall_East_Window_Sill", (east_x, 0, sill / 2),
         (t, window_width, sill), walls, "Architecture")
    top_height = h - (sill + window_height)
    cube("Wall_East_Window_Header", (east_x, 0, h - top_height / 2),
         (t, window_width, top_height), walls, "Architecture")
    # Clear glazing is intentionally represented as a labelled transparent-ish
    # placeholder, not falsely claimed to be physically accurate glass.
    pane = cube("Window_Glazing_Preview", (east_x, 0, sill + window_height / 2),
                (.025, window_width - .04, window_height - .04), glass,
                "Architecture")
    pane.hide_render = True

    # A deliberately modest placeholder furniture set; clearance remains
    # visible and the editable collection can be replaced by licensed assets.
    cube("Table_Top", (-.45, .4, .76), (1.45, .85, .09), wood, "Furniture")
    for x in (-1.05, .15):
        for y in (.12, .68):
            cube(f"Table_Leg_{x}_{y}", (x, y, .36), (.10, .10, .72),
                 wood, "Furniture")
    cube("Sofa_Seat", (0, d / 2 - .9, .48), (1.75, .82, .35), textile,
         "Furniture")
    cube("Sofa_Back", (0, d / 2 - .54, 1.03), (1.75, .18, .92), textile,
         "Furniture")

    lamp = bpy.data.lights.new("Area_Key_Light", "AREA")
    lamp.energy = 700
    lamp.shape = "RECTANGLE"
    lamp.size = 2.5
    lamp.size_y = 1.2
    light_obj = bpy.data.objects.new("Area_Key_Light", lamp)
    collections["Lighting"].objects.link(light_obj)
    light_obj.location = (0, 0, h - .28)
    light_obj.rotation_euler = (0, 0, 0)

    camera_data = bpy.data.cameras.new("Camera_Interior")
    camera = bpy.data.objects.new("Camera_Interior", camera_data)
    collections["Cameras"].objects.link(camera)
    camera_data.lens = 25
    target = Vector((0, .8, 1.15))
    for frame, pos in ((1, (-.8, -d / 2 + .9, 1.6)),
                       (60, (.8, -d / 2 + 1.7, 1.7))):
        camera.location = pos
        camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
        camera.keyframe_insert(data_path="location", frame=frame)
        camera.keyframe_insert(data_path="rotation_euler", frame=frame)
    scene.camera = camera
    scene.frame_set(1)
    scene["room_meters_width"] = w
    scene["room_meters_depth"] = d
    scene["room_meters_height"] = h
    scene["door_meters_width"] = door_width
    scene["door_meters_height"] = door_height
    scene["window_meters_width"] = window_width
    scene["window_meters_height"] = window_height
    return scene


def main():
    args = parse_args(args_after_separator(sys.argv))
    targets = checked_destinations(args)
    import bpy
    from mathutils import Vector

    scene = build_scene(args, bpy, Vector)
    bpy.ops.wm.save_as_mainfile(filepath=str(args.output))
    if args.glb:
        bpy.ops.export_scene.gltf(filepath=str(args.glb), export_format="GLB",
                                  export_animations=True,
                                  export_animation_mode="SCENE",
                                  export_cameras=True)
    if args.preview:
        scene.render.engine = "BLENDER_WORKBENCH"
        scene.render.image_settings.file_format = "PNG"
        scene.render.filepath = str(args.preview)
        bpy.ops.render.render(write_still=True)

    output = {
        "status": "BUILT_NOT_VISUALLY_APPROVED",
        "units": "meters",
        "dimensions": [args.width, args.depth, args.height],
        "frames": [scene.frame_start, scene.frame_end],
        "fps": scene.render.fps,
        "collections": ["Architecture", "Furniture", "Lighting", "Cameras"],
        "output": [str(path) for path in targets],
    }
    print("ROOM_BUILD_RESULT=" + json.dumps(output, sort_keys=True))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, FileExistsError) as exc:
        print("ROOM_BUILD_ERROR=" + str(exc), file=sys.stderr)
        raise SystemExit(2) from exc
