import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {rng} from './surfaces.js';
const {sin,cos,PI}=Math,TAU=2*PI;
export function bed(x,z){
  return -.89+.12*sin(2*x+z)+.12*cos(x-z*1.7)+.09*sin(z*3)
    +Math.max(0,Math.abs(x)-4.5)*.51+Math.max(0,1.3-z)*.72;
}
export async function sanctuary(world,m,low){
  const random=rng(521);
  function surface(cols,rows,sample,material=m.carved){
    const p=[],uv=[],colors=[],indices=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const n=p.length/3;
      const [x,y,z,u,v,c=1]=sample(i,j,i/cols,j/rows);
      p.push(x,y,z);uv.push(u,v);
      const damp=Math.min(1,Math.max(.4,.55+y*.55));
      const moss=Math.min(1,Math.max(0,sin(x*2+z)*.33+cos(y*6+z*2)*.24+.12));
      colors.push(c*damp*(1-moss*.42),c*damp*(1-moss*.08),c*damp*(1-moss*.38));
      if(i&&j)indices.push(n-cols-2,n-cols-1,n,n-cols-2,n,n-1);
    }
    const g=new T.BufferGeometry();
    for(const [key,a,d] of [['position',p,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(a,d));
    g.setIndex(indices);g.computeVertexNormals();
    world.add(g,material);
  }
  surface(54,48,(i,j,s,t)=>{
    const x=(s-.5)*36,z=22-t*38;
    return [x,bed(x,z),z,x*.3,z*.3,.8+.2*sin(x+z)];
  },m.soil);
  // Weathered closed profiles. Horizontal slices pinch into ledges along strata.
  function strata(x,y,z,rx,h,rz,style='cliff'){
    const cliff=style==='cliff',column=style==='shaft';
    const small=rx<1.1;
    const far=low&&(z < -5||Math.abs(x)>8);
    const rings=cliff?(small?6:far?6:low?7:10):column?7:5;
    const sides=cliff?(small?9:far?8:low?10:13):column?24:12;
    const phase=random()*TAU;
    surface(sides,rings,(i,j,s,t)=>{
      const a=s*TAU;
      let r=cliff?1+.13*sin(3*a+phase)+.1*cos(5*a+2)+.055*sin(j*2.7+phase)+.065*cos(6*a+j*.9):column?.96+.047*cos(a*12)+.02*sin(a*3+phase+j):1+.045*cos(a*4+phase);
      if(j===0||j===rings)r=.001;
      else if(j===1||j===rings-1)r*=cliff?.82:.94;
      const Y=cliff ? .5-.5*cos(PI*t):[0,.09,...Array.from({length:rings-3},(_,k)=>.19+.62*k/(rings-4)),.91,1][j];
      const wear=cliff ? (.055*h*sin(a+phase)+.1*cos(3*a+j))*sin(t*PI) : .015*sin(3*a+phase)*sin(t*PI);
      if(cliff)r*=Math.pow(sin(PI*t),.17);
      return [x+rx*r*sin(a)+(cliff?.25*t*sin(phase):0),y+Y*h+wear,z+rz*r*cos(a),s*(rx+rz)*1.3,Y*h*.34,.67+.27*Y+.07*sin(5*a+phase)];
    },cliff?m.rock:m.carved);
  }
  for(const side of [-1,1]){
    for(let j=0;j<15;j++){
      const z=16-j*2.3,x=side*(8.4+random()*2);
      strata(x,-2,z,2.1+random()*1.7,5+random()*10,2+random());
      if(j<9)strata(side*(5+random()*1.5),-1,z,1.2+random(),1.4+random()*1.6,1.7);
    }
    for(let j=0;j<7;j++)strata(side*(2+j*1.4),-2,-7-random()*4,2+random()*2,16+random()*12,3);
  }
  for(let i=0;i<28;i++){
    const r=.18+random()*.77;
    strata((i%2?1:-1)*(3.65+random()*2.2),-.55,random()*14,r,.58+r*.94,.65*r);
  }
  // Broken steps, chipped front lips. Each tread has a vertical riser and a worn nose.
  for(let k=0;k<15;k++){
    const z=6.9-k*.46,h=(k+1)*.177;
    const w=2.9+.15*sin(k*.52)-k*.042;
    const joint=-.78+random()*1.56;
    for(const [from,to] of [[-w,joint],[joint,w]]){
      const chip=random();
      surface(12,5,(i,j,s)=>{
        const x=from+(to-from)*s;
        const wear=(i===0||i===12 ? .046:0)+random()*.014;
        const dz=[.04,0,-.045,-.1,-.28,-.53][j]-.022*sin(x*5+chip)-wear;
        const y=h+[-.42,-.084,-.016,0,0,0][j]-wear*.47;
        return [x,y,z+dz,x*.25+k*.37,(z+dz-y)*.21+k*.17,j===0 ? .37:.89];
      },m.steps);
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const x=side*[3.32,5.25,4.55,5.65,5.2][i],z=[-.55,-1.7,4.2,8.4,12.6][i];
      const h=[9.7,7.35,6.7,4.3,9][i]*(i===2&&side===1?.59:1);
      const r=i===0?.84:.64;
      strata(x,-.85,z,r*1.5,2.1,r*1.5,'plinth');
      strata(x,1,z,r,h-1,r,'shaft');
      for(const y of [1.22,1.54,h-.64,h-.22,h])strata(x,y,z,r*(y===h?1.44:1.2),.34,r*(y===h?1.44:1.2),'collar');
    }
    for(let i=0;i<6;i++)strata(side*(3.28+random()*.12),-.82,6.35-i*1.13,.78,1.4+i*.44,.91);
  }
  for(const side of [-1,1]){
    const x=side*2.58,z=4.23;
    strata(x,.93,z,.245,.47,.245,'shaft');
    surface(20,5,(i,j,s)=>{
      const r=[.16,.29,.39,.39,.33,.001][j];
      return [x+r*sin(TAU*s),[1.21,1.32,1.48,1.53,1.53,1.43][j],z+r*cos(TAU*s),s*2,j*.13];
    },m.seal.gold);
    strata(side*2.35,-.65,-2.62,1.56,6.53,1.01,'cliff');
    for(let i=0;i<5;i++)strata(x,-.75,-1.3-i*.66,1.5,3.35,.72,'plinth');
  }
  // Wedge-shaped arch stones. Bevel both radial rims and the split faces.
  for(let k=0;k<19;k++){
    const a0=(k+.018)*PI/19,r=4.25+.21*random()+(k===9?.65:0);
    surface(6,7,(i,j,s)=>{
      const a=a0+(.964*(1-s))*PI/19;
      const radius=[3.09,3.04,3.08,3.18,r-.15,r-.05,r,r-.04][j]-.029*sin(i+j);
      const z=[-2.85,-1.18,-.89,-.8,-.81,-.95,-1.19,-2.8][j]-(i===0||i===6?.085:0);
      return [cos(a)*radius,5.34+sin(a)*radius,z,a*1.35,(radius+z)*.38,.8+.11*sin(k*29)];
    });
  }
  strata(0,-.8,-1.6,3.4,3.44,2.52,'plinth');
  const {scene}=await new GLTFLoader().loadAsync('./public/assets/temple/eclipse.glb');
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.clone().applyMatrix4(o.matrixWorld).translate(0,5.37,-1.45);
    const p=g.attributes.position,uv=[];
    for(let i=0;i<p.count;i++)uv.push(p.getX(i)*.45,p.getY(i)*.45);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    world.add(g,m.seal[o.material.name]);
  });
  world.finish();
}
