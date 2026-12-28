const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1152,height:648},hasTouch:true});
 page.setDefaultTimeout(90000);
 const errors=[];
 // Deterministic capture using the shipped frame function. Keep idle GPU work
 // bounded on software GL while Playwright waits for real pointer events.
 await page.route('**/src/temple/main.js',async route=>{
   const response=await route.fetch();
   const body=(await response.text()).replace('renderer.setAnimationLoop(frame);',
     'window.frameForTest=frame;');
   await route.fulfill({response,body});
 });
 async function advance(now){await page.evaluate(now=>window.frameForTest(now),now);}

 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
 page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
 if(process.env.VELMORA_TEST_DEPS)await page.route('https://cdn.jsdelivr.net/npm/**',r=>{
   const f=new URL(r.request().url()).pathname.replace(/^\/npm\//,'').replace(/@[0-9.]+\//,'/');
   assert.match(f,/^(three|jolt-physics)\/[\w./-]+$/);
   return r.fulfill({path:path.join(process.env.VELMORA_TEST_DEPS,f),contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}});
 });
 await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'temple.html?qa'+(process.env.LOW?'&quality=low':'&quality=high'));
 await page.waitForFunction(()=>window.templeQA||document.querySelector('output').textContent.includes('zlyhalo'),null,{timeout:60000});
 const state=()=>page.evaluate(()=>window.templeQA);
 const first=await state();console.log(first);
 assert.deepEqual(errors,[]);
 assert.equal(first.physics,'jolt');
 const shot=async name=>page.screenshot({path:(process.env.CAPTURE_DIR||'/tmp')+'/'+name+'.png'});
 await shot('Brana');
 await page.mouse.move(600,280);await page.mouse.down();await page.mouse.move(484,360);await page.mouse.up();
 await page.tap('#near');
 await advance(100);await advance(200);await advance(300);
 assert((await state()).az>.18&&(await state()).range<12.8);
 await shot('Schody');
 const moving=await state();
 console.log('moving',moving);
 for(const pass of [first.preparation,first.render,moving.render]){
   assert(pass.calls<=(process.env.LOW?80:120));
   assert(pass.triangles<=(process.env.LOW?100000:200000));
 }
 assert.deepEqual(moving.memory,first.memory);
 assert(Math.abs(first.probes[0].y-.523)<.02 && Math.abs(first.probes[1].y-1.943)<.02);
 assert(Math.abs(first.probes[2].z+1.04)<.02 && Math.abs(first.probes[3].y+1.04)<.02);
 await page.setViewportSize({width:412,height:850});await page.waitForFunction(()=>document.querySelector('canvas').width<700);
 await advance(400);await shot('Mobil');
 assert.equal(first.probes.every(q=>q.hit),true);assert(first.probes[0].y<first.probes[1].y);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
