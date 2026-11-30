"""Cut this game's pictures: from what the owner sent and Adobe's cutouts of it
(art-src/games/cubicle) into the pieces the game loads (src/minis/cubicle/assets).

Run:  .venv/bin/python src/minis/cubicle/cut.py        (how the cutouts are made: docs/cutting.md)

It borrows the cutting tool's helpers (load, save, pieces, trim, selection,
head_only, without_heads, chin_of, ...) and points them at this game's own
folders, so nothing here reads or writes any other game's pictures.

What there is so far: the owner's photo of Dan, their boss, sent in the chat on 29
November 2026 (DAN-dan-and-wife.jpg: beside him is an elevator's control panel with a
green dress hung on it, "his wife, Ms. Elevator Controls"). It went to Adobe once,
whole, and came back as four files beside it:

    -cutout.png     the background off (Adobe took Dan, and only Dan, as the subject)
    -danmask.png    "the man in the navy suit"
    -headmask.png   the same man, Hair, Face, both ears and Beard
    -wifemask.png   "the stainless steel elevator control panel and the green dress hanging on it"

His wife was in the game, and the owner had her taken out (29 November 2026): her
selection is kept with the rest, and nothing is cut from it.

The photo stops below Dan's knees, and he stood behind a low cubicle wall to hide it,
which the owner said made no sense (30 November 2026). So Adobe extended the photo
downward ("generative expand", 340 pixels at the bottom), and gave him the rest of his
legs and a pair of black shoes: DAN-dan-full.jpg, its cutout (-full-cutout.webp, which
took the dress as well) and "the man in the navy suit and his black shoes"
(-full-danmask.png), which keeps him alone. His head is cut from the photo as it came.

And the owner's pictures from the prompts in the README, CU1 to CU8 (Nano Banana, in his
Drive, 30 November 2026). CU1 and CU2 are places, and are kept as they came. The other six
went to Adobe at twice their size (as JPEGs: not kept), and came back as

    CUn-...-cutout.webp     the background off, every one (kept as lossless WebP)
    CUn-...-headmask.png    the heads, all of them at once (Hair, Face, both ears, Beard): CU4, CU5, CU6
    CU6-branson-slingmask.png  "the wooden slingshot and its rubber band" Branson is holding (he gets
                            the game's own, made of pencils)

Every number below that is read off a picture is in the pixels of what went to Adobe.

Writes cut.ts: how big each piece is drawn, where it is held, where a chin goes, and the
rest of what the game has to know about a picture (where the lights are in the office, the
pin on the map, the prongs of the slingshot...).
"""
import json
import os
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import make_cutouts as mc  # noqa: E402

mc.SRC = os.path.join(ROOT, "art-src", "games", "cubicle")    # Adobe's cutouts and masks
mc.GEN = mc.SRC                                            # ...and the pictures they were made from
mc.OUT = os.path.join(HERE, "assets")                      # where the pieces go

PHOTO = "DAN-dan-and-wife"
PHOTO_FULL = "DAN-dan-full"
# How far from his chin to his feet he is drawn: as the brothers are (layout.ts).
TO_FEET = 204
# How tall Dan's head is drawn in the game, hair to chin, in the game's own pixels: the same
# as the brothers' (HEAD in layout.ts). His body is drawn at the size that makes it so.
HEAD = 62
# Everybody's faces are kept this tall, hair to chin, as they come (FACE in people.ts):
# his head is cut to the same size, and hung the same way.
FACE = 80
# How much finer than the game's own pixels a piece is kept (twice over for sharp screens).
DETAIL = 2.2

OUT = {}


def biggest(alpha):
    """Only the biggest piece of a selection (Adobe leaves crumbs)."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((alpha > 0.3).astype(np.uint8), 8)
    best = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    near = cv2.dilate((lab == best).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    return np.where(near, alpha, 0)


def dan():
    """Dan: his head, from his own photo, hung by the chin like everybody's; and the rest of him
    (the navy suit, down to his shoes), with his head off, held between his feet and drawn the size
    the brothers' bodies are, so far from the chin to the feet (TO_FEET)."""
    cut = mc.load(f"{PHOTO}-cutout.png")
    sel = mc.selection(f"{PHOTO}-headmask.png")
    (cx, cy), tall = mc.chin_of(sel)

    head = mc.head_only(cut, f"{PHOTO}-headmask.png")
    head[..., 3] = biggest(head[..., 3])
    x0, x1, y0, y1 = mc.boxed(head)
    piece = head[y0:y1, x0:x1]
    keep = min(1.0, FACE * DETAIL / tall)
    mc.save("dan-head.png", mc.smaller(piece, keep))
    OUT["danHead"] = dict(h=round((y1 - y0) * FACE / tall, 1), chin=[round((cx - x0) / (x1 - x0), 4), round((cy - y0) / (y1 - y0), 4)])

    # the rest of him, from the photo as Adobe extended it (the same pixels above, and his legs below)
    full = mc.load(f"{PHOTO_FULL}-cutout.webp")
    full[..., 3] = np.minimum(full[..., 3], np.clip(mc.selection(f"{PHOTO_FULL}-danmask.png") * 1.2, 0, 1))
    pad = np.zeros((full.shape[0], full.shape[1]), np.float32)
    pad[: sel.shape[0]] = sel
    body = mc.without_heads(full, [pad])
    body[..., 3] = biggest(body[..., 3])
    x0, x1, y0, y1 = mc.boxed(body)
    piece = body[y0:y1, x0:x1]
    ys, xs = np.where(piece[..., 3] > 0.5)
    foot = float(ys.max())
    low = xs[ys > foot - (foot - ys.min()) * 0.06]
    at = ((low.min() + low.max()) / 2, foot)
    k = TO_FEET / (foot - (cy - y0))
    mc.save("dan.png", mc.smaller(piece, min(1.0, k * DETAIL)))
    h, w = piece.shape[:2]
    OUT["dan"] = dict(h=round(h * k, 1), at=[round(at[0] / w, 4), round(at[1] / h, 4)], chin=[round((cx - x0 - at[0]) * k, 1), round((cy - y0 - at[1]) * k, 1)])
    print(f"  Dan, chin to feet, is {foot - (cy - y0):.0f} pixels in the photo: drawn {k:.3f} of a game pixel to each")


# ---- the places: kept as they came ------------------------------------------------------------

# The office (CU2), read off it: where the back wall meets the floor and the ceiling. The lights
# are found (the brightest things up in the ceiling).
OFFICE = dict(floor=476, ceiling=170)
# The map (CU1): where the office park's pin goes (its east edge, where the owner's map has it),
# the three tags on the dump (north, east, south), and where the two of them land on it.
AERIAL = dict(pin=(625, 235), tags=[(1010, 60), (1160, 300), (800, 520)], land=[(1050, 130), (1250, 420)])
# How wide the map is drawn (as wide as the paper one: wider than the widest page).
MAP_W = 1300


def places():
    from PIL import Image
    office = Image.open(os.path.join(mc.GEN, "CU2-office.jpg")).convert("RGB")
    bright = (np.asarray(office).max(axis=2) > 224).astype(np.uint8)
    bright[int(office.height * 0.3):] = 0
    n, _, st, _ = cv2.connectedComponentsWithStats(bright, 8)
    lights = sorted([int(x), int(y), int(x + w), int(y + h)] for x, y, w, h, a in st[1:] if a > 500)
    assert len(lights) == 3, f"{len(lights)} lights in the office: there should be three"
    OUT["office"] = dict(size=list(office.size), lights=lights, **OFFICE)
    aerial = Image.open(os.path.join(mc.GEN, "CU1-aerial.jpg")).convert("RGB")
    k = MAP_W / aerial.width
    mid = lambda p: [round((p[0] - aerial.width / 2) * k), round((p[1] - aerial.height / 2) * k)]
    OUT["aerial"] = dict(w=MAP_W, h=round(aerial.height * k), pin=mid(AERIAL["pin"]), tags=[mid(t) for t in AERIAL["tags"]], land=[mid(t) for t in AERIAL["land"]])
    for im, name in ((office, "office.jpg"), (aerial, "aerial.jpg")):
        path = os.path.join(mc.OUT, name)
        im.save(path, quality=84, optimize=True)
        print(name, im.size, os.path.getsize(path), "bytes")


# ---- the things on a sheet ---------------------------------------------------------------------

def things_on(sheet, min_area=1500):
    """The cutout of a sheet, and each separate thing on it, left to right: its mask on the sheet. (Adobe's
    cutouts of these are kept as lossless WebP: the same pixels, a fraction of the size.)"""
    cut = mc.load(f"{sheet}-cutout.webp")
    n, lab, st, _ = cv2.connectedComponentsWithStats((cut[..., 3] > 0.16).astype(np.uint8), 8)
    found = []
    for i in range(1, n):
        if st[i][cv2.CC_STAT_AREA] < min_area:
            continue
        found.append((int(st[i][0]), cv2.dilate((lab == i).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)))
    return cut, [m for _, m in sorted(found, key=lambda f: f[0])]


def piece_of(rgba, mask):
    """One thing off a sheet: the piece, and where its box is on the sheet (x0, x1, y0, y1)."""
    only = rgba.copy()
    only[~mask] = 0
    x0, x1, y0, y1 = mc.boxed(only)
    return only[y0:y1, x0:x1], (x0, x1, y0, y1)


def keep(name, piece, k, at, extra=None):
    """Save a piece drawn `k` game pixels to each of its own, held at `at` (on the piece); and its line
    in the table: how tall it is drawn, and where it is held, as fractions of it."""
    h, w = piece.shape[:2]
    mc.save(name, mc.smaller(piece, min(1.0, k * DETAIL)))
    row = dict(h=round(h * k, 1), at=[round(at[0] / w, 4), round(at[1] / h, 4)])
    row.update(extra or {})
    OUT.setdefault("pieces", {})[name.replace(".png", "")] = row
    return row


def row_of(panel, n):
    """A cubicle wall: `n` of the same panel in a row, each one's post against the next one's (the
    later one over the earlier, as if it stood a little nearer)."""
    h, w = panel.shape[:2]
    cols = np.where((panel[: int(h * 0.6), :, 3] > 0.5).any(axis=0))[0]    # (the panel itself, not its feet)
    step = int(cols.max() - cols.min())
    wall = np.zeros((h, w + step * (n - 1), 4), np.float32)
    for i in range(n):
        dst = wall[:, i * step:i * step + w]
        a, da = panel[..., 3:], dst[..., 3:]
        out = a + da * (1 - a)
        dst[..., :3] = np.where(out > 0, (panel[..., :3] * a + dst[..., :3] * da * (1 - a)) / np.maximum(out, 1e-6), 0)
        dst[..., 3:] = out
    return wall


def furniture():
    """CU3: the cubicle wall (two of the one panel in a row, for the back of his cubicle), the desk,
    the chair and the cooler."""
    cut, found = things_on("CU3-cubicle")
    assert len(found) == 4, f"{len(found)} things in CU3: there should be four"
    (panel, _), (desk, dbox), (chair, cbox), (cooler, _) = [piece_of(cut, m) for m in found]
    # how tall each is drawn: its height in the game (PART, DESK, SEAT_UP, COOLER in layout.ts)
    k = 256 / panel.shape[0]
    wall = row_of(panel, 2)
    keep("partition.png", wall, k, (wall.shape[1] / 2, wall.shape[0]))
    # the desk is held at the left end of its top: the first row that is nearly as wide as the desk is
    wide = (desk[..., 3] > 0.5).sum(axis=1)
    top = int(np.argmax(wide >= wide.max() * 0.85))
    left = float(np.where(desk[top + 4, :, 3] > 0.5)[0].min())
    keep("desk.png", desk, 142 / (desk.shape[0] - top), (left, top))
    # the chair is held at the middle of its seat (read off it: SEAT), its wheels on the floor 100 below
    sx, sy = SEAT[0] - cbox[0], SEAT[1] - cbox[2]
    keep("chair.png", chair, 100 / (chair.shape[0] - sy), (sx, sy))
    keep("cooler.png", cooler, 172 / cooler.shape[0], (cooler.shape[1] / 2, cooler.shape[0]))


# The middle of the chair's seat in CU3, read off it (tools/test/grid.py).
SEAT = (1905, 975)


def props():
    """CU7: a length of chain, the padlock, the slingshot, his bottle, the Adderall and the Vyvanse."""
    cut, found = things_on("CU7-things")
    assert len(found) == 6, f"{len(found)} things in CU7: there should be six"
    (chain, _), (lock, _), (sling, _), (bottle, _), (tablet, _), (capsule, _) = [piece_of(cut, m) for m in found]
    keep("chain.png", chain, 132 / chain.shape[1], (chain.shape[1] / 2, chain.shape[0] / 2))
    keep("lock.png", lock, 46 / lock.shape[0], (lock.shape[1] / 2, lock.shape[0] * 0.65))
    keep("adderall.png", tablet, 20 / tablet.shape[1], (tablet.shape[1] / 2, tablet.shape[0] / 2))
    keep("vyvanse.png", capsule, 32 / capsule.shape[1], (capsule.shape[1] / 2, capsule.shape[0] / 2))
    # the bottle: and where its blank white label is (the game writes on it)
    tone = mc.hsv(bottle)
    white = (tone[..., 1] < 0.08) & (tone[..., 2] > 0.85) & (bottle[..., 3] > 0.9)
    white[: int(bottle.shape[0] * 0.3)] = False                       # (not the cap)
    ys, xs = np.where(cv2.morphologyEx(white.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0)
    bh, bw = bottle.shape[:2]
    keep("bottle.png", bottle, 58 / bh, (bw / 2, bh), dict(label=[round(xs.min() / bw, 3), round(ys.min() / bh, 3), round(xs.max() / bw, 3), round(ys.max() / bh, 3)]))
    # the slingshot is held where the tape is, and the band goes from the tops of the two pencils
    tone = mc.hsv(sling)
    tape = (tone[..., 1] < 0.12) & (tone[..., 2] > 0.3) & (tone[..., 2] < 0.85) & (sling[..., 3] > 0.9)
    ys, xs = np.where(tape)
    grip = (float(np.median(xs)), float(np.median(ys)))
    solid = sling[..., 3] > 0.5
    h, w = solid.shape
    tips = []
    for half in (slice(0, w // 2), slice(w // 2, w)):
        ys, xs = np.where(solid[:, half])
        top = ys.min()
        tips.append((float(xs[ys <= top + 6].mean() + half.start), float(top + 8)))
    k = 74 / h
    keep("slingshot.png", sling, k, grip, dict(prongs=[[round((x - grip[0]) * k, 1), round((y - grip[1]) * k, 1)] for x, y in tips]))


def door_and_poster():
    """CU8: Dan's door (the game writes DAN on its brass plate) and the poster of a window, whose
    strip along the bottom said something of its own: it is painted out (the game writes WINDOW)."""
    cut, found = things_on("CU8-door-poster")
    assert len(found) == 2, f"{len(found)} things in CU8: there should be two"
    (door, _), (poster, _) = [piece_of(cut, m) for m in found]
    tone = mc.hsv(door)
    brass = (tone[..., 0] > 30) & (tone[..., 0] < 60) & (tone[..., 1] > 0.3) & (tone[..., 2] > 0.55) & (door[..., 3] > 0.9)
    brass[int(door.shape[0] * 0.5):] = False                          # (the plate, not the handle)
    ys, xs = np.where(cv2.morphologyEx(brass.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0)
    dh, dw = door.shape[:2]
    keep("door.png", door, 256 / dh, (dw / 2, dh), dict(plate=[round(xs.min() / dw, 3), round(ys.min() / dh, 3), round(xs.max() / dw, 3), round(ys.max() / dh, 3)]))
    # the strip: the rows near the foot of the poster that are paper all the way across, but for the words
    ph, pw = poster.shape[:2]
    tone = mc.hsv(poster)
    paper = (tone[..., 1] < 0.1) & (tone[..., 2] > 0.8)
    inner = slice(int(pw * 0.15), int(pw * 0.85))
    rows = [y for y in range(int(ph * 0.6), ph) if paper[y, inner].mean() > 0.6]
    y0, y1 = min(rows), max(rows)
    colour = np.median(poster[y0:y1 + 1][paper[y0:y1 + 1]][:, :3], axis=0)
    strip = poster[y0 + 3:y1 - 2, int(pw * 0.06):int(pw * 0.9)]
    strip[..., :3] = np.where((strip[..., 3:] > 0.5), colour, strip[..., :3])
    keep("poster.png", poster, 120 / ph, (pw / 2, ph / 2), dict(strip=[round(y0 / ph, 3), round(y1 / ph, 3)]))


# ---- the people: their heads off, for their own faces to go on ----------------------------------

# Each sheet: its figures left to right, and how each is held: at the middle of what he sits on
# ("seat"), by his feet ("feet"), by his hands up over his head ("hands"), or by his middle. And
# which one says how big they are all drawn: so far from the chin to the feet (as the paper bodies
# are: layout.ts), and seated, so far from the chin to the seat. "mirror" turns one round, to face
# the way the game has it facing.
PEOPLE = {
    "CU4-christian-sit": dict(who="christian", poses=["sit", "type", "wriggle"], hold=["seat"] * 3, size=("sit", 182)),
    "CU5-christian-loose": dict(who="christian", poses=["run", "dance", "perch", "hang"], hold=["feet", "feet", "feet", "hands"], size=("dance", 204), mirror=["run"]),
    "CU6-branson": dict(who="branson", poses=["stand", "smug", "walk", "lunge", "aim"], hold=["feet", "feet", "feet", "middle", "feet"], size=("stand", 204)),
}
# How far below the chin the seat is, seated (as the paper body has it).
SEAT_DROP = 92


def people(sheet):
    plan = PEOPLE[sheet]
    cut, _ = things_on(sheet)
    if sheet == "CU6-branson":
        # (the slingshot he came holding is not his: the game's own is put in his hand)
        sling = cv2.dilate((mc.selection("CU6-branson-slingmask.png") > 0.3).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
        cut[sling] = 0
    sel = mc.selection(f"{sheet}-headmask.png")
    n, lab, st, _ = cv2.connectedComponentsWithStats((sel > 0.5).astype(np.uint8), 8)
    heads = sorted((i for i in range(1, n) if st[i][cv2.CC_STAT_AREA] > 2000), key=lambda i: st[i][0])
    assert len(heads) == len(plan["poses"]), f"{len(heads)} heads on {sheet}"
    body = mc.without_heads(cut, [sel])
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats((body[..., 3] > 0.16).astype(np.uint8), 8)
    figures = sorted((i for i in range(1, n2) if st2[i][cv2.CC_STAT_AREA] > 20000), key=lambda i: st2[i][0])
    assert len(figures) == len(heads), f"{len(figures)} bodies and {len(heads)} heads on {sheet}"
    measured = []
    for pose, hold, fig, hd in zip(plan["poses"], plan["hold"], figures, heads):
        mask = cv2.dilate((lab2 == fig).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
        piece, (x0, x1, y0, y1) = piece_of(body, mask)
        (cx, cy), tall = mc.chin_of((lab == hd).astype(np.float32))
        solid = piece[..., 3] > 0.5
        ys, xs = np.where(solid)
        foot = ys.max()
        # (between his feet: those within a little of the floor, both of them standing, the one he is on, leaping)
        low = xs[ys > foot - (foot - ys.min()) * 0.06]
        measured.append(dict(pose=pose, hold=hold, piece=piece, chin=(cx - x0, cy - y0), foot=float(foot),
                             feet_x=float(low.min() + low.max()) / 2, tall=tall, solid=solid))
    # how big they are all drawn: the one this sheet is sized by, so far from his chin to his feet
    # (seated, that is the seat's drop and his shins, as the paper body has them: 92 and 90)
    ref = next(m for m in measured if m["pose"] == plan["size"][0])
    k = plan["size"][1] / (ref["foot"] - ref["chin"][1])
    for m in measured:
        piece, (cx, cy) = m["piece"], m["chin"]
        h, w = piece.shape[:2]
        ys, xs = np.where(m["solid"])
        if m["hold"] == "seat":
            at = (cx, cy + SEAT_DROP / k)
        elif m["hold"] == "feet":
            at = (m["feet_x"], m["foot"])
        elif m["hold"] == "hands":
            at = ((xs.min() + xs.max()) / 2, float(ys.min()))
        else:
            at = ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)
        extra = {}
        # (for the walking pose, where his front hand is, for the chain; aiming, the fist the slingshot goes in)
        if m["pose"] in ("walk", "aim"):
            band = (ys > cy) & (ys < cy + (m["foot"] - cy) * 0.45)
            fx = xs[band].max()
            near = band & (xs > fx - 30)
            extra["hand"] = [round((fx - 14 - at[0]) * k, 1), round((float(ys[near].mean()) - at[1]) * k, 1)]
        if m["pose"] in plan.get("mirror", []):
            piece = piece[:, ::-1].copy()
            cx, at = w - cx, (w - at[0], at[1])
        mid = ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)
        if m["pose"] in plan.get("mirror", []):
            mid = (w - mid[0], mid[1])
        extra.update(chin=[round((cx - at[0]) * k, 1), round((cy - at[1]) * k, 1)], middle=[round((mid[0] - at[0]) * k, 1), round((mid[1] - at[1]) * k, 1)],
                     head=round(m["tall"] * k, 1))
        keep(f"{plan['who']}-{m['pose']}.png", piece, k, at, extra)


def cut():
    dan()
    places()
    furniture()
    props()
    door_and_poster()
    for sheet in PEOPLE:
        people(sheet)
    table = os.path.join(HERE, "cut.ts")
    with open(table, "w") as f:
        f.write("/** Where things are in this game's photos: how big each piece is drawn, where it is held, where a chin\n")
        f.write(" *  goes. Written by cut.py from the pictures themselves: do not edit by hand. */\n")
        f.write("export const CUT = " + json.dumps(OUT, indent=2) + ";\n")
    print("wrote", os.path.relpath(table, ROOT))


if __name__ == "__main__":
    cut()
