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
 const cd=await page.context().newCDPSession(page);
 const touch=async(slot,on)=>{
   const r=await page.locator('#touch-slot-'+slot).boundingBox();
   await cd.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',
     touchPoints:on?[{x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
 };
 for(const hero of ['mara','adam']){
   const key='velmora.eclipse.1.'+hero;
   await page.addInitScript(key=>{
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
       stage:'terrace',x:4,y:2.6,z:-121.5,yaw:Math.PI,mirrors:[1,7],
       survey:{camp:true,ruin:true,tower:true,complete:true}
     }));
   },key);
   await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'temple.html?qa&quality=low&hero='+hero);
   await page.waitForFunction(()=>window.tick);
   let q=await tick(18);
   await page.waitForFunction(()=>window.tick(0).ridge.ready,null,{timeout:15000});
   q=await tick(10);
   assert.equal(q.ridge.clips.length,7);
   const until=async(test,count=240,step=5)=>{
     for(let i=0;i<count&&!test(q);i++)q=await tick(step);
     if(!test(q))console.log('failed',hero,q.x,q.y,q.z,q.health,q.ridge);
     assert(test(q));
   };
   const walk=async(key,test)=>{
     await page.keyboard.down(key);await until(test);
     await page.keyboard.up(key);q=await tick(9);
   };
   const approach=async(won=false)=>{
     await walk('d',q=>q.x>5.5);
     await walk('w',q=>q.z< -132);
     await walk('a',q=>q.x<4.2);
     await walk('w',q=>q.z< -147);
     if(!won)await until(q=>q.ridge.active);
   };
   await approach();
   console.log('alert',hero);
   await snap(hero+'-alert');
   await until(q=>q.ridge.phase==='attack_windup');
   q=await tick(20);await snap(hero+'-windup');
   await until(q=>q.ridge.phase==='attack_recovery');
   console.log('hit',q.health);
   await snap(hero+'-exposed');
   assert.equal(q.health,82);
   await until(q=>q.downed||q.paused);
   assert.equal(q.health,0);
   await page.tap('#again');q=await tick(22);
   assert(q.health===100&&q.ridge.hp===100&&!q.ridge.active&&q.xp===100);
   await approach();
   const hold=async n=>{await touch('a',true);q=await tick(n);};
   const release=async n=>{await touch('a',false);q=await tick(n);};

   await hold(23);
   await cd.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
   q=await tick(8);
   assert(!q.ridge.draw&&!q.ridge.heavy&&q.ridge.hp===100);
   await page.keyboard.down('e');q=await tick(23);
   assert(q.ridge.draw||q.ridge.heavy);
   await page.tap('#pause');await page.keyboard.up('e');
   await page.tap('#resume');q=await tick(5);
   assert(!q.ridge.draw&&!q.ridge.heavy&&q.ridge.hp===100);
   await walk('s',q=>q.z> -142);
   assert(!q.ridge.active);
   assert.equal(await page.textContent('#touch-slot-a'),'Skok');
   await until(q=>q.ridge.phase==='patrol',100,15);
   await walk('w',q=>q.z< -149);
   assert(q.ridge.active);
   await until(q=>q.ridge.phase==='attack_windup');
   if(hero==='mara'){
     await hold(25);
     const draw=q.ridge.draw;
     assert(q.ridge.armed&&draw>.38&&q.ridge.arrows===12);
     assert(q.bowTransform?.readyBlend>.65,'Mara should smoothly bring the bow from her back into her hands');
     assert(Number.isFinite(q.ridge.leftGripError)&&q.ridge.leftGripError<.55,'Mara left hand should stay close to the bow grip');
     assert(Number.isFinite(q.ridge.rightStringError)&&q.ridge.rightStringError<.65,'Mara right hand should stay close to the drawn bowstring');
     assert(q.ridge.bowMorph>.3,'draw morph should visibly tension the bow');
     assert(q.ridge.drawMeshCount>=2,'both bow stave and string should expose the Draw morph');
     const r=await page.locator('#touch-slot-b').boundingBox();
     await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});
     await release(4);

     assert(q.ridge.dodge>0&&q.ridge.stored>=draw&&q.ridge.arrows===12);
     q=await tick(32);

     assert(q.ridge.active&&q.health===100);
     await hold(5);
     assert(q.ridge.draw>draw);
     q=await tick(24);await snap('mara-draw');
     await release(1);
     assert(q.ridge.bowMorph>0,'release should begin with string tension still visible');
     assert(q.bowTransform?.readyBlend>.65,'Mara should keep the bow shouldered through release recoil');
     q=await tick(6);
     assert.equal(q.ridge.bowMorph,0,'bow string should recoil to idle within the release window');
     q=await tick(29);
     assert(q.bowTransform?.readyBlend<.3,'Mara should stow the bow after firing');
     console.log('arrow',q.ridge.hp,q.health,q.ridge.phase);
     assert.equal(q.ridge.hp,55);
     for(let i=0;i<4&&!q.ridge.won;i++){
       await hold(57);await release(38);
     }
   }else{
     q=await tap('b',50);
     assert(q.health===100&&q.ridge.stamina<100);
     await until(q=>q.ridge.phase==='attack_windup');
     await until(q=>q.ridge.phase==='attack_recovery');
     q=await tap('a',14);
     assert.equal(q.ridge.hp,79);
     assert(q.ridge.armed);await snap('adam-strike');
     q=await tick(25);
     for(let i=0;i<4&&!q.ridge.won;i++){
       await hold(82);
       assert(q.ridge.heavy>=1);
       await release(59);
       console.log('heavy',q.ridge.hp,q.health);
     }
   }
   assert(q.ridge.won&&q.ridge.hp===0&&!q.ridge.active&&q.health>0);
   assert.equal(await page.textContent('#touch-slot-a'),'Skok');
   const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert(saved.sentinelDown&&saved.survey.complete&&saved.z===-121.5);
   q=await tick(420);
   assert(!q.ridge.won&&q.ridge.hp===100&&q.ridge.ready,'sentinel should respawn for repeat combat testing');
   await page.reload();await page.waitForFunction(()=>window.tick);q=await tick(25);
   assert(q.xp===100&&q.ridge.won&&q.ridge.hp===0&&!q.ridge.ready&&q.grounded);
   await approach(true);
   assert(!q.ridge.active&&!q.ridge.ready&&q.health===100);
   console.log('victory and reload',hero);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS');
 }finally{await browser.close()}
})()
