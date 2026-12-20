"""Builds assets/sprites/santa_ref.png: Santa Claus the referee, 9 frames of 32x44 px.
Frame order: walk1, walk2, idle, count_up, count_down, call, wave_l, wave_r, raise.
Santa faces LEFT (toward the fighters). Pieces are drawn filled, then a 1px dark
outline is traced around the whole silhouette, so there are no stray or halo pixels.
Run:  python3 tools/make_santa_ref.py"""
from PIL import Image, ImageDraw

FW, FH = 32, 44
PAL = {
    'K': (20, 12, 20, 255),      # outline
    'R': (214, 36, 40, 255),     # suit red
    'D': (138, 16, 28, 255),     # suit shade
    'L': (246, 96, 82, 255),     # suit highlight
    'W': (248, 248, 244, 255),   # fur / beard / glove white
    'G': (186, 192, 208, 255),   # white shade
    'S': (246, 188, 140, 255),   # skin
    'P': (236, 108, 116, 255),   # rosy cheek / nose
    'E': (30, 26, 46, 255),      # eyes
    'B': (28, 24, 30, 255),      # belt / boots
    'b': (76, 70, 86, 255),      # boot highlight
    'Y': (255, 210, 56, 255),    # gold buckle
    'y': (180, 128, 18, 255),    # buckle shade
}

def new():
    return Image.new('RGBA', (FW, FH), (0, 0, 0, 0))

def put(im, x, y, ch):
    if 0 <= x < FW and 0 <= y < FH:
        im.putpixel((int(x), int(y)), PAL[ch])

def rect(im, x0, y0, x1, y1, ch):
    for y in range(int(round(y0)), int(round(y1)) + 1):
        for x in range(int(round(x0)), int(round(x1)) + 1):
            put(im, x, y, ch)

def rows(im, x0, y0, art):
    for j, row in enumerate(art):
        for i, ch in enumerate(row):
            if ch != '.':
                put(im, x0 + i, y0 + j, ch)

# Head art WITHOUT outlines (outline is traced at the end). 17 wide, 21 tall.
HEAD = [
    "......RRRRR......",
    ".....LRRRRRR.....",
    "....LRRRRRRRR....",
    "...LRRRRRRRRRR...",
    "...LRRRRRRRRRRR..",
    "..LRRRRRRRRRRRR..",
    "..RRRRRRRRRRRRRR.",
    "..RRRRRRRRRRRRRR.",
    ".WWWWWWWWWWWWWWWW",
    ".WWWWWWWWWWWWWWWW",
    "..SSSSSSSSSSSSSS.",
    "..SSSESSSSSSESSS.",
    "..SSSESSSSSSESSS.",
    "..SSSSSSPSSSSSS..",
    ".WWWSSSSSSSSSWWW.",
    "WWWWWWWWWWWWWWWWW",
    "WGWWWWWWWWWWWWGWW",
    ".WWWWWWWWWWWWWWW.",
    ".GWWWWWWWWWWWWWG.",
    "..GWWWWWWWWWWWG..",
    "....GGWWWWWGG....",
]
POM = [  # white pom-pom at the back (right) of the hat
    ".WW.",
    "WWWW",
    "WWWW",
    ".GG.",
]

def head(im, dx, dy):
    rows(im, 7 + dx, 0 + dy, HEAD)
    rows(im, 24 + dx, 5 + dy, POM)
    put(im, 12 + dx, 11 + dy, 'W')   # twinkle in each eye
    put(im, 18 + dx, 11 + dy, 'W')

def leg(im, x0, lift, fwd, back=False):
    """Red trouser leg + black boot. x0 = left edge of the 5px leg."""
    col, shade = ('D', 'D') if back else ('R', 'D')
    bottom = 42 - lift
    rect(im, x0, 33, x0 + 4, bottom - 4, col)
    rect(im, x0 + 4, 33, x0 + 4, bottom - 4, shade)
    bx0 = x0 - 1 - fwd
    rect(im, bx0, bottom - 3, x0 + 4, bottom, 'B')
    rect(im, bx0, bottom - 3, x0 + 2, bottom - 3, 'b')

def torso(im, dy):
    rect(im, 9, 21 + dy, 22, 22 + dy, 'W')            # fur collar
    rect(im, 9, 22 + dy, 22, 22 + dy, 'G')
    rect(im, 9, 23 + dy, 22, 29 + dy, 'R')            # coat
    rect(im, 9, 23 + dy, 10, 28 + dy, 'L')
    rect(im, 21, 23 + dy, 22, 29 + dy, 'D')
    rect(im, 14, 23 + dy, 16, 27 + dy, 'W')           # white front opening
    put(im, 16, 25 + dy, 'G')
    rect(im, 8, 28 + dy, 23, 30 + dy, 'B')            # belt
    rect(im, 13, 28 + dy, 17, 30 + dy, 'Y')           # buckle
    rect(im, 14, 29 + dy, 16, 29 + dy, 'B')
    put(im, 17, 30 + dy, 'y')
    rect(im, 8, 31 + dy, 23, 32 + dy, 'R')            # coat skirt
    rect(im, 8, 31 + dy, 9, 32 + dy, 'L')
    rect(im, 22, 31 + dy, 23, 32 + dy, 'D')
    rect(im, 8, 32 + dy, 23, 33 + dy, 'W')            # fur hem
    rect(im, 21, 33 + dy, 23, 33 + dy, 'G')

def glove(im, x, y):
    rect(im, x, y, x + 3, y + 2, 'W')
    rect(im, x, y + 3, x + 3, y + 3, 'G')

def arm_swing(im, side, dy, swing):
    """Hanging arm. swing shifts the hand: +1 forward (left), -1 back."""
    if side == 'L':   # front arm on the left
        x = 5 - swing
        rect(im, 6, 23 + dy, 8, 25 + dy, 'R')
        rect(im, x, 24 + dy, x + 2, 29 + dy, 'R')
        rect(im, x, 24 + dy, x, 29 + dy, 'L')
        glove(im, x - 1, 30 + dy)
    else:             # back arm on the right
        x = 23 - swing
        rect(im, 23, 23 + dy, 25, 25 + dy, 'D')
        rect(im, x, 24 + dy, x + 2, 29 + dy, 'D')
        glove(im, x, 30 + dy)

def arm_waist(im):
    # front arm: elbow out, forearm in to a glove resting on the belt
    rect(im, 5, 23, 8, 26, 'R'); rect(im, 5, 23, 5, 28, 'L')
    rect(im, 5, 26, 7, 28, 'R')
    rect(im, 7, 27, 10, 28, 'R')
    glove(im, 9, 27)
    # back arm
    rect(im, 23, 23, 26, 26, 'D'); rect(im, 24, 26, 26, 28, 'D')
    rect(im, 21, 27, 24, 28, 'D')
    glove(im, 19, 27)

def arm_up(im, side):
    if side == 'L':
        rect(im, 5, 14, 7, 23, 'R'); rect(im, 5, 14, 5, 23, 'L')
        glove(im, 4, 10)
    else:
        rect(im, 24, 14, 26, 23, 'D')
        glove(im, 24, 10)

def outline(im):
    src = im.copy(); px = src.load()
    add = []
    for y in range(FH):
        for x in range(FW):
            if px[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < FW and 0 <= ny < FH and px[nx, ny][3]:
                    add.append((x, y)); break
    for x, y in add:
        im.putpixel((x, y), PAL['K'])
    return im

def frame(kind):
    im = new()
    dy = 1 if kind == 'walk2' else 0
    # legs first (behind the coat)
    if kind == 'walk1':
        leg(im, 17, 0, -1, back=True)   # back leg trailing
        leg(im, 10, 0, 2)               # front leg striding forward
    elif kind == 'walk2':
        leg(im, 10, 0, 1)               # front leg planted
        leg(im, 17, 2, -1, back=True)   # back leg lifted, swinging through
    else:
        leg(im, 17, 0, 0, back=True)
        leg(im, 10, 0, 1)
    torso(im, dy)

    if kind == 'walk1':
        arm_swing(im, 'R', dy, -1); arm_swing(im, 'L', dy, +1)
        head(im, -1, dy)
    elif kind == 'walk2':
        arm_swing(im, 'R', dy, +1); arm_swing(im, 'L', dy, -1)
        head(im, -1, dy)
    elif kind == 'idle':
        arm_waist(im); head(im, 0, 0)
    elif kind in ('count_up', 'count_down'):
        arm_swing(im, 'R', 0, 0)
        if kind == 'count_up':
            rect(im, 5, 17, 8, 23, 'R'); rect(im, 5, 17, 5, 23, 'L')   # upper arm
            rect(im, 3, 13, 6, 18, 'R'); rect(im, 3, 13, 3, 18, 'L')   # forearm up
            glove(im, 2, 9)
        else:
            rect(im, 4, 23, 8, 25, 'R'); rect(im, 4, 23, 8, 23, 'L')   # arm out
            rect(im, 2, 25, 5, 28, 'R')                                # forearm down-forward
            glove(im, 0, 28)
        head(im, -1, 0)
    elif kind == 'call':
        rect(im, 23, 23, 26, 26, 'D'); rect(im, 24, 26, 26, 28, 'D')
        rect(im, 21, 27, 24, 28, 'D'); glove(im, 19, 27)
        arm_up(im, 'L')
        head(im, -1, 0)
    elif kind == 'wave_l':
        arm_up(im, 'L')
        rect(im, 23, 19, 27, 22, 'D'); glove(im, 26, 15)
        head(im, 0, 0)
    elif kind == 'wave_r':
        arm_up(im, 'R')
        rect(im, 4, 19, 8, 22, 'R'); rect(im, 4, 19, 4, 22, 'L'); glove(im, 2, 15)
        head(im, 0, 0)
    elif kind == 'raise':
        arm_up(im, 'R'); arm_up(im, 'L')
        head(im, 0, 0)
    return outline(im)

NAMES = ['walk1', 'walk2', 'idle', 'count_up', 'count_down', 'call', 'wave_l', 'wave_r', 'raise']
sheet = Image.new('RGBA', (FW * len(NAMES), FH), (0, 0, 0, 0))
for i, n in enumerate(NAMES):
    sheet.paste(frame(n), (i * FW, 0))
sheet.save('assets/sprites/santa_ref.png')

S = 4
big = sheet.resize((sheet.width * S, sheet.height * S), Image.NEAREST)
prev = Image.new('RGBA', (big.width, big.height + 14), (34, 120, 60, 255))
prev.paste(big, (0, 0), big)
d = ImageDraw.Draw(prev)
for i, n in enumerate(NAMES):
    d.text((i * FW * S + 4, big.height + 2), n, fill=(255, 255, 255, 255))
prev.save('/workspace/xmas-game-santa-ref-preview/00-santa-sheet-4x.png')

big8 = sheet.resize((sheet.width * 8, sheet.height * 8), Image.NEAREST)
z = Image.new('RGBA', big8.size, (34, 120, 60, 255)); z.paste(big8, (0, 0), big8)
z.save('/workspace/xmas-game-santa-ref-preview/zoom-check.png')
print('ok', sheet.size)
