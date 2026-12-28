import {createCrouchStride} from './crouch-stride.js?v=058';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { CONFIG, PROTAGONISTS } from '../core/config.js';
import { auditAnimationCoverage } from './animation-audit.js?v=058';

const _retargetedClipCache = new Map();
const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpQuat2 = new THREE.Quaternion();
const _tmpInvBipQuat = new THREE.Quaternion();
const _tmpPrevQuat = new THREE.Quaternion();
const _tmpSpineLocal = new THREE.Vector3();
const _tmpSpineBase = new THREE.Vector3();
const _tmpLeanQuat = new THREE.Quaternion();
const _axisZ = new THREE.Vector3(0, 0, 1);

/**
 * Retargets Rocketbox shared animation clips (Bip01 = identity, meter-space) into
 * the avatar GLB's native Bip01 frame (0.01 cm scale, -90 deg Y turn, Pelvis at 0).
 * Verified mathematically against both Mara (Female_Adult_04) and Adam (Male_Adult_05):
 *   - All 80 child bones match by name with max rotation error < 5.2e-8 and pos error < 1.3e-6 m.
 *   - Horizontal Pelvis travel (X/Z) is stripped so Jolt Physics stays the sole world-motion authority.
 */
function getRetargetedClips(cacheKey, animClips, avBip, avatarNodeNames) {
  if (_retargetedClipCache.has(cacheKey)) {
    return _retargetedClipCache.get(cacheKey);
  }

  const bipPos = avBip.position;
  const bipQuat = avBip.quaternion;
  const invScale = avBip.scale.x !== 0 ? 1 / avBip.scale.x : 100;
  _tmpInvBipQuat.copy(bipQuat).invert();

  const out = {};

  for (const clip of animClips) {
    const lowerName = clip.name.toLowerCase();
    const isLoopLocomotion = lowerName === 'walk' || lowerName === 'stroll';
    const newTracks = [];

    for (const track of clip.tracks) {
      const parsed = THREE.PropertyBinding.parseTrackName(track.name);
      const nodeName = parsed.nodeName || '';
      if (avatarNodeNames && nodeName && !avatarNodeNames.has(nodeName)) continue;

      const isPelvis = /pelvis/i.test(nodeName);
      // Drop non-pelvis translation/scale tracks so avatar keeps its exact bone lengths
      if (parsed.propertyName === 'scale') continue;
      if (parsed.propertyName === 'position' && !isPelvis) continue;

      if (isPelvis && parsed.propertyName === 'position') {
        const vals = track.values.slice();
        const count = vals.length / 3;
        if (count > 0) {
          const x0 = vals[0];
          const z0 = vals[2];
          const dxEnd = vals[(count - 1) * 3] - x0;
          const dzEnd = vals[(count - 1) * 3 + 2] - z0;
          const dur = Math.max(1e-5, track.times[count - 1] - track.times[0]);

          for (let i = 0; i < count; i++) {
            const alpha = (track.times[i] - track.times[0]) / dur;
            const rawX = isLoopLocomotion ? vals[i * 3] - (x0 + dxEnd * alpha) : vals[i * 3] - x0;
            const rawY = vals[i * 3 + 1];
            const rawZ = isLoopLocomotion ? vals[i * 3 + 2] - (z0 + dzEnd * alpha) : vals[i * 3 + 2] - z0;

            _tmpVec.set(rawX - bipPos.x, rawY - bipPos.y, rawZ - bipPos.z);
            _tmpVec.applyQuaternion(_tmpInvBipQuat).multiplyScalar(invScale);
            vals[i * 3] = _tmpVec.x;
            vals[i * 3 + 1] = _tmpVec.y;
            vals[i * 3 + 2] = _tmpVec.z;
          }
        }
        newTracks.push(new THREE.VectorKeyframeTrack(track.name, track.times.slice(), vals));
      } else if (isPelvis && parsed.propertyName === 'quaternion') {
        const vals = track.values.slice();
        const count = vals.length / 4;
        for (let i = 0; i < count; i++) {
          _tmpQuat.set(vals[i * 4], vals[i * 4 + 1], vals[i * 4 + 2], vals[i * 4 + 3]);
          _tmpQuat.premultiply(_tmpInvBipQuat).normalize();
          if (i > 0 && _tmpQuat.dot(_tmpPrevQuat) < 0) {
            _tmpQuat.set(-_tmpQuat.x, -_tmpQuat.y, -_tmpQuat.z, -_tmpQuat.w);
          }
          _tmpPrevQuat.copy(_tmpQuat);
          vals[i * 4] = _tmpQuat.x;
          vals[i * 4 + 1] = _tmpQuat.y;
          vals[i * 4 + 2] = _tmpQuat.z;
          vals[i * 4 + 3] = _tmpQuat.w;
        }
        newTracks.push(new THREE.QuaternionKeyframeTrack(track.name, track.times.slice(), vals));
      } else {
        newTracks.push(track.clone());
      }
    }

    const retargeted = new THREE.AnimationClip(clip.name, clip.duration, newTracks);
    retargeted.userData = { ...(clip.userData || {}) };
    out[lowerName] = retargeted;
  }

  _retargetedClipCache.set(cacheKey, out);
  return out;
}

/**
 * Retargets a codepawl/rocketbox-motions-glb bare skeleton clip (e.g. f-crouch-idle.glb)
 * by folding Bip01's animated root drop/tilt right into Bip01_Pelvis so boots stay planted
 * cleanly on y=0 with real bent knees.
 */
function getRetargetedMotionClip(cacheKey, clip, avBip, avatarNodeNames, pelvisNodeName) {
  if (_retargetedClipCache.has(cacheKey)) {
    return _retargetedClipCache.get(cacheKey);
  }

  const bipPos = avBip.position;
  const bipQuat = avBip.quaternion;
  const invScale = avBip.scale.x !== 0 ? 1 / avBip.scale.x : 100;
  _tmpInvBipQuat.copy(bipQuat).invert();

  let bipPosTrack = null;
  let bipQuatTrack = null;
  let pelPosTrack = null;
  let pelQuatTrack = null;
  const childTracks = [];

  for (const track of clip.tracks) {
    const parsed = THREE.PropertyBinding.parseTrackName(track.name);
    const n = parsed.nodeName || '';
    if (n === 'Bip01') {
      if (parsed.propertyName === 'position') bipPosTrack = track;
      else if (parsed.propertyName === 'quaternion') bipQuatTrack = track;
      continue;
    }
    if (/pelvis/i.test(n)) {
      if (parsed.propertyName === 'position') pelPosTrack = track;
      else if (parsed.propertyName === 'quaternion') pelQuatTrack = track;
      continue;
    }
    if (parsed.propertyName === 'scale' || parsed.propertyName === 'position') continue;
    if (avatarNodeNames && !avatarNodeNames.has(n)) continue;
    childTracks.push(track.clone());
  }

  const times = (bipPosTrack || bipQuatTrack || pelQuatTrack || clip.tracks[0])?.times;
  if (times && times.length > 0 && (bipPosTrack || pelPosTrack) && (bipQuatTrack || pelQuatTrack)) {
    const bpInterp = bipPosTrack?.createInterpolant?.();
    const bqInterp = bipQuatTrack?.createInterpolant?.();
    const ppInterp = pelPosTrack?.createInterpolant?.();
    const pqInterp = pelQuatTrack?.createInterpolant?.();

    const posVals = new Float32Array(times.length * 3);
    const quatVals = new Float32Array(times.length * 4);

    let x0 = 0;
    let z0 = 0;
    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      const bp = bpInterp ? bpInterp.evaluate(t) : [0, bipPos.y, 0];
      const bq = bqInterp ? bqInterp.evaluate(t) : [bipQuat.x, bipQuat.y, bipQuat.z, bipQuat.w];
      const pq = pqInterp ? pqInterp.evaluate(t) : [0, 0, 0, 1];
      const pp = ppInterp ? ppInterp.evaluate(t) : [0, 0, 0];

      _tmpQuat2.set(bq[0], bq[1], bq[2], bq[3]).normalize();
      _tmpVec2.set(pp[0], pp[1], pp[2]).multiplyScalar(0.01).applyQuaternion(_tmpQuat2);
      const wx = bp[0] + _tmpVec2.x;
      const wy = bp[1] + _tmpVec2.y;
      const wz = bp[2] + _tmpVec2.z;
      if (i === 0) {
        x0 = wx;
        z0 = wz;
      }

      _tmpVec.set(wx - x0 - bipPos.x, wy - bipPos.y, wz - z0 - bipPos.z);
      _tmpVec.applyQuaternion(_tmpInvBipQuat).multiplyScalar(invScale);
      posVals[i * 3] = _tmpVec.x;
      posVals[i * 3 + 1] = _tmpVec.y;
      posVals[i * 3 + 2] = _tmpVec.z;

      _tmpQuat.set(pq[0], pq[1], pq[2], pq[3]).normalize();
      _tmpQuat.premultiply(_tmpQuat2).premultiply(_tmpInvBipQuat).normalize();
      if (i > 0 && _tmpQuat.dot(_tmpPrevQuat) < 0) {
        _tmpQuat.set(-_tmpQuat.x, -_tmpQuat.y, -_tmpQuat.z, -_tmpQuat.w);
      }
      _tmpPrevQuat.copy(_tmpQuat);
      quatVals[i * 4] = _tmpQuat.x;
      quatVals[i * 4 + 1] = _tmpQuat.y;
      quatVals[i * 4 + 2] = _tmpQuat.z;
      quatVals[i * 4 + 3] = _tmpQuat.w;
    }

    childTracks.push(new THREE.VectorKeyframeTrack(`${pelvisNodeName}.position`, times.slice(), posVals));
    childTracks.push(new THREE.QuaternionKeyframeTrack(`${pelvisNodeName}.quaternion`, times.slice(), quatVals));
  }

  const outClip = new THREE.AnimationClip('crouch_idle', clip.duration, childTracks);
  _retargetedClipCache.set(cacheKey, outClip);
  return outClip;
}

/**
 * Builds a grounded realistic expedition backpack + strapped gear + brass lantern
 * in meter space (never sci-fi boxes or glowing armor).
 */
function buildExpeditionPack(profile) {
  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  const group = new THREE.Group();

  const canvasMat = track(new THREE.MeshStandardMaterial({
    color: profile.packColor,
    roughness: 0.9,
    metalness: 0.04
  }));
  const leatherMat = track(new THREE.MeshStandardMaterial({
    color: profile.strapColor,
    roughness: 0.78,
    metalness: 0.08
  }));
  const rollMat = track(new THREE.MeshStandardMaterial({
    color: profile.bedrollColor,
    roughness: 0.92,
    metalness: 0.03
  }));
  const brassMat = track(new THREE.MeshStandardMaterial({
    color: 0xb98d4a,
    roughness: 0.36,
    metalness: 0.76
  }));
  const lanGlowMat = track(new THREE.MeshStandardMaterial({
    color: 0xf4cf90,
    emissive: 0xffa64d,
    emissiveIntensity: 0.95,
    roughness: 0.25,
    metalness: 0.1
  }));

  const mainGeo = track(new THREE.BoxGeometry(0.28, 0.36, 0.13));
  const mainMesh = new THREE.Mesh(mainGeo, canvasMat);
  mainMesh.castShadow = true;
  mainMesh.receiveShadow = true;
  group.add(mainMesh);

  const flapGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.285, 10, 1, false, 0, Math.PI));
  flapGeo.rotateZ(Math.PI / 2);
  flapGeo.rotateX(-Math.PI / 2);
  const flapMesh = new THREE.Mesh(flapGeo, canvasMat);
  flapMesh.position.set(0, 0.155, -0.005);
  flapMesh.castShadow = true;
  group.add(flapMesh);

  const pocketGeo = track(new THREE.BoxGeometry(0.20, 0.15, 0.055));
  const pocketMesh = new THREE.Mesh(pocketGeo, canvasMat);
  pocketMesh.position.set(0, -0.06, -0.085);
  pocketMesh.castShadow = true;
  group.add(pocketMesh);

  const strapGeo = track(new THREE.BoxGeometry(0.024, 0.31, 0.016));
  const buckleGeo = track(new THREE.BoxGeometry(0.036, 0.026, 0.02));
  for (const sx of [-0.075, 0.075]) {
    const strap = new THREE.Mesh(strapGeo, leatherMat);
    strap.position.set(sx, 0.02, -0.07);
    group.add(strap);

    const buckle = new THREE.Mesh(buckleGeo, brassMat);
    buckle.position.set(sx, -0.01, -0.075);
    group.add(buckle);
  }

  const shGeo = track(new THREE.BoxGeometry(0.032, 0.34, 0.15));
  for (const sx of [-0.115, 0.115]) {
    const sh = new THREE.Mesh(shGeo, leatherMat);
    sh.position.set(sx, 0.02, 0.09);
    sh.rotation.x = 0.08;
    group.add(sh);
  }

  if (profile.gearType === 'bedroll') {
    const rollGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.31, 12));
    rollGeo.rotateZ(Math.PI / 2);
    const roll = new THREE.Mesh(rollGeo, rollMat);
    roll.position.set(0, 0.225, -0.02);
    roll.castShadow = true;
    group.add(roll);
  } else {
    const tubeGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 12));
    const tube = new THREE.Mesh(tubeGeo, rollMat);
    tube.position.set(-0.17, 0.04, -0.02);
    tube.castShadow = true;
    group.add(tube);

    const capGeo = track(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 12));
    const capTop = new THREE.Mesh(capGeo, brassMat);
    capTop.position.set(-0.17, 0.255, -0.02);
    group.add(capTop);
    const capBot = new THREE.Mesh(capGeo, leatherMat);
    capBot.position.set(-0.17, -0.175, -0.02);
    group.add(capBot);
  }

  const lanGroup = new THREE.Group();
  const lanBaseGeo = track(new THREE.CylinderGeometry(0.038, 0.044, 0.025, 10));
  const lanBase = new THREE.Mesh(lanBaseGeo, brassMat);
  lanBase.position.y = -0.045;
  lanGroup.add(lanBase);

  const lanTopGeo = track(new THREE.CylinderGeometry(0.028, 0.042, 0.028, 10));
  const lanTop = new THREE.Mesh(lanTopGeo, brassMat);
  lanTop.position.y = 0.045;
  lanGroup.add(lanTop);

  const lanGlassGeo = track(new THREE.CylinderGeometry(0.03, 0.03, 0.072, 10));
  const lanGlass = new THREE.Mesh(lanGlassGeo, lanGlowMat);
  lanGroup.add(lanGlass);

  lanGroup.position.set(0.165, -0.125, -0.035);
  group.add(lanGroup);

  return {
    group,
    lanternMesh: lanGlass,
    setLanternActive(on) {
      lanGlowMat.emissiveIntensity = on ? 1.55 : 0.08;
    },
    dispose() {
      for (const d of disposables) d.dispose?.();
    }
  };
}

/**
 * Creates a rigged realistic adult human protagonist rig using MIT-licensed
 * Microsoft Rocketbox Avatar Library GLBs + shared Rocketbox mocap animation packs
 * + real mocap crouch idle clips (f-crouch-idle.glb / m-crouch-idle.glb).
 */
export async function createCharacterRig(assetManager, protagonistId = 'mara') {
  const profile = PROTAGONISTS[protagonistId] || PROTAGONISTS.mara;
  const charAssets = CONFIG.assets.characters[profile.id] || CONFIG.assets.characters.mara;

  const [gltf, animGltf, crouchGltf] = await Promise.all([
    assetManager.loadGLTF(charAssets.model, {
      license: charAssets.license,
      role: profile.id
    }),
    assetManager.loadGLTF(charAssets.anims, {
      license: 'MIT — Microsoft Rocketbox shared animations via ch-bas/rocketbox-threejs v0.3.0',
      role: `${profile.id}_anims`
    }),
    charAssets.crouchAnim
      ? assetManager.loadGLTF(charAssets.crouchAnim, {
          license: 'MIT — Microsoft Rocketbox crouch motion via codepawl/rocketbox-motions-glb',
          role: `${profile.id}_crouch`
        }).catch(() => null)
      : Promise.resolve(null)
  ]);

  const model = cloneSkinned(gltf.scene);
  model.scale.setScalar(profile.scale);

  // Rocketbox avatars already face +Z at rest with boots flat on y=0.
  const pivot = new THREE.Group();
  const root = new THREE.Group();
  pivot.add(model);
  root.add(pivot);

  const bones = {};
  const avatarNodeNames = new Set();
  let avBip = null;
  let pelvisNodeName = 'Bip01_Pelvis';
  let spineBone = null;
  let spine1Bone = null;
  let spine2Bone = null;

  model.traverse((obj) => {
    if (obj.name) avatarNodeNames.add(obj.name);
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.frustumCulled = false;
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        const nextMats = mats.map((m) => {
          const cloned = m.clone();
          const mName = (cloned.name || '').toLowerCase();
          if (mName.includes('opacity') || cloned.alphaTest > 0) {
            cloned.alphaTest = 0.35;
            cloned.side = THREE.DoubleSide;
            cloned.roughness = Math.max(0.76, cloned.roughness ?? 0.85);
            cloned.metalness = 0.0;
          } else if (mName.includes('head')) {
            cloned.roughness = Math.max(0.68, cloned.roughness ?? 0.78);
            cloned.metalness = 0.02;
          } else {
            cloned.roughness = Math.max(0.74, cloned.roughness ?? 0.84);
            cloned.metalness = Math.min(0.08, cloned.metalness ?? 0.02);
          }
          cloned.envMapIntensity = 0.85;
          return cloned;
        });
        obj.material = Array.isArray(obj.material) ? nextMats : nextMats[0];
      }
    }
    if (obj.name === 'Bip01') avBip = obj;
    if (obj.isBone) {
      bones[obj.name] = obj;
      if (/pelvis/i.test(obj.name)) pelvisNodeName = obj.name;
      if (/spine$/i.test(obj.name)) spineBone = obj;
      if (/spine1$/i.test(obj.name)) spine1Bone = obj;
      if (/spine2$/i.test(obj.name)) spine2Bone = obj;
    }
  });

  if (!avBip) {
    throw new Error(`Character rig missing Bip01 root node: ${charAssets.model}`);
  }

  const pack = buildExpeditionPack(profile);
  const packOffsetZ = profile.id === 'adam' ? -0.185 : -0.165;
  pack.group.position.set(0, 1.24, packOffsetZ);
  pivot.add(pack.group);

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 64;
  shadowCanvas.height = 64;
  const ctx = shadowCanvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(10, 14, 14, 0.56)');
  g.addColorStop(1, 'rgba(10, 14, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;

  // Build AnimationMixer with retargeted Rocketbox shared clips + real crouch mocap
  const retargetedClips = getRetargetedClips(
    `${charAssets.model}|${charAssets.anims}`,
    animGltf.animations,
    avBip,
    avatarNodeNames
  );
  if (crouchGltf?.animations?.[0]) {
    retargetedClips.crouch_idle = getRetargetedMotionClip(
      `${charAssets.model}|${charAssets.crouchAnim}`,
      crouchGltf.animations[0],
      avBip,
      avatarNodeNames,
      pelvisNodeName
    );
  }

  const mixer = new THREE.AnimationMixer(model);
  const actions = {};
  for (const [key, clip] of Object.entries(retargetedClips)) {
    const act = mixer.clipAction(clip);
    act.enabled = true;
    act.setEffectiveWeight(0);
    act.play();
    actions[key] = act;
  }

  // Smooth interruptible weight-ramping (mirrors ch-bas/rocketbox-threejs animator design).
  // Never uses crossFadeTo(..., warp=true), which warps 15.5s idle against 1.2s walk!
  const targetWeights = {};
  const currentWeights = {};
  for (const key of Object.keys(actions)) {
    targetWeights[key] = 0;
    currentWeights[key] = 0;
  }
  const initIdleKey = actions.idle ? 'idle' : Object.keys(actions)[0];
  if (initIdleKey) {
    targetWeights[initIdleKey] = 1;
    currentWeights[initIdleKey] = 1;
    actions[initIdleKey].setEffectiveWeight(1);
  }

  let dominantState = initIdleKey || 'idle';
  let idleVariantTimer = 0;
  let playingLookAround = false;
  let spineLeanSmoothed = 0;
  let packPitchSmoothed = 0;
  const stride = createCrouchStride(root,bones);
  const naturalWalk = charAssets.naturalWalkSpeed || 1.1;
  const naturalStroll = charAssets.naturalStrollSpeed || 0.85;

  function setMix(weights, timeScales = {}) {
    for (const key of Object.keys(targetWeights)) {
      targetWeights[key] = weights[key] || 0;
      if (timeScales[key] !== undefined && actions[key]) {
        actions[key].setEffectiveTimeScale(timeScales[key]);
      }
    }
    let bestKey = dominantState;
    let bestW = -1;
    for (const [k, w] of Object.entries(weights)) {
      if (w > bestW && actions[k]) {
        bestW = w;
        bestKey = k;
      }
    }
    dominantState = bestKey;
  }

  root.updateMatrixWorld(true);

  return {
    id: profile.id,
    name: profile.name,
    root,
    pivot,
    model,
    contactShadow,
    bones,
    lanternMesh: pack.lanternMesh,
    availableClips: Object.keys(actions),
    setLanternActive(on) {
      pack.setLanternActive(on);
    },
    update(dt, state) {
      const safeDt = Math.min(Math.max(dt || 0, 0), 0.1);
      const speed = state.horizontalSpeed || 0;
      const vSpeed = state.verticalSpeed || 0;
      const crouch = !!state.crouching;
      const grounded = !!state.grounded;
      const aiming = !!state.aiming;
      const bowDraw = THREE.MathUtils.clamp(state.bowDraw || 0, 0, 1);
      const mode = state.mode || 'normal'; // normal | ledge | mantle | rope | interact | downed

      let blendRate = 7.5;
      let targetSpineLean = 0;
      let targetPivotDip = 0;
      let targetPivotRoll = 0;

      if (mode === 'downed') {
        idleVariantTimer = 0;
        playingLookAround = false;
        blendRate = 5.0;
        if (actions.crouch_idle) {
          setMix({ crouch_idle: 1 }, { crouch_idle: 0.45 });
        } else {
          setMix({ idle_breathe: 1 }, { idle_breathe: 0.65 });
          targetPivotDip = -0.35;
        }
      } else if (mode === 'interact') {
        idleVariantTimer = 0;
        playingLookAround = false;
        blendRate = 7.0;
        setMix({ work_table: 1 }, { work_table: 1.0 });
      } else if (mode === 'rope') {
        // Blended rope-brace stance matched to vertical travel; no native rope mocap clip yet.
        idleVariantTimer = 0;
        playingLookAround = false;
        blendRate = 9.0;
        const climbScale = Math.abs(vSpeed) > 0.15 ? THREE.MathUtils.clamp(Math.abs(vSpeed) * 0.75, 0.55, 1.4) : 0.25;
        if (actions.work_table && actions.crouch_idle) {
          setMix({ work_table: 0.58, crouch_idle: 0.42 }, { work_table: climbScale, crouch_idle: 0.6 });
        } else if (actions.work_table) {
          setMix({ work_table: 1 }, { work_table: climbScale });
        } else {
          setMix({ idle: 1 }, { idle: 0.8 });
        }
        targetSpineLean = 0.14;
      } else if (mode === 'ledge' || mode === 'mantle') {
        idleVariantTimer = 0;
        playingLookAround = false;
        blendRate = 9.0;
        if (actions.work_table && actions.crouch_idle) {
          setMix(
            mode === 'mantle'
              ? { crouch_idle: 0.55, work_table: 0.45 }
              : { work_table: 0.65, crouch_idle: 0.35 },
            { crouch_idle: 0.75, work_table: mode === 'mantle' ? 1.15 : 0.45 }
          );
        } else {
          setMix({ idle: 1 }, { idle: 0.8 });
        }
        targetSpineLean = mode === 'mantle' ? 0.34 : 0.16;
      } else if (aiming && actions.work_table) {
        // Blended bow aiming/draw stance while preserving lower-body movement cycles.
        idleVariantTimer = 0;
        playingLookAround = false;
        blendRate = 10.0;
        if (speed > 0.22 && actions.stroll) {
          const sScale = THREE.MathUtils.clamp(speed / naturalStroll, 0.65, 1.35);
          setMix({ work_table: 0.48 + bowDraw * 0.14, stroll: 0.52 - bowDraw * 0.14 }, { work_table: 0.35, stroll: sScale });
        } else if (crouch && actions.crouch_idle) {
          setMix({ work_table: 0.5 + bowDraw * 0.15, crouch_idle: 0.5 - bowDraw * 0.15 }, { work_table: 0.3, crouch_idle: 0.7 });
        } else {
          setMix({ work_table: 0.7 + bowDraw * 0.15, idle: 0.3 - bowDraw * 0.15 }, { work_table: 0.25, idle: 0.7 });
        }
        targetSpineLean = 0.08 + bowDraw * 0.08;
      } else if (!grounded) {
        idleVariantTimer = 0;
        playingLookAround = false;
        blendRate = 8.5;
        if (speed > 0.6 && actions.crouch_idle && actions.walk) {
          setMix({ walk: 0.62, crouch_idle: 0.38 }, { walk: 0.55, crouch_idle: 0.4 });
        } else if (actions.crouch_idle && actions.idle) {
          setMix({ crouch_idle: 0.42, idle: 0.58 }, { crouch_idle: 0.5, idle: 0.8 });
        } else {
          setMix({ walk: 1 }, { walk: 0.32 });
        }
        targetSpineLean = speed > 0.6 ? 0.11 : 0.04;
      } else if (crouch) {
        idleVariantTimer = 0;
        playingLookAround = false;
        blendRate = 7.0;
        if (actions.crouch_idle) {
          setMix({ crouch_idle: 1 }, { crouch_idle: speed > .035 ? .65 : 1 });
          targetPivotDip = (profile.id === "mara" ? .105 : .05) * Math.min(1,speed*3);
          targetSpineLean = Math.min(.09,speed*.08);
        } else {
          setMix({ stroll: speed > 0.25 ? 1 : 0, idle_breathe: speed > 0.25 ? 0 : 1 }, { stroll: 0.9, idle_breathe: 1.0 });
          targetSpineLean = 0.22;
        }
      } else if (speed > 0.22) {
        idleVariantTimer = 0;
        playingLookAround = false;
        blendRate = 9.5;
        if (speed < 1.08 && actions.stroll) {
          const sScale = THREE.MathUtils.clamp(speed / naturalStroll, 0.62, 1.32);
          setMix({ stroll: 1 }, { stroll: sScale });
        } else {
          // 1:1 ground-locked foot speed scaling (no ice-skating / moonwalking)
          const wScale = THREE.MathUtils.clamp(speed / naturalWalk, 0.68, 2.35);
          setMix({ walk: 1 }, { walk: wScale });
          if (speed > 2.55) {
            targetSpineLean = THREE.MathUtils.clamp((speed - 2.4) * 0.09, 0, 0.14);
          }
        }
        targetPivotRoll = state.turnBank || 0;
      } else {
        // Resting human idle (15.5s Mara / 11.7s Adam natural loop; rare gentle look-around)
        blendRate = 5.5;
        idleVariantTimer += safeDt;
        if (idleVariantTimer > 11.0 && actions.idle_look_around) {
          playingLookAround = true;
          setMix({ idle_look_around: 1 }, { idle_look_around: 1.0 });
          if (idleVariantTimer > 15.8) {
            idleVariantTimer = 0;
            playingLookAround = false;
          }
        } else {
          playingLookAround = false;
          setMix({ idle: 1 }, { idle: 1.0 });
        }
      }

      // Smoothly ramp weights from current values and disable zero-weight clips to skip unused bone evals.
      const alpha = 1 - Math.exp(-blendRate * safeDt);
      for (const key of Object.keys(actions)) {
        const nextW = THREE.MathUtils.lerp(currentWeights[key], targetWeights[key], alpha);
        const w = Math.abs(nextW - targetWeights[key]) < 0.002 ? targetWeights[key] : nextW;
        currentWeights[key] = w;
        const act = actions[key];
        const active = w > 0.0005 || targetWeights[key] > 0;
        act.enabled = active;
        act.setEffectiveWeight(w);
      }

      mixer.update(safeDt);

      // Keep feet firmly on y=0 during standing, walking, sprinting, and crouching.
      // Only apply subtle additive upper-body lean on Bip01 Spine / Spine1 (+Z axis = forward).
      pivot.position.y = THREE.MathUtils.lerp(pivot.position.y, targetPivotDip, Math.min(1, safeDt * 8));
      pivot.rotation.x = THREE.MathUtils.lerp(pivot.rotation.x, 0, Math.min(1, safeDt * 10));
      pivot.rotation.z = THREE.MathUtils.lerp(pivot.rotation.z, targetPivotRoll, Math.min(1, safeDt * 8));

      spineLeanSmoothed = THREE.MathUtils.lerp(spineLeanSmoothed, targetSpineLean, Math.min(1, safeDt * 9));
      if (Math.abs(spineLeanSmoothed) > 0.002) {
        if (spineBone) {
          _tmpLeanQuat.setFromAxisAngle(_axisZ, spineLeanSmoothed * 0.55);
          spineBone.quaternion.multiply(_tmpLeanQuat);
        }
        if (spine1Bone) {
          _tmpLeanQuat.setFromAxisAngle(_axisZ, spineLeanSmoothed * 0.45);
          spine1Bone.quaternion.multiply(_tmpLeanQuat);
        }
      }

      stride(safeDt,crouch && grounded && !aiming && mode==='normal' && !!actions.crouch_idle,speed);

      // Read spine world positions (getWorldPosition updates only ancestor chain, avoiding full 81-bone traverse).
      if (spine2Bone && spineBone) {
        spine2Bone.getWorldPosition(_tmpSpineLocal);
        pivot.worldToLocal(_tmpSpineLocal);
        spineBone.getWorldPosition(_tmpSpineBase);
        pivot.worldToLocal(_tmpSpineBase);

        const dz = _tmpSpineLocal.z - _tmpSpineBase.z;
        const dy = Math.max(0.05, _tmpSpineLocal.y - _tmpSpineBase.y);
        const spinePitch = THREE.MathUtils.clamp(Math.atan2(dz, dy), -0.35, 0.72);
        packPitchSmoothed = THREE.MathUtils.lerp(packPitchSmoothed, spinePitch, Math.min(1, safeDt * 12));

        pack.group.position.set(
          _tmpSpineLocal.x,
          _tmpSpineLocal.y - 0.03,
          _tmpSpineLocal.z + packOffsetZ * Math.cos(packPitchSmoothed)
        );
        pack.group.rotation.x = packPitchSmoothed;
      }

      // Sync contact shadow cleanly beneath boots
      const shadowGround = state.groundY ?? state.y ?? 0;
      const hAbove = Math.max(0, (state.y ?? 0) - shadowGround);
      contactShadow.position.set(root.position.x, shadowGround + 0.035, root.position.z);
      const sScale = Math.max(0.45, 1.0 - hAbove * 0.14);
      contactShadow.scale.setScalar(sScale);
      contactShadow.material.opacity = Math.max(0.12, 0.56 - hAbove * 0.12);
    },
    getAnimationQA() {
      const clipKeys = Object.keys(actions);
      const clips = Object.entries(actions).map(([name, a]) => ({
        name,
        weight: a.getEffectiveWeight(),
        target: targetWeights[name],
        time: a.time,
        duration: a.getClip().duration,
        timeScale: a.getEffectiveTimeScale(),
        running: a.isRunning()
      }));
      const boneList = Object.values(bones);
      return {
        dominantState,
        clips: clips.filter((a) => a.weight > 0.001 || a.target > 0),
        availableClips: clipKeys,
        coverage: auditAnimationCoverage(clipKeys).summary,
        boneCount: boneList.length,
        invalidBones: boneList
          .filter((b) => ![b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w].every(Number.isFinite))
          .map((b) => b.name),
        weightSum: clips.reduce((sum, a) => sum + a.weight, 0),
        pivotY: pivot.position.y,
        spineLean: spineLeanSmoothed
      };
    },
    getAnimStateName() {
      return dominantState;
    },
    dispose() {
      mixer.stopAllAction();
      shadowTex.dispose();
      contactShadow.geometry.dispose();
      contactShadow.material.dispose();
      pack.dispose();
      model.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) m.dispose?.();
        }
      });
    }
  };
}
