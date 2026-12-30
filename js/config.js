/* =====================================================================
   XMAS KNOCKOUT!! - TEXT & RULES CONFIG
   ---------------------------------------------------------------------
   Edit anything in this file in a normal text editor, save, and reload
   the page. No build step needed.

   Tips:
     - Keep text SHORT. The screen is only 256 pixels wide, so long lines
       get wrapped or shrunk automatically. UPPERCASE looks most retro
       (the game draws everything in uppercase anyway).
     - Supported punctuation: . , ! ? ' " : - / ( ) + * < >
     - To put a fighter's name inside a line, write {WINNER}, {LOSER},
       {PLAYER} or {OPPONENT}. It gets swapped for the real name.
   ===================================================================== */

window.XG_CONFIG = {

  /* ---------- Round rules ---------- */
  rules: {
    roundDurationSeconds: 45,  // length of one round in real seconds (shown on the clock)
    maxRounds: 3,              // rounds per match; after the last round it's a decision
    decisionKnockdownPoints: 25 // decision score: each knockdown counts this many landed punches (a punch = 1)
  },

  /* ---------- Ringside crowd gags ----------
     Fun extras in the family crowd. Timings are in real seconds (60 frames = 1 second).
     Set enabled: false to turn a gag off. */
  crowdGags: {
    signs: {
      enabled: true,
      durationSeconds: 10,        // how long one cheering sign stays up
      firstDelaySeconds: [2, 6],  // first sign of a round pops up this many seconds after the bell (min, max)
      pauseSeconds: [4, 9],       // gap between one sign going down and the next going up (min, max)
      format: 'GO {NAME}!',       // {NAME} becomes the player or the opponent in the current match
      colors: ['#d62828', '#1f4fd6', '#1f8a3a', '#7a2fb0']  // marker colors used for the sign lettering
    },
    dadCupcake: {
      enabled: true,
      chance: 0.5,                // chance per round that Dad brings out his frosted cupcake (0.5 = 50%)
      startSeconds: [3, 28],      // if it happens, the cupcake appears at a random time in this window (seconds into the round)
      frostingSeconds: 10,        // frosting stays on this long, then disappears; the bare cupcake stays until the round ends
      poofSeconds: 0.3            // little sparkle when the frosting vanishes
    }
  },

  /* ---------- Balance (stamina, damage, pacing) ----------
     Punch-Out style tuning. Change a number, save, reload.
     HP shares are fractions of max HP (0.6 = 60%). Damage numbers are HP points
     (the player has 100 HP; opponents have 85-130, a bit more in later fights). */
  balance: {
    stamina: {
      startHearts: 12,          // hearts at the start of a fight
      maxHearts: 20,            // hearts can never go above this
      blockedPunchCost: 2,      // your punch is blocked or bounces off: costs this (spamming into guard tires you fast)
      missedPunchCost: 2,       // your punch whiffs (opponent down or getting up): costs this
      landedPunchCost: 0,       // your punch lands clean: costs this (0 = landing punches is free)
      blockBodyCost: 1,         // blocking an opponent's body punch
      blockHeadCost: 2,         // blocking an opponent's head punch
      hitTakenCost: 3,          // taking a clean hit
      dodgeGain: 2,             // cleanly dodging or ducking an opponent's punch
      counterGain: 1,           // landing a counter (flash counter or special counter)
      tiredDodgeRecover: 4,     // dodging while TIRED instantly brings you back to this many hearts
      tiredRegenDelayFrames: 120, // while TIRED, idle regen gives +1 heart after this many frames (~2 s)
      betweenRoundGain: 6,      // hearts given back between rounds
      getUpMinHearts: 6,        // getting up from a knockdown gives at least this many hearts
      tiredText: 'TIRED!',
      tiredHint: 'DODGE TO RECOVER'
    },
    damage: {
      headPunch: 2.4,           // your head punch
      bodyPunch: 1.8,           // your body punch
      openMultiplier: 1.35,     // punches while the opponent is open (recovering, stunned, taunting)
      windupMultiplier: 0.6,    // punches while the opponent is winding up (interrupting)
      counter: 5,               // flash counter (punch during the yellow flash)
      specialCounter: 6,        // counter after cleanly dodging a whole special move
      starPunchShare: 0.15,     // Star Punch damage, as a share of the opponent's max HP
      starPunchCritChance: 0.25,     // chance a Star Punch is a crit
      starPunchCritMultiplier: 1.5,  // crit Star Punch damage multiplier
      opponentDamageScale: 0.8, // multiplies all damage the opponent deals to you
      maxHitsPerOpening: 4      // clean hits before the opponent snaps his guard back up
    },
    knockdown: {
      opponentRiseHp: [0.60, 0.48], // opponent HP after getting up from KD #1 and KD #2 in a round
      playerRiseHp: [0.55, 0.55],   // player HP after getting up from KD #1 and KD #2 in a round
      betweenRoundPlayerHeal: 35,   // HP you get back between rounds
      betweenRoundOpponentHeal: 0.2 // share of max HP the opponent gets back between rounds
    }
  },

  /* ---------- Difficulty (title screen selector, saved in the browser) ----------
     NORMAL is all 1.0 = the balanced game exactly as before.
     oppTelegraphScale        > 1 = opponents wind up longer (more time to see it coming)
     oppCooldownScale         > 1 = longer pauses between opponent attacks
     oppDamageScale           multiplies damage the opponent deals to you
     oppHpScale               multiplies opponent (and boss) max HP
     playerStaminaRegenScale  > 1 = you catch your breath faster while TIRED
     playerGetupMashes        button mashes needed to get up from your KD #1 and KD #2 in a round
     oppFirstKdKoChance       chance the opponent is counted out (KO) on their KD #1 in a round
     oppSecondKdKoChance      chance the opponent is counted out (KO) on their KD #2 in a round.
                              Read these three with XG.cfg('difficulties.' + XG.getDifficulty() + '.<key>'),
                              not XG.diff(), which only returns positive numbers. */
  difficulties: {
    order: ['easy', 'normal', 'hard'],
    default: 'normal',
    storageKey: 'xmas_knockout_difficulty',
    easy:   { label: 'EASY',   desc: 'FOR CASUAL FAMILY FUN',
              oppTelegraphScale: 1.98, oppCooldownScale: 1.98, oppDamageScale: 0.36, oppHpScale: 0.54, playerStaminaRegenScale: 2.40,
              playerGetupMashes: [6, 10], oppFirstKdKoChance: 0.35, oppSecondKdKoChance: 0.78 },
    normal: { label: 'NORMAL', desc: 'THE CLASSIC FIGHT',
              oppTelegraphScale: 1.0,  oppCooldownScale: 1.0,  oppDamageScale: 1.0,  oppHpScale: 1.0,  playerStaminaRegenScale: 1.0,
              playerGetupMashes: [16, 26], oppFirstKdKoChance: 0.10, oppSecondKdKoChance: 0.35 },
    hard:   { label: 'HARD',   desc: 'A REAL PUNCH-OUT CHALLENGE',
              oppTelegraphScale: 0.78, oppCooldownScale: 0.75, oppDamageScale: 1.30, oppHpScale: 1.15, playerStaminaRegenScale: 0.75,
              playerGetupMashes: [20, 32], oppFirstKdKoChance: 0.0,  oppSecondKdKoChance: 0.18 }
  },

  /* ---------- Title screen ---------- */
  title: {
    line1: 'XMAS',
    line2: 'KNOCKOUT!!',
    subtitle: 'CHRISTMAS FIGHT NIGHT',
    tagline: 'UNLIMITED CONTINUES!',
    prompt: 'PRESS ENTER',
    touchPrompt: 'TAP TO START',
    circuit: 'PLAY CIRCUIT',     // title menu, option 1: the 4-fight circuit (selected first)
    freePlay: 'FREE PLAY'        // title menu, option 2: pick any matchup
  },

  /* ---------- Free Play matchup picker ----------
     Opened from FREE PLAY on the title screen, or with ?freeplay=1 / ?test=1. */
  freePlay: {
    title: 'FREE PLAY',
    subtitle: 'PICK ANY MATCHUP',
    quit: 'FREE PLAY',                       // second button on the defeat screen after a Free Play loss
    touchHint: 'TAP REMATCH OR FREE PLAY'
  },

  /* ---------- Travel cutscenes (Punch-Out-style trip to Judy's house) ----------
     Played in Circuit Mode right before the Final Boss (Judy) fight, when that
     fighter has a cutscene (Jeff so far). Preview: FREE PLAY > JEFF CUTSCENE,
     or ?cutscene=jeff / ?cutscene=1 (works with ?touch=1). Timings are in frames (60 = 1 second). */
  travelCutscenes: {
    enabled: true,
    jeff: {
      act1Frames: 168,        // Act 1: smashed truck with Jeff's daughter in the bed (~2.8s)
      rideSpeed: 3.15,        // Act 2: rollerblading scroll speed, px/frame (was 2.6; ~4.5s shorter trip)
      skipAfterFrames: 90,    // Enter/tap skips ahead to the arrival after this long
      finalDelayFrames: 60,   // the arrival shot ignores presses for this long (anti-mash)
      caption1: ["TRUCK'S SMASHED...", "TIME TO BLADE TO MOM'S!"],
      caption2: 'I HAVEN\'T HAD A FREE DAY ALL MONTH, NOW THIS...',
      captionMid: 'HEY LOOK AT ME!',
      caption3: ["MADE IT TO MOM'S!", 'TIME FOR THE MAIN EVENT!'],
      prompt: 'PRESS ENTER TO CONTINUE',
      touchPrompt: 'TAP TO CONTINUE',
      freePlayButton: 'JEFF CUTSCENE'
    },
    jeremy: {
      rideSpeed: 1.75,        // scroll speed, px/frame (was 1.5; ~4.3s shorter trip)
      caption1: ['PLOW TRUCK OVERHEATED...', 'THE WALL PULLS IT HIMSELF!'],
      captionMid: ['SNOW PLOW + 3 GIRLS...', 'NO PROBLEM FOR THE WALL!'],
      caption2: ["MADE IT TO MOM'S!", 'TIME FOR THE MAIN EVENT!']
    },
    eric: {
      rideSpeed: 2.9,         // scroll speed, px/frame (was 2.4; ~4.5s shorter trip)
      boyDelayFrames: 120,    // 2.0s pause after stopping at Judy's before the 5yo boy runs in
      caption1: 'KING ERIC LEADS THE PACK!',
      captionMid: ['3 KIDS AND 2 DOODLES...', 'TRYING TO KEEP UP!'],
      caption2: ['MOM, NEED YOU TO BABYSIT!', 'WATCH THE KIDS & DOGS!'],
      captionBoy: ['OH... MAKE THAT 4 KIDS!', "YOU'RE BABYSITTING, MOM!"]
    },
    kevin: {
      rideSpeed: 3.65,        // scroll speed, px/frame (was 3.0; ~4.5s shorter trip)
      caption1: ["WE'RE LATE AGAIN!!", 'WATCH THE SOCCER BALLS!'],
      captionMid: ['HIT A POTHOLE! TRUCK BROKE!', 'THERE GO MORE BALLS!'],
      caption2: ["MADE IT TO MOM'S!", 'TIME FOR THE MAIN EVENT!']
    },
    freePlayButton: 'TRAVEL CUTSCENE'
  },

  /* ---------- Bout titles (Tale of the Tape cutscene) ---------- */
  bouts: [
    'BOUT 1 - CANDY CANE OPENER',
    'BOUT 2 - GINGERBREAD GRUDGE MATCH',
    'BOUT 3 - NORTH POLE TITLE BOUT',
    'BOUT 4 - FINAL BOSS: THE BANK OF XMAS'
  ],
  taleOfTape: {
    youLabel: 'YOU',
    opponentLabel: 'OPPONENT',
    prompt: 'PRESS ENTER TO RING THE BELL',
    touchPrompt: 'TAP TO RING THE BELL'
  },

  /* ---------- Fighters ----------
     introQuote:   said by this fighter in the pre-match cutscene when they are the opponent.
     introQuotes:  optional per-player overrides keyed by player id (eric, jeff, jeremy, kevin).
     betweenWinning / betweenLosing / betweenTied:
                  said on the between-round cut screen, depending on whether this fighter is
                  ahead, behind, or the fight is even so far.
                  Each can be one line, or a list of lines. The first item in a list is the
                  original line; the rest are alternates so a fighter does not repeat a saying
                  in a match. Keep alternates in the same situation as the first item.
     betweenUntouched: said instead of betweenWinning when he is winning and barely got hit.
     height / weight / age: shown on the Tale of the Tape card. Leave '' to hide that row.
     winQuote:     said on the result screen when he beats you.
     loseQuote:    said on the result screen when you beat him.
     specialName:    name of this fighter's signature special move (shown on the Tale of the Tape).
     specialCallout: banner shouted above the ring when he starts that special move. */
  fighters: {
    eric: {
      name: 'ERIC', nickname: 'KING ERIC',
      hometown: 'WEST GREENWICH, RI', height: "5'9\"", weight: '195 LBS', age: '49', record: '24-3',
      introQuote: 'I KEEP IT SIMPLE: DODGE, PUNCH, REPEAT.',
      winQuote: 'STILL GOT IT. MERRY CHRISTMAS LOSER!',
      betweenWinning: [
        'I\'M GOING EASY, BABY BROTHER.',
        'OLDEST BROTHER RULES. I MAKE THEM.',
        'SAVE THE SPEECH. I\'M STILL AHEAD.'
      ],
      betweenLosing: [
        'THE ADVIL IS KICKING IN. NOW YOU\'RE DEAD. ',
        'JUST A LITTLE SORE. NOW I GET SERIOUS.',
        'ENJOY THE LEAD. IT WILL NOT LAST.'
      ],
      betweenTied: [
        'IF MY KNEE WAS GOOD THIS WOULD BE OVER',
        'A TIE? WE WILL FIX THAT NEXT ROUND.',
        'EVEN FOR NOW. NOT FOR LONG.'
      ],
      betweenUntouched: [
        'HAVEN\'T EVEN WARMED UP YET.',
        'DID YOU EVEN LAND ONE? I DID NOT NOTICE.',
        'NOT A SCRATCH ON ME. YOU ARE IN TROUBLE.'
      ],
      loseQuote: 'IT TOOK YOU LONG ENOUGH',
      specialName: 'KING\'S HAYMAKER',
      specialCallout: 'KING\'S HAYMAKER!'
    },
    jeff: {
      name: 'JEFF', nickname: 'SOTY',
      hometown: 'COVENTRY, RI', height: "5'8\"", weight: '155 LBS', age: '40', record: '21-5',
      introQuote: 'DO YOU REALLY THINK YOU HAVE A SHOT?',
      winQuote: 'I WIN. AGAIN.',
      betweenWinning: [
        'I WIN AT EVERYTHING!',
        'TOLD YOU. I WIN AT THIS TOO.',
        'ANOTHER ROUND, ANOTHER W.'
      ],
      betweenLosing: [
        'THIS IS RIGGED!',
        'WHOEVER SCORED THIS IS CHEATING.',
        'THE REFS ARE ON YOUR PAYROLL.'
      ],
      betweenTied: [
        'YOU WANNA PUT 20 BUCKS ON THIS?',
        'CALL IT EVEN. I WANT A REMATCH BET.',
        'NOBODY IS CASHING OUT YET.'
      ],
      betweenUntouched: [
        'MAYBE I CAN GET A SPONSORSHIP!',
        'FLAWLESS ROUND. SOMEBODY CALL A SPONSOR.',
        'STILL UNMARKED. STILL CAMERA READY.'
      ],
      loseQuote: 'OW. I SHOULD\'VE STUCK TO SKATING',
      specialName: 'MINTY FLURRY',
      specialCallout: 'MINTY FLURRY!'
    },
    jeremy: {
      name: 'JEREMY', nickname: 'THE WALL',
      hometown: 'WEST WARWICK, RI', height: "5'8\"", weight: '225 LBS', age: '42', record: '27-2',
      introQuote: 'YOU CANNOT SEE MY EYES. YOU CANNOT READ MY MOVES.',
      winQuote: 'DING DING. THAT IS THE SOUND OF YOU LOSING.',
      betweenWinning: [
        'YOU CANNOT READ MY MOVES. CLEARLY.',
        'THE WALL DOES NOT CRACK. YOU DO.',
        'STILL AHEAD. STILL UNREADABLE.'
      ],
      betweenLosing: [
        'I NEED AN MRI!.',
        'SOMEBODY CALL A MEDIC. FOR ME.',
        'I AM FINE. THE WALL IS FINE. OW.'
      ],
      betweenTied: [
        'DEAD EVEN. THE WALL DOES NOT MOVE.',
        'STALEMATE. THE WALL DOES NOT BLINK.',
        'EVEN SCORE. EVEN TEMPER. FOR NOW.'
      ],
      betweenUntouched: [
        'NOT A MARK ON ME. THE WALL STANDS.',
        'STILL STANDING. STILL UNMARKED.',
        'YOU MISSED A LOT. THE WALL NOTICED.'
      ],
      loseQuote: 'I\'M GOING OUT ON DISABILITY',
      specialName: 'WALL CRUSHER',
      specialCallout: 'WALL CRUSHER!'
    },
    kevin: {
      name: 'KEVIN', nickname: 'COACH',
      hometown: 'BURRILLVILLE, RI', height: "5'6\"", weight: '165 LBS', age: '45', record: '19-6',
      introQuote: 'I SMILE BECAUSE I KNOW HOW THIS ENDS. HEH.',
      winQuote: 'SMILE! YOU JUST GOT KNOCKED OUT!',
      betweenWinning: [
        'STILL SMILING! ARE YOU?',
        'KEEP SMILING. I AM JUST GETTING STARTED.',
        'COACH IS AHEAD. COACH IS STILL SMILING.'
      ],
      betweenLosing: [
        'OW, CAN I PUT YOU ON HOLD?',
        'HOLD THAT THOUGHT. I NEED AN ICE PACK.',
        'OW. SOMEBODY GET ME A TIMEOUT.'
      ],
      betweenTied: [
        "IS THERE A DOCTOR HERE?",
        'IS IT EVEN? SOMEBODY CHECK THE SCOREBOARD.',
        'DEADLOCKED. I COULD USE A WATER BREAK.'
      ],
      betweenUntouched: [
        'STILL SMILING, NOT A HAIR OUT OF PLACE!',
        'STILL SMILING. STILL UNTOUCHED. STILL COACH.',
        'NOT A HAIR OUT OF PLACE. CHECK AGAIN.'
      ],
      loseQuote: 'DR.GRANDE WAS RIGHT, I\'M TOO OLD FOR THIS',
      specialName: 'TRICK PLAY',
      specialCallout: 'TRICK PLAY!'
    },
    judy: {
      name: 'JUDY', nickname: 'THE BANK',
      hometown: 'CRANSTON, RI', height: "5'2\"", weight: '95 LBS', age: '75', record: '99-0',
      introQuote: 'TIME FOR YOUR XMAS BONUS... IF YOU CAN EARN IT!',
      introQuotes: {
        eric: "YOU'RE SPECIAL... TO ME.",
        jeff: 'I ALWAYS WANTED A GIRL.',
        jeremy: 'TIME FOR YOUR XMAS BONUS... IF YOU CAN EARN IT!',
        kevin: "DON'T LOOK AT ME WITH THOSE GAY EYES."
      },
      winQuote: 'THE BANK IS CLOSED! BETTER LUCK NEXT CHRISTMAS!',
      betweenWinning: [
        'COME CLEAN MY HOUSE',
        'THE HOUSE ALWAYS WINS. REMEMBER THAT.',
        'MOM KNOWS BEST. AND MOM IS AHEAD.'
      ],
      betweenLosing: [
        'HEY! WATCH THE CASH! THAT WAS FOR ...!',
        'WHO SAID YOU COULD HIT THE BANK?',
        'THAT HURT MY SAVINGS. AND MY PRIDE.'
      ],
      betweenTied: [
        'I\'LL NEVER FINANCIALLY RECOVER FROM THIS!',
        'EVEN MONEY. NOBODY IS CASHING OUT.',
        'A DRAW? THE BANK DOES NOT DO DRAWS.'
      ],
      betweenUntouched: [
        'ZERO WITHDRAWALS. MY VAULT IS AIRTIGHT!',
        'NOT ONE WITHDRAWAL. NOT ONE BRUISE.',
        'MY BOOKS ARE CLEAN. SO IS MY RECORD.'
      ],
      loseQuote: 'FINE, TAKE THE CASH! MERRY CHRISTMAS!',
      specialName: 'OVERTIME TOWER POWER',
      specialCallout: 'OVERTIME TOWER POWER!'
    }
  },

  /* ---------- Between-round cut screen ----------
     Shown after round 1 and round 2 (not after the last round, which goes to the decision).
     banner / nextLine: {ROUND} = round just finished, {NEXT} = next round number.
     autoAdvanceSeconds: continues on its own after this many seconds (0 = wait for a button).
     lines: used when a fighter has no betweenWinning / betweenLosing / betweenTied of his own. */
  betweenRounds: {
    banner: 'END OF ROUND {ROUND}',
    nextLine: 'GET READY FOR ROUND {NEXT}',
    finalLine: 'THE JUDGES DECIDE...',   // shown after the final round, before the decision
    prompt: 'PRESS ENTER OR CLICK FOR ROUND {NEXT}',
    touchPrompt: 'TAP FOR ROUND {NEXT}',
    autoAdvanceSeconds: 0,     // 0 = never auto-advance; wait for Enter / Space / click / tap
    inputDelayFrames: 55,      // ignore presses until this many frames after the screen starts (~0.5 s after the dialogue appears)
    // Beat-up portrait sprites (between rounds, HUD corners, end screens).
    // Damage = share of max HP lost in total over the match.
    //   clean:    0 knockdowns and damage under bruisedFrom
    //   bruised:  0 knockdowns and damage bruisedFrom or more
    //   battered: knocked down at least once (never shown without a knockdown)
    bruisedFrom: 0.75,
    untouchedMax: 0.15,                // under this damage and 0 knockdowns = "untouched" brag line
    damageLabel: 'DAMAGE TAKEN',
    knockdownsLabel: 'KNOCKDOWNS',
    defaults: {
      winning: 'LOOKING GOOD! KEEP IT UP!',
      losing: 'SHAKE IT OFF. TIME TO COME BACK!',
      tied: 'TOO CLOSE TO CALL. NEXT ROUND DECIDES IT!',
      untouched: 'BARELY BROKE A SWEAT. IS THAT ALL YOU GOT?'
    }
  },

  /* ---------- Signature special moves ----------
     Each opponent has one signature special move (names above). It starts with a clear
     telegraph and a banner, so it can be learned and dodged.
     firstAfterSeconds:  earliest a special can happen in a round.
     everySeconds:       [min, max] seconds between specials after that.
     laterRoundsFactor:  later rounds and later fights in the circuit shorten the wait by this
                         much each (0.06 = 6% shorter per round / per fight).
     lowHpFraction:      when the opponent drops below this share of his HP he tries his special
                         once, sooner. */
  specialMoves: {
    enabled: true,
    firstAfterSeconds: 8,
    everySeconds: [13, 18],
    laterRoundsFactor: 0.06,
    lowHpFraction: 0.4
  },

  /* ---------- Santa Claus, the referee ---------- */
  santa: {
    fightCall: 'FIGHT!',
    knockdownCall: 'DOWN GOES {LOSER}!',
    countSuffix: '!',            // count shows as 1! 2! 3! ...
    koCall: 'KO!',
    tkoCall: 'TKO!',
    decisionWinCall: 'WINNER: {WINNER}!',
    decisionLoseCall: 'WINNER: {WINNER}!'
  },

  /* ---------- Result screen (inside a fight) ---------- */
  result: {
    win: 'YOU WIN!',
    lose: 'YOU LOSE',
    points: 'POINTS {P} TO {O}',
    // The result and the opponent's quote stay on screen until the player continues.
    prompt: 'PRESS ENTER OR CLICK TO CONTINUE',
    touchPrompt: 'TAP TO CONTINUE',
    inputDelayFrames: 76       // ignore presses until this many frames (~0.6 s after the quote appears)
  },

  /* ---------- Game over screen ---------- */
  gameOver: {
    headline: 'GAME OVER',
    beatenBy: 'BEATEN BY {OPPONENT}',
    fightsWon: 'FIGHTS WON: {WON}/{TOTAL}',
    note: 'REMATCH AND KEEP GOING!',
    rematch: 'REMATCH',
    quit: 'TITLE',
    hint: 'ARROWS: CHOOSE   ENTER: OK',
    touchHint: 'TAP REMATCH OR TITLE'
  },

  /* ---------- Circuit Mode story screens ----------
     Three short story cards in Circuit Mode only (Free Play never shows them):
       intro: after picking your fighter, before Bout 1.
       belt:  after beating the 3 brothers, before the trip to Judy's house.
       boss:  after arriving at Judy's house, before the Final Boss fight.
     Preview any card: ?story=intro  ?story=belt  ?story=boss&p=kevin  ?story=win
     (add &p=eric / jeff / jeremy / kevin to pick the player, and &touch=1 for phones).
     Text lines can be one string or a list of lines (each list item = one line).
     boss.playerLines and boss.judyLines can be keyed by player id (eric, jeff, jeremy, kevin). */
  story: {
    enabled: true,
    inputDelayFrames: 30,          // ignore presses for this long (~0.5 s) so a held Enter can't skip a card
    prompt: 'PRESS ENTER TO CONTINUE',
    touchPrompt: 'TAP TO CONTINUE',
    intro: {
      title: 'CHRISTMAS EVE',
      subtitle: "PRE-PARTY BOXING TOURNAMENT",
      lines: [
        "IT'S CHRISTMAS EVE, RIGHT BEFORE",
        "THE FAMILY PARTY AT MOM'S HOUSE.",
        'THE FOUR BROTHERS THROW A PRE-PARTY',
        'BOXING TOURNAMENT FOR BRAGGING',
        'RIGHTS AND THE XMAS BELT!'
      ]
    },
    belt: {
      title: 'XMAS BELT CHAMPION!',
      lines: [
        '{PLAYER} BEAT THE BROTHERS',
        'AND WON THE XMAS BELT!',
        "TIME TO HEAD TO MOM'S CHRISTMAS",
        'PARTY AND SHOW IT OFF...'
      ]
    },
    boss: {
      title: "AT MOM'S HOUSE",
      playerLines: {
        jeff: '"CHECK OUT MY BELT, MOM! OH... AND MY TRUCK\'S BROKEN!"',
        jeremy: '"CHECK OUT MY BELT, MOM! OH... AND MY TRUCK\'S BROKEN!"',
        kevin: '"CHECK OUT MY BELT, MOM! HIT A POTHOLE - MY TRUCK\'S BROKEN!"',
        eric: '"CHECK OUT MY BELT, MOM! NEED YOU TO BABYSIT THE KIDS !"'
      },
      judyLines: {
        jeff: '"NOT ANOTHER BROKEN TRUCK ON CHRISTMAS EVE! PUT ON THE GLOVES!"',
        jeremy: '"NOT ANOTHER BROKEN TRUCK ON CHRISTMAS EVE! PUT ON THE GLOVES!"',
        kevin: '"NOT ANOTHER BROKEN TRUCK ON CHRISTMAS EVE! PUT ON THE GLOVES!"',
        eric: '"4 KIDS AND 2 DOGS BEFORE MY PARTY?! PUT ON THE GLOVES!"'
      }
    }
  },

  /* ---------- Championship / ending screen ---------- */
  ending: {
    headline: 'CHAMPION!',
    speech: '{WINNER} BEAT THEM ALL!',
    subline: 'MERRY XMAS!',
    credits: 'SANTA CLAUS, REFEREE - THANKS FOR PLAYING',  // keep under ~40 characters
    payoff: 'CHAMPION OF CHRISTMAS EVE!',   // gold line under the winner's portrait (Circuit Mode)
    payoffByFighter: {                      // optional per-winner victory note; leave '' to use payoff
      eric: '', jeff: '', jeremy: '', kevin: ''
    },
    moneyRain: true          // dollar bills rain down like confetti on the championship screen
  }
};

/* ---------------------------------------------------------------------
   Small helper used by the other scripts: XG.cfg('santa.fightCall', 'FIGHT!')
   returns the config value, or the fallback if it is missing.
   --------------------------------------------------------------------- */
(function () {
  const XG = (window.XG = window.XG || {});
  XG.cfg = function (path, fallback) {
    let v = window.XG_CONFIG;
    for (const key of String(path).split('.')) {
      if (v == null || typeof v !== 'object' || !(key in v)) return fallback;
      v = v[key];
    }
    return v == null ? fallback : v;
  };
  // Replace {WINNER} {LOSER} {PLAYER} {OPPONENT} {P} {O} {WON} {TOTAL} placeholders.
  XG.fill = function (text, vars) {
    return String(text == null ? '' : text).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m));
  };

  // Difficulty helpers. The chosen difficulty is saved in localStorage under difficulties.storageKey.
  const DIFF_KEY = () => XG.cfg('difficulties.storageKey', 'xmas_knockout_difficulty');
  const DIFF_ORDER = () => XG.cfg('difficulties.order', ['easy', 'normal', 'hard']);
  let currentDiff = null;
  XG.getDifficulty = function () {
    if (currentDiff) return currentDiff;
    let id = null;
    try { id = localStorage.getItem(DIFF_KEY()); } catch (e) { /* storage blocked */ }
    currentDiff = DIFF_ORDER().includes(id) ? id : XG.cfg('difficulties.default', 'normal');
    return currentDiff;
  };
  XG.setDifficulty = function (id) {
    if (!DIFF_ORDER().includes(id)) return XG.getDifficulty();
    currentDiff = id;
    try { localStorage.setItem(DIFF_KEY(), id); } catch (e) { /* storage blocked */ }
    return id;
  };
  XG.cycleDifficulty = function (dir) {
    const order = DIFF_ORDER(), i = order.indexOf(XG.getDifficulty());
    return XG.setDifficulty(order[(i + (dir < 0 ? -1 : 1) + order.length) % order.length]);
  };
  // One multiplier of the current difficulty, e.g. XG.diff('oppHpScale').
  XG.diff = function (key) {
    const v = Number(XG.cfg('difficulties.' + XG.getDifficulty() + '.' + key, 1));
    return isFinite(v) && v > 0 ? v : 1;
  };
  XG.diffLabel = function () { return XG.cfg('difficulties.' + XG.getDifficulty() + '.label', 'NORMAL'); };
})();
