# Additive poses in the rest frame, layered over in-place motion capture.
# Channels per side: hip flexion, knee flexion, shoulder flexion, elbow flexion, arm spread.
def actions(arm,hero,out):
    female=hero=='mara'
    data={}
    def pose(l=(),r=None,pitch=0,twist=0,roll=0):
        q={'Spine1':(pitch,twist,roll)}
        for side,sign,t in [('L',1,l),('R',-1,l if r is None else r)]:
            thigh,calf,armUp,elbow,openArm=(*t,*([0]*(5-len(t))))
            for k,v in [('Thigh',(-thigh,0,0)),('Calf',(calf,0,0)),('Foot',(-calf*.34,0,0)),
                        ('UpperArm',(-armUp,0,sign*openArm)),('Forearm',(-elbow,0,0))]:
                q[side+' '+k]=v
        return q
    def add(name,duration,*frames,loop=False):
        action=bpy.data.actions.new(name=hero.title()+' / '+name)
        action.use_fake_user=True
        arm.animation_data_create().action=action
        curves={}
        for i,poseData in enumerate(frames):
            for namePart,angles in poseData.items():
                bone=arm.pose.bones['Bip01 '+namePart]
                # World axes X, Z, -Y in Blender correspond to Three X, Y, Z.
                basis=(arm.matrix_world@bone.bone.matrix_local).to_quaternion()
                x,y,z=[math.radians(a)*(1 if female else .92) for a in angles]
                rot=Quaternion((1,0,0),x)@Quaternion((0,0,1),y)@Quaternion((0,-1,0),z)
                bone.rotation_mode='QUATERNION'
                bone.rotation_quaternion=basis.inverted()@rot@basis
                bone.keyframe_insert('rotation_quaternion',frame=1+duration*30*i/(len(frames)-1),group=namePart)
                v=basis@bone.rotation_quaternion@basis.inverted()
                curves.setdefault(namePart.replace(' ','_'),[]).append([round(a,6) for a in [v.x,v.z,-v.y,v.w]])
        data[name]=[duration,loop,{k:v for k,v in curves.items() if any(abs(a)>.00001 for p in v for a in p[:3])}]
    rest=pose()
    def gait(name,d,lead,trail,passing,tilt):
        a=pose(lead,trail,tilt,3,-2)
        add(name,d,a,pose(passing,(),tilt),pose(trail,lead,tilt,-3,2),pose((),passing,tilt),a,loop=True)
    add('rest',4.4,rest,pose((0,0,0,2),pitch=-1.3,twist=1),rest,loop=True)
    gait('walk',1.14,(0,0,-3,3),(0,0,3,4),(0,0,1,2),1)
    gait('jog',.78,(4,4,-9,24),(0,9,10,19),(5,11,0,23),3)
    gait('sprint',.61,(9,8,-17,40),(-3,19,17,31),(10,22,0,37),6)
    gait('wade',1.12,(13,10,-10,17,12),(0,2,9,9,16),(15,19,0,17,17),4)
    gait('stealth',1.56,(0,0,-8,6),(0,0,9,3),(0,0,0,3),2)
    add('jump',.64,pose((7,13,14,20),(11,12,-16,10)),pose((32,26,-25,19,18),(-8,37,35,20,12),6),
        pose((21,35,-14,17,34),(-4,28,21,19,35),4),pose((2,9,5,7,30),(4,9,0,9,26),-3))
    for k,i in [('land',1),('hardLand',2)]:
        add(k,.24*i,pose((0,0,3,0,15)),pose((9*i,17*i,11*i,9,12),pitch=9*i),rest)
    add('hang',1.6,pose((3,8,138,-10,4)),pose((7,12,135,-6,5),pitch=-4),pose((3,8,138,-10,4)),loop=True)
    add('mantle',.58,pose((8,11,131)),pose((34,32,63,18),(1,18,57,14),19),pose((13,13,6,9),pitch=16),rest)
    gait('rope',1.2,(22,26,118,8),(2,16,63,26),(8,12,88,22),-7)
    gait('climb',1.36,(31,35,127,7),(0,9,54,30),(10,13,88,12),8)
    gait('crawl',1.5,(20,20,67,4),(-15,8,24,18),(14,16,53,21),34)
    gait('balance',1.8,(0,0,2,5,66),(0,0,2,7,72),(0,0,5,4,70),-2)
    add('slide',1,pose((20,0,0,0,45),(7,10,-12,7,23),-13),pose((24,0,4,4,45),(12,17,-8,6,38),-15))
    for k,p in [('swim',48),('dive',67)]:
        add(k,1.3,pose((0,8,114,0,18),pitch=p),pose((12,23,54,10,65),pitch=p),pose((-3,6,0,0,27),pitch=p),pose((0,8,114,0,18),pitch=p),loop=True)
    add('roll',.76,rest,pose((43,76,44,12),pitch=34),pose((58,86,32,21),pitch=42),pose((34,46,16,24),pitch=27),rest)
    add('aim',.34,rest,pose((0,0,51,-8),(0,0,27,19,15),2,-14))
    add('draw',.8,pose((0,0,51,-8),(0,0,27,19,15),2,-14),pose((0,0,57,-12), (0,0,-9,62,47),1,-28))
    add('release',.33,pose((0,0,52),(0,0,-24,36,55),0,-29),pose((0,0,42),(0,0,-19,20,36),0,-19),rest)
    add('strike',.55,rest,pose((),(0,0,124,27),-7,-28),pose((),(0,0,32,13),22,30),rest)
    add('ignite',.86,rest,pose((0,0,12,23),(0,0,21,23),7),pose((),(0,0,95,20,23),-6))
    add('lever',.9,rest,pose((0,0,56,8),pitch=11),pose((5,10,0,14),pitch=-8),rest)
    add('dial',.48,rest,pose((0,0,20,8),(0,0,49,9),5,-11),pose((0,0,45,9),(0,0,21,5),3,10),rest)
    gait('push',1.25,(2,4,39,2),(0,0,37,5),(2,5,39,2),14)
    add('collect',.88,rest,pose((12,21,20,10),(12,21,38,10),27),pose((0,0,21,15),pitch=-4),rest)
    add('hurt',.38,rest,pose((3,8,-18,8),pitch=-12,twist=13),rest)
    add('downed',.69,rest,pose((0,0,14,10),pitch=24,roll=12))
    arm.animation_data.action=None
    for b in arm.pose.bones:b.rotation_quaternion.identity()
    bpy.context.scene.render.fps=30
    (out/(hero+'-motion.json')).write_text(json.dumps(data,separators=(',',':'))+'\n')
