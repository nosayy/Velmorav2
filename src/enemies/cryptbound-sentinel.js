/**
 * Deterministic first-enemy brain for VELMORA V2.
 * Scene/physics adapters provide distances, line of sight and hit events.
 * This module never moves a Three.js object or applies damage by itself.
 */
export const SENTINEL_TUNING = Object.freeze({
  sightRange: 10, hearingRange: 14, loseSightSeconds: 3.2,
  alertSeconds: 0.65, attackRange: 1.8, attackWindup: 0.72,
  attackRecovery: 1.05, attackCooldown: 1.35, returnTolerance: 0.8,
  patrolPause: 1.1, maxHealth: 100, damage: 18
});
const clampDt = dt => Math.max(0, Math.min(Number(dt) || 0, 0.1));
const distance = n => Number.isFinite(n) ? Math.max(0, n) : Infinity;

export function createCryptboundSentinel({ patrolPoints = [], home = { x: 0, z: 0 } } = {}) {
  return {
    id: 'cryptbound_sentinel', state: 'patrol', health: SENTINEL_TUNING.maxHealth,
    home: { ...home }, patrolPoints: patrolPoints.map(p => ({ ...p })),
    patrolIndex: 0, target: null, lastKnownTarget: null,
    alertTime: 0, lostSightTime: 0, attackTime: 0, cooldown: 0,
    recoveryTime: 0, pauseTime: 0, hitTime: 0, attackSerial: 0,
    canDealDamage: false, dead: false, investigatePoint: null, searchTime: 0
  };
}

/**
 * Input: distance, hasLineOfSight, heardNoise, targetPosition,
 * atPatrolPoint and atHome. Output: semantic movement/animation intents.
 */
export function stepCryptboundSentinel(enemy, input = {}, dt = 1 / 60) {
  const delta = clampDt(dt);
  const sightDistance = distance(input.distance);
  const seesTarget = input.hasLineOfSight === true && sightDistance <= SENTINEL_TUNING.sightRange;
  const hearsTarget = input.heardNoise === true && sightDistance <= SENTINEL_TUNING.hearingRange;
  const targetPosition = input.targetPosition ? { ...input.targetPosition } : null;
  enemy.canDealDamage = false;
  enemy.cooldown = Math.max(0, enemy.cooldown - delta);
  enemy.hitTime = Math.max(0, enemy.hitTime - delta);
  enemy.recoveryTime = Math.max(0, enemy.recoveryTime - delta);
  enemy.pauseTime = Math.max(0, enemy.pauseTime - delta);

  if (enemy.dead || enemy.health <= 0) {
    enemy.dead = true; enemy.state = 'dead'; enemy.target = null;
    return intent(enemy, 'Death', 'stop', false);
  }
  if (enemy.hitTime > 0) return intent(enemy, 'Hit', 'hold', false);
  if (enemy.state === 'hit') enemy.state = enemy.stateBeforeHit || 'chase';

  if (seesTarget) {
    enemy.target = targetPosition;
    enemy.lastKnownTarget = targetPosition;
    enemy.lostSightTime = 0;
  } else enemy.lostSightTime += delta;

  if (enemy.state === 'patrol') {
    if (seesTarget || hearsTarget) {
      enemy.state = 'alert'; enemy.alertTime = SENTINEL_TUNING.alertSeconds;
      if (hearsTarget && !seesTarget) enemy.investigatePoint = targetPosition;
      return intent(enemy, 'Alert', 'face_target', false);
    }
    if (enemy.patrolPoints.length && input.atPatrolPoint) {
      enemy.patrolIndex = (enemy.patrolIndex + 1) % enemy.patrolPoints.length;
      enemy.pauseTime = SENTINEL_TUNING.patrolPause;
    }
    return intent(enemy, 'Patrol', enemy.pauseTime > 0 ? 'wait' : 'move_patrol', false);
  }
  if (enemy.state === 'alert') {
    enemy.alertTime -= delta;
    if (seesTarget) enemy.state = 'chase';
    else if (enemy.alertTime <= 0) enemy.state = enemy.investigatePoint ? 'investigate' : 'return';
    return intent(enemy, 'Alert', 'face_target', false);
  }
  if (enemy.state === 'investigate') {
    if (seesTarget) { enemy.state = 'chase'; return intent(enemy, 'Chase', 'chase_target', false); }
    if (input.atPatrolPoint || input.atHome) { enemy.state = 'return'; enemy.investigatePoint = null; }
    return intent(enemy, 'Patrol', 'investigate_noise', false);
  }
  if (enemy.state === 'chase') {
    if (seesTarget && sightDistance <= SENTINEL_TUNING.attackRange && enemy.cooldown <= 0) {
      enemy.state = 'attack_windup'; enemy.attackTime = SENTINEL_TUNING.attackWindup;
      enemy.attackSerial += 1;
      return intent(enemy, 'Attack', 'face_target', false);
    }
    if (!seesTarget && enemy.lostSightTime >= SENTINEL_TUNING.loseSightSeconds) {
      enemy.state = 'search'; enemy.searchTime = 2.8;
      return intent(enemy, 'Alert', 'search_last_known', false);
    }
    return intent(enemy, 'Chase', 'chase_target', false);
  }
  if (enemy.state === 'attack_windup') {
    if (seesTarget) enemy.target = targetPosition;
    enemy.attackTime -= delta;
    if (enemy.attackTime <= 0) {
      enemy.state = 'attack_recovery'; enemy.recoveryTime = SENTINEL_TUNING.attackRecovery;
      enemy.cooldown = SENTINEL_TUNING.attackCooldown;
      // The wind-up is a telegraph, not a guaranteed hit. Revalidate at the
      // release frame so a player who dodges or breaks line of sight is safe.
      enemy.canDealDamage = seesTarget && sightDistance <= SENTINEL_TUNING.attackRange;
      return intent(enemy, 'Attack', enemy.canDealDamage ? 'apply_melee_hit' : 'attack_whiff', enemy.canDealDamage);
    }
    return intent(enemy, 'Attack', 'hold_windup', false);
  }
  if (enemy.state === 'attack_recovery') {
    if (enemy.recoveryTime <= 0) {
      if (seesTarget) enemy.state = 'chase';
      else { enemy.state = 'search'; enemy.searchTime = 2.8; }
    }
    return intent(enemy, 'Attack', 'recover', false);
  }
  if (enemy.state === 'search') {
    enemy.searchTime -= delta;
    if (seesTarget) enemy.state = 'chase';
    else if (enemy.searchTime <= 0) enemy.state = 'return';
    return intent(enemy, 'Alert', 'search_last_known', false);
  }
  if (enemy.state === 'return') {
    if (seesTarget || hearsTarget) { enemy.state = 'alert'; enemy.alertTime = SENTINEL_TUNING.alertSeconds; }
    if (input.atHome || input.atPatrolPoint) enemy.state = 'patrol';
    return intent(enemy, 'Patrol', 'return_home', false);
  }
  return intent(enemy, 'Idle', 'hold', false);
}

export function damageCryptboundSentinel(enemy, amount) {
  if (enemy.dead || enemy.health <= 0) return { applied: 0, killed: true };
  const applied = Math.max(0, Math.min(enemy.health, Number(amount) || 0));
  enemy.health -= applied;
  if (enemy.health <= 0) { enemy.health = 0; enemy.dead = true; enemy.state = 'dead'; }
  else {
    enemy.stateBeforeHit = enemy.state === 'attack_windup' ? 'chase' : enemy.state;
    enemy.state = 'hit'; enemy.hitTime = 0.38;
  }
  return { applied, killed: enemy.dead };
}
function intent(enemy, animation, movement, canDealDamage) {
  return { state: enemy.state, animation, movement, canDealDamage,
    target: enemy.target, patrolIndex: enemy.patrolIndex, attackSerial: enemy.attackSerial };
}
