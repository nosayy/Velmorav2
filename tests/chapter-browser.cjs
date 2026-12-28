// Dev-only. Run against a local static server, never a personal save.
// Inject fixed-step controls in the browser response, not the shipped game.
const { chromium } = require('playwright');
const path = require('node:path');
const assert = require('node:assert/strict');

async function chapter(browser,avatar) {
  const page=await browser.newPage({viewport:{width:600,height:320},hasTouch:true});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(protagonist=>{
    localStorage.setItem('velmora_settings_v1',JSON.stringify({protagonist,locale:protagonist==='adam'?'en':'sk'}));
  },avatar);
  if(process.env.VELMORA_TEST_DEPS){
    await page.route(/^https:\/\/(cdn\.jsdelivr\.net\/npm|unpkg\.com)\//,route=>{
      const file=new URL(route.request().url()).pathname.replace(/^\/(npm\/)?/,'').replace(/@[0-9.]+\//,'/');
      assert.match(file,/^(three|peerjs|jolt-physics)\/[\w./-]+$/);
      return route.fulfill({path:path.join(process.env.VELMORA_TEST_DEPS,file),
        contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}});
    });
  }
  await page.route('**/src/core/bootstrap.js*',async request=>{
    const response=await request.fetch();
    const body=(await response.text()).replace('loop.start();','window.runQA={loop,player,inputRouter,world,physics,rig:localRig};');
    await request.fulfill({response,body});
  });
  await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'?qa=1');
  await page.waitForFunction(()=>window.runQA,null,{timeout:90000});
  await page.evaluate(()=>{
    const {loop,player,inputRouter,world,physics}=runQA;
    const click=id=>document.querySelector(id).click();
    const state=()=>VELMORA_DEBUG.getState();
    let time=0;
    function tick(n=1){for(let i=0;i<n;i++)loop._onFixed(1/60,time+=1/60);}
    function idle(){inputRouter.sample=()=>({moveX:0,moveY:0});}
    function walk(x,z){
      for(let i=0;i<600;i++){
        const dx=x-player.pos.x,dz=z-player.pos.z,d=Math.hypot(dx,dz);
        if(d<0.3)break;
        inputRouter.sample=()=>({moveX:dx/d,moveY:-dz/d,sprint:true});
        tick();
      }
      idle();tick(15);
      if(Math.hypot(x-player.pos.x,z-player.pos.z)>1.3)throw Error('Blocked at '+JSON.stringify(player.pos));
    }
    function use(id){
      if(state().gameplayQA.context[0]?.targetId!==id)throw Error('Missing interaction '+id);
      inputRouter.sample=()=>({moveX:0,moveY:0,slotAPressed:true});
      tick();idle();tick(3);
    }
    function solve(id,actions){
      use(id);
      for(const action of actions)click('dialog[open] [data-do="'+action+'"]');
      tick(5);
    }
    function checkIDs(){
      const ids=physics.staticBoxes.filter(b=>b.active).map(b=>b.bodyId.GetIndexAndSequenceNumber());
      if(new Set(ids).size!==ids.length)throw Error('Shared Jolt IDs');
    }
    tick(15);checkIDs();
    const breathStart=runQA.rig.getAnimationQA().expedition.breathing;
    tick(90);
    const breathLater=runQA.rig.getAnimationQA().expedition.breathing;
    if(!breathStart||!breathLater||Math.abs(breathStart.inhale-breathLater.inhale)<.12)throw Error('Mara breathing cycle is not advancing');
    walk(3.2,3.7);use('memo');use('radio');
    Object.assign(runQA,{walk,click,tick,use,solve,state,checkIDs});
  });
  for(const action of [1,1,1,1,2,2,2])await page.tap('dialog [data-do="'+action+'"]');
  await page.tap('#btn-hud-journal');
  assert.equal(await page.locator('#trail svg').count(),1);
  await page.tap('#btn-close-journal');
  const result=await page.evaluate(()=>{
    const {walk,click,tick,use,solve,state,world,checkIDs}=runQA;
    const detour=state().protagonist==='adam';
    walk(1.7,-6);walk(-4.6,-17.8);
    solve('pump',[0,1,'exit']);
    click('#btn-hud-pause');click('#btn-main-menu');click('#btn-continue');tick(10);
    if(state().checkpointId!=='cp_river'||state().worldState.panels.pump[1]!==5)throw Error('Partial save');
    walk(-4.6,-17.8);solve('pump',[1,2,2,0,1,2,0,1,1,2,2,0]);
    walk(-4.4,-13.5);use('anchor');walk(4.9,-17.9);use('release');tick(110);
    walk(-3.2,-19.7);walk(-3.2,-32);
    if(detour){walk(-7,-35);walk(-8,-42);use('recorder');walk(-7,-44);}
    else walk(0,-35);
    walk(0,-46.5);walk(4.6,-49.8);use('weight');walk(-3.6,-50.5);solve('winch',[1,1,1,3,3]);
    if(world.state.bridgeAnim>=1)throw Error('Bridge skipped animation');
    tick(160);checkIDs();walk(0,-51);walk(0,-72);
    walk(detour?-4.9:3.2,-75);walk(detour?-4.9:3.2,-91);
    walk(0,-94);walk(0,-97.8);use('audio');solve('door',[0,1,2,3,3,3,4,7,8]);
    tick(100);walk(0,-105.9);use('exit');
    const end=state();
    click('#btn-ch1-menu');click('#btn-continue');tick(20);
    if(!state().questFlags.chapter1Complete||state().checkpointId!=='cp_shelter')throw Error('Resume');
    click('#btn-hud-pause');click('#btn-main-menu');click('#btn-solo');tick(20);checkIDs();
    if(world.state.bridgeLowered||world.doorReady||state().pos.z<5)throw Error('New game');
    return {avatar:end.protagonist,mode:end.mode,backend:end.physicsBackend,optional:end.worldState.recorderRead,
      health:end.health,flags:Object.values(end.questFlags).every(Boolean),errors:end.gameplayQA.runtimeErrors,
      listeners:end.gameplayQA.listenerErrors,assets:end.assetsFailed};
  });
  console.log(result);
  assert.equal(result.avatar,avatar);
  assert.equal(result.mode,'chapter_done');
  assert.equal(result.backend,'jolt');
  assert.equal(result.optional,avatar==='adam');
  assert.ok(result.flags);
  assert.deepEqual([...errors,...result.errors,...result.listeners,...result.assets],[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
  try {for(const avatar of ['mara','adam'])await chapter(browser,avatar);}
  finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
