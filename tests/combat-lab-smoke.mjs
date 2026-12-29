import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const html = await readFile(new URL('../combat-lab.html', import.meta.url), 'utf8');
const js = await readFile(new URL('../src/combat/combat-lab.js', import.meta.url), 'utf8');
for (const hero of ['mara','adam']) {
  const poses = JSON.parse(await readFile(new URL('../public/assets/models/characters/'+hero+'-motion.json', import.meta.url), 'utf8'));
  for (const pose of ['aim','draw','release','strike','roll','downed']) {
    assert.ok(poses[pose], hero+' is missing authored combat pose: '+pose);
  }
}
for (const id of ['combat-look-zone','actions','hero-health','enemy-health','mara-link','adam-link']) {
  assert.ok(html.includes('id="'+id+'"'), 'missing combat lab element: '+id);
}
for (const action of ['aim','light','heavy','dodge']) {
  assert.ok(js.includes("'"+action+"'"), 'missing combat action mapping: '+action);
}
assert.ok(js.includes('fireArrow(state)'), 'Mara aim release must trigger the bow shot');
assert.ok(js.includes("phase==='end'"), 'Mara bow control must fire on pointer release');
assert.ok(html.includes('type="importmap"'), 'Three.js import map must be present for character rig modules');
assert.ok(js.includes("import { AssetManager }"), 'combat lab must use shared asset pipeline');
assert.ok(js.includes('createCharacterRig'), 'combat lab must load production character rigs');
assert.ok(js.includes('rig.update('), 'combat lab must advance production character animation');
assert.ok(js.includes('action: state.animationAction'), 'combat lab must pass a valid authored animation action');
assert.ok(!js.includes("action: state.attackCooldown > 0 ? 'combat'"), 'unknown combat label must not reach the expedition pose library');
assert.ok(js.includes('new CombatTouchInput'));
assert.ok(js.includes('createCombatState'));
assert.ok(js.includes('requestAnimationFrame(frame)'));
console.log('Combat lab smoke checks passed.');
