module.exports=function bowChecks(){
  const {world,physics,player,tick,inputRouter,camCtrl}=runQA;
  const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
  const action=flags=>{
    inputRouter.sample=()=>({moveX:0,moveY:0,...flags});tick();
    inputRouter.sample=()=>({moveX:0,moveY:0});tick(2);
  };
  const fire=()=>action({slotAPressed:true});
  player.teleport(-41,1.12,-179,Math.PI);world.resetEscort();tick(12);
  const g=world.encounter.guards[0];
  physics.npcWorld.reset(g.actor,{x:-41,y:1.04,z:-185});
  if(!player.crouchIntent)action({crouchPressed:true});
  fire();assert(world.bow.aiming,'No aim');
  tick(60);assert(world.bow.draw===1,'Full draw not reached');
  action({slotBPressed:true});assert(world.bow.draw===0&&!world.bow.aiming&&world.progress.arrows===8,'Cancel spent arrow');
  fire();
  function aim(){
    const q=g.actor.pos;
    camCtrl.camera.position.set(-41,2,-177);
    camCtrl.camera.lookAt(q.x,q.y+.85,q.z);
  }
  aim();fire();
  assert(world.bow.draw===0&&world.bow.inFlight&&g.hp===2,'Damage applied before arrow arrived');
  tick(16);
  assert(g.hp===1&&g.defense.phase==='stagger'&&world.progress.arrows===7,'Guard did not stagger '+JSON.stringify([g.actor.pos,player.pos,g.defense,world.progress.arrows]));
  fire();assert(world.progress.arrows===7,'Cooldown ignored');
  tick(60);
  physics.addStaticBox({id:'arrow_wall',cx:-41,cy:2,cz:-182,hx:3,hy:2,hz:.2});
  const time=g.defense.remaining;
  aim();fire();
  tick(10);assert(g.hp===1&&!world.bow.inFlight&&g.defense.remaining<time&&world.progress.arrows===6,'Shot bypassed cover');
  physics.setStaticBoxActive('arrow_wall',false);
  action({slotBPressed:true});tick(250);
  assert(g.defense.phase!=='stagger','Guard failed to recover');
  world.resetEscort();tick(3);
  assert(g.hp===1,'Checkpoint lost first hit');
  physics.npcWorld.reset(g.actor,{x:-41,y:1.04,z:-185});
  fire();aim();fire();tick(45);
  assert(g.hp===0&&!g.actor.body&&world.progress.arrows===5,'Second impact did not disable guard');
  assert(!world.encounter.canDefend(g,player),'Disabled guard attacking');
  const ray=physics.castRay(-41,2,-179,0,0,-1,7,true);
  assert(!ray.hit,'Invisible guard collision after defeat');
  world.resetEscort();tick(5);
  assert(!g.actor.body&&!g.visual.root.visible,'Disabled guard returned at checkpoint');
  return {flight:true,disable:true,hit:true,cooldown:true,cover:true,recovery:true};
};
