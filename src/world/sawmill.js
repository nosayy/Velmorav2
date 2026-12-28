import * as THREE from 'three';
import { sampleChapterHeight as height } from './terrain.js?v=049';
import {
  UNIT_BOX,
  UNIT_CYL,
  UNIT_CYL_LOW,
  createSlicePalette,
  makeScaledBox,
  makeTiledBox,
  makeContactShadow,
  buildSteamEmitter,
  attachRealGltf,
  makeEmissiveLantern,
  buildHumanSilhouette,
  buildLogStackVisual,
  buildInstancedFirGrove,
  buildInstancedBoulders,
  buildInstancedFerns,
  buildInstancedGrass
} from './slice-art.js';

export const MILL_ENTRY = { x: -43, z: -174 };
export const MILL_CACHE = { x: -68, z: -192 };
export const MILL_OFFICE = { x: -57, z: -204 };
export const MILL_DISTRACTION = { x: -33, z: -188 };
export const MILL_PATROLS = [
  [[-41, -184], [-29, -184], [-29, -205], [-43, -205]],
  [[-49, -194], [-49, -211], [-64, -211], [-64, -199]]
].map((route) => route.map(([x, z]) => ({ x, z })));

export function buildSawmill(scene, physics, art = null) {
  const palette = art || createSlicePalette(null);
  const ownedPalette = !art;
  const group = new THREE.Group();
  group.name = 'ch01_sawmill';
  scene.add(group);

  const obstacles = [];
  const castMain = !palette.isLow;

  function box(id, x, z, w, h, d, material, offset = 0, solid = true, { visible = true, castShadow = false } = {}) {
    const y = height(x, z) + offset + h / 2;
    const mesh = makeScaledBox(w, h, d, material, {
      name: 'mill_' + id,
      x,
      y,
      z,
      castShadow: castShadow && castMain,
      receiveShadow: true
    });
    mesh.visible = visible;
    group.add(mesh);
    if (solid) {
      physics.addStaticBox({ id: mesh.name, cx: x, cy: y, cz: z, hx: w / 2, hy: h / 2, hz: d / 2 });
      if (offset < 1.8) obstacles.push({ x, z, w, d });
    }
    return mesh;
  }

  const officeBaseY = height(-57, -204);

  // ==================== OFFICE BUILDING (-57, -204) ====================
  // Exact solid collision walls preserved with weathered wood plank & concrete plinth trim.
  box('office_back', -57, -208, 10, 3.8, 0.4, palette.wood, 0, true, { visible: false });
  group.add(makeTiledBox(10, 3.8, 0.4, palette.wood, { tile: 2.4, x: -57, y: height(-57, -208) + 1.9, z: -208, castShadow: castMain }));
  box('office_left', -62, -204, 0.4, 3.8, 8, palette.wood, 0, true, { visible: false });
  group.add(makeTiledBox(0.4, 3.8, 8, palette.wood, { tile: 2.4, x: -62, y: height(-62, -204) + 1.9, z: -204, castShadow: castMain }));
  box('office_right', -52, -204, 0.4, 3.8, 8, palette.wood, 0, true, { visible: false });
  group.add(makeTiledBox(0.4, 3.8, 8, palette.wood, { tile: 2.4, x: -52, y: height(-52, -204) + 1.9, z: -204, castShadow: castMain }));
  for (const x of [-60.5, -53.5]) {
    box('office_front_' + x, x, -200, 3, 3.8, 0.4, palette.wood, 0, true, { visible: false });
    group.add(makeTiledBox(3, 3.8, 0.4, palette.wood, { tile: 2.4, x, y: height(x, -200) + 1.9, z: -200, castShadow: castMain }));
  }
  box('office_lintel', -57, -200, 4, 0.9, 0.4, palette.wood, 2.9, true, { visible: false });
  group.add(makeTiledBox(4, 0.9, 0.4, palette.wood, { tile: 2.4, x: -57, y: height(-57, -200) + 3.35, z: -200, castShadow: castMain }));
  box('office_roof', -57, -204, 10.8, 0.25, 8.8, palette.corrugated, 3.8, true, { castShadow: true });

  // Stone foundation plinth trim (visual only, flush on ground)
  for (const [x, z, w, d] of [
    [-57, -208, 10.2, 0.48],
    [-62, -204, 0.48, 8.2],
    [-52, -204, 0.48, 8.2],
    [-60.5, -200, 3.1, 0.48],
    [-53.5, -200, 3.1, 0.48]
  ]) {
    box('office_plinth_' + x + '_' + z, x, z, w, 0.36, d, palette.concrete, 0, false);
  }
  // Subtle gable roof overhang ridge + rafters
  const ridge = makeScaledBox(11.1, 0.3, 0.32, palette.darkWood, { x: -57, y: officeBaseY + 4.55, z: -204 });
  group.add(ridge);
  for (const side of [-1, 1]) {
    const slope = makeScaledBox(11.0, 0.14, 4.9, palette.corrugated, {
      x: -57,
      y: officeBaseY + 4.28,
      z: -204 + side * 2.15,
      castShadow: castMain
    });
    slope.rotation.x = side * 0.19;
    group.add(slope);
  }
  // Door jambs + porch duckboard + interior floorboard (offset +0.025 avoids Z-fighting)
  for (const dx of [-1.92, 1.92]) {
    group.add(makeScaledBox(0.18, 2.95, 0.52, palette.darkWood, { x: -57 + dx, y: officeBaseY + 1.475, z: -200 }));
  }
  group.add(makeScaledBox(4.0, 0.18, 0.52, palette.darkWood, { x: -57, y: officeBaseY + 2.92, z: -200 }));
  const officeFloor = makeScaledBox(9.6, 0.04, 7.6, palette.darkWood, { x: -57, y: officeBaseY + 0.02, z: -204 });
  officeFloor.material.polygonOffset = true;
  officeFloor.material.polygonOffsetFactor = -1;
  officeFloor.material.polygonOffsetUnits = -1;
  group.add(officeFloor);
  group.add(makeScaledBox(3.6, 0.05, 1.25, palette.wood, { x: -57, y: officeBaseY + 0.025, z: -199.2 }));

  // Exterior corner timber battens & dusty side window frames
  for (const cx of [-62.05, -51.95]) {
    for (const cz of [-208.05, -199.95]) {
      group.add(makeScaledBox(0.24, 3.85, 0.24, palette.darkWood, { x: cx, y: officeBaseY + 1.925, z: cz }));
    }
  }
  const glassMat = palette.mat(0x52646b, 0.22, 0.35);
  for (const wx of [-60.5, -53.5]) {
    group.add(makeScaledBox(1.55, 1.05, 0.46, palette.darkWood, { x: wx, y: officeBaseY + 1.95, z: -200 }));
    group.add(makeScaledBox(1.28, 0.8, 0.48, glassMat, { x: wx, y: officeBaseY + 1.95, z: -200 }));
    group.add(makeScaledBox(0.08, 0.84, 0.5, palette.darkWood, { x: wx, y: officeBaseY + 1.95, z: -200 }));
  }

  // Office desk (exact collider kept invisible; detailed desk + drawers + lantern + ledger rendered)
  box('office_desk', -57, -206, 2.6, 0.9, 0.85, palette.darkWood, 0, true, { visible: false });
  const deskY = height(-57, -206);
  group.add(makeScaledBox(2.58, 0.08, 0.84, palette.wood, { x: -57, y: deskY + 0.86, z: -206, castShadow: castMain }));
  group.add(makeScaledBox(0.58, 0.78, 0.76, palette.darkWood, { x: -57.95, y: deskY + 0.42, z: -206 }));
  group.add(makeScaledBox(0.58, 0.78, 0.76, palette.darkWood, { x: -56.05, y: deskY + 0.42, z: -206 }));
  group.add(makeScaledBox(2.42, 0.52, 0.06, palette.darkWood, { x: -57, y: deskY + 0.54, z: -206.34 }));
  box('ledger', -57, -206, 0.44, 0.08, 0.54, palette.mat(0xcfc09c, 0.9, 0.02), 0.9, false);
  group.add(makeEmissiveLantern(palette, -56.25, deskY + 0.9, -206.15, 1.0));
  // Subtle map board mounted on office back wall
  group.add(makeScaledBox(2.4, 1.35, 0.08, palette.darkWood, { x: -57, y: officeBaseY + 2.05, z: -207.76 }));
  group.add(makeScaledBox(2.1, 1.1, 0.05, palette.mat(0xc5b89a, 0.92, 0.02), { x: -57, y: officeBaseY + 2.05, z: -207.72 }));

  // ==================== OPEN CUTTING HALL / SHED (-31.5, -200) ====================
  const shedY = height(-31.5, -200);
  for (const x of [-40, -23]) {
    for (const z of [-193, -207]) {
      box('post_' + x + '_' + z, x, z, 0.5, 4.2, 0.5, palette.darkWood, 0, true, { castShadow: true });
      // Stone footing pier at base of each timber post
      group.add(makeScaledBox(0.76, 0.42, 0.76, palette.concrete, { x, y: shedY + 0.21, z }));
      // Diagonal knee braces connecting posts to header beams
      const zSign = z === -193 ? -1 : 1;
      const brace = makeScaledBox(0.18, 1.35, 0.18, palette.darkWood, { x, y: shedY + 3.62, z: z + zSign * 0.6 });
      brace.rotation.x = zSign * 0.72;
      group.add(brace);
    }
  }
  // Header beams & roof trusses
  for (const z of [-193, -207]) {
    group.add(makeScaledBox(17.6, 0.34, 0.34, palette.darkWood, { x: -31.5, y: shedY + 4.08, z, castShadow: castMain }));
  }
  for (let i = 0; i < 4; i++) {
    const rx = -39 + i * 5;
    group.add(makeScaledBox(0.24, 0.28, 14.6, palette.darkWood, { x: rx, y: shedY + 4.05, z: -200 }));
  }
  box('shed_roof', -31.5, -200, 18, 0.28, 15, palette.corrugated, 4.2, true, { castShadow: true });
  // Low hanging warm industrial lamp beneath shed eaves (emissive only, zero extra PointLight)
  group.add(makeEmissiveLantern(palette, -33, shedY + 3.68, -199, 1.35));

  // Compacted sawdust floor pad beneath cutting hall
  const sawdustPad = new THREE.Mesh(UNIT_CYL_LOW, palette.sawdust);
  sawdustPad.scale.set(5.4, 0.08, 3.6);
  sawdustPad.position.set(-33, shedY + 0.025, -199);
  sawdustPad.receiveShadow = true;
  group.add(sawdustPad);

  // Saw table (exact collider kept invisible; detailed steel frame + circular blade + rollers inside)
  box('saw_table', -33, -199, 5, 1.1, 2.2, palette.rustSteel, 0, true, { visible: false });
  const sawY = height(-33, -199);
  group.add(makeScaledBox(4.92, 0.14, 2.08, palette.steel, { x: -33, y: sawY + 0.96, z: -199, castShadow: castMain }));
  for (const dx of [-2.15, 0, 2.15]) {
    for (const dz of [-0.82, 0.82]) {
      group.add(makeScaledBox(0.16, 0.92, 0.16, palette.rustSteel, { x: -33 + dx, y: sawY + 0.46, z: -199 + dz }));
    }
  }
  // Feed rollers along saw bench
  const rollerGeo = new THREE.CylinderGeometry(0.085, 0.085, 1.4, 10);
  const rollers = new THREE.InstancedMesh(rollerGeo, palette.steel, 6);
  const rDummy = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    rDummy.position.set(-35.0 + i * 0.8, sawY + 1.03, -199);
    rDummy.rotation.set(Math.PI / 2, 0, 0);
    rDummy.updateMatrix();
    rollers.setMatrixAt(i, rDummy.matrix);
  }
  rollers.instanceMatrix.needsUpdate = true;
  rollers.computeBoundingSphere();
  group.add(rollers);
  // Circular saw blade + protective hood
  const blade = new THREE.Mesh(UNIT_CYL, palette.mat(0x9ca4a6, 0.28, 0.92));
  blade.scale.set(0.46, 0.03, 0.46);
  blade.rotation.x = Math.PI / 2;
  blade.position.set(-33, sawY + 1.24, -199);
  group.add(blade);
  group.add(makeScaledBox(0.95, 0.36, 0.18, palette.hazard, { x: -33, y: sawY + 1.42, z: -199 }));

  // ==================== GENERATOR (-33, -188) ====================
  box('generator', -33, -188, 1.6, 1.2, 1.1, palette.mat(0x9a7848), 0, true, { visible: false });
  const genY = height(-33, -188);
  group.add(makeScaledBox(1.58, 0.16, 1.08, palette.rustSteel, { x: -33, y: genY + 0.08, z: -188, castShadow: castMain }));
  group.add(makeScaledBox(1.42, 0.82, 0.92, palette.mat(0x8e723d, 0.62, 0.35), { x: -33, y: genY + 0.56, z: -188, castShadow: castMain }));
  group.add(makeScaledBox(1.46, 0.14, 0.96, palette.hazard, { x: -33, y: genY + 0.22, z: -188 }));
  const exhaust = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
  exhaust.scale.set(0.065, 0.55, 0.065);
  exhaust.position.set(-32.55, genY + 1.18, -188.25);
  group.add(exhaust);
  const fuelCap = new THREE.Mesh(UNIT_CYL_LOW, palette.brass);
  fuelCap.scale.set(0.08, 0.08, 0.08);
  fuelCap.position.set(-33.42, genY + 1.01, -188);
  group.add(fuelCap);
  group.add(makeScaledBox(0.38, 0.32, 0.06, palette.mat(0x262d2b, 0.5, 0.5), { x: -33, y: genY + 0.68, z: -187.52 }));
  group.add(makeContactShadow(palette, -33, genY, -188, 1.05, 0.8, 0.5));
  group.add(buildSteamEmitter(palette, -32.55, genY + 1.48, -188.25, { height: 2.2, driftX: -0.45, scale: 0.62 }));

  // Visible armored power cable visually connecting generator (-33, -188) to saw table (-33, -199)
  const cableMat = palette.mat(0x1f2223, 0.72, 0.2);
  const cablePts = [];
  for (let z = -188.58; z >= -197.92; z -= 1.04) {
    cablePts.push(new THREE.Vector3(-33, height(-33, z) + 0.045, z));
  }
  const cableCurve = new THREE.CatmullRomCurve3(cablePts);
  const powerCable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 18, 0.048, 6, false), cableMat);
  powerCable.name = 'mill_generator_cable';
  group.add(powerCable);
  // Protective hazard cable ramp across yard path + steel junction box at saw table leg
  group.add(makeScaledBox(0.62, 0.08, 0.44, palette.hazard, { x: -33, y: height(-33, -193.5) + 0.04, z: -193.5 }));
  group.add(makeScaledBox(0.36, 0.44, 0.24, palette.steel, { x: -33, y: sawY + 0.58, z: -197.92 }));
  // Recent activity cues tucked tight to generator & east shed footing (zero patrol obstruction)
  group.add(makeScaledBox(0.32, 0.42, 0.18, palette.mat(0x8e3a2a, 0.58, 0.25), { x: -31.95, y: height(-31.95, -188.1) + 0.21, z: -188.1 }));
  const oilDrum = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
  oilDrum.scale.set(0.29, 0.88, 0.29);
  oilDrum.position.set(-31.8, height(-31.8, -189.0) + 0.44, -189.0);
  group.add(oilDrum);
  // Upgrade cylinder fallback to REAL Poly Haven Barrel_01 GLTF drums once loaded
  attachRealGltf(palette, 'barrel', group, [
    { x: -31.8, y: height(-31.8, -189.0), z: -189.0, rotY: 0.7, scale: 1.02 },
    { x: -61.3, y: height(-61.3, -199.1), z: -199.1, rotY: 1.9, scale: 0.98 }
  ], { castShadow: true, hideFallback: oilDrum });
  const shipY = height(-25.1, -204.2);
  for (let i = 0; i < 4; i++) {
    group.add(makeScaledBox(2.4, 0.18, 0.95, i % 2 ? palette.wood : palette.darkWood, { x: -25.1, y: shipY + 0.09 + i * 0.19, z: -204.2 }));
  }
  const shipTie = makeScaledBox(0.08, 0.82, 1.0, palette.rustSteel, { x: -25.1, y: shipY + 0.42, z: -204.2 });
  group.add(shipTie);

  // ==================== TIMBER COVER STACKS (exact footprints!) ====================
  for (const [x, z] of [[-44, -194], [-38, -210], [-58, -186], [-67, -202]]) {
    box('stack_' + x + '_' + z, x, z, 4, 1.45, 2, palette.bark, 0, true, { visible: false });
    buildLogStackVisual(group, palette, x, z, 4, 1.45, 2, height(x, z));
  }

  // ==================== EXTERIOR CACHE (-68, -192) ====================
  box('cache', MILL_CACHE.x, MILL_CACHE.z, 1.2, 0.7, 0.8, palette.mat(0x555c47, 0.85, 0.12), 0, true, { castShadow: true });
  const cacheY = height(MILL_CACHE.x, MILL_CACHE.z);
  group.add(makeScaledBox(1.24, 0.1, 0.84, palette.darkWood, { x: MILL_CACHE.x, y: cacheY + 0.68, z: MILL_CACHE.z }));
  group.add(makeScaledBox(0.18, 0.16, 0.06, palette.brass, { x: MILL_CACHE.x, y: cacheY + 0.56, z: MILL_CACHE.z + 0.42 }));
  group.add(makeEmissiveLantern(palette, MILL_CACHE.x + 0.42, cacheY + 0.73, MILL_CACHE.z - 0.18, 0.8));
  group.add(makeContactShadow(palette, MILL_CACHE.x, cacheY, MILL_CACHE.z, 0.9, 0.7, 0.46));

  // Unblocking gravel/duckboard wear strip guiding sightlines Entry -> Cutting Hall -> Office
  const trackMat = palette.gravelFloor || palette.mat(0x5a4c3b, 0.96, 0.02);
  for (const [x, z, w, d, ry] of [
    [-43, -179, 2.2, 5.5, 0],
    [-38, -188, 1.9, 6.2, -0.55],
    [-51, -198, 2.0, 6.0, 1.1],
    [-57, -197, 2.2, 4.2, 0]
  ]) {
    const pad = makeTiledBox(w, 0.03, d, trackMat, { tile: 2, x, y: height(x, z) + 0.015, z });
    pad.rotation.y = ry;
    group.add(pad);
  }

  // ==================== WESTERN TREELINE (exact solid trunks + 2-draw-call InstancedMesh firs!) ====================
  const treePositions = [];
  for (let i = 0; i < 11; i++) {
    const z = -177 - i * 3.8;
    const x = -73 + Math.sin(i * 1.7) * 1.8;
    box('tree_trunk_' + i, x, z, 0.45, 6, 0.45, palette.bark, 0, true, { visible: false });
    treePositions.push([x, z, 0.95 + (i % 3) * 0.12]);
  }
  // Framing pines outside the playable yard bounds (visual boundary silhouette only)
  for (const [x, z, s] of [
    [-78, -182, 1.2], [-81, -196, 1.3], [-79, -210, 1.15],
    [-68, -220, 1.25], [-54, -222, 1.18], [-40, -221, 1.12],
    [-26, -219, 1.22], [-17, -206, 1.15], [-16, -192, 1.2], [-19, -178, 1.05]
  ]) {
    treePositions.push([x, z, s]);
  }
  group.add(buildInstancedFirGrove(treePositions, { castShadow: castMain, isLow: palette.isLow }));

  // Outer boundary boulders framing B/C -> D and D -> E transitions
  const boulders = [
    [-75, height(-75, -186) + 0.2, -186, 2.2, 1.7, 2.0, 0.4],
    [-74, height(-74, -212) + 0.3, -212, 2.6, 2.1, 2.2, 1.1],
    [-19, height(-19, -198) + 0.2, -198, 2.0, 1.6, 2.4, 2.0],
    [-21, height(-21, -215) + 0.3, -215, 2.4, 1.8, 2.0, 0.8],
    [-51, height(-51, -219) + 0.3, -219, 2.5, 1.9, 2.1, 1.6],
    [-62, height(-62, -218) + 0.2, -218, 2.1, 1.6, 1.8, 2.4]
  ];
  group.add(buildInstancedBoulders(palette, boulders, { castShadow: false }));

  const ferns = [];
  for (let i = 0; i < 24; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const fx = side < 0 ? -70 - (i % 5) * 1.1 : -20 + (i % 4) * 1.0;
    const fz = -176 - i * 1.65;
    ferns.push([fx, fz, 0.85 + (i % 4) * 0.14]);
  }
  const millFerns = buildInstancedFerns(ferns, palette);
  millFerns.name = 'mill_ferns';
  group.add(millFerns);

  // Wild grass tufts around concrete plinths, log stacks & treeline edges (1 draw call)
  const millGrassPts = [];
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    const ringR = 14 + (i % 6) * 2.2;
    const gx = -46 + Math.cos(angle) * ringR * 1.2;
    const gz = -198 + Math.sin(angle) * ringR * 0.85;
    millGrassPts.push([gx, gz, 0.8 + (i % 4) * 0.14]);
  }
  const millGrass = buildInstancedGrass(palette, millGrassPts);
  millGrass.name = 'mill_grass';
  group.add(millGrass);

  // Trail stake markers (instanced in 1 draw call!)
  const path = [[22, -142], [-6, -158], [-28, -166], [-43, -174], [-43, -181]];
  const stakePts = [];
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1], [u, v] = path[i], n = Math.ceil(Math.hypot(u - x, v - z) / 8);
    for (let j = 0; j < n; j++) stakePts.push([x + (u - x) * j / n, z + (v - z) * j / n]);
  }
  if (stakePts.length) {
    const stakes = new THREE.InstancedMesh(UNIT_BOX, palette.darkWood, stakePts.length);
    const caps = new THREE.InstancedMesh(UNIT_BOX, palette.yellowPaint, stakePts.length);
    const sd = new THREE.Object3D();
    stakePts.forEach(([x, z], i) => {
      const sy = height(x, z);
      sd.position.set(x, sy + 0.48, z);
      sd.scale.set(0.14, 0.96, 0.14);
      sd.updateMatrix();
      stakes.setMatrixAt(i, sd.matrix);
      sd.position.set(x, sy + 0.92, z);
      sd.scale.set(0.16, 0.18, 0.16);
      sd.updateMatrix();
      caps.setMatrixAt(i, sd.matrix);
    });
    stakes.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    stakes.computeBoundingSphere();
    caps.computeBoundingSphere();
    group.add(stakes, caps);
  }

  // ==================== UPGRADED GUARD VISUALS (preserves {root, legs, arms, signal}) ====================
  const guards = MILL_PATROLS.map((_, i) => {
    const g = buildHumanSilhouette('mill_guard_' + i, {
      jacketColor: i === 0 ? 0x4b4439 : 0x434a41,
      vestColor: 0x2e3531,
      pantsColor: 0x323430,
      headgearColor: i === 0 ? 0x363d37 : 0x3b352d,
      headgearType: 'cap',
      signalColor: 0x9cbbb0,
      withRadio: true,
      withFlashlight: true,
      matFn: (c, r, m) => palette.mat(c, r, m)
    });
    g.root.add(makeContactShadow(palette, 0, 0, 0, 0.55, 0.55, 0.48));
    group.add(g.root);
    return g;
  });

  if (ownedPalette) {
    group.userData.disposePalette = () => palette.dispose();
  }

  return { group, obstacles, guards };
}
