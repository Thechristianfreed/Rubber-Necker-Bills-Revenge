"""Cut this game's pictures: from what the owner sent and Adobe's cutouts of it
(art-src/games/medicine) into the pieces the game loads (src/minis/medicine/assets),
and the table of where things are in them (cut.ts).

Run:  .venv/bin/python src/minis/medicine/cut.py              (how the cutouts are made: docs/cutting.md)
      .venv/bin/python src/minis/medicine/cut.py send <folder>  (what goes to Adobe)

It borrows the cutting tool's helpers (load, save, pieces, trim, selection,
without_heads, chin_of, ...) and points them at this game's own folders, so
nothing here reads or writes any other game's pictures.
"""
import json
import os
import shutil
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import make_cutouts as mc  # noqa: E402

mc.SRC = os.path.join(ROOT, "art-src", "games", "medicine")    # Adobe's cutouts and masks
mc.GEN = mc.SRC                                             # ...and the pictures they were made from
mc.OUT = os.path.join(HERE, "assets")                       # where the pieces go

# What goes to Adobe. The people one at a time, cut off the sheet they came on (left, top,
# right, bottom, in the sheet's own pixels: each sheet is three tiles side by side) and made
# twice the size: each is sent for its background off (-cutout.png) and its head selected
# (-headmask.png: Hair, Face and both ears). The sheets of things go whole, for their
# backgrounds only. MM4b (the glass dish) and MM7 (the top of the counter) do not go at all:
# the glass is separated from its grey here, so that it stays see-through, and the counter
# is a strip cut straight out of its picture.
PEOPLE = {
    "MM1a-bill-stand": ("MM1-bill.jpg", (0, 0, 448, 756), "the man"),
    "MM1b-bill-cheer": ("MM1-bill.jpg", (448, 0, 896, 756), "the man"),
    "MM1c-bill-serve": ("MM1-bill.jpg", (896, 0, 1344, 756), "the man"),
    "MM2a-mammy-sit": ("MM2-mammy.jpg", (0, 0, 448, 756), "the woman"),
    "MM2b-mammy-eat": ("MM2-mammy.jpg", (448, 0, 896, 756), "the woman"),
    "MM2c-mammy-relax": ("MM2-mammy.jpg", (896, 0, 1344, 756), "the woman"),
}
WHOLE = ["MM3-herb.jpg", "MM4-things.jpg", "MM5-trays.jpg", "MM6-oven.jpg", "MM8-hotplate.jpg"]
DOUBLED = 2


def send(folder):
    """Write the pictures that go to Adobe into `folder`, as JPEGs, and say how big each is."""
    from PIL import Image
    os.makedirs(folder, exist_ok=True)
    for name, (sheet, box, _) in PEOPLE.items():
        im = Image.open(os.path.join(mc.GEN, sheet)).convert("RGB").crop(box)
        im = im.resize((im.width * DOUBLED, im.height * DOUBLED), Image.LANCZOS)
        im.save(os.path.join(folder, f"{name}.jpg"), quality=95)
    for sheet in WHOLE:
        shutil.copyfile(os.path.join(mc.GEN, sheet), os.path.join(folder, sheet))
    for f in sorted(os.listdir(folder)):
        print(f, os.path.getsize(os.path.join(folder, f)), "bytes")


# ---- the pieces ---------------------------------------------------------------------------------

OUT = {}
# Pieces are kept at this many times the size they are drawn (the game draws at twice its own
# pixels, and a phone a little more), and never bigger than they came.
DETAIL = 2.6


def has(*names):
    """Whether Adobe's answers for these are here yet (each step waits for its own)."""
    return all(os.path.exists(os.path.join(mc.SRC, n)) for n in names)


def keep(name, piece, drawn):
    """Save a piece that is drawn `drawn` game pixels wide (or `-drawn` tall), at the detail it needs."""
    w, h = piece.shape[1], piece.shape[0]
    k = drawn / w if drawn > 0 else -drawn / h
    mc.save(name, mc.smaller(piece, min(1, k * DETAIL)))
    return round(w * k, 1), round(h * k, 1), k


def jpeg(name, rgb, quality=86):
    from PIL import Image
    im = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8), "RGB")
    path = os.path.join(mc.OUT, name)
    im.save(path, quality=quality, optimize=True)
    print(name, im.size[0], "x", im.size[1], os.path.getsize(path), "bytes")


def at(x, y, w, h):
    """A spot in a piece, as fractions of it."""
    return [round(x / w, 4), round(y / h, 4)]


# Bill and Mammy (MM1, MM2): each pose by itself, its own head off; their photo heads go on at
# the chin. Their generated heads are drawn this tall in the game, hair to chin (their photo heads
# are bigger: it is a scrapbook), which puts Bill's hands on the back edge of the counter and
# Mammy's folded arms just above it.
BODY_HEAD = {"bill": 80, "mammy": 80}


def people():
    OUT["bodies"] = {}
    for name in PEOPLE:
        if not has(f"{name}-cutout.png", f"{name}-headmask.png"):
            continue
        who, pose = name.split("-")[1:]
        cut = mc.load(f"{name}-cutout.png")
        head = mc.selection(f"{name}-headmask.png")
        rest = mc.without_heads(cut, [head])
        (cx, cy), tall = mc.chin_of(solid_head(head))
        k = BODY_HEAD[who] / tall
        x0, x1, y0, y1 = mc.boxed(rest)
        piece = rest[y0:y1, x0:x1]
        mc.save(f"{who}-{pose}.png", mc.smaller(piece, min(1, k * DETAIL)))
        # drawn this tall, held by the chin
        OUT["bodies"][f"{who}_{pose}"] = dict(h=round((y1 - y0) * k, 1), at=at(cx - x0, cy - y0, x1 - x0, y1 - y0))


def solid_head(head):
    """A head selection with any thin strand trimmed off it (Mammy's relaxed picture has a wisp of hair
    down the side of her neck in it, and the bottom of that was taken for her chin): what is left is
    the head, and its lowest point is the chin."""
    sel = (head > 0.5).astype(np.uint8)
    knob = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (STRAND, STRAND))
    return cv2.morphologyEx(sel, cv2.MORPH_OPEN, knob).astype(np.float32)


# How wide (in the pixels sent to Adobe) a strand of a head selection can be and still be trimmed off.
STRAND = 21


def sheet(name, count):
    """The things on a sheet, left to right."""
    things = sorted(mc.pieces(mc.load(name), 3000), key=lambda p: p[0])
    assert len(things) >= count, f"{len(things)} things on {name}: there should be {count}"
    return [p for _, _, p in things]


def foot(piece):
    """The middle of the foot of a piece: the mean of what is in its lowest few rows."""
    a = piece[..., 3] > 0.5
    ys = np.where(a.any(axis=1))[0]
    low = a[ys.max() - max(2, int(len(ys) * 0.04)):ys.max() + 1]
    return float(np.where(low.any(axis=0))[0].mean()), float(ys.max())


def herb():
    """MM3: the plant, a leaf, the saucepan, the bowl and the wooden spoon."""
    if not has("MM3-herb-cutout.png"):
        return
    plant, leaf, pan, bowl, spoon = sheet("MM3-herb-cutout.png", 5)
    w, h, k = keep("plant.png", plant, -252)
    fx, fy = foot(plant)
    OUT["plant"] = dict(h=h, at=at(fx, plant.shape[0], plant.shape[1], plant.shape[0]))
    w, h, k = keep("leaf.png", leaf, -68)
    fx, fy = foot(leaf)
    OUT["leaf"] = dict(h=h, at=at(fx, fy, leaf.shape[1], leaf.shape[0]))
    for name, piece, drawn, spot, inside in (("pan", pan, 206, PAN_BODY, PAN_BUTTER), ("bowl", bowl, 290, None, BOWL_MOUTH)):
        w, h, k = keep(f"{name}.png", piece, drawn)
        fx = spot * piece.shape[1] if spot is not None else foot(piece)[0]
        OUT[name] = dict(w=w, at=at(fx, piece.shape[0], piece.shape[1], piece.shape[0]))
        # the ellipses inside it, from the spot it is held by (the middle of its foot)
        for part, (cx, cy, rx, ry) in inside.items():
            OUT[name][part] = dict(x=round((cx - fx / piece.shape[1]) * w, 1), y=round((cy - 1) * h, 1), rx=round(rx * w, 1), ry=round(ry * h, 1))
    # the spoon stands in the batter: only its handle, and the top of the bowl of it
    top = spoon[: int(spoon.shape[0] * SPOON_IN)]
    w, h, k = keep("spoon.png", top, -176)
    OUT["spoon"] = dict(h=h, at=[0.5, 1.0])


# Read off the pieces with a ruled grid, as fractions of each (across, down): where the body of the
# saucepan is across it (its handle goes off to the right), and the middle and the two radii of
# the butter in it; the mouth of the bowl, and the top of the batter in it.
PAN_BODY = 0.288
PAN_BUTTER = {"butter": (0.288, 0.247, 0.255, 0.129)}
BOWL_MOUTH = {"mouth": (0.49, 0.194, 0.483, 0.155), "batter": (0.49, 0.223, 0.439, 0.126)}
# How much of the spoon is above the batter.
SPOON_IN = 0.8


def things():
    """MM4: the chocolate, the tin of cocoa, (the dish, from above: not used), the knife, the plate
    and a brownie."""
    if not has("MM4-things-cutout.png"):
        return
    choc, tin, _, knife, plate, square = sheet("MM4-things-cutout.png", 6)
    for name, piece, drawn in (("choc", choc, 120), ("cocoa", tin, -96), ("plate", plate, 160), ("square", square, 66)):
        w, h, k = keep(f"{name}.png", piece, drawn)
        fx, fy = foot(piece)
        OUT[name] = dict(w=w, h=h, at=at(fx, fy, piece.shape[1], piece.shape[0]) if name == "square" else [0.5, 0.5])
    # the knife lies at a slant: it is turned level, blade to the left
    a = knife[..., 3] > 0.5
    ys, xs = np.where(a)
    angle = np.degrees(np.arctan(np.polyfit(xs, ys, 1)[0]))
    big = cv2.copyMakeBorder(knife, 60, 60, 60, 60, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    m = cv2.getRotationMatrix2D((big.shape[1] / 2, big.shape[0] / 2), angle, 1.0)
    level = mc.trim(cv2.warpAffine(big, m, (big.shape[1], big.shape[0]), flags=cv2.INTER_CUBIC))
    w, h, k = keep("knife.png", level, 210)
    # held under the middle of the blade (its edge is the foot of the picture)
    OUT["knife"] = dict(w=w, at=[0.3, 0.92], turned=round(float(angle), 2))


def glass():
    """MM4b: the glass dish from the side, its background taken off here and not by Adobe, so that
    it stays see-through. Its outline is drawn round it by hand (GLASS), the background is a smooth
    grey fitted from the picture outside that, and how far each pixel inside is from that grey is
    how solid the glass is there; where it is clear it keeps a faint tint, so that it is there."""
    im = mc.original("MM4b-dish.jpg")
    h, w = im.shape[:2]
    body = np.zeros((h, w), np.uint8)
    cv2.fillPoly(body, [np.array(GLASS, np.int32)], 1)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    out = cv2.dilate(body, np.ones((25, 25), np.uint8)) == 0
    out &= yy < 590    # (not the shadow under it)
    terms = lambda X, Y: np.stack([np.ones_like(X), X, Y, X * X, X * Y, Y * Y], -1)
    X, Y = xx / w, yy / h
    A = terms(X[out], Y[out])
    bg = np.zeros_like(im)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(A, im[..., c][out], rcond=None)
        bg[..., c] = terms(X, Y) @ coef
    diff = im - bg
    strength = np.abs(diff).max(axis=2)
    soft = cv2.GaussianBlur(body.astype(np.float32), (0, 0), 1.2)
    alpha = np.maximum(np.clip((strength - 0.015) / 0.1, 0, 1), 0.13) * soft
    # the colour that, laid over that grey with that alpha, gives the picture back; and where the
    # glass is clear, a little blue
    tint = np.array([0.80, 0.90, 0.93], np.float32)
    color = np.where(alpha[..., None] > 0.05, bg + diff / np.maximum(alpha[..., None], 0.05), tint)
    rgba = np.dstack([np.clip(color, 0, 1), alpha]).astype(np.float32)
    x0, y0 = min(p[0] for p in GLASS), min(p[1] for p in GLASS)
    x1, y1 = max(p[0] for p in GLASS), max(p[1] for p in GLASS)
    piece = rgba[y0:y1 + 1, x0:x1 + 1]
    w2, h2, k = keep("dish.png", piece, DISH_W)
    mid = (x0 + x1) / 2
    to_x = lambda x: round((x - mid) * k, 1)
    to_y = lambda y: round((y - y1) * k, 1)
    b, t = GLASS_INSIDE["bottom"], GLASS_INSIDE["top"]
    OUT["dish"] = dict(w=w2, h=h2, inside=dict(bottom=to_y(b[0]), top=to_y(t[0]), bottomX=[to_x(b[1]), to_x(b[2])], topX=[to_x(t[1]), to_x(t[2])]))


# How wide the dish is drawn (bigger than the paper one: the line has to be seen to pour to it).
DISH_W = 320

# MM4b, read off with a ruled grid: the outline of the dish (handles, rim and walls), and its inside:
# the top of the thick glass bottom, and the top of the walls under the rim, each with how far the
# inside goes across there (the walls slope out).
GLASS = [(48, 298), (58, 278), (95, 272), (200, 262), (230, 256), (1120, 256), (1150, 262), (1250, 272), (1290, 280), (1298, 298),
         (1290, 318), (1250, 330), (1200, 334), (1170, 470), (1150, 525), (1120, 548), (1080, 558), (265, 558), (225, 548), (195, 525),
         (178, 470), (150, 334), (100, 330), (58, 318)]
GLASS_INSIDE = {"bottom": (535, 255, 1085), "top": (340, 205, 1150)}


def trays():
    """MM5: the dish of brownies from above, raw, baked and burnt. They came standing up: each is
    turned on its side, to lie the way the cutting lines go."""
    if not has("MM5-trays-cutout.png"):
        return
    for name, piece in zip(("tray-raw", "tray", "tray-burnt"), sheet("MM5-trays-cutout.png", 3)):
        lying = np.ascontiguousarray(np.rot90(piece, 1))
        w, h, k = keep(f"{name}.png", lying, 304)
        OUT[name.replace("-", "_")] = dict(w=w, h=h)
    # the brownies inside the glass, from the middle of the dish (read off the baked one, lying down)
    x0, y0, x1, y1 = TRAY_INSIDE
    OUT["tray"]["inside"] = dict(x=round((x0 - 0.5) * w, 1), y=round((y0 - 0.5) * h, 1), w=round((x1 - x0) * w, 1), h=round((y1 - y0) * h, 1))


# The brownies inside the dish, lying down, as fractions of it (left, top, right, bottom).
TRAY_INSIDE = (0.127, 0.072, 0.873, 0.928)


def oven():
    """MM6: the oven. Its window is cut out, for the dish behind it to show through."""
    if not has("MM6-oven-cutout.png"):
        return
    cut = mc.load("MM6-oven-cutout.png")
    x0, x1, y0, y1 = mc.boxed(cut)
    piece = cut[y0:y1, x0:x1].copy()
    wx0, wx1, wy0, wy1 = OVEN_WINDOW
    hole = np.zeros(piece.shape[:2], np.uint8)
    cv2.rectangle(hole, (wx0 - x0 + 6, wy0 - y0 + 6), (wx1 - x0 - 6, wy1 - y0 - 6), 1, thickness=cv2.FILLED)
    hole = cv2.dilate(hole, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    piece[hole > 0, 3] = 0
    w, h, k = keep("oven.png", piece, 270)
    fx = (x1 - x0) / 2
    to = lambda x, y: [round((x - x0 - fx) * k, 1), round((y - y1) * k, 1)]
    OUT["oven"] = dict(w=w, window=dict(x=to(wx0, wy0)[0], y=to(wx0, wy0)[1], w=round((wx1 - wx0) * k, 1), h=round((wy1 - wy0) * k, 1)),
                       timer=dict(x=to(*OVEN_TIMER[:2])[0], y=to(*OVEN_TIMER[:2])[1], r=round(OVEN_TIMER[2] * k, 1)))


# In MM6, the window in the oven door (left, right, top, bottom) and the clock dial (x, y, radius).
OVEN_WINDOW = (316, 708, 458, 676)
OVEN_TIMER = (735, 303, 30)


def counter():
    """MM7: the top of the counter, a strip that repeats (the picture and the picture turned round)."""
    im = mc.original("MM7-counter.jpg")[COUNTER_ROWS[0]:COUNTER_ROWS[1]]
    strip = np.concatenate([im, im[:, ::-1]], axis=1)
    jpeg("counter.jpg", cv2.resize(strip, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA))
    OUT["counter"] = dict(size=[strip.shape[1], strip.shape[0]], edge=round((COUNTER_ROWS[2] - COUNTER_ROWS[0]) / (COUNTER_ROWS[1] - COUNTER_ROWS[0]), 3))


# In MM7, the rows of the counter: its back edge, the foot of its steel edge, and where the steel starts.
COUNTER_ROWS = (213, 448, 405)


def hotplate():
    """MM8: the hot plate the butter melts on."""
    if not has("MM8-hotplate-cutout.png"):
        return
    piece = max(sheet("MM8-hotplate-cutout.png", 1), key=lambda p: p.size)
    w, h, k = keep("hotplate.png", piece, 170)
    # (held under the middle of its base: the lowest thing in it is one of its feet)
    fx, fy = HOTPLATE_FOOT * piece.shape[1], foot(piece)[1]
    cx, cy = HOTPLATE_COIL
    OUT["hotplate"] = dict(w=w, at=at(fx, fy, piece.shape[1], piece.shape[0]),
                           coil=dict(x=round((cx - fx / piece.shape[1]) * w, 1), y=round((cy - fy / piece.shape[0]) * h, 1)))


# The middle of the hot plate's coil, and of its base, across it, as fractions of it.
HOTPLATE_COIL = (0.534, 0.342)
HOTPLATE_FOOT = 0.52


def cut():
    people()
    herb()
    things()
    glass()
    trays()
    oven()
    counter()
    hotplate()
    table = os.path.join(HERE, "cut.ts")
    with open(table, "w") as f:
        f.write("/** Where things are in this game's photos: how big each piece is drawn, where it is held, where a\n")
        f.write(" *  chin goes. Written by cut.py from the pictures themselves: do not edit by hand. */\n")
        f.write("export const CUT = " + json.dumps(OUT, indent=2) + ";\n")
    print("wrote", os.path.relpath(table, ROOT))


if __name__ == "__main__":
    if sys.argv[1:2] == ["send"]:
        send(sys.argv[2])
    else:
        cut()
