(function () {
  const XG = (window.XG = window.XG || {});

  const KEYS = {
    ArrowLeft: ['left'], KeyA: ['left'], ArrowRight: ['right'], KeyD: ['right'],
    ArrowUp: ['up'], KeyW: ['up'], ArrowDown: ['down'], KeyS: ['down'],
    KeyZ: ['punchL', 'confirm'], KeyJ: ['punchL', 'confirm'],
    KeyX: ['punchR', 'confirm'], KeyK: ['punchR', 'confirm'],
    Space: ['star', 'confirm'], Enter: ['star', 'confirm'], KeyC: ['star'],
    KeyP: ['pause'], Escape: ['pause'], KeyM: ['mute'], Backquote: ['secret']
  };
  const PREVENT = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Backquote']);

  const counts = {};
  const last = {};
  const downKeys = new Set();
  let frame = 0;
  const taps = [];

  function down(a) { counts[a] = (counts[a] || 0) + 1; last[a] = frame; }
  function up(a) { counts[a] = Math.max(0, (counts[a] || 0) - 1); }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyT' && e.shiftKey) {
      XG.audio.init();
      if (!downKeys.has('ShiftT')) { downKeys.add('ShiftT'); down('secret'); }
      return;
    }
    const acts = KEYS[e.code];
    if (!acts) return;
    if (PREVENT.has(e.code)) e.preventDefault();
    XG.audio.init();
    if (downKeys.has(e.code)) return;
    downKeys.add(e.code);
    acts.forEach(down);
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyT' && downKeys.has('ShiftT')) { downKeys.delete('ShiftT'); up('secret'); }
    const acts = KEYS[e.code];
    if (!acts || !downKeys.has(e.code)) return;
    downKeys.delete(e.code);
    acts.forEach(up);
  });
  window.addEventListener('blur', () => {
    downKeys.clear();
    Object.keys(counts).forEach((k) => { counts[k] = 0; });
  });

  // On-screen touch pads: each finger tracks the button under it, so sliding between buttons works.
  const active = new Map();
  function setPointer(id, el) {
    const old = active.get(id);
    if (old && old.el === el) return;
    if (old) { up(old.act); old.el.classList.remove('on'); active.delete(id); }
    if (el) { const act = el.dataset.act; down(act); el.classList.add('on'); active.set(id, { el, act }); }
  }
  function btnAt(x, y) {
    const el = document.elementFromPoint(x, y);
    return el && el.closest ? el.closest('[data-act]') : null;
  }
  document.querySelectorAll('.pad').forEach((pad) => {
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      XG.audio.init();
      try { pad.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      setPointer(e.pointerId, btnAt(e.clientX, e.clientY));
    });
    pad.addEventListener('pointermove', (e) => {
      if (active.has(e.pointerId) || e.pressure > 0) setPointer(e.pointerId, btnAt(e.clientX, e.clientY));
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) =>
      pad.addEventListener(ev, (e) => setPointer(e.pointerId, null)));
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // iOS only unlocks audio from touchend/click, not pointerdown.
  ['touchend', 'click'].forEach((ev) => document.addEventListener(ev, () => XG.audio.init(), { passive: true }));

  XG.input = {
    held: (a) => (counts[a] || 0) > 0,
    // True if `a` was pressed within the last `win` frames (a small buffer makes inputs forgiving).
    consume(a, win) {
      if (last[a] !== undefined && frame - last[a] <= (win == null ? 0 : win)) { last[a] = -1e9; return true; }
      return false;
    },
    endFrame() { frame++; },
    clear() { Object.keys(last).forEach((k) => { last[k] = -1e9; }); taps.length = 0; },
    takeTap: () => taps.shift(),
    pushTap(x, y) { taps.push({ x, y }); }
  };
})();
