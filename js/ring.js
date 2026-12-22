(function () {
  const XG = (window.XG = window.XG || {});

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const GARLAND = ['#e8202a', '#ffd23f', '#2fbf4f', '#4dd0ff'];
  const SKINS = ['#f0b078', '#d08c5a', '#8a5a3a', '#f4c8a0', '#b87448'];
  const SHIRTS = ['#1a1a2e', '#26264a', '#3a1a2a', '#1a2e2a', '#2e2a1a', '#4a1a1a', '#1a3a4a'];

  // 16 family ringside spectators from assets/sprites/family_crowd.png (24x28 cells).
  // Split cleanly into left & right flanks (8 left, 8 right) in two ringside rows so
  // nobody is hidden behind the opponent in the center or blocked by corner posts.
  const CELL_W = 24;
  const CELL_H = 28;
  const FAMILY_SEATS = [
    // Back family row (drawn first, slightly smaller, completely above posts & ropes)
    // Left flank: Photo 2 family of 4
    { idx: 4,  cx: 12,  bottomY: 85,  w: 20, h: 23, phase: 0 }, // Taylor Swift shirt girl
    { idx: 5,  cx: 34,  bottomY: 85,  w: 20, h: 23, phase: 2 }, // Curly-haired mom in floral tank
    { idx: 6,  cx: 56,  bottomY: 85,  w: 20, h: 23, phase: 4 }, // Little girl in purple shirt
    { idx: 7,  cx: 78,  bottomY: 85,  w: 20, h: 23, phase: 1 }, // Red-bearded dad in black cap
    // Right flank: Photo 1's 3 standing sisters + Photo 3 mom
    { idx: 0,  cx: 178, bottomY: 85,  w: 20, h: 23, phase: 3 }, // Christmas sweatshirt girl (left)
    { idx: 1,  cx: 200, bottomY: 85,  w: 20, h: 23, phase: 5 }, // Christmas sweatshirt girl (mid)
    { idx: 2,  cx: 222, bottomY: 85,  w: 20, h: 23, phase: 1 }, // Christmas sweatshirt girl (right)
    { idx: 9,  cx: 244, bottomY: 85,  w: 20, h: 23, phase: 4 }, // Woman in gray-olive tank

    // Front ringside row (native 24x28 crisp pixels, heads cleanly above the red rope)
    // Left flank: Eric's 4 kids (skipping corner post at x 21..29)
    { idx: 15, cx: 10,  bottomY: 105, w: 24, h: 28, phase: 1 }, // Wolf hat & red plaid teen girl
    { idx: 12, cx: 40,  bottomY: 105, w: 24, h: 28, phase: 3 }, // Neon safety vest girl
    { idx: 13, cx: 62,  bottomY: 105, w: 24, h: 28, phase: 0 }, // GAP hoodie little boy
    { idx: 14, cx: 83,  bottomY: 105, w: 24, h: 28, phase: 2 }, // Dark hoodie teen boy
    // Right flank: Eric's Dad + Photo 1 mom + gray pitbull + Photo 3 little girl (skipping post at x 227..235)
    { idx: 11, cx: 173, bottomY: 105, w: 24, h: 28, phase: 2 }, // Eric's Dad (glasses & red plaid)
    { idx: 3,  cx: 195, bottomY: 105, w: 24, h: 28, phase: 4 }, // Mom with glasses & camper-van sweatshirt
    { idx: 10, cx: 216, bottomY: 105, w: 24, h: 28, phase: 0 }, // Gray pitbull with pink collar
    { idx: 8,  cx: 246, bottomY: 105, w: 24, h: 28, phase: 3 }  // Little girl in pink hoodie & overalls
  ];

  XG.buildRing = function () {
    const cv = document.createElement('canvas');
    cv.width = XG.W; cv.height = XG.H;
    const c = cv.getContext('2d');
    const R = rng(1225);

    // back wall
    XG.rect(c, 0, 32, 256, 96, '#0c0c1c');
    for (let y = 32; y < 96; y += 4) XG.rect(c, 0, y, 256, 4, y % 8 === 0 ? '#12122a' : '#0e0e22');

    // generic crowd, far rows to near rows (packs the arena behind the family & behind the opponent)
    for (let row = 0; row < 6; row++) {
      const y = 46 + row * 10;
      const step = 9 + row;
      const shade = -0.45 + row * 0.07;
      for (let x = -4 + (row % 2) * 4; x < 264; x += step) {
        const jx = x + Math.round((R() - 0.5) * 3);
        const skin = XG.mix(SKINS[Math.floor(R() * SKINS.length)], shade);
        const shirt = XG.mix(SHIRTS[Math.floor(R() * SHIRTS.length)], shade * 0.3);
        XG.rect(c, jx - 4, y + 5, 9, 8, shirt);
        XG.disc(c, jx, y + 3, 3, skin);
        const hat = R();
        if (hat < 0.2) {
          XG.rect(c, jx - 3, y, 7, 2, XG.mix('#d62828', shade * 0.5));
          XG.rect(c, jx - 1, y - 2, 3, 2, XG.mix('#d62828', shade * 0.5));
          XG.rect(c, jx + 1, y - 3, 2, 2, '#f4f4f4');
        } else if (hat < 0.3) {
          XG.rect(c, jx - 3, y, 7, 2, XG.mix('#1f9d3a', shade * 0.5));
        } else {
          XG.rect(c, jx - 3, y, 7, 2, XG.mix('#2a1a10', shade));
        }
        if (R() < 0.12) XG.rect(c, jx + 4, y + 1, 2, 6, skin);
      }
    }

    // wall banner
    XG.rect(c, 70, 34, 116, 9, '#d62828');
    XG.rect(c, 70, 42, 116, 1, '#7a1010');
    XG.text(c, 'XMAS KNOCKOUT', 128, 35, '#fff', { align: 'center' });

    // Front layer: ring apron, posts, ropes, and floor drawn in front of the live family crowd
    const fv = document.createElement('canvas');
    fv.width = XG.W; fv.height = XG.H;
    const fc = fv.getContext('2d');

    // ring back apron
    XG.rect(fc, 0, 108, 256, 16, '#181018');

    // posts and ropes
    [[22, '#d62828'], [228, '#d62828']].forEach(([x, col]) => {
      XG.rect(fc, x - 1, 84, 8, 46, '#000');
      XG.rect(fc, x, 85, 6, 44, col);
      XG.rect(fc, x + 1, 85, 2, 44, XG.mix(col, 0.35));
      XG.rect(fc, x - 2, 86, 10, 4, '#ffd23f');
    });
    [[94, '#d62828'], [104, '#f4f4f4'], [114, '#2fbf4f']].forEach(([y, col]) => {
      XG.rect(fc, 28, y - 1, 200, 5, '#000');
      XG.rect(fc, 28, y, 200, 3, col);
      XG.rect(fc, 28, y, 200, 1, XG.mix(col, 0.4));
    });

    // floor
    for (let y = 124; y < XG.H; y++) {
      const t = y - 124;
      const left = Math.round(34 - t * 0.78);
      const band = Math.floor(t / 11) % 2 === 0;
      XG.rect(fc, 0, y, 256, 1, '#0a0a12');
      XG.rect(fc, left, y, 256 - left * 2, 1, band ? '#2a8048' : '#257444');
      XG.rect(fc, left, y, 2, 1, '#ffd23f');
      XG.rect(fc, 256 - left - 2, y, 2, 1, '#ffd23f');
    }
    // floor perspective lines
    fc.fillStyle = 'rgba(255,255,255,0.10)';
    for (let k = -4; k <= 4; k++) {
      for (let y = 124; y < XG.H; y++) {
        const x = Math.round(128 + k * 14 + (k * 14) * ((y - 124) / 40));
        fc.fillRect(x, y, 1, 1);
      }
    }
    // centre logo
    XG.disc(fc, 128, 196, 22, 'rgba(255,210,63,0.18)');

    XG.ringFrontCanvas = fv;
    return cv;
  };

  // Twinkling garland, camera flashes, live cheering family spectators, and foreground ring ropes/floor.
  XG.drawRingLive = function (c, frame, flashes, cheer) {
    for (let x = 0; x < 256; x += 3) {
      const y = 36 + Math.round(Math.sin(x * 0.06) * 3) + ((x / 3) % 2 ? 1 : 0);
      XG.rect(c, x, y, 3, 1, '#0b3a14');
    }
    for (let x = 6, i = 0; x < 256; x += 12, i++) {
      const y = 38 + Math.round(Math.sin(x * 0.06) * 3);
      const on = (Math.floor(frame / 18) + i) % 3 !== 0;
      XG.rect(c, x, y + 1, 3, 3, on ? GARLAND[i % 4] : XG.mix(GARLAND[i % 4], -0.7));
    }
    flashes.forEach((f) => XG.rect(c, f.x, f.y, f.t % 2 ? 3 : 2, f.t % 2 ? 3 : 2, '#fff'));

    const sheet = XG.assets.sprites.familyCrowd;
    if (sheet) {
      const prev = c.imageSmoothingEnabled;
      c.imageSmoothingEnabled = false;
      const excited = (cheer || 0) > 0;
      for (let i = 0; i < FAMILY_SEATS.length; i++) {
        const s = FAMILY_SEATS[i];
        let bob = 0;
        if (excited) {
          bob = -(((Math.floor(frame / 4) + s.phase) % 2) ? 2 : 0);
        } else {
          // Gentle staggered ringside sway
          bob = ((Math.floor(frame / 36) + s.phase) % 6 === 0) ? -1 : 0;
        }
        const dx = Math.round(s.cx - s.w / 2);
        const dy = Math.round(s.bottomY - s.h + bob);
        c.drawImage(sheet, s.idx * CELL_W, 0, CELL_W, CELL_H, dx, dy, s.w, s.h);
      }
      c.imageSmoothingEnabled = prev;
    }

    if (XG.ringFrontCanvas) c.drawImage(XG.ringFrontCanvas, 0, 0);
  };
})();
