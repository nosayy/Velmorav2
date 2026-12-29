import { CONFIG } from '../core/config.js';
import { probeGroundHeight } from '../physics/queries.js';

export class PlayerController {
  constructor(physics, traversal, events, startPos) {
    this.physics = physics;
    this.traversal = traversal;
    this.events = events;

    this.pos = { x: startPos.x, y: startPos.y, z: startPos.z };
    this.prevPos = { ...this.pos };
    this.vel = { x: 0, y: 0, z: 0 };
    this.yaw = Math.PI; // Facing -Z into the valley

    this.grounded = true;
    this.groundY = startPos.y;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.peakAirY = startPos.y;

    this.crouchIntent = false;
    this.crouching = false;
    this.health = CONFIG.player.maxHealth;
    this.downed = false;
    this.reviveProgress = 0;
    this.turnBank = 0;
    this.footstepTimer = 0;
    this.actualHorizontalSpeed = 0;
    this.lanternOn = true;

    this.physics.createCharacter(this.pos);
  }

  teleport(x, y, z, yaw = this.yaw) {
    this.actualHorizontalSpeed = 0;
    this.pos.x = x;
    this.pos.y = y;
    this.pos.z = z;
    this.prevPos.x = x;
    this.prevPos.y = y;
    this.prevPos.z = z;
    this.vel.x = 0;
    this.vel.y = 0;
    this.vel.z = 0;
    this.yaw = yaw;
    this.grounded = true;
    this.peakAirY = y;
    this.traversal.reset();
    this.physics.setCharacterPosition(x, y, z);
  }

  toggleCrouch() {
    this.crouchIntent = !this.crouchIntent;
  }

  damage(amount, source = 'hazard') {
    if (this.downed) return;
    this.health = Math.max(0, this.health - amount);
    this.events.emit('player:damaged', { amount, health: this.health, source });
    if (this.health <= 0) {
      this.downed = true;
      this.reviveProgress = 0;
      this.events.emit('player:downed', { source });
    }
  }

  heal(amount) {
    this.health = Math.min(CONFIG.player.maxHealth, this.health + amount);
    this.events.emit('player:healed', { health: this.health });
  }

  revive(healthFraction = 0.65) {
    this.downed = false;
    this.health = Math.round(CONFIG.player.maxHealth * healthFraction);
    this.reviveProgress = 0;
    this.events.emit('player:revived', { health: this.health });
  }

  update(dt, intent, cameraYaw) {
    this.actualHorizontalSpeed = 0;
    this.prevPos.x = this.pos.x;
    this.prevPos.y = this.pos.y;
    this.prevPos.z = this.pos.z;

    if (this.downed) {
      this.vel.x = 0;
      this.vel.z = 0;
      this.vel.y = 0;
      return;
    }

    // Handle active traversal lock (ledge/mantle/interact)
    if(this.traversal.mode==='rope'&&intent.ropeReleasePressed&&this.traversal.detachRope(this.pos)){
      this.grounded=true;this.peakAirY=this.pos.y;
      intent={...intent,moveX:0,moveY:0,jumpPressed:false,crouchPressed:false};
    }
    const trav = this.traversal.update(dt, this.pos, intent);
    if (trav.locked) {
      this.physics.setCharacterPosition(this.pos.x, this.pos.y, this.pos.z);
      if(trav.mode==='rope'){
        this.vel.x=this.vel.y=this.vel.z=0;
        this.grounded=false;this.peakAirY=this.pos.y;this.coyoteTimer=this.jumpBufferTimer=0;
      }
      if (typeof trav.yaw === 'number') this.yaw = trav.yaw;
      if (trav.mode === 'ledge' && intent.jumpPressed) {
        this.traversal.startMantle(this.pos);
      } else if (trav.mode === 'ledge' && intent.crouchPressed) {
        this.traversal.cancelLedge();
        this.vel.y = -1.5;
      }
      this.groundY = probeGroundHeight(this.physics, this.pos.x, this.pos.z, this.pos.y + 0.5);
      return;
    }

    // Stealth / crouch toggle + automatic safe low-passage crouch
    if (intent.crouchPressed) this.crouchIntent = !this.crouchIntent;
    const mustCrouch = !this.traversal.canStand(this.pos);
    const wantCrouch = this.crouchIntent || mustCrouch;
    if (wantCrouch !== this.crouching) {
      if (!wantCrouch && !this.traversal.canStand(this.pos)) {
        // Headroom blocked — remain crouched safely
        this.crouching = true;
      } else {
        const ok = this.physics.setCharacterCrouch(wantCrouch);
        if (ok) this.crouching = wantCrouch;
      }
    }

    // Compute world-space movement vector relative to cameraYaw
    let mx = intent.moveX;
    let mz = intent.moveY;
    const mag = Math.hypot(mx, mz);
    if (mag > 1) {
      mx /= mag;
      mz /= mag;
    }

    // Camera forward projected onto XZ plane
    const fwdX = -Math.sin(cameraYaw);
    const fwdZ = -Math.cos(cameraYaw);
    const rightX = Math.cos(cameraYaw);
    const rightZ = -Math.sin(cameraYaw);

    const wishX = rightX * mx + fwdX * mz;
    const wishZ = rightZ * mx + fwdZ * mz;
    const wishMag = Math.hypot(wishX, wishZ);

    const stride = intent.trailStride && wishMag > .72 ? 1.15 : 1;
    const targetSpeed = this.crouching
      ? CONFIG.player.crouchSpeed
      : intent.sprint
        ? CONFIG.player.sprintSpeed * stride
        : wishMag > 0.72
          ? CONFIG.player.jogSpeed * stride
          : CONFIG.player.walkSpeed;

    const targetVx = wishX * targetSpeed;
    const targetVz = wishZ * targetSpeed;

    const isIdleInput = wishMag < 0.05 && !intent.jumpPressed;
    const accel = this.grounded
      ? (isIdleInput ? CONFIG.player.acceleration * 1.4 : CONFIG.player.acceleration)
      : CONFIG.player.acceleration * CONFIG.player.airControl;
    const blend = Math.min(1, accel * dt);
    this.vel.x += (targetVx - this.vel.x) * blend;
    this.vel.z += (targetVz - this.vel.z) * blend;
    if (this.grounded && isIdleInput && Math.hypot(this.vel.x, this.vel.z) < 0.09) {
      this.vel.x = 0;
      this.vel.z = 0;
    }

    // Smooth yaw orientation toward movement direction + slight banking
    if (wishMag > 0.12) {
      const targetYaw = Math.atan2(wishX, wishZ);
      let deltaYaw = targetYaw - this.yaw;
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      this.yaw += deltaYaw * Math.min(1, dt * 11.5);
      this.turnBank = Math.max(-0.08, Math.min(0.08, -deltaYaw * 0.16));
    } else {
      this.turnBank *= Math.max(0, 1 - dt * 12);
    }

    // Manual jump with coyote time & jump buffering (no infinite jump)
    if (this.grounded) {
      this.coyoteTimer = CONFIG.player.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (intent.jumpPressed) {
      this.jumpBufferTimer = CONFIG.player.jumpBufferTime;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && !mustCrouch &&
        (!this.crouching || this.physics.setCharacterCrouch(false))) {
      this.vel.y = CONFIG.player.jumpVelocity;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      if (this.crouching) {
        this.crouching = false;
        this.crouchIntent = false;
      } else {
        this.crouchIntent = false;
      }
      this.peakAirY = this.pos.y;
      this.events.emit('player:jump', { x: this.pos.x, y: this.pos.y, z: this.pos.z });
    }

    // Gravity (only when airborne — never accumulate downward push while standing on ground)
    if (!this.grounded) {
      this.vel.y = Math.max(-28, this.vel.y + CONFIG.sim.gravity * dt);
      if (this.pos.y > this.peakAirY) this.peakAirY = this.pos.y;
    } else if (this.vel.y < 0) {
      this.vel.y = 0;
    }

    // Step single authoritative physics simulation
    const wasGrounded = this.grounded;
    const isStandingIdle = this.grounded && isIdleInput && Math.hypot(this.vel.x, this.vel.z) < 0.01;
    let res;
    if (this.physics.backend === 'jolt') {
      res = this.physics.stepCharacter(dt, this.vel, { idle: isStandingIdle });
    } else {
      const h = this.crouching ? CONFIG.player.crouchHeight : CONFIG.player.standingHeight;
      res = this.physics.resolveFallbackCapsule(this.pos, this.vel, dt, h);
    }

    this.pos.x = res.x;
    this.pos.y = res.y;
    this.pos.z = res.z;
    const displacement = Math.hypot(this.pos.x-this.prevPos.x,this.pos.z-this.prevPos.z);
    this.actualHorizontalSpeed = dt>0 && Number.isFinite(displacement) ? Math.min(CONFIG.player.sprintSpeed*1.5,displacement/dt) : 0;
    this.vel.x = res.vx;
    this.vel.y = res.vy;
    this.vel.z = res.vz;
    this.grounded = res.grounded;
    if (this.grounded && !res.onSteep && this.vel.y < 0) {
      this.vel.y = 0;
    }
    if (this.grounded && !res.onSteep && isStandingIdle) {
      this.vel.x = 0;
      this.vel.z = 0;
    }

    // Try automatic validated ledge grab while airborne near climbable edge
    if (!this.grounded && this.traversal.tryLedgeGrab(this.pos, this.yaw, this.vel.y)) {
      this.vel.x = 0;
      this.vel.y = 0;
      this.vel.z = 0;
      return;
    }

    // Landing detection + believable fall damage
    if (!wasGrounded && this.grounded) {
      const drop = Math.max(0, this.peakAirY - this.pos.y);
      this.events.emit('player:land', { drop, hard: drop > 4.2 });
      if (drop >= CONFIG.player.fallDamageThreshold) {
        const dmg = Math.min(85, Math.round((drop - CONFIG.player.fallDamageThreshold + 1) * 14));
        this.damage(dmg, 'fall');
      }
      this.peakAirY = this.pos.y;
    } else if (this.grounded) {
      this.peakAirY = this.pos.y;
    }

    // Surface-aware footstep cadence
    const hSpeed = this.actualHorizontalSpeed;
    if (this.grounded && hSpeed > 0.55) {
      this.footstepTimer -= dt * (hSpeed / 2.6);
      if (this.footstepTimer <= 0) {
        this.footstepTimer = this.crouching ? 0.58 : 0.44;
        this.events.emit('player:footstep', {
          x: this.pos.x,
          y: this.pos.y,
          z: this.pos.z,
          speed: hSpeed,
          crouching: this.crouching
        });
      }
    }

    // Out-of-bounds valley cliff recovery
    if (this.pos.y < -18) {
      this.events.emit('player:fell_abyss');
    }

    this.groundY = this.grounded ? this.pos.y : probeGroundHeight(this.physics, this.pos.x, this.pos.z, this.pos.y + 0.4);
  }

  getInterpolated(alpha, out) {
    out.x = this.prevPos.x + (this.pos.x - this.prevPos.x) * alpha;
    out.y = this.prevPos.y + (this.pos.y - this.prevPos.y) * alpha;
    out.z = this.prevPos.z + (this.pos.z - this.prevPos.z) * alpha;
    return out;
  }

  getHorizontalSpeed() {
    return this.actualHorizontalSpeed;
  }
}
