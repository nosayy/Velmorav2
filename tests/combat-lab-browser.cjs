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
  await page.waitForFunction(()=>window.__velmoraCombatLab?.rig?.availableClips?.length>0);
  let qa=await page.evaluate(()=>({
    hero:window.__velmoraCombatLab.hero,
    clips:window.__velmoraCombatLab.rig.availableClips,
    bones:Object.keys(window.__velmoraCombatLab.rig.bones).length,
    modelChildren:window.__velmoraCombatLab.rig.model.children.length
  }));
  assert.equal(qa.hero,'mara');
  assert(qa.clips.includes('idle'),'Mara production rig has idle animation');
  assert(qa.bones>30,'Mara production rig has a skinned bone hierarchy');
  await page.locator('#aim').dispatchEvent('pointerdown',{pointerId:11,button:0});
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.bowDraw>=0.89,{timeout:15000});
  await page.locator('#fire').dispatchEvent('pointerdown',{pointerId:12,button:0});
  await pointer('pointerup',12);
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.enemy.health < 60,{timeout:10000});
  qa=await page.evaluate(()=>({
    arrows:window.__velmoraCombatLab.state.arrows,
    enemy:window.__velmoraCombatLab.state.enemy.health,
    projectiles:window.__velmoraCombatLab.state.projectiles.length
  }));
  assert.equal(qa.arrows,11,'Mara fires one real combat-state arrow');
  assert.equal(qa.enemy,30,'projectile impact damages the enemy');
  assert.equal(qa.projectiles,0,'projectile is removed after impact');
  await pointer('pointerup',11);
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
  await page.evaluate(()=>{
    const zone=document.querySelector('#combat-move-zone');
    const r=zone.getBoundingClientRect();
    const x=r.left+r.width/2,y=r.top+r.height/2;
    zone.dispatchEvent(new PointerEvent('pointerdown',{pointerId:31,button:0,clientX:x,clientY:y,bubbles:true}));
    window.dispatchEvent(new PointerEvent('pointermove',{pointerId:31,button:0,clientX:x,clientY:y-100,bubbles:true}));
  });
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.playerDistance<=2.4,{timeout:10000});
  await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup',{pointerId:31,button:0,bubbles:true})));
  await page.locator('#light').dispatchEvent('pointerdown',{pointerId:21,button:0});
  await pointer('pointerup',21);
  await page.waitForTimeout(500);
  await page.locator('#heavy').dispatchEvent('pointerdown',{pointerId:22,button:0});
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.heavyCharging,{timeout:5000});
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.heavyCharge>=1.09,{timeout:10000});
  qa=await page.evaluate(()=>({
    charging:window.__velmoraCombatLab.state.heavyCharging,
    charge:window.__velmoraCombatLab.state.heavyCharge,
    stamina:window.__velmoraCombatLab.state.stamina
  }));
  assert.equal(qa.charging,true,'Adam heavy attack remains charged before release');
  assert(qa.charge>=1.09,'Adam heavy attack reaches full charge');
  await pointer('pointerup',22);
  await page.waitForFunction(()=>window.__velmoraCombatLab.state.enemy.health<46,{timeout:5000});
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
