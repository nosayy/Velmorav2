import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PhysicsWorld} from '../src/physics/world.js';
import {createChapterTerrain} from '../src/world/terrain-mesh.js';
import {buildGorge} from '../src/world/gorge.js';
import {TraversalSystem} from '../src/player/traversal.js';
import {PlayerController} from '../src/player/controller.js';
import {BRIDGE,weightPosition} from '../src/game/bridge-mechanism.js';
const physics=new PhysicsWorld();await physics.init();assert.equal(physics.backend,'jolt');
const scene=new THREE.Scene();createChapterTerrain(scene,physics);
const bridge=buildGorge(scene,physics),m=bridge.machine;
const player={pos:{x:-11,y:4.02,z:-308.7},grounded:true,downed:false};
function tick(n){for(let i=0;i<n;i++){physics.step(1/60);bridge.tick(1/60,player);}}
const ray=(x,z)=>physics.castRay(x,32,z,0,-1,0,60);
const events={emit(){}},controller=new PlayerController(physics,new TraversalSystem(physics,events),events,{x:0,y:4.12,z:-309.5});
function drive(n){for(let i=0;i<n;i++){controller.update(1/60,{moveX:0,moveY:1,sprint:true},0);physics.step(1/60);}}
drive(160);assert(controller.pos.z>-311.15&&controller.grounded,'closed gate physically stops protagonist');
assert(!m.release()&&!m.start('cart'),'unsecured mechanism rejected');
assert(ray(0,-325).y<-18,'actual gorge has no floor bridge initially');
assert(m.pin()&&m.start('cart'),'start cart');
const blocker=physics.addStaticBox({id:'rail_blocker',cx:-9.6,cy:4.9,cz:-307,hx:.12,hy:.65,hz:.55});
tick(200);assert(m.blocked&&m.travel<.2,'Jolt box sweep blocks cart');
const p=physics.bodyInterface.GetPosition(bridge.weight.entry.bodyId);
assert(Math.abs(p.GetX()-bridge.weight.mesh.position.x)<1e-5,'weight visual and collider synchronized');
physics.setStaticBoxActive(blocker.id,false);
player.pos={x:weightPosition(m.travel).x+1.02,y:4.02,z:-307};const before=m.travel;tick(30);assert.equal(m.travel,before,'player obstruction stops rail load');
player.pos={x:weightPosition(m.travel).x,y:4.02,z:-308.7};
for(let i=0;i<650&&m.travel<1;i++){player.pos.x=weightPosition(m.travel).x;tick(1);}
assert.equal(m.travel,1);assert(m.release());
player.pos={x:0,y:4.3,z:-320};tick(40);assert(m.blocked&&m.lower===0,'swept deck volume is guarded');
player.pos={x:4,y:4.02,z:-309};
const deckBlock=physics.addStaticBox({id:'deck_test_box',cx:0,cy:9,cz:-325,hx:.3,hy:.3,hz:.3});
tick(30);assert(m.blocked&&m.lower===0,'extra obstacle in hinge sweep prevents motion');
physics.setStaticBoxActive(deckBlock.id,false);tick(90);
assert(m.lower>0&&m.lower<1&&!m.locked,'deck moves with gates closed');
const deck=bridge.deckParts[0],q=physics.bodyInterface.GetPosition(deck.solid.entry.bodyId),r=physics.bodyInterface.GetRotation(deck.solid.entry.bodyId);
assert(Math.abs(q.GetY()-deck.solid.mesh.position.y)<1e-4&&Math.abs(q.GetZ()-deck.solid.mesh.position.z)<1e-4,'rotated deck has actual Jolt pose');
assert(Math.abs(r.GetX()-Math.sin(deck.solid.mesh.rotation.x/2))<1e-5,'Jolt orientation matches deck');
tick(200);assert(m.locked&&Math.abs(ray(0,-325).y-BRIDGE.deckY)<.025,'horizontal collider spans actual gorge');
assert(!physics.staticBoxes.find(b=>b.id==='gorge_gate_start').active,'gate opens only after lock');
drive(530);assert(controller.pos.z<-339&&controller.grounded&&controller.health===100,'actual protagonist walks across locked deck unharmed');
player.pos={x:0,y:4.02,z:-340};tick(1);assert.equal(m.crossStage,0,'far bank alone is invalid');
for(const z of [-311.8,-325,-338.2]){player.pos={x:0,y:4.18,z};tick(1);}
assert.equal(m.crossStage,3,'ordered physical deck samples validate crossing');
bridge.reset();assert(!m.locked&&ray(0,-325).y<-18,'uncommitted bridge reset restores gap');
assert(m.pin()&&m.hook()&&m.start('pulley'));player.pos={x:-11,y:4.02,z:-301};tick(500);
assert.equal(m.travel,1);assert(m.release());player.pos={x:4,y:4.02,z:-309};tick(200);assert(m.locked);
bridge.reset('pulley');assert(m.locked&&m.travel===1&&m.method==='pulley'&&Math.abs(ray(0,-325).y-BRIDGE.deckY)<.025,'saved solution restores physical deck');
console.log('PASS actual Jolt rail weight sweep, player stop, rotated deck pose, gated crossing and both solutions');
