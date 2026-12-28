const root=document.querySelector('#main-menu');
if(root){
 const panels=[...root.querySelectorAll('[data-panel]')];
 const open=name=>{panels.forEach(p=>p.hidden=p.dataset.panel!==name);root.classList.toggle('subview',!!name)};
 root.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open)));
 root.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>open('')));
 const start=()=>{const slot=localStorage.getItem('velmora.active-slot')||'1';location.href='./temple.html?hero=mara&slot='+slot};
 root.querySelectorAll('[data-start]').forEach(b=>b.addEventListener('click',start));
 root.querySelectorAll('[data-slot]').forEach(b=>b.addEventListener('click',()=>{localStorage.setItem('velmora.active-slot',b.dataset.slot);root.querySelectorAll('[data-slot]').forEach(x=>x.classList.toggle('selected',x===b))}));
 const selected=localStorage.getItem('velmora.active-slot')||'1';
 root.querySelectorAll('[data-slot]').forEach(b=>b.classList.toggle('selected',b.dataset.slot===selected));
 let progress=false;try{progress=localStorage.getItem('velmora.eclipse.1.mara')==='open'}catch{}
 const cont=document.querySelector('#menu-continue');if(cont){cont.disabled=!progress;cont.title=progress?'Pokračovať v katakombách':'Zatiaľ nemáš uložený postup'}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('subview'))open('')});
}