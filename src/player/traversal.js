import {RopeTraversal} from './rope-traversal.js?v=049';
import { CONFIG } from '../core/config.js';
import { clearApproach, supported, findValidatedLedge, hasHeadroomClearance } from '../physics/queries.js?v=044';

export class TraversalSystem {
  constructor(physics, events) {
    this.physics = physics;
    this.rope=new RopeTraversal(physics);
    this.events = events;

    this.mode = 'normal'; // normal | ledge | mantle | interact
    this.activeLedge = null;
    this.mantleTimer = 0;
    this.regrabDelay=0;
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
    if (this.mode !== 'normal' || this.regrabDelay>0) return false;
    if (velocityY > 3.2) return false;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const ledge = findValidatedLedge(this.physics, pos, fx, fz);
    if (!ledge) return false;

    this.activeLedge = ledge;
    this.gripTime=0;
    this.gripStart={x:pos.x,y:pos.y,z:pos.z};
    this.mode = 'ledge';
    this.events.emit('player:ledge_grab', ledge);
    return true;
  }

  startMantle(pos) {
    if (this.mode !== 'ledge' || !this.activeLedge) return false;
    if(!clearApproach(this.physics,pos,this.activeLedge))return false;
    this.mode = 'mantle';
    this.mantleTimer = 0;
    this.mantleStart = { x: pos.x, y: pos.y, z: pos.z };
    this.events.emit('player:mantle_start', this.activeLedge);
    return true;
  }

  cancelLedge() {
    if (this.mode !== 'ledge') return false;
    this.release();
    return true;
  }

  triggerInteract(duration = 0.55) {
    if (this.mode !== 'normal') return;
    this.mode = 'interact';
    this.interactTimer = duration;
  }

  release(){
    this.reset();
    this.regrabDelay=.45;
  }

  startRope(pos,route,end){
    if(this.mode!=='normal'||!this.rope.attach(pos,route,end))return false;
    this.mode='rope';return true;
  }
  detachRope(pos){
    const result=this.rope.detach(pos);
    if(!result)return false;
    this.mode='normal';this.events.emit('player:rope_detached',result);return true;
  }

  update(dt, pos, intent={}) {
    if(this.mode==='rope'){
      this.rope.step(dt,pos,intent.moveY);
      return {locked:true,mode:'rope',yaw:0};
    }
    this.regrabDelay=Math.max(0,this.regrabDelay-dt);
    const l=this.activeLedge;
    if(l && !supported(this.physics,l)){
      this.release();
      return {locked:false,mode:'normal'};
    }
    if (this.mode === 'ledge' && l) {
      this.gripTime+=dt;
      const t=Math.min(1,this.gripTime/.12);
      const next={
        x:this.gripStart.x+(l.grabX-this.gripStart.x)*t,
        y:this.gripStart.y+(l.grabY-this.gripStart.y)*t,
        z:this.gripStart.z+(l.grabZ-this.gripStart.z)*t
      };
      if(!this.physics.sweeps.clear(pos,next)){
        this.release();
        return {locked:false,mode:'normal'};
      }
      Object.assign(pos,next);
      return {locked:true,yaw:l.facingYaw,mode:'ledge'};
    }

    if (this.mode === 'mantle' && l) {
      this.mantleTimer += dt;
      const t = Math.min(1, this.mantleTimer / CONFIG.player.mantleDuration);
      // Clear the lip vertically before crossing it. Test the actual segment
      // again each step in case a solid was enabled after the initial sweep.
      const rise=Math.min(1,t/.56);
      const forward=Math.max(0,(t-.56)/.44);
      const smooth=v=>v*v*(3-2*v);
      const start=this.mantleStart;
      const next={
        x:start.x+(l.landX-start.x)*smooth(forward),
        y:start.y+(l.landY-start.y)*smooth(rise),
        z:start.z+(l.landZ-start.z)*smooth(forward)
      };
      if(!this.physics.sweeps.clear(pos,next)){
        this.release();
        return {locked:false,mode:'normal'};
      }
      Object.assign(pos,next);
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
    this.rope.reset();
    this.mode = 'normal';
    this.activeLedge = null;
    this.mantleTimer = 0;
    this.regrabDelay=0;
    this.interactTimer = 0;
  }
}
