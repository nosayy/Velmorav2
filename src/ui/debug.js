export function installDebugPanel(readState,setOverlay=()=>{}) {
  const enabled = new URLSearchParams(location.search).get('debug') === '1';
  const host=document.createElement('div');
  host.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 76px);right:8px;z-index:2147483647;font:12px monospace;color:#e5f4e8;max-width:95vw;pointer-events:auto';
  const shadow=host.attachShadow({mode:'open'});
  shadow.innerHTML='<style>button{background:#17251e;color:#fff;border:1px solid #799786;border-radius:6px;padding:9px;font:inherit;touch-action:manipulation}button[aria-pressed=true]{background:#d5b16b;color:#111}section{background:rgba(9,17,13,.97);padding:10px;width:min(420px,85vw);max-height:65vh;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0;user-select:text}header,nav{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}h3{margin:0 0 8px;color:#d5b16b}</style><button id="toggle">DEBUG</button><section hidden><h3>VELMORA QA ENGINE</h3><header><button id="copy">Kopírovať stručný</button><button id="export">Celý JSON</button><button id="freeze">Pozastaviť výpis</button><button id="overlay" aria-pressed="false">3D kolízie</button><button id="close">Zavrieť</button></header><nav></nav><pre></pre></section>';
  document.body.append(host);
  const syncModal=()=>{host.hidden=!!document.querySelector('.modal-backdrop:not(.hidden)');};
  const watcher=new MutationObserver(syncModal);
  document.querySelectorAll('.modal-backdrop').forEach(el=>watcher.observe(el,{attributes:true,attributeFilter:['class']}));
  const panel=shadow.querySelector('section'),out=shadow.querySelector('pre'),nav=shadow.querySelector('nav');
  const pick=(s,keys)=>Object.fromEntries(keys.map(k=>[k,s[k]]));
  const brief=s=>({build:s.build,mode:s.mode,sector:s.activeSector,quality:s.quality,fps:s.fpsEstimate,scale:s.adaptiveScale,adaptiveChanges:s.adaptiveChanges,budget:s.frameBudget,streaming:s.streamingQA,contactTransitions:s.physicsQA?.character?.contactTransitions,actualSpeed:s.speed,physicsSpeed:s.physicsHorizontalSpeed,shaderWarmup:s.shaderWarmup,gpuEstimate:s.gpuEstimate,playSeconds:s.playSeconds,puzzleSeconds:s.puzzleSeconds,benchmark:s.benchmark,timing:s.timing,render:s.render,checks:s.gameplayQA?.checks,modules:{total:s.gameplayQA?.selfTests?.total,passed:s.gameplayQA?.selfTests?.passed},live:s.gameplayQA?.testRun?.results,errors:s.gameplayQA?.runtimeErrors,listenerErrors:s.gameplayQA?.listenerErrors,assetsFailed:s.assetsFailed});
  const tabs={
    'Stručný':brief,
    'Prehľad':s=>({...pick(s,['version','build','mode','activeSector','fpsEstimate','physicsBackend','assetsFailed']),checks:s.gameplayQA?.checks}),
    'Hráč':s=>({...pick(s,['protagonist','pos','grounded','crouching','health','speed','traversal','camera']),downed:s.gameplayQA?.downed,context:s.gameplayQA?.context,actions:s.gameplayQA?.actions,movement:s.gameplayQA?.movement}),
    'Fyzika':s=>({...pick(s,['physicsBackend','physicsQA','pos','grounded','crouching','traversal']),traversalQA:s.gameplayQA?.traversalQA,groundY:s.gameplayQA?.groundY,yaw:s.gameplayQA?.yaw,velocity:s.gameplayQA?.velocity,jumpBuffer:s.gameplayQA?.jumpBuffer,coyoteTimer:s.gameplayQA?.coyoteTimer,crouchIntent:s.gameplayQA?.crouchIntent}),
    'Animácie':s=>pick(s,['animState','animClips','animationQA','speed','grounded','crouching','traversal']),
    'Svet':s=>pick(s,['activeSector','streamingQA','worldState','topSceneMeshes','assetsLoaded','assetStats','assetsFailed']),
    'Príbeh':s=>({...pick(s,['questFlags','checkpointId','playSeconds']),campaign:s.gameplayQA?.campaign,objective:s.gameplayQA?.objective,inventory:s.gameplayQA?.inventory,saveExists:s.gameplayQA?.saveExists,saveQA:s.gameplayQA?.saveQA}),
    'CO-OP':s=>s.gameplayQA?.network,
    'Výkon':s=>pick(s,['shaderWarmup','avgFrameMs','fpsEstimate','quality','adaptiveScale','frameBudget','assetStats','timing','benchmark','gpu','viewport','render','jsHeapMB','softwareRenderer']),
    'Testy':s=>({modules:s.gameplayQA?.selfTests,live:s.gameplayQA?.testRun}),
    'Kontroly':s=>({checks:s.gameplayQA?.checks,note:'Kontroly stavu, nie automatické funkčné testy.'}),
    'Záznam':s=>pick(s.gameplayQA||{},['eventCounts','recentEvents','listenerErrors','runtimeErrors','flightRecorder']),
    'Všetko':s=>s
  };
  let selected='Stručný',frozen=false,snapshot=null,report='';
  function capture(){report=JSON.stringify(readState(),null,2);snapshot=JSON.parse(report);return snapshot;}
  function refresh(){if(panel.hidden)return;try{const s=frozen&&snapshot?snapshot:capture();out.textContent=JSON.stringify(tabs[selected](s)??null,null,2);}catch(e){out.textContent=String(e);}}
  for(const name of Object.keys(tabs)){const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(name===selected));b.onclick=()=>{selected=name;for(const t of nav.children)t.setAttribute('aria-pressed',String(t===b));refresh();};nav.append(b);}
  let overlay=false;shadow.querySelector('#overlay').onclick=e=>{overlay=!overlay;setOverlay(overlay);e.target.setAttribute('aria-pressed',String(overlay));};
  const toggle=()=>{panel.hidden=!panel.hidden;refresh();};
  shadow.querySelector('#toggle').hidden=!enabled;
  shadow.querySelector('#toggle').onclick=toggle;
  shadow.querySelector('#close').onclick=()=>{panel.hidden=true;};
  shadow.querySelector('#freeze').onclick=e=>{frozen=!frozen;e.target.textContent=frozen?'Obnoviť výpis':'Pozastaviť výpis';refresh();};
  shadow.querySelector('#copy').onclick=async e=>{try{if(!frozen||!snapshot)capture();await navigator.clipboard.writeText(JSON.stringify(brief(snapshot),null,2));e.target.textContent='Skopírované';}catch{e.target.textContent='Kopírovanie zlyhalo';}};
  shadow.querySelector('#export').onclick=e=>{try{if(!frozen||!snapshot)capture();const url=URL.createObjectURL(new Blob([report],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='velmora-qa-'+String(snapshot.build||'unknown').replace(/[^a-zA-Z0-9-]/g,'')+'-'+Date.now()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(err){out.textContent=String(err);}};
  for(const name of ['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','click'])host.addEventListener(name,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{if(e.code==='F3'){e.preventDefault();toggle();}});
  if(enabled){panel.hidden=false;refresh();}
  setInterval(()=>{if(!frozen)refresh();},1000);
}
