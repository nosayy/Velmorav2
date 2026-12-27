// Independent physics/perception fixture, invoked only after campaign route and save checks.
module.exports=async function npcChecks(){
  const {physics,player,world,loop,inputRouter}=runQA;
  const {NpcWorld}=await import('/src/physics/npc-world.js');
  const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
  const system=new NpcWorld(physics);
  const a=system.spawn('qa_npc',{x:30,y:-3.95,z:-120});
  const wall=physics.addStaticBox({id:'qa_npc_wall',cx:30,cy:-3,cz:-117,hx:2,hy:1,hz:.2});
  const savedPlayer={...player.pos};
  for(let i=0;i<240;i++)system.step(a,1/60,{x:30,z:-114},1.7);
  assert(a.pos.z<-117.5&&a.pos.z>-118,'NPC must stop at wall '+JSON.stringify(a.pos));
  assert(Math.hypot(player.pos.x-savedPlayer.x,player.pos.z-savedPlayer.z)<.001,'NPC step changed protagonist');
  physics.setStaticBoxActive(wall.id,false);
  for(let i=0;i<240;i++)system.step(a,1/60,{x:30,z:-114},1.7);
  assert(a.pos.z>-114.1&&a.grounded,'NPC cannot resume after obstruction');
  // The actual player query must collide with the NPC inner body.
  player.teleport(30,-3.95,-111.5,Math.PI);
  inputRouter.sample=()=>({moveX:0,moveY:1,sprint:true});
  let minDistance=Infinity;
  for(let i=0;i<100;i++){
    loop._onFixed(1/60,i/60);
    minDistance=Math.min(minDistance,Math.hypot(player.pos.x-a.pos.x,player.pos.z-a.pos.z));
  }
  assert(minDistance>.64&&(player.pos.z>-113.45||Math.abs(player.pos.x-a.pos.x)>.64),'Player penetrated NPC '+minDistance);
  system.dispose();
  world.resetEscort();
  const g=world.encounter.guards[0],p=g.actor.pos;
  player.teleport(p.x+5,p.y+.04,p.z,Math.PI);
  inputRouter.sample=()=>({moveX:0,moveY:0});
  const screen=physics.addStaticBox({id:'qa_sight_screen',cx:p.x+2.5,cy:p.y+1.5,cz:p.z,hx:.12,hy:1.6,hz:2.5});
  for(let i=0;i<45;i++)loop._onFixed(1/60,i/60);
  assert(g.mind.state!=='chase','Guard saw through wall');
  physics.setStaticBoxActive(screen.id,false);
  for(let i=0;i<85;i++)loop._onFixed(1/60,i/60);
  assert(g.mind.state==='chase','Guard did not detect visible character: '+g.mind.state);
  // Leaving the encounter bounds must end a chase and expire the last-known position.
  player.teleport(-43,1.12,-172,Math.PI);
  for(let i=0;i<400;i++)loop._onFixed(1/60,i/60);
  assert(g.mind.state==='patrol','Guard did not return to patrol: '+g.mind.state);
  return {npcWall:true,playerCollision:true,detection:true,occlusion:true,recovery:true};
};
