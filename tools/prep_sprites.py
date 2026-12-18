"""Builds the boxer sprite sheet from the generated pose images.

Input:  images/sprites/boxer/<pose>.png  (transparent background, bright green placeholder head)
Output: assets/sprites/boxer.png         every pose in one row, at game resolution
        assets/sprites/boxer_front.png   the gloves only (drawn in front of the face and the player)
        assets/sprites/sprites.js        frame rectangle, feet anchor and head position for each pose

Every pose must be drawn at the same size with the feet in the same place, with the punching arm on
the LEFT of the image (the game mirrors it for the other arm).

Run:  python tools/prep_sprites.py     (needs: pip install pillow numpy)
"""
import json
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "images", "sprites")
OUT = os.path.join(ROOT, "assets", "sprites")

SCALE = 0.156      # source pixels -> game pixels
COLORS = 24        # shared palette size for the whole sheet
HEAD_RISE = 8      # the face centre sits this many game pixels above the placeholder's centre
PAD = 2

# tilt:  head rotation in degrees, positive = clockwise.
# front: the gloves are drawn over the face.
# base:  line the pose up on the middle of its bottom edge instead of on the boots.
# lift:  raise the pose this many game pixels (poses that are on the mat, not standing).
POSES = {
    "guard": {"front": True},
    "lowguard": {},
    "jab_wind": {},
    "jab_hit": {"front": True},
    "hook_wind": {},
    "hook_hit": {"front": True},
    "body_hit": {"front": True},
    "upper_wind": {},
    "upper_hit": {"front": True},
    "hay_wind": {},
    "hurt": {"tilt": 22},
    "dazed": {"tilt": -24},
    "down": {"tilt": -24, "base": True, "lift": 44},
    "taunt": {"front": True},
}


# Player sprites, seen from behind. Punching arm on the LEFT (uppercut arm on the RIGHT), dodge leans LEFT.
BACK_POSES = {"guard": {}, "dodge": {}, "block": {}, "punch": {}, "upper": {}, "hurt": {}}

# One sprite sheet per folder in images/sprites/. head: the poses have a green placeholder head.
SETS = {
    "boxer": {"poses": POSES, "scale": SCALE, "head": True},
    "eric_back": {"poses": BACK_POSES, "scale": 0.12, "head": False},
    "jeff_back": {"poses": BACK_POSES, "scale": 0.12, "head": False},
    "jeremy_back": {"poses": BACK_POSES, "scale": 0.12, "head": False},
    "kevin_back": {"poses": BACK_POSES, "scale": 0.12, "head": False},
}


def figure_mask(a):
    """Opaque pixels that belong to the figure."""
    return a[..., 3] > 128


def components(mask):
    """Label 4-connected regions of a small boolean mask. Returns (labels, sizes)."""
    h, w = mask.shape
    labels = np.zeros((h, w), dtype=np.int32)
    sizes = [0]
    for sy, sx in zip(*np.nonzero(mask)):
        if labels[sy, sx]:
            continue
        n = len(sizes)
        labels[sy, sx] = n
        stack, count = [(sy, sx)], 0
        while stack:
            y, x = stack.pop()
            count += 1
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not labels[ny, nx]:
                    labels[ny, nx] = n
                    stack.append((ny, nx))
        sizes.append(count)
    return labels, np.array(sizes)


def keep_big_parts(mask, share=0.04):
    labels, sizes = components(mask)
    keep = np.flatnonzero(sizes >= sizes.max() * share)
    return np.isin(labels, keep) & mask


def dilate(mask):
    out = mask.copy()
    out[1:] |= mask[:-1]; out[:-1] |= mask[1:]
    out[:, 1:] |= mask[:, :-1]; out[:, :-1] |= mask[:, 1:]
    return out


def build_frame(folder, name, cfg, scale, head):
    im = Image.open(os.path.join(SRC, folder, name + ".png")).convert("RGBA")
    if im.width != 1024:  # generated images vary in size; the figure fills the same share of the frame
        im = im.resize((1024, round(im.height * 1024 / im.width)), Image.Resampling.LANCZOS)
    a = np.array(im).astype(np.int32)
    fig = figure_mask(a)
    if fig.mean() > 0.6:
        raise SystemExit(f"{folder}/{name}: the background is not transparent")
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = fig & (g > 170) & (r < 120) & (b < 120)
    if not head:
        green = np.zeros_like(fig)
    elif not green.any():
        raise SystemExit(f"{name}: no green placeholder head found")

    ys, xs = np.nonzero(fig)
    # Ignore stray specks when measuring: use the 0.2%..99.8% extent.
    x0, x1 = np.percentile(xs, [0.2, 99.8]).astype(int)
    y0, y1 = np.percentile(ys, [0.2, 99.8]).astype(int)
    x0, y0 = max(0, x0 - 12), max(0, y0 - 12)
    x1, y1 = min(a.shape[1], x1 + 13), min(a.shape[0], y1 + 13)

    rgb = a[y0:y1, x0:x1, :3].copy()
    sub = fig[y0:y1, x0:x1]
    rgb[~sub] = 0
    size = (max(1, round((x1 - x0) * scale)), max(1, round((y1 - y0) * scale)))
    small = np.array(Image.fromarray(rgb.astype(np.uint8)).resize(size, Image.Resampling.LANCZOS))
    alpha = np.array(Image.fromarray(sub.astype(np.uint8) * 255).resize(size, Image.Resampling.LANCZOS)) > 110
    alpha = keep_big_parts(alpha)
    small_green = np.array(Image.fromarray(green[y0:y1, x0:x1].astype(np.uint8) * 255).resize(size, Image.Resampling.LANCZOS)) > 90

    ays, axs = np.nonzero(alpha)
    bottom = ays.max() + 1
    if cfg.get("base"):
        ax = (axs.min() + axs.max() + 1) / 2
    else:
        feet = axs[ays >= bottom - max(2, round((bottom - ays.min()) * 0.05))]
        ax = (feet.min() + feet.max() + 1) / 2

    gy, gx = np.nonzero(green if head else fig)
    tilt = cfg.get("tilt", 0)
    t = np.radians(tilt)
    hx = (gx.mean() - x0) * scale + np.sin(t) * HEAD_RISE
    hy = (gy.mean() - y0) * scale - np.cos(t) * HEAD_RISE
    meta = {
        "w": size[0], "h": size[1],
        "ax": round(float(ax), 1), "ay": int(bottom),
        "hx": round(float(hx), 1), "hy": round(float(hy), 1),
        "tilt": tilt, "front": bool(cfg.get("front")), "lift": cfg.get("lift", 0),
    }
    return small, alpha, small_green, meta


def build_set(folder, poses, scale, head):
    # Poses without an image are skipped; the game falls back to another frame for them.
    frames = {name: build_frame(folder, name, cfg, scale, head) for name, cfg in poses.items()
              if os.path.exists(os.path.join(SRC, folder, name + ".png"))}
    width = sum(f[3]["w"] + PAD for f in frames.values()) + PAD
    height = max(f[3]["h"] for f in frames.values()) + PAD * 2

    rgb = np.zeros((height, width, 3), dtype=np.uint8)
    alpha = np.zeros((height, width), dtype=bool)
    green = np.zeros((height, width), dtype=bool)
    meta, x = {}, PAD
    for name, (small, al, gr, m) in frames.items():
        rgb[PAD:PAD + m["h"], x:x + m["w"]] = small
        alpha[PAD:PAD + m["h"], x:x + m["w"]] = al
        green[PAD:PAD + m["h"], x:x + m["w"]] = gr
        meta[name] = dict(m, x=x, y=PAD)
        x += m["w"] + PAD

    # The placeholder is hidden behind the face; paint it skin-coloured so no green can peek out.
    r, g, b = (rgb[..., i].astype(np.int32) for i in range(3))
    skin = alpha & (r > 190) & (g > 120) & (g < 200) & (b > 60) & (b < 150)
    rgb[green & alpha] = np.median(rgb[skin], axis=0).astype(np.uint8)

    rgb[~alpha] = 0
    quant = np.array(Image.fromarray(rgb).quantize(colors=COLORS, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB"))
    sheet = np.dstack([quant, alpha.astype(np.uint8) * 255])
    Image.fromarray(sheet, "RGBA").save(os.path.join(OUT, folder + ".png"))

    r, g, b = (quant[..., i].astype(np.int32) for i in range(3))
    red = alpha & (r > 80) & (g < 0.3 * r) & (b < 0.3 * r)
    shine = alpha & (r > 200) & (g > 80) & (np.abs(g - b) < 40) & (r - g > 70)
    glove = red | shine
    labels, sizes = components(glove)
    glove &= np.isin(labels, np.flatnonzero(sizes >= 40))
    dark = alpha & (np.maximum(np.maximum(r, g), b) < 70)
    front = glove | (dilate(glove) & dark)
    if head:
        Image.fromarray(np.dstack([quant, front.astype(np.uint8) * 255]), "RGBA").save(os.path.join(OUT, folder + "_front.png"))

    print(f"{folder}: sheet {width}x{height}, " + " ".join(f"{n}={m['w']}x{m['h']}" for n, m in meta.items()))
    return {"frames": meta}


def main():
    os.makedirs(OUT, exist_ok=True)
    sets = {folder: build_set(folder, **cfg) for folder, cfg in SETS.items()}
    with open(os.path.join(OUT, "sprites.js"), "w", encoding="utf-8") as fh:
        fh.write("// Generated by tools/prep_sprites.py - do not edit by hand.\n")
        fh.write("window.XG = window.XG || {};\nXG.SPRITES = " + json.dumps(sets, indent=1) + ";\n")


if __name__ == "__main__":
    main()
