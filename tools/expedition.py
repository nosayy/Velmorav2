"""Blender 4.3. Run unpack-heroes.mjs with three@0.170.0 then blender -b -P tools/expedition.py."""
import bpy, bmesh, os, json, math
from math import cos,sin,pi,exp
from mathutils import Vector, Quaternion
from pathlib import Path
out=Path('public/assets/models/characters').resolve()
exec(Path('tools/motion.py').read_text())
for hero in ('mara','adam'):
    female=hero=='mara'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath='/tmp/'+hero+'.glb')
    body=next(o for o in bpy.context.scene.objects if o.type=='MESH')
    arm=body.find_armature()
    body.name=hero.title()+' • Expedition'
    world=body.matrix_world.copy()
    inv=world.inverted()
    body.shape_key_clear()
    # Contour the fitted field jacket in metres, with a smooth transition at the sternum.
    if female:
        body.shape_key_add(name='Basis')
        for v in body.data.vertices:
            p=world@v.co
            x,y,z=p
            weight=exp(-((abs(x)-.073)/.078)**2-((z-1.272)/.094)**2)*min(1,max(0,(-y-.008)/.055))
            p.y-=.070*weight
            # Adult athletic hip/glute contour: widen the pelvis subtly and add
            # posterior volume on the back-facing surface without changing the rig.
            hip=exp(-((abs(x)-.105)/.105)**2-((z-.925)/.145)**2)*min(1,max(0,(z-.79)/.075))*min(1,max(0,(1.075-z)/.075))
            back=min(1,max(0,(y+.012)/.060))
            glute=exp(-((abs(x)-.078)/.092)**2-((z-.905)/.125)**2)*back
            p.x+=math.copysign(.016*hip,x)
            p.y+=.058*glute
            v.co=inv@p
            body.data.shape_keys.key_blocks[0].data[v.index].co=v.co
        for sign,key in [(1,'SupportUp'),(-1,'SupportDown')]:
            morph=body.shape_key_add(name=key,from_mix=False)
            for v in morph.data:
                p=world@v.co
                x,y,z=p
                weight=exp(-((abs(x)-.067)/.079)**2-((z-1.267)/.087)**2)*min(1,max(0,(-y-.024)/.064))
                p.z+=sign*.032*weight
                p.y-=sign*.005*weight
                v.co=inv@p
        # Subtle inhale/exhale morphs expand the whole rib cage, not only the bust.
        for sign,key in [(1,'BreathIn'),(-1,'BreathOut')]:
            morph=body.shape_key_add(name=key,from_mix=False)
            for v in morph.data:
                p=world@v.co
                x,y,z=p
                chest=exp(-((abs(x)-.105)/.155)**2-((z-1.355)/.19)**2)
                underarm=min(1,max(0,(z-1.19)/.12))
                p.x+=sign*math.copysign(.012*chest*underarm,x)
                p.y-=sign*.010*chest*underarm
                p.z+=sign*.004*chest*underarm
                v.co=inv@p
    # Tailored roll-top, pockets and webbing. Horizontal sections measured from the spine.
    verts=[];faces=[];colors=[];groups=[]
    def loft(x,y,rows,color,bone='Spine2',power=.57,n=16):
        base=len(verts)
        for z,w,d,*drift in rows:
            for j in range(n):
                a=2*pi*j/n
                def shape(u):return math.copysign(abs(u)**power,u)
                verts.append((x+w*shape(cos(a)),y+d*shape(sin(a))+(drift or [0])[0],z))
                colors.append([c*(.82+.18*cos(a*2+z*13)) for c in color]+[1])
                groups.append('Bip01 '+bone)
        for r in range(len(rows)-1):
            for j in range(n):
                a=base+n*r+j;b=base+n*r+(j+1)%n
                faces.append((a,b,b+n,a+n))
        faces.append(tuple(reversed(range(base,base+n))))
        faces.append(tuple(range(len(verts)-n,len(verts))))
    def pouch(x,y,z,w,d,h,col,bone='Spine2'):
        loft(x,y,[(z+h*a,w*b,d*b) for a,b in [(-1,.74),(-.86,.97),(-.52,1),(.67,.99),(.91,.91),(1,.67)]],col,bone)
    hide=(.075,.034,.02);gold=(.62,.31,.08);slate=(.021,.038,.045)
    main=(.025,.235,.195) if female else (.23,.085,.029)
    h=1.255 if female else 1.283
    if female:
        # A separate, fitted 3D tank-top shell. It sits just outside the torso
        # and follows the existing Spine2 rig; the body shader is no longer
        # responsible for creating the garment silhouette by colour alone.
        loft(0,-.042,[
            (1.045,.139,.118),(1.09,.154,.132),(1.18,.166,.146),
            (1.255,.178,.153),(1.31,.164,.141),(1.345,.139,.118)
        ],main,'Spine2',power=.82,n=32)
        jade_edge=(.012,.067,.061)
        loft(0,-.042,[(1.045,.141,.121),(1.062,.142,.122)],jade_edge,'Spine2',power=.82,n=32)
        # Two raised shoulder straps give the top a real sleeveless tank profile.
        for side in (-1,1):
            loft(side*.108,-.046,[
                (1.295,.018,.021),(1.345,.019,.021),
                (1.405,.020,.021),(1.465,.021,.021)
            ],main,'Spine2',power=1,n=16)
    depth=.208 if female else .204
    width=.143 if female else .169
    pouch(0,depth,h,width,.091,.195,main)
    pouch(0,depth+.076,h-.035,width*.81,.046,.107,hide)
    pouch(0,depth+.01,h+.146,width*1.065,.104,.062,slate)
    for s in (-1,1):
        pouch(s*width*.58,depth+.125,h-.012,.014,.008,.153,slate)
        pouch(s*width*.58,depth+.134,h+.023,.019,.008,.017,gold)
        pouch(s*width*.58,depth+.141,h+.023,.012,.004,.009,hide)
        pouch(s*width,depth,h-.075,.037,.061,.084,hide)
        if not female:continue
        pouch(s*.138,.005,.964,.052,.098,.067,hide,'Pelvis')
        pouch(s*.137,-.094,.967,.036,.014,.044,slate,'Pelvis')
        pouch(s*.137,-.106,.977,.011,.005,.009,gold,'Pelvis')
    # Split sun badge and turquoise lens.
    for j in range(12):
        a=j*pi/6
        pouch(.042*cos(a),depth+.122,h-.01+.042*sin(a),.006,.005,.007,gold)
    pouch(0,depth+.124,h-.01,.017,.007,.017,(.023,.44,.38))
    if female:
        loft(-.158,.213,[(1.08,.031,.031),(1.48,.033,.033),(1.50,.027,.027)],hide,power=1)
        for z in (1.11,1.43,1.49):
            loft(-.158,.213,[(z,.035,.035),(z+.016,.035,.035)],gold,power=1)
    else:
        pouch(0,.214,1.49,.192,.075,.061,(.14,.158,.099))
        for s in (-1,1):pouch(.107*s,.215,1.49,.018,.079,.065,hide)
        for z,r,c in [(1.135,.045,slate),(1.32,.046,gold),(1.35,.032,slate)]:
            loft(-.18,.19,[(z,r,r),(z+(.19 if z<1.2 else .033),r,r)],c,power=1)
    # Taper the top of the pack and fit a brass cage around the side lamp.
    for i,(x,y,z) in enumerate(verts):
        if groups[i].endswith('Spine2'):
            verts[i]=(x*.9,.192+(y-.205)*.88,h+(z-h)*.88-.023)
    for z in [1.124,1.187]:
        loft(.137,.268,[(z,.024,.024),(z+.01,.029,.029),(z+.018,.025,.025)],gold,power=1,n=10)
    for x in [.115,.159]:pouch(x,.268,1.164,.004,.004,.034,hide)
    if female:
        # Continuous tread under the arch, sole and heel, in each boot's own walking frame.
        for sign,side in [(1,'L'),(-1,'R')]:
            mark=len(verts)
            loft(0,0,[(.002,.049,.132),(.013,.052,.134),(.031,.051,.131),(.048,.048,.118),(.064,.043,.082,.021)],(.021,.017,.013),side+' Foot',power=.76)
            for i in range(mark,len(verts)):
                x,y,z=verts[i]
                verts[i]=(sign*(.134+x-.212*y),y-.003,z)
    geo=bpy.data.meshes.new('Equipment')
    geo.from_pydata(verts,[],faces)
    geo.update()
    gear=bpy.data.objects.new('Wayfinder • Jade Tank Top' if female else 'Surveyor',geo)
    bpy.context.collection.objects.link(gear)
    for name in sorted(set(groups)):
        gear.vertex_groups.new(name=name).add([i for i,b in enumerate(groups) if b==name],1,'REPLACE')
    gear.parent=arm
    gear.matrix_parent_inverse=arm.matrix_world.inverted()
    gear.modifiers.new('Follow','ARMATURE').object=arm
    attr=geo.color_attributes.new(name='Canvas',type='FLOAT_COLOR',domain='POINT')
    for el,c in zip(attr.data,colors):el.color=c
    mat=bpy.data.materials.new('Worn waxed canvas')
    mat.use_nodes=True
    tree=mat.node_tree
    tree.links.new(tree.nodes.new('ShaderNodeVertexColor').outputs[0],tree.nodes.get('Principled BSDF').inputs['Base Color'])
    geo.materials.append(mat)
    for f in geo.polygons:f.use_smooth=True
    actions(arm,hero,out)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath='/tmp/'+hero+'-expedition.blend',compress=True)
    arm.animation_data_clear()
    for b in arm.pose.bones:b.matrix_basis.identity()
    # Export only the new body and gear. Runtime shares the licensed head, hair and texture maps.
    mesh=bmesh.new()
    mesh.from_mesh(body.data)
    bmesh.ops.delete(mesh,geom=[f for f in mesh.faces if f.material_index!=0],context='FACES')
    mesh.to_mesh(body.data);mesh.free()
    body.data.materials.clear()
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(out/(hero+'-expedition.glb')),export_animations=False,
        export_materials='NONE',export_vertex_color='ACTIVE',export_morph_normal=False,export_all_influences=False)
