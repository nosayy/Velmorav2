import * as THREE from 'three';
import { MovingSolid } from '../physics/moving-solid.js?v=049';
import { BRIDGE, BridgeMechanism, weightPosition } from '../game/bridge-mechanism.js?v=049';
import { sampleChapterHeight } from './terrain.js?v=049';
import {
  UNIT_BOX,
  UNIT_CYL_LOW,
  createSlicePalette,
  makeScaledBox,
  makeEmissiveLantern,
  buildInstancedBoulders,
  buildInstancedFirGrove
} from './slice-art.js';

const brakePos = { x: 4, y: 5, z: -305 };
const hookPos = { x: -11, y: 5.2, z: -305.5 };
const winchPos = { x: -11, y: 5, z: -302.5 };
const releasePos = { x: 4, y: 5, z: -309 };
const near = (p, q, r = 2.2) => Math.hypot(p.x - q.x, p.z - q.z) < r && Math.abs(p.y - q.y) < 1.6;

export function buildGorge(scene, physics, art = null) {
  const palette = art || createSlicePalette(null);
  const ownedPalette = !art;
  const group = new THREE.Group();
  group.name = 'ch01_gorge';
  scene.add(group);
  const castMain = !palette.isLow;

  function box(id, x, y, z, w, h, d, material, solid = true, castShadow = false) {
    const mesh = makeScaledBox(w, h, d, material, {
      name: id,
      x,
      y,
      z,
      castShadow: castShadow && castMain,
      receiveShadow: true
    });
    group.add(mesh);
    const entry = solid ? physics.addStaticBox({ id, cx: x, cy: y, cz: z, hx: w / 2, hy: h / 2, hz: d / 2 }) : null;
    return { mesh, entry };
  }

  const moving = (id, x, y, z, w, h, d, mat, cs = true) => {
    const a = box(id, x, y, z, w, h, d, mat, true, cs);
    return new MovingSolid(physics, a.mesh, a.entry);
  };

  // Counterweight cart with steel straps & wheels (note: weight.mesh is scaled UNIT_BOX,
  // so child meshes compensate inverse scale OR attach neatly via relative scale).
  const weight = moving('gorge_weight', BRIDGE.startX, BRIDGE.weightY, BRIDGE.z, 1.42, 1.5, 1.42, palette.concrete);
  const wheels = [];
  for (const x of [-0.47, 0.47]) {
    for (const z of [-0.62, 0.62]) {
      const wheel = new THREE.Mesh(UNIT_CYL_LOW, palette.steel);
      wheel.scale.set(0.17 / 1.42, 0.12 / 1.42, 0.17 / 1.5);
      wheel.position.set(x / 1.42, -0.54 / 1.5, z / 1.42);
      wheel.rotation.x = Math.PI / 2;
      weight.mesh.add(wheel);
      wheels.push(wheel);
    }
  }
  const strap = makeScaledBox(1.04, 0.1, 1.04, palette.rustSteel, { y: 0.25 });
  weight.mesh.add(strap);

  // Rail & wooden sleepers (instanced for 2 draw calls instead of 11!)
  for (const z of [-307.48, -306.52]) {
    box('gorge_rail_' + z, -7.5, 4.045, z, 8.5, 0.09, 0.13, palette.steel, false);
  }
  const sleepers = new THREE.InstancedMesh(UNIT_BOX, palette.darkWood, 9);
  const sd = new THREE.Object3D();
  for (let i = 0; i < 9; i++) {
    sd.position.set(-11.5 + i, 4.025, -307);
    sd.scale.set(0.16, 0.05, 1.4);
    sd.updateMatrix();
    sleepers.setMatrixAt(i, sd.matrix);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.computeBoundingSphere();
  group.add(sleepers);

  box('gorge_receiver', -2.8, 4.5, -307, 0.8, 1, 0.9, palette.rustSteel, true, true);
  group.add(makeScaledBox(1.06, 0.12, 1.16, palette.concrete, { x: -2.8, y: 4.06, z: -307 }));
  box('gorge_brake_stand', 4, 4.53, -305, 0.85, 1.06, 0.85, palette.steel);
  group.add(makeScaledBox(1.12, 0.12, 1.12, palette.concrete, { x: 4, y: 4.06, z: -305 }));
  group.add(makeScaledBox(0.42, 0.14, 0.42, palette.rustSteel, { x: 4, y: 5.09, z: -305 }));
  const brakeLever = box('gorge_brake_pin', 4, 5.25, -305, 0.18, 0.52, 0.18, palette.brass, false).mesh;
  box('gorge_winch_stand', -11, 4.48, -302.5, 0.9, 0.96, 0.8, palette.steel);
  group.add(makeScaledBox(1.15, 0.12, 1.05, palette.concrete, { x: -11, y: 4.06, z: -302.5 }));
  // Guide pulley housing linking winch stand cleanly to counterweight cable axis
  group.add(makeScaledBox(0.48, 0.72, 0.48, palette.rustSteel, { x: -11, y: 4.36, z: -305.5 }));
  const guideSheave = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 16), palette.brass);
  guideSheave.rotation.y = Math.PI / 2;
  guideSheave.position.set(-11, 4.95, -305.5);
  group.add(guideSheave);
  const winch = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 8, 18), palette.brass);
  winch.position.set(-11, 5.3, -302.94);
  group.add(winch);
  box('gorge_release_stand', 4, 4.52, -309, 0.9, 1.04, 0.8, palette.steel);
  const signalMat = palette.mat(0xd36c37, 0.4, 0.2).clone();
  const signal = box('gorge_release_signal', 4, 5.2, -309, 0.25, 0.25, 0.25, signalMat, false).mesh;

  for (const z of [BRIDGE.pivotZ + 0.65, BRIDGE.endZ - 0.65]) {
    for (const x of [-2.4, 2.4]) {
      box('gorge_pylon_' + x + '_' + z, x, 5.5, z, 0.55, 3, 0.55, palette.darkWood, true, true);
    }
    group.add(makeScaledBox(5.4, 0.36, 0.5, palette.darkWood, { x: 0, y: 7.05, z, castShadow: castMain }));
    group.add(makeEmissiveLantern(palette, -2.4, 7.02, z + (z > -325 ? 0.32 : -0.32), 0.95));
  }

  const startGate = box('gorge_gate_start', 0, 5.35, BRIDGE.pivotZ + 0.45, 4.5, 2.7, 0.22, palette.hazard, true, true);
  const farGate = box('gorge_gate_far', 0, 5.35, BRIDGE.endZ - 0.45, 4.5, 2.7, 0.22, palette.hazard, true, true);

  const deckParts = [
    { solid: moving('gorge_deck', 0, 0, 0, 3.8, 0.26, BRIDGE.length, palette.wood), x: 0, y: -0.13, z: -BRIDGE.length / 2 },
    { solid: moving('gorge_rail_left', 0, 0, 0, 0.15, 0.65, BRIDGE.length, palette.darkWood), x: -1.84, y: 0.36, z: -BRIDGE.length / 2 },
    { solid: moving('gorge_rail_right', 0, 0, 0, 0.15, 0.65, BRIDGE.length, palette.darkWood), x: 1.84, y: 0.36, z: -BRIDGE.length / 2 }
  ];
  const seams = new THREE.InstancedMesh(UNIT_BOX, palette.darkWood, 25);
  const transform = new THREE.Matrix4();
  for (let i = 0; i < 25; i++) {
    transform.makeScale(3.68 / 3.8, 0.016 / 0.26, 0.045 / BRIDGE.length);
    transform.setPosition(0, 0.14 / 0.26, (-BRIDGE.length / 2 + 1 + i) / BRIDGE.length);
    seams.setMatrixAt(i, transform);
  }
  seams.instanceMatrix.needsUpdate = true;
  seams.computeBoundingSphere();
  deckParts[0].solid.mesh.add(seams);

  const allowed = new Set([...deckParts.map((p) => p.solid.entry.id), startGate.entry.id, farGate.entry.id]);
  function deckObstructed() {
    return physics.staticBoxes.some((b) =>
      b.active && !allowed.has(b.id)
      && b.minX < 1.98 && b.maxX > -1.98
      && b.minZ < BRIDGE.pivotZ + 0.15 && b.maxZ > BRIDGE.endZ - 0.15
      && b.minY < BRIDGE.deckY + BRIDGE.length + 0.7 && b.maxY > BRIDGE.deckY - 0.24
    );
  }

  // Deep canyon water plane far below the chasm (visual only)
  const river = new THREE.Mesh(new THREE.PlaneGeometry(78, 22), palette.water);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -19.5, -325);
  group.add(river);

  // Flanking chasm rim boulders grounded on verified flat ledges (z=-309/-341, y=4.00)
  // plus canyon floor monoliths rooted deep into y=-22.00 chasm bed rising above river (y=-19.5).
  const gorgeBoulders = buildInstancedBoulders(palette, [
    [-10, sampleChapterHeight(-10, -309) + 0.9, -309, 3.4, 2.5, 3.0, 0.4],
    [11, sampleChapterHeight(11, -309) + 1.0, -309, 3.6, 2.7, 3.2, 1.3],
    [-12, sampleChapterHeight(-12, -341) + 1.0, -341, 3.8, 2.8, 3.0, 2.1],
    [12, sampleChapterHeight(12, -341) + 0.9, -341, 3.5, 2.6, 3.2, 0.8],
    [-21, -18.2, -325, 5.2, 7.5, 6.2, 1.8],
    [22, -18.2, -325, 5.5, 7.8, 6.4, 2.4]
  ]);
  group.add(gorgeBoulders);

  // Natural cliff-side conifer framing beyond outer gorge shoulders (visual boundary silhouette only)
  const rimFirs = buildInstancedFirGrove([
    [-42, -314, 1.25], [-44, -325, 1.35], [-42, -336, 1.2],
    [42, -314, 1.25], [44, -325, 1.3], [42, -336, 1.22],
    [-28, -302, 1.15], [26, -302, 1.18], [-27, -346, 1.15], [26, -346, 1.2]
  ], { isLow: palette.isLow });
  rimFirs.name = 'gorge_rim_firs';
  group.add(rimFirs);

  const cable = new THREE.Mesh(UNIT_CYL_LOW, palette.mat(0xc2a96c, 0.8, 0.1));
  group.add(cable);

  // Trail markers (instanced)
  const mPts = [[24, -284], [12, -297], [0, -304], [0, -340]];
  const markers = new THREE.InstancedMesh(UNIT_BOX, palette.yellowPaint, mPts.length);
  const md = new THREE.Object3D();
  mPts.forEach(([x, z], i) => {
    md.position.set(x, sampleChapterHeight(x, z) + 0.45, z);
    md.scale.set(0.14, 0.9, 0.14);
    md.updateMatrix();
    markers.setMatrixAt(i, md.matrix);
  });
  markers.instanceMatrix.needsUpdate = true;
  markers.computeBoundingSphere();
  group.add(markers);

  const machine = new BridgeMechanism();
  const _from = new THREE.Vector3(-11, 5.3, -302.94);
  const _to = new THREE.Vector3();
  const _delta = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);

  function gates(open) {
    for (const gate of [startGate, farGate]) {
      gate.mesh.visible = !open;
      physics.setStaticBoxActive(gate.entry.id, !open);
    }
  }
  function weightPose(t) {
    const p = weightPosition(t);
    weight.pose(p.x, p.y, p.z);
  }
  function deckPose(t) {
    const a = 1.1 * (1 - t), c = Math.cos(a), s = Math.sin(a);
    for (const { solid, x, y, z } of deckParts) {
      solid.pose(x, BRIDGE.deckY + y * c - z * s, BRIDGE.pivotZ + y * s + z * c, a);
    }
  }
  function render() {
    brakeLever.rotation.z = machine.pinned ? 1.2 : 0;
    winch.rotation.z = machine.travel * 7 * Math.PI;
    for (const wheel of wheels) wheel.rotation.y = machine.travel * 7 / 0.17;
    signal.material.color.setHex(machine.locked ? 0x70bd80 : machine.travel === 1 ? 0xe5bd55 : 0xd36c37);
    cable.visible = machine.hooked;
    const w = weightPosition(machine.travel);
    _to.set(w.x, w.y + 0.75, w.z);
    _delta.subVectors(_to, _from);
    const len = _delta.length();
    cable.position.addVectors(_from, _to).multiplyScalar(0.5);
    cable.scale.set(0.035, len, 0.035);
    if (len > 1e-4) cable.quaternion.setFromUnitVectors(_up, _delta.normalize());
  }
  function reset(solution = null) {
    machine.reset(solution);
    weightPose(machine.travel);
    deckPose(machine.lower);
    gates(machine.locked);
    render();
  }
  function tick(dt, player) {
    const p = player.pos, wasLocked = machine.locked, oldTravel = machine.travel, oldLower = machine.lower;
    const ready = player.grounded && !player.downed;
    machine.tick(dt, {
      cartNearby: ready && near(p, weightPosition(machine.travel), 2.7),
      pulleyNearby: ready && near(p, winchPos, 2.6),
      moveWeight(t) {
        const q = weightPosition(t), b = weight.entry;
        if (Math.abs(p.z - q.z) < 1.15 && p.y < q.y + 0.9 && p.y + 1.76 > q.y - 0.8 && p.x > Math.min(b.cx, q.x) - 1.12 && p.x < Math.max(b.cx, q.x) + 1.12) return false;
        if (!weight.clearTranslation(q)) return false;
        weightPose(t);
        return true;
      },
      moveDeck(t) {
        if (deckObstructed() || Math.abs(p.x) < 2.7 && p.z < BRIDGE.pivotZ + 0.2 && p.z > BRIDGE.endZ - 0.3 && p.y > -19 && p.y < BRIDGE.deckY + BRIDGE.length + 1) return false;
        deckPose(t);
        return true;
      }
    });
    if (!wasLocked && machine.locked) gates(true);
    machine.observe(p, ready);
    if (oldTravel !== machine.travel || oldLower !== machine.lower || wasLocked !== machine.locked) render();
  }
  function register(interactions, player, available, changed) {
    function action(id, point, label, enabled, act) {
      const pos = { ...point };
      interactions.register({
        id,
        pos,
        radius: 2.6,
        priority: 3,
        labelKey: 'slice.' + label,
        isAvailable() {
          const pl = player();
          if (id === 'gorge_cart') Object.assign(pos, weightPosition(machine.travel));
          return available() && pl.grounded && !pl.downed && near(pl.pos, pos, 2.5) && enabled();
        },
        onInteract() {
          const pl = player();
          if (available() && pl.grounded && !pl.downed && near(pl.pos, pos, 2.5) && enabled() && act()) {
            render();
            changed();
          }
        }
      });
    }
    action('gorge_brake', brakePos, 'gorge_brake', () => !machine.pinned, () => machine.pin());
    action('gorge_hook', hookPos, 'gorge_hook', () => machine.pinned && !machine.hooked && !machine.method, () => machine.hook());
    action('gorge_cart', weightPosition(0), 'gorge_cart', () => machine.pinned && machine.travel < 1 && !machine.hooked && !machine.method, () => machine.start('cart'));
    action('gorge_pulley', winchPos, 'gorge_pulley', () => machine.hooked && machine.travel < 1 && !machine.method, () => machine.start('pulley'));
    action('gorge_release', releasePos, 'gorge_release', () => machine.travel === 1 && !machine.lowering && !machine.locked, () => machine.release());
  }

  if (ownedPalette) {
    group.userData.disposePalette = () => palette.dispose();
  }

  reset();
  return { machine, weight, deckParts, reset, tick, register, group };
}
