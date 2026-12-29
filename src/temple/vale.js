import * as T from 'three';
import {firAssets,updateFirsWind} from '../world/firs.js';
import {masonry} from './stone.js';
import {fire} from './flame.js';
import {grove} from './grove.js';
import {sites} from './survey.js';
import {rng} from './surfaces.js';

const {sin,cos,hypot,PI}=Math;
const smooth=T.MathUtils.smoothstep;
function paths(x,z){
  const d=-z-108;
  return Math.min(Math.abs(x-4),Math.abs(Math.abs(x-4)-Math.max(0,d*.67)),Math.abs(z+136));
}
export function ground(x,z){
  const d=-z-95.6;
  const hill=(cx,cz,r)=>Math.exp(-((x-cx)**2+(z-cz)**2)/(r*r));
  return .46+smooth(d,1,16)*(1.36+.49*sin(x*.21)*cos(z*.26)+.25*sin(z*.51+x*.15)
    +3.7*hill(24,-142,12)+2.4*hill(-18,-144,11)-1.12*hill(-12,-120,7));
}

// One instanced draw of small, bent meadow tufts, absent from worn trails.
function meadow(land,low){
  const rand=rng(311),count=low?3800:7600,tri=[];
  for(let i=0;i<8;i++){
    const a=2.4*i,x=.29*cos(a),z=.29*sin(a),h=.14+rand()*.28;
    tri.push(x-.047,-.045,z,x+.047,-.045,z+.035,x*1.48,h,z*1.48);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(tri,3));
  const blades=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}),count);
  const pivot=new T.Object3D(),color=new T.Color();
  let n=0;
  for(let i=0;i<count;i++){
    const x=-34+rand()*76,z=-100-rand()*64;
    if(paths(x,z)<1.6+.4*sin(z*1.6)||sites.some(s=>hypot(s.x-x,s.z-z)<2))continue;
    pivot.position.set(x,ground(x,z),z);
    pivot.rotation.y=rand()*6.28;pivot.scale.setScalar(.52+rand()*.93);pivot.updateMatrix();
    blades.setMatrixAt(n,pivot.matrix);
    blades.setColorAt(n++,color.setHSL(.18+.07*rand(),.43,.075+rand()*.12+.04*sin(z+x)));
  }
  blades.count=n;land.add(blades);
}

function parchment(){
  const c=document.createElement('canvas');c.width=128;c.height=160;
  const g=c.getContext('2d'),rand=rng(71);
  g.fillStyle='#edc17a';g.fillRect(0,0,128,160);
  g.strokeStyle='#774629';g.lineWidth=4;g.strokeRect(8,8,112,144);
  g.beginPath();g.arc(64,78,32,0,2*PI);g.stroke();
  g.fillStyle='#482c22';
  for(let i=0;i<8;i++){
    g.save();g.translate(64,78);g.rotate(i*PI/4);
    g.beginPath();g.moveTo(-6,0);g.lineTo(0,i%2?25:44);g.lineTo(6,0);g.fill();g.restore();
  }
  for(let i=0;i<700;i++)g.fillRect(rand()*128,rand()*160,1,1);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffae51,emissiveIntensity:.75});
}

// Build only when the sluice opens. Render surfaces and traversable terrain
// use the same positions, including a flat seam at the aqueduct.
export function buildVale(parent,world,m,low,block){
  const land=new T.Group();parent.add(land);
  const {strata}=masonry(world,m,low,8805);
  const random=rng(881);
  const cols=84,rows=74; // Keep the same ground samples and tree positions on every profile.
  const soil=m.soil;
  const terrain=masonry({add(g,mat){
    if(mat!==soil){world.add(g,mat);return;}
    const colors=g.attributes.color,pos=g.attributes.position;
    for(let i=0;i<colors.count;i++){
      const x=pos.getX(i),z=pos.getZ(i);
      const verge=smooth(paths(x,z)+.42*sin(x+z),.8,2.4);
      colors.setXYZ(i,colors.getX(i)*(1.12-.49*verge),colors.getY(i)*(1+.63*verge),colors.getZ(i)*(.95-.21*verge));
    }
    world.add(g,mat);
  }},m,low,62);
  terrain.surface(cols,rows,(i,j,s,t)=>{
    const x=-38+84*s,z=-95.6-74*t,y=ground(x,z);
    const grass=smooth(paths(x,z)+.43*sin(x*2+z),.8,2.4);
    return [x,y,z,x*.24,z*.24,1.35-.58*grass+.12*cos(x*1.3+z)];
  },soil);
  meadow(land,low);
  // Fold a continuous rock face around the boundary, leaving one broad
  // opening beneath the central arch. Boulders break up the silhouette.
  function rim(ax,az,bx,bz){
    const length=hypot(bx-ax,bz-az);
    terrain.surface(Math.ceil(length),6,(i,j,s,t)=>{
      const x=ax+(bx-ax)*s,z=az+(bz-az)*s;
      const r=sin(PI*s)*(.8*sin(1.8*i+t)+.6*cos(i*.6)+.25*sin(5*t+i));
      const y=-1+t*(13+2.6*sin(i*.27)+1.2*sin(i*.89)+cos(i*2.7));
      return [x+(bz-az)*r/length,y,z-(bx-ax)*r/length,i*.29,y*.25,.75];
    },m.rock);
  }
  rim(-37,-168,45,-168);rim(45,-168,45,-96);rim(-37,-96,-37,-168);
  rim(45,-96,6.45,-96);rim(1.55,-96,-37,-96);
  for(let i=0;i<11;i++){
    for(const sign of [-1,1]){
      const x=4+sign*(38+random()*3),z=-102-i*6;
      strata(x,-1,z,4+random()*2,8+random()*9,5);
    }
    strata(-35+i*7.7,-1,-167,6,9+random()*13,5);
  }
  // Protected sight lines along the fork, across the ridge and around camp.
  const trees=[];
  for(let i=0;i<480&&trees.length<88;i++){
    const x=-33+random()*74,z=-102-random()*61;
    if(paths(x,z)<3.2||Math.abs(z+121)<2.1||
       sites.some(s=>hypot(s.x-x,s.z-z)<6.4)||
       trees.some(a=>hypot(a.x-x,a.z-z)<3.25))continue;
    const y=ground(x,z),scale=.72+random()*.85;
    trees.push({x,y,z,scale});
    const rock=i%4===0?.85+random():0;
    if(hypot(x-4,z+155)<10)continue;
    const trunk=new T.CylinderGeometry(.18*scale,.35*scale,5,6);
    trunk.translate(x,y+2.1,z);world.add(trunk,m.bark);
    if(rock)strata(x+.85,y-.5,z,1.15,rock,1);
  }
  for(let i=trees.length-1;i>=0;i--)if(hypot(trees[i].x-4,trees[i].z+155)<10)trees.splice(i,1);
  // Broken cairns flank the approach. The main survey paths stay outside.
  const beacons=[];
  for(const x of [-2,10]){
    const y=ground(x,-146);
    strata(x,y-.48,-146,.93,1.2,.93,'plinth');
    strata(x,y+.51,-146,.49,2.52,.49,'shaft');
    block(x,y+3,-146,.36,.33,.36,m.seal.ember);
    beacons.push(fire(land,x,y+3.16,-146,.74,1.18,x));
  }
  const {trunkGeo,trunkMat,foliageGeo,foliageMat}=firAssets({isLow:low});
  const trunks=new T.InstancedMesh(trunkGeo,trunkMat,trees.length);
  const crowns=new T.InstancedMesh(foliageGeo,foliageMat,trees.length);
  const obj=new T.Object3D();
  trees.forEach(({x,y,z,scale},i)=>{
    obj.position.set(x,y-.22,z);obj.rotation.y=i*2.4;obj.scale.setScalar(scale);obj.updateMatrix();
    trunks.setMatrixAt(i,obj.matrix);
    if(Math.abs(x-4)<9&&Math.abs(z+126)<6)obj.scale.multiply(new T.Vector3(.69,1,.69));
    obj.updateMatrix();crowns.setMatrixAt(i,obj.matrix);
  });
  land.add(trunks,crowns);
  const wind=grove(land,m,low,({cluster,vine})=>{
    for(const {x,y,z} of trees)cluster(x+.44,y,z,1.5,low?4:8);
    for(let i=0;i<(low?420:800);i++){
      const x=-32+random()*72,z=-103-random()*60;
      if(paths(x,z)>1.65)cluster(x,ground(x,z)-.06,z,.38+random()*.66,4);
    }
    for(let i=0;i<6;i++){
      const x=-19+i*1.2,y=ground(x,-141)+4.8;
      vine([[x,y,-141],[x+.25,y-.9,-140.6],[x-.2,y-2,-140.8]],.038);
      cluster(x,y,-140.7,1.7,7,true);
    }
  });

  // Camp. Two canvas shelters flank the fire, keeping the trail open.
  const cloth=new T.MeshStandardMaterial({color:0x9f4d2e,bumpMap:m.bark.map,bumpScale:.035,roughness:.96,side:T.DoubleSide});
  const tent=new T.CylinderGeometry(1,1,4,3,1,false,0);
  tent.rotateX(-PI/2);
  for(const x of [-.6,8.6]){
    const y=ground(x,-127);
    const g=tent.clone().scale(2.3,1.85,1).translate(x,y+.66,-127);
    world.add(g,cloth);
    const flap=new T.CylinderGeometry(1,1,.06,3).rotateX(-PI/2);
    flap.scale(1.47,1.32,1).translate(x,y+.43,-124.96);
    world.add(flap,m.seal.obsidian);
    block(x,y+1,-124.9,.13,2.95,.13,m.bark);
    for(const s of [-1,1]){
      const rail=new T.BoxGeometry(.09,3.54,.12).rotateZ(s*.62);
      rail.translate(x+s*.98,y+1.11,-124.93);world.add(rail,m.bark);
      block(x+s*1.82,y+.22,-124.68,.17,1.18,.17,m.bark);
    }
    block(x,y+2.18,-124.76,.29,.26,.25,m.seal.ember);
    block(x,y+2.51,-127,.15,.15,4.6,m.bark);
  }
  tent.dispose();
  const cy=ground(4,-125);
  for(let i=0;i<10;i++){
    const a=PI*i/5;
    strata(4+.76*cos(a),cy-.19,-125+.76*sin(a),.28,.48,.28);
  }
  block(4,cy+.12,-125,1.02,.37,.35,m.bark);
  const flame=fire(land,4,cy+.16,-125,1.32,1.85,1.4);
  const glow=new T.PointLight(0xff8a36,12,7);glow.position.set(4,cy+1.2,-125);land.add(glow);

  // The split sun arch and the red-roofed timber watchtower are visible
  // from the meadow. Each supports one recoverable survey fragment.
  const ry=ground(-16,-141);
  for(const x of [-19,-13]){
    strata(x,ry-.94,-141,1.16,1.85,1.16,'plinth');
    strata(x,ry-.08,-141,.77,4.98,.77,'shaft');
    strata(x,ry+4.27,-141,1,.62,1,'collar');
  }
  block(-16,ry+5,-141,8.45,.65,1.66);
  block(-16,ry+5.42,-141,8.73,.19,1.87,m.seal.gold);
  const sun=new T.Mesh(new T.TorusGeometry(1.19,.1,8,36),m.seal.gold);
  sun.position.set(-16,ry+3.38,-141);land.add(sun);
  for(let i=0;i<5;i++)strata(-22,ground(-22,-139-i*2)-.5,-139-i*2,1.1,1.6+i%3,.9);
  const ty=ground(24,-142);
  for(const x of [22.2,25.8])for(const z of [-140,-144]){
    block(x,ty+3.55,z,.38,9.3,.38,m.bark);
    block(x,ty+5.7,z,.59,.56,.59,m.seal.gold);
  }
  block(24,ty+6,-142,5.1,.42,5.1,m.bark);
  block(24,ty+7.98,-142,5.4,.31,5.4,m.bark);
  const roof=new T.ConeGeometry(4.3,3.8,4).rotateY(PI/4).translate(24,ty+10,-142);
  world.add(roof,cloth);
  block(24,ty+11.95,-142,.13,3.5,.13,m.bark);
  block(25.47,ty+13,-142,2.9,1.11,.07,cloth);
  const papers=[],paper=parchment();
  for(const {x,z,id} of sites.slice(1)){
    const y=ground(x,z);
    strata(x,y-.36,z,.75,1.36,.74,'shaft');
    strata(x,y+.87,z,.84,.24,.84,'collar');
    const page=new T.Mesh(new T.BoxGeometry(.61,.79,.028),paper);
    page.position.set(x,y+1.7,z);land.add(page);
    papers.push({id,page,y});
  }
  world.finish(land,false);
  return (time,flags)=>{
    wind(time);updateFirsWind(time);flame(time);for(const beacon of beacons)beacon(time);
    glow.intensity=13+2*sin(13*time);
    for(const {id,page,y} of papers){
      page.visible=!flags[id];page.rotation.y=.62*sin(time*1.5);
      page.position.y=y+1.7+.09*sin(time*2.8);
    }
  };
}
