import { CONFIG } from '../core/config.js';

export function hasHeadroomClearance(physics, pos, standingHeight = CONFIG.player.standingHeight) {
  const startY = pos.y + 0.55;
  const needDist = Math.max(0.4, standingHeight - 0.55);
  const r = CONFIG.player.radius * 0.85;
  const offsets = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r])];
  return offsets.every(([x, z]) => !physics.castRay(pos.x + x, startY, pos.z + z, 0, 1, 0, needDist + 0.08).hit);
}

export function findValidatedLedge(physics, pos, forwardX, forwardZ) {
  const reach = CONFIG.player.ledgeReachDist;
  const minH = CONFIG.player.ledgeMinHeight;
  const maxH = CONFIG.player.ledgeMaxHeight;

  // Check registered climbable ledge boxes first
  for (const b of physics.staticBoxes) {
    if (!b.active || !b.isLedge) continue;
    const heightDiff = b.maxY - pos.y;
    if (heightDiff < minH || heightDiff > maxH) continue;

    // Nearest point on box XZ face
    const cx = Math.max(b.minX, Math.min(pos.x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
    const dx = cx - pos.x;
    const dz = cz - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > reach || dist < 0.05) continue;

    const nx = dx / dist;
    const nz = dz / dist;
    const facing = nx * forwardX + nz * forwardZ;
    if (facing < 0.48) continue;

    // Landing clearance probe on top of ledge
    const landX = cx + nx * 0.65;
    const landZ = cz + nz * 0.65;
    const landY = b.maxY;
    const margin = CONFIG.player.radius + 0.03;
    if (landX < b.minX + margin || landX > b.maxX - margin ||
        landZ < b.minZ + margin || landZ > b.maxZ - margin) continue;
    if (!hasHeadroomClearance(physics, { x: landX, y: landY + 0.02, z: landZ })) continue;

    return {
      id: b.id,
      grabX: cx - nx * (CONFIG.player.radius + 0.03),
      grabY: b.maxY - 1.52,
      grabZ: cz - nz * (CONFIG.player.radius + 0.03),
      landX,
      landY: landY + 0.02,
      landZ,
      facingYaw: Math.atan2(nx, nz)
    };
  }
  return null;
}

export function sweepCameraDistance(physics, pivot, dirX, dirY, dirZ, desiredDist) {
  const hit = physics.castRay(pivot.x, pivot.y, pivot.z, dirX, dirY, dirZ, desiredDist + 0.25);
  if (!hit.hit) return desiredDist;
  return Math.max(0.05, Math.min(desiredDist, hit.distance - CONFIG.camera.collisionRadius));
}

export function probeGroundHeight(physics, x, z, maxY = 50) {
  const hit = physics.castRay(x, maxY, z, 0, -1, 0, maxY + 40);
  if (hit.hit) return hit.y;
  return physics.heightSampler ? physics.heightSampler(x, z) : 0;
}
