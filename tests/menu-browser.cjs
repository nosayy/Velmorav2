const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
 page.setDefaultTimeout(24000);
 const errors=[];
 // Deterministic capture using the shipped frame function. Keep idle GPU work
 // bounded on software GL while Playwright waits for real pointer events.
 await page.route('**/src/temple/main.js*',async route=>{
   const response=await route.fetch();
   const body=(await response.text()).replace('renderer.setAnimationLoop(frame);',
     'window.tick=n=>{for(let i=0;i<n;i++)game.advance(1/60);return game.info()};window.draw=()=>frame(last);');
   await route.fulfill({response,body});
 });


 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
 page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
 if(process.env.VELMORA_TEST_DEPS)await page.route('https://cdn.jsdelivr.net/npm/**',r=>{
   const f=new URL(r.request().url()).pathname.replace(/^\/npm\//,'').replace(/@[0-9.]+\//,'/');
   assert.match(f,/^(three|jolt-physics)\/[\w./-]+$/);
   return r.fulfill({path:path.join(process.env.VELMORA_TEST_DEPS,f),contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}});
 });
 const tick=n=>page.evaluate(n=>window.tick(n),n);
 const base=process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/';
 page.setDefaultTimeout(90000);
 const ready=async()=>{
   await page.waitForFunction(()=>window.tick);
   return tick(20);
 };
 const snap=async name=>{
   await page.evaluate(()=>window.draw());
   if(process.env.CAPTURE_DIR)await page.screenshot({path:path.join(process.env.CAPTURE_DIR,name+'.png')});
 };
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(base+'temple.html?menu=1&qa');
 const first=await ready();
 console.log(first);
 assert(first.menuMode&&first.hero==='mara'&&first.action==='rest'&&first.gearVisible);
 assert(first.breathing.morphTargets);
 assert(Math.abs(first.breathing.inhale-(await tick(85)).breathing.inhale)>.12);
 assert(await page.isDisabled('#menu-continue'));
 await snap('home');
 await page.tap('[data-open=settings]');
 assert.equal(await page.locator('#setting-quality option').count(),5);
 await snap('display');
 for(const [quality,shadow,reflection] of [['low',512,320],['medium',768,480],['high',1024,640],['ultra',1536,800],['extreme',2048,960]]){
   await page.selectOption('#setting-quality',quality);
   const v=await page.evaluate(()=>{window.draw();return window.templeQA});
   console.log(v.quality,v.shadow,v.reflection);
   assert.deepEqual([v.quality,v.shadow,v.reflection],[quality,shadow,reflection]);
 }
 await page.selectOption('#setting-quality','medium');
 await page.tap('#setting-fps');
 await page.tap('[data-tab=controls]');
 await page.tap('#setting-shake');
 await page.selectOption('#setting-subsize','lg');
 await page.keyboard.press('Escape');
 await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('canvas').width<600);
 await tick(12);await snap('phone');
 await page.evaluate(()=>{
   localStorage.setItem('velmora.eclipse.1.adam',JSON.stringify({stage:'sluice',x:0,y:1.75,z:-55.5}));
   localStorage.setItem('velmora.eclipse.2.adam',JSON.stringify({stage:'terrace',x:0,y:1.75,z:-73}));
 });
 await page.tap('[data-open=saves]');
 await page.tap('[data-panel=saves] [data-hero=adam]');
 assert.match(await page.textContent('[data-panel=saves] [data-slot="1"]'),/Otvorený odtok/);
 assert.match(await page.textContent('[data-panel=saves] [data-slot="2"]'),/Terasa/);
 await page.tap('[data-panel=saves] [data-slot="2"]');
 await page.evaluate(()=>{
   localStorage.setItem('velmora.eclipse.1.mara','open');
 });
 await page.tap('[data-panel=saves] [data-new]');
 assert((await page.textContent('#begin')).includes('Prepísať'));
 await page.tap('[data-panel=new] [data-back]');
 await page.tap('#menu-continue');
 await page.waitForURL(/hero=adam/);
 const restored=await ready();
 assert(restored.hero==='adam'&&restored.checkpoint&&Math.abs(restored.z+73)<.15&&restored.gallery.sluiceOpen&&restored.grounded);
 assert(page.url().includes('slot=2&quality=medium'));
 await page.tap('#pause');await page.tap('#pause-settings');
 assert.equal(await page.inputValue('#setting-quality'),'medium');
 assert(await page.isChecked('#setting-fps'));
 await page.selectOption('#setting-quality','low');
 await page.tap('[data-tab=controls]');
 assert.equal(await page.inputValue('#setting-subsize'),'lg');
 assert(!await page.isChecked('#setting-shake'));
 await page.tap('[data-panel=settings] [data-back]');
 assert((await tick(12)).paused);
 assert((await page.getAttribute('#switch','href')).includes('slot=2&quality=low'));
 await page.tap('#resume');assert(!(await tick(4)).paused);
 assert.equal(await page.evaluate(()=>localStorage.getItem('velmora.eclipse.1.mara')),'open');
 assert.deepEqual(errors,[]);
 console.log('PASS menu, graphics, portrait, save selection, pause and resume');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
