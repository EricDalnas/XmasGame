(function () {
  const XG = (window.XG = window.XG || {});

  // Opponent moves. wind = telegraph frames, strike = frames before the punch lands, rec = open frames after.
  const MOVES = {};
  function sided(id, base) {
    MOVES[id + 'L'] = Object.assign({ side: 'L' }, base);
    MOVES[id + 'R'] = Object.assign({ side: 'R' }, base);
  }
  sided('jab', { kind: 'jab', wind: 26, strike: 7, rec: 20, dmg: 8, flash: false });
  sided('hook', { kind: 'hook', wind: 36, strike: 9, rec: 26, dmg: 14, flash: true });
  sided('body', { kind: 'body', wind: 30, strike: 7, rec: 22, dmg: 10, flash: false });
  sided('hay', { kind: 'hay', wind: 52, strike: 11, rec: 42, dmg: 26, flash: true });
  MOVES.upper = { side: 'C', kind: 'upper', wind: 40, strike: 8, rec: 32, dmg: 18, flash: true };
  XG.MOVES = MOVES;

  // Sprite frame for each move. Frames are drawn with the punching arm on the left and mirrored for 'R'.
  const WIND = { jab: 'jab_wind', hook: 'hook_wind', body: 'jab_wind', upper: 'upper_wind', hay: 'hay_wind' };
  const HIT = { jab: 'jab_hit', hook: 'hook_hit', body: 'body_hit', upper: 'upper_hit', hay: 'jab_hit' };
  const FEET_Y = 250;    // the boots sit below the bottom of the screen
  const HEAD_MIN_Y = 60; // keeps the face clear of the HUD in tall poses
  const HIT_HOLD = 8;    // frames the punch pose is held after it lands

  const sheets = {};
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

  // Repaints the shared body's blue trunks and red gloves in a character's colours.
  function recolor(img, trunks, gloves) {
    const cv = document.createElement('canvas');
    cv.width = img.width; cv.height = img.height;
    const g = cv.getContext('2d');
    g.drawImage(img, 0, 0);
    try {
      const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data, T = hexRgb(trunks), G = hexRgb(gloves);
      for (let i = 0; i < p.length; i += 4) {
        if (!p[i + 3]) continue;
        const r = p[i], gr = p[i + 1], b = p[i + 2];
        let base = null, k = 1;
        if (b > 90 && b > r + 50 && b > gr + 50) { base = T; k = b / 238; }
        else if (r > 80 && gr < 0.3 * r && b < 0.3 * r) { base = G; k = r / 251; }
        if (base) for (let j = 0; j < 3; j++) p[i + j] = Math.min(255, Math.round(base[j] * k));
      }
      g.putImageData(d, 0, 0);
    } catch (e) { /* pages opened from file:// can't read pixels; keep the default colours */ }
    return cv;
  }

  function sheetFor(ch) {
    if (!sheets[ch.id]) {
      const s = XG.assets.sprites;
      if (ch.customSprite && s[ch.customSprite]) {
        sheets[ch.id] = { body: s[ch.customSprite], front: s[ch.customSprite + 'Front'] || s.boxerFront };
      } else {
        sheets[ch.id] = { body: recolor(s.boxer, ch.trunks, ch.gloves), front: recolor(s.boxerFront, ch.trunks, ch.gloves) };
      }
    }
    return sheets[ch.id];
  }

  function drawXEyes(c, w, h, eyes) {
    [eyes.xl, eyes.xr].forEach((fx) => {
      const ex = Math.round(-w / 2 + w * fx), ey = Math.round(-h + h * eyes.y);
      XG.rect(c, ex - 3, ey - 3, 7, 7, '#fff');
      for (let d = -2; d <= 2; d++) { XG.rect(c, ex + d, ey + d, 1, 1, '#c00'); XG.rect(c, ex + d, ey - d, 1, 1, '#c00'); }
    });
  }

  class Opponent {
    constructor(ch, stage) {
      const F = ch.fighter;
      this.ch = ch;
      this.stage = stage;
      this.maxHp = Math.round(F.hp * (1 + 0.12 * stage));
      this.speed = F.speed * Math.pow(0.93, stage);
      this.power = F.power * (1 + 0.08 * stage);
      this.hp = this.maxHp;
      this.resetRound();
    }

    resetRound() {
      this.state = 'idle'; this.t = 0; this.anim = 0; this.mi = 0; this.move = null;
      this.guard = this.ch.fighter.guardFirst; this.combo = 0; this.comboT = 0; this.retaliate = false;
      this.noFlash = false; this.flash = 0; this.shake = 0; this.hitDir = 1;
      this.windLen = 0; this.recLen = 0; this.stunLen = 0; this.tauntLen = 0;
      this.restLen = this.rest(1.4);
    }

    rest(mult) {
      const r = this.ch.fighter.rest;
      return Math.round(XG.randInt(r[0], r[1]) * this.speed * (mult || 1));
    }

    go(s) { this.state = s; this.t = 0; }
    toIdle(mult) { this.go('idle'); this.restLen = this.rest(mult); this.retaliate = false; }

    inFlash() {
      return this.state === 'windup' && this.move.flash && !this.noFlash && this.t >= this.windLen - 14;
    }

    isOpen() { return this.state === 'recover' || this.state === 'stun' || this.state === 'taunt'; }

    nextMove(fast) {
      const F = this.ch.fighter;
      let id = Math.random() < 0.2 ? F.moves[XG.randInt(0, F.moves.length - 1)] : F.moves[this.mi++ % F.moves.length];
      if (fast && id === 'taunt') id = 'jabL';
      if (id === 'taunt') { this.tauntLen = Math.round(52 * this.speed); this.go('taunt'); return; }
      this.move = MOVES[id];
      this.noFlash = !!fast;
      this.windLen = Math.max(14, Math.round(this.move.wind * this.speed * (fast ? 0.6 : 1)));
      this.go('windup');
    }

    update(f) {
      this.t++; this.anim++;
      if (this.flash > 0) this.flash--;
      if (this.shake > 0) this.shake--;
      if (this.comboT > 0 && --this.comboT === 0) this.combo = 0;

      switch (this.state) {
        case 'idle': {
          const first = this.ch.fighter.guardFirst;
          this.guard = Math.floor(this.t / 34) % 2 === 0 ? first : (first === 'head' ? 'body' : 'head');
          if (this.t >= this.restLen) this.nextMove(false);
          break;
        }
        case 'windup':
          if (this.t >= this.windLen) { this.go('strike'); XG.audio.sfx('swing'); }
          break;
        case 'strike':
          if (this.t >= this.move.strike) {
            const res = f.opponentStrike(this, this.move);
            this.recLen = Math.round(this.move.rec * this.speed * (res === 'dodged' ? 1.4 : 1));
            this.go('recover');
          }
          break;
        case 'recover': if (this.t >= this.recLen) this.toIdle(0.8); break;
        case 'hurt':
          if (this.t >= 14) { if (this.retaliate) { this.retaliate = false; this.combo = 0; this.nextMove(true); } else this.toIdle(0.6); }
          break;
        case 'stun': if (this.t >= this.stunLen) this.toIdle(0.8); break;
        case 'taunt': if (this.t >= this.tauntLen) this.toIdle(0.8); break;
        case 'rise': if (this.t >= 40) this.toIdle(1); break;
        case 'down': break;
      }
    }

    // Returns {r, dmg}. r: miss | guard | hit | counter | upper
    receivePunch(f, high, upper) {
      const st = this.state;
      if (st === 'down' || st === 'rise') return { r: 'miss' };
      this.hitDir = Math.random() < 0.5 ? -1 : 1;

      if (upper) {
        const dmg = this.maxHp * 0.3;
        this.hp -= dmg; this.flash = 8; this.shake = 14;
        this.stunLen = 70; this.go('stun');
        return { r: 'upper', dmg };
      }

      if (st === 'idle' && ((this.guard === 'head' && high) || (this.guard === 'body' && !high))) {
        this.shake = 4;
        return { r: 'guard' };
      }

      let dmg = high ? 5 : 3.6, r = 'hit';
      if (this.inFlash()) {
        dmg = 12; r = 'counter';
        this.stunLen = 46; this.go('stun');
      } else if (st === 'windup') dmg *= 0.6;
      else if (this.isOpen()) dmg *= 1.6;

      this.hp -= dmg; this.flash = 7; this.shake = 8;
      this.combo++; this.comboT = 70;
      if (st === 'idle' || st === 'hurt') {
        this.go('hurt');
        if (this.combo >= 4) this.retaliate = true;
      }
      return { r, dmg };
    }

    // Where a punch lands on screen: the face for head shots, the chest otherwise.
    hitPoint(high) {
      const p = this.place(), s = p.flip ? -1 : 1;
      const y = Math.round(p.top + p.f.hy);
      return high ? { x: Math.round(p.x + s * (p.f.hx - Math.round(p.f.ax))), y } : { x: p.x, y: Math.min(190, y + 62) };
    }

    tint() {
      if (this.flash > 0) return 'rgba(255,255,255,0.7)';
      if (this.inFlash()) return Math.floor(this.t / 3) % 2 ? 'rgba(255,230,80,0.55)' : null;
      return null;
    }

    punching() { return this.state === 'strike' || (this.state === 'recover' && this.t < HIT_HOLD); }

    frameName() {
      const k = this.move && this.move.kind;
      switch (this.state) {
        case 'windup': return WIND[k];
        case 'strike': return HIT[k];
        case 'recover': return this.t < HIT_HOLD ? HIT[k] : 'lowguard';
        case 'hurt': return 'hurt';
        case 'stun': return 'dazed';
        case 'taunt': return 'taunt';
        case 'down': return this.t < 12 ? 'hurt' : 'down';
        case 'rise': return this.t < 20 ? 'dazed' : 'guard';
        default: return this.guard === 'head' ? 'guard' : 'lowguard';
      }
    }

    // Which frame to show, where, and whether it is mirrored.
    place() {
      const f = XG.SPRITES.boxer.frames[this.frameName()];
      let flip = false, dx = 0, dy = 0;
      switch (this.state) {
        case 'idle': dx = Math.round(Math.sin(this.anim * 0.045) * 3); dy = Math.floor(this.anim / 16) % 2; break;
        case 'windup': flip = this.move.side === 'R'; dy = -2; break;
        case 'strike': flip = this.move.side === 'R'; dy = 5; break;
        case 'recover': if (this.t < HIT_HOLD) { flip = this.move.side === 'R'; dy = 5; } break;
        case 'hurt': case 'down': flip = this.hitDir < 0; break;
        case 'stun': flip = Math.floor(this.anim / 14) % 2 === 1; break;
        case 'taunt': dy = Math.floor(this.anim / 8) % 2 ? -3 : 0; break;
      }
      if (this.shake > 0) dx += this.shake % 2 ? 2 : -2;
      let top = FEET_Y + dy - f.lift - f.ay;
      if (!f.lift && top + f.hy < HEAD_MIN_Y) top = Math.round(HEAD_MIN_Y - f.hy);
      return { f, flip, x: 128 + dx, top };
    }

    blit(c, img, p) {
      const f = p.f;
      c.save();
      c.translate(p.x, p.top);
      if (p.flip) c.scale(-1, 1);
      c.drawImage(img, f.x, f.y, f.w, f.h, -Math.round(f.ax), 0, f.w, f.h);
      c.restore();
    }

    draw(c) {
      const p = this.place(), f = p.f, sheet = sheetFor(this.ch), s = p.flip ? -1 : 1;
      this.blit(c, sheet.body, p);

      const img = XG.assets.faces[this.ch.id].head;
      const hx = Math.round(p.x + s * (f.hx - Math.round(f.ax))), hy = Math.round(p.top + f.hy);
      if (img) {
        c.save();
        c.translate(hx, hy);
        c.rotate((f.tilt * s * Math.PI) / 180);
        c.translate(0, Math.round(img.height / 2));
        c.drawImage(img, -Math.round(img.width / 2), -img.height);
        if (this.state === 'down' || this.state === 'stun') drawXEyes(c, img.width, img.height, this.ch.eyes);
        c.restore();
      }
      if (f.front) this.blit(c, sheet.front, p);

      if (this.state === 'down' || this.state === 'stun') {
        for (let k = 0; k < 3; k++) {
          const a = this.anim * 0.12 + k * 2.09;
          XG.sprite(c, XG.SPR.star, XG.PAL.star, Math.round(hx + Math.cos(a) * 22) - 3, Math.round(hy - 32 + Math.sin(a) * 4) - 3, 1);
        }
      }
      this._place = p;
    }

    // The punching gloves are drawn again over the player so the punch comes at the screen.
    drawStrike(c) {
      if (this.punching() && this._place) this.blit(c, sheetFor(this.ch).front, this._place);
    }
  }

  XG.recolor = recolor;
  XG.Opponent = Opponent;
})();
