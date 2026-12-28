import * as T from 'three';

const {Vector3,CatmullRomCurve3}=T;
const positions=new CatmullRomCurve3([
  new Vector3(1.27,2.39,43.2),new Vector3(1.06,1.21,37.7),
  new Vector3(-.25,1.31,24.3),new Vector3(0,1.65,15.3)
]);
const targets=new CatmullRomCurve3([
  new Vector3(-1.42,3.52,30.5),new Vector3(-2.95,2.68,31.17),
  new Vector3(0,2.07,8.5),new Vector3(0,3.55,-1)
]);
const stops=['forest','falls','vault','gate'];
const point=new Vector3(),target=new Vector3();

export function journey(camera,params,physics){
  const offset=new Vector3();
  const buttons=[...document.querySelectorAll('[data-view]')];
  let selected=Math.max(0,stops.indexOf(params.get('view')));
  let station=selected,from=station,started=0,duration=0;
  let clock=0;
  function show(){
    for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(i===selected));
    document.querySelector('h1').textContent=buttons[selected].dataset.title;
  }
  show();
  function select(index){
    if(index===selected)return;
    selected=index;
    from=station;
    started=clock;
    duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1050+Math.abs(index-from)*1710;
    show();
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  function place(t,az,alt,range){
    clock=t;
    const u=duration?T.MathUtils.clamp((t-started)/duration,0,1):1;
    station=T.MathUtils.lerp(from,selected,u*u*(3-2*u));
    positions.getPoint(station/3,point);
    targets.getPoint(station/3,target);
    // Keep the entire tunnel transit in its surveyed corridor. Zoom outside
    // the gate uses the lens so a closer view never enters the water curtain.
    const blend=T.MathUtils.smoothstep(station,2.45,3);
    const lens=1+(15.3-range)*.098*(1-blend);
    if(camera.zoom!==lens){camera.zoom=lens;camera.updateProjectionMatrix();}
    camera.position.copy(point);
    camera.position.x+=Math.sin(az)*range*blend;
    camera.position.z+=(Math.cos(az)*range-15.3)*blend;
    camera.position.y+=alt*blend;
    offset.subVectors(camera.position,point);
    const length=offset.length();
    if(length>.001){
      offset.normalize();
      const safe=physics.sweeps.camera(point,offset.x,offset.y,offset.z,length);
      camera.position.copy(point).addScaledVector(offset,safe);
    }
    target.x-=az*9*(1-blend);
    target.y+=alt*1.12*(1-blend);
    camera.lookAt(target);
  }
  return {place, get name(){return stops[selected]},get progress(){return station}};
}

export function inspectRoute(physics){
  const a=new Vector3(),b=new Vector3(),delta=new Vector3();
  const result={samples:0,blocked:[],minFloor:Infinity,maxFloor:-Infinity};
  for(let i=0;i<=120;i++){
    positions.getPoint(i/120,b);
    const floor=physics.castRay(b.x,b.y,b.z,0,-1,0,10);
    if(!floor.hit||floor.distance<.42)result.blocked.push({i,reason:'floor'});
    else{
      result.minFloor=Math.min(result.minFloor,floor.distance);
      result.maxFloor=Math.max(result.maxFloor,floor.distance);
    }
    if(i){
      delta.subVectors(b,a);
      const distance=delta.length();delta.normalize();
      if(physics.sweeps.camera(a,delta.x,delta.y,delta.z,distance)<distance)
        result.blocked.push({i,reason:'sphere'});
      for(const [x,y] of [[0,0],[.22,0],[-.22,0],[0,.22],[0,-.22]]){
        if(physics.castRay(a.x+x,a.y+y,a.z,delta.x,delta.y,delta.z,distance).hit)
          result.blocked.push({i,x,y});
      }
    }
    a.copy(b);result.samples++;
  }
  return result;
}
