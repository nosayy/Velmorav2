// Bake the actual game poses for the editable Blender files. Run with server.js and Playwright.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage();
  if(process.env.VELMORA_TEST_DEPS)await page.route('https://cdn.jsdelivr.net/npm/**',r=>{
    const f=new URL(r.request().url()).pathname.replace(/^\/npm\//,'').replace(/@[0-9.]+\//,'/');
    return r.fulfill({path:path.join(process.env.VELMORA_TEST_DEPS,f),contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}});
  });
  await page.route('**/src/temple/main.js',r=>r.fulfill({contentType:'application/javascript',body:''}));
  await page.goto((process.env.VELMORA_TEST_URL||'http://127.0.0.1:8113/')+'temple.html');
  for(const hero of ['mara','adam']){
   const samples=await page.evaluate(async hero=>{
    const T=await import('three'),{AssetManager}=await import('./src/render/assets.js'),{createCharacterRig}=await import('./src/player/animation.js');
    const renderer=new T.WebGLRenderer(),assets=new AssetManager(renderer,2);
    const library=await (await fetch('./public/assets/models/characters/'+hero+'-motion.json')).json();
    const poses={};
    for(const [name,[duration,loop]] of Object.entries(library)){
      const rig=await createCharacterRig(assets,hero);
      const joints=Object.entries(rig.bones).filter(([k])=>/^Bip01_(Pelvis|Spine\d?|Head|Neck|[LR]_(Thigh|Calf|Foot|Toe0|Clavicle|UpperArm|Forearm|Hand))$/.test(k));
      const bind=joints.map(([,bone])=>bone.getWorldQuaternion(new T.Quaternion()).invert());
      const pelvis=rig.bones.Bip01_Pelvis,pos=new T.Vector3(),quat=new T.Quaternion();
      const speed=({walk:1.28,jog:2.2,sprint:3.44,wade:1.82,stealth:.93,balance:.72})[name]||0;
      const state={grounded:name!=='jump',horizontalSpeed:speed,crouching:['stealth','downed','crawl','roll'].includes(name),
        aiming:['aim','draw','release'].includes(name),bowDraw:name==='draw'?1:0,
        mode:({hang:'ledge',mantle:'mantle',rope:'rope',dial:'interact',lever:'interact',collect:'interact'})[name]||'normal'};
      for(let i=0;i<30;i++)rig.update(1/60,state);
      const clips=rig.getAnimationQA().clips;
      const walk=clips.find(c=>c.name==='walk'||c.name==='stroll');
      const count=Math.ceil(30*(walk&&speed&&name!=='balance'?walk.duration/walk.timeScale:duration));
      const frames=[];
      for(let i=0;i<=count;i++){
        const t=i/count;
        state.action=name;
        if(name==='jump')rig.root.position.y=4.2*t*(1-t);
        if(name==='draw')state.bowDraw=t;
        if(name==='roll'){
          rig.root.rotation.x=t*Math.PI*2;
          rig.root.position.set(0,.52*(1-Math.cos(t*Math.PI*2)),-.52*Math.sin(t*Math.PI*2));
        }
        rig.update(1/30,state);
        const qa=rig.getAnimationQA();
        if(qa.invalidBones.length||qa.expedition.action!==name)throw Error('Pose failed '+name);
        const rotations=joints.map(([,b],j)=>b.getWorldQuaternion(quat).multiply(bind[j]).toArray());
        frames.push([pelvis.getWorldPosition(pos).toArray(),rotations,qa.expedition.offsetMm]);
      }
      if(loop)frames[count]=frames[0];
      poses[name]={names:joints.map(([name])=>name),frames};
      rig.dispose();
    }
    assets.dispose();renderer.dispose();
    return poses;
   },hero);
   console.log(hero,Object.keys(samples).length,Object.values(samples).reduce((sum,c)=>sum+c.frames.length,0),'frames');
   fs.writeFileSync('/tmp/'+hero+'-poses.json',JSON.stringify(samples));
  }
 }finally{await browser.close()}
})();
