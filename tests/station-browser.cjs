// Dev-only. Run against a local static server, never a personal save.
// Inject fixed-step controls in the browser response, not the shipped game.
const { chromium } = require('playwright');
const path = require('node:path');
const assert = require('node:assert/strict');

async function chapter(browser,avatar) {
  const page=await browser.newPage({viewport:{width:600,height:320},hasTouch:true});
  const errors=[];
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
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
    const body=(await response.text()).replace('loop.start();','window.runQA={loop,player,inputRouter,world,physics,traversal,camCtrl};');
    await request.fulfill({response,body});
  });
  await page.goto(process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/');
  await page.waitForFunction(()=>window.runQA,null,{timeout:90000});
  await page.click('#btn-slice');
  await page.waitForURL(/chapter=station/);
  await page.waitForFunction(()=>window.runQA,null,{timeout:90000});
  await page.evaluate(()=>localStorage.setItem('velmora_campaign_save_v1','legacy-sentinel'));
  const setup=load=>page.evaluate(load=>{
    const {loop,player,inputRouter,world,physics}=runQA;
    const click=id=>document.querySelector(id).click();
    const state=()=>VELMORA_DEBUG.getState();
    let time=0;
    function tick(n=1){for(let i=0;i<n;i++)loop._onFixed(1/60,time+=1/60);}
    function idle(){inputRouter.sample=()=>({moveX:0,moveY:0});}
    function walk(x,z){
      for(let i=0;i<3000;i++){
        const dx=x-player.pos.x,dz=z-player.pos.z,d=Math.hypot(dx,dz);
        if(d<0.3)break;
        inputRouter.sample=()=>({moveX:dx/d,moveY:-dz/d,sprint:true});
        tick();
      }
      idle();tick(15);
      if(Math.hypot(x-player.pos.x,z-player.pos.z)>1.3)throw Error('Blocked at '+JSON.stringify(player.pos));
    }
    function climb(){
      inputRouter.sample=()=>({moveX:0,moveY:1,slotAPressed:true});
      tick();
      inputRouter.sample=()=>({moveX:0,moveY:1});
      tick(24);
      if(runQA.traversal.mode!=='ledge')throw Error('Grab failed '+JSON.stringify(player.pos));
      inputRouter.sample=()=>({moveX:0,moveY:0,slotAPressed:true});
      tick();idle();tick(48);
      if(!player.grounded||runQA.traversal.mode!=='normal')throw Error('Unstable landing');
    }
    function use(id){
      if(state().gameplayQA.context[0]?.targetId!==id)throw Error('Missing interaction '+id+JSON.stringify([player.pos,state().gameplayQA.context,world.progress.snapshot(),player.grounded,world.encounter?.guards.map(g=>[g.mind.state,g.actor.pos])]));
      inputRouter.sample=()=>({moveX:0,moveY:0,slotAPressed:true});
      tick();idle();tick(3);
    }
    function checkIDs(){
      const ids=physics.staticBoxes.filter(b=>b.active).map(b=>b.bodyId.GetIndexAndSequenceNumber());
      if(new Set(ids).size!==ids.length)throw Error('Shared Jolt IDs');
    }
    click(load?'#btn-continue':'#btn-solo');tick(15);checkIDs();
    Object.assign(runQA,{walk,climb,click,tick,use,state,checkIDs});
  },load);
  await setup(false);
  await page.evaluate(avatar=>{
    const {walk,climb,tick,use,world,physics,checkIDs}=runQA;
    walk(3,-2.7);use('camp_radio');
    if(avatar==='mara'){
      walk(-48,-69);walk(-52,-71);walk(-52,-73.8);climb();
      use('forest_high_trail');walk(-52,-81);
    }else{
      walk(-9,-48);walk(-9,-51);
      if(!runQA.player.crouching)throw Error('Did not crouch under windfall');
      walk(-9,-54);
      if(runQA.player.crouching)throw Error('Did not stand after windfall');
      walk(-12,-83.3);use('forest_stream');
    }
    walk(35,-125);
    if(avatar==='mara'){walk(25,-129);use('station_ladder');}
    else{
      walk(46,-124);walk(46,-126.6);climb();walk(46,-129);use('station_latch');
      walk(46,-124);
    }
    const active=id=>physics.staticBoxes.find(b=>b.id===id).active;
    if(active('station_panel_1')!==(avatar==='mara')||active('station_ladder_deck')!==(avatar==='mara'))throw Error('Incorrect gate configuration');
    checkIDs();
    if(world.progress.graph.completed.has('rescue'))throw Error('Premature rescue');
    walk(35,-126);walk(35,-133);use('station_assist');
    if(world.progress.graph.completed.has('rescue'))throw Error('Assistance alone cannot finish');
  },avatar);
  await page.reload();
  await page.waitForFunction(()=>window.runQA);
  await setup(true);
  const result=await page.evaluate(avatar=>{
    const {walk,tick,use,world,physics,player}=runQA;
    if(Math.abs(player.pos.z+133)>.5)throw Error('Lost rescue checkpoint');
    walk(35,-129);tick(100);
    walk(35,-124);tick(230);if(world.technician.pos.z< -125.25)throw Error('NPC stuck '+JSON.stringify(world.technician.pos));use('station_bank');
    const npc=world.technician;
    if(!npc.grounded||npc.pos.z<-125.25)throw Error('Rescue without grounded NPC');
    const ids=[npc,...world.encounter.guards.map(g=>g.actor)].map(a=>a.body.GetInnerBodyID().GetIndexAndSequenceNumber());
    if(new Set(ids).size!==3)throw Error('NPCs share bodies');
    walk(20,-125);walk(20,-142);walk(-6,-158);walk(-43,-174);
    if(!world.progress.millApproach)throw Error('Missing safe approach checkpoint');
    // Both routes are traversed without position overrides.
    if(avatar==='mara'){
      walk(-33,-180);walk(-33,-186.5);use('mill_noise');
      tick(35);
      if(!world.encounter.guards.some(g=>g.mind.state==='investigate'||g.mind.state==='chase'))throw Error('Noise ignored');
      walk(-43,-178);walk(-64,-179);walk(-68,-190.5);use('mill_cache');
    }else{
      walk(-64,-179);
      runQA.inputRouter.sample=()=>({moveX:0,moveY:0,crouchPressed:true});
      tick();walk(-64,-196);walk(-57,-198);walk(-57,-203);tick(370);use('mill_office');
    }
    return [physics.backend,world.progress.snapshot()];
  },avatar);
  console.log(avatar,result);
  assert.equal(result[0],'jolt');
  assert.equal(result[1].missions.rescue,'safe_bank');
  assert.equal(result[1].missions.sawmill_evidence,avatar==='mara'?'exterior_cache':'office');
  await page.reload();
  await page.waitForFunction(()=>window.runQA);
  await page.evaluate(()=>document.querySelector('#btn-continue').click());
  assert.equal(await page.evaluate(()=>runQA.world.progress.graph.completed.get('rescue')),'safe_bank');
  assert.equal(await page.evaluate(()=>runQA.world.progress.millApproach),true);
  assert.equal(await page.evaluate(()=>runQA.world.progress.graph.completed.get('sawmill_evidence')),avatar==='mara'?'exterior_cache':'office');
  assert.equal(await page.evaluate(()=>localStorage.getItem('velmora_campaign_save_v1')),'legacy-sentinel');
  console.log(avatar,await page.evaluate(require('./traversal-checks.cjs')));
  console.log(avatar,await page.evaluate(require('./npc-checks.cjs')));
  console.log(avatar,await page.evaluate(require('./defense-checks.cjs')));
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
  try {for(const avatar of ['mara','adam'])await chapter(browser,avatar);}
  finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
