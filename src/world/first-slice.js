import * as THREE from 'three';
import { FIRST_SLICE_ANCHORS } from './chapter-layout.js?v=049';
import { sampleChapterHeight } from './terrain.js?v=049';
import {
  UNIT_BOX,
  UNIT_CYL_LOW,
  createSlicePalette,
  makeScaledBox,
  makeTiledBox,
  makeContactShadow,
  buildCampfireAssembly,
  attachRealGltf,
  makeEmissiveLantern,
  buildHumanSilhouette,
  buildInstancedFirGrove,
  buildInstancedBoulders,
  buildInstancedFerns,
  buildInstancedGrass
} from './slice-art.js';

export function buildFirstSlice(scene, physics, traversal, art = null) {
  const palette = art || createSlicePalette(null);
  const ownedPalette = !art;
  const group = new THREE.Group();
  group.name = 'ch01_first_slice';
  scene.add(group);

  // Split sector sub-groups for clean streaming visibility while staying parented to group.
  const secCamp = new THREE.Group(); secCamp.name = 'slice_sec_camp';
  const secForest = new THREE.Group(); secForest.name = 'slice_sec_forest';
  const secStation = new THREE.Group(); secStation.name = 'slice_sec_station';
  group.add(secCamp, secForest, secStation);

  const castMain = !palette.isLow;

  function box(parent, id, x, z, w, h, d, material, offset = 0, ledge = false, { visible = true, castShadow = false } = {}) {
    const y = sampleChapterHeight(x, z) + offset + h / 2;
    const mesh = makeScaledBox(w, h, d, material, {
      name: id,
      x,
      y,
      z,
      castShadow: castShadow && castMain,
      receiveShadow: true
    });
    mesh.visible = visible;
    parent.add(mesh);
    physics.addStaticBox({ id, cx: x, cy: y, cz: z, hx: w / 2, hy: h / 2, hz: d / 2, isLedge: ledge });
    return mesh;
  }

  // ==================== SECTOR A: EXPEDITION CAMP ====================
  // Radio table (exact collider kept invisible; detailed steel-leg wooden table rendered)
  box(secCamp, 'camp_radio_table', 3, -4, 1.8, 0.85, 0.8, palette.wood, 0, false, { visible: false });
  const tblY = sampleChapterHeight(3, -4);
  secCamp.add(makeScaledBox(1.82, 0.08, 0.82, palette.wood, { x: 3, y: tblY + 0.81, z: -4, castShadow: castMain }));
  for (const dx of [-0.78, 0.78]) {
    for (const dz of [-0.3, 0.3]) {
      secCamp.add(makeScaledBox(0.08, 0.8, 0.08, palette.steel, { x: 3 + dx, y: tblY + 0.4, z: -4 + dz }));
    }
  }
  box(secCamp, 'camp_radio_unit', 3, -4, 0.64, 0.34, 0.35, palette.steel, 0.85, false, { castShadow: true });
  box(secCamp, 'camp_antenna', 3.24, -4, 0.12, 0.65, 0.12, palette.brass, 1.19);
  const tableLantern = makeEmissiveLantern(palette, 2.38, tblY + 0.85, -3.95, 1.05);
  secCamp.add(tableLantern);
  secCamp.add(makeContactShadow(palette, 3, tblY, -4, 1.15, 0.65, 0.5));

  const supplyCrate = box(secCamp, 'camp_supply_crate', -3, -5, 1.2, 0.65, 1, palette.wood, 0, false, { castShadow: true });
  attachRealGltf(palette, 'crate', secCamp, [
    { x: -3, y: sampleChapterHeight(-3, -5), z: -5, scale: 0.85 }
  ], { castShadow: true, skipLow: true, hideFallback: supplyCrate });
  const crY = sampleChapterHeight(-3, -5);
  secCamp.add(makeScaledBox(1.24, 0.08, 1.04, palette.darkWood, { x: -3, y: crY + 0.64, z: -5 }));
  secCamp.add(makeScaledBox(0.14, 0.14, 0.05, palette.brass, { x: -3, y: crY + 0.52, z: -4.5 }));
  secCamp.add(makeContactShadow(palette, -3, crY, -5, 0.88, 0.78, 0.48));

  // Expedition shelter back wall + curved sagging A-frame canvas canopy with guy-lines & stakes
  box(secCamp, 'camp_shelter_back', 0, 5, 8, 2.5, 0.3, palette.tentCanvas, 0, false, { castShadow: true });
  const shY = sampleChapterHeight(0, 5);
  for (const px of [-3.9, 0, 3.9]) {
    secCamp.add(makeScaledBox(0.14, 2.65, 0.14, palette.darkWood, { x: px, y: shY + 1.325, z: 4.88, castShadow: castMain }));
    secCamp.add(makeContactShadow(palette, px, shY, 4.88, 0.35, 0.35, 0.45));
  }
  // Ridge pole along top edge
  const ridgePole = new THREE.Mesh(UNIT_CYL_LOW, palette.bark);
  ridgePole.rotation.z = Math.PI / 2;
  ridgePole.scale.set(0.08, 8.6, 0.08);
  ridgePole.position.set(0, shY + 2.58, 4.86);
  secCamp.add(ridgePole);
  // Sagging rain-weighted canvas tarp canopy
  const tarpGeo = new THREE.PlaneGeometry(8.3, 3.1, 10, 5);
  const tp = tarpGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const ux = tp.getX(i) / 4.15; // -1..1
    const uz = tp.getY(i) / 1.55; // -1..1
    const sagBetweenPosts = -0.18 * (1 - Math.abs(Math.cos(ux * Math.PI)));
    const sagDepth = -0.16 * (1 - uz * uz);
    tp.setZ(i, sagBetweenPosts + sagDepth);
  }
  tarpGeo.computeVertexNormals();
  const tarp = new THREE.Mesh(tarpGeo, palette.tentCanvas);
  tarp.position.set(0, shY + 2.26, 6.22);
  tarp.rotation.x = -Math.PI / 2 + 0.25;
  tarp.castShadow = castMain;
  tarp.receiveShadow = true;
  secCamp.add(tarp);
  // Front corner support guy-ropes staked into wooden ground pegs
  const ropeMat = palette.mat(0x9a8866, 0.92, 0.02);
  for (const gx of [-4.05, 4.05]) {
    const anchorTop = new THREE.Vector3(gx, shY + 1.92, 7.62);
    const pegY = sampleChapterHeight(gx * 1.15, 8.85);
    const anchorBot = new THREE.Vector3(gx * 1.15, pegY + 0.14, 8.85);
    const len = anchorTop.distanceTo(anchorBot);
    const guy = new THREE.Mesh(UNIT_CYL_LOW, ropeMat);
    guy.scale.set(0.016, len, 0.016);
    guy.position.copy(anchorTop).lerp(anchorBot, 0.5);
    guy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), anchorBot.clone().sub(anchorTop).normalize());
    secCamp.add(guy);
    const peg = makeScaledBox(0.07, 0.28, 0.07, palette.darkWood, { x: anchorBot.x, y: pegY + 0.12, z: anchorBot.z });
    peg.rotation.x = -0.25;
    secCamp.add(peg);
  }
  // Structural rear wood framing posts & cross-rail so looking back from Forest B never shows a flat green wall
  for (const px of [-2.0, 2.0]) {
    secCamp.add(makeScaledBox(0.14, 2.55, 0.14, palette.darkWood, { x: px, y: shY + 1.275, z: 4.80 }));
  }
  secCamp.add(makeScaledBox(8.1, 0.14, 0.14, palette.darkWood, { x: 0, y: shY + 1.25, z: 4.80 }));

  // Animated stone hearth campfire with charcoal bed, layered flames, rising smoke & warm dynamic PointLight
  const fireY = sampleChapterHeight(0, -2);
  secCamp.add(buildCampfireAssembly(palette, 0, fireY, -2, { withLight: true }));

  // Camp framing boulders (outside walkable paths)
  secCamp.add(buildInstancedBoulders(palette, [
    [-9.5, sampleChapterHeight(-9.5, 1) + 0.3, 1, 2.1, 1.5, 1.8, 0.5],
    [9.8, sampleChapterHeight(9.8, -2) + 0.25, -2, 2.4, 1.8, 2.1, 1.4],
    [8.2, sampleChapterHeight(8.2, 6) + 0.2, 6, 1.8, 1.3, 1.9, 2.1],
    [-8.5, sampleChapterHeight(-8.5, -8) + 0.2, -8, 1.9, 1.4, 1.6, 0.9]
  ]));

  // Worn camp ground apron & duckboard runner (polygonOffset avoids Z-fighting)
  const apronMat = palette.mat(0x55493a, 0.96, 0.02).clone();
  apronMat.polygonOffset = true;
  apronMat.polygonOffsetFactor = -1;
  apronMat.polygonOffsetUnits = -1;
  const campApron = new THREE.Mesh(UNIT_CYL_LOW, apronMat);
  campApron.scale.set(4.8, 0.03, 5.2);
  campApron.position.set(0.3, fireY + 0.015, -1.5);
  campApron.receiveShadow = true;
  secCamp.add(campApron);
  for (let i = 0; i < 4; i++) {
    const pz = 2.6 - i * 0.95;
    secCamp.add(makeScaledBox(1.5, 0.04, 0.42, palette.darkWood, { x: 1.55, y: sampleChapterHeight(1.55, pz) + 0.02, z: pz }));
  }

  // Hanging shelter storm lantern (emissive only, zero extra PointLight)
  secCamp.add(makeEmissiveLantern(palette, -3.65, shY + 2.08, 4.78, 1.05));

  // Storm-disturbed expedition gear beside supply crate (clear of bow rack/lane toward -3, -14)
  const gearY = sampleChapterHeight(-4.2, -4.6);
  secCamp.add(makeScaledBox(0.34, 0.44, 0.18, palette.mat(0x4b5c3e, 0.55, 0.3), { x: -4.15, y: gearY + 0.22, z: -4.7 }));
  secCamp.add(makeScaledBox(0.1, 0.08, 0.08, palette.brass, { x: -4.15, y: gearY + 0.46, z: -4.7 }));
  const knockedPlank = makeScaledBox(1.35, 0.06, 0.24, palette.wood, { x: -4.85, y: sampleChapterHeight(-4.85, -3.2) + 0.05, z: -3.2 });
  knockedPlank.rotation.set(0.05, 0.62, 0.08);
  secCamp.add(knockedPlank);
  const ropeDrum = new THREE.Mesh(UNIT_CYL_LOW, palette.mat(0xb89b60, 0.88, 0.04));
  ropeDrum.scale.set(0.28, 0.18, 0.28);
  ropeDrum.position.set(-2.05, sampleChapterHeight(-2.05, -4.55) + 0.09, -4.55);
  secCamp.add(ropeDrum);

  // Real Poly Haven Barrel_01 GLTF drums tucked beside shelter & supply crate (2.6k tris each)
  attachRealGltf(palette, 'barrel', secCamp, [
    { x: -3.85, y: sampleChapterHeight(-3.85, 3.65), z: 3.65, rotY: 0.4, scale: 1.0 },
    { x: -3.15, y: sampleChapterHeight(-3.15, 3.95), z: 3.95, rotY: 1.7, scale: 0.96 },
    { x: 4.35, y: sampleChapterHeight(4.35, -3.65), z: -3.65, rotY: 2.3, scale: 1.0 }
  ], { castShadow: false });
  secCamp.add(makeContactShadow(palette, -3.5, sampleChapterHeight(-3.5, 3.8), 3.8, 0.9, 0.65, 0.45));
  secCamp.add(makeContactShadow(palette, 4.35, sampleChapterHeight(4.35, -3.65), -3.65, 0.55, 0.55, 0.46));

  // Wild mountain grass clumps grounding Camp A perimeter & boulders (1 draw call)
  const campGrassPts = [];
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2 + (i % 3) * 0.21;
    const r = 4.6 + (i % 5) * 1.15;
    const gx = Math.cos(a) * r;
    const gz = -1.2 + Math.sin(a) * r;
    if (gx > -4.2 && gx < 4.2 && gz > -6 && gz < 2) continue; // Keep hearth & walking center open
    campGrassPts.push([gx, gz, 0.78 + (i % 4) * 0.14]);
  }
  const campGrass = buildInstancedGrass(palette, campGrassPts);
  campGrass.name = 'camp_grass';
  secCamp.add(campGrass);

  // Trailhead signpost & stacked stone cairn on east edge (keeps bow target sightline open)
  const spY = sampleChapterHeight(3.2, -12.8);
  secCamp.add(makeScaledBox(0.16, 2.25, 0.16, palette.darkWood, { x: 3.2, y: spY + 1.125, z: -12.8, castShadow: castMain }));
  secCamp.add(makeContactShadow(palette, 3.2, spY, -12.8, 0.35, 0.35, 0.42));
  const signNorth = makeScaledBox(0.85, 0.22, 0.05, palette.wood, { x: 3.2, y: spY + 1.98, z: -12.8 });
  signNorth.rotation.y = 0.32;
  secCamp.add(signNorth);
  const signWest = makeScaledBox(0.78, 0.2, 0.05, palette.yellowPaint, { x: 3.2, y: spY + 1.66, z: -12.8 });
  signWest.rotation.y = -0.45;
  secCamp.add(signWest);
  const cairnY = sampleChapterHeight(2.2, -15.5);
  for (let i = 0; i < 4; i++) {
    const r = 0.36 - i * 0.065;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), palette.rock);
    stone.scale.set(1.2, 0.52, 1.05);
    stone.position.set(2.2, cairnY + 0.12 + i * 0.17, -15.5);
    stone.rotation.y = i * 1.1;
    secCamp.add(stone);
  }

  // ==================== SECTOR B: STORM FOREST ====================
  box(secForest, 'forest_fallen_trunk', -44, -48, 5, 0.65, 1.2, palette.bark, 0, true, { castShadow: true });
  box(secForest, 'forest_rock_step', -52, -73, 3, 0.4, 2, palette.rock, 0, true);
  box(secForest, 'forest_rock_ledge', -52, -76, 3, 3, 3, palette.cliff, 0, true, { castShadow: true });

  // Windfall rests on two sculpted mossy boulder clusters (exact Jolt support boxes kept invisible inside)
  const floor = sampleChapterHeight(-9, -51);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.49, 7.8, 12), palette.bark);
  log.rotation.z = Math.PI / 2 + 0.015;
  log.position.set(-9, floor + 1.79, -51);
  log.castShadow = castMain;
  log.receiveShadow = true;
  secForest.add(log);
  // Broken dead branch stubs breaking the straight cylindrical silhouette
  for (const [bx, by, bz, rz, rx, len] of [[-11.2, 0.34, 0.26, 0.55, 0.65, 0.95], [-7.4, 0.32, -0.28, -0.42, -0.58, 0.78]]) {
    const stub = new THREE.Mesh(UNIT_CYL_LOW, palette.bark);
    stub.scale.set(0.075, len, 0.075);
    stub.position.set(bx, floor + 1.79 + by, -51 + bz);
    stub.rotation.set(rx, 0.2, rz);
    secForest.add(stub);
  }
  // Log end grain caps
  for (const sx of [-3.91, 3.91]) {
    const cap = new THREE.Mesh(UNIT_CYL_LOW, palette.logEnd);
    cap.scale.set(0.44, 0.03, 0.44);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(-9 + sx, floor + 1.79, -51);
    secForest.add(cap);
  }
  physics.addStaticBox({ id: 'ford_windfall', cx: -9, cy: log.position.y, cz: -51, hx: 3.8, hy: 0.47, hz: 0.43 });
  const supportBoulderPts = [];
  for (const x of [-12.1, -5.9]) {
    box(secForest, 'ford_support_' + x, x, -51, 1.5, 1.42, 1.9, palette.rock, 0, false, { visible: false });
    const sy = sampleChapterHeight(x, -51);
    supportBoulderPts.push(
      [x, sy + 0.58, -51, 1.05, 1.15, 1.18, x < -9 ? 0.4 : 2.1],
      [x + (x < -9 ? -0.52 : 0.52), sy + 0.34, -50.65, 0.72, 0.78, 0.85, 1.3],
      [x + (x < -9 ? 0.38 : -0.38), sy + 0.26, -51.45, 0.65, 0.62, 0.72, 2.7]
    );
    secForest.add(makeContactShadow(palette, x, sy, -51, 1.35, 1.25, 0.5));
  }
  secForest.add(buildInstancedBoulders(palette, supportBoulderPts));
  traversal.registerLowPassage({ minX: -13.25, maxX: -4.75, minY: floor - 0.25, maxY: floor + 0.3, minZ: -52.3, maxZ: -49.7 });

  // Planked timber footbridge over stream crossing (exact collision box kept invisible underneath)
  box(secForest, 'forest_stream_crossing', -12, -85, 3, 0.35, 5, palette.wood, 0, false, { visible: false });
  const brY = sampleChapterHeight(-12, -85);
  for (const sx of [-1.2, 1.2]) {
    secForest.add(makeScaledBox(0.22, 0.22, 5.1, palette.darkWood, { x: -12 + sx, y: brY + 0.14, z: -85 }));
  }
  for (let i = 0; i < 11; i++) {
    const pz = -87.25 + i * 0.45;
    secForest.add(makeScaledBox(3.05, 0.08, 0.38, i % 2 ? palette.wood : palette.darkWood, { x: -12, y: brY + 0.30, z: pz }));
  }
  for (const sx of [-1.42, 1.42]) {
    for (const sz of [-87.2, -82.8]) {
      secForest.add(makeScaledBox(0.14, 1.05, 0.14, palette.darkWood, { x: -12 + sx, y: brY + 0.65, z: sz }));
    }
    secForest.add(makeScaledBox(0.1, 0.1, 4.6, palette.wood, { x: -12 + sx, y: brY + 1.05, z: -85 }));
  }
  // Curved bank-feathered stream bed under wooden crossing (u=0..1 across width fades alpha smoothly into mud banks)
  const crossSegs = 8;
  const csPos = new Float32Array((crossSegs + 1) * 2 * 3);
  const csUv = new Float32Array((crossSegs + 1) * 2 * 2);
  const csIdx = [];
  for (let i = 0; i <= crossSegs; i++) {
    const t = i / crossSegs;
    const x = -21 + t * 18;
    const cz = -85 + Math.sin(t * Math.PI * 2) * 0.45;
    const halfZ = 1.9 * Math.sin(t * Math.PI) + 0.25;
    const yD = sampleChapterHeight(x, cz) + 0.045;
    const vb = i * 2;
    csPos.set([x, yD, cz - halfZ, x, yD, cz + halfZ], vb * 3);
    csUv.set([0, t * 3, 1, t * 3], vb * 2);
    if (i < crossSegs) csIdx.push(vb, vb + 1, vb + 2, vb + 1, vb + 3, vb + 2);
  }
  const streamGeo = new THREE.BufferGeometry();
  streamGeo.setAttribute('position', new THREE.BufferAttribute(csPos, 3));
  streamGeo.setAttribute('uv', new THREE.BufferAttribute(csUv, 2));
  streamGeo.setIndex(csIdx);
  streamGeo.computeVertexNormals();
  const stream = new THREE.Mesh(streamGeo, palette.water);
  secForest.add(stream);

  // Terrain-hugging storm runoff creek with tapered shoreline ends (no hard rectangular plastic cut-off)
  const segs = 14;
  const rPos = new Float32Array((segs + 1) * 2 * 3);
  const rUv = new Float32Array((segs + 1) * 2 * 2);
  const rIdx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = -47.5 - t * 37.5;
    const cx = -9.1 - t * 2.9 + Math.sin(t * Math.PI * 2) * 0.55;
    const taper = Math.min(1, Math.min(t * 5, (1 - t) * 5));
    const halfW = (0.35 + taper * 1.15) * (0.9 + Math.sin(t * Math.PI) * 0.25);
    const ySink = -0.04 * (1 - taper);
    const yL = sampleChapterHeight(cx - halfW, z) + 0.04 + ySink;
    const yR = sampleChapterHeight(cx + halfW, z) + 0.04 + ySink;
    const vBase = i * 2;
    rPos.set([cx - halfW, yL, z, cx + halfW, yR, z], vBase * 3);
    rUv.set([0, t * 4, 1, t * 4], vBase * 2);
    if (i < segs) {
      rIdx.push(vBase, vBase + 1, vBase + 2, vBase + 1, vBase + 3, vBase + 2);
    }
  }
  const runoffGeo = new THREE.BufferGeometry();
  runoffGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
  runoffGeo.setAttribute('uv', new THREE.BufferAttribute(rUv, 2));
  runoffGeo.setIndex(rIdx);
  runoffGeo.computeVertexNormals();
  const runoffMesh = new THREE.Mesh(runoffGeo, palette.water);
  runoffMesh.name = 'forest_runoff_creek';
  secForest.add(runoffMesh);

  // Instanced creekbank cobbles visually marking erosion channel
  const cobbles = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.24, 1), palette.rock, 26);
  const cd = new THREE.Object3D();
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const side = i % 2 === 0 ? -1 : 1;
    const z = -47.2 - t * 37.5;
    const cx = -9.1 - t * 2.9 + Math.sin(t * Math.PI * 2) * 0.55;
    const rx = cx + side * (1.28 + (i % 3) * 0.24);
    cd.position.set(rx, sampleChapterHeight(rx, z) + 0.04, z);
    cd.scale.set(1.15 + (i % 3) * 0.22, 0.44, 0.92 + (i % 2) * 0.28);
    cd.rotation.set(0, i * 1.15, 0);
    cd.updateMatrix();
    cobbles.setMatrixAt(i, cd.matrix);
  }
  cobbles.instanceMatrix.needsUpdate = true;
  cobbles.computeBoundingSphere();
  secForest.add(cobbles);

  // Route-choice fork marker before the high ridge vs lower creek split + safe windfall exit post
  const fkY = sampleChapterHeight(-10.5, -24.5);
  secForest.add(makeScaledBox(0.14, 1.85, 0.14, palette.darkWood, { x: -10.5, y: fkY + 0.925, z: -24.5 }));
  const ridgeArrow = makeScaledBox(0.76, 0.18, 0.05, palette.yellowPaint, { x: -10.5, y: fkY + 1.68, z: -24.5 });
  ridgeArrow.rotation.y = 0.58;
  secForest.add(ridgeArrow);
  const creekArrow = makeScaledBox(0.72, 0.18, 0.05, palette.wood, { x: -10.5, y: fkY + 1.4, z: -24.5 });
  creekArrow.rotation.y = -0.18;
  secForest.add(creekArrow);
  const exY = sampleChapterHeight(-6.9, -54.8);
  secForest.add(makeScaledBox(0.12, 1.2, 0.12, palette.darkWood, { x: -6.9, y: exY + 0.6, z: -54.8 }));
  secForest.add(makeScaledBox(0.16, 0.22, 0.16, palette.yellowPaint, { x: -6.9, y: exY + 1.18, z: -54.8 }));

  // Exposed rocky ridge outcrops distinguishing the elevated western trail from the wet valley floor
  secForest.add(buildInstancedBoulders(palette, [
    [-38, sampleChapterHeight(-38, -44) + 0.3, -44, 2.1, 1.6, 1.9, 0.7],
    [-49, sampleChapterHeight(-49, -53) + 0.35, -53, 2.4, 1.9, 2.2, 1.6],
    [-57, sampleChapterHeight(-57, -71) + 0.4, -71, 2.6, 2.2, 2.5, 2.3],
    [-46, sampleChapterHeight(-46, -80) + 0.25, -80, 1.8, 1.3, 1.7, 0.9]
  ]));

  // Subtle instanced trail stakes marking the B -> D exploration shortcut
  const shortcutPts = [[-51, -92], [-49, -112], [-47, -132], [-45, -152]];
  const scPosts = new THREE.InstancedMesh(UNIT_BOX, palette.darkWood, shortcutPts.length);
  const scCaps = new THREE.InstancedMesh(UNIT_BOX, palette.yellowPaint, shortcutPts.length);
  shortcutPts.forEach(([sx, sz], i) => {
    const sy = sampleChapterHeight(sx, sz);
    cd.position.set(sx, sy + 0.45, sz);
    cd.rotation.set(0, 0, 0);
    cd.scale.set(0.11, 0.9, 0.11);
    cd.updateMatrix();
    scPosts.setMatrixAt(i, cd.matrix);
    cd.position.set(sx, sy + 0.88, sz);
    cd.scale.set(0.14, 0.16, 0.14);
    cd.updateMatrix();
    scCaps.setMatrixAt(i, cd.matrix);
  });
  scPosts.instanceMatrix.needsUpdate = true;
  scCaps.instanceMatrix.needsUpdate = true;
  scPosts.computeBoundingSphere();
  scCaps.computeBoundingSphere();
  secForest.add(scPosts, scCaps);

  attachRealGltf(palette, 'stump', secForest, [
    { x: -16, y: sampleChapterHeight(-16, -51), z: -51, rotY: 0.7, scale: 0.75 },
    { x: -30, y: sampleChapterHeight(-30, -70), z: -70, rotY: 2.2, scale: 0.65 }
  ], { skipLow: true });

  // ==================== SECTOR C: FLOODED STATION ====================
  box(secStation, 'station_back_wall', 35, -138, 22, 3, 0.5, palette.concrete, 0, false, { visible: false });
  secStation.add(makeTiledBox(22, 3, 0.5, palette.concrete, { tile: 2.8, x: 35, y: sampleChapterHeight(35, -138) + 1.5, z: -138, castShadow: castMain }));
  box(secStation, 'station_west_wall', 24, -134, 0.5, 3, 8, palette.concrete, 0, false, { visible: false });
  secStation.add(makeTiledBox(0.5, 3, 8, palette.concrete, { tile: 2.8, x: 24, y: sampleChapterHeight(24, -134) + 1.5, z: -134, castShadow: castMain }));
  box(secStation, 'station_east_wall', 46, -134, 0.5, 3, 8, palette.concrete, 0, false, { visible: false });
  secStation.add(makeTiledBox(0.5, 3, 8, palette.concrete, { tile: 2.8, x: 46, y: sampleChapterHeight(46, -134) + 1.5, z: -134, castShadow: castMain }));
  box(secStation, 'station_platform', 35, -134, 20, 0.25, 4, palette.concrete, 0, true, { visible: false });
  secStation.add(makeTiledBox(20, 0.25, 4, palette.industrialFloor || palette.concrete, { tile: 2, x: 35, y: sampleChapterHeight(35, -134) + 0.125, z: -134, castShadow: false }));
  box(secStation, 'station_service_ledge', 46, -129, 4, 2.85, 3.8, palette.concrete, 0, true, { castShadow: true });
  box(secStation, 'station_latch_pedestal', 46, -130, 0.8, 1, 0.8, palette.steel, 2.85);
  attachRealGltf(palette, 'barrel', secStation, [
    { x: 25.3, y: sampleChapterHeight(25.3, -135.8), z: -135.8, rotY: 0.9, scale: 1.02 },
    { x: 44.4, y: sampleChapterHeight(44.4, -136.2), z: -136.2, rotY: 2.1, scale: 0.98 }
  ], { castShadow: true });

  // Wall pilasters & industrial safety railing accents
  const stY = sampleChapterHeight(35, -134);
  for (let px = 26; px <= 44; px += 6) {
    secStation.add(makeScaledBox(0.45, 3.15, 0.72, palette.cliff, { x: px, y: stY + 1.575, z: -138 }));
  }
  secStation.add(makeEmissiveLantern(palette, 35, stY + 2.65, -137.4, 1.1));
  secStation.add(makeEmissiveLantern(palette, 45.2, stY + 3.4, -129.6, 0.9));

  // Connected hydraulic piping visually linking sluice, west winch, and east service latch
  const manifold = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
  manifold.rotation.z = Math.PI / 2;
  manifold.scale.set(0.18, 21.4, 0.18);
  manifold.position.set(35, stY + 2.15, -137.55);
  secStation.add(manifold);
  for (const px of [24.6, 35, 45.4]) {
    const riser = new THREE.Mesh(UNIT_CYL_LOW, palette.steel);
    riser.scale.set(0.16, 2.2, 0.16);
    riser.position.set(px, stY + 1.1, -137.55);
    secStation.add(riser);
    const collar = new THREE.Mesh(UNIT_CYL_LOW, palette.brass);
    collar.rotation.z = Math.PI / 2;
    collar.scale.set(0.24, 0.22, 0.24);
    collar.position.set(px, stY + 2.15, -137.55);
    secStation.add(collar);
  }
  const eastFeed = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
  eastFeed.rotation.x = Math.PI / 2;
  eastFeed.scale.set(0.14, 7.6, 0.14);
  eastFeed.position.set(45.4, stY + 2.15, -133.7);
  secStation.add(eastFeed);
  const westFeed = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
  westFeed.rotation.x = Math.PI / 2;
  westFeed.scale.set(0.14, 7.6, 0.14);
  westFeed.position.set(24.6, stY + 2.15, -133.7);
  secStation.add(westFeed);

  // Detailed modular pipe couplings, fitted around existing hydraulic junctions.
  if (!palette.isLow) palette.ready.then(() => {
    const source = palette.models.pipes?.scene?.getObjectByName('modular_industrial_pipes_01_pipe01');
    if (!source || !secStation.parent) return;
    for (const x of [24.6, 35, 45.4]) {
      const part = source.clone(true);
      part.position.set(0, 0, 0);
      part.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(part);
      const size = bounds.getSize(new THREE.Vector3());
      if (Math.min(size.x, size.y, size.z) <= 0) continue;
      const center = bounds.getCenter(new THREE.Vector3());
      const mount = new THREE.Group();
      mount.name = 'station_real_pipe_joint';
      mount.add(part);
      part.position.sub(center);
      mount.scale.set(0.65 / size.x, 0.48 / size.y, 0.48 / size.z);
      mount.position.set(x, stY + 2.15, -137.55);
      part.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
      secStation.add(mount);
    }
  });

  // Mark the approach faces without adding a protruding collision lip.
  for (const [x, z, h, d] of [[-52, -76, 3, 3], [46, -129, 2.85, 3.8]]) {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.12), palette.yellowPaint);
    edge.position.set(x, sampleChapterHeight(x, z) + h - 0.11, z + d / 2 + 0.01);
    (x < 0 ? secForest : secStation).add(edge);
  }

  // Upgraded multi-part injured technician figure (preserves name & position/rotation sync!)
  const techBuilt = buildHumanSilhouette('station_technician_placeholder', {
    jacketColor: 0xc28a38,
    vestColor: 0x3b4442,
    pantsColor: 0x393c3a,
    headgearColor: 0xd9b348,
    headgearType: 'hardhat',
    withPack: true,
    matFn: (c, r, m) => palette.mat(c, r, m)
  });
  techBuilt.signal.visible = false;
  techBuilt.root.add(makeContactShadow(palette, 0, 0, 0, 0.55, 0.55, 0.48));
  const technician = techBuilt.root;
  technician.position.set(35, sampleChapterHeight(35, -134) + 0.25, -134);
  secStation.add(technician);

  const water = new THREE.Mesh(new THREE.PlaneGeometry(19, 6), palette.water);
  water.name = 'station_water_visual';
  water.rotation.x = -Math.PI / 2;
  water.position.set(35, sampleChapterHeight(35, -130) + 0.74, -130);
  secStation.add(water);

  const gate = box(secStation, 'station_sluice', 35, -131, 2.4, 2.4, 0.35, palette.steel, 0, false, { castShadow: true });
  const wings = [-1, 1].map((side) => {
    const wing = box(secStation, 'station_panel_' + side, 35 + side * 6, -131, 9.6, 2.4, 0.35, palette.corrugated, 0, false, { castShadow: true });
    wing.add(makeScaledBox(0.99, 0.08, 1.08, palette.hazard, { y: 0.38 }));
    return wing;
  });
  const ladder = box(secStation, 'station_ladder_deck', 35, -130, 2, 0.22, 6, palette.wood);
  const rungs = new THREE.InstancedMesh(UNIT_BOX, palette.brass, 16);
  for (let i = 0; i < 16; i++) {
    const rail = i < 2;
    const matrix = new THREE.Matrix4().makeScale(rail ? 0.06 : 0.875, 0.25, rail ? 1 : 0.022);
    matrix.setPosition(rail ? (i === 0 ? -0.46 : 0.46) : 0, 0.625, rail ? 0 : (i - 8.5) * 0.072);
    rungs.setMatrixAt(i, matrix);
  }
  rungs.instanceMatrix.needsUpdate = true;
  rungs.computeBoundingSphere();
  ladder.add(rungs);

  const latchMat = palette.mat(0xffac37, 0.55, 0.4).clone();
  const latch = box(secStation, 'station_latch_handle', 46, -130, 1.1, 0.15, 0.22, latchMat, 3.85);
  box(secStation, 'station_winch', 24, -130, 0.8, 1, 0.8, palette.rustSteel);
  const winchDrum = new THREE.Mesh(UNIT_CYL_LOW, palette.brass);
  winchDrum.rotation.z = Math.PI / 2;
  winchDrum.scale.set(0.26, 0.65, 0.26);
  winchDrum.position.set(24, sampleChapterHeight(24, -130) + 1.12, -130);
  secStation.add(winchDrum);

  // Subtle instanced anchor marker posts
  const nonMillAnchors = FIRST_SLICE_ANCHORS.filter((a) => a.sector !== 'ch01_sawmill');
  if (nonMillAnchors.length) {
    const posts = new THREE.InstancedMesh(UNIT_BOX, palette.darkWood, nonMillAnchors.length);
    const flags = new THREE.InstancedMesh(UNIT_BOX, palette.yellowPaint, nonMillAnchors.length);
    const pd = new THREE.Object3D();
    nonMillAnchors.forEach((a, i) => {
      const ay = sampleChapterHeight(a.x, a.z) + a.height;
      pd.position.set(a.x + 0.85, ay + 0.62, a.z);
      pd.scale.set(0.11, 1.24, 0.11);
      pd.updateMatrix();
      posts.setMatrixAt(i, pd.matrix);
      pd.position.set(a.x + 0.85, ay + 1.18, a.z);
      pd.scale.set(0.15, 0.22, 0.15);
      pd.updateMatrix();
      flags.setMatrixAt(i, pd.matrix);
    });
    posts.instanceMatrix.needsUpdate = true;
    flags.instanceMatrix.needsUpdate = true;
    posts.computeBoundingSphere();
    flags.computeBoundingSphere();
    group.add(posts, flags);
  }

  // Trail blazes along the two approaches, drawn in one call.
  const paths = [
    [[0, -7], [-26, -40], [-50, -70], [-52, -79], [16, -112], [35, -124]],
    [[0, -7], [-8, -43], [-12, -85], [16, -112]]
  ];
  const points = [];
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1], [u, v] = path[i], n = Math.ceil(Math.hypot(u - x, v - z) / 5);
      for (let j = 0; j < n; j++) points.push([x + (u - x) * j / n, z + (v - z) * j / n]);
    }
  }

  // Shared fir grove framing both clear routes (2 draw calls total!)
  const trees = [];
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i];
    if (z > -12 || z < -110) continue;
    for (const side of [-1, 1]) {
      const tx = x + side * (4 + 3 * Math.sin(i * 19) ** 2);
      const tz = z + 2 * Math.cos(i * 13);
      if (points.some(([a, b]) => Math.hypot(tx - a, tz - b) < 4)) continue;
      if (trees.some(([a, b]) => Math.hypot(tx - a, tz - b) < 3)) continue;
      trees.push([tx, tz]);
    }
  }
  // Camp A perimeter spruce trees framing the camp against the valley (placed in secCamp so Sector A is never barren)
  const campRingTrees = [
    [-13.5, 10.5], [-6.5, 12.8], [0.8, 13.5], [7.8, 12.2], [13.5, 8.8],
    [14.2, 2.2], [13.6, -5.2], [11.2, -12.4], [-13.8, 3.8], [-13.2, -3.5],
    [-11.8, -11.6], [-8.8, 18.2], [2.4, 19.6], [11.5, 16.8], [-18.5, 12.2], [19.0, 5.5]
  ].filter(([tx, tz]) => !trees.some(([a, b]) => Math.hypot(tx - a, tz - b) < 3.2));
  secCamp.add(buildInstancedFirGrove(campRingTrees, { castShadow: false, physics, idPrefix: 'camp_fir', solid: true, isLow: palette.isLow }));
  secForest.add(buildInstancedFirGrove(trees, { castShadow: false, physics, idPrefix: 'fir', solid: true, isLow: palette.isLow }));

  // Undergrowth ferns bordering the forest paths (1 draw call)
  const ferns = [];
  for (let i = 0; i < points.length; i += 2) {
    const [x, z] = points[i];
    if (z > -14 || z < -108) continue;
    for (const side of [-1, 1]) {
      const fx = x + side * (2.6 + (i % 3) * 0.7);
      const fz = z + ((i % 5) - 2) * 0.45;
      if (points.some(([a, b]) => Math.hypot(fx - a, fz - b) < 2.2)) continue;
      ferns.push([fx, fz, 0.8 + (i % 4) * 0.14]);
    }
  }
  const forestFerns = buildInstancedFerns(ferns, palette);
  forestFerns.name = 'forest_ferns';
  secForest.add(forestFerns);

  // Forest undergrowth grass lining both trails & runoff creek banks (1 draw call)
  const forestGrassPts = [];
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i];
    if (z > -12 || z < -112) continue;
    for (const side of [-1, 1]) {
      forestGrassPts.push([x + side * (2.1 + (i % 4) * 0.55), z + ((i % 3) - 1) * 0.65, 0.85 + (i % 5) * 0.12]);
    }
  }
  const forestGrass = buildInstancedGrass(palette, forestGrassPts);
  forestGrass.name = 'forest_grass';
  secForest.add(forestGrass);

  // Subtle grounded mossy stepping stones along dry trail edges (replaces glowing floating yellow arcade squares)
  const dryPts = points.filter(([px, pz]) => !(pz < -47 && pz > -87 && Math.abs(px + 10.5) < 3.2));
  if (dryPts.length) {
    const trailStones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.22, 1), palette.rockMoss || palette.rock, dryPts.length);
    const bd = new THREE.Object3D();
    dryPts.forEach(([x, z], i) => {
      const ox = x + (i % 2 === 0 ? -0.95 : 0.95) * (0.8 + (i % 3) * 0.2);
      bd.position.set(ox, sampleChapterHeight(ox, z) + 0.015, z);
      bd.rotation.set(0, i * 1.6, 0);
      bd.scale.set(1.15 + (i % 3) * 0.2, 0.26, 0.92 + (i % 2) * 0.25);
      bd.updateMatrix();
      trailStones.setMatrixAt(i, bd.matrix);
    });
    trailStones.instanceMatrix.needsUpdate = true;
    trailStones.computeBoundingSphere();
    trailStones.receiveShadow = true;
    secForest.add(trailStones);
  }

  const initialWaterY = water.position.y;
  function syncProgress(progress) {
    const done = progress.graph.completed;
    water.position.y = initialWaterY - (1 - progress.waterLevel) * 0.8;
    water.visible = progress.waterLevel > 0.01;
    const closed = !done.has('station_access');
    gate.visible = closed;
    physics.setStaticBoxActive(gate.name, closed);
    ladder.visible = done.get('station_access') === 'ladder_anchor';
    physics.setStaticBoxActive(ladder.name, ladder.visible);
    const released = done.get('station_access') === 'side_latch';
    for (const panel of wings) {
      panel.visible = !released;
      physics.setStaticBoxActive(panel.name, panel.visible);
    }
    latch.material.color.setHex(released ? 0x73ca94 : 0xffac37);
  }

  if (ownedPalette) {
    group.userData.disposePalette = () => palette.dispose();
  }

  return { group, secCamp, secForest, secStation, technician, water, syncProgress };
}

export function registerFirstSliceInteractions(resolver, progress, { getPlayerPosition, canSee, onProgress }) {
  return FIRST_SLICE_ANCHORS.map((anchor) => {
    const pos = { x: anchor.x, y: sampleChapterHeight(anchor.x, anchor.z) + anchor.height + 1.35, z: anchor.z };
    const available = () => progress.graph.available().includes(anchor.mission)
      && (anchor.mission !== 'assist' || progress.waterLevel <= 0.25)
      && canSee(getPlayerPosition(), pos, anchor);
    return resolver.register({
      id: anchor.id,
      pos,
      radius: 2.5,
      labelKey: 'slice.' + anchor.id,
      priority: 2,
      isAvailable: available,
      onInteract: () => {
        if (available() && progress.interact(anchor.id, getPlayerPosition(), { lineOfSight: true })) onProgress(anchor);
      }
    });
  });
}
