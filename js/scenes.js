(function () {
  const XG = (window.XG = window.XG || {});
  const O = { align: 'center', outline: '#000' };

  function face(c, id, kind, x, y, scale, smooth) {
    const im = XG.assets.faces[id] && XG.assets.faces[id][kind];
    scale = scale || 1;
    if (im) {
      c.imageSmoothingEnabled = !!smooth;
      if (smooth) c.imageSmoothingQuality = 'high';
      c.drawImage(im, x, y, Math.round(im.width * scale), Math.round(im.height * scale));
      c.imageSmoothingEnabled = false;
    } else { XG.rect(c, x, y, Math.round(26 * scale), Math.round(26 * scale), '#555'); }
  }

  // state (optional): 'clean' | 'bruised' | 'battered' picks the beat-up portrait sprite.
  function framedFace(c, id, kind, x, y, scale, border, state) {
    const beatUp = kind === 'portrait' && state && state !== 'clean' ? XG.portraitFor(id, state) : null;
    const im = beatUp || (XG.assets.faces[id] && XG.assets.faces[id][kind]);
    const w = Math.round((im ? im.width : 26) * scale), h = Math.round((im ? im.height : 26) * scale);
    const smooth = scale < 1;
    XG.rect(c, x - 3, y - 3, w + 6, h + 6, border || '#fff');
    XG.rect(c, x - 2, y - 2, w + 4, h + 4, '#000');
    if (beatUp) {
      c.imageSmoothingEnabled = smooth;
      if (smooth) c.imageSmoothingQuality = 'high';
      c.drawImage(beatUp, x, y, w, h);
      c.imageSmoothingEnabled = false;
    } else face(c, id, kind, x, y, scale, smooth);
  }

  function santaHat(c, x, y, w) {
    XG.rect(c, x, y + 6, w, 4, '#f4f4f4');
    XG.rect(c, x + 2, y + 2, w - 4, 5, '#d62828');
    XG.rect(c, x + Math.round(w * 0.45), y - 2, Math.round(w * 0.4), 4, '#d62828');
    XG.disc(c, x + w - 4, y - 2, 3, '#f4f4f4');
  }

  // Draw centred/aligned text, dropping from `scale` to 1 if it is wider than maxW.
  function fitText(c, str, x, y, color, scale, maxW, align, extra) {
    let sc = scale || 1;
    while (sc > 1 && XG.textWidth(String(str), sc) > maxW) sc--;
    XG.text(c, str, x, y, color, Object.assign({ scale: sc, align: align || 'center', outline: '#000' }, extra || {}));
  }

  function blink(t, rate) { return Math.floor(t / (rate || 30)) % 2 === 0; }
  function wrap(s, n) {
    const out = []; let line = '';
    s.split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
    if (line) out.push(line);
    return out;
  }

  // Golden championship belt with an XMAS plate in the middle (pixel art, drawn from rectangles).
  function drawBelt(c, cx, cy, scale) {
    const s = scale || 1;
    const R = (x, y, w, h, col) => XG.rect(c, Math.round(cx + x * s), Math.round(cy + y * s), Math.round(w * s), Math.round(h * s), col);
    // leather strap with gold studs
    R(-44, -6, 88, 13, '#3a1c08');
    R(-43, -5, 86, 11, '#8a4a1a');
    R(-43, -5, 86, 2, '#b06a2a');
    for (let x = -40; x <= 38; x += 6) { if (Math.abs(x) > 20) { R(x, 0, 2, 2, '#ffd23f'); } }
    // side plates
    [-30, 22].forEach((x) => {
      R(x, -8, 9, 17, '#8a5a10');
      R(x + 1, -7, 7, 15, '#ffd23f');
      R(x + 3, -4, 3, 9, '#c8922a');
    });
    // center plate
    R(-17, -12, 34, 25, '#6b4408');
    R(-16, -11, 32, 23, '#ffd23f');
    R(-14, -9, 28, 19, '#ffe98a');
    R(-14, -9, 28, 2, '#fff6c8');
    XG.text(c, 'XMAS', cx, Math.round(cy - 3 * s), '#8a1a10', { align: 'center' });
    // little red gems on the plate corners
    [[-12, -7], [10, -7], [-12, 6], [10, 6]].forEach(([x, y]) => R(x, y, 2, 2, '#d62828'));
  }

  // One falling dollar bill, same retro look as the bills that fly out of Judy in js/fight.js.
  function drawBill(c, b) {
    const x = Math.round(b.x), y = Math.round(b.y);
    const frame = (Math.floor(b.t / 7) + b.spin) % 3;
    if (frame === 0) {
      XG.rect(c, x - 6, y - 3, 12, 6, '#0d4018');
      XG.rect(c, x - 5, y - 2, 10, 4, '#38c452');
      XG.rect(c, x - 4, y - 1, 2, 2, '#98f5a8');
      XG.rect(c, x + 2, y - 1, 2, 2, '#98f5a8');
      XG.rect(c, x - 1, y - 2, 2, 4, '#1b6e2c');
      XG.rect(c, x - 1, y - 1, 2, 2, '#e8ffe8');
    } else if (frame === 1) {
      XG.rect(c, x - 5, y - 4, 7, 4, '#0d4018');
      XG.rect(c, x - 2, y - 1, 7, 4, '#0d4018');
      XG.rect(c, x - 4, y - 3, 5, 2, '#38c452');
      XG.rect(c, x - 1, y, 5, 2, '#38c452');
      XG.rect(c, x - 1, y - 2, 2, 3, '#e8ffe8');
    } else {
      XG.rect(c, x - 5, y - 2, 10, 4, '#0d4018');
      XG.rect(c, x - 4, y - 1, 8, 2, '#5ae070');
      XG.rect(c, x - 1, y - 1, 2, 2, '#e8ffe8');
    }
  }

  class Game {
    constructor() {
      this.roster = XG.ROSTER;
      this.playable = this.roster.filter((c) => c.playable !== false);
      this.scene = 'title'; this.t = 0; this.sel = 0;
      this.player = null; this.opps = []; this.stage = 0; this.fight = null;
      this.snow = Array.from({ length: 70 }, () => ({ x: Math.random() * 256, y: Math.random() * 224, s: 0.3 + Math.random() * 0.9 }));
      this.confetti = [];
      this.moneyBills = [];
      this.secretTaps = [];
      this.testMe = 0;
      // Default Free Play opponent to the first non-boss brother (not YOU) so Judy stays last and unspoiled
      this.testOpp = Math.max(0, this.roster.findIndex((c) => !c.isBoss && c !== this.playable[0]));
      this.testRow = 0;
      this.testSkipTape = false;
      this.testReturnScene = 'title';
      this.fromTest = false;   // true while playing a Free Play match, so the end screens can go back to the Free Play picker
      this.titleSel = 0;       // title screen menu: 0 = PLAY CIRCUIT, 1 = FREE PLAY
      this.overSel = 0;        // defeat screen menu: 0 = REMATCH, 1 = TITLE
      XG.audio.music('xmas');
      this.applyUrlParams();
    }

    findFighter(raw, list) {
      if (!raw) return null;
      const key = String(raw).trim().toLowerCase();
      const target = key === 'boss' ? 'judy' : key;
      const pool = list || this.roster;
      return pool.find((c) => c.id.toLowerCase() === target || c.name.toLowerCase() === target) || null;
    }

    applyUrlParams() {
      const params = new URLSearchParams(location.search);
      const freePlay = params.get('freeplay');
      if (params.get('test') === '1' || params.get('test') === 'true' || freePlay === '1' || freePlay === 'true') {
        this.openTestMenu('title');
        return;
      }
      const cs = params.get('cutscene');
      if (cs) {   // ?cutscene=jeff or ?cutscene=1: preview a travel cutscene, then back to the title
        this.startTravelCutscene(cs === '1' || cs === 'true' ? 'jeff' : cs.toLowerCase(), () => { this.goto('title'); XG.audio.music('xmas'); });
        return;
      }
      const story = params.get('story');
      if (story) {   // ?story=intro | belt | boss | win, optional &p=kevin: preview a story card
        const meCh = this.findFighter(params.get('p') || params.get('me'), this.playable) || this.playable[0];
        this.player = meCh;
        this.fromTest = false;
        this.opps = this.roster.filter((c) => c !== meCh).sort((a, b) => a.tier - b.tier);
        this.stage = Math.max(0, this.opps.length - 1);
        const back = () => { this.goto('title'); this.titleSel = 0; };
        if (story === 'win') { this.goto('champion'); return; }
        this.startStory(['intro', 'belt', 'boss'].includes(story) ? story : 'intro', back);
        return;
      }
      const oppParam = params.get('opp') || params.get('fight');
      if (oppParam) {
        const oppCh = this.findFighter(oppParam, this.roster);
        const meCh = this.findFighter(params.get('me'), this.playable) || this.playable[0];
        if (oppCh && meCh) {
          const skip = params.get('skip') === '1' || params.get('skip') === 'true';
          this.startDirectMatch(meCh, oppCh, skip);
        }
      }
    }

    openTestMenu(fromScene) {
      this.testReturnScene = fromScene || this.scene || 'title';
      this.testRow = 0;
      this.secretTaps = [];
      XG.audio.sfx('blip');
      this.goto('test');
    }

    startDirectMatch(meCh, oppCh, skipTape) {
      this.fromTest = true;
      this.player = meCh;
      this.opps = [oppCh];
      this.stage = 0;
      if (skipTape) {
        this.fight = new XG.Fight(this, this.player, oppCh, 0, 1);
        this.goto('fight');
      } else {
        this.goto('vs');
        XG.audio.sfx('bell1');
      }
    }

    checkSecretTap(tap) {
      if (!tap || tap.y >= 50) return false;
      const now = performance.now();
      this.secretTaps = this.secretTaps.filter((ts) => now - ts < 3000);
      this.secretTaps.push(now);
      if (this.secretTaps.length >= 5) {
        this.openTestMenu(this.scene);
        return true;
      }
      return false;
    }

    goto(s) { this.scene = s; this.t = 0; XG.input.clear(); }

    confirm() {
      const tap = XG.input.takeTap();
      return XG.input.consume('confirm', 0) || !!tap;
    }

    startRun() {
      this.fromTest = false;
      this.opps = this.roster.filter((c) => c !== this.player).sort((a, b) => a.tier - b.tier);
      this.stage = 0;
      // Beat 1: the pre-party tournament story card, then the Tale of the Tape for Bout 1
      if (this.storyOn()) this.startStory('intro', () => this.startBoutTape());
      else this.startBoutTape();
    }

    startBoutTape() {
      this.goto('vs');
      XG.audio.sfx('bell1');
    }

    storyOn() { return XG.cfg('story.enabled', true) !== false; }

    // Show a story card (beat = 'intro' | 'belt' | 'boss'); after runs when the player continues.
    startStory(beat, after) {
      this.storyBeat = beat;
      this.storyAfter = after;
      this.goto('story');
    }

    update_story() {
      const delay = XG.cfg('story.inputDelayFrames', 30);
      if (this.t > delay && this.confirm()) {
        XG.audio.sfx('select');
        const after = this.storyAfter;
        this.storyAfter = null;
        (after || (() => this.goto('title')))();
      }
    }

    fightEnded(win) {
      // remember how beat up each fighter was, for the game over / champion screens
      const f = this.fight;
      if (f) {
        const [pState, oState] = XG.fightPortraitStates(f);
        this.lastFight = { playerId: f.player.ch.id, oppId: f.opp.ch.id, player: pState, opp: oState };
      }
      if (win) {
        if (this.stage + 1 >= this.opps.length) { this.goto('champion'); XG.audio.music('xmas'); }
        else {
          this.stage++;
          const next = this.opps[this.stage];
          if (!this.fromTest && next && next.isBoss) {
            // Beat 3: at Mom's door, the winner asks for a favor and Judy snaps (then the Tale of the Tape)
            const toBossTape = () => this.startBoutTape();
            const afterArrival = this.storyOn() ? () => this.startStory('boss', toBossTape) : toBossTape;
            // Punch-Out-style trip to Judy's house before the final bout
            const trip = XG.hasTravelCutscene(this.player.id)
              ? () => this.startTravelCutscene(this.player.id, afterArrival)
              : afterArrival;
            // Beat 2: the winner shows off the XMAS BELT, then heads to Mom's party
            if (this.storyOn()) this.startStory('belt', trip);
            else trip();
          } else { this.goto('vs'); XG.audio.sfx('bell1'); }
        }
      } else { this.overSel = 0; this.goto('gameover'); }
      this.fight = null;
    }

    startTravelCutscene(id, after) {
      this.travelAfter = after;
      this.travel = new XG.TravelCutscene(id, () => {
        this.travel = null;
        XG.audio.music('xmas');
        (this.travelAfter || (() => this.goto('title')))();
      });
      this.goto('travel');
    }
    update_travel() { if (this.travel) this.travel.update(); }
    draw_travel(c) { if (this.travel) this.travel.draw(c); else XG.rect(c, 0, 0, 256, 224, '#000'); }

    update() {
      this.t++;
      this.snow.forEach((p) => { p.y += p.s; p.x += Math.sin((this.t + p.y) * 0.02) * 0.3; if (p.y > 224) { p.y = -2; p.x = Math.random() * 256; } });
      this['update_' + this.scene]();
    }

    draw(c) { this['draw_' + this.scene](c); }

    // ------------------------------------------------------------------ title
    // Two buttons: PLAY CIRCUIT (top, selected first) and FREE PLAY.
    titleButtons() {
      return [
        { x: 8, y: 199, w: 117, h: 22, label: XG.cfg('title.circuit', 'PLAY CIRCUIT') },
        { x: 131, y: 199, w: 117, h: 22, label: XG.cfg('title.freePlay', 'FREE PLAY') }
      ];
    }

    difficultyBox() { return { x: 66, y: 181, w: 124, h: 15 }; }

    chooseTitle(i) {
      this.titleSel = i;
      if (i === 1) { this.openTestMenu('title'); return; }
      XG.audio.sfx('select');
      this.goto('select');
    }

    update_title() {
      if (XG.input.consume('secret', 0)) { this.openTestMenu('title'); return; }
      const I = XG.input;
      // titleSel: 0 = PLAY CIRCUIT, 1 = FREE PLAY, 2 = DIFFICULTY row.
      if (I.consume('up', 0)) { this.titleSel = (this.titleSel + 2) % 3; XG.audio.sfx('blip'); }
      if (I.consume('down', 0)) { this.titleSel = (this.titleSel + 1) % 3; XG.audio.sfx('blip'); }
      if (I.consume('left', 0)) {
        if (this.titleSel === 2) XG.cycleDifficulty(-1); else this.titleSel = this.titleSel === 0 ? 1 : 0;
        XG.audio.sfx('blip');
      }
      if (I.consume('right', 0)) {
        if (this.titleSel === 2) XG.cycleDifficulty(1); else this.titleSel = this.titleSel === 0 ? 1 : 0;
        XG.audio.sfx('blip');
      }
      const tap = I.takeTap();
      if (tap) {
        if (tap.y < 50 && this.checkSecretTap(tap)) return;
        const d = this.difficultyBox();
        if (tap.y >= d.y - 3 && tap.y < d.y + d.h + 3 && tap.x >= d.x - 4 && tap.x < d.x + d.w + 4) {
          this.titleSel = 2;
          XG.cycleDifficulty(tap.x < d.x + 16 ? -1 : 1);   // left arrow goes back, anywhere else goes forward
          XG.audio.sfx('blip');
          return;
        }
        const hit = this.titleButtons().findIndex((b) => tap.x >= b.x - 4 && tap.x < b.x + b.w + 4 && tap.y >= b.y - 2 && tap.y < b.y + b.h + 2);
        if (hit >= 0) this.chooseTitle(hit);
        // a tap that misses both buttons does nothing, so a near-miss on FREE PLAY can't start the circuit
        return;
      }
      if (I.consume('confirm', 0)) {
        if (this.titleSel === 2) { XG.cycleDifficulty(1); XG.audio.sfx('blip'); }
        else this.chooseTitle(this.titleSel);
      }
    }

    sky(c) {
      for (let y = 0; y < 224; y += 8) {
        const k = y / 224;
        const r = Math.round(10 + 30 * k), g = Math.round(14 + 20 * k), b = Math.round(60 + 40 * k);
        XG.rect(c, 0, y, 256, 8, 'rgb(' + r + ',' + g + ',' + b + ')');
      }
    }

    snowfall(c) { this.snow.forEach((p) => XG.rect(c, p.x, p.y, p.s > 0.8 ? 2 : 1, p.s > 0.8 ? 2 : 1, '#fff')); }

    draw_title(c) {
      this.sky(c);
      XG.disc(c, 210, 40, 14, '#f4f0c0'); XG.disc(c, 215, 37, 12, '#14185a');
      this.snowfall(c);
      XG.rect(c, 0, 196, 256, 28, '#e8f0ff'); XG.rect(c, 0, 196, 256, 2, '#fff');
      const bob = Math.round(Math.sin(this.t * 0.05) * 2);
      XG.text(c, XG.cfg('title.line1', 'XMAS'), 128, 22 + bob, '#ff3030', { scale: 5, align: 'center', outline: '#000' });
      XG.text(c, XG.cfg('title.line2', 'KNOCKOUT!!'), 128, 66 + bob, '#ffd23f', { scale: 4, align: 'center', outline: '#000' });
      XG.text(c, XG.cfg('title.subtitle', 'CHRISTMAS FIGHT NIGHT'), 128, 104, '#fff', { align: 'center', shadow: '#000' });

      const n = this.playable.length, w = n <= 4 ? 52 : 26, gap = n <= 4 ? 8 : 4;
      const x0 = Math.round((256 - (n * w + (n - 1) * gap)) / 2);
      this.playable.forEach((ch, i) => {
        const y = 124 + Math.round(Math.sin(this.t * 0.08 + i) * 3);
        framedFace(c, ch.id, 'portrait', x0 + i * (w + gap), y, w / 64);
      });
      // Difficulty selector: < EASY / NORMAL / HARD >
      const d = this.difficultyBox(), dOn = this.titleSel === 2;
      const dId = XG.getDifficulty();
      const dCol = dId === 'easy' ? '#4dff6a' : dId === 'hard' ? '#ff5050' : '#ffd23f';
      XG.rect(c, d.x, d.y, d.w, d.h, dOn ? '#ffd23f' : '#3a3a6a');
      XG.rect(c, d.x + 1, d.y + 1, d.w - 2, d.h - 2, '#10102a');
      XG.text(c, '<', d.x + 6, d.y + 4, dOn ? '#ffd23f' : '#8a8aa0');
      XG.text(c, '>', d.x + d.w - 11, d.y + 4, dOn ? '#ffd23f' : '#8a8aa0');
      XG.text(c, 'LEVEL: ' + XG.diffLabel(), d.x + d.w / 2, d.y + 4, dCol, { align: 'center', outline: '#000' });
      XG.text(c, XG.cfg('title.tagline', 'UNLIMITED CONTINUES!'), 252, 6, '#ff5050', { align: 'right', outline: '#000' });
      if (!XG.isTouch) XG.text(c, 'M: MUTE', 4, 6, '#8a8aa0');

      this.titleButtons().forEach((b, i) => {
        const on = i === this.titleSel;
        XG.rect(c, b.x, b.y, b.w, b.h, on ? (blink(this.t, 10) ? '#fff' : '#ffd23f') : '#4a4a7a');
        XG.rect(c, b.x + 2, b.y + 2, b.w - 4, b.h - 4, on ? (i === 0 ? '#1f7a2a' : '#1f4a8a') : '#10102a');
        XG.text(c, b.label, b.x + b.w / 2 + (on ? 4 : 0), b.y + 8, on ? '#fff' : '#a0a0c0', { scale: 1, align: 'center', outline: '#000' });
        if (on) XG.text(c, '>', b.x + 7, b.y + 8, '#ffd23f');
      });
    }

    // ----------------------------------------------------------------- select
    layout() {
      const n = this.playable.length, rects = [];
      if (n <= 4) {
        const w = 56, h = 70, gap = 6, x0 = Math.round((256 - (n * w + (n - 1) * gap)) / 2);
        for (let i = 0; i < n; i++) rects.push({ x: x0 + i * (w + gap), y: 28, w, h, sc: 2 });
      } else {
        const cols = Math.min(n, 8), w = 30, h = 36, gap = 2, x0 = Math.round((256 - (cols * w + (cols - 1) * gap)) / 2);
        for (let i = 0; i < n; i++) rects.push({ x: x0 + (i % cols) * (w + gap), y: 28 + Math.floor(i / cols) * (h + 2), w, h, sc: 1 });
      }
      return rects;
    }

    update_select() {
      const I = XG.input, n = this.playable.length, cols = n <= 4 ? n : 8;
      if (I.consume('secret', 0)) { this.openTestMenu('select'); return; }
      if (I.consume('left', 0)) { this.sel = (this.sel + n - 1) % n; XG.audio.sfx('blip'); }
      if (I.consume('right', 0)) { this.sel = (this.sel + 1) % n; XG.audio.sfx('blip'); }
      if (I.consume('up', 0) && this.sel - cols >= 0) { this.sel -= cols; XG.audio.sfx('blip'); }
      if (I.consume('down', 0) && this.sel + cols < n) { this.sel += cols; XG.audio.sfx('blip'); }

      let pick = I.consume('confirm', 0);
      const tap = I.takeTap();
      if (tap) {
        if (tap.y < 50 && this.checkSecretTap(tap)) return;
        const hit = this.layout().findIndex((r) => tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + r.h);
        if (hit >= 0) { if (hit === this.sel) pick = true; else { this.sel = hit; XG.audio.sfx('blip'); } }
        else if (tap.y > 190) pick = true;
      }
      if (pick) { XG.audio.sfx('select'); this.player = this.playable[this.sel]; this.startRun(); }
    }

    draw_select(c) {
      this.sky(c); this.snowfall(c);
      XG.text(c, 'CHOOSE YOUR FIGHTER', 128, 8, '#fff', { scale: 2, align: 'center', outline: '#000' });
      const rects = this.layout();
      this.playable.forEach((ch, i) => {
        const r = rects[i], on = i === this.sel;
        XG.rect(c, r.x - 1, r.y - 1, r.w + 2, r.h + 2, on && blink(this.t, 8) ? '#ffd23f' : on ? '#ff3030' : '#4a4a6a');
        XG.rect(c, r.x, r.y, r.w, r.h, '#10102a');
        const fx = r.x + Math.round((r.w - 26 * r.sc) / 2);
        face(c, ch.id, 'mini', fx, r.y + 3, r.sc);
        XG.text(c, ch.name, r.x + r.w / 2, r.y + r.h - 10, on ? '#ffd23f' : '#fff', { align: 'center' });
      });

      const ch = this.playable[this.sel];
      const py = 110;
      XG.rect(c, 6, py, 244, 96, 'rgba(0,0,0,0.55)');
      framedFace(c, ch.id, 'portrait', 14, py + 14, 1, '#ffd23f');
      XG.text(c, ch.name, 90, py + 8, '#fff', { scale: 3, outline: '#000' });
      XG.text(c, '"' + ch.nickname + '"', 90, py + 34, '#ffd23f');
      wrap(ch.tagline, 26).forEach((l, i) => XG.text(c, l, 90, py + 45 + i * 9, '#cfd8ff'));
      [['POWER', ch.stats.power], ['SPEED', ch.stats.speed], ['CHIN', ch.stats.chin]].forEach(([label, v], i) => {
        const y = py + 70 + i * 9;
        XG.text(c, label, 90, y, '#fff');
        for (let k = 0; k < 5; k++) XG.rect(c, 136 + k * 10, y, 8, 6, k < v ? '#ff5030' : '#333');
      });
      XG.text(c, XG.isTouch ? 'TAP A FIGHTER. TAP AGAIN TO PICK.' : 'ARROWS: MOVE   ENTER: PICK', 128, 210, '#fff', { align: 'center', shadow: '#000' });
      // Subtle difficulty badge in the corner of the fighter info panel.
      XG.text(c, XG.diffLabel(), 244, py + 4, XG.getDifficulty() === 'hard' ? '#ff7070' : XG.getDifficulty() === 'easy' ? '#4dff6a' : '#ffd23f', { align: 'right', outline: '#000' });
    }

    // ------------------------------------------------- free play matchup picker
    update_test() {
      const I = XG.input;
      if (I.consume('secret', 0) || I.consume('pause', 0)) {
        XG.audio.sfx('blip');
        this.goto(this.testReturnScene || 'title');
        return;
      }
      if (I.consume('up', 0)) { this.testRow = (this.testRow + 4) % 5; XG.audio.sfx('blip'); }
      if (I.consume('down', 0)) { this.testRow = (this.testRow + 1) % 5; XG.audio.sfx('blip'); }
      if (I.consume('left', 0)) {
        if (this.testRow === 0) this.testMe = (this.testMe + this.playable.length - 1) % this.playable.length;
        else if (this.testRow === 1) this.testOpp = (this.testOpp + this.roster.length - 1) % this.roster.length;
        else if (this.testRow === 2) this.testSkipTape = !this.testSkipTape;
        XG.audio.sfx('blip');
      }
      if (I.consume('right', 0)) {
        if (this.testRow === 0) this.testMe = (this.testMe + 1) % this.playable.length;
        else if (this.testRow === 1) this.testOpp = (this.testOpp + 1) % this.roster.length;
        else if (this.testRow === 2) this.testSkipTape = !this.testSkipTape;
        XG.audio.sfx('blip');
      }
      const tap = I.takeTap();
      if (tap) {
        // Row 0: YOU picker (y 44..88)
        if (tap.y >= 44 && tap.y < 88) {
          this.testRow = 0;
          if (tap.x < 128) this.testMe = (this.testMe + this.playable.length - 1) % this.playable.length;
          else this.testMe = (this.testMe + 1) % this.playable.length;
          XG.audio.sfx('blip');
          return;
        }
        // Row 1: VS picker (y 96..140)
        if (tap.y >= 96 && tap.y < 140) {
          this.testRow = 1;
          if (tap.x < 128) this.testOpp = (this.testOpp + this.roster.length - 1) % this.roster.length;
          else this.testOpp = (this.testOpp + 1) % this.roster.length;
          XG.audio.sfx('blip');
          return;
        }
        // Row 2: TAPE toggle (y 148..170)
        if (tap.y >= 148 && tap.y < 170) {
          this.testRow = 2;
          this.testSkipTape = !this.testSkipTape;
          XG.audio.sfx('blip');
          return;
        }
        // Row 4: JEFF CUTSCENE preview button (y 204..218)
        if (tap.y >= 204 && tap.y < 220) {
          this.testRow = 4;
          this.playTravelPreview();
          return;
        }
        // Row 3: FIGHT! button (left) / BACK button (right) (y 176..204)
        if (tap.y >= 176 && tap.y < 208) {
          if (tap.x < 164) {
            XG.audio.sfx('select');
            this.startDirectMatch(this.playable[this.testMe], this.roster[this.testOpp], this.testSkipTape);
          } else {
            XG.audio.sfx('blip');
            this.goto(this.testReturnScene || 'title');
          }
          return;
        }
      }
      if (I.consume('confirm', 0)) {
        if (this.testRow === 4) { this.playTravelPreview(); }
        else if (this.testRow === 2) { this.testSkipTape = !this.testSkipTape; XG.audio.sfx('blip'); }
        else {
          XG.audio.sfx('select');
          this.startDirectMatch(this.playable[this.testMe], this.roster[this.testOpp], this.testSkipTape);
        }
      }
    }

    playTravelPreview() {
      XG.audio.sfx('select');
      const who = this.playable[this.testMe];
      this.startTravelCutscene(XG.hasTravelCutscene(who.id) ? who.id : 'jeff', () => this.openTestMenu('title'));
    }

    draw_test(c) {
      XG.rect(c, 0, 0, 256, 224, '#09091e');
      XG.rect(c, 4, 4, 248, 216, '#ffd23f');
      XG.rect(c, 6, 6, 244, 212, '#101032');
      fitText(c, XG.cfg('freePlay.title', 'FREE PLAY'), 128, 13, '#ffd23f', 2, 236);
      fitText(c, XG.cfg('freePlay.subtitle', 'PICK ANY MATCHUP'), 128, 31, '#9ab0ff', 1, 236);

      const me = this.playable[this.testMe];
      const opp = this.roster[this.testOpp];

      // Helper for fighter row
      const drawRow = (rowIdx, y, label, ch, accent) => {
        const on = this.testRow === rowIdx;
        XG.rect(c, 12, y, 232, 42, on ? '#ffd23f' : '#3a3a6a');
        XG.rect(c, 14, y + 2, 228, 38, '#161642');
        XG.text(c, label, 20, y + 16, accent, { scale: 1, outline: '#000' });
        XG.text(c, '<', 62, y + 13, on ? '#ffd23f' : '#8a8aa0', { scale: 2 });
        framedFace(c, ch.id, 'mini', 78, y + 8, 1, accent);
        XG.text(c, ch.name + (ch.isBoss ? ' (BOSS)' : ''), 114, y + 10, '#fff', { scale: 1, outline: '#000' });
        XG.text(c, '"' + ch.nickname + '"', 114, y + 22, '#ffd23f');
        XG.text(c, '>', 226, y + 13, on ? '#ffd23f' : '#8a8aa0', { scale: 2 });
      };

      drawRow(0, 44, 'YOU', me, '#4dff6a');
      drawRow(1, 96, 'VS', opp, '#ff5050');

      // Row 2: Tale of the Tape toggle
      const on2 = this.testRow === 2;
      XG.rect(c, 12, 148, 232, 20, on2 ? '#ffd23f' : '#3a3a6a');
      XG.rect(c, 14, 150, 228, 16, '#161642');
      XG.text(c, 'TALE OF THE TAPE:', 20, 155, '#cfd8ff');
      XG.text(c, this.testSkipTape ? '< SKIP TO RING >' : '< SHOW INTRO >', 236, 155, this.testSkipTape ? '#4dd0ff' : '#4dff6a', { align: 'right' });

      // Row 3: FIGHT! and BACK buttons
      const on3 = this.testRow === 3;
      XG.rect(c, 12, 176, 146, 26, on3 && blink(this.t, 12) ? '#fff' : '#ffd23f');
      XG.rect(c, 14, 178, 142, 22, '#c82020');
      XG.text(c, 'FIGHT!', 85, 182, '#fff', { scale: 2, align: 'center', outline: '#000' });

      XG.rect(c, 168, 176, 76, 26, '#5a5a8a');
      XG.rect(c, 170, 178, 72, 22, '#24244a');
      XG.text(c, 'BACK', 206, 185, '#cfd8ff', { align: 'center' });

      // Row 4: travel cutscene preview
      const on4 = this.testRow === 4;
      XG.rect(c, 62, 204, 132, 13, on4 ? '#ffd23f' : '#3a3a6a');
      XG.rect(c, 64, 205, 128, 11, '#161642');
      XG.text(c, XG.cfg('travelCutscenes.freePlayButton', 'TRAVEL CUTSCENE'), 128, 207, on4 ? '#ffd23f' : '#cfd8ff', { align: 'center' });
    }

    // ------------------------------------------------- vs (Tale of the Tape)
    update_vs() {
      // The short delay stops a held or double-tapped Enter from skipping the cutscene.
      if (this.t > 30 && this.confirm()) {
        XG.audio.sfx('select');
        this.fight = new XG.Fight(this, this.player, this.opps[this.stage], this.stage, this.opps.length);
        this.goto('fight');
      }
    }

    draw_vs(c) {
      const opp = this.opps[this.stage], me = this.player;
      XG.rect(c, 0, 0, 256, 224, '#07071a');
      // candy-cane striped border
      for (let i = -16; i < 272; i += 8) {
        const col = ((i / 8) & 1) ? '#d62828' : '#f4f4f4';
        XG.rect(c, i + (this.t >> 2) % 8, 0, 4, 4, col);
        XG.rect(c, i + (this.t >> 2) % 8, 220, 4, 4, col);
      }
      for (let y = 8; y < 216; y += 8) {
        const col = ((y / 8) & 1) ? '#d62828' : '#f4f4f4';
        XG.rect(c, 0, y, 4, 4, col);
        XG.rect(c, 252, y, 4, 4, col);
      }

      const bouts = XG.cfg('bouts', []);
      const boutTitle = (opp.isBoss && this.opps.length === 1) ? (bouts[bouts.length - 1] || 'FINAL BOSS') : (bouts[this.stage] || ('BOUT ' + (this.stage + 1)));
      fitText(c, boutTitle, 128, 9, '#ffd23f', 2, 236);

      // portraits slide in from the sides
      const slide = Math.max(0, 24 - this.t);
      const lx = 14 - slide * 3, rx = 178 + slide * 3;
      framedFace(c, me.id, 'portrait', lx, 26, 1, '#4dff6a');
      framedFace(c, opp.id, 'portrait', rx, 26, 1, '#ff5050');
      XG.text(c, XG.cfg('taleOfTape.youLabel', 'YOU'), lx + 32, 96, '#4dff6a', { align: 'center' });
      XG.text(c, XG.cfg('taleOfTape.opponentLabel', 'OPPONENT'), rx + 32, 96, '#ff5050', { align: 'center' });
      XG.text(c, 'VS', 128, 48 + Math.round(Math.sin(this.t * 0.15) * 2), '#ff3030', { scale: 3, align: 'center', outline: '#fff' });

      // tale of the tape table
      // stats filled in below; with HT/WT/AGE the table gets up to 7 rows, so it grows downward a little
      const filled = (ch, key) => String(XG.cfg('fighters.' + ch.id + '.' + key, '') || '').trim() !== '';
      const statRows = ['record', 'height', 'weight', 'age', 'hometown'].filter((k) => filled(me, k) || filled(opp, k)).length;
      const extra = Math.max(0, 2 + statRows - 5) * 4;   // extra pixels of height for each row past 5
      XG.rect(c, 8, 106, 240, 52 + extra, '#fff');
      XG.rect(c, 9, 107, 238, 50 + extra, '#10103a');
      const stat = (ch, key) => String(XG.cfg('fighters.' + ch.id + '.' + key, '') || '').trim();
      const info = (ch) => ({
        name: ch.name,
        nick: '"' + ch.nickname + '"',
        rec: stat(ch, 'record'),
        ht: stat(ch, 'height'),
        wt: stat(ch, 'weight'),
        age: stat(ch, 'age'),
        home: stat(ch, 'hometown')
      });
      const L = info(me), R = info(opp);
      // a stat row is shown only if at least one fighter has that value filled in
      const rows = [
        [L.name, '', R.name, '#fff'],
        [L.nick, '', R.nick, '#ffd23f']
      ];
      [[L.rec, 'RECORD', R.rec], [L.ht, 'HT', R.ht], [L.wt, 'WT', R.wt], [L.age, 'AGE', R.age]]
        .forEach(([l, mid, r]) => { if (l || r) rows.push([l, mid, r, '#cfd8ff']); });
      if (L.home || R.home) rows.push([L.home, 'FROM', R.home, '#cfd8ff']);
      // 5 rows fit at the normal spacing; more rows are packed a little tighter inside the same box
      const step = rows.length > 5 ? 8 : 9;
      const top = 110;
      rows.forEach(([l, mid, r, col], i) => {
        const y = top + i * step;
        if (mid === 'FROM') {
          // hometowns are long, so they get their own half of the row with no middle label
          fitText(c, l, 66, y, col, 1, 108, 'center');
          fitText(c, r, 190, y, col, 1, 108, 'center');
          return;
        }
        fitText(c, l, 104, y, col, 1, 92, 'right');
        if (mid) XG.text(c, mid, 128, y, '#8a8aa0', { align: 'center' });
        fitText(c, r, 152, y, col, 1, 92, 'left');
      });

      // opponent trash talk in a speech box
      const quote = (me && XG.cfg('fighters.' + opp.id + '.introQuotes.' + me.id, '')) || XG.cfg('fighters.' + opp.id + '.introQuote', opp.tagline || '');
      // speech box moves down when the stats table grew
      const qy = 162 + extra;
      XG.rect(c, 8, qy, 240, 40 - extra, '#fff');
      XG.rect(c, 10, qy + 2, 236, 36 - extra, '#000');
      XG.rect(c, 206, qy - 4, 2, 4, '#fff'); XG.rect(c, 210, qy - 6, 2, 6, '#fff'); // tail toward opponent
      const full = opp.name + ': "' + quote + '"';
      const shown = this.t > 10 ? full.slice(0, opp.name.length + 3 + Math.floor((this.t - 10) * 1.5)) : '';
      wrap(shown, 37).slice(0, extra ? 3 : 4).forEach((l, i) => XG.text(c, l, 14, qy + 5 + i * 8, i === 0 ? '#ffd23f' : '#fff'));

      if (this.t > 30 && blink(this.t, 28)) {
        XG.text(c, XG.isTouch ? XG.cfg('taleOfTape.touchPrompt', 'TAP TO RING THE BELL') : XG.cfg('taleOfTape.prompt', 'PRESS ENTER TO RING THE BELL'), 128, 207, '#fff', { align: 'center', outline: '#000' });
      }
    }

    // ------------------------------------------------------------------ fight
    update_fight() {
      const f = this.fight;
      const tap = XG.input.takeTap();
      if (tap && f.mode === 'result') f.resultTap = true;   // the fight decides when a click counts
      if (tap && f.mode === 'roundEnd') f.cornerTap = true;
      if (tap && f.mode === 'ringgirl') f.ringGirlTap = true;
      f.update();
    }
    draw_fight(c) { this.fight.draw(c); }

    // --------------------------------------------------------------- game over
    // Two buttons: REMATCH (left, selected first) and TITLE (right).
    gameOverButtons() {
      return [
        { x: 16, y: 172, w: 108, h: 28, label: XG.cfg('gameOver.rematch', 'REMATCH') },
        { x: 132, y: 172, w: 108, h: 28, label: this.fromTest ? XG.cfg('freePlay.quit', 'FREE PLAY') : XG.cfg('gameOver.quit', 'TITLE') }
      ];
    }

    update_gameover() {
      if (this.t <= 30) { XG.input.clear(); return; }   // ignore leftover presses from the fight
      const I = XG.input;
      if (I.consume('left', 0) || I.consume('up', 0)) { this.overSel = 0; XG.audio.sfx('blip'); }
      if (I.consume('right', 0) || I.consume('down', 0)) { this.overSel = 1; XG.audio.sfx('blip'); }
      let pick = I.consume('confirm', 0) ? this.overSel : -1;
      const tap = I.takeTap();
      if (tap) {
        const hit = this.gameOverButtons().findIndex((b) => tap.x >= b.x - 4 && tap.x < b.x + b.w + 4 && tap.y >= b.y - 6 && tap.y < b.y + b.h + 6);
        if (hit >= 0) { this.overSel = hit; pick = hit; }
      }
      if (pick === 0) this.rematch();
      else if (pick === 1) {
        XG.audio.sfx('select');
        if (this.fromTest) this.openTestMenu('title');
        else { this.goto('title'); this.titleSel = 0; }
        XG.audio.music('xmas');
      }
    }

    // Fight the same opponent again. player, opps and stage stay as they are, so winning
    // the rematch carries on to the next fighter in the circuit. Skips the Tale of the Tape.
    rematch() {
      XG.audio.sfx('select');
      this.fight = new XG.Fight(this, this.player, this.opps[this.stage], this.stage, this.opps.length);
      this.goto('fight');
    }

    draw_gameover(c) {
      const opp = this.opps[this.stage];
      XG.rect(c, 0, 0, 256, 224, '#1a0608');
      for (let y = 0; y < 224; y += 4) XG.rect(c, 0, y, 256, 1, '#240a0e');
      XG.text(c, XG.cfg('gameOver.headline', 'GAME OVER'), 128, 10, '#ff3030', { scale: 3, align: 'center', outline: '#000' });
      // the opponent who beat you, shown as beat up as he actually was
      const lf = this.lastFight && this.lastFight.oppId === opp.id ? this.lastFight : null;
      framedFace(c, opp.id, 'portrait', 96, 40, 1, '#ff5050', lf ? lf.opp : 'clean');
      XG.text(c, XG.fill(XG.cfg('gameOver.beatenBy', 'BEATEN BY {OPPONENT}'), { OPPONENT: opp.name }), 128, 112, '#fff', { scale: 2, align: 'center', shadow: '#000' });
      XG.text(c, XG.fill(XG.cfg('gameOver.fightsWon', 'FIGHTS WON: {WON}/{TOTAL}'), { WON: this.stage, TOTAL: this.opps.length }), 128, 134, '#ffd23f', { align: 'center' });
      XG.text(c, XG.cfg('gameOver.note', 'REMATCH AND KEEP GOING!'), 128, 148, '#ff8080', { align: 'center' });

      this.gameOverButtons().forEach((b, i) => {
        const on = i === this.overSel;
        XG.rect(c, b.x, b.y, b.w, b.h, on ? (blink(this.t, 10) ? '#fff' : '#ffd23f') : '#5a3a3a');
        XG.rect(c, b.x + 2, b.y + 2, b.w - 4, b.h - 4, on ? (i === 0 ? '#1f7a2a' : '#3a1a20') : '#1a0a0e');
        XG.text(c, b.label, b.x + b.w / 2 + (on ? 4 : 0), b.y + 7, on ? '#fff' : '#a08080', { scale: 2, align: 'center', outline: '#000' });
        if (on) XG.text(c, '>', b.x + 10, b.y + 7, '#ffd23f', { scale: 2 });
      });
      if (this.t > 30) { const hint = this.fromTest
        ? (XG.isTouch ? XG.cfg('freePlay.touchHint', 'TAP REMATCH OR FREE PLAY') : XG.cfg('gameOver.hint', 'ARROWS: CHOOSE   ENTER: OK'))
        : (XG.isTouch ? XG.cfg('gameOver.touchHint', 'TAP REMATCH OR TITLE') : XG.cfg('gameOver.hint', 'ARROWS: CHOOSE   ENTER: OK'));
      XG.text(c, hint, 128, 208, '#cfd8ff', { align: 'center' }); }
    }

    // ------------------------------------------------------------ story cards
    newMoneyBill(y) {
      return {
        x: Math.random() * 256, y,
        vx: (Math.random() - 0.5) * 0.3,
        vy: 0.45 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        freq: 0.05 + Math.random() * 0.06,
        amp: 0.35 + Math.random() * 0.5,
        spin: XG.randInt(0, 2),
        t: XG.randInt(0, 20)
      };
    }

    candyBorder(c) {
      for (let i = -16; i < 272; i += 8) {
        const col = ((i / 8) & 1) ? '#d62828' : '#f4f4f4';
        XG.rect(c, i + (this.t >> 2) % 8, 0, 4, 4, col);
        XG.rect(c, i + (this.t >> 2) % 8, 220, 4, 4, col);
      }
      for (let y = 8; y < 216; y += 8) {
        const col = ((y / 8) & 1) ? '#d62828' : '#f4f4f4';
        XG.rect(c, 0, y, 4, 4, col);
        XG.rect(c, 252, y, 4, 4, col);
      }
    }

    // Config text -> array of lines. A list stays as written; a long string wraps at ~37 chars.
    storyLines(path, fallback, maxChars) {
      const v = XG.cfg(path, fallback);
      const vars = { PLAYER: this.player ? this.player.name : '', WINNER: this.player ? this.player.name : '' };
      if (Array.isArray(v)) return v.map((l) => XG.fill(l, vars));
      return wrap(XG.fill(String(v || ''), vars), maxChars || 37);
    }

    storyPrompt(c) {
      const delay = XG.cfg('story.inputDelayFrames', 30);
      if (this.t > delay && blink(this.t, 28)) {
        const msg = XG.isTouch ? XG.cfg('story.touchPrompt', 'TAP TO CONTINUE') : XG.cfg('story.prompt', 'PRESS ENTER TO CONTINUE');
        // dark strip so the prompt stays readable on top of the candy-cane border
        const w = XG.textWidth(msg, 1);
        XG.rect(c, 128 - w / 2 - 4, 206, w + 8, 12, '#07071a');
        XG.text(c, msg, 128, 208, '#fff', { align: 'center', outline: '#000' });
      }
    }

    // text box with a white NES-style border
    storyBox(c, x, y, w, h) {
      XG.rect(c, x, y, w, h, '#fff');
      XG.rect(c, x + 2, y + 2, w - 4, h - 4, '#000');
    }

    draw_story(c) {
      if (this.storyBeat === 'boss') this.drawStoryBoss(c);
      else if (this.storyBeat === 'belt') this.drawStoryBelt(c);
      else this.drawStoryIntro(c);
    }

    // Beat 1: why the brothers are fighting
    drawStoryIntro(c) {
      XG.rect(c, 0, 0, 256, 224, '#07071a');
      this.candyBorder(c);
      this.snowfall(c);
      fitText(c, XG.cfg('story.intro.title', 'CHRISTMAS EVE'), 128, 10, '#ff3030', 3, 240);
      fitText(c, XG.cfg('story.intro.subtitle', 'PRE-PARTY BOXING TOURNAMENT'), 128, 36, '#ffd23f', 1, 240);

      // the four brothers, left to right in roster order, with the belt in the middle below them
      const bros = this.playable;
      const w = 44, gap = 12, x0 = Math.round((256 - (bros.length * w + (bros.length - 1) * gap)) / 2);
      bros.forEach((ch, i) => {
        const x = x0 + i * (w + gap);
        const bob = Math.round(Math.sin(this.t * 0.07 + i * 1.3) * 1);
        framedFace(c, ch.id, 'portrait', x, 50 + bob, w / 64, ch === this.player ? '#4dff6a' : '#fff');
        XG.text(c, ch.name, x + w / 2, 99, ch === this.player ? '#4dff6a' : '#fff', { align: 'center', outline: '#000' });
      });
      drawBelt(c, 128, 122, 1);

      this.storyBox(c, 8, 138, 240, 66);
      const lines = this.storyLines('story.intro.lines', [], 37).slice(0, 6);
      lines.forEach((l, i) => XG.text(c, l, 128, 143 + i * 10, i === lines.length - 1 ? '#ffd23f' : '#fff', { align: 'center' }));
      this.storyPrompt(c);
    }

    // Beat 2: the winner heads to Mom's party with the belt
    drawStoryBelt(c) {
      XG.rect(c, 0, 0, 256, 224, '#07071a');
      this.candyBorder(c);
      this.snowfall(c);
      fitText(c, XG.cfg('story.belt.title', 'XMAS BELT CHAMPION!'), 128, 11, '#ffd23f', 2, 240);
      const y = 38 + Math.round(Math.sin(this.t * 0.08) * 2);
      framedFace(c, this.player.id, 'portrait', 96, y, 1, '#ffd23f');
      drawBelt(c, 128, y + 74, 1);
      XG.text(c, this.player.name, 128, y + 92, '#4dff6a', { align: 'center', outline: '#000' });

      this.storyBox(c, 8, 146, 240, 58);
      const lines = this.storyLines('story.belt.lines', [], 37).slice(0, 5);
      lines.forEach((l, i) => XG.text(c, l, 128, 151 + i * 10, i < 2 ? '#fff' : '#cfd8ff', { align: 'center' }));
      this.storyPrompt(c);
    }

    // Beat 3: at Mom's door, the winner shows the belt and asks for a favor; Judy snaps
    drawStoryBoss(c) {
      this.sky(c);
      const house = XG.assets.sprites.judyHouse;
      if (house) {
        // Mom's house, dimmed so the portraits and speech boxes stand out
        c.drawImage(house, 28, 8, 200, 141);
        XG.rect(c, 0, 0, 256, 224, 'rgba(4,6,30,0.55)');
      }
      this.snowfall(c);
      this.candyBorder(c);
      fitText(c, XG.cfg('story.boss.title', "AT MOM'S HOUSE"), 128, 9, '#ffd23f', 2, 236);

      const me = this.player;
      const slide = Math.max(0, 20 - this.t);
      const lx = 22 - slide * 3, rx = 170 + slide * 3;
      framedFace(c, me.id, 'portrait', lx, 28, 1, '#4dff6a');
      // Judy's "hit" portrait is her annoyed, fed-up face
      const judyMad = XG.assets.faces.judy && XG.assets.faces.judy.portrait_hit;
      if (judyMad) {
        XG.rect(c, rx - 3, 25, 70, 70, '#ff5050');
        XG.rect(c, rx - 2, 26, 68, 68, '#000');
        c.drawImage(judyMad, rx, 28, 64, 64);
      } else framedFace(c, 'judy', 'portrait', rx, 28, 1, '#ff5050');
      drawBelt(c, lx + 32, 89, 0.7);
      XG.text(c, 'VS', 128, 52 + Math.round(Math.sin(this.t * 0.15) * 2), '#ff3030', { scale: 3, align: 'center', outline: '#fff' });

      // the winner's line
      this.storyBox(c, 8, 108, 240, 44);
      XG.rect(c, 46, 104, 2, 4, '#fff'); XG.rect(c, 42, 102, 2, 6, '#fff');   // tail up toward the player
      const pl = this.storyLines('story.boss.playerLines.' + me.id, '', 37).slice(0, 4);
      XG.text(c, me.name + ':', 14, 112, '#4dff6a');
      pl.forEach((l, i) => XG.text(c, l, 14, 122 + i * 9, '#fff'));

      // Judy snaps
      this.storyBox(c, 8, 156, 240, 48);
      XG.rect(c, 206, 152, 2, 4, '#fff'); XG.rect(c, 210, 150, 2, 6, '#fff');   // tail up toward Judy
      const jl = this.storyLines('story.boss.judyLines.' + me.id, '', 37).slice(0, 4);
      XG.text(c, 'JUDY:', 14, 160, '#ff7070');
      jl.forEach((l, i) => XG.text(c, l, 14, 170 + i * 9, '#ffd23f'));
      this.storyPrompt(c);
    }

    // ---------------------------------------------------------------- champion
    update_champion() {
      const rain = XG.cfg('ending.moneyRain', true) !== false;
      if (rain) {
        if (this.t === 1) for (let i = 0; i < 14; i++) this.moneyBills.push(this.newMoneyBill(Math.random() * 230));
        if (this.t % 4 === 0) this.moneyBills.push(this.newMoneyBill(-8));
        this.moneyBills.forEach((b) => {
          b.t++;
          b.phase += b.freq;
          b.x += b.vx + Math.sin(b.phase) * b.amp;
          b.y += b.vy;
        });
        this.moneyBills = this.moneyBills.filter((b) => b.y < 232);
      }
      if (this.t % (rain ? 6 : 3) === 0) this.confetti.push({ x: Math.random() * 256, y: -4, vy: 0.6 + Math.random() * 1.2, col: ['#ff3030', '#ffd23f', '#2fbf4f', '#4dd0ff', '#fff'][XG.randInt(0, 4)] });
      this.confetti.forEach((p) => { p.y += p.vy; });
      this.confetti = this.confetti.filter((p) => p.y < 226);
      if (this.t > 90 && this.confirm()) {
        XG.audio.sfx('select');
        // a Free Play win goes back to the Free Play picker; the circuit goes back to the title
        if (this.fromTest) this.openTestMenu('title');
        else { this.goto('title'); this.titleSel = 0; }
        XG.audio.music('xmas');
      }
    }

    draw_champion(c) {
      this.sky(c); this.snowfall(c);
      this.confetti.forEach((p) => XG.rect(c, p.x, p.y, 3, 3, p.col));
      // dollar bills flutter down behind the text, like confetti
      this.moneyBills.forEach((b) => drawBill(c, b));
      XG.text(c, XG.cfg('ending.headline', 'CHAMPION!'), 128, 18, '#ffd23f', { scale: 4, align: 'center', outline: '#000' });
      const y = 70 + Math.round(Math.sin(this.t * 0.1) * 2);
      // the champion, shown as beat up as he was in the final bout
      const lf = this.lastFight && this.lastFight.playerId === this.player.id ? this.lastFight : null;
      framedFace(c, this.player.id, 'portrait', 96, y, 1, '#ffd23f', lf ? lf.player : 'clean');
      santaHat(c, 92, y - 12, 72);
      if (!this.fromTest) {
        // the XMAS BELT, held up under the champion's portrait
        drawBelt(c, 128, y + 69, 0.8);
        const own = String(XG.cfg('ending.payoffByFighter.' + this.player.id, '') || '').trim();
        fitText(c, own || XG.cfg('ending.payoff', 'CHAMPION OF CHRISTMAS EVE!'), 128, 146, '#ffd23f', 1, 250);
      }
      fitText(c, XG.fill(XG.cfg('ending.speech', '{WINNER} BEAT THEM ALL!'), { WINNER: this.player.name }), 128, this.fromTest ? 150 : 157, '#fff', 1, 250);
      XG.text(c, XG.cfg('ending.subline', 'MERRY XMAS!'), 128, 168, '#ff3030', { scale: 3, align: 'center', outline: '#fff' });
      fitText(c, XG.cfg('ending.credits', ''), 128, 196, '#cfd8ff', 1, 250, 'center');
      if (this.t > 90 && blink(this.t, 28)) XG.text(c, XG.isTouch ? 'TAP TO RETURN' : 'PRESS ENTER', 128, 206, '#fff', { align: 'center', outline: '#000' });
    }
  }

  XG.Game = Game;
})();
