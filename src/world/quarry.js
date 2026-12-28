import * as THREE from 'three';
import { sampleChapterHeight } from './terrain.js?v=049';
import {
  UNIT_BOX,
  UNIT_CYL_LOW,
  createSlicePalette,
  makeScaledBox,
  buildInstancedBoulders,
  buildInstancedFirGrove
} from './slice-art.js';

export const QUARRY_ROPE = Object.freeze({
  id: 'quarry_rope',
  anchorId: 'quarry_massif',
  points: Object.freeze([
    { x: 34, y: 15.10, z: -253.1 },
    { x: 34, y: 15.10, z: -255.85 },
    { x: 34, y: 6.10, z: -255.85 }
  ].map(Object.freeze))
});

export function buildQuarry(scene, physics, art = null) {
  const palette = art || createSlicePalette(null);
  const ownedPalette = !art;
  const group = new THREE.Group();
  group.name = 'ch01_ridge_quarry';
  scene.add(group);
  const castMain = !palette.isLow;

  function box(id, x, y, z, w, h, d, material, ledge = false, solid = true, castShadow = false) {
    const mesh = makeScaledBox(w, h, d, material, {
      name: id,
      x,
      y,
      z,
      castShadow: castShadow && castMain,
      receiveShadow: true
    });
    group.add(mesh);
    if (solid) physics.addStaticBox({ id, cx: x, cy: y, cz: z, hx: w / 2, hy: h / 2, hz: d / 2, isLedge: ledge });
    return mesh;
  }

  // Exact climbable rock cuts & descent massif (identical dimensions & IDs!)
  box('quarry_step1', 34, 7.5, -237, 9, 3, 4, palette.cliff, true, true, true);
  box('quarry_step2', 34, 9, -240, 9, 6, 2, palette.rock, true, true, true);
  box('quarry_massif', 34, 10.5, -248, 20, 9, 14, palette.cliff, true, true, true);
  box('quarry_east_step2', 46, 9, -249, 4, 6, 6, palette.rock, true, true, true);
  box('quarry_east_step1', 50, 7.5, -249, 4, 3, 6, palette.cliff, true, true, true);

  // Readable approach climbing stripes + worn steel grip pitons flanking usable ledges
  const pitonDummy = new THREE.Object3D();
  const pitons = new THREE.InstancedMesh(UNIT_BOX, palette.steel, 6);
  let pi = 0;
  for (const [z, y] of [[-235, 8.89], [-239, 11.89], [-241, 14.89]]) {
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 0.13), palette.yellowPaint);
    mark.position.set(34, y, z + 0.016);
    group.add(mark);
    for (const sx of [-3.65, 3.65]) {
      pitonDummy.position.set(34 + sx, y + 0.01, z + 0.03);
      pitonDummy.scale.set(0.22, 0.18, 0.08);
      pitonDummy.updateMatrix();
      pitons.setMatrixAt(pi++, pitonDummy.matrix);
    }
  }
  pitons.instanceMatrix.needsUpdate = true;
  pitons.computeBoundingSphere();
  group.add(pitons);

  // Timber piton anchor frame & coiled rope at summit edge
  const ropeMaterial = palette.mat(0xc4a462, 0.85, 0.04);
  function line(a, b, r, mat) {
    const start = new THREE.Vector3(a.x, a.y, a.z);
    const end = new THREE.Vector3(b.x, b.y, b.z);
    const direction = end.clone().sub(start);
    const mesh = new THREE.Mesh(UNIT_CYL_LOW, mat);
    mesh.scale.set(r, direction.length(), r);
    mesh.position.copy(start.clone().add(end).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    group.add(mesh);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 8, 16), palette.steel);
  ring.position.set(34, 15.95, -253.1);
  group.add(ring);
  group.add(makeScaledBox(0.32, 0.9, 0.32, palette.darkWood, { x: 34, y: 15.45, z: -252.9 }));
  const [a, b, c] = QUARRY_ROPE.points;
  line({ x: a.x, y: a.y + 0.85, z: a.z }, { x: b.x, y: b.y + 0.85, z: b.z }, 0.045, ropeMaterial);
  line({ x: b.x, y: b.y + 0.85, z: b.z }, { x: c.x, y: c.y + 0.18, z: c.z }, 0.045, ropeMaterial);

  // Survey slabs & geological strata ribs
  box('ridge_survey', 40, 15.42, -249, 1.3, 0.75, 0.9, palette.wood, false, true, true);
  box('quarry_survey', 37, 6.48, -258, 1.25, 0.9, 0.9, palette.wood, false, true, true);
  const stratA = palette.mat(0x9b8d6e, 0.94, 0.02);
  const stratB = palette.mat(0x7c725a, 0.96, 0.02);
  for (let i = 0; i < 6; i++) {
    box('quarry_stratum_' + i, 29, 6.7 + i * 1.35, -255.02, 6, 0.16, 0.12, i % 2 ? stratA : stratB, false, false);
  }

  // Scree boulders framing quarry flanks outside traversal corridors (1 draw call)
  const quarryBoulders = buildInstancedBoulders(palette, [
    [21, sampleChapterHeight(21, -245) + 0.9, -245, 2.8, 2.6, 2.4, 0.4],
    [20, sampleChapterHeight(20, -254) + 0.95, -254, 3.2, 2.8, 2.6, 1.2],
    [54, sampleChapterHeight(54, -244) + 0.75, -244, 2.6, 2.2, 2.5, 2.1],
    [55, sampleChapterHeight(55, -257) + 0.7, -257, 3.0, 2.1, 2.6, 0.9],
    [28, sampleChapterHeight(28, -264) + 0.55, -264, 2.2, 1.6, 2.0, 1.7],
    [45, sampleChapterHeight(45, -264) + 0.6, -264, 2.4, 1.7, 2.2, 2.6]
  ]);
  quarryBoulders.name = 'quarry_scree_boulders';
  group.add(quarryBoulders);

  // Ridge edge conifers for cohesive transition D -> E -> F (2 draw calls)
  const quarryFirs = buildInstancedFirGrove([
    [16, -234, 1.05], [14, -246, 1.15], [56, -238, 1.1], [59, -248, 1.2],
    [54, -263, 1.0], [22, -266, 1.1], [15, -258, 1.08]
  ], { isLow: palette.isLow });
  quarryFirs.name = 'quarry_edge_firs';
  group.add(quarryFirs);

  // Trail markers (instanced)
  const pts = [[5, -224], [16, -229], [25, -232], [34, -233], [54, -251], [42, -260]];
  const markers = new THREE.InstancedMesh(UNIT_BOX, palette.darkWood, pts.length);
  const caps = new THREE.InstancedMesh(UNIT_BOX, palette.yellowPaint, pts.length);
  const md = new THREE.Object3D();
  pts.forEach(([x, z], i) => {
    const sy = sampleChapterHeight(x, z);
    md.position.set(x, sy + 0.42, z);
    md.scale.set(0.14, 0.84, 0.14);
    md.updateMatrix();
    markers.setMatrixAt(i, md.matrix);
    md.position.set(x, sy + 0.84, z);
    md.scale.set(0.16, 0.16, 0.16);
    md.updateMatrix();
    caps.setMatrixAt(i, md.matrix);
  });
  markers.instanceMatrix.needsUpdate = true;
  caps.instanceMatrix.needsUpdate = true;
  markers.computeBoundingSphere();
  caps.computeBoundingSphere();
  group.add(markers, caps);

  if (ownedPalette) {
    group.userData.disposePalette = () => palette.dispose();
  }

  return group;
}
