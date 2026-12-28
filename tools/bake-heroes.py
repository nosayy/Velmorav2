"""Reproject sampled Three.js world poses into each editable Blender bone basis."""
import bpy, math, json
from pathlib import Path
from mathutils import Quaternion, Vector
for hero in ['mara','adam']:
    bpy.ops.wm.open_mainfile(filepath='/tmp/'+hero+'-expedition.blend')
    arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    body=next(o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.materials)>1)
    for b in arm.pose.bones:b.custom_shape=None
    for o in list(bpy.context.scene.objects):
        if o.name=='Icosphere':bpy.data.objects.remove(o,do_unlink=True)
    for act in list(bpy.data.actions):bpy.data.actions.remove(act)
    bpy.context.view_layer.update()
    poses=json.loads(Path('/tmp/'+hero+'-poses.json').read_text())
    fem=hero=='mara'
    if fem:
        arm['support']=0.
        for sign,key in [(1,'SupportUp'),(-1,'SupportDown')]:
            driver=body.data.shape_keys.key_blocks[key].driver_add('value').driver
            var=driver.variables.new()
            var.name='offset'
            var.targets[0].id=arm
            var.targets[0].data_path='["support"]'
            driver.expression=f'max(0,offset*{sign})'
    arm.animation_data_create()
    actions={}
    for name,clip in poses.items():
        act=bpy.data.actions.new(name=hero.title()+' / '+name)
        actions[name]=act
        act.use_fake_user=True
        arm.animation_data.action=act
        joints=[arm.pose.bones[k.replace('_',' ')] for k in clip['names']]
        bind=[(arm.matrix_world@b.bone.matrix_local).to_quaternion() for b in joints]
        root=joints[0]
        pelvis=(arm.matrix_world@root.bone.matrix_local).inverted()
        prev={}
        for i,(p,rotations,shift) in enumerate(clip['frames']):
            if fem:
                arm['support']=shift/16
                arm.keyframe_insert('["support"]',frame=i+1)
            root.location=pelvis@Vector((p[0],-p[2],p[1]))
            root.keyframe_insert('location',frame=i+1,group=root.name)
            delta={}
            for b,q,(x,y,z,w) in zip(joints,bind,rotations):
                d=Quaternion((w,x,-z,y))
                delta[b.name]=d
                local=q.inverted()@delta.get(b.parent.name if b.parent else '',Quaternion()).inverted()@d@q
                if b.name in prev and local.dot(prev[b.name])<0:local.negate()
                prev[b.name]=local
                b.rotation_mode='QUATERNION'
                b.rotation_quaternion=local
                b.keyframe_insert('rotation_quaternion',frame=i+1,group=b.name)
        for curve in act.fcurves:
            for k in curve.keyframe_points:k.interpolation='LINEAR'
    arm.animation_data.action=actions['walk']
    # Preserve the garment normal map and overlay the expedition palette.
    mat=body.data.materials[0]
    tree=mat.node_tree
    pin=tree.nodes.get('Principled BSDF').inputs['Base Color']
    base=pin.links[0].from_socket
    color=body.data.color_attributes.new(name='Expedition',domain='POINT',type='FLOAT_COLOR')
    for v in body.data.vertices:
        x,y,h=body.matrix_world@v.co
        x=abs(x)
        leather=(.062,.029,.017)
        brass=(.56,.27,.078)
        coat=(.022,.137,.126) if fem else (.31,.094,.029)
        panel=leather if h<.35 else (.052,.062,.054) if h<(.975 if fem else .865) else coat
        if fem and .965<h<1.035 and x<.24:panel=leather
        if h>1.035 and x<.219:
            strap=abs(x-(.105+(h-1.04)*.108))
            if strap<.019:panel=leather
            if strap<.022 and abs(h-1.176)<.018:panel=brass
        if abs(x-.302)<.033:panel=(.037,.053,.054)
        if x>.394:panel=leather
        if y<-.004 and h>(1.26 if fem else 1.38)+x*2.15 and x<.106:
            panel=(.53,.277,.163) if fem else (.052,.062,.054)
        if h>1.466 and x<.112:panel=(.53,.277,.163)
        color.data[v.index].color=(*panel,1)
    col=tree.nodes.new('ShaderNodeVertexColor');col.layer_name='Expedition'
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color=(.42,.42,.42,1)
    ramp.color_ramp.elements[1].position=.099 if fem else .42
    ramp.color_ramp.elements[1].color=(1.68,1.68,1.68,1)
    mix=tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
    tree.links.new(base,ramp.inputs[0]);tree.links.new(col.outputs[0],mix.inputs[1]);tree.links.new(ramp.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],pin)
    scene=bpy.context.scene
    scene.frame_start=1;scene.frame_end=int(actions['walk'].frame_range[1]);scene.frame_set(1)
    arm.show_in_front=False
    arm.data.display_type='STICK'
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=arm;arm.select_set(True)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.overlay.show_overlays=False
                space.region_3d.view_distance=3.12
                space.region_3d.view_location=(0,0,.91)
                space.region_3d.view_rotation=Quaternion((1,0,0),math.pi/2)@Quaternion((0,1,0),.23)
                space.shading.type='MATERIAL'
    t=bpy.data.texts.new('LICENSE-ROCKETBOX.md')
    t.write(Path('public/assets/models/characters/LICENSE-ROCKETBOX.md').read_text())
    print('IMAGES',[(i.name,i.size[:],bool(i.packed_file)) for i in bpy.data.images])
    assert len(bpy.data.actions)==30
    bpy.ops.wm.save_as_mainfile(filepath='/tmp/Velmora-'+hero.title()+'.blend',compress=True)
