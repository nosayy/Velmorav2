"""Generate the flooded shrine's owl relief. Run from the repository root in Blender."""
import bpy, os, math
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[]; faces=[]; materials=[]
def ring(points,z):
    result=[]
    for x,y in points:
        result.append(len(verts));verts.append((x,-z,y))
    return result
def face(indices,mat):
    faces.append(indices);materials.append(mat)
def panel(points,z,d,mat,bevel=.12):
    if sum(x*v-y*u for (x,y),(u,v) in zip(points,points[1:]+points[:1]))<0:
        points=points[::-1]
    n=len(points)
    cx=sum(x for x,y in points)/n
    cy=sum(y for x,y in points)/n
    a=ring(points,z)
    b=ring(points,z+d*.68)
    c=ring([(x+(cx-x)*bevel,y+(cy-y)*bevel) for x,y in points],z+d)
    for i in range(n):
        j=(i+1)%n
        face([a[i],a[j],b[j],b[i]],mat)
        face([b[i],b[j],c[j],c[i]],mat)
    face(c,mat)
def disc(x,y,r,z,d,mat,n=24,h=1):
    panel([(x+r*cos(a*2*pi/n),y+h*r*sin(a*2*pi/n)) for a in range(n)],z,d,mat)
def band(x,y,r,w,start,end,z,mat,n=16):
    # Curve strip with a chamfer along the front rim.
    rows=[]
    for i in range(n+1):
        a=start+(end-start)*i/n
        rows.append([ring([(x+rad*cos(a),y+rad*sin(a))],z+dz)[0] for rad,dz in
                    [(r-w,0),(r-w*.7,.07),(r+w*.7,.07),(r+w,0)]])
    for a,b in zip(rows,rows[1:]):
        for i in range(3):face([a[i],a[i+1],b[i+1],b[i]],mat)
def diamond(x,y,w,h,z,mat):
    panel([(x,y+h),(x+w,y),(x,y-h),(x-w,y)],z,.095,mat,.44)
def mirror(s,points,z,d,mat):
    panel([(s*x,y) for x,y in points],z,d,mat)
disc(0,0,4.87,-.75,.65,0,56)
for r,w,m in [(4.73,.11,1),(4.14,.036,2),(3.91,.083,1)]:
    band(0,0,r,w,.0,2*pi,-.08,m,64)
for i in range(40):
    a=2*pi*i/40
    diamond(4.44*cos(a),4.44*sin(a),.088,.165,-.08,1 if i%2 else 2)
for s in [-1,1]:
    # Swept remiges curve down to the base of the shrine.
    for i in range(9):
        x=1.18+i*.207
        y=-3.76+i*.73
        points=[(x,.4+i*.18),(x+.36,.94+i*.17),(4.21+i*.306,y+.99),(4.75+i*.268,y+.42),(3.47+i*.33,y+.63)]
        mirror(s,points,-.18,.38,0)
        mirror(s,[(x+.39,.43+i*.2),(x+.41,.62+i*.2),(4.49+i*.28,y+.6)],.2,.06,1)
    mirror(s,[(0,1.66),(1.3,2.77),(3.61,3.54),(3.14,.86),(2.77,-.68),(.84,-2.61),(0,-2.02)],.16,.5,2)
for i in range(5):
    for j in range(5-i):
        x=(j-(4-i)*.5)*.73
        y=-.86-i*.6
        panel([(x-.46,y+.24),(x,y+.56),(x+.46,y+.24),(x+.31,y-.21),(x,y-.55),(x-.31,y-.21)],.55-i*.06,.32,2 if j%2 else 0,.26)
        diamond(x,y-.07,.065,.16,.88-i*.06,1)
for s in [-1,1]:
    x=s*1.35
    disc(x,.58,1.44,.55,.42,0,32)
    for r,w,m in [(1.31,.064,1),(.98,.084,2),(.81,.044,1)]:
        band(x,.58,r,w,0,2*pi,.98,m,36)
    for i in range(14):
        a=i*2*pi/14
        diamond(x+1.14*cos(a),.58+1.14*sin(a),.055,.084,.99,1)
    disc(x,.58,.67,1,.28,1)
    disc(x,.58,.54,1.28,.115,3)
    disc(x,.58,.275,1.4,.15,0,18,1.39)
    disc(x-.131,.77,.08,1.56,.04,3,10)
    mirror(s,[(0,1.66),(1.35,2.21),(3.65,3.6),(3.11,2.08),(1.58,1.52),(.36,.7)],1.26,.36,1)
    mirror(s,[(.18,1.75),(1.48,2.24),(3.31,3.23),(2.8,2.36),(1.56,1.96),(.42,1.13)],1.625,.058,0)
    mirror(s,[(0,1.04),(.52,.25),(.26,-.73),(0,-1.47)],1.33,.68,1)
    mirror(s,[(.91,2.63),(.64,3.49),(0,3.82),(0,2.05)],.53,.39,0)
diamond(0,2.81,.59,.78,1,1)
diamond(0,2.81,.34,.51,1.12,3)
mesh=bpy.data.meshes.new('Owl')
mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('The keeper of the tides',mesh)
bpy.context.collection.objects.link(obj)
for name in ['obsidian','gold','jade','moon']:
    mesh.materials.append(bpy.data.materials.new(name))
for p,i in zip(mesh.polygons,materials):p.material_index=i
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/temple/owl.glb'),export_format='GLB',export_yup=True)
