import assert from 'node:assert/strict';
import { createCryptboundSentinel, stepCryptboundSentinel, damageCryptboundSentinel } from '../src/enemies/cryptbound-sentinel.js';

const e = createCryptboundSentinel({ patrolPoints: [{x:0,z:0},{x:4,z:0}] });
let out = stepCryptboundSentinel(e, { distance: 30 }, .1);
assert.equal(out.state, 'patrol');
out = stepCryptboundSentinel(e, { distance: 6, hasLineOfSight: true, targetPosition: {x:2,z:1} }, .1);
assert.equal(out.state, 'alert');
for (let i=0;i<8;i++) out = stepCryptboundSentinel(e, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:2,z:1} }, .1);
assert.equal(out.state, 'attack_windup');
for (let i=0;i<12 && !out.canDealDamage;i++) out = stepCryptboundSentinel(e, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:2,z:1} }, .1);
assert.equal(out.canDealDamage, true);
assert.equal(out.movement, 'apply_melee_hit');
damageCryptboundSentinel(e, 12);
assert.equal(e.state, 'hit');
for (let i=0;i<12;i++) stepCryptboundSentinel(e, { distance: 1.2, hasLineOfSight: true }, .1);
assert.equal(e.state, 'chase');
const lethal = damageCryptboundSentinel(e, 999);
assert.equal(lethal.killed, true);
assert.equal(stepCryptboundSentinel(e, {}, .1).animation, 'Death');

// A committed swing must miss when the player dodges out of reach at release.
const dodged = createCryptboundSentinel();
let dodgeOut = stepCryptboundSentinel(dodged, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:1,z:0} }, .1);
for (let i=0;i<8;i++) dodgeOut = stepCryptboundSentinel(dodged, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:1,z:0} }, .1);
assert.equal(dodgeOut.state, 'attack_windup');
for (let i=0;i<12 && dodgeOut.state === 'attack_windup';i++) {
  dodgeOut = stepCryptboundSentinel(dodged, { distance: 4.5, hasLineOfSight: true, targetPosition: {x:4.5,z:0} }, .1);
}
assert.equal(dodgeOut.state, 'attack_recovery');
assert.equal(dodgeOut.canDealDamage, false);
assert.equal(dodgeOut.movement, 'attack_whiff');

// Breaking line of sight on the release frame also prevents damage.
const blocked = createCryptboundSentinel();
let blockedOut = stepCryptboundSentinel(blocked, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:1,z:0} }, .1);
for (let i=0;i<8;i++) blockedOut = stepCryptboundSentinel(blocked, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:1,z:0} }, .1);
for (let i=0;i<12 && blockedOut.state === 'attack_windup';i++) {
  blockedOut = stepCryptboundSentinel(blocked, { distance: 1.2, hasLineOfSight: false }, .1);
}
assert.equal(blockedOut.canDealDamage, false);
assert.equal(blockedOut.movement, 'attack_whiff');

const lostTarget = createCryptboundSentinel();
let state = stepCryptboundSentinel(lostTarget, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:1,z:0} }, .1);
for (let i=0;i<8;i++) state = stepCryptboundSentinel(lostTarget, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:1,z:0} }, .1);
for (let i=0;i<12 && !state.canDealDamage;i++) state = stepCryptboundSentinel(lostTarget, { distance: 1.2, hasLineOfSight: true, targetPosition: {x:1,z:0} }, .1);
assert.equal(state.state, 'attack_recovery');
for (let i=0;i<12;i++) state = stepCryptboundSentinel(lostTarget, { distance: 5, hasLineOfSight: false }, .1);
assert.equal(state.state, 'search');
for (let i=0;i<30;i++) state = stepCryptboundSentinel(lostTarget, { distance: 5, hasLineOfSight: false }, .1);
assert.equal(state.state, 'return');

console.log('Cryptbound Sentinel AI checks passed.');
