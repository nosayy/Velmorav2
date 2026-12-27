export const BRIDGE={startX:-11,endX:-4,z:-307,weightY:4.9,pivotZ:-311.8,endZ:-338.2,deckY:4.18,length:26.4};
export const weightPosition=t=>({x:BRIDGE.startX+(BRIDGE.endX-BRIDGE.startX)*t,y:BRIDGE.weightY,z:BRIDGE.z});
export class BridgeMechanism {
  constructor(){this.reset();}
  reset(solution=null){
    this.pinned=!!solution;this.hooked=solution==='pulley';this.method=solution;this.travel=solution?1:0;this.lower=solution?1:0;
    this.moving=false;this.lowering=false;this.locked=!!solution;this.blocked=false;this.crossStage=0;
  }
  pin(){if(this.pinned||this.locked)return false;this.pinned=true;return true;}
  hook(){if(!this.pinned||this.hooked||this.method||this.locked)return false;this.hooked=true;return true;}
  start(method){
    if(!this.pinned||this.locked||this.travel>=1||!['cart','pulley'].includes(method)||(method==='pulley'&&!this.hooked||method==='cart'&&this.hooked)||this.method&&this.method!==method)return false;
    this.method=method;this.moving=true;return true;
  }
  release(){
    if(!this.pinned||!this.method||this.travel<1||this.lowering||this.locked)return false;
    this.lowering=true;return true;
  }
  tick(dt,{cartNearby=false,pulleyNearby=false,moveWeight,moveDeck}){
    if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.1,dt);this.blocked=false;
    if(this.moving&&this.travel<1&&(this.method==='cart'?cartNearby:pulleyNearby)){
      const next=Math.min(1,this.travel+dt*(this.method==='cart'?1.25:1.05)/7);
      if(moveWeight(next)){this.travel=next;if(next===1)this.moving=false;}else this.blocked=true;
    }
    if(this.lowering&&!this.locked){
      const next=Math.min(1,this.lower+dt*.36);
      if(moveDeck(next)){this.lower=next;if(next===1){this.locked=true;this.lowering=false;}}else this.blocked=true;
    }
  }
  observe(p,grounded){
    if(!this.locked||!p||![p.x,p.y,p.z].every(Number.isFinite))return;
    if(this.crossStage===3)return;
    const inside=Math.abs(p.x)<1.55&&Math.abs(p.y-BRIDGE.deckY)<.38;
    if(!inside){if(this.crossStage>0&&(Math.abs(p.x)>2||p.y<BRIDGE.deckY-.5))this.crossStage=0;return;}
    if(!grounded)return;
    if(p.z>BRIDGE.pivotZ-1.6&&p.z<BRIDGE.pivotZ+.9)this.crossStage=1;
    else if(this.crossStage===1&&p.z<-324&&p.z>-327)this.crossStage=2;
    else if(this.crossStage===2&&p.z<BRIDGE.endZ+1.2&&p.z>BRIDGE.endZ-1.2)this.crossStage=3;
  }
}
