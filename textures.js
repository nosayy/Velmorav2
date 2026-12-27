(function () {
  window.SOLARIS = window.SOLARIS || {};

  function seededRandom(seed) {
    var s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function configureTexture(canvas, isColor, maxAniso) {
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    if (maxAniso) {
      tex.anisotropy = maxAniso;
    }
    tex.needsUpdate = true;
    return tex;
  }

  // Convert a grayscale height canvas into a true tangent-space normalMap via Sobel operator
  function buildNormalFromHeight(heightCanvas, strength) {
    strength = strength || 2.6;
    var w = heightCanvas.width;
    var h = heightCanvas.height;
    var srcCtx = heightCanvas.getContext('2d');
    var srcData = srcCtx.getImageData(0, 0, w, h).data;

    var outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    var outCtx = outCanvas.getContext('2d');
    var outImg = outCtx.createImageData(w, h);
    var dst = outImg.data;

    function sample(x, y) {
      var wx = (x + w) % w;
      var wy = (y + h) % h;
      return srcData[(wy * w + wx) * 4] / 255;
    }

    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var tl = sample(x - 1, y - 1);
        var tc = sample(x, y - 1);
        var tr = sample(x + 1, y - 1);
        var ml = sample(x - 1, y);
        var mr = sample(x + 1, y);
        var bl = sample(x - 1, y + 1);
        var bc = sample(x, y + 1);
        var br = sample(x + 1, y + 1);

        var dx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
        var dy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
        var nx = -dx * strength;
        var ny = -dy * strength;
        var nz = 1.0;
        var len = Math.sqrt(nx * nx + ny * ny + nz * nz);
        var idx = (y * w + x) * 4;
        dst[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
        dst[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
        dst[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
        dst[idx + 3] = 255;
      }
    }
    outCtx.putImageData(outImg, 0, 0);
    return outCanvas;
  }

  function cloneTexRepeat(tex, rx, ry) {
    if (!tex) return null;
    var c = tex.clone();
    c.needsUpdate = true;
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.repeat.set(rx, ry);
    c.colorSpace = tex.colorSpace;
    c.anisotropy = tex.anisotropy;
    return c;
  }

  // Weathered Tomb-Raider-style masonry PBR set (albedo + tangent normal + roughness)
  function makeMasonrySet(maxAniso, opts) {
    opts = opts || {};
    var size = 512;
    var colC = document.createElement('canvas');
    colC.width = size; colC.height = size;
    var ctx = colC.getContext('2d');

    var hC = document.createElement('canvas');
    hC.width = size; hC.height = size;
    var hctx = hC.getContext('2d');

    var rC = document.createElement('canvas');
    rC.width = size; rC.height = size;
    var rctx = rC.getContext('2d');

    var rng = seededRandom(opts.seed || 101);
    var rows = opts.rows || 4;
    var cols = opts.cols || 2;
    var rowH = size / rows;
    var colW = size / cols;

    // Mortar base
    ctx.fillStyle = opts.mortar || '#2b2d29';
    ctx.fillRect(0, 0, size, size);
    hctx.fillStyle = '#202020';
    hctx.fillRect(0, 0, size, size);
    rctx.fillStyle = '#d8d8d8'; // Rough mortar
    rctx.fillRect(0, 0, size, size);

    for (var r = 0; r < rows; r++) {
      var offset = (r % 2) * (colW * 0.5);
      for (var c = -1; c <= cols; c++) {
        var x = c * colW + offset;
        var y = r * rowH;
        var pad = opts.gap || 5;
        var col = new THREE.Color(opts.base || '#7c7668');
        col.offsetHSL((rng() - 0.5) * 0.025, (rng() - 0.5) * 0.07, (rng() - 0.5) * 0.09);

        // Stone face gradient for natural wear
        var bg = ctx.createLinearGradient(x, y, x, y + rowH);
        bg.addColorStop(0, '#' + col.clone().offsetHSL(0, 0, 0.035).getHexString());
        bg.addColorStop(1, '#' + col.clone().offsetHSL(0, 0.02, -0.055).getHexString());
        ctx.fillStyle = bg;
        ctx.fillRect(x + pad, y + pad, colW - pad * 2, rowH - pad * 2);

        // Chiseled inner bevel highlight/shadow
        ctx.strokeStyle = 'rgba(255, 245, 224, 0.14)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + pad + 1, y + pad + 1, colW - pad * 2 - 2, rowH - pad * 2 - 2);
        ctx.strokeStyle = 'rgba(18, 22, 24, 0.34)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + pad + 3, y + pad + 3, colW - pad * 2 - 6, rowH - pad * 2 - 6);

        var hVal = Math.floor(170 + (rng() - 0.5) * 44);
        hctx.fillStyle = 'rgb(' + hVal + ',' + hVal + ',' + hVal + ')';
        hctx.fillRect(x + pad, y + pad, colW - pad * 2, rowH - pad * 2);

        var roughVal = Math.floor((opts.baseRough || 205) + (rng() - 0.5) * 38);
        rctx.fillStyle = 'rgb(' + roughVal + ',' + roughVal + ',' + roughVal + ')';
        rctx.fillRect(x + pad, y + pad, colW - pad * 2, rowH - pad * 2);
      }
    }

    // Layered mineral grain, pitting & dampness blotches
    for (var i = 0; i < 3600; i++) {
      var sx = rng() * size;
      var sy = rng() * size;
      var sr = 0.8 + rng() * 2.8;
      var isDark = rng() > 0.42;
      ctx.fillStyle = isDark
        ? 'rgba(24, 26, 24, ' + (0.06 + rng() * 0.12) + ')'
        : 'rgba(220, 210, 190, ' + (0.04 + rng() * 0.08) + ')';
      ctx.fillRect(sx, sy, sr, sr);
      hctx.fillStyle = isDark ? 'rgba(25,25,25,0.28)' : 'rgba(245,245,245,0.22)';
      hctx.fillRect(sx, sy, sr, sr);
    }

    // Fine fracture cracks etched into albedo & normal height
    var crackCount = opts.cracks || 10;
    for (var k = 0; k < crackCount; k++) {
      var cx = rng() * size;
      var cy = rng() * size;
      ctx.strokeStyle = 'rgba(18, 20, 18, 0.55)';
      ctx.lineWidth = 1.2 + rng() * 1.4;
      hctx.strokeStyle = 'rgb(20,20,20)';
      hctx.lineWidth = 2.0 + rng() * 1.6;
      ctx.beginPath(); hctx.beginPath();
      ctx.moveTo(cx, cy); hctx.moveTo(cx, cy);
      for (var st = 0; st < 6; st++) {
        cx += (rng() - 0.5) * 44;
        cy += (rng() - 0.5) * 44;
        ctx.lineTo(cx, cy); hctx.lineTo(cx, cy);
      }
      ctx.stroke(); hctx.stroke();
    }

    // Subtle carved jade/mineral veins (obsidian)
    if (opts.veinColor) {
      for (var v = 0; v < 7; v++) {
        var vx = rng() * size;
        var vy = rng() * size;
        ctx.strokeStyle = opts.veinColor;
        ctx.lineWidth = 1.5 + rng() * 1.6;
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        for (var vs = 0; vs < 5; vs++) {
          vx += (rng() - 0.5) * 86;
          vy += (rng() - 0.5) * 86;
          ctx.lineTo(vx, vy);
        }
        ctx.stroke();
      }
    }

    // Damp patches (darker albedo + glossy low roughness)
    if (opts.wetPatches) {
      for (var w = 0; w < opts.wetPatches; w++) {
        var wx = rng() * size;
        var wy = rng() * size;
        var wr = 26 + rng() * 68;
        var wg = ctx.createRadialGradient(wx, wy, 4, wx, wy, wr);
        wg.addColorStop(0, 'rgba(18, 24, 24, 0.34)');
        wg.addColorStop(1, 'rgba(18, 24, 24, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill();

        var rg = rctx.createRadialGradient(wx, wy, 4, wx, wy, wr);
        rg.addColorStop(0, 'rgba(70, 70, 70, 0.85)'); // Wet sheen!
        rg.addColorStop(1, 'rgba(70, 70, 70, 0)');
        rctx.fillStyle = rg;
        rctx.beginPath(); rctx.arc(wx, wy, wr, 0, Math.PI * 2); rctx.fill();
      }
    }

    // Lush creeping moss along mortar seams
    if (opts.mossAmount) {
      for (var m = 0; m < opts.mossAmount; m++) {
        var mx = rng() * size;
        var my = Math.floor(rng() * rows) * rowH + (rng() - 0.5) * 18;
        var mr = 10 + rng() * 28;
        var mg = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, 'rgba(54, 82, 42, 0.78)');
        mg.addColorStop(0.6, 'rgba(62, 92, 46, 0.45)');
        mg.addColorStop(1, 'rgba(42, 68, 34, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();

        // Moss is matte/velvety
        rctx.fillStyle = 'rgba(235, 235, 235, 0.45)';
        rctx.beginPath(); rctx.arc(mx, my, mr * 0.7, 0, Math.PI * 2); rctx.fill();
      }
    }

    var normalCanvas = buildNormalFromHeight(hC, opts.normalStrength || 2.8);

    return {
      map: configureTexture(colC, true, maxAniso),
      normalMap: configureTexture(normalCanvas, false, maxAniso),
      roughnessMap: configureTexture(rC, false, maxAniso)
    };
  }

  function makeCliffRockSet(maxAniso) {
    var size = 512;
    var colC = document.createElement('canvas');
    colC.width = size; colC.height = size;
    var ctx = colC.getContext('2d');
    var hC = document.createElement('canvas');
    hC.width = size; hC.height = size;
    var hctx = hC.getContext('2d');
    var rC = document.createElement('canvas');
    rC.width = size; rC.height = size;
    var rctx = rC.getContext('2d');
    var rng = seededRandom(616);

    ctx.fillStyle = '#3c4347';
    ctx.fillRect(0, 0, size, size);
    hctx.fillStyle = '#7c7c7c';
    hctx.fillRect(0, 0, size, size);
    rctx.fillStyle = '#b4b4b4';
    rctx.fillRect(0, 0, size, size);

    // Layered horizontal rock strata
    for (var y = 0; y < size; y += 6) {
      var band = Math.sin(y * 0.045) * 14 + (rng() - 0.5) * 16;
      var shade = Math.max(24, Math.min(115, 62 + band));
      ctx.fillStyle = 'rgb(' + Math.floor(shade * 0.94) + ',' + Math.floor(shade) + ',' + Math.floor(shade * 1.04) + ')';
      ctx.globalAlpha = 0.45;
      ctx.fillRect(0, y, size, 10 + rng() * 6);
      var hv = Math.floor(110 + band * 2.2);
      hctx.fillStyle = 'rgb(' + hv + ',' + hv + ',' + hv + ')';
      hctx.globalAlpha = 0.6;
      hctx.fillRect(0, y, size, 10);
    }
    ctx.globalAlpha = 1; hctx.globalAlpha = 1;

    // Wet streaks & moss
    for (var i = 0; i < 40; i++) {
      var sx = rng() * size;
      var sw = 8 + rng() * 24;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(54, 82, 44, 0.36)' : 'rgba(18, 22, 26, 0.32)';
      ctx.fillRect(sx, 0, sw, size);
      if (i % 3 !== 0) {
        rctx.fillStyle = 'rgba(72, 72, 72, 0.45)';
        rctx.fillRect(sx, 0, sw, size);
      }
    }

    return {
      map: configureTexture(colC, true, maxAniso),
      normalMap: configureTexture(buildNormalFromHeight(hC, 3.6), false, maxAniso),
      roughnessMap: configureTexture(rC, false, maxAniso)
    };
  }

  function makeFabricTexture(maxAniso, baseHex) {
    var size = 256;
    var c = document.createElement('canvas');
    c.width = size; c.height = size;
    var ctx = c.getContext('2d');
    var h = document.createElement('canvas');
    h.width = size; h.height = size;
    var hctx = h.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    hctx.fillStyle = '#808080';
    hctx.fillRect(0, 0, size, size);

    for (var y = 0; y < size; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y, size, 1);
      hctx.fillStyle = '#606060';
      hctx.fillRect(0, y, size, 2);
    }
    for (var x = 0; x < size; x += 4) {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(x, 0, 1, size);
      hctx.fillStyle = '#a0a0a0';
      hctx.fillRect(x, 0, 2, size);
    }

    return {
      map: configureTexture(c, true, maxAniso),
      normalMap: configureTexture(buildNormalFromHeight(h, 1.4), false, maxAniso)
    };
  }

  function makeLeatherTexture(maxAniso, baseHex) {
    var size = 256;
    var c = document.createElement('canvas');
    c.width = size; c.height = size;
    var ctx = c.getContext('2d');
    var rng = seededRandom(822);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    for (var i = 0; i < 1600; i++) {
      var x = rng() * size;
      var y = rng() * size;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,235,205,0.06)';
      ctx.fillRect(x, y, 2, 2);
    }
    return configureTexture(c, true, maxAniso);
  }

  function makeMossTexture(maxAniso) {
    var size = 256;
    var canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rng = seededRandom(404);
    ctx.fillStyle = '#2d4a2a';
    ctx.fillRect(0, 0, size, size);
    for (var i = 0; i < 1600; i++) {
      var x = rng() * size;
      var y = rng() * size;
      var r = 1.5 + rng() * 5.5;
      var p = rng();
      ctx.fillStyle = p > 0.65 ? '#466a38' : p > 0.32 ? '#233b22' : '#587842';
      ctx.globalAlpha = 0.62;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    return configureTexture(canvas, true, maxAniso);
  }

  function makeJadeTexture(maxAniso) {
    var size = 256;
    var canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rng = seededRandom(777);
    var g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, '#0f5c58');
    g.addColorStop(0.5, '#22a99c');
    g.addColorStop(1, '#0c4040');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    for (var i = 0; i < 32; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(170, 255, 240, 0.45)' : 'rgba(8, 36, 38, 0.45)';
      ctx.lineWidth = 1 + rng() * 2.2;
      ctx.beginPath();
      var x = rng() * size; var y = rng() * size;
      ctx.moveTo(x, y);
      for (var k = 0; k < 4; k++) {
        x += (rng() - 0.5) * 86; y += (rng() - 0.5) * 86;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    return configureTexture(canvas, true, maxAniso);
  }

  function makeGoldTexture(maxAniso) {
    var size = 256;
    var canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rng = seededRandom(888);
    var g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, '#8c6424');
    g.addColorStop(0.45, '#d6ab52');
    g.addColorStop(1, '#664818');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    for (var i = 0; i < 420; i++) {
      var y = rng() * size;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(255,236,184,0.16)' : 'rgba(42,26,8,0.22)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (rng() - 0.5) * 3);
      ctx.stroke();
    }
    // Tarnished ancient solar reliefs
    ctx.strokeStyle = 'rgba(54, 34, 8, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(128, 128, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(128, 128, 62, 0, Math.PI * 2); ctx.stroke();
    return configureTexture(canvas, true, maxAniso);
  }

  function makeWoodTexture(maxAniso) {
    var size = 256;
    var canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rng = seededRandom(512);
    ctx.fillStyle = '#423022';
    ctx.fillRect(0, 0, size, size);
    for (var i = 0; i < 280; i++) {
      var x = rng() * size;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(98,70,46,0.34)' : 'rgba(22,14,8,0.42)';
      ctx.lineWidth = 1 + rng() * 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + (rng() - 0.5) * 14, 84, x + (rng() - 0.5) * 14, 170, x, size);
      ctx.stroke();
    }
    return configureTexture(canvas, true, maxAniso);
  }

  function makeCloudTexture() {
    var size = 256;
    var canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rng = seededRandom(909);
    ctx.clearRect(0, 0, size, size);
    for (var i = 0; i < 16; i++) {
      var cx = size * 0.5 + (rng() - 0.5) * 88;
      var cy = size * 0.52 + (rng() - 0.5) * 48;
      var r = 46 + rng() * 48;
      var g = ctx.createRadialGradient(cx, cy - r * 0.1, r * 0.08, cx, cy, r);
      g.addColorStop(0, 'rgba(226, 224, 218, 0.52)');
      g.addColorStop(0.55, 'rgba(130, 152, 166, 0.28)');
      g.addColorStop(1, 'rgba(95, 120, 134, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    var tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeRadialTexture(innerColor, outerColor) {
    var size = 128;
    var canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.42, innerColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    var tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Dramatic cinematic Tomb-Raider golden-hour overcast mist sky dome
  function makeSkyTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 16; canvas.height = 512;
    var ctx = canvas.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#10212e');   // Deep moody storm zenith
    g.addColorStop(0.28, '#233f52');  // Slate-teal upper sky
    g.addColorStop(0.50, '#506f80');  // Misty canyon horizon
    g.addColorStop(0.61, '#c9935a');  // Warm golden-hour break in the clouds
    g.addColorStop(0.70, '#7e8f97');  // Valley cloud mist
    g.addColorStop(1.0, '#2c3d46');   // Abyss below cliffs
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 512);
    var tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeNameTagTexture(label, accentHex) {
    var canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 64;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 64);
    ctx.fillStyle = 'rgba(12, 18, 22, 0.82)';
    ctx.strokeStyle = accentHex || '#f5a638';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(14, 10, 228, 44, 8);
    ctx.fill(); ctx.stroke();
    ctx.font = 'bold 24px "DM Sans", sans-serif';
    ctx.fillStyle = '#f5eee0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 33);
    var tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildProceduralEnv(renderer) {
    try {
      var pmrem = new THREE.PMREMGenerator(renderer);
      var envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x4a6475);

      // Low-angle warm golden sun panel
      var sunPanel = new THREE.Mesh(
        new THREE.SphereGeometry(7, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffd28a })
      );
      sunPanel.position.set(18, 12, 8);
      envScene.add(sunPanel);

      // Cool slate zenith
      var skyPanel = new THREE.Mesh(
        new THREE.BoxGeometry(36, 1, 36),
        new THREE.MeshBasicMaterial({ color: 0x385e78 })
      );
      skyPanel.position.set(0, 22, 0);
      envScene.add(skyPanel);

      // Dark damp stone bounce below
      var groundPanel = new THREE.Mesh(
        new THREE.BoxGeometry(40, 1, 40),
        new THREE.MeshBasicMaterial({ color: 0x3a342c })
      );
      groundPanel.position.set(0, -14, 0);
      envScene.add(groundPanel);

      // Teal rim bounce
      var rimPanel = new THREE.Mesh(
        new THREE.BoxGeometry(12, 14, 2),
        new THREE.MeshBasicMaterial({ color: 0x3c9ca0 })
      );
      rimPanel.position.set(-16, 4, -12);
      envScene.add(rimPanel);

      var envRT = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return envRT.texture;
    } catch (e) {
      return null;
    }
  }

  window.SOLARIS.textures = {
    cloneRepeat: cloneTexRepeat,
    createAll: function (renderer) {
      var maxAniso = 1;
      try {
        maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      } catch (e) {
        maxAniso = 1;
      }

      var stone = makeMasonrySet(maxAniso, {
        seed: 101, base: '#8e8473', mortar: '#2b2c26',
        rows: 4, cols: 2, gap: 5, mossAmount: 22, wetPatches: 14, cracks: 12,
        baseRough: 205, normalStrength: 3.1
      });
      var tile = makeMasonrySet(maxAniso, {
        seed: 202, base: '#7f7a6c', mortar: '#242724',
        rows: 4, cols: 4, gap: 4, mossAmount: 18, wetPatches: 18, cracks: 14,
        baseRough: 192, normalStrength: 2.9
      });
      var darkStone = makeMasonrySet(maxAniso, {
        seed: 303, base: '#444b4f', mortar: '#1c2023',
        rows: 4, cols: 2, gap: 5, mossAmount: 16, wetPatches: 16, cracks: 10,
        baseRough: 175, normalStrength: 3.4
      });
      var obsidian = makeMasonrySet(maxAniso, {
        seed: 505, base: '#182026', mortar: '#0a0e12',
        rows: 3, cols: 3, gap: 3, veinColor: 'rgba(56, 217, 200, 0.36)',
        wetPatches: 12, cracks: 8, baseRough: 95, normalStrength: 2.4
      });
      var cliff = makeCliffRockSet(maxAniso);
      var fabricGreen = makeFabricTexture(maxAniso, '#4b6352');
      var fabricNavy = makeFabricTexture(maxAniso, '#22364d');
      var fabricPants = makeFabricTexture(maxAniso, '#2f3432');

      return {
        stone: stone,
        tile: tile,
        darkStone: darkStone,
        obsidian: obsidian,
        cliff: cliff,
        fabricGreen: fabricGreen,
        fabricNavy: fabricNavy,
        fabricPants: fabricPants,
        leatherDark: makeLeatherTexture(maxAniso, '#36261c'),
        leatherTan: makeLeatherTexture(maxAniso, '#5c412c'),
        mossMap: makeMossTexture(maxAniso),
        jadeMap: makeJadeTexture(maxAniso),
        goldMap: makeGoldTexture(maxAniso),
        woodMap: makeWoodTexture(maxAniso),
        cloudMap: makeCloudTexture(),
        shadowDisc: makeRadialTexture('rgba(8, 12, 14, 0.72)', 'rgba(8, 12, 14, 0)'),
        glowAmber: makeRadialTexture('rgba(255, 168, 72, 0.92)', 'rgba(220, 88, 16, 0)'),
        glowJade: makeRadialTexture('rgba(104, 248, 232, 0.88)', 'rgba(18, 162, 152, 0)'),
        glowGold: makeRadialTexture('rgba(255, 222, 132, 0.92)', 'rgba(204, 142, 34, 0)'),
        skyMap: makeSkyTexture(),
        makeNameTag: makeNameTagTexture,
        cloneRepeat: cloneTexRepeat,
        envMap: buildProceduralEnv(renderer)
      };
    }
  };
})();
