const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1152,height:648},hasTouch:true});
  page.setDefaultTimeout(90000);
  const errors=[];
  await page.route('**/src/temple/main.js*',async route=>{
   const response=await route.fetch();
   const body=(await response.text()).replace('renderer.setAnimationLoop(frame);','window.frameForTest=frame;window.walkForTest=()=>{ for(let i=0;i<1700&&game.info().z>1.3;i++)game.advance(1/60);return game.info(); };');
   await route.fulfill({response,body});
  });
  async function advance(now){await page.evaluate(now=>window.frameForTest(now),now);}
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
  if(process.env.VELMORA_TEST_DEPS)await page.route('https://cdn.jsdelivr.net/npm/**',r=>{
   const f=new URL(r.request().url()).pathname.replace(/^\/npm\//,'').replace(/@[0-9.]+\//,'/');
   assert.match(f,/^(three|jolt-physics)\/[\w./-]+$/);
   return r.fulfill({path:path.join(process.env.VELMORA_TEST_DEPS,f),contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}});
  });
  await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'temple.html?qa&quality='+(process.env.LOW?'low':'high'));
  await page.waitForFunction(()=>window.templeQA||document.querySelector('output').textContent.includes('zlyhalo'),null,{timeout:60000});
  for(let now=80;now<=480;now+=80)await advance(now);
  const qa=await page.evaluate(()=>({scene:window.templeQA,game:window.playQA,trial:!document.querySelector('#trial').hidden,nav:!!document.querySelector('nav .stops')}));
  console.log(qa);
  console.log('Mara bow world transform:',JSON.stringify(qa.game.bowTransform));
  assert(qa.scene,'catacomb renderer QA state exists');
  assert.equal(qa.scene.physics,'jolt');
  assert.equal(qa.game.hero==='mara'||qa.game.hero==='adam',true);
  assert.equal(qa.game.menuMode,false);
  assert.equal(qa.game.bow,qa.game.hero==='mara'?'mara_wooden_bow':null,
    'Mara carries the generated wooden bow in the main game');
  if(qa.game.hero==='mara'){
    assert(qa.game.bowTransform.visible,'Mara bow is visible in the main game');
    assert(qa.game.bowTransform.boundsSize[1]>1.5,'Mara bow is life-sized in the main game');
  }
  assert.equal(qa.trial,true,'gameplay HUD is visible');
  assert.equal(qa.nav,false,'legacy region selector is absent');
  assert.equal(qa.game.grounded,true,'player starts on a supported surface');
  assert(Math.abs(qa.game.z-41.5)<.05&&Math.abs(qa.game.x+.65)<.05&&qa.game.y>.3,
    'new game starts on dry ground facing the ford');
  assert.deepEqual(errors,[]);
  await page.screenshot({path:(process.env.CAPTURE_DIR||'/tmp')+'/Katakomby.png'});
  await page.setViewportSize({width:412,height:850});
  await page.waitForFunction(()=>document.querySelector('canvas').width<700);
  await advance(560);
  await page.screenshot({path:(process.env.CAPTURE_DIR||'/tmp')+'/Waterfall-portrait.png'});
  const cd=await page.context().newCDPSession(page);
  const r=await page.locator('#touch-joystick').boundingBox();
  await cd.send('Input.dispatchTouchEvent',{type:'touchStart',
    touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2-48}]});
  await page.evaluate(()=>window.walkForTest());
  await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await advance(640);
  const gate=await page.evaluate(()=>window.playQA);
  console.log('Seal approach',gate.x,gate.y,gate.z);
  assert(gate.grounded&&gate.z<1.6&&gate.y>1.8&&Math.abs(gate.x)<2.05,
    'straight joystick route reaches the seal from the waterfall');
  await page.tap('#touch-slot-a');
  await advance(720);
  assert(await page.evaluate(()=>window.playQA.dial),'seal can be used after the ford');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
