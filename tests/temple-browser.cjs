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
 await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'temple.html?qa&view=forest'+(process.env.LOW?'&quality=low':'&quality=high'));
 await page.waitForFunction(()=>window.templeQA||document.querySelector('output').textContent.includes('zlyhalo'),null,{timeout:60000});
 const state=()=>page.evaluate(()=>window.templeQA);
 const first=await state();console.log(first);
 assert.deepEqual(errors,[]);
 assert.equal(first.physics,'jolt');
 const shot=async name=>page.screenshot({path:(process.env.CAPTURE_DIR||'/tmp')+'/'+name+'.png'});
 const budget=pass=>{
   assert(pass.calls<=(process.env.LOW?80:120),JSON.stringify(pass));
   assert(pass.triangles<=(process.env.LOW?100000:200000),JSON.stringify(pass));
 };
 budget(first.preparation);budget(first.render);
 assert.equal(first.survey.samples,201);
 assert.deepEqual(first.survey.blocked,[]);
 assert(first.survey.roof.hit&&first.survey.roof.y>2.6);
 assert(first.survey.bank.hit&&first.survey.bank.y>0);
 assert(first.survey.spring.hit&&first.survey.spring.x< -1.5);
 assert.equal(first.survey.open,false);
 assert.equal(first.survey.closed,true);
 assert(first.survey.owl.hit&&first.survey.owl.z< -30);
 assert(first.survey.vault.hit&&first.survey.vault.y>10);
 assert.equal(first.view,'forest');
 await shot('Prales');
 let time=0;
 const step=async dt=>{
   await advance(time+=dt);
   const v=await state();
   console.log(v.view,v.station,v.render,v.memory);
   budget(v.render);return v;
 };
 async function go(name,index,dt){
   await page.tap('[data-view='+name+']');
   const v=await step(dt);
   assert.equal(v.view,name);assert.equal(v.station,index);
   assert.equal(await page.locator('[aria-pressed=true]').getAttribute('data-view'),name);
   return v;
 }
 await go('falls',1,2900);await shot('Vodopad');
 await go('vault',2,2900);await shot('Klenba');
 const gate=await go('gate',3,2900);await shot('Brana060');
 assert(gate.blocked&&gate.lift===0);
 // Dynamic reflections refresh even when the camera is stationary.
 await step(100);await step(100);
 assert((await step(100)).reflections>gate.reflections);
 await page.tap('[data-view=crypt]');
 const start=await step(820);
 assert(start.blocked&&start.lift>0);
 const opening=await step(500);
 assert(!opening.blocked&&opening.lift>3&&opening.lift<6);
 await shot('Otvaranie');
 await step(420);
 const threshold=await step(360);
 assert(!threshold.blocked&&threshold.lift===7);
 await step(480);await step(370);
 const inside=await step(1350);
 assert.equal(inside.station,4);
 await shot('Katakomby');
 const owl=await go('owl',5,4300);await shot('Strazkyna');
 assert(!owl.blocked&&owl.lift===7);
 const closed=await go('gate',3,7600);
 assert(closed.blocked&&closed.lift===0);
 const repeat=await go('crypt',4,4300);
 assert.deepEqual(repeat.memory,owl.memory);
 const warmGate=await go('gate',3,4300);
 assert(warmGate.blocked&&warmGate.lift===0);
 await page.mouse.move(600,280);await page.mouse.down();await page.mouse.move(484,360);await page.mouse.up();
 await page.tap('#near');
 await step(100);await step(100);
 const moving=await step(100);
 assert(moving.az>.18&&moving.range<12.8);
 assert.deepEqual(moving.memory,warmGate.memory);
 // Change direction during a transit, then complete a full return trip.
 await page.tap('[data-view=forest]');
 const middle=await step(3025);
 assert(middle.station>1&&middle.station<2);
 await go('vault',2,3000);
 await go('forest',0,4800);
 await page.tap('#far');
 await step(100);await step(100);
 const returned=await go('gate',3,6400);
 assert.deepEqual(returned.memory,warmGate.memory);
 assert(Math.abs(first.probes[0].y-.523)<.02 && Math.abs(first.probes[1].y-1.943)<.02);
 assert(Math.abs(first.probes[2].z+1.04)<.02);
 // The rebuilt approach covers the old riverbed at z=10. Probe both surfaces.
 assert(Math.abs(first.probes[3].y+.443)<.02);
 assert(Math.abs(first.probes[4].y+.815)<.02);
 await page.setViewportSize({width:412,height:850});await page.waitForFunction(()=>document.querySelector('canvas').width<700);
 await step(100);await shot('Mobil060');
 const gap=await page.evaluate(()=>document.querySelector('.stops').getBoundingClientRect().left-document.querySelector('a').getBoundingClientRect().right);
 assert(gap>0);
 assert.equal(first.probes.every(q=>q.hit),true);assert(first.probes[0].y<first.probes[1].y);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
