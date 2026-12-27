export class QuestSystem {
  constructor(events) {
    this.events = events;
    this.flags = {
      campLogRead: false,
      riverCrossed: false,
      gorgeReached: false,
      counterweightTaken: false,
      bridgeLowered: false,
      shelterReached: false,
      chapter1Complete: false
    };
  }

  canCompleteChapter() {
    return ['campLogRead','riverCrossed','gorgeReached','counterweightTaken','bridgeLowered','shelterReached'].every(k=>this.flags[k]===true);
  }

  setFlag(name, value = true) {
    if(name==='chapter1Complete' && value && !this.canCompleteChapter())return;
    if (this.flags[name] === value) return;
    this.flags[name] = value;
    this.events.emit('quest:updated', { name, value, currentObjectiveKey: this.getCurrentObjectiveKey() });
  }

  getCurrentObjectiveKey() {
    if (!this.flags.campLogRead) return 'obj.reach_camp_log';
    if (!this.flags.riverCrossed) return 'obj.cross_river';
    if (!this.flags.gorgeReached) return 'obj.reach_gorge';
    if (!this.flags.bridgeLowered) return 'obj.find_weight';
    if (!this.flags.shelterReached) return 'obj.reach_shelter';
    return 'obj.finish_ch1';
  }

  serialize() {
    return { ...this.flags };
  }

  restore(saved) {
    if (!saved || typeof saved !== 'object') return;
    for (const k of Object.keys(this.flags)) {
      if (typeof saved[k] === 'boolean') this.flags[k] = saved[k];
    }
    this.events.emit('quest:updated', { currentObjectiveKey: this.getCurrentObjectiveKey() });
  }

  reset() {
    for (const k of Object.keys(this.flags)) this.flags[k] = false;
    this.events.emit('quest:updated', { currentObjectiveKey: this.getCurrentObjectiveKey() });
  }
}
