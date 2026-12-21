#!/usr/bin/env python3
"""Pixel-art assets for the Punch-Out-style travel cutscenes (see js/travel_cutscene.js).

  assets/sprites/judy_house.png     Judy's house (41) on Christmas Eve, night
  assets/sprites/jeff_daughter.png  Jeff's daughter, 2 frames: 0 = waving (arm up), 1 = waving (arm out)
  assets/sprites/jeff_truck.png     Jeff's pickup with the smashed front, side view, facing right
  assets/sprites/jeff_blade.png     Jeff on rollerblades, 3 frames: stride A, stride B, jump

Run from the repo root:  python3 tools/make_cutscene_assets.py
Sprites drawn from ASCII art use one character per pixel; the palette is listed next to each drawing.
"""
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sprites')


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def from_ascii(rows, pal):
    w = max(len(r) for r in rows)
    im = Image.new('RGBA', (w, len(rows)), (0, 0, 0, 0))
    px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.' and ch in pal:
                px[x, y] = rgb(pal[ch])
    return im


class Pen:
    """Tiny drawing helper on top of PIL, with colours given as hex strings."""

    def __init__(self, w, h):
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def rect(self, x0, y0, x1, y1, col):
        self.d.rectangle([x0, y0, x1, y1], fill=rgb(col))

    def poly(self, pts, col):
        self.d.polygon(pts, fill=rgb(col))

    def line(self, pts, col, w=1):
        self.d.line(pts, fill=rgb(col), width=w)

    def ell(self, box, col, outline=None):
        self.d.ellipse(box, fill=rgb(col) if col else None, outline=rgb(outline) if outline else None)

    def px(self, x, y, col):
        if 0 <= x < self.im.width and 0 <= y < self.im.height:
            self.im.putpixel((x, y), rgb(col))

    def save(self, name):
        path = os.path.normpath(os.path.join(OUT, name))
        self.im.save(path)
        print('wrote', path, self.im.size)


# ---------------------------------------------------------------- Judy's house
def make_house():
    W, H = 236, 168
    p = Pen(W, H)
    K = '#15121c'          # outlines
    SIDE, SIDE_SH, SIDE_LINE = '#f1e5ad', '#d8c88a', '#d3c184'
    ROOF, ROOF_DK, ROOF_LT = '#868c96', '#676d78', '#9aa0aa'
    SNOW, SNOW_SH = '#f3f7ff', '#c6d4ea'
    WIN, WIN_HI = '#ffd45e', '#fff4b8'
    FRAME = '#fbfbf4'
    SHUT, SHUT_LT = '#1c1c24', '#34343e'

    # ---- driveway (left), from the garage down to the street
    p.poly([(0, 118), (40, 118), (50, 150), (0, 152)], '#8e8e98')
    p.poly([(0, 118), (40, 118), (41, 121), (0, 121)], '#76767f')
    for y in (130, 141):
        p.line([(0, y), (44 + (y - 118) // 4, y)], '#7c7c86')
    for x, y in ((8, 126), (26, 135), (14, 146), (34, 144)):
        p.rect(x, y, x + 4, y + 1, SNOW)

    # ---- garage (attached, left)
    p.poly([(0, 86), (22, 64), (50, 64), (50, 122), (0, 122)], SIDE)
    p.poly([(0, 86), (22, 64), (50, 64), (46, 70), (20, 70), (0, 90)], ROOF)
    p.poly([(0, 86), (22, 64), (26, 64), (2, 87)], SNOW)       # snow on the left slope
    p.rect(20, 63, 50, 65, SNOW)
    p.rect(0, 90, 50, 91, '#4e535c')                               # garage roof edge shadow
    p.rect(6, 96, 38, 121, FRAME)                                  # garage door
    p.rect(8, 98, 36, 120, '#d9d3c0')
    for y in (102, 107, 112, 117):
        p.line([(8, y), (36, y)], '#b3ad9c')
    for x in range(8, 37, 6):
        p.px(x, 99, '#a9d8f0')
    p.rect(6, 95, 38, 95, K)
    p.line([(5, 96), (5, 121)], K); p.line([(39, 96), (39, 121)], K)

    # ---- main roof (front slope of the steep gable)
    p.poly([(41, 75), (56, 28), (228, 28), (233, 75)], ROOF)
    # shingle rows: staggered short dashes
    for i, y in enumerate(range(33, 74, 4)):
        t = (y - 28) / 47.0
        xl = int(56 - 15 * t) + 2
        xr = int(228 + 5 * t) - 2
        off = 3 if i % 2 else 0
        for x in range(xl + off, xr, 6):
            p.line([(x, y), (min(x + 3, xr), y)], ROOF_DK)
        p.line([(xl, y + 2), (xr, y + 2)], ROOF_LT if i % 3 == 0 else ROOF)
    # snow dusting on the roof: cap on the ridge and patches lower down
    p.rect(54, 27, 230, 30, SNOW)
    p.rect(54, 31, 230, 31, SNOW_SH)
    for x0, x1, y in ((70, 92, 40), (120, 134, 46), (160, 190, 38), (196, 214, 52), (84, 100, 58), (140, 160, 62)):
        p.rect(x0, y, x1, y + 1, SNOW)
        p.px(x0 - 1, y + 1, SNOW_SH); p.px(x1 + 1, y + 1, SNOW_SH)
    p.line([(41, 75), (56, 28)], K)
    p.line([(228, 28), (233, 75)], K)
    p.rect(228, 27, 230, 75, SNOW)   # snow on the right rake edge

    # satellite dish on the left roof edge
    p.ell([44, 44, 56, 58], '#d4d8de', K)
    p.ell([47, 47, 53, 55], '#aeb4bd')
    p.line([(50, 51), (58, 47)], '#3a3a44')
    p.px(58, 46, '#3a3a44')

    # tall rooftop TV antenna
    ax = 170
    p.rect(ax, 4, ax + 1, 28, '#2a2a32')
    p.line([(ax - 2, 28), (ax - 6, 34)], '#2a2a32'); p.line([(ax + 3, 28), (ax + 7, 34)], '#2a2a32')
    for i, (half, y) in enumerate(((16, 7), (13, 11), (10, 15), (7, 19))):
        p.line([(ax - half, y), (ax + half + 1, y)], '#3a3a44')
        p.px(ax - half, y - 1, SNOW); p.px(ax + half + 1, y - 1, SNOW)
    p.line([(ax + 1, 5), (ax + 12, 1)], '#3a3a44'); p.line([(ax, 5), (ax - 10, 2)], '#3a3a44')
    p.line([(ax + 1, 24), (196, 40)], '#20202a')    # guy wires
    p.line([(ax, 24), (146, 40)], '#20202a')

    # small brick chimney
    p.rect(178, 20, 186, 30, '#9e4434')
    for y in (23, 26, 29):
        p.line([(178, y), (186, y)], '#73301f')
    for x in (181, 184):
        p.px(x, 22, '#73301f'); p.px(x - 1, 25, '#73301f'); p.px(x, 28, '#73301f')
    p.rect(177, 18, 187, 20, SNOW)
    p.rect(177, 18, 187, 18, '#ffffff')

    # ---- eaves, fascia and Christmas lights
    p.rect(40, 74, 234, 78, FRAME)
    p.rect(40, 78, 234, 79, '#b9b4a2')
    p.rect(40, 74, 234, 74, SNOW)
    lights = ['#ff3b3b', '#3fe05a', '#ffd23f', '#4da6ff', '#ff7ad9']
    for i, x in enumerate(range(44, 232, 6)):
        col = lights[i % len(lights)]
        p.px(x, 80, '#202020')
        p.rect(x - 1, 81, x + 1, 83, col)
        p.px(x, 82, '#ffffff')

    # ---- walls: pale yellow clapboard
    p.rect(44, 80, 230, 136, SIDE)
    for y in range(84, 136, 4):
        p.line([(45, y), (229, y)], SIDE_LINE)
    p.rect(226, 80, 230, 136, SIDE_SH)      # right corner board
    p.rect(44, 80, 46, 136, SIDE_SH)
    p.rect(44, 136, 230, 138, '#8a8a80')    # foundation
    p.rect(40, 79, 40, 136, K)

    def shutters(x0, x1, y0, y1):
        for sx in (x0, x1):
            p.rect(sx, y0, sx + 6, y1, SHUT)
            for y in range(y0 + 2, y1 - 1, 3):
                p.line([(sx + 1, y), (sx + 5, y)], SHUT_LT)
            p.line([(sx, y0), (sx, y1)], K); p.line([(sx + 6, y0), (sx + 6, y1)], K)

    def glow_window(x0, y0, x1, y1, cols, rows):
        p.rect(x0, y0, x1, y1, FRAME)
        p.rect(x0 + 2, y0 + 2, x1 - 2, y1 - 2, WIN)
        p.rect(x0 + 3, y0 + 3, x0 + 4, y0 + 4, WIN_HI)
        w = (x1 - 2) - (x0 + 2)
        for i in range(1, cols):
            x = x0 + 2 + w * i // cols
            p.line([(x, y0 + 2), (x, y1 - 2)], FRAME)
        h = (y1 - 2) - (y0 + 2)
        for j in range(1, rows):
            y = y0 + 2 + h * j // rows
            p.line([(x0 + 2, y), (x1 - 2, y)], FRAME)
        p.d.rectangle([x0, y0, x1, y1], outline=rgb('#8c8676'))

    # bay window (left): three faces, black shutters
    shutters(50, 100, 90, 116)
    p.poly([(57, 90), (63, 86), (94, 86), (100, 90), (100, 116), (94, 119), (63, 119), (57, 116)], FRAME)
    p.poly([(58, 91), (63, 88), (63, 116), (58, 114)], WIN)           # left angled face
    p.rect(65, 89, 92, 116, WIN)                                      # front face
    p.poly([(94, 88), (99, 91), (99, 114), (94, 116)], WIN)           # right angled face
    p.rect(66, 90, 68, 92, WIN_HI)
    for x in (74, 83):
        p.line([(x, 89), (x, 116)], FRAME); p.line([(x + 1, 89), (x + 1, 116)], FRAME)
    p.line([(65, 98), (92, 98)], FRAME)
    p.line([(59, 99), (62, 99)], FRAME); p.line([(95, 99), (98, 99)], FRAME)
    p.poly([(57, 90), (63, 86), (94, 86), (100, 90)], SNOW)           # snow on the bay roof
    p.line([(63, 119), (94, 119)], '#9a9482')
    p.rect(62, 119, 65, 124, FRAME); p.rect(92, 119, 95, 124, FRAME)  # bay brackets

    # front door with scalloped-top window, "41" beside it
    p.rect(116, 87, 136, 128, FRAME)
    p.rect(118, 89, 134, 128, '#f2f2ea')
    p.rect(120, 91, 132, 106, '#3b3b46')                              # door window
    p.rect(121, 92, 131, 105, '#c9d3dc')
    for x in (122, 125, 128, 131):                                    # scalloped valance
        p.rect(x - 1, 92, x + 1, 93, '#ffffff')
    p.rect(121, 98, 131, 98, '#e8eef2')
    p.line([(120, 109), (132, 124)], '#d2d2c8'); p.line([(132, 109), (120, 124)], '#d2d2c8')
    p.rect(120, 108, 132, 108, '#d2d2c8'); p.rect(120, 125, 132, 125, '#d2d2c8')
    p.px(131, 112, '#2a2a2a')
    p.rect(116, 87, 136, 87, K)
    # house number 41
    for dx, glyph in ((0, ['#.#', '#.#', '###', '..#', '..#']), (4, ['.#.', '##.', '.#.', '.#.', '###'])):
        for gy, row in enumerate(glyph):
            for gx, ch in enumerate(row):
                if ch == '#':
                    p.px(108 + dx + gx, 92 + gy, '#1a1a22')
    # little porch light
    p.rect(113, 86, 115, 89, '#2a2a2a'); p.px(114, 88, '#fff4b8')

    # steps and wrought-iron railings
    p.rect(112, 128, 140, 130, '#bdbdb6'); p.rect(112, 130, 140, 130, '#8e8e88')
    p.rect(110, 131, 142, 133, '#c8c8c0'); p.rect(110, 133, 142, 133, '#8e8e88')
    p.rect(108, 134, 144, 136, '#d0d0c8'); p.rect(108, 136, 144, 136, '#8e8e88')
    p.rect(112, 128, 118, 128, SNOW); p.rect(134, 128, 140, 128, SNOW)
    for rx in (107, 145):
        p.line([(rx, 112), (rx, 134)], '#141418')
        p.line([(rx + (3 if rx < 120 else -3), 114), (rx + (3 if rx < 120 else -3), 134)], '#141418')
        for y in (118, 124, 130):
            p.px(rx + (1 if rx < 120 else -1), y, '#141418')
        p.px(rx, 111, '#141418')
    p.line([(107, 112), (116, 106)], '#141418'); p.line([(145, 112), (136, 106)], '#141418')

    # right window with little awning and black shutters
    shutters(150, 204, 90, 116)
    p.rect(158, 84, 202, 87, '#e8e8e0')        # awning
    p.rect(158, 87, 202, 88, '#bdbdb4')
    p.rect(158, 84, 202, 84, SNOW)
    glow_window(158, 90, 202, 117, 3, 2)
    p.rect(157, 117, 203, 118, FRAME)

    # ---- lawn with snow
    p.rect(0, 137, W - 1, 150, '#e9eef8')
    p.rect(0, 150, W - 1, 151, '#c9d4e8')
    for x, y in ((60, 142), (100, 146), (150, 141), (190, 145), (214, 140), (30, 150)):
        p.line([(x, y), (x + 5, y)], '#ffffff')
    p.poly([(0, 118), (40, 118), (50, 150), (0, 152)], '#9a9aa4')   # driveway again, on top of the lawn
    for x, y in ((8, 126), (26, 135), (14, 146), (34, 144)):
        p.rect(x, y, x + 4, y + 1, SNOW)

    # walkway from the steps to the street
    p.poly([(110, 137), (144, 137), (148, 151), (106, 151)], '#a4a4ac')
    p.line([(110, 137), (106, 151)], '#7e7e86'); p.line([(144, 137), (148, 151)], '#7e7e86')
    p.rect(112, 140, 118, 141, SNOW); p.rect(134, 146, 141, 147, SNOW)

    # ---- big dark burgundy Japanese maple (left lawn)
    lobes = [(22, 112, 20, 16), (40, 104, 18, 15), (58, 112, 17, 14), (14, 124, 14, 12),
             (34, 122, 22, 15), (56, 124, 16, 12), (26, 132, 16, 9), (48, 133, 16, 9)]
    for cx, cy, rx, ry in lobes:
        p.ell([cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1], K)
    for cx, cy, rx, ry in lobes:
        p.ell([cx - rx, cy - ry, cx + rx, cy + ry], '#5a1428')
    for cx, cy, rx, ry in ((22, 110, 15, 11), (40, 102, 13, 10), (56, 110, 12, 9), (34, 120, 16, 10)):
        p.ell([cx - rx, cy - ry, cx + rx, cy + ry], '#7a2038')
    for cx, cy, rx, ry in ((20, 107, 9, 6), (39, 99, 8, 5), (54, 107, 7, 4)):
        p.ell([cx - rx, cy - ry, cx + rx, cy + ry], '#9a2e48')
    # leafy texture
    for x, y in ((14, 116), (28, 118), (46, 112), (62, 118), (36, 128), (50, 126), (20, 128), (58, 130)):
        p.px(x, y, '#3e0c1c'); p.px(x + 2, y + 1, '#b03a56')
    # snow on top of the bush
    for x0, x1, y in ((12, 24, 99), (32, 46, 90), (52, 62, 100)):
        p.rect(x0, y, x1, y + 1, SNOW)
    p.rect(30, 138, 40, 141, '#3a2418')   # trunk

    # small planter by the steps and the stone bunny
    p.rect(150, 130, 156, 136, '#2a5aa8'); p.rect(149, 129, 157, 130, '#c0703a')
    p.ell([148, 124, 158, 131], '#2e7a32')
    p.rect(176, 130, 179, 136, '#c8c8c4'); p.rect(176, 127, 177, 130, '#c8c8c4'); p.rect(178, 127, 179, 130, '#c8c8c4')

    # ---- tall green shrub on the right
    p.poly([(206, 137), (204, 112), (208, 98), (214, 92), (220, 98), (226, 106), (228, 137)], K)
    p.poly([(207, 136), (206, 112), (209, 100), (214, 94), (219, 99), (224, 107), (226, 136)], '#2f7a2c')
    p.poly([(210, 134), (209, 112), (212, 102), (215, 98), (216, 134)], '#3f9a38')
    for x, y in ((212, 108), (218, 112), (214, 120), (220, 124), (211, 128), (217, 131)):
        p.line([(x, y), (x + 2, y - 2)], '#1d5218')
    p.rect(211, 93, 218, 94, SNOW); p.px(207, 104, SNOW)

    # foundation shadow line
    p.save('judy_house.png')


# ---------------------------------------------------------------- Jeff's daughter
# 36 x 37 frame, two frames: 0 = arm up waving, 1 = arm out waving. Same drawing, different arm.
# Small kid-sized girl (~24px tall) sitting in the truck bed: light brown ponytail,
# pink sleeveless top, big smile, waving. No ice cream.
DAUGHTER_PAL = {
    'k': '#2a1a12', 'h': '#a8743e', 'H': '#c99256', 'l': '#e0b276',
    's': '#f6d3ae', 'S': '#dba982', 'e': '#2b4a6a', 'w': '#ffffff',
    'm': '#c8323c', 'p': '#f4a0c0', 'P': '#d8789e', 'r': '#ff6f9a',
}
DAUGHTER_BODY = [
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "...............kkkkkk...............",
    ".............kkhHHHHhkk.............",
    "............khHHlllHHhhk............",
    ".....kkk....khHHHHHHHhhk............",
    "....kHHhkk..khHHHHHHHhhk............",
    "....khHHhhk.khhsssssshhk............",
    ".....khHHhk.khsssssssshk............",
    "......khhk..kssssssssssk............",
    ".......kkk..ksessssesesk............",
    "............kSssssssssSk............",
    ".............ksmmwwmmsk.............",
    ".............kSssmmmssSk............",
    "..............kksssskk..............",
    ".............kpppkSSkppk............",
    ".............kpPppppppPk............",
    ".............kpPppppppPk............",
    ".............kpppppppppk............",
    ".............kPpppppppPk............",
    ".............kkkkkkkkkkk............",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
]
# waving arms, stamped on top: frame 0 arm raised, frame 1 arm swung outward
DAUGHTER_ARM_UP = [
    "..kk..",
    ".kssk.",
    ".kssk.",
    ".ksssk",
    "..kssk",
    "..kSsk",
    "...kkk",
]
DAUGHTER_ARM_OUT = [
    "kk.......",
    "ksskkkk..",
    ".ksssssk.",
    "..kkkkkk.",
]


def make_daughter():
    return make_daughter_fixed()
    base = from_ascii(DAUGHTER_BODY, DAUGHTER_PAL)
    frames = []
    for i in range(2):
        f = base.copy()
        arm, x, y = (DAUGHTER_ARM_UP, 7, 19) if i == 0 else (DAUGHTER_ARM_OUT, 4, 25)
        for ay, row in enumerate(arm):
            for ax, ch in enumerate(row):
                if ch != '.':
                    f.putpixel((x + ax, y + ay), rgb(DAUGHTER_PAL[ch]))
        frames.append(f)
    w, h = 36, 37
    sheet = Image.new('RGBA', (w * 2, h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.paste(f, (i * w, 0))
    path = os.path.normpath(os.path.join(OUT, 'jeff_daughter.png'))
    sheet.save(path)
    print('wrote', path, sheet.size, 'frame', (w, h))


# ------------------------------------------------------------- Jeff's truck
def make_truck():
    W, H = 100, 46
    p = Pen(W, H)
    K = '#0c0c12'
    GRY, GRY_DK, GRY_LT, GRY_MID = '#4a4f5a', '#2f333c', '#6b7280', '#3c414b'

    # truck bed (left), open top
    p.rect(1, 15, 44, 36, GRY)
    p.rect(2, 17, 44, 18, GRY_LT)              # top rail highlight
    p.rect(2, 23, 44, 35, GRY_MID)
    p.rect(3, 19, 43, 22, '#1a1c22')           # inside of the bed, shadowed
    p.line([(1, 15), (1, 36)], K)
    for x in range(8, 42, 7):                  # bed panel ridges
        p.line([(x, 24), (x, 34)], GRY_DK)
    p.rect(30, 27, 37, 28, '#b8bcc4')          # bed handle
    p.line([(1, 15), (44, 15)], K)

    # cab
    p.poly([(44, 36), (44, 8), (48, 4), (70, 4), (76, 17), (80, 18), (80, 36)], GRY)
    p.line([(44, 8), (48, 4), (70, 4), (76, 17)], K)
    p.line([(44, 8), (44, 36)], K)
    p.rect(45, 5, 69, 6, '#eef3fc')            # snow on the cab roof
    p.poly([(48, 8), (68, 8), (72, 16), (48, 16)], '#9fd0ee')   # side window
    p.poly([(50, 9), (56, 9), (52, 15), (49, 15)], '#d8f0ff')
    p.rect(59, 8, 60, 16, K)                   # window pillar
    p.rect(46, 17, 74, 18, GRY_LT)
    p.rect(46, 30, 78, 35, GRY_DK)             # lower body shade
    p.rect(66, 20, 70, 21, '#c8ccd4')          # door handle
    p.line([(64, 18), (64, 35)], GRY_DK)       # door gap
    p.rect(76, 14, 79, 17, '#202028')          # mirror

    # hood: buckled up into a sharp crumpled peak, with crease lines
    p.poly([(80, 18), (84, 15), (87, 8), (90, 14), (93, 11), (96, 18), (96, 24), (80, 24)], GRY)
    p.line([(80, 18), (84, 15), (87, 8), (90, 14), (93, 11), (96, 18)], K)
    p.line([(87, 9), (86, 17)], GRY_LT)        # ridge highlight
    p.line([(88, 10), (90, 20)], GRY_DK)
    p.line([(92, 13), (94, 21)], GRY_LT)
    p.line([(81, 21), (85, 19), (86, 22)], '#15171c')
    p.line([(90, 19), (95, 22)], '#15171c')

    # smashed front: caved-in grille, broken headlight, fender pushed back
    p.poly([(96, 18), (99, 21), (97, 25), (99, 28), (96, 32), (93, 30), (95, 25), (93, 21)], GRY_DK)
    p.line([(96, 18), (99, 21), (97, 25), (99, 28), (96, 32)], K)
    p.rect(92, 23, 96, 26, '#8c98a4')          # smashed headlight
    p.px(93, 24, '#e8f0f8'); p.px(95, 25, '#3a4048')
    p.line([(92, 27), (95, 29)], '#15171c')
    p.rect(80, 24, 92, 33, GRY_MID)
    p.line([(81, 27), (90, 26)], GRY_DK)
    p.line([(82, 31), (91, 30)], GRY_DK)

    # bent bumper: twisted, one end hanging down
    p.poly([(86, 33), (95, 33), (99, 35), (98, 37), (94, 36), (90, 38), (86, 36)], '#9aa0aa')
    p.line([(86, 33), (95, 33), (99, 35)], '#d0d4dc')
    p.line([(86, 36), (90, 38), (94, 36), (98, 37)], K)
    p.poly([(95, 37), (98, 38), (97, 42), (95, 41)], '#6a707a')   # hanging piece
    p.line([(97, 42), (95, 41)], K)

    # rocker panel
    p.rect(2, 35, 86, 37, '#1e2128')

    # wheels
    for cx in (18, 76):
        p.ell([cx - 7, 29, cx + 7, 43], K)
        p.ell([cx - 6, 30, cx + 6, 42], '#1c1c22')
        p.ell([cx - 3, 33, cx + 3, 39], '#b8bcc4')
        p.ell([cx - 1, 35, cx + 1, 37], '#5a5e66')
    p.save('jeff_truck.png')


# --------------------------------------------------------- Jeff on rollerblades
# 36 x 42 frame, facing right. Frames: 0 = stride A, 1 = stride B, 2 = jump.
# Jeff (from images/Jeff.png and his portrait): backwards camo cap with the brim
# sticking out behind, short brown hair, full brown beard, black t-shirt, gold chain,
# baggy blue jeans, inline skates.
BLADE_PAL = {
    'k': '#14100e',
    'c': '#4f5a34', 'C': '#6b7444', 'd': '#333a22', 'v': '#5a4630',   # camo cap
    'h': '#4a3020', 'H': '#65442c',                                     # hair
    's': '#e0a070', 'S': '#b87850', 'e': '#201008', 'q': '#f4f4f4',     # skin, eye
    'f': '#4a3424', 'F': '#5e4430',                                     # beard
    't': '#26262c', 'T': '#3a3a44',                                     # black t-shirt
    'g': '#e8c040',                                                    # gold chain
    'a': '#e0a070',
    'j': '#3a5a9a', 'J': '#2a4276', 'L': '#5278bc',                     # baggy jeans
    'n': '#23232b', 'N': '#3c3c48', 'o': '#ff9a2a', 'w': '#f4f4f4',     # skates
}
# Head, torso and arms shared by all frames (arms drawn in, swinging).
BLADE_TOP_A = [
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    ".........kkkkkkk....................",
    ".......kkcCccvccdk..................",
    ".kkkkkkccdccCccdcdk.................",
    ".kdddddccvccdccCccdk................",
    "..kkkkkccdcCccvccddk................",
    ".......khhddddddddk.................",
    ".......khhssssssssk.................",
    ".......kHhsssqssqssk................",
    ".......kHhsssssssssk................",
    ".......kfHsssSssssssk...............",
    ".......kfffsssssssssk...............",
    ".......kffffFFFFFFffk...............",
    "........kffffFFFFffk................",
    ".........kkfffffkkk.................",
    ".........kttgttttgttk...............",
    "..kk....kttttgggggtttk....kk........",
    ".kttk..kttttttttgtttttk..kttk.......",
    ".ktttk.kTttttttttttttTk.ktttk.......",
    ".kSttk.kTttttttttttttTk.kttk........",
    "..ksskkTTttttttttttTTTkkttk.........",
    "..kssskkTTttttttttTTTkkssk..........",
    "...kSsk.kkkkkkkkkkkkk.kSsk..........",
    "....kkk.kjjjjjjjjjjjk..kkk..........",
    ".......kjjjjjjjjjjjjjk..............",
    ".......kLjjjjjjjjjjJjk..............",
]
BLADE_TOP_B = [
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    ".........kkkkkkk....................",
    ".......kkcCccvccdk..................",
    ".kkkkkkccdccCccdcdk.................",
    ".kdddddccvccdccCccdk................",
    "..kkkkkccdcCccvccddk................",
    ".......khhddddddddk.................",
    ".......khhssssssssk.................",
    ".......kHhsssqssqssk................",
    ".......kHhsssssssssk................",
    ".......kfHsssSssssssk...............",
    ".......kfffsssssssssk...............",
    ".......kffffFFFFFFffk...............",
    "........kffffFFFFffk................",
    ".........kkfffffkkk.................",
    ".........kttgttttgttk...............",
    "........kttttgggggtttk..........kk..",
    ".......kttttttttgtttttk........kttk.",
    ".......kTttttttttttttTk.......ktttk.",
    "..kkk..kTttttttttttttTk......kttk...",
    ".ktttk.kTTttttttttttTTkkkkkkkkssk...",
    "..ktttkkTTttttttttTTTkkssssssssk....",
    "...kkkk.kkkkkkkkkkkkk..kkkkkkkk.....",
    "........kjjjjjjjjjjjk...............",
    ".......kjjjjjjjjjjjjjk..............",
    ".......kLjjjjjjjjjjJjk..............",
]
BLADE_TOP_J = [
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    ".........kkkkkkk....................",
    ".......kkcCccvccdk..................",
    ".kkkkkkccdccCccdcdk.................",
    ".kdddddccvccdccCccdk................",
    "..kkkkkccdcCccvccddk................",
    ".......khhddddddddk.................",
    ".......khhssssssssk.................",
    ".......kHhsssqssqssk................",
    ".......kHhsssssssssk................",
    ".......kfHsssSssssssk...............",
    ".......kfffsssssssssk...............",
    ".......kffffFFFFFFffk...............",
    "........kffffFFFFffk................",
    ".........kkfffffkkk.................",
    "kk.......kttgttttgttk........kk.....",
    "kttk....kttttgggggtttk......kttk....",
    ".kttk..kttttttttgtttttk....kttk.....",
    ".ktttk.kTttttttttttttTk...kttk......",
    "..ktttkkTttttttttttttTk..kttk.......",
    "...kSstkTTttttttttttTTkkkkk.........",
    "....kkk.kTTttttttttTTTk.............",
    "........kkkkkkkkkkkkkkk.............",
    "........kjjjjjjjjjjjk...............",
    ".......kjjjjjjjjjjjjjk..............",
    ".......kLjjjjjjjjjjJjk..............",
]
# Baggy jeans legs and skates per frame.
BLADE_A = [   # stride A: back leg pushing, front leg reaching
    ".......kjjjjjjjjjjjjjk..............",
    "......kjjjjjjkkjjjjjjjk.............",
    ".....kjjjjjk..kjjjjjjjk.............",
    "....kjjjjjk....kjjjjjjk.............",
    "...kjjjjjk......kjjjjjk.............",
    "...kjjjjk........kjjjjk.............",
    "..kjjjjjk........kjjjjjk............",
    "..kJjjjJk........kJjjjJk............",
    "..kkkkkkk........kkkkkkk............",
    "..knnnnnnk.......knnnnnnk...........",
    "..kNoNNoNk.......kNoNNoNk...........",
    "..kkkkkkkk.......kkkkkkkk...........",
    "....................................",
]
BLADE_B = [   # stride B: legs passing under him
    ".......kjjjjjjjjjjjjjk..............",
    ".......kjjjjjjjjjjjjjk..............",
    "........kjjjjjkkjjjjjk..............",
    "........kjjjjk..kjjjjk..............",
    "........kjjjk...kjjjjk..............",
    ".......kjjjjk....kjjjjk.............",
    ".......kjjjjk....kjjjjjk............",
    ".......kJjjJk....kJjjjJk............",
    ".......kkkkkk....kkkkkkk............",
    ".......knnnnk....knnnnnnk...........",
    ".......kNoNoNk...kNoNNoNk...........",
    ".......kkkkkkk...kkkkkkkk...........",
    "....................................",
]
BLADE_JUMP = [  # airborne: knees tucked up
    ".......kjjjjjjjjjjjjjk..............",
    "......kjjjjjjjjjjjjjjjk.............",
    ".....kjjjjjjkkkkjjjjjjjk............",
    "....kjjjjjjk....kjjjjjjk............",
    "....kjjjjjk......kjjjjjk............",
    "....kJjjjJk......kJjjjJk............",
    "....kkkkkkk......kkkkkkk............",
    "....knnnnnk......knnnnnk............",
    "....kNoNoNk......kNoNoNk............",
    "....kkkkkkk......kkkkkkk............",
    "....................................",
    "....................................",
    "....................................",
]


def make_blade():
    frames = [from_ascii(top + legs, BLADE_PAL) for top, legs in
              ((BLADE_TOP_A, BLADE_A), (BLADE_TOP_B, BLADE_B), (BLADE_TOP_J, BLADE_JUMP))]
    w, h = 36, 42
    sheet = Image.new('RGBA', (w * 3, h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.paste(f.crop((0, 0, w, h)), (i * w, 0))
    path = os.path.normpath(os.path.join(OUT, 'jeff_blade.png'))
    sheet.save(path)
    print('wrote', path, sheet.size, 'frame', (w, h))




# ================================================================ helpers
def sheet_of(frames, name, fw, fh):
    """Lay frames out left to right in one PNG."""
    sheet = Image.new('RGBA', (fw * len(frames), fh), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.paste(f, (i * fw, 0))
    path = os.path.normpath(os.path.join(OUT, name))
    sheet.save(path)
    print('wrote', path, sheet.size, 'frame', (fw, fh))


def stamp_pal(im, rows, x0, y0, pal):
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.' and ch in pal:
                im.putpixel((x0 + x, y0 + y), rgb(pal[ch]))


# ---------------------------------------------------------------- Jeff's daughter (fixed face + ponytail)
def fix_daughter():
    """Redraw the face and ponytail on top of the existing little-girl drawing."""
    pass


DAUGHTER_FIXED = [
    #        ponytail flowing back/down to the left, light brown
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "...............kkkkkk...............",
    ".............kkhHHHHhkk.............",
    "............khHHlllHHhhk............",
    "............khHHHHHHHhhk............",
    "......kkkk..khHHHHHHHhhk............",
    ".....khHHhkkkhhsssssshhk............",
    "....khHHHhhk.khssssssshk............",
    "....khHHhhk.kssssssssssk............",
    ".....khHhk..ksesssssessk............",
    "......khhk..kssssssssssk............",
    ".......khk..krsssssssrsk............",
    ".......kkk..kssssssssssk............",
    ".............ksmmmmmmSk.............",
    "..............kksssskk..............",
    ".............kpppkSSkppk............",
    ".............kpPppppppPk............",
    ".............kpPppppppPk............",
    ".............kpppppppppk............",
    ".............kPpppppppPk............",
    ".............kkkkkkkkkkk............",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
]


def make_daughter_fixed():
    base = from_ascii(DAUGHTER_FIXED, DAUGHTER_PAL)
    # smile: small upturned mouth
    frames = []
    for i in range(2):
        f = base.copy()
        arm, x, y = (DAUGHTER_ARM_UP, 7, 19) if i == 0 else (DAUGHTER_ARM_OUT, 4, 25)
        for ay, row in enumerate(arm):
            for ax, ch in enumerate(row):
                if ch != '.':
                    f.putpixel((x + ax, y + ay), rgb(DAUGHTER_PAL[ch]))
        frames.append(f)
    sheet_of(frames, 'jeff_daughter.png', 36, 37)


# ---------------------------------------------------------------- Jeremy pulling
# 44 x 46, 3 frames, facing right, leaning forward into a tow rope over his shoulder.
# Jeremy: bald head, full dark beard, sturdy build, dark jacket, jeans.
JEREMY_PAL = {
    'k': '#14100e', 's': '#e2a27c', 'S': '#b8785a', 'b': '#3a2418', 'B': '#52331f',
    'j': '#23262e', 'J': '#343844', 'p': '#2e4468', 'P': '#223354', 'o': '#6a4a2a',
    'r': '#8a5a30', 'e': '#201008',
}
JEREMY_HEAD = [
    "............................................",
    "............................................",
    "............................................",
    "...................kkkkk....................",
    ".................kkssssskk..................",
    "................ksssssssssk.................",
    "................kSssssssssk.................",
    "................ksssesssesk.................",
    "................kbsssssssbk.................",
    "................kbbbssssbbk.................",
    "................kbbbbbbbbbk.................",
    "................kBbbbbbbbBk.................",
    ".................kbbbbbbbk..................",
    "..................kkbbbkk...................",
]


def jeremy_frame(lean, legs, arms):
    im = Image.new('RGBA', (44, 46), (0, 0, 0, 0))
    head = from_ascii(JEREMY_HEAD, JEREMY_PAL)
    im.alpha_composite(head, (lean, 0))
    d = ImageDraw.Draw(im)
    P = lambda col: rgb(JEREMY_PAL[col])
    # torso leaning forward: shoulders ahead of hips
    sx = 20 + lean
    d.polygon([(sx - 8, 15), (sx + 8, 15), (sx + 6 - lean, 31), (sx - 9 - lean, 31)], fill=P('j'), outline=P('k'))
    d.line([(sx - 5, 17), (sx - 6 - lean // 2, 29)], fill=P('J'))
    # rope over the shoulder, running back to the left and down
    d.line([(sx + 2, 15), (sx - 4, 22), (2, 30)], fill=P('r'), width=2)
    for (x, y) in arms:
        d.rectangle([x, y, x + 3, y + 3], fill=P('s'), outline=P('k'))
    for (x0, y0, x1, y1) in legs:
        d.polygon([(x0, y0), (x1, y0), (x1 + 1, y1), (x0 - 1, y1)], fill=P('p'), outline=P('k'))
        d.rectangle([x0 - 2, y1, x1 + 2, y1 + 2], fill=P('k'))
    return im


def make_jeremy():
    frames = [
        jeremy_frame(3, [(12, 31, 18, 42), (24, 31, 30, 40)], [(27, 22), (12, 26)]),
        jeremy_frame(4, [(15, 31, 21, 41), (22, 31, 27, 42)], [(28, 23), (13, 25)]),
        jeremy_frame(3, [(10, 31, 16, 41), (25, 31, 32, 42)], [(27, 22), (11, 27)]),
    ]
    sheet_of(frames, 'jeremy_pull.png', 44, 46)


# ---------------------------------------------------------------- plow truck with 3 girls
# 124 x 52, 2 frames (girls waving), facing right. Tow hook at the left (x 0).
def draw_girl(p, x, y, skin, skin_sh, hair, hair_hi, top, wave):
    K = '#1a1010'
    # hair + head (8 wide)
    p.rect(x, y, x + 7, y + 3, hair)
    p.rect(x + 1, y, x + 5, y, hair_hi)
    p.rect(x, y + 3, x + 1, y + 8, hair)
    p.rect(x + 6, y + 3, x + 7, y + 8, hair)
    p.rect(x + 2, y + 3, x + 5, y + 7, skin)
    p.px(x + 3, y + 4, K); p.px(x + 5, y + 4, K)
    p.px(x + 4, y + 6, '#c8323c')
    p.rect(x + 2, y + 7, x + 5, y + 7, skin_sh)
    p.line([(x, y), (x, y + 8)], K); p.line([(x + 7, y), (x + 7, y + 8)], K)
    # body
    p.rect(x, y + 9, x + 7, y + 17, top)
    p.line([(x, y + 9), (x, y + 17)], K); p.line([(x + 7, y + 9), (x + 7, y + 17)], K)
    p.line([(x, y + 17), (x + 7, y + 17)], K)
    if wave:
        p.rect(x + 8, y + 3, x + 9, y + 9, skin); p.px(x + 8, y + 2, skin)
        p.line([(x + 10, y + 3), (x + 10, y + 8)], K)
    else:
        p.rect(x + 8, y + 9, x + 9, y + 11, skin)


def make_plow_truck():
    W, H = 124, 52
    frames = []
    for f in range(2):
        p = Pen(W, H)
        K = '#0c0c12'
        RED, RED_DK, RED_LT = '#a8202a', '#70141c', '#cc3a3a'
        # tow hook / hitch at the back
        p.rect(0, 32, 5, 34, '#8a8e98')
        # girls in the bed (drawn first so the bed side covers their lower bodies)
        gy = 8
        draw_girl(p, 10, gy + (1 if f else 0), '#c68a5a', '#a06a40', '#1c1410', '#3a2a20', '#f0c030', f == 0)
        draw_girl(p, 22, gy, '#c68a5a', '#a06a40', '#1c1410', '#3a2a20', '#3aa0d8', f == 1)
        draw_girl(p, 34, gy + (1 if f else 0), '#f6d3ae', '#dba982', '#8a5a30', '#b08050', '#e0508a', True)
        # bed
        p.rect(4, 24, 50, 42, RED)
        p.rect(4, 24, 50, 25, RED_LT)
        p.rect(5, 34, 49, 41, RED_DK)
        for x in range(10, 48, 8):
            p.line([(x, 27), (x, 40)], '#5a0e14')
        p.line([(4, 24), (50, 24)], K); p.line([(4, 24), (4, 42)], K)
        # cab
        p.poly([(50, 42), (50, 12), (54, 7), (76, 7), (83, 21), (86, 22), (86, 42)], RED)
        p.line([(50, 12), (54, 7), (76, 7), (83, 21)], K)
        p.rect(51, 8, 75, 9, '#eef3fc')
        p.poly([(54, 11), (74, 11), (79, 20), (54, 20)], '#9fd0ee')
        p.rect(65, 11, 66, 20, K)
        p.rect(52, 21, 80, 22, RED_LT)
        p.rect(72, 25, 76, 26, '#e0e0e0')
        p.line([(70, 22), (70, 41)], RED_DK)
        # hood with steam vent
        p.rect(86, 22, 104, 36, RED)
        p.line([(86, 22), (104, 22)], RED_LT)
        p.rect(86, 32, 104, 36, RED_DK)
        p.line([(104, 22), (104, 36)], K)
        p.rect(90, 21, 94, 22, '#202028')
        # grille + headlight
        p.rect(100, 25, 104, 34, '#2a2a32')
        for y in (27, 30, 33):
            p.line([(100, y), (104, y)], '#8a8e98')
        # snow plow blade: big yellow/steel blade angled at the front
        p.poly([(100, 24), (106, 26), (120, 30), (122, 44), (104, 46), (100, 40)], '#f0c020')
        p.poly([(104, 30), (118, 33), (119, 40), (105, 42)], '#ffd84a')
        p.poly([(104, 42), (121, 41), (122, 44), (104, 46)], '#b8bcc4')   # steel cutting edge
        p.line([(100, 24), (106, 26), (120, 30), (122, 44), (104, 46), (100, 40), (100, 24)], K)
        p.line([(110, 28), (111, 43)], '#c89a10')
        p.rect(98, 34, 102, 37, '#4a4f5a')   # plow mount
        # rocker
        p.rect(4, 41, 100, 43, '#4a0c10')
        for cx in (20, 84):
            p.ell([cx - 7, 35, cx + 7, 49], K)
            p.ell([cx - 6, 36, cx + 6, 48], '#1c1c22')
            p.ell([cx - 3, 39, cx + 3, 45], '#b8bcc4')
            p.ell([cx - 1, 41, cx + 1, 43], '#5a5e66')
        frames.append(p.im)
    sheet_of(frames, 'jeremy_plow_truck.png', W, H)


# ---------------------------------------------------------------- Eric on a mountain bike
# 54 x 44, 2 pedal frames, facing right. Eric: black cap, graying beard, light gray jacket.
def make_eric_bike():
    frames = []
    for f in range(2):
        p = Pen(54, 44)
        K = '#101018'
        # wheels
        for cx in (10, 43):
            p.ell([cx - 9, 25, cx + 9, 43], K)
            p.ell([cx - 8, 26, cx + 8, 42], '#3a3a44')
            p.ell([cx - 6, 28, cx + 6, 40], '#0c0c12')
            p.ell([cx - 2, 32, cx + 2, 36], '#b8bcc4')
            p.line([(cx - 6, 34), (cx + 6, 34)], '#6a6a76'); p.line([(cx, 28), (cx, 40)], '#6a6a76')
        # frame (green mountain bike)
        FR = '#2f9a4a'
        p.line([(10, 34), (24, 34)], FR, 2)
        p.line([(24, 34), (20, 22)], FR, 2)
        p.line([(20, 22), (36, 21)], FR, 2)
        p.line([(24, 34), (36, 21)], FR, 2)
        p.line([(36, 21), (43, 34)], FR, 2)
        p.line([(20, 22), (18, 18)], K, 2)          # seat post
        p.rect(14, 17, 22, 18, '#1a1a22')           # saddle
        p.line([(36, 21), (38, 16)], '#8a8e98', 2)  # stem
        p.line([(36, 15), (41, 16)], '#1a1a22', 2)  # handlebar
        p.rect(40, 17, 42, 19, '#fff4b8')           # headlight
        # crank / pedals
        if f == 0:
            p.line([(24, 34), (27, 38)], '#c0c0c8'); p.line([(24, 34), (21, 30)], '#c0c0c8')
        else:
            p.line([(24, 34), (28, 31)], '#c0c0c8'); p.line([(24, 34), (20, 37)], '#c0c0c8')
        # Eric: leaning forward
        # legs
        if f == 0:
            p.line([(22, 24), (27, 30)], '#2a3a5a', 3); p.line([(27, 30), (27, 37)], '#2a3a5a', 3)
            p.line([(22, 24), (18, 30)], '#22304a', 3); p.line([(18, 30), (21, 31)], '#22304a', 3)
        else:
            p.line([(22, 24), (26, 28)], '#2a3a5a', 3); p.line([(26, 28), (28, 31)], '#2a3a5a', 3)
            p.line([(22, 24), (19, 31)], '#22304a', 3); p.line([(19, 31), (20, 37)], '#22304a', 3)
        p.rect(26, 37, 29, 38, '#1a1a22') if f == 0 else p.rect(27, 31, 30, 32, '#1a1a22')
        # torso: light gray jacket with black shoulders
        p.poly([(17, 24), (22, 12), (30, 11), (32, 16), (27, 25)], '#d8d8dc')
        p.poly([(22, 12), (30, 11), (31, 14), (23, 15)], '#1c1c22')
        p.line([(17, 24), (22, 12)], K); p.line([(27, 25), (32, 16)], K)
        p.line([(25, 14), (23, 24)], '#1c1c22')     # zipper
        # arm to handlebar
        p.line([(29, 15), (37, 16)], '#d8d8dc', 3)
        p.rect(37, 15, 39, 17, '#e0a888')
        # head: black cap, graying beard
        p.rect(24, 4, 33, 7, '#1c1c22')             # cap crown
        p.rect(31, 7, 37, 8, '#1c1c22')             # brim forward
        p.rect(24, 8, 32, 10, '#d8a480')
        p.px(31, 9, '#201008')
        p.rect(25, 10, 33, 13, '#b8b4ac')           # gray beard
        p.rect(31, 11, 34, 12, '#b8b4ac')
        p.line([(24, 4), (33, 4)], K)
        frames.append(p.im)
    sheet_of(frames, 'eric_bike.png', 54, 44)


# ---------------------------------------------------------------- Eric's kids and dogs
# eric_pack.png: 2 run frames each of: older daughter (16x36), 7-year-old daughter (14x28),
# son (16x38), white goldendoodle (26x18), tri-color bernedoodle (26x20). Laid out left to right
# in that order, frame A then frame B for each.
KID_PAL_BASE = {'k': '#1a1010', 's': '#f2c9a4', 'S': '#d2a07c', 'e': '#201008', 'w': '#f4f4f4', 'n': '#2a2a34'}


def kid_sprite(w, h, hair, hair_hi, top, top_dk, pants, style, f):
    """style: 'medium' shoulder-length hair, 'pony' ponytail, 'boy' short haircut."""
    pal = dict(KID_PAL_BASE, h=hair, H=hair_hi, t=top, T=top_dk, p=pants)
    rows = [['.'] * w for _ in range(h)]

    def put(x, y, ch):
        if 0 <= x < w and 0 <= y < h:
            rows[y][x] = ch

    cx = w // 2
    # head
    for y in range(1, 9):
        for x in range(cx - 4, cx + 4):
            put(x, y, 'k' if (y == 1 and (x < cx - 2 or x > cx + 1)) else 's')
    for x in range(cx - 3, cx + 3):
        put(x, 0, 'k')
    for y in range(1, 4):
        for x in range(cx - 4, cx + 4):
            put(x, y, 'h')
    for x in range(cx - 2, cx + 1):
        put(x, 1, 'H')
    put(cx - 4, 4, 'h'); put(cx + 3, 4, 'h')
    if style == 'medium':
        for y in range(4, 11):
            put(cx - 5, y, 'h'); put(cx + 4, y, 'h')
        put(cx - 5, 11, 'k'); put(cx + 4, 11, 'k')
    elif style == 'pony':
        for y in range(3, 9):
            put(cx - 5 - (y - 3) // 2, y, 'h')
        put(cx - 4, 3, 'r' if 'r' in pal else 'h')
    else:
        put(cx - 4, 4, 'h'); put(cx + 3, 5, 'h')
    put(cx - 2, 5, 'e'); put(cx + 1, 5, 'e')
    put(cx - 1, 7, 'm' if 'm' in pal else 'S'); put(cx, 7, 'm' if 'm' in pal else 'S')
    pal.setdefault('m', '#c0504a')
    # outline sides of head
    for y in range(2, 9):
        if rows[y][cx - 5] == '.':
            pass
    # torso
    top_y = 9
    bot = h - 9
    for y in range(top_y, bot):
        for x in range(cx - 4, cx + 4):
            put(x, y, 't')
        put(cx - 5, y, 'k'); put(cx + 4, y, 'k')
    for x in range(cx - 4, cx + 4):
        put(x, bot - 1, 'T')
    # arms swinging
    if f == 0:
        put(cx - 6, top_y + 1, 'k'); put(cx - 6, top_y + 2, 't'); put(cx - 6, top_y + 3, 's')
        put(cx + 5, top_y + 2, 't'); put(cx + 6, top_y + 3, 's')
    else:
        put(cx + 5, top_y + 1, 't'); put(cx + 6, top_y + 1, 's')
        put(cx - 6, top_y + 2, 't'); put(cx - 7 if cx - 7 >= 0 else 0, top_y + 3, 's')
    # legs running
    ly = bot
    if f == 0:
        legs = [(cx - 4, cx - 2, 0), (cx + 1, cx + 3, 1)]
    else:
        legs = [(cx - 3, cx - 1, 1), (cx, cx + 2, 0)]
    for (a, b, back) in legs:
        for y in range(ly, h - 2 - (2 if back else 0)):
            for x in range(a, b + 1):
                put(x + (-1 if back else 1) * ((y - ly) // 3), y, 'p')
        sy = h - 2 - (2 if back else 0)
        for x in range(a - 1, b + 2):
            put(x + (-1 if back else 1), sy, 'n')
            put(x + (-1 if back else 2), sy + 1, 'w' if style != 'boy' else 'n')
    return from_ascii([''.join(r) for r in rows], pal)


def doodle(kind, f):
    """Fluffy doodle running right. kind: 'white' goldendoodle or 'tri' bernedoodle."""
    w, h = 26, 20
    if kind == 'white':
        pal = {'k': '#8a8478', 'f': '#f4f2ea', 'F': '#dcd8cc', 'e': '#201008', 'n': '#2a2020', 't': '#c89a6a'}
    else:
        pal = {'k': '#0e0c0c', 'f': '#26242a', 'F': '#3a3840', 'e': '#f4f4f4', 'n': '#0e0c0c', 't': '#b07840', 'w': '#f0eee6'}
    p = Pen(w, h)
    K = pal['k']
    bob = 1 if f else 0
    # tail
    p.ell([0, 4 + bob, 6, 9 + bob], pal['f'], K)
    # body
    p.ell([3, 5 + bob, 20, 15 + bob], pal['f'], K)
    # head
    p.ell([15, 1 + bob, 25, 11 + bob], pal['f'], K)
    p.ell([21, 6 + bob, 25, 10 + bob], pal['F'])       # muzzle
    p.px(24, 7 + bob, pal['n'])
    p.px(20, 4 + bob, pal['e'])
    p.ell([14, 1 + bob, 18, 8 + bob], pal['t'] if kind == 'tri' else pal['F'], K)   # ear
    # fluff texture
    for x, y in ((6, 7), (10, 6), (13, 9), (8, 11), (17, 4)):
        p.px(x, y + bob, pal['F'])
    if kind == 'tri':
        p.ell([8, 9 + bob, 14, 14 + bob], pal['w'])      # white chest/patch
        p.rect(18, 8 + bob, 20, 10 + bob, pal['t'])      # tan eyebrow/cheek
        p.ell([21, 8 + bob, 25, 11 + bob], pal['w'])
        p.px(24, 7 + bob, pal['n'])
    # legs: gallop
    legs = [(6, 9), (16, 19)] if f == 0 else [(8, 11), (14, 17)]
    for a, b in legs:
        p.rect(a, 14 + bob, a + 2, 19, pal['f'])
        p.rect(b - 2, 14 + bob, b, 18 if f else 19, pal['F'])
    if kind == 'tri':
        p.rect(16, 16 + bob, 19, 18, pal['w'])
    return p.im


def make_pack():
    parts = []
    for f in range(2):
        parts.append(kid_sprite(16, 36, '#6a4428', '#8a5c38', '#d8407a', '#a82a5a', '#3a4a7a', 'medium', f))
    for f in range(2):
        parts.append(kid_sprite(14, 28, '#a8743e', '#c99256', '#f4a0c0', '#d8789e', '#7a4aa8', 'pony', f))
    for f in range(2):
        parts.append(kid_sprite(16, 38, '#4a3020', '#65442c', '#2f8ad8', '#2068a8', '#3a3a44', 'boy', f))
    for f in range(2):
        parts.append(doodle('white', f))
    for f in range(2):
        parts.append(doodle('tri', f))
    W = sum(p.width for p in parts)
    sheet = Image.new('RGBA', (W, 38), (0, 0, 0, 0))
    x = 0
    for p in parts:
        sheet.paste(p, (x, 38 - p.height))
        x += p.width
    path = os.path.normpath(os.path.join(OUT, 'eric_pack.png'))
    sheet.save(path)
    print('wrote', path, sheet.size)


# ---------------------------------------------------------------- Kevin's truck with blonde girls
# 120 x 52, 2 frames (hair flutter), facing right. Kevin driving (bald, glasses, short beard).
def draw_blonde(p, x, y, small, f):
    K = '#1a1010'
    hair, hi = '#f0d060', '#fff0a0'
    skin = '#f6d3ae'
    hw = 7 if small else 8
    # streaming hair behind (to the left), fluttering between frames
    stream = 9 if small else 12
    for i in range(stream):
        yy = y + 1 + ((i + f) % 3) - 1
        p.rect(x - 1 - i, yy, x - 1 - i, yy + 2 + (1 if small else 2), hair if i % 2 == 0 or f else hi)
    p.px(x - stream, y + 1 + f, hi)
    # head
    p.rect(x, y, x + hw - 1, y + 2, hair)
    p.rect(x + 1, y, x + hw - 3, y, hi)
    p.rect(x, y + 2, x + 1, y + 8, hair)
    p.rect(x + 2, y + 3, x + hw - 2, y + 7, skin)
    p.px(x + hw - 3, y + 4, K); p.px(x + hw - 5, y + 4, K)
    p.px(x + hw - 4, y + 6, '#c8323c')
    p.line([(x, y), (x, y + 8)], K)
    # body
    top = '#e0508a' if small else '#8a5ad8'
    p.rect(x, y + 9, x + hw - 1, y + 17, top)
    p.line([(x, y + 9), (x, y + 17)], K); p.line([(x + hw - 1, y + 9), (x + hw - 1, y + 17)], K)


def make_kevin_truck():
    W, H = 120, 52
    frames = []
    for f in range(2):
        p = Pen(W, H)
        K = '#0c0c12'
        BL, BL_DK, BL_LT = '#2a4a8a', '#1a3060', '#4068b0'
        # girls standing in the bed: 25-year-old and 7-year-old
        draw_blonde(p, 24, 6 + f, False, f)
        draw_blonde(p, 40, 12, True, 1 - f)
        # bed
        p.rect(4, 24, 52, 42, BL)
        p.rect(4, 24, 52, 25, BL_LT)
        p.rect(5, 34, 51, 41, BL_DK)
        for x in range(10, 50, 8):
            p.line([(x, 27), (x, 40)], '#12244a')
        p.line([(4, 24), (52, 24)], K); p.line([(4, 24), (4, 42)], K)
        # some soccer balls in the bed
        for bx in (8, 15):
            p.ell([bx, 19, bx + 5, 24], '#f4f4f4', K)
            p.px(bx + 2, 21, K)
        # cab
        p.poly([(52, 42), (52, 12), (56, 7), (78, 7), (85, 21), (88, 22), (88, 42)], BL)
        p.line([(52, 12), (56, 7), (78, 7), (85, 21)], K)
        p.rect(53, 8, 77, 9, '#eef3fc')
        p.poly([(56, 11), (76, 11), (81, 20), (56, 20)], '#b8dcf2')
        # Kevin in the cab: bald head, glasses, short beard, nervous
        p.ell([64, 10, 73, 19], '#e8b08a', K)
        p.rect(65, 10, 72, 11, '#f0c8a8')
        p.rect(66, 13, 72, 14, '#202028')      # glasses
        p.px(67, 13, '#d8f0ff'); p.px(71, 13, '#d8f0ff')
        p.rect(66, 17, 72, 19, '#8a6a50')      # short beard
        p.px(69, 16, '#6a3a2a')               # worried mouth
        p.rect(62, 19, 76, 21, '#3a3a44')      # shoulders
        p.rect(74, 18, 77, 19, '#2a2a30')      # steering wheel
        p.rect(56, 11, 57, 20, K)
        p.rect(54, 21, 82, 22, BL_LT)
        p.rect(74, 25, 78, 26, '#e0e0e0')
        p.line([(72, 22), (72, 41)], BL_DK)
        # hood, grille
        p.rect(88, 22, 112, 36, BL)
        p.line([(88, 22), (112, 22)], BL_LT)
        p.rect(88, 32, 112, 36, BL_DK)
        p.rect(112, 23, 116, 36, '#2a2a32')
        for y in (26, 29, 32):
            p.line([(112, y), (116, y)], '#9aa0aa')
        p.rect(108, 24, 112, 28, '#fff4b8')
        p.rect(110, 36, 118, 39, '#9aa0aa')
        p.line([(88, 22), (88, 36)], BL_DK)
        p.rect(4, 41, 112, 43, '#10182a')
        for cx in (20, 94):
            p.ell([cx - 7, 35, cx + 7, 49], K)
            p.ell([cx - 6, 36, cx + 6, 48], '#1c1c22')
            p.ell([cx - 3, 39, cx + 3, 45], '#b8bcc4')
            p.ell([cx - 1, 41, cx + 1, 43], '#5a5e66')
        frames.append(p.im)
    sheet_of(frames, 'kevin_truck.png', W, H)


def make_soccer_ball():
    rows = [
        "..kkkk..",
        ".kwwwwk.",
        "kwkwwkwk",
        "kwwkkwwk",
        "kwkwwkwk",
        ".kwwwwk.",
        "..kkkk..",
    ]
    im = from_ascii(rows, {'k': '#141418', 'w': '#f4f4f4'})
    path = os.path.normpath(os.path.join(OUT, 'soccer_ball.png'))
    im.save(path)
    print('wrote', path, im.size)


def make_little_boy():
    """eric_boy.png: small 5-year-old boy, 2 run frames, 12x24 each, facing right."""
    frames = [kid_sprite(12, 24, '#7a5230', '#9a6c42', '#3fae5a', '#2a8040', '#34406a', 'boy', f) for f in range(2)]
    sheet_of(frames, 'eric_boy.png', 12, 24)


if __name__ == '__main__':
    make_house()
    make_daughter()
    make_truck()
    make_blade()
    make_jeremy()
    make_plow_truck()
    make_eric_bike()
    make_pack()
    make_kevin_truck()
    make_soccer_ball()
    make_little_boy()
