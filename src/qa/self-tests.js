import { TestDriver } from './test-driver.js';
import { SaveStore } from '../save/store.js?v=025qa14';
import { ProtocolValidator } from '../net/protocol.js?v=025qa14';
import { EventBus } from '../core/events.js';
import { QuestSystem } from '../game/quests.js';
import { InventorySystem } from '../game/inventory.js';
import { CheckpointSystem } from '../game/checkpoints.js';

export function runSelfTests(){
  const results=[];
  const events={emit(){}};
  const assert=(ok)=>{if(!ok)throw new Error('Assertion failed');};
  const test=(name,fn)=>{try{fn();results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:String(e.message)});}};
  test('quest initial objective',()=>assert(new QuestSystem(events).getCurrentObjectiveKey()==='obj.reach_camp_log'));
  test('quest progression',()=>{const q=new QuestSystem(events);q.setFlag('campLogRead');assert(q.getCurrentObjectiveKey()==='obj.cross_river');q.setFlag('riverCrossed');assert(q.getCurrentObjectiveKey()==='obj.reach_gorge');});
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
  return {total:results.length,passed:results.filter(x=>x.passed).length,results};
}
