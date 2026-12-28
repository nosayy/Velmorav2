// Fixed-step close combat. All displacement goes through the normal Jolt controller.
export class CloseCombat {
  constructor(){this.reset();}
  reset(){this.pending=null;this.dodge=null;this.cooldown=0;}
  startStrike(guard){
    if(this.cooldown>0)return false;
    this.pending={guard,time:.18};this.cooldown=.82;return true;
  }
  startDodge(intent,yaw){
    const length=Math.hypot(intent.moveX,intent.moveY);
    if(this.cooldown>0||!(length>.35))return false;
    this.dodge={x:intent.moveX/length,y:intent.moveY/length,yaw,time:.5};
    this.cooldown=1.1;return true;
  }
  steer(dt,intent,yaw){
    const d=this.dodge;
    if(!d)return;
    const c=Math.cos(yaw-d.yaw),s=Math.sin(yaw-d.yaw);
    intent.moveX=d.x*c+d.y*s;intent.moveY=d.y*c-d.x*s;intent.sprint=true;
    d.time-=dt;if(d.time<=0)this.dodge=null;
  }
  tick(dt,valid,resolve){
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(!valid){this.pending=this.dodge=null;return;}
    if(this.pending&&(this.pending.time-=dt)<=0){
      const {guard}=this.pending;this.pending=null;resolve(guard);
    }
  }
}
