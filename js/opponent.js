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

  /* ---------- Signature special moves ----------
     Every opponent has one. A special is a fixed list of steps, played in order:
       show / side  which wind-up pose and fist to show (L, R or C)
       wind         telegraph frames (scaled by the fighter's speed)
       strike       frames before the punch lands (0 = a feint that never lands)
       real         the side the punch really comes from, if different from `side` (a fakeout)
       dodge        'away' = must dodge away from the fist, 'either' = dodge left or right,
                    'duck' = hold DOWN to duck under it
       armored      punches bounce off during this telegraph (no flash counter)
       flash        the usual yellow flash near the end: punch then for a counter + star
       gap          short pause frames before the next step
     open: recovery frames after the last step when every punch was dodged (the counter window).
     dodgeStar: a clean dodge of the whole special earns a star right away.
     How to beat each one:
       eric   crown flash, long wind-up, heavy haymaker hook. Dodge away from the fist, then counter (star).
       jeff   icy shimmer, quick left-right jabs. Dodge both, then counter (star).
       jeremy armored charge that bounces punches, then a huge straight blow. DUCK it, then counter (star).
       kevin  feints one side, then snaps a hook from the other. Wait for the snap, dodge away from it, counter (star).
       judy   gold flash + cash chime, fast 3-punch combo. Dodge all three for a star and a burst of dollar bills. */
  const SPECIALS = {
    eric: {
      tint: ['rgba(190,120,255,0.55)', 'rgba(255,215,60,0.6)'], color: '#ffd23f', sfx: 'spCrown',
      steps: [{ show: 'hay', side: 'R', wind: 84, strike: 8, dodge: 'away', flash: true, dmg: 26, kind: 'hay' }],
      open: 90
    },
    jeff: {
      tint: ['rgba(140,230,255,0.55)', 'rgba(255,255,255,0.6)'], color: '#9ae8ff', sfx: 'spFrost',
      steps: [
        { show: 'jab', side: 'L', wind: 46, strike: 6, dodge: 'either', dmg: 7, kind: 'jab', gap: 12 },
        { show: 'jab', side: 'R', wind: 12, strike: 6, dodge: 'either', dmg: 7, kind: 'jab' }
      ],
      open: 80
    },
    jeremy: {
      tint: ['rgba(255,70,40,0.5)', 'rgba(255,170,60,0.55)'], color: '#ff8040', sfx: 'spWall',
      steps: [{ show: 'hay', side: 'C', wind: 80, strike: 12, dodge: 'duck', armored: true, dmg: 30, kind: 'hay' }],
      open: 100
    },
    kevin: {
      tint: ['rgba(120,255,150,0.5)', 'rgba(255,255,255,0.55)'], color: '#7dff9a', sfx: 'spTrick',
      steps: [{ show: 'hook', side: 'L', real: 'R', wind: 64, strike: 7, dodge: 'away', dmg: 14, kind: 'hook', feintAt: 0.55 }],
      open: 80
    },
    judy: {
      tint: ['rgba(255,215,60,0.65)', 'rgba(255,255,210,0.7)'], color: '#ffd23f', sfx: 'spCash',
      steps: [
        { show: 'jab', side: 'L', wind: 50, strike: 6, dodge: 'either', dmg: 6, kind: 'jab', gap: 10 },
        { show: 'jab', side: 'R', wind: 10, strike: 6, dodge: 'either', dmg: 6, kind: 'jab', gap: 10 },
        { show: 'hook', side: 'L', wind: 12, strike: 7, dodge: 'away', dmg: 10, kind: 'hook' }
      ],
      open: 84, dodgeStar: true
    }
  };
  XG.SPECIALS = SPECIALS;

  // Sprite frame for each move. Frames are drawn with the punching arm on the left and mirrored for 'R'.
  const WIND = { jab: 'jab_wind', hook: 'hook_wind', body: 'jab_wind', upper: 'upper_wind', hay: 'hay_wind' };
  const HIT = { jab: 'jab_hit', hook: 'hook_hit', body: 'body_hit', upper: 'upper_hit', hay: 'jab_hit' };
  const FEET_Y = 250;    // the boots sit below the bottom of the screen
  const HEAD_MIN_Y = 60; // keeps the face clear of the HUD in tall poses
  const HIT_HOLD = 8;    // frames the punch pose is held after it lands
  const WINCE_FRAMES = 26;  // how long the hit face stays after a punch (~0.4 s)
  const LOW_HP_FACE = 0.3;  // below this share of HP the opponent wears the dazed face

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

  // Damage and pacing tuning lives in js/config.js under balance.damage.
  const dmgCfg = (key, fallback) => Number(XG.cfg('balance.damage.' + key, fallback));

  class Opponent {
    constructor(ch, stage) {
      const F = ch.fighter;
      this.ch = ch;
      this.stage = stage;
      this.maxHp = Math.round(F.hp * (1 + 0.12 * stage) * XG.diff('oppHpScale'));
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
      this.openHits = 0;   // clean hits taken since he became open / stunned / hurt
      this.sp = null; this.spOpen = false; this.fightT = 0;
      this.spNextAt = Math.round(XG.cfg('specialMoves.firstAfterSeconds', 8) * 60);
      this.spLowTried = false; this.bannerText = ''; this.bannerT = 0;
      this.wince = 0;    // frames the hit face stays up after taking a punch
    }

    rest(mult) {
      const r = this.ch.fighter.rest;
      return Math.round(XG.randInt(r[0], r[1]) * this.speed * (mult || 1) * XG.diff('oppCooldownScale'));
    }

    go(s) { this.state = s; this.t = 0; }
    toIdle(mult) { this.go('idle'); this.restLen = this.rest(mult); this.retaliate = false; }

    inFlash() {
      if (this.state === 'spGap') return false;
      return this.state === 'windup' && this.move.flash && !this.noFlash && this.t >= this.windLen - 14;
    }

    armored() { return this.state === 'windup' && !!this.sp && !!this.sp.steps[this.sp.i].armored; }

    // The side the current punch really comes from (Kevin's fakeout switches sides late).
    realSide() {
      const st = this.sp && this.state === 'windup' ? this.sp.steps[this.sp.i] : null;
      if (st && st.real && this.t >= this.windLen * st.feintAt) return st.real;
      return this.move ? this.move.side : 'C';
    }

    // Should the special start now? Not too early, every 13-18 s or so, sooner in later rounds/fights,
    // and once when the opponent is hurt badly.
    wantsSpecial(f) {
      if (!XG.cfg('specialMoves.enabled', true) || !SPECIALS[this.ch.id] || f.mode !== 'fight') return false;
      const pace = this.pace(f);
      if (this.fightT * 1 >= this.spNextAt) return true;
      if (!this.spLowTried && this.fightT > 300 && this.hp / this.maxHp < XG.cfg('specialMoves.lowHpFraction', 0.4)) {
        this.spLowTried = true;
        return true;
      }
      return false;
    }

    // Later rounds and later fights in the circuit make specials come a bit sooner (never below 70%).
    pace(f) {
      const later = (f.round - 1) + this.stage;
      return Math.max(0.7, 1 - XG.cfg('specialMoves.laterRoundsFactor', 0.06) * later);
    }

    startSpecial(f) {
      const def = SPECIALS[this.ch.id];
      // mirror left/right specials at random so the side can't be memorised
      const mirror = Math.random() < 0.5;
      const flip = (s) => (mirror && s !== 'C' ? (s === 'L' ? 'R' : 'L') : s);
      const steps = def.steps.map((st) => Object.assign({}, st, { side: flip(st.side), real: st.real ? flip(st.real) : null }));
      this.sp = { def, steps, i: 0, dodged: 0, hits: 0, snapped: false };
      this.spOpen = false;
      const every = XG.cfg('specialMoves.everySeconds', [13, 18]);
      this.spNextAt = this.fightT + Math.round(XG.randInt(every[0], every[1]) * 60 * this.pace(f));
      const callout = XG.cfg('fighters.' + this.ch.id + '.specialCallout', '') ||
        (XG.cfg('fighters.' + this.ch.id + '.specialName', '') + '!');
      this.bannerText = callout; this.bannerT = 1;
      XG.audio.sfx(def.sfx);
      if (this.ch.cashOnHit) f.spawnBills(128, 110, 6, false);
      this.beginStep(0);
    }

    beginStep(i) {
      const st = this.sp.steps[i];
      this.sp.i = i;
      this.move = { side: st.side, kind: st.show, strike: st.strike, flash: !!st.flash, dmg: st.dmg, dodge: st.dodge, special: true };
      this.noFlash = !st.flash;
      this.windLen = Math.max(10, Math.round(st.wind * this.speed * XG.diff('oppTelegraphScale')));
      this.go('windup');
    }

    // A special step's punch has landed (or missed). Go to the next step, or finish the special.
    afterSpecialStrike(f, res) {
      const sp = this.sp, st = sp.steps[sp.i];
      if (res === 'dodged') sp.dodged++;
      if (res === 'hit' || res === 'blocked') sp.hits++;
      const more = sp.i + 1 < sp.steps.length && f.mode === 'fight';
      if (more) {
        this.gapLen = st.gap || 10;
        this.spNext = sp.i + 1;
        this.go('spGap');
        return;
      }
      const punches = sp.steps.filter((x) => x.strike > 0).length;
      const clean = sp.dodged >= punches && sp.hits === 0;
      this.sp = null;
      this.spOpen = clean;
      this.recLen = clean ? sp.def.open : Math.round(34 * this.speed);
      this.openHits = 0;   // new opening
      this.go('recover');
      if (clean) f.specialDodged(this, sp.def);
    }

    isOpen() { return this.state === 'recover' || this.state === 'stun' || this.state === 'taunt'; }

    nextMove(fast) {
      const F = this.ch.fighter;
      let id = Math.random() < 0.2 ? F.moves[XG.randInt(0, F.moves.length - 1)] : F.moves[this.mi++ % F.moves.length];
      if (fast && id === 'taunt') id = 'jabL';
      if (id === 'taunt') { this.tauntLen = Math.round(52 * this.speed); this.openHits = 0; this.go('taunt'); return; }
      this.move = MOVES[id];
      this.noFlash = !!fast;
      this.windLen = Math.max(14, Math.round(this.move.wind * this.speed * (fast ? 0.6 : 1) * XG.diff('oppTelegraphScale')));
      this.go('windup');
    }

    update(f) {
      this.t++; this.anim++;
      if (f.mode === 'fight') this.fightT++;
      if (this.wince > 0) this.wince--;
      if (this.bannerT > 0 && ++this.bannerT > 110) this.bannerT = 0;
      if (this.flash > 0) this.flash--;
      if (this.shake > 0) this.shake--;
      if (this.comboT > 0 && --this.comboT === 0) this.combo = 0;

      switch (this.state) {
        case 'idle': {
          const first = this.ch.fighter.guardFirst;
          this.guard = Math.floor(this.t / 34) % 2 === 0 ? first : (first === 'head' ? 'body' : 'head');
          if (this.t >= this.restLen) { if (this.wantsSpecial(f)) this.startSpecial(f); else this.nextMove(false); }
          break;
        }
        case 'windup':
          // Kevin's fakeout: the snap tells you which side the real punch comes from.
          if (this.sp && this.sp.steps[this.sp.i].real && !this.sp.snapped && this.t >= this.windLen * this.sp.steps[this.sp.i].feintAt) {
            this.sp.snapped = true; this.move.side = this.sp.steps[this.sp.i].real; XG.audio.sfx('spSnap');
          }
          if (this.t >= this.windLen) { this.go('strike'); XG.audio.sfx('swing'); }
          break;
        case 'strike':
          if (this.t >= this.move.strike) {
            const res = f.opponentStrike(this, this.move);
            if (this.sp) this.afterSpecialStrike(f, res);
            else {
              this.recLen = Math.round(this.move.rec * this.speed * (res === 'dodged' ? 1.4 : 1));
              this.openHits = 0;   // new opening
              this.go('recover');
            }
          }
          break;
        case 'spGap': if (this.t >= this.gapLen) this.beginStep(this.spNext); break;
        case 'recover': if (this.t >= this.recLen) { this.spOpen = false; this.toIdle(0.8); } break;
        case 'hurt':
          if (this.t >= 14) { this.sp = null; if (this.retaliate) { this.retaliate = false; this.combo = 0; this.nextMove(true); } else this.toIdle(0.6); }
          break;
        case 'stun': if (this.t >= this.stunLen) { this.sp = null; this.toIdle(0.8); } break;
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

      if (this.armored()) {
        if (!upper) { this.shake = 5; return { r: 'bounce' }; }
        this.sp = null;   // a star punch breaks through the armour
      }

      if (upper) {
        this.sp = null;
        const crit = Math.random() < dmgCfg('starPunchCritChance', 0.25);
        const dmg = this.maxHp * dmgCfg('starPunchShare', 0.15) * (crit ? dmgCfg('starPunchCritMultiplier', 1.5) : 1);
        this.hp -= dmg; this.flash = crit ? 14 : 8; this.shake = crit ? 22 : 14;
        this.wince = WINCE_FRAMES;
        this.stunLen = 70; this.openHits = 1; this.go('stun');
        return { r: 'upper', dmg, crit };
      }

      if (st === 'idle' && ((this.guard === 'head' && high) || (this.guard === 'body' && !high))) {
        this.shake = 4;
        return { r: 'guard' };
      }

      let dmg = high ? dmgCfg('headPunch', 3.2) : dmgCfg('bodyPunch', 2.4), r = 'hit';
      if (this.spOpen && st === 'recover' && !upper) {
        // punish after a cleanly dodged special: a real counter, with a star
        dmg = dmgCfg('specialCounter', 8); r = 'counter';
        this.spOpen = false;
        this.stunLen = 50; this.openHits = 1; this.go('stun');
        return { r, dmg, special: true };
      } else if (this.inFlash()) {
        dmg = dmgCfg('counter', 7); r = 'counter';
        this.sp = null;
        this.stunLen = 46; this.openHits = 1; this.go('stun');
      } else if (st === 'windup') dmg *= dmgCfg('windupMultiplier', 0.6);
      else if (this.isOpen()) dmg *= dmgCfg('openMultiplier', 1.35);

      this.hp -= dmg; this.flash = 7; this.shake = 8;
      this.wince = WINCE_FRAMES;
      this.combo++; this.comboT = 70;

      // Punch-Out style: an opening only lasts a few clean hits, then he covers up again.
      const wasOpen = this.isOpen() || st === 'hurt';
      if (wasOpen && ++this.openHits >= dmgCfg('maxHitsPerOpening', 4)) {
        this.sp = null; this.spOpen = false; this.openHits = 0;
        this.toIdle(0.8);
        f.popup('GUARD UP!', 128, 58, '#cfd8dc');
        return { r, dmg };
      }
      if (st === 'idle' || st === 'hurt') {
        if (st === 'idle') this.openHits = 1;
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
      if (this.sp && this.state === 'windup') {
        const tint = this.sp.def.tint;
        return tint[Math.floor(this.t / 3) % 2];
      }
      if (this.spOpen && this.state === 'recover') return Math.floor(this.anim / 4) % 2 ? 'rgba(120,255,140,0.35)' : null;
      if (this.inFlash()) return Math.floor(this.t / 3) % 2 ? 'rgba(255,230,80,0.55)' : null;
      return null;
    }

    punching() { return this.state === 'strike' || (this.state === 'recover' && this.t < HIT_HOLD); }

    frameName() {
      const k = this.move && this.move.kind;
      switch (this.state) {
        case 'windup': return WIND[k];
        case 'strike': return HIT[k];
        case 'spGap': return HIT[k];
        case 'recover': return this.t < HIT_HOLD ? HIT[k] : (this.spOpen ? 'dazed' : 'lowguard');
        case 'hurt': return 'hurt';
        case 'stun': return 'dazed';
        case 'taunt': return 'taunt';
        case 'down': return this.t < 12 ? 'hurt' : 'down';
        case 'rise': return this.t < 20 ? 'dazed' : 'guard';
        default: return this.guard === 'head' ? 'guard' : 'lowguard';
      }
    }

    // Face expression: 'hit' (wince right after a punch), 'dazed' (stunned / down / worn out) or null (normal).
    faceExpr() {
      const st = this.state;
      if (st === 'down') return 'dazed';
      if (this.wince > 0) return 'hit';
      if (st === 'stun') return 'dazed';
      if (st === 'rise' && this.t < 20) return 'dazed';
      if (st === 'recover' && this.spOpen && this.t >= HIT_HOLD) return 'dazed';
      if (this.hp / this.maxHp <= LOW_HP_FACE && st !== 'strike' && st !== 'windup') return 'dazed';
      return null;
    }

    // Which frame to show, where, and whether it is mirrored.
    place() {
      const f = XG.SPRITES.boxer.frames[this.frameName()];
      let flip = false, dx = 0, dy = 0;
      switch (this.state) {
        case 'idle': dx = Math.round(Math.sin(this.anim * 0.045) * 3); dy = Math.floor(this.anim / 16) % 2; break;
        case 'windup': flip = this.realSide() === 'R'; dy = this.sp ? -2 - Math.floor(this.t / 4) % 2 : -2; break;
        case 'strike': flip = this.move.side === 'R'; dy = 5; break;
        case 'spGap': flip = this.move.side === 'R'; dy = 3; break;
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

      const faces = XG.assets.faces[this.ch.id], expr = this.faceExpr();
      const img = (expr && faces['head_' + expr]) || faces.head;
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
