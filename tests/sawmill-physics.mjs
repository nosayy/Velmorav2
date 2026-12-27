// Optional dev integration test using pinned Three/Jolt npm mirrors.
// No runtime or build dependency is added to the shipped static application.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PhysicsWorld} from '../src/physics/world.js';
import {NpcWorld} from '../src/physics/npc-world.js';
import {PlayerController} from '../src/player/controller.js';
import {createChapterTerrain} from '../src/world/terrain-mesh.js';
import {buildSawmill} from '../src/world/sawmill.js';
import {createSawmillEncounter} from '../src/game/sawmill-encounter.js';
import {InteractionResolver} from '../src/world/interactions.js';
import {GUARD_ATTACK} from '../src/game/guard-defense.js';
const physics=new PhysicsWorld();await physics.init();assert.equal(physics.backend,'jolt');
const scene=new THREE.Scene();createChapterTerrain(scene,physics);
const player=new PlayerController(physics,{reset(){}},{emit(){}},{x:-43,y:1.04,z:-174});
const model=buildSawmill(scene,physics);
const npcs=new NpcWorld(physics),encounter=createSawmillEncounter(npcs,model,physics);
const g=encounter.guards[0],dt=1/60;
function tick(n){for(let i=0;i<n;i++){physics.step(dt);encounter.tick(dt,player);}}
function setGuard(x,z){npcs.reset(g.actor,{x,y:1.02,z});g.actor.yaw=Math.PI/2;g.mind.reset();g.defense.reset();g.planTime=0;g.path=[];}
function setPlayer(x,z){player.teleport(x,1.02,z);}
function attack(){for(let i=0;i<240&&g.defense.phase!=='windup';i++)tick(1);assert.equal(g.defense.phase,'windup');}
tick(1);
setGuard(-41,-184);setPlayer(-39.5,-184);attack();
assert.equal(player.health,100,'no damage before impact');
const resolver=new InteractionResolver();
resolver.register({id:'defend',pos:g.actor.pos,radius:2.6,priority:20,labelKey:'defend',isAvailable:()=>encounter.canDefend(g,player),onInteract:()=>encounter.defend(g,player)});
const context=resolver.resolve(player.pos,player.yaw,{traversalMode:'normal'},{t:key=>key});
assert.equal(context.slotA.target.id,'defend');assert.equal(context.slotB.kind,'jump');
assert(context.slotA.target.onInteract());tick(90);
assert.equal(player.health,100,'defense prevents hit');
assert.equal(g.defense.phase,'stagger');
encounter.reset();setGuard(-41,-184);setPlayer(-39.5,-184);attack();tick(60);
assert.equal(player.health,100-GUARD_ATTACK.damage,'unanswered attack damages once');
encounter.reset();setGuard(-41,-184);setPlayer(-39.5,-184);attack();
const hp=player.health;setPlayer(-43,-177);tick(60);
assert.equal(player.health,hp,'retreat prevents impact');
encounter.reset();setGuard(-41,-184);setPlayer(-39.5,-184);attack();
const wall=physics.addStaticBox({id:'test_guard_screen',cx:(g.actor.pos.x+player.pos.x)/2,cy:2,cz:-184,hx:.08,hy:1.2,hz:1});
tick(60);assert.equal(player.health,hp,'wall prevents impact');physics.setStaticBoxActive(wall.id,false);
encounter.reset();setGuard(-41,-184);setPlayer(-39.5,-184);
const other=encounter.guards[1];npcs.reset(other.actor,{x:-38,y:1.04,z:-184});
other.actor.yaw=-Math.PI/2;other.mind.state='chase';other.mind.lastKnown={...player.pos};
g.mind.state='chase';g.mind.lastKnown={...player.pos};
tick(1);assert.equal(encounter.guards.filter(x=>x.defense.phase==='windup').length,1,'only one simultaneous defense prompt');
encounter.reset();setPlayer(-43,-174);
setGuard(-33,-195);
g.route=[{x:-33,z:-203}];g.index=0;
// The actual saw table is between the route endpoints; Jolt must walk around it.
let maxSide=0;
for(let i=0;i<660;i++){tick(1);maxSide=Math.max(maxSide,Math.abs(g.actor.pos.x+33));}
assert(maxSide>2.7&&Math.hypot(g.actor.pos.x+33,g.actor.pos.z+203)<.45,'guard did not navigate around saw table '+JSON.stringify(g.actor.pos));
console.log('PASS actual Jolt patrol detour, guard telegraph, contextual defense, hit, retreat and occlusion');
npcs.dispose();
