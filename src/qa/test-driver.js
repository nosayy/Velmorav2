export class TestDriver {
  constructor(extended=false){this.extended=extended;this.reset();}
  reset(){this.index=0;this.elapsed=0;this.done=false;}
  sample(dt){
    const steps=[{duration:1,moveX:0,moveY:0},{duration:2,moveX:0,moveY:1},{duration:1,moveX:0,moveY:0},{duration:2,moveX:1,moveY:0},{duration:1,moveX:0,moveY:0}];
    if(this.extended)steps.push({duration:2,moveX:0,moveY:0,jumpPressed:true},{duration:1,moveX:0,moveY:0,crouchPressed:true},{duration:1,moveX:0,moveY:0,crouchPressed:true});
    if(this.done)return {moveX:0,moveY:0,done:true};
    const s=steps[this.index];
    const result={moveX:s.moveX,moveY:s.moveY,done:false,jumpPressed:!!s.jumpPressed&&this.elapsed===0,crouchPressed:!!s.crouchPressed&&this.elapsed===0};
    this.elapsed+=Math.max(0,Number.isFinite(dt)?dt:0);
    if(this.elapsed+1e-9>=s.duration){this.elapsed=0;this.index++;if(this.index===steps.length)this.done=true;}
    return result;
  }
}
