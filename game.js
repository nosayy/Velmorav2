(function () {
  window.SOLARIS = window.SOLARIS || {};

  var audio = window.SOLARIS.audio;
  var coop = window.SOLARIS.coop;

  var BEST_TIME_KEY = 'solaris_best_time';
  var BEST_RELICS_KEY = 'solaris_best_relics';

  // Pre-allocated math helpers (zero GC inside render loop)
  var _v1 = new THREE.Vector3();
  var _v2 = new THREE.Vector3();
  var _v3 = new THREE.Vector3();
  var _fwd = new THREE.Vector3();
  var _right = new THREE.Vector3();
  var _up = new THREE.Vector3(0, 1, 0);
  var _testBox = new THREE.Box3();
  var _tmpMin = new THREE.Vector3();
  var _tmpMax = new THREE.Vector3();

  // DOM References
  var canvas = document.getElementById('game-canvas');
  var webglFallback = document.getElementById('webgl-fallback');
  var menuOverlay = document.getElementById('menu-overlay');
  var menuMainView = document.getElementById('menu-main-view');
  var menuHostView = document.getElementById('menu-host-view');
  var menuJoinView = document.getElementById('menu-join-view');
  var hostRoomCodeEl = document.getElementById('host-room-code');
  var hostStatusEl = document.getElementById('host-status');
  var joinCodeInput = document.getElementById('join-code-input');
  var joinStatusEl = document.getElementById('join-status');
  var controlsModal = document.getElementById('controls-modal');
  var gameoverOverlay = document.getElementById('gameover-overlay');
  var victoryOverlay = document.getElementById('victory-overlay');
  var hudEl = document.getElementById('hud');
  var heartsEl = document.getElementById('hud-hearts');
  var zoneEl = document.getElementById('hud-zone');
  var timerEl = document.getElementById('hud-timer');
  var sealsEl = document.getElementById('hud-seals');
  var relicsEl = document.getElementById('hud-relics');
  var coopSepEl = document.getElementById('hud-coop-sep');
  var coopStateEl = document.getElementById('hud-coop-state');
  var barScanEl = document.getElementById('bar-scan');
  var barScanFillEl = document.getElementById('bar-scan-fill');
  var barBridgeEl = document.getElementById('bar-bridge');
  var barBridgeFillEl = document.getElementById('bar-bridge-fill');
  var promptEl = document.getElementById('hud-prompt');
  var respawnBannerEl = document.getElementById('respawn-banner');
  var respawnTextEl = document.getElementById('respawn-text');
  var discStateEl = document.getElementById('hud-disc-state');
  var toastEl = document.getElementById('toast');
  var touchControlsEl = document.getElementById('touch-controls');

  // Software WebGL guard (strictly for rendering cost, never alters scene content)
  var isSoftwareGl = (function () {
    try {
      var probe = document.createElement('canvas');
      var gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      var gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      var loseExt = gl.getExtension('WEBGL_lose_context');
      if (loseExt) loseExt.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch (e) {
      return false;
    }
  })();

  if (isSoftwareGl) {
    document.body.classList.add('low-gfx');
  }

  var renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance'
    });
  } catch (e) {
    webglFallback.classList.remove('hidden');
    menuOverlay.classList.add('hidden');
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', function () {
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Moody Tomb-Raider golden-hour mist atmosphere
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x4f6978);
  scene.fog = new THREE.FogExp2(0x526b7a, 0.011);

  var camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.15, 380);

  // Build PBR textures + procedural environment map ONCE at startup
  var textures = window.SOLARIS.textures.createAll(renderer);
  if (textures.envMap) {
    scene.environment = textures.envMap;
  }

  // Cinematic 3-point golden-hour expedition lighting rig
  var hemiLight = new THREE.HemisphereLight(0x6390ad, 0x332b20, 0.72);
  hemiLight.position.set(0, 80, 0);
  scene.add(hemiLight);

  var sunLight = new THREE.DirectionalLight(0xffcb82, 2.35);
  sunLight.position.set(34, 28, 16); // Dramatic raking low-angle sun carving shadows!
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 140;
  sunLight.shadow.camera.left = -28;
  sunLight.shadow.camera.right = 28;
  sunLight.shadow.camera.top = 28;
  sunLight.shadow.camera.bottom = -28;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);
  scene.add(sunLight.target);

  var rimLight = new THREE.DirectionalLight(0x68c4d4, 0.78);
  rimLight.position.set(-24, 16, -34);
  scene.add(rimLight);

  // Build World
  var world = window.SOLARIS.buildWorld(scene, textures, isSoftwareGl);

  // Characters & world-projected contact shadows
  var playerChar = window.SOLARIS.createCharacter({ isPartner: false, textures: textures });
  scene.add(playerChar.root);
  if (playerChar.contactShadow) scene.add(playerChar.contactShadow);

  var partnerChar = window.SOLARIS.createCharacter({ isPartner: true, name: 'PARTNER', textures: textures });
  partnerChar.root.visible = false;
  scene.add(partnerChar.root);
  if (partnerChar.contactShadow) {
    partnerChar.contactShadow.visible = false;
    scene.add(partnerChar.contactShadow);
  }

  // Energy Tether Beams
  function createTetherLine(colorHex) {
    var geo = new THREE.CylinderGeometry(0.055, 0.055, 1, 6, 1, true);
    geo.translate(0, 0.5, 0);
    geo.rotateX(Math.PI / 2);
    var mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  }
  var localTether = createTetherLine(0x45fff0);
  var partnerTether = createTetherLine(0xffbc4a);

  // Solar Disc Projectile + Glowing Ribbon Trail
  function createSolarDiscMesh(accentHex) {
    var g = new THREE.Group();
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.068, 8, 24),
      new THREE.MeshStandardMaterial({
        color: 0xf4c960,
        emissive: 0xe69f28,
        emissiveIntensity: 1.05,
        roughness: 0.2,
        metalness: 0.88
      })
    );
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    var core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12),
      new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 1.3,
        roughness: 0.14
      })
    );
    g.add(core);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: textures.glowGold,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }));
    halo.scale.set(1.6, 1.6, 1);
    g.add(halo);
    g.visible = false;
    scene.add(g);
    return g;
  }
  var localDiscMesh = createSolarDiscMesh(0x2ce8d6);
  var partnerDiscMesh = createSolarDiscMesh(0xf5a638);

  // Disc light trail nodes (pooled sprites, zero per-frame allocations!)
  var trailNodes = [];
  var trailMatBase = new THREE.SpriteMaterial({
    map: textures.glowJade,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  for (var trI = 0; trI < 10; trI++) {
    var ts = new THREE.Sprite(trailMatBase.clone());
    ts.visible = false;
    scene.add(ts);
    trailNodes.push({ sprite: ts, life: 0 });
  }
  var trailHead = 0;
  var trailTimer = 0;

  // Shared pooled particle bursts (zero material leaks on mobile!)
  var particleGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);
  var particleMats = {
    dust: new THREE.MeshBasicMaterial({ color: 0xc2b69e, transparent: true, opacity: 0.75 }),
    gold: new THREE.MeshBasicMaterial({ color: 0xffd56a, transparent: true, opacity: 0.92 }),
    jade: new THREE.MeshBasicMaterial({ color: 0x38f2dc, transparent: true, opacity: 0.92 }),
    ember: new THREE.MeshBasicMaterial({ color: 0xff7e38, transparent: true, opacity: 0.92 })
  };
  var particlePool = [];
  for (var pp = 0; pp < 48; pp++) {
    var pm = new THREE.Mesh(particleGeo, particleMats.dust);
    pm.visible = false;
    scene.add(pm);
    particlePool.push({ mesh: pm, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.6, active: false });
  }

  function spawnBurst(pos, kind, count, speed) {
    speed = speed || 4.0;
    var mat = particleMats[kind] || particleMats.dust;
    var spawned = 0;
    for (var i = 0; i < particlePool.length && spawned < count; i++) {
      var pt = particlePool[i];
      if (pt.active) continue;
      pt.active = true;
      pt.mesh.material = mat;
      pt.mesh.visible = true;
      pt.mesh.position.copy(pos);
      pt.vx = (Math.random() - 0.5) * speed * 2;
      pt.vy = Math.random() * speed + 1.0;
      pt.vz = (Math.random() - 0.5) * speed * 2;
      pt.maxLife = 0.42 + Math.random() * 0.3;
      pt.life = pt.maxLife;
      spawned++;
    }
  }

  // Game Constants & State
  var PLAYER_RADIUS = 0.38;
  var PLAYER_HEIGHT = 1.78;
  var GRAVITY = 24.0;
  var JUMP_VEL = 10.8;
  var RUN_SPEED = 7.6;
  var ROLL_SPEED = 12.2;
  var STEP_HEIGHT = 0.55;
  var FALL_LIMIT_Y = -12.0;
  var SPAWN_POS = new THREE.Vector3(0, 0.15, 4.5);

  var gameState = 'menu';
  var elapsedRunTime = 0;
  var totalTime = 0;
  var hitStopTimer = 0;
  var shakeIntensity = 0;
  var blockSyncTimer = 0;
  var blockDirty = false;
  var golemSyncTimer = 0;
  var prevRotY = Math.PI;
  var turnBank = 0;

  var player = {
    pos: SPAWN_POS.clone(),
    vel: new THREE.Vector3(),
    rotY: Math.PI,
    grounded: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    standingCollider: null,
    hp: 3,
    maxHp: 3,
    invulnTimer: 0,
    rollTimer: 0,
    rollCooldown: 0,
    rollDir: new THREE.Vector3(0, 0, -1),
    attackTimer: 0,
    ledge: null,
    ledgeCooldown: 0,
    grapple: null,
    downed: false,
    respawnTimer: 0,
    checkpointPos: SPAWN_POS.clone(),
    sealsCollected: 0,
    relicsCollected: 0,
    anim: 'idle',
    stepDist: 0,
    zoneName: 'Entry Terrace'
  };

  var disc = {
    active: false,
    returning: false,
    pos: new THREE.Vector3(),
    dir: new THREE.Vector3(),
    travelled: 0,
    maxDist: 17.5,
    speed: 22.0,
    hitGolem: false,
    hitCrystals: {}
  };

  var partnerDisc = { active: false, pos: new THREE.Vector3(), dir: new THREE.Vector3(), timer: 0 };
  var scan = { active: false, timer: 0, duration: 3.0, cooldown: 0, origin: new THREE.Vector3() };

  // Heroic Tomb-Raider over-the-shoulder third-person camera
  var cam = {
    yaw: 0,
    pitch: 0.22,
    distance: 5.8,
    shoulderOffset: 0.42,
    smoothTarget: new THREE.Vector3(0, 1.5, 4.5),
    currentPos: new THREE.Vector3(0.4, 3.6, 10.6),
    rightDrag: false,
    lastMouseX: 0,
    lastMouseY: 0,
    pointerLocked: false
  };

  var keys = {};
  var touch = { active: false, moveX: 0, moveY: 0, joyId: null, joyCenterX: 0, joyCenterY: 0, camId: null, camLastX: 0, camLastY: 0 };
  var isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  var toastTimer = 0;

  function showToast(msg, dur) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    toastTimer = dur || 2.5;
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function updateSoundLabels() {
    var m = audio.isMuted();
    document.getElementById('btn-sound-menu').textContent = m ? 'SOUND: OFF' : 'SOUND: ON';
    document.getElementById('btn-sound-hud').textContent = m ? 'MUTE' : 'SFX';
  }

  function updateHeartsUI() {
    var nodes = heartsEl.querySelectorAll('.heart');
    for (var i = 0; i < nodes.length; i++) {
      if (i < player.hp) { nodes[i].classList.add('full'); nodes[i].classList.remove('empty'); }
      else { nodes[i].classList.remove('full'); nodes[i].classList.add('empty'); }
    }
  }

  function updateStatsUI() {
    sealsEl.textContent = 'Seals ' + player.sealsCollected + '/3';
    relicsEl.textContent = 'Relics ' + player.relicsCollected + '/12';
    zoneEl.textContent = player.zoneName;
    timerEl.textContent = formatTime(elapsedRunTime);
    if (coop.isCoop()) {
      coopSepEl.classList.remove('hidden');
      coopStateEl.classList.remove('hidden');
      coopStateEl.textContent = coop.isConnected() ? 'Co-op Connected' : coop.state.statusText;
    } else {
      coopSepEl.classList.add('hidden');
      coopStateEl.classList.add('hidden');
    }
    discStateEl.textContent = disc.active ? 'Solar Disc In Flight' : 'Solar Disc Ready';
  }

  function getZoneName(z) {
    if (z > -43) return 'Entry Terrace';
    if (z > -110) return 'Hall of Traps & Bridges';
    return 'Grand Sanctum';
  }

  function shortestAngleLerp(a, b, t) {
    var diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  function setTetherVisual(mesh, fromPos, toPos) {
    _v1.subVectors(toPos, fromPos);
    var dist = _v1.length();
    if (dist < 0.05) { mesh.visible = false; return; }
    mesh.visible = true;
    mesh.position.copy(fromPos);
    mesh.scale.set(1, 1, dist);
    mesh.lookAt(toPos);
  }

  function updateContactShadow(charObj, x, y, z, visible) {
    var sh = charObj.contactShadow;
    if (!sh) return;
    if (!visible) { sh.visible = false; return; }
    var groundY = world.getGroundHeightAt(x, z, y + 0.15);
    if (groundY < -20) { sh.visible = false; return; }
    var dist = Math.max(0, y - groundY);
    sh.visible = dist < 9;
    sh.position.set(x, groundY + 0.035, z);
    var s = Math.max(0.45, 1.0 - dist * 0.09);
    sh.scale.set(s, s, 1);
    sh.material.opacity = Math.max(0.12, 0.68 - dist * 0.08);
  }

  // Save best score in localStorage
  function saveBestStats(timeSec, relics) {
    try {
      var prevBest = parseFloat(localStorage.getItem(BEST_TIME_KEY) || '0');
      if (!prevBest || timeSec < prevBest) localStorage.setItem(BEST_TIME_KEY, String(timeSec));
      var prevRel = parseInt(localStorage.getItem(BEST_RELICS_KEY) || '0', 10);
      if (relics > prevRel) localStorage.setItem(BEST_RELICS_KEY, String(relics));
    } catch (e) {}
  }

  function resetRun(emitCoop) {
    world.resetWorld();
    elapsedRunTime = 0;
    hitStopTimer = 0;
    shakeIntensity = 0;
    blockDirty = false;

    var spawnOffsetX = coop.isCoop() && !coop.isHost() ? 1.8 : 0;
    player.pos.set(SPAWN_POS.x + spawnOffsetX, SPAWN_POS.y, SPAWN_POS.z);
    player.vel.set(0, 0, 0);
    player.rotY = Math.PI;
    prevRotY = Math.PI;
    player.grounded = false;
    player.hp = player.maxHp;
    player.invulnTimer = 0.8;
    player.rollTimer = 0;
    player.rollCooldown = 0;
    player.attackTimer = 0;
    player.ledge = null;
    player.grapple = null;
    player.downed = false;
    player.respawnTimer = 0;
    player.checkpointPos.copy(player.pos);
    player.sealsCollected = 0;
    player.relicsCollected = 0;
    player.anim = 'idle';
    player.zoneName = 'Entry Terrace';

    disc.active = false;
    disc.returning = false;
    localDiscMesh.visible = false;
    localTether.visible = false;
    for (var t = 0; t < trailNodes.length; t++) {
      trailNodes[t].life = 0;
      trailNodes[t].sprite.visible = false;
    }
    playerChar.setDiscVisible(true);
    playerChar.resetPose();
    playerChar.root.position.copy(player.pos);
    playerChar.root.rotation.y = player.rotY;

    scan.active = false;
    scan.timer = 0;
    scan.cooldown = 0;

    cam.yaw = 0;
    cam.pitch = 0.22;
    cam.smoothTarget.set(player.pos.x, player.pos.y + 1.45, player.pos.z);

    respawnBannerEl.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    victoryOverlay.classList.add('hidden');

    updateHeartsUI();
    updateStatsUI();

    if (emitCoop) coop.sendEvent('restart');
  }

  function enterGame() {
    audio.unlock();
    audio.uiClick();
    resetRun(false);
    gameState = 'playing';
    menuOverlay.classList.add('hidden');
    hudEl.classList.remove('hidden');
    if (isTouchDevice) touchControlsEl.classList.remove('hidden');
    showToast('Claim all 3 Obsidian Seals to unseal the Vault');
  }

  function returnToMenu() {
    audio.uiClick();
    if (document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    gameState = 'menu';
    hudEl.classList.add('hidden');
    touchControlsEl.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    respawnBannerEl.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
    menuMainView.classList.remove('hidden');
    menuHostView.classList.add('hidden');
    menuJoinView.classList.add('hidden');
    coop.destroyPeer();
    partnerChar.root.visible = false;
    if (partnerChar.contactShadow) partnerChar.contactShadow.visible = false;
    partnerTether.visible = false;
  }

  function triggerGameOver() {
    if (gameState !== 'playing') return;
    gameState = 'gameover';
    if (document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    audio.gameOver();
    hudEl.classList.add('hidden');
    touchControlsEl.classList.add('hidden');
    document.getElementById('go-seals').textContent = 'Seals ' + player.sealsCollected + '/3';
    document.getElementById('go-relics').textContent = 'Relics ' + player.relicsCollected + '/12';
    document.getElementById('go-time').textContent = formatTime(elapsedRunTime);
    gameoverOverlay.classList.remove('hidden');
  }

  function triggerVictory(emitCoop, customTime) {
    if (gameState === 'victory') return;
    gameState = 'victory';
    var finalT = typeof customTime === 'number' ? customTime : elapsedRunTime;
    saveBestStats(finalT, player.relicsCollected);
    if (document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    audio.victory();
    hudEl.classList.add('hidden');
    touchControlsEl.classList.add('hidden');
    document.getElementById('win-seals').textContent = 'Seals 3/3';
    document.getElementById('win-relics').textContent = 'Relics ' + player.relicsCollected + '/12';
    document.getElementById('win-time').textContent = formatTime(finalT);
    var modeLabel = coop.isCoop() && coop.isConnected() ? 'Completed in 2-Player Co-op' : 'Completed Solo';
    try {
      var best = parseFloat(localStorage.getItem(BEST_TIME_KEY) || '0');
      if (best > 0) modeLabel += ' · Best ' + formatTime(best);
    } catch (e) {}
    document.getElementById('win-mode').textContent = modeLabel;
    victoryOverlay.classList.remove('hidden');
    if (emitCoop) coop.sendEvent('win', { time: finalT });
  }

  // Send authoritative world snapshot to late-joining partner
  function sendStateSync() {
    var collectedSeals = [];
    for (var i = 0; i < world.seals.length; i++) if (world.seals[i].collected) collectedSeals.push(world.seals[i].id);
    var collectedRelics = [];
    for (var r = 0; r < world.relics.length; r++) if (world.relics[r].collected) collectedRelics.push(world.relics[r].id);
    var activeCps = [];
    for (var c = 0; c < world.checkpoints.length; c++) if (world.checkpoints[c].active) activeCps.push(world.checkpoints[c].id);
    coop.sendEvent('state_sync', {
      seals: collectedSeals,
      relics: collectedRelics,
      cps: activeCps,
      bx: world.puzzle.block.mesh.position.x,
      bz: world.puzzle.block.mesh.position.z,
      ms: world.puzzle.mirrorStep,
      b1: world.bridges[0].active ? Math.ceil(world.bridges[0].timer) : 0,
      b2: world.bridges[1].active ? 1 : 0
    });
  }

  // ------------------------------------------------------------------
  // CO-OP EVENT HANDLER
  // ------------------------------------------------------------------
  function applySealCollected(sealId, silentRemote) {
    for (var i = 0; i < world.seals.length; i++) {
      var sl = world.seals[i];
      if (sl.id === sealId && !sl.collected) {
        sl.collected = true;
        sl.group.visible = false;
        player.sealsCollected = Math.min(3, player.sealsCollected + 1);
        var sk = world.portal.sockets[player.sealsCollected - 1];
        if (sk) { sk.emissive.setHex(0x45f2e0); sk.emissiveIntensity = 1.45; }
        if (player.sealsCollected >= 3) {
          world.portal.open = true;
          showToast('All 3 Seals Claimed — Enter the Obsidian Vault!', 3.6);
        } else {
          showToast('Obsidian Seal Claimed (' + player.sealsCollected + '/3)');
        }
        audio.sealCollect();
        spawnBurst(sl.basePos, 'jade', 16, 5.2);
        updateStatsUI();
        if (!silentRemote) coop.sendEvent('seal', { id: sealId });
        return true;
      }
    }
    return false;
  }

  function applyRelicCollected(relicId, silentRemote) {
    for (var i = 0; i < world.relics.length; i++) {
      var rl = world.relics[i];
      if (rl.id === relicId && !rl.collected) {
        rl.collected = true;
        rl.group.visible = false;
        player.relicsCollected += 1;
        audio.relicCollect();
        spawnBurst(rl.basePos, 'gold', 8, 3.6);
        updateStatsUI();
        if (!silentRemote) coop.sendEvent('relic', { id: relicId });
        return true;
      }
    }
    return false;
  }

  function applyCheckpoint(cpId, silentRemote) {
    for (var i = 0; i < world.checkpoints.length; i++) {
      var cp = world.checkpoints[i];
      if (cp.id === cpId && !cp.active) {
        cp.active = true;
        cp.obelisk.material.emissive.setHex(0x38f2dc);
        cp.obelisk.material.emissiveIntensity = 1.3;
        cp.dial.material.emissive.setHex(0xd99e32);
        cp.dial.material.emissiveIntensity = 0.9;
        player.checkpointPos.copy(cp.pos);
        player.hp = player.maxHp;
        updateHeartsUI();
        audio.checkpoint();
        spawnBurst(cp.pos, 'jade', 12, 4.0);
        showToast(cp.lore || 'Checkpoint Reached · Health Restored', 3.4);
        if (!silentRemote) coop.sendEvent('cp', { id: cpId });
        return true;
      }
    }
    return false;
  }

  function handleCoopEvent(ev) {
    if (!ev || !ev.k) return;
    if (ev.k === 'partner_joined') {
      partnerChar.root.visible = true;
      showToast('Partner Connected!');
      updateStatsUI();
      if (coop.isHost()) {
        hostStatusEl.textContent = 'Partner Joined — Ready!';
        sendStateSync();
      }
      if (coop.state.mode === 'join' && gameState === 'menu') enterGame();
    } else if (ev.k === 'partner_left') {
      partnerChar.root.visible = false;
      if (partnerChar.contactShadow) partnerChar.contactShadow.visible = false;
      partnerTether.visible = false;
      showToast('Partner Disconnected');
      updateStatsUI();
    } else if (ev.k === 'state_sync') {
      if (Array.isArray(ev.seals)) ev.seals.forEach(function (id) { applySealCollected(id, true); });
      if (Array.isArray(ev.relics)) ev.relics.forEach(function (id) { applyRelicCollected(id, true); });
      if (Array.isArray(ev.cps)) ev.cps.forEach(function (id) { applyCheckpoint(id, true); });
      if (typeof ev.bx === 'number') {
        world.puzzle.block.mesh.position.x = ev.bx;
        world.puzzle.block.mesh.position.z = ev.bz;
        world.puzzle.block.box.setFromObject(world.puzzle.block.mesh);
      }
      if (typeof ev.ms === 'number') {
        world.puzzle.mirrorStep = ev.ms;
        world.puzzle.mirrorTargetAngle = ev.ms * (Math.PI / 4);
      }
      if (ev.b1 > 0) world.activateBridge('bridge1', ev.b1);
      if (ev.b2 > 0) world.activateBridge('bridge2', 99999);
      world.checkPuzzle();
    } else if (ev.k === 'seal' && ev.id) {
      applySealCollected(ev.id, true);
    } else if (ev.k === 'relic' && ev.id) {
      applyRelicCollected(ev.id, true);
    } else if (ev.k === 'cp' && ev.id) {
      applyCheckpoint(ev.id, true);
    } else if (ev.k === 'bridge' && ev.id) {
      world.activateBridge(ev.id, ev.dur || 15);
      audio.bridgeActive();
      showToast('Light Bridge Activated');
    } else if (ev.k === 'block') {
      var blk = world.puzzle.block;
      if (typeof ev.x === 'number') blk.mesh.position.x = ev.x;
      if (typeof ev.z === 'number') blk.mesh.position.z = ev.z;
      blk.box.setFromObject(blk.mesh);
      if (world.checkPuzzle()) {
        audio.crystalCharge();
        showToast('Puzzle Solved — Seal #2 Unlocked!');
      }
    } else if (ev.k === 'mirror' && typeof ev.step === 'number') {
      world.puzzle.mirrorStep = ev.step;
      world.puzzle.mirrorTargetAngle = ev.step * (Math.PI / 4);
      audio.mirrorTurn();
      if (world.checkPuzzle()) {
        audio.crystalCharge();
        showToast('Puzzle Solved — Seal #2 Unlocked!');
      }
    } else if (ev.k === 'golem' && !coop.isHost()) {
      var g = world.golem;
      if (typeof ev.x === 'number') g.pos.x = ev.x;
      if (typeof ev.z === 'number') g.pos.z = ev.z;
      g.group.position.copy(g.pos);
      if (typeof ev.r === 'number') g.group.rotation.y = ev.r;
      if (typeof ev.st === 'string') g.attackState = ev.st;
    } else if (ev.k === 'golem_stun') {
      world.golem.attackState = 'stunned';
      world.golem.stunTimer = 4.8;
      audio.discHit();
      showToast('Guardian Stunned!');
    } else if (ev.k === 'disc') {
      partnerDisc.active = true;
      partnerDisc.pos.set(ev.sx || 0, ev.sy || 2, ev.sz || 0);
      partnerDisc.dir.set(ev.dx || 0, ev.dy || 0, ev.dz || -1).normalize();
      partnerDisc.timer = 0.65;
    } else if (ev.k === 'win') {
      triggerVictory(false, ev.time);
    } else if (ev.k === 'restart') {
      resetRun(false);
    }
  }

  coop.setCallbacks({
    onStatusChange: function (text) {
      if (coop.state.mode === 'host') hostStatusEl.textContent = text;
      if (coop.state.mode === 'join') joinStatusEl.textContent = text;
      updateStatsUI();
    },
    onEvent: handleCoopEvent
  });

  function damagePlayer(amount, knockbackX, knockbackZ) {
    if (player.downed || player.invulnTimer > 0 || player.rollTimer > 0) return;
    player.hp = Math.max(0, player.hp - amount);
    player.invulnTimer = 1.25;
    hitStopTimer = 0.045;
    shakeIntensity = 0.35;
    audio.hurt();
    playerChar.triggerHurtFlash();
    spawnBurst(player.pos, 'ember', 10, 4.2);
    updateHeartsUI();

    if (knockbackX || knockbackZ) {
      player.vel.x = knockbackX * 6.5;
      player.vel.z = knockbackZ * 6.5;
      player.vel.y = 5.4;
      player.grounded = false;
    }

    if (player.hp <= 0) {
      if (coop.isCoop() && coop.isConnected()) {
        player.downed = true;
        player.respawnTimer = 3.0;
        player.ledge = null;
        player.grapple = null;
        respawnBannerEl.classList.remove('hidden');
      } else {
        triggerGameOver();
      }
    }
  }

  function respawnLocalPlayer() {
    player.downed = false;
    player.respawnTimer = 0;
    player.ledge = null;
    player.grapple = null;
    player.vel.set(0, 0, 0);
    player.invulnTimer = 1.8;
    respawnBannerEl.classList.add('hidden');

    var p = coop.getPartner();
    if (coop.isCoop() && coop.isConnected() && p.present && !p.downed && p.y > -4) {
      player.pos.set(p.x + 1.1, p.y + 0.4, p.z + 0.6);
      showToast('Respawned at Partner');
    } else {
      player.pos.copy(player.checkpointPos);
      player.pos.y += 0.3;
      showToast('Respawned at Checkpoint');
    }
    player.hp = player.maxHp;
    updateHeartsUI();
    spawnBurst(player.pos, 'jade', 12, 3.8);
  }

  function tryMoveBlock(col, dx, dz) {
    var nx = THREE.MathUtils.clamp(col.mesh.position.x + dx, -7.8, 7.8);
    var nz = THREE.MathUtils.clamp(col.mesh.position.z + dz, -108.4, -96.0);
    _tmpMin.set(nx - 0.72, col.mesh.position.y - 0.64, nz - 0.72);
    _tmpMax.set(nx + 0.72, col.mesh.position.y + 0.64, nz + 0.72);
    _testBox.set(_tmpMin, _tmpMax);
    if (world.isBoxBlocked(_testBox, col)) return false;

    col.mesh.position.x = nx;
    col.mesh.position.z = nz;
    col.box.setFromObject(col.mesh);
    blockDirty = true;
    if (world.checkPuzzle()) {
      audio.crystalCharge();
      spawnBurst(world.seals[1].basePos, 'gold', 18, 5.2);
      showToast('Puzzle Solved — Seal #2 Unlocked & Bridge Raised!');
    }
    return true;
  }

  function triggerJump() {
    if (gameState !== 'playing' || player.downed) return;
    audio.unlock();

    if (player.ledge) {
      var ld = player.ledge;
      player.ledge = null;
      player.ledgeCooldown = 0.25;
      player.pos.x -= ld.faceX * 0.58;
      player.pos.z -= ld.faceZ * 0.58;
      player.pos.y = ld.topY + 0.08;
      player.vel.set(0, 2.5, 0);
      player.grounded = false;
      audio.jump();
      spawnBurst(player.pos, 'dust', 6, 2.2);
      return;
    }

    // Launch along actual camera/swing forward direction!
    if (player.grapple) {
      player.grapple = null;
      localTether.visible = false;
      camera.getWorldDirection(_fwd);
      _fwd.y = 0;
      if (_fwd.lengthSq() < 0.001) _fwd.set(0, 0, -1);
      _fwd.normalize();
      player.vel.set(_fwd.x * 7.8, 8.6, _fwd.z * 7.8);
      audio.jump();
      return;
    }

    player.jumpBuffer = 0.14;
  }

  function triggerRoll() {
    if (gameState !== 'playing' || player.downed) return;
    if (player.rollTimer > 0 || player.rollCooldown > 0 || player.ledge || player.grapple) return;
    audio.unlock();
    player.rollTimer = 0.42;
    player.rollCooldown = 0.58;
    player.invulnTimer = Math.max(player.invulnTimer, 0.48);
    player.rollDir.set(Math.sin(player.rotY), 0, Math.cos(player.rotY)).normalize();
    audio.roll();
    spawnBurst(player.pos, 'dust', 8, 2.8);
  }

  function findBestGrappleAnchor() {
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < world.grappleAnchors.length; i++) {
      var a = world.grappleAnchors[i];
      var d = player.pos.distanceTo(a.pos);
      if (d <= a.range && d < bestDist && player.pos.z > a.pos.z - 5.0) {
        bestDist = d;
        best = a;
      }
    }
    return best;
  }

  function triggerInteract() {
    if (gameState !== 'playing' || player.downed) return;
    audio.unlock();

    var anchor = findBestGrappleAnchor();
    if (anchor && !player.grapple) {
      player.ledge = null;
      player.grapple = {
        anchor: anchor,
        progress: 0,
        startPos: player.pos.clone(),
        endPos: new THREE.Vector3(anchor.pos.x, 2.9, anchor.pos.z - 7.0)
      };
      player.rotY = Math.PI;
      audio.grapple();
      spawnBurst(anchor.pos, 'jade', 10, 4.0);
      return;
    }

    var mirror = world.puzzle.mirrorPos;
    if (Math.hypot(player.pos.x - mirror.x, player.pos.z - mirror.z) < 3.1 && Math.abs(player.pos.y - 2.4) < 1.5) {
      world.puzzle.mirrorStep = (world.puzzle.mirrorStep + 1) % 8;
      world.puzzle.mirrorTargetAngle = world.puzzle.mirrorStep * (Math.PI / 4);
      audio.mirrorTurn();
      coop.sendEvent('mirror', { step: world.puzzle.mirrorStep });
      if (world.checkPuzzle()) {
        audio.crystalCharge();
        spawnBurst(world.seals[1].basePos, 'gold', 18, 5.2);
        showToast('Puzzle Solved — Seal #2 Unlocked & Bridge Raised!');
      } else if (world.puzzle.mirrorSolved) {
        showToast('Solar Mirror Aligned!');
      }
      return;
    }

    var blk = world.puzzle.block;
    var dx = blk.mesh.position.x - player.pos.x;
    var dz = blk.mesh.position.z - player.pos.z;
    if (Math.hypot(dx, dz) < 2.35 && Math.abs(player.pos.y - 2.4) < 1.2) {
      var moved = Math.abs(dx) > Math.abs(dz)
        ? tryMoveBlock(blk, Math.sign(dx) * 0.9, 0)
        : tryMoveBlock(blk, 0, Math.sign(dz) * 0.9);
      if (moved) {
        audio.switchPress();
        coop.sendEvent('block', { x: blk.mesh.position.x, z: blk.mesh.position.z });
      }
      return;
    }

    for (var i = 0; i < world.switches.length; i++) {
      var sw = world.switches[i];
      if (Math.hypot(player.pos.x - sw.pos.x, player.pos.z - sw.pos.z) < 2.4) {
        world.activateBridge(sw.bridgeId, 15);
        sw.activeGlow = 1.5;
        audio.switchPress();
        audio.bridgeActive();
        coop.sendEvent('bridge', { id: sw.bridgeId, dur: 15 });
        showToast('Light Bridge Materialized (15s)');
        return;
      }
    }
  }

  function triggerSolarDisc() {
    if (gameState !== 'playing' || player.downed || disc.active || player.grapple || player.ledge) return;
    audio.unlock();

    camera.getWorldDirection(_fwd);
    _fwd.y = 0;
    if (_fwd.lengthSq() < 0.001) _fwd.set(0, 0, -1);
    _fwd.normalize();

    var origin = _v1.set(player.pos.x, player.pos.y + 1.25, player.pos.z);
    var bestDir = _fwd.clone();
    var bestDot = 0.72;

    for (var i = 0; i < world.crystals.length; i++) {
      var cr = world.crystals[i];
      _v2.subVectors(cr.pos, origin);
      if (_v2.length() < 18) {
        _v2.normalize();
        var dot = _fwd.x * _v2.x + _fwd.z * _v2.z;
        if (dot > bestDot) { bestDot = dot; bestDir.copy(_v2); }
      }
    }

    var gPos = _v3.set(world.golem.pos.x, world.golem.pos.y + 1.8, world.golem.pos.z);
    _v2.subVectors(gPos, origin);
    if (_v2.length() < 18) {
      _v2.normalize();
      if (_fwd.x * _v2.x + _fwd.z * _v2.z > bestDot) bestDir.copy(_v2);
    }

    disc.active = true;
    disc.returning = false;
    disc.pos.copy(origin);
    disc.dir.copy(bestDir);
    disc.travelled = 0;
    disc.hitGolem = false;
    disc.hitCrystals = {};

    localDiscMesh.visible = true;
    localDiscMesh.position.copy(disc.pos);
    playerChar.setDiscVisible(false);

    player.attackTimer = 0.34;
    player.rotY = Math.atan2(bestDir.x, bestDir.z);
    audio.discThrow();
    updateStatsUI();

    coop.sendEvent('disc', {
      sx: origin.x, sy: origin.y, sz: origin.z,
      dx: bestDir.x, dy: bestDir.y, dz: bestDir.z
    });
  }

  function triggerScan() {
    if (gameState !== 'playing' || scan.cooldown > 0) return;
    audio.unlock();
    scan.active = true;
    scan.timer = scan.duration;
    scan.cooldown = 3.8;
    scan.origin.copy(player.pos);
    audio.scanPulse();
    barScanEl.classList.remove('hidden');
  }

  // ------------------------------------------------------------------
  // PHYSICS & SEPARATE X/Z + Y COLLISIONS
  // ------------------------------------------------------------------
  function updatePlayerPhysics(dt) {
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.rollCooldown > 0) player.rollCooldown = Math.max(0, player.rollCooldown - dt);
    if (player.ledgeCooldown > 0) player.ledgeCooldown = Math.max(0, player.ledgeCooldown - dt);
    if (player.attackTimer > 0) player.attackTimer = Math.max(0, player.attackTimer - dt);
    if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    if (player.coyoteTimer > 0) player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);

    if (player.downed) {
      player.respawnTimer -= dt;
      respawnTextEl.textContent = 'Downed — Respawning in ' + Math.max(1, Math.ceil(player.respawnTimer)) + 's…';
      if (player.respawnTimer <= 0) respawnLocalPlayer();
      player.anim = 'downed';
      return;
    }

    if (player.grapple) {
      var gr = player.grapple;
      gr.progress += dt * 1.18;
      var t = Math.min(1, gr.progress);
      var x = THREE.MathUtils.lerp(gr.startPos.x, gr.endPos.x, t);
      var z = THREE.MathUtils.lerp(gr.startPos.z, gr.endPos.z, t);
      var baseLinY = THREE.MathUtils.lerp(gr.startPos.y, gr.endPos.y, t);
      player.pos.set(x, baseLinY + Math.sin(t * Math.PI) * -2.25, z);
      player.vel.set(0, 0, -4.5);
      player.grounded = false;
      player.anim = 'grapple';

      _v1.set(player.pos.x, player.pos.y + 1.55, player.pos.z);
      setTetherVisual(localTether, _v1, gr.anchor.pos);

      if (t >= 1) {
        player.grapple = null;
        localTether.visible = false;
        player.vel.set(0, 3.6, -5.2);
        spawnBurst(player.pos, 'jade', 6, 2.5);
      }
      return;
    } else {
      localTether.visible = false;
    }

    if (player.ledge) {
      player.vel.set(0, 0, 0);
      player.grounded = false;
      player.anim = 'ledge';
      if (keys['KeyW'] || keys['ArrowUp'] || touch.moveY < -0.45) triggerJump();
      else if (keys['KeyS'] || keys['ArrowDown'] || touch.moveY > 0.6) {
        player.ledge = null;
        player.ledgeCooldown = 0.45;
      }
      return;
    }

    if (player.grounded && player.standingCollider && player.standingCollider.enabled) {
      player.pos.x += player.standingCollider.dx || 0;
      player.pos.y += player.standingCollider.dy || 0;
      player.pos.z += player.standingCollider.dz || 0;
    }

    var inX = 0, inZ = 0;
    if (keys['KeyW'] || keys['ArrowUp']) inZ -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) inZ += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) inX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) inX += 1;
    if (Math.abs(touch.moveX) > 0.08 || Math.abs(touch.moveY) > 0.08) {
      inX += touch.moveX;
      inZ += touch.moveY;
    }

    var inputLen = Math.hypot(inX, inZ);
    if (inputLen > 1) { inX /= inputLen; inZ /= inputLen; inputLen = 1; }

    camera.getWorldDirection(_fwd);
    _fwd.y = 0;
    if (_fwd.lengthSq() < 0.001) _fwd.set(0, 0, -1);
    _fwd.normalize();
    _right.crossVectors(_fwd, _up).normalize();

    var moveX = _fwd.x * (-inZ) + _right.x * inX;
    var moveZ = _fwd.z * (-inZ) + _right.z * inX;

    prevRotY = player.rotY;
    if (player.rollTimer > 0) {
      player.rollTimer = Math.max(0, player.rollTimer - dt);
      player.vel.x = player.rollDir.x * ROLL_SPEED;
      player.vel.z = player.rollDir.z * ROLL_SPEED;
    } else if (inputLen > 0.05) {
      player.vel.x = moveX * RUN_SPEED;
      player.vel.z = moveZ * RUN_SPEED;
      var targetYaw = Math.atan2(moveX, moveZ);
      player.rotY = shortestAngleLerp(player.rotY, targetYaw, 1 - Math.exp(-14 * dt));
    } else {
      var drag = Math.exp(-(player.grounded ? 18 : 6) * dt);
      player.vel.x *= drag;
      player.vel.z *= drag;
    }
    var rotDelta = ((player.rotY - prevRotY + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (rotDelta < -Math.PI) rotDelta += Math.PI * 2;
    turnBank += (THREE.MathUtils.clamp(rotDelta / Math.max(dt, 0.016) * 0.2, -1, 1) - turnBank) * Math.min(1, dt * 10);

    if (player.jumpBuffer > 0 && (player.grounded || player.coyoteTimer > 0)) {
      player.vel.y = JUMP_VEL;
      player.grounded = false;
      player.standingCollider = null;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      audio.jump();
    }

    player.vel.y -= GRAVITY * dt;
    if (player.vel.y < -32) player.vel.y = -32;

    var colliders = world.colliders;
    var i, col, b;

    // X collision + stair step-up + safe block push
    player.pos.x += player.vel.x * dt;
    for (i = 0; i < colliders.length; i++) {
      col = colliders[i];
      if (!col.enabled) continue;
      b = col.box;
      if (player.pos.y + PLAYER_HEIGHT <= b.min.y + 0.05 || player.pos.y >= b.max.y - 0.05) continue;
      if (player.pos.x + PLAYER_RADIUS > b.min.x && player.pos.x - PLAYER_RADIUS < b.max.x &&
          player.pos.z + PLAYER_RADIUS > b.min.z && player.pos.z - PLAYER_RADIUS < b.max.z) {
        var stepDiff = b.max.y - player.pos.y;
        if (player.grounded && stepDiff > 0 && stepDiff <= STEP_HEIGHT) { player.pos.y = b.max.y; continue; }
        if (col.tag === 'pushblock' && Math.abs(player.vel.x) > 0.4) {
          tryMoveBlock(col, Math.sign(player.vel.x) * 2.3 * dt, 0);
        }
        if (player.vel.x > 0) player.pos.x = b.min.x - PLAYER_RADIUS;
        else if (player.vel.x < 0) player.pos.x = b.max.x + PLAYER_RADIUS;
        player.vel.x = 0;
      }
    }

    // Z collision + stair step-up + safe block push
    player.pos.z += player.vel.z * dt;
    for (i = 0; i < colliders.length; i++) {
      col = colliders[i];
      if (!col.enabled) continue;
      b = col.box;
      if (player.pos.y + PLAYER_HEIGHT <= b.min.y + 0.05 || player.pos.y >= b.max.y - 0.05) continue;
      if (player.pos.x + PLAYER_RADIUS > b.min.x && player.pos.x - PLAYER_RADIUS < b.max.x &&
          player.pos.z + PLAYER_RADIUS > b.min.z && player.pos.z - PLAYER_RADIUS < b.max.z) {
        var stepDiffZ = b.max.y - player.pos.y;
        if (player.grounded && stepDiffZ > 0 && stepDiffZ <= STEP_HEIGHT) { player.pos.y = b.max.y; continue; }
        if (col.tag === 'pushblock' && Math.abs(player.vel.z) > 0.4) {
          tryMoveBlock(col, 0, Math.sign(player.vel.z) * 2.3 * dt);
        }
        if (player.vel.z > 0) player.pos.z = b.min.z - PLAYER_RADIUS;
        else if (player.vel.z < 0) player.pos.z = b.max.z + PLAYER_RADIUS;
        player.vel.z = 0;
      }
    }

    // Throttled block sync (~15 Hz)
    blockSyncTimer += dt;
    if (blockDirty && blockSyncTimer >= 0.065) {
      blockSyncTimer = 0;
      blockDirty = false;
      coop.sendEvent('block', {
        x: Math.round(world.puzzle.block.mesh.position.x * 100) / 100,
        z: Math.round(world.puzzle.block.mesh.position.z * 100) / 100
      });
    }

    // Y collision & reliable groundCheck
    var wasGrounded = player.grounded;
    var prevVelY = player.vel.y;
    player.pos.y += player.vel.y * dt;
    player.grounded = false;
    player.standingCollider = null;

    var groundMargin = 0.14;
    for (i = 0; i < colliders.length; i++) {
      col = colliders[i];
      if (!col.enabled) continue;
      b = col.box;
      if (player.pos.x + PLAYER_RADIUS * 0.9 <= b.min.x || player.pos.x - PLAYER_RADIUS * 0.9 >= b.max.x ||
          player.pos.z + PLAYER_RADIUS * 0.9 <= b.min.z || player.pos.z - PLAYER_RADIUS * 0.9 >= b.max.z) continue;

      if (player.vel.y <= 0 && player.pos.y <= b.max.y + groundMargin &&
          player.pos.y >= b.max.y - Math.max(0.65, Math.abs(prevVelY) * dt + 0.35)) {
        player.pos.y = b.max.y;
        player.vel.y = 0;
        player.grounded = true;
        player.coyoteTimer = 0.12;
        player.standingCollider = col;
      } else if (player.vel.y > 0 && player.pos.y + PLAYER_HEIGHT >= b.min.y && player.pos.y < b.min.y) {
        player.pos.y = b.min.y - PLAYER_HEIGHT;
        player.vel.y = 0;
      }
    }

    if (!wasGrounded && player.grounded && prevVelY < -4.5) {
      var impact = Math.min(1, Math.abs(prevVelY) / 18);
      audio.land(impact);
      spawnBurst(player.pos, 'dust', 6, 2.4);
      if (impact > 0.65) shakeIntensity = Math.max(shakeIntensity, 0.16);
    }

    // Ledge Grab detection (tolerance 0.65m below top rim)
    if (!player.grounded && player.ledgeCooldown <= 0 && player.vel.y <= 2.0 && player.vel.y > -18.0) {
      var grabDist = 0.72;
      for (i = 0; i < colliders.length; i++) {
        col = colliders[i];
        if (!col.enabled || !col.ledgeable) continue;
        b = col.box;
        var deltaTop = b.max.y - (player.pos.y + 1.55);
        if (deltaTop >= -0.25 && deltaTop <= 0.65) {
          var nearFront = Math.abs(player.pos.z - b.max.z) < grabDist && player.pos.x > b.min.x + 0.3 && player.pos.x < b.max.x - 0.3;
          var nearBack = Math.abs(player.pos.z - b.min.z) < grabDist && player.pos.x > b.min.x + 0.3 && player.pos.x < b.max.x - 0.3;
          if (nearFront) {
            player.ledge = { col: col, topY: b.max.y, faceX: 0, faceZ: 1 };
            player.pos.z = b.max.z + 0.32;
            player.pos.y = b.max.y - 1.52;
            player.rotY = Math.PI;
            player.vel.set(0, 0, 0);
            audio.ledgeGrab();
            break;
          } else if (nearBack) {
            player.ledge = { col: col, topY: b.max.y, faceX: 0, faceZ: -1 };
            player.pos.z = b.min.z - 0.32;
            player.pos.y = b.max.y - 1.52;
            player.rotY = 0;
            player.vel.set(0, 0, 0);
            audio.ledgeGrab();
            break;
          }
        }
      }
    }

    // Fall safety below cloud sea
    if (player.pos.y < FALL_LIMIT_Y) {
      if (coop.isCoop() && coop.isConnected()) {
        player.downed = true;
        player.respawnTimer = 3.0;
        respawnBannerEl.classList.remove('hidden');
        audio.hurt();
      } else {
        player.hp = Math.max(0, player.hp - 1);
        updateHeartsUI();
        audio.hurt();
        if (player.hp <= 0) triggerGameOver();
        else {
          player.pos.copy(player.checkpointPos);
          player.pos.y += 0.35;
          player.vel.set(0, 0, 0);
          player.invulnTimer = 1.6;
          showToast('Saved at Checkpoint');
        }
      }
    }

    var hSpeed = Math.hypot(player.vel.x, player.vel.z);
    if (player.rollTimer > 0) player.anim = 'roll';
    else if (player.attackTimer > 0) player.anim = 'attack';
    else if (!player.grounded) player.anim = player.vel.y > 0.2 ? 'jump' : 'fall';
    else if (hSpeed > 0.8) {
      player.anim = 'run';
      player.stepDist += hSpeed * dt;
      if (player.stepDist > 2.3) { player.stepDist = 0; audio.step(); }
    } else {
      player.anim = 'idle';
    }

    player.zoneName = getZoneName(player.pos.z);
  }

  function updateSolarDisc(dt) {
    if (disc.active) {
      var step = disc.speed * dt;
      if (!disc.returning) {
        disc.pos.addScaledVector(disc.dir, step);
        disc.travelled += step;
        if (disc.travelled >= disc.maxDist) disc.returning = true;
      } else {
        _v1.set(player.pos.x, player.pos.y + 1.25, player.pos.z);
        _v2.subVectors(_v1, disc.pos);
        if (_v2.length() < 1.1) {
          disc.active = false;
          localDiscMesh.visible = false;
          playerChar.setDiscVisible(true);
          updateStatsUI();
          return;
        }
        _v2.normalize();
        disc.pos.addScaledVector(_v2, step * 1.18);
      }

      localDiscMesh.position.copy(disc.pos);
      localDiscMesh.rotation.y += dt * 22;

      // Spawn glowing disc ribbon trail sprites
      trailTimer += dt;
      if (trailTimer >= 0.025) {
        trailTimer = 0;
        var tn = trailNodes[trailHead];
        trailHead = (trailHead + 1) % trailNodes.length;
        tn.life = 0.25;
        tn.sprite.visible = true;
        tn.sprite.position.copy(disc.pos);
        tn.sprite.scale.set(0.9, 0.9, 1);
      }

      for (var i = 0; i < world.crystals.length; i++) {
        var cr = world.crystals[i];
        if (!disc.hitCrystals[cr.id] && disc.pos.distanceTo(cr.pos) < cr.hitRadius) {
          disc.hitCrystals[cr.id] = true;
          disc.returning = true;
          cr.chargeGlow = 2.0;
          world.activateBridge(cr.bridgeId, 15);
          audio.crystalCharge();
          audio.bridgeActive();
          spawnBurst(cr.pos, 'jade', 14, 4.5);
          showToast('Crystal Charged — Light Bridge Active (15s)');
          coop.sendEvent('bridge', { id: cr.bridgeId, dur: 15 });
        }
      }

      var g = world.golem;
      var gCenter = _v3.set(g.pos.x, g.pos.y + 1.9, g.pos.z);
      if (!disc.hitGolem && g.attackState !== 'stunned' && disc.pos.distanceTo(gCenter) < 2.35) {
        disc.hitGolem = true;
        disc.returning = true;
        hitStopTimer = 0.05;
        shakeIntensity = 0.26;
        g.attackState = 'stunned';
        g.stunTimer = 4.8;
        g.slamRing.material.opacity = 0;
        audio.discHit();
        spawnBurst(gCenter, 'jade', 16, 5.2);
        showToast('Guardian Stunned (4.8s)!');
        coop.sendEvent('golem_stun');
      }
    }

    for (var ti = 0; ti < trailNodes.length; ti++) {
      var nd = trailNodes[ti];
      if (nd.life > 0) {
        nd.life -= dt;
        if (nd.life <= 0) nd.sprite.visible = false;
        else {
          var f = nd.life / 0.25;
          nd.sprite.material.opacity = f * 0.55;
          nd.sprite.scale.setScalar(0.35 + f * 0.65);
        }
      }
    }

    if (partnerDisc.active) {
      partnerDisc.timer -= dt;
      partnerDisc.pos.addScaledVector(partnerDisc.dir, 18 * dt);
      partnerDiscMesh.visible = true;
      partnerDiscMesh.position.copy(partnerDisc.pos);
      partnerDiscMesh.rotation.y += dt * 20;
      if (partnerDisc.timer <= 0) {
        partnerDisc.active = false;
        partnerDiscMesh.visible = false;
      }
    }
  }

  function updateGameplayEntities(dt) {
    for (var i = 0; i < world.switches.length; i++) {
      var sw = world.switches[i];
      if (sw.cooldown <= 0 && Math.hypot(player.pos.x - sw.pos.x, player.pos.z - sw.pos.z) < 1.15 && Math.abs(player.pos.y - sw.pos.y) < 0.8) {
        sw.cooldown = 3.0;
        sw.activeGlow = 1.6;
        world.activateBridge(sw.bridgeId, 15);
        audio.switchPress();
        audio.bridgeActive();
        spawnBurst(sw.pos, 'gold', 10, 3.6);
        showToast('Light Bridge Materialized (15s)');
        coop.sendEvent('bridge', { id: sw.bridgeId, dur: 15 });
      }
    }

    for (var ti = 0; ti < world.traps.length; ti++) {
      var tr = world.traps[ti];
      if (tr.active && Math.abs(player.pos.z - tr.z) < tr.halfD && Math.abs(player.pos.x) < tr.halfW &&
          player.pos.y < tr.yBase + 0.65 && player.pos.y > tr.yBase - 0.5) {
        damagePlayer(1, 0, player.pos.z > tr.z ? 1 : -1);
      }
    }

    for (var si = 0; si < world.seals.length; si++) {
      var sl = world.seals[si];
      if (!sl.collected && !sl.locked && player.pos.distanceTo(sl.basePos) < 2.2) {
        applySealCollected(sl.id, false);
      }
    }

    for (var ri = 0; ri < world.relics.length; ri++) {
      var rl = world.relics[ri];
      if (!rl.collected && player.pos.distanceTo(rl.basePos) < 1.75) {
        applyRelicCollected(rl.id, false);
      }
    }

    for (var ci = 0; ci < world.checkpoints.length; ci++) {
      var cp = world.checkpoints[ci];
      if (!cp.active && player.pos.distanceTo(cp.pos) < 2.2) {
        applyCheckpoint(cp.id, false);
      }
    }

    // Stone Guardian AI (host-authoritative with deterministic 12 Hz sync)
    var g = world.golem;
    var isAuth = !coop.isCoop() || coop.isHost() || !coop.isConnected();

    if (g.attackState === 'stunned') {
      g.stunTimer -= dt;
      g.coreMat.color.setHex(0x38f2dc);
      g.coreMat.emissive.setHex(0x1cb8a8);
      g.torso.position.y += (0.85 - g.torso.position.y) * Math.min(1, dt * 8);
      g.fistL.position.y = 0.25;
      g.fistR.position.y = 0.25;
      if (g.stunTimer <= 0 && isAuth) g.attackState = 'patrol';
    } else {
      g.coreMat.color.setHex(0xf08c42);
      g.coreMat.emissive.setHex(0xe66a1e);
      g.torso.position.y += (1.25 - g.torso.position.y) * Math.min(1, dt * 6);

      if (isAuth) {
        var distP = Math.hypot(player.pos.x - g.pos.x, player.pos.z - g.pos.z);
        var inArena = Math.abs(player.pos.z - g.center.z) < 18 && player.pos.y > 1.8;

        if (g.attackState === 'patrol') {
          g.patrolAngle += dt * 0.55;
          var tx = g.center.x + Math.cos(g.patrolAngle) * 5.8;
          var tz = g.center.z + Math.sin(g.patrolAngle) * 4.2;
          var dx = tx - g.pos.x, dz = tz - g.pos.z;
          g.pos.x += dx * Math.min(1, dt * 2.2);
          g.pos.z += dz * Math.min(1, dt * 2.2);
          if (Math.hypot(dx, dz) > 0.1) g.group.rotation.y = shortestAngleLerp(g.group.rotation.y, Math.atan2(dx, dz), dt * 4);
          g.stepTimer += dt;
          if (g.stepTimer > 0.95) { g.stepTimer = 0; if (distP < 20) audio.golemStep(); }
          if (inArena && distP < 5.6) { g.attackState = 'windup'; g.attackTimer = 0.85; g.hitDealt = false; }
        } else if (g.attackState === 'windup') {
          g.attackTimer -= dt;
          g.fistL.position.y = 1.65; g.fistR.position.y = 1.65;
          g.slamRing.material.opacity = 0.25 + (1 - g.attackTimer / 0.85) * 0.55;
          g.group.rotation.y = shortestAngleLerp(g.group.rotation.y, Math.atan2(player.pos.x - g.pos.x, player.pos.z - g.pos.z), dt * 6);
          if (g.attackTimer <= 0) {
            g.attackState = 'slam';
            g.attackTimer = 0.55;
            audio.golemSlam();
            if (distP < 14) shakeIntensity = Math.max(shakeIntensity, 0.32);
            spawnBurst(g.pos, 'ember', 16, 6.2);
          }
        } else if (g.attackState === 'slam') {
          g.attackTimer -= dt;
          g.fistL.position.y = 0.18; g.fistR.position.y = 0.18;
          g.slamRing.material.opacity = Math.max(0, g.attackTimer / 0.55);
          if (!g.hitDealt && distP < 5.1 && player.pos.y < 3.5) {
            g.hitDealt = true;
            damagePlayer(1, (player.pos.x - g.pos.x) / Math.max(0.5, distP), (player.pos.z - g.pos.z) / Math.max(0.5, distP));
          }
          if (g.attackTimer <= 0) {
            g.attackState = 'patrol';
            g.fistL.position.y = 0.62; g.fistR.position.y = 0.62;
            g.slamRing.material.opacity = 0;
          }
        }

        golemSyncTimer += dt;
        if (coop.isCoop() && coop.isHost() && coop.isConnected() && golemSyncTimer >= 0.08) {
          golemSyncTimer = 0;
          coop.sendEvent('golem', {
            x: Math.round(g.pos.x * 100) / 100,
            z: Math.round(g.pos.z * 100) / 100,
            r: Math.round(g.group.rotation.y * 100) / 100,
            st: g.attackState
          });
        }
      } else {
        g.slamRing.material.opacity = g.attackState === 'windup' ? 0.5 : g.attackState === 'slam' ? 0.75 : 0;
      }
    }
    g.group.position.copy(g.pos);

    if (world.portal.open && Math.hypot(player.pos.x - world.portal.pos.x, player.pos.z - world.portal.pos.z) < 2.8 && player.pos.y > 1.8) {
      triggerVictory(true);
    }

    if (scan.cooldown > 0) scan.cooldown = Math.max(0, scan.cooldown - dt);
    if (scan.active) {
      scan.timer -= dt;
      barScanFillEl.style.transform = 'scaleX(' + Math.max(0, scan.timer / scan.duration) + ')';
      if (scan.timer <= 0) { scan.active = false; barScanEl.classList.add('hidden'); }
    }

    var br1 = world.bridges[0];
    if (br1 && br1.active && !br1.permanent) {
      barBridgeEl.classList.remove('hidden');
      barBridgeFillEl.style.transform = 'scaleX(' + Math.max(0, br1.timer / br1.maxTimer) + ')';
    } else {
      barBridgeEl.classList.add('hidden');
    }

    var promptMsg = '';
    if (player.ledge) promptMsg = '[Space / W] Climb Ledge';
    else if (findBestGrappleAnchor()) promptMsg = isTouchDevice ? '[ACT] Energy Tether' : '[E] Energy Tether';
    else if (Math.hypot(player.pos.x - world.puzzle.mirrorPos.x, player.pos.z - world.puzzle.mirrorPos.z) < 3.1 && !world.puzzle.mirrorSolved)
      promptMsg = isTouchDevice ? '[ACT] Rotate Solar Mirror' : '[E] Rotate Solar Mirror';
    else if (Math.hypot(player.pos.x - world.puzzle.block.mesh.position.x, player.pos.z - world.puzzle.block.mesh.position.z) < 2.35 && !world.puzzle.plateSolved)
      promptMsg = isTouchDevice ? 'Walk / [ACT] Push Block to Plate' : 'Walk / [E] Push Block onto Plate';
    else if (Math.hypot(player.pos.x - world.crystals[0].pos.x, player.pos.z - world.crystals[0].pos.z) < 12 && !world.bridges[0].active)
      promptMsg = isTouchDevice ? '[DISC] Charge Crystal or Step on Switch' : '[Click / F] Charge Crystal with Solar Disc';

    if (promptMsg) { promptEl.textContent = promptMsg; promptEl.classList.remove('hidden'); }
    else promptEl.classList.add('hidden');
  }

  function updateParticles(dt) {
    for (var i = 0; i < particlePool.length; i++) {
      var pt = particlePool[i];
      if (!pt.active) continue;
      pt.life -= dt;
      if (pt.life <= 0) {
        pt.active = false;
        pt.mesh.visible = false;
      } else {
        pt.vy -= 12 * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.scale.setScalar(0.35 + (pt.life / pt.maxLife) * 0.85);
      }
    }
  }

  // Camera collision check against solid pillars/walls
  function resolveCameraDistance(origin, desiredPos) {
    _v3.subVectors(desiredPos, origin);
    var maxDist = _v3.length();
    if (maxDist < 0.2) return desiredPos;
    var bestFrac = 1.0;
    var steps = 5;
    for (var s = 1; s <= steps; s++) {
      var frac = s / steps;
      var px = origin.x + _v3.x * frac;
      var py = origin.y + _v3.y * frac;
      var pz = origin.z + _v3.z * frac;
      for (var i = 0; i < world.colliders.length; i++) {
        var c = world.colliders[i];
        if (!c.enabled || c.isFloor || c.tag === 'bridge') continue;
        var b = c.box;
        if (px > b.min.x - 0.25 && px < b.max.x + 0.25 &&
            py > b.min.y - 0.25 && py < b.max.y + 0.25 &&
            pz > b.min.z - 0.25 && pz < b.max.z + 0.25) {
          bestFrac = Math.max(0.28, (s - 0.6) / steps);
          break;
        }
      }
      if (bestFrac < 1.0) break;
    }
    desiredPos.set(origin.x + _v3.x * bestFrac, origin.y + _v3.y * bestFrac, origin.z + _v3.z * bestFrac);
    return desiredPos;
  }

  function updateCamera(dt) {
    if (gameState === 'menu') {
      // Dramatic low-angle heroic sweep framing the ruins, god rays, torches & Lyra
      var ang = Math.sin(totalTime * 0.14) * 0.48;
      camera.position.set(Math.sin(ang) * 11.2, 4.4 + Math.sin(totalTime * 0.24) * 0.45, 11.4 + Math.cos(ang) * 4.2);
      camera.lookAt(0, 2.5, -14);
      sunLight.position.set(34, 28, 16);
      sunLight.target.position.set(0, 1, -14);
      return;
    }

    var sx = Math.cos(cam.yaw) * cam.shoulderOffset;
    var sz = -Math.sin(cam.yaw) * cam.shoulderOffset;
    var desiredTarget = _v1.set(player.pos.x + sx, player.pos.y + 1.56, player.pos.z + sz);
    cam.smoothTarget.lerp(desiredTarget, 1 - Math.exp(-10 * dt));

    var horizDist = Math.cos(cam.pitch) * cam.distance;
    var camOffsetY = Math.sin(cam.pitch) * cam.distance;
    var desiredPos = _v2.set(
      cam.smoothTarget.x + Math.sin(cam.yaw) * horizDist,
      cam.smoothTarget.y + camOffsetY,
      cam.smoothTarget.z + Math.cos(cam.yaw) * horizDist
    );

    resolveCameraDistance(cam.smoothTarget, desiredPos);
    cam.currentPos.lerp(desiredPos, 1 - Math.exp(-12 * dt));
    camera.position.copy(cam.currentPos);

    if (shakeIntensity > 0.005) {
      camera.position.x += (Math.random() - 0.5) * shakeIntensity;
      camera.position.y += (Math.random() - 0.5) * shakeIntensity * 0.8;
      shakeIntensity *= Math.exp(-11 * dt);
    } else {
      shakeIntensity = 0;
    }

    camera.lookAt(cam.smoothTarget);

    // Shadow frustum follows player with dramatic raking low sun angle
    sunLight.position.set(player.pos.x + 30, player.pos.y + 24, player.pos.z + 14);
    sunLight.target.position.set(player.pos.x, player.pos.y, player.pos.z - 6);
  }

  // ------------------------------------------------------------------
  // INPUT HANDLERS (PC + MOBILE TOUCH)
  // ------------------------------------------------------------------
  window.addEventListener('keydown', function (e) {
    if (document.activeElement === joinCodeInput) return;
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) !== -1) e.preventDefault();
    if (gameState !== 'playing') return;
    if (e.code === 'Space') triggerJump();
    else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerRoll();
    else if (e.code === 'KeyE') triggerInteract();
    else if (e.code === 'KeyF') triggerSolarDisc();
    else if (e.code === 'KeyQ') triggerScan();
  });

  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  canvas.addEventListener('mousedown', function (e) {
    if (gameState !== 'playing') return;
    audio.unlock();
    if (e.button === 2) {
      cam.rightDrag = true;
      cam.lastMouseX = e.clientX;
      cam.lastMouseY = e.clientY;
    } else if (e.button === 0) {
      // First click locks pointer cleanly WITHOUT wasting a Solar Disc throw!
      if (!isTouchDevice && !cam.pointerLocked) {
        if (canvas.requestPointerLock) {
          try { canvas.requestPointerLock(); } catch (err) {}
        }
        return;
      }
      triggerSolarDisc();
    }
  });

  window.addEventListener('mouseup', function (e) { if (e.button === 2) cam.rightDrag = false; });
  document.addEventListener('pointerlockchange', function () { cam.pointerLocked = document.pointerLockElement === canvas; });

  window.addEventListener('mousemove', function (e) {
    if (gameState !== 'playing') return;
    if (cam.pointerLocked) {
      cam.yaw -= e.movementX * 0.0028;
      cam.pitch = THREE.MathUtils.clamp(cam.pitch + e.movementY * 0.0024, -0.2, 1.05);
    } else if (cam.rightDrag) {
      var dx = e.clientX - cam.lastMouseX;
      var dy = e.clientY - cam.lastMouseY;
      cam.lastMouseX = e.clientX;
      cam.lastMouseY = e.clientY;
      cam.yaw -= dx * 0.0055;
      cam.pitch = THREE.MathUtils.clamp(cam.pitch + dy * 0.0045, -0.2, 1.05);
    }
  });

  var joyBase = document.getElementById('joystick-base');
  var joyKnob = document.getElementById('joystick-knob');
  var camDragZone = document.getElementById('camera-drag-zone');

  joyBase.addEventListener('touchstart', function (e) {
    e.preventDefault();
    audio.unlock();
    var t = e.changedTouches[0];
    var rect = joyBase.getBoundingClientRect();
    touch.joyId = t.identifier;
    touch.joyCenterX = rect.left + rect.width / 2;
    touch.joyCenterY = rect.top + rect.height / 2;
    handleJoyMove(t.clientX, t.clientY);
  }, { passive: false });

  function handleJoyMove(cx, cy) {
    var dx = cx - touch.joyCenterX;
    var dy = cy - touch.joyCenterY;
    var maxR = 40;
    var dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    joyKnob.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
    touch.moveX = dx / maxR;
    touch.moveY = dy / maxR;
  }

  joyBase.addEventListener('touchmove', function (e) {
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touch.joyId) handleJoyMove(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
    }
  }, { passive: false });

  function endJoy(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touch.joyId) {
        touch.joyId = null; touch.moveX = 0; touch.moveY = 0;
        joyKnob.style.transform = 'translate(0px, 0px)';
      }
    }
  }
  joyBase.addEventListener('touchend', endJoy);
  joyBase.addEventListener('touchcancel', endJoy);

  camDragZone.addEventListener('touchstart', function (e) {
    var t = e.changedTouches[0];
    touch.camId = t.identifier;
    touch.camLastX = t.clientX;
    touch.camLastY = t.clientY;
  }, { passive: true });

  camDragZone.addEventListener('touchmove', function (e) {
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.identifier === touch.camId) {
        cam.yaw -= (t.clientX - touch.camLastX) * 0.0065;
        cam.pitch = THREE.MathUtils.clamp(cam.pitch + (t.clientY - touch.camLastY) * 0.005, -0.2, 1.05);
        touch.camLastX = t.clientX;
        touch.camLastY = t.clientY;
      }
    }
  }, { passive: false });

  function endCamDrag(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touch.camId) touch.camId = null;
    }
  }
  camDragZone.addEventListener('touchend', endCamDrag);
  camDragZone.addEventListener('touchcancel', endCamDrag);

  function bindTouchBtn(id, fn) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', function (e) { e.preventDefault(); e.stopPropagation(); el.classList.add('pressed'); fn(); }, { passive: false });
    el.addEventListener('touchend', function () { el.classList.remove('pressed'); });
    el.addEventListener('touchcancel', function () { el.classList.remove('pressed'); });
  }
  bindTouchBtn('touch-jump', triggerJump);
  bindTouchBtn('touch-roll', triggerRoll);
  bindTouchBtn('touch-action', triggerInteract);
  bindTouchBtn('touch-disc', triggerSolarDisc);
  bindTouchBtn('touch-scan', triggerScan);

  // UI Button wiring
  document.getElementById('btn-solo').addEventListener('click', function () { coop.setSolo(); enterGame(); });
  document.getElementById('btn-host').addEventListener('click', function () {
    audio.unlock(); audio.uiClick();
    menuMainView.classList.add('hidden');
    menuHostView.classList.remove('hidden');
    hostRoomCodeEl.textContent = coop.hostRoom() || 'ERR';
  });
  document.getElementById('btn-copy-code').addEventListener('click', function () {
    audio.uiClick();
    coop.copyRoomCode().then(function (ok) { showToast(ok ? 'Room Code Copied!' : 'Code: ' + coop.state.roomCode); });
  });
  document.getElementById('btn-start-host').addEventListener('click', enterGame);
  document.getElementById('btn-host-back').addEventListener('click', function () {
    audio.uiClick(); coop.setSolo();
    menuHostView.classList.add('hidden'); menuMainView.classList.remove('hidden');
  });
  document.getElementById('btn-show-join').addEventListener('click', function () {
    audio.unlock(); audio.uiClick();
    menuMainView.classList.add('hidden'); menuJoinView.classList.remove('hidden');
    joinCodeInput.value = ''; joinStatusEl.textContent = 'Enter the 4-character room code.';
    setTimeout(function () { joinCodeInput.focus(); }, 60);
  });
  document.getElementById('btn-join-connect').addEventListener('click', function () {
    audio.unlock(); audio.uiClick();
    if (!coop.joinRoom(joinCodeInput.value) && coop.state.statusText) joinStatusEl.textContent = coop.state.statusText;
  });
  document.getElementById('btn-join-back').addEventListener('click', function () {
    audio.uiClick(); coop.setSolo();
    menuJoinView.classList.add('hidden'); menuMainView.classList.remove('hidden');
  });
  document.getElementById('btn-controls').addEventListener('click', function () { audio.unlock(); audio.uiClick(); controlsModal.classList.remove('hidden'); });
  document.getElementById('btn-controls-close').addEventListener('click', function () { audio.uiClick(); controlsModal.classList.add('hidden'); });

  function onToggleSound() { audio.toggleMute(); updateSoundLabels(); }
  document.getElementById('btn-sound-menu').addEventListener('click', onToggleSound);
  document.getElementById('btn-sound-hud').addEventListener('click', onToggleSound);
  document.getElementById('btn-pause-menu').addEventListener('click', returnToMenu);
  document.getElementById('btn-go-menu').addEventListener('click', returnToMenu);
  document.getElementById('btn-win-menu').addEventListener('click', returnToMenu);

  document.getElementById('btn-retry').addEventListener('click', function () {
    audio.uiClick(); resetRun(true); gameState = 'playing'; hudEl.classList.remove('hidden');
    if (isTouchDevice) touchControlsEl.classList.remove('hidden');
  });
  document.getElementById('btn-play-again').addEventListener('click', function () {
    audio.uiClick(); resetRun(true); gameState = 'playing'; hudEl.classList.remove('hidden');
    if (isTouchDevice) touchControlsEl.classList.remove('hidden');
  });

  updateSoundLabels();

  window.addEventListener('resize', function () {
    var w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  });

  var lastTime = performance.now();
  var uiSyncAccum = 0;

  function afterDraw(cb) {
    try {
      var gl = renderer.getContext();
      if (gl && gl.fenceSync) {
        var sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        var poll = function () {
          var status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) setTimeout(poll, 5);
          else { if (sync) gl.deleteSync(sync); setTimeout(cb, 80); }
        };
        setTimeout(poll, 5);
        return;
      }
    } catch (e) {}
    setTimeout(cb, 80);
  }

  function tick() {
    var now = performance.now();
    var rawDt = (now - lastTime) * 0.001;
    lastTime = now;
    var dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    totalTime += dt;

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.add('hidden');
    }

    if (hitStopTimer > 0) {
      hitStopTimer -= dt;
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick); else requestAnimationFrame(tick);
      return;
    }

    var scanProgress = scan.active ? 1 - (scan.timer / scan.duration) : 0;
    world.updateWorld(totalTime, dt, scan.active, scan.origin, scanProgress);

    if (gameState === 'playing') {
      elapsedRunTime += dt;
      updatePlayerPhysics(dt);
      updateSolarDisc(dt);
      updateGameplayEntities(dt);

      playerChar.root.position.copy(player.pos);
      playerChar.root.rotation.y = player.rotY;
      playerChar.updateAnim(player.anim, totalTime, dt, Math.hypot(player.vel.x, player.vel.z) / RUN_SPEED, turnBank);
      updateContactShadow(playerChar, player.pos.x, player.pos.y, player.pos.z, playerChar.root.visible);

      if (coop.isConnected()) {
        coop.sendPlayerState({
          x: player.pos.x, y: player.pos.y, z: player.pos.z,
          rotY: player.rotY, anim: player.anim, hp: player.hp,
          seals: player.sealsCollected, relics: player.relicsCollected,
          downed: player.downed, grapple: Boolean(player.grapple),
          gx: player.grapple ? player.grapple.anchor.pos.x : 0,
          gy: player.grapple ? player.grapple.anchor.pos.y : 0,
          gz: player.grapple ? player.grapple.anchor.pos.z : 0
        });
        coop.updatePartnerInterpolation(dt);
        var p = coop.getPartner();
        if (p.present) {
          partnerChar.root.visible = true;
          partnerChar.root.position.set(p.x, p.y, p.z);
          partnerChar.root.rotation.y = p.rotY;
          partnerChar.updateAnim(p.anim || 'idle', totalTime, dt, 1, 0);
          updateContactShadow(partnerChar, p.x, p.y, p.z, true);
          if (p.grapple) {
            _v1.set(p.x, p.y + 1.55, p.z);
            _v2.set(p.gx, p.gy, p.gz);
            setTetherVisual(partnerTether, _v1, _v2);
          } else partnerTether.visible = false;
        } else {
          partnerChar.root.visible = false;
          if (partnerChar.contactShadow) partnerChar.contactShadow.visible = false;
          partnerTether.visible = false;
        }
      }

      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.25) { uiSyncAccum = 0; updateStatsUI(); }
    } else {
      playerChar.root.position.copy(SPAWN_POS);
      playerChar.root.rotation.y = Math.PI;
      playerChar.updateAnim('idle', totalTime, dt, 0, 0);
      updateContactShadow(playerChar, SPAWN_POS.x, SPAWN_POS.y, SPAWN_POS.z, true);
    }

    updateParticles(dt);
    updateCamera(dt);
    renderer.render(scene, camera);

    if (isSoftwareGl) afterDraw(tick);
    else requestAnimationFrame(tick);
  }

  window.SOLARIS.game = {
    resetRun: resetRun,
    returnToMenu: returnToMenu,
    getState: function () { return gameState; }
  };

  playerChar.root.position.copy(SPAWN_POS);
  playerChar.root.rotation.y = Math.PI;
  tick();
})();
