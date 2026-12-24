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

  // How far (px, 0 or negative) a family spectator is bobbing this frame: cheering hops or a gentle sway.
  function seatBob(frame, excited, phase) {
    if (excited) return -(((Math.floor(frame / 4) + phase) % 2) ? 2 : 0);
    return ((Math.floor(frame / 36) + phase) % 6 === 0) ? -1 : 0;
  }

  const DAD_IDX = 11;   // Eric's Dad: glasses, gray beard, red-and-white plaid (right front row)

  // Where a family spectator is drawn this frame: { cx, top, bottom, w, h, bob }.
  function seatPos(seat, frame, cheer) {
    const bob = seatBob(frame, (cheer || 0) > 0, seat.phase);
    return { cx: seat.cx, top: seat.bottomY - seat.h + bob, bottom: seat.bottomY + bob, w: seat.w, h: seat.h, bob };
  }

  XG.familyDadPos = function (frame, cheer) {
    return seatPos(FAMILY_SEATS.find((s) => s.idx === DAD_IDX), frame, cheer);
  };

  // Seats that can hold up a cheering sign: the family, except Dad (he has his own cupcake gag)
  // and the pitbull (no hands). side is 'L' or 'R'.
  XG.familySignSeats = function () {
    return FAMILY_SEATS
      .map((s, i) => ({ i, idx: s.idx, side: s.cx < 128 ? 'L' : 'R' }))
      .filter((s) => s.idx !== DAD_IDX && s.idx !== 10);
  };

  // Twinkling garland, camera flashes, live cheering family spectators, and foreground ring ropes/floor.
  // behindRopes (optional): draws crowd gags (cheering signs, Dad's cupcake) after the family
  // spectators but before the ring ropes/floor, so the ropes pass in front of them.
  XG.drawRingLive = function (c, frame, flashes, cheer, behindRopes) {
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
        const bob = seatBob(frame, excited, s.phase);
        const dx = Math.round(s.cx - s.w / 2);
        const dy = Math.round(s.bottomY - s.h + bob);
        c.drawImage(sheet, s.idx * CELL_W, 0, CELL_W, CELL_H, dx, dy, s.w, s.h);
      }
      c.imageSmoothingEnabled = prev;
    }

    if (behindRopes) behindRopes(c);
    if (XG.ringFrontCanvas) c.drawImage(XG.ringFrontCanvas, 0, 0);
  };
  // ---------------------------------------------------------------------------------------------
  // Ringside crowd gags (see crowdGags in js/config.js and the gag logic in js/fight.js).
  // fight.js draws both through drawRingLive's behindRopes hook, after the family spectators
  // but BEFORE the ring ropes, so the top rope passes in front of Dad's cupcake and the
  // sign posts (they belong to the crowd, not the ring).

  // Retro cardboard cheering sign held up over a spectator, e.g. "GO ERIC!".
  // sign: { text, seat (index into FAMILY_SEATS), color, t, dur }
  XG.drawCrowdSign = function (c, sign, frame, cheer) {
    const pos = seatPos(FAMILY_SEATS[sign.seat], frame, cheer);
    const text = String(sign.text).toUpperCase();
    const tw = XG.textWidth(text, 1);
    const w = tw + 7, h = 12;                  // 1px outline + 2px card padding around the 7px glyphs
    const left = pos.cx < 128;
    // Tuck the sign against its side of the screen so it stays clear of the opponent in the middle.
    let x = left ? Math.max(1, Math.min(pos.cx - Math.round(w / 2), 92 - w)) : Math.min(255 - w, Math.max(pos.cx - Math.round(w / 2), 164));
    x = Math.round(x);
    // Pop up quickly over the first 8 frames, drop away over the last 8.
    const rise = Math.min(1, sign.t / 8, (sign.dur - sign.t) / 8);
    // High in the crowd, above the back family row's heads (top ~62) and below the garland / HUD.
    const y = 45 + Math.round((1 - Math.max(0, rise)) * 12);
    const sway = ((Math.floor(frame / 20) + sign.seat) % 4 === 1) ? 1 : 0;   // tiny handheld wobble

    // sign post runs all the way down to the bottom of the spectator's row, so it never looks
    // like it's floating (front-row posts disappear behind the top rope on the way down)
    // keep the post under the sign even when the sign is tucked toward the screen edge
    const sx = Math.max(x + 3, Math.min(x + w - 4, Math.round(pos.cx)));
    XG.rect(c, sx - 1, y + h - 1, 3, Math.max(0, pos.bottom - (y + h - 1)), '#3a2412');
    XG.rect(c, sx, y + h - 1, 1, Math.max(0, pos.bottom - (y + h - 1)), '#8a5a30');

    const yy = y + sway;
    XG.rect(c, x, yy, w, h, '#2a1a0c');                 // dark outline
    XG.rect(c, x + 1, yy + 1, w - 2, h - 2, '#f6efdc');  // cardboard
    XG.rect(c, x + 1, yy + h - 2, w - 2, 1, '#d8ccb0');  // shaded bottom edge
    XG.rect(c, x + 2, yy + 1, w - 4, 1, '#fffaf0');      // lit top edge
    XG.text(c, text, x + Math.round((w - tw) / 2), yy + 3, sign.color || '#d62828');
  };

  // Pixel-art cupcake, 13 x 16. F = frosting, B = bare cake top, W = wrapper.
  const CUPCAKE_FROSTED = [
    '......K......',
    '.....KRK.....',
    '.....KRK.....',
    '....KFFFK....',
    '...KFFFFFK...',
    '..KFFFFFFFK..',
    '.KFWFFFFFFFK.',
    '.KFFFFFFFFFFK',
    'KFFFFFFFFFFFK',
    'KFwFFwFFwFFFK',
    '.KKKKKKKKKKK.',
    '.KWRWRWRWRWK.',
    '.KRWRWRWRWRK.',
    '..KWRWRWRWK..',
    '..KRWRWRWRK..',
    '...KKKKKKK...'
  ];
  const CUPCAKE_BARE = [
    '.............',
    '.............',
    '.............',
    '.............',
    '.............',
    '.............',
    '...KKKKKKK...',
    '..KBBbBBBBK..',
    '.KBBBBBbBBBK.',
    '.KbBBBBBBBbK.',
    '.KKKKKKKKKKK.',
    '.KWRWRWRWRWK.',
    '.KRWRWRWRWRK.',
    '..KWRWRWRWK..',
    '..KRWRWRWRK..',
    '...KKKKKKK...'
  ];
  const CUPCAKE_PAL = {
    K: '#1a0c10', R: '#e8202a', F: '#ff8fc4', f: '#ffd1e8', W: '#f7e3b8',
    B: '#d69a55', b: '#a86a34'
  };
  // wrapper stripes: cream / red so the fluted cup reads as a cupcake wrapper
  CUPCAKE_PAL.w = '#ffd1e8';

  // cup: { state: 'frosted' | 'poof' | 'bare', poofT, poofDur }
  XG.drawDadCupcake = function (c, cup, frame, cheer) {
    const dad = XG.familyDadPos(frame, cheer);
    const CW = 13, CH = 16;
    // Held up in front of Dad, centred on him; drawn behind the top rope, which crosses the wrapper.
    const x = Math.round(dad.cx - CW / 2);
    const y = Math.round(dad.top + 7);
    const rows = cup.state === 'frosted' ? CUPCAKE_FROSTED : CUPCAKE_BARE;
    // little pop when it first appears
    XG.sprite(c, rows, CUPCAKE_PAL, x, y, 1);
    if (cup.state === 'frosted') {
      // sprinkle dots on the frosting
      XG.rect(c, x + 4, y + 6, 1, 1, '#4dd0ff');
      XG.rect(c, x + 8, y + 5, 1, 1, '#ffe14d');
      XG.rect(c, x + 9, y + 8, 1, 1, '#5ad15a');
    }
    if (cup.state === 'poof') {
      // frosting crumbs / sparkle flying off
      const k = cup.poofT;
      const bits = [[-3, -2], [3, -3], [0, -5], [-5, 1], [5, 0], [2, -1]];
      bits.forEach(([bx, by], i) => {
        const px = x + 6 + bx + Math.round(bx * k / 6);
        const py = y + 7 + by - Math.round(k / 4) + (i % 2);
        XG.rect(c, px, py, 1, 1, i % 2 ? '#ffffff' : '#ff8fc4');
      });
    }
  };
})();
