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
    await page.waitForFunction(()=>window.playQA,{timeout:90000});
    const first=await page.evaluate(()=>window.playQA);
    await page.waitForTimeout(1100);
    const later=await page.evaluate(()=>window.playQA);
    assert.equal(first.hero,'mara');
    assert.equal(first.menuMode,true);
    assert.equal(first.archerPose,true);
    assert.ok(first.breathing&&later.breathing,'Breathing diagnostics missing');
    assert.ok(Math.abs(first.breathing.inhale-later.breathing.inhale)>.12,'Menu breathing phase did not advance');
    assert.deepEqual(errors,[]);
    const out=process.env.CAPTURE_DIR||'.';
    await page.screenshot({path:path.join(out,'mara-gate-menu.png')});
    console.log({hero:first.hero,menuMode:first.menuMode,archerPose:first.archerPose,
      breathingStart:first.breathing,breathingLater:later.breathing,errors});
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
