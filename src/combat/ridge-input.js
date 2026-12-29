import {CombatTouchInput} from '../input/combat-touch.js';

// Keep the temple stick and look surface. Only the two contextual slots
// become combat pointers. A cancelled hold must never consume an arrow.
export function ridgeInput(hero,cam,a,b){
  const queue=[];
  let enabled=false,owner=null;
  const primary=hero==='mara'?'aim':'heavy';
  function enqueue({action,phase,pointerId}){
    if(action==='dodge'){queue.push('dodge');return;}
    if(phase==='start'&&owner===null){owner=pointerId;queue.push('start');}
    else if(owner===pointerId&&phase!=='start'){owner=null;queue.push(phase);}
  }
  const adapter=new CombatTouchInput(document.querySelector('#touch-controls'),{
    onAction:enqueue,onLook:(x,y)=>cam.applyLook(x*.78,y*.78)
  });
  // Slide the bow thumb onto dodge, leaving the other thumb on movement.
  function slide(e){
    if(!enabled||primary!=='aim'||owner!==e.pointerId)return;
    const rect=b.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
    owner=null;
    queue.push('slide');
  }
  let padHeld=false;
  function gamepad(input){
    if(input.padDodge)queue.push('dodge');
    if(input.padPrimary&&!padHeld)enqueue({action:primary,phase:'start',pointerId:'pad'});
    if(!input.padPrimary&&padHeld)enqueue({action:primary,phase:input.padPrimary===false?'end':'cancel',pointerId:'pad'});
    padHeld=!!input.padPrimary;
  }
  function key(e){
    if(!enabled||e.repeat)return;
    if(e.code==='KeyE')enqueue({action:primary,phase:e.type==='keydown'?'start':'end',pointerId:'key'});
    if(e.code==='KeyF'&&e.type==='keydown')queue.push('dodge');
  }
  function cancel(){
    adapter.reset();owner=null;padHeld=false;queue.length=0;queue.push('cancel');
  }
  function enable(value){
    if(value===enabled)return;
    enabled=value;adapter.setEnabled(value);
    if(value){a.dataset.combatAction=primary;b.dataset.combatAction='dodge';}
    else{delete a.dataset.combatAction;delete b.dataset.combatAction;cancel();}
  }
  window.addEventListener('pointerup',slide,true);
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);
  window.addEventListener('blur',cancel);window.addEventListener('orientationchange',cancel);
  return {queue,enable,cancel,gamepad,dispose(){
    enable(false);adapter.dispose();
    window.removeEventListener('pointerup',slide,true);
    window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);
    window.removeEventListener('blur',cancel);window.removeEventListener('orientationchange',cancel);
  }};
}
