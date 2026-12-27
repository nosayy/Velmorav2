export class EventBus {
  constructor() {
    this._listeners = new Map();
    this.qaCounts=Object.create(null);this.qaHistory=[];this.qaErrors=[];
  }

  on(event, handler) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(handler);
    return () => this.off(event, handler);
  }

  once(event, handler) {
    const off = this.on(event, (payload) => {
      off();
      handler(payload);
    });
    return off;
  }

  off(event, handler) {
    const set = this._listeners.get(event);
    if (set) {
      set.delete(handler);
      if (set.size === 0) this._listeners.delete(event);
    }
  }

  emit(event, payload) {
    this.qaCounts[event]=(this.qaCounts[event]||0)+1;
    if(!['net:state','net:snapshot'].includes(event)){
      const detail={};
      for(const k of ['id','name','value','status','currentObjectiveKey','isHost'])if(['string','number','boolean'].includes(typeof payload?.[k]))detail[k]=String(payload[k]).slice(0,120);
      this.qaHistory.push({atMs:Math.round(performance.now()),event,detail});
      if(this.qaHistory.length>100)this.qaHistory.shift();
    }
    const set = this._listeners.get(event);
    if (!set) return;
    for (const handler of [...set]) {
      try {
        handler(payload);
      } catch (err) {
        this.qaErrors.push({event,message:String(err?.message||err).slice(0,300)});if(this.qaErrors.length>30)this.qaErrors.shift();
        console.error(`[EventBus] Error in listener for "${event}":`, err);
      }
    }
  }

  clear() {
    this._listeners.clear();
  }
}
