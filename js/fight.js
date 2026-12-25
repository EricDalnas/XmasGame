(function () {
  const XG = (window.XG = window.XG || {});

  function makeLayer() {
    const cv = document.createElement('canvas');
    cv.width = XG.W; cv.height = XG.H;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    return { cv, c };
  }

  function blit(ctx, layer, tint) {
    if (tint) {
      layer.c.globalCompositeOperation = 'source-atop';
      layer.c.fillStyle = tint;
      layer.c.fillRect(0, 0, XG.W, XG.H);
      layer.c.globalCompositeOperation = 'source-over';
    }
    ctx.drawImage(layer.cv, 0, 0);
  }

  // lag: where the bar was a moment ago, shown in yellow so fresh damage stands out.
  function bar(c, x, y, w, h, frac, color, rtl, blink, lag) {
    XG.rect(c, x - 1, y - 1, w + 2, h + 2, '#fff');
    XG.rect(c, x, y, w, h, '#000');
    if (lag > frac) { const lw = Math.round(w * Math.min(1, lag)); XG.rect(c, rtl ? x + w - lw : x, y, lw, h, '#ffe566'); }
    const fw = Math.max(0, Math.round(w * Math.max(0, Math.min(1, frac))));
    const col = blink && frac < 0.25 && Math.floor(Date.now() / 150) % 2 ? '#fff' : color;
    XG.rect(c, rtl ? x + w - fw : x, y, fw, h, col);
    XG.rect(c, rtl ? x + w - fw : x, y, fw, 2, XG.mix(col, 0.4));
  }

  function wrapText(s, n) {
    const out = []; let line = '';
    String(s).split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
    if (line) out.push(line);
    return out;
  }

  // Pixel-art Santa referee, 28 x 45 px, drawn from (x, y) = top-left.
  // pose: 'stand' | 'wave' (right arm up) | 'count' (left arm out, chopping the count) | 'raise' (both arms up)
  const SANTA = {
    '.': null, K: '#000000', R: '#d62828', D: '#8e1414', W: '#f4f4f4',
    S: '#f0b078', P: '#e8707a', E: '#202030', B: '#1a1a1a', Y: '#ffd23f', O: '#b8901a'
  };
  const SANTA_BODY = [
    '............KKKK............',
    '..........KKRRRRKK.....KKK..',
    '.........KRRRRRRRRK...KWWWK.',
    '.........KRRRRRRRRRK..KWWWK.',
    '........KRRRRRRRRRRK.KWWWWK.',
    '........KRRRRRRRRRRKKKWWWK..',
    '.......KRRRRRRRRRRRRKKKWK...',
    '.......KWWWWWWWWWWWWWWWWK...',
    '.......KWWWWWWWWWWWWWWWWK...',
    '........KSSSSSSSSSSSSSSK....',
    '........KSSSEESSSSEESSSK....',
    '........KSSSSSSSSSSSSSSK....',
    '.......KWWWKSSPPSSKWWWWK....',
    '......KWWWWWWWWWWWWWWWWK....',
    '......KWWWWWWWWWWWWWWWWK....',
    '......KWWWWWWWWWWWWWWWWK....',
    '.......KWWWWWWWWWWWWWWK.....',
    '........KWWWWWWWWWWWWK......',
    '.........KKWWWWWWWWKK.......',
    '.....KKKKKKKKKKKKKKKKKKKK...',
    '....KWWWWKRRRRRRRRRRKWWWWK..',
    '....KWWWWKRDRRRRRRDRKWWWWK..',
    '....KWWWWKRDRRYYYYDRKWWWWK..',
    '....KSSSSKRDRRYYYYDRKSSSSK..',
    '....KSSSSKRDRRRRRRDRKSSSSK..',
    '....KKKKKKRDRRRRRRDRKKKKKK..',
    '.....KKKKKBBBBBBBBBBKKKKK...',
    '.........KBBBYYYYBBBBK......',
    '.........KBBYOOYYBBBBK......',
    '.........KBBBYYYYBBBBK......',
    '.........KRRRRRRRRRRRK......',
    '.........KRRRRRRRRRRRK......',
    '.........KWWWWWWWWWWWK......',
    '.........KWWWWWWWWWWWK......',
    '.........KKKKKKKKKKKKK......',
    '.........KRRRRKKRRRRRK......',
    '.........KRRRRKKRRRRRK......',
    '.........KRRRRKKRRRRRK......',
    '.........KRRRRKKRRRRRK......',
    '.........KRRRRKKRRRRRK......',
    '.........KRRRRKKRRRRRK......',
    '........KBBBBBKKBBBBBBK.....',
    '........KBBBBBKKBBBBBBK.....',
    '.......KBBBBBBKKBBBBBBBK....',
    '.......KKKKKKKKKKKKKKKKK....'
  ];

  const SANTA_FRAMES = ['walk1', 'walk2', 'idle', 'count_up', 'count_down', 'call', 'wave_l', 'wave_r', 'raise'];

  function drawSantaSprite(c, x, y, pose, wave) {
    SANTA_BODY.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const col = SANTA[row[i]];
        if (col) { c.fillStyle = col; c.fillRect(x + i, y + j, 1, 1); }
      }
    });
    const arm = (ax, ay, w, h, col) => { XG.rect(c, x + ax - 1, y + ay - 1, w + 2, h + 2, '#000'); XG.rect(c, x + ax, y + ay, w, h, col); };
    if (pose === 'raise') {
      arm(3, 8, 4, 14, '#d62828'); arm(3, 5, 4, 3, '#f0b078');
      arm(21, 8, 4, 14, '#d62828'); arm(21, 5, 4, 3, '#f0b078');
    } else if (pose === 'wave') {
      const wy = Math.round(wave || 0);
      arm(22, 10 + wy, 4, 11, '#d62828'); arm(22, 7 + wy, 4, 3, '#f0b078');
    } else if (pose === 'count') {
      const cy = Math.round(wave || 0);
      XG.rect(c, x - 7, y + 20 + cy, 12, 6, '#000');
      XG.rect(c, x - 6, y + 21 + cy, 11, 4, '#d62828');
      XG.rect(c, x - 10, y + 20 + cy, 5, 6, '#000');
      XG.rect(c, x - 9, y + 21 + cy, 3, 4, '#f0b078');
    }
  }

  // ---------------------------------------------------------------- beat-up faces
  // Returns a 26x26 copy of a fighter's portrait in the given state, for the HUD corners.
  const smallCache = {};
  XG.smallPortrait = function (id, state, expr) {
    const key = id + ':' + state + ':' + (expr || '');
    if (smallCache[key]) return smallCache[key];
    const im = XG.portraitFor(id, state, expr);
    const cv = document.createElement('canvas');
    cv.width = 26; cv.height = 26;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    if (im) g.drawImage(im, 0, 0, im.width || 64, im.height || 64, 0, 0, 26, 26);
    smallCache[key] = cv;
    return cv;
  };

  // Picks which beat-up portrait sprite to show:
  //   'battered' = knocked down at least once (the worst damage is only shown after a knockdown)
  //   'bruised'  = never knocked down, but damage is bruisedFrom or more
  //   'clean'    = never knocked down and damage under bruisedFrom
  // frac = share of max HP lost in total (damage adds up over the match). Settings live in config.js.
  XG.portraitState = function (frac, downs) {
    const bruisedFrom = Number(XG.cfg('betweenRounds.bruisedFrom', 0.75));
    if (downs >= 1) return 'battered';
    if (frac >= bruisedFrom) return 'bruised';
    return 'clean';
  };

  // The beat-up state of each fighter in a fight: [player state, opponent state].
  XG.fightPortraitStates = function (f) {
    return [XG.portraitState(f.pDmgTaken / f.player.maxHp, f.pDownsTotal),
            XG.portraitState(f.oDmgTaken / f.opp.maxHp, f.oDownsTotal)];
  };

  // The portrait image for a fighter in a given state; falls back to the clean portrait if a sprite is missing.
  // expr (optional): 'hit' or 'dazed' picks the matching expression version of that beat-up level.
  XG.portraitFor = function (id, state, expr) {
    const faces = XG.assets.faces[id] || {};
    let base = 'portrait';
    if (state === 'battered' && faces.portrait_battered) base = 'portrait_battered';
    else if (state === 'bruised' && faces.portrait_bruised) base = 'portrait_bruised';
    if (expr && faces[base + '_' + expr]) return faces[base + '_' + expr];
    return faces[base];
  };

  // HUD corner expressions. Player: hit face while reeling from a punch, dazed while down or tired.
  XG.playerHudExpr = function (f) {
    const P = f.player;
    if (f.mode === 'countP' || P.state === 'down') return 'dazed';
    if (P.state === 'hurt' || P.hurtFlash > 0) return 'hit';
    if (P.tired()) return 'dazed';
    return null;
  };

  // Opponent: same expression as the face on his body in the ring.
  XG.oppHudExpr = function (f) {
    if (f.mode === 'countO') return 'dazed';
    return f.opp.faceExpr();
  };

  // Balance tuning lives in js/config.js under balance.

  // Ring card girl timing (60 frames = 1 second): walk in, pose in the middle, walk out.
  const RG_IN = 66, RG_PAUSE = 42, RG_OUT = 66;
  const RG_W = 64, RG_H = 141, RG_FEET_Y = 207;
  const bal = (path, fallback) => Number(XG.cfg('balance.' + path, fallback));

  // Chance the opponent is counted out on their knockdown #n (1 or 2) this round, from the current difficulty.
  function oppKdKoChance(n) {
    const fallback = n === 1 ? 0.10 : 0.35;
    const v = Number(XG.cfg('difficulties.' + XG.getDifficulty() + (n === 1 ? '.oppFirstKdKoChance' : '.oppSecondKdKoChance'), fallback));
    return isFinite(v) && v >= 0 ? v : fallback;   // 0 is valid (Hard, KD #1)
  }

  // Button mashes needed to get up from your knockdown #n (1 or 2) this round, from the current difficulty.
  function getupMashes(n) {
    const m = XG.cfg('difficulties.' + XG.getDifficulty() + '.playerGetupMashes', [16, 26]);
    const v = Array.isArray(m) ? Number(m[n === 1 ? 0 : 1]) : NaN;
    return v > 0 ? v : [16, 26][n === 1 ? 0 : 1];
  }

  /* ---------------------------------------------------------------------
     No-repeat picker for sayings shown during a match (crowd signs, between-round lines).
     Hands out every item once, in random order, before any item comes round again.
     When the pool runs out it reshuffles, and the first pick of the new shuffle is
     never the same as the last pick (when the pool has more than one item).
     One picker per pool, kept on the Fight, so a new match starts with fresh pools.
     --------------------------------------------------------------------- */
  function createNoRepeatPicker(items) {
    const pool = [];
    (Array.isArray(items) ? items : [items]).forEach((it) => {
      if (it != null && String(it).trim() !== '' && !pool.includes(it)) pool.push(it);
    });
    let bag = [], last;
    function reshuffle() {
      bag = pool.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      // the next pick comes off the end of the bag
      if (bag.length > 1 && bag[bag.length - 1] === last) [bag[bag.length - 1], bag[0]] = [bag[0], bag[bag.length - 1]];
    }
    return {
      size: pool.length,
      next() {
        if (!pool.length) return '';
        if (!bag.length) reshuffle();
        last = bag.pop();
        return last;
      }
    };
  }

  class Fight {
    constructor(game, pch, och, stage, total) {
      this.game = game; this.stage = stage; this.total = total;
      this.player = new XG.Player(pch);
      this.opp = new XG.Opponent(och, stage);
      XG.ringCanvas = XG.ringCanvas || XG.buildRing();
      this.layerO = makeLayer(); this.layerP = makeLayer();
      this.round = 1;
      this.maxRounds = Math.max(1, XG.cfg('rules.maxRounds', 3) | 0);
      this.roundLen = Math.max(1, Math.round(XG.cfg('rules.roundDurationSeconds', 45)));
      this.clock = this.roundLen; this.clockT = 0;
      this.pDownsTotal = 0; this.oDownsTotal = 0;
      this.pDmgTaken = 0; this.oDmgTaken = 0; // total HP lost over the whole match (healing doesn't erase it)
      this.cornerTap = false; this.resultTap = false; this.ringGirlTap = false;
      this.mode = 'ringgirl'; this.modeT = 0; this.frame = 0;   // card girl walks across before round 1
      this.fx = []; this.pops = []; this.flashes = []; this.crowdCheer = 0; this.bills = []; this.shake = 0; this.hitstop = 0;
      this.pPts = 0; this.oPts = 0; this.pDowns = 0; this.oDowns = 0;
      this.paused = false; this.result = null; this.done = false;
      this.gags = null;   // ringside crowd gags for the current round (see resetCrowdGags)
      this.sayings = {};  // no-repeat saying pools for this match (see sayingPicker)
      this.count = 0; this.countT = 0; this.riseAt = 0; this.getup = 0; this.getupNeed = 0; this.lagO = 1; this.lagP = 1;
      XG.audio.music('fight');
    }

    setMode(m) {
      const prev = this.mode;
      const counting = prev === 'countO' || prev === 'countP';
      // remember whether Santa is already standing in the ring (knockdown -> KO / get-up)
      this.santaInRing = counting && m === 'result';
      this.santaLeave = counting && m === 'fight' ? { t: 0 } : null;
      this.mode = m; this.modeT = 0;
    }
    popup(text, x, y, color, scale) { this.pops.push({ text, x, y, t: 0, color: color || '#fff', scale: scale || 1 }); }
    spark(kind, x, y) { this.fx.push({ kind, x, y, t: 0 }); }
    crowdFlash(n) {
      if (n >= 2) this.crowdCheer = Math.max(this.crowdCheer, n >= 6 ? 44 : 22);
      for (let i = 0; i < n; i++) this.flashes.push({ x: XG.randInt(8, 246), y: XG.randInt(46, 100), t: 0 });
    }
    spawnBills(x, y, count, big) {
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * (0.12 + Math.random() * 0.76);
        const spd = (big ? 1.8 : 1.2) + Math.random() * (big ? 2.4 : 1.7);
        this.bills.push({
          x: x + XG.randInt(-10, 10),
          y: y + XG.randInt(-8, 8),
          vx: Math.cos(ang) * spd + (Math.random() - 0.5) * (big ? 1.6 : 0.9),
          vy: Math.sin(ang) * spd - (big ? 1.0 : 0.4),
          phase: Math.random() * Math.PI * 2,
          freq: 0.1 + Math.random() * 0.08,
          amp: 0.55 + Math.random() * 0.75,
          spin: XG.randInt(0, 2),
          t: 0,
          maxT: XG.randInt(75, 118)
        });
      }
    }

    update() {
      const I = XG.input;
      if (I.consume('pause', 1)) this.paused = !this.paused;
      if (this.paused) return;
      if (this.hitstop > 0) { this.hitstop--; return; }
      this.frame++; this.modeT++;
      if (this.santaLeave) this.santaLeave.t++;
      const fo = Math.max(0, this.opp.hp) / this.opp.maxHp, fp = Math.max(0, this.player.hp) / this.player.maxHp;
      this.lagO = fo >= this.lagO ? fo : Math.max(fo, this.lagO - 0.003);
      this.lagP = fp >= this.lagP ? fp : Math.max(fp, this.lagP - 0.003);
      if (this.shake > 0) this.shake--;
      if (this.crowdCheer > 0) this.crowdCheer--;
      this.fx.forEach((f) => f.t++); this.fx = this.fx.filter((f) => f.t < 14);
      this.pops.forEach((p) => p.t++); this.pops = this.pops.filter((p) => p.t < 40);
      this.flashes.forEach((f) => f.t++); this.flashes = this.flashes.filter((f) => f.t < 6);
      this.bills.forEach((b) => {
        b.t++;
        b.vx *= 0.96;
        b.vy = Math.min(1.55, b.vy + 0.055);
        b.phase += b.freq;
        b.x += b.vx + Math.sin(b.phase) * b.amp;
        b.y += b.vy;
      });
      this.bills = this.bills.filter((b) => b.t < b.maxT && b.y < XG.H + 10);
      if (Math.random() < 0.03) this.crowdFlash(1);

      const P = this.player, O = this.opp;
      const idleOpp = () => { O.anim++; };

      switch (this.mode) {
        case 'ringgirl': {
          // Card girl crossing the ring. Enter / Space / punch / tap skips straight to the round intro.
          P.update(this, false); idleOpp();
          const skip = this.modeT > 6 && (I.consume('confirm', 0) || this.ringGirlTap);
          this.ringGirlTap = false;
          if (skip || this.modeT >= RG_IN + RG_PAUSE + RG_OUT) this.setMode('intro');
          break;
        }

        case 'intro':
          P.update(this, false); idleOpp();
          if (this.modeT === 1) XG.audio.sfx('bell1');
          if (this.modeT === 72) XG.audio.sfx('blip');
          if (this.modeT >= 105) this.setMode('fight');
          break;

        case 'fight':
          P.update(this, true);
          O.update(this);
          this.updateCrowdGags();
          if (++this.clockT >= 60) { // 60 frames = 1 real second
            this.clockT = 0;
            if (--this.clock <= 0) { this.clock = 0; this.setMode('roundEnd'); XG.audio.sfx('bell'); }
          }
          break;

        case 'countO':
          P.update(this, false); O.update(this);
          if (++this.countT >= 52) {
            this.countT = 0; this.count++; XG.audio.sfx('count');
            if (this.count >= 10) this.finish('KO', true);
            else if (this.count >= this.riseAt) this.oppRise();
          }
          break;

        case 'countP': {
          P.update(this, false); idleOpp();
          ['punchL', 'punchR', 'star', 'left', 'right'].forEach((a) => { if (I.consume(a, 0)) { this.getup++; XG.audio.sfx('blip'); } });
          if (++this.countT >= 52) {
            this.countT = 0; this.count++; XG.audio.sfx('count');
            if (this.count >= 10) { this.finish('KO', false); break; }
          }
          if (this.getup >= this.getupNeed && this.count >= 1) this.playerRise();
          break;
        }

        case 'roundEnd':
          P.update(this, false); idleOpp();
          if (this.round >= this.maxRounds) {
            if (this.modeT >= 130) this.finish('DECISION', this.decisionWin());
            break;
          }
          {
            // Waits for Enter / Space / click / tap. autoAdvanceSeconds > 0 brings back a timer.
            const auto = Number(XG.cfg('betweenRounds.autoAdvanceSeconds', 0)) || 0;
            const ready = this.modeT > XG.cfg('betweenRounds.inputDelayFrames', 55);
            const pressed = ready && (I.consume('confirm', 0) || this.cornerTap);
            this.cornerTap = false;   // clicks during the guard are dropped, not saved
            if (pressed || (auto > 0 && this.modeT >= auto * 60)) { XG.audio.sfx('select'); this.nextRound(); }
          }
          break;

        case 'result': {
          P.update(this, false); O.update(this);
          if (this.modeT === 1) this.resultSound();
          // Stays up until Enter / Space / click / tap, so everyone can read the quote.
          const ready = this.modeT > XG.cfg('result.inputDelayFrames', 76);
          if (!ready) this.resultTap = false;   // clicks during the guard are dropped, not saved
          if (!this.done && ready && (I.consume('confirm', 0) || this.resultTap)) {
            this.resultTap = false;
            this.done = true;
            this.game.fightEnded(this.result.win, this.result.kind);
          }
          break;
        }
      }
    }

    // Decision score for each fighter: [player, opponent].
    // Landed punches count as before, but each knockdown is worth decisionKnockdownPoints
    // (it used to be worth only 10 punches, so a busy puncher could win on points after
    // being knocked down far more often than the opponent).
    decisionScores() {
      const kd = Number(XG.cfg('rules.decisionKnockdownPoints', 25));
      const pPunches = this.pPts - 10 * this.oDownsTotal;   // pPts without the +10 per knockdown
      const oPunches = this.oPts - 10 * this.pDownsTotal;
      return [pPunches + kd * this.oDownsTotal, oPunches + kd * this.pDownsTotal];
    }

    // Decision after the last round: decision score, then fewer knockdowns, then more HP left.
    // A dead-even decision goes to the player.
    decisionWin() {
      const [pScore, oScore] = this.decisionScores();
      if (pScore !== oScore) return pScore > oScore;
      if (this.pDownsTotal !== this.oDownsTotal) return this.pDownsTotal < this.oDownsTotal;
      const pf = this.player.hp / this.player.maxHp, of = Math.max(0, this.opp.hp) / this.opp.maxHp;
      if (pf !== of) return pf > of;
      return true;
    }

    resultSound() {
      XG.audio.stopMusic();
      XG.audio.sfx('bell');
      setTimeout(() => XG.audio.music(this.result.win ? 'win' : 'lose'), 900);
    }

    finish(kind, win) {
      this.result = { kind, win };
      this.setMode('result');
    }

    nextRound() {
      const P = this.player, O = this.opp;
      this.round++; this.clock = this.roundLen; this.clockT = 0; this.oDowns = 0; this.pDowns = 0;
      P.resetRound(); P.hp = Math.min(P.maxHp, P.hp + bal('knockdown.betweenRoundPlayerHeal', 35)); P.addHearts(bal('stamina.betweenRoundGain', 6));
      O.resetRound(); O.hp = Math.min(O.maxHp, O.hp + O.maxHp * bal('knockdown.betweenRoundOpponentHeal', 0.2));
      this.setMode('ringgirl');   // card girl shows ROUND 2 / ROUND 3 before the next round
    }

    oppDown() {
      const O = this.opp;
      O.hp = 0; O.go('down');
      this.oDowns++; this.oDownsTotal++; this.pPts += 10;
      this.shake = 16; this.crowdFlash(8);
      XG.audio.sfx('knockdown');
      if (O.ch.cashOnHit) this.spawnBills(128, 108, 22, true);
      if (this.oDowns >= 3) { this.finish('TKO', true); return; }
      this.count = 0; this.countT = 0;
      // KO chance on KD #1 and KD #2 depends on difficulty; a KO means riseAt 10, so Santa counts to 10.
      const koChance = oppKdKoChance(this.oDowns);
      const ko = Math.random() < koChance;
      if (this.oDowns === 1) this.riseAt = ko ? 10 : XG.randInt(4, 7);
      else this.riseAt = ko ? 10 : XG.randInt(7, 9);
      this.setMode('countO');
    }

    oppRise() {
      const O = this.opp;
      const rise = XG.cfg('balance.knockdown.opponentRiseHp', [0.6, 0.48]);
      O.hp = O.maxHp * rise[this.oDowns === 1 ? 0 : 1];
      O.go('rise'); XG.audio.sfx('getup');
      this.setMode('fight');
    }

    playerDown() {
      const P = this.player;
      P.hp = 0; P.go('down'); P.stars = 0;
      this.pDowns++; this.pDownsTotal++; this.oPts += 10;
      this.shake = 16; this.crowdFlash(8);
      XG.audio.sfx('knockdown');
      if (this.pDowns >= 3) { this.finish('TKO', false); return; }
      this.count = 0; this.countT = 0; this.getup = 0; this.getupNeed = getupMashes(this.pDowns);
      this.setMode('countP');
    }

    playerRise() {
      const P = this.player;
      const rise = XG.cfg('balance.knockdown.playerRiseHp', [0.55, 0.55]);
      P.hp = Math.max(25, P.maxHp * rise[this.pDowns === 1 ? 0 : 1]);
      P.hearts = Math.max(P.hearts, bal('stamina.getUpMinHearts', 6));
      P.go('idle'); XG.audio.sfx('getup');
      this.opp.toIdle(2);
      this.setMode('fight');
    }

    playerPunch(high, upper) {
      if (this.mode !== 'fight') return;
      const P = this.player, O = this.opp;
      const pt = O.hitPoint(high || upper);
      const hpBefore = O.hp;
      const res = O.receivePunch(this, high, upper);
      this.oDmgTaken += Math.max(0, hpBefore - Math.max(0, O.hp));
      const x = pt.x + XG.randInt(-6, 6), y = pt.y;
      switch (res.r) {
        case 'miss':
          P.hearts = Math.max(0, P.hearts - bal('stamina.missedPunchCost', 2));
          break;
        case 'bounce':
          XG.audio.sfx('bounce'); P.hearts = Math.max(0, P.hearts - bal('stamina.blockedPunchCost', 2)); this.spark('guard', x, y); this.popup('BOUNCED!', x, y - 16, '#ffb060');
          break;
        case 'guard':
          XG.audio.sfx('guard'); P.hearts = Math.max(0, P.hearts - bal('stamina.blockedPunchCost', 2)); this.spark('guard', x, y); this.popup('BLOCKED', x, y - 16, '#cfd8dc');
          break;
        case 'hit':
          XG.audio.sfx('hit'); this.hitstop = 3; this.pPts++;
          P.hearts = Math.max(0, P.hearts - bal('stamina.landedPunchCost', 0));   this.spark('hit', x, y); this.popup('-' + Math.round(res.dmg), x, y - 16, '#fff', 2);   // landing a punch no longer refills hearts
          if (O.ch.cashOnHit) this.spawnBills(x, y, XG.randInt(5, 8), false);
          break;
        case 'counter':
          XG.audio.sfx('counter'); XG.audio.sfx('star'); this.hitstop = 6; this.pPts += 2;
          P.addHearts(bal('stamina.counterGain', 1));
          P.stars = Math.min(3, P.stars + 1); this.spark('big', x, y); this.popup('COUNTER!', 128, 50, '#ffd23f'); this.crowdFlash(3);
          if (O.ch.cashOnHit) this.spawnBills(x, y, XG.randInt(14, 18), true);
          if (O.ch.cashOnHit && res.special) this.spawnBills(128, 100, 14, true);
          break;
        case 'upper':
          XG.audio.sfx('hit'); XG.audio.sfx('knockdown'); this.pPts += 4;
          if (res.crit) {   // 25% chance: 1.5x Star Punch, with a louder gold cue
            this.hitstop = 12; this.shake = 20;
            this.spark('big', x, y); this.popup('CRIT STAR!', 128, 50, '#ffd23f', 2); this.crowdFlash(10);
          } else {
            this.hitstop = 8; this.shake = 12;
            this.spark('big', x, y); this.popup('STAR PUNCH!', 128, 50, '#4dd0ff'); this.crowdFlash(6);
          }
          if (O.ch.cashOnHit) this.spawnBills(x, y, XG.randInt(16, 20), true);
          break;
      }
      if ((res.r === 'hit' || res.r === 'counter' || res.r === 'upper') && O.hp <= 0) this.oppDown();
    }

    // Called when an opponent's glove lands (or doesn't). Returns dodged | blocked | hit | none.
    opponentStrike(opp, m) {
      const P = this.player;
      if (this.mode !== 'fight' || P.state === 'down') return 'none';
      // Quick punches can be dodged either way; big swings (hooks, haymakers) only by moving away from the fist.
      // Special moves say how to avoid them: 'either', 'away' or 'duck' (hold DOWN).
      const swing = m.kind === 'hook' || m.kind === 'hay';
      const how = m.dodge || (swing ? 'away' : 'either');
      if (how === 'duck') {
        if (P.blocking && P.state === 'idle') { this.popup('DUCKED!', 128, 146, '#4dff6a'); XG.audio.sfx('whoosh'); this.dodgeReward(); return 'dodged'; }
      } else {
        const need = how === 'either' ? null : m.side === 'L' ? 'right' : 'left';
        if (P.avoiding() && (need === null || P.dodgeDir === need)) { this.popup('DODGED!', 128, 146, '#4dff6a'); this.dodgeReward(); return 'dodged'; }
        if (P.avoiding()) this.popup('WRONG WAY!', 128, 146, '#ff8080');
      }

      const px = 128 + Math.round(P.offX), py = 170;
      if (P.blocking && P.state === 'idle') {
        const dmg = m.kind === 'body' ? 0 : m.dmg * opp.power * (m.kind === 'hay' ? 0.5 : 0.25) * (bal('damage.opponentDamageScale', 0.8) * XG.diff('oppDamageScale'));
        this.pDmgTaken += Math.min(dmg, Math.max(0, P.hp));
        P.hp -= dmg; P.hearts = Math.max(0, P.hearts - bal(m.kind === 'body' ? 'stamina.blockBodyCost' : 'stamina.blockHeadCost', m.kind === 'body' ? 1 : 2));
        XG.audio.sfx('block'); this.shake = 4; this.spark('guard', px, 168);
        if (P.hp <= 0) this.playerDown();
        return 'blocked';
      }
      const hitDmg = m.dmg * opp.power * (bal('damage.opponentDamageScale', 0.8) * XG.diff('oppDamageScale'));
      this.pDmgTaken += Math.min(hitDmg, Math.max(0, P.hp));
      P.takeHit(hitDmg, this);
      this.oPts++; this.hitstop = 5; this.shake = 10; this.crowdFlash(2);
      XG.audio.sfx('hurt'); this.spark('big', px, py);
      if (P.hp <= 0) this.playerDown();
      return 'hit';
    }

    // A clean dodge or duck gives hearts back, like catching your breath in Punch-Out.
    // While TIRED it brings you straight back to tiredDodgeRecover hearts.
    dodgeReward() {
      const P = this.player;
      if (P.tired()) P.hearts = bal('stamina.tiredDodgeRecover', 4);
      else P.addHearts(bal('stamina.dodgeGain', 2));
    }

    // The player cleanly dodged (or ducked) every punch of a special move.
    specialDodged(opp, def) {
      this.popup('OPEN!', 128, 58, '#4dff6a', 2);
      if (def.dodgeStar) {
        this.player.stars = Math.min(3, this.player.stars + 1);
        XG.audio.sfx('star');
      }
      if (opp.ch.cashOnHit) this.spawnBills(128, 108, 22, true);
    }

    // ------------------------------------------------------------------ ringside crowd gags
    // Two random crowd extras, tuned in crowdGags in js/config.js:
    //  - Cheering signs: now and then one family spectator holds up "GO <NAME>!" for ~10 s,
    //    then a random pause, then another spectator (only ever one sign at a time).
    //  - Dad's cupcake: at the start of each round a 50% roll decides if Dad (glasses, red plaid,
    //    right front row) brings out a frosted cupcake at a random moment. After ~10 s the
    //    frosting disappears and the bare cupcake stays with him until the round ends.
    // The gag clock counts frames of active fighting in this round, so it pauses with the game
    // and during knockdown counts.

    gagCfg(path, fallback) { return XG.cfg('crowdGags.' + path, fallback); }

    // Random whole number of frames between a [min, max] seconds pair from the config.
    gagRandFrames(path, fallback) {
      const r = this.gagCfg(path, fallback);
      const lo = Array.isArray(r) ? Number(r[0]) : Number(r);
      const hi = Array.isArray(r) ? Number(r[1]) : Number(r);
      const a = Math.round(Math.min(lo, hi) * 60), b = Math.round(Math.max(lo, hi) * 60);
      return a + Math.floor(Math.random() * (b - a + 1));
    }

    resetCrowdGags() {
      const cakeOn = this.gagCfg('dadCupcake.enabled', true) &&
        Math.random() < Number(this.gagCfg('dadCupcake.chance', 0.5));
      this.gags = {
        round: this.round,
        t: 0,                                   // active-fight frames this round
        sign: null,                             // { text, seat, color, t, dur } while a sign is up
        nextSignAt: this.gagRandFrames('signs.firstDelaySeconds', [2, 6]),
        lastSeat: -1,
        cakeRolled: cakeOn,                     // did this round win the 50% cupcake roll?
        cakeAt: cakeOn ? this.gagRandFrames('dadCupcake.startSeconds', [3, 28]) : Infinity,
        cake: null                              // 'frosted' | 'poof' | 'bare' once it appears
      };
    }

    updateCrowdGags() {
      if (!this.gags || this.gags.round !== this.round) this.resetCrowdGags();   // fresh roll every round
      const g = this.gags;
      g.t++;

      // cheering signs
      if (this.gagCfg('signs.enabled', true)) {
        if (g.sign) {
          g.sign.t++;
          if (g.sign.t >= g.sign.dur) {
            g.sign = null;
            g.nextSignAt = g.t + this.gagRandFrames('signs.pauseSeconds', [4, 9]);
          }
        } else if (g.t >= g.nextSignAt) {
          this.raiseCrowdSign();
        }
      }

      // Dad's cupcake
      if (g.cakeRolled) {
        const frost = Math.round(Number(this.gagCfg('dadCupcake.frostingSeconds', 10)) * 60);
        const poof = Math.max(1, Math.round(Number(this.gagCfg('dadCupcake.poofSeconds', 0.3)) * 60));
        if (!g.cake && g.t >= g.cakeAt) { g.cake = 'frosted'; g.cakeShownAt = g.t; }
        if (g.cake === 'frosted' && g.t >= g.cakeShownAt + frost) { g.cake = 'poof'; g.poofAt = g.t; }
        if (g.cake === 'poof' && g.t >= g.poofAt + poof) g.cake = 'bare';
      }
    }

    raiseCrowdSign() {
      const g = this.gags;
      const seats = XG.familySignSeats();
      let pool = seats.filter((s) => s.i !== g.lastSeat);
      // alternate sides when we can, so the crowd doesn't always cheer from the same corner
      if (g.lastSide) { const other = pool.filter((s) => s.side !== g.lastSide); if (other.length) pool = other; }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const text = this.nextSignText();   // no repeated sign text within the match until both have shown
      const colors = this.gagCfg('signs.colors', ['#d62828']);
      g.sign = {
        text,
        seat: pick.i,
        color: colors[Math.floor(Math.random() * colors.length)],
        t: 0,
        dur: Math.max(16, Math.round(Number(this.gagCfg('signs.durationSeconds', 10)) * 60))
      };
      g.lastSeat = pick.i; g.lastSide = pick.side;
    }

    drawCrowdGags(ctx) {
      const g = this.gags;
      if (!g || g.round !== this.round) return;
      // only while the ring is on screen and the round is being fought / counted / finished
      if (this.mode !== 'fight' && this.mode !== 'countO' && this.mode !== 'countP' && this.mode !== 'result') return;
      if (g.sign && this.mode !== 'result') XG.drawCrowdSign(ctx, g.sign, this.frame, this.crowdCheer);
      if (g.cake) {
        const poofDur = Math.max(1, Math.round(Number(this.gagCfg('dadCupcake.poofSeconds', 0.3)) * 60));
        XG.drawDadCupcake(ctx, { state: g.cake, poofT: g.cake === 'poof' ? g.t - g.poofAt : 0, poofDur }, this.frame, this.crowdCheer);
      }
    }

    // ----------------------------------------------------------------------------------------- draw

    draw(ctx) {
      if (this.mode === 'roundEnd') { this.drawBetweenRounds(ctx); return; }
      if (this.mode === 'ringgirl') { this.drawRingGirl(ctx); return; }
      const P = this.player, O = this.opp;
      ctx.save();
      if (this.shake > 0) ctx.translate(this.frame % 2 ? Math.min(3, this.shake) : -Math.min(3, this.shake), 0);
      ctx.drawImage(XG.ringCanvas, 0, 0);
      // crowd gags go in behind the ring ropes (see drawRingLive in js/ring.js)
      XG.drawRingLive(ctx, this.frame, this.flashes, this.crowdCheer, (c) => this.drawCrowdGags(c));

      this.layerO.c.clearRect(0, 0, XG.W, XG.H);
      O.draw(this.layerO.c);
      blit(ctx, this.layerO, O.tint());

      this.drawSanta(ctx); // drawn behind the player, in front of the opponent

      this.layerP.c.clearRect(0, 0, XG.W, XG.H);
      P.draw(this.layerP.c);
      blit(ctx, this.layerP, P.tint());

      O.drawStrike(ctx);
      this.drawSpecialFx(ctx);
      this.drawFx(ctx);
      this.drawBills(ctx);
      ctx.restore();

      this.drawHud(ctx);
      this.drawBanner(ctx);
      this.drawSpecialBanner(ctx);
    }

    // ---------------------------------------------------------------- ring card girl
    // Walks across the ring from left to right before every round, holding up a card
    // that says ROUND 1 / 2 / 3, with a short pose in the middle. Sprite sheet:
    // assets/sprites/ring_girl.png, 2 frames of 64x141 (see tools/make_ring_girl_asset.py).
    // The card is blank in the sprite; the round number is drawn on it here.

    ringGirlX() {
      const T = this.modeT, START = -66, MID = 96, END = 258;
      if (T < RG_IN) return START + (MID - START) * (T / RG_IN);
      if (T < RG_IN + RG_PAUSE) return MID;
      const k = Math.min(1, (T - RG_IN - RG_PAUSE) / RG_OUT);
      return MID + (END - MID) * k;
    }

    drawRingGirl(ctx) {
      ctx.drawImage(XG.ringCanvas, 0, 0);
      XG.drawRingLive(ctx, this.frame, this.flashes, this.crowdCheer);
      const img = XG.assets.sprites.ringGirl;
      const x = Math.round(this.ringGirlX());
      const posing = this.modeT >= RG_IN && this.modeT < RG_IN + RG_PAUSE;
      const step = Math.floor(this.modeT / 7) % 4;          // 4-frame walk cycle (stride A, pass A, stride B, pass B)
      const frame = posing ? 0 : step;
      const y = RG_FEET_Y - RG_H;
      const cardBob = (!posing && (frame === 1 || frame === 3)) ? -2 : 0;
      // soft pixel shadow on the mat under her boots
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x + 22, RG_FEET_Y + 1, 22, 1); ctx.fillRect(x + 18, RG_FEET_Y + 2, 30, 1); ctx.fillRect(x + 22, RG_FEET_Y + 3, 22, 1);
      if (img) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, frame * RG_W, 0, RG_W, RG_H, x, y, RG_W, RG_H);
      }
      // ROUND n centred on the white card (card inside its border: x 4..48, y 3..19 of the frame)
      XG.text(ctx, 'ROUND ' + this.round, x + 26, y + 8 + cardBob, '#140c14', { align: 'center' });
      this.drawHud(ctx);
    }

    // ---------------------------------------------------------------- Santa referee
    // Santa is only on screen when the action is stopped: bout / round start, knockdown
    // counts, and the result. He stands at the right edge so the fighters stay visible.
    // Frames come from assets/sprites/santa_ref.png (32x44 each, Santa faces left).
    // He walks in and out with the walk1/walk2 stride, pumps his arm on every count,
    // and trots back off when the fight resumes, so he never pops in or out.
    santaWalk(t, frames, from, to) {
      const k = Math.max(0, Math.min(1, t / frames));
      const e = 1 - Math.pow(1 - k, 2);          // brisk start, easy stop
      return from + (to - from) * e;
    }

    santaState() {
      const T = this.modeT;
      const HOME = 214, OFF = 258, IN = 24, OUT = 20;
      const stride = () => (Math.floor(T / 5) % 2 ? 'walk2' : 'walk1');
      switch (this.mode) {
        case 'intro': {
          const OUT_AT = 84;
          let x, frame, walking = false;
          if (T < IN) { x = this.santaWalk(T, IN, OFF, HOME); frame = stride(); walking = true; }
          else if (T < OUT_AT) { x = HOME; frame = T >= 70 ? 'call' : 'idle'; }
          else { x = this.santaWalk(T - OUT_AT, OUT, HOME, OFF); frame = stride(); walking = true; }
          return {
            x, frame, walking,
            bubble: T >= 70 && T < OUT_AT + 6 ? XG.cfg('santa.fightCall', 'FIGHT!') : (T >= IN && T < 70 ? 'ROUND ' + this.round : '')
          };
        }
        case 'countO':
        case 'countP': {
          const TROTIN = 20;
          const walking = T < TROTIN;
          const x = walking ? this.santaWalk(T, TROTIN, OFF, HOME) : HOME;
          const loser = this.mode === 'countO' ? this.opp.ch.name : this.player.ch.name;
          let bubble = XG.fill(XG.cfg('santa.knockdownCall', 'DOWN GOES {LOSER}!'), { LOSER: loser });
          let frame = 'idle';
          if (this.count > 0) {
            bubble = this.count + XG.cfg('santa.countSuffix', '!');
            // arm goes up as the number lands, then chops down: one pump per count
            frame = this.countT < 18 ? 'count_up' : 'count_down';
          } else if (!walking) frame = 'count_up';
          if (walking) frame = stride();
          return { x, frame, walking, bubble };
        }
        case 'roundEnd': {
          let x = HOME;
          if (T < 16) x = this.santaWalk(T, 16, OFF, HOME);
          else if (T > 112) x = this.santaWalk(T - 112, 18, HOME, OFF);
          return { x, frame: 'call', walking: T < 16 || T > 112, bubble: '' };
        }
        case 'result': {
          // after a KO count Santa is already in the ring, so he stays put
          const walking = !this.santaInRing && T < IN;
          const x = walking ? this.santaWalk(T, IN, OFF, HOME) : HOME;
          const r = this.result, vars = { WINNER: r.win ? this.player.ch.name : this.opp.ch.name };
          let bubble, frame;
          if (r.kind === 'KO') bubble = XG.cfg('santa.koCall', 'KO!');
          else if (r.kind === 'TKO') bubble = XG.cfg('santa.tkoCall', 'TKO!');
          else bubble = XG.fill(r.win ? XG.cfg('santa.decisionWinCall', 'WINNER: {WINNER}!') : XG.cfg('santa.decisionLoseCall', 'WINNER: {WINNER}!'), vars);
          if (walking) frame = stride();
          else if (r.kind === 'DECISION') frame = 'raise';            // both arms up: winner!
          else frame = Math.floor(T / 10) % 2 ? 'wave_r' : 'wave_l';   // wave-off, alternating arms
          return { x, frame, walking, bubble: walking ? '' : bubble };
        }
        case 'fight': {
          // the downed fighter got up: Santa trots back out to the right
          if (!this.santaLeave) return null;
          const L = this.santaLeave;
          if (L.t >= OUT) { this.santaLeave = null; return null; }
          return { x: this.santaWalk(L.t, OUT, HOME, OFF), frame: Math.floor(L.t / 5) % 2 ? 'walk2' : 'walk1', walking: true, bubble: '' };
        }
      }
      return null;
    }

    drawSanta(c) {
      const st = this.santaState();
      if (!st || st.x >= 256) return;
      const x = Math.round(st.x);
      // 1px bounce on each stride; a small dip on the down-beat of the count
      let bob = 0;
      if (st.walking) bob = st.frame === 'walk2' ? -1 : 0;
      else if (st.frame === 'count_down') bob = 1;
      const y = 169 + bob;
      const img = XG.assets.sprites.santaRef;
      // soft pixel shadow on the mat under his boots
      c.fillStyle = 'rgba(0,0,0,0.28)';
      c.fillRect(x + 9, 212, 15, 1); c.fillRect(x + 7, 213, 19, 1); c.fillRect(x + 9, 214, 15, 1);
      if (img) {
        const i = SANTA_FRAMES.indexOf(st.frame);
        c.drawImage(img, Math.max(0, i) * 32, 0, 32, 44, x, y, 32, 44);
      } else {
        drawSantaSprite(c, x + 2, y, 'stand', 0);
      }
      if (st.bubble) this.drawBubble(c, st.bubble, x + 16);
    }

    // Retro speech bubble above Santa, kept below the HUD (top 32px) and inside the screen.
    drawBubble(c, text, cx) {
      const lines = wrapText(text, 14).slice(0, 3);
      const w = Math.max(...lines.map((l) => XG.textWidth(l, 1))) + 8;
      const h = lines.length * 9 + 5;
      const x = Math.max(4, Math.min(252 - w, Math.round(cx - w / 2)));
      const y = 164 - h;
      XG.rect(c, x - 1, y - 1, w + 2, h + 2, '#000');
      XG.rect(c, x, y, w, h, '#fff');
      XG.rect(c, cx - 2, y + h, 4, 3, '#000'); XG.rect(c, cx - 1, y + h, 2, 2, '#fff'); // tail
      lines.forEach((l, i) => XG.text(c, l, x + w / 2, y + 3 + i * 9, '#10103a', { align: 'center' }));
    }

    // Sparkles around the opponent while he telegraphs his special move, in the special's colour.
    drawSpecialFx(c) {
      const O = this.opp;
      if (!O.sp || (O.state !== 'windup' && O.state !== 'spGap')) return;
      const col = O.sp.def.color;
      for (let k = 0; k < 8; k++) {
        const a = O.anim * 0.11 + k * 0.785;
        const r = 44 + ((O.anim * 2 + k * 9) % 14);
        const x = Math.round(128 + Math.cos(a) * r), y = Math.round(118 + Math.sin(a) * r * 0.8);
        XG.rect(c, x - 1, y, 3, 1, col); XG.rect(c, x, y - 1, 1, 3, '#fff');
      }
    }

    // Arcade banner with the special move's name, just under the HUD, while the special is going.
    drawSpecialBanner(c) {
      const O = this.opp;
      if (!O.bannerT || !O.bannerText || this.mode !== 'fight') return;
      if (O.bannerT < 6 && O.bannerT % 2) return;   // quick flicker as it appears
      const text = O.bannerText;
      const w = Math.min(XG.textWidth(text, 2) + 12, XG.W - 2);   // long names (e.g. OVERTIME TOWER POWER!) stay on screen
      const x = Math.round(128 - w / 2), y = 46;
      const col = O.sp ? O.sp.def.color : '#ffd23f';
      XG.rect(c, x - 1, y - 1, w + 2, 20, '#000');
      XG.rect(c, x, y, w, 18, '#10103a');
      XG.rect(c, x, y, w, 2, col); XG.rect(c, x, y + 16, w, 2, col);
      XG.text(c, text, 128, y + 4, Math.floor(O.bannerT / 6) % 2 ? '#fff' : col, { scale: 2, align: 'center', outline: '#000' });
    }

    drawFx(c) {
      this.fx.forEach((f) => {
        const r = 3 + f.t * (f.kind === 'big' ? 1.6 : 1.1);
        const col = f.kind === 'guard' ? '#cfd8dc' : f.t < 5 ? '#fff' : '#ffd23f';
        const n = f.kind === 'big' ? 12 : 8;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          XG.rect(c, f.x + Math.cos(a) * r - 1, f.y + Math.sin(a) * r - 1, f.kind === 'big' ? 3 : 2, f.kind === 'big' ? 3 : 2, col);
          if (f.kind !== 'guard') XG.rect(c, f.x + Math.cos(a) * (r * 0.5), f.y + Math.sin(a) * (r * 0.5), 1, 1, '#fff');
        }
      });
      this.pops.forEach((p) => XG.text(c, p.text, p.x, p.y - Math.floor(p.t / 4), p.color, { scale: p.scale, align: 'center', outline: '#000' }));
    }

    drawBills(c) {
      this.bills.forEach((b) => {
        // Blink gently during the last 14 frames before fading out
        if (b.maxT - b.t < 14 && (b.t & 2)) return;
        const x = Math.round(b.x), y = Math.round(b.y);
        const frame = (Math.floor(b.t / 6) + b.spin) % 3;
        if (frame === 0) {
          // Flat 12x6 retro pixel dollar bill
          XG.rect(c, x - 6, y - 3, 12, 6, '#0d4018');
          XG.rect(c, x - 5, y - 2, 10, 4, '#38c452');
          XG.rect(c, x - 4, y - 1, 2, 2, '#98f5a8');
          XG.rect(c, x + 2, y - 1, 2, 2, '#98f5a8');
          XG.rect(c, x - 1, y - 2, 2, 4, '#1b6e2c');
          XG.rect(c, x - 1, y - 1, 2, 2, '#e8ffe8');
        } else if (frame === 1) {
          // Tilted fluttering pixel bill
          XG.rect(c, x - 5, y - 4, 7, 4, '#0d4018');
          XG.rect(c, x - 2, y - 1, 7, 4, '#0d4018');
          XG.rect(c, x - 4, y - 3, 5, 2, '#38c452');
          XG.rect(c, x - 1, y, 5, 2, '#38c452');
          XG.rect(c, x - 1, y - 2, 2, 3, '#e8ffe8');
        } else {
          // Edge-on tumbling bill
          XG.rect(c, x - 5, y - 2, 10, 4, '#0d4018');
          XG.rect(c, x - 4, y - 1, 8, 2, '#5ae070');
          XG.rect(c, x - 1, y - 1, 2, 2, '#e8ffe8');
        }
      });
    }

    drawHud(c) {
      const P = this.player, O = this.opp;
      XG.rect(c, 0, 0, XG.W, 32, '#000');
      XG.rect(c, 0, 31, XG.W, 1, '#444');

      // corner portraits: the normal mini while clean, the beat-up portrait once bruised/battered
      const [pState, oState] = XG.fightPortraitStates(this);
      const hudFace = (id, x, state, expr) => {
        XG.rect(c, x, 2, 28, 28, '#fff');
        c.imageSmoothingEnabled = false;
        if (XG.portraitFor(id, state, expr)) {
          c.drawImage(XG.smallPortrait(id, state, expr), x + 1, 3);
        }
      };
      hudFace(P.ch.id, 2, pState, XG.playerHudExpr(this));
      hudFace(O.ch.id, 226, oState, XG.oppHudExpr(this));

      XG.text(c, P.ch.name, 34, 3, '#fff');
      bar(c, 34, 13, 64, 7, P.hp / P.maxHp, '#3adf4a', false, true, this.lagP);
      XG.sprite(c, XG.SPR.heart, XG.PAL.heart, 34, 24, 1);
      XG.text(c, P.hearts, 43, 23, P.tired() ? '#ff80c0' : '#fff');
      if (P.tired() && this.mode === 'fight') {
        // blinking TIRED! DODGE TO RECOVER under the clock
        if (Math.floor(this.frame / 12) % 2 === 0) {
          XG.text(c, XG.cfg('balance.stamina.tiredText', 'TIRED!'), 128, 32, '#ff80c0', { align: 'center', outline: '#000' });
        }
        XG.text(c, XG.cfg('balance.stamina.tiredHint', 'DODGE TO RECOVER'), 128, 41, '#fff', { align: 'center', outline: '#000' });
      }
      for (let i = 0; i < 3; i++) {
        if (i < P.stars) XG.sprite(c, XG.SPR.star, XG.PAL.star, 66 + i * 9, 23, 1);
        else XG.sprite(c, XG.SPR.star, { 1: '#333' }, 66 + i * 9, 23, 1);
      }

      XG.text(c, O.ch.name, 222, 3, '#fff', { align: 'right' });
      bar(c, 158, 13, 64, 7, Math.max(0, O.hp) / O.maxHp, '#e8202a', true, true, this.lagO);

      XG.text(c, 'ROUND ' + this.round, 128, 3, '#ffd23f', { align: 'center' });
      const m = Math.floor(this.clock / 60), s = this.clock % 60;
      XG.text(c, m + ':' + String(s).padStart(2, '0'), 128, 14, '#fff', { align: 'center', scale: 2 });
    }

    // Who is ahead so far: knockdowns scored first, then total damage dealt. Close = tied.
    // Returns 'player', 'opp' or 'tied'.
    whoIsAhead() {
      if (this.oDownsTotal !== this.pDownsTotal) return this.oDownsTotal > this.pDownsTotal ? 'player' : 'opp';
      const byPlayer = this.oDmgTaken / this.opp.maxHp;   // share of the opponent's HP the player took away
      const byOpp = this.pDmgTaken / this.player.maxHp;
      if (Math.abs(byPlayer - byOpp) < 0.08) return 'tied';
      return byPlayer > byOpp ? 'player' : 'opp';
    }

    // No-repeat pool for this match, created on first use (a new Fight = a new match = fresh pools).
    sayingPicker(key, items) {
      if (!this.sayings[key]) this.sayings[key] = createNoRepeatPicker(items);
      return this.sayings[key];
    }

    // Cheering sign text: "GO <PLAYER>!" and "GO <OPPONENT>!" take turns in random order,
    // so the same sign never shows twice in a row while the match lasts.
    nextSignText() {
      const format = String(this.gagCfg('signs.format', 'GO {NAME}!'));
      const texts = [this.player.ch.name, this.opp.ch.name].map((n) => format.replace('{NAME}', n));
      return this.sayingPicker('signs', texts).next();
    }

    // A between-round config value can be one line or a list of alternate lines.
    // Returns the list of non-empty texts, or [] if the value is missing.
    betweenTexts(value) {
      if (Array.isArray(value)) {
        return value.filter((v) => v != null && String(v).trim() !== '').map((v) => String(v));
      }
      if (value == null || String(value).trim() === '') return [];
      return [String(value)];
    }

    // untouched = no knockdowns and less than untouchedMax damage taken (share of max HP).
    // Each fighter draws from a per-match no-repeat bag scoped to (fighter, situation),
    // so a line never repeats within that situation until every alternate has been used,
    // and a winning fighter never says a losing or tied line (and vice versa).
    // If the untouched pool is somehow empty, fall back to the winning pool only.
    betweenLine(ch, state, untouched) {
      let situation = state === 'losing' ? 'losing' : state === 'tied' ? 'tied' : 'winning';
      if (state === 'winning' && untouched) situation = 'untouched';

      const keyOf = {
        winning: 'betweenWinning',
        losing: 'betweenLosing',
        tied: 'betweenTied',
        untouched: 'betweenUntouched'
      };
      const defaultOf = { winning: 'winning', losing: 'losing', tied: 'tied', untouched: 'untouched' };

      let pool = this.betweenTexts(XG.cfg('fighters.' + ch.id + '.' + keyOf[situation], null));
      // missing untouched lines may use this fighter's winning lines, never a losing or tied line
      if (situation === 'untouched' && !pool.length) {
        pool = this.betweenTexts(XG.cfg('fighters.' + ch.id + '.betweenWinning', null));
        if (!pool.length) pool = this.betweenTexts(XG.cfg('betweenRounds.defaults.winning', ''));
        situation = 'winning';
      } else if (!pool.length) {
        pool = this.betweenTexts(XG.cfg('betweenRounds.defaults.' + defaultOf[situation], ''));
      }

      const picker = this.sayingPicker('between.' + ch.id + '.' + situation, pool);
      return picker.next();
    }

    // Full cut screen between rounds, styled like the Tale of the Tape.
    drawBetweenRounds(c) {
      const P = this.player, O = this.opp;
      const me = P.ch, opp = O.ch;
      const vars = { ROUND: this.round, NEXT: this.round + 1 };

      XG.rect(c, 0, 0, 256, 224, '#07071a');
      for (let i = -16; i < 272; i += 8) {
        const col = ((i / 8) & 1) ? '#d62828' : '#f4f4f4';
        XG.rect(c, i + (this.modeT >> 2) % 8, 0, 4, 4, col);
        XG.rect(c, i + (this.modeT >> 2) % 8, 220, 4, 4, col);
      }
      for (let y = 8; y < 216; y += 8) {
        const col = ((y / 8) & 1) ? '#d62828' : '#f4f4f4';
        XG.rect(c, 0, y, 4, 4, col);
        XG.rect(c, 252, y, 4, 4, col);
      }

      const last = this.round >= this.maxRounds;
      const banner = XG.fill(XG.cfg('betweenRounds.banner', 'END OF ROUND {ROUND}'), vars);
      XG.text(c, banner, 128, 8, '#ffd23f', { scale: 2, align: 'center', outline: '#000' });
      XG.text(c, last ? XG.cfg('betweenRounds.finalLine', 'THE JUDGES DECIDE...') : XG.fill(XG.cfg('betweenRounds.nextLine', 'GET READY FOR ROUND {NEXT}'), vars), 128, 25, '#fff', { align: 'center', shadow: '#000' });

      // portraits, 2x, sliding in from the sides
      const slide = Math.max(0, 16 - this.modeT) * 4;
      const px = 6 - slide, ox = 186 + slide;
      const pLevel = XG.portraitState(this.pDmgTaken / P.maxHp, this.pDownsTotal);
      const oLevel = XG.portraitState(this.oDmgTaken / O.maxHp, this.oDownsTotal);
      const portrait = (ch, x, border, state) => {
        const im = XG.portraitFor(ch.id, state);
        XG.rect(c, x - 3, 34, 70, 70, border);
        XG.rect(c, x - 1, 36, 66, 66, '#000');
        if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, x, 37, 64, 64); }
      };
      portrait(me, px, '#4dff6a', pLevel);
      portrait(opp, ox, '#ff5050', oLevel);


      // damage + knockdowns summary in the middle
      const pct = (d, max) => Math.min(100, Math.round((d / max) * 100)) + '%';
      XG.text(c, me.name, px + 32, 108, '#4dff6a', { align: 'center' });
      XG.text(c, opp.name, ox + 32, 108, '#ff8080', { align: 'center' });

      XG.text(c, XG.cfg('betweenRounds.damageLabel', 'DAMAGE TAKEN'), 128, 44, '#8a8aa0', { align: 'center' });
      XG.text(c, pct(this.pDmgTaken, P.maxHp), 110, 54, '#4dff6a', { align: 'right' });
      XG.text(c, pct(this.oDmgTaken, O.maxHp), 146, 54, '#ff8080', { align: 'left' });
      XG.text(c, XG.cfg('betweenRounds.knockdownsLabel', 'KNOCKDOWNS'), 128, 70, '#8a8aa0', { align: 'center' });
      XG.text(c, String(this.pDownsTotal), 110, 80, '#4dff6a', { align: 'right' });
      XG.text(c, String(this.oDownsTotal), 146, 80, '#ff8080', { align: 'left' });

      // messages: each fighter talks depending on whether he is winning or losing
      const ahead = this.whoIsAhead();
      const myState = ahead === 'player' ? 'winning' : ahead === 'opp' ? 'losing' : 'tied';
      const oppState = ahead === 'opp' ? 'winning' : ahead === 'player' ? 'losing' : 'tied';
      const box = (y, ch, line, col) => {
        XG.rect(c, 8, y, 240, 40, '#fff');
        XG.rect(c, 10, y + 2, 236, 36, '#000');
        wrapText(ch.name + ': "' + line + '"', 37).slice(0, 4).forEach((l, i) => XG.text(c, l, 14, y + 6 + i * 8, i === 0 ? col : '#fff'));
      };
      const untouchedMax = Number(XG.cfg('betweenRounds.untouchedMax', 0.15));
      const pUntouched = this.pDownsTotal === 0 && this.pDmgTaken / P.maxHp < untouchedMax;
      const oUntouched = this.oDownsTotal === 0 && this.oDmgTaken / O.maxHp < untouchedMax;
      // Pick each fighter's line once per between-round screen (this runs every frame while it is shown).
      if (!this.betweenLines || this.betweenLines.round !== this.round) {
        this.betweenLines = {
          round: this.round,
          me: this.betweenLine(me, myState, pUntouched),
          opp: this.betweenLine(opp, oppState, oUntouched)
        };
      }
      if (this.modeT > 10) box(120, me, this.betweenLines.me, '#4dff6a');
      if (this.modeT > 25) box(162, opp, this.betweenLines.opp, '#ff8080');

      if (!last && this.modeT > XG.cfg('betweenRounds.inputDelayFrames', 55) && Math.floor(this.modeT / 28) % 2 === 0) {
        const prompt = XG.isTouch ? XG.cfg('betweenRounds.touchPrompt', 'TAP FOR ROUND {NEXT}') : XG.cfg('betweenRounds.prompt', 'PRESS ENTER FOR ROUND {NEXT}');
        XG.text(c, XG.fill(prompt, vars), 128, 207, '#fff', { align: 'center', outline: '#000' });
      }
    }


    // Opponent's reaction quote on the result screen: a wide NES-style dialogue box
    // (white border, dark navy fill) low on the mat, below Santa's speech bubble and
    // above the continue prompt, so it reads cleanly over the fighters and crowd.
    // Santa is redrawn on top afterwards, so the text stays left of him.
    drawResultQuote(c, text) {
      const lines = wrapText(text, 32).slice(0, 3);
      const x = 6, y = 168, w = 244, h = 8 + lines.length * 9;
      XG.rect(c, x, y, w, h, '#fff');
      XG.rect(c, x + 2, y + 2, w - 4, h - 4, '#10103a');
      lines.forEach((l, i) => XG.text(c, l, x + 7, y + 5 + i * 9, '#ffd23f'));
      this.drawSanta(c);
    }

    drawBanner(c) {
      const o = { align: 'center', outline: '#000' };
      const P = this.player;
      if (this.mode === 'intro') {
        if (this.modeT < 72) XG.text(c, 'ROUND ' + this.round, 128, 74, '#fff', Object.assign({ scale: 3 }, o));
        else XG.text(c, XG.cfg('santa.fightCall', 'FIGHT!'), 128, 70, '#ff3030', Object.assign({ scale: 4 }, o));
      } else if (this.mode === 'countO') {
        XG.text(c, 'KNOCKDOWN!', 128, 44, '#ffd23f', Object.assign({ scale: 2 }, o));
        if (this.count > 0) XG.text(c, this.count, 128, 70, '#fff', Object.assign({ scale: 6 }, o));
      } else if (this.mode === 'countP') {
        XG.text(c, 'YOU\'RE DOWN!', 128, 44, '#ff4040', Object.assign({ scale: 2 }, o));
        if (this.count > 0) XG.text(c, this.count, 128, 70, '#fff', Object.assign({ scale: 6 }, o));
        XG.text(c, XG.isTouch ? 'MASH PUNCH BUTTONS!' : 'MASH Z / X TO GET UP!', 128, 122, '#fff', o);
        const frac = Math.min(1, this.getup / this.getupNeed);
        bar(c, 78, 134, 100, 7, frac, '#4dd0ff', false, false);
      } else if (this.mode === 'roundEnd') {
        // final round: the bell banner over the ring, then the decision
      } else if (this.mode === 'result') {
        const r = this.result;
        const big = r.kind === 'DECISION' ? 3 : 5;
        XG.text(c, r.kind + (r.kind === 'DECISION' ? '' : '!'), 128, 62, '#ffd23f', Object.assign({ scale: big }, o));
        XG.text(c, r.win ? XG.cfg('result.win', 'YOU WIN!') : XG.cfg('result.lose', 'YOU LOSE'), 128, 108, r.win ? '#4dff6a' : '#ff4040', Object.assign({ scale: 3 }, o));
        if (r.kind === 'DECISION') {
          const [pScore, oScore] = this.decisionScores();   // same scores that picked the winner
          XG.text(c, XG.fill(XG.cfg('result.points', 'POINTS {P} TO {O}'), { P: pScore, O: oScore }), 128, 134, '#fff', o);
        }
        // the opponent's reaction quote
        const O = this.opp.ch;
        const q = r.win ? XG.cfg('fighters.' + O.id + '.loseQuote', '') : XG.cfg('fighters.' + O.id + '.winQuote', '');
        if (q && this.modeT > 40) this.drawResultQuote(c, O.name + ': "' + q + '"');
        if (this.modeT > XG.cfg('result.inputDelayFrames', 76) && Math.floor(this.modeT / 28) % 2 === 0) {
          const prompt = XG.isTouch ? XG.cfg('result.touchPrompt', 'TAP TO CONTINUE') : XG.cfg('result.prompt', 'PRESS ENTER OR CLICK TO CONTINUE');
          XG.text(c, prompt, 128, 207, '#fff', { align: 'center', outline: '#000' });
        }
      }
      if (this.paused) {
        XG.rect(c, 0, 80, 256, 50, 'rgba(0,0,0,0.75)');
        XG.text(c, 'PAUSED', 128, 92, '#fff', Object.assign({ scale: 3 }, o));
        XG.text(c, XG.isTouch ? 'TAP II TO RESUME' : 'PRESS P TO RESUME', 128, 118, '#ffd23f', o);
      }
    }
  }

  XG.Fight = Fight;
})();
