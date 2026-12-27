import { CONFIG } from '../core/config.js';
import { findValidatedLedge, hasHeadroomClearance } from '../physics/queries.js';

export class TraversalSystem {
  constructor(physics, events) {
    this.physics = physics;
    this.events = events;

    this.mode = 'normal'; // normal | ledge | mantle | interact
    this.activeLedge = null;
    this.mantleTimer = 0;
    this.mantleStart = { x: 0, y: 0, z: 0 };
    this.interactTimer = 0;
    this.lowPassageZones = []; // array of { minX, minY, minZ, maxX, maxY, maxZ }
  }

  registerLowPassage(zone) {
    this.lowPassageZones.push(zone);
  }

  isInsideLowPassage(pos) {
    for (const z of this.lowPassageZones) {
      if (
        pos.x >= z.minX && pos.x <= z.maxX &&
        pos.y >= z.minY - 0.5 && pos.y <= z.maxY + 0.5 &&
        pos.z >= z.minZ && pos.z <= z.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  canStand(pos) {
    if (this.isInsideLowPassage(pos)) return false;
    return hasHeadroomClearance(this.physics, pos, CONFIG.player.standingHeight);
  }

  tryLedgeGrab(pos, yaw, velocityY) {
    if (this.mode !== 'normal') return false;
    if (velocityY > 3.2) return false;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const ledge = findValidatedLedge(this.physics, pos, fx, fz);
    if (!ledge) return false;

    this.activeLedge = ledge;
    this.mode = 'ledge';
    this.events.emit('player:ledge_grab', ledge);
    return true;
  }

  startMantle(pos) {
    if (this.mode !== 'ledge' || !this.activeLedge) return false;
    this.mode = 'mantle';
    this.mantleTimer = 0;
    this.mantleStart = { x: pos.x, y: pos.y, z: pos.z };
    this.events.emit('player:mantle_start', this.activeLedge);
    return true;
  }

  cancelLedge() {
    if (this.mode !== 'ledge') return false;
    this.mode = 'normal';
    this.activeLedge = null;
    return true;
  }

  triggerInteract(duration = 0.55) {
    if (this.mode !== 'normal') return;
    this.mode = 'interact';
    this.interactTimer = duration;
  }

  update(dt, pos) {
    if (this.mode === 'ledge' && this.activeLedge) {
      pos.x = this.activeLedge.grabX;
      pos.y = this.activeLedge.grabY;
      pos.z = this.activeLedge.grabZ;
      return { locked: true, yaw: this.activeLedge.facingYaw, mode: 'ledge' };
    }

    if (this.mode === 'mantle' && this.activeLedge) {
      this.mantleTimer += dt;
      const t = Math.min(1, this.mantleTimer / CONFIG.player.mantleDuration);
      // Smooth ease-out climb arc: rise up first, then step forward onto ledge
      const easeY = 1 - Math.pow(1 - t, 2.6);
      const easeXZ = t < 0.35 ? 0 : Math.min(1, (t - 0.35) / 0.65);
      const smoothXZ = easeXZ * easeXZ * (3 - 2 * easeXZ);

      pos.x = this.mantleStart.x + (this.activeLedge.landX - this.mantleStart.x) * smoothXZ;
      pos.z = this.mantleStart.z + (this.activeLedge.landZ - this.mantleStart.z) * smoothXZ;
      pos.y = this.mantleStart.y + (this.activeLedge.landY - this.mantleStart.y) * easeY;

      if (t >= 1) {
        this.mode = 'normal';
        const done = this.activeLedge;
        this.activeLedge = null;
        this.events.emit('player:mantle_done', done);
      }
      return { locked: true, mode: 'mantle' };
    }

    if (this.mode === 'interact') {
      this.interactTimer -= dt;
      if (this.interactTimer <= 0) {
        this.mode = 'normal';
      }
      return { locked: true, mode: 'interact' };
    }

    return { locked: false, mode: 'normal' };
  }

  reset() {
    this.mode = 'normal';
    this.activeLedge = null;
    this.mantleTimer = 0;
    this.interactTimer = 0;
  }
}
