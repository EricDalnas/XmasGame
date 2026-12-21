(function () {
  // Punch-Out-style "getting to Judy's house" travel cutscenes, one per fighter.
  // Each cutscene has three acts: a setup gag, a side-scrolling trip, and the arrival
  // at Judy's pixel-art house. Only Jeff's is built so far; add another fighter by
  // writing its draw function here and a config block under travelCutscenes in js/config.js.
  const XG = (window.XG = window.XG || {});
  const W = 256, H = 224;
  const ROAD_TOP = 160;          // where the road starts
  const GROUND = 186;            // wheels / skate level on the road
  const CAPTION_Y = 200;

  // ---------- sprite sheets (loaded on first use) ----------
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

  // ---------- shared backgrounds ----------
  function nightSky(c) {
    const bands = ['#07071c', '#0b0b2a', '#10103a', '#161648', '#1c1c56'];
    bands.forEach((col, i) => rect(c, 0, i * 20, W, 20, col));
    rect(c, 0, 100, W, 30, '#22225e');
  }

  function stars(c, t, scroll) {
    for (let i = 0; i < 34; i++) {
      const x = ((i * 53 + 17) - Math.floor(scroll * 0.05)) % W;
      const y = (i * 29 + 7) % 90;
      const tw = (Math.floor(t / 12) + i) % 7 === 0;
      rect(c, (x + W) % W, y, 1, 1, tw ? '#ffffff' : '#9aa0d0');
    }
    XG.disc(c, 214, 26, 10, '#f4f0c0'); XG.disc(c, 218, 23, 8, '#0b0b2a');
  }

  function hills(c, scroll) {
    const off = Math.floor(scroll * 0.2) % 64;
    for (let x = -off - 64; x < W + 64; x += 64) {
      c.fillStyle = '#14143a';
      c.beginPath(); c.moveTo(x, 124); c.lineTo(x + 32, 104); c.lineTo(x + 64, 124); c.fill();
    }
  }

  function farRow(c, scroll) {
    // distant evergreens and little houses, 96px pattern
    const off = Math.floor(scroll * 0.4) % 96;
    for (let x = -off - 96; x < W + 96; x += 96) {
      rect(c, x + 8, 124, 3, 8, '#3a2418');
      c.fillStyle = '#1d4a2a';
      [[0, 124, 20], [4, 114, 16], [8, 104, 12]].forEach(([dx, y, h]) => {
        c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x + 9, y - h + 4); c.lineTo(x + 19 - dx, y); c.fill();
      });
      rect(c, x + 6, 112, 7, 1, '#dfe8f8'); rect(c, x + 9, 103, 4, 1, '#ffffff');
      rect(c, x + 40, 112, 40, 18, '#3a3460');
      c.fillStyle = '#2a2a4a';
      c.beginPath(); c.moveTo(x + 37, 113); c.lineTo(x + 60, 100); c.lineTo(x + 83, 113); c.fill();
      rect(c, x + 40, 112, 40, 1, '#cfd8ee');
      rect(c, x + 45, 117, 7, 7, '#ffd45e'); rect(c, x + 66, 117, 7, 7, '#ffd45e');
      rect(c, x + 56, 119, 6, 11, '#201830');
      for (let i = 0; i < 6; i++) rect(c, x + 41 + i * 7, 111, 2, 2, ['#ff3b3b', '#3fe05a', '#ffd23f', '#4da6ff'][i % 4]);
    }
  }

  function street(c, scroll) {
    rect(c, 0, 130, W, 30, '#dfe6f4');                 // snowy verge / sidewalk
    rect(c, 0, 130, W, 1, '#ffffff');
    rect(c, 0, ROAD_TOP - 4, W, 4, '#b8c2d8');          // curb
    rect(c, 0, ROAD_TOP, W, 32, '#3a3a48');             // road
    rect(c, 0, ROAD_TOP, W, 1, '#5a5a6a');
    const off = Math.floor(scroll) % 40;
    for (let x = -off; x < W; x += 40) rect(c, x, 175, 20, 2, '#d8c860');   // centre line
    rect(c, 0, 192, W, 8, '#cfd8ea');                   // near shoulder snow
    const po = Math.floor(scroll * 0.9) % 70;
    for (let x = -po; x < W; x += 70) { rect(c, x + 10, ROAD_TOP + 3, 8, 1, '#6a6a7c'); rect(c, x + 44, 186, 6, 1, '#6a6a7c'); }
  }

  function lamps(c, scroll) {
    const off = Math.floor(scroll * 0.8) % 128;
    for (let x = -off - 128; x < W + 128; x += 128) {
      const lx = x + 100;
      rect(c, lx, 92, 2, 68, '#1a1a24');
      rect(c, lx - 3, 90, 8, 3, '#1a1a24');
      rect(c, lx - 2, 93, 6, 4, '#fff0a0');
      c.fillStyle = 'rgba(255,230,140,0.10)';
      c.beginPath(); c.moveTo(lx - 2, 96); c.lineTo(lx - 16, 160); c.lineTo(lx + 20, 160); c.lineTo(lx + 4, 96); c.fill();
    }
  }

  function caption(c, text, col) {
    rect(c, 0, CAPTION_Y - 6, W, H - CAPTION_Y + 6, '#000');
    rect(c, 0, CAPTION_Y - 6, W, 1, '#5a5a8a');
    if (!text) return;
    const lines = Array.isArray(text) ? text : [text];
    lines.forEach((l, i) => XG.text(c, l, 128, CAPTION_Y + (lines.length > 1 ? -1 + i * 10 : 2), col || '#fff', { align: 'center', outline: '#000' }));
  }

  // ---------- obstacles Jeff jumps over ----------
  const OBSTACLES = {
    snowbank(c, x) {
      c.fillStyle = '#f3f7ff';
      c.beginPath(); c.moveTo(x - 2, GROUND + 2); c.quadraticCurveTo(x + 12, GROUND - 18, x + 26, GROUND + 2); c.fill();
      c.fillStyle = '#c6d4ea';
      c.beginPath(); c.moveTo(x + 12, GROUND - 8); c.quadraticCurveTo(x + 20, GROUND - 4, x + 26, GROUND + 2); c.lineTo(x + 14, GROUND + 2); c.fill();
      rect(c, x + 4, GROUND - 8, 4, 1, '#ffffff');
    },
    cone(c, x) {
      c.fillStyle = '#ff7a1a';
      c.beginPath(); c.moveTo(x + 3, GROUND + 1); c.lineTo(x + 8, GROUND - 17); c.lineTo(x + 12, GROUND - 17); c.lineTo(x + 17, GROUND + 1); c.fill();
      rect(c, x + 6, GROUND - 11, 8, 3, '#ffffff');
      rect(c, x + 1, GROUND, 18, 2, '#d85a0a');
      rect(c, x + 1, GROUND, 18, 1, '#ffa050');
    },
    sign(c, x) {   // fallen road sign lying across the road, with a pothole in front
      rect(c, x + 2, GROUND - 2, 26, 4, '#101018');
      rect(c, x + 4, GROUND - 1, 22, 2, '#050508');
      rect(c, x - 2, GROUND - 6, 30, 2, '#8a8a96');
      rect(c, x + 20, GROUND - 16, 14, 11, '#f0c020');
      rect(c, x + 22, GROUND - 14, 10, 7, '#f0c020');
      rect(c, x + 24, GROUND - 12, 6, 1, '#202020'); rect(c, x + 26, GROUND - 14, 2, 5, '#202020');
    },
    gift(c, x) {
      rect(c, x, GROUND - 15, 20, 16, '#d8202a');
      rect(c, x, GROUND - 15, 20, 1, '#ff5050');
      rect(c, x + 8, GROUND - 15, 4, 16, '#2fbf4f');
      rect(c, x, GROUND - 9, 20, 3, '#2fbf4f');
      rect(c, x + 5, GROUND - 19, 4, 4, '#2fbf4f'); rect(c, x + 11, GROUND - 19, 4, 4, '#2fbf4f');
      rect(c, x + 9, GROUND - 18, 2, 3, '#ffd23f');
    }
  };

  // ---------- Jeff's cutscene ----------
  const JEFF = {
    // obstacle positions along the scrolling street (world x), and which drawing
    obstacles: [
      { at: 250, kind: 'snowbank', w: 24 },
      { at: 420, kind: 'cone', w: 16 },
      { at: 590, kind: 'sign', w: 30 },
      { at: 760, kind: 'gift', w: 20 }
    ],
    houseStop: 1010,      // scroll where the trip comes to rest in front of Judy's house

    update(s) {
      const A1 = cfg('jeff', 'act1Frames', 168);
      if (s.phase === 'truck' && s.t >= A1) { s.phase = 'ride'; s.phaseT = 0; }
      if (s.phase === 'ride') {
        // brisk constant speed, easing down over the last stretch
        const remain = this.houseStop - s.scroll;
        const speed = remain < 150 ? Math.max(0.6, 2.6 * remain / 150) : 2.6;
        s.scroll += speed;
        // take off when the next obstacle is about 34px ahead of Jeff
        // obstacle world x is measured from where Jeff starts, so compare against the scroll
        const next = this.obstacles.find((o) => !o.jumped && o.at + o.w > s.scroll - 10);
        if (next && !s.air && next.at - s.scroll < 26 && remain > 150) {
          next.jumped = true; s.air = 1; s.vy = -4.6; s.jy = 0;
          XG.audio.sfx('jump');
        }
        if (s.air) {
          s.jy += s.vy; s.vy += 0.3;
          if (s.jy >= 0) {
            s.jy = 0; s.air = 0; s.landT = 10;
            for (let i = 0; i < 6; i++) s.sparks.push({ x: s.jeffX + 8 + Math.random() * 20, y: GROUND, vx: -1 - Math.random() * 2, vy: -0.5 - Math.random() * 1.5, life: 10 + Math.random() * 6 });
            XG.audio.sfx('land');
          }
        }
        if (remain <= 0.6) { s.scroll = this.houseStop; s.phase = 'arrive'; s.phaseT = 0; s.skid = 26; XG.audio.sfx('skid'); }
      }
      if (s.phase === 'arrive' && s.skid > 0) {
        s.skid--;
        s.jeffX += 0.5;
        if (s.skid % 3 === 0) s.sparks.push({ x: s.jeffX + 6, y: GROUND, vx: -1.5, vy: -1, life: 10 });
      }
      if (s.landT > 0) s.landT--;
      s.sparks.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life--; });
      s.sparks = s.sparks.filter((p) => p.life > 0);
    },

    drawSparks(c, s) {
      s.sparks.forEach((p) => rect(c, p.x, p.y, 1, 1, p.life > 8 ? '#fff8c0' : '#ffb030'));
    },

    drawTruckAct(c, s) {
      const t = s.t;
      nightSky(c); stars(c, t, 0); hills(c, 0); farRow(c, 40);
      street(c, 0); lamps(c, 30);
      // smashed truck on the snowy shoulder, daughter in the open bed
      const tx = 22, ty = GROUND - 44;
      frame(c, img.truck, 0, 100, 46, tx, ty);
      const wave = Math.floor(t / 14) % 2;
      frame(c, img.daughter, wave, 36, 37, tx + 8, ty - 18 + (wave ? 1 : 0));
      // steam puffs from the crumpled engine
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.8 + i * 16) % 64;
        const x = tx + 90 + Math.sin(k * 0.15 + i) * 4 + k * 0.08;
        const y = ty + 14 - k * 0.55;
        const r = 2 + k * 0.07;
        c.fillStyle = k > 48 ? 'rgba(230,235,245,0.45)' : 'rgba(235,240,250,0.85)';
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      }
      // Jeff stands by the truck, then pushes off to the right near the end
      const push = Math.max(0, t - (A1of() - 40));
      const jx = 128 + push * push * 0.06;
      const stride = Math.floor(t / 7) % 2;
      if (jx < W + 10) frame(c, img.blade, push > 0 ? stride : (Math.floor(t / 30) % 2), 36, 42, jx, GROUND - 42);
      caption(c, cfg('jeff', 'caption1', ["TRUCK'S SMASHED...", "TIME TO BLADE TO MOM'S!"]), '#ffd23f');
    },

    drawRide(c, s) {
      const t = s.t, sc = s.scroll;
      nightSky(c); stars(c, t, sc); hills(c, sc); farRow(c, sc);
      street(c, sc); lamps(c, sc);

      // Judy's house slides in from the right as we approach the end
      const hx = Math.round(this.houseStop - sc + 10);
      if (hx < W + 20 && img.house) c.drawImage(img.house, hx, GROUND + 2 - img.house.height);

      this.obstacles.forEach((o) => {
        const x = Math.round(o.at - sc + s.jeffX + 10);   // just past Jeff's front skate
        if (x > -40 && x < W + 10) OBSTACLES[o.kind](c, x);
      });

      const bob = s.air ? 0 : (Math.floor(t / 6) % 2);
      const pose = s.air ? 2 : Math.floor(t / 6) % 2;
      frame(c, img.blade, pose, 36, 42, s.jeffX, GROUND - 42 + Math.round(s.jy) + bob);
      this.drawSparks(c, s);

      const A2 = cfg('jeff', 'act2Frames', 390);
      const mid = s.phaseT > A2 * 0.3 && s.phaseT < A2 * 0.75;
      caption(c, mid ? cfg('jeff', 'caption2', 'NOTHING STOPS JOE COOL...') : '', '#4dd0ff');
    },

    drawArrive(c, s) {
      const t = s.t, sc = s.scroll;
      nightSky(c); stars(c, t, sc); hills(c, sc); farRow(c, sc);
      street(c, sc); lamps(c, sc);
      const hx = Math.round(this.houseStop - sc + 10);
      if (img.house) c.drawImage(img.house, hx, GROUND + 2 - img.house.height);
      frame(c, img.blade, s.skid > 0 ? 1 : 0, 36, 42, s.jeffX, GROUND - 42);
      this.drawSparks(c, s);
      caption(c, cfg('jeff', 'caption3', ["MADE IT TO JUDY'S!", "TIME FOR THE MAIN EVENT!"]), '#ffd23f');
      const wait = cfg('jeff', 'finalDelayFrames', 60);
      if (s.phaseT > wait && Math.floor(t / 28) % 2 === 0) {
        XG.text(c, XG.isTouch ? cfg('jeff', 'touchPrompt', 'TAP TO CONTINUE') : cfg('jeff', 'prompt', 'PRESS ENTER TO CONTINUE'),
          128, 5, '#fff', { align: 'center', outline: '#000' });
      }
    },

    draw(c, s) {
      if (s.phase === 'truck') this.drawTruckAct(c, s);
      else if (s.phase === 'ride') this.drawRide(c, s);
      else this.drawArrive(c, s);
    }
  };
  function A1of() { return cfg('jeff', 'act1Frames', 168); }


  // ---------- Jeremy, Eric and Kevin: one scrolling trip to Judy's house ----------
  // Each brother supplies drawCast(c, s, stopped) and optional update(s); the shared
  // code below scrolls the street, slows down, and stops in front of Judy's house.
  const HOUSE_STOP = 1010;
  const PACK = {   // eric_pack.png layout: [x, width, height] for frame A; frame B is +width
    older: [0, 16, 36], young: [32, 14, 28], son: [60, 16, 38], doodleWhite: [92, 26, 18], doodleTri: [144, 26, 20]
  };
  function packFrame(c, key, f, x, y) {
    const [sx, w, h] = PACK[key];
    if (img.pack) c.drawImage(img.pack, sx + (f ? w : 0), 38 - h, w, h, Math.round(x), Math.round(y), w, h);
  }
  function drawHouse(c, s) {
    const hx = Math.round(HOUSE_STOP - s.scroll + 10);
    if (hx < W + 20 && img.house) c.drawImage(img.house, hx, GROUND + 2 - img.house.height);
  }
  function steam(c, x, y, t, n) {
    for (let i = 0; i < n; i++) {
      const k = (t * 0.8 + i * 16) % 64;
      c.fillStyle = k > 48 ? 'rgba(230,235,245,0.45)' : 'rgba(235,240,250,0.85)';
      c.beginPath(); c.arc(x + Math.sin(k * 0.15 + i) * 4 + k * 0.08, y - k * 0.55, 2 + k * 0.07, 0, Math.PI * 2); c.fill();
    }
  }
  function arrivalCaption(c, s, id) {
    caption(c, cfg(id, 'caption2', ["MADE IT TO JUDY'S!", "TIME FOR THE MAIN EVENT!"]), '#ffd23f');
    if (s.phaseT > cfg(id, 'finalDelayFrames', 60) && Math.floor(s.t / 28) % 2 === 0) {
      XG.text(c, XG.isTouch ? 'TAP TO CONTINUE' : 'PRESS ENTER TO CONTINUE', 128, 5, '#fff', { align: 'center', outline: '#000' });
    }
  }

  function makeTrip(id, spec) {
    return {
      obstacles: [],
      houseStop: HOUSE_STOP,
      update(s) {
        if (s.phase === 'truck') { s.phase = 'ride'; s.phaseT = 0; }   // these trips start straight on the road
        if (s.phase === 'ride') {
          const remain = HOUSE_STOP - s.scroll;
          s.scroll += remain < 150 ? Math.max(0.6, spec.speed * remain / 150) : spec.speed;
          if (remain <= 0.6) { s.scroll = HOUSE_STOP; s.phase = 'arrive'; s.phaseT = 0; s.skid = 20; XG.audio.sfx('skid'); }
        }
        if (s.phase === 'arrive' && s.skid > 0) s.skid--;
        if (spec.update) spec.update(s);
      },
      draw(c, s) {
        const t = s.t, sc = s.scroll;
        nightSky(c); stars(c, t, sc); hills(c, sc); farRow(c, sc);
        street(c, sc); lamps(c, sc);
        drawHouse(c, s);
        const stopped = s.phase === 'arrive';
        spec.drawCast(c, s, stopped);
        if (stopped) arrivalCaption(c, s, id);
        else caption(c, cfg(id, 'caption1', spec.caption), spec.captionCol || '#ffd23f');
        if (spec.overlay) spec.overlay(c, s);
      }
    };
  }

  // ----- Jeremy: pulls the steaming plow truck with his 3 girls in the bed -----
  const JEREMY = makeTrip('jeremy', {
    speed: 1.5,
    caption: ['PLOW TRUCK OVERHEATED...', 'THE WALL PULLS IT HIMSELF!'],
    drawCast(c, s, stopped) {
      const t = s.t;
      const strain = stopped ? 0 : Math.floor(t / 8) % 3;
      const bob = !stopped && strain === 1 ? 1 : 0;
      const tx = 22, ty = GROUND + 2 - 52;
      const jx = 150, jy = GROUND + 1 - 46;
      frame(c, img.plow, Math.floor(t / 16) % 2, 124, 52, tx, ty);
      steam(c, tx + 92, ty + 20, t, 4);
      // tow rope from the hitch to Jeremy's shoulder, sagging a little
      c.strokeStyle = '#8a5a30'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(tx + 2, ty + 33); c.quadraticCurveTo((tx + jx) / 2 + 20, ty + 44, jx + 22, jy + 17 + bob); c.stroke();
      frame(c, img.jeremy, strain, 44, 46, jx, jy + bob);
    }
  });

  // ----- Eric: mountain bike with headlight, 3 kids and 2 doodles chasing -----
  const ERIC = makeTrip('eric', {
    speed: 2.4,
    caption: 'KING ERIC LEADS THE PACK!',
    captionCol: '#4dd0ff',
    update(s) {
      if (s.phase === 'arrive' && s.boyX == null) s.boyX = -14;
      if (s.boyX != null && s.boyX < 24) s.boyX += 1.4;   // the 5-year-old runs in from off the left edge
    },
    drawCast(c, s, stopped) {
      const t = s.t;
      const run = stopped ? 0 : Math.floor(t / 7) % 2;
      const pedal = stopped ? 0 : Math.floor(t / 6) % 2;
      const bx = 150, by = GROUND + 1 - 44;
      // headlight beam on the road ahead
      c.fillStyle = 'rgba(255,244,180,0.22)';
      c.beginPath(); c.moveTo(bx + 42, by + 18); c.lineTo(bx + 120, by + 30); c.lineTo(bx + 120, by + 46); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,250,210,0.18)';
      c.beginPath(); c.ellipse(bx + 95, GROUND - 2, 30, 4, 0, 0, Math.PI * 2); c.fill();
      // dogs sprinting alongside, kids running behind
      const hop = (k) => stopped ? 0 : -Math.abs(Math.round(Math.sin((t + k) * 0.25) * 2));
      packFrame(c, 'doodleWhite', run, 112, GROUND - 18 + hop(0));
      packFrame(c, 'older', run, 78, GROUND + 1 - 36 + hop(3));
      packFrame(c, 'son', run ^ 1, 52, GROUND + 1 - 38 + hop(6));
      packFrame(c, 'young', run, 30, GROUND + 1 - 28 + hop(9));
      packFrame(c, 'doodleTri', run ^ 1, 4, GROUND - 20 + hop(2));
      frame(c, img.bike, pedal, 54, 44, bx, by + (stopped ? 0 : run));
      // arrival: the little 5-year-old catches up
      if (stopped && s.boyX != null) {
        const running = s.boyX < 24;
        const f = running ? Math.floor(t / 6) % 2 : 0;
        if (img.boy) c.drawImage(img.boy, f * 12, 0, 12, 24, Math.round(s.boyX), GROUND + 1 - 24 - (running ? f : 0), 12, 24);
      }
    }
  });

  // ----- Kevin: speeding truck, bumps, soccer balls bouncing out, LATE clock -----
  const KEVIN = makeTrip('kevin', {
    speed: 3.0,
    caption: ["WE'RE LATE AGAIN!!", 'WATCH THE SOCCER BALLS!'],
    update(s) {
      s.balls = s.balls || [];
      s.bumps = s.bumps || [];
      // road bumps scroll by; hitting one bounces the truck and pops soccer balls out of the bed
      if (s.phase === 'ride' && HOUSE_STOP - s.scroll > 170) {
        s.nextBump = s.nextBump == null ? 90 : s.nextBump;
        if (s.t >= s.nextBump) {
          s.nextBump = s.t + 70;
          s.bounceT = 14;
          XG.audio.sfx('bump');
          const n = 1 + (s.t % 2);
          for (let i = 0; i < n; i++) s.balls.push({ x: 40 + i * 8, y: GROUND - 30, vx: -1.6 - Math.random(), vy: -3.2 - i * 0.4, bounces: 0 });
        }
      }
      if (s.bounceT > 0) s.bounceT--;
      s.balls.forEach((b) => {
        b.x += b.vx - (s.phase === 'ride' ? 1.2 : 0);
        b.y += b.vy; b.vy += 0.22;
        if (b.y >= GROUND - 6 && b.vy > 0) { b.y = GROUND - 6; b.vy = -b.vy * 0.55; b.bounces++; }
      });
      s.balls = s.balls.filter((b) => b.x > -10 && b.bounces < 6);
    },
    drawCast(c, s, stopped) {
      const t = s.t;
      (s.balls || []).forEach((b) => { if (img.ball) c.drawImage(img.ball, Math.round(b.x), Math.round(b.y)); });
      const bounce = s.bounceT > 0 ? -Math.round(Math.abs(Math.sin(s.bounceT * 0.45)) * 4) : 0;
      const tx = 70, ty = GROUND + 2 - 52 + bounce;
      frame(c, img.kevinTruck, Math.floor(t / 8) % 2, 120, 52, tx, ty);
      // Kevin's nervous sweat drops
      if (Math.floor(t / 10) % 3 !== 2) {
        const dx = tx + 75, dy = ty + 9 + (t % 10) * 0.3;
        rect(c, dx, dy, 1, 2, '#8ad8ff'); rect(c, tx + 62, dy + 2, 1, 2, '#8ad8ff');
      }
    },
    overlay(c, s) {
      // flashing red digital clock: LATE! 7:48 PM ticking up to 7:51 PM
      const mins = Math.min(51, 48 + Math.floor(s.t / 150));
      const flash = Math.floor(s.t / 15) % 2 === 0;
      rect(c, 176, 6, 74, 22, '#200000');
      rect(c, 177, 7, 72, 20, flash ? '#500808' : '#300404');
      XG.text(c, 'LATE! 7:' + mins + ' PM', 213, 13, flash ? '#ff3030' : '#a01818', { align: 'center' });
    }
  });

  const CUTSCENES = { jeff: JEFF, jeremy: JEREMY, eric: ERIC, kevin: KEVIN };
  XG.hasTravelCutscene = (id) => !!CUTSCENES[id] && XG.cfg('travelCutscenes.enabled', true) !== false;

  // A running cutscene. onDone is called once the player continues from the final frame.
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
        // never auto-skip the final Judy's house shot; wait for a press after a short anti-mash delay
        if (pressed && this.phaseT > cfg(this.id, 'finalDelayFrames', 60) && !this.finished) {
          this.finished = true;
          XG.audio.stopTravelMusic();
          XG.audio.sfx('select');
          this.onDone();
          return;
        }
      } else if (pressed && this.t > cfg(this.id, 'skipAfterFrames', 90)) {
        this.skipToEnd();   // lets an impatient player jump ahead to the arrival
      }
      this.def.update(this);
    }

    draw(c) {
      c.imageSmoothingEnabled = false;
      this.def.draw(c, this);
      // falling snow over everything except the caption bar
      c.save();
      c.beginPath(); c.rect(0, 0, W, CAPTION_Y - 6); c.clip();
      for (let i = 0; i < 50; i++) {
        const x = (i * 47 + Math.floor(this.t * 0.3 * (1 + (i % 3) * 0.3)) + Math.floor(this.scroll * 0.3)) % W;
        const y = (i * 31 + Math.floor(this.t * (0.5 + (i % 3) * 0.25))) % (CAPTION_Y - 6);
        rect(c, x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, '#ffffff');
      }
      c.restore();
    }
  };
})();
