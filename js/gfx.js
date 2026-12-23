(function () {
  const XG = (window.XG = window.XG || {});
  XG.W = 256;
  XG.H = 224;
  XG.isTouch = window.matchMedia ? matchMedia('(pointer: coarse)').matches : false;

  const GLYPHS = {
    A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
    C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
    E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
    G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
    I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100',
    K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
    M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
    O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
    Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
    S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
    U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
    W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
    Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
    0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
    2: '01110 10001 00001 00010 00100 01000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
    4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
    6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
    8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
    '!': '00100 00100 00100 00100 00100 00000 00100', '?': '01110 10001 00001 00010 00100 00000 00100',
    '.': '00000 00000 00000 00000 00000 01100 01100', ',': '00000 00000 00000 00000 01100 00100 01000',
    ':': '00000 01100 01100 00000 01100 01100 00000', '-': '00000 00000 00000 11111 00000 00000 00000',
    "'": '00100 00100 01000 00000 00000 00000 00000', '/': '00001 00010 00010 00100 01000 01000 10000',
    '%': '11001 11010 00010 00100 01000 01011 10011', '+': '00000 00100 00100 11111 00100 00100 00000',
    '=': '00000 00000 11111 00000 11111 00000 00000',
    '*': '00000 10101 01110 11111 01110 10101 00000', '&': '01100 10010 10100 01000 10101 10010 01101', '<': '00010 00100 01000 10000 01000 00100 00010',
    '"': '01010 01010 01010 00000 00000 00000 00000',
    '>': '01000 00100 00010 00001 00010 00100 01000', '(': '00010 00100 01000 01000 01000 00100 00010',
    ')': '01000 00100 00010 00010 00010 00100 01000', ' ': '00000 00000 00000 00000 00000 00000 00000'
  };

  const glyphCache = {};
  function glyph(ch, color) {
    const key = ch + color;
    if (glyphCache[key]) return glyphCache[key];
    const rows = (GLYPHS[ch] || GLYPHS['?']).split(' ');
    const cv = document.createElement('canvas');
    cv.width = 5; cv.height = 7;
    const g = cv.getContext('2d');
    g.fillStyle = color;
    rows.forEach((row, y) => { for (let x = 0; x < 5; x++) if (row[x] === '1') g.fillRect(x, y, 1, 1); });
    return (glyphCache[key] = cv);
  }

  XG.textWidth = (s, sc) => String(s).length * 6 * (sc || 1) - (sc || 1);

  function raw(c, s, x, y, color, sc) {
    for (let i = 0; i < s.length; i++) c.drawImage(glyph(s[i], color), x + i * 6 * sc, y, 5 * sc, 7 * sc);
  }

  XG.text = function (c, str, x, y, color, o) {
    o = o || {};
    const sc = o.scale || 1;
    const s = String(str).toUpperCase();
    const w = XG.textWidth(s, sc);
    x = Math.round(o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x);
    y = Math.round(y);
    const prev = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false;
    if (o.outline) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) raw(c, s, x + dx * sc, y + dy * sc, o.outline, sc);
    } else if (o.shadow) {
      raw(c, s, x + sc, y + sc, o.shadow, sc);
    }
    raw(c, s, x, y, color, sc);
    c.imageSmoothingEnabled = prev;
  };

  XG.rect = function (c, x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  XG.disc = function (c, cx, cy, r, col) {
    c.fillStyle = col;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -r; dy <= r; dy++) {
      const hw = Math.round(Math.sqrt(r * r - dy * dy + 0.5));
      c.fillRect(cx - hw, cy + dy, hw * 2, 1);
    }
  };

  XG.line = function (c, x0, y0, x1, y1, w, col) {
    c.fillStyle = col;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      c.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    }
  };

  XG.mix = function (hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
  };

  XG.glove = function (c, x, y, r, color) {
    XG.disc(c, x, y, r + 1, '#000');
    XG.disc(c, x, y, r, color);
    XG.disc(c, x + Math.round(r * 0.25), y + Math.round(r * 0.3), Math.max(1, r - 3), XG.mix(color, -0.25));
    XG.disc(c, x - Math.round(r * 0.15), y - Math.round(r * 0.2), Math.max(1, r - 4), color);
    XG.rect(c, x - Math.round(r * 0.55), y - Math.round(r * 0.6), Math.max(2, Math.round(r * 0.4)), Math.max(2, Math.round(r * 0.3)), XG.mix(color, 0.55));
  };

  XG.arm = function (c, x0, y0, x1, y1, w, skin, shade) {
    XG.line(c, x0, y0, x1, y1, w + 2, '#000');
    XG.line(c, x0, y0, x1, y1, w, skin);
    XG.line(c, x0 + 2, y0 + 2, x1 + 2, y1 + 2, Math.max(2, w - 6), shade);
    XG.line(c, x0, y0, x1, y1, Math.max(2, w - 4), skin);
  };

  XG.sprite = function (c, rows, pal, x, y, s) {
    s = s || 1;
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const col = pal[rows[j][i]];
      if (col) { c.fillStyle = col; c.fillRect(x + i * s, y + j * s, s, s); }
    }
  };

  XG.SPR = {
    heart: ['0110110', '1121111', '1111111', '0111110', '0011100', '0001000'],
    star: ['0001000', '0001000', '1111111', '0111110', '0011100', '0110110', '1100011']
  };
  XG.PAL = {
    heart: { 1: '#e8202a', 2: '#ffb0b0' },
    star: { 1: '#ffd23f' }
  };

  XG.assets = { faces: {}, sprites: {} };
  function loadImg(src) {
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => { console.warn('missing image', src); res(null); };
      im.src = src;
    });
  }
  XG.loadAssets = function (roster) {
    const jobs = [];
    roster.forEach((ch) => {
      XG.assets.faces[ch.id] = {};
      ['head', 'portrait', 'mini', 'portrait_bruised', 'portrait_battered',
        'head_hit', 'head_dazed',   // hit / stunned faces (see tools/make_hit_faces.py)
        'portrait_hit', 'portrait_dazed', 'portrait_bruised_hit', 'portrait_bruised_dazed',
        'portrait_battered_hit', 'portrait_battered_dazed'].forEach((k) =>
        jobs.push(loadImg('assets/faces/' + ch.id + '_' + k + '.png').then((im) => { XG.assets.faces[ch.id][k] = im; })));
    });
    const sheets = [['boxer', 'boxer.png'], ['boxerFront', 'boxer_front.png']];
    sheets.push(['santaRef', 'santa_ref.png']);   // Santa Claus, the referee (see tools/make_santa_ref.py)
    sheets.push(['ringGirl', 'ring_girl.png']);
    sheets.push(['familyCrowd', 'family_crowd.png']); // 16 family ringside spectators (see tools/make_family_crowd.py)   // ring card girl, 2 walk frames (see tools/make_ring_girl_asset.py)
    sheets.push(['judyHouse', 'judy_house.png']);   // Mom's house, used behind the story cards
    roster.forEach((ch) => {
      if (ch.backSprite) sheets.push([ch.backSprite, ch.backSprite + '.png']);
      if (ch.customSprite) {
        sheets.push([ch.customSprite, ch.customSprite + '.png']);
        sheets.push([ch.customSprite + 'Front', ch.customSprite + '_front.png']);
      }
    });
    sheets.forEach(([k, file]) =>
      jobs.push(loadImg('assets/sprites/' + file).then((im) => { XG.assets.sprites[k] = im; })));
    return Promise.all(jobs);
  };

  XG.randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
})();
