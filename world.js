(function () {
  window.SOLARIS = window.SOLARIS || {};

  function buildWorld(scene, textures, isSoftwareGl) {
    var colliders = [];
    var movingPlatforms = [];
    var traps = [];
    var bridges = [];
    var crystals = [];
    var switches = [];
    var grappleAnchors = [];
    var seals = [];
    var relics = [];
    var checkpoints = [];
    var torches = [];
    var scannables = [];
    var floatingCrystals = [];
    var swayingItems = [];
    var embers = [];
    var godRays = [];

    // Shared Base PBR Materials (true normalMap + roughnessMap)
    var matStone = new THREE.MeshStandardMaterial({
      map: textures.stone.map,
      normalMap: textures.stone.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: textures.stone.roughnessMap,
      roughness: 0.92,
      metalness: 0.04
    });
    var matTileBase = new THREE.MeshStandardMaterial({
      map: textures.tile.map,
      normalMap: textures.tile.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: textures.tile.roughnessMap,
      roughness: 0.88,
      metalness: 0.06
    });
    var matDarkStone = new THREE.MeshStandardMaterial({
      map: textures.darkStone.map,
      normalMap: textures.darkStone.normalMap,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: textures.darkStone.roughnessMap,
      roughness: 0.86,
      metalness: 0.08
    });
    var matCliff = new THREE.MeshStandardMaterial({
      map: textures.cliff.map,
      normalMap: textures.cliff.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: textures.cliff.roughnessMap,
      roughness: 0.88,
      metalness: 0.05
    });
    var matObsidian = new THREE.MeshPhysicalMaterial({
      map: textures.obsidian.map,
      normalMap: textures.obsidian.normalMap,
      roughnessMap: textures.obsidian.roughnessMap,
      roughness: 0.34,
      metalness: 0.42,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16
    });
    var matMoss = new THREE.MeshStandardMaterial({
      map: textures.mossMap,
      roughness: 0.96,
      metalness: 0.02
    });
    var matGold = new THREE.MeshStandardMaterial({
      map: textures.goldMap,
      roughness: 0.28,
      metalness: 0.88
    });
    var matGoldEmissive = new THREE.MeshStandardMaterial({
      color: 0xe6b450,
      emissive: 0xd98a1e,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.84
    });
    var matJade = new THREE.MeshPhysicalMaterial({
      map: textures.jadeMap,
      color: 0x38dfd0,
      emissive: 0x10786e,
      emissiveIntensity: 0.55,
      roughness: 0.14,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    });
    var matJadeTrim = new THREE.MeshStandardMaterial({
      color: 0x4ee6d4,
      emissive: 0x159c8f,
      emissiveIntensity: 0.65,
      roughness: 0.24,
      metalness: 0.2
    });
    var matWood = new THREE.MeshStandardMaterial({
      map: textures.woodMap,
      roughness: 0.92,
      metalness: 0.03
    });
    var matFoliage = new THREE.MeshStandardMaterial({
      color: 0x264428,
      roughness: 0.92,
      metalness: 0.02
    });
    var matFoliageLight = new THREE.MeshStandardMaterial({
      color: 0x3c5f34,
      roughness: 0.9,
      metalness: 0.02
    });
    var matVase = new THREE.MeshStandardMaterial({
      color: 0x8f5638,
      roughness: 0.72,
      metalness: 0.06
    });

    // Cached world-space repeated materials so tiles never stretch!
    var tiledMatCache = {};
    function getScaledStoneMat(kind, w, h, d) {
      var u = Math.max(1, Math.round(Math.max(w, d) / 4.0));
      var v = Math.max(1, Math.round(Math.min(w, d) > 2.2 ? Math.min(w, d) / 4.0 : h / 3.0));
      var key = kind + '_' + u + '_' + v;
      if (tiledMatCache[key]) return tiledMatCache[key];

      var srcSet = kind === 'tile' ? textures.tile : kind === 'dark' ? textures.darkStone : textures.stone;
      var mat = new THREE.MeshStandardMaterial({
        map: textures.cloneRepeat(srcSet.map, u, v),
        normalMap: textures.cloneRepeat(srcSet.normalMap, u, v),
        normalScale: new THREE.Vector2(1.05, 1.05),
        roughnessMap: textures.cloneRepeat(srcSet.roughnessMap, u, v),
        roughness: kind === 'tile' ? 0.88 : 0.92,
        metalness: 0.05
      });
      tiledMatCache[key] = mat;
      return mat;
    }

    // Isolated scannable registration (never mutates shared materials + preserves live state color!)
    function registerScannable(mesh, colorHex, getRestoreFn) {
      if (!mesh || !mesh.material) return;
      mesh.material = mesh.material.clone();
      scannables.push({
        mesh: mesh,
        baseEmissive: mesh.material.emissive ? mesh.material.emissive.getHex() : 0x000000,
        baseIntensity: mesh.material.emissiveIntensity || 0,
        scanColor: colorHex || 0x38f2dc,
        getRestore: getRestoreFn || null
      });
    }

    function addBox(x, y, z, w, h, d, matOrKind, opts) {
      opts = opts || {};
      var mat = matOrKind;
      if (typeof matOrKind === 'string') {
        mat = getScaledStoneMat(matOrKind, w, h, d);
      }
      var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = opts.castShadow !== false;
      mesh.receiveShadow = opts.receiveShadow !== false;
      scene.add(mesh);

      var collider = {
        box: new THREE.Box3().setFromObject(mesh),
        mesh: mesh,
        enabled: opts.enabled !== false,
        ledgeable: Boolean(opts.ledgeable),
        isFloor: Boolean(opts.isFloor),
        tag: opts.tag || 'solid',
        dx: 0,
        dy: 0,
        dz: 0
      };
      if (opts.noCollide !== true) {
        colliders.push(collider);
      }

      if (opts.ledgeTrim) {
        var sides = Array.isArray(opts.ledgeTrim) ? opts.ledgeTrim : ['front', 'back'];
        var topY = h / 2 + 0.015;
        if (sides.indexOf('front') !== -1) {
          var tf = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.08, 0.14), matJadeTrim);
          tf.position.set(0, topY - 0.03, d / 2 - 0.06);
          mesh.add(tf);
        }
        if (sides.indexOf('back') !== -1) {
          var tb = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.08, 0.14), matJadeTrim);
          tb.position.set(0, topY - 0.03, -d / 2 + 0.06);
          mesh.add(tb);
        }
      }

      return collider;
    }

    function addCliffFoundation(x, yTop, z, radiusTop, depth) {
      var cliff = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusTop * 0.34, depth, 9), matCliff);
      cliff.position.set(x, yTop - depth * 0.5, z);
      cliff.rotation.y = (x + z) * 0.37;
      cliff.receiveShadow = true;
      scene.add(cliff);

      // Jagged mossy rock buttresses wrapping the foundation
      for (var i = 0; i < 4; i++) {
        var ang = (i / 4) * Math.PI * 2 + 0.4;
        var buttress = new THREE.Mesh(new THREE.DodecahedronGeometry(radiusTop * 0.36, 0), matCliff);
        buttress.scale.set(1.15, 1.85, 0.9);
        buttress.position.set(
          x + Math.cos(ang) * radiusTop * 0.72,
          yTop - 3.6 - (i % 2) * 1.4,
          z + Math.sin(ang) * radiusTop * 0.72
        );
        buttress.rotation.set(i * 0.3, ang, 0.15);
        scene.add(buttress);
      }
    }

    // Slanted Volumetric Sunbeam ("God Ray") shaft
    function addGodRay(x, yTop, z, radiusBottom, height, tiltX, tiltZ) {
      var geo = new THREE.CylinderGeometry(radiusBottom * 0.25, radiusBottom, height, 14, 1, true);
      var mat = new THREE.MeshBasicMaterial({
        color: 0xffd28a,
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      var ray = new THREE.Mesh(geo, mat);
      ray.position.set(x, yTop - height * 0.42, z);
      ray.rotation.set(tiltX || -0.18, 0, tiltZ || -0.34);
      scene.add(ray);
      godRays.push({ mesh: ray, baseOp: 0.085, phase: (x + z) * 0.12 });
    }

    function addHangingVines(x, yTop, z, count, spread) {
      for (var v = 0; v < count; v++) {
        var h = 2.0 + ((v * 17) % 10) * 0.22;
        var vine = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.018, h, 5), v % 2 === 0 ? matFoliage : matFoliageLight);
        vine.position.set(x + (v - (count - 1) * 0.5) * (spread / Math.max(1, count)), yTop - h * 0.5, z);
        scene.add(vine);
        swayingItems.push({ obj: vine, baseRotZ: 0, phase: v * 0.9 + x, amp: 0.055 });
      }
    }

    function addPillar(x, yBase, z, height, radius, broken) {
      var g = new THREE.Group();
      g.position.set(x, yBase, z);
      var base = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.5, 0.5, radius * 2.5), matDarkStone);
      base.position.y = 0.25;
      base.castShadow = true; base.receiveShadow = true;
      g.add(base);

      var shaftH = broken ? height * 0.6 : height - 0.95;
      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.86, radius, shaftH, 12), matStone);
      shaft.position.y = 0.5 + shaftH / 2;
      shaft.castShadow = true; shaft.receiveShadow = true;
      g.add(shaft);

      // Tarnished bronze relief band
      var band = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.02, radius * 1.02, 0.18, 12), matGold);
      band.position.y = 0.5 + Math.min(shaftH * 0.72, 2.2);
      g.add(band);

      // Moss patch hugging the base
      var mossBase = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.15, radius * 1.25, 0.22, 8), matMoss);
      mossBase.position.y = 0.54;
      g.add(mossBase);

      if (!broken) {
        var cap = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.6, 0.48, radius * 2.6), matStone);
        cap.position.y = height - 0.24;
        cap.castShadow = true; cap.receiveShadow = true;
        g.add(cap);
      } else {
        var jag = new THREE.Mesh(new THREE.DodecahedronGeometry(radius * 0.72, 0), matStone);
        jag.scale.set(1.1, 0.58, 1.0);
        jag.position.y = 0.5 + shaftH;
        g.add(jag);
      }
      scene.add(g);

      var colBox = new THREE.Box3(
        new THREE.Vector3(x - radius * 1.08, yBase, z - radius * 1.08),
        new THREE.Vector3(x + radius * 1.08, yBase + (broken ? shaftH + 0.5 : height), z + radius * 1.08)
      );
      colliders.push({ box: colBox, enabled: true, ledgeable: false, tag: 'pillar', dx: 0, dy: 0, dz: 0 });
    }

    function addArchway(x, yBase, z, span, height, broken) {
      addPillar(x - span / 2, yBase, z, height, 0.65, false);
      addPillar(x + span / 2, yBase, z, height, 0.65, false);

      var g = new THREE.Group();
      g.position.set(x, yBase + height, z);
      var lintel = new THREE.Mesh(new THREE.BoxGeometry(span + 2.6, 1.05, 1.75), matStone);
      lintel.castShadow = true; lintel.receiveShadow = true;
      if (broken) {
        lintel.scale.set(0.66, 1, 1);
        lintel.position.x = -span * 0.16;
        lintel.rotation.z = -0.055;
      }
      g.add(lintel);

      var goldTrim = new THREE.Mesh(new THREE.BoxGeometry(broken ? span * 0.58 : span + 1.8, 0.18, 1.84), matGold);
      goldTrim.position.y = -0.32;
      if (broken) goldTrim.position.x = -span * 0.16;
      g.add(goldTrim);

      // Overgrown moss cap across top of arch
      var mossTop = new THREE.Mesh(new THREE.BoxGeometry(broken ? span * 0.5 : span * 0.88, 0.18, 1.45), matMoss);
      mossTop.position.y = 0.58;
      if (broken) mossTop.position.x = -span * 0.16;
      g.add(mossTop);

      scene.add(g);
      addHangingVines(x, yBase + height - 0.52, z + 0.78, 5, span * 0.72);
    }

    function addBalustrade(x, yBase, z, length, axis) {
      var w = axis === 'z' ? 0.58 : length;
      var d = axis === 'z' ? length : 0.58;
      addBox(x, yBase + 0.55, z, w, 1.1, d, 'stone', { tag: 'wall' });
      var cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.16, d + 0.2), matDarkStone);
      cap.position.set(x, yBase + 1.16, z);
      cap.receiveShadow = true;
      scene.add(cap);
    }

    function addTorch(x, yBase, z, withLight) {
      var g = new THREE.Group();
      g.position.set(x, yBase, z);

      var stand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 1.0, 8), matDarkStone);
      stand.position.y = 0.5;
      stand.castShadow = true;
      g.add(stand);

      var bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.22, 0.34, 8), matGold);
      bowl.position.y = 1.08;
      bowl.castShadow = true;
      g.add(bowl);

      var flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 7), new THREE.MeshBasicMaterial({ color: 0xff8a24 }));
      flame.position.y = 1.48;
      g.add(flame);

      var innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 6), new THREE.MeshBasicMaterial({ color: 0xffe080 }));
      innerFlame.position.y = 1.4;
      g.add(innerFlame);

      var halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: textures.glowAmber,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      halo.scale.set(2.6, 2.6, 1);
      halo.position.y = 1.5;
      g.add(halo);

      var light = null;
      if (withLight) {
        light = new THREE.PointLight(0xff8a2b, 3.8, 16, 1.45);
        light.position.set(0, 2.0, 0);
        g.add(light);
      }

      scene.add(g);
      torches.push({ flame: flame, inner: innerFlame, halo: halo, light: light, phase: Math.random() * Math.PI * 2 });

      // Rising ember particles for this torch
      if (!isSoftwareGl || withLight) {
        var emberGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06);
        var emberMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.9 });
        for (var e = 0; e < 3; e++) {
          var em = new THREE.Mesh(emberGeo, emberMat);
          em.position.set(x, yBase + 1.5 + e * 0.6, z);
          scene.add(em);
          embers.push({
            mesh: em,
            originX: x,
            originY: yBase + 1.5,
            originZ: z,
            progress: e / 3,
            speed: 0.45 + Math.random() * 0.35,
            drift: Math.random() * Math.PI * 2
          });
        }
      }
    }

    function addTree(x, yBase, z, scale) {
      scale = scale || 1;
      var g = new THREE.Group();
      g.position.set(x, yBase, z);
      g.scale.setScalar(scale);

      var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 2.1, 8), matWood);
      trunk.position.y = 1.05;
      trunk.castShadow = true;
      g.add(trunk);

      var tiers = [
        { r: 1.35, h: 2.0, y: 2.35, mat: matFoliage },
        { r: 1.0, h: 1.75, y: 3.45, mat: matFoliageLight },
        { r: 0.66, h: 1.45, y: 4.5, mat: matFoliage }
      ];
      for (var i = 0; i < tiers.length; i++) {
        var c = new THREE.Mesh(new THREE.ConeGeometry(tiers[i].r, tiers[i].h, 8), tiers[i].mat);
        c.position.y = tiers[i].y;
        c.castShadow = true; c.receiveShadow = true;
        g.add(c);
      }
      scene.add(g);
      swayingItems.push({ obj: g, baseRotZ: 0, phase: x * 0.4 + z * 0.2, amp: 0.022 });
    }

    function addBush(x, yBase, z, scale) {
      scale = scale || 1;
      var g = new THREE.Group();
      g.position.set(x, yBase, z);
      for (var i = 0; i < 4; i++) {
        var b = new THREE.Mesh(new THREE.DodecahedronGeometry((0.40 + (i % 2) * 0.14) * scale, 0), i % 2 === 0 ? matFoliageLight : matMoss);
        b.position.set((i - 1.5) * 0.28 * scale, 0.24 * scale, (i % 2 ? 0.18 : -0.14) * scale);
        b.scale.set(1.15, 0.72, 1.0);
        b.castShadow = true;
        g.add(b);
      }
      scene.add(g);
      swayingItems.push({ obj: g, baseRotZ: 0, phase: z * 0.5, amp: 0.03 });
    }

    function addVase(x, yBase, z, scale) {
      scale = scale || 1;
      var pts = [
        new THREE.Vector2(0.14, 0),
        new THREE.Vector2(0.28, 0.24),
        new THREE.Vector2(0.24, 0.56),
        new THREE.Vector2(0.13, 0.74),
        new THREE.Vector2(0.18, 0.84)
      ];
      var m = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), matVase);
      m.position.set(x, yBase, z);
      m.scale.setScalar(scale);
      m.castShadow = true; m.receiveShadow = true;
      scene.add(m);
    }

    function addCrate(x, yBase, z, s) {
      s = s || 0.9;
      var mesh = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.82, s), matWood);
      mesh.position.set(x, yBase + s * 0.41, z);
      mesh.rotation.y = 0.28;
      mesh.castShadow = true; mesh.receiveShadow = true;
      scene.add(mesh);
    }

    function addRock(x, yBase, z, scale) {
      var m = new THREE.Mesh(new THREE.DodecahedronGeometry(scale || 0.55, 1), matCliff);
      m.position.set(x, yBase + (scale || 0.55) * 0.42, z);
      m.rotation.set(Math.random() * 2, Math.random() * 2, 0);
      m.scale.set(1.25, 0.68, 1.0);
      m.castShadow = true; m.receiveShadow = true;
      scene.add(m);
    }

    function addRelic(id, x, y, z) {
      var g = new THREE.Group();
      g.position.set(x, y, z);
      var outer = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 18), matGoldEmissive.clone());
      g.add(outer);
      var core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), matGoldEmissive.clone());
      g.add(core);
      var halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: textures.glowGold,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      halo.scale.set(1.3, 1.3, 1);
      g.add(halo);
      scene.add(g);
      relics.push({ id: id, group: g, basePos: new THREE.Vector3(x, y, z), collected: false });
      registerScannable(outer, 0xffd56a);
    }

    function addSeal(id, x, y, z, locked) {
      var g = new THREE.Group();
      g.position.set(x, y, z);

      var gemMat = new THREE.MeshPhysicalMaterial({
        color: 0x16222c,
        emissive: 0x20ccb8,
        emissiveIntensity: 0.9,
        roughness: 0.12,
        metalness: 0.52,
        clearcoat: 1.0
      });
      var gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), gemMat);
      gem.scale.set(0.85, 1.35, 0.85);
      gem.castShadow = true;
      g.add(gem);

      var ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.055, 8, 28), matGoldEmissive.clone());
      g.add(ring1);
      var ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.038, 6, 28), matJadeTrim.clone());
      ring2.rotation.x = Math.PI / 2;
      g.add(ring2);

      var beamMat = new THREE.MeshBasicMaterial({
        color: 0x45f0da,
        transparent: true,
        opacity: locked ? 0.05 : 0.2,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.65, 36, 12, 1, true), beamMat);
      beam.position.y = 17;
      g.add(beam);

      var cage = null;
      if (locked) {
        cage = new THREE.Group();
        var cageMat = new THREE.MeshStandardMaterial({
          color: 0xf0a642,
          emissive: 0xc97318,
          emissiveIntensity: 0.65,
          transparent: true,
          opacity: 0.55,
          roughness: 0.2
        });
        for (var i = 0; i < 3; i++) {
          var cr = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.06, 6, 24), cageMat);
          cr.rotation.y = (i * Math.PI) / 3;
          cr.rotation.x = 0.55;
          cage.add(cr);
        }
        g.add(cage);
      }

      var halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: textures.glowJade,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      halo.scale.set(2.9, 2.9, 1);
      g.add(halo);

      scene.add(g);
      var sealObj = {
        id: id,
        group: g,
        gem: gem,
        ring1: ring1,
        ring2: ring2,
        beam: beam,
        cage: cage,
        halo: halo,
        basePos: new THREE.Vector3(x, y, z),
        collected: false,
        locked: Boolean(locked)
      };
      seals.push(sealObj);
      registerScannable(gem, 0x38f2dc);
      return sealObj;
    }

    function addCheckpoint(id, x, yBase, z, loreText) {
      var g = new THREE.Group();
      g.position.set(x, yBase, z);

      var plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.15, 0.36, 8), matDarkStone);
      plinth.position.y = 0.18;
      plinth.receiveShadow = true;
      g.add(plinth);

      var dialMat = new THREE.MeshStandardMaterial({
        color: 0xc99a44,
        emissive: 0x362810,
        emissiveIntensity: 0.28,
        roughness: 0.3,
        metalness: 0.86
      });
      var dial = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.07, 8, 24), dialMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.y = 0.38;
      g.add(dial);

      var obeliskMat = new THREE.MeshStandardMaterial({
        color: 0x34444f,
        emissive: 0x164a46,
        emissiveIntensity: 0.22,
        roughness: 0.24,
        metalness: 0.32
      });
      var obelisk = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), obeliskMat);
      obelisk.scale.set(0.8, 1.8, 0.8);
      obelisk.position.y = 1.25;
      g.add(obelisk);

      scene.add(g);
      var cp = {
        id: id,
        group: g,
        pos: new THREE.Vector3(x, yBase + 0.1, z),
        obelisk: obelisk,
        dial: dial,
        active: false,
        lore: loreText || ''
      };
      checkpoints.push(cp);
      registerScannable(obelisk, 0x38f2dc, function () {
        return cp.active ? { color: 0x38f2dc, intensity: 1.3 } : { color: 0x164a46, intensity: 0.22 };
      });
      return cp;
    }

    function addLightBridge(id, x, yTop, z, w, d, permanentWhenOpen) {
      var h = 0.45;
      var mat = new THREE.MeshPhysicalMaterial({
        map: textures.jadeMap,
        color: 0x40e8d6,
        emissive: 0x149e90,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.14,
        roughness: 0.12,
        metalness: 0.15,
        clearcoat: 1.0,
        depthWrite: false
      });
      var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, yTop - h / 2, z);
      scene.add(mesh);

      var railMat = new THREE.MeshBasicMaterial({ color: 0x9cfdf2, transparent: true, opacity: 0.12 });
      var railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, d), railMat);
      railL.position.set(-w / 2 + 0.08, h / 2 + 0.04, 0);
      mesh.add(railL);
      var railR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, d), railMat);
      railR.position.set(w / 2 - 0.08, h / 2 + 0.04, 0);
      mesh.add(railR);

      var collider = {
        box: new THREE.Box3().setFromObject(mesh),
        mesh: mesh,
        enabled: false,
        ledgeable: false,
        isFloor: true,
        tag: 'bridge',
        dx: 0, dy: 0, dz: 0
      };
      colliders.push(collider);

      var b = {
        id: id,
        mesh: mesh,
        mat: mat,
        railMat: railMat,
        collider: collider,
        timer: 0,
        maxTimer: 15,
        active: false,
        permanent: false,
        permanentWhenOpen: Boolean(permanentWhenOpen)
      };
      bridges.push(b);
      return b;
    }

    function addResonatorCrystal(id, x, y, z, bridgeId) {
      var g = new THREE.Group();
      g.position.set(x, y, z);
      var base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.9, 6), matDarkStone);
      base.position.y = -0.8;
      g.add(base);

      var mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), matJade.clone());
      mesh.scale.set(0.82, 1.35, 0.82);
      g.add(mesh);

      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.04, 6, 20), matGold);
      ring.rotation.x = Math.PI / 2;
      g.add(ring);

      scene.add(g);
      var cObj = {
        id: id,
        bridgeId: bridgeId,
        group: g,
        mesh: mesh,
        ring: ring,
        pos: new THREE.Vector3(x, y, z),
        hitRadius: 1.55,
        chargeGlow: 0
      };
      crystals.push(cObj);
      registerScannable(mesh, 0x4ef5e2);
      return cObj;
    }

    function addFloorSwitch(id, x, yBase, z, bridgeId) {
      var g = new THREE.Group();
      g.position.set(x, yBase, z);
      var rim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.16, 8), matDarkStone);
      rim.position.y = 0.08;
      g.add(rim);

      var padMat = new THREE.MeshStandardMaterial({
        color: 0xd9a848,
        emissive: 0x705118,
        emissiveIntensity: 0.4,
        roughness: 0.3,
        metalness: 0.72
      });
      var pad = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 8), padMat);
      pad.position.y = 0.14;
      g.add(pad);

      scene.add(g);
      var sw = { id: id, bridgeId: bridgeId, pos: new THREE.Vector3(x, yBase, z), pad: pad, cooldown: 0, activeGlow: 0 };
      switches.push(sw);
      registerScannable(pad, 0xffd066);
      return sw;
    }

    function addGrappleAnchor(id, x, y, z) {
      var g = new THREE.Group();
      g.position.set(x, y, z);

      var orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 1), new THREE.MeshStandardMaterial({
        color: 0x62fff0,
        emissive: 0x20d6c4,
        emissiveIntensity: 1.2,
        roughness: 0.12,
        metalness: 0.3
      }));
      g.add(orb);

      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.06, 8, 24), matGoldEmissive.clone());
      g.add(ring);

      var halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: textures.glowJade,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      halo.scale.set(2.8, 2.8, 1);
      g.add(halo);

      var beam = new THREE.Mesh(new THREE.BoxGeometry(11, 0.85, 1.05), matStone);
      beam.position.y = 1.6;
      g.add(beam);
      var strutL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 9.2, 0.95), matStone);
      strutL.position.set(-5.0, -2.5, 0);
      g.add(strutL);
      var strutR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 9.2, 0.95), matStone);
      strutR.position.set(5.0, -2.5, 0);
      g.add(strutR);
      var hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 6), matGold);
      hanger.position.y = 0.95;
      g.add(hanger);

      scene.add(g);
      var anchor = { id: id, pos: new THREE.Vector3(x, y, z), orb: orb, ring: ring, range: 11.4 };
      grappleAnchors.push(anchor);
      registerScannable(orb, 0x56fff0);
      return anchor;
    }

    // ------------------------------------------------------------------
    // MOODY SKY, VALLEY CLOUD SEA, CANYON SPIRES & DUST MOTES
    // ------------------------------------------------------------------
    var skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(290, 24, 16),
      new THREE.MeshBasicMaterial({ map: textures.skyMap, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    // Low dramatic golden-hour sun piercing misty clouds
    var sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(11, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe4aa, fog: false })
    );
    sunOrb.position.set(92, 54, -172);
    scene.add(sunOrb);

    var sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: textures.glowGold,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending
    }));
    sunHalo.scale.set(64, 64, 1);
    sunHalo.position.copy(sunOrb.position);
    scene.add(sunHalo);

    // Thick valley mist sea below ruins
    var cloudFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(580, 580),
      new THREE.MeshBasicMaterial({ color: 0x5d727f, transparent: true, opacity: 0.9 })
    );
    cloudFloor.rotation.x = -Math.PI / 2;
    cloudFloor.position.set(0, -19.5, -75);
    scene.add(cloudFloor);

    var cloudCount = isSoftwareGl ? 56 : 86;
    var cloudPuffMat = new THREE.MeshBasicMaterial({
      map: textures.cloudMap,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    var cloudGroup = new THREE.Group();
    for (var ci = 0; ci < cloudCount; ci++) {
      var sp = new THREE.Sprite(cloudPuffMat);
      var ang = (ci / cloudCount) * Math.PI * 2 + (ci % 5) * 0.28;
      var dist = 24 + ((ci * 37) % 135);
      sp.position.set(Math.cos(ang) * dist, -10.5 - (ci % 6) * 2.2, -75 + Math.sin(ang) * dist * 1.15);
      var sc = 26 + (ci % 4) * 11;
      sp.scale.set(sc, sc * 0.4, 1);
      cloudGroup.add(sp);
    }
    scene.add(cloudGroup);

    // Towering dramatic dark basalt canyon spires & distant peaks framing the ruins
    var matPeak = new THREE.MeshStandardMaterial({ color: 0x3a474f, roughness: 0.94, metalness: 0.04 });
    var peakSnowMat = new THREE.MeshStandardMaterial({ color: 0xadb8bf, roughness: 0.9, metalness: 0.02 });
    for (var pk = 0; pk < 20; pk++) {
      var pAng = (pk / 20) * Math.PI * 2;
      var pDist = 72 + (pk % 3) * 34;
      var pH = 48 + (pk % 4) * 20;
      var pR = 18 + (pk % 3) * 10;
      var peak = new THREE.Mesh(new THREE.ConeGeometry(pR, pH, 6), matPeak);
      peak.position.set(Math.cos(pAng) * pDist, pH * 0.44 - 24, -75 + Math.sin(pAng) * (pDist * 1.25));
      peak.rotation.y = pk * 1.1;
      scene.add(peak);

      if (pH > 62) {
        var cap = new THREE.Mesh(new THREE.ConeGeometry(pR * 0.34, pH * 0.32, 6), peakSnowMat);
        cap.position.y = pH * 0.34;
        peak.add(cap);
      }
    }

    // Soft glowing floating dust motes (circular texture, never square!)
    var moteCount = isSoftwareGl ? 80 : 160;
    var motePos = new Float32Array(moteCount * 3);
    for (var mp = 0; mp < moteCount; mp++) {
      motePos[mp * 3] = (Math.random() - 0.5) * 42;
      motePos[mp * 3 + 1] = 0.6 + Math.random() * 11;
      motePos[mp * 3 + 2] = 6 - Math.random() * 158;
    }
    var moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    var moteMat = new THREE.PointsMaterial({
      map: textures.glowGold,
      color: 0xffe4a0,
      size: 0.28,
      transparent: true,
      opacity: 0.62,
      alphaTest: 0.02,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // ------------------------------------------------------------------
    // ZONE 1: ENTRY TERRACE (z = 8 to -42.8)
    // ------------------------------------------------------------------
    addBox(0, -1.5, 0, 16, 3.0, 16, 'tile', { isFloor: true, ledgeable: true, ledgeTrim: ['back'] });
    addCliffFoundation(0, -3.0, 0, 8.8, 18);

    // Flanking mossy cliff buttresses giving grounded expedition canyon feel
    addRock(-9.5, -1.0, -3.0, 3.4);
    addRock(9.6, -1.2, -1.5, 3.8);
    addTree(-9.2, 0.8, -3.5, 1.35);
    addTree(9.2, 0.5, -2.2, 1.25);

    var inlay = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.75, 32), matGold);
    inlay.rotation.x = -Math.PI / 2;
    inlay.position.set(0, 0.025, 0.5);
    scene.add(inlay);
    var inlayInner = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 24), matJadeTrim);
    inlayInner.rotation.x = -Math.PI / 2;
    inlayInner.position.set(0, 0.025, 0.5);
    scene.add(inlayInner);

    addPillar(-6.5, 0, 5.5, 6.8, 0.58, false);
    addPillar(6.5, 0, 5.5, 6.8, 0.58, false);
    addPillar(-6.5, 0, -5.5, 6.8, 0.58, true);
    addPillar(6.5, 0, -5.5, 6.8, 0.58, false);
    addArchway(0, 0, -7.2, 8.8, 6.0, false);
    addGodRay(0.5, 14, -3.5, 4.2, 18, -0.15, -0.32);

    addBalustrade(-7.7, 0, 0, 14, 'z');
    addBalustrade(7.7, 0, 0, 14, 'z');
    addBalustrade(0, 0, 7.7, 15.4, 'x');

    addTorch(-3.6, 0, 5.6, true);
    addTorch(3.6, 0, 5.6, true);
    addTorch(-3.6, 0, -5.8, false);
    addTorch(3.6, 0, -5.8, false);

    addTree(-6.2, 0, 0.2, 1.0);
    addTree(6.2, 0, 1.2, 1.08);
    addBush(-5.8, 0, -3.5, 0.95);
    addBush(5.9, 0, -3.8, 0.88);
    addVase(-4.8, 0, 4.4, 1.1);
    addVase(5.0, 0, 4.6, 0.95);
    addCrate(5.6, 0, 2.8, 0.85);
    addRock(5.8, 0, -1.2, 0.55);

    // Grand Staircase (6 steps y=0 to y=2.1)
    for (var s = 0; s < 6; s++) {
      var stepTop = (s + 1) * 0.35;
      var stepZ = -8.5 - s * 1.0;
      addBox(0, stepTop / 2 - 0.6, stepZ, 8.0, stepTop + 1.2, 1.05, 'stone', { isFloor: true, tag: 'stairs' });
    }
    addBox(-4.35, 1.2, -11.0, 0.7, 2.8, 6.2, 'dark', { tag: 'wall' });
    addBox(4.35, 1.2, -11.0, 0.7, 2.8, 6.2, 'dark', { tag: 'wall' });

    // Upper Entry Landing (top y = 2.1)
    addBox(0, 1.3, -17.5, 12, 1.6, 7.0, 'tile', { isFloor: true, ledgeable: true, ledgeTrim: ['back'] });
    addCliffFoundation(0, 0.5, -17.5, 6.5, 18);
    addPillar(-5.0, 2.1, -17.5, 5.4, 0.5, true);
    addPillar(5.0, 2.1, -17.5, 5.4, 0.5, false);
    addTorch(-4.2, 2.1, -20.2, false);
    addTorch(4.2, 2.1, -20.2, false);
    addBush(-5.1, 2.1, -15.4, 0.85);

    // Chasm Jump 1 -> Stepping Pillar Island
    addBox(0, 1.3, -27.0, 6.0, 1.6, 5.2, 'stone', { isFloor: true, ledgeable: true, ledgeTrim: ['front', 'back'] });
    addCliffFoundation(0, 0.5, -27.0, 3.6, 18);
    addBush(-2.1, 2.1, -27.0, 0.68);
    addHangingVines(-2.9, 2.0, -27.0, 3, 2.8);

    // Chasm Jump 2 -> Seal Terrace
    addBox(0, 1.6, -38.0, 14, 1.6, 9.6, 'tile', { isFloor: true, ledgeable: true, ledgeTrim: ['front', 'back'] });
    addCliffFoundation(0, 0.8, -38.0, 7.6, 19);
    addPillar(-5.6, 2.4, -38.0, 5.8, 0.52, false);
    addPillar(5.6, 2.4, -38.0, 5.8, 0.52, true);
    addTorch(-4.4, 2.4, -34.2, true);
    addTorch(4.4, 2.4, -41.6, false);
    addTree(-5.8, 2.4, -40.8, 0.9);
    addVase(5.5, 2.4, -34.5, 1.0);
    addGodRay(0, 16, -38.0, 3.8, 17, -0.1, -0.25);

    addSeal('seal1', 0, 4.0, -38.0, false);
    addCheckpoint('cp1', 4.6, 2.4, -38.0, 'First Seal: The Solaris astronomers raised this sanctuary above the storm line.');
    addRelic('r1', -5.4, 1.15, -1.6);
    addRelic('r2', 5.4, 1.15, -1.6);
    addRelic('r3', -3.6, 3.25, -17.5);
    addRelic('r4', 0, 3.35, -27.0);

    // ------------------------------------------------------------------
    // ZONE 2: HALL OF TRAPS, LIGHT BRIDGES & PUZZLES (z = -42.8 to -110.2)
    // ------------------------------------------------------------------
    var mpMesh = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.8, 4.4), matDarkStone);
    mpMesh.position.set(0, 2.0, -45.6);
    mpMesh.castShadow = true; mpMesh.receiveShadow = true;
    scene.add(mpMesh);
    var mpTrim = new THREE.Mesh(new THREE.BoxGeometry(4.72, 0.14, 4.52), matJadeTrim);
    mpTrim.position.y = 0.35;
    mpMesh.add(mpTrim);
    var mpCollider = {
      box: new THREE.Box3().setFromObject(mpMesh),
      mesh: mpMesh,
      enabled: true,
      ledgeable: true,
      isFloor: true,
      tag: 'moving',
      dx: 0, dy: 0, dz: 0
    };
    colliders.push(mpCollider);
    movingPlatforms.push({
      mesh: mpMesh,
      collider: mpCollider,
      startPos: new THREE.Vector3(0, 2.0, -45.4),
      endPos: new THREE.Vector3(0, 2.0, -50.6),
      speed: 0.78,
      phase: 0
    });

    // Spike Trap Hall
    addBox(0, 1.6, -59.2, 11.4, 1.6, 12.0, 'stone', { isFloor: true, ledgeable: true, ledgeTrim: ['front', 'back'] });
    addCliffFoundation(0, 0.8, -59.2, 6.8, 19);
    addArchway(0, 2.4, -54.0, 9.2, 5.4, false);
    addArchway(0, 2.4, -64.4, 9.2, 5.4, true);
    addTorch(-4.6, 2.4, -59.2, true);
    addTorch(4.6, 2.4, -59.2, false);
    addGodRay(0.4, 15, -59.2, 3.6, 16, -0.18, -0.35);

    var matSpike = new THREE.MeshStandardMaterial({
      color: 0x2c3238,
      emissive: 0x8f2e16,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.84
    });
    var trapZList = [-56.2, -59.2, -62.2];
    for (var tz = 0; tz < trapZList.length; tz++) {
      var tg = new THREE.Group();
      tg.position.set(0, 2.4, trapZList[tz]);
      var strip = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, 1.1), matObsidian);
      strip.position.y = 0.02;
      tg.add(strip);
      var spikeGroup = new THREE.Group();
      for (var sx = -3.6; sx <= 3.61; sx += 1.2) {
        var cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.1, 6), matSpike);
        cone.position.set(sx, -0.5, 0);
        spikeGroup.add(cone);
      }
      tg.add(spikeGroup);
      scene.add(tg);
      traps.push({ group: tg, spikes: spikeGroup, z: trapZList[tz], yBase: 2.4, halfW: 4.5, halfD: 0.65, phase: tz * 1.15, active: false });
    }

    // Light Bridge #1 + Resonator Crystal + Floor Switch
    addLightBridge('bridge1', 0, 2.4, -70.7, 4.4, 11.2, false);
    addResonatorCrystal('crystal1', 4.4, 4.3, -67.8, 'bridge1');
    addFloorSwitch('switch1', -3.4, 2.4, -63.8, 'bridge1');

    // Mid-Zone Landing
    addBox(0, 1.6, -79.2, 12.0, 1.6, 6.0, 'tile', { isFloor: true, ledgeable: true, ledgeTrim: ['front', 'back'] });
    addCliffFoundation(0, 0.8, -79.2, 5.4, 18);
    addTorch(-4.6, 2.4, -79.2, false);
    addTorch(4.6, 2.4, -79.2, false);
    addBush(4.8, 2.4, -77.6, 0.78);
    addVase(-5.0, 2.4, -77.8, 0.9);
    addCrate(-4.4, 2.4, -81.0, 0.82);

    // Energy Tether Grapple Chasm
    addGrappleAnchor('anchor1', 0, 7.6, -88.2);

    // Puzzle Courtyard
    addBox(0, 1.6, -102.2, 18.0, 1.6, 16.0, 'tile', { isFloor: true, ledgeable: true, ledgeTrim: ['front', 'back'] });
    addCliffFoundation(0, 0.8, -102.2, 9.8, 20);
    addPillar(-8.0, 2.4, -95.8, 6.2, 0.54, false);
    addPillar(8.0, 2.4, -95.8, 6.2, 0.54, false);
    addPillar(-8.0, 2.4, -108.6, 6.2, 0.54, true);
    addPillar(8.0, 2.4, -108.6, 6.2, 0.54, false);
    addTorch(-6.4, 2.4, -95.8, true);
    addTorch(6.4, 2.4, -108.4, false);
    addTree(-7.5, 2.4, -102.2, 0.95);
    addGodRay(0, 16, -104.5, 4.4, 17, -0.14, -0.28);

    addCheckpoint('cp2', 0, 2.4, -96.5, 'Only weight and focused sunlight can open the sealed gallery.');

    // Puzzle A: Pushable Stone Block -> Pressure Plate
    var plateMat = new THREE.MeshStandardMaterial({
      color: 0x2c3842,
      emissive: 0x165e56,
      emissiveIntensity: 0.45,
      roughness: 0.45,
      metalness: 0.4
    });
    var platePos = new THREE.Vector3(-4.8, 2.4, -105.6);
    var plateMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 2.2), plateMat);
    plateMesh.position.set(platePos.x, platePos.y + 0.05, platePos.z);
    scene.add(plateMesh);
    var plateRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.15, 20), matJadeTrim.clone());
    plateRing.rotation.x = -Math.PI / 2;
    plateRing.position.set(platePos.x, platePos.y + 0.14, platePos.z);
    scene.add(plateRing);

    var pushBlockStart = new THREE.Vector3(-4.8, 3.05, -99.6);
    var pushBlockCol = addBox(pushBlockStart.x, pushBlockStart.y, pushBlockStart.z, 1.45, 1.3, 1.45, matObsidian.clone(), {
      tag: 'pushblock',
      ledgeable: false
    });
    var blockTrim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 1.52), matJadeTrim.clone());
    pushBlockCol.mesh.add(blockTrim);

    // Puzzle B: Rotating Solar Mirror -> Receptor Crystal
    var mirrorPos = new THREE.Vector3(4.8, 2.4, -101.6);
    var mirrorBase = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.88, 0.9, 8), matDarkStone);
    mirrorBase.position.set(mirrorPos.x, mirrorPos.y + 0.45, mirrorPos.z);
    mirrorBase.castShadow = true;
    scene.add(mirrorBase);

    var mirrorPivot = new THREE.Group();
    mirrorPivot.position.set(mirrorPos.x, mirrorPos.y + 1.5, mirrorPos.z);
    scene.add(mirrorPivot);

    var mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 0.18), matGold.clone());
    mirrorFrame.castShadow = true;
    mirrorPivot.add(mirrorFrame);
    var mirrorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 1.08, 0.22),
      new THREE.MeshStandardMaterial({
        color: 0xffe8a6,
        emissive: 0xd99e32,
        emissiveIntensity: 0.72,
        roughness: 0.08,
        metalness: 0.95
      })
    );
    mirrorPivot.add(mirrorGlass);

    var beamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 6.2, 8),
      new THREE.MeshBasicMaterial({
        color: 0xffe280,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    beamMesh.rotation.x = Math.PI / 2;
    beamMesh.position.set(0, 0, -3.1);
    mirrorPivot.add(beamMesh);

    var receptorMat = new THREE.MeshStandardMaterial({
      color: 0xf4c960,
      emissive: 0x6e4f16,
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.45
    });
    var receptorPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 1.0, 8), matDarkStone);
    receptorPlinth.position.set(4.8, 2.9, -107.6);
    scene.add(receptorPlinth);
    var receptor = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), receptorMat);
    receptor.position.set(4.8, 3.9, -107.6);
    scene.add(receptor);

    var puzzle = {
      block: pushBlockCol,
      blockStart: pushBlockStart,
      platePos: platePos,
      plateMat: plateMat,
      plateSolved: false,
      mirrorPivot: mirrorPivot,
      mirrorPos: new THREE.Vector3(mirrorPos.x, mirrorPos.y + 1.5, mirrorPos.z),
      mirrorStep: 6, // 2 presses to align to step 0 (-Z receptor)
      mirrorTargetAngle: 6 * (Math.PI / 4),
      mirrorSolved: false,
      receptor: receptor,
      receptorMat: receptorMat,
      solved: false
    };
    mirrorPivot.rotation.y = puzzle.mirrorTargetAngle;

    registerScannable(plateMesh, 0x45f5e2, function () {
      return puzzle.plateSolved ? { color: 0x32f0d8, intensity: 1.15 } : { color: 0x165e56, intensity: 0.45 };
    });
    registerScannable(pushBlockCol.mesh, 0x45f5e2);
    registerScannable(mirrorFrame, 0xffd066);
    registerScannable(receptor, 0xffd066, function () {
      return puzzle.mirrorSolved ? { color: 0xffc84a, intensity: 1.4 } : { color: 0x6e4f16, intensity: 0.35 };
    });

    var seal2 = addSeal('seal2', 0, 4.1, -104.5, true);
    addRelic('r5', -3.8, 3.55, -59.2);
    addRelic('r6', 3.8, 3.55, -59.2);
    addRelic('r7', -4.4, 3.55, -79.2);
    addRelic('r8', 6.4, 3.55, -97.6);

    // ------------------------------------------------------------------
    // ZONE 3: GRAND SANCTUM (z = -110.2 to -152)
    // ------------------------------------------------------------------
    addLightBridge('bridge2', 0, 2.4, -114.2, 4.8, 8.2, true);
    addBox(0, 1.6, -135.0, 30.0, 1.6, 34.0, 'tile', { isFloor: true, ledgeable: true, ledgeTrim: ['front'] });
    addCliffFoundation(0, 0.8, -135.0, 17, 22);

    addGodRay(0, 20, -138.0, 6.2, 22, -0.14, -0.22);
    addGodRay(-6.5, 18, -128.0, 3.8, 19, -0.18, -0.35);

    var sanctumRing = new THREE.Mesh(new THREE.RingGeometry(6.8, 7.6, 40), matGold);
    sanctumRing.rotation.x = -Math.PI / 2;
    sanctumRing.position.set(0, 2.43, -132.5);
    scene.add(sanctumRing);
    var sanctumInner = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.2, 32), matJadeTrim);
    sanctumInner.rotation.x = -Math.PI / 2;
    sanctumInner.position.set(0, 2.43, -132.5);
    scene.add(sanctumInner);

    var colPositions = [
      [-12.2, -121.0, false], [12.2, -121.0, false],
      [-12.8, -130.0, true], [12.8, -130.0, false],
      [-12.8, -139.0, false], [12.8, -139.0, true],
      [-12.2, -148.0, false], [12.2, -148.0, false]
    ];
    for (var cpIdx = 0; cpIdx < colPositions.length; cpIdx++) {
      addPillar(colPositions[cpIdx][0], 2.4, colPositions[cpIdx][1], 8.8, 0.74, colPositions[cpIdx][2]);
    }
    addBalustrade(-14.7, 2.4, -135.0, 32, 'z');
    addBalustrade(14.7, 2.4, -135.0, 32, 'z');
    addBalustrade(0, 2.4, -151.7, 30, 'x');

    addTorch(-9.2, 2.4, -122.0, true);
    addTorch(9.2, 2.4, -122.0, false);
    addTorch(-9.2, 2.4, -146.5, true);
    addTorch(9.2, 2.4, -146.5, true);

    addTree(-11.4, 2.4, -125.0, 1.15);
    addTree(11.4, 2.4, -134.5, 1.05);
    addTree(-11.4, 2.4, -144.0, 1.0);
    addBush(10.6, 2.4, -125.5, 1.0);
    addBush(-10.2, 2.4, -135.0, 0.92);
    addVase(-8.8, 2.4, -128.0, 1.15);
    addVase(8.8, 2.4, -140.0, 1.05);

    for (var fc = 0; fc < 4; fc++) {
      var fAng = (fc / 4) * Math.PI * 2 + Math.PI / 4;
      var fMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.76, 0), matJade.clone());
      fMesh.scale.set(0.7, 1.55, 0.7);
      fMesh.position.set(Math.cos(fAng) * 10.5, 7.6, -133.5 + Math.sin(fAng) * 10.5);
      scene.add(fMesh);
      floatingCrystals.push({ mesh: fMesh, baseY: 7.6, phase: fc * 1.6 });
    }

    addSeal('seal3', 0, 4.0, -140.2, false);
    addRelic('r9', -10.4, 3.55, -124.2);
    addRelic('r10', 10.4, 3.55, -124.2);
    addRelic('r11', -10.4, 3.55, -141.5);
    addRelic('r12', 10.4, 3.55, -141.5);

    // ------------------------------------------------------------------
    // STONE GUARDIAN (GOLEM) — Weathered Monolithic Relic Construct
    // ------------------------------------------------------------------
    var golemGroup = new THREE.Group();
    golemGroup.position.set(0, 2.4, -131.5);
    var golemCoreMat = new THREE.MeshStandardMaterial({
      color: 0xf08c42,
      emissive: 0xe66a1e,
      emissiveIntensity: 1.1,
      roughness: 0.2,
      metalness: 0.35
    });

    var gLegs = new THREE.Group();
    var legL = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.28, 0.84), matDarkStone);
    legL.position.set(-0.64, 0.64, 0); legL.castShadow = true; gLegs.add(legL);
    var legR = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.28, 0.84), matDarkStone);
    legR.position.set(0.64, 0.64, 0); legR.castShadow = true; gLegs.add(legR);
    golemGroup.add(gLegs);

    var gTorso = new THREE.Group();
    gTorso.position.y = 1.25;
    golemGroup.add(gTorso);

    var chest = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 1.42), matStone);
    chest.position.y = 1.02; chest.castShadow = true; chest.receiveShadow = true; gTorso.add(chest);
    var mossShoulders = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 1.46), matMoss);
    mossShoulders.position.y = 2.04; gTorso.add(mossShoulders);
    var core = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), golemCoreMat);
    core.position.set(0, 1.05, 0.76); gTorso.add(core);

    var shoulderL = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.88, 1.28), matObsidian);
    shoulderL.position.set(-1.58, 1.75, 0); shoulderL.castShadow = true; gTorso.add(shoulderL);
    var shoulderR = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.88, 1.28), matObsidian);
    shoulderR.position.set(1.58, 1.75, 0); shoulderR.castShadow = true; gTorso.add(shoulderR);

    var fistL = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.4, 0.92), matDarkStone);
    fistL.position.set(-1.66, 0.62, 0.28); fistL.castShadow = true; gTorso.add(fistL);
    var fistR = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.4, 0.92), matDarkStone);
    fistR.position.set(1.66, 0.62, 0.28); fistR.castShadow = true; gTorso.add(fistR);

    var gHead = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.8, 0.94), matObsidian);
    gHead.position.set(0, 2.3, 0.14); gHead.castShadow = true; gTorso.add(gHead);
    var crownL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 5), matGold);
    crownL.position.set(-0.34, 2.82, 0.08); crownL.rotation.z = 0.28; gTorso.add(crownL);
    var crownR = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 5), matGold);
    crownR.position.set(0.34, 2.82, 0.08); crownR.rotation.z = -0.28; gTorso.add(crownR);
    var eyeSlit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.1), golemCoreMat);
    eyeSlit.position.set(0, 2.3, 0.62); gTorso.add(eyeSlit);

    var slamRing = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 4.9, 32),
      new THREE.MeshBasicMaterial({ color: 0xff7b38, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
    );
    slamRing.rotation.x = -Math.PI / 2;
    slamRing.position.set(0, 0.08, 0);
    golemGroup.add(slamRing);

    scene.add(golemGroup);
    var golem = {
      group: golemGroup,
      torso: gTorso,
      fistL: fistL,
      fistR: fistR,
      coreMat: golemCoreMat,
      slamRing: slamRing,
      center: new THREE.Vector3(0, 2.4, -131.5),
      pos: new THREE.Vector3(0, 2.4, -131.5),
      patrolAngle: 0,
      radius: 1.85,
      stunTimer: 0,
      attackState: 'patrol',
      attackTimer: 0,
      stepTimer: 0,
      hitDealt: false
    };
    scannables.push({
      mesh: core,
      baseEmissive: 0xe66a1e,
      baseIntensity: 1.1,
      scanColor: 0xff9248,
      getRestore: function () {
        return golem.attackState === 'stunned'
          ? { color: 0x1cb8a8, intensity: 1.15 }
          : { color: 0xe66a1e, intensity: 1.1 };
      }
    });

    // ------------------------------------------------------------------
    // FINAL ALTAR & OBSIDIAN VAULT PORTAL
    // ------------------------------------------------------------------
    var altarGroup = new THREE.Group();
    altarGroup.position.set(0, 2.4, -148.0);
    scene.add(altarGroup);

    var altarStep = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.4, 5.2), matDarkStone);
    altarStep.position.y = 0.2; altarStep.receiveShadow = true;
    altarGroup.add(altarStep);

    var portalArch = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.54, 12, 36), matGold.clone());
    portalArch.position.y = 3.85; portalArch.castShadow = true;
    altarGroup.add(portalArch);

    var portalInnerRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.16, 8, 32), matJadeTrim);
    portalInnerRing.position.y = 3.85;
    altarGroup.add(portalInnerRing);

    var portalMat = new THREE.MeshBasicMaterial({
      color: 0xffd778,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var portalDisc = new THREE.Mesh(new THREE.CircleGeometry(2.82, 32), portalMat);
    portalDisc.position.y = 3.85;
    altarGroup.add(portalDisc);

    var sealSockets = [];
    var socketOffsets = [-3.9, 0, 3.9];
    for (var sk = 0; sk < 3; sk++) {
      var skPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.3, 6), matObsidian);
      skPlinth.position.set(socketOffsets[sk], 0.85, sk === 1 ? 2.1 : 1.1);
      if (sk === 1) skPlinth.position.set(0, 8.0, 0);
      altarGroup.add(skPlinth);

      var skGemMat = new THREE.MeshStandardMaterial({
        color: 0x26323a,
        emissive: 0x102826,
        emissiveIntensity: 0.2,
        roughness: 0.2,
        metalness: 0.5
      });
      var skGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), skGemMat);
      skGem.position.set(skPlinth.position.x, sk === 1 ? 8.0 : 1.95, skPlinth.position.z);
      altarGroup.add(skGem);
      sealSockets.push(skGemMat);
    }

    var portal = {
      pos: new THREE.Vector3(0, 2.4, -148.0),
      disc: portalDisc,
      mat: portalMat,
      innerRing: portalInnerRing,
      sockets: sealSockets,
      open: false
    };
    registerScannable(portalArch, 0xffd56a);

    var scanWaveMat = new THREE.MeshBasicMaterial({
      color: 0x3ef2dc,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var scanWave = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.4, 36), scanWaveMat);
    scanWave.rotation.x = -Math.PI / 2;
    scanWave.visible = false;
    scene.add(scanWave);

    function activateBridge(bridgeId, duration) {
      for (var i = 0; i < bridges.length; i++) {
        var b = bridges[i];
        if (b.id === bridgeId) {
          b.active = true;
          b.collider.enabled = true;
          b.maxTimer = duration || 15;
          if (b.permanentWhenOpen) {
            b.permanent = true;
            b.timer = 99999;
          } else {
            b.timer = Math.max(b.timer, b.maxTimer);
          }
          return b;
        }
      }
      return null;
    }

    function checkPuzzle() {
      var distPlate = Math.hypot(
        puzzle.block.mesh.position.x - puzzle.platePos.x,
        puzzle.block.mesh.position.z - puzzle.platePos.z
      );
      puzzle.plateSolved = distPlate < 1.35;
      puzzle.plateMat.emissive.setHex(puzzle.plateSolved ? 0x32f0d8 : 0x165e56);
      puzzle.plateMat.emissiveIntensity = puzzle.plateSolved ? 1.15 : 0.45;

      puzzle.mirrorSolved = (puzzle.mirrorStep % 8) === 0;
      puzzle.receptorMat.emissive.setHex(puzzle.mirrorSolved ? 0xffc84a : 0x6e4f16);
      puzzle.receptorMat.emissiveIntensity = puzzle.mirrorSolved ? 1.4 : 0.35;

      if (!puzzle.solved && puzzle.plateSolved && puzzle.mirrorSolved) {
        puzzle.solved = true;
        seal2.locked = false;
        if (seal2.cage) seal2.cage.visible = false;
        seal2.beam.material.opacity = 0.24;
        activateBridge('bridge2', 99999);
        return true;
      }
      return false;
    }

    // Helper for contact shadow projection
    function getGroundHeightAt(x, z, maxY) {
      var bestY = -999;
      for (var i = 0; i < colliders.length; i++) {
        var col = colliders[i];
        if (!col.enabled) continue;
        var b = col.box;
        if (x >= b.min.x && x <= b.max.x && z >= b.min.z && z <= b.max.z) {
          if (b.max.y <= maxY + 0.25 && b.max.y > bestY) {
            bestY = b.max.y;
          }
        }
      }
      return bestY;
    }

    // Check if pushing a box overlaps any solid pillar/wall
    function isBoxBlocked(testBox, ignoreCollider) {
      for (var i = 0; i < colliders.length; i++) {
        var c = colliders[i];
        if (!c.enabled || c === ignoreCollider || c.isFloor) continue;
        if (testBox.intersectsBox(c.box)) return true;
      }
      return false;
    }

    function resetWorld() {
      for (var i = 0; i < seals.length; i++) {
        seals[i].collected = false;
        seals[i].group.visible = true;
        if (seals[i].id === 'seal2') {
          seals[i].locked = true;
          if (seals[i].cage) seals[i].cage.visible = true;
          seals[i].beam.material.opacity = 0.05;
        }
      }
      for (var r = 0; r < relics.length; r++) {
        relics[r].collected = false;
        relics[r].group.visible = true;
      }
      for (var c = 0; c < checkpoints.length; c++) {
        checkpoints[c].active = false;
        checkpoints[c].obelisk.material.emissive.setHex(0x164a46);
        checkpoints[c].obelisk.material.emissiveIntensity = 0.22;
        checkpoints[c].dial.material.emissive.setHex(0x362810);
      }
      for (var b = 0; b < bridges.length; b++) {
        bridges[b].active = false;
        bridges[b].permanent = false;
        bridges[b].timer = 0;
        bridges[b].collider.enabled = false;
      }
      puzzle.block.mesh.position.copy(puzzle.blockStart);
      puzzle.block.box.setFromObject(puzzle.block.mesh);
      puzzle.mirrorStep = 6;
      puzzle.mirrorTargetAngle = 6 * (Math.PI / 4);
      puzzle.mirrorPivot.rotation.y = puzzle.mirrorTargetAngle;
      puzzle.plateSolved = false;
      puzzle.mirrorSolved = false;
      puzzle.solved = false;
      checkPuzzle();

      golem.patrolAngle = 0;
      golem.pos.set(0, 2.4, -131.5);
      golem.group.position.copy(golem.pos);
      golem.attackState = 'patrol';
      golem.stunTimer = 0;
      golem.attackTimer = 0;
      golem.slamRing.material.opacity = 0;

      portal.open = false;
      portal.mat.opacity = 0;
      for (var sk = 0; sk < portal.sockets.length; sk++) {
        portal.sockets[sk].emissive.setHex(0x102826);
        portal.sockets[sk].emissiveIntensity = 0.2;
      }
    }

    function updateWorld(time, dt, scanActive, scanOrigin, scanProgress) {
      cloudGroup.rotation.y = Math.sin(time * 0.02) * 0.035;
      motes.position.y = Math.sin(time * 0.35) * 0.35;

      // Gentle wind sway on trees, ferns, and hanging vines
      for (var sw = 0; sw < swayingItems.length; sw++) {
        var siItem = swayingItems[sw];
        siItem.obj.rotation.z = siItem.baseRotZ + Math.sin(time * 1.4 + siItem.phase) * siItem.amp;
      }

      // God ray gentle breathing shimmer
      for (var gr = 0; gr < godRays.length; gr++) {
        var gRay = godRays[gr];
        gRay.mesh.material.opacity = gRay.baseOp + Math.sin(time * 0.8 + gRay.phase) * 0.018;
      }

      // Rising embers above braziers
      for (var emi = 0; emi < embers.length; emi++) {
        var em = embers[emi];
        em.progress += dt * em.speed;
        if (em.progress > 1) em.progress -= 1;
        em.mesh.position.set(
          em.originX + Math.sin(time * 3.0 + em.drift + em.progress * 5) * 0.22,
          em.originY + em.progress * 2.2,
          em.originZ + Math.cos(time * 2.6 + em.drift) * 0.18
        );
        em.mesh.scale.setScalar(1 - em.progress * 0.7);
      }

      for (var i = 0; i < movingPlatforms.length; i++) {
        var mp = movingPlatforms[i];
        var prevX = mp.mesh.position.x;
        var prevY = mp.mesh.position.y;
        var prevZ = mp.mesh.position.z;
        var t = (Math.sin(time * mp.speed + mp.phase) + 1) * 0.5;
        mp.mesh.position.lerpVectors(mp.startPos, mp.endPos, t);
        mp.collider.dx = mp.mesh.position.x - prevX;
        mp.collider.dy = mp.mesh.position.y - prevY;
        mp.collider.dz = mp.mesh.position.z - prevZ;
        mp.collider.box.setFromObject(mp.mesh);
      }

      for (var ti = 0; ti < traps.length; ti++) {
        var tr = traps[ti];
        var cyc = (time * 0.92 + tr.phase) % 3.4;
        var targetY = -0.52;
        if (cyc < 1.15) { targetY = -0.52; tr.active = false; }
        else if (cyc < 1.65) { targetY = -0.22; tr.active = false; }
        else if (cyc < 2.65) { targetY = 0.42; tr.active = true; }
        else { targetY = -0.52; tr.active = false; }
        tr.spikes.position.y += (targetY - tr.spikes.position.y) * Math.min(1, dt * 16);
      }

      for (var bi = 0; bi < bridges.length; bi++) {
        var br = bridges[bi];
        if (br.active && !br.permanent) {
          br.timer -= dt;
          if (br.timer <= 0) {
            br.timer = 0;
            br.active = false;
            br.collider.enabled = false;
          }
        }
        var targetOp = 0.14;
        if (br.active) {
          targetOp = (!br.permanent && br.timer < 3.0) ? (0.48 + Math.sin(time * 16) * 0.25) : 0.8;
        }
        br.mat.opacity += (targetOp - br.mat.opacity) * Math.min(1, dt * 8);
        br.railMat.opacity = br.active ? 0.95 : 0.14;
        br.mat.emissiveIntensity = br.active ? (0.9 + Math.sin(time * 4) * 0.15) : 0.2;
      }

      for (var ci2 = 0; ci2 < crystals.length; ci2++) {
        var cr = crystals[ci2];
        cr.mesh.rotation.y = time * 1.4;
        cr.mesh.position.y = Math.sin(time * 2.2 + ci2) * 0.12;
        cr.ring.rotation.z = time * 0.8;
        if (cr.chargeGlow > 0) cr.chargeGlow = Math.max(0, cr.chargeGlow - dt);
        cr.mesh.material.emissiveIntensity = 0.55 + cr.chargeGlow * 1.2;
      }

      for (var swi = 0; swi < switches.length; swi++) {
        var swObj = switches[swi];
        if (swObj.cooldown > 0) swObj.cooldown = Math.max(0, swObj.cooldown - dt);
        if (swObj.activeGlow > 0) swObj.activeGlow = Math.max(0, swObj.activeGlow - dt);
        swObj.pad.material.emissiveIntensity = 0.4 + swObj.activeGlow * 0.9;
      }

      for (var gi = 0; gi < grappleAnchors.length; gi++) {
        var an = grappleAnchors[gi];
        an.orb.rotation.y = time * 1.8;
        an.ring.rotation.x = time * 1.1;
        an.ring.rotation.y = time * 0.7;
      }

      var diff = ((puzzle.mirrorTargetAngle - puzzle.mirrorPivot.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      puzzle.mirrorPivot.rotation.y += diff * Math.min(1, dt * 10);
      puzzle.receptor.rotation.y = time * 1.5;

      for (var si = 0; si < seals.length; si++) {
        var sl = seals[si];
        if (sl.collected) continue;
        sl.group.position.y = sl.basePos.y + Math.sin(time * 2.0 + si) * 0.22;
        sl.gem.rotation.y = time * 1.2;
        sl.ring1.rotation.y = time * 0.9;
        sl.ring2.rotation.z = -time * 1.1;
        if (sl.cage && sl.locked) sl.cage.rotation.y = time * 0.6;
      }

      for (var ri = 0; ri < relics.length; ri++) {
        var rl = relics[ri];
        if (rl.collected) continue;
        rl.group.position.y = rl.basePos.y + Math.sin(time * 2.8 + ri) * 0.16;
        rl.group.rotation.y = time * 2.0;
      }

      for (var fci = 0; fci < floatingCrystals.length; fci++) {
        var f = floatingCrystals[fci];
        f.mesh.position.y = f.baseY + Math.sin(time * 1.3 + f.phase) * 0.42;
        f.mesh.rotation.y = time * 0.7 + f.phase;
      }

      for (var ti2 = 0; ti2 < torches.length; ti2++) {
        var tc = torches[ti2];
        var flk = 1 + Math.sin(time * 13 + tc.phase) * 0.12 + Math.sin(time * 23 + tc.phase) * 0.08;
        tc.flame.scale.set(1, flk, 1);
        tc.inner.scale.set(1, flk * 0.92, 1);
        tc.halo.scale.set(2.5 * flk, 2.5 * flk, 1);
        if (tc.light) tc.light.intensity = 3.2 + flk * 0.85;
      }

      if (portal.open) {
        portal.mat.opacity = 0.64 + Math.sin(time * 3.8) * 0.12;
        portal.innerRing.rotation.z = time * 1.4;
      }

      // Isolated Ruin Scanner highlight wave with live-state restore
      if (scanActive && scanOrigin) {
        scanWave.visible = true;
        scanWave.position.set(scanOrigin.x, scanOrigin.y + 0.35, scanOrigin.z);
        var rad = 1 + scanProgress * 58;
        scanWave.scale.set(rad, rad, 1);
        scanWaveMat.opacity = Math.max(0, 0.72 * (1 - scanProgress));

        var pulse = 0.95 + Math.sin(time * 12) * 0.55;
        for (var sci = 0; sci < scannables.length; sci++) {
          var sc = scannables[sci];
          if (sc.mesh.material && sc.mesh.material.emissive) {
            sc.mesh.material.emissive.setHex(sc.scanColor);
            sc.mesh.material.emissiveIntensity = Math.max(sc.baseIntensity, 1.35 * pulse);
          }
        }
      } else {
        scanWave.visible = false;
        for (var scj = 0; scj < scannables.length; scj++) {
          var sc2 = scannables[scj];
          if (sc2.mesh.material && sc2.mesh.material.emissive) {
            if (sc2.getRestore) {
              var live = sc2.getRestore();
              sc2.mesh.material.emissive.setHex(live.color);
              sc2.mesh.material.emissiveIntensity = live.intensity;
            } else {
              sc2.mesh.material.emissive.setHex(sc2.baseEmissive);
              sc2.mesh.material.emissiveIntensity = sc2.baseIntensity;
            }
          }
        }
      }
    }

    return {
      colliders: colliders,
      movingPlatforms: movingPlatforms,
      traps: traps,
      bridges: bridges,
      crystals: crystals,
      switches: switches,
      grappleAnchors: grappleAnchors,
      seals: seals,
      relics: relics,
      checkpoints: checkpoints,
      puzzle: puzzle,
      golem: golem,
      portal: portal,
      activateBridge: activateBridge,
      checkPuzzle: checkPuzzle,
      getGroundHeightAt: getGroundHeightAt,
      isBoxBlocked: isBoxBlocked,
      resetWorld: resetWorld,
      updateWorld: updateWorld
    };
  }

  window.SOLARIS.buildWorld = buildWorld;
})();
