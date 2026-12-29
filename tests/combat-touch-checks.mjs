import assert from 'node:assert/strict';
import { CombatTouchInput } from '../src/input/combat-touch.js';

class Target {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(fn);
  }
  removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn); }
  emit(type, event = {}) {
    for (const fn of this.listeners.get(type) || []) fn({
      button: 0, pointerId: 1, clientX: 0, clientY: 0,
      target: this, preventDefault() {}, stopPropagation() {}, ...event
    });
  }
}
const win = new Target();
const doc = new Target();
doc.visibilityState = 'visible';
globalThis.window = win;
globalThis.document = doc;

const root = new Target();
const look = { id: 'combat-look-zone' };
const knob = { style: { transform: '' } };
const moveZone = {
  id: 'combat-move-zone',
  contains: () => false,
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 142, height: 142 }),
  querySelector: () => knob
};
root.querySelector = selector => selector === '#combat-look-zone' ? look
  : selector === '#combat-move-zone' ? moveZone : null;
const actions = [], looks = [], moves = [];
const input = new CombatTouchInput(root, {
  onLook: (x, y) => looks.push([x, y]),
  onMove: value => moves.push(value),
  onAction: value => actions.push(value)
});
input.setEnabled(true);

// The virtual joystick captures a pointer, clamps its radius, and resets on release.
root.emit('pointerdown', { target: moveZone, pointerId: 20, clientX: 71, clientY: 71 });
win.emit('pointermove', { pointerId: 20, clientX: 71, clientY: -40 });
assert.ok(moves.at(-1).y <= -0.99, 'joystick reports a clamped forward vector');
assert.equal(knob.style.transform.includes('translate'), true, 'joystick knob follows the pointer');
win.emit('pointerup', { pointerId: 20 });
assert.deepEqual(moves.at(-1), { x: 0, y: 0 }, 'joystick releases to neutral');

// One right-thumb gesture: hold the aim button, drag to steer the camera, release to fire.
root.emit('pointerdown', { target: { dataset: { combatAction: 'aim' } }, pointerId: 11, clientX: 100, clientY: 100 });
win.emit('pointermove', { pointerId: 11, clientX: 109, clientY: 96 });
assert.deepEqual(looks, [[9, -4]], 'dragging the held aim button steers the camera');
assert.equal(actions[0].phase, 'start');
assert.equal(actions[0].action, 'aim');
win.emit('pointerup', { pointerId: 11 });
assert.equal(actions[1].phase, 'end', 'releasing the aim gesture triggers its release phase');

// A tap action fires once and never becomes a held action.
root.emit('pointerdown', { target: { dataset: { combatAction: 'dodge' } }, pointerId: 13 });
win.emit('pointerup', { pointerId: 13 });
assert.equal(actions[2].action, 'dodge');
assert.equal(actions[2].phase, 'pressed');
assert.equal(actions.length, 3);

// A cancelled tap must not fire (for example, when the OS interrupts touch).
root.emit('pointerdown', { target: { dataset: { combatAction: 'dodge' } }, pointerId: 15 });
win.emit('pointercancel', { pointerId: 15 });
assert.equal(actions.length, 3);

// App focus loss cancels held actions so aim cannot remain stuck.
root.emit('pointerdown', { target: { dataset: { combatAction: 'heavy' } }, pointerId: 14 });
win.emit('blur');
assert.equal(actions[3].phase, 'start');
assert.equal(actions[4].phase, 'cancel');
assert.equal(input.actionPointers.size, 0);
assert.equal(input.lookPointer, null);

input.dispose();
console.log('CombatTouchInput checks passed.');
