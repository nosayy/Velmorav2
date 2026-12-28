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
    const body=(await response.text()).replace('loop.start();','window.runQA={get rig(){return localRig},loop,player,inputRouter,world,physics,traversal,camCtrl};');
    await request.fulfill({response,body});
  });
  await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'?qa=1');
  await page.waitForFunction(()=>window.runQA,null,{timeout:90000});
  const stationURL=new URL(page.url());
  stationURL.searchParams.set('chapter','station');
  stationURL.searchParams.set('qa','1');
  await page.goto(stationURL.toString());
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
    tick(15);checkIDs();
    Object.assign(runQA,{walk,climb,click,tick,use,state,checkIDs});
  },load);
  await setup(false);
  await page.evaluate(avatar=>{
    const {walk,climb,tick,use,world,physics,checkIDs}=runQA;
    if(avatar==='mara'){
      walk(-3,-3.6);use('camp_bow');walk(-1,-5);walk(-3,-8);
      const act=key=>{
        runQA.inputRouter.sample=()=>({moveX:0,moveY:0,[key]:true});tick();
        runQA.inputRouter.sample=()=>({moveX:0,moveY:0});tick(4);
      };
      act('crouchPressed');act('slotAPressed');
      const target=physics.staticBoxes.find(b=>b.id==='bow_target');
      runQA.camCtrl.camera.position.set(-3,runQA.player.pos.y+1,-7);
      runQA.camCtrl.camera.lookAt(target.cx,target.cy,target.cz);
      act('slotAPressed');
      tick(10);
      if(world.progress.arrows!==7||!document.querySelector('#hud-toast').textContent.includes('Terč'))throw Error('Target practice failed '+document.querySelector('#hud-toast').textContent);
      act('slotBPressed');act('crouchPressed');
      walk(-3,-6.5);use('camp_arrows');walk(-1,-5);walk(0,-2);
    }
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
    const press=cmd=>document.querySelector('dialog[open] [data-do="'+cmd+'"]').click();
    if(avatar==='mara'){
      walk(25,-129);use('station_ladder');
      if(world.progress.graph.completed.has('station_access'))throw Error('Pressure bypass');
      [0,1,'exit'].forEach(press);tick(3);
      if(world.progress.levels.join()!=='3,5,0')throw Error('Partial pressure not retained');
      use('station_ladder');
      [1,2,2,0,1,2,0,1,1,2,2,0].forEach(press);tick(5);
    }
    else{
      walk(46,-124);walk(46,-126.6);climb();walk(46,-129);use('station_latch');
      [0,1,'reset',0,2,2,1,0,2,2,1,1,0,2,1,0,2].forEach(press);tick(5);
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
    const {walk,climb,tick,use,world,physics,player}=runQA;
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
    // Traverse out of the mill, approach three real quarry cuts, and mantle each.
    if(avatar==='adam'){walk(-57,-198);walk(-64,-179);}else walk(-64,-179);
    walk(-43,-174);walk(-20,-174);walk(0,-205);walk(16,-224);walk(34,-233);
    // Previous Adam route deliberately crouches. Restore standing manual intent.
    if(player.crouching){runQA.inputRouter.sample=()=>({moveX:0,moveY:0,crouchPressed:true});tick(4);}
    walk(34,-234.2);climb();
    if(player.pos.y<8.9)throw Error('First quarry ledge failed '+JSON.stringify(player.pos));
    walk(34,-238.2);climb();
    if(player.pos.y<11.9)throw Error('Second quarry ledge failed '+JSON.stringify(player.pos));
    walk(34,-240.25);climb();
    if(player.pos.y<14.9)throw Error('Third quarry ledge failed '+JSON.stringify(player.pos));
    if(avatar==='mara'){
      walk(34,-253.1);use('quarry_rope_top');
      if(runQA.traversal.mode!=='rope')throw Error('Rope did not attach');
      const drive=(y,n)=>{runQA.inputRouter.sample=()=>({moveX:0,moveY:y});tick(n);};
      drive(-1,180);
      if(runQA.traversal.rope.canDetach(player.pos))throw Error('Unsafe mid-rope release');
      const stopped={...player.pos};drive(0,30);
      if(Math.abs(player.pos.y-stopped.y)>.001)throw Error('Rope did not pause');
      drive(1,30);if(player.pos.y<=stopped.y)throw Error('Rope did not reverse');
      drive(-1,560);drive(0,2);
      if(runQA.traversal.rope.endpoint!=='bottom')throw Error('Descent incomplete '+JSON.stringify(player.pos));
      if(runQA.state().gameplayQA.context[0].kind!=='rope_release')throw Error('Missing rope detach');
      runQA.inputRouter.sample=()=>({moveX:0,moveY:0,slotAPressed:true});tick(1);drive(0,15);
      if(runQA.traversal.mode!=='normal'||!player.grounded||!world.progress.ropeDescentReady)throw Error('Rope release failed');
      walk(37,-256.5);use('quarry_survey');
    }else{
      walk(40,-247);use('ridge_survey');
      walk(43,-249);walk(46,-249);tick(45);walk(50,-249);tick(45);walk(54,-249);tick(45);
      if(!player.grounded||player.pos.y>6.2)throw Error('Eastern ridge descent failed '+JSON.stringify(player.pos));
      walk(54,-256);walk(34,-255.85);
      if(runQA.state().gameplayQA.context[0]?.targetId==='quarry_rope_bottom')throw Error('Unsecured return rope available');
    }
    // Sector F: real approach, brake, physical rail load or fixed pulley, lower and cross.
    walk(40,-266);walk(24,-284);walk(12,-297);walk(0,-304);
    if(!world.progress.bridgeApproach)throw Error('Missing bridge approach checkpoint');
    if(world.bridge.machine.locked)throw Error('Bridge already open');
    walk(4,-303.6);use('gorge_brake');
    if(avatar==='mara'){
      walk(-7,-304);walk(-7,-308.7);walk(-11,-308.7);use('gorge_cart');
      for(let i=0;i<850&&world.bridge.machine.travel<1;i++){
        const w=world.bridge.weight.entry,dx=w.cx-player.pos.x,dz=-308.7-player.pos.z;
        runQA.inputRouter.sample=()=>({moveX:Math.max(-1,Math.min(1,dx*1.6)),moveY:Math.max(-1,Math.min(1,-dz*1.6)),sprint:true});
        tick();
      }
      runQA.inputRouter.sample=()=>({moveX:0,moveY:0});tick(15);
    }else{
      walk(-11,-304.6);use('gorge_hook');walk(-9.4,-303.6);walk(-9.4,-301.2);walk(-11,-301.2);use('gorge_pulley');tick(500);
    }
    if(world.bridge.machine.travel!==1)throw Error('Weight not loaded '+JSON.stringify([world.bridge.machine,player.pos,world.bridge.weight.entry.cx]));
    walk(4,-307.6);use('gorge_release');tick(200);
    if(!world.bridge.machine.locked||physics.staticBoxes.find(b=>b.id==='gorge_gate_start').active)throw Error('Bridge did not lock');
    walk(0,-309.5);walk(0,-325);walk(0,-340);
    if(world.bridge.machine.crossStage!==3)throw Error('Physical crossing not tracked '+JSON.stringify(world.bridge.machine));
    use(avatar==='mara'?'gorge_cross_cart':'gorge_cross_pulley');
    walk(-8,-346.5);
    if(avatar==='mara')use('rockfall_recorder');
    if(avatar==='mara'){
      walk(-43,-360);walk(-43,-382);walk(-43,-386.8);walk(-35,-386.8);
    }else{
      walk(-17,-362);walk(-17,-386);walk(-35,-386.8);
    }
    walk(-35,-392);use('rockfall_shelter');
    if(!world.end.spawned||world.end.rocks.length!==3)throw Error('Missing Jolt rockfall');
    const rockIDs=world.end.rocks.map(r=>r.id.GetIndexAndSequenceNumber());
    if(new Set(rockIDs).size!==3||!world.end.rocks.every(r=>r.mesh.position.y<15))throw Error('Rockfall did not physically fall');
    walk(-35,-385.5);walk(-27,-385.5);walk(-20,-398);walk(10,-402);walk(10,-410);
    if(!physics.castRay(10,3,-422,0,0,-1,7).hit)throw Error('Closed gate missing Jolt collider');
    walk(4,-412.6);use('intake_divert');tick(120);
    if(world.end.flow.level!==1||world.end.flow.open!==0)throw Error('One valve incorrectly unlocked gate');
    walk(16,-416.6);use('intake_drain');tick(300);
    if(world.end.flow.open!==1||world.end.flow.level!==0)throw Error('Intake did not drain');
    if(physics.castRay(10,3,-422,0,0,-1,7).hit)throw Error('Open gate retains blocking collider');
    walk(10,-421);walk(10,-426);walk(10,-429);use('intake_evidence');
    walk(10,-433);use('chapter_exit');
    if(document.getElementById('chapter-done-modal').classList.contains('hidden'))throw Error('Missing completion modal');
    document.getElementById('btn-ch1-explore').click();tick(2);
    if(!document.getElementById('chapter-done-modal').classList.contains('hidden'))throw Error('Explore did not resume');
    return [physics.backend,world.progress.snapshot()];
  },avatar);
  console.log(avatar,result);
  assert.equal(result[0],'jolt');
  assert.equal(result[1].missions.rescue,'safe_bank');
  assert.equal(result[1].missions.sawmill_evidence,avatar==='mara'?'exterior_cache':'office');
  assert.equal(result[1].missions.ridge_crossing,avatar==='mara'?'rope_descent':'ridge');
  assert.equal(result[1].missions.bridge_crossing,avatar==='mara'?'cart':'pulley');
  assert.equal(result[1].missions.chapter_complete,'default');
  assert.equal(!!result[1].recorder,avatar==='mara');
  await page.reload();
  await page.waitForFunction(()=>window.runQA);
  await setup(true);
  assert.equal(await page.evaluate(()=>runQA.world.progress.graph.completed.get('chapter_complete')),'default');
  assert.equal(await page.evaluate(()=>runQA.world.end.flow.open),1);
  assert.equal(await page.evaluate(()=>runQA.world.end.rocks.length),0);
  assert.equal(await page.evaluate(()=>runQA.world.progress.graph.completed.get('rescue')),'safe_bank');
  assert.equal(await page.evaluate(()=>runQA.world.progress.millApproach),true);
  assert.equal(await page.evaluate(()=>runQA.world.progress.graph.completed.get('sawmill_evidence')),avatar==='mara'?'exterior_cache':'office');
  assert.equal(await page.evaluate(()=>runQA.world.progress.graph.completed.get('ridge_crossing')),avatar==='mara'?'rope_descent':'ridge');
  assert.equal(await page.evaluate(()=>runQA.world.progress.graph.completed.get('bridge_crossing')),avatar==='mara'?'cart':'pulley');
  assert.equal(await page.evaluate(()=>runQA.world.bridge.machine.locked),true);
  assert.equal(await page.evaluate(()=>runQA.world.progress.bridgeApproach),true);
  assert.equal(await page.evaluate(()=>localStorage.getItem('velmora_campaign_save_v1')),'legacy-sentinel');
  if(avatar==='mara')await page.evaluate(()=>{
    const {walk,tick,use,player,traversal,inputRouter}=runQA;
    player.teleport(37,6.12,-256.5);tick(15);
    walk(34,-255.85);use('quarry_rope_bottom');
    inputRouter.sample=()=>({moveX:0,moveY:1});tick(650);
    if(traversal.rope.endpoint!=='top')throw Error('Saved rope shortcut ascent failed '+JSON.stringify(player.pos));
    inputRouter.sample=()=>({moveX:0,moveY:0,slotAPressed:true});tick(1);
    inputRouter.sample=()=>({moveX:0,moveY:0});tick(15);
    if(traversal.mode!=='normal'||!player.grounded)throw Error('Saved rope shortcut release failed');
  });
  console.log(avatar,await page.evaluate(require('./traversal-checks.cjs')));
  console.log(avatar,await page.evaluate(require('./npc-checks.cjs')));
  console.log(avatar,await page.evaluate(require('./defense-checks.cjs')));
  console.log(avatar,await page.evaluate(require('./lure-checks.cjs')));
  assert.equal(await page.evaluate(()=>runQA.world.progress.arrows),avatar==='mara'?8:null);
  if(avatar==='mara'){
    console.log(avatar,await page.evaluate(require('./bow-checks.cjs')));
    await page.reload();await page.waitForFunction(()=>window.runQA);await setup(true);
    assert.equal(await page.evaluate(()=>runQA.world.progress.arrows),5);
    assert.deepEqual(await page.evaluate(()=>runQA.world.progress.kit),{spent:1,lures:0});
    assert.equal(await page.evaluate(()=>{runQA.click('#btn-hud-journal');runQA.click('#kit-arrows');runQA.click('#btn-close-journal');return runQA.world.progress.arrows;}),8);
    assert.deepEqual(await page.evaluate(()=>runQA.world.encounter.guards.map(g=>[g.hp,!!g.actor.body])),[[0,false],[2,true]]);
    await setup(false);
    assert.deepEqual(await page.evaluate(()=>runQA.world.encounter.guards.map(g=>[g.hp,!!g.actor.body])),[[2,true],[2,true]]);
  }
  if(avatar==='adam'){
    console.log(avatar,await page.evaluate(require('./melee-checks.cjs')));
    await page.reload();await page.waitForFunction(()=>window.runQA);await setup(true);
    assert.deepEqual(await page.evaluate(()=>[runQA.world.progress.arrows,...runQA.world.progress.guardHP]),[null,0,2]);
  }
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
  try {for(const avatar of ['mara','adam'])await chapter(browser,avatar);}
  finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
