(function () {
  const XG = (window.XG = window.XG || {});
  let ctx = null, master = null, musicGain = null, noiseBuf = null;
  let muted = false, musicId = 0, musicTimer = null, pendingSong = null, currentSong = null;

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(n) {
    const m = /^([A-G])(#?)(\d)$/.exec(n);
    const midi = 12 * (parseInt(m[3], 10) + 1) + SEMI[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  const SONGS = {
    xmas: {
      bpm: 150, loop: true,
      tracks: [
        {
          type: 'square', vol: 0.16,
          notes: [['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
            ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5], ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['C4', 4]]
        },
        {
          type: 'triangle', vol: 0.22,
          notes: [['C3', 2], ['G2', 2], ['C3', 2], ['G2', 2], ['C3', 2], ['G2', 2], ['C3', 4], ['F2', 2], ['C3', 2], ['F2', 2], ['C3', 2], ['G2', 2], ['G2', 2], ['C3', 4]]
        }
      ]
    },
    fight: {
      bpm: 150, loop: true,
      tracks: [{
        type: 'triangle', vol: 0.2,
        notes: [['A2', 0.5], ['A2', 0.5], ['C3', 0.5], ['A2', 0.5], ['E3', 0.5], ['A2', 0.5], ['C3', 0.5], ['A2', 0.5],
          ['G2', 0.5], ['G2', 0.5], ['B2', 0.5], ['G2', 0.5], ['D3', 0.5], ['G2', 0.5], ['B2', 0.5], ['G2', 0.5],
          ['F2', 0.5], ['F2', 0.5], ['A2', 0.5], ['F2', 0.5], ['C3', 0.5], ['F2', 0.5], ['A2', 0.5], ['F2', 0.5],
          ['E2', 0.5], ['E2', 0.5], ['G2', 0.5], ['E2', 0.5], ['B2', 0.5], ['E2', 0.5], ['G2', 0.5], ['E2', 0.5]]
      }]
    },
    win: {
      bpm: 170, loop: false,
      tracks: [{ type: 'square', vol: 0.18, notes: [['C5', 0.5], ['C5', 0.5], ['C5', 0.5], ['C5', 1.5], ['G#4', 1.5], ['A#4', 1.5], ['C5', 1], ['A#4', 0.5], ['C5', 3]] }]
    },
    lose: {
      bpm: 90, loop: false,
      tracks: [{ type: 'triangle', vol: 0.25, notes: [['G4', 1], ['F#4', 1], ['F4', 1], ['E4', 3]] }]
    }
  };

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.6; musicGain.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (pendingSong) { const s = pendingSong; pendingSong = null; playSong(s); }
  }

  function tone(f, dur, o) {
    if (!ctx) return;
    o = o || {};
    const t = ctx.currentTime + (o.delay || 0);
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f + o.slide), t + dur);
    const v = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  function noise(dur, o) {
    if (!ctx) return;
    o = o || {};
    const t = ctx.currentTime + (o.delay || 0);
    const src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    src.buffer = noiseBuf;
    f.type = o.filter || 'lowpass'; f.frequency.value = o.freq || 1000;
    g.gain.setValueAtTime(o.vol == null ? 0.3 : o.vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur + 0.02);
  }

  const SFX = {
    blip: () => tone(660, 0.05, { vol: 0.15 }),
    select: () => { tone(880, 0.06, { vol: 0.2 }); tone(1320, 0.1, { vol: 0.2, delay: 0.06 }); },
    swing: () => noise(0.09, { filter: 'highpass', freq: 2500, vol: 0.12 }),
    whoosh: () => noise(0.18, { filter: 'bandpass', freq: 1200, vol: 0.2 }),
    punch: () => noise(0.05, { filter: 'highpass', freq: 3000, vol: 0.1 }),
    hit: () => { noise(0.12, { freq: 1200, vol: 0.5 }); tone(140, 0.12, { slide: -90, vol: 0.35 }); },
    hurt: () => { noise(0.18, { freq: 700, vol: 0.6 }); tone(220, 0.2, { type: 'sawtooth', slide: -150, vol: 0.3 }); },
    guard: () => { tone(900, 0.05, { vol: 0.2 }); tone(500, 0.06, { vol: 0.2, delay: 0.04 }); },
    block: () => { noise(0.07, { freq: 500, vol: 0.4 }); tone(200, 0.08, { vol: 0.25 }); },
    counter: () => { noise(0.14, { freq: 1500, vol: 0.55 }); tone(300, 0.1, { slide: 600, vol: 0.3 }); },
    star: () => [660, 880, 1320, 1760].forEach((f, i) => tone(f, 0.08, { vol: 0.2, delay: i * 0.05 })),
    upper: () => { noise(0.25, { freq: 800, vol: 0.7 }); tone(150, 0.3, { type: 'sawtooth', slide: 900, vol: 0.3 }); },
    tired: () => tone(130, 0.1, { type: 'sawtooth', vol: 0.2 }),
    bell: () => [0, 0.45, 0.9].forEach((d) => { tone(1568, 0.7, { type: 'triangle', vol: 0.3, delay: d }); tone(2349, 0.5, { type: 'sine', vol: 0.15, delay: d }); }),
    bell1: () => { tone(1568, 0.8, { type: 'triangle', vol: 0.3 }); tone(2349, 0.6, { type: 'sine', vol: 0.15 }); },
    knockdown: () => { noise(0.4, { freq: 300, vol: 0.9 }); tone(90, 0.4, { slide: -60, vol: 0.5 }); },
    count: () => tone(440, 0.1, { vol: 0.25 }),
    getup: () => [330, 440, 660].forEach((f, i) => tone(f, 0.08, { vol: 0.2, delay: i * 0.05 })),
    ko: () => [523, 392, 330, 262, 196].forEach((f, i) => tone(f, 0.18, { type: 'triangle', vol: 0.35, delay: i * 0.15 })),
    // signature special move telegraphs
    spCrown: () => { tone(392, 0.12, { vol: 0.22 }); tone(523, 0.12, { vol: 0.22, delay: 0.12 }); tone(784, 0.3, { vol: 0.24, delay: 0.24 }); },
    spFrost: () => [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.07, { type: 'triangle', vol: 0.22, delay: i * 0.045 })),
    spWall: () => { tone(70, 0.45, { type: 'sawtooth', slide: 40, vol: 0.35 }); noise(0.4, { freq: 250, vol: 0.35 }); },
    spTrick: () => { tone(880, 0.07, { vol: 0.2 }); tone(1175, 0.09, { vol: 0.2, delay: 0.08 }); },
    spSnap: () => tone(1760, 0.05, { vol: 0.18 }),
    spCash: () => { tone(1976, 0.06, { vol: 0.2 }); tone(2637, 0.14, { vol: 0.22, delay: 0.06 }); noise(0.12, { filter: 'highpass', freq: 4000, vol: 0.08, delay: 0.06 }); },
    bounce: () => { tone(1200, 0.05, { vol: 0.2 }); tone(800, 0.08, { vol: 0.2, delay: 0.05 }); tone(1200, 0.06, { vol: 0.15, delay: 0.12 }); }
  };

  function note(t, f, d, type, vol) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.value = f;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(g); g.connect(musicGain);
    osc.start(t); osc.stop(t + d + 0.02);
  }

  function stopMusic() {
    musicId++;
    clearTimeout(musicTimer);
    currentSong = null;
    pendingSong = null;
  }

  function playSong(name) {
    stopMusic();
    const song = SONGS[name];
    if (!song) return;
    if (!ctx) { pendingSong = name; return; }
    currentSong = name;
    const id = musicId;
    const loop = () => {
      if (id !== musicId) return;
      const t0 = ctx.currentTime + 0.05;
      let total = 0;
      song.tracks.forEach((tr) => {
        let t = t0;
        tr.notes.forEach(([n, b]) => {
          const d = (b * 60) / song.bpm;
          if (n) note(t, hz(n), d * 0.92, tr.type, tr.vol);
          t += d;
        });
        total = Math.max(total, t - t0);
      });
      if (song.loop) musicTimer = setTimeout(loop, total * 1000 - 60);
    };
    loop();
  }

  XG.audio = {
    init,
    sfx(n) { if (ctx && SFX[n]) SFX[n](); },
    music(n) { if (currentSong === n && ctx) return; playSong(n); },
    stopMusic,
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    }
  };
})();
