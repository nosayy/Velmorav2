// Fixed-step close-range encounter. Caller checks real poses, LOS and awareness
// both at start and impact. No damage during windup, no automatic player motion.
export const GUARD_ATTACK={windup:.9,recovery:1.75,stagger:2.1,damage:18};
export class GuardDefense{
  constructor(){this.reset();}
  reset(){this.phase='ready';this.remaining=0;}
  canDefend(eligible){return this.phase==='windup'&&eligible;}
  defend(eligible){
    if(!this.canDefend(eligible))return false;
    this.phase='stagger';this.remaining=GUARD_ATTACK.stagger;return true;
  }
  update(dt,eligible){
    if(this.phase==='ready'){
      if(eligible){this.phase='windup';this.remaining=GUARD_ATTACK.windup;}
      return false;
    }
    this.remaining=Math.max(0,this.remaining-dt);
    if(this.remaining>0)return false;
    if(this.phase==='windup'){
      this.phase='recovery';this.remaining=GUARD_ATTACK.recovery;
      return eligible;
    }
    this.phase='ready';return false;
  }
}
