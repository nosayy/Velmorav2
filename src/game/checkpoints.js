export class CheckpointSystem {
  constructor(checkpoints, events) {
    this.checkpoints = checkpoints;
    this.events = events;
    this.activeId = checkpoints[0]?.id || 'cp_camp';
    this.visited = new Set([this.activeId]);
    this.retryDelay = 0;
  }

  getActive() {
    return this.checkpoints.find((c) => c.id === this.activeId) || this.checkpoints[0];
  }

  checkTrigger(playerPos, onSave, flags={}, dt=0) {
    this.retryDelay = Math.max(0, this.retryDelay - Math.max(0, Number.isFinite(dt)?dt:0));
    if(this.retryDelay>0)return null;
    for (const cp of this.checkpoints) {
      if ((cp.requires && !flags[cp.requires]) || this.visited.has(cp.id)) continue;
      const dist = Math.hypot(playerPos.x - cp.x, playerPos.z - cp.z);
      const heightOK = !Number.isFinite(cp.y) || (Number.isFinite(playerPos.y) && Math.abs(playerPos.y-cp.y) <= (cp.heightTolerance ?? 2));
      if (dist < cp.radius && heightOK) {
        const previous = this.activeId;
        this.activeId = cp.id;
        let saved;
        try { saved = onSave?.(cp); } catch { saved = false; }
        if(saved===false){this.activeId=previous;this.retryDelay=2;return null;}
        this.visited.add(cp.id);
        this.events.emit('checkpoint:reached', cp);
        return cp;
      }
    }
    return null;
  }

  restore(id) {
    const found = this.checkpoints.find((c) => c.id === id);
    if (found) {
      this.retryDelay=0;
      this.activeId = found.id;
      this.visited = new Set(this.checkpoints.slice(0,this.checkpoints.indexOf(found)+1).map(cp=>cp.id));
    }
  }

  reset() {
    this.retryDelay=0;
    this.activeId = this.checkpoints[0]?.id || 'cp_camp';
    this.visited = new Set([this.activeId]);
  }
}
