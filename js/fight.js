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

  class Fight {
    constructor(game, pch, och, stage, total) {
      this.game = game; this.stage = stage; this.total = total;
      this.player = new XG.Player(pch);
      this.opp = new XG.Opponent(och, stage);
      XG.ringCanvas = XG.ringCanvas || XG.buildRing();
      this.layerO = makeLayer(); this.layerP = makeLayer();
      this.round = 1; this.maxRounds = 3; this.clock = 180; this.clockT = 0;
      this.mode = 'intro'; this.modeT = 0; this.frame = 0;
      this.fx = []; this.pops = []; this.flashes = []; this.shake = 0; this.hitstop = 0;
      this.pPts = 0; this.oPts = 0; this.pDowns = 0; this.oDowns = 0;
      this.paused = false; this.result = null; this.done = false;
      this.count = 0; this.countT = 0; this.riseAt = 0; this.getup = 0; this.getupNeed = 0; this.lagO = 1; this.lagP = 1;
      XG.audio.music('fight');
    }

    setMode(m) { this.mode = m; this.modeT = 0; }
    popup(text, x, y, color, scale) { this.pops.push({ text, x, y, t: 0, color: color || '#fff', scale: scale || 1 }); }
    spark(kind, x, y) { this.fx.push({ kind, x, y, t: 0 }); }
    crowdFlash(n) {
      for (let i = 0; i < n; i++) this.flashes.push({ x: XG.randInt(8, 246), y: XG.randInt(46, 100), t: 0 });
    }

    update() {
      const I = XG.input;
      if (I.consume('pause', 1)) this.paused = !this.paused;
      if (this.paused) return;
      if (this.hitstop > 0) { this.hitstop--; return; }
      this.frame++; this.modeT++;
      const fo = Math.max(0, this.opp.hp) / this.opp.maxHp, fp = Math.max(0, this.player.hp) / this.player.maxHp;
      this.lagO = fo >= this.lagO ? fo : Math.max(fo, this.lagO - 0.003);
      this.lagP = fp >= this.lagP ? fp : Math.max(fp, this.lagP - 0.003);
      if (this.shake > 0) this.shake--;
      this.fx.forEach((f) => f.t++); this.fx = this.fx.filter((f) => f.t < 14);
      this.pops.forEach((p) => p.t++); this.pops = this.pops.filter((p) => p.t < 40);
      this.flashes.forEach((f) => f.t++); this.flashes = this.flashes.filter((f) => f.t < 6);
      if (Math.random() < 0.03) this.crowdFlash(1);

      const P = this.player, O = this.opp;
      const idleOpp = () => { O.anim++; };

      switch (this.mode) {
        case 'intro':
          P.update(this, false); idleOpp();
          if (this.modeT === 1) XG.audio.sfx('bell1');
          if (this.modeT === 72) XG.audio.sfx('blip');
          if (this.modeT >= 105) this.setMode('fight');
          break;

        case 'fight':
          P.update(this, true);
          O.update(this);
          if (++this.clockT >= 30) {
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
          if (this.modeT >= 130) { if (this.round < this.maxRounds) this.nextRound(); else this.finish('DECISION', this.pPts > this.oPts); }
          break;

        case 'result':
          P.update(this, false); O.update(this);
          if (this.modeT === 1) this.resultSound();
          if (!this.done && (this.modeT >= 220 || (this.modeT > 70 && I.consume('confirm', 0)))) {
            this.done = true;
            this.game.fightEnded(this.result.win, this.result.kind);
          }
          break;
      }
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
      this.round++; this.clock = 180; this.clockT = 0; this.oDowns = 0; this.pDowns = 0;
      P.resetRound(); P.hp = Math.min(P.maxHp, P.hp + 35); P.hearts = Math.min(30, P.hearts + 6);
      O.resetRound(); O.hp = Math.min(O.maxHp, O.hp + O.maxHp * 0.2);
      this.setMode('intro');
    }

    oppDown() {
      const O = this.opp;
      O.hp = 0; O.go('down');
      this.oDowns++; this.pPts += 10;
      this.shake = 16; this.crowdFlash(8);
      XG.audio.sfx('knockdown');
      if (this.oDowns >= 3) { this.finish('TKO', true); return; }
      this.count = 0; this.countT = 0;
      this.riseAt = this.oDowns === 1 ? XG.randInt(4, 7) : XG.randInt(7, 10);
      this.setMode('countO');
    }

    oppRise() {
      const O = this.opp;
      O.hp = O.maxHp * (this.oDowns === 1 ? 0.5 : 0.35);
      O.go('rise'); XG.audio.sfx('getup');
      this.setMode('fight');
    }

    playerDown() {
      const P = this.player;
      P.hp = 0; P.go('down'); P.stars = 0;
      this.pDowns++; this.oPts += 10;
      this.shake = 16; this.crowdFlash(8);
      XG.audio.sfx('knockdown');
      if (this.pDowns >= 3) { this.finish('TKO', false); return; }
      this.count = 0; this.countT = 0; this.getup = 0; this.getupNeed = 10 + 6 * this.pDowns;
      this.setMode('countP');
    }

    playerRise() {
      const P = this.player;
      P.hp = Math.max(25, P.maxHp * (0.55 - 0.1 * this.pDowns));
      P.hearts = Math.max(P.hearts, 8);
      P.go('idle'); XG.audio.sfx('getup');
      this.opp.toIdle(2);
      this.setMode('fight');
    }

    playerPunch(high, upper) {
      if (this.mode !== 'fight') return;
      const P = this.player, O = this.opp;
      const pt = O.hitPoint(high || upper);
      const res = O.receivePunch(this, high, upper);
      const x = pt.x + XG.randInt(-6, 6), y = pt.y;
      switch (res.r) {
        case 'guard':
          XG.audio.sfx('guard'); P.hearts = Math.max(0, P.hearts - 1); this.spark('guard', x, y); this.popup('BLOCKED', x, y - 16, '#cfd8dc');
          break;
        case 'hit':
          XG.audio.sfx('hit'); this.hitstop = 3; P.hearts = Math.min(30, P.hearts + 1); this.pPts++; this.spark('hit', x, y); this.popup('-' + Math.round(res.dmg), x, y - 16, '#fff', 2);
          break;
        case 'counter':
          XG.audio.sfx('counter'); XG.audio.sfx('star'); this.hitstop = 6; this.pPts += 2;
          P.stars = Math.min(3, P.stars + 1); this.spark('big', x, y); this.popup('COUNTER!', 128, 50, '#ffd23f'); this.crowdFlash(3);
          break;
        case 'upper':
          XG.audio.sfx('hit'); XG.audio.sfx('knockdown'); this.hitstop = 8; this.shake = 12; this.pPts += 4;
          this.spark('big', x, y); this.popup('STAR PUNCH!', 128, 50, '#4dd0ff'); this.crowdFlash(6);
          break;
      }
      if ((res.r === 'hit' || res.r === 'counter' || res.r === 'upper') && O.hp <= 0) this.oppDown();
    }

    // Called when an opponent's glove lands (or doesn't). Returns dodged | blocked | hit | none.
    opponentStrike(opp, m) {
      const P = this.player;
      if (this.mode !== 'fight' || P.state === 'down') return 'none';
      // Quick punches can be dodged either way; big swings (hooks, haymakers) only by moving away from the fist.
      const swing = m.kind === 'hook' || m.kind === 'hay';
      const need = !swing ? null : m.side === 'L' ? 'right' : 'left';
      if (P.avoiding() && (need === null || P.dodgeDir === need)) { this.popup('DODGED!', 128, 146, '#4dff6a'); return 'dodged'; }
      if (P.avoiding()) this.popup('WRONG WAY!', 128, 146, '#ff8080');

      const px = 128 + Math.round(P.offX), py = 170;
      if (P.blocking && P.state === 'idle') {
        const dmg = m.kind === 'body' ? 0 : m.dmg * opp.power * (m.kind === 'hay' ? 0.5 : 0.25);
        P.hp -= dmg; P.hearts = Math.max(0, P.hearts - (m.kind === 'body' ? 1 : 2));
        XG.audio.sfx('block'); this.shake = 4; this.spark('guard', px, 168);
        if (P.hp <= 0) this.playerDown();
        return 'blocked';
      }
      P.takeHit(m.dmg * opp.power, this);
      this.oPts++; this.hitstop = 5; this.shake = 10; this.crowdFlash(2);
      XG.audio.sfx('hurt'); this.spark('big', px, py);
      if (P.hp <= 0) this.playerDown();
      return 'hit';
    }

    // ----------------------------------------------------------------------------------------- draw

    draw(ctx) {
      const P = this.player, O = this.opp;
      ctx.save();
      if (this.shake > 0) ctx.translate(this.frame % 2 ? Math.min(3, this.shake) : -Math.min(3, this.shake), 0);
      ctx.drawImage(XG.ringCanvas, 0, 0);
      XG.drawRingLive(ctx, this.frame, this.flashes);

      this.layerO.c.clearRect(0, 0, XG.W, XG.H);
      O.draw(this.layerO.c);
      blit(ctx, this.layerO, O.tint());

      if (this.mode === 'countO' || this.mode === 'countP') this.drawRef(ctx);

      this.layerP.c.clearRect(0, 0, XG.W, XG.H);
      P.draw(this.layerP.c);
      blit(ctx, this.layerP, P.tint());

      O.drawStrike(ctx);
      this.drawFx(ctx);
      ctx.restore();

      this.drawHud(ctx);
      this.drawBanner(ctx);
    }

    drawRef(c) {
      const x = 205, y = 150, w = Math.sin(this.frame * 0.3) * 4;
      XG.rect(c, x - 6, y - 14, 14, 16, '#000'); XG.rect(c, x - 5, y - 14, 12, 15, '#f4f4f4');
      XG.rect(c, x - 1, y - 14, 4, 2, '#000');
      XG.rect(c, x - 5, y + 1, 12, 14, '#000'); XG.rect(c, x - 4, y + 1, 10, 13, '#222');
      XG.disc(c, x + 1, y - 21, 6, '#000'); XG.disc(c, x + 1, y - 21, 5, '#e0a070');
      XG.rect(c, x - 4, y - 26, 10, 3, '#3a2a1a');
      XG.line(c, x - 5, y - 11, x - 14, y - 24 + w, 4, '#000'); XG.line(c, x - 5, y - 11, x - 14, y - 24 + w, 2, '#f4f4f4');
      XG.disc(c, x - 14, y - 26 + w, 3, '#e0a070');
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

    drawHud(c) {
      const P = this.player, O = this.opp;
      XG.rect(c, 0, 0, XG.W, 32, '#000');
      XG.rect(c, 0, 31, XG.W, 1, '#444');

      const pf = XG.assets.faces[P.ch.id], of = XG.assets.faces[O.ch.id];
      XG.rect(c, 2, 2, 28, 28, '#fff'); if (pf.mini) c.drawImage(pf.mini, 3, 3);
      XG.rect(c, 226, 2, 28, 28, '#fff'); if (of.mini) c.drawImage(of.mini, 227, 3);

      XG.text(c, P.ch.name, 34, 3, '#fff');
      bar(c, 34, 13, 64, 7, P.hp / P.maxHp, '#3adf4a', false, true, this.lagP);
      XG.sprite(c, XG.SPR.heart, XG.PAL.heart, 34, 24, 1);
      XG.text(c, P.hearts, 43, 23, '#fff');
      for (let i = 0; i < 3; i++) {
        if (i < P.stars) XG.sprite(c, XG.SPR.star, XG.PAL.star, 66 + i * 9, 23, 1);
        else XG.sprite(c, XG.SPR.star, { 1: '#333' }, 66 + i * 9, 23, 1);
      }

      XG.text(c, O.ch.name, 222, 3, '#fff', { align: 'right' });
      bar(c, 158, 13, 64, 7, Math.max(0, O.hp) / O.maxHp, '#e8202a', true, true, this.lagO);
      XG.text(c, 'FIGHT ' + (this.stage + 1) + '/' + this.total, 222, 23, '#8a8aa0', { align: 'right' });

      XG.text(c, 'ROUND ' + this.round, 128, 3, '#ffd23f', { align: 'center' });
      const m = Math.floor(this.clock / 60), s = this.clock % 60;
      XG.text(c, m + ':' + String(s).padStart(2, '0'), 128, 14, '#fff', { align: 'center', scale: 2 });
    }

    drawBanner(c) {
      const o = { align: 'center', outline: '#000' };
      const P = this.player;
      if (this.mode === 'intro') {
        if (this.modeT < 72) XG.text(c, 'ROUND ' + this.round, 128, 74, '#fff', Object.assign({ scale: 3 }, o));
        else XG.text(c, 'FIGHT!', 128, 70, '#ff3030', Object.assign({ scale: 4 }, o));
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
        XG.text(c, 'END OF ROUND', 128, 78, '#fff', Object.assign({ scale: 2 }, o));
      } else if (this.mode === 'result') {
        const r = this.result;
        const big = r.kind === 'DECISION' ? 3 : 5;
        XG.text(c, r.kind + (r.kind === 'DECISION' ? '' : '!'), 128, 62, '#ffd23f', Object.assign({ scale: big }, o));
        XG.text(c, r.win ? 'YOU WIN!' : 'YOU LOSE', 128, 108, r.win ? '#4dff6a' : '#ff4040', Object.assign({ scale: 3 }, o));
        if (r.kind === 'DECISION') XG.text(c, 'POINTS ' + this.pPts + ' TO ' + this.oPts, 128, 138, '#fff', o);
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
