// Fixed-step browser fixture after natural campaign route acceptance.
module.exports=async function defenseChecks(){
  const {physics,world,player,loop,inputRouter}=runQA;
  const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
  const tick=n=>{for(let i=0;i<n;i++)loop._onFixed(1/60,i/60);};
  player.teleport(-43,1.12,-174,Math.PI);world.resetEscort();tick(2);
  const g=world.encounter.guards[0];
  physics.npcWorld.reset(g.actor,{x:-41,y:1.04,z:-184});
  g.actor.yaw=Math.PI/2;g.mind.reset();g.defense.reset();g.planTime=0;
  player.teleport(-39.5,1.05,-184,Math.PI);
  inputRouter.sample=()=>({moveX:0,moveY:0});
  let hp=player.health;
  for(let i=0;i<240&&g.defense.phase!=='windup';i++)tick(1);
  assert(g.defense.phase==='windup'&&player.health===hp,'No readable windup');
  tick(1);
  const slots=VELMORA_DEBUG.getState().gameplayQA.context;
  assert(slots[0]?.targetId==='mill_defend_0'&&slots[1]?.kind==='jump','Defense must use existing contextual slot '+JSON.stringify(slots));
  inputRouter.sample=()=>({moveX:0,moveY:0,slotAPressed:true});tick(1);
  inputRouter.sample=()=>({moveX:0,moveY:0});tick(70);
  assert(g.defense.phase==='stagger'&&player.health===hp,'Context defense failed');
  player.damage(100,'qa_checkpoint');tick(220);
  const cp=world.checkpoints.find(c=>c.id===(world.progress.graph.completed.has('chapter_complete')?'chapter_exit':world.progress.graph.completed.has('bridge_crossing')?'bridge_exit':world.progress.graph.completed.get('ridge_crossing')==='ridge'?'ridge_top':world.progress.graph.completed.has('ridge_crossing')?'quarry_floor':'mill'));
  assert(!player.downed&&player.health===100&&Math.hypot(player.pos.x-cp.x,player.pos.z-cp.z)<1,'Checkpoint respawn failed');
  assert(g.defense.phase==='ready'&&world.progress.graph.completed.has('sawmill_evidence'),'Attack state/evidence not restored coherently');
  return {contextDefense:true,manualJumpSlot:true,respawn:true};
};
