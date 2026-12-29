const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
 page.setDefaultTimeout(90000);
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
 const snap=async name=>{
   if(!process.env.CAPTURE_DIR)return;
   await page.evaluate(()=>window.draw());
   await page.screenshot({path:path.join(process.env.CAPTURE_DIR,name+'.png')});
 };
 const tap=async (slot,n=3)=>{
   await page.tap('#touch-slot-'+slot);
   return tick(n);
 };
 for(const hero of ['mara','adam']){
   const key='velmora.eclipse.1.'+hero;
   const quality=hero==='mara'?'low':'high';
   const visit=async()=>{
     await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'temple.html?qa&quality='+quality+'&hero='+hero);
     await page.waitForFunction(()=>window.tick);
     return tick(22);
   };
   await page.addInitScript(({key})=>{
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({stage:'terrace',x:0,y:1.75,z:-73,yaw:Math.PI,mirrors:[1,7]}));
   },{key});
   let q=await visit();
   const walk=async(key,until)=>{
     await page.keyboard.down(key);
     for(let i=0;i<190&&!until(q);i++)q=await tick(10);
     await page.keyboard.up(key);
     q=await tick(12);
     console.log(hero,key,q.x,q.y,q.z,q.grounded,q.health);
     assert(until(q)&&!q.paused&&q.health===100&&q.grounded,'unobstructed walk');
   };
   const x=async n=>q.x<n?walk('d',q=>q.x>n-.17):walk('a',q=>q.x<n+.17);
   const z=async n=>q.z<n?walk('s',q=>q.z>n-.17):walk('w',q=>q.z<n+.17);
   const use=async label=>{
     assert.equal(await page.textContent('#touch-slot-a'),label);
     q=await tap('a',38);
   };
   await z(-75);await x(9.6);await z(-91);await x(4);
   assert(!q.gallery.shortcutOpen);
   await snap(hero+'-arch');
   await z(-108);await snap(hero+'-fork');
   await page.keyboard.down('w');q=await tick(60);await page.keyboard.up('w');
   assert(Math.abs(q.speed-2.35)<.08);
   await z(-114);
   assert.equal(q.xp,0);
   if(hero==='adam'){
     await z(-123.1);await use('Táboriť');await z(-121);
     assert(q.gallery.survey.camp);
   }
   const first=hero==='mara'?-16:24;
   await x(first);await z(-136.1);await snap(hero+'-page');
   await use('Zobrať');
   assert(q.gallery.survey[hero==='mara'?'ruin':'tower']);
   assert.equal(await page.textContent('#touch-slot-a'),'Skok');
   if(hero==='mara'){
     await z(-121);await x(4);await z(-123.1);await use('Táboriť');
   }
   q=await visit();
   assert(q.grounded&&Math.abs(q.z+121.5)<.2&&q.xp===0);
   assert(q.gallery.survey[hero==='mara'?'ruin':'tower']);
   await snap(hero+'-camp');
   await page.tap('#pause');await snap(hero+'-journal');
   assert.match(await page.textContent('[data-papers]'),/1\/2/);
   await page.tap('#resume');
   await x(8-first);await z(-136.1);
   await use('Zobrať');
   assert(q.gallery.survey.ruin&&q.gallery.survey.tower&&!q.gallery.survey.complete);
   await z(-121);await x(4);await z(-123.1);
   await use('Spojiť');
   assert(q.gallery.survey.complete&&q.trailStride&&q.xp===100);
   assert(!q.ridge.active&&q.ridge.serial===0&&q.health===100);
   assert.equal(await page.textContent('#touch-slot-a'),'Skok');
   await page.tap('#pause');await snap(hero+'-complete');
   await page.tap('#resume');
   q=await visit();
   assert(q.xp===100&&q.gallery.survey.complete&&q.grounded);
   await page.keyboard.down('s');q=await tick(68);await page.keyboard.up('s');
   console.log('stride',q.speed);
   assert(q.speed>2.6);
   await z(-91);
   assert(q.xp===100&&q.gallery.survey.complete);
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key.replace('.1.','.2.')),null);
   assert.equal(await page.evaluate(h=>localStorage.getItem('velmora.hero.'+h+'.survey.v1'),hero),'1');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS both routes, objectives, pause map, saves, reward and return');
 }finally{await browser.close()}
})()
