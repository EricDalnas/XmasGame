"""Builds assets/sprites/family_crowd.png: 16 family ringside spectators (24x28 cells).

Reads the 4 source sprite sheets in tools/crowd_src/sheet_1..4.jpg (each with 4
characters on a flat cyan #00FFFF chroma-key background), removes the cyan
background via edge flood-fill + fringe cleanup, downscales each character
cleanly into a 24x28 cell (anchored at bottom-center), adds a crisp 1px dark
pixel outline, and packs all 16 cells into a 384x28 horizontal sprite strip.

Cell index order (0..15):
  0: p1_left   (Christmas sweatshirt girl left)
  1: p1_mid    (Christmas sweatshirt girl center)
  2: p1_right  (Christmas sweatshirt girl right)
  3: p1_mom    (Woman with glasses, camper-van sweatshirt)
  4: p2_girl   (Girl in black Taylor Swift shirt)
  5: p2_mom    (Curly-haired woman in floral tank)
  6: p2_kid    (Little girl in purple shirt)
  7: p2_dad    (Red-bearded man in black cap & flag shirt)
  8: p3_kid    (Little girl in pink hoodie & overalls)
  9: p3_mom    (Woman in gray-olive tank)
 10: p1_dog    (Gray pitbull with pinkish-red collar)
 11: p8_dad    (Older man with glasses, gray beard, red plaid)
 12: p4_girl   (Smiling girl in neon yellow/orange safety vest)
 13: p5_boy    (Little boy in dark GAP hoodie)
 14: p6_boy    (Teen boy in dark hoodie, hood up)
 15: p7_girl   (Teen girl in wolf hat & red plaid flannel)

Run:  python3 tools/make_family_crowd.py
"""
import os
from collections import deque
from PIL import Image, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(HERE, 'crowd_src')
OUT = os.path.join(HERE, '..', 'assets', 'sprites', 'family_crowd.png')

CELL_W = 24
CELL_H = 28
OUTLINE = (20, 12, 20, 255)
CLEAR = (0, 0, 0, 0)

SHEETS = [
    ('sheet_1.jpg', ['p1_left', 'p1_mid', 'p1_right', 'p1_mom']),
    ('sheet_2.jpg', ['p2_girl', 'p2_mom', 'p2_kid', 'p2_dad']),
    ('sheet_3.jpg', ['p3_kid', 'p3_mom', 'p1_dog', 'p8_dad']),
    ('sheet_4.jpg', ['p4_girl', 'p5_boy', 'p6_boy', 'p7_girl']),
]

# Per-character target height inside the 24x28 cell (kids & dog slightly shorter for natural proportions)
TARGET_H = {
    'p1_left': 26, 'p1_mid': 26, 'p1_right': 26, 'p1_mom': 26,
    'p2_girl': 25, 'p2_mom': 26, 'p2_kid': 23,   'p2_dad': 27,
    'p3_kid':  23, 'p3_mom': 26, 'p1_dog': 23,   'p8_dad': 27,
    'p4_girl': 25, 'p5_boy': 24, 'p6_boy': 26,   'p7_girl': 26,
}


def is_cyan_bg(r, g, b):
    # Pure cyan is (0, 255, 255); allow JPEG compression tolerance
    return g > 150 and b > 150 and (g - r) > 55 and (b - r) > 55


def is_cyan_fringe(r, g, b):
    return g > 105 and b > 105 and (g - r) > 28 and (b - r) > 28


def remove_bg(im):
    rgba = im.convert('RGBA')
    w, h = rgba.size
    px = rgba.load()
    visited = [[False] * w for _ in range(h)]
    q = deque()

    def try_push(x, y):
        if 0 <= x < w and 0 <= y < h and not visited[y][x]:
            r, g, b, _ = px[x, y]
            if is_cyan_bg(r, g, b):
                visited[y][x] = True
                q.append((x, y))

    for x in range(w):
        try_push(x, 0)
        try_push(x, h - 1)
    for y in range(h):
        try_push(0, y)
        try_push(w - 1, y)

    while q:
        x, y = q.popleft()
        px[x, y] = CLEAR
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            try_push(x + dx, y + dy)

    # Also clear small enclosed pure-cyan pockets trapped between curly hair strands
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0 and g > 170 and b > 170 and r < 105 and (g - r) > 75 and (b - r) > 75:
                px[x, y] = CLEAR

    # Peel 2 passes of semi-cyan JPEG fringe touching transparent pixels
    for _ in range(2):
        to_clear = []
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                if is_cyan_fringe(r, g, b):
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0:
                            to_clear.append((x, y))
                            break
        for x, y in to_clear:
            px[x, y] = CLEAR

    return rgba


def split_four(rgba):
    w, h = rgba.size
    px = rgba.load()
    # Count opaque pixels per column
    col_counts = [sum(1 for y in range(h) if px[x, y][3] > 0) for x in range(w)]
    # Find contiguous non-empty horizontal segments (ignore tiny specks < 20px wide)
    segs = []
    in_seg = False
    start = 0
    for x, cnt in enumerate(col_counts):
        if cnt > 4 and not in_seg:
            in_seg = True
            start = x
        elif cnt <= 4 and in_seg:
            if x - start >= 25:
                segs.append((start, x))
            in_seg = False
    if in_seg and w - start >= 25:
        segs.append((start, w))
    assert len(segs) == 4, f"Expected 4 character segments, got {len(segs)}: {segs}"

    chars = []
    for x0, x1 in segs:
        sub = rgba.crop((x0, 0, x1, h))
        bbox = sub.getbbox()
        chars.append(sub.crop(bbox))
    return chars


def make_cell(char_im, target_h):
    # Downscale with LANCZOS for sharp facial features, keeping within (CELL_W-2) x (target_h-1)
    max_w = CELL_W - 2
    max_h = target_h - 1
    w, h = char_im.size
    scale = min(max_w / w, max_h / h)
    nw = max(1, round(w * scale))
    nh = max(1, round(h * scale))

    # Premultiply-safe downscale: resize RGB and A separately or use RGBA LANCZOS
    small = char_im.resize((nw, nh), Image.LANCZOS)
    # Mild contrast/sharpness boost so eyes, glasses, and outfits stay crisp at 24x28
    rgb = small.convert('RGB')
    rgb = ImageEnhance.Sharpness(rgb).enhance(1.35)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.08)
    alpha = small.split()[3]

    # Crisp pixel-art alpha cutoff + de-cyan any remaining edge tint
    sp_rgb = rgb.load()
    sp_a = alpha.load()
    clean = Image.new('RGBA', (nw, nh), CLEAR)
    cp = clean.load()
    for y in range(nh):
        for x in range(nw):
            a = sp_a[x, y]
            if a >= 135:
                r, g, b = sp_rgb[x, y]
                if is_cyan_fringe(r, g, b):
                    continue
                cp[x, y] = (r, g, b, 255)

    # Place anchored at bottom-center of CELL_W x CELL_H
    cell = Image.new('RGBA', (CELL_W, CELL_H), CLEAR)
    ox = (CELL_W - nw) // 2
    oy = CELL_H - nh
    cell.paste(clean, (ox, oy))

    # Add crisp 1px dark outline on transparent neighbors (top/left/right, leave bottom edge clean)
    p = cell.load()
    outline_pts = []
    for y in range(CELL_H):
        for x in range(CELL_W):
            if p[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < CELL_W and 0 <= ny < CELL_H and p[nx, ny][3] == 255:
                        outline_pts.append((x, y))
                        break
    for x, y in outline_pts:
        p[x, y] = OUTLINE
    return cell


def main():
    cells = []
    names = []
    for fname, char_names in SHEETS:
        im = Image.open(os.path.join(SRC_DIR, fname))
        rgba = remove_bg(im)
        parts = split_four(rgba)
        for name, part in zip(char_names, parts):
            cell = make_cell(part, TARGET_H[name])
            cells.append(cell)
            names.append(name)

    strip = Image.new('RGBA', (CELL_W * len(cells), CELL_H), CLEAR)
    for i, cell in enumerate(cells):
        strip.paste(cell, (i * CELL_W, 0))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    strip.save(OUT)
    print(f"Wrote {OUT} ({strip.size[0]}x{strip.size[1]}, {len(cells)} cells)")

    # Also save a 6x zoomed 4x4 inspection grid to /workspace/crowd_preview/sprites_zoom.png
    from PIL import ImageDraw
    SCALE = 6
    GW = CELL_W * SCALE + 16
    GH = CELL_H * SCALE + 28
    grid = Image.new('RGBA', (GW * 4, GH * 4), (18, 18, 34, 255))
    draw = ImageDraw.Draw(grid)
    for idx, (name, cell) in enumerate(zip(names, cells)):
        r, col = divmod(idx, 4)
        z = cell.resize((CELL_W * SCALE, CELL_H * SCALE), Image.NEAREST)
        grid.paste(z, (col * GW + 8, r * GH + 20), z)
        draw.text((col * GW + 8, r * GH + 4), f"{idx}: {name}", fill=(255, 220, 90, 255))
    os.makedirs('/workspace/crowd_preview', exist_ok=True)
    grid.save('/workspace/crowd_preview/sprites_zoom.png')
    print("Wrote /workspace/crowd_preview/sprites_zoom.png")


if __name__ == '__main__':
    main()
