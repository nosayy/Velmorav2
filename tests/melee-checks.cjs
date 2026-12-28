module.exports=function meleeChecks(){
  const {world,physics,player,tick,inputRouter,camCtrl}=runQA;
  const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
  const [g,partner]=world.encounter.guards;
  const input=(flags={},n=1)=>{inputRouter.sample=()=>({moveX:0,moveY:0,...flags});tick(n);};
  const context=()=>VELMORA_DEBUG.getState().gameplayQA.context;
  function approach(){
    world.resetEscort();camCtrl.yaw=0;
    player.teleport(-39.5,1.05,-184,-Math.PI/2);
    physics.npcWorld.reset(g.actor,{x:-41,y:1.04,z:-184});
    g.actor.yaw=Math.PI/2;
    physics.npcWorld.reset(partner.actor,{x:-49,y:1.04,z:-194});
    partner.actor.yaw=Math.PI;
    for(let i=0;i<180&&g.defense.phase!=='windup';i++)input();
    input();assert(g.defense.phase==='windup','no attack warning');
  }
  approach();
  assert(partner.mind.state==='investigate','partner ignored alert '+partner.mind.state);
  const x=player.pos.x,hp=player.health;
  input({moveX:1,slotAPressed:true});
  assert(context()[0].kind==='dodge','missing dodge '+JSON.stringify(context()));
  input({},58);
  assert(player.pos.x>x+1&&player.health===hp&&g.defense.phase==='recovery','failed physical dodge '+JSON.stringify([player.pos,g.defense,player.health]));
  approach();input({slotAPressed:true});input({},3);
  assert(context()[0].kind==='strike'&&context()[1].kind==='jump','counter prompt '+JSON.stringify([context(),player.yaw,player.pos,g.actor.pos]));
  input({slotAPressed:true});
  physics.addStaticBox({id:'counter_screen',cx:(player.pos.x+g.actor.pos.x)/2,cy:2,cz:-184,hx:.07,hy:1.3,hz:1});
  input({},52);assert(g.hp===2,'strike passed through cover');
  physics.setStaticBoxActive('counter_screen',false);
  input({},2);input({slotAPressed:true});input({},14);
  assert(g.hp===1&&world.progress.arrows===null,'unarmed strike failed '+JSON.stringify([context(),g.hp]));
  input({},40);input({slotAPressed:true});input({},16);
  assert(g.hp===0&&!g.actor.body,'counter failed to incapacitate');
  return {dodge:true,alert:true,cover:true,unarmed:true};
};
