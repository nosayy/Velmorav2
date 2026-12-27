import {targets,move,solved,restoreMechanisms} from './mechanisms.js';
import {createInstruments} from '../ui/instruments.js';

const steps={anchor:'lineSecured',memo:'campLogRead',release:'evacuated',weight:'counterweightTaken',audio:'recordingFound',exit:'chapter1Complete'};
const messages={
  campLogRead:['Dr. Elena Ward','memo'], signalFound:['T-2','sos'],
  pumpBalanced:['T-2','line'],lineSecured:['T-2','release'], evacuated:['T-2','safe'],
  riverCrossed:['Adam Kováč','log'], gorgeReached:['Adam Kováč','bridge_hint'],
  counterweightTaken:['Adam Kováč','winch'],bridgeLowered:['Mara Voss','deck'],
  shelterReached:['Mara Voss','shelter_found'], recordingFound:['Dr. Elena Ward','ward_001'],
  passageOpen:['T-2','answer']
};
const notes={campLogRead:'ward_memo',signalFound:'sos',evacuated:'rescue',recordingFound:'ward_audio'};

export function createExpedition({quests,inventory,world,player,interactions,story,loc,transport,replication,
  checkpoints,audio,camCtrl,save,freeze,finish,toast}) {
  const q=quests.flags;
  let panels=restoreMechanisms(),revision=0;
  const guest=()=>transport.connected&&!transport.isHost;
  const panel=createInstruments(loc,act,()=>freeze(false));
  const note=key=>inventory.addClue('clue_'+key,'clue.'+key+'.title','clue.'+key+'.text');
  function reconcile() {
    for(const [key,name] of Object.entries(notes)) if(q[key])note(name);
    if(world.state.clue2Read) note('water_marks');
    if(world.state.recorderRead) note('recorder');
    if(q.lineSecured && !q.evacuated) inventory.items.delete('rope');
    else if(!inventory.hasItem('rope')) inventory.addItem('rope','equipment','item.rope');
    if(q.counterweightTaken&&!q.bridgeLowered) {
      if(!inventory.hasItem('counterweight')) inventory.addItem('counterweight','equipment','item.counterweight');
    } else inventory.items.delete('counterweight');
  }
  function announce(key) {
    if(messages[key]) {
      story.skipOpening();
      const [speaker,line]=messages[key];
      story.playLine(key,speaker,'dlg.'+line,5.5,true);
    }
    if(['bridgeLowered','passageOpen','evacuated'].includes(key)) {
      audio.playWoodCreak();
      camCtrl.addShake(0.2);
    } else if(notes[key]||key==='counterweightTaken') audio.playClueCue();
    if(key==='chapter1Complete') finish();
  }
  function snapshot() {
    if(transport.connected && transport.isHost) transport.sendSnapshot({
      questFlags:quests.serialize(),panels,revision,recorder:world.state.recorderRead,marks:world.state.clue2Read,checkpointId:checkpoints.activeId
    });
  }
  function commit(key) {
    if(key&&!quests.setFlag(key))return;
    revision++;
    reconcile();
    world.syncVisualState();
    if(panel.current && q[targets[panel.current]]) panel.close();
    if(key) announce(key);
    save();
    snapshot();
  }
  function act(id,command,remote=false) {
    const item=interactions.interactables.find(it=>it.id===id);
    const pos=remote?replication.remoteTarget:player.pos;
    if(!item||!item.isAvailable()||!pos||(remote?pos.downed:player.downed))return;
    if(Math.hypot(pos.x-item.pos.x,pos.y-item.pos.y,pos.z-item.pos.z)>item.radius+(remote?0.65:0.01))return;
    if(Object.hasOwn(targets,id)&&command===undefined) {
      if(!remote){freeze(true);panel.open(id,panels[id]);}
      return;
    }
    if(id==='exit'&&!world.doorReady){toast(loc.t('hud.opening'));return;}
    if(id==='weak_anchor'){toast(loc.t('hud.weak'));return;}
    if(guest()){transport.sendEvent('operate',{id,command,revision});return;}
    if(id==='marks'||id==='recorder'){
      if(id==='marks')world.state.clue2Read=true;
      else world.state.recorderRead=true;
      story.playLine(id,'T-2',id==='marks'?'dlg.cache':'dlg.recorder',5.5,true);
      audio.playClueCue();
      toast(loc.t('hud.clue_added'));
      commit();
    } else if(Object.hasOwn(targets,id)) {
      const v=move(id,panels[id],command);
      if(!v)return;
      panels[id]=v;
      panel.refresh(id,v);
      commit(solved(id,v)?targets[id]:undefined);
    } else if(Object.hasOwn(steps,id)) commit(steps[id]);
  }
  function restore(data={}) {
    panels=restoreMechanisms(data.panels);
    revision=0;
    world.state.clue2Read=data.clue2Read===true;
    world.state.recorderRead=data.recorderRead===true;
    reconcile();
    world.syncVisualState(true);
  }
  function receive(data) {
    if(!guest()||!Number.isSafeInteger(data?.revision)||data.revision<revision||!data.questFlags)return;
    const before=quests.next();
    const first=revision===0;
    revision=data.revision;
    panels=restoreMechanisms(data.panels);
    world.state.clue2Read=data.marks===true;
    world.state.recorderRead=data.recorder===true;
    quests.restore(data.questFlags);
    reconcile();
    checkpoints.restore(data.checkpointId);
    world.syncVisualState(first&&q.ridgeReached);
    if(panel.current) {
      if(q[targets[panel.current]])panel.close();
      else panel.refresh(panel.current,panels[panel.current]);
    }
    if(before&&q[before])announce(q.chapter1Complete?'chapter1Complete':before);
  }
  function update(dt) {
    world.simulate(dt,player.pos);
    if(guest())return;
    const next=quests.next();
    for(const p of [player,replication.remoteTarget]) {
      if(!p||p.downed||!p.grounded)continue;
      const {x,y,z}=p.pos||p;
      if(Math.abs(x)>11||y< -2)continue;
      if(next==='riverCrossed'&&z<=-29&&z>=-39)commit(next);
      else if(next==='gorgeReached'&&z<=-46&&z>=-54)commit(next);
      else if(next==='ridgeReached'&&world.state.bridgeAnim>=1&&Math.abs(x)<4&&z<=-70&&z>=-76)commit(next);
      else if(next==='shelterReached'&&Math.abs(x)<2.9&&z<=-93&&z>=-101)commit(next);
      else continue;
      break;
    }
    if(!player.downed&&player.grounded)checkpoints.checkTrigger(player.pos,()=>{if(save()===false)return false;snapshot();return true;},q,dt);
  }
  return {act,update,restore,receive,snapshot,get panels(){return panels;},
    request(data){
      if(!transport.connected||!transport.isHost)return;
      const old=revision;
      if(data?.revision===old)act(data.id,data.command,true);
      if(revision===old)snapshot();
    }};
}
