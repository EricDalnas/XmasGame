(function () {
  // 16-bit Super Punch-Out!!-style "getting to Judy's house" travel cutscenes.
  // Modular per fighter: jeff, jeremy, eric, kevin.
  // Each cutscene scrolls through a multi-layer 16-bit winter twilight neighborhood
  // and ends right in front of Judy's pixel-art house (#41), waiting for tap/Enter.
  const XG = (window.XG = window.XG || {});
  const W = 256, H = 224;
  const ROAD_TOP = 158;
  const GROUND = 186;
  const CAPTION_Y = 200;

  // ---------- 16-bit sprite sheets ----------
  const SHEETS = {
    house: 'assets/sprites/judy_house.png',
    truck: 'assets/sprites/jeff_truck.png',
    daughter: 'assets/sprites/jeff_daughter.png',
    blade: 'assets/sprites/jeff_blade.png',
    jeremy: 'assets/sprites/jeremy_pull.png',
    plow: 'assets/sprites/jeremy_plow_truck.png',
    bike: 'assets/sprites/eric_bike.png',
    pack: 'assets/sprites/eric_pack.png',
    boy: 'assets/sprites/eric_boy.png',
    kevinTruck: 'assets/sprites/kevin_truck.png',
    kevinGirls: 'assets/sprites/kevin_girls.png',
    ball: 'assets/sprites/soccer_ball.png'
  };
  const img = {};
  let loading = null;
  function load() {
    if (loading) return loading;
    loading = Promise.all(Object.keys(SHEETS).map((k) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { img[k] = im; res(); };
      im.onerror = () => { console.warn('missing image', SHEETS[k]); res(); };
      im.src = SHEETS[k];
    })));
    return loading;
  }

  function cfg(id, key, fallback) { return XG.cfg('travelCutscenes.' + id + '.' + key, fallback); }
  function rect(c, x, y, w, h, col) { XG.rect(c, x, y, w, h, col); }
  function frame(c, im, i, fw, fh, x, y) {
    if (im) c.drawImage(im, i * fw, 0, fw, fh, Math.round(x), Math.round(y), fw, fh);
  }

  // ---------- 16-bit multi-layer parallax winter twilight ----------
  const SKY_BANDS = [
    '#050618', '#070922', '#0a0d2d', '#0d1238', '#111844', '#162052',
    '#1c2960', '#23336e', '#2b3e7c', '#354988', '#425692', '#50649c'
  ];
  function nightSky(c) {
    const bh = 10;
    for (let i = 0; i < SKY_BANDS.length; i++) rect(c, 0, i * bh, W, bh, SKY_BANDS[i]);
    rect(c, 0, 120, W, 16, '#5c70a4');
  }

  function starsAndMoon(c, t, scroll) {
    for (let i = 0; i < 42; i++) {
      const x = (((i * 53 + 17) - Math.floor(scroll * 0.03)) % W + W) % W;
      const y = (i * 29 + 5) % 86;
      const phase = (Math.floor(t / 10) + i * 3) % 12;
      const col = phase === 0 ? '#ffffff' : (phase < 4 ? '#c8d6ff' : '#7b8ac0');
      rect(c, x, y, 1, 1, col);
      if (phase === 0 && i % 5 === 0) {
        rect(c, x - 1, y, 3, 1, 'rgba(255,255,255,0.45)');
        rect(c, x, y - 1, 1, 3, 'rgba(255,255,255,0.45)');
      }
    }
    // glowing crescent moon with 16-bit soft halo
    c.fillStyle = 'rgba(244,240,192,0.08)';
    c.beginPath(); c.arc(216, 26, 22, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(244,240,192,0.14)';
    c.beginPath(); c.arc(216, 26, 15, 0, Math.PI * 2); c.fill();
    XG.disc(c, 216, 26, 10, '#f8f2c4');
    XG.disc(c, 220, 23, 8, '#0b1032');
  }

  function distantMountains(c, scroll) {
    // snow-capped mountain ridge with moonlight rim
    const off = Math.floor(scroll * 0.12) % 128;
    for (let x = -off - 128; x < W + 128; x += 128) {
      c.fillStyle = '#1b2654';
      c.beginPath(); c.moveTo(x, 126); c.lineTo(x + 38, 92); c.lineTo(x + 76, 114);
      c.lineTo(x + 104, 96); c.lineTo(x + 128, 126); c.fill();
      // moonlight snow caps
      c.fillStyle = '#4e649c';
      c.beginPath(); c.moveTo(x + 38, 92); c.lineTo(x + 26, 103); c.lineTo(x + 36, 101); c.lineTo(x + 48, 104); c.fill();
      c.beginPath(); c.moveTo(x + 104, 96); c.lineTo(x + 95, 105); c.lineTo(x + 103, 103); c.lineTo(x + 111, 105); c.fill();
    }
  }

  function midHillsAndVillage(c, scroll, t) {
    // rolling snowy midground hills + layered pines + cozy lit houses
    const off = Math.floor(scroll * 0.32) % 128;
    for (let x = -off - 128; x < W + 128; x += 128) {
      // distant dark pine cluster
      for (const px of [6, 22, 92, 108]) {
        const h = px === 22 || px === 108 ? 22 : 16;
        rect(c, x + px + 5, 124, 3, 7, '#2c1e16');
        c.fillStyle = '#143828';
        c.beginPath(); c.moveTo(x + px, 124); c.lineTo(x + px + 6, 124 - h); c.lineTo(x + px + 13, 124); c.fill();
        c.fillStyle = '#20523a';
        c.beginPath(); c.moveTo(x + px + 2, 120); c.lineTo(x + px + 6, 124 - h); c.lineTo(x + px + 10, 120); c.fill();
        // snow ledges on pine
        rect(c, x + px + 4, 124 - h + 4, 5, 1, '#dce8fa');
        rect(c, x + px + 2, 124 - h + 10, 8, 1, '#c4d4ee');
      }
      // cozy neighborhood house
      const hx = x + 42;
      rect(c, hx, 110, 44, 20, '#363c66');
      rect(c, hx, 110, 44, 2, '#242848');
      c.fillStyle = '#222848';
      c.beginPath(); c.moveTo(hx - 4, 111); c.lineTo(hx + 22, 96); c.lineTo(hx + 48, 111); c.fill();
      c.fillStyle = '#dce8fa';
      c.beginPath(); c.moveTo(hx - 4, 110); c.lineTo(hx + 22, 95); c.lineTo(hx + 48, 110); c.lineTo(hx + 45, 111); c.lineTo(hx + 22, 98); c.lineTo(hx - 1, 111); c.fill();
      // warm glowing windows
      rect(c, hx + 6, 115, 8, 8, '#ffc848'); rect(c, hx + 7, 116, 3, 3, '#fff2a4');
      rect(c, hx + 30, 115, 8, 8, '#ffc848'); rect(c, hx + 31, 116, 3, 3, '#fff2a4');
      rect(c, hx + 19, 118, 6, 12, '#1e1c32');
      // twinkling roof lights
      const cols = ['#ff3844', '#3ce864', '#ffd838', '#46b0ff'];
      for (let i = 0; i < 7; i++) {
        const bright = ((Math.floor(t / 12) + i) % 3) !== 0;
        rect(c, hx + 1 + i * 7, 110, 2, 2, bright ? cols[i % 4] : '#404868');
      }
    }
  }

  function roadsideLandmarks(c, scroll, hideNearHouse, houseX) {
    // Near-field New England roadside details: stone walls, split-rail fences, snowy pines, mailboxes
    const off = Math.floor(scroll * 0.72) % 192;
    for (let x = -off - 192; x < W + 192; x += 192) {
      if (hideNearHouse && x + 160 > houseX - 24) continue;
      // New England stone wall (0..64)
      for (let sx = 0; sx < 58; sx += 8) {
        rect(c, x + sx, 141, 7, 5, (sx % 16 === 0) ? '#7a8292' : '#646c7c');
        rect(c, x + sx + 1, 141, 5, 1, '#9ca4b4');
        rect(c, x + sx, 146, 7, 5, (sx % 16 === 0) ? '#5a6270' : '#6e7686');
        rect(c, x + sx, 139, 8, 2, '#edf4ff');   // snow cap on stone wall
      }
      // tall snow-laden foreground pine (76)
      const px = x + 76;
      rect(c, px + 8, 138, 4, 14, '#362218');
      c.fillStyle = '#18442a';
      [[0, 140, 16], [2, 130, 14], [4, 121, 12]].forEach(([dx, y, h]) => {
        c.beginPath(); c.moveTo(px + dx, y); c.lineTo(px + 10, y - h); c.lineTo(px + 20 - dx, y); c.fill();
        rect(c, px + dx + 3, y - 4, 14 - dx * 2, 2, '#e6f0ff');
      });
      // wooden split-rail fence (110..168)
      const fx = x + 110;
      for (let i = 0; i < 4; i++) {
        rect(c, fx + i * 18, 136, 3, 15, '#5c3c24');
        rect(c, fx + i * 18, 135, 3, 2, '#ffffff');
      }
      rect(c, fx, 140, 56, 2, '#785032'); rect(c, fx, 139, 56, 1, '#e6f0ff');
      rect(c, fx, 146, 56, 2, '#6a4428');
      // snowy roadside mailbox (174)
      rect(c, x + 176, 139, 2, 13, '#4e3422');
      rect(c, x + 173, 135, 9, 5, '#343c4c');
      rect(c, x + 173, 134, 9, 1, '#ffffff');
      rect(c, x + 179, 136, 2, 3, '#e03030');  // red flag
    }
  }

  function street(c, scroll) {
    // shaded snowbank verge
    rect(c, 0, 130, W, 6, '#eef4ff');
    rect(c, 0, 136, W, 12, '#dce6f8');
    rect(c, 0, 148, W, 6, '#c2d0ea');
    rect(c, 0, ROAD_TOP - 4, W, 4, '#9aa8c4');            // curb shadow
    rect(c, 0, ROAD_TOP - 4, W, 1, '#eef4ff');            // curb top highlight
    // 16-bit textured asphalt road
    rect(c, 0, ROAD_TOP, W, 34, '#323646');
    rect(c, 0, ROAD_TOP, W, 2, '#484e62');
    rect(c, 0, ROAD_TOP + 26, W, 8, '#282c3a');
    // painted yellow center dashes
    const off = Math.floor(scroll) % 44;
    for (let x = -off; x < W; x += 44) {
      rect(c, x, 174, 22, 2, '#e2cc54');
      rect(c, x, 174, 22, 1, '#fff090');
    }
    // asphalt grain & slush flecks
    const go = Math.floor(scroll * 0.95) % 64;
    for (let x = -go; x < W; x += 64) {
      rect(c, x + 8, ROAD_TOP + 4, 6, 1, '#4a5064');
      rect(c, x + 36, ROAD_TOP + 10, 4, 1, '#242834');
      rect(c, x + 20, 184, 9, 1, '#586078');
      rect(c, x + 50, 187, 7, 1, '#242834');
    }
    // foreground snowy shoulder
    rect(c, 0, 192, W, 3, '#e8f0fc');
    rect(c, 0, 195, W, 5, '#c2d0ea');
  }

  function lamps(c, scroll) {
    const off = Math.floor(scroll * 0.85) % 144;
    for (let x = -off - 144; x < W + 144; x += 144) {
      const lx = x + 108;
      rect(c, lx, 88, 3, 70, '#1e2230');
      rect(c, lx, 88, 1, 70, '#3a4258');        // metallic pole highlight
      rect(c, lx - 4, 86, 11, 3, '#1a1e2a');    // ornate cap
      rect(c, lx - 2, 89, 7, 5, '#fff4a8');     // lantern glass
      rect(c, lx - 1, 90, 5, 3, '#ffffff');
      // warm glowing light cone + road pool
      c.fillStyle = 'rgba(255,224,132,0.12)';
      c.beginPath(); c.moveTo(lx - 2, 94); c.lineTo(lx - 22, 162); c.lineTo(lx + 26, 162); c.lineTo(lx + 5, 94); c.fill();
      c.fillStyle = 'rgba(255,224,132,0.10)';
      c.beginPath(); c.ellipse(lx + 2, 164, 20, 4, 0, 0, Math.PI * 2); c.fill();
    }
  }

  function drawHouse16(c, s, houseStop) {
    const hx = Math.round(houseStop - s.scroll + 6);
    if (hx >= W + 24 || !img.house) return hx;
    const hy = GROUND + 2 - 160;
    c.drawImage(img.house, hx, hy);
    // animated twinkling Christmas light halos along the eaves!
    const lights = ['rgba(255,60,72,0.45)', 'rgba(60,232,100,0.45)', 'rgba(255,216,56,0.45)', 'rgba(70,176,255,0.45)', 'rgba(255,112,216,0.45)'];
    for (let i = 0, x = 44; x < 238; i++, x += 7) {
      if ((Math.floor(s.t / 14) + i) % 2 === 0) {
        c.fillStyle = lights[i % lights.length];
        c.beginPath(); c.arc(hx + x, hy + 83, 3.2, 0, Math.PI * 2); c.fill();
      }
    }
    // animated curling chimney smoke
    for (let i = 0; i < 4; i++) {
      const k = (s.t * 0.45 + i * 16) % 64;
      const sx = hx + 188 + Math.sin(k * 0.12 + i) * 4 + k * 0.14;
      const sy = hy + 14 - k * 0.45;
      c.fillStyle = 'rgba(220,230,248,' + (0.42 * (1 - k / 64)).toFixed(2) + ')';
      c.beginPath(); c.arc(sx, sy, 2 + k * 0.06, 0, Math.PI * 2); c.fill();
    }
    return hx;
  }

  function steam(c, x, y, t, n) {
    for (let i = 0; i < n; i++) {
      const k = (t * 0.85 + i * 15) % 60;
      const sx = x + Math.sin(k * 0.16 + i) * 4 + k * 0.1;
      const sy = y - k * 0.58;
      const a = k > 44 ? 0.35 : 0.78;
      c.fillStyle = 'rgba(235,242,255,' + a + ')';
      c.beginPath(); c.arc(sx, sy, 2.2 + k * 0.08, 0, Math.PI * 2); c.fill();
    }
  }

  function caption(c, text, col) {
    rect(c, 0, CAPTION_Y - 6, W, H - CAPTION_Y + 6, '#080814');
    rect(c, 0, CAPTION_Y - 6, W, 1, '#6874a8');
    rect(c, 0, CAPTION_Y - 5, W, 1, '#283050');
    if (!text) return;
    const lines = Array.isArray(text) ? text : [text];
    lines.forEach((l, i) => XG.text(c, l, 128, CAPTION_Y + (lines.length > 1 ? -1 + i * 10 : 2), col || '#fff', { align: 'center', outline: '#000' }));
  }

  function arrivalPrompt(c, s, id) {
    if (s.phaseT > cfg(id, 'finalDelayFrames', 60) && Math.floor(s.t / 28) % 2 === 0) {
      XG.text(c, XG.isTouch ? 'TAP TO CONTINUE' : 'PRESS ENTER TO CONTINUE', 128, 5, '#fff', { align: 'center', outline: '#000' });
    }
  }

  // ---------- 16-bit road obstacles for Jeff ----------
  const OBSTACLES = {
    snowbank(c, x) {
      c.fillStyle = '#dce8fa';
      c.beginPath(); c.moveTo(x - 2, GROUND + 2); c.quadraticCurveTo(x + 13, GROUND - 19, x + 28, GROUND + 2); c.fill();
      c.fillStyle = '#a8bcdb';
      c.beginPath(); c.moveTo(x + 13, GROUND - 9); c.quadraticCurveTo(x + 22, GROUND - 4, x + 28, GROUND + 2); c.lineTo(x + 14, GROUND + 2); c.fill();
      rect(c, x + 6, GROUND - 10, 7, 2, '#ffffff');
    },
    cone(c, x) {
      c.fillStyle = '#f87818';
      c.beginPath(); c.moveTo(x + 3, GROUND + 1); c.lineTo(x + 8, GROUND - 18); c.lineTo(x + 12, GROUND - 18); c.lineTo(x + 17, GROUND + 1); c.fill();
      c.fillStyle = '#c04e08';
      c.beginPath(); c.moveTo(x + 11, GROUND - 18); c.lineTo(x + 12, GROUND - 18); c.lineTo(x + 17, GROUND + 1); c.lineTo(x + 12, GROUND + 1); c.fill();
      rect(c, x + 6, GROUND - 12, 8, 3, '#ffffff');
      rect(c, x + 1, GROUND, 18, 2, '#c04e08');
      rect(c, x + 1, GROUND, 18, 1, '#ffa858');
    },
    sign(c, x) {
      rect(c, x + 2, GROUND - 2, 26, 4, '#10121a');
      rect(c, x + 4, GROUND - 1, 22, 2, '#06080c');
      rect(c, x - 2, GROUND - 6, 30, 2, '#9aa4b4');
      rect(c, x + 19, GROUND - 17, 15, 12, '#f0c224');
      rect(c, x + 20, GROUND - 16, 13, 10, '#ffe058');
      rect(c, x + 24, GROUND - 12, 6, 1, '#1a1a20'); rect(c, x + 26, GROUND - 14, 2, 5, '#1a1a20');
    },
    gift(c, x) {
      rect(c, x, GROUND - 16, 20, 17, '#c8202c');
      rect(c, x + 1, GROUND - 15, 14, 15, '#e83440');
      rect(c, x + 8, GROUND - 16, 4, 17, '#2cc050');
      rect(c, x, GROUND - 9, 20, 3, '#2cc050');
      rect(c, x + 5, GROUND - 20, 4, 4, '#3ee064'); rect(c, x + 11, GROUND - 20, 4, 4, '#2cc050');
      rect(c, x + 9, GROUND - 19, 2, 3, '#ffe048');
    },
    log(c, x) {
      rect(c, x, GROUND - 10, 24, 11, '#5c3820');
      rect(c, x + 1, GROUND - 9, 22, 4, '#7c4e2e');
      rect(c, x + 2, GROUND - 11, 18, 2, '#eef4ff');
      XG.disc(c, x + 23, GROUND - 5, 5, '#9a6840');
      XG.disc(c, x + 23, GROUND - 5, 2, '#6a4224');
    }
  };

  // ================================================================ 1. JEFF (~29s)
  const JEFF = {
    obstacles: [
      { at: 260, kind: 'snowbank', w: 26 },
      { at: 560, kind: 'cone', w: 18 },
      { at: 880, kind: 'sign', w: 30 },
      { at: 1200, kind: 'gift', w: 20 },
      { at: 1520, kind: 'log', w: 24 },
      { at: 1840, kind: 'snowbank', w: 26 },
      { at: 2160, kind: 'cone', w: 18 },
      { at: 2480, kind: 'gift', w: 20 },
      { at: 2800, kind: 'sign', w: 30 },
      { at: 3100, kind: 'log', w: 24 },
      { at: 3400, kind: 'snowbank', w: 26 },
      { at: 3680, kind: 'gift', w: 20 }
    ],
    houseStop: 3970,

    update(s) {
      const A1 = cfg('jeff', 'act1Frames', 168);
      if (s.phase === 'truck' && s.t >= A1) { s.phase = 'ride'; s.phaseT = 0; }
      if (s.phase === 'ride') {
        const remain = this.houseStop - s.scroll;
        const cruise = cfg('jeff', 'rideSpeed', 3.15);
        const speed = remain < 150 ? Math.max(0.6, cruise * remain / 150) : cruise;
        s.scroll += speed;
        const next = this.obstacles.find((o) => !o.jumped && o.at + o.w > s.scroll - 10);
        if (next && !s.air && next.at - s.scroll < 26 && remain > 150) {
          next.jumped = true; s.air = 1; s.vy = -4.8; s.jy = 0;
          XG.audio.sfx('jump');
        }
        if (s.air) {
          s.jy += s.vy; s.vy += 0.3;
          if (s.jy >= 0) {
            s.jy = 0; s.air = 0; s.landT = 10;
            for (let i = 0; i < 7; i++) s.sparks.push({ x: s.jeffX + 10 + Math.random() * 22, y: GROUND, vx: -1 - Math.random() * 2.2, vy: -0.6 - Math.random() * 1.6, life: 10 + Math.random() * 6 });
            XG.audio.sfx('land');
          }
        }
        if (remain <= 0.6) { s.scroll = this.houseStop; s.phase = 'arrive'; s.phaseT = 0; s.skid = 26; XG.audio.sfx('skid'); }
      }
      if (s.phase === 'arrive' && s.skid > 0) {
        s.skid--;
        s.jeffX += 0.5;
        if (s.skid % 3 === 0) s.sparks.push({ x: s.jeffX + 8, y: GROUND, vx: -1.6, vy: -1, life: 10 });
      }
      if (s.landT > 0) s.landT--;
      s.sparks.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life--; });
      s.sparks = s.sparks.filter((p) => p.life > 0);
    },

    drawSparks(c, s) {
      s.sparks.forEach((p) => rect(c, p.x, p.y, 2, 1, p.life > 8 ? '#fff8c8' : '#ffaa30'));
    },

    drawTruckAct(c, s) {
      const t = s.t;
      nightSky(c); starsAndMoon(c, t, 0); distantMountains(c, 0); midHillsAndVillage(c, 40, t);
      roadsideLandmarks(c, 16, false, 999);
      street(c, 0); lamps(c, 30);
      const tx = 14, ty = GROUND + 2 - 53;
      const wave = Math.floor(t / 15) % 2;
      frame(c, img.daughter, wave, 36, 36, tx + 10, ty - 11 + (wave ? 1 : 0));
      frame(c, img.truck, 0, 126, 56, tx, ty);
      steam(c, tx + 112, ty + 14, t, 4);
      const A1 = cfg('jeff', 'act1Frames', 168);
      const push = Math.max(0, t - (A1 - 40));
      const jx = 148 + push * push * 0.06;
      const stride = Math.floor(t / 7) % 2;
      if (jx < W + 10) frame(c, img.blade, push > 0 ? stride : (Math.floor(t / 28) % 2), 44, 48, jx, GROUND + 2 - 46);
      caption(c, cfg('jeff', 'caption1', ["TRUCK'S SMASHED...", "TIME TO BLADE TO MOM'S!"]), '#ffd23f');
    },

    drawRide(c, s) {
      const t = s.t, sc = s.scroll;
      nightSky(c); starsAndMoon(c, t, sc); distantMountains(c, sc); midHillsAndVillage(c, sc, t);
      const hx = Math.round(this.houseStop - sc + 6);
      roadsideLandmarks(c, sc, hx < W + 30, hx);
      street(c, sc); lamps(c, sc);
      drawHouse16(c, s, this.houseStop);

      this.obstacles.forEach((o) => {
        const x = Math.round(o.at - sc + s.jeffX + 12);
        if (x > -40 && x < W + 12) OBSTACLES[o.kind](c, x);
      });

      const bob = s.air ? 0 : (Math.floor(t / 6) % 2);
      const pose = s.air ? 2 : Math.floor(t / 6) % 2;
      frame(c, img.blade, pose, 44, 48, s.jeffX, GROUND + 2 - 46 + Math.round(s.jy) + bob);
      this.drawSparks(c, s);

      const p = s.scroll / this.houseStop;
      let txt = '';
      if (p > 0.14 && p < 0.38) txt = cfg('jeff', 'caption2', 'NOTHING STOPS JOE COOL...');
      else if (p > 0.52 && p < 0.78) txt = cfg('jeff', 'captionMid', 'ROLLING DEEP THROUGH THE SNOW!');
      caption(c, txt, '#4dd0ff');
    },

    drawArrive(c, s) {
      const t = s.t, sc = s.scroll;
      nightSky(c); starsAndMoon(c, t, sc); distantMountains(c, sc); midHillsAndVillage(c, sc, t);
      street(c, sc); lamps(c, sc);
      drawHouse16(c, s, this.houseStop);
      frame(c, img.blade, s.skid > 0 ? 1 : 0, 44, 48, s.jeffX, GROUND + 2 - 46);
      this.drawSparks(c, s);
      caption(c, cfg('jeff', 'caption3', ["MADE IT TO JUDY'S!", "TIME FOR THE MAIN EVENT!"]), '#ffd23f');
      arrivalPrompt(c, s, 'jeff');
    },

    draw(c, s) {
      if (s.phase === 'truck') this.drawTruckAct(c, s);
      else if (s.phase === 'ride') this.drawRide(c, s);
      else this.drawArrive(c, s);
    }
  };

  // ---------- Shared helper for Jeremy, Eric, and Kevin ----------
  const PACK = {
    older: [0, 20, 42], young: [40, 18, 34], son: [76, 22, 44], doodleWhite: [120, 32, 24], doodleTri: [184, 32, 24]
  };
  function packFrame(c, key, f, x, y) {
    const [sx, w, h] = PACK[key];
    if (img.pack) c.drawImage(img.pack, sx + (f ? w : 0), 44 - h, w, h, Math.round(x), Math.round(y), w, h);
  }

  function makeTrip(id, spec) {
    return {
      obstacles: [],
      houseStop: spec.houseStop,
      update(s) {
        if (s.phase === 'truck') { s.phase = 'ride'; s.phaseT = 0; }
        if (s.phase === 'ride') {
          const remain = spec.houseStop - s.scroll;
          const cruise = cfg(id, 'rideSpeed', spec.speed);
          s.scroll += remain < 150 ? Math.max(0.6, cruise * remain / 150) : cruise;
          if (remain <= 0.6) { s.scroll = spec.houseStop; s.phase = 'arrive'; s.phaseT = 0; s.skid = 20; XG.audio.sfx('skid'); }
        }
        if (s.phase === 'arrive' && s.skid > 0) s.skid--;
        if (spec.update) spec.update(s);
      },
      draw(c, s) {
        const t = s.t, sc = s.scroll;
        nightSky(c); starsAndMoon(c, t, sc); distantMountains(c, sc); midHillsAndVillage(c, sc, t);
        const hx = Math.round(spec.houseStop - sc + 6);
        roadsideLandmarks(c, sc, hx < W + 30, hx);
        street(c, sc); lamps(c, sc);
        drawHouse16(c, s, spec.houseStop);
        const stopped = s.phase === 'arrive';
        spec.drawCast(c, s, stopped);
        if (stopped) {
          const arrTxt = spec.arriveCaption ? spec.arriveCaption(s) : cfg(id, 'caption2', ["MADE IT TO JUDY'S!", "TIME FOR THE MAIN EVENT!"]);
          caption(c, arrTxt, '#ffd23f');
          arrivalPrompt(c, s, id);
        } else {
          const txt = spec.rideCaption ? spec.rideCaption(s) : cfg(id, 'caption1', spec.caption);
          caption(c, txt, spec.captionCol || '#ffd23f');
        }
        if (spec.overlay) spec.overlay(c, s);
      }
    };
  }

  // ================================================================ 2. JEREMY (~31.7s)
  const JEREMY = makeTrip('jeremy', {
    houseStop: 2720,
    speed: 1.5,
    caption: ['PLOW TRUCK OVERHEATED...', 'THE WALL PULLS IT HIMSELF!'],
    rideCaption(s) {
      const p = s.scroll / 2720;
      if (p > 0.55 && p < 0.85) return cfg('jeremy', 'captionMid', ['SNOW PLOW + 3 GIRLS...', 'NO PROBLEM FOR THE WALL!']);
      return cfg('jeremy', 'caption1', ['PLOW TRUCK OVERHEATED...', 'THE WALL PULLS IT HIMSELF!']);
    },
    drawCast(c, s, stopped) {
      const t = s.t;
      const strain = stopped ? 0 : Math.floor(t / 9) % 3;
      const bob = !stopped && strain === 1 ? 1 : 0;
      const tx = 14, ty = GROUND + 2 - 58;
      const jx = 166, jy = GROUND + 2 - 50;
      frame(c, img.plow, Math.floor(t / 16) % 2, 142, 60, tx, ty);
      steam(c, tx + 108, ty + 21, t, 5);
      // snow spray & sparks under the yellow plow blade while moving
      if (!stopped) {
        for (let i = 0; i < 4; i++) {
          const k = (t + i * 5) % 16;
          rect(c, tx + 136 - k * 0.8, GROUND - 1 - (k % 5), 2, 2, i % 2 === 0 ? '#eef4ff' : '#ffd860');
        }
      }
      // taut shaded tow rope from plow mount to Jeremy's shoulder
      c.strokeStyle = '#6c4820'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tx + 124, ty + 42); c.quadraticCurveTo((tx + 124 + jx) / 2, ty + 44, jx + 24, jy + 18 + bob); c.stroke();
      c.strokeStyle = '#d4a660'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(tx + 124, ty + 41); c.quadraticCurveTo((tx + 124 + jx) / 2, ty + 43, jx + 24, jy + 17 + bob); c.stroke();
      frame(c, img.jeremy, strain, 48, 52, jx, jy + bob);
      // effort sweat drops while hauling
      if (!stopped && Math.floor(t / 12) % 2 === 0) {
        rect(c, jx + 17, jy + 5 + (t % 6), 1, 2, '#9ce0ff');
      }
    }
  });

  // ================================================================ 3. ERIC (~27.1s + 2s delay then 5yo boy runs to front!)
  const ERIC = makeTrip('eric', {
    houseStop: 3746,
    speed: 2.4,
    caption: 'KING ERIC LEADS THE PACK!',
    captionCol: '#4dd0ff',
    rideCaption(s) {
      const p = s.scroll / 3746;
      if (p > 0.50 && p < 0.82) return cfg('eric', 'captionMid', ['3 KIDS AND 2 DOODLES...', 'TRYING TO KEEP UP!']);
      return cfg('eric', 'caption1', 'KING ERIC LEADS THE PACK!');
    },
    arriveCaption(s) {
      if ((s.boyArrivedT || 0) > 0) return cfg('eric', 'captionBoy', ['OH... MAKE THAT 4 KIDS!', "YOU'RE BABYSITTING, MOM!"]);
      return cfg('eric', 'caption2', ['MOM, NEED YOU TO BABYSIT!', 'WATCH THE KIDS & DOGS!']);
    },
    update(s) {
      if (s.phase === 'arrive') {
        const delay = cfg('eric', 'boyDelayFrames', 120);   // 2.0 seconds after stopping at Judy's!
        if (s.phaseT >= delay) {
          if (s.boyX == null) s.boyX = -18;
          const targetX = 204;                              // right alongside Eric at the front!
          if (s.boyX < targetX) {
            s.boyX = Math.min(targetX, s.boyX + 2.0);
          } else {
            s.boyArrivedT = (s.boyArrivedT || 0) + 1;
          }
        }
      }
    },
    drawCast(c, s, stopped) {
      const t = s.t;
      const run = stopped ? 0 : Math.floor(t / 7) % 2;
      const pedal = stopped ? 0 : Math.floor(t / 6) % 2;
      const bx = 142, by = GROUND + 2 - 49;
      // bright glowing translucent headlight cone on the snowy road!
      c.fillStyle = 'rgba(255,244,176,0.22)';
      c.beginPath(); c.moveTo(bx + 50, by + 19); c.lineTo(bx + 128, by + 26); c.lineTo(bx + 128, by + 48); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,250,210,0.20)';
      c.beginPath(); c.ellipse(bx + 98, GROUND - 2, 32, 5, 0, 0, Math.PI * 2); c.fill();
      const hop = (k) => stopped ? 0 : -Math.abs(Math.round(Math.sin((t + k) * 0.25) * 2));
      packFrame(c, 'doodleWhite', run, 108, GROUND + 1 - 24 + hop(0));
      packFrame(c, 'older', run, 76, GROUND + 2 - 42 + hop(3));
      packFrame(c, 'son', run ^ 1, 50, GROUND + 2 - 44 + hop(6));
      packFrame(c, 'young', run, 28, GROUND + 2 - 34 + hop(9));
      packFrame(c, 'doodleTri', run ^ 1, 2, GROUND + 1 - 24 + hop(2));
      frame(c, img.bike, pedal, 64, 50, bx, by + (stopped ? 0 : run));
      // 5-year-old boy enters 2.0s after arrival and sprints ALL THE WAY to Eric's side at the front!
      if (stopped && s.boyX != null) {
        const running = s.boyX < 204;
        const f = running ? Math.floor(t / 5) % 2 : 2;   // frame 2 = happy wave!
        const by2 = GROUND + 2 - 30 - (running ? (f ? 2 : 0) : 0);
        frame(c, img.boy, f, 18, 30, s.boyX, by2);
        // cute catch-up breath puff right when he arrives alongside Eric!
        if (!running && (s.boyArrivedT || 0) < 75) {
          const k = (s.boyArrivedT || 0) % 25;
          c.fillStyle = 'rgba(235,244,255,' + (0.75 * (1 - k / 25)).toFixed(2) + ')';
          c.beginPath(); c.arc(s.boyX + 16 + k * 0.35, by2 + 6 - k * 0.25, 2 + k * 0.08, 0, Math.PI * 2); c.fill();
        }
      }
    }
  });

  // Kevin's girls: one parabolic bounce, GIRLS_PEAK px up at the top.
  const GIRLS_FLIGHT = 64, GIRLS_PEAK = 34;
  function girlsLift(s) {
    if (!s.girlsAir) return 0;
    const u = s.girlsT / GIRLS_FLIGHT;
    return Math.round(4 * GIRLS_PEAK * u * (1 - u));
  }

  // ================================================================ 4. KEVIN (~25.5s, bouncing soccer balls!)
  const KEVIN = makeTrip('kevin', {
    houseStop: 4430,
    speed: 3.0,
    caption: ["WE'RE LATE AGAIN!!", 'WATCH THE SOCCER BALLS!'],
    rideCaption(s) {
      const p = s.scroll / 4430;
      if (p > 0.48 && p < 0.78) return cfg('kevin', 'captionMid', ['HIT ANOTHER POTHOLE!!', 'THERE GO MORE BALLS!']);
      return cfg('kevin', 'caption1', ["WE'RE LATE AGAIN!!", 'WATCH THE SOCCER BALLS!']);
    },
    update(s) {
      s.balls = s.balls || [];
      // periodic road bumps launch 2 soccer balls cleanly out of the truck bed onto the road behind!
      if (s.phase === 'ride' && 4430 - s.scroll > 180) {
        s.nextBump = s.nextBump == null ? 65 : s.nextBump;
        if (s.t >= s.nextBump) {
          s.nextBump = s.t + 85;
          s.bounceT = 16;
          s.bumpCount = (s.bumpCount || 0) + 1;
          // One big pothole around mid-ride launches both girls up out of the bed!
          if (!s.girlsLaunched && s.scroll / 4430 >= 0.5) {
            s.girlsLaunched = true;
            s.girlsT = 0;
            s.girlsAir = true;
          }
          XG.audio.sfx('bump');
          for (let i = 0; i < 2; i++) {
            s.balls.push({
              x: 102 + i * 7, y: GROUND - 36,
              vx: -1.1 - i * 0.45 - Math.random() * 0.35,
              vy: -3.6 - i * 0.7,
              bounces: 0, spin: i
            });
          }
        }
      }
      if (s.bounceT > 0) s.bounceT--;
      if (s.girlsAir) {
        s.girlsT++;
        if (s.girlsT >= GIRLS_FLIGHT) { s.girlsAir = false; s.girlsT = 0; s.girlsLandT = 10; XG.audio.sfx('land'); }
      } else if (s.girlsLandT > 0) s.girlsLandT--;
      s.balls.forEach((b) => {
        b.x += b.vx - (s.phase === 'ride' ? 0.65 : 0);
        b.y += b.vy; b.vy += 0.20;
        if (b.y >= GROUND - 8 && b.vy > 0) {
          b.y = GROUND - 8; b.vy = -b.vy * 0.62; b.bounces++;
        }
      });
      s.balls = s.balls.filter((b) => b.x > -12 && b.bounces < 6);
    },
    drawCast(c, s, stopped) {
      const t = s.t;
      // scrolling road-bump ridges
      const bo = Math.floor(s.scroll) % 255;
      for (let bx = -bo; bx < W; bx += 255) {
        rect(c, bx + 40, GROUND - 2, 16, 3, '#4c5268');
        rect(c, bx + 42, GROUND - 3, 12, 1, '#78829c');
      }
      const bounce = s.bounceT > 0 ? -Math.round(Math.abs(Math.sin(s.bounceT * 0.42)) * 5) : 0;
      const tx = 92, ty = GROUND + 2 - 58 + bounce;
      const kf = Math.floor(t / 7) % 2;
      // Girls sit in the bed; draw them first so the bed rail covers their lower bodies.
      // During the big pothole bounce they fly in a parabola above the cab, drawn on top.
      const lift = girlsLift(s);
      if (lift <= 0) frame(c, img.kevinGirls, kf, 136, 60, tx, ty);
      frame(c, img.kevinTruck, kf, 136, 60, tx, ty);
      if (lift > 0) frame(c, img.kevinGirls, kf, 136, 60, tx, ty - lift);
      // headlight beam
      c.fillStyle = 'rgba(255,244,176,0.18)';
      c.beginPath(); c.moveTo(tx + 126, ty + 28); c.lineTo(W, ty + 20); c.lineTo(W, ty + 52); c.closePath(); c.fill();
      // Kevin's stressed sweat drops
      if (Math.floor(t / 9) % 3 !== 2) {
        const dy = ty + 11 + (t % 9) * 0.4;
        rect(c, tx + 82, dy, 2, 2, '#90dcff');
        rect(c, tx + 68, dy + 2, 2, 2, '#90dcff');
      }
      // clearly visible rotating soccer balls bouncing down the road behind the truck!
      (s.balls || []).forEach((b) => {
        const bf = (Math.floor(t / 5) + b.spin) % 2;
        frame(c, img.ball, bf, 10, 10, b.x, b.y);
      });
    },
    overlay(c, s) {
      // 16-bit flashing red digital LATE! clock ticking 7:48 PM -> 7:55 PM
      const mins = Math.min(55, 48 + Math.floor(s.t / 210));
      const flash = Math.floor(s.t / 14) % 2 === 0;
      rect(c, 168, 5, 83, 22, '#0c0408');
      rect(c, 169, 6, 81, 20, flash ? '#680c12' : '#34060a');
      rect(c, 170, 7, 79, 18, flash ? '#3a060a' : '#1e0406');
      XG.text(c, 'LATE! 7:' + mins + ' PM', 209, 13, flash ? '#ff3c3c' : '#a81c20', { align: 'center', outline: '#000' });
    }
  });

  const CUTSCENES = { jeff: JEFF, jeremy: JEREMY, eric: ERIC, kevin: KEVIN };
  XG.hasTravelCutscene = (id) => !!CUTSCENES[id] && XG.cfg('travelCutscenes.enabled', true) !== false;

  XG.TravelCutscene = class TravelCutscene {
    constructor(id, onDone) {
      this.id = CUTSCENES[id] ? id : 'jeff';
      this.def = CUTSCENES[this.id];
      this.onDone = onDone;
      this.t = 0; this.phaseT = 0; this.phase = 'truck';
      this.scroll = 0; this.jeffX = 44;
      this.air = 0; this.jy = 0; this.vy = 0; this.landT = 0; this.skid = 0;
      this.sparks = [];
      this.def.obstacles.forEach((o) => { o.jumped = false; });
      this.finished = false;
      load();
      XG.input.clear();
      XG.audio.startTravelMusic();
    }

    skipToEnd() {
      this.phase = 'arrive'; this.phaseT = 0;
      this.scroll = this.def.houseStop; this.air = 0; this.jy = 0;
    }

    update() {
      this.t++; this.phaseT++;
      const I = XG.input;
      const pressed = I.consume('confirm', 0) || !!I.takeTap();
      if (this.phase === 'arrive') {
        if (pressed && this.phaseT > cfg(this.id, 'finalDelayFrames', 60) && !this.finished) {
          this.finished = true;
          XG.audio.stopTravelMusic();
          XG.audio.sfx('select');
          this.onDone();
          return;
        }
      } else if (pressed && this.t > cfg(this.id, 'skipAfterFrames', 90)) {
        this.skipToEnd();
      }
      this.def.update(this);
    }

    draw(c) {
      c.imageSmoothingEnabled = false;
      this.def.draw(c, this);
      // multi-depth 16-bit falling snow
      c.save();
      c.beginPath(); c.rect(0, 0, W, CAPTION_Y - 6); c.clip();
      for (let i = 0; i < 64; i++) {
        const near = i % 4 === 0;
        const spd = near ? 0.9 : 0.45;
        const x = (((i * 47 - Math.floor(this.scroll * (near ? 0.45 : 0.2)) + Math.floor(Math.sin(this.t * 0.04 + i) * 3)) % W) + W) % W;
        const y = (i * 31 + Math.floor(this.t * spd)) % (CAPTION_Y - 6);
        rect(c, x, y, near ? 2 : 1, near ? 2 : 1, near ? '#ffffff' : '#b8c8e8');
      }
      c.restore();
    }
  };
})();
