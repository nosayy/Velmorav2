import { CONFIG } from '../core/config.js';

export class CoopReplication {
  constructor(transport, events) {
    this.transport = transport;
    this.events = events;
    this.remoteState = null; // smoothed remote state
    this.remoteTarget = null;
    this._sendTimer = 0;

    this.events.on('net:state', (p) => {
      this.remoteTarget = p;
      if (!this.remoteState) {
        this.remoteState = { ...p };
      }
    });

    this.events.on('net:peer_disconnected', () => {
      this.remoteState = null;
      this.remoteTarget = null;
    });
  }

  tickSend(dt, localPayload) {
    if (!this.transport.connected) return;
    this._sendTimer += dt;
    if (this._sendTimer >= 1 / CONFIG.net.tickHz) {
      this._sendTimer = 0;
      this.transport.sendState(localPayload);
    }
  }

  interpolateRemote(dt) {
    if (!this.remoteTarget || !this.remoteState) return null;
    const t = Math.min(1, dt * 11);
    const rs = this.remoteState;
    const rt = this.remoteTarget;

    rs.x += (rt.x - rs.x) * t;
    rs.y += (rt.y - rs.y) * t;
    rs.z += (rt.z - rs.z) * t;

    let dyaw = rt.yaw - rs.yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    rs.yaw += dyaw * t;

    rs.speed = rt.speed;
    rs.crouch = rt.crouch;
    rs.grounded = rt.grounded;
    rs.downed = rt.downed;
    rs.hp = rt.hp;
    rs.protagonist = rt.protagonist;
    return rs;
  }
}
