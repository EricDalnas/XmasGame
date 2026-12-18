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

  XG.buildRing = function () {
    const cv = document.createElement('canvas');
    cv.width = XG.W; cv.height = XG.H;
    const c = cv.getContext('2d');
    const R = rng(1225);

    // back wall
    XG.rect(c, 0, 32, 256, 96, '#0c0c1c');
    for (let y = 32; y < 96; y += 4) XG.rect(c, 0, y, 256, 4, y % 8 === 0 ? '#12122a' : '#0e0e22');

    // crowd, far rows to near rows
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

    // ring back apron
    XG.rect(c, 0, 108, 256, 16, '#181018');

    // posts and ropes
    [[22, '#d62828'], [228, '#d62828']].forEach(([x, col]) => {
      XG.rect(c, x - 1, 84, 8, 46, '#000');
      XG.rect(c, x, 85, 6, 44, col);
      XG.rect(c, x + 1, 85, 2, 44, XG.mix(col, 0.35));
      XG.rect(c, x - 2, 86, 10, 4, '#ffd23f');
    });
    [[94, '#d62828'], [104, '#f4f4f4'], [114, '#2fbf4f']].forEach(([y, col]) => {
      XG.rect(c, 28, y - 1, 200, 5, '#000');
      XG.rect(c, 28, y, 200, 3, col);
      XG.rect(c, 28, y, 200, 1, XG.mix(col, 0.4));
    });

    // floor
    for (let y = 124; y < XG.H; y++) {
      const t = y - 124;
      const left = Math.round(34 - t * 0.78);
      const band = Math.floor(t / 11) % 2 === 0;
      XG.rect(c, 0, y, 256, 1, '#0a0a12');
      XG.rect(c, left, y, 256 - left * 2, 1, band ? '#2a8048' : '#257444');
      XG.rect(c, left, y, 2, 1, '#ffd23f');
      XG.rect(c, 256 - left - 2, y, 2, 1, '#ffd23f');
    }
    // floor perspective lines
    c.fillStyle = 'rgba(255,255,255,0.10)';
    for (let k = -4; k <= 4; k++) {
      for (let y = 124; y < XG.H; y++) {
        const x = Math.round(128 + k * 14 + (k * 14) * ((y - 124) / 40));
        c.fillRect(x, y, 1, 1);
      }
    }
    // centre logo
    XG.disc(c, 128, 196, 22, 'rgba(255,210,63,0.18)');
    return cv;
  };

  // Twinkling garland and camera flashes drawn each frame.
  XG.drawRingLive = function (c, frame, flashes) {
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
  };
})();
