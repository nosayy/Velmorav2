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
  return {total:results.length,passed:results.filter(x=>x.passed).length,results};
}
