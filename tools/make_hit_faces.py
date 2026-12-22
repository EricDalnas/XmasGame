
"""Builds hit / dazed face variants for every fighter from the existing face PNGs.

Reads (never changes) the normal faces in assets/faces/ and writes, for each fighter id:
  <id>_head_hit.png, <id>_head_dazed.png                     in-ring head (same size as <id>_head.png)
  <id>_portrait_hit.png, <id>_portrait_dazed.png             64x64 portrait
  <id>_portrait_bruised_hit.png, ..._bruised_dazed.png       same expressions on the bruised portrait
  <id>_portrait_battered_hit.png, ..._battered_dazed.png     same expressions on the battered portrait

Only the eyes, brows and mouth change: hair, hats, beards, glasses and sunglasses stay as they are.
Each expression is a small pixel map (one character per pixel) stamped over the feature.
Run from the repo root:  python tools/make_hit_faces.py
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FACES = os.path.join(ROOT, "assets", "faces")
IDS = ["eric", "jeff", "jeremy", "kevin", "judy"]

# Pixel-map colours. '.' leaves the original pixel alone.
INK = {
    "k": (28, 16, 12, 255),       # dark outline / closed eyelid
    "b": (74, 42, 24, 255),       # brow
    "m": (58, 24, 22, 255),       # inside of an open mouth
    "r": (150, 52, 48, 255),      # tongue
    "w": (236, 226, 206, 255),    # teeth
    "p": (150, 96, 150, 255),     # bruise purple (kept for battered faces)
}
SKIN = {
    "eric": (250, 167, 107), "jeff": (241, 160, 106), "jeremy": (250, 166, 104),  # noqa
    "kevin": (249, 179, 120), "judy": (254, 187, 137),
}

def shade(c, f):
    return tuple(int(v * f) for v in c) + (255,)

# ---------------------------------------------------------------- in-ring heads
# Each entry: (x, y, rows). Coordinates are pixels of <id>_head.png.
HEAD = {
  "eric": {
    "hit": [
      # brows pulled down toward the nose
      (11, 23, ["bb....", ".bb...", "..bb.."]),
      (26, 23, ["....bb", "...bb.", "..bb.."]),
      # eyes squeezed shut: > <
      (11, 25, ["ssssssss", "kkssssss", ".kkkssss", "..kkkkss", "...kkkkk", "..kkkkss", ".kkkssss", "kkssssss"]),
      (25, 25, ["ssssssss", "sssssskk", "sssskkk.", "sskkkk..", "kkkkk...", "sskkkk..", "sssskkk.", "sssssskk"]),
      # gritted-teeth grimace inside the beard
      (17, 38, ["sssssssssss", "kkkkkkkkkkk", "kwwkwwkwwkk", "kwwkwwkwwkk", "kkkkkkkkkkk", "sssssssssss"]),
    ],
    "dazed": [
      (11, 23, ["..bb..", ".bb...", "bb...."]),
      (27, 23, ["..bb..", "...bb.", "....bb"]),
      # droopy half-closed eyes
      (11, 25, ["ssssssss", "kkkkkkkk", "kssssssk", "sskkkkss", "ssssssss"]),
      (25, 25, ["ssssssss", "kkkkkkkk", "kssssssk", "sskkkkss", "ssssssss"]),
      # slack open mouth
      (18, 38, ["sssssssss", ".kkkkkkk.", "kmmmmmmmk", "kmmrrmmmk", ".kkkkkkk.", "sssssssss"]),
    ],
  },
  "jeff": {
    "hit": [
      (15, 22, ["bb....", ".bb...", "..bb.."]),
      (28, 22, ["....bb", "...bb.", "..bb.."]),
      (15, 24, ["ssssssss", "kkssssss", ".kkkssss", "..kkkkss", "...kkkkk", "..kkkkss", ".kkkssss", "kkssssss"]),
      (27, 24, ["ssssssss", "sssssskk", "sssskkk.", "sskkkk..", "kkkkk...", "sskkkk..", "sssskkk.", "sssssskk"]),
      (19, 37, ["ssssssssss", "kkkkkkkkkk", "kwwkwwkwwk", "kwwkwwkwwk", "kkkkkkkkkk", "ssssssssss"]),
    ],
    "dazed": [
      (15, 22, ["..bb..", ".bb...", "bb...."]),
      (28, 22, ["..bb..", "...bb.", "....bb"]),
      (15, 24, ["ssssssss", "kkkkkkkk", "kssssssk", "sskkkkss", "ssssssss"]),
      (27, 24, ["ssssssss", "kkkkkkkk", "kssssssk", "sskkkkss", "ssssssss"]),
      (20, 37, ["sssssssss", ".kkkkkkk.", "kmmmmmmmk", "kmmrrmmmk", ".kkkkkkk.", "sssssssss"]),
    ],
  },
  # Jeremy wears sunglasses, so only his mouth (and a brow line over the shades) can change.
  "jeremy": {
    "hit": [
      (16, 35, ["sssssssssss", "kkkkkkkkkkk", "kwwkwwkwwkk", "kwwkwwkwwkk", "kkkkkkkkkkk", "sssssssssss"]),
    ],
    "dazed": [
      (17, 35, ["sssssssss", ".kkkkkkk.", "kmmmmmmmk", "kmmrrmmmk", ".kkkkkkk.", "sssssssss"]),
    ],
  },
  # Kevin: eyes sit behind glasses; the lens pixels between the frames are repainted.
  "kevin": {
    "hit": [
      # brows angled down toward the nose, above the glasses
      (10, 21, ["bbb...", ".bbb..", "..bbb."]),
      (25, 21, ["...bbb", "..bbb.", ".bbb.."]),
      # eyes squeezed shut behind the lenses: > <
      (11, 24, ["ssssss", "kkssss", ".kkkss", "..kkkk", ".kkkss", "kkssss"]),
      (24, 24, ["ssssss", "sssskk", "sskkk.", "kkkk..", "sskkk.", "sssskk"]),
      (15, 37, ["sssssssssss", "kkkkkkkkkkk", "kwwkwwkwwkk", "kwwkwwkwwkk", "kkkkkkkkkkk", "sssssssssss"]),
    ],
    "dazed": [
      (10, 21, ["..bbb.", ".bbb..", "bbb..."]),
      (25, 21, ["..bbb.", "..bbb.", "...bbb"]),
      # droopy half-closed eyes behind the lenses
      (11, 24, ["ssssss", "kkkkkk", "ssssss", "sskkss"]),
      (24, 24, ["ssssss", "kkkkkk", "ssssss", "sskkss"]),
      (16, 37, ["sssssssss", ".kkkkkkk.", "kmmmmmmmk", "kmmrrmmmk", ".kkkkkkk.", "sssssssss"]),
    ],
  },
  "judy": {
    "hit": [
      (17, 22, ["bb.....", ".bb....", "..bb..."]),
      (32, 22, ["...bb..", "..bb...", ".bb...."]),
      (17, 25, ["sssssss", "kksssss", ".kkksss", "..kkkkk", ".kkksss", "kksssss"]),
      (31, 25, ["sssssss", "sssss kk".replace(" ",""), "ssskkk.", "kkkkk..", "ssskkk.", "sssss kk".replace(" ","")]),
      (22, 36, ["sssssssssss", "kkkkkkkkkkk", "kwwkwwkwwkk", "kwwkwwkwwkk", "kkkkkkkkkkk", "sssssssssss"]),
    ],
    "dazed": [
      (17, 22, ["...bb..", "..bb...", ".bb...."]),
      (32, 22, ["..bb...", "...bb..", "....bb."]),
      (17, 24, ["sssssss", "kkkkkkk", "ksssssk", "sskkkss"]),
      (31, 24, ["sssssss", "kkkkkkk", "ksssssk", "sskkkss"]),
      (23, 36, ["sssssssss", ".kkkkkkk.", "kmmmmmmmk", "kmmrrmmmk", ".kkkkkkk.", "sssssssss"]),
    ],
  },
}



# ---------------------------------------------------------------- 64x64 portraits (HUD corners, screens)
PORTRAIT = {
  "eric": {
    "hit": [
      (22, 23, ["bb...", ".bb..", "..bb."]),
      (36, 23, ["...bb", "..bb.", ".bb.."]),
      (22, 25, ["ssssss", "kkssss", ".kksss", "..kkkk", ".kksss", "kkssss"]),
      (34, 25, ["ssssss", "sssskk", "ssskk.", "kkkk..", "ssskk.", "sssskk"]),
      (28, 35, ["sssssssss", "kkkkkkkkk", "kwwkwwkww", "kkkkkkkkk", "sssssssss"]),
    ],
    "dazed": [
      (22, 23, ["..bb.", ".bb..", "bb..."]),
      (36, 23, ["..bb.", "..bb.", "...bb"]),
      (22, 24, ["ssssss", "kkkkkk", "ssssss", ".kkkk."]),
      (34, 24, ["ssssss", "kkkkkk", "ssssss", ".kkkk."]),
      (29, 35, ["sssssss", ".kkkkk.", "kmmmmmk", "kmrrmmk", ".kkkkk."]),
    ],
  },
  "jeff": {
    "hit": [
      (25, 22, ["bb...", ".bb..", "..bb."]),
      (36, 22, ["...bb", "..bb.", ".bb.."]),
      (24, 23, ["sssssss", "kksssss", ".kkssss", "..kkkss", "...kkkk", "..kkkss", ".kkssss", "kksssss"]),
      (34, 23, ["sssssss", "ssssskk", "sssskk.", "sskkk..", "kkkk...", "sskkk..", "sssskk.", "ssssskk"]),
      (28, 36, ["sssssssss", "kkkkkkkkk", "kwwkwwkww", "kkkkkkkkk", "sssssssss"]),
    ],
    "dazed": [
      (25, 22, ["..bb.", ".bb..", "bb..."]),
      (36, 22, ["..bb.", "..bb.", "...bb"]),
      (25, 23, ["ssssss", "kkkkkk", "ssssss", ".kkkk."]),
      (35, 23, ["ssssss", "kkkkkk", "ssssss", ".kkkk."]),
      (29, 36, ["sssssss", ".kkkkk.", "kmmmmmk", "kmrrmmk", ".kkkkk."]),
    ],
  },
  "jeremy": {
    "hit": [
      (27, 34, ["ssssssssss", "kkkkkkkkkk", "kwwkwwkwwk", "kkkkkkkkkk", "ssssssssss"]),
    ],
    "dazed": [
      (28, 34, ["ssssssss", ".kkkkkk.", "kmmmmmmk", "kmmrrmmk", ".kkkkkk."]),
    ],
  },
  "kevin": {
    "hit": [
      (20, 21, ["bbb..", ".bb.."]),
      (38, 21, ["..bbb", "..bb."]),
      (21, 24, ["ssssss", "kkssss", ".kkkss", "..kkkk", ".kkkss", "kkssss"]),
      (34, 24, ["ssssss", "sssskk", "sskkk.", "kkkk..", "sskkk.", "sssskk"]),
      (26, 37, ["sssssssssss", "kkkkkkkkkkk", "kwwkwwkwwkk", "kkkkkkkkkkk", "sssssssssss"]),
    ],
    "dazed": [
      (21, 23, ["sssss", "kkkkk", "sssss", ".kkk."]),
      (35, 23, ["sssss", "kkkkk", "sssss", ".kkk."]),
      (27, 37, ["sssssssss", ".kkkkkkk.", "kmmmmmmmk", "kmmrrmmmk", ".kkkkkkk."]),
    ],
  },
  "judy": {
    "hit": [
      (22, 18, ["bb..", ".bb."]),
      (37, 18, ["..bb", ".bb."]),
      (22, 20, ["sssss", "kksss", ".kkss", "..kkk", ".kkss", "kksss"]),
      (35, 20, ["sssss", "ssskk", "sskk.", "kkk..", "sskk.", "ssskk"]),
      (26, 28, ["ssssssssss", "kkkkkkkkkk", "kwwkwwkwwk", "kkkkkkkkkk", "ssssssssss"]),
    ],
    "dazed": [
      (22, 19, ["sssss", "kkkkk", "sssss", ".kkk."]),
      (35, 19, ["sssss", "kkkkk", "sssss", ".kkk."]),
      (27, 28, ["ssssssss", ".kkkkkk.", "kmmmmmmk", "kmmrrmmk", ".kkkkkk."]),
    ],
  },
}

def stamp(im, x0, y0, rows, skin):
    px = im.load()
    pal = dict(INK)
    pal["s"] = skin + (255,)
    pal["d"] = shade(skin, 0.78)
    pal["h"] = shade(skin, 1.08)
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch == ".":
                continue
            x, y = x0 + i, y0 + j
            if 0 <= x < im.width and 0 <= y < im.height:
                px[x, y] = pal[ch]

def build(src, stamps, skin):
    im = Image.open(src).convert("RGBA")
    for x, y, rows in stamps:
        stamp(im, x, y, rows, skin)
    return im

def main():
    for cid in IDS:
        for expr in ("hit", "dazed"):
            out = build(os.path.join(FACES, f"{cid}_head.png"), HEAD[cid][expr], SKIN[cid])
            out.save(os.path.join(FACES, f"{cid}_head_{expr}.png"))
    print("wrote head expressions")
    for cid in IDS:
        for base in ("portrait", "portrait_bruised", "portrait_battered"):
            for expr in ("hit", "dazed"):
                out = build(os.path.join(FACES, f"{cid}_{base}.png"), PORTRAIT[cid][expr], SKIN[cid])
                out.save(os.path.join(FACES, f"{cid}_{base}_{expr}.png"))
    print("wrote portrait expressions")

if __name__ == "__main__":
    main()
