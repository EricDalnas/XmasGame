"""Builds assets/sprites/ring_girl.png: the ring card girl, 2 walk frames side by side.

Frame size is 64x142. Frame 0 starts at x=0, frame 1 at x=64.
The card she holds is blank white; js/fight.js draws ROUND 1 / 2 / 3 on it.
In frame pixels the card's outer border is x 3..49, y 2..20, so the white
inside is x 4..48, y 3..19 (45x17), centred at (26, 11).

Source: tools/ring_girl_source.jpg (the approved art on a flat green background).
Steps:
  1. Shrink to in-game size with a box filter, then snap every pixel to a small
     palette taken from the art itself, so edges stay crisp like the other sprites.
  2. Cut out the green background (including the dark green JPEG fringe).
  3. Fix the back of the shorts: the shrink left a skin-coloured notch and a
     brown stray stripe on the rear curve, so those pixels are repainted as red
     shorts with a white leg trim, curving smoothly over the butt.
  4. Give the whole silhouette a crisp 1px dark outline.
  5. Blank the card to pure white (#f8f8f8) inside a clean 1px dark border.
  6. Frame 1 is the passing stride: the back leg swings forward and the front
     leg swings back under her, the body sways 1px and bobs up 1px.
Run:  python3 tools/make_ring_girl_asset.py
"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'ring_girl_source.jpg')
OUT = os.path.join(HERE, '..', 'assets', 'sprites', 'ring_girl.png')

FIG_H = 140                 # height of the girl in game pixels (same as the approved mockup)
OUTLINE = (20, 12, 20, 255)
CARD_WHITE = (248, 248, 248, 255)
CLEAR = (0, 0, 0, 0)

PALETTE = {
    'K': (20, 12, 20),      # outline
    'H': (58, 30, 16),      # darkest brown (hair shadow)
    'h': (96, 52, 26),      # hair dark
    'b': (134, 78, 40),     # hair mid
    'B': (168, 104, 56),    # hair light
    'D': (120, 8, 12),      # dark red
    'R': (176, 16, 20),     # red
    'r': (214, 28, 30),     # red bright
    'L': (236, 70, 66),     # red highlight
    'e': (150, 92, 62),     # skin shadow deep
    't': (196, 124, 78),    # skin shadow
    's': (226, 156, 104),   # skin mid
    'S': (248, 176, 116),   # skin
    'F': (252, 196, 146),   # skin highlight
    'g': (170, 170, 168),   # grey shade
    'w': (214, 210, 204),   # white shade
    'W': (248, 244, 238),   # white
}

# Repainted back of the shorts, in cropped (62x139) sprite coordinates.
# '.' means leave the pixel as it is.
SHORTS_FIX = {
    76: (13, '..HDDRRrrLw'),
    77: (13, '.DHDRRrrgWw'),
    78: (13, 'HDDRRRRtwgs'),
    79: (13, 'KDDDRRRwtts'),
    80: (12, '.KDDRRRwtsS'),
    81: (12, '.KDRRRwwtsS'),
    82: (12, '.KDRRwwtsSS'),
    83: (12, '.KDRwwtsSSS'),
    84: (12, '.KDwwtsSSSS'),
    85: (12, '.KDwttsSSSS'),
    86: (12, '.KDttsSSSSS'),
    87: (12, '.KhttsSSSSS'),
    88: (13, '.KbttsSSSSS'),
}


def is_green(p):
    r, g, b = p[:3]
    return g > r + 18 and g > b + 18


def nearest(p):
    best, bd = None, 1e9
    for c in PALETTE.values():
        d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2
        if d < bd:
            best, bd = c, d
    return best + (255,)


def build_base():
    src = Image.open(SRC).convert('RGB')
    w, h = src.size
    px = src.load()
    ys = [y for y in range(h) for x in range(w) if not is_green(px[x, y])]
    scale = FIG_H / (max(ys) - min(ys) + 1)
    small = src.resize((round(w * scale), round(h * scale)), Image.BOX)
    sp = small.load()
    out = Image.new('RGBA', small.size, CLEAR)
    op = out.load()
    for y in range(small.size[1]):
        for x in range(small.size[0]):
            if not is_green(sp[x, y]):
                op[x, y] = nearest(sp[x, y])
    return out.crop(out.getbbox())


def fix_shorts(im):
    p = im.load()
    for y, (x0, row) in SHORTS_FIX.items():
        for i, ch in enumerate(row):
            if ch != '.':
                p[x0 + i, y] = PALETTE[ch] + (255,)
    return im


def add_outline(im):
    """Pad by 1px and paint every transparent pixel that touches the silhouette dark."""
    W, H = im.size
    c = Image.new('RGBA', (W + 2, H + 2), CLEAR)
    c.paste(im, (1, 1))
    p = c.load()
    CW, CH = c.size
    edge = []
    for y in range(CH):
        for x in range(CW):
            if p[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < CW and 0 <= ny < CH and p[nx, ny][3]:
                    edge.append((x, y))
                    break
    for x, y in edge:
        p[x, y] = OUTLINE
    return c.crop(c.getbbox())


def clean_card(im):
    """Blank card with a 1px border; remove the leftover bits of the old slanted card edge."""
    p = im.load()
    x0, y0, x1, y1 = 3, 2, 49, 20
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            p[x, y] = OUTLINE if (x in (x0, x1) or y in (y0, y1)) else CARD_WHITE
    for y in range(0, y0):
        for x in range(im.size[0]):
            p[x, y] = CLEAR
    for y in range(4, 8):
        if p[2, y] == OUTLINE:
            p[2, y] = CLEAR
    for y in range(2, 10):
        for x in (50, 51):
            if p[x, y][:3] in (OUTLINE[:3], PALETTE['g']):
                p[x, y] = CLEAR
    # the outline pass doubled the line on the back of the shorts; keep it 1px
    for y in range(80, 89):
        if p[13, y] == OUTLINE and p[14, y] == OUTLINE:
            p[14, y] = PALETTE['D'] + (255,)
    return im


def leg_split(p, y, W):
    xs = [x for x in range(W) if p[x, y][3]]
    gaps = [x for x in range(xs[0] + 1, xs[-1]) if not p[x, y][3] and p[x - 1, y][3]]
    return gaps[0] if gaps else None


def second_frame(f0):
    W, H = f0.size
    p0 = f0.load()
    BACK_DX, FRONT_DX, TOP, BOT = 3, -4, 98, 124
    moved = Image.new('RGBA', (W, H), CLEAR)
    q = moved.load()
    for y in range(H):
        sp = leg_split(p0, y, W) if y >= 104 else None
        k = 0 if y < TOP else min(1, (y - TOP) / (BOT - TOP))
        for x in range(W):
            if not p0[x, y][3]:
                continue
            if sp is None or k == 0:
                q[x, y] = p0[x, y]
                continue
            nx = x + round((BACK_DX if x < sp else FRONT_DX) * k)
            q[nx, y] = p0[x, y]

    # tidy the moved legs: fill pinholes, drop stray pixels, restore a 1px outline
    Y0 = 96
    for y in range(Y0, H):
        for x in range(W):
            if q[x, y][3] == 0:
                ns = [q[x + dx, y + dy] for dx in (-1, 0, 1) for dy in (-1, 0, 1)
                      if (dx or dy) and 0 <= x + dx < W and 0 <= y + dy < H]
                if sum(1 for n in ns if n[3] and n != OUTLINE) >= 6:
                    q[x, y] = OUTLINE
    for y in range(Y0, H):
        for x in range(W):
            if q[x, y] == OUTLINE:
                nb = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
                if all(0 <= nx < W and 0 <= ny < H and q[nx, ny][3] for nx, ny in nb):
                    cols = [q[nx, ny] for nx, ny in nb if q[nx, ny] != OUTLINE]
                    if cols:
                        q[x, y] = cols[0]
    for y in range(Y0, H):
        for x in range(W):
            if q[x, y][3] and any(not (0 <= x + dx < W and 0 <= y + dy < H) or q[x + dx, y + dy][3] == 0
                                  for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                q[x, y] = OUTLINE

    # hip sway 1px to the right on the body, bob 1px up
    f1 = Image.new('RGBA', (W, H), CLEAR)
    f1.paste(moved.crop((0, 0, W, Y0)), (1, 0))
    f1.paste(moved.crop((0, Y0, W, H)), (0, Y0 - 1), moved.crop((0, Y0, W, H)))
    return f1


def main():
    base = fix_shorts(build_base())
    f0 = clean_card(add_outline(base))
    f1 = second_frame(f0)
    FW, FH = f0.size
    sheet = Image.new('RGBA', (FW * 2, FH), CLEAR)
    sheet.paste(f0, (0, 0), f0)
    sheet.paste(f1, (FW, 0), f1)
    sheet.save(OUT)
    print('wrote', os.path.normpath(OUT), sheet.size, 'frame', (FW, FH))


if __name__ == '__main__':
    main()
