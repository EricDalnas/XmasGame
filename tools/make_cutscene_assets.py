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


if __name__ == '__main__':
    make_house()
    make_daughter()
    make_truck()
    make_blade()
