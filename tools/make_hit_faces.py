"""Builds hit / dazed face variants for every fighter from AI-generated expression images.

Eric asked for the fighters' faces to change when they get hit. The expression
images in tools/hit_face_src/ were made with an image generator, using each
fighter's own pixel-art portrait as the reference, so the likeness, style and
shading stay the same and only the expression changes:
  <id>_hit.jpg            wincing after a punch (eyes squeezed shut, pained grimace)
  <id>_dazed.jpg          groggy / stunned (heavy lids, slack mouth)
  judy_head_*.jpg         Judy has no high-res source, so her in-ring head was edited directly
  judy_portrait_*.jpg     Judy's 64x64 portrait edited directly

Writes to assets/faces/ (the normal faces are only read, never changed):
  <id>_head_hit.png, <id>_head_dazed.png                     in-ring head, original size and alpha
  <id>_portrait_hit.png, <id>_portrait_dazed.png             64x64 portrait
  <id>_portrait_bruised_hit.png, ..._bruised_dazed.png       same expression on the bruised portrait
  <id>_portrait_battered_hit.png, ..._battered_dazed.png     same expression on the battered portrait

Heads and portraits are scaled down exactly like tools/prep_faces.py does for the
normal faces. Each head keeps the original head's alpha, so the outline never
moves between expressions. For the bruised/battered portraits, only the pixels
the expression changed are replaced, and the bruise, bandage and black-eye pixels
from the beat-up portrait are kept.

Run from the repo root:  python tools/make_hit_faces.py
"""
import os
import sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FACES = os.path.join(ROOT, "assets", "faces")
SRC = os.path.join(ROOT, "tools", "hit_face_src")
sys.path.insert(0, os.path.join(ROOT, "tools"))
import prep_faces  # same crop boxes, scaling and palette reduction as the normal faces

IDS = ["eric", "jeff", "jeremy", "kevin", "judy"]
EXPRS = ["hit", "dazed"]


def load_generated(name, size=None):
    im = Image.open(os.path.join(SRC, name)).convert("RGB")
    return im.resize(size, Image.LANCZOS) if size else im


def make_head(cid, expr):
    original = Image.open(os.path.join(FACES, f"{cid}_head.png")).convert("RGBA")
    if cid == "judy":
        head = load_generated(f"judy_head_{expr}.jpg").resize(original.size, Image.LANCZOS).convert("RGBA")
    else:
        cfg = prep_faces.CHARACTERS[cid]
        gen = load_generated(f"{cid}_{expr}.jpg", (1408, 1408))
        head = prep_faces.make_head(gen, cfg["head_box"]).convert("RGBA")
    head.putalpha(original.getchannel("A"))   # identical silhouette, no fringe
    return head


def make_portrait(cid, expr):
    name = f"judy_portrait_{expr}.jpg" if cid == "judy" else f"{cid}_{expr}.jpg"
    gen = load_generated(name)
    if cid != "judy":
        gen = gen.resize((1408, 1408), Image.LANCZOS)
    return prep_faces.make_bust(gen, 64)


def dilate(mask, r=1):
    out = mask.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            out |= np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
    return out


def beat_up_variant(cid, base, expr_portrait):
    """Put the new expression onto a bruised/battered portrait, keeping its damage marks."""
    beat = np.array(Image.open(os.path.join(FACES, f"{cid}_{base}.png")).convert("RGB")).astype(int)
    clean = np.array(Image.open(os.path.join(FACES, f"{cid}_portrait.png")).convert("RGB")).astype(int)
    expr = np.array(expr_portrait).astype(int)
    damage = dilate(np.abs(beat - clean).sum(axis=2) > 40, 1)
    changed = np.abs(expr - clean).sum(axis=2) > 30
    out = beat.copy()
    m = changed & ~damage
    out[m] = expr[m]
    return Image.fromarray(out.astype(np.uint8), "RGB")


def main():
    for cid in IDS:
        for expr in EXPRS:
            make_head(cid, expr).save(os.path.join(FACES, f"{cid}_head_{expr}.png"))
            portrait = make_portrait(cid, expr)
            portrait.save(os.path.join(FACES, f"{cid}_portrait_{expr}.png"))
            for base in ("portrait_bruised", "portrait_battered"):
                beat_up_variant(cid, base, portrait).save(os.path.join(FACES, f"{cid}_{base}_{expr}.png"))
        print(f"{cid}: hit + dazed heads and portraits written")


if __name__ == "__main__":
    main()
