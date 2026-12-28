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
const inner=new CatmullRomCurve3([
  new Vector3(0,1.65,15.3),new Vector3(.26,3.54,7.15),new Vector3(0,4.64,-.25),
  new Vector3(-.15,4.25,-6.8),new Vector3(-1.1,2.54,-12.4),
  new Vector3(-1.19,2.08,-14.5),new Vector3(-.62,1.85,-16.3),
  new Vector3(.13,2.26,-18.48),new Vector3(.72,2.8,-20.4)
]);
const focus=new CatmullRomCurve3([
  new Vector3(0,3.55,-1),new Vector3(0,4.46,-2),new Vector3(0,4.66,-10),
  new Vector3(0,3.67,-22),new Vector3(0,4.4,-32),new Vector3(0,4.5,-32),
  new Vector3(0,4.72,-32),new Vector3(0,5.13,-32),new Vector3(0,5.42,-32)
]);
function positionAt(s,out){
  return s<=3?positions.getPoint(s/3,out):inner.getPoint((s-3)/2,out);
}
export const doorLift=s=>7*T.MathUtils.smoothstep(s,3.035,3.38);
const stops=['forest','falls','vault','gate','crypt','owl'];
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
    duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1050+Math.abs(index-from)*1710+Math.abs(Math.max(0,index-3)-Math.max(0,from-3))*1480;
    show();
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  function place(t,az,alt,range){
    clock=t;
    const u=duration?T.MathUtils.clamp((t-started)/duration,0,1):1;
    station=T.MathUtils.lerp(from,selected,u*u*(3-2*u));
    positionAt(station,point);
    if(station<=3)targets.getPoint(station/3,target);else focus.getPoint((station-3)/2,target);
    // Keep the entire tunnel transit in its surveyed corridor. Zoom outside
    // the gate uses the lens so a closer view never enters the water curtain.
    const blend=T.MathUtils.smoothstep(station,2.45,3)*(1-T.MathUtils.smoothstep(station,3,3.26));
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

export function inspectRoute(physics,door){
  const a=new Vector3(),b=new Vector3(),delta=new Vector3();
  const result={samples:0,blocked:[],minFloor:Infinity,maxFloor:-Infinity};
  for(let i=0;i<=200;i++){
    positionAt(i/40,b);
    door.set(doorLift(i/40));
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
  result.open=physics.castRay(0,5.37,7,0,0,-1,12).hit;
  result.owl=physics.castRay(0,6,-20,0,0,-1,18);
  result.vault=physics.castRay(1,2,-18,0,1,0,22);
  door.set(0);
  result.closed=physics.castRay(0,5.37,7,0,0,-1,12).hit;
  return result;
}
