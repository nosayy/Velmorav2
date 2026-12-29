import * as T from 'three';

const quay=.46;
const nearLever=p=>p.z< -92.3&&Math.hypot(p.x-8,p.z+94.45)<1.9;

// The east ramp is always usable in both directions. The barred central
// causeway is a session shortcut, so no change to the terrace save is needed.
export function aqueduct(outside,world,m,block,strata,top){
  // A shear keeps both ends of each slope flush with their horizontal landings.
  function ramp(x,width,start){
    const length=88-start,z=-(start+88)/2,slope=(top-quay)/length;
    const mid=(top+quay)/2;
    block(x,mid-.36,z,width,.72,length,m.steps,slope);
    for(const side of [-1,1]){
      const edge=x+side*(width/2-.14);
      block(edge,mid+.12,z,.36,.38,length,m.carved,slope);
      block(edge,mid+1.81,z,.33,.2,length,m.carved,slope);
      const n=Math.ceil(length/.56);
      for(let i=0;i<=n;i++){
        const t=i/n;
        block(edge,top+(quay-top)*t+1,z+length*(.5-t),.17,1.58,.17);
      }
    }
  }
  block(9,top-.36,-75,6,.72,4,m.steps);
  block(9,top+1,-72.94,6.35,2.4,.48);
  block(11.86,top+1,-75,.4,2.4,4.2);
  block(6.78,top+1,-77,1.7,2.4,.4);
  ramp(9.8,4.4,77);
  ramp(0,4.2,80.1);

  // The quay ends against the pier bases, above the water plane.
  block(4.95,quay-.36,-91.8,14.1,.72,7.6,m.steps);
  block(-1.96,1.38,-91.8,.4,2.2,7.8);
  block(11.86,1.38,-91.8,.4,2.2,7.8);
  // The central arch opens directly onto the meadow, with no lever prerequisite.
  block(-.25,1.38,-95.48,3.7,2.2,.47);
  block(9.2,1.38,-95.48,5.6,2.2,.47);
  block(4.85,1.38,-88,5.55,2.2,.36);
  for(const x of [0,8]){
    strata(x,.15,-95.7,1.54,1.23,1.56,'plinth');
    strata(x,1.18,-95.7,1.13,5.65,1.1,'shaft');
    strata(x,5.91,-95.7,1.45,.78,1.23,'collar');
  }
  for(let i=0;i<9;i++){
    strata(16.65+.5*Math.sin(i),-2,-72-i*3,3.3,9+3*Math.cos(i*1.6),4);
  }
  // Twin beacons mark the turn from the terrace even when facing the valley.
  for(const z of [-72.76,-77.24]){
    strata(5.83,top-.12,z,.46,2.25,.48,'shaft');
    block(5.83,top+2.17,z,.49,.18,.49,m.seal.ember);
    block(5.83,top+2.36,z,.68,.21,.68);
  }
  block(8,1.64,-94.62,.92,1.35,.56,m.seal.obsidian);
  world.finish(outside,false);

  const bars=new T.Group();
  outside.add(bars);
  for(let i=-3;i<=3;i++)block(i*.56,top+1,-79.82,.13,2.08,.17,m.seal.gold);
  for(const y of [.12,1.89])block(0,top+y,-79.82,4.1,.22,.28,m.seal.obsidian);
  const gate=world.lift(bars);
  const pivot=new T.Group();pivot.position.set(8,1.48,-94.28);outside.add(pivot);
  const arm=new T.Mesh(new T.CylinderGeometry(.055,.078,.76,8),m.seal.gold);
  arm.position.y=.38;pivot.add(arm);
  const knob=new T.Mesh(new T.OctahedronGeometry(.18),m.seal.ember);
  knob.position.y=.77;pivot.add(knob);
  const socket=new T.Mesh(new T.TorusGeometry(.24,.048,8,24),m.seal.gold);
  socket.position.copy(pivot.position);outside.add(socket);
  const emblem=new T.Mesh(new T.TorusGeometry(.39,.066,8,24),m.seal.ember);
  emblem.position.set(0,top+1,-79.66);bars.add(emblem);

  // Light the path to the shortcut from the lever outwards, one draw call.
  const trail=new T.InstancedMesh(new T.CircleGeometry(.17,4),m.seal.moon,12);
  const mark=new T.Object3D();
  mark.rotation.x=-Math.PI/2;
  for(let i=0;i<12;i++){
    mark.position.set(Math.max(0,7-i),quay+.014,i<8?-92:-92+(i-7)*.9);
    mark.updateMatrix();trail.setMatrixAt(i,mark.matrix);
  }
  // Compute before hiding the instances, otherwise the first frame caches an empty bound.
  trail.computeBoundingSphere();
  outside.add(trail);
  let pulled=false,progress=0;
  function pose(value){
    progress=value;
    trail.count=Math.floor(value*12);
    pivot.rotation.x=.25+T.MathUtils.smoothstep(value,0,.4)*2.12;
    knob.material=pulled?m.seal.moon:m.seal.ember;
    gate.set(-2.2*T.MathUtils.smoothstep(value,.21,1));
  }
  pose(0);
  return {
    available:p=>!pulled&&nearLever(p),
    pull(){pulled=true;},
    update(dt){if(pulled&&progress<1)pose(Math.min(1,progress+dt*.71));},
    restore(onTerrace){
      // A retry never leaves a half-open grate. Loading a new scene starts closed.
      pulled=onTerrace&&pulled;
      pose(pulled?1:0);
    },
    hint(p){
      if(p.z> -68)return 'Otvorený odtok vedie na terasu';
      if(pulled&&progress<1)return 'Mreža na moste klesá';
      if(p.z< -87.8){
        if(p.x>1.45&&p.x<6.55)return 'Prejdi pod oblúkom do Zeleného údolia';
        if(pulled)return 'Sleduj svetlá k mostu na terasu';
        return nearLever(p)?'Potiahni páku a otvor skratku':'Pod oblúkom je údolie. Páka otvára skratku.';
      }
      if(p.x>6)return pulled?'Po svahu sa vráť na terasu':'Zostúp k pilierom akvaduktu';
      if(pulled)return p.z< -80?'Most vedie priamo na terasu':'Skratka k akvaduktu je otvorená';
      return 'Prejdi medzi svetlami napravo od mreže';
    },
    get open(){return progress===1;},
    dispose:gate.dispose
  };
}
