import {earned,available,useKit} from '../game/field-kit.js?v=054';

export function renderKit({progress,loc,save,resume,encounter,player,traversal,redraw}){
  const panel=document.getElementById('field-kit');
  const sk=loc.locale==='sk';
  panel.hidden=false;
  const stock=document.createElement('strong');
  stock.textContent=(sk?'Materiál ':'Supplies ')+(earned(progress.graph)-progress.kit.spent)
    +(sk?' · Návnady ':' · Lures ')+progress.kit.lures+'/2';
  const hint=document.createElement('p');
  hint.textContent=sk?'Výroba stojí 1 materiál. Na dvore píly polož návnadu a do 4 s sa ukry. Priláka najbližšiu pokojnú hliadku do 20 m.':'Crafting costs 1 supply. Plant in the mill yard and hide within 4 s. Attracts the nearest idle patrol within 20 m.';
  const mapTitle=document.createElement('strong');
  mapTitle.textContent=sk?'Preskúmané oblasti':'Discovered areas';
  mapTitle.style.cssText='display:block;margin-top:12px';
  const mapList=document.createElement('p');
  const sectorLabels=sk?{
    ch01_camp:'Expedičný tábor',ch01_storm_forest:'Búrkový prales',ch01_flood_station:'Zatopená stanica',
    ch01_sawmill:'Stará píla',ch01_ridge_quarry:'Hrebeň a lom',ch01_gorge:'Horská priepasť',
    ch01_rockfall_shelter:'Úkryt po zosuve',ch01_underground_intake:'Podzemný kanál'
  }:{
    ch01_camp:'Expedition Camp',ch01_storm_forest:'Storm Forest',ch01_flood_station:'Flood Station',
    ch01_sawmill:'Old Sawmill',ch01_ridge_quarry:'Ridge & Quarry',ch01_gorge:'Mountain Gorge',
    ch01_rockfall_shelter:'Rockfall Shelter',ch01_underground_intake:'Underground Intake'
  };
  const discovered=[...(progress.discoveredSectors||[])];
  mapList.textContent=discovered.length?discovered.map(id=>sectorLabels[id]).filter(Boolean).join(' · '):(sk?'Zatiaľ neobjavené':'Nothing discovered yet');
  mapList.style.cssText='font-size:13px;line-height:1.55;opacity:.82';
  panel.replaceChildren(stock,hint,mapTitle,mapList);
  function button(action,label){
    const btn=document.createElement('button');
    btn.type='button';btn.className='btn-secondary';btn.id='kit-'+action;
    btn.style.cssText='padding:8px;margin:0 4px 6px 0;min-height:44px';
    btn.textContent=label;
    const planting=action==='plant';
    const allowed=()=>available(progress,action)&&!player.downed&&(!planting||
      traversal.mode==='normal'&&encounter?.canPlant(player));
    btn.disabled=!allowed();
    btn.onclick=()=>{
      if(!btn.isConnected||document.getElementById('journal-modal').classList.contains('hidden')||!allowed())return;
      if(planting?encounter.plant(player):useKit(progress,action,save)){
        if(planting)resume();
        else redraw();
      }else hint.textContent=loc.t('hud.save_failed');
    };
    panel.append(btn);
  }
  button('lure',sk?'Vyrobiť návnadu':'Craft lure');
  if(progress.arrows!==null)button('arrows',sk?'+3 šípy':'+3 arrows');
  button('plant',sk?'Položiť tu':'Plant here');
}
