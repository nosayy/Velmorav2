import * as THREE from 'three';
import { CONFIG } from '../core/config.js';
import { CHAPTER_ONE_LAYOUT, buildSectorCorridors } from './chapter-layout.js';
import { buildChapterTerrainGrid, sampleChapterHeight } from './terrain.js?v=049';

const _sectors = CHAPTER_ONE_LAYOUT.sectors;
const _sectorById = new Map(_sectors.map((s) => [s.id, s]));
const _corridors = buildSectorCorridors();
const _terrainUniforms = { uWetness: { value: 0.55 } };

export function setTerrainWetness(wetness) {
  _terrainUniforms.uWetness.value = THREE.MathUtils.clamp(wetness, 0, 1);
}

function distToCorridor(x, z) {
  let best = Infinity;
  for (const c of _corridors) {
    const a = _sectorById.get(c.from);
    const b = _sectorById.get(c.to);
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    if (lenSq < 1e-6) continue;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / lenSq));
    const d = Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
    if (d < best) best = d;
  }
  return best;
}

export function createChapterTerrain(scene, physics, { step = 2, material = null, assetManager = null } = {}) {
  const grid = buildChapterTerrainGrid(step);
  const geometry = new THREE.BufferGeometry();
  const positions = grid.positions;
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(grid.indices, 1));
  geometry.computeVertexNormals();

  // Add world-space UVs (for PBR tiling) and biome vertex colors without changing physics geometry.
  const normals = geometry.getAttribute('normal');
  const vertCount = positions.length / 3;
  const uvs = new Float32Array(vertCount * 2);
  const colors = new Float32Array(vertCount * 3);

  const cMoss = new THREE.Color(0x526245);
  const cMud = new THREE.Color(0x5b4d3c);
  const cSawdust = new THREE.Color(0x7c6443);
  const cSlate = new THREE.Color(0x5c6365);
  const cLimestone = new THREE.Color(0x78766a);
  const cWetBasin = new THREE.Color(0x465152);
  const cChasm = new THREE.Color(0x363d41);
  const cTmp = new THREE.Color();

  for (let i = 0; i < vertCount; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    const ny = normals.getY(i);

    uvs[i * 2] = (x + 160) * 0.14;
    uvs[i * 2 + 1] = (z + 440) * 0.14;

    const steep = Math.max(0, Math.min(1, (0.93 - ny) * 3.8));
    const corrDist = distToCorridor(x, z);
    const onTrail = Math.max(0, 1 - corrDist / 4.8);

    cTmp.copy(cMoss);

    // Trail mud & damp variation
    cTmp.lerp(cMud, onTrail * 0.65);

    // Camp A worn clearing
    const campD = Math.hypot(x * 0.7, z + 1) / 14;
    if (campD < 1) cTmp.lerp(cMud, (1 - campD) * 0.55);

    // Flooded station C wet slate basin
    const stX = Math.max(0, 1 - Math.abs(x - 35) / 18);
    const stZ = Math.max(0, 1 - Math.abs(z + 131) / 14);
    if (stX * stZ > 0) cTmp.lerp(cWetBasin, stX * stZ * 0.78);

    // Sawmill D compacted yard & sawdust zone
    const millX = Math.max(0, 1 - Math.abs(x + 46) / 31);
    const millZ = Math.max(0, 1 - Math.abs(z + 196) / 24);
    if (millX * millZ > 0) {
      const m = millX * millZ;
      const shedDist = Math.hypot(x + 33, z + 199) / 12;
      cTmp.lerp(cMud, m * 0.52);
      if (shedDist < 1) cTmp.lerp(cSawdust, (1 - shedDist) * 0.58);
    }

    // Ridge & quarry E pale cut rock
    const qX = Math.max(0, 1 - Math.abs(x - 34) / 29);
    const qZ = Math.max(0, 1 - Math.abs(z + 249) / 27);
    if (qX * qZ > 0) cTmp.lerp(cLimestone, qX * qZ * 0.72);

    // Gorge F chasm walls
    const gX = Math.max(0, 1 - Math.abs(x) / 38);
    const gZ = Math.max(0, 1 - Math.abs(z + 325) / 19);
    if (gX * gZ > 0) {
      const deep = Math.max(0, Math.min(1, (3 - y) / 14));
      cTmp.lerp(cSlate, gX * gZ * 0.55).lerp(cChasm, deep * 0.8);
    }

    // Rockfall shelter G scree
    const shX = Math.max(0, 1 - Math.abs(x + 30) / 29);
    const shZ = Math.max(0, 1 - Math.abs(z + 378) / 22);
    if (shX * shZ > 0) cTmp.lerp(cSlate, shX * shZ * 0.58);

    // Underground intake H concrete floor tint
    const inX = Math.max(0, 1 - Math.abs(x - 10) / 16);
    const inZ = Math.max(0, 1 - Math.abs(z + 422) / 19);
    if (inX * inZ > 0) cTmp.lerp(cWetBasin, inX * inZ * 0.82);

    // Steep rock cliff exposure
    cTmp.lerp(cSlate, steep * 0.85);

    // Subtle organic macro/micro break-up (zero extra geometry)
    const patch = 0.5 + 0.5 * Math.sin(x * 0.19 + Math.sin(z * 0.11) * 2.1) * Math.cos(z * 0.17 - x * 0.13);
    const grain = Math.sin(x * 0.85 + z * 0.72) * Math.cos(z * 0.91 - x * 0.53);
    cTmp.multiplyScalar(0.92 + 0.12 * patch + 0.045 * grain);

    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }

  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('uv1', new THREE.BufferAttribute(uvs.slice(), 2));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeBoundingSphere();

  const ownedMaterial = !material;
  const mat = material || new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.03
  });

  if (ownedMaterial) {
    // Inject slope-based rock strata blending, anti-tiling world variation, and storm wetness sheen.
    mat.customProgramCacheKey = () => 'velmora_terrain_pbr_v1';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWetness = _terrainUniforms.uWetness;
      shader.vertexShader =
        `varying vec3 vTerrainWorldPos;\nvarying vec3 vTerrainWorldNorm;\n` +
        shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
           vec4 tWp = modelMatrix * vec4(transformed, 1.0);
           vTerrainWorldPos = tWp.xyz;
           vTerrainWorldNorm = normalize(mat3(modelMatrix) * objectNormal);`
        );
      shader.fragmentShader =
        `uniform float uWetness;\nvarying vec3 vTerrainWorldPos;\nvarying vec3 vTerrainWorldNorm;\n` +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
             float tMacro = sin(vTerrainWorldPos.x * 0.075 + sin(vTerrainWorldPos.z * 0.048) * 1.8)
                          * cos(vTerrainWorldPos.z * 0.068 - vTerrainWorldPos.x * 0.041);
             float tMicro = sin(vTerrainWorldPos.x * 0.42 + vTerrainWorldPos.z * 0.37)
                          * cos(vTerrainWorldPos.z * 0.51 - vTerrainWorldPos.x * 0.29);
             // Break repeating forest_ground_04 tiling smoothly
             diffuseColor.rgb *= (0.93 + 0.11 * tMacro + 0.055 * tMicro);

             // Steep rock strata (layered grey slate striations)
             float tSlope = 1.0 - smoothstep(0.62, 0.90, vTerrainWorldNorm.y);
             float strata = 0.5 + 0.5 * sin(vTerrainWorldPos.y * 2.9 + sin(vTerrainWorldPos.x * 0.35 + vTerrainWorldPos.z * 0.28) * 2.2);
             float crack = 0.5 + 0.5 * cos(vTerrainWorldPos.x * 1.4 - vTerrainWorldPos.z * 1.2 + vTerrainWorldPos.y * 1.7);
             vec3 rockCol = mix(vec3(0.18, 0.195, 0.205), vec3(0.36, 0.365, 0.35), strata * 0.72 + crack * 0.28);
             diffuseColor.rgb = mix(diffuseColor.rgb, rockCol, tSlope * 0.82);

             // Storm dampness darkens flat soil hollows slightly (reads wet & cinematic)
             float puddleMask = smoothstep(-0.15, 0.58, tMacro) * (1.0 - tSlope);
             diffuseColor.rgb *= mix(1.0, 0.70, puddleMask * uWetness * 0.78);`
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
             float rSlope = 1.0 - smoothstep(0.62, 0.90, vTerrainWorldNorm.y);
             float rMacro = sin(vTerrainWorldPos.x * 0.075 + sin(vTerrainWorldPos.z * 0.048) * 1.8)
                          * cos(vTerrainWorldPos.z * 0.068 - vTerrainWorldPos.x * 0.041);
             float rPuddle = smoothstep(0.08, 0.62, rMacro) * (1.0 - rSlope);
             // Damp earth hollows & wet cliff streaks catch sky/firelight reflections
             roughnessFactor = mix(roughnessFactor, 0.26, rPuddle * uWetness * 0.85);
             roughnessFactor = mix(roughnessFactor, 0.58, rSlope * uWetness * 0.45);`
          );
    };
  }

  if (ownedMaterial && assetManager) {
    assetManager.loadPBRSet(CONFIG.assets.textures.forestGround, {
      repeatX: 1,
      repeatY: 1,
      roughness: 0.94,
      metalness: 0.03,
      normalScale: 1.35,
      aoIntensity: 0.85
    }).then((pbr) => {
      if (pbr.map) mat.map = pbr.map;
      if (pbr.normalMap) {
        mat.normalMap = pbr.normalMap;
        mat.normalScale.copy(pbr.normalScale);
      }
      if (pbr.roughnessMap) mat.roughnessMap = pbr.roughnessMap;
      if (pbr.aoMap) {
        mat.aoMap = pbr.aoMap;
        mat.aoMapIntensity = pbr.aoMapIntensity;
      }
      mat.needsUpdate = true;
    }).catch(() => {});
  }

  // Jolt collider uses exact unchanged full vertex positions & indices!
  const bodyId = physics.addTerrainMesh(geometry, 'chapter_01_greybox');
  if (!bodyId) {
    geometry.dispose();
    if (ownedMaterial) mat.dispose();
    throw Error('Chapter terrain collider creation failed');
  }
  physics.setHeightSampler(sampleChapterHeight);

  // Split visual terrain into 8 seamless Z-band chunks sharing the exact same vertex buffers
  // (zero extra vertex memory, zero seams, exact frustum culling & streaming visibility).
  const chunkCount = 8;
  const rowsPerChunk = Math.ceil(grid.nz / chunkCount);
  const posAttr = geometry.getAttribute('position');
  const normAttr = geometry.getAttribute('normal');
  const uvAttr = geometry.getAttribute('uv');
  const uv1Attr = geometry.getAttribute('uv1');
  const colAttr = geometry.getAttribute('color');
  const chunks = [];
  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'chapter_01_greybox_terrain';
  const bBounds = CHAPTER_ONE_LAYOUT.bounds;

  for (let c = 0; c < chunkCount; c++) {
    const rowStart = c * rowsPerChunk;
    if (rowStart >= grid.nz) break;
    const rowEnd = Math.min(grid.nz, rowStart + rowsPerChunk);
    const triStart = rowStart * grid.nx * 6;
    const triEnd = rowEnd * grid.nx * 6;
    const chunkGeo = new THREE.BufferGeometry();
    chunkGeo.setAttribute('position', posAttr);
    chunkGeo.setAttribute('normal', normAttr);
    chunkGeo.setAttribute('uv', uvAttr);
    chunkGeo.setAttribute('uv1', uv1Attr);
    chunkGeo.setAttribute('color', colAttr);
    chunkGeo.setIndex(new THREE.BufferAttribute(grid.indices.subarray(triStart, triEnd), 1));

    // Compute tight bounding box/sphere only over this chunk's vertex rows for accurate culling.
    const vStart = rowStart * (grid.nx + 1);
    const vEnd = Math.min(vertCount, (rowEnd + 1) * (grid.nx + 1));
    let minY = Infinity, maxY = -Infinity;
    for (let v = vStart; v < vEnd; v++) {
      const y = positions[v * 3 + 1];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const minZ = bBounds.minZ + (bBounds.maxZ - bBounds.minZ) * (rowStart / grid.nz);
    const maxZ = bBounds.minZ + (bBounds.maxZ - bBounds.minZ) * (rowEnd / grid.nz);
    chunkGeo.boundingBox = new THREE.Box3(
      new THREE.Vector3(bBounds.minX, minY, minZ),
      new THREE.Vector3(bBounds.maxX, maxY, maxZ)
    );
    chunkGeo.boundingSphere = new THREE.Sphere();
    chunkGeo.boundingBox.getBoundingSphere(chunkGeo.boundingSphere);

    const chunkMesh = new THREE.Mesh(chunkGeo, mat);
    chunkMesh.name = `chapter_01_terrain_chunk_${c}`;
    chunkMesh.receiveShadow = true;
    terrainGroup.add(chunkMesh);
    chunks.push({ id: `terrain_chunk_${c}`, mesh: chunkMesh, minZ, maxZ });
  }

  scene.add(terrainGroup);
  return { mesh: terrainGroup, fullGeometry: geometry, chunks, bodyId, grid };
}
