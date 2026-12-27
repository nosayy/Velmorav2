(function () {
  window.SOLARIS = window.SOLARIS || {};

  function damp(a, b, lambda, dt) {
    return a + (b - a) * (1 - Math.exp(-lambda * dt));
  }

  function createCharacter(opts) {
    opts = opts || {};
    var isPartner = Boolean(opts.isPartner);
    var textures = opts.textures || {};

    var jacketTex = isPartner ? textures.fabricNavy : textures.fabricGreen;
    var pantsTex = textures.fabricPants;

    var matJacket = new THREE.MeshStandardMaterial({
      color: isPartner ? 0xffffff : 0xffffff,
      map: jacketTex ? jacketTex.map : null,
      normalMap: jacketTex ? jacketTex.normalMap : null,
      roughness: 0.9,
      metalness: 0.04
    });
    var matUndershirt = new THREE.MeshStandardMaterial({
      color: isPartner ? 0x2f3b4a : 0x5c5b50,
      roughness: 0.92,
      metalness: 0.02
    });
    var matPants = new THREE.MeshStandardMaterial({
      color: isPartner ? 0x86929e : 0xa6a89c,
      map: pantsTex ? pantsTex.map : null,
      normalMap: pantsTex ? pantsTex.normalMap : null,
      roughness: 0.92,
      metalness: 0.03
    });
    var matLeather = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: isPartner ? textures.leatherDark : textures.leatherTan,
      roughness: 0.52,
      metalness: 0.1
    });
    var matBoot = new THREE.MeshStandardMaterial({
      color: 0x261d17,
      roughness: 0.58,
      metalness: 0.14
    });
    var matSkin = new THREE.MeshStandardMaterial({
      color: isPartner ? 0xcfa080 : 0xdcb092,
      roughness: 0.62,
      metalness: 0.02
    });
    var matHair = new THREE.MeshStandardMaterial({
      color: isPartner ? 0x221b18 : 0x452a1b,
      roughness: 0.72,
      metalness: 0.08
    });
    var matBrass = new THREE.MeshStandardMaterial({
      color: 0xc99a44,
      roughness: 0.25,
      metalness: 0.9
    });
    var matCrystalHex = isPartner ? 0xf5a230 : 0x2ce6d2;
    var matCrystal = new THREE.MeshPhysicalMaterial({
      color: matCrystalHex,
      emissive: matCrystalHex,
      emissiveIntensity: 1.05,
      roughness: 0.1,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    });
    var matEye = new THREE.MeshBasicMaterial({ color: 0x161a1f });

    var root = new THREE.Group();
    root.name = isPartner ? 'PartnerCharacter' : 'LyraCharacter';

    var bodyPivot = new THREE.Group();
    bodyPivot.position.set(0, 0.96, 0);
    root.add(bodyPivot);

    // Sculpted athletic pelvis
    var pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.20, 10), matPants);
    pelvis.scale.set(1.18, 1.0, 0.85);
    pelvis.position.y = -0.02;
    pelvis.castShadow = true;
    bodyPivot.add(pelvis);

    // Tactical leather belt + side pouches + brass buckle
    var belt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.068, 12), matLeather);
    belt.scale.set(1.18, 1.0, 0.86);
    belt.position.y = 0.06;
    belt.castShadow = true;
    bodyPivot.add(belt);

    var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 0.03), matBrass);
    buckle.position.set(0, 0.06, 0.162);
    bodyPivot.add(buckle);

    var pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.07), matLeather);
    pouchL.position.set(-0.22, 0.02, 0.03);
    pouchL.castShadow = true;
    bodyPivot.add(pouchL);

    // Coiled climbing rope on left hip (classic expedition silhouette!)
    var ropeCoil = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.022, 6, 14),
      new THREE.MeshStandardMaterial({ color: 0x9c8664, roughness: 0.95 })
    );
    ropeCoil.rotation.y = Math.PI / 2;
    ropeCoil.position.set(-0.23, -0.04, -0.04);
    bodyPivot.add(ropeCoil);

    // Torso pivot
    var torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.09, 0);
    bodyPivot.add(torsoPivot);

    // Tapered athletic torso jacket (smoother cylinder/capsule profile)
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.165, 0.48, 12), matJacket);
    torso.scale.set(1.08, 1.0, 0.72);
    torso.position.y = 0.25;
    torso.castShadow = true;
    torso.receiveShadow = true;
    torsoPivot.add(torso);

    // Rounded shoulders cap
    var chestCap = new THREE.Mesh(new THREE.SphereGeometry(0.215, 12, 8), matJacket);
    chestCap.scale.set(1.16, 0.56, 0.74);
    chestCap.position.y = 0.45;
    chestCap.castShadow = true;
    torsoPivot.add(chestCap);

    // Raised expedition scarf/collar
    var collar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.045, 8, 14), matUndershirt);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.53, 0.0);
    collar.castShadow = true;
    torsoPivot.add(collar);

    // Scarf tail fluttering behind neck
    var scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.28, 0.028), matUndershirt);
    scarfTail.position.set(0.06, 0.41, -0.17);
    scarfTail.rotation.x = 0.34;
    scarfTail.castShadow = true;
    torsoPivot.add(scarfTail);

    // Diagonal leather chest strap + buckle
    var chestStrap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.52, 0.31), matLeather);
    chestStrap.position.set(0, 0.26, 0);
    chestStrap.rotation.z = -0.38;
    torsoPivot.add(chestStrap);

    // Expedition Leather Backpack + Brass Crystal Cage
    var packGroup = new THREE.Group();
    packGroup.position.set(0, 0.29, -0.20);
    torsoPivot.add(packGroup);

    var packBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.20, 6, 10), matLeather);
    packBody.scale.set(1.22, 1.0, 0.72);
    packBody.castShadow = true;
    packGroup.add(packBody);

    var packRim = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.015, 6, 14), matBrass);
    packRim.position.set(0, 0.02, -0.09);
    packGroup.add(packRim);

    var crystalMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), matCrystal);
    crystalMesh.scale.set(0.75, 1.4, 0.75);
    crystalMesh.position.set(0, 0.02, -0.11);
    packGroup.add(crystalMesh);

    var glowTex = isPartner ? textures.glowAmber : textures.glowJade;
    if (glowTex) {
      var crystalGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      crystalGlow.scale.set(0.48, 0.48, 1);
      crystalGlow.position.set(0, 0.02, -0.13);
      packGroup.add(crystalGlow);
    }

    // Head Pivot (sculpted oval head + iconic side-swept ponytail!)
    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.56, 0.01);
    torsoPivot.add(headPivot);

    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.11, 10), matSkin);
    neck.position.y = 0.04;
    headPivot.add(neck);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), matSkin);
    head.scale.set(0.92, 1.08, 0.96);
    head.position.set(0, 0.20, 0.01);
    head.castShadow = true;
    headPivot.add(head);

    var eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), matEye);
    eyeL.position.set(-0.048, 0.21, 0.122);
    headPivot.add(eyeL);
    var eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), matEye);
    eyeR.position.set(0.048, 0.21, 0.122);
    headPivot.add(eyeR);

    // Sculpted layered hair cap + side-swept bangs
    var hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.142, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), matHair);
    hairCrown.scale.set(0.96, 1.05, 1.02);
    hairCrown.position.set(0, 0.22, -0.01);
    hairCrown.castShadow = true;
    headPivot.add(hairCrown);

    var bangSweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.11, 4, 8), matHair);
    bangSweep.position.set(0.065, 0.26, 0.105);
    bangSweep.rotation.z = -1.1;
    bangSweep.rotation.y = 0.35;
    headPivot.add(bangSweep);

    // Agile expedition ponytail / short back tail
    var ponytailPivot = new THREE.Group();
    ponytailPivot.position.set(0, 0.21, -0.12);
    headPivot.add(ponytailPivot);

    if (!isPartner) {
      var tail1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.18, 4, 8), matHair);
      tail1.position.set(0, -0.10, -0.05);
      tail1.rotation.x = 0.38;
      tail1.castShadow = true;
      ponytailPivot.add(tail1);
    } else {
      var shortBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.08, 4, 8), matHair);
      shortBack.rotation.z = Math.PI / 2;
      shortBack.position.set(0, -0.03, -0.01);
      ponytailPivot.add(shortBack);
    }

    // Smooth Articulated Arms (Capsule shoulders, upper arms, forearms, gloves)
    function makeArm(side) {
      var shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(side * 0.245, 0.44, 0);
      torsoPivot.add(shoulderPivot);

      var upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.19, 5, 8), matJacket);
      upperArm.position.y = -0.13;
      upperArm.castShadow = true;
      shoulderPivot.add(upperArm);

      var elbowPivot = new THREE.Group();
      elbowPivot.position.y = -0.27;
      shoulderPivot.add(elbowPivot);

      var forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.17, 5, 8), matJacket);
      forearm.position.y = -0.12;
      forearm.castShadow = true;
      elbowPivot.add(forearm);

      var wristWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.045, 0.07, 8), matLeather);
      wristWrap.position.y = -0.21;
      elbowPivot.add(wristWrap);

      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), matSkin);
      hand.position.y = -0.27;
      hand.castShadow = true;
      elbowPivot.add(hand);

      return { shoulder: shoulderPivot, elbow: elbowPivot, hand: hand };
    }

    var leftArm = makeArm(-1);
    var rightArm = makeArm(1);

    // Holstered Solar Disc on right hip
    var discHolster = new THREE.Group();
    discHolster.position.set(0.24, -0.02, 0.04);
    discHolster.rotation.z = Math.PI / 2;
    bodyPivot.add(discHolster);

    var discRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.028, 8, 20), matBrass);
    discRing.rotation.x = Math.PI / 2;
    discHolster.add(discRing);
    var discCore = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.025, 12), matCrystal);
    discHolster.add(discCore);

    // Smooth Articulated Legs (Thighs, knee pads, shins, laced boots)
    function makeLeg(side) {
      var hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.105, -0.08, 0);
      bodyPivot.add(hipPivot);

      var thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.27, 6, 10), matPants);
      thigh.position.y = -0.20;
      thigh.castShadow = true;
      hipPivot.add(thigh);

      var kneePivot = new THREE.Group();
      kneePivot.position.y = -0.40;
      hipPivot.add(kneePivot);

      var kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6), matLeather);
      kneePad.position.set(0, 0.0, 0.036);
      kneePivot.add(kneePad);

      var shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.26, 5, 10), matPants);
      shin.position.y = -0.18;
      shin.castShadow = true;
      kneePivot.add(shin);

      var bootUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.065, 0.14, 10), matBoot);
      bootUpper.position.set(0, -0.34, 0.01);
      bootUpper.castShadow = true;
      kneePivot.add(bootUpper);

      var bootFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.11, 5, 8), matBoot);
      bootFoot.rotation.x = Math.PI / 2;
      bootFoot.position.set(0, -0.41, 0.055);
      bootFoot.castShadow = true;
      kneePivot.add(bootFoot);

      return { hip: hipPivot, knee: kneePivot };
    }

    var leftLeg = makeLeg(-1);
    var rightLeg = makeLeg(1);

    // Independent world-projected contact shadow mesh (positioned by game.js!)
    var contactShadow = null;
    if (textures.shadowDisc) {
      contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 1.18),
        new THREE.MeshBasicMaterial({
          map: textures.shadowDisc,
          transparent: true,
          opacity: 0.65,
          depthWrite: false
        })
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.set(0, 0.04, 0);
    }

    // Partner floating nameplate
    var nameSprite = null;
    if (isPartner && textures.makeNameTag) {
      var tagTex = textures.makeNameTag(opts.name || 'PARTNER', '#f5a638');
      nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tagTex,
        transparent: true,
        depthTest: false
      }));
      nameSprite.scale.set(1.22, 0.30, 1);
      nameSprite.position.set(0, 2.25, 0);
      root.add(nameSprite);
    }

    var animState = {
      current: 'idle',
      attackTimer: 0,
      rollTimer: 0,
      hurtFlash: 0
    };

    function resetPose() {
      bodyPivot.position.y = 0.96;
      bodyPivot.rotation.set(0, 0, 0);
      torsoPivot.rotation.set(0, 0, 0);
      headPivot.rotation.set(0, 0, 0);
      leftArm.shoulder.rotation.set(0, 0, 0);
      leftArm.elbow.rotation.set(0, 0, 0);
      rightArm.shoulder.rotation.set(0, 0, 0);
      rightArm.elbow.rotation.set(0, 0, 0);
      leftLeg.hip.rotation.set(0, 0, 0);
      leftLeg.knee.rotation.set(0, 0, 0);
      rightLeg.hip.rotation.set(0, 0, 0);
      rightLeg.knee.rotation.set(0, 0, 0);
    }

    function updateAnim(state, time, dt, speedRatio, turnBank) {
      dt = Math.min(dt || 0.016, 0.05);
      speedRatio = speedRatio || 1;
      turnBank = turnBank || 0;
      animState.current = state;

      crystalMesh.rotation.y = time * 1.4;
      matCrystal.emissiveIntensity = 0.92 + Math.sin(time * 3.1) * 0.22;

      if (animState.hurtFlash > 0) {
        animState.hurtFlash = Math.max(0, animState.hurtFlash - dt);
        root.visible = Math.floor(animState.hurtFlash * 16) % 2 === 0;
      } else {
        root.visible = true;
      }

      var targetBodyY = 0.96;
      var targetBodyRotX = 0;
      var targetBodyRotZ = turnBank * 0.14;
      var targetTorsoX = 0;
      var targetTorsoY = 0;
      var targetHeadX = 0;
      var targetLArmX = 0;
      var targetLArmZ = 0.12;
      var targetLElbowX = -0.18;
      var targetRArmX = 0;
      var targetRArmZ = -0.12;
      var targetRElbowX = -0.18;
      var targetLLegX = 0;
      var targetLKneeX = 0.06;
      var targetRLegX = 0;
      var targetRKneeX = 0.06;
      var targetScarfX = 0.28 + Math.sin(time * 2.8) * 0.08;
      var targetTailX = 0.1 + Math.sin(time * 3.1) * 0.06;

      if (state === 'idle') {
        var breath = Math.sin(time * 2.0);
        targetBodyY = 0.96 + breath * 0.016;
        targetTorsoX = breath * 0.02;
        targetLArmX = -breath * 0.035;
        targetRArmX = breath * 0.035;
        targetHeadX = -breath * 0.025;
      } else if (state === 'run') {
        var cyc = time * (9.5 + speedRatio * 2.4);
        var s = Math.sin(cyc);
        var c = Math.cos(cyc);
        targetBodyY = 0.95 + Math.abs(s) * 0.075;
        targetTorsoX = 0.18;
        targetTorsoY = -s * 0.14;
        targetHeadX = -0.14;
        targetScarfX = 1.0 + Math.sin(cyc * 1.1) * 0.2;
        targetTailX = 0.72 + Math.sin(cyc * 1.2) * 0.16;

        targetLLegX = s * 0.76;
        targetLKneeX = Math.max(0.08, -c * 0.85 + 0.24);
        targetRLegX = -s * 0.76;
        targetRKneeX = Math.max(0.08, c * 0.85 + 0.24);

        targetLArmX = -s * 0.68;
        targetLElbowX = -0.62 - Math.max(0, -s) * 0.35;
        targetRArmX = s * 0.68;
        targetRElbowX = -0.62 - Math.max(0, s) * 0.35;
        targetBodyRotZ += c * 0.035;
      } else if (state === 'jump') {
        targetBodyY = 0.98;
        targetTorsoX = -0.1;
        targetLLegX = -0.52;
        targetLKneeX = 0.74;
        targetRLegX = 0.36;
        targetRKneeX = 0.56;
        targetLArmX = -0.82;
        targetRArmX = -0.62;
        targetLArmZ = 0.36;
        targetRArmZ = -0.36;
        targetScarfX = 1.2;
        targetTailX = 0.85;
      } else if (state === 'fall') {
        var flut = Math.sin(time * 12) * 0.1;
        targetTorsoX = 0.18;
        targetLLegX = 0.22 + flut;
        targetRLegX = -0.22 - flut;
        targetLKneeX = 0.42;
        targetRKneeX = 0.42;
        targetLArmX = -1.32 + flut;
        targetRArmX = -1.32 - flut;
        targetLArmZ = 0.52;
        targetRArmZ = -0.52;
        targetScarfX = 1.6 + flut;
        targetTailX = 1.2 + flut;
      } else if (state === 'ledge') {
        targetBodyY = 0.76;
        targetTorsoX = 0.1;
        targetLArmX = -2.85;
        targetRArmX = -2.85;
        targetLElbowX = -0.22;
        targetRElbowX = -0.22;
        targetLLegX = -0.25;
        targetLKneeX = 0.55;
        targetRLegX = 0.12;
        targetRKneeX = 0.28;
      } else if (state === 'grapple') {
        targetTorsoX = 0.30;
        targetRArmX = -2.65;
        targetRElbowX = -0.16;
        targetLArmX = 0.45;
        targetLArmZ = 0.45;
        targetLLegX = 0.32;
        targetLKneeX = 0.68;
        targetRLegX = 0.14;
        targetRKneeX = 0.54;
        targetScarfX = 1.4;
        targetTailX = 1.0;
      } else if (state === 'roll') {
        animState.rollTimer += dt;
        var p = Math.min(1, animState.rollTimer / 0.42);
        targetBodyY = 0.58 + Math.sin(p * Math.PI) * 0.26;
        bodyPivot.rotation.x = p * Math.PI * 2;
        torsoPivot.rotation.x = 0.55;
        leftLeg.hip.rotation.x = -1.1;
        leftLeg.knee.rotation.x = 1.35;
        rightLeg.hip.rotation.x = -1.1;
        rightLeg.knee.rotation.x = 1.35;
        leftArm.shoulder.rotation.x = -1.1;
        rightArm.shoulder.rotation.x = -1.1;
        bodyPivot.position.y = targetBodyY;
        return;
      } else if (state === 'attack') {
        animState.attackTimer += dt;
        var ap = Math.min(1, animState.attackTimer / 0.32);
        targetTorsoY = Math.sin(ap * Math.PI) * -0.78;
        targetTorsoX = 0.18;
        targetRArmX = -1.35;
        targetRArmZ = -0.55 + ap * 1.1;
        targetRElbowX = -0.12;
        targetLArmX = 0.35;
        targetLLegX = 0.35;
        targetRLegX = -0.35;
      } else if (state === 'downed') {
        targetBodyY = 0.44;
        targetBodyRotX = 0.62;
        targetTorsoX = 0.45;
        targetHeadX = 0.35;
        targetLLegX = -1.12;
        targetLKneeX = 1.55;
        targetRLegX = -0.62;
        targetRKneeX = 1.32;
        targetLArmX = -0.58;
        targetRArmX = -0.58;
      }

      if (state !== 'roll') {
        animState.rollTimer = 0;
        bodyPivot.rotation.x = damp(bodyPivot.rotation.x, targetBodyRotX, 14, dt);
      }
      if (state !== 'attack') {
        animState.attackTimer = 0;
      }

      var k = 15;
      bodyPivot.position.y = damp(bodyPivot.position.y, targetBodyY, k, dt);
      bodyPivot.rotation.z = damp(bodyPivot.rotation.z, targetBodyRotZ, k, dt);
      torsoPivot.rotation.x = damp(torsoPivot.rotation.x, targetTorsoX, k, dt);
      torsoPivot.rotation.y = damp(torsoPivot.rotation.y, targetTorsoY, k, dt);
      headPivot.rotation.x = damp(headPivot.rotation.x, targetHeadX, k, dt);
      scarfTail.rotation.x = damp(scarfTail.rotation.x, targetScarfX, 12, dt);
      ponytailPivot.rotation.x = damp(ponytailPivot.rotation.x, targetTailX, 12, dt);

      leftArm.shoulder.rotation.x = damp(leftArm.shoulder.rotation.x, targetLArmX, k, dt);
      leftArm.shoulder.rotation.z = damp(leftArm.shoulder.rotation.z, targetLArmZ, k, dt);
      leftArm.elbow.rotation.x = damp(leftArm.elbow.rotation.x, targetLElbowX, k, dt);

      rightArm.shoulder.rotation.x = damp(rightArm.shoulder.rotation.x, targetRArmX, k, dt);
      rightArm.shoulder.rotation.z = damp(rightArm.shoulder.rotation.z, targetRArmZ, k, dt);
      rightArm.elbow.rotation.x = damp(rightArm.elbow.rotation.x, targetRElbowX, k, dt);

      leftLeg.hip.rotation.x = damp(leftLeg.hip.rotation.x, targetLLegX, k, dt);
      leftLeg.knee.rotation.x = damp(leftLeg.knee.rotation.x, targetLKneeX, k, dt);
      rightLeg.hip.rotation.x = damp(rightLeg.hip.rotation.x, targetRLegX, k, dt);
      rightLeg.knee.rotation.x = damp(rightLeg.knee.rotation.x, targetRKneeX, k, dt);
    }

    return {
      root: root,
      rightHand: rightArm.hand,
      discHolster: discHolster,
      contactShadow: contactShadow,
      nameSprite: nameSprite,
      setDiscVisible: function (vis) {
        discHolster.visible = vis;
      },
      triggerHurtFlash: function () {
        animState.hurtFlash = 1.1;
      },
      resetPose: resetPose,
      updateAnim: updateAnim
    };
  }

  window.SOLARIS.createCharacter = createCharacter;
})();
