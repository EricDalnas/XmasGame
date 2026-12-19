# Xmas Knockout!!

**[Play the game here](https://ericdalnas.github.io/XmasGame/)**

A Punch-Out style boxing game in plain HTML5 canvas + JavaScript (no build step, no dependencies).
Pick one of the characters, fight the rest in order. **No continues** - lose once and it's back to the title.

## Play

Play online in your browser (desktop or phone): **[https://ericdalnas.github.io/XmasGame/](https://ericdalnas.github.io/XmasGame/)**

Or run locally:

```
python tools/serve.py
```

- Desktop: open `http://localhost:8000/`
- Phone/tablet (same Wi-Fi): open the `Phone:` address the script prints. On-screen touch
  controls appear automatically (add `?touch=1` to force them, `?touch=0` to hide them).
  For a fullscreen feel on iPhone use Share > Add to Home Screen. Make sure the phone's silent switch is off for sound.

To share it with others, upload the whole folder to any static host (GitHub Pages, Netlify, etc.).

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Dodge | Left / Right (or A / D) | Left / Right pad |
| Block | Down (or S) | Down pad |
| Punch left / right | Z / X (or J / K) | L / R buttons |
| Hit the head instead of body | Hold Up (or W) + punch | Hold HEAD + punch |
| Star punch | Space / Enter / C | STAR button |
| Pause / mute | P / M | II button |

## How fighting works

- Opponents telegraph each attack. Dodge left or right before it lands; holding the direction keeps you leaned away a little longer. Jabs, body blows and uppercuts can be dodged either way, but swinging hooks and haymakers must be dodged away from the fist. Body blows can be blocked. Haymakers hurt even through a block.
- Dodged attacks leave the opponent wide open - counter-punch for big damage.
- Hit an opponent while he **flashes** to interrupt him and earn a star (max 3). Stars power the star punch.
- Punches cost nothing, but blocked punches and taking hits drain hearts. At 0 hearts you can't punch.
- Three knockdowns in a round is a TKO. Mash punch to get up before the count of 10.
- 3 rounds per fight. If nobody is knocked out it goes to a points decision.

## Adding a character

1. Put a pixel-art portrait in `images/` (a front-facing bust on a plain background works best).
2. Add an entry to `CHARACTERS` in `tools/prep_faces.py` (`head_box` = crop around the head in source pixels).
3. Run `python tools/prep_faces.py` (needs `pip install pillow numpy`) to generate `assets/faces/<id>_*.png`.
4. Add an entry to `XG.ROSTER` in `js/characters.js` (colors, stats, how they look from behind, and their
   attack pattern). Opponents appear in `tier` order. The select screen supports up to 16 characters.

Available moves for `fighter.moves`: `jabL jabR hookL hookR bodyL bodyR hayL hayR upper taunt`.

## Sprites

All opponents share one boxer body, drawn as 14 pose images in `images/sprites/boxer/`. Each character's
face is placed on the green placeholder head, and the trunks and gloves are recoloured from `trunks` and
`gloves` in `js/characters.js`. After changing a pose image, run `python tools/prep_sprites.py` to rebuild
`assets/sprites/`. When you play as a character that has a `backSprite` in `js/characters.js` (all four current characters), the from-behind view uses the six pose images in `images/sprites/<backSprite>/`; other characters are drawn in code.
