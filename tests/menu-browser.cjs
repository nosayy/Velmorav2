const {chromium}=require('playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:412,height:915},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    if(process.env.VELMORA_TEST_DEPS){
      await page.route(/^https:\/\/(cdn\.jsdelivr\.net\/npm|unpkg\.com)\//,route=>{
        const file=new URL(route.request().url()).pathname.replace(/^\/(npm\/)?/,'').replace(/@[0-9.]+\//,'/');
        assert.match(file,/^(three|peerjs|jolt-physics)\/[\w./-]+$/);
        return route.fulfill({path:path.join(process.env.VELMORA_TEST_DEPS,file),
          contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}});
      });
    }
    await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'temple.html?menu=1&qa=1');
    await page.waitForFunction(()=>window.playQA,null,{timeout:90000});
    const first=await page.evaluate(()=>window.playQA);
    await page.waitForTimeout(1100);
    const later=await page.evaluate(()=>window.playQA);
    assert.equal(first.hero,'mara');
    assert.equal(first.menuMode,true);
    assert.equal(first.menuPose,'idle');
    assert.ok(first.outfit?.includes('Jade Tank Top'),'Separate 3D tank-top mesh was not loaded');
    assert.ok(first.gearVisible&&first.gearVertices>1000,'Mara clothing mesh is missing or hidden');
    assert.ok(first.breathing&&later.breathing,'Breathing diagnostics missing');
    assert.equal(first.action,'rest','Menu character should use a calm standing idle pose');
    assert.equal(first.breathing.morphTargets,true,'Named breathing morph targets are not connected');
    assert.ok(Math.abs(first.breathing.inhale-later.breathing.inhale)>.12,'Menu breathing phase did not advance');
    assert.deepEqual(errors,[]);
    const out=process.env.CAPTURE_DIR||'.';
    await page.screenshot({path:path.join(out,'mara-gate-scene.png')});
    await page.goto(process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/');
    await page.waitForFunction(()=>{
      const frame=document.querySelector('#menu-backdrop');
      return document.body.classList.contains('menu-live')&&frame&&frame.contentDocument?.readyState==='complete';
    },null,{timeout:90000});
    const menu=await page.evaluate(()=>{
      const frame=document.querySelector('#menu-backdrop');
      return {visible:getComputedStyle(frame).display!=='none',
        panel:!!document.querySelector('.menu-panel'),
        title:document.querySelector('.brand-title')?.textContent?.trim(),
        scene:frame.contentWindow?.location?.href};
    });
    assert.equal(menu.visible,true,'Live gate backdrop is not visible behind the menu');
    assert.equal(menu.panel,true,'Main menu panel is missing');
    assert.ok(menu.scene.includes('temple.html?menu=1'),'Main menu is not using the Eclipse Gate scene');
    await page.screenshot({path:path.join(out,'mara-gate-menu.png')});
    assert.deepEqual(errors,[]);
    console.log({hero:first.hero,menuMode:first.menuMode,menuPose:first.menuPose,
      breathingStart:first.breathing,breathingLater:later.breathing,menu,errors});
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
