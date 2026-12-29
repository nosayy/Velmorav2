"""
VELMORA V2 — Mara Voss realistic wooden bow asset generator
Blender 4.x

Run from repository root:
  blender -b --python tools/blender/create_mara_bow.py

Creates:
  artifacts/bow/velmora_wooden_bow.blend
  artifacts/bow/velmora_wooden_bow.glb
  artifacts/bow/velmora_wooden_bow.fbx

The asset origin is the center of the grip. The local bow plane is XY;
local +Z is the bow's front. The intended Three.js attachment bone is
Bip01_L_Hand. Bone attachment is performed by the game runtime, not baked
into this standalone prop asset.
"""
from pathlib import Path
import math
import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts" / "bow"
OUT.mkdir(parents=True, exist_ok=True)

BLEND_PATH = OUT / "velmora_wooden_bow.blend"
GLB_PATH = OUT / "velmora_wooden_bow.glb"
FBX_PATH = OUT / "velmora_wooden_bow.fbx"

COLLECTION_NAME = "VELMORA_MARA_BOW"
BOW_HEIGHT = 1.76
HALF_HEIGHT = BOW_HEIGHT * 0.5
STRING_DRAW = 0.24
STAVE_FLEX = 0.035
RING_SEGMENTS = 16


# Keep the rest of the scene intact; only replace this generator's collection.
old = bpy.data.collections.get(COLLECTION_NAME)
if old:
    for obj in list(old.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(old)

collection = bpy.data.collections.new(COLLECTION_NAME)
bpy.context.scene.collection.children.link(collection)


def move_to_collection(obj):
    for owner in list(obj.users_collection):
        owner.objects.unlink(obj)
    collection.objects.link(obj)
    return obj


def principled_material(name, color, roughness, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1.0)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    return mat


def wood_material():
    mat = principled_material(
        "MaraBow_Walnut", (0.22, 0.085, 0.032), 0.58
    )
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    shader = nodes.get("Principled BSDF")
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 4.5
    noise.inputs["Detail"].default_value = 5.0
    noise.inputs["Roughness"].default_value = 0.72
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.055, 0.018, 0.006, 1)
    ramp.color_ramp.elements[1].color = (0.38, 0.16, 0.055, 1)
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    bump.inputs["Distance"].default_value = 0.012
    links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], shader.inputs["Base Color"])
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return mat


WOOD = wood_material()
LEATHER = principled_material(
    "MaraBow_DarkLeather", (0.045, 0.018, 0.009), 0.88
)
CORD = principled_material(
    "MaraBow_BraidedLinenString", (0.72, 0.64, 0.48), 0.82
)
BRONZE = principled_material(
    "MaraBow_AgedBronze", (0.24, 0.13, 0.045), 0.38, 0.62
)

root = bpy.data.objects.new("Bow_Root", None)
collection.objects.link(root)
root.empty_display_type = "ARROWS"
root.empty_display_size = 0.14
root.location = (0, 0, 0)
root["attachment_bone"] = "Bip01_L_Hand"
root["origin_description"] = "Grip center / left-hand pivot"
root["local_front_axis"] = "+Z"
root["local_bow_plane"] = "XY"


def parent_asset(obj):
    obj.parent = root
    obj.matrix_parent_inverse = root.matrix_world.inverted()
    return obj


def catmull_rom(points, steps=8):
    result = []
    vectors = [Vector(p) for p in points]
    for i in range(len(vectors) - 1):
        p0 = vectors[max(0, i - 1)]
        p1 = vectors[i]
        p2 = vectors[i + 1]
        p3 = vectors[min(len(vectors) - 1, i + 2)]
        for j in range(steps):
            t = j / steps
            t2, t3 = t * t, t * t * t
            result.append(0.5 * (
                2 * p1
                + (-p0 + p2) * t
                + (2*p0 - 5*p1 + 4*p2 - p3) * t2
                + (-p0 + 3*p1 - 3*p2 + p3) * t3
            ))
    result.append(vectors[-1])
    return result


def create_swept_mesh(name, path_points, width_fn, depth_fn, material,
                      ring_segments=RING_SEGMENTS):
    vertices, faces, path_fractions = [], [], []
    last = max(1, len(path_points) - 1)

    for i, point in enumerate(path_points):
        tangent = (
            path_points[min(i + 1, last)]
            - path_points[max(0, i - 1)]
        ).normalized()
        normal = Vector((-tangent.y, tangent.x, 0))
        if normal.length < 1e-8:
            normal = Vector((1, 0, 0))
        normal.normalize()

        fraction = i / last
        width = width_fn(point, fraction)
        depth = depth_fn(point, fraction)

        for j in range(ring_segments):
            angle = 2 * math.pi * j / ring_segments
            vertex = (
                point
                + normal * (width * math.cos(angle))
                + Vector((0, 0, depth * math.sin(angle)))
            )
            vertices.append(tuple(vertex))
            path_fractions.append(fraction)

    for i in range(len(path_points) - 1):
        for j in range(ring_segments):
            a = i * ring_segments + j
            b = i * ring_segments + (j + 1) % ring_segments
            c = (i + 1) * ring_segments + (j + 1) % ring_segments
            d = (i + 1) * ring_segments + j
            faces.append((a, b, c, d))

    faces.append(tuple(reversed(range(ring_segments))))
    end = (len(path_points) - 1) * ring_segments
    faces.append(tuple(end + j for j in range(ring_segments)))

    mesh = bpy.data.meshes.new(name + "_Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(material)
    mesh.update()

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    parent_asset(obj)
    return obj, path_fractions


# Bow stave: smooth, tapered, reflexed limbs with a wider central grip.
stave_points = [
    (-0.145, -HALF_HEIGHT, 0.0),
    (-0.075, -0.68, 0.0),
    (0.075, -0.43, 0.0),
    (0.105, -0.22, 0.0),
    (0.045, -0.10, 0.0),
    (0.0, 0.0, 0.0),
    (0.045, 0.10, 0.0),
    (0.105, 0.22, 0.0),
    (0.075, 0.43, 0.0),
    (-0.075, 0.68, 0.0),
    (-0.145, HALF_HEIGHT, 0.0),
]
stave_path = catmull_rom(stave_points, 10)


def stave_width(point, fraction):
    limb = min(1.0, abs(point.y) / HALF_HEIGHT)
    return 0.014 + 0.020 * (1.0 - limb) ** 0.65


def stave_depth(point, fraction):
    limb = min(1.0, abs(point.y) / HALF_HEIGHT)
    return 0.012 + 0.009 * (1.0 - limb)


stave, stave_fractions = create_swept_mesh(
    "Bow_Stave", stave_path, stave_width, stave_depth, WOOD, 18
)
stave["description"] = "Tapered reflexed walnut bow stave"
stave["origin_at_grip"] = True

stave.shape_key_add(name="Basis")
stave_draw = stave.shape_key_add(name="Draw")
stave_draw.value = 0.0
for index, vertex in enumerate(stave.data.vertices):
    y_factor = min(1.0, abs(vertex.co.y) / HALF_HEIGHT)
    weight = math.sin(math.pi * y_factor)
    stave_draw.data[index].co.z -= STAVE_FLEX * weight


# Separate bowstring mesh. Its Draw key moves the center toward the archer.
string_points = [
    (-0.145, -HALF_HEIGHT, 0.028),
    (-0.145, -0.48, 0.028),
    (-0.145, 0.0, 0.028),
    (-0.145, 0.48, 0.028),
    (-0.145, HALF_HEIGHT, 0.028),
]
string_path = catmull_rom(string_points, 8)


def string_radius(point, fraction):
    return 0.0038


bow_string, string_fractions = create_swept_mesh(
    "Bow_String", string_path,
    string_radius, string_radius, CORD, 8
)
bow_string["description"] = "Separate braided bowstring; animate Draw morph"
bow_string.shape_key_add(name="Basis")
string_draw = bow_string.shape_key_add(name="Draw")
string_draw.value = 0.0
for index, vertex in enumerate(bow_string.data.vertices):
    fraction = string_fractions[index]
    pull = math.sin(math.pi * fraction)
    string_draw.data[index].co.z -= STRING_DRAW * pull


# Grip leather sleeve centered exactly on the asset origin.
bpy.ops.mesh.primitive_cylinder_add(
    vertices=32, radius=0.037, depth=0.245,
    location=(0, 0, 0), rotation=(math.pi / 2, 0, 0)
)
grip = move_to_collection(bpy.context.object)
grip.name = "Bow_Grip"
grip.data.materials.append(LEATHER)
bevel = grip.modifiers.new("Grip_Soft_Edges", "BEVEL")
bevel.width = 0.006
bevel.segments = 3
bpy.context.view_layer.objects.active = grip
bpy.ops.object.modifier_apply(modifier=bevel.name)
for polygon in grip.data.polygons:
    polygon.use_smooth = True
parent_asset(grip)
grip["description"] = "Leather wrapped central handhold"


def add_nock(name, y):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=16, ring_count=8,
        radius=0.022, location=(-0.145, y, 0.0)
    )
    obj = move_to_collection(bpy.context.object)
    obj.name = name
    obj.scale = (0.72, 0.72, 0.72)
    bpy.ops.object.transform_apply(
        location=False, rotation=False, scale=True
    )
    obj.data.materials.append(BRONZE)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    parent_asset(obj)
    return obj


add_nock("Bow_Tip_Top", HALF_HEIGHT)
add_nock("Bow_Tip_Bottom", -HALF_HEIGHT)


# Apply transforms on mesh objects while preserving the grip-centered root.
for obj in list(collection.objects):
    if obj == root or obj.type != "MESH":
        continue
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(
        location=False, rotation=True, scale=True
    )
    obj.select_set(False)

# Ensure the hierarchy and root origin are deterministic.
root.location = (0, 0, 0)
root.rotation_euler = (0, 0, 0)
root.scale = (1, 1, 1)
root["mesh_objects"] = "Bow_Stave;Bow_String;Bow_Grip;Bow_Tip_Top;Bow_Tip_Bottom"

# Select only the generated asset for export.
bpy.ops.object.select_all(action="DESELECT")
for obj in collection.objects:
    obj.select_set(True)
bpy.context.view_layer.objects.active = root

# Save editable source first.
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))

# GLB is the primary runtime format for Three.js.
bpy.ops.export_scene.gltf(
    filepath=str(GLB_PATH),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_animations=False,
    export_skins=False,
    export_morph=True,
    export_extras=True,
    export_yup=True,
)

# FBX is an optional interchange export.
bpy.ops.export_scene.fbx(
    filepath=str(FBX_PATH),
    use_selection=True,
    object_types={"EMPTY", "MESH"},
    apply_unit_scale=True,
    apply_scale_options="FBX_SCALE_ALL",
    axis_forward="-Z",
    axis_up="Y",
    add_leaf_bones=False,
    bake_anim=False,
)

print("VELMORA MARA BOW EXPORT COMPLETE")
print("BLEND:", BLEND_PATH)
print("GLB:", GLB_PATH)
print("FBX:", FBX_PATH)
print("ROOT:", root.name, "ORIGIN: grip center")
print("STAVE:", stave.name, "STRING:", bow_string.name)
