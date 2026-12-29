import {CONFIG} from '../core/config.js';

// Values are caps. The pixel budget also applies to phones with very high DPR.
export const profiles={
  low:    {label:'Úsporná',   ratio:1,   pixels:670000,  shadow:512,  reflection:320, detail:false, aa:false},
  medium: {label:'Stredná',   ratio:1.25,pixels:1100000, shadow:768,  reflection:480, detail:false, aa:true},
  high:   {label:'Vysoká',    ratio:1.5, pixels:1650000, shadow:1024, reflection:640, detail:true,  aa:true},
  ultra:  {label:'Ultra',     ratio:1.75,pixels:2300000, shadow:1536, reflection:800, detail:true,  aa:true},
  extreme:{label:'Extrémna',  ratio:2,   pixels:3200000, shadow:2048, reflection:960, detail:true,  aa:true}
};
export const defaults={quality:(globalThis.navigator?.deviceMemory||8)<=4?'low':'high',
  sensitivity:1,cameraShake:true,cameraAutoCenter:true,brightness:100,showFps:false,subtitleSize:'md',protagonist:'mara'};
export function read(key){
  try{return localStorage.getItem(key);}catch{return null;}
}
export function write(key,value){
  try{localStorage.setItem(key,value);return true;}catch{return false;}
}
export function load(){
  let data;
  try{data=JSON.parse(read(CONFIG.settingsStorageKey));}catch{}
  const s={...defaults,...(data&&typeof data==='object'?data:{})};
  if(!Object.hasOwn(profiles,s.quality))s.quality=defaults.quality;
  if(!['sm','md','lg'].includes(s.subtitleSize))s.subtitleSize='md';
  if(s.protagonist!=='adam')s.protagonist='mara';
  if(typeof s.cameraAutoCenter!=='boolean')s.cameraAutoCenter=true;
  s.sensitivity=Math.max(.4,Math.min(2.2,Number(s.sensitivity)||1));
  s.brightness=Math.max(70,Math.min(130,Number(s.brightness)||100));
  return s;
}
export function save(settings){return write(CONFIG.settingsStorageKey,JSON.stringify(settings));}
export const activeSlot=()=>read('velmora.active-slot')==='2'?'2':'1';
export const slotKey=(slot,hero)=>'velmora.eclipse.'+slot+'.'+hero;
export function checkpointAt(slot,hero){
  const raw=read(slotKey(slot,hero));
  if(raw==='open')return {x:0,y:2.05,z:-5.05,yaw:Math.PI};
  try{
    const p=JSON.parse(raw);
    if(p&&[p.x,p.y,p.z].every(Number.isFinite))return p;
  }catch{}
  return null;
}
