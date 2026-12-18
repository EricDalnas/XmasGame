"""Builds game-ready face sprites from the source pixel-art images.

For every character it writes to assets/faces/:
  <id>_head.png      transparent-background head with a 1px black outline (in-ring sprite)
  <id>_portrait.png  64x64 bust with background (select / versus screens)
  <id>_mini.png      26x26 bust with background (HUD)

To add a character: drop the source image into images/, add an entry to
CHARACTERS below (head_box = left, top, right, bottom in source pixels; omit it
to use the top 70% of the image), then run:  python tools/prep_faces.py
"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "images")
OUT = os.path.join(ROOT, "assets", "faces")

HEAD_HEIGHT = 52
PALETTE_COLORS = 40
BG_TOLERANCE = 38

CHARACTERS = {
    "eric": {"file": "Eric-8-bit-pixel-art.jpg", "head_box": (335, 130, 1080, 1020)},
    "jeff": {"file": "Jeff-8-bit-pixel-art.jpg", "head_box": (255, 65, 1095, 1095)},
    "jeremy": {"file": "jeremy-8-bit-pixel-art.jpg", "head_box": (320, 125, 1105, 1115)},
    "kevin": {"file": "kevin-8-bit-pixel-art.jpg", "head_box": (280, 40, 1135, 1175)},
}


def background_mask(rgb):
    """Border flood fill, plus stray background-coloured specks trapped near the sides (hair, ears)."""
    h, w, _ = rgb.shape
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]).astype(np.int32)
    bg = np.median(border, axis=0)
    close = np.sqrt(((rgb.astype(np.int32) - bg) ** 2).sum(axis=2)) < BG_TOLERANCE
    mask = np.zeros((h, w), dtype=bool)
    stack = [(y, x) for y in (0, h - 1) for x in range(w)] + [(y, x) for x in (0, w - 1) for y in range(h)]
    stack = [p for p in stack if close[p]]
    for p in stack:
        mask[p] = True
    while stack:
        y, x = stack.pop()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and close[ny, nx] and not mask[ny, nx]:
                mask[ny, nx] = True
                stack.append((ny, nx))
    side = np.abs(np.arange(w) - (w - 1) / 2) / (w / 2) > 0.6
    return mask | (close & side[None, :])


def quantize(img, colors):
    return img.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")


def head_shape_mask(w, h):
    """Rounded-bottom shape that keeps the head, hat and beard but drops collars and shoulders."""
    yy, xx = np.mgrid[0:h, 0:w]
    y_mid = h * 0.5
    dx = np.abs(xx - (w - 1) / 2) / (w / 2)
    dy = np.clip((yy - y_mid) / (h - y_mid), 0, None)
    return (dx ** 2.2 + dy ** 2.2) <= 1.0


def make_head(img, box):
    crop = img.crop(box).convert("RGB")
    rgb = np.array(crop)
    subject = ((~background_mask(rgb)) & head_shape_mask(crop.width, crop.height)).astype(np.uint8) * 255

    scale = HEAD_HEIGHT / crop.height
    size = (max(1, round(crop.width * scale)), HEAD_HEIGHT)
    small = quantize(crop.resize(size, Image.Resampling.LANCZOS), PALETTE_COLORS)
    alpha = np.array(Image.fromarray(subject).resize(size, Image.Resampling.LANCZOS)) > 150

    pad = 1
    canvas = np.zeros((size[1] + pad * 2, size[0] + pad * 2, 4), dtype=np.uint8)
    solid = np.pad(alpha, pad)
    grown = solid.copy()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        grown |= np.roll(np.roll(solid, dy, axis=0), dx, axis=1)
    canvas[grown] = (0, 0, 0, 255)
    rgb_small = np.pad(np.array(small), ((pad, pad), (pad, pad), (0, 0)))
    canvas[solid, :3] = rgb_small[solid]
    return Image.fromarray(canvas, "RGBA")


def make_bust(img, size):
    side = min(img.size)
    left = (img.width - side) // 2
    square = img.crop((left, 0, left + side, side)).convert("RGB")
    return quantize(square.resize((size, size), Image.Resampling.LANCZOS), 32)


def main():
    os.makedirs(OUT, exist_ok=True)
    for cid, cfg in CHARACTERS.items():
        img = Image.open(os.path.join(SRC, cfg["file"])).convert("RGB")
        box = cfg.get("head_box") or (0, 0, img.width, int(img.height * 0.7))
        head = make_head(img, box)
        head.save(os.path.join(OUT, f"{cid}_head.png"))
        make_bust(img, 64).save(os.path.join(OUT, f"{cid}_portrait.png"))
        make_bust(img, 26).save(os.path.join(OUT, f"{cid}_mini.png"))
        print(f"{cid}: head {head.size}")


if __name__ == "__main__":
    main()
