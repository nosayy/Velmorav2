import * as THREE from 'three';
import { CONFIG } from '../core/config.js';
import { sweepCameraDistance } from '../physics/queries.js?v=044';

export class CameraController {
  constructor(camera, physics) {
    this.camera = camera;
    this.physics = physics;

    this.yaw = 0; // Looking down -Z
    this.pitch = 0.20;
    this.sensitivity = 1.0;
    this.shakeEnabled = true;

    this._curDist = CONFIG.camera.distance;
    this._curHeight = CONFIG.camera.heightStanding;
    this._pivot = new THREE.Vector3();
    this._lookTarget = new THREE.Vector3();
    this._desiredPos = new THREE.Vector3();
    this._followTarget = new THREE.Vector3();
    this._combat = 0;
    this._followInitialized = false;
    this._shakeStrength = 0;
    this._cinematicOverride = null; // { pos, target }
  }

  applyLook(dx, dy) {
    const scale = 0.0038 * this.sensitivity;
    this.yaw -= dx * scale;
    this.pitch = Math.max(
      CONFIG.camera.minPitch,
      Math.min(CONFIG.camera.maxPitch, this.pitch + dy * scale)
    );
  }

  addShake(amount) {
    if (!this.shakeEnabled) return;
    this._shakeStrength = Math.min(0.6, this._shakeStrength + amount);
  }

  setCinematicOverride(override) {
    this._cinematicOverride = override;
  }

  snapBehind(targetPos, yaw = 0) {
    this._cinematicOverride = null;
    this.yaw = yaw;
    this.pitch = 0.2;
    this._curDist = CONFIG.camera.distance;
    this._curHeight = CONFIG.camera.heightStanding;
    this._combat = 0;
    this._followInitialized = false;
    this.camera.fov = CONFIG.camera.fov;
    this.camera.updateProjectionMatrix();
    this.update(0,targetPos);
  }

  update(dt, targetPos, { crouching = false, aimMode = false, combat = false, simTime = 0 } = {}) {
    const safeDt = Math.min(Math.max(dt || 0, 0), 0.1);
    if (this._cinematicOverride) {
      const { pos, target, fov } = this._cinematicOverride;
      this.camera.position.lerp(pos, Math.min(1, safeDt * 3.8));
      this._lookTarget.lerp(target, Math.min(1, safeDt * 4.5));
      if (fov && Math.abs(this.camera.fov - fov) > 0.2) {
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, fov, Math.min(1, safeDt * 4));
        this.camera.updateProjectionMatrix();
      }
      this._applyShake(safeDt, simTime);
      this.camera.lookAt(this._lookTarget);
      return;
    }

    const targetFov = aimMode ? 44 : (this.baseFov ?? CONFIG.camera.fov) - (crouching ? 4 : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.15) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, safeDt * 7));
      this.camera.updateProjectionMatrix();
    }

    const height = crouching ? CONFIG.camera.heightCrouching : CONFIG.camera.heightStanding;
    this._curHeight = THREE.MathUtils.lerp(this._curHeight, height, 1 - Math.exp(-safeDt * 10));
    // Smoothly follow the character's world position while keeping manual
    // orbit input immediate. Vertical tracking is faster so jumps remain legible.
    if (!this._followInitialized) {
      this._followTarget.set(targetPos.x,targetPos.y,targetPos.z);
      this._followInitialized = true;
    } else if (safeDt > 0) {
      const horizontalAlpha = 1 - Math.exp(-safeDt * 13);
      const verticalAlpha = 1 - Math.exp(-safeDt * 18);
      this._followTarget.x = THREE.MathUtils.lerp(this._followTarget.x,targetPos.x,horizontalAlpha);
      this._followTarget.z = THREE.MathUtils.lerp(this._followTarget.z,targetPos.z,horizontalAlpha);
      this._followTarget.y = THREE.MathUtils.lerp(this._followTarget.y,targetPos.y,verticalAlpha);
    }
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);
    this._pivot.set(this._followTarget.x,this._followTarget.y+this._curHeight,this._followTarget.z);
    // Sweep from inside the capsule before offsetting toward the shoulder.
    // On the first crouch frame the smoothed pivot may still be inside a beam.
    const baseHeight=CONFIG.player.crouchHeight-CONFIG.camera.collisionRadius;
    if(this._curHeight>baseHeight){
      this._pivot.y=this._followTarget.y+baseHeight;
      this._curHeight=baseHeight+sweepCameraDistance(this.physics,this._pivot,0,1,0,this._curHeight-baseHeight);
      this._pivot.y=this._followTarget.y+this._curHeight;
    }
    // Give the cleaver and chest seal room beside the hero at melee range.
    this._combat = THREE.MathUtils.damp(this._combat || 0, combat ? 1 : 0, 7, safeDt);
    const offset = CONFIG.camera.shoulderOffset + this._combat * 1.65;
    const shoulder=sweepCameraDistance(this.physics,this._pivot,rightX,0,rightZ,offset);

    this._pivot.set(
      this._followTarget.x + rightX * shoulder,
      this._followTarget.y + this._curHeight,
      this._followTarget.z + rightZ * shoulder
    );

    const cosP = Math.cos(this.pitch);
    const dirX = Math.sin(this.yaw) * cosP;
    const dirY = Math.sin(this.pitch);
    const dirZ = Math.cos(this.yaw) * cosP;

    const desiredDist = aimMode
      ? CONFIG.camera.aimDistance
      : crouching
        ? CONFIG.camera.crouchDistance
        : CONFIG.camera.distance;

    const safeDist = sweepCameraDistance(this.physics, this._pivot, dirX, dirY, dirZ, desiredDist);
    // Pull in fast to avoid wall clipping, recover smoothly
    this._curDist = safeDist < this._curDist ? safeDist : THREE.MathUtils.lerp(this._curDist, safeDist, 1 - Math.exp(-safeDt * 6.5));

    this._desiredPos.set(
      this._pivot.x + dirX * this._curDist,
      this._pivot.y + dirY * this._curDist,
      this._pivot.z + dirZ * this._curDist
    );

    this.camera.position.copy(this._desiredPos);
    this._lookTarget.set(
      this._pivot.x - Math.sin(this.yaw) * 4.0,
      this._pivot.y - Math.sin(this.pitch) * 1.4,
      this._pivot.z - Math.cos(this.yaw) * 4.0
    );

    const center = this._combat * shoulder * 1.25;
    this._lookTarget.x -= rightX * center;
    this._lookTarget.z -= rightZ * center;
    if (safeDist >= desiredDist - 1e-4 && shoulder >= offset - 1e-4) {
      this._applyShake(safeDt, simTime);
      if (this._shakeStrength > 0) {
        this._desiredPos.subVectors(this.camera.position, this._pivot);
        const length = this._desiredPos.length();
        this._desiredPos.normalize();
        const d = this._desiredPos;
        const safe = sweepCameraDistance(this.physics, this._pivot, d.x, d.y, d.z, length);
        this.camera.position.copy(this._pivot).addScaledVector(d, safe);
      }
    }
    else this._shakeStrength = Math.max(0, this._shakeStrength - safeDt * 1.8);
    this.camera.lookAt(this._lookTarget);
  }

  _applyShake(dt, simTime) {
    if (this._shakeStrength <= 0.002) {
      this._shakeStrength = 0;
      return;
    }
    const s = this._shakeStrength;
    this.camera.position.x += Math.sin(simTime * 47.0) * s * 0.22;
    this.camera.position.y += Math.cos(simTime * 53.0) * s * 0.16;
    this._shakeStrength = Math.max(0, this._shakeStrength - dt * 1.8);
  }
}
