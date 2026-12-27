import * as THREE from 'three';
import {MovingSolid} from '../physics/moving-solid.js?v=048';
import {BRIDGE,BridgeMechanism,weightPosition} from '../game/bridge-mechanism.js?v=048';
import {sampleChapterHeight} from './terrain.js?v=048';
const brakePos={x:4,y:5,z:-305},hookPos={x:-11,y:5.2,z:-305.5},winchPos={x:-11,y:5,z:-302.5},releasePos={x:4,y:5,z:-309};
const near=(p,q,r=2.2)=>Math.hypot(p.x-q.x,p.z-q.z)<r&&Math.abs(p.y-q.y)<1.6;
export function buildGorge(scene,physics){
  const group=new THREE.Group();group.name='ch01_gorge';scene.add(group);
  const materials=new Map();
  function box(id,x,y,z,w,h,d,color,solid=true){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.88}));
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),materials.get(color));
    mesh.name=id;mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
    const entry=solid?physics.addStaticBox({id,cx:x,cy:y,cz:z,hx:w/2,hy:h/2,hz:d/2}):null;
    return {mesh,entry};
  }
  const moving=(id,x,y,z,w,h,d,c)=>{const a=box(id,x,y,z,w,h,d,c);return new MovingSolid(physics,a.mesh,a.entry);};
  const weight=moving('gorge_weight',BRIDGE.startX,BRIDGE.weightY,BRIDGE.z,1.42,1.5,1.42,0x69716c);
  const wheelMat=new THREE.MeshStandardMaterial({color:0x353c3d,roughness:.8});
  const wheels=[];
  for(const x of [-.47,.47])for(const z of [-.62,.62]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.12,12),wheelMat);
    wheel.position.set(x,-.54,z);wheel.rotation.x=Math.PI/2;weight.mesh.add(wheel);wheels.push(wheel);
  }
  for(const z of [-307.48,-306.52])box('gorge_rail_'+z,-7.5,4.045,z,8.5,.09,.13,0x777e7b,false);
  for(let i=0;i<9;i++)box('gorge_sleeper_'+i,-11.5+i,4.025,-307,.16,.05,1.4,0x67533d,false);
  const receiver=box('gorge_receiver',-2.8,4.5,-307,.8,1,.9,0x6a6859);
  // Receiver and rail are authored so the final weight has a safe clearance gap.
  const brake=box('gorge_brake_stand',4,4.53,-305,.85,1.06,.85,0x626963);
  const brakeLever=box('gorge_brake_pin',4,5.25,-305,.18,.52,.18,0xd3a650,false).mesh;
  box('gorge_winch_stand',-11,4.48,-302.5,.9,.96,.8,0x626963);
  const winch=new THREE.Mesh(new THREE.TorusGeometry(.35,.07,8,18),new THREE.MeshStandardMaterial({color:0xb89c62,roughness:.6}));
  winch.position.set(-11,5.3,-302.94);group.add(winch);
  box('gorge_release_stand',4,4.52,-309,.9,1.04,.8,0x626963);
  const signal=box('gorge_release_signal',4,5.2,-309,.25,.25,.25,0xd36c37,false).mesh;
  signal.material=signal.material.clone();
  for(const z of [BRIDGE.pivotZ+.65,BRIDGE.endZ-.65]){
    for(const x of [-2.4,2.4])box('gorge_pylon_'+x+'_'+z,x,5.5,z,.55,3,.55,0x7d6a50);
  }
  const startGate=box('gorge_gate_start',0,5.35,BRIDGE.pivotZ+.45,4.5,2.7,.22,0x9a794c);
  const farGate=box('gorge_gate_far',0,5.35,BRIDGE.endZ-.45,4.5,2.7,.22,0x9a794c);
  const deckParts=[
    {solid:moving('gorge_deck',0,0,0,3.8,.26,BRIDGE.length,0x786044),x:0,y:-.13,z:-BRIDGE.length/2},
    {solid:moving('gorge_rail_left',0,0,0,.15,.65,BRIDGE.length,0x64513c),x:-1.84,y:.36,z:-BRIDGE.length/2},
    {solid:moving('gorge_rail_right',0,0,0,.15,.65,BRIDGE.length,0x64513c),x:1.84,y:.36,z:-BRIDGE.length/2}
  ];
  const seams=new THREE.InstancedMesh(new THREE.BoxGeometry(3.68,.016,.045),new THREE.MeshStandardMaterial({color:0x58452f,roughness:1}),25);
  const transform=new THREE.Matrix4();
  for(let i=0;i<25;i++){transform.makeTranslation(0,.14,-BRIDGE.length/2+1+i);seams.setMatrixAt(i,transform);}
  deckParts[0].solid.mesh.add(seams);
  const allowed=new Set([...deckParts.map(p=>p.solid.entry.id),startGate.entry.id,farGate.entry.id]);
  function deckObstructed(){
    // The entire authored hinge sweep must stay free of added ground-box obstacles.
    // The terrain hinge contact is intentional; the exact Jolt poses remain authoritative.
    return physics.staticBoxes.some(b=>b.active&&!allowed.has(b.id)&&b.minX<1.98&&b.maxX>-1.98&&b.minZ<BRIDGE.pivotZ+.15&&b.maxZ>BRIDGE.endZ-.15&&b.minY<BRIDGE.deckY+BRIDGE.length+.7&&b.maxY>BRIDGE.deckY-.24);
  }
  const cable=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1,8),new THREE.MeshStandardMaterial({color:0xc2a96c,roughness:.8}));
  group.add(cable);
  const markerMat=new THREE.MeshStandardMaterial({color:0xe6b35a});
  for(const [x,z] of [[24,-284],[12,-297],[0,-304],[0,-340]]){
    const marker=new THREE.Mesh(new THREE.BoxGeometry(.14,.9,.14),markerMat);
    marker.position.set(x,sampleChapterHeight(x,z)+.45,z);group.add(marker);
  }
  const machine=new BridgeMechanism();
  function gates(open){
    for(const gate of [startGate,farGate]){gate.mesh.visible=!open;physics.setStaticBoxActive(gate.entry.id,!open);}
  }
  function weightPose(t){
    const p=weightPosition(t);weight.pose(p.x,p.y,p.z);
  }
  function deckPose(t){
    const a=1.1*(1-t),c=Math.cos(a),s=Math.sin(a);
    for(const {solid,x,y,z} of deckParts)solid.pose(x,BRIDGE.deckY+y*c-z*s,BRIDGE.pivotZ+y*s+z*c,a);
  }
  function render(){
    brakeLever.rotation.z=machine.pinned?1.2:0;
    winch.rotation.z=machine.travel*7*Math.PI;
    for(const wheel of wheels)wheel.rotation.y=machine.travel*7/.17;
    signal.material.color.setHex(machine.locked?0x70bd80:machine.travel===1?0xe5bd55:0xd36c37);
    cable.visible=machine.hooked;
    const from=new THREE.Vector3(-11,5.3,-302.94),w=weightPosition(machine.travel),to=new THREE.Vector3(w.x,w.y+.75,w.z),delta=to.clone().sub(from);
    cable.position.copy(from.clone().add(to).multiplyScalar(.5));cable.scale.y=delta.length();cable.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  }
  function reset(solution=null){machine.reset(solution);weightPose(machine.travel);deckPose(machine.lower);gates(machine.locked);render();}
  function tick(dt,player){
    const p=player.pos,wasLocked=machine.locked,oldTravel=machine.travel,oldLower=machine.lower,ready=player.grounded&&!player.downed;
    machine.tick(dt,{
      cartNearby:ready&&near(p,weightPosition(machine.travel),2.7),
      pulleyNearby:ready&&near(p,winchPos,2.6),
      moveWeight(t){
        const q=weightPosition(t),b=weight.entry;
        // Don't drive the rail-guided load into a player; Jolt also validates the swept box against world solids.
        if(Math.abs(p.z-q.z)<1.15&&p.y<q.y+.9&&p.y+1.76>q.y-.8&&p.x>Math.min(b.cx,q.x)-1.12&&p.x<Math.max(b.cx,q.x)+1.12)return false;
        if(!weight.clearTranslation(q))return false;
        weightPose(t);return true;
      },
      moveDeck(t){
        // No player enters the rotating volume; gates remain closed until the deck is fully horizontal.
        if(deckObstructed()||Math.abs(p.x)<2.7&&p.z<BRIDGE.pivotZ+.2&&p.z>BRIDGE.endZ-.3&&p.y> -19&&p.y<BRIDGE.deckY+BRIDGE.length+1)return false;
        deckPose(t);return true;
      }
    });
    if(!wasLocked&&machine.locked)gates(true);
    machine.observe(p,ready);
    if(oldTravel!==machine.travel||oldLower!==machine.lower||wasLocked!==machine.locked)render();
  }
  function register(interactions,player,available,changed){
    function action(id,point,label,enabled,act){
      const pos={...point};
      interactions.register({id,pos,radius:2.6,priority:3,labelKey:'slice.'+label,
        isAvailable(){const pl=player();if(id==='gorge_cart')Object.assign(pos,weightPosition(machine.travel));return available()&&pl.grounded&&!pl.downed&&near(pl.pos,pos,2.5)&&enabled();},
        onInteract(){const pl=player();if(available()&&pl.grounded&&!pl.downed&&near(pl.pos,pos,2.5)&&enabled()&&act()){render();changed();}}});
    }
    action('gorge_brake',brakePos,'gorge_brake',()=>!machine.pinned,()=>machine.pin());
    action('gorge_hook',hookPos,'gorge_hook',()=>machine.pinned&&!machine.hooked&&!machine.method,()=>machine.hook());
    action('gorge_cart',weightPosition(0),'gorge_cart',()=>machine.pinned&&machine.travel<1&&!machine.hooked&&!machine.method,()=>machine.start('cart'));
    action('gorge_pulley',winchPos,'gorge_pulley',()=>machine.hooked&&machine.travel<1&&!machine.method,()=>machine.start('pulley'));
    action('gorge_release',releasePos,'gorge_release',()=>machine.travel===1&&!machine.lowering&&!machine.locked,()=>machine.release());
  }
  reset();return {machine,weight,deckParts,reset,tick,register,group};
}
