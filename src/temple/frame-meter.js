// Display local RAF intervals only when requested. A background tab must not
// inject a single, arbitrarily long frame into the next sample.
export function frameMeter(renderer){
  const label=document.getElementById('meter'),samples=[];
  let previous=null,start=null;
  function reset(){
    previous=start=null;
    samples.length=0;
  }
  document.addEventListener('visibilitychange',reset);
  let enabled=false,profile,verbose;
  function update(now){
    if(!enabled)return;
    if(document.hidden||now===0)return;
    if(previous===null){start=previous=now;return;}
    samples.push(now-previous);previous=now;
    if(now-start<1500||samples.length<5)return;
    samples.sort((a,b)=>a-b);
    const fps=(samples.length*1000/(now-start)).toFixed(1);
    const p95=samples[Math.ceil(samples.length*.95)-1].toFixed(1);
    const {calls,triangles}=renderer.info.render;
    label.hidden=false;
    label.textContent=fps+' FPS'+(verbose?' · '+profile+' · p95 '+p95+' ms\n'+calls+' volaní · '+triangles+' trojuholníkov':'');
    start=now;samples.length=0;
  }
  return {update,configure(on,name,detail){
    enabled=on;profile=name;verbose=detail;label.hidden=true;reset();
  },dispose(){document.removeEventListener('visibilitychange',reset);}};
}
