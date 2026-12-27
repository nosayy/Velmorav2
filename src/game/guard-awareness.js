// Pure perception state; caller supplies Jolt visibility and reachable navigation.
export class GuardAwareness {
  constructor() { this.reset(); }
  reset() {
    this.state = 'patrol';
    this.lastKnown = null;
    this.suspicion = 0;
    this.searchTime = 0;
  }
  update(dt, {visible=false, distance=Infinity, crouched=false, position=null, noise=null}={}) {
    if (!Number.isFinite(dt) || dt <= 0) return this.state;
    dt = Math.min(dt, 0.1);
    const valid = p => p && Number.isFinite(p.x) && Number.isFinite(p.z);
    const sees = visible && valid(position) && distance >= 0 && distance <= (crouched ? 8 : 15);
    if (sees) {
      this.lastKnown = {x:position.x,z:position.z};
      this.suspicion = Math.min(1,this.suspicion + dt * (crouched ? 0.65 : 1.8));
      this.searchTime = 5;
      if (this.suspicion >= 1 || this.state === 'chase') this.state = 'chase';
      else this.state = 'investigate';
    } else {
      if (this.state === 'chase') this.state = 'search';
      if (valid(noise) && this.state !== 'search') {
        this.lastKnown = {x:noise.x,z:noise.z};
        this.searchTime = 5;
        this.state = 'investigate';
      }
      this.suspicion = Math.max(0,this.suspicion-dt*0.3);
      this.searchTime = Math.max(0,this.searchTime-dt);
      if (this.searchTime === 0) {
        this.state = 'patrol';
        this.lastKnown = null;
      }
    }
    return this.state;
  }
}
