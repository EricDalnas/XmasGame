(function () {
  const XG = (window.XG = window.XG || {});


  /*
   * Add a character by adding an entry here plus 3 face images (see tools/prep_faces.py).
   * tier: order in which a character shows up as an opponent (lowest first).
   * back: how the head looks from behind when this character is the player (used when there is no backSprite).
 * backSprite: sprite set in images/sprites/<name>/ for the from-behind view (see tools/prep_sprites.py).
   * eyes: where the eyes sit on the head image (0-1), used for the knocked-out X eyes.
   * fighter: opponent behaviour. speed < 1 is faster, moves loop in order (20% random).
   */
  XG.ROSTER = [
    {
      id: 'eric', name: 'ERIC', nickname: 'THE BEARD', tier: 4,
      tagline: 'PATIENT AND GRIZZLED. HITS LATE.',
      skin: '#e8a070', skinShade: '#b87448', trunks: '#1e3f9a', trim: '#ffffff', gloves: '#c82020',
      back: { style: 'cap', color: '#2c3046', dark: '#1a1c2c', hair: '#4a3626' },
      backSprite: 'eric_back',
      eyes: { y: 0.5, xl: 0.315, xr: 0.62 },
      stats: { power: 4, speed: 3, chin: 4 },
      fighter: {
        hp: 105, speed: 0.95, power: 1.1, rest: [34, 58], guardFirst: 'head',
        moves: ['jabR', 'jabL', 'hookL', 'bodyR', 'upper', 'taunt', 'jabL', 'hayR']
      }
    },
    {
      id: 'jeff', name: 'JEFF', nickname: 'BACKWARDS', tier: 2,
      tagline: 'QUICK HANDS. CAP ON BACKWARDS.',
      skin: '#e0925f', skinShade: '#aa6a40', trunks: '#2f6b2f', trim: '#ffd23f', gloves: '#d8a020',
      back: { style: 'capBack', color: '#4a5a2a', dark: '#2a3418', hair: '#3a2a1a' },
      backSprite: 'jeff_back',
      eyes: { y: 0.495, xl: 0.44, xr: 0.744 },
      stats: { power: 3, speed: 4, chin: 3 },
      fighter: {
        hp: 95, speed: 0.9, power: 1.0, rest: [28, 50], guardFirst: 'body',
        moves: ['jabL', 'jabR', 'jabL', 'upper', 'hookR', 'taunt', 'jabR', 'bodyL']
      }
    },
    {
      id: 'jeremy', name: 'JEREMY', nickname: 'THE WALL', tier: 3,
      tagline: 'SLOW. HEAVY. SHADES ON.',
      skin: '#eaa468', skinShade: '#b47443', trunks: '#8a1020', trim: '#ffffff', gloves: '#2a2a2a',
      back: { style: 'bald' },
      backSprite: 'jeremy_back',
      eyes: { y: 0.42, xl: 0.28, xr: 0.69 },
      stats: { power: 5, speed: 1, chin: 5 },
      fighter: {
        hp: 125, speed: 1.2, power: 1.3, rest: [40, 66], guardFirst: 'head',
        moves: ['hookL', 'hookR', 'bodyL', 'hayL', 'taunt', 'bodyR', 'hayR']
      }
    },
    {
      id: 'kevin', name: 'KEVIN', nickname: 'SMILEY', tier: 1,
      tagline: 'ALWAYS GRINNING. GOES EASY.',
      skin: '#f0b078', skinShade: '#bb804f', trunks: '#1a7a3a', trim: '#ffffff', gloves: '#4a90e0',
      back: { style: 'thin', hair: '#7a4a28' },
      backSprite: 'kevin_back',
      eyes: { y: 0.475, xl: 0.3, xr: 0.655 },
      stats: { power: 2, speed: 3, chin: 2 },
      fighter: {
        hp: 85, speed: 1.05, power: 0.85, rest: [36, 62], guardFirst: 'head',
        moves: ['jabL', 'jabR', 'taunt', 'jabL', 'hookR', 'jabR']
      }
    },
    {
      id: 'judy', name: 'JUDY', nickname: 'THE BANK', tier: 5,
      playable: false, isBoss: true, cashOnHit: true, customSprite: 'santa_boss',
      tagline: 'SANTA SUIT ON. CASH READY TO FLY.',
      skin: '#f0b890', skinShade: '#c48660', trunks: '#c82020', trim: '#ffffff', gloves: '#d62828',
      eyes: { y: 0.48, xl: 0.36, xr: 0.65 },
      stats: { power: 5, speed: 4, chin: 5 },
      fighter: {
        hp: 130, speed: 0.88, power: 1.2, rest: [26, 46], guardFirst: 'head',
        moves: ['jabL', 'hookR', 'bodyL', 'upper', 'hayR', 'taunt', 'jabR', 'hookL', 'hayL']
      }
    }
  ];

  // Names and nicknames can be changed in js/config.js.
  XG.ROSTER.forEach((ch) => {
    ch.name = XG.cfg('fighters.' + ch.id + '.name', ch.name);
    ch.nickname = XG.cfg('fighters.' + ch.id + '.nickname', ch.nickname);
  });
})();
