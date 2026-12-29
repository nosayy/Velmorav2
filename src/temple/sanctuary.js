import * as T from 'three';
import {relief} from './relief.js';
import {masonry} from './stone.js';
const {sin,cos,PI}=Math,TAU=2*PI;
export function bed(x,z){
  const floor=-.89+.12*sin(2*x+z)+.12*cos(x-z*1.7)+.09*sin(z*3)
    +Math.max(0,Math.abs(x)-4.5)*.51+Math.max(0,Math.min(1.3-z,4.35,z+9))*.72;
  if(z<34)return floor;
  // A low, eroded spit runs down into the pool. Share its profile with the
  // depth shader, the bank mesh and Jolt so the foam follows the shoreline.
  const bankEdge=-2.08+.22*sin(z*1.9)+.12*sin(z*4.1);
  const inland=T.MathUtils.smoothstep(x,bankEdge-1,bankEdge+.75);
  const rise=T.MathUtils.smoothstep(z+.24*x+.16*sin(x*3),34.8,40.5);
  const shelf=.48+.045*sin(x*3.1+z)+.036*cos(z*2.7-x)+.11*sin(z*.49+x*.68);
  return T.MathUtils.lerp(floor,Math.max(floor,shelf),rise*inland);
}
export async function sanctuary(world,m,low,exterior){
  const {surface,strata,random}=masonry(world,m,low,521);
  surface(54,48,(i,j,s,t)=>{
    const x=(s-.5)*36,z=22-t*38;
    return [x,bed(x,z),z,x*.3,z*.3,.8+.2*sin(x+z)];
  },m.soil);
  for(const side of [-1,1]){
    for(let j=0;j<15;j++){
      const z=16-j*2.3,x=side*(8.4+random()*2);
      strata(x,-2,z,2.1+random()*1.7,5+random()*10,2+random());
      if(j<9)strata(side*(5+random()*1.5),-1,z,1.2+random(),1.4+random()*1.6,1.7);
    }
    for(let j=0;j<7;j++)strata(side*(6.4+j*1.4),-2,-7-random()*4,2+random()*2,16+random()*12,3);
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
  // Thick weathered lintel conceals the door in its raised position.
  for(let i=-2;i<=2;i++)strata(i*1.76,8.35-.41*Math.abs(i),-2.95,2.1,8.2,2.64);
  // Continue the carved steps below water. The same treads feed Jolt and rendering.
  const approach=masonry(world,m,low,147);
  for(let i=0;i<5;i++){
    const front=9.9-i*.62,top=-.76+.19*i;
    approach.surface(14,4,(a,b,s)=>{
      const x=(s-.5)*5.25;
      return [x,top+[-.48,-.04,0,0,0][b]+.014*sin(a*3+i),front+[0,0,-.045,-.36,-.68][b]+.018*sin(a*4),s*2,b*.12];
    },m.steps);
  }
  // The former starting platform is broken in two along the ford.
  for(const side of [-1,1]){
    approach.strata(side*2.88,-1.47,12.15,1.16,1.7,1.38,'plinth');
    approach.strata(side*2.68,-1.4,11.02,1.02,1.31,.84,'plinth');
    approach.strata(side*2.54,-1.4,10.36,.98,1.01,.71,'plinth');
  }
  world.finish(exterior);
  const door=new T.Group();
  exterior.add(door);
  await relief(world,m.seal,'eclipse',5.37,-1.45);
  return world.lift(door);
}
