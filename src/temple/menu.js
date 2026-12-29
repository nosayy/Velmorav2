import {profiles,defaults,load,save,write,activeSlot,checkpointAt} from './preferences.js';

const $=q=>document.querySelector(q), root=$('#main-menu');
const params=new URLSearchParams(location.search),home=params.has('menu');
const settings=load();
if(Object.hasOwn(profiles,params.get('quality')))settings.quality=params.get('quality');
let slot=activeSlot(),hero=settings.protagonist,opener=null;
const controls={
  quality:$('#setting-quality'),sensitivity:$('#setting-sensitivity'),cameraShake:$('#setting-shake'),
  brightness:$('#setting-brightness'),showFps:$('#setting-fps'),subtitleSize:$('#setting-subsize')
};
for(const [id,p] of Object.entries(profiles))controls.quality.add(new Option(p.label,id));
function reflect(){
  for(const [key,el] of Object.entries(controls)){
    if(el.type==='checkbox')el.checked=settings[key];
    else el.value=settings[key];
  }
  const p=profiles[settings.quality];
  $('#quality-summary').textContent='Mierka do '+p.ratio+'× · Tiene '+p.shadow+' px · Odrazy '+p.reflection+' px';
  $('#brightness-value').textContent=settings.brightness+' %';
  $('#sensitivity-value').textContent=settings.sensitivity.toFixed(1)+'×';
  $('#settings-note').textContent='Zmeny sa ukladajú automaticky. Detaily prostredia a vyhladzovanie sa načítajú pri ďalšom spustení scény.';
}
function persist(){
  $('#storage-error').hidden=save(settings);
  reflect();
  window.dispatchEvent(new CustomEvent('velmora-settings',{detail:{...settings}}));
}
for(const [key,el] of Object.entries(controls)){
  el.addEventListener('input',()=>{
    settings[key]=el.type==='checkbox'?el.checked:el.type==='range'?el.valueAsNumber:el.value;
    persist();
  });
}
$('#reset-settings').onclick=()=>{
  for(const key of Object.keys(controls))settings[key]=defaults[key];
  persist();
};
function tab(name){
  root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===name));
  root.querySelectorAll('[data-group]').forEach(e=>e.hidden=e.dataset.group!==name);
}
function refresh(){
  const found=checkpointAt(slot,hero),name=hero==='mara'?'Mara Voss':'Adam';
  const position=id=>id==='1'?'Pozícia I':'Pozícia II';
  const state=id=>{
    const cp=checkpointAt(id,hero);
    if(cp?.stage==='terrace'&&cp.survey?.camp===true)return 'Zelené údolie';
    return ({owl:'Oko sovy',gallery:'Sieň lúčov',lit:'Rozžiarená sieň',sluice:'Otvorený odtok',terrace:'Terasa'})[cp?.stage]||(cp?'Katakomby':'Voľná');
  };
  $('#selection').textContent=name+'  ·  '+position(slot)+'  ·  '+(found?state(slot):'Vodopád');
  root.querySelectorAll('[data-continue]').forEach(b=>b.disabled=!found);
  root.querySelectorAll('[data-hero]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hero===hero));
  root.querySelectorAll('[data-slot]').forEach(b=>{
    b.setAttribute('aria-pressed',b.dataset.slot===slot);
    b.textContent=position(b.dataset.slot)+' · '+state(b.dataset.slot);
  });
  $('#overwrite').textContent=found?'Týmto nahradíš uložený postup. '+name+' · '+position(slot):'Výprava začne na brehu pri vodopáde.';
  $('#begin').textContent=found?'Prepísať a začať odznova':'Začať výpravu';
}
function open(name,button){
  if(button&&!root.classList.contains('subview'))opener=button;
  root.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==name);
  root.classList.toggle('subview',!!name);
  root.hidden=!home&&!name;
  if(!home)$('#shade').inert=!!name;
  if(name==='settings')tab('graphics');
  refresh();
  $('.menu-shell').scrollTop=0;
  if(name)$(`[data-panel="${name}"] button:not(:disabled)`)?.focus({preventScroll:true});
  else opener?.focus({preventScroll:true});
}
function start(fresh){
  if(!fresh&&!checkpointAt(slot,hero))return;
  const query=new URLSearchParams({hero,slot,quality:settings.quality});
  if(fresh)query.set('new','1');
  location.href='./temple.html?'+query;
}
root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.tab)tab(d.tab);
  else if(d.open)open(d.open,b);
  else if('back' in d)open('');
  else if('new' in d)open('new',b);
  else if('continue' in d)start(false);
  else if(b.id==='begin')start(true);
  else if(d.hero||d.slot){
    if(d.hero){hero=d.hero;settings.protagonist=hero;$('#storage-error').hidden=save(settings);}
    if(d.slot){slot=d.slot;$('#storage-error').hidden=write('velmora.active-slot',slot);}
    refresh();
  }
});
$('#pause-settings').onclick=e=>open('settings',e.currentTarget);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&root.classList.contains('subview')){
    e.stopPropagation();open('');
  }
},true);
window.addEventListener('pageshow',e=>{
  if(e.persisted){Object.assign(settings,load());slot=activeSlot();hero=settings.protagonist;reflect();open('');}
});
reflect();refresh();root.hidden=!home;
