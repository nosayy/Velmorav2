const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1152,height:648},hasTouch:true});
  page.setDefaultTimeout(90000);
  const errors=[];
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
  page.on('pageerror',err=>{errors.push(err.stack||err.message);console.error(err.stack||err.message);});
  if(process.env.VELMORA_TEST_DEPS)await page.route('https://cdn.jsdelivr.net/npm/**',r=>{
   const f=new URL(r.request().url()).pathname.replace(/^\/npm\//,'').replace(/@[0-9.]+\//,'/');
   assert.match(f,/^(three|jolt-physics)\/[\w./-]+$/);
   return r.fulfill({path:path.join(process.env.VELMORA_TEST_DEPS,f),contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}});
  });
  const base=process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/';
  const pointer=(type,id)=>page.evaluate(({type,id})=>window.dispatchEvent(
    new PointerEvent(type,{pointerId:id,button:0,bubbles:true})
  ),{type,id});
  await page.goto(base+'combat-lab.html?hero=mara');
  await page.waitForFunction(()=>window.__velmoraCombatLab?.rig?.availableClips?.length>0 &&
    window.__velmoraCombatLab?.weapon?.name==='Mara_Wooden_Bow');
  let qa=await page.evaluate(()=>{
    const lab=window.__velmoraCombatLab;
    return {
      hero:lab.hero,
      clips:lab.rig.availableClips,
      bones:Object.keys(lab.rig.bones).length,
      modelChildren:lab.rig.model.children.length,
      bowName:lab.weapon.name,
      staveMorph:lab.bowMeshes.stave?.morphTargetDictionary?.Draw,
      stringMorph:lab.bowMeshes.string?.morphTargetDictionary?.Draw,
      attached:lab.rig.bones.Bip01_L_Hand?.children.includes(lab.weapon)
    };
  });
  assert.equal(qa.hero,'mara');
  assert(qa.clips.includes('idle'),'Mara production rig has idle animation');
  assert(qa.bones>30,'Mara production rig has a skinned bone hierarchy');
  assert.equal(qa.bowName,'Mara_Wooden_Bow','Mara uses the generated Blender bow asset');
  assert.notEqual(qa.staveMorph,undefined,'Bow stave exports a Draw morph target');
  assert.notEqual(qa.stringMorph,undefined,'Bow string exports a Draw morph target');
  assert.equal(qa.attached,true,'Bow is attached to Mara left hand');
  const aimBox=await page.locator('#aim').boundingBox();
  await page.mouse.move(aimBox.x+aimBox.width/2,aimBox.y+aimBox.height/2);
  await page.mouse.down();
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.bowDraw>=0.89 &&
    window.__velmoraCombatLab.bowState==='Bow_Hold',null,{timeout:15000});
  await page.waitForFunction(()=>window.__velmoraCombatLab.aimCamera?.blend>.9,null,{timeout:5000});
  const aimCamera=await page.evaluate(()=>window.__velmoraCombatLab.aimCamera);
  assert(aimCamera.distance<6,'Mara aim camera moves into an over-shoulder view');
  qa=await page.evaluate(()=>{
    const lab=window.__velmoraCombatLab;
    return {
      state:lab.bowState,
      draw:lab.bowDraw,
      stave:lab.bowMeshes.stave.morphTargetInfluences[lab.bowMeshes.stave.morphTargetDictionary.Draw],
      string:lab.bowMeshes.string.morphTargetInfluences[lab.bowMeshes.string.morphTargetDictionary.Draw],
      handError:lab.bowHandError,
      leftHandError:lab.bowLeftHandError,
      leftTarget:lab.bowLeftTarget,
      leftHandPosition:lab.bowLeftHandPosition,
      rightTarget:lab.bowRightTarget,
      rightHandPosition:lab.bowRightHandPosition
    };
  });
  qa.bowAsset=await page.evaluate(()=>window.__velmoraCombatLab.getBowQA());
  console.log('Mara bow draw diagnostic:',JSON.stringify(qa));
  assert.equal(qa.state,'Bow_Hold','Bow transitions from draw into hold');
  assert.equal(qa.bowAsset.visible,true,'Mara bow asset is visible');
  assert(qa.bowAsset.boundsSize[1]>1.5,'Mara bow remains life-sized under the character rig scale');
  assert(qa.bowAsset.staveColor[0]>qa.bowAsset.staveColor[1] &&
    qa.bowAsset.staveColor[1]>qa.bowAsset.staveColor[2] &&
    qa.bowAsset.staveColor[0]<.6,'Mara bow exports a walnut-brown material, not default white');
  assert(qa.stave>.95&&qa.string>.95,'Stave and string morphs reach full draw together');
  assert.equal(await page.evaluate(()=>window.__velmoraCombatLab.nockedArrowVisible),true,
    'An arrow is nocked during the hold pose');
  const arrowAxis=qa.bowAsset.nockedArrowAxisLocal;
  assert(Math.abs(arrowAxis[0])<.001&&Math.abs(arrowAxis[1])<.001&&arrowAxis[2]>.999,
    'Nocked arrow points along the bow firing axis (+Z), perpendicular to the bow plane');
  assert(Number.isFinite(qa.handError),'Right hand IK tracks the drawn string');
  assert(qa.handError<.08,'Right hand reaches the drawn string within 8 cm');
  await page.screenshot({path:(process.env.CAPTURE_DIR||'/tmp')+'/Combat-Lab-Mara-Aim.png'});
  // Keep the pointer centered for this trajectory assertion. Drag-to-aim is
  // covered by the dedicated touch adapter checks; moving here intentionally
  // changes the camera ray and would correctly move the shot off the target.
  await page.mouse.up();
  await page.waitForFunction(()=>window.__velmoraCombatLab.lastArrowShot!==undefined,null,{timeout:5000});
  const shot=await page.evaluate(()=>window.__velmoraCombatLab.lastArrowShot);
  assert.equal(shot.hit,true,'Arrow trajectory follows the aim ray and hits the centered target');
  await page.waitForFunction(()=>window.__velmoraCombatLab.bowState==='Bow_Release',null,{timeout:5000});
  assert.equal(await page.evaluate(()=>window.__velmoraCombatLab.nockedArrowVisible),false,
    'Nocked arrow leaves the bow when the projectile is released');
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.enemy.health < 60,null,{timeout:10000});
  qa=await page.evaluate(()=>({
    arrows:window.__velmoraCombatLab.state.arrows,
    enemy:window.__velmoraCombatLab.state.enemy.health,
    projectiles:window.__velmoraCombatLab.state.projectiles.length
  }));
  assert.equal(qa.arrows,11,'Mara fires one real combat-state arrow');
  assert.equal(qa.enemy,30,'projectile impact damages the enemy');
  assert.equal(qa.projectiles,0,'projectile is removed after impact');
  await page.waitForFunction(()=>window.__velmoraCombatLab.bowState==='Bow_Idle',null,{timeout:5000});
  qa=await page.evaluate(()=>{
    const lab=window.__velmoraCombatLab;
    return {
      state:lab.bowState,
      stave:lab.bowMeshes.stave.morphTargetInfluences[lab.bowMeshes.stave.morphTargetDictionary.Draw],
      string:lab.bowMeshes.string.morphTargetInfluences[lab.bowMeshes.string.morphTargetDictionary.Draw]
    };
  });
  assert.equal(qa.state,'Bow_Idle','Bow returns to idle after release');
  assert(qa.stave<.02&&qa.string<.02,'Bow and string return to neutral after release');
  await page.screenshot({path:(process.env.CAPTURE_DIR||'/tmp')+'/Combat-Lab-Mara.png'});

  await page.goto(base+'combat-lab.html?hero=adam');
  await page.waitForFunction(()=>window.__velmoraCombatLab?.rig?.availableClips?.length>0);
  qa=await page.evaluate(()=>({
    hero:window.__velmoraCombatLab.hero,
    clips:window.__velmoraCombatLab.rig.availableClips,
    bones:Object.keys(window.__velmoraCombatLab.rig.bones).length
  }));
  assert.equal(qa.hero,'adam');
  assert(qa.clips.includes('idle'),'Adam production rig has idle animation');
  assert(qa.bones>30,'Adam production rig has a skinned bone hierarchy');
  // Move Adam into melee range with the on-screen virtual joystick.
  const moveBox=await page.locator('#combat-move-zone').boundingBox();
  const moveX=moveBox.x+moveBox.width/2, moveY=moveBox.y+moveBox.height/2;
  await page.mouse.move(moveX,moveY);
  await page.mouse.down();
  await page.mouse.move(moveX,moveY-100,{steps:8});
  await page.waitForTimeout(1200);
  qa=await page.evaluate(()=>window.__velmoraCombatLab.getMovementQA());
  console.log('Adam joystick diagnostic:',JSON.stringify(qa));
  assert.equal(qa.inputEnabled,true,'Adam combat input is enabled');
  assert(qa.moveY<-.8,'Adam joystick sends forward movement');
  assert(qa.playerDistance<=2.4,'Adam reaches melee range with the virtual joystick');
  await page.mouse.up();
  const lightBox=await page.locator('#light').boundingBox();
  await page.mouse.click(lightBox.x+lightBox.width/2,lightBox.y+lightBox.height/2);
  await page.waitForTimeout(500);
  const heavyBox=await page.locator('#heavy').boundingBox();
  await page.mouse.move(heavyBox.x+heavyBox.width/2,heavyBox.y+heavyBox.height/2);
  await page.mouse.down();
  await page.waitForTimeout(100);
  qa=await page.evaluate(()=>{
    const lab=window.__velmoraCombatLab;
    return {
      heavyCharging:lab.state.heavyCharging,
      heavyCharge:lab.state.heavyCharge,
      stamina:lab.state.stamina,
      attackCooldown:lab.state.attackCooldown,
      downed:lab.state.downed,
      defeated:lab.state.defeated,
      enemyHealth:lab.state.enemy.health,
      playerDistance:lab.state.playerDistance,
      actionPointers:lab.getMovementQA().actionPointers,
      heavyButtonAction:lab.getMovementQA().heavyButtonAction
    };
  });
  console.log('Adam heavy-start diagnostic:',JSON.stringify(qa));
  assert.equal(qa.heavyCharging,true,'Adam heavy attack starts after joystick approach');
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.heavyCharge>=1.09,null,{timeout:10000});
  qa=await page.evaluate(()=>({
    charging:window.__velmoraCombatLab.state.heavyCharging,
    charge:window.__velmoraCombatLab.state.heavyCharge,
    stamina:window.__velmoraCombatLab.state.stamina
  }));
  assert.equal(qa.charging,true,'Adam heavy attack remains charged before release');
  assert(qa.charge>=1.09,'Adam heavy attack reaches full charge');
  await page.mouse.up();
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.enemy.health<46,null,{timeout:5000});
  qa=await page.evaluate(()=>({
    enemy:window.__velmoraCombatLab.state.enemy.health,
    stamina:window.__velmoraCombatLab.state.stamina
  }));
  assert.equal(qa.enemy,4,'Adam light plus fully charged heavy attack deals distinct damage');
  assert(qa.stamina<100,'Adam attacks consume stamina');
  await page.screenshot({path:(process.env.CAPTURE_DIR||'/tmp')+'/Combat-Lab-Adam.png'});
  assert.deepEqual(errors,[]);
  console.log('Combat lab browser checks passed for Mara and Adam production rigs.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
