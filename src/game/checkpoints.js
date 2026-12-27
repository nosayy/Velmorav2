export class CheckpointSystem {
  constructor(checkpoints, events) {
    this.checkpoints = checkpoints;
    this.events = events;
    this.activeId = checkpoints[0]?.id || 'cp_camp';
    this.visited = new Set([this.activeId]);
  }

  getActive() {
    return this.checkpoints.find((c) => c.id === this.activeId) || this.checkpoints[0];
  }

  checkTrigger(playerPos, onSave, flags={}) {
    for (const cp of this.checkpoints) {
      if ((cp.requires && !flags[cp.requires]) || this.visited.has(cp.id)) continue;
      const dist = Math.hypot(playerPos.x - cp.x, playerPos.z - cp.z);
      if (dist < cp.radius) {
        this.visited.add(cp.id);
        this.activeId = cp.id;
        this.events.emit('checkpoint:reached', cp);
        onSave?.(cp);
        return cp;
      }
    }
    return null;
  }

  restore(id) {
    const found = this.checkpoints.find((c) => c.id === id);
    if (found) {
      this.activeId = found.id;
      this.visited = new Set(this.checkpoints.slice(0,this.checkpoints.indexOf(found)+1).map(cp=>cp.id));
    }
  }

  reset() {
    this.activeId = this.checkpoints[0]?.id || 'cp_camp';
    this.visited = new Set([this.activeId]);
  }
}
