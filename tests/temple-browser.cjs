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
   const body=(await response.text()).replace('renderer.setAnimationLoop(frame);','window.frameForTest=frame;');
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
  for(let now=17;now<=517;now+=17)await advance(now);
  const qa=await page.evaluate(()=>({scene:window.templeQA,game:window.playQA,trial:!document.querySelector('#trial').hidden,nav:!!document.querySelector('nav .stops')}));
  console.log(qa);
  assert(qa.scene,'catacomb renderer QA state exists');
  assert.equal(qa.scene.physics,'jolt');
  assert.equal(qa.game.hero==='mara'||qa.game.hero==='adam',true);
  assert.equal(qa.game.menuMode,false);
  assert.equal(qa.trial,true,'gameplay HUD is visible');
  assert.equal(qa.nav,false,'legacy region selector is absent');
  assert.equal(qa.game.grounded,true,'player starts on a supported surface');
  assert(Math.abs(qa.game.z-11.2)<0.1,'new game starts on the sanctuary stair approach, away from the owl chamber');
  assert.deepEqual(errors,[]);
  await page.screenshot({path:(process.env.CAPTURE_DIR||'/tmp')+'/Katakomby.png'});
  await page.setViewportSize({width:412,height:850});
  await page.waitForFunction(()=>document.querySelector('canvas').width<700);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
