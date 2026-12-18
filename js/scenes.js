(function () {
  const XG = (window.XG = window.XG || {});
  const O = { align: 'center', outline: '#000' };

  function face(c, id, kind, x, y, scale) {
    const im = XG.assets.faces[id] && XG.assets.faces[id][kind];
    scale = scale || 1;
    if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, x, y, im.width * scale, im.height * scale); }
    else { XG.rect(c, x, y, 26 * scale, 26 * scale, '#555'); }
  }

  function framedFace(c, id, kind, x, y, scale, border) {
    const im = XG.assets.faces[id] && XG.assets.faces[id][kind];
    const w = (im ? im.width : 26) * scale, h = (im ? im.height : 26) * scale;
    XG.rect(c, x - 3, y - 3, w + 6, h + 6, border || '#fff');
    XG.rect(c, x - 2, y - 2, w + 4, h + 4, '#000');
    face(c, id, kind, x, y, scale);
  }

  function santaHat(c, x, y, w) {
    XG.rect(c, x, y + 6, w, 4, '#f4f4f4');
    XG.rect(c, x + 2, y + 2, w - 4, 5, '#d62828');
    XG.rect(c, x + Math.round(w * 0.45), y - 2, Math.round(w * 0.4), 4, '#d62828');
    XG.disc(c, x + w - 4, y - 2, 3, '#f4f4f4');
  }

  function blink(t, rate) { return Math.floor(t / (rate || 30)) % 2 === 0; }
  function wrap(s, n) {
    const out = []; let line = '';
    s.split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
    if (line) out.push(line);
    return out;
  }

  class Game {
    constructor() {
      this.roster = XG.ROSTER;
      this.scene = 'title'; this.t = 0; this.sel = 0;
      this.player = null; this.opps = []; this.stage = 0; this.fight = null;
      this.snow = Array.from({ length: 70 }, () => ({ x: Math.random() * 256, y: Math.random() * 224, s: 0.3 + Math.random() * 0.9 }));
      this.confetti = [];
      XG.audio.music('xmas');
    }

    goto(s) { this.scene = s; this.t = 0; XG.input.clear(); }

    confirm() {
      const tap = XG.input.takeTap();
      return XG.input.consume('confirm', 0) || !!tap;
    }

    startRun() {
      this.opps = this.roster.filter((c) => c !== this.player).sort((a, b) => a.tier - b.tier);
      this.stage = 0;
      this.goto('vs');
      XG.audio.sfx('bell1');
    }

    fightEnded(win) {
      if (win) {
        if (this.stage + 1 >= this.opps.length) { this.goto('champion'); XG.audio.music('xmas'); }
        else { this.stage++; this.goto('vs'); XG.audio.sfx('bell1'); }
      } else { this.goto('gameover'); }
      this.fight = null;
    }

    update() {
      this.t++;
      this.snow.forEach((p) => { p.y += p.s; p.x += Math.sin((this.t + p.y) * 0.02) * 0.3; if (p.y > 224) { p.y = -2; p.x = Math.random() * 256; } });
      this['update_' + this.scene]();
    }

    draw(c) { this['draw_' + this.scene](c); }

    // ------------------------------------------------------------------ title
    update_title() {
      if (this.confirm()) { XG.audio.sfx('select'); this.goto('select'); }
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
      XG.text(c, XG.TITLE[0], 128, 22 + bob, '#ff3030', { scale: 5, align: 'center', outline: '#000' });
      XG.text(c, XG.TITLE[1], 128, 66 + bob, '#ffd23f', { scale: 4, align: 'center', outline: '#000' });
      XG.text(c, 'CHRISTMAS FIGHT NIGHT', 128, 104, '#fff', { align: 'center', shadow: '#000' });

      const n = this.roster.length, sc = n <= 4 ? 2 : 1, w = 26 * sc, gap = n <= 4 ? 8 : 4;
      const x0 = Math.round((256 - (n * w + (n - 1) * gap)) / 2);
      this.roster.forEach((ch, i) => {
        const y = 124 + Math.round(Math.sin(this.t * 0.08 + i) * 3);
        framedFace(c, ch.id, 'mini', x0 + i * (w + gap), y, sc);
        santaHat(c, x0 + i * (w + gap) - 2, y - 11, w + 4);
      });
      XG.text(c, 'NO CONTINUES!', 128, 186, '#ff5050', { align: 'center', outline: '#000' });
      if (blink(this.t, 28)) XG.text(c, XG.isTouch ? 'TAP TO START' : 'PRESS ENTER', 128, 206, '#1a1a40', { scale: 2, align: 'center' });
      XG.text(c, 'M: MUTE', 4, 214, '#8a8aa0');
    }

    // ----------------------------------------------------------------- select
    layout() {
      const n = this.roster.length, rects = [];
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
      const I = XG.input, n = this.roster.length, cols = n <= 4 ? n : 8;
      if (I.consume('left', 0)) { this.sel = (this.sel + n - 1) % n; XG.audio.sfx('blip'); }
      if (I.consume('right', 0)) { this.sel = (this.sel + 1) % n; XG.audio.sfx('blip'); }
      if (I.consume('up', 0) && this.sel - cols >= 0) { this.sel -= cols; XG.audio.sfx('blip'); }
      if (I.consume('down', 0) && this.sel + cols < n) { this.sel += cols; XG.audio.sfx('blip'); }

      let pick = I.consume('confirm', 0);
      const tap = I.takeTap();
      if (tap) {
        const hit = this.layout().findIndex((r) => tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + r.h);
        if (hit >= 0) { if (hit === this.sel) pick = true; else { this.sel = hit; XG.audio.sfx('blip'); } }
        else if (tap.y > 190) pick = true;
      }
      if (pick) { XG.audio.sfx('select'); this.player = this.roster[this.sel]; this.startRun(); }
    }

    draw_select(c) {
      this.sky(c); this.snowfall(c);
      XG.text(c, 'CHOOSE YOUR FIGHTER', 128, 8, '#fff', { scale: 2, align: 'center', outline: '#000' });
      const rects = this.layout();
      this.roster.forEach((ch, i) => {
        const r = rects[i], on = i === this.sel;
        XG.rect(c, r.x - 1, r.y - 1, r.w + 2, r.h + 2, on && blink(this.t, 8) ? '#ffd23f' : on ? '#ff3030' : '#4a4a6a');
        XG.rect(c, r.x, r.y, r.w, r.h, '#10102a');
        const fx = r.x + Math.round((r.w - 26 * r.sc) / 2);
        face(c, ch.id, 'mini', fx, r.y + 3, r.sc);
        XG.text(c, ch.name, r.x + r.w / 2, r.y + r.h - 10, on ? '#ffd23f' : '#fff', { align: 'center' });
      });

      const ch = this.roster[this.sel];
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
    }

    // --------------------------------------------------------------------- vs
    update_vs() {
      if (this.t > 20 && this.confirm()) {
        XG.audio.sfx('select');
        this.fight = new XG.Fight(this, this.player, this.opps[this.stage], this.stage, this.opps.length);
        this.goto('fight');
      }
    }

    draw_vs(c) {
      const opp = this.opps[this.stage], me = this.player;
      XG.rect(c, 0, 0, 256, 224, '#0a0a1a');
      for (let i = 0; i < 14; i++) XG.rect(c, i * 20 - (this.t % 20), 0, 8, 224, i % 2 ? '#14143a' : '#101030');
      XG.text(c, 'FIGHT ' + (this.stage + 1) + ' OF ' + this.opps.length, 128, 10, '#fff', { scale: 2, align: 'center', outline: '#000' });
      XG.text(c, 'YOU', 52, 34, '#4dff6a', { align: 'center' });
      XG.text(c, 'OPPONENT', 204, 34, '#ff5050', { align: 'center' });
      framedFace(c, me.id, 'portrait', 20, 46, 1, '#4dff6a');
      framedFace(c, opp.id, 'portrait', 172, 46, 1, '#ff5050');
      XG.text(c, 'VS', 128, 66 + Math.round(Math.sin(this.t * 0.2) * 2), '#ff3030', { scale: 3, align: 'center', outline: '#fff' });
      XG.text(c, me.name, 52, 118, '#fff', { scale: 2, align: 'center', shadow: '#000' });
      XG.text(c, opp.name, 204, 118, '#fff', { scale: 2, align: 'center', shadow: '#000' });
      XG.text(c, '"' + me.nickname + '"', 52, 136, '#ffd23f', { align: 'center' });
      XG.text(c, '"' + opp.nickname + '"', 204, 136, '#ffd23f', { align: 'center' });

      const lines = XG.isTouch
        ? ['DODGE: LEFT / RIGHT BUTTONS', 'BLOCK: DOWN   HEAD SHOT: HOLD UP', 'PUNCH: L AND R BUTTONS', 'HIT HIM WHEN HE FLASHES FOR A STAR!']
        : ['DODGE: LEFT/RIGHT   BLOCK: DOWN', 'PUNCH: Z / X   HEAD SHOT: UP + PUNCH', 'STAR PUNCH: SPACE   PAUSE: P', 'HIT HIM WHEN HE FLASHES FOR A STAR!'];
      XG.rect(c, 10, 152, 236, 44, '#000'); XG.rect(c, 11, 153, 234, 42, '#1a1a40');
      lines.forEach((l, i) => XG.text(c, l, 128, 158 + i * 9, i === 3 ? '#ffd23f' : '#fff', { align: 'center' }));
      if (blink(this.t, 28)) XG.text(c, XG.isTouch ? 'TAP TO FIGHT' : 'PRESS ENTER TO FIGHT', 128, 206, '#fff', { align: 'center', outline: '#000' });
    }

    // ------------------------------------------------------------------ fight
    update_fight() {
      const f = this.fight;
      if (XG.input.takeTap()) { if (f.mode === 'result' && f.modeT > 70) f.modeT = 220; }
      f.update();
    }
    draw_fight(c) { this.fight.draw(c); }

    // --------------------------------------------------------------- game over
    update_gameover() { if (this.t > 40 && this.confirm()) { XG.audio.sfx('select'); this.goto('title'); XG.audio.music('xmas'); } }

    draw_gameover(c) {
      const opp = this.opps[this.stage];
      XG.rect(c, 0, 0, 256, 224, '#1a0608');
      for (let y = 0; y < 224; y += 4) XG.rect(c, 0, y, 256, 1, '#240a0e');
      XG.text(c, 'GAME OVER', 128, 24, '#ff3030', { scale: 4, align: 'center', outline: '#000' });
      framedFace(c, opp.id, 'portrait', 96, 76, 1, '#ff5050');
      XG.text(c, 'BEATEN BY ' + opp.name, 128, 152, '#fff', { scale: 2, align: 'center', shadow: '#000' });
      XG.text(c, 'FIGHTS WON: ' + this.stage + '/' + this.opps.length, 128, 174, '#ffd23f', { align: 'center' });
      XG.text(c, 'NO CONTINUES. START OVER!', 128, 186, '#ff8080', { align: 'center' });
      if (this.t > 40 && blink(this.t, 28)) XG.text(c, XG.isTouch ? 'TAP TO RETURN' : 'PRESS ENTER', 128, 206, '#fff', { align: 'center' });
    }

    // ---------------------------------------------------------------- champion
    update_champion() {
      if (this.t % 3 === 0) this.confetti.push({ x: Math.random() * 256, y: -4, vy: 0.6 + Math.random() * 1.2, col: ['#ff3030', '#ffd23f', '#2fbf4f', '#4dd0ff', '#fff'][XG.randInt(0, 4)] });
      this.confetti.forEach((p) => { p.y += p.vy; });
      this.confetti = this.confetti.filter((p) => p.y < 226);
      if (this.t > 90 && this.confirm()) { XG.audio.sfx('select'); this.goto('title'); XG.audio.music('xmas'); }
    }

    draw_champion(c) {
      this.sky(c); this.snowfall(c);
      this.confetti.forEach((p) => XG.rect(c, p.x, p.y, 3, 3, p.col));
      XG.text(c, 'CHAMPION!', 128, 18, '#ffd23f', { scale: 4, align: 'center', outline: '#000' });
      const y = 70 + Math.round(Math.sin(this.t * 0.1) * 2);
      framedFace(c, this.player.id, 'portrait', 96, y, 1, '#ffd23f');
      santaHat(c, 92, y - 12, 72);
      XG.text(c, this.player.name + ' BEAT THEM ALL!', 128, 150, '#fff', { scale: 1, align: 'center', shadow: '#000' });
      XG.text(c, 'MERRY XMAS!', 128, 168, '#ff3030', { scale: 3, align: 'center', outline: '#fff' });
      if (this.t > 90 && blink(this.t, 28)) XG.text(c, XG.isTouch ? 'TAP TO RETURN' : 'PRESS ENTER', 128, 206, '#fff', { align: 'center', outline: '#000' });
    }
  }

  XG.Game = Game;
})();
