#!/usr/bin/env python3
"""16-bit SNES/Genesis-style pixel-art assets for the Xmas Knockout travel cutscenes.

Generates crisp 16-bit sprites (multi-tone hue-shifted ramps, colored dark outlines,
metallic specular highlights, expressive 2-eye faces) in assets/sprites/:
  judy_house.png         244x172  Judy's house (#41) on Christmas Eve
  jeff_truck.png         126x56   Dark gray smashed pickup truck
  jeff_daughter.png      72x36    2 frames (36x36) Jeff's daughter waving in truck bed
  jeff_blade.png         132x48   3 frames (44x48) Jeff on inline skates (stride A, B, jump)
  jeremy_pull.png        144x52   3 frames (48x52) Jeremy straining on tow rope
  jeremy_plow_truck.png  284x60   2 frames (142x60) Red snow-plow truck + 3 girls in bed
  eric_bike.png          128x50   2 frames (64x50) Eric pedaling green mountain bike
  eric_pack.png          256x44   3 kids + 2 doodles (2 run frames each)
  eric_boy.png           36x30    2 frames (18x30) Small 5-year-old boy sprinting
  kevin_truck.png        272x60   2 frames (136x60) Blue pickup + Kevin + soccer balls
  kevin_girls.png        272x60   2 frames (136x60) Kevin's 2 blonde girls (drawn over the bed, can bounce)
  soccer_ball.png        20x10    2 frames (10x10) Rotating black-and-white soccer ball

Run from repo root:  python3 tools/make_cutscene_assets.py
"""
import math
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sprites')


def rgba(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def blend(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(4))


class Canvas16:
    """16-bit pixel-art drawing canvas with shaded fills, dithering, and colored outlines."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def px(self, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.im.putpixel((x, y), rgba(col) if isinstance(col, str) else col)

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.im.getpixel((x, y))
        return (0, 0, 0, 0)

    def rect(self, x0, y0, x1, y1, col):
        self.d.rectangle([x0, y0, x1, y1], fill=rgba(col) if isinstance(col, str) else col)

    def hgrad(self, x0, y0, x1, y1, cols, dither=True):
        """Vertical multi-stop 16-bit ramp across y0..y1 with optional 2x2 Bayer dithering."""
        h = max(1, y1 - y0)
        n = len(cols) - 1
        cs = [rgba(c) if isinstance(c, str) else c for c in cols]
        for y in range(int(y0), int(y1) + 1):
            t = (y - y0) / h * n
            i = min(n - 1, int(t))
            f = t - i
            for x in range(int(x0), int(x1) + 1):
                if dither:
                    thr = ((x & 1) * 2 + ((y & 1) ^ (x & 1))) / 4.0 + 0.125
                    c = cs[i + 1] if f > thr else cs[i]
                else:
                    c = cs[i + 1] if f > 0.5 else cs[i]
                self.px(x, y, c)

    def poly(self, pts, col, outline=None):
        self.d.polygon(pts, fill=rgba(col) if isinstance(col, str) else col,
                       outline=rgba(outline) if isinstance(outline, str) else outline)

    def line(self, pts, col, w=1):
        self.d.line(pts, fill=rgba(col) if isinstance(col, str) else col, width=w)

    def ell(self, box, col, outline=None):
        self.d.ellipse(box, fill=rgba(col) if isinstance(col, str) else col,
                       outline=rgba(outline) if isinstance(outline, str) else outline)

    def outline(self, col='#161224', diag=False):
        """Add a crisp 1px colored outline around all opaque pixels."""
        oc = rgba(col) if isinstance(col, str) else col
        src = self.im.load()
        to_set = []
        nbrs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
        if diag:
            nbrs += [(-1, -1), (1, -1), (-1, 1), (1, 1)]
        for y in range(self.h):
            for x in range(self.w):
                if src[x, y][3] == 0:
                    for dx, dy in nbrs:
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < self.w and 0 <= ny < self.h and src[nx, ny][3] > 200:
                            to_set.append((x, y))
                            break
        for x, y in to_set:
            src[x, y] = oc

    def shaded_wheel(self, cx, cy, r=8):
        """16-bit tire with rubber highlight, deep rim, lug nuts, and hubcap."""
        self.ell([cx - r, cy - r, cx + r, cy + r], '#101218')
        self.ell([cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1], '#242832')
        # top tire highlight arc
        for dx in range(-r + 3, r - 2):
            self.px(cx + dx, cy - r + 2, '#3a404e')
        # rim
        rr = max(3, r - 3)
        self.ell([cx - rr, cy - rr, cx + rr, cy + rr], '#68707e')
        self.ell([cx - rr + 1, cy - rr + 1, cx + rr - 1, cy + rr - 1], '#b8c0ce')
        self.ell([cx - rr + 1, cy - rr + 1, cx, cy], '#eef4ff')
        self.ell([cx - 2, cy - 2, cx + 2, cy + 2], '#4a505c')
        self.px(cx, cy, '#d0d8e4')
        # spokes / lug dots
        for a in range(4):
            ang = a * math.pi / 2 + 0.4
            self.px(cx + math.cos(ang) * (rr - 1.5), cy + math.sin(ang) * (rr - 1.5), '#3c424e')

    def save(self, name):
        path = os.path.normpath(os.path.join(OUT, name))
        self.im.save(path)
        print('wrote', path, self.im.size)


def save_sheet(frames, name):
    fw, fh = frames[0].size
    sheet = Image.new('RGBA', (fw * len(frames), fh), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.paste(f, (i * fw, 0))
    path = os.path.normpath(os.path.join(OUT, name))
    sheet.save(path)
    print('wrote', path, sheet.size, f'({len(frames)}x {fw}x{fh})')


def draw_face_16(c, x, y, w, h, skin=('#f8d6b4', '#e6b286', '#c0825a'),
                 eye='#1a2234', smile=True, cheek='#ec8888', facing='right'):
    """Draw a clean, expressive 2-eye 16-bit face (never 3 eyes!)."""
    hi, mid, sh = skin
    c.ell([x, y, x + w, y + h], mid)
    c.ell([x + 1, y + 1, x + w - 2, y + h - 2], hi)
    # lower jaw / shadow
    for xx in range(x + 1, x + w):
        c.px(xx, y + h, sh)
        if xx > x + 1 and xx < x + w - 1:
            c.px(xx, y + h - 1, mid)
    ey = y + max(2, h // 2 - 1)
    if facing == 'right':
        ex1, ex2 = x + w - 4, x + w - 2
        if w >= 9:
            ex1, ex2 = x + w - 5, x + w - 2
        c.px(ex1, ey, eye); c.px(ex2, ey, eye)
        if h >= 8:
            c.px(ex1, ey - 1, sh); c.px(ex2, ey - 1, sh)   # subtle brows
        if cheek:
            c.px(ex1 - 1, ey + 2, cheek)
        if smile:
            my = y + h - 2
            c.px(ex1, my, '#b03c42'); c.px(ex1 + 1, my, '#d85058')
            if w >= 9:
                c.px(ex1 + 2, my - 1, '#b03c42')
    else:  # front-facing (e.g. kids waving in truck bed)
        cx = x + w // 2
        ex1, ex2 = cx - 2, cx + 2 if w >= 9 else cx + 1
        c.px(ex1, ey, eye); c.px(ex2, ey, eye)
        if cheek:
            c.px(ex1 - 1, ey + 2, cheek); c.px(ex2 + 1, ey + 2, cheek)
        if smile:
            my = y + h - 2
            c.px(cx - 1, my, '#c43e48'); c.px(cx, my, '#e86870'); c.px(cx + 1, my, '#c43e48')


# ================================================================ 1. JUDY'S HOUSE (16-bit)
def make_house():
    W, H = 244, 172
    p = Canvas16(W, H)
    K = '#1a1828'
    SNOW_HI, SNOW_MID, SNOW_SH = '#ffffff', '#e6effc', '#b4c6e4'
    SIDING = ['#f7ecc0', '#efe0a8', '#e3d090', '#d2bc7a']

    # ---- Driveway (left, shaded concrete with snow patches)
    p.poly([(0, 120), (42, 120), (54, 158), (0, 160)], '#7d8290')
    p.poly([(0, 120), (42, 120), (44, 125), (0, 125)], '#606674')
    for y in (132, 144, 154):
        p.line([(0, y), (46 + (y - 120) // 4, y)], '#6b707e')
    for sx, sy, sw in ((6, 127, 8), (24, 138, 10), (10, 150, 9), (34, 148, 7)):
        p.rect(sx, sy, sx + sw, sy + 2, SNOW_MID)
        p.rect(sx + 1, sy, sx + sw - 1, sy, SNOW_HI)

    # ---- Attached garage (left)
    p.poly([(0, 88), (22, 66), (52, 66), (52, 126), (0, 126)], '#e8d89e')
    for y in range(90, 125, 4):
        p.line([(1, y), (48, y)], '#ccb87c')
    p.poly([(0, 88), (22, 66), (52, 66), (48, 73), (22, 73), (0, 94)], '#767e8c')
    # snow on garage roof
    p.poly([(0, 87), (22, 65), (52, 65), (52, 68), (23, 68), (2, 89)], SNOW_MID)
    p.line([(0, 86), (22, 64), (52, 64)], SNOW_HI)
    p.rect(0, 93, 52, 95, '#4c5260')
    # paneled garage door with top windows
    p.rect(6, 98, 40, 125, '#f6f6ee')
    p.rect(8, 100, 38, 124, '#dcd6c4')
    for y in (106, 112, 118):
        p.line([(8, y), (38, y)], '#b6b09c')
        p.line([(8, y + 1), (38, y + 1)], '#ece8dc')
    for wx in (10, 17, 24, 31):
        p.rect(wx, 101, wx + 4, 104, '#5a6a80')
        p.rect(wx + 1, 102, wx + 3, 103, '#a4c4e0')
    p.line([(5, 98), (5, 125)], K); p.line([(41, 98), (41, 125)], K); p.line([(5, 97), (41, 97)], K)

    # ---- Main steep shingled roof
    p.poly([(42, 77), (58, 28), (234, 28), (240, 77)], '#7e8694')
    # 16-bit vertical roof shading + staggered shingled texture
    for i, y in enumerate(range(30, 76, 3)):
        t = (y - 28) / 49.0
        xl = int(58 - 16 * t) + 1
        xr = int(234 + 6 * t) - 1
        base = '#8c94a4' if y < 44 else ('#7a8290' if y < 60 else '#68707e')
        dk = '#646c7a' if y < 44 else ('#565e6c' if y < 60 else '#484f5c')
        hi = '#a0a8b8' if y < 48 else '#8a92a0'
        p.line([(xl, y), (xr, y)], base)
        p.line([(xl, y + 1), (xr, y + 1)], base)
        p.line([(xl, y + 2), (xr, y + 2)], dk)
        off = 4 if i % 2 else 0
        for x in range(xl + off, xr - 2, 7):
            p.px(x, y, dk); p.px(x, y + 1, dk)
            p.px(x + 2, y, hi)

    # soft snowdrifts on the roof
    p.rect(56, 26, 236, 30, SNOW_MID)
    p.rect(56, 26, 236, 27, SNOW_HI)
    p.rect(56, 31, 236, 32, SNOW_SH)
    for x0, x1, y in ((72, 102, 41), (124, 146, 47), (166, 200, 39), (202, 224, 54), (86, 110, 60), (144, 172, 64)):
        p.ell([x0, y - 1, x1, y + 3], SNOW_SH)
        p.ell([x0 + 1, y - 2, x1 - 1, y + 1], SNOW_MID)
        p.line([(x0 + 3, y - 1), (x1 - 3, y - 1)], SNOW_HI)
    p.line([(42, 77), (58, 28)], K); p.line([(234, 28), (240, 77)], K)
    p.line([(233, 28), (239, 77)], SNOW_MID)

    # satellite dish on left roof edge (shaded 16-bit dish)
    p.ell([44, 43, 58, 59], K)
    p.ell([45, 44, 57, 58], '#cdd4de')
    p.ell([47, 46, 56, 56], '#9aa4b4')
    p.ell([46, 45, 52, 51], '#eef4fc')
    p.line([(51, 51), (60, 46)], '#2c303a')
    p.rect(59, 45, 61, 47, '#4a505e')

    # iconic tall rooftop TV antenna
    ax = 174
    p.rect(ax, 3, ax + 1, 28, '#262a34')
    p.px(ax, 3, '#6c7484')
    p.line([(ax - 1, 28), (ax - 7, 35)], '#262a34')
    p.line([(ax + 2, 28), (ax + 8, 35)], '#262a34')
    for half, y in ((18, 6), (14, 10), (11, 14), (8, 18)):
        p.line([(ax - half, y), (ax + half + 1, y)], '#4a5264')
        p.line([(ax - half, y + 1), (ax + half + 1, y + 1)], '#222630')
        p.px(ax - half, y - 1, SNOW_HI); p.px(ax + half + 1, y - 1, SNOW_HI)
    p.line([(ax + 1, 4), (ax + 13, 1)], '#4a5264')
    p.line([(ax, 4), (ax - 11, 2)], '#4a5264')
    p.line([(ax + 1, 24), (202, 41)], '#202430')
    p.line([(ax, 24), (148, 41)], '#202430')

    # brick chimney with textured mortar & snow cap
    p.rect(182, 18, 194, 30, '#8e3c2c')
    for by in range(20, 30, 3):
        p.line([(182, by), (194, by)], '#5c2418')
        off = 2 if (by // 3) % 2 else 0
        for bx in range(183 + off, 194, 4):
            p.px(bx, by - 1, '#b0523c'); p.px(bx + 2, by - 1, '#6c2a1e')
    p.rect(181, 16, 195, 19, SNOW_MID)
    p.rect(182, 15, 194, 16, SNOW_HI)
    p.rect(181, 19, 195, 19, SNOW_SH)

    # ---- Eaves, gutter, and Christmas light bulbs
    p.rect(40, 76, 241, 80, '#f4f4ec')
    p.rect(40, 75, 241, 76, SNOW_HI)
    p.rect(40, 80, 241, 82, '#b0aa98')
    lights = ['#ff3844', '#3be864', '#ffd838', '#46b0ff', '#ff70d8']
    for i, x in enumerate(range(44, 238, 7)):
        col = lights[i % len(lights)]
        p.px(x, 81, '#202028')
        p.rect(x - 1, 82, x + 1, 84, col)
        p.px(x, 83, '#ffffff')

    # ---- Pale yellow clapboard walls with 16-bit shading + cast eave shadow
    p.hgrad(44, 82, 236, 140, SIDING, dither=False)
    # under-eave cast shadow
    p.rect(44, 82, 236, 85, '#c4b074')
    for y in range(86, 140, 4):
        p.line([(45, y), (235, y)], '#bfa86c')
        p.line([(45, y + 1), (235, y + 1)], '#faf2cc')
    # corner trim boards
    p.rect(44, 82, 47, 140, '#ece8d8'); p.line([(47, 82), (47, 140)], '#b8b098')
    p.rect(233, 82, 236, 140, '#dcd6c4'); p.line([(233, 82), (233, 140)], '#b8b098')
    p.rect(44, 140, 236, 143, '#7e807a'); p.line([(44, 140), (236, 140)], '#5c5e58')

    def shutters(x0, x1, y0, y1):
        for sx in (x0, x1):
            p.rect(sx, y0, sx + 7, y1, '#1a1c26')
            for y in range(y0 + 2, y1 - 1, 3):
                p.line([(sx + 1, y), (sx + 6, y)], '#343a4c')
                p.line([(sx + 1, y + 1), (sx + 6, y + 1)], '#12141c')
            p.d.rectangle([sx, y0, sx + 7, y1], outline=rgba(K))

    # ---- Bay window (left) with warm interior glow, curtains, and Christmas tree silhouette!
    shutters(50, 104, 91, 120)
    p.poly([(58, 91), (64, 87), (97, 87), (103, 91), (103, 120), (97, 123), (64, 123), (58, 120)], '#f8f8f0')
    p.poly([(59, 92), (64, 89), (64, 119), (59, 117)], '#ffca54')
    p.hgrad(66, 90, 95, 119, ['#ffe88a', '#ffd258', '#f0a838'], dither=True)
    p.poly([(97, 89), (102, 92), (102, 117), (97, 119)], '#f4b442')
    # cozy silhouetted Christmas tree inside the bay window!
    p.poly([(80, 94), (72, 116), (88, 116)], '#2a6a34')
    p.poly([(80, 94), (74, 108), (86, 108)], '#368440')
    for tx, ty, tc in ((80, 95, '#fff4a0'), (77, 103, '#ff4040'), (83, 105, '#40b8ff'), (76, 111, '#ffd840'), (84, 112, '#ff5080')):
        p.px(tx, ty, tc)
    # curtains at edges
    p.rect(66, 90, 68, 118, '#e8d8b0'); p.rect(93, 90, 95, 118, '#e8d8b0')
    # mullions
    for x in (75, 86):
        p.rect(x, 90, x + 1, 119, '#f8f8f0')
    p.rect(66, 100, 95, 101, '#f8f8f0')
    p.rect(66, 110, 95, 110, '#f8f8f0')
    p.line([(59, 101), (63, 101)], '#f8f8f0'); p.line([(98, 101), (102, 101)], '#f8f8f0')
    p.poly([(58, 90), (64, 86), (97, 86), (103, 90)], SNOW_MID)
    p.line([(64, 86), (97, 86)], SNOW_HI)
    p.rect(64, 123, 67, 128, '#f0f0e6'); p.rect(94, 123, 97, 128, '#f0f0e6')

    # ---- Front door with scalloped window, porch light, and crisp "41"
    p.rect(120, 88, 142, 132, '#f8f8f0')
    p.rect(122, 90, 140, 132, '#ecece4')
    # door window
    p.rect(125, 92, 137, 108, '#363c4c')
    p.hgrad(126, 93, 136, 107, ['#d8e6f4', '#b4c6dc', '#92a6c0'], dither=False)
    for x in (127, 130, 133, 136):
        p.rect(x - 1, 93, x + 1, 94, '#ffffff')
    # X-panel on lower door
    p.d.rectangle([125, 111, 137, 128], outline=rgba('#c6c6bc'))
    p.line([(125, 111), (137, 128)], '#c8c8be'); p.line([(137, 111), (125, 128)], '#c8c8be')
    p.rect(136, 114, 138, 116, '#d8b040')    # brass doorknob
    p.line([(120, 88), (142, 88)], K)
    # glowing porch lantern
    p.rect(115, 87, 118, 92, '#22242c')
    p.rect(116, 89, 117, 91, '#fff4a8')
    # crisp house number "41" on white plaque
    p.rect(108, 93, 118, 100, '#fafaf2')
    for dx, glyph in ((0, ['#.#', '#.#', '###', '..#', '..#']), (5, ['.#.', '##.', '.#.', '.#.', '###'])):
        for gy, row in enumerate(glyph):
            for gx, ch in enumerate(row):
                if ch == '#':
                    p.px(110 + dx + gx, 94 + gy, '#141620')

    # concrete steps & black wrought-iron railings
    for i, (sx0, sx1, sy) in enumerate(((116, 146, 132), (114, 148, 135), (112, 150, 138))):
        p.rect(sx0, sy, sx1, sy + 2, '#cccac2')
        p.line([(sx0, sy), (sx1, sy)], '#e4e2da')
        p.line([(sx0, sy + 2), (sx1, sy + 2)], '#8a8880')
    p.rect(116, 132, 122, 132, SNOW_HI); p.rect(140, 132, 146, 132, SNOW_HI)
    for rx in (111, 151):
        p.line([(rx, 114), (rx, 138)], '#141620')
        dx = 3 if rx < 130 else -3
        p.line([(rx + dx, 116), (rx + dx, 138)], '#141620')
        for ry in (120, 126, 132):
            p.px(rx + (1 if rx < 130 else -1), ry, '#2a2e3c')
    p.line([(111, 114), (120, 108)], '#141620'); p.line([(151, 114), (142, 108)], '#141620')

    # ---- Right window with awning & warm glow
    shutters(156, 211, 91, 120)
    p.rect(164, 85, 209, 88, '#e8e8e0'); p.rect(164, 88, 209, 89, '#b4b2a6')
    p.rect(164, 84, 209, 85, SNOW_HI)
    p.rect(164, 91, 209, 120, '#f8f8f0')
    p.hgrad(166, 93, 207, 118, ['#ffec94', '#ffd056', '#eda634'], dither=True)
    p.rect(166, 93, 169, 118, '#e8d8b0'); p.rect(204, 93, 207, 118, '#e8d8b0')
    for wx in (180, 194):
        p.rect(wx, 93, wx + 1, 118, '#f8f8f0')
    p.rect(166, 105, 207, 106, '#f8f8f0')
    p.rect(163, 120, 210, 122, '#f8f8f0')

    # ---- Snowy lawn & walkway
    p.hgrad(0, 142, W - 1, 158, [SNOW_HI, SNOW_MID, SNOW_SH], dither=True)
    # driveway over lawn on left
    p.poly([(0, 120), (42, 120), (54, 158), (0, 160)], '#848a98')
    p.poly([(0, 120), (42, 120), (44, 124), (0, 124)], '#646a78')
    for sx, sy, sw in ((6, 128, 8), (24, 140, 10), (12, 152, 9)):
        p.rect(sx, sy, sx + sw, sy + 1, SNOW_MID)
    # brick/stone walkway
    p.poly([(114, 141), (148, 141), (153, 159), (109, 159)], '#9a9ca8')
    p.line([(114, 141), (109, 159)], '#6a6c78'); p.line([(148, 141), (153, 159)], '#6a6c78')
    for wy in (146, 152):
        p.line([(113, wy), (149, wy)], '#7c7e8a')
    p.rect(116, 144, 124, 145, SNOW_HI); p.rect(138, 152, 146, 153, SNOW_HI)

    # ---- Lush 16-bit dark burgundy Japanese maple (left lawn)
    lobes = [(22, 114, 21, 16), (42, 105, 19, 15), (60, 114, 18, 14), (14, 127, 15, 12),
             (36, 125, 23, 15), (58, 127, 17, 12), (28, 136, 17, 9), (50, 137, 17, 9)]
    for cx, cy, rx, ry in lobes:
        p.ell([cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1], '#240812')
    for cx, cy, rx, ry in lobes:
        p.ell([cx - rx, cy - ry, cx + rx, cy + ry], '#4c1024')
    for cx, cy, rx, ry in ((22, 111, 16, 12), (42, 103, 14, 10), (58, 112, 13, 10), (36, 122, 17, 10), (54, 124, 12, 8)):
        p.ell([cx - rx, cy - ry, cx + rx, cy + ry], '#6e1c36')
    for cx, cy, rx, ry in ((20, 108, 10, 6), (40, 100, 9, 5), (56, 109, 8, 5), (34, 118, 10, 5)):
        p.ell([cx - rx, cy - ry, cx + rx, cy + ry], '#922a4a')
    for cx, cy, rx, ry in ((19, 106, 5, 3), (39, 98, 5, 2), (55, 107, 4, 2)):
        p.ell([cx - rx, cy - ry, cx + rx, cy + ry], '#b23e60')
    # dappled leaf texture
    for lx, ly in ((14, 118), (28, 120), (46, 114), (64, 120), (36, 130), (52, 128), (22, 130), (60, 132), (32, 108), (48, 106)):
        p.px(lx, ly, '#320816'); p.px(lx + 2, ly + 1, '#c04e70'); p.px(lx - 1, ly + 2, '#5a142a')
    # snow caps on maple
    for x0, x1, y in ((12, 26, 100), (33, 49, 91), (53, 66, 101)):
        p.rect(x0, y, x1, y + 1, SNOW_MID); p.line([(x0 + 1, y), (x1 - 1, y)], SNOW_HI)
    p.rect(32, 142, 42, 146, '#382218')

    # planter + stone bunny
    p.rect(155, 134, 162, 141, '#2654a2'); p.rect(154, 133, 163, 134, '#c47238')
    p.ell([153, 127, 164, 135], '#266c2c'); p.ell([155, 128, 161, 132], '#3c9640')
    p.rect(181, 134, 185, 141, '#c8c8c4'); p.rect(181, 131, 182, 134, '#dededa'); p.rect(184, 131, 185, 134, '#dededa')

    # ---- Shaded green shrub (right)
    p.poly([(212, 142), (210, 114), (215, 98), (221, 92), (228, 99), (234, 108), (236, 142)], '#142a16')
    p.poly([(213, 141), (212, 114), (216, 100), (221, 94), (227, 100), (232, 109), (234, 141)], '#246628')
    p.poly([(215, 139), (214, 114), (218, 102), (222, 97), (225, 105), (226, 139)], '#348836')
    p.poly([(217, 130), (217, 110), (220, 101), (222, 101), (222, 130)], '#4ea84a')
    for x, y in ((216, 110), (224, 114), (219, 122), (227, 126), (216, 132), (224, 134)):
        p.line([(x, y), (x + 2, y - 2)], '#18441a')
    p.rect(218, 93, 225, 95, SNOW_MID); p.line([(219, 93), (224, 93)], SNOW_HI)

    p.save('judy_house.png')


# ================================================================ 2. JEFF'S TRUCK (16-bit dark gray)
def make_truck():
    W, H = 126, 56
    p = Canvas16(W, H)
    K = '#10121a'
    # Metallic charcoal/gunmetal ramp
    M_HI, M_LT, M_MID, M_DK, M_SH = '#8a94a6', '#667082', '#4c5464', '#343a46', '#222630'

    # ---- Pickup bed (left)
    p.hgrad(4, 21, 56, 44, [M_LT, M_MID, M_DK, M_SH], dither=True)
    p.rect(4, 21, 56, 22, M_HI)                 # top bed rail specular
    p.rect(5, 23, 55, 25, '#181a22')            # shadowed inner bed lip
    p.rect(3, 19, 6, 44, M_MID); p.px(4, 20, M_HI)  # tailgate cap
    for rx in range(12, 52, 9):
        p.line([(rx, 28), (rx, 41)], M_SH)
        p.line([(rx + 1, 28), (rx + 1, 41)], M_LT)
    p.rect(4, 34, 56, 35, M_HI)                 # metallic body crease!
    p.rect(38, 30, 46, 32, '#c8d0dc')           # chrome tie-down/handle
    p.rect(3, 27, 5, 34, '#c82a30')             # rear taillight
    p.px(4, 28, '#ff7070')

    # ---- Cab
    p.poly([(56, 44), (56, 10), (62, 5), (88, 5), (96, 20), (100, 21), (100, 44)], M_MID)
    p.hgrad(57, 21, 99, 44, [M_LT, M_MID, M_DK, M_SH], dither=True)
    p.rect(58, 34, 98, 35, M_HI)                # body line crease
    p.rect(61, 4, 88, 6, '#eef4ff')             # snow on cab roof
    p.line([(61, 4), (88, 4)], '#ffffff')
    # side windows with 16-bit glass glare + cracked windshield edge
    p.poly([(60, 9), (86, 9), (92, 19), (60, 19)], '#7ab4dc')
    p.poly([(61, 10), (70, 10), (65, 18), (61, 18)], '#c2e6ff')
    p.poly([(76, 10), (82, 10), (78, 18), (74, 18)], '#a8d8f8')
    # windshield crack lines on front glass
    p.line([(87, 11), (90, 15), (86, 18)], '#eef8ff')
    p.line([(90, 15), (92, 17)], '#dceeff')
    p.rect(73, 9, 75, 19, '#1a1e28')            # B-pillar
    p.line([(80, 21), (80, 43)], M_SH)          # door seam
    p.rect(82, 24, 88, 26, '#d0d8e4')           # chrome door handle
    p.rect(94, 16, 99, 20, '#222630'); p.px(95, 17, '#707a8c')  # side mirror

    # ---- Severely smashed & buckled front hood
    p.poly([(99, 21), (105, 16), (110, 8), (114, 15), (118, 12), (122, 20), (122, 27), (99, 27)], M_MID)
    p.poly([(100, 21), (105, 16), (110, 8), (111, 20), (100, 22)], M_LT)
    p.line([(110, 9), (109, 20)], M_HI)
    p.line([(111, 10), (114, 23)], M_SH)
    p.line([(118, 13), (120, 23)], M_HI)
    p.line([(101, 24), (108, 21), (112, 25), (120, 22)], '#14161e')  # deep buckle crease
    # crumpled front fender & caved grille
    p.hgrad(99, 27, 117, 39, [M_MID, M_DK, M_SH], dither=False)
    p.poly([(117, 20), (124, 23), (121, 29), (124, 34), (119, 39), (115, 36), (118, 29), (115, 24)], '#2a2e38')
    p.line([(119, 23), (122, 27), (119, 33)], '#6c7484')
    # cracked hanging headlight
    p.rect(114, 26, 120, 31, '#98a6b4')
    p.rect(115, 27, 118, 29, '#e8f4ff')
    p.line([(115, 27), (119, 30)], '#2a303c')
    # bent chrome bumper + dangling under-guard
    p.poly([(108, 39), (120, 38), (125, 41), (124, 44), (118, 42), (112, 44), (108, 42)], '#aeb8c6')
    p.line([(108, 39), (120, 38), (125, 41)], '#eef4ff')
    p.poly([(119, 43), (123, 44), (122, 50), (119, 49)], '#58606e')

    # rocker panel + wheel wells
    p.rect(4, 43, 108, 45, '#181a22')
    for cx in (22, 94):
        p.ell([cx - 10, 34, cx + 10, 50], '#12141c')
        p.shaded_wheel(cx, 44, r=9)

    p.outline(K)
    p.save('jeff_truck.png')


# ================================================================ 3. JEFF'S DAUGHTER (16-bit)
def make_daughter():
    W, H = 36, 36
    frames = []
    for f in range(2):
        p = Canvas16(W, H)
        # Soft flowing brown ponytail to the left/back (richer, slightly darker brown)
        py = 1 if f else 0
        p.ell([6, 13 + py, 14, 19 + py], '#6e4222')
        p.ell([4, 16 + py, 11, 22 + py], '#8a5630')
        p.ell([5, 15 + py, 10, 19 + py], '#a8703e')
        p.rect(12, 13, 14, 15, '#ff6898')       # pink hair tie!
        # head hair crown
        p.ell([13, 9, 25, 19], '#6e4222')
        p.ell([14, 9, 24, 15], '#96603a')
        p.line([(16, 10), (22, 10)], '#c08a52')
        # clean 2-eye smiling face (NO nose pixel between eyes!)
        draw_face_16(p, 14, 13, 10, 9, skin=('#fce0c2', '#f2c49c', '#d29a72'),
                     eye='#1c2c44', smile=True, cheek='#f28c98', facing='front')
        # neck + pink sleeveless top with shading folds
        p.rect(18, 22, 20, 24, '#e0ac84')
        p.hgrad(13, 24, 25, 34, ['#f8a8c8', '#ec86b0', '#d06694'], dither=False)
        p.line([(15, 24), (15, 33)], '#ffc4dc')  # strap highlight
        p.line([(23, 24), (23, 33)], '#c05684')  # right fold
        # waving arm (left side, clearly connected to shoulder)
        if f == 0:
            p.line([(13, 26), (9, 22), (8, 17)], '#f2c49c', 3)
            p.ell([6, 15, 10, 19], '#fce0c2')    # raised hand
        else:
            p.line([(13, 26), (8, 24), (5, 20)], '#f2c49c', 3)
            p.ell([3, 18, 7, 22], '#fce0c2')     # waved outward
        p.outline('#241614')
        frames.append(p.im)
    save_sheet(frames, 'jeff_daughter.png')


# ================================================================ 4. JEFF ON ROLLERBLADES (16-bit)
def make_blade():
    W, H = 44, 48
    frames = []
    # 0 = stride A, 1 = stride B, 2 = airborne jump (knees tucked!)
    for f in range(3):
        p = Canvas16(W, H)
        bob = 0 if f != 1 else 1
        hy = 4 + bob - (2 if f == 2 else 0)
        hx = 16

        # ---- Backwards camo baseball cap (brim sticking out to the LEFT!)
        p.rect(6, hy + 4, hx + 2, hy + 7, '#343c24')   # backwards brim
        p.line([(7, hy + 4), (hx + 1, hy + 4)], '#5c6840')
        p.ell([hx - 1, hy, hx + 12, hy + 8], '#465230')
        # camo patches
        for cx, cy, col in ((hx + 1, hy + 2, '#6a7848'), (hx + 5, hy + 1, '#2c341e'),
                            (hx + 8, hy + 3, '#726042'), (hx + 3, hy + 4, '#2c341e'), (hx + 7, hy + 1, '#6a7848')):
            p.rect(cx, cy, cx + 2, cy + 1, col)
        # cap strap on front/side
        p.rect(hx + 2, hy + 5, hx + 9, hy + 6, '#262e1a')

        # ---- Face & full brown beard (matches images/Jeff.png)
        draw_face_16(p, hx, hy + 6, 11, 9, skin=('#ecc096', '#dca072', '#b87a52'),
                     eye='#1c120c', smile=False, cheek=None, facing='right')
        # full trimmed brown beard + mustache
        p.poly([(hx, hy + 10), (hx + 3, hy + 13), (hx + 11, hy + 13), (hx + 11, hy + 16), (hx + 2, hy + 16), (hx, hy + 13)], '#4a3222')
        p.line([(hx + 2, hy + 15), (hx + 10, hy + 15)], '#342014')
        p.line([(hx + 4, hy + 13), (hx + 9, hy + 13)], '#644630')
        p.px(hx + 8, hy + 14, '#c47a66')         # mouth peek

        # ---- Black t-shirt + gold chain
        ty = hy + 16
        p.poly([(hx - 3, ty), (hx + 12, ty), (hx + 11, ty + 12), (hx - 3, ty + 12)], '#22242c')
        p.poly([(hx - 2, ty + 1), (hx + 8, ty + 1), (hx + 7, ty + 10), (hx - 2, ty + 10)], '#343844')
        p.line([(hx, ty + 3), (hx + 2, ty + 9)], '#464c5c')   # shirt fold highlight
        # gold chain necklace
        p.line([(hx + 2, ty + 1), (hx + 5, ty + 4), (hx + 9, ty + 1)], '#f4cc44')
        p.px(hx + 5, ty + 5, '#fff098')

        # ---- Swinging arms (no gloves!)
        if f == 0:
            p.line([(hx - 2, ty + 3), (hx - 7, ty + 7), (hx - 5, ty + 11)], '#343844', 3)
            p.ell([hx - 7, ty + 10, hx - 3, ty + 13], '#dca072')
            p.line([(hx + 10, ty + 3), (hx + 16, ty + 6), (hx + 19, ty + 3)], '#dca072', 3)
            p.rect(hx + 9, ty + 1, hx + 14, ty + 5, '#282c36')   # sleeve
        elif f == 1:
            p.line([(hx - 2, ty + 3), (hx - 5, ty + 8), (hx - 1, ty + 10)], '#dca072', 3)
            p.rect(hx - 4, ty + 1, hx, ty + 5, '#282c36')
            p.line([(hx + 10, ty + 3), (hx + 14, ty + 8), (hx + 17, ty + 6)], '#dca072', 3)
            p.rect(hx + 9, ty + 1, hx + 13, ty + 5, '#282c36')
        else:  # jump: arms out for balance!
            p.line([(hx - 2, ty + 2), (hx - 9, ty - 1), (hx - 12, ty - 3)], '#dca072', 3)
            p.rect(hx - 5, ty, hx - 1, ty + 4, '#282c36')
            p.line([(hx + 10, ty + 2), (hx + 17, ty - 1), (hx + 21, ty - 3)], '#dca072', 3)
            p.rect(hx + 9, ty, hx + 14, ty + 4, '#282c36')

        # ---- Baggy blue jeans + inline skates
        ly = ty + 12
        def draw_skate(sx, sy):
            p.rect(sx - 3, sy, sx + 7, sy + 3, '#242834')       # boot
            p.rect(sx - 2, sy, sx + 5, sy + 1, '#4c5468')       # boot highlight
            p.rect(sx - 2, sy + 3, sx + 7, sy + 4, '#8c96a8')   # aluminum frame
            for wx in (sx - 1, sx + 2, sx + 5):
                p.rect(wx, sy + 4, wx + 1, sy + 5, '#ff9a2a')   # inline wheels

        if f == 0:
            # back leg pushing left, front leg striding right
            p.poly([(hx - 3, ly), (hx + 4, ly), (hx - 2, ly + 10), (hx - 8, ly + 10)], '#2a4680')
            p.poly([(hx + 2, ly), (hx + 11, ly), (hx + 14, ly + 10), (hx + 7, ly + 10)], '#3c62ae')
            p.line([(hx + 5, ly + 2), (hx + 9, ly + 9)], '#5a84d4')  # jean fold highlight
            p.line([(hx - 4, ly + 2), (hx - 6, ly + 8)], '#1e3462')
            draw_skate(hx - 7, ly + 10)
            draw_skate(hx + 9, ly + 10)
        elif f == 1:
            p.poly([(hx - 2, ly), (hx + 5, ly), (hx + 2, ly + 10), (hx - 4, ly + 10)], '#2a4680')
            p.poly([(hx + 3, ly), (hx + 11, ly), (hx + 10, ly + 10), (hx + 4, ly + 10)], '#3c62ae')
            p.line([(hx + 6, ly + 2), (hx + 7, ly + 9)], '#5a84d4')
            draw_skate(hx - 3, ly + 10)
            draw_skate(hx + 6, ly + 10)
        else:  # airborne jump: knees tucked up!
            p.poly([(hx - 3, ly), (hx + 5, ly), (hx, ly + 6), (hx - 6, ly + 6)], '#2a4680')
            p.poly([(hx + 3, ly), (hx + 11, ly), (hx + 15, ly + 6), (hx + 8, ly + 6)], '#3c62ae')
            p.line([(hx + 6, ly + 1), (hx + 11, ly + 5)], '#5a84d4')
            draw_skate(hx - 5, ly + 6)
            draw_skate(hx + 10, ly + 6)

        p.outline('#14101c')
        frames.append(p.im)
    save_sheet(frames, 'jeff_blade.png')


# ================================================================ 5. JEREMY PULLING (16-bit)
def make_jeremy():
    W, H = 48, 52
    frames = []
    # 3 heavy-straining walk frames leaning hard forward
    poses = [
        (4, (13, 46, 28, 44), (30, 26)),
        (5, (18, 45, 24, 46), (31, 27)),
        (3, (10, 45, 31, 46), (29, 25)),
    ]
    for lean, (lx1, ly1, lx2, ly2), (hx_arm, hy_arm) in poses:
        p = Canvas16(W, H)
        hx = 18 + lean
        hy = 4 + (1 if lean == 5 else 0)
        # baldish head + full dark brown beard + sunglasses/eyes (from images/Jeremy.png)
        draw_face_16(p, hx, hy, 12, 11, skin=('#f4c2a2', '#e0a27e', '#b87a58'),
                     eye='#1c1410', smile=False, cheek='#d88278', facing='right')
        # shiny bald crown highlight
        p.line([(hx + 3, hy + 1), (hx + 8, hy + 1)], '#ffe0c8')
        # side stubble / hair
        p.rect(hx, hy + 3, hx + 2, hy + 7, '#583e2c')
        # thick dark beard
        p.poly([(hx, hy + 6), (hx + 4, hy + 9), (hx + 12, hy + 8), (hx + 12, hy + 12), (hx + 3, hy + 13), (hx, hy + 10)], '#3a2418')
        p.line([(hx + 3, hy + 11), (hx + 10, hy + 11)], '#563826')
        # sturdy winter jacket leaning forward
        sx = hx + 2
        p.poly([(sx - 9, hy + 12), (sx + 9, hy + 12), (sx + 5 - lean, hy + 29), (sx - 11 - lean, hy + 29)], '#242834')
        p.poly([(sx - 7, hy + 13), (sx + 6, hy + 13), (sx + 2 - lean, hy + 27), (sx - 8 - lean, hy + 27)], '#343a4c')
        p.line([(sx - 2, hy + 14), (sx - 4 - lean // 2, hy + 26)], '#485066')
        # taut tow rope across shoulder & hands gripping it
        p.line([(sx + 4, hy + 13), (sx - 3, hy + 22), (1, hy + 31)], '#b48044', 3)
        p.line([(sx + 4, hy + 12), (sx - 3, hy + 21), (1, hy + 30)], '#dcb06c', 1)
        # gripping hands
        p.ell([hx_arm - 2, hy_arm - 2, hx_arm + 3, hy_arm + 2], '#e0a27e')
        p.ell([hx_arm - 15, hy_arm + 1, hx_arm - 10, hy_arm + 5], '#e0a27e')
        # heavy shaded jeans + winter boots
        p.poly([(sx - 9 - lean, hy + 29), (sx - 2 - lean, hy + 29), (lx1 + 3, ly1), (lx1 - 3, ly1)], '#263a62')
        p.poly([(sx - 2 - lean, hy + 29), (sx + 5 - lean, hy + 29), (lx2 + 3, ly2), (lx2 - 3, ly2)], '#36548a')
        p.line([(sx + 1 - lean, hy + 31), (lx2, ly2 - 2)], '#5276b8')
        # boots
        for bx, by in ((lx1, ly1), (lx2, ly2)):
            p.rect(bx - 4, by, bx + 5, by + 3, '#4c3220')
            p.rect(bx - 3, by, bx + 3, by + 1, '#745034')
            p.line([(bx - 4, by + 3), (bx + 5, by + 3)], '#181414')
        p.outline('#14101c')
        frames.append(p.im)
    save_sheet(frames, 'jeremy_pull.png')


# ================================================================ 6. JEREMY'S PLOW TRUCK (16-bit)
def draw_girl_16(p, x, y, skin, hair, top, wave):
    # hair back
    p.ell([x - 1, y, x + 10, y + 11], hair[0])
    p.ell([x, y, x + 9, y + 6], hair[1])
    p.line([(x + 2, y + 1), (x + 7, y + 1)], hair[2])
    draw_face_16(p, x + 1, y + 3, 7, 7, skin=skin, eye='#1a1414', smile=True, cheek='#e88088', facing='front')
    # jacket / sweater
    p.hgrad(x, y + 11, x + 9, y + 20, top, dither=False)
    if wave:
        p.line([(x + 10, y + 12), (x + 12, y + 6)], skin[1], 2)
        p.px(x + 12, y + 5, skin[0])
    else:
        p.line([(x + 10, y + 13), (x + 11, y + 16)], skin[1], 2)


def make_plow_truck():
    W, H = 142, 60
    frames = []
    for f in range(2):
        p = Canvas16(W, H)
        R_HI, R_LT, R_MID, R_DK, R_SH = '#f05a5a', '#d0343a', '#a82028', '#78141c', '#4c0c12'
        # 3 girls in the truck bed (2 light-tan/Indian-complexion with dark hair, 1 light-skinned)
        gy = 9
        draw_girl_16(p, 11, gy + (1 if f else 0), ('#d89c6c', '#c28454', '#98603a'),
                     ('#1a1414', '#2e221c', '#4c3a30'), ['#f8d448', '#dcac24', '#b48214'], f == 0)
        draw_girl_16(p, 25, gy, ('#d89c6c', '#c28454', '#98603a'),
                     ('#1a1414', '#2e221c', '#4c3a30'), ['#4cc0f0', '#2e92c8', '#1e6896'], f == 1)
        draw_girl_16(p, 39, gy + (1 if f else 0), ('#fce0c2', '#f0c29a', '#cc9670'),
                     ('#7a4e2a', '#a47042', '#c89460'), ['#f46ca0', '#d0467a', '#a02c58'], True)
        # tow hitch on rear
        p.rect(1, 38, 6, 41, '#8c94a4'); p.px(2, 38, '#dce4f0')
        # truck bed
        p.hgrad(5, 27, 58, 49, [R_LT, R_MID, R_DK, R_SH], dither=True)
        p.rect(5, 27, 58, 28, R_HI)
        p.rect(5, 39, 58, 40, R_HI)
        for rx in range(13, 55, 9):
            p.line([(rx, 31), (rx, 46)], R_SH); p.line([(rx + 1, 31), (rx + 1, 46)], R_LT)
        # cab
        p.poly([(58, 49), (58, 13), (64, 7), (90, 7), (98, 23), (102, 24), (102, 49)], R_MID)
        p.hgrad(59, 24, 101, 49, [R_LT, R_MID, R_DK, R_SH], dither=True)
        p.rect(60, 39, 100, 40, R_HI)
        p.rect(63, 6, 90, 8, '#eef4ff')
        p.poly([(62, 11), (88, 11), (94, 22), (62, 22)], '#7ab4dc')
        p.poly([(63, 12), (72, 12), (67, 21), (63, 21)], '#c4e8ff')
        p.rect(75, 11, 77, 22, '#1a1e28')
        p.line([(82, 24), (82, 48)], R_SH)
        p.rect(84, 28, 90, 30, '#dce4f0')
        # hood + chrome grille + headlight
        p.hgrad(102, 24, 120, 42, [R_LT, R_MID, R_DK], dither=True)
        p.line([(102, 24), (120, 24)], R_HI)
        p.rect(105, 22, 111, 24, '#242834')    # steam vent
        p.rect(116, 26, 120, 40, '#aeb8c6')    # chrome grille
        for gy2 in (28, 32, 36):
            p.line([(116, gy2), (120, gy2)], '#4a5260')
        p.rect(114, 27, 118, 31, '#fff6b0')    # warm headlight
        # 16-bit heavy yellow/steel snow-plow blade!
        p.poly([(114, 27), (122, 29), (138, 34), (140, 50), (120, 53), (114, 46)], '#e8b61e')
        p.poly([(118, 31), (135, 36), (136, 44), (120, 47)], '#ffda48')
        p.line([(120, 30), (137, 35)], '#fff4a0')     # specular top edge
        p.line([(127, 32), (128, 49)], '#b88610')     # rib
        p.poly([(120, 48), (139, 46), (140, 50), (120, 53)], '#bcc4d2')  # steel scraper blade
        p.line([(120, 52), (140, 50)], '#eef4ff')
        p.rect(110, 39, 117, 43, '#3c424e')           # hydraulic mount
        p.rect(5, 48, 114, 50, '#2c080c')
        for cx in (22, 94):
            p.ell([cx - 10, 39, cx + 10, 55], '#12141c')
            p.shaded_wheel(cx, 49, r=9)
        p.outline('#14101c')
        frames.append(p.im)
    save_sheet(frames, 'jeremy_plow_truck.png')


# ================================================================ 7. ERIC ON MOUNTAIN BIKE (16-bit)
def make_eric_bike():
    W, H = 64, 50
    frames = []
    for f in range(2):
        p = Canvas16(W, H)
        # Spoked mountain bike wheels (16-bit knobby tires!)
        for cx in (12, 51):
            p.ell([cx - 10, 29, cx + 10, 49], '#161820')
            p.ell([cx - 9, 30, cx + 9, 48], '#2e3440')
            p.ell([cx - 7, 32, cx + 7, 46], '#00000000')  # clear interior? Use alpha!
            # draw spokes directly
            for ang_i in range(4):
                ang = ang_i * math.pi / 4 + (0.4 if f else 0.0)
                dx, dy = int(round(math.cos(ang) * 7)), int(round(math.sin(ang) * 7))
                p.line([(cx - dx, 39 - dy), (cx + dx, 39 + dy)], '#9aa4b4')
            p.ell([cx - 2, 37, cx + 2, 41], '#dce4f0')
            p.px(cx, 39, '#4a5260')
            # outer knobby tire ring
            p.d.ellipse([cx - 10, 29, cx + 10, 49], outline=rgba('#161820'), width=2)
            p.d.ellipse([cx - 8, 31, cx + 8, 47], outline=rgba('#505868'), width=1)
        # Metallic emerald mountain bike frame
        p.line([(12, 39), (28, 39)], '#207838', 3); p.line([(12, 38), (28, 38)], '#4cd06a', 1)
        p.line([(28, 39), (23, 24)], '#248c40', 3); p.line([(28, 39), (42, 23)], '#2ca84c', 3)
        p.line([(23, 24), (42, 23)], '#4cd06a', 2)
        p.line([(42, 23), (51, 39)], '#289844', 3); p.line([(43, 24), (51, 38)], '#6ae484', 1)
        p.line([(23, 24), (21, 19)], '#4a5260', 2)     # seat post
        p.rect(16, 18, 25, 20, '#1e222c')              # saddle
        p.line([(42, 23), (45, 17)], '#aeb8c6', 2)     # stem
        p.line([(42, 16), (48, 17)], '#1e222c', 2)     # handlebar
        # bright chrome headlight
        p.rect(46, 18, 50, 21, '#68707e')
        p.rect(49, 18, 51, 21, '#fff8c0')
        # Pedaling legs (jeans + sneakers)
        if f == 0:
            p.line([(25, 26), (32, 33), (31, 42)], '#2e4a7c', 4)
            p.line([(25, 26), (20, 32), (24, 35)], '#1f345a', 4)
            p.rect(29, 41, 34, 43, '#262a34'); p.px(33, 42, '#eef4ff')
        else:
            p.line([(25, 26), (30, 30), (33, 35)], '#2e4a7c', 4)
            p.line([(25, 26), (21, 34), (23, 42)], '#1f345a', 4)
            p.rect(31, 34, 36, 36, '#262a34'); p.px(35, 35, '#eef4ff')
        # Eric's light gray fleece jacket with black shoulders (from images/Eric.png!)
        p.poly([(19, 26), (25, 13), (35, 12), (37, 18), (31, 27)], '#d4d8e0')
        p.poly([(25, 13), (35, 12), (36, 16), (26, 17)], '#222630')   # black shoulder yoke
        p.line([(29, 15), (26, 26)], '#1a1e28')                       # zipper
        p.line([(23, 20), (28, 20)], '#eef2fa')                       # fleece highlight
        # arm reaching forward to handlebar
        p.line([(33, 16), (43, 17)], '#d4d8e0', 3)
        p.ell([43, 15, 46, 18], '#e4ae88')
        # Eric's head: dark cap with forward brim + salt-and-pepper beard
        p.ell([27, 4, 38, 14], '#e4ae88')
        p.rect(27, 3, 37, 7, '#222836'); p.line([(29, 4), (35, 4)], '#444e64')
        p.rect(35, 6, 42, 8, '#1a202c')                               # cap brim
        p.px(35, 9, '#1a1410')                                        # eye
        p.poly([(28, 10), (38, 10), (39, 14), (30, 15), (27, 12)], '#b8b6b0')  # graying beard
        p.line([(30, 12), (37, 12)], '#8a8884')
        p.outline('#14101c')
        frames.append(p.im)
    save_sheet(frames, 'eric_bike.png')


# ================================================================ 8. ERIC'S KIDS, 5YO BOY & 2 DOODLES (16-bit)
def make_kid_16(w, h, hair, top, pants, style, f):
    """Well-proportioned 16-bit running kid sprite."""
    p = Canvas16(w, h)
    cx = w // 2
    bob = 1 if f else 0
    hy = 2 + bob
    # hair behind
    if style == 'medium':
        p.ell([cx - 5, hy, cx + 5, hy + 12], hair[0])
        p.ell([cx - 4, hy, cx + 4, hy + 7], hair[1])
    elif style == 'pony':
        p.ell([cx - 8, hy + 2 + f, cx - 3, hy + 8 + f], hair[1])
        p.ell([cx - 7, hy + 3 + f, cx - 4, hy + 6 + f], hair[2])
        p.ell([cx - 4, hy, cx + 4, hy + 8], hair[0])
    else:
        p.ell([cx - 4, hy, cx + 5, hy + 7], hair[0])
        p.ell([cx - 3, hy, cx + 4, hy + 4], hair[1])
    # face
    draw_face_16(p, cx - 3, hy + 3, 8, 7, skin=('#fce0c2', '#f0c29a', '#cc9670'),
                 eye='#1a1e2e', smile=True, cheek='#f28c98', facing='right')
    # hair top highlight
    p.line([(cx - 2, hy + 1), (cx + 3, hy + 1)], hair[2])
    # torso with jacket/hoodie shading
    ty = hy + 11
    th = max(8, h - 22)
    p.hgrad(cx - 4, ty, cx + 4, ty + th, top, dither=False)
    p.line([(cx - 2, ty + 1), (cx - 2, ty + th - 1)], top[0])
    # swinging arms
    if f == 0:
        p.line([(cx - 4, ty + 2), (cx - 7, ty + 6)], top[1], 2); p.px(cx - 7, ty + 7, '#f0c29a')
        p.line([(cx + 4, ty + 2), (cx + 7, ty + 4)], top[0], 2); p.px(cx + 8, ty + 4, '#f0c29a')
    else:
        p.line([(cx - 4, ty + 2), (cx - 6, ty + 5)], top[1], 2); p.px(cx - 6, ty + 6, '#f0c29a')
        p.line([(cx + 4, ty + 2), (cx + 7, ty + 6)], top[0], 2); p.px(cx + 7, ty + 7, '#f0c29a')
    # running legs + sneakers
    ly = ty + th + 1
    foot_y = h - 3
    if f == 0:
        p.line([(cx - 2, ly), (cx - 5, foot_y)], pants[1], 3)
        p.line([(cx + 2, ly), (cx + 5, foot_y - 1)], pants[0], 3)
        p.rect(cx - 6, foot_y, cx - 2, foot_y + 1, '#f4f4f8')
        p.rect(cx + 4, foot_y - 1, cx + 8, foot_y, '#f4f4f8')
    else:
        p.line([(cx - 1, ly), (cx - 2, foot_y - 1)], pants[1], 3)
        p.line([(cx + 1, ly), (cx + 3, foot_y)], pants[0], 3)
        p.rect(cx - 3, foot_y - 1, cx + 1, foot_y, '#f4f4f8')
        p.rect(cx + 2, foot_y, cx + 6, foot_y + 1, '#f4f4f8')
    p.outline('#181422')
    return p.im


def make_doodle_16(kind, f):
    """Fluffy 16-bit bounding doodle: 'white' goldendoodle or 'tri' Bernedoodle."""
    w, h = 32, 24
    p = Canvas16(w, h)
    bob = 2 if f else 0
    if kind == 'white':
        hi, mid, sh, ear = '#ffffff', '#f0ede4', '#cfc8ba', '#dfd6c4'
        out = '#48423c'
    else:
        hi, mid, sh, ear = '#444652', '#262830', '#161820', '#b8763a'
        out = '#0c0c12'
    # fluffy tail wagging
    p.ell([1, 5 + bob, 8, 11 + bob], mid)
    p.ell([2, 6 + bob, 6, 9 + bob], hi)
    # bounding legs (draw back legs first)
    if f == 0:
        p.line([(8, 15 + bob), (4, 21)], sh, 3); p.line([(20, 15 + bob), (26, 20)], sh, 3)
        p.line([(10, 15 + bob), (7, 22)], mid, 3); p.line([(21, 15 + bob), (27, 22)], mid, 3)
    else:
        p.line([(9, 15 + bob), (12, 22)], sh, 3); p.line([(19, 15 + bob), (17, 21)], sh, 3)
        p.line([(11, 15 + bob), (14, 22)], mid, 3); p.line([(21, 15 + bob), (22, 22)], mid, 3)
    # fluffy torso
    p.ell([5, 6 + bob, 24, 17 + bob], sh)
    p.ell([6, 6 + bob, 23, 15 + bob], mid)
    p.ell([8, 7 + bob, 20, 12 + bob], hi)
    # tri-color Bernedoodle markings (white chest/paws + tan cheeks/brows)
    if kind == 'tri':
        p.ell([12, 10 + bob, 21, 17 + bob], '#f4f2ec')
        for lx in (7, 26) if f == 0 else (13, 21):
            p.rect(lx - 1, 20, lx + 2, 22, '#f4f2ec')
    # fluffy head
    p.ell([18, 2 + bob, 30, 13 + bob], mid)
    p.ell([20, 3 + bob, 28, 9 + bob], hi)
    p.ell([25, 7 + bob, 31, 12 + bob], '#f4f2ec' if kind == 'tri' else sh)  # muzzle
    p.px(30, 8 + bob, '#141214')                                           # nose
    p.px(25, 6 + bob, '#141214' if kind == 'white' else '#f8f4e8')         # eye
    if kind == 'tri':
        p.px(25, 5 + bob, '#c88442'); p.rect(22, 9 + bob, 24, 11 + bob, '#c88442')
    # floppy fluffy ear
    p.ell([17, 3 + bob, 22, 11 + bob], ear)
    p.outline(out)
    return p.im


def make_pack():
    # Layout in eric_pack.png (256x44):
    # older daughter: 2x (20x42) at x=0,20
    # 7yo daughter:   2x (18x34) at x=40,58
    # 5'5" son:       2x (22x44) at x=76,98
    # white doodle:   2x (32x24) at x=120,152
    # tri doodle:     2x (32x24) at x=184,216
    parts = [
        make_kid_16(20, 42, ('#5c3a22', '#825434', '#a8744c'), ['#f05890', '#cc366c', '#98224c'], ['#4a6298', '#304470'], 'medium', 0),
        make_kid_16(20, 42, ('#5c3a22', '#825434', '#a8744c'), ['#f05890', '#cc366c', '#98224c'], ['#4a6298', '#304470'], 'medium', 1),
        make_kid_16(18, 34, ('#986636', '#c28c52', '#e2b478'), ['#f8a4c8', '#e27aa6', '#b85480'], ['#8856b8', '#603888'], 'pony', 0),
        make_kid_16(18, 34, ('#986636', '#c28c52', '#e2b478'), ['#f8a4c8', '#e27aa6', '#b85480'], ['#8856b8', '#603888'], 'pony', 1),
        make_kid_16(22, 44, ('#3e281a', '#5e3e28', '#825a3c'), ['#48a4f0', '#2a7cc8', '#1c5896'], ['#3c404e', '#262a34'], 'boy', 0),
        make_kid_16(22, 44, ('#3e281a', '#5e3e28', '#825a3c'), ['#48a4f0', '#2a7cc8', '#1c5896'], ['#3c404e', '#262a34'], 'boy', 1),
        make_doodle_16('white', 0), make_doodle_16('white', 1),
        make_doodle_16('tri', 0), make_doodle_16('tri', 1),
    ]
    W = sum(i.width for i in parts)
    sheet = Image.new('RGBA', (W, 44), (0, 0, 0, 0))
    x = 0
    for im in parts:
        sheet.paste(im, (x, 44 - im.height))
        x += im.width
    path = os.path.normpath(os.path.join(OUT, 'eric_pack.png'))
    sheet.save(path)
    print('wrote', path, sheet.size)


def make_little_boy():
    """eric_boy.png: 2 run frames (18x30) + 1 waving/catching-breath frame = 54x30."""
    f0 = make_kid_16(18, 30, ('#744c2c', '#9a6a40', '#be8c5a'), ['#54cc6e', '#32a04a', '#227634'], ['#3c5488', '#263862'], 'boy', 0)
    f1 = make_kid_16(18, 30, ('#744c2c', '#9a6a40', '#be8c5a'), ['#54cc6e', '#32a04a', '#227634'], ['#3c5488', '#263862'], 'boy', 1)
    # frame 2: arrived & happily waving beside Eric!
    p = Canvas16(18, 30)
    p.im.alpha_composite(f0)
    p.line([(12, 14), (15, 9)], '#54cc6e', 2); p.ell([14, 7, 17, 10], '#fce0c2')
    p.outline('#181422')
    save_sheet([f0, f1, p.im], 'eric_boy.png')


# ================================================================ 9. KEVIN'S TRUCK + BLONDE GIRLS + SOCCER BALLS (16-bit)
def draw_blonde_16(p, x, y, small, f):
    stream = 12 if small else 16
    # multi-tone golden hair streaming back in the wind
    for i in range(stream):
        wave = int(round(math.sin((i * 0.65) + f * 2.2) * 1.6))
        yy = y + 2 + wave
        thick = 3 if small else 4
        p.rect(x - i, yy, x - i, yy + thick, '#e8bc3c' if (i + f) % 2 == 0 else '#ffdf6c')
        p.px(x - i, yy, '#fff6b0')
        p.px(x - i, yy + thick, '#c49222')
    hw = 8 if small else 9
    p.ell([x - 1, y, x + hw, y + 9], '#e8bc3c')
    p.line([(x + 1, y + 1), (x + hw - 2, y + 1)], '#fff6b0')
    draw_face_16(p, x + 1, y + 3, hw - 1, 7, skin=('#fce0c2', '#f2c49c', '#d29a72'),
                 eye='#1c2840', smile=True, cheek='#f48c98', facing='right')
    top = ['#f46ca0', '#d0467a', '#a02c58'] if small else ['#9a6cf0', '#7448c4', '#522e96']
    p.hgrad(x, y + 11, x + hw - 1, y + 20, top, dither=False)


def make_kevin_truck():
    W, H = 136, 60
    frames = []
    for f in range(2):
        p = Canvas16(W, H)
        B_HI, B_LT, B_MID, B_DK, B_SH = '#6694e0', '#426ec0', '#2a4e98', '#1c346c', '#122248'
        # bed
        p.hgrad(5, 27, 58, 49, [B_LT, B_MID, B_DK, B_SH], dither=True)
        p.rect(5, 27, 58, 28, B_HI)
        p.rect(5, 39, 58, 40, B_HI)
        for rx in range(13, 55, 9):
            p.line([(rx, 31), (rx, 46)], B_SH); p.line([(rx + 1, 31), (rx + 1, 46)], B_LT)
        # pile of soccer balls peeking over the bed rail!
        for bx, by in ((9, 21), (17, 22), (13, 18)):
            p.ell([bx, by, bx + 7, by + 7], '#f4f6fc', '#161820')
            p.px(bx + 3, by + 3, '#161820'); p.px(bx + 4, by + 3, '#161820')
            p.px(bx + 2, by + 5, '#161820'); p.px(bx + 5, by + 2, '#161820')
        # cab
        p.poly([(58, 49), (58, 13), (64, 7), (90, 7), (98, 23), (102, 24), (102, 49)], B_MID)
        p.hgrad(59, 24, 101, 49, [B_LT, B_MID, B_DK, B_SH], dither=True)
        p.rect(60, 39, 100, 40, B_HI)
        p.rect(63, 6, 90, 8, '#eef4ff')
        p.poly([(62, 11), (88, 11), (94, 22), (62, 22)], '#a4d4f4')
        # Kevin driving in the cab (bald crown, glasses, light beard, stressed!)
        p.ell([70, 10, 81, 21], '#ecc09e')
        # thin short blonde hair across crown and back/side
        p.line([(71, 10), (79, 10)], '#d8b664')
        p.line([(70, 11), (74, 11)], '#c8a252'); p.px(76, 11, '#d8b664'); p.px(79, 11, '#c8a252')
        p.rect(70, 12, 71, 15, '#c8a252')
        p.px(75, 15, '#1c1820'); p.px(79, 15, '#1c1820')  # two clean eyes
        p.rect(73, 18, 80, 21, '#987a60')             # short beard
        p.rect(76, 17, 78, 18, '#5a2c24')             # stressed open mouth
        p.rect(68, 21, 84, 23, '#3c4250')             # shirt
        p.line([(83, 19), (87, 22)], '#20242c', 2)    # steering wheel
        p.rect(62, 11, 63, 22, '#1a1e28')
        p.line([(82, 24), (82, 48)], B_SH)
        p.rect(84, 26, 90, 28, '#dce4f0')
        # Winged (JW) circular logo on Kevin's cab door!
        lx, ly = 75, 36
        p.ell([lx - 9, ly - 9, lx + 9, ly + 9], '#0a0c12', '#ffffff')
        # left & right swept wings
        p.line([(lx - 7, ly - 2), (lx - 4, ly - 1)], '#ffffff')
        p.line([(lx - 7, ly), (lx - 4, ly)], '#ffffff')
        p.line([(lx - 6, ly + 2), (lx - 4, ly + 1)], '#ffffff')
        p.line([(lx + 4, ly - 1), (lx + 7, ly - 2)], '#ffffff')
        p.line([(lx + 4, ly), (lx + 7, ly)], '#ffffff')
        p.line([(lx + 4, ly + 1), (lx + 6, ly + 2)], '#ffffff')
        # crisp miniature 'JW' in center
        # J
        p.line([(lx - 2, ly - 2), (lx - 2, ly + 2)], '#ffffff')
        p.px(lx - 3, ly + 2, '#ffffff')
        # W
        p.line([(lx, ly - 2), (lx, ly + 2)], '#ffffff')
        p.px(lx + 1, ly + 1, '#ffffff')
        p.line([(lx + 2, ly - 2), (lx + 2, ly + 2)], '#ffffff')
        p.line([(lx, ly + 2), (lx + 2, ly + 2)], '#ffffff')
        # hood + chrome grille + bright headlight + chrome bumper
        p.hgrad(102, 24, 126, 42, [B_LT, B_MID, B_DK, B_SH], dither=True)
        p.line([(102, 24), (126, 24)], B_HI)
        p.rect(126, 25, 131, 41, '#aeb8c6')
        for gy2 in (28, 32, 36):
            p.line([(126, gy2), (131, gy2)], '#444c5a')
        p.rect(121, 26, 126, 31, '#fff8b8')
        p.rect(122, 41, 133, 45, '#c4cedc'); p.line([(122, 41), (133, 41)], '#ffffff')
        p.rect(5, 48, 124, 50, '#0e1830')
        for cx in (22, 106):
            p.ell([cx - 10, 39, cx + 10, 55], '#12141c')
            p.shaded_wheel(cx, 49, r=9)
        p.outline('#12121e')
        frames.append(p.im)
    save_sheet(frames, 'kevin_truck.png')


def make_kevin_girls():
    # Same 136x60 frames and positions as kevin_truck, so the girls line up with the bed.
    W, H = 136, 60
    frames = []
    for f in range(2):
        p = Canvas16(W, H)
        # 25yo & 7yo blonde girls in the bed with flowing hair
        draw_blonde_16(p, 26, 7 + f, False, f)
        draw_blonde_16(p, 44, 13, True, 1 - f)
        p.outline('#12121e')
        frames.append(p.im)
    save_sheet(frames, 'kevin_girls.png')


def make_soccer_ball():
    """10x10 16-bit soccer ball, 2 rotation frames."""
    frames = []
    for f in range(2):
        p = Canvas16(10, 10)
        p.ell([1, 1, 8, 8], '#d4dce8')
        p.ell([1, 1, 7, 7], '#ffffff')
        # pentagon patches
        patches = [(4, 4), (2, 2), (7, 2), (2, 7), (7, 6)] if f == 0 else [(5, 4), (3, 1), (8, 4), (3, 7), (6, 8)]
        for bx, by in patches:
            p.rect(bx, by, min(8, bx + 1), min(8, by + 1), '#1c202a')
        p.outline('#101218')
        frames.append(p.im)
    save_sheet(frames, 'soccer_ball.png')


if __name__ == '__main__':
    make_house()
    make_truck()
    make_daughter()
    make_blade()
    make_jeremy()
    make_plow_truck()
    make_eric_bike()
    make_pack()
    make_little_boy()
    make_kevin_truck()
    make_kevin_girls()
    make_soccer_ball()
