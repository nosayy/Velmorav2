"""blender -b --factory-startup --python tools/carve.py
Build the two eclipses and the eight directions of the VELMORA sun lock."""
import bpy, math, random, os
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(58)
verts=[]; faces=[]; mats=[]
def plate(loop,depth,base,material):
    area=sum(x*v-z*u for (x,z),(u,v) in zip(loop,loop[1:]+loop[:1]))
    if area<0:loop.reverse()
    n=len(loop); start=len(verts)
    for y in (base,base+depth):
        verts.extend((x,-y,z) for x,z in loop)
    ids=list(range(start,start+n))
    faces.append([i+n for i in ids])
    for i,j in zip(ids,ids[1:]+ids[:1]):
        faces.append((i,j,j+n,i+n))
    mats.extend([material]*(n+1))

def polar(angle,r):
    return cos(angle)*r,sin(angle)*r

def arc(r,w,angle,span,steps,base,depth,mat):
    theta=[angle+span*(i/steps-.5) for i in range(steps+1)]
    plate([polar(t,r+w) for t in theta]+[polar(t,r) for t in theta[::-1]],depth,base,mat)

for i in range(16):
    a=pi*i/8
    arc(.38,2.57,a,.39,4,0,.135+random.uniform(-.01,.01),0)
    arc(2.42,.43,a,.379,4,.145,.105,1)
    arc(1.05,.74,a,.379,3,.145,.052,1)
    for r,w in [(.42,.075),(.93,.065),(1.83,.085),(2.32,.05),(2.86,.064)]:
        arc(r,w,a,.391,4,.18,.11,2)
    for j in [-.78,.78]:
        b=a+j*.118
        plate([polar(b-.039,2.63),polar(b,2.47),polar(b+.039,2.63),polar(b,2.79)],.04,.25,2)
    tip=2.28 if i%2==0 else 1.77
    plate([polar(a-.141,1.31),polar(a,.6),polar(a+.141,1.31),polar(a,tip)],.085,.25,2)
    plate([polar(a-.059,1.32),polar(a,.9),polar(a+.059,1.32),polar(a,tip-.21)],.025,.335,1)
    arc(2.04,.10,a+pi/16,.10,2,.19,.085,2)
plate([polar(i*pi/12,.412) for i in range(24)],.41,0,3)
mesh=bpy.data.meshes.new('Eclipse')
mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('Eight winds',mesh)
bpy.context.collection.objects.link(obj)
for name in ['obsidian','jade','gold','ember']:
    obj.data.materials.append(bpy.data.materials.new(name))
for p,i in zip(mesh.polygons,mats):p.material_index=i
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
bev=obj.modifiers.new('Hand softened edges','BEVEL')
bev.width=.009;bev.segments=1;bev.angle_limit=1.79;bev.use_clamp_overlap=True
bpy.ops.object.modifier_apply(modifier=bev.name)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/temple/eclipse.glb'),export_format='GLB',export_yup=True)
