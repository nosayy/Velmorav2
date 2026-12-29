const root=document.querySelector('#main-menu');
if(root){
 const settingsKey='velmora_settings_v1';
 const defaults={sensitivity:1,quality:'high',cameraShake:true};
 let settings={...defaults};
 try{settings={...defaults,...JSON.parse(localStorage.getItem(settingsKey)||'{}')}}catch{}
 const panels=[...root.querySelectorAll('[data-panel]')];
 const open=name=>{panels.forEach(p=>p.hidden=p.dataset.panel!==name);root.classList.toggle('subview',!!name)};
 root.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open)));
 root.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>open('')));
 const activeSlot=()=>localStorage.getItem('velmora.active-slot')||'1';
 const start=(fresh=false)=>{location.href='./temple.html?hero=mara&slot='+activeSlot()+'&quality='+encodeURIComponent(settings.quality)+(fresh?'&new=1':'')};
 root.querySelectorAll('[data-continue]').forEach(b=>b.addEventListener('click',()=>start(false)));
 root.querySelectorAll('[data-new]').forEach(b=>b.addEventListener('click',()=>{try{localStorage.removeItem('velmora.eclipse.'+activeSlot()+'.mara')}catch{}start(true)}));
 root.querySelectorAll('[data-slot]').forEach(b=>b.addEventListener('click',()=>{localStorage.setItem('velmora.active-slot',b.dataset.slot);root.querySelectorAll('[data-slot]').forEach(x=>x.classList.toggle('selected',x===b));refreshContinue()}));
 const refreshContinue=()=>{let found=false;try{const saved=localStorage.getItem('velmora.eclipse.'+activeSlot()+'.mara');if(saved==='open')found=true;else if(saved){const data=JSON.parse(saved);found=!!data&&Number.isFinite(data.x)&&Number.isFinite(data.y)&&Number.isFinite(data.z)}}catch{}const b=document.querySelector('#menu-continue');if(b){b.disabled=!found;b.title=found?'Pokračovať od uloženého kontrolného bodu':'V tejto pozícii zatiaľ nie je postup'}};
 root.querySelectorAll('[data-slot]').forEach(b=>b.classList.toggle('selected',b.dataset.slot===activeSlot()));
 const sensitivity=document.querySelector('#setting-sensitivity'),quality=document.querySelector('#setting-quality'),shake=document.querySelector('#setting-shake');
 if(sensitivity)sensitivity.value=settings.sensitivity;
 if(quality)quality.value=settings.quality;
 if(shake)shake.checked=!!settings.cameraShake;
 const persist=()=>{settings.sensitivity=Number(sensitivity.value);settings.quality=quality.value;settings.cameraShake=shake.checked;try{localStorage.setItem(settingsKey,JSON.stringify(settings))}catch{}};
 [sensitivity,quality,shake].forEach(el=>el?.addEventListener('input',persist));
 [sensitivity,quality,shake].forEach(el=>el?.addEventListener('change',persist));
 refreshContinue();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('subview'))open('')});
}