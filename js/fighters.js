(function () {
  const XG = (window.XG = window.XG || {});

  // Back-of-head silhouette: wide skull that tapers into the nape.
  function skullHW(i) {
    if (i <= 22) { const dy = (i - 14) / 15; return Math.round(16 * Math.sqrt(Math.max(0, 1 - dy * dy))); }
    return Math.max(8, Math.round(14 - (i - 22) * 0.65));
  }
  const HEAD_ROWS = 32;

  function drawBackHead(c, cx, top, ch) {
    const sk = ch.skin, sh = ch.skinShade, b = ch.back;
    [-1, 1].forEach((s) => {
      const ex = s < 0 ? cx - 20 : cx + 14;
      XG.rect(c, ex, top + 14, 6, 9, '#000');
      XG.rect(c, ex + 1, top + 15, 4, 7, sk);
      XG.rect(c, s < 0 ? ex + 1 : ex + 3, top + 16, 1, 5, sh);
    });
    for (let i = 0; i < HEAD_ROWS; i++) { const hw = skullHW(i); XG.rect(c, cx - hw - 1, top + i, hw * 2 + 2, 1, '#000'); }
    for (let i = 0; i < HEAD_ROWS; i++) { const hw = skullHW(i); XG.rect(c, cx - hw, top + i, hw * 2, 1, sk); }
    for (let i = 26; i < HEAD_ROWS; i++) { const hw = skullHW(i); XG.rect(c, cx - hw, top + i, hw * 2, 1, sh); }

    if (b.style === 'bald') {
      XG.rect(c, cx - 8, top + 4, 7, 2, XG.mix(sk, 0.35));
      XG.rect(c, cx + 3, top + 7, 4, 2, XG.mix(sk, 0.2));
      XG.rect(c, cx - 9, top + 25, 18, 1, sh);
    } else if (b.style === 'thin') {
      for (let i = 9; i < 29; i++) {
        const hw = skullHW(i);
        XG.rect(c, cx - hw, top + i, 4, 1, b.hair); XG.rect(c, cx + hw - 4, top + i, 4, 1, b.hair);
      }
      for (let i = 22; i < 29; i++) { const hw = skullHW(i); XG.rect(c, cx - hw + 3, top + i, hw * 2 - 6, 1, b.hair); }
      [[-9, 1], [-4, 0], [2, 0], [7, 2], [-12, 4], [11, 5], [-6, 3], [4, 4]].forEach(([x, y]) => XG.rect(c, cx + x, top + 2 + y, 2, 2, b.hair));
    } else if (b.style === 'cap' || b.style === 'capBack') {
      for (let i = 0; i <= 19; i++) { const hw = skullHW(i); XG.rect(c, cx - hw, top + i, hw * 2, 1, b.color); }
      for (let i = 20; i <= 21; i++) { const hw = skullHW(i); XG.rect(c, cx - hw, top + i, hw * 2, 1, b.dark); }
      if (b.style === 'cap') {
        XG.rect(c, cx, top + 1, 1, 17, b.dark); XG.rect(c, cx - 1, top, 3, 1, b.dark);
        XG.rect(c, cx - 7, top + 15, 14, 4, b.dark); XG.rect(c, cx - 3, top + 17, 6, 1, '#9a9aa8');
        for (let i = 22; i < 28; i++) { const hw = skullHW(i); XG.rect(c, cx - hw, top + i, 4, 1, b.hair); XG.rect(c, cx + hw - 4, top + i, 4, 1, b.hair); }
      } else {
        [[-11, 3, 8, 3], [3, 2, 9, 3], [-6, 9, 10, 3], [6, 12, 8, 3], [-14, 13, 7, 3], [-3, 15, 6, 3]].forEach(([x, y, w, h]) => XG.rect(c, cx + x, top + y, w, h, b.dark));
        [[-7, 5, 5, 2], [8, 7, 5, 2], [-10, 11, 5, 2], [2, 14, 5, 2]].forEach(([x, y, w, h]) => XG.rect(c, cx + x, top + y, w, h, XG.mix(b.color, 0.3)));
        const hw = skullHW(21);
        XG.rect(c, cx - hw - 5, top + 21, hw * 2 + 10, 1, '#000');
        XG.rect(c, cx - hw - 4, top + 22, hw * 2 + 8, 4, b.dark);
        XG.rect(c, cx - hw - 4, top + 26, hw * 2 + 8, 1, '#000');
        XG.rect(c, cx - 3, top + 22, 6, 2, '#c8a838');
      }
    }
  }

  const BACK_FEET_Y = 282; // the player's boots sit below the bottom of the screen
  const DODGE_HOLD = 24, DODGE_EXTRA = 20; // frames a dodge avoids punches: a tap, plus extra while the direction is held

  // Stamina tuning lives in js/config.js under balance.stamina.
  const stam = (key, fallback) => Number(XG.cfg('balance.stamina.' + key, fallback));

  class Player {
    constructor(ch) { this.ch = ch; this.maxHp = 100; this.reset(); }

    reset() { this.hp = this.maxHp; this.hearts = stam('startHearts', 12); this.stars = 0; this.resetRound(); }

    tired() { return this.hearts <= 0; }
    addHearts(n) { this.hearts = Math.min(stam('maxHearts', 20), this.hearts + n); }

    resetRound() {
      this.state = 'idle'; this.t = 0; this.dodgeDir = null; this.side = 'L'; this.high = false;
      this.blocking = false; this.offX = 0; this.offY = 0; this.lean = 0; this.hurtFlash = 0; this.fall = 0; this.regenT = 0;
      this.hitDir = 1; this.dodgeExt = 0;
    }

    go(s) { this.state = s; this.t = 0; }
    avoiding() { return this.state === 'dodge' && this.t >= 1 && this.t <= DODGE_HOLD + this.dodgeExt; }

    update(f, canAct) {
      const I = XG.input;
      this.t++;
      if (this.hurtFlash > 0) this.hurtFlash--;
      let offX = 0, offY = 0, lean = 0, fallT = 0;

      switch (this.state) {
        case 'idle':
          this.blocking = canAct && I.held('down');
          if (canAct) {
            // TIRED: catch your breath. +1 heart after ~2 s of standing idle.
            if (this.tired() && ++this.regenT >= Math.max(10, Math.round(stam('tiredRegenDelayFrames', 120) / XG.diff('playerStaminaRegenScale')))) { this.hearts++; this.regenT = 0; }
            if (I.consume('left', 6)) this.startDodge('left');
            else if (I.consume('right', 6)) this.startDodge('right');
            else if (I.consume('punchL', 6)) this.startPunch('L', f);
            else if (I.consume('punchR', 6)) this.startPunch('R', f);
            else if (I.consume('star', 6)) this.startUpper(f);
          }
          break;
        case 'dodge': {
          this.blocking = false;
          // Holding the direction keeps you leaned out of the way a little longer.
          if (this.t === DODGE_HOLD + this.dodgeExt && this.dodgeExt < DODGE_EXTRA && I.held(this.dodgeDir)) this.dodgeExt++;
          const end = DODGE_HOLD + this.dodgeExt;
          const c = this.t < 3 ? this.t / 3 : this.t <= end ? 1 : Math.max(0, 1 - (this.t - end) / 6);
          const s = this.dodgeDir === 'left' ? -1 : 1;
          offX = s * 30 * c; lean = s * 8 * c; offY = 3 * c;
          if (this.t >= end + 6) this.go('idle');
          break;
        }
        case 'punch':
          if (this.t === 4) f.playerPunch(this.high, false);
          if (this.t >= 16) this.go('idle');
          else if (this.t >= 8 && canAct) {
            if (I.consume('left', 6)) this.startDodge('left');
            else if (I.consume('right', 6)) this.startDodge('right');
          }
          break;
        case 'upper':
          if (this.t === 7) f.playerPunch(false, true);
          if (this.t >= 26) this.go('idle');
          break;
        case 'hurt':
          this.blocking = false;
          offY = Math.sin(Math.min(1, this.t / 18) * Math.PI) * 9;
          lean = this.hitDir * Math.sin(Math.min(1, this.t / 18) * Math.PI) * 6;
          if (this.t >= 18) this.go('idle');
          break;
        case 'down': fallT = 1; this.blocking = false; break;
      }
      this.offX = offX; this.offY = offY; this.lean = lean;
      this.fall += (fallT - this.fall) * 0.15;
    }

    startDodge(dir) { this.dodgeDir = dir; this.go('dodge'); this.dodgeExt = 0; this.blocking = false; XG.audio.sfx('whoosh'); }

    startPunch(side, f) {
      if (this.tired()) { XG.audio.sfx('tired'); f.popup(XG.cfg('balance.stamina.tiredText', 'TIRED!'), 128, 168, '#ff8080'); return; }
      this.side = side; this.high = XG.input.held('up'); this.go('punch'); XG.audio.sfx('swing');
    }

    startUpper(f) {
      if (this.stars <= 0) return;
      this.stars--; this.go('upper'); XG.audio.sfx('upper');
    }

    takeHit(dmg, f) {
      this.hp -= dmg;
      this.hearts = Math.max(0, this.hearts - stam('hitTakenCost', 3));
      this.stars = Math.max(0, this.stars - 1);
      this.hitDir = Math.random() < 0.5 ? -1 : 1;
      this.hurtFlash = 8;
      this.go('hurt');
    }

    // Hurt flash wins; otherwise a tired fighter blinks pink.
    tint() {
      if (this.hurtFlash > 0) return 'rgba(255,40,40,0.55)';
      if (this.tired() && Math.floor(this.t / 8) % 2 === 0) return 'rgba(255,120,190,0.4)';
      return null;
    }

    draw(c) {
      const key = this.ch.backSprite, img = key && XG.assets.sprites[key];
      if (!img) { this.drawCode(c); return; }
      if (!this.sheet) this.sheet = XG.recolor(img, this.ch.trunks, this.ch.gloves);
      let name = 'guard', flip = false, dy = Math.floor(this.t / 16) % 2;
      switch (this.state) {
        case 'idle': if (this.blocking) { name = 'block'; dy = 0; } break;
        case 'dodge': name = 'dodge'; flip = this.dodgeDir === 'right'; dy = 0; break;
        case 'punch':
          if (this.t >= 2 && this.t <= 9) { name = 'punch'; flip = this.side === 'R'; dy = this.high ? -44 : -8; }
          break;
        case 'upper':
          if (this.t < 4) { name = 'block'; dy = 6; } else if (this.t <= 16) { name = 'upper'; dy = -20; }
          break;
        case 'hurt': case 'down': name = 'hurt'; flip = this.hitDir < 0; dy = 0; break;
      }
      const frames = XG.SPRITES[key].frames, f = frames[name] || frames.punch;
      c.save();
      c.translate(128 + Math.round(this.offX), BACK_FEET_Y + dy + Math.round(this.offY + this.fall * 70) - f.ay);
      if (flip) c.scale(-1, 1);
      c.drawImage(this.sheet, f.x, f.y, f.w, f.h, -Math.round(f.ax), 0, f.w, f.h);
      c.restore();
    }

    drawCode(c) {
      const ch = this.ch, sk = ch.skin, sh = ch.skinShade, hi = XG.mix(sk, 0.28);
      const cx = 128 + Math.round(this.offX);
      const oy = Math.round(this.offY + this.fall * 46);
      const lean = Math.round(this.lean);
      const NECK = 176;

      // back, shoulders and trunks (seen from behind: spine, trapezius and shoulder blades, no chest)
      for (let i = 0; i < 48; i++) {
        const y = NECK + i + oy;
        if (y >= 224) break;
        const x = cx + Math.round(lean * (1 - i / 48));
        let half = i <= 14 ? 9 + Math.round(i * 1.65) : 32 - Math.round((i - 14) * 0.2);
        if (i >= 30) half += 1;
        XG.rect(c, x - half - 1, y, half * 2 + 2, 1, '#000');
        if (i < 30) {
          XG.rect(c, x - half, y, half * 2, 1, sk);
          XG.rect(c, x - half, y, 3, 1, sh); XG.rect(c, x + half - 3, y, 3, 1, sh);
          if (i >= 5) XG.rect(c, x, y, 1, 1, sh);
          if (i >= 3 && i <= 11) { XG.rect(c, x - 5 - i, y, 1, 1, sh); XG.rect(c, x + 4 + i, y, 1, 1, sh); }
          if (i >= 13 && i <= 18) { XG.rect(c, x - 18, y, 9, 1, hi); XG.rect(c, x + 9, y, 9, 1, hi); }
          if (i === 19) { XG.rect(c, x - 17, y, 8, 1, sh); XG.rect(c, x + 9, y, 8, 1, sh); }
          if (i === 27) { XG.rect(c, x - 8, y, 2, 1, sh); XG.rect(c, x + 7, y, 2, 1, sh); }
        } else {
          XG.rect(c, x - half, y, half * 2, 1, i < 33 ? ch.trim : ch.trunks);
          if (i >= 33) { XG.rect(c, x - half, y, 3, 1, ch.trim); XG.rect(c, x + half - 3, y, 3, 1, ch.trim); }
        }
      }

      drawBackHead(c, cx + Math.round(lean * 1.2), NECK - 30 + oy, ch);

      // gloves
      const guardY = 172 + oy;
      let gl = { x: -24, y: guardY, r: 11 }, gr = { x: 24, y: guardY, r: 11 };
      let blocking = false, extL = false, extR = false;
      if (this.state === 'idle' && this.blocking) {
        blocking = true;
        gl = { x: -15, y: 141 + oy, r: 13 }; gr = { x: 15, y: 141 + oy, r: 13 };
      } else if (this.state === 'hurt') {
        gl = { x: -27, y: 196 + oy, r: 11 }; gr = { x: 27, y: 196 + oy, r: 11 };
      } else if (this.state === 'down') {
        gl = { x: -32, y: 206 + oy, r: 11 }; gr = { x: 32, y: 206 + oy, r: 11 };
      } else if (this.state === 'punch') {
        const t = this.t, q = t <= 4 ? t / 4 : t <= 7 ? 1 : Math.max(0, 1 - (t - 7) / 9);
        const e = 1 - (1 - q) * (1 - q);
        const ty = this.high ? 84 : 128, s = this.side === 'L' ? -1 : 1;
        const g = { x: s * (24 - 18 * e), y: guardY + (ty - 172) * e, r: Math.round(11 - (this.high ? 3 : 2) * e) };
        if (this.side === 'L') { gl = g; extL = true; } else { gr = g; extR = true; }
      } else if (this.state === 'upper') {
        const t = this.t, q = t <= 7 ? t / 7 : t <= 12 ? 1 : Math.max(0, 1 - (t - 12) / 14);
        gr = { x: 20 - 16 * q, y: 200 + (104 - 200) * q + oy, r: Math.round(12 + 4 * q) };
        extR = true;
      }

      // Arms: shoulder -> elbow -> glove. Punches are drawn as a floating forearm so they don't read as a pole.
      const sY = 194 + oy;
      const drawArm = (s, g, ext) => {
        const sx = cx + s * 30 + lean, gx = cx + g.x;
        if (ext) {
          const dx = sx - gx, dy = sY - g.y, d = Math.hypot(dx, dy) || 1, len = Math.min(d, 26);
          XG.arm(c, Math.round(gx + (dx / d) * len), Math.round(g.y + (dy / d) * len), gx, g.y, 9, sk, sh);
        } else {
          const ex = cx + s * (blocking ? 30 : 38) + lean, ey = (this.state === 'down' ? 210 : blocking ? 188 : 202) + oy;
          XG.arm(c, sx, sY, ex, ey, 10, sk, sh);
          XG.arm(c, ex, ey, gx, g.y, 9, sk, sh);
        }
      };
      [-1, 1].forEach((s) => { XG.disc(c, cx + s * 30 + lean, sY, 8, '#000'); XG.disc(c, cx + s * 30 + lean, sY, 7, sk); XG.rect(c, cx + s * 30 + lean - 3, sY - 5, 4, 2, hi); });
      drawArm(-1, gl, extL);
      drawArm(1, gr, extR);
      XG.glove(c, cx + gl.x, gl.y, gl.r, ch.gloves);
      XG.glove(c, cx + gr.x, gr.y, gr.r, ch.gloves);

      if (this.state === 'upper' && this.t >= 5 && this.t <= 14) {
        for (let k = 0; k < 4; k++) XG.sprite(c, XG.SPR.star, XG.PAL.star, cx + gr.x - 18 + k * 10, gr.y - 14 - ((this.t * 3 + k * 7) % 12), 1);
      }
    }
  }

  XG.Player = Player;
})();
