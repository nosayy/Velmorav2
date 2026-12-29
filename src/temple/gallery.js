import * as T from 'three';
import {atSite,investigate,objective,restoreSurvey,surveyAction} from './survey.js';
import {ground} from './vale.js';
import {spillway,atWheel} from './spillway.js';
import {masonry} from './stone.js';

const turn=Math.PI/4,floor=1.65;
const stations=[[-2.4,-47],[2.4,-51.8],[0,-57.2]];
const initial=[6,2],solution=[1,7];
const offset=[0,Math.atan2(-2.4,5.4)+turn];
const mount=(i)=>new T.Vector3(stations[i][0],3.05,stations[i][1]);
const stageNames=['owl','gallery','lit','sluice','terrace'];
const clampStep=n=>Number.isInteger(n)&&n>=0&&n<8?n:0;

// A raised stone shutter sits behind the owl. The passage and the lamps
// downstream of it live in a separate render group, with static Jolt bodies.
export function gallery(scene,world,m,low,shutter){
  const hall=new T.Group();hall.visible=false;
  scene.add(hall);
  const {surface,strata}=masonry(world,m,low,2623,true);
  const {sin,cos,PI}=Math;
  const smooth=T.MathUtils.smoothstep;
  const width=z=>1.95+4.16*smooth(-z,39,47)-1.75*smooth(-z,55,61);
  // Wear at the leading edge of each tread, then a level landing.
  for(let i=0;i<13;i++){
    const front=-25.15-.33*i,top=-.59+.186*i;
    surface(12,4,(a,b,s)=>{
      const x=(s-.5)*(3.1+.08*sin(i*3));
      const z=front+[0,0,-.045,-.2,-.37][b]+.014*sin(a*3+i);
      const y=top+[-.42,-.036,0,0,0][b]+.009*cos(a*3+i);
      return [x,y,z,x*.41,(z-y)*.4,.91];
    },m.steps);
  }
  surface(24,62,(i,j,s,t)=>{
    const z=-29.27-32*t,x=(s-.5)*(width(z)*2+1);
    return [x,floor+.012*sin(4*x+z)*cos(z*2),z,x*.42,z*.42,.94];
  },m.steps);
  // The stair mesh and its collision surface must always agree, even before pickup.
  world.finish(scene,false);
  // Vault, stone ribs and fractured far wall, all facing the playable space.
  surface(54,low?20:34,(i,j,s,t)=>{
    const z=-61.2+28.6*s,a=PI*t,r=width(z)+.082*cos(z*3+a*8)+.12*sin(2*z+a*13);
    return [r*cos(a),1.26+(r+2.35)*sin(a),z,z*.33,t*5.2,.72+.18*cos(z+a*3)];
  },m.rock);
  for(const z of [-35,-39,-44,-49,-54,-59]){
    surface(10,26,(i,j,s,t)=>{
      const a=PI*t,r=.24+.033*cos(a*20),b=2*PI*s;
      return [(width(z)+r*cos(b))*cos(a),1.26+(width(z)+2.35+r*cos(b))*sin(a),
        z+r*sin(b),s,t*5,.96];
    },m.carved);
  }
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++){
      const z=-44-i*3.48,x=sign*(width(z)-.44);
      strata(x,1.31,z,.78,1.14,.86,'plinth');
      strata(x,2.1,z,.46,2.9,.52,'shaft');
      strata(x,4.52,z,.68,.44,.69,'collar');
    }
    strata(sign*4.05,-1.35,-33.5,2.17,11.7,1.7);
  }
  for(const [x,z] of stations){
    strata(x,1.57,z,.81,.29,.8,'plinth');
    strata(x,1.77,z,.41,.92,.41,'shaft');
    strata(x,2.51,z,.53,.18,.53,'collar');
  }
  // Sunburst inlays lie just above the paving. They never add a collision lip.
  world.finish(hall,false);
  const inlay=new T.Group();hall.add(inlay);
  const trim=masonry({add:(g,mat)=>inlay.add(new T.Mesh(g,mat))},m,low,15);
  for(const [x,z] of stations){
    for(const radius of [1.01,1.14]){
      trim.surface(48,1,(i,j,s)=>{
        const a=s*2*PI,r=radius+.032*j;
        return [x+r*sin(a),floor+.016,z+r*cos(a),s*3,j,.8];
      },m.seal.gold);
    }
  }
  // Carved pillars flank the niche. A continuous halo surrounds its central socket.
  const halo=new T.Group();
  const exit=spillway(hall,world,m,low,halo);
  const rays=new T.InstancedMesh(new T.ConeGeometry(.092,1.1,8),m.seal.gold,24);
  const pivot=new T.Object3D();
  for(let i=0;i<24;i++){
    const a=PI*i/12;
    pivot.position.set(-sin(a)*1.69,cos(a)*1.69,0);
    pivot.rotation.z=a;pivot.scale.y=i%2?.54:1;pivot.updateMatrix();rays.setMatrixAt(i,pivot.matrix);
  }
  halo.add(rays);
  const band=new T.Mesh(new T.TorusGeometry(1.16,.06,8,56),m.seal.gold);
  halo.add(band);
  const beamMaterial=new T.MeshBasicMaterial({color:0x9ffff6,transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending});
  const lit=new T.MeshStandardMaterial({color:0xffe6aa,emissive:0xffa438,emissiveIntensity:2,roughness:.27,metalness:.7});
  const glass=new T.MeshStandardMaterial({color:0x79c6cc,emissive:0x134958,roughness:.15,metalness:.62});
  const add=(g,mat,pos,group=hall)=>{
    const mesh=new T.Mesh(g,mat);mesh.position.copy(pos);group.add(mesh);return mesh;
  };
  const beamGeo=new T.CylinderGeometry(.026,.026,1,7,1,true);
  const up=new T.Vector3(0,1,0),vector=new T.Vector3();
  function line(mesh,a,b){
    vector.subVectors(b,a);
    mesh.scale.y=vector.length();
    mesh.position.copy(a).lerp(b,.5);
    mesh.quaternion.setFromUnitVectors(up,vector.normalize());
  }
  const mirrors=[0,1].map(i=>{
    const group=new T.Group();hall.add(group);group.position.copy(mount(i));
    add(new T.TorusGeometry(.51,.058,8,36),m.seal.gold,new T.Vector3(),group);
    const plate=add(new T.CylinderGeometry(.49,.49,.08,32),glass,new T.Vector3(),group);
    plate.rotation.x=PI/2;
    const beam=add(beamGeo,beamMaterial,mount(i)),spot=add(new T.IcosahedronGeometry(.085,1),lit,mount(i));
    return {group,plate,beam,spot};
  });
  const receiver=add(new T.TorusGeometry(.72,.1,10,40),m.seal.gold,mount(2));
  const eye=add(new T.OctahedronGeometry(.34),m.seal.moon,mount(2));
  eye.visible=false;
  const source=new T.Vector3(-2.4,3.05,-43.1);
  add(new T.IcosahedronGeometry(.23,2),lit,source);
  const column=add(new T.CylinderGeometry(.036,.036,4.7,8),m.seal.gold,source);
  column.position.y+=2.35;
  const incoming=add(beamGeo,beamMaterial,source);line(incoming,source,mount(0));
  const lights=[];
  for(const [x,y,z,c] of [[0,4.6,-37,0xffae51],[-2,5,-46,0x6cf8ff],[2.7,5.6,-54,0xffb14a]]){
    const l=new T.PointLight(c,42,13,1.52);l.position.set(x,y,z);hall.add(l);lights.push(l);
    const stem=add(new T.CylinderGeometry(.034,.034,4,8),m.seal.gold,l.position);
    stem.position.y+=2;
    add(new T.IcosahedronGeometry(.17,2),lit,l.position);
    add(new T.TorusGeometry(.38,.025,6,24),m.seal.gold,l.position);
  }
  let phase=0,steps=[...initial],lift=0,delay=0;
  const angles=[0,0],desired=[0,0],dest=new T.Vector3();
  // Each eighth-turn of the outgoing ray requires a sixteenth-turn of the mirror.
  const aligned=i=>steps[i]===solution[i];
  const powered=()=>aligned(0)&&aligned(1);
  let survey=restoreSurvey(null),notice='',noticeTime=0;
  function restore(save){
    survey=restoreSurvey(save?.survey);
    noticeTime=0;
    phase=stageNames.indexOf(save?.stage)+1;
    steps=initial.map((start,i)=>clampStep(save?.mirrors?.[i]??start));
    exit.restore(phase);
    if(phase>=3)steps=[...solution];
    eye.visible=phase>=3;
    lift=phase?1:0;delay=0;
    for(let i=0;i<2;i++)desired[i]=angles[i]=steps[i]*turn;
    shutter.set(lift*5.35);hall.visible=phase>0;
  }
  function nearby(p){
    return stations.findIndex(([x,z])=>Math.hypot(p.x-x,p.z-z)<1.9);
  }
  function action(p){
    if(phase===5&&p.z< -96)return surveyAction(survey,atSite(p));
    if(phase===5&&exit.route.available(p))return 'Potiahnuť';
    if(phase===3&&atWheel(p))return 'Otvoriť';
    if(phase!==2)return null;
    const i=nearby(p);
    if(i===2)return powered()&&!delay?'Vložiť Oko':null;
    return (i===0||(i===1&&aligned(0)))?'Otočiť':null;
  }
  function interact(p,reverse){
    if(!action(p)||delay)return false;
    if(phase===5&&p.z< -96){
      const site=atSite(p);
      if(!investigate(survey,site))return false;
      notice=survey.complete?'Mapa je úplná · Krok prieskumníka':
        site.id==='camp'?'Tábor uložený · Nájdi dva útržky mapy':
        site.id==='ruin'?'Západný list · Starý chodník vedie popri vode':
        'Východný list · Stráže značili cestu slnkom';
      noticeTime=3.5;
      return 'checkpoint';
    }
    if(phase===5){exit.route.pull();return 'session';}
    if(phase===3){phase=4;return 'checkpoint';}
    const i=nearby(p);
    if(i===2){phase=3;return 'checkpoint';}
    const direction=reverse?-1:1;
    steps[i]=(steps[i]+direction+8)%8;
    desired[i]+=direction*turn;delay=.34;
    return 'checkpoint';
  }
  function update(dt,p,t,grounded){
    if(!phase){hall.visible=p.z< -24;return false;}
    if(lift<1){
      lift=Math.min(1,lift+dt*.48);
      shutter.set(5.35*smooth(lift,0,1));
    }
    hall.visible=p.z< -17;
    if(!hall.visible)return false;
    delay=Math.max(0,delay-dt);
    noticeTime=Math.max(0,noticeTime-dt);
    exit.update(dt,t,phase,p.z,survey);
    const entered=grounded&&phase===1&&p.z< -42&&p.y>1.3;
    const arrived=grounded&&phase===4&&exit.open&&p.z< -71&&p.y>1.3;
    if(entered)phase=2;
    if(arrived)phase=5;
    mirrors.forEach(({group,plate,beam,spot},i)=>{
      const on=!i||aligned(0);
      beam.visible=spot.visible=on;
      angles[i]=T.MathUtils.damp(angles[i],desired[i],18,dt);
      const a=angles[i]+offset[i];
      group.rotation.y=PI-(a+i*turn)/2+PI/2;
      plate.material=on&&aligned(i)?m.seal.moon:glass;
      if(!on)return;
      const start=group.position,dx=sin(a),dz=-cos(a);
      let length=0;
      if(aligned(i)&&delay===0)dest.copy(mirrors[i+1]?.group.position||eye.position);
      else{
        // Project the ray onto the curved nave at the height of the prism.
        do{length+=.12;dest.set(start.x+dx*length,start.y,start.z+dz*length);}
        while(length<17&&dest.z< -39&&dest.z> -59&&Math.abs(dest.x)<width(dest.z)-.26);
      }
      line(beam,start,dest);spot.position.copy(dest);
    });
    band.material=phase>=3?lit:m.seal.gold;
    rays.material=band.material;
    halo.rotation.z=phase>=3?.08*t:0;
    receiver.material=powered()?lit:m.seal.gold;
    eye.visible=phase>=3;eye.rotation.y=t*1.1;
    lights[2].intensity=phase>=3?98:44;
    return entered||arrived;
  }
  function checkpoint(){
    if(phase===5&&(survey.camp||survey.ruin||survey.tower)){
      const spawn=survey.camp?{x:4,y:ground(4,-121.5)+.16,z:-121.5}:{x:0,y:1.75,z:-73};
      return {stage:'terrace',mirrors:[...steps],...spawn,yaw:PI,survey:{...survey}};
    }
    return {stage:stageNames[phase-1],mirrors:[...steps],x:0,y:1.75,z:phase===1?-30.4:phase===2?-43.6:phase===5?-73:-55.5,yaw:PI};
  }
  function hint(p){
    if(phase===5&&p.z< -96){
      if(noticeTime>0)return notice;
      const site=atSite(p);
      if(site&&surveyAction(survey,site)){
        if(site.id==='camp')return survey.ruin&&survey.tower?'Spoj mapu a získaj Krok prieskumníka':'Založ kontrolný bod pri ohni';
        return site.id==='ruin'?'Vezmi západnú časť mapy':'Vezmi východnú časť mapy';
      }
      return objective(survey);
    }
    if(phase===5)return exit.route.hint(p);
    if(phase===4)return exit.open?'Prejdi otvoreným odtokom na denné svetlo':'Stavidlo sa dvíha';
    if(phase===3)return atWheel(p)?'Otoč kolesom a zdvihni stavidlo':'Nájdi žiariace koleso napravo od Oka';
    if(phase===2&&atWheel(p))return 'Koleso je zamknuté. Najprv vlož Oko';
    if(p.z> -38&&phase===2)return 'Vráť sa do Siene lúčov';
    if(phase===1)return lift<1?'Oko sovy otvára priechod':'Prejdi popod Sovu do Siene lúčov';
    if(powered())return 'Vlož Oko do zlatého kruhu na konci siene';
    if(!aligned(0))return 'Ľavým zrkadlom nasmeruj lúč na pravé';
    return 'Pravým zrkadlom zasiahni zlatý kruh';
  }
  return {restore,update,interact,action,checkpoint,hint,get survey(){return survey;},unlock(){phase=1;},
    get unlocked(){return phase>0;},get state(){return {phase,steps:[...steps],lift,powered:powered(),sluiceOpen:exit.open,shortcutOpen:exit.route.open,survey:{...survey}};},
    dispose(){exit.dispose();shutter.dispose();}};
}
