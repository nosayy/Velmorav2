import * as THREE from 'three';
import { MovingSolid } from '../physics/moving-solid.js?v=049';
import { sampleChapterHeight } from './terrain.js?v=049';
import {
  UNIT_CYL_LOW,
  createSlicePalette,
  makeScaledBox,
  makeTiledBox,
  makeEmissiveLantern,
  buildInstancedBoulders
} from './slice-art.js';

const RECORDER = { x: -8, z: -348 };
const SHELTER = { x: -35, z: -392 };
const VALVES = [{ x: 4, y: 3, z: -414 }, { x: 16, y: 3, z: -418 }];
const near = (p, q, r = 2.2) => Math.hypot(p.x - q.x, p.z - q.z) < r && Math.abs(p.y - (q.y ?? sampleChapterHeight(q.x, q.z))) < 1.6;

export function buildChapterEnd(scene, physics, art = null) {
  const palette = art || createSlicePalette(null);
  const ownedPalette = !art;
  const group = new THREE.Group();
  group.name = 'ch01_end';
  scene.add(group);
  const castMain = !palette.isLow;

  const secRockfall = new THREE.Group(); secRockfall.name = 'end_sec_rockfall';
  const secIntake = new THREE.Group(); secIntake.name = 'end_sec_intake';
  group.add(secRockfall, secIntake);

  function box(parent, id, x, y, z, w, h, d, material, solid = true, castShadow = false) {
    const tiled = material === palette.concrete || material === palette.cliff;
    const mesh = (tiled ? makeTiledBox : makeScaledBox)(w, h, d, material, {
      tile: 2,
      name: id,
      x,
      y,
      z,
      castShadow: castShadow && castMain,
      receiveShadow: true
    });
    parent.add(mesh);
    return { mesh, entry: solid ? physics.addStaticBox({ id, cx: x, cy: y, cz: z, hx: w / 2, hy: h / 2, hz: d / 2 }) : null };
  }

  // ==================== SECTOR G: ROCKFALL GALLERY & SHELTER ====================
  box(secRockfall, 'rockfall_barrier', -39, 9.65, -374, 0.8, 3.3, 18, palette.cliff, true, true);
  box(secRockfall, 'rockfall_roof', -43, 11.1, -376, 7, 0.6, 25, palette.concrete, true, true);
  // Steel I-beam support ribs beneath protective gallery overhang
  for (let z = -366; z >= -386; z -= 5) {
    secRockfall.add(makeScaledBox(6.8, 0.24, 0.26, palette.rustSteel, { x: -43, y: 10.68, z }));
    secRockfall.add(makeScaledBox(0.28, 3.0, 0.28, palette.rustSteel, { x: -46.2, y: 9.25, z }));
  }

  box(secRockfall, 'shelter_left', -39, 9.65, -392, 0.6, 3.3, 8, palette.concrete, true, true);
  box(secRockfall, 'shelter_right', -31, 9.65, -392, 0.6, 3.3, 8, palette.concrete, true, true);
  box(secRockfall, 'shelter_back', -35, 9.65, -396, 8, 3.3, 0.6, palette.concrete, true, true);
  box(secRockfall, 'shelter_roof', -35, 11.35, -392, 8.6, 0.6, 8.5, palette.corrugated, true, true);
  secRockfall.add(makeEmissiveLantern(palette, -35, 10.82, -392.2, 1.25));

  // Blinking warning lamps (readable without sound!) + hazard collar posts
  const lamps = [[-38, -364], [-23, -368], [-23, -381]].map(([x, z], i) => {
    box(secRockfall, 'rockfall_post_' + i, x, 8.55, z, 0.15, 1.1, 0.15, palette.steel, false);
    secRockfall.add(makeScaledBox(0.24, 0.28, 0.24, palette.hazard, { x, y: 8.85, z }));
    const lMat = palette.mat(0xd6ac50, 0.4, 0.2).clone();
    return box(secRockfall, 'rockfall_lamp_' + i, x, 9.2, z, 0.36, 0.25, 0.36, lMat, false).mesh;
  });
  // Older fallen talus markers along exposed rockfall lane (visual storytelling, non-blocking)
  secRockfall.add(buildInstancedBoulders(palette, [
    [-25, sampleChapterHeight(-25, -366) + 0.18, -366, 0.85, 0.55, 0.72, 0.3],
    [-21, sampleChapterHeight(-21, -374) + 0.2, -374, 0.95, 0.6, 0.8, 1.1],
    [-27, sampleChapterHeight(-27, -382) + 0.18, -382, 0.75, 0.5, 0.7, 2.2]
  ]));
  // Safe shelter framing trim around entrance
  secRockfall.add(makeScaledBox(7.8, 0.22, 0.35, palette.hazard, { x: -35, y: 10.95, z: -387.75 }));

  // Optional audio recorder crate
  const recY = sampleChapterHeight(RECORDER.x, RECORDER.z);
  box(secRockfall, 'rockfall_recorder', RECORDER.x, recY + 0.5, RECORDER.z, 0.7, 1, 0.6, palette.rustSteel, true, true);
  secRockfall.add(makeScaledBox(0.32, 0.16, 0.24, palette.brass, { x: RECORDER.x, y: recY + 1.08, z: RECORDER.z }));

  // Scree framing the rockfall lane outside player corridor
  const scree = buildInstancedBoulders(palette, [
    [-51, sampleChapterHeight(-51, -366) + 0.8, -366, 3.2, 2.4, 3.0, 0.5],
    [-50, sampleChapterHeight(-50, -382) + 0.9, -382, 3.4, 2.6, 2.8, 1.4],
    [-16, sampleChapterHeight(-16, -370) + 0.75, -370, 2.8, 2.2, 2.6, 2.2],
    [-17, sampleChapterHeight(-17, -386) + 0.8, -386, 3.0, 2.4, 2.4, 0.9]
  ]);
  scree.name = 'rockfall_scree_boulders';
  secRockfall.add(scree);

  const rockMesh = new THREE.IcosahedronGeometry(0.85, 1);
  const rocks = [];
  let warning = -1, spawned = false;
  const J = physics.jolt, bi = physics.bodyInterface;

  function release() {
    spawned = true;
    for (const [x, z, r] of [[-25, -371, 0.85], [-20, -377, 0.75], [-28, -384, 0.95]]) {
      const shape = new J.SphereShape(r);
      const pos = new J.RVec3(x, 16, z);
      const rot = J.Quat.prototype.sIdentity();
      const settings = new J.BodyCreationSettings(shape, pos, rot, J.EMotionType_Dynamic, 1);
      settings.mMotionQuality = J.EMotionQuality_LinearCast;
      const created = bi.CreateAndAddBody(settings, J.EActivation_Activate);
      const id = new J.BodyID(created.GetIndexAndSequenceNumber());
      J.destroy(settings); J.destroy(pos); J.destroy(rot);
      const vel = new J.Vec3(-1.5, 0, -1.7);
      bi.SetLinearVelocity(id, vel);
      J.destroy(vel);
      const mesh = new THREE.Mesh(rockMesh, palette.cliff);
      mesh.scale.setScalar(r / 0.85);
      mesh.castShadow = castMain;
      mesh.receiveShadow = true;
      mesh.position.set(x, 16, z);
      secRockfall.add(mesh);
      rocks.push({ id, mesh, r, hit: false });
    }
  }
  function clearRocks() {
    for (const r of rocks) {
      bi.RemoveBody(r.id);
      bi.DestroyBody(r.id);
      J.destroy(r.id);
      secRockfall.remove(r.mesh);
    }
    rocks.length = 0;
    warning = -1;
    spawned = false;
  }
  function tickRockfall(dt, pl, recorded, onWarning, done) {
    const p = pl.pos;
    if (!done && warning < 0 && p.z < -360 && p.z > -399 && p.x > -57 && p.x < -4) {
      warning = 0;
      onWarning();
    }
    if (warning >= 0 && !spawned) {
      warning += dt;
      if (warning >= (recorded ? 3.5 : 2)) release();
    }
    for (const r of rocks) {
      const q = bi.GetPosition(r.id), rot = bi.GetRotation(r.id), v = bi.GetLinearVelocity(r.id);
      r.mesh.position.set(q.GetX(), q.GetY(), q.GetZ());
      r.mesh.quaternion.set(rot.GetX(), rot.GetY(), rot.GetZ(), rot.GetW());
      const speed = Math.hypot(v.GetX(), v.GetY(), v.GetZ());
      const dy = q.GetY() - Math.max(p.y + 0.35, Math.min(p.y + 1.4, q.GetY()));
      if (!done && !r.hit && !pl.downed && speed > 2.5 && Math.hypot(q.GetX() - p.x, dy, q.GetZ() - p.z) < r.r + 0.37) {
        r.hit = true;
        pl.damage(24, 'rockfall');
      }
    }
    for (const lamp of lamps) {
      lamp.material.emissive.setHex(warning >= 0 && !spawned && Math.floor(warning * 6) % 2 === 0 ? 0xff9a27 : 0x000000);
    }
    return warning >= 0 && pl.grounded && !pl.downed && near(p, SHELTER, 2.4) && p.z < -390;
  }

  // ==================== SECTOR H: UNDERGROUND INTAKE ====================
  box(secIntake, 'intake_left', -2, 4, -422, 0.7, 4, 30, palette.concrete, true, true);
  box(secIntake, 'intake_right', 22, 4, -422, 0.7, 4, 30, palette.concrete, true, true);
  box(secIntake, 'intake_back', 10, 4, -437, 24, 4, 0.7, palette.concrete, true, true);
  box(secIntake, 'intake_roof', 10, 6.1, -422, 24.7, 0.6, 30, palette.corrugated, true, true);
  // Concrete ceiling ribs & interior emissive bulkhead lights
  for (let z = -411; z >= -433; z -= 7) {
    secIntake.add(makeScaledBox(23.2, 0.32, 0.35, palette.steel, { x: 10, y: 5.7, z }));
  }
  secIntake.add(makeEmissiveLantern(palette, 10, 5.42, -415, 1.25));
  secIntake.add(makeEmissiveLantern(palette, 10, 5.42, -431, 1.25));

  const g = box(secIntake, 'intake_gate', 10, 3.9, -426, 23.3, 3.9, 0.45, palette.steel, true, true);
  g.mesh.add(makeScaledBox(0.98, 0.14, 1.12, palette.hazard, { y: -0.35 }));
  const gate = new MovingSolid(physics, g.mesh, g.entry);

  const valves = VALVES.map((p, i) => {
    box(secIntake, 'intake_valve_stand_' + i, p.x, 2.55, p.z, 0.7, 1.1, 0.7, palette.rustSteel);
    const pipe = new THREE.Mesh(UNIT_CYL_LOW, palette.steel);
    pipe.scale.set(0.14, 1.8, 0.14);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(p.x + (i === 0 ? -1.1 : 1.1), 2.38, p.z);
    secIntake.add(pipe);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.075, 8, 20), palette.brass);
    wheel.position.set(p.x, 3.25, p.z + 0.38);
    secIntake.add(wheel);
    return wheel;
  });

  // Overhead intake manifold linking valves to drainage bypass & exit directional beacon
  const headerPipe = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
  headerPipe.rotation.z = Math.PI / 2;
  headerPipe.scale.set(0.22, 16.5, 0.22);
  headerPipe.position.set(10, 5.15, -416);
  secIntake.add(headerPipe);
  for (const px of [4, 16]) {
    const drop = new THREE.Mesh(UNIT_CYL_LOW, palette.steel);
    drop.scale.set(0.14, 2.2, 0.14);
    drop.position.set(px, 4.1, -416);
    secIntake.add(drop);
  }
  secIntake.add(makeScaledBox(3.4, 0.18, 0.24, palette.lanternGlass, { x: 10, y: 5.5, z: -436.5 }));

  // Animated water channels showing diversion and drain state
  const pool = box(secIntake, 'intake_reservoir', 2, 2.25, -420, 3, 0.4, 5, palette.water, false).mesh;
  const feed = box(secIntake, 'intake_feed', 1, 2.12, -413, 1.4, 0.15, 12, palette.water, false).mesh;
  const bypass = box(secIntake, 'intake_bypass', 19, 2.12, -413, 1.4, 0.15, 12, palette.water, false).mesh;
  const drain = box(secIntake, 'intake_drain', 19, 2.12, -423, 1.4, 0.15, 5, palette.water, false).mesh;

  box(secIntake, 'intake_record_cabinet', 12, 2.55, -430, 1.1, 1.1, 0.7, palette.steel);
  box(secIntake, 'intake_record_page', 12, 3.12, -430, 0.5, 0.035, 0.43, palette.mat(0xe5d6a5, 0.9, 0.02), false);
  const sigMat = palette.mat(0xd37642, 0.4, 0.2).clone();
  const signal = box(secIntake, 'intake_signal', 10, 5.55, -425.6, 0.45, 0.3, 0.2, sigMat, false).mesh;

  const flow = { divert: false, drain: false, level: 1, open: 0, crossStage: 0 };
  function renderFlow() {
    pool.scale.y = Math.max(0.02, flow.level * 0.4);
    pool.visible = flow.level > 0.015;
    feed.visible = !flow.divert;
    bypass.visible = flow.divert;
    drain.visible = flow.drain && flow.level > 0;
    valves[0].rotation.z = flow.divert ? 1.6 : 0;
    valves[1].rotation.z = flow.drain ? 1.6 : 0;
    signal.material.color.setHex(flow.open === 1 ? 0x72c38b : 0xd37642);
    gate.pose(10, 3.9 + flow.open * 4.2, -426);
  }
  function reset(done) {
    clearRocks();
    Object.assign(flow, { divert: done, drain: done, level: done ? 0 : 1, open: done ? 1 : 0, crossStage: done ? 3 : 0 });
    renderFlow();
  }
  function tickIntake(dt, pl) {
    const p = pl.pos, old = flow.level, oldOpen = flow.open;
    if (flow.divert && flow.drain) flow.level = Math.max(0, flow.level - dt * 0.42);
    if (flow.level === 0) flow.open = Math.min(1, flow.open + dt * 0.7);
    if (old !== flow.level || oldOpen !== flow.open) renderFlow();
    if (pl.grounded && !pl.downed && p.y > 1.8 && p.y < 2.6 && p.x > -0.9 && p.x < 20.9) {
      if (p.z > -423 && p.z < -409) flow.crossStage = Math.max(1, flow.crossStage);
      if (flow.open === 1 && flow.crossStage === 1 && Math.abs(p.z + 426) < 0.8) flow.crossStage = 2;
      if (flow.crossStage === 2 && p.z < -427 && p.z > -435) flow.crossStage = 3;
    }
    return flow.crossStage === 3 && p.z < -427 && p.z > -435 && p.x > -0.9 && p.x < 20.9 && p.y > 1.8 && p.y < 2.6;
  }
  function register(interactions, player, progress, record, changed) {
    function action(id, point, available, act) {
      const pos = { ...point, y: point.y ?? sampleChapterHeight(point.x, point.z) + 1 };
      const ready = () => { const p = player(); return available() && p.grounded && !p.downed && near(p.pos, pos); };
      interactions.register({ id, pos, radius: 2.4, priority: 3, labelKey: 'slice.' + id, isAvailable: ready, onInteract() { if (ready()) { act(); changed(); } } });
    }
    action('rockfall_recorder', RECORDER, () => progress.graph.completed.has('bridge_crossing') && !progress.graph.completed.has('shelter') && !progress.recorder, record);
    action('intake_divert', VALVES[0], () => progress.graph.completed.has('shelter') && !flow.divert, () => { flow.divert = true; renderFlow(); });
    action('intake_drain', VALVES[1], () => progress.graph.completed.has('shelter') && !flow.drain, () => { flow.drain = true; renderFlow(); });
  }

  if (ownedPalette) {
    group.userData.disposePalette = () => palette.dispose();
  }

  reset(false);
  return { group, secRockfall, secIntake, flow, gate, rocks, register, reset, tickRockfall, tickIntake, get warning() { return warning; }, get spawned() { return spawned; } };
}
