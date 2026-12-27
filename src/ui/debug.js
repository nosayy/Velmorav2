export function installDebugPanel(readState) {
  const enabled = new URLSearchParams(location.search).get('debug') === '1';
  // Always expose the collapsed QA toggle during development.
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 76px);right:8px;z-index:2147483647;font:12px monospace;color:#e5f4e8;max-width:95vw;pointer-events:auto';
  const shadow=host.attachShadow({mode:'open'});
  shadow.innerHTML='<style>button{background:#17251e;color:#fff;border:1px solid #799786;border-radius:6px;padding:8px;font:inherit;touch-action:manipulation}section{background:rgba(9,17,13,.95);padding:10px;width:min(330px,85vw);max-height:65vh;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0;user-select:text}header{display:flex;gap:6px;flex-wrap:wrap}</style><button id="toggle">DEBUG</button><section hidden><header><button id="copy">Kopírovať report</button><button id="close">Zavrieť</button></header><pre></pre></section>';
  document.body.append(host);
  const panel=shadow.querySelector('section'), out=shadow.querySelector('pre');
  let report='';
  const refresh=()=>{
    if(panel.hidden)return;
    try{const s=readState();report=JSON.stringify(s,null,2);out.textContent=report;}catch(e){out.textContent=String(e);}
  };
  const toggle=()=>{panel.hidden=!panel.hidden;refresh();};
  shadow.querySelector('#toggle').onclick=toggle;
  shadow.querySelector('#close').onclick=()=>{panel.hidden=true;};
  shadow.querySelector('#copy').onclick=async(e)=>{
    try{await navigator.clipboard.writeText(report);e.target.textContent='Skopírované';}catch{e.target.textContent='Kopírovanie zlyhalo';}
  };
  for(const name of ['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','click'])host.addEventListener(name,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{if(e.code==='F3'){e.preventDefault();toggle();}});
  if(enabled){panel.hidden=false;refresh();}
  setInterval(refresh,500);
}
