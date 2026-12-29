"""Procedural Blender 4.x blockout generator for VELMORA's first enemy.
Run from repository root: blender -b --python tools/blender/create_cryptbound_sentinel.py
Creates editable .blend, animated .glb and a preview PNG under artifacts/.
"""
from pathlib import Path
import bpy
import math
import sys
from mathutils import Vector, Euler

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts"
OUT.mkdir(parents=True, exist_ok=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def material(name, color, metallic=0.0, roughness=0.8, emission=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = roughness
    if emission:
        p.inputs["Emission Color"].default_value = (*color, 1)
        p.inputs["Emission Strength"].default_value = emission
    return m

IRON = material("Crypt iron", (.095,.12,.13), .78, .43)
EDGE = material("Worn bronze edges", (.34,.27,.17), .72, .48)
BONE = material("Aged ivory", (.58,.50,.35), .05, .86)
LEATHER = material("Shadow leather", (.065,.038,.027), 0, .94)
CLOTH = material("Mourning cloth", (.15,.09,.065), 0, .98)
EMBER = material("Grave ember", (.8,.09,.018), .15, .3, 2.5)

# A simple but usable humanoid skeleton. Forward is -Y.
ad = bpy.data.armatures.new("Cryptbound Sentinel Rig")
rig = bpy.data.objects.new("Cryptbound Sentinel", ad)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
spec = {
 "root":((0,0,0),(0,0,.12),None),
 "pelvis":((0,0,.88),(0,0,1.08),"root"),
 "spine":((0,0,1.08),(0,0,1.52),"pelvis"),
 "head":((0,0,1.52),(0,0,1.92),"spine"),
 "arm.L":((.28,0,1.43),(.58,0,1.08),"spine"),
 "hand.L":((.58,0,1.08),(.64,0,.88),"arm.L"),
 "arm.R":((-.28,0,1.43),(-.58,0,1.08),"spine"),
 "hand.R":((-.58,0,1.08),(-.64,0,.88),"arm.R"),
 "leg.L":((.15,0,.88),(.16,0,.16),"pelvis"),
 "leg.R":((-.15,0,.88),(-.16,0,.16),"pelvis")
}
eb = {}
for name,(h,t,parent) in spec.items():
    b = ad.edit_bones.new(name); b.head=h; b.tail=t
    if parent: b.parent=eb[parent]
    eb[name]=b
bpy.ops.object.mode_set(mode="OBJECT")

def attach(obj, bone, mat):
    bpy.context.view_layer.update()
    obj.data.materials.append(mat)
    world = obj.matrix_world.copy()
    obj.parent = rig; obj.parent_type = "BONE"; obj.parent_bone = bone
    bpy.context.view_layer.update()
    obj.matrix_world = world
    return obj

def ball(name, loc, scale, bone, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for face in o.data.polygons: face.use_smooth=True
    return attach(o,bone,mat)

def plate(name, loc, scale, bone, mat, bevel=.025):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mod=o.modifiers.new("Rounded worn edges","BEVEL"); mod.width=bevel; mod.segments=2
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return attach(o,bone,mat)

# Heavy torso, asymmetrical shoulders, skull and ragged lower cloth.
ball("Torso underlayer",(0,0,1.34),(.34,.15,.37),"spine",LEATHER)
plate("Iron breastplate",(0,-.02,1.39),(.58,.27,.38),"spine",IRON,.07)
plate("Chest ridge",(0,-.17,1.42),(.13,.035,.28),"spine",EDGE,.01)
plate("Waist guard",(0,-.02,.99),(.47,.24,.18),"pelvis",IRON)
ball("Hood",(0,.02,1.77),(.23,.16,.28),"head",CLOTH)
ball("Skull",(0,-.05,1.78),(.155,.14,.19),"head",BONE)
ball("Jaw",(0,-.12,1.67),(.11,.09,.065),"head",BONE)
for x in (-.065,.065):
    ball("Eye socket",(x,-.177,1.82),(.04,.018,.045),"head",LEATHER)
    ball("Ember eye",(x,-.195,1.82),(.017,.012,.018),"head",EMBER)
plate("Hood brow",(0,-.16,1.94),(.31,.09,.06),"head",CLOTH,.02)
for side,s in (("L",1),("R",-1)):
    ball("Upper sleeve "+side,(s*.475,0,1.24),(.124,.125,.265),"arm."+side,LEATHER)
    ball("Leg "+side,(s*.16,.01,.51),(.135,.145,.43),"leg."+side,CLOTH)
    plate("Shin "+side,(s*.16,-.107,.354),(.198,.10,.348),"leg."+side,IRON)
    plate("Greave trim "+side,(s*.16,-.115,.49),(.216,.11,.041),"leg."+side,EDGE,.012)
    plate("Spaulder lip "+side,(s*.36,0,1.46),(.44,.425,.078),"arm."+side,EDGE)
    ball("Shoulder "+side,(s*.36,0,1.48),(.22,.24,.17),"arm."+side,IRON)
    plate("Forearm plate "+side,(s*.56,-.02,1.02),(.17,.22,.25),"arm."+side,IRON)
    ball("Gauntlet "+side,(s*.62,-.02,.87),(.105,.12,.10),"hand."+side,LEATHER)
    plate("Thigh plate "+side,(s*.16,-.12,.69),(.22,.08,.24),"leg."+side,IRON)
    plate("Boot "+side,(s*.16,.04,.12),(.23,.36,.15),"leg."+side,LEATHER)
for x in (-.13,0,.13):
    plate("Tattered tabard",(x,-.15,.78),(.085,.035,.36),"pelvis",CLOTH,.01)
# Cleaver is attached to the right hand.
plate("Cleaver grip",(-.65,-.10,.84),(.065,.52,.065),"hand.R",LEATHER,.01)
plate("Cleaver guard",(-.65,-.32,.84),(.22,.06,.15),"hand.R",EDGE,.01)
plate("Rust cleaver",(-.65,-.64,.86),(.085,.65,.29),"hand.R",IRON,.025)

plate("Blade edge",(-.65,-.655,.714),(.065,.62,.034),"hand.R",EDGE,.01)
plate("Belt",(0,-.01,1.10),(.53,.32,.073),"pelvis",EDGE)
plate("Heart seal",(0,-.185,1.41),(.065,.045,.15),"spine",EMBER,.012)
for x in (-.17,.17):
    plate("Cuirass band",(x,-.152,1.38),(.055,.05,.38),"spine",EDGE,.012)

# Seven named animation actions; game runtime selects clips by name.
def action(name, keyed):
    for pb in rig.pose.bones:
        pb.matrix_basis.identity()
    act=bpy.data.actions.new(name)
    rig.animation_data_create()
    rig.animation_data.action=act
    for frame, poses in keyed:
        for bone, rot in poses.items():
            pb=rig.pose.bones[bone]; pb.rotation_mode="XYZ"
            pb.rotation_euler=rot
            pb.keyframe_insert(data_path="rotation_euler",frame=frame,group=bone)
    rig.animation_data.action=None
    track=rig.animation_data.nla_tracks.new(); track.name=name
    strip=track.strips.new(name,1,act)
    strip.action_frame_start=act.frame_range[0]
    strip.action_frame_end=act.frame_range[1]
    strip.extrapolation="NOTHING"
    track.mute=True

action("Idle",[(1,{"spine":(0,0,0),"head":(0,0,0)}),(24,{"spine":(.025,0,0),"head":(-.025,0,0)}),(48,{"spine":(0,0,0),"head":(0,0,0)})])
action("Patrol",[(1,{"arm.L":(.3,0,0),"arm.R":(-.3,0,0),"leg.L":(.35,0,0),"leg.R":(-.35,0,0)}),(9,{"arm.L":(-.3,0,0),"arm.R":(.3,0,0),"leg.L":(-.35,0,0),"leg.R":(.35,0,0)}),(17,{"arm.L":(.3,0,0),"arm.R":(-.3,0,0),"leg.L":(.35,0,0),"leg.R":(-.35,0,0)})])
action("Alert",[(1,{"spine":(-.08,0,0),"head":(-.18,0,0),"arm.L":(-.2,0,.1)}),(12,{"spine":(-.08,0,0),"head":(-.18,0,0),"arm.L":(-.2,0,.1)})])
action("Chase",[(1,{"spine":(.18,0,0),"arm.L":(.5,0,0),"arm.R":(-.5,0,0),"leg.L":(.48,0,0),"leg.R":(-.48,0,0)}),(8,{"spine":(.18,0,0),"arm.L":(-.5,0,0),"arm.R":(.5,0,0),"leg.L":(-.48,0,0),"leg.R":(.48,0,0)}),(15,{"spine":(.18,0,0),"arm.L":(.5,0,0),"arm.R":(-.5,0,0),"leg.L":(.48,0,0),"leg.R":(-.48,0,0)})])
# Author the swing in model axes. The angled arm bone has a different local X.
def arm_swing(lift, yaw):
    basis = rig.data.bones["arm.R"].matrix_local.to_3x3()
    return (basis.inverted() @ Euler((lift,0,yaw)).to_matrix() @ basis).to_euler()
action("Attack",[
    (1,{"spine":(0,0,0),"arm.R":(0,0,0)}),
    (12,{"spine":(-.15,0,-.17),"arm.R":arm_swing(-1.85,-.35)}),
    (18,{"spine":(.32,0,.14),"arm.R":arm_swing(-.93,.53)}),
    (23,{"spine":(.37,0,.28),"arm.R":arm_swing(-.47,.84)}),
    (32,{"spine":(0,0,0),"arm.R":(0,0,0)})])
action("Hit",[(1,{"spine":(-.35,0,.2),"head":(.25,0,-.15),"arm.L":(.4,0,.3)}),(7,{"spine":(-.1,0,.05),"head":(.08,0,-.05)})])
action("Death",[(1,{"spine":(0,0,0)}),(12,{"spine":(1.0,0,0),"head":(.4,0,0),"leg.L":(.5,0,0),"leg.R":(-.3,0,0)}),(24,{"spine":(1.45,0,0),"head":(.6,0,0),"leg.L":(.8,0,0),"leg.R":(-.7,0,0)})])

for pb in rig.pose.bones:
    pb.matrix_basis.identity()
rig["enemy_id"]="cryptbound_sentinel"
rig["asset_stage"]="procedural_blockout_v1"
rig["animation_states"]="Idle,Patrol,Alert,Chase,Attack,Hit,Death"

# Preview-only floor, camera and lights (not selected for GLB export).
bpy.ops.mesh.primitive_plane_add(size=100, location=(0,0,-.025))
floor=bpy.context.object; floor.name="Preview floor"
floor.data.materials.append(material("Floor",(.025,.032,.03)))
bpy.ops.object.camera_add(location=(3.1,-5.7,2.1))
camera=bpy.context.object
camera.rotation_euler=(Vector((0,0,1.0))-camera.location).to_track_quat("-Z","Y").to_euler()
bpy.context.scene.camera=camera
for loc,power,size in [((2,-4,4),850,4),((-3,-2,3),500,3),((0,3,3),900,2)]:
    bpy.ops.object.light_add(type="AREA",location=loc)
    light=bpy.context.object; light.data.energy=power; light.data.shape="DISK"; light.data.size=size
    light.rotation_euler=(Vector((0,0,1))-light.location).to_track_quat("-Z","Y").to_euler()

scene=bpy.context.scene
engine_ids = {item.identifier for item in scene.render.bl_rna.properties["engine"].enum_items}
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engine_ids else "BLENDER_EEVEE"
scene.render.resolution_x=900; scene.render.resolution_y=900; scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.filepath=str(OUT/"cryptbound_sentinel.png")
scene.frame_start=1; scene.frame_end=48; scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"cryptbound_sentinel.blend"))

bpy.ops.object.select_all(action="DESELECT")
rig.select_set(True)
for obj in list(bpy.context.scene.objects):
    if obj.parent == rig: obj.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(OUT/"cryptbound_sentinel.glb"),export_format="GLB",
    use_selection=True,export_apply=True,export_animations=True,export_animation_mode="ACTIONS",
    export_skins=True,export_materials="EXPORT",export_cameras=False,export_lights=False)
if "--glb-only" not in sys.argv:
    bpy.ops.render.render(write_still=True)
print("CRYPTBOUND_SENTINEL_BUILD_OK")
