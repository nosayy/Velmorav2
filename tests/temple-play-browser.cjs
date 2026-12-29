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
   await page.evaluate(()=>window.draw());
   if(process.env.CAPTURE_DIR)await page.screenshot({path:path.join(process.env.CAPTURE_DIR,name+'.png')});
 };
 const tap=async (slot,n=3)=>{
   await page.tap('#touch-slot-'+slot);
   return tick(n);
 };
 const cd=await page.context().newCDPSession(page);
 const joy=async on=>{
   const r=await page.locator('#touch-joystick').boundingBox();
   await cd.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',
     touchPoints:on?[{x:r.x+r.width/2,y:r.y+r.height/2-48}]:[]});
 };
 for(const hero of ['mara','adam']){
   await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'temple.html?qa&quality=low&hero='+hero);
   await page.waitForFunction(()=>window.tick||document.querySelector('output').textContent.includes('zlyhalo'));
   const initial=await tick(18);
   console.log(hero,initial);
   assert(Math.abs(initial.z-41.5)<.05&&initial.grounded&&initial.y>.3);
   assert(initial.camera?.position.every(Number.isFinite)&&initial.camera.followTarget.every(Number.isFinite),
     'third-person camera exposes finite position and follow target');
   assert(Math.hypot(initial.x-initial.camera.followTarget[0],initial.z-initial.camera.followTarget[2])<.05,
     'camera follow target initializes exactly on the player');
   assert.equal(initial.hero,hero);assert.equal(initial.actions,30);
   assert.equal(initial.checkpoint,false);assert.equal(initial.open,0);
   await snap(hero+'-start');
   const jump=await tap('a',12);
   assert(!jump.grounded&&jump.action==='jump');
   let peak=0;
   for(let i=0;i<42;i++){
     const v=await tick(1);
     peak=Math.max(peak,Math.abs(v.offsetMm));
   }
   assert(peak<=16);assert(hero==='mara'?peak>1:peak===0);
   console.log('peak mm',peak);
   assert((await tap('b',14)).crouching);
   assert(!(await tap('b',15)).crouching);
   await joy(true);
   let q=await tick(15);
   for(let i=0;i<170&&q.z>1.3;i++)q=await tick(10);
   await joy(false);
   q=await tick(12);console.log('gate',q);
   assert(q.z<1.6&&q.y>1.8);
   assert(Math.hypot(q.x-q.camera.followTarget[0],q.z-q.camera.followTarget[2])<.35,
     'damped camera follow catches up after movement stops');
   assert((await tap('a')).dial);
   await snap(hero+'-seal');
   for(const slot of 'aaabb')q=await tap(slot,22);
   assert(!q.dial&&q.open>0);
   assert.equal((await tick(125)).open,1);
   await page.keyboard.down('w');
   for(let i=0;i<50&&!q.paused;i++)q=await tick(30);
   await page.keyboard.up('w');
   console.log('failed trial',q);
   assert(q.paused&&q.health===0&&q.checkpoint);
   if(hero==='mara'){
     await page.reload();
     await page.waitForFunction(()=>window.tick);
   }else await page.tap('#again');
   q=await tick(5);
   assert(q.health===100&&q.checkpoint&&Math.abs(q.z+5)<.2&&!q.paused);
   await page.keyboard.down('w');
   let lastWave=false;
   for(let i=0;i<290&&q.z> -24.8;i++){
     q=await tick(3);
     if(q.paused)break;
     if(q.wave!==null&&q.wave<q.z&&q.z-q.wave<2.1&&!lastWave){
       console.log('dodge',q.high,q.z,q.wave);
       if(q.high){if(!q.crouching)await tap('b',1);}
       else await tap('a',1);
       lastWave=true;
     }
     if(lastWave&&q.wave>q.z+.35){
       lastWave=false;
       if(q.crouching)await tap('b',1);
     }
   }
   await page.keyboard.up('w');
   q=await tick(10);console.log('arrival',q);
   assert(q.health===100&&q.avoided>=2&&q.z< -24.65);
   await snap(hero+'-relic');
   q=await tap('a',195);
   assert.equal(q.gallery.phase,1);
   assert(!q.paused&&q.gallery.lift===1);
   const walk=async(key,until)=>{
     await page.keyboard.down(key);
     for(let i=0;i<180&&!until(q);i++)q=await tick(5);
     await page.keyboard.up(key);
     q=await tick(8);
     console.log(hero,key,q.x,q.y,q.z,q.gallery);
     assert(until(q)&&!q.paused,'temple route must be clear');
   };
   await walk('w',q=>q.z< -45.9);
   assert.equal(q.gallery.phase,2);
   await snap(hero+'-gallery');
   await walk('a',q=>q.x< -1.7);
   q=await tap('a',32);
   assert(!q.gallery.powered);
   await page.tap('#pause');await page.tap('#again');
   q=await tick(20);
   assert.deepEqual(q.gallery.steps,[7,2]);
   assert(Math.abs(q.z+43.6)<.2);
   await walk('w',q=>q.z< -45.9);
   await walk('a',q=>q.x< -1.7);
   for(let i=0;i<2;i++)q=await tap('a',32);
   assert.deepEqual(q.gallery.steps,[1,2]);
   await walk('d',q=>q.x>1.8);
   await walk('w',q=>q.z< -50.61);
   for(let i=0;i<3;i++)q=await tap('b',32);
   assert(q.gallery.powered);
   // Aligned mirrors alone must not power the wheel.
   await walk('d',q=>q.x>2.65);
   await walk('w',q=>q.z< -56.85);
   assert.match(await page.textContent('#hint'),/zamknuté/);
   assert.equal(await page.textContent('#touch-slot-a'),'Skok');
   await walk('s',q=>q.z> -55.4);
   await walk('a',q=>q.x<.24);
   await walk('w',q=>q.z< -56);
   q=await tap('a',38);
   assert.equal(q.gallery.phase,3);
   await snap(hero+'-awakened');
   await page.reload();await page.waitForFunction(()=>window.tick);
   q=await tick(20);
   assert(q.gallery.phase===3&&q.gallery.powered&&q.z< -55&&!q.paused);
   // Old lit saves must not open the sluice until the wheel is used.
   const key='velmora.eclipse.1.'+hero;
   const stage=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).stage,key);
   await walk('d',q=>q.x>1.3);
   await page.keyboard.down('w');q=await tick(130);await page.keyboard.up('w');
   q=await tick(10);
   assert(q.z< -59&&q.z> -60.3&&!q.gallery.sluiceOpen&&q.grounded);
   assert.equal(await stage(),'lit');
   await walk('s',q=>q.z> -55.55);
   await walk('d',q=>q.x>2.65);
   await walk('w',q=>q.z< -56.85);
   assert.equal(await page.textContent('#touch-slot-a'),'Otvoriť');
   await snap(hero+'-wheel');
   q=await tap('a',12);
   assert.equal(await stage(),'sluice');
   assert(!q.gallery.sluiceOpen);
   if(hero==='adam'){
     // Recover from interruption while the shutter is still moving.
     await page.reload();await page.waitForFunction(()=>window.tick);
     q=await tick(24);
     assert(q.gallery.sluiceOpen&&q.grounded&&q.gallery.powered);
     await walk('d',q=>q.x>1.3);
   }else{
     q=await tick(115);
     assert(q.gallery.sluiceOpen);
     await walk('a',q=>q.x<1.46);
   }
   await walk('w',q=>q.z< -64);
   await snap(hero+'-passage');
   assert.equal(await stage(),'sluice');
   await walk('w',q=>q.z< -72);
   assert(q.grounded&&q.gallery.phase===5&&q.gallery.powered);
   assert.equal(await stage(),'terrace');
   await snap(hero+'-terrace');
   await page.reload();await page.waitForFunction(()=>window.tick);
   q=await tick(28);
   assert(q.grounded&&q.gallery.sluiceOpen&&Math.abs(q.z+73)<.15);
   assert.deepEqual(q.gallery.steps,[1,7]);
   await snap(hero+'-lookout');
   // The causeway starts barred. Walk around it from a legacy terrace save.
   const before=await page.evaluate(k=>localStorage.getItem(k),key);
   await page.keyboard.down('w');q=await tick(190);await page.keyboard.up('w');
   q=await tick(12);
   assert(q.z< -79&&q.z> -79.9&&!q.gallery.shortcutOpen&&q.grounded);
   await walk('s',q=>q.z> -75.35);
   await walk('d',q=>q.x>9.45);
   await snap(hero+'-east');
   await joy(true);
   for(let i=0;i<64&&q.z> -82.6;i++)q=await tick(5);
   await joy(false);
   q=await tick(10);
   assert(q.z< -82.6);
   assert(q.grounded&&q.y>.8&&q.y<1.2);
   await snap(hero+'-descent');
   await walk('w',q=>q.z< -91);
   assert(q.grounded&&Math.abs(q.y-.46)<.05&&q.health===100);
   // The long route is reversible even before the shortcut opens.
   if(hero==='adam'){
     await walk('s',q=>q.z> -75.35);
     assert(q.grounded&&Math.abs(q.y-1.65)<.05&&!q.gallery.shortcutOpen);
     await walk('w',q=>q.z< -91);
   }
   await walk('a',q=>q.x<8.15);
   await walk('w',q=>q.z< -93);
   assert.equal(await page.textContent('#touch-slot-a'),'Potiahnuť');
   await snap(hero+'-lever');
   q=await tap('a',15);
   assert(!q.gallery.shortcutOpen);
   assert.equal(await page.textContent('#touch-slot-a'),'Skok');
   q=await tick(82);
   assert(q.gallery.shortcutOpen);
   await walk('s',q=>q.z> -91.2);
   await snap(hero+'-trail');
   await walk('a',q=>q.x<.18);
   await walk('s',q=>q.z> -84.3);
   assert(q.grounded&&q.y>.85&&q.y<1.2);
   await snap(hero+'-causeway');
   await walk('s',q=>q.z> -74);
   assert(q.grounded&&Math.abs(q.y-1.65)<.05&&q.health===100);
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before);

   await page.tap('#pause');await page.tap('#again');
   q=await tick(24);
   assert(q.gallery.shortcutOpen&&q.grounded&&Math.abs(q.z+73)<.15);
   await page.reload();await page.waitForFunction(()=>window.tick);
   q=await tick(28);
   assert(!q.gallery.shortcutOpen&&q.gallery.sluiceOpen&&q.grounded&&Math.abs(q.z+73)<.15);

   await walk('d',q=>q.x>1.28);
   await walk('s',q=>q.z> -55);
   assert.equal(await stage(),'terrace');
   await page.tap('#pause');await page.tap('#again');
   q=await tick(24);
   assert(q.grounded&&q.gallery.phase===5&&Math.abs(q.z+73)<.15);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS touch movement, jumps, seal, checkpoint, failure, recovery, tide, owl passage, mirrors, wheel lock, sluice collision, terrace, aqueduct, shortcut and return for both heroes');
 }finally{await browser.close()}
})()
