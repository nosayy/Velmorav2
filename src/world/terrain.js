import { CHAPTER_ONE_LAYOUT, buildSectorCorridors } from './chapter-layout.js';

const elevations=[0,-2,-4,1,8,4,10,6];
const sectors=CHAPTER_ONE_LAYOUT.sectors.map((s,i)=>({...s,y:elevations[i]}));
const byId=new Map(sectors.map(s=>[s.id,s]));
const corridors=buildSectorCorridors();
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function sampleChapterHeight(x,z){
  let sum=0,weight=0;
  for(const s of sectors){
    const d=Math.hypot((x-s.x)/(s.width/2),(z-s.z)/(s.depth/2));
    const w=1/(0.08+d*d)**2;
    sum+=w*s.y;weight+=w;
  }
  let h=sum/weight+Math.sin(x*.045+z*.025)*1.2+Math.cos(z*.06-x*.03)*.65;
  let nearest=Infinity,target=h;
  for(const c of corridors){
    const a=byId.get(c.from),b=byId.get(c.to);
    const dx=b.x-a.x,dz=b.z-a.z;
    const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
    const d=Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
    if(d<nearest){nearest=d;target=a.y+(b.y-a.y)*t;}
  }
  h=target+(h-target)*smooth((nearest-3)/12);
  // Level the station foundation, blending into the hillside outside its walls.
  const edge=Math.max(Math.abs(x-35)-13,Math.abs(z+131)-10);
  h=-4+(h+4)*smooth(edge/8);
  const millEdge=Math.max(Math.abs(x+46)-30,Math.abs(z+196)-23);
  h=1+(h-1)*smooth(millEdge/10);
  const quarryEdge=Math.max(Math.abs(x-34)-24,Math.abs(z+249)-24);
  h=6+(h-6)*smooth(quarryEdge/10);
  const gorgeEdge=Math.max(Math.abs(x)-38,Math.abs(z+325)-24);
  h=4+(h-4)*smooth(gorgeEdge/10);
  const shelterEdge=Math.max(Math.abs(x+30)-27,Math.abs(z+378)-20);
  h=8+(h-8)*smooth(shelterEdge/9);
  const intakeEdge=Math.max(Math.abs(x-10)-13,Math.abs(z+422)-15);
  h=2+(h-2)*smooth(intakeEdge/12);
  const cut=(1-smooth((Math.abs(z+325)-11)/2))*(1-smooth((Math.abs(x)-32)/8));
  return h-26*cut;
}
// Shared vertex data for future render mesh and Jolt collider. No quality-dependent physics.
export function buildChapterTerrainGrid(step=2){
  if(!Number.isFinite(step)||step<1||step>8)throw Error('Invalid terrain resolution');
  const b=CHAPTER_ONE_LAYOUT.bounds;
  const nx=Math.ceil((b.maxX-b.minX)/step),nz=Math.ceil((b.maxZ-b.minZ)/step);
  const positions=new Float32Array((nx+1)*(nz+1)*3);
  const indices=new Uint32Array(nx*nz*6);
  let p=0,k=0;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=b.minX+(b.maxX-b.minX)*i/nx,z=b.minZ+(b.maxZ-b.minZ)*j/nz;
    positions[p++]=x;positions[p++]=sampleChapterHeight(x,z);positions[p++]=z;
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;
    indices.set([a,c,b,b,c,d],k);k+=6;
  }
  return {positions,indices,nx,nz};
}
