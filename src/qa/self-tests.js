import { initial, move, solved, restoreMechanisms, flow } from '../game/mechanisms.js';
import { Localization } from '../game/story.js?v=042';
import { QualityManager } from '../render/quality.js?v=035';
import { WorldStreaming } from '../world/streaming.js?v=034';
import { hasHeadroomClearance, findValidatedLedge, sweepCameraDistance } from '../physics/queries.js';
import { TraversalSystem } from '../player/traversal.js';
import { TestDriver } from './test-driver.js';
import { SaveStore } from '../save/store.js?v=042';
import { ProtocolValidator } from '../net/protocol.js?v=025qa14';
import { EventBus } from '../core/events.js';
import { QuestSystem, route } from '../game/quests.js?v=042';
import { InventorySystem } from '../game/inventory.js';
import { CheckpointSystem } from '../game/checkpoints.js?v=042';
import * as THREE from 'three';
import { CameraController } from '../camera/controller.js';

export function runSelfTests(){
  const results=[];
  const events={emit(){}};
  const assert=(ok)=>{if(!ok)throw new Error('Assertion failed');};
  const test=(name,fn)=>{try{fn();results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:String(e.message)});}};
  test('chapter completion rejects missing objectives',()=>{const q=new QuestSystem(events);q.setFlag('chapter1Complete');assert(!q.flags.chapter1Complete);});
  test('chapter completion accepts all objectives',()=>{const q=new QuestSystem(events);for(const k of Object.keys(q.flags))if(k!=='chapter1Complete')q.setFlag(k);assert(q.canCompleteChapter());q.setFlag('chapter1Complete');assert(q.flags.chapter1Complete);});
  test('quest initial objective',()=>assert(new QuestSystem(events).getCurrentObjectiveKey()==='obj.reach_camp_log'));
  test('quest progression',()=>{const q=new QuestSystem(events);q.setFlag('campLogRead');assert(q.getCurrentObjectiveKey()==='obj.signal');q.setFlag('signalFound');q.setFlag('pumpBalanced');q.setFlag('lineSecured');q.setFlag('evacuated');q.setFlag('riverCrossed');assert(q.getCurrentObjectiveKey()==='obj.reach_gorge');});
  test('quest restore and reset',()=>{const q=new QuestSystem(events);q.restore({campLogRead:true});assert(q.flags.campLogRead);q.reset();assert(!q.flags.campLogRead);});
  test('inventory defaults',()=>assert(new InventorySystem(events).items.get('bandage').qty===2));
  test('inventory consume',()=>{const i=new InventorySystem(events);assert(i.consumeItem('bandage',2));assert(!i.hasItem('bandage'));assert(!i.consumeItem('bandage'));});
  test('inventory round trip',()=>{const i=new InventorySystem(events),j=new InventorySystem(events);i.addItem('counterweight','equipment','item.counterweight');j.restore(JSON.parse(JSON.stringify(i.serialize())));assert(j.hasItem('counterweight'));});
  test('clue duplicate rejection',()=>{const i=new InventorySystem(events);assert(i.addClue('test','title','text'));assert(!i.addClue('test','title','text'));});
  test('checkpoint trigger once',()=>{const c=new CheckpointSystem([{id:'a',x:0,z:0,radius:1},{id:'b',x:10,z:0,radius:1}],events);let saves=0;assert(c.checkTrigger({x:10,z:0},()=>saves++)?.id==='b');assert(!c.checkTrigger({x:10,z:0},()=>saves++));assert(saves===1);});
  test('checkpoint invalid restore',()=>{const c=new CheckpointSystem([{id:'a',x:0,z:0,radius:1}],events);c.restore('invalid');assert(c.activeId==='a');});
  const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
  test('save zero round trip',()=>{const s=new SaveStore(memory());assert(s.saveCampaign({player:{x:0,y:0,z:0,yaw:0}}));const d=s.loadCampaign();assert(d.player.z===0&&d.player.yaw===0&&s.inspectCampaign().status==='valid');});
  test('save nonfinite fallback',()=>{const s=new SaveStore(memory());assert(s.saveCampaign({player:{z:NaN,yaw:Infinity}}));assert(Number.isFinite(s.loadCampaign().player.z)&&Number.isFinite(s.loadCampaign().player.yaw));});
  test('save clear isolated',()=>{const s=new SaveStore(memory());s.saveCampaign({});s.clearCampaign();assert(s.loadCampaign()===null);});
  test('save write failure',()=>{const s=new SaveStore({setItem(){throw Error('test');}});assert(!s.saveCampaign({})&&s.qa.writeFailures===1);});
  test('protocol invalid version',()=>assert(!new ProtocolValidator().validateIncoming({v:2,type:'state',seq:1,p:{}})));
  test('protocol duplicate event',()=>{const v=new ProtocolValidator(),p=v.encode('event',1,{name:'test'});assert(v.validateIncoming(p));assert(!v.validateIncoming(p));});
  test('protocol stale state',()=>{const v=new ProtocolValidator();assert(v.validateIncoming(v.encode('state',1000,{})));assert(!v.validateIncoming(v.encode('state',1,{})));});
  test('protocol malformed state does not advance sequence',()=>{const v=new ProtocolValidator();assert(!v.validateIncoming(v.encode('state',1000,null)));assert(v.validateIncoming(v.encode('state',1,{})));});
  test('event once',()=>{const e=new EventBus();let n=0;e.once('test',()=>n++);e.emit('test');e.emit('test');assert(n===1);});
  test('event unsubscribe',()=>{const e=new EventBus();let n=0;const off=e.on('test',()=>n++);off();e.emit('test');assert(n===0);});
  test('driver deterministic sequence',()=>{const d=new TestDriver();const samples=Array.from({length:7},()=>d.sample(1));assert(samples[0].moveY===0&&samples[1].moveY===1&&samples[4].moveX===1&&d.done);});
  test('driver reset and idle after finish',()=>{const d=new TestDriver();for(let i=0;i<7;i++)d.sample(1);assert(d.sample(1).done);d.reset();assert(!d.sample(1).done);});
  test('headroom clear nine probes',()=>{let n=0;assert(hasHeadroomClearance({castRay(){n++;return {hit:false};}},{x:0,y:0,z:0}));assert(n===9);});
  test('headroom perimeter obstruction',()=>{let n=0;assert(!hasHeadroomClearance({castRay(){return {hit:++n===5};}},{x:0,y:0,z:0}));});
  test('low passage prevents standing',()=>{const t=new TraversalSystem({castRay:()=>({hit:false})},events);t.registerLowPassage({minX:-1,maxX:1,minY:0,maxY:2,minZ:-1,maxZ:1});assert(!t.canStand({x:0,y:0,z:0}));assert(t.canStand({x:2,y:0,z:0}));});
  test('ledge rejects obstructed landing',()=>{const b={active:true,isLedge:true,minX:-2,maxX:2,minZ:0.5,maxZ:3,maxY:1.6};const p={x:0,y:0,z:0};assert(findValidatedLedge({staticBoxes:[b],castRay:()=>({hit:false})},p,0,1));assert(!findValidatedLedge({staticBoxes:[b],castRay:()=>({hit:true})},p,0,1));});
  test('camera retracts on obstruction',()=>assert(sweepCameraDistance({castRay:()=>({hit:true,distance:0.5})},{x:0,y:0,z:0},0,0,1,4)<0.5));
  test('camera recenters behind moving character after idle delay',()=>{
    const c=new CameraController(new THREE.PerspectiveCamera(),{castRay:()=>({hit:false})});
    c.yaw=1.1;c._timeSinceLook=1.7;
    c.update(1/60,{x:0,y:0,z:0},{playerYaw:Math.PI,movementSpeed:2});
    assert(c.yaw<1.1&&Math.abs(c.yaw)<1.1);
  });
  test('manual camera input pauses automatic recentering',()=>{
    const c=new CameraController(new THREE.PerspectiveCamera(),{castRay:()=>({hit:false})});
    c.yaw=0.8;c._timeSinceLook=1.8;c.applyLook(20,0);
    const manualYaw=c.yaw;
    c.update(1/60,{x:0,y:0,z:0},{playerYaw:Math.PI,movementSpeed:2});
    assert(c.yaw===manualYaw);
  });
  test('locked traversal prevents automatic camera recentering',()=>{
    const c=new CameraController(new THREE.PerspectiveCamera(),{castRay:()=>({hit:false})});
    c.yaw=0.8;c._timeSinceLook=2;
    c.update(1/60,{x:0,y:0,z:0},{playerYaw:Math.PI,movementSpeed:2,traversalMode:'rope'});
    assert(c.yaw===0.8);
  });
  test('adaptive recovery requires five fast samples',()=>{const q=new QualityManager('extreme');q.updateAdaptive(35);const low=q.adaptiveScale;for(let i=0;i<4;i++)q.updateAdaptive(16.7);assert(q.adaptiveScale===low);q.updateAdaptive(16.7);assert(q.adaptiveScale>low);});
  test('adaptive ignores invalid samples',()=>{const q=new QualityManager('extreme');q.updateAdaptive(Infinity);assert(q.adaptiveScale===1);});
  test('sector visibility hysteresis',()=>{const w=new WorldStreaming(),g={visible:true};w.registerSector('a',g,0,10);w.update(61);assert(!g.visible);w.update(53);assert(!g.visible);w.update(51);assert(g.visible);w.update(55);assert(g.visible);assert(w.transitions===2);});
  test('out of order or duplicate action never advances the chapter',()=>{
    const q=new QuestSystem(events);
    for(const [key] of route) {
      if(key!=='chapter1Complete')assert(!q.setFlag('chapter1Complete'));
      assert(q.setFlag(key));assert(!q.setFlag(key));
      const copy=new QuestSystem(events); copy.restore(q.serialize());
      assert(copy.next()===q.next());
    }
    assert(q.getCurrentObjectiveKey()==='obj.complete');
  });
  test('restore only coherent milestones',()=>{
    const q=new QuestSystem(events);
    q.restore({campLogRead:true,signalFound:false,bridgeLowered:true,chapter1Complete:true});
    assert(!q.flags.chapter1Complete&&!q.flags.bridgeLowered);
  });
  test('migrate a pre-rescue save past the bridge',()=>{
    const q=new QuestSystem(events);
    q.restore({campLogRead:true,riverCrossed:true,gorgeReached:true,counterweightTaken:true,bridgeLowered:true,shelterReached:true});
    assert(q.next()==='recordingFound');
  });
  test('all objectives have Slovak and English strings',()=>{
    for(const language of ['sk','en']) {
      const loc=new Localization(language);
      for(const [,name] of route)assert(loc.t('obj.'+name)!=='obj.'+name);
    }
  });
  test('checkpoint cannot move backwards after reload',()=>{
    const c=new CheckpointSystem([{id:'a',x:0,z:0,radius:1},{id:'b',requires:'evacuated',x:2,z:0,radius:1}],events);
    assert(!c.checkTrigger({x:2,z:0}));
    c.restore('b');assert(!c.checkTrigger({x:0,z:0})&&c.activeId==='b');
  });
  for(const [id,actions] of Object.entries({
    radio:[1,1,1,1,2,2,2], pump:[1,5,6,5,1,5,6], winch:[1,1,1,3,3], door:[0,1,2,3,3,3,4,7,8]
  }))test(id+' survives partial save, reset and solution',()=>{
    let v=initial[id];
    for(const action of actions) {
      assert(!solved(id,v));
      const updated=move(id,v,action);
      assert(updated);
      v=restoreMechanisms(JSON.parse(JSON.stringify({[id]:updated})))[id];
    }
    assert(solved(id,v));assert(!solved(id,move(id,v,'reset')));
    assert(move(id,v,90)===null);
  });
  test('reject invalid fluid levels and valve moves',()=>{
    assert(!move('pump',[8,0,0],5));
    assert(!move('pump',[8,0,0],0));
    for(const pump of [[8,1,2],[4,4,-1],[4,4],[4,0.5,3.5]])assert(restoreMechanisms({pump}).pump[0]===8);
  });
  test('connected channels cannot wrap between rows',()=>{
    assert(flow([1,1,0,0,0,0,0,0,0]).size===2);
    assert(!solved('door',initial.door));
  });
  return {total:results.length,passed:results.filter(x=>x.passed).length,results};
}
