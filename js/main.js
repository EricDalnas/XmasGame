(function () {
  const XG = window.XG;
  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const params = new URLSearchParams(location.search);
  if (params.has('touch')) XG.isTouch = params.get('touch') !== '0';
  if (XG.isTouch) document.body.classList.add('touch');

  function resize() {
    const touch = document.body.classList.contains('touch');
    const W = window.innerWidth, H = window.innerHeight;
    let maxH = H;
    if (touch && H > W) maxH = H * 0.58;
    let s = Math.min(W / XG.W, maxH / XG.H);
    if (s >= 2) { const si = Math.floor(s); if (si / s > 0.85) s = si; }
    canvas.style.width = Math.floor(XG.W * s) + 'px';
    canvas.style.height = Math.floor(XG.H * s) + 'px';
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 150));
  resize();

  canvas.addEventListener('pointerdown', (e) => {
    XG.audio.init();
    const r = canvas.getBoundingClientRect();
    XG.input.pushTap(((e.clientX - r.left) / r.width) * XG.W, ((e.clientY - r.top) / r.height) * XG.H);
  });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());

  let game = null;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game && game.fight) game.fight.paused = true;
  });

  const STEP = 1000 / 60;
  let acc = 0, prev = performance.now();
  function frame(now) {
    acc += Math.min(100, now - prev);
    prev = now;
    while (acc >= STEP) {
      if (game) {
        if (XG.input.consume('mute', 0)) XG.audio.toggleMute();
        game.update();
      }
      XG.input.endFrame();
      acc -= STEP;
    }
    ctx.imageSmoothingEnabled = false;
    if (game) game.draw(ctx);
    else { XG.rect(ctx, 0, 0, XG.W, XG.H, '#000'); XG.text(ctx, 'LOADING...', 128, 108, '#fff', { align: 'center' }); }
    requestAnimationFrame(frame);
  }

  XG.loadAssets(XG.ROSTER).then(() => { game = new XG.Game(); XG.game = game; });
  requestAnimationFrame(frame);
})();
