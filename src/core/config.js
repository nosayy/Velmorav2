export const CONFIG = Object.freeze({
  appName: 'VELMORA',
  version: '0.1.0-slice1',
  saveSchemaVersion: 1,
  saveStorageKey: 'velmora_campaign_save_v1',
  settingsStorageKey: 'velmora_settings_v1',
  defaultLocale: 'sk',

  // Pinned CDN dependencies (mirrored in index.html importmap)
  deps: {
    three: '0.170.0',
    jolt: '0.29.0',
    peerjs: '1.5.4'
  },

  // Fixed-timestep simulation (1/60s = 60 Hz)
  sim: {
    fixedDt: 1 / 60,
    maxFrameDt: 0.05,
    maxSubsteps: 4,
    gravity: -19.6
  },

  // Character capsule dimensions (human scale in meters)
  player: {
    radius: 0.36,
    standingHeight: 1.76,
    crouchHeight: 1.05,
    walkSpeed: 1.32,
    jogSpeed: 2.35,
    sprintSpeed: 3.45,
    crouchSpeed: 1.05,
    acceleration: 20.0,
    airControl: 0.38,
    jumpVelocity: 7.4,
    coyoteTime: 0.14,
    jumpBufferTime: 0.14,
    maxSlopeDeg: 48,
    stepHeight: 0.42,
    maxHealth: 100,
    fallDamageThreshold: 11.5,
    ledgeReachDist: 0.95,
    ledgeMinHeight: 1.15,
    ledgeMaxHeight: 2.35,
    mantleDuration: 0.58
  },

  // Camera
  camera: {
    fov: 54,
    near: 0.12,
    far: 320,
    distance: 4.2,
    crouchDistance: 3.1,
    aimDistance: 2.5,
    minPitch: -0.68,
    maxPitch: 0.85,
    shoulderOffset: 0.52,
    heightStanding: 1.56,
    heightCrouching: 1.08,
    collisionRadius: 0.24
  },

  // Verified local assets downloaded into ./public/assets/ (relative URLs for GitHub Pages)
  assets: {
    characters: {
      mara: {
        model: './public/assets/models/characters/mara_voss_female_adult_04.glb',
        anims: './public/assets/models/characters/rocketbox-anims-female.glb',
        crouchAnim: './public/assets/models/characters/f-crouch-idle.glb',
        naturalWalkSpeed: 1.214,
        naturalStrollSpeed: 0.926,
        restPelvisHeight: 0.92329,
        license: 'MIT — Microsoft Rocketbox Avatar Library (Female_Adult_04, Gonzalez-Franco et al. 2020)'
      },
      adam: {
        model: './public/assets/models/characters/adam_kovac_male_adult_05.glb',
        anims: './public/assets/models/characters/rocketbox-anims-male.glb',
        crouchAnim: './public/assets/models/characters/m-crouch-idle.glb',
        naturalWalkSpeed: 1.012,
        naturalStrollSpeed: 0.693,
        restPelvisHeight: 0.89518,
        license: 'MIT — Microsoft Rocketbox Avatar Library (Male_Adult_05, Gonzalez-Franco et al. 2020)'
      }
    },
    hdri: './public/assets/hdri/mountain_sky_1k.hdr',
    models: {
      boulder: './public/assets/models/boulder_01/boulder_01_1k.gltf',
      lantern: './public/assets/models/Lantern_01/Lantern_01_1k.gltf',
      barrel: './public/assets/models/Barrel_01/Barrel_01_1k.gltf',
      fern: './public/assets/models/fern_02/fern_02_1k.gltf',
      deadLog: './public/assets/models/dead_tree_trunk/dead_tree_trunk_1k.gltf'
    },
    textures: {
      forestGround: {
        diff: './public/assets/textures/forest_ground_04_diff.jpg',
        nor: './public/assets/textures/forest_ground_04_nor.jpg',
        rough: './public/assets/textures/forest_ground_04_rough.jpg',
        ao: './public/assets/textures/forest_ground_04_ao.jpg'
      },
      mossyRock: {
        diff: './public/assets/textures/mossy_rock_diff.jpg',
        nor: './public/assets/textures/mossy_rock_nor.jpg',
        rough: './public/assets/textures/mossy_rock_rough.jpg',
        ao: './public/assets/textures/mossy_rock_ao.jpg'
      },
      rockWall: {
        diff: './public/assets/textures/rock_wall_04_diff.jpg',
        nor: './public/assets/textures/rock_wall_04_nor.jpg',
        rough: './public/assets/textures/rock_wall_04_rough.jpg',
        ao: './public/assets/textures/rock_wall_04_ao.jpg'
      },
      woodPlanks: {
        diff: './public/assets/textures/weathered_brown_planks_diff.jpg',
        nor: './public/assets/textures/weathered_brown_planks_nor.jpg',
        rough: './public/assets/textures/weathered_brown_planks_rough.jpg',
        ao: './public/assets/textures/weathered_brown_planks_ao.jpg'
      }
    }
  },

  // Quality presets aligned to AGENTS.md mobile & desktop budgets
  qualityProfiles: {
    low: { label: 'Low', pixelRatio: 0.75, shadows: false, shadowSize: 512, aniso: 1, rainCount: 160, fogDensity: 0.015, viewDist: 170, trees: 26, ferns: 24, exposure: 1.04 },
    medium: { label: 'Medium', pixelRatio: 1.0, shadows: true, shadowSize: 1024, aniso: 2, rainCount: 320, fogDensity: 0.013, viewDist: 210, trees: 44, ferns: 40, exposure: 1.05 },
    high: { label: 'High', pixelRatio: 1.25, shadows: true, shadowSize: 2048, aniso: 4, rainCount: 520, fogDensity: 0.0115, viewDist: 240, trees: 60, ferns: 56, exposure: 1.06 },
    ultra: { label: 'Ultra', pixelRatio: 1.5, shadows: true, shadowSize: 2048, aniso: 8, rainCount: 720, fogDensity: 0.011, viewDist: 270, trees: 72, ferns: 68, exposure: 1.06 },
    extreme: { label: 'Extreme', pixelRatio: 2.0, shadows: true, shadowSize: 4096, aniso: 8, rainCount: 900, fogDensity: 0.0105, viewDist: 300, trees: 84, ferns: 80, exposure: 1.06 }
  },

  // Networking
  net: {
    roomPrefix: 'velmora-v2-',
    tickHz: 16,
    maxPacketBytes: 1024,
    connectTimeoutMs: 12000,
    heartbeatMs: 4000
  }
});

export const PROTAGONISTS = Object.freeze({
  mara: {
    id: 'mara',
    name: 'Mara Voss',
    roleKey: 'char.mara.role',
    packColor: 0x4f5642,     // Weathered olive-canvas expedition daypack
    strapColor: 0x3b2a1e,    // Dark saddle leather straps
    bedrollColor: 0x7c6a4e,  // Rolled field blanket
    gearType: 'bedroll',
    scale: 1.0
  },
  adam: {
    id: 'adam',
    name: 'Adam Kováč',
    roleKey: 'char.adam.role',
    packColor: 0x484d50,     // Rugged slate-canvas engineer pack
    strapColor: 0x33271e,    // Dark leather harness
    bedrollColor: 0x5c6859,  // Rolled survey case/tube
    gearType: 'instrument_tube',
    scale: 1.0
  }
});
