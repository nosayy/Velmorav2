import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const html = await readFile(new URL('../combat-lab.html', import.meta.url), 'utf8');
const js = await readFile(new URL('../src/combat/combat-lab.js', import.meta.url), 'utf8');
for (const id of ['combat-look-zone','actions','hero-health','enemy-health','mara-link','adam-link']) {
  assert.ok(html.includes('id="'+id+'"'), 'missing combat lab element: '+id);
}
for (const action of ['aim','fire','light','heavy','dodge']) {
  assert.ok(js.includes("'"+action+"'"), 'missing combat action mapping: '+action);
}
assert.ok(js.includes('new CombatTouchInput'));
assert.ok(js.includes('createCombatState'));
assert.ok(js.includes('requestAnimationFrame(frame)'));
console.log('Combat lab smoke checks passed.');
