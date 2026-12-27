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

  checkTrigger(playerPos, onSave) {
    for (const cp of this.checkpoints) {
      if (this.visited.has(cp.id)) continue;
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
      this.visited.add(found.id);
    }
  }

  reset() {
    this.activeId = this.checkpoints[0]?.id || 'cp_camp';
    this.visited = new Set([this.activeId]);
  }
}
