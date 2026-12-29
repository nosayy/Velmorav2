import assert from 'node:assert/strict';
import {
  COMBAT_TUNING, createCombatState, beginAim, cancelAim, fireArrow, bowMorphValue,
  lightAttack, beginHeavyAttack, releaseHeavyAttack, dodge,
  startEnemyAttack, stepCombat
} from '../src/combat/combat-state.js';

const advance = (state, seconds) => {
  let left = seconds;
  while (left > 1e-9) {
    const dt = Math.min(0.1, left);
    stepCombat(state, dt);
    left -= dt;
  }
};

// Mara: cancelling aim is free; arrows are spent on firing, damage occurs on impact.
const mara = createCombatState('mara');
assert.equal(beginAim(mara), true);
assert.equal(mara.animationAction, 'aim');
advance(mara, 0.5);
assert.equal(mara.animationAction, null, 'aim transition should finish before the draw pose');
assert.equal(cancelAim(mara), true);
assert.equal(mara.arrows, COMBAT_TUNING.maxArrows);
assert.equal(mara.bowDraw, 0);
beginAim(mara);
advance(mara, 0.9);
assert.equal(fireArrow(mara), true);
assert.equal(mara.animationAction, 'release', 'firing triggers the authored release pose');
assert.ok(Math.abs(bowMorphValue(mara)-1)<1e-9, 'release begins with the full stored string tension');
mara.animationActionTime = 0.28;
assert.ok(bowMorphValue(mara) > 0 && bowMorphValue(mara) < 0.3,
  'the string recoils smoothly instead of snapping straight to idle');
mara.animationActionTime = 0.21;
assert.equal(bowMorphValue(mara), 0, 'the string finishes its quick release recoil');
mara.animationActionTime = 0.33;
assert.equal(mara.arrows, COMBAT_TUNING.maxArrows - 1);
assert.equal(mara.enemy.health, 60, 'arrow must not deal damage before impact');
advance(mara, 0.29);
assert.equal(mara.enemy.health, 30, 'fully drawn arrow applies maximum damage on impact');
assert.equal(fireArrow(mara), false, 'bow cooldown must be respected');

// Adam: light and charged heavy attacks use stamina and have distinct damage.
const adam = createCombatState('adam');
assert.equal(adam.arrows, 0);
assert.equal(lightAttack(adam), true);
assert.equal(adam.animationAction, 'strike', 'Adam light attack triggers the authored strike pose');
assert.equal(adam.enemy.health, 46);
assert.equal(lightAttack(adam), false, 'melee cooldown must be respected');
advance(adam, 0.5);
assert.equal(beginHeavyAttack(adam), true);
advance(adam, COMBAT_TUNING.heavyChargeSeconds);
assert.equal(releaseHeavyAttack(adam), true);
assert.equal(adam.animationAction, 'strike', 'Adam heavy attack triggers the authored strike pose');
assert.equal(adam.enemy.health, 4);
assert.ok(adam.stamina < 100);

// Dodge: stamina is spent and a timed dodge avoids a telegraphed hit.
const dodger = createCombatState('adam');
assert.equal(startEnemyAttack(dodger), true);
advance(dodger, 0.4);
assert.equal(dodge(dodger), true);
advance(dodger, 0.32);
assert.equal(dodger.health, 100, 'invulnerable dodge should avoid the enemy strike');
assert.equal(dodge(dodger), false, 'dodge cannot be spammed without stamina');

// Movement ends before the full configured invulnerability window.
const timedDodge = createCombatState('adam');
assert.equal(dodge(timedDodge), true);
advance(timedDodge, COMBAT_TUNING.dodgeDuration + 0.02);
assert.equal(timedDodge.dodgeTime, 0, 'dodge movement has ended');
assert.ok(timedDodge.invulnerability > 0, 'remaining invulnerability survives the movement phase');
advance(timedDodge, COMBAT_TUNING.dodgeInvulnerability);
assert.equal(timedDodge.invulnerability, 0, 'invulnerability expires on its own timer');

const hit = createCombatState('adam');
startEnemyAttack(hit);
advance(hit, COMBAT_TUNING.enemyWindupSeconds);
assert.equal(hit.health, 80, 'unavoided enemy attack should deal damage');

// Invalid character and defeat handling.
assert.throws(() => createCombatState('duplicate'));
const lethal = createCombatState('adam');
lethal.enemy.health = 14;
assert.equal(lightAttack(lethal), true);
assert.equal(lethal.defeated, true);
assert.equal(lightAttack(lethal), false);

const defeatedPlayer = createCombatState('adam');
defeatedPlayer.health = 20;
assert.equal(startEnemyAttack(defeatedPlayer), true);
advance(defeatedPlayer, COMBAT_TUNING.enemyWindupSeconds);
assert.equal(defeatedPlayer.health, 0);
assert.equal(defeatedPlayer.downed, true);
assert.equal(lightAttack(defeatedPlayer), false, 'downed player cannot attack');
assert.equal(dodge(defeatedPlayer), false, 'downed player cannot dodge');
console.log('Combat state checks passed.');
