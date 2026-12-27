// Each milestone depends on everything above it. Optional discoveries live in inventory.
export const route = [
  ['campLogRead','reach_camp_log'],
  ['signalFound','signal'],
  ['pumpBalanced','pump'],
  ['lineSecured','secure'],
  ['evacuated','evacuate'],
  ['riverCrossed','cross_river'],
  ['gorgeReached','reach_gorge'],
  ['counterweightTaken','find_weight'],
  ['bridgeLowered','rig'],
  ['ridgeReached','bridge'],
  ['shelterReached','reach_shelter'],
  ['recordingFound','recording'],
  ['passageOpen','passage'],
  ['chapter1Complete','finish_ch1']
];

export class QuestSystem {
  constructor(events) {
    this.events = events;
    this.flags = Object.fromEntries(route.map(([key]) => [key,false]));
  }
  next() { return route.find(([key]) => !this.flags[key])?.[0]; }
  canCompleteChapter() { return route.slice(0,-1).every(([key]) => this.flags[key]); }
  setFlag(name) {
    if (!name || this.next() !== name) return false;
    this.flags[name] = true;
    this.events.emit('quest:updated',{name,value:true,currentObjectiveKey:this.getCurrentObjectiveKey()});
    return true;
  }
  getCurrentObjectiveKey() {
    return 'obj.'+(route.find(([key])=>!this.flags[key])?.[1] || 'complete');
  }
  serialize() { return {...this.flags}; }
  restore(saved = {}) {
    // Older builds had no rescue or door mechanism. Keep earned downstream progress.
    const legacy = !Object.hasOwn(saved,'signalFound');
    let valid = true;
    for (const [key] of route) {
      let done = saved[key] === true;
      if (legacy && ['signalFound','pumpBalanced','lineSecured','evacuated'].includes(key)) done = saved.riverCrossed === true;
      if (legacy && key === 'ridgeReached') done = saved.shelterReached === true;
      if (legacy && ['recordingFound','passageOpen'].includes(key)) done = saved.chapter1Complete === true;
      valid = valid && done;
      this.flags[key] = valid;
    }
    this.events.emit('quest:updated',{currentObjectiveKey:this.getCurrentObjectiveKey()});
  }
  reset() { this.restore({}); }
}
