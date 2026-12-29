/**
 * Deterministic, scene-independent combat rules for the first VELMORA combat lab.
 * Rendering, animation, physics, networking and UI are intentionally separate.
 */
export const COMBAT_TUNING = Object.freeze({
  maxHealth: 100,
  maxStamina: 100,
  maxArrows: 12,
  bowDrawSeconds: 0.9,
  bowCooldown: 0.55,
  arrowTravelSeconds: 0.28,
  arrowDamageMin: 12,
  arrowDamageMax: 30,
  lightDamage: 14,
  lightCooldown: 0.42,
  heavyDamageMin: 22,
  heavyDamageMax: 42,
  heavyChargeSeconds: 1.1,
  dodgeCost: 24,
  dodgeDuration: 0.58,
  dodgeInvulnerability: 0.82,
  enemyAttackRange: 3.15,
  staminaRegenPerSecond: 18,
  enemyWindupSeconds: 0.72,
  enemyDamage: 20
});

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const BOW_DRAW_KEYS = Object.freeze([[0,0],[.12,.12],[.65,.9],[.9,1]]);
const BOW_RELEASE_KEYS = Object.freeze([[0,1],[.04,.18],[.10,0],[.33,0]]);

function sampleKeys(keys,time){
  const t=clamp(time,keys[0][0],keys[keys.length-1][0]);
  for(let i=1;i<keys.length;i++){
    const [t1,v1]=keys[i],[t0,v0]=keys[i-1];
    if(t<=t1)return v0+(v1-v0)*((t-t0)/Math.max(1e-6,t1-t0));
  }
  return keys[keys.length-1][1];
}

/** Normalized bow-string morph value shared by gameplay and the Combat Lab. */
export function bowMorphValue(state){
  if(!state||state.hero!=='mara')return 0;
  if(state.animationAction==='release'){
    const elapsed=.33-clamp(state.animationActionTime||0,0,.33);
    return clamp(state.releaseDraw||0,0,1)*sampleKeys(BOW_RELEASE_KEYS,elapsed);
  }
  if(state.aiming)return sampleKeys(BOW_DRAW_KEYS,clamp(state.bowDraw||0,0,COMBAT_TUNING.bowDrawSeconds));
  return 0;
}

export function createCombatState(hero = 'mara') {
  if (hero !== 'mara' && hero !== 'adam') throw new Error('Unknown VELMORA hero: ' + hero);
  return {
    hero,
    health: COMBAT_TUNING.maxHealth,
    downed: false,
    animationAction: null,
    animationActionTime: 0,
    stamina: COMBAT_TUNING.maxStamina,
    arrows: hero === 'mara' ? COMBAT_TUNING.maxArrows : 0,
    aiming: false,
    bowDraw: 0,
    releaseDraw: 0,
    heavyCharging: false,
    heavyCharge: 0,
    dodgeTime: 0,
    invulnerability: 0,
    attackCooldown: 0,
    projectiles: [],
    enemy: { health: 60, attackPhase: 'ready', windup: 0 },
    playerDistance: 0,
    defeated: false
  };
}

export function beginAim(state) {
  if (state.hero !== 'mara' || (state.defeated || state.downed)) return false;
  state.aiming = true;
  state.animationAction = 'aim';
  state.animationActionTime = 0.34;
  return true;
}

export function cancelAim(state) {
  if (!state.aiming) return false;
  state.aiming = false;
  state.bowDraw = 0;
  return true;
}

export function fireArrow(state) {
  if (state.hero !== 'mara' || !state.aiming || state.arrows <= 0 ||
      state.attackCooldown > 0 || state.defeated || state.downed) return false;
  const draw = clamp(state.bowDraw / COMBAT_TUNING.bowDrawSeconds, 0, 1);
  const damage = Math.round(COMBAT_TUNING.arrowDamageMin +
    (COMBAT_TUNING.arrowDamageMax - COMBAT_TUNING.arrowDamageMin) * draw);
  state.arrows -= 1;
  state.releaseDraw = draw;
  state.animationAction = 'release';
  state.animationActionTime = 0.33;
  state.attackCooldown = COMBAT_TUNING.bowCooldown;
  state.projectiles.push({ remaining: COMBAT_TUNING.arrowTravelSeconds, damage });
  state.bowDraw = 0;
  return true;
}

export function lightAttack(state) {
  if (state.hero !== 'adam' || state.attackCooldown > 0 || state.defeated ||
      state.stamina < 8 || state.downed) return false;
  state.stamina -= 8;
  state.animationAction = 'strike';
  state.animationActionTime = 0.55;
  state.attackCooldown = COMBAT_TUNING.lightCooldown;
  applyEnemyDamage(state, COMBAT_TUNING.lightDamage);
  return true;
}

export function beginHeavyAttack(state) {
  if (state.hero !== 'adam' || state.attackCooldown > 0 || state.defeated ||
      state.stamina < 18 || state.heavyCharging || state.downed) return false;
  state.heavyCharging = true;
  state.heavyCharge = 0;
  return true;
}

export function releaseHeavyAttack(state) {
  if (!state.heavyCharging || state.defeated || state.downed) return false;
  const ratio = clamp(state.heavyCharge / COMBAT_TUNING.heavyChargeSeconds, 0, 1);
  const cost = 18 + Math.round(12 * ratio);
  if (state.stamina < cost) {
    state.heavyCharging = false;
    state.heavyCharge = 0;
    return false;
  }
  state.stamina -= cost;
  state.animationAction = 'strike';
  state.animationActionTime = 0.55;
  state.attackCooldown = 0.7;
  state.heavyCharging = false;
  state.heavyCharge = 0;
  applyEnemyDamage(state, Math.round(
    COMBAT_TUNING.heavyDamageMin +
    (COMBAT_TUNING.heavyDamageMax - COMBAT_TUNING.heavyDamageMin) * ratio
  ));
  return true;
}

export function dodge(state) {
  if (state.defeated || state.downed || state.dodgeTime > 0 || state.stamina < COMBAT_TUNING.dodgeCost) return false;
  state.stamina -= COMBAT_TUNING.dodgeCost;
  state.animationAction = 'roll';
  state.animationActionTime = 0.5;
  state.dodgeTime = COMBAT_TUNING.dodgeDuration;
  state.invulnerability = COMBAT_TUNING.dodgeInvulnerability;
  return true;
}

export function startEnemyAttack(state) {
  if (state.defeated || state.downed || state.enemy.health <= 0 || state.enemy.attackPhase !== 'ready') return false;
  state.enemy.attackPhase = 'windup';
  state.enemy.windup = COMBAT_TUNING.enemyWindupSeconds;
  return true;
}

export function stepCombat(state, dt) {
  const delta = clamp(Number(dt) || 0, 0, 0.1);
  if (state.defeated || state.downed) return;
  state.attackCooldown = Math.max(0, state.attackCooldown - delta);
  state.animationActionTime = Math.max(0, state.animationActionTime - delta);
  if (state.animationActionTime === 0) {
    if (state.animationAction === 'release') state.releaseDraw = 0;
    state.animationAction = null;
  }
  state.dodgeTime = Math.max(0, state.dodgeTime - delta);
  state.invulnerability = Math.max(0, state.invulnerability - delta);
  if (state.hero === 'mara' && state.aiming && state.arrows > 0) {
    state.bowDraw = Math.min(COMBAT_TUNING.bowDrawSeconds, state.bowDraw + delta);
  }
  if (state.heavyCharging) {
    state.heavyCharge = Math.min(COMBAT_TUNING.heavyChargeSeconds, state.heavyCharge + delta);
  }
  if (state.dodgeTime === 0 && !state.heavyCharging) {
    state.stamina = Math.min(COMBAT_TUNING.maxStamina,
      state.stamina + COMBAT_TUNING.staminaRegenPerSecond * delta);
  }

  for (const projectile of state.projectiles) projectile.remaining -= delta;
  const impacts = state.projectiles.filter(p => p.remaining <= 0);
  state.projectiles = state.projectiles.filter(p => p.remaining > 0);
  for (const projectile of impacts) {
    if (projectile.hit !== false) applyEnemyDamage(state, projectile.damage);
  }

  if (state.enemy.attackPhase === 'windup') {
    state.enemy.windup -= delta;
    if (state.enemy.windup <= 0) {
      state.enemy.attackPhase = 'ready';
      if (state.invulnerability <= 0 && state.playerDistance <= COMBAT_TUNING.enemyAttackRange) {
        state.health = Math.max(0, state.health - COMBAT_TUNING.enemyDamage);
        if (state.health === 0) {
          state.downed = true;
          state.aiming = false;
          state.heavyCharging = false;
          state.animationAction = 'downed';
          state.animationActionTime = 0.69;
          state.projectiles.length = 0;
        }
      }
    }
  }
}

function applyEnemyDamage(state, amount) {
  if (state.enemy.health <= 0) return;
  state.enemy.health = Math.max(0, state.enemy.health - amount);
  if (state.enemy.health === 0) {
    state.defeated = true;
    state.aiming = false;
    state.heavyCharging = false;
    state.animationAction = 'downed';
    state.animationActionTime = 0.69;
    state.projectiles.length = 0;
  }
}
