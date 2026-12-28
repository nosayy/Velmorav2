// Run inside a fresh station page after the unmodified checkpoint round trip.
// Only this stress fixture resets the character to individual approach points.
module.exports=function traversalChecks(){
  const {physics,player,traversal,camCtrl,inputRouter,loop}=runQA;
  const check=(ok,message)=>{if(!ok)throw Error(message+' '+JSON.stringify(player.pos));};
  const ledge=physics.staticBoxes.find(b=>b.id==='forest_rock_ledge');
  const step=physics.staticBoxes.find(b=>b.id==='forest_rock_step');
  const top=ledge.maxY;
  let time=0;
  function tick(intent={}){
    inputRouter.sample=()=>({moveX:0,moveY:0,...intent});
    loop._onFixed(1/60,time+=1/60);
    const p=player.pos,q=physics.getCharacterPosition({});
    check(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<.001,'Jolt diverged');
  }
  const shelf=physics.staticBoxes.find(b=>b.id==='station_service_ledge');
  function reset(obstacle=ledge){
    if(obstacle===ledge)player.teleport(-52,step.maxY+.02,-73.65,Math.PI);
    else player.teleport(46,-3.98,-126.44,Math.PI);
    for(let i=0;i<12;i++)tick();
    check(player.grounded,'Unstable start');
  }
  function jump(){
    reset();
    for(let i=0;i<26;i++)tick({moveY:1,jumpPressed:i===0});
  }
  let repeats=0;
  const interp={};
  for(const obstacle of [ledge,shelf])for(const hz of [30,60,120]){
    for(let n=0;n<10;n++){
      reset(obstacle);
      let frame=0,steps=0,grabbed=false,climbed=false;
      while(steps<90){
        frame++;
        while(steps<Math.floor(frame*60/hz)){
          tick({moveY:steps<22?1:0,jumpPressed:steps===0||steps===27});
          steps++;
          grabbed ||= traversal.mode==='ledge';
          climbed ||= traversal.mode==='mantle';
          const p=player.pos;
          if(p.y<obstacle.maxY-.001)check(p.z>=obstacle.maxZ+.35,'Entered rock');
        }
        player.getInterpolated(frame*60/hz-steps,interp);
        camCtrl.update(1/hz,interp);
        check(Number.isFinite(camCtrl.camera.position.z),'Invalid camera');
      }
      check(grabbed&&climbed&&player.grounded&&Math.abs(player.pos.y-obstacle.maxY)<.02,'Landing failed at '+hz);
      repeats++;
    }
  }
  jump();tick({slotBPressed:true});
  for(let i=0;i<45;i++){tick();check(traversal.mode==='normal','Release immediately re-grabbed');}
  check(player.grounded,'Drop did not land');
  // A thin beam beside the centreline clips the capsule during the lift only.
  const beam=physics.addStaticBox({id:'qa_beam',cx:-51.71,cy:top+1.15,cz:-74.11,hx:.06,hy:.06,hz:.1});
  jump();
  check(traversal.mode==='normal','Obstructed grip');
  physics.setStaticBoxActive(beam.id,false);
  jump();check(traversal.mode==='ledge','Missing grip');
  physics.setStaticBoxActive(beam.id,true);
  tick({jumpPressed:true});
  check(traversal.mode==='ledge','Started into obstruction');
  physics.setStaticBoxActive(beam.id,false);
  tick({jumpPressed:true});check(traversal.mode==='mantle','Retry failed');
  physics.setStaticBoxActive(beam.id,true);
  for(let i=0;i<60;i++){
    tick();
    check(player.pos.y<top,'Passed through a moving obstacle');
  }
  physics.setStaticBoxActive(beam.id,false);
  jump();tick({jumpPressed:true});
  physics.setStaticBoxActive(ledge.id,false);
  tick();check(traversal.mode==='normal','Climbed removed support');
  physics.setStaticBoxActive(ledge.id,true);
  player.teleport(-9,-3.6,-48,Math.PI);
  for(let i=0;i<20;i++)tick();
  const rig=runQA.rig;
  let minToe=Infinity,maxToe=-Infinity,minKnee=Infinity,maxHead=0,steps=0;
  for(let i=0;i<370;i++){
    tick({moveY:1,crouchPressed:i===0});
    rig.root.position.copy(player.pos);
    rig.root.rotation.y=player.yaw;
    rig.update(1/60,{horizontalSpeed:player.getHorizontalSpeed(),grounded:player.grounded,crouching:player.crouching});
    if(i<65||!player.grounded)continue;
    rig.root.updateMatrixWorld(true);
    const y=name=>rig.bones['Bip01_'+name].matrixWorld.elements[13]-player.pos.y;
    maxHead=Math.max(maxHead,y('Head'));
    for(const side of ['L_','R_']){
      minKnee=Math.min(minKnee,y(side+'Calf'));
      minToe=Math.min(minToe,y(side+'Toe0'));
      maxToe=Math.max(maxToe,y(side+'Toe0'));
    }
    steps++;
  }
  const gait={minToe,maxToe,minKnee,maxHead,steps};
  check(steps>240&&minToe>-.025&&maxToe>.06&&minKnee>.045&&maxHead<1.09,'Crouch gait '+JSON.stringify(gait));
  check(player.pos.z<-53&&player.crouching,'Manual stealth lost on exit');
  tick({crouchPressed:true});
  check(!player.crouching,'Cannot stand after stealth');
  const pivot={x:0,y:8,z:0};
  physics.addStaticBox({id:'qa_camera',cx:.21,cy:8,cz:2,hx:.06,hy:.2,hz:.15});
  check(!physics.castRay(0,8,0,0,0,1,4).hit,'Camera fixture blocks centre ray');
  const distance=physics.sweeps.camera(pivot,0,0,1,4);
  check(distance>1&&distance<1.85,'Sphere missed offset camera obstacle');
  physics.addStaticBox({id:'qa_low_camera',cx:0,cy:8.35,cz:0,hx:1,hy:.1,hz:1});
  camCtrl.snapBehind({x:0,y:7,z:0});
  check(camCtrl._pivot.y<=8.011,'Snap pivot entered low beam');
  camCtrl.update(1/60,{x:0,y:7,z:0},{crouching:true});
  check(camCtrl._pivot.y<=8.011,'Crouch pivot entered low beam');
  physics.setStaticBoxActive('qa_low_camera',false);
  return {repeats,distance,gait};
};
