"""Cut this game's pictures: from what the owner sent and Adobe's cutouts of it
(art-src/games/tucknroll) into the pieces the game loads (src/minis/tucknroll/assets).

Run:  .venv/bin/python src/minis/tucknroll/cut.py        (how the cutouts are made: docs/cutting.md)
      .venv/bin/python src/minis/tucknroll/cut.py send <folder>    (what goes to Adobe)

It borrows the cutting tool's helpers (load, save, pieces, trim, selection,
head_only, without_heads, chin_of, ...) and points them at this game's own
folders, so nothing here reads or writes any other game's pictures.
"""
import os
import shutil
import sys

import cv2  # noqa: F401
import numpy as np  # noqa: F401

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import make_cutouts as mc  # noqa: E402

mc.SRC = os.path.join(ROOT, "art-src", "games", "tucknroll")    # Adobe's cutouts and masks
mc.GEN = mc.SRC                                                 # ...and the pictures they were made from
mc.OUT = os.path.join(HERE, "assets")                           # where the pieces go

# What goes to Adobe. The two boys one at a time, cut off the sheet they came on (left, top,
# right, bottom, in the sheet's own pixels) and made bigger (DOUBLED), so that Adobe can find
# the chin: each is sent for its background off (-cutout.png) and its head selected
# (-headmask.png: Hair, Face and both ears), because their own faces go on instead. Everybody
# else keeps the face they came with, and goes whole with the rest of their sheet, for its
# background only; the crossing guard is sent for her STOP sign as well (-signmask.png), which
# is a piece of its own. Adobe's answers are the size of what it was sent, and are kept beside
# the sheets. (TR3 is two photos stitched side by side, at x 672: each box keeps clear of it.)
PEOPLE = {
    "TR2a-christian-ball": ("TR2-balls.jpg", (40, 110, 650, 670), "the boy"),
    "TR2b-branson-ball": ("TR2-balls.jpg", (700, 110, 1320, 670), "the boy"),
    "TR3a-christian-sit": ("TR3-sitting.jpg", (170, 50, 570, 730), "the boy"),
    "TR3b-branson-sit": ("TR3-sitting.jpg", (830, 55, 1230, 730), "the boy"),
}
WHOLE = ["TR1-suburban.jpg", "TR4-guard.jpg", "TR7-kids.jpg", "TR8-classmates.jpg", "TR9-teacher.jpg",
         "TR10-outside.jpg", "TR11-inside.jpg"]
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


# ---- what is written ---------------------------------------------------------------------------

OUT = {}
# How much finer than the game's own pixels a piece is kept (it is drawn bigger still, and twice
# over for sharp screens).
DETAIL = 2.6


def has(*names):
    """Whether Adobe's answers for these are here yet (each step waits for its own)."""
    return all(os.path.exists(os.path.join(mc.SRC, n)) for n in names)


def jpeg(name, rgb, quality=86):
    from PIL import Image
    im = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8), "RGB")
    path = os.path.join(mc.OUT, name)
    im.save(path, quality=quality, optimize=True)
    print(name, im.size[0], "x", im.size[1], os.path.getsize(path), "bytes")


def keep(name, piece, scale):
    """Save a piece at the size it is drawn (times DETAIL), and say how big that is, in the game's pixels."""
    mc.save(f"{name}.png", mc.smaller(piece, min(1, scale * DETAIL)))
    return round(piece.shape[0] * scale, 1)


def foot(piece, middle=False):
    """Where something stands: the middle of its lowest part (or, for something on legs, the middle of
    all of it), as fractions of the piece."""
    ys, xs = np.where(piece[..., 3] > 0.3)
    low = ys > ys.max() - (ys.max() - ys.min()) * 0.04
    x = (xs.min() + xs.max()) / 2 if middle else float(np.median(xs[low]))
    return [round(float(x) / piece.shape[1], 4), round(float(ys.max()) / piece.shape[0], 4)]


def sheet(name, n, min_area=3000):
    """The pieces on a sheet, left to right; there must be `n` of them."""
    found = sorted(mc.pieces(mc.load(name), min_area), key=lambda p: p[0])
    assert len(found) == n, f"{len(found)} pieces on {name}: there should be {n}"
    return [p for _, _, p in found]


def standing(name, piece, tall, middle=False):
    """Somebody or something that stands on the floor: drawn `tall` from its feet to its top."""
    ys = np.where(piece[..., 3] > 0.3)[0]
    scale = tall / float(ys.max() - ys.min())
    h = keep(name, piece, scale)
    return dict(h=h, at=foot(piece, middle)), scale


# ---- the Suburban (TR1) ----------------------------------------------------------------------------

# How wide it is drawn, in the game's pixels; and, read off the picture with tools/test/grid.py:
# the ground under its wheels, the middle of each wheel and how big a tyre is, the foot of each
# window and where along it a head goes (Mom at the wheel, Christian in the back door, Branson in
# the back), and the back door's outline (it is hinged at its front edge, on the right).
SUB_W = 520
GROUND = 635
WHEELS = [(348, 548), (1078, 548)]
TYRE = 86
WINDOWS = {"mom": (760, 355), "christian": (582, 352), "branson": (318, 345)}
DOOR = [(488, 238), (686, 236), (686, 534), (478, 534), (476, 290)]


def suburban():
    if not has("TR1-suburban-cutout.png"):
        return
    from PIL import Image, ImageDraw
    cut = mc.load("TR1-suburban-cutout.png")
    # (its windows are glass, and some of the sky behind came through them: shut that in)
    cut = mc.seal_glass(cut, mc.original("TR1-suburban.jpg"), 0.6)
    x0, x1, y0, y1 = mc.boxed(cut)
    k = SUB_W / (x1 - x0)
    middle = (WHEELS[0][0] + WHEELS[1][0]) / 2
    rel = lambda p: [round((p[0] - middle) * k, 1), round((p[1] - GROUND) * k, 1)]
    # the back door, cut out by its outline, to swing open by itself...
    h, w = cut.shape[:2]
    outline = Image.new("L", (w, h), 0)
    ImageDraw.Draw(outline).polygon(DOOR, fill=255)
    hole = cv2.GaussianBlur(np.asarray(outline, np.float32) / 255, (0, 0), 0.8)
    door = cut.copy()
    door[..., 3] *= hole
    dx0, dx1, dy0, dy1 = mc.boxed(door)
    keep("sub-door", door[dy0:dy1, dx0:dx1], k)
    # ...and the doorway behind it, dark, with the back of the seat in it
    body = cut.copy()
    inside = np.array([0.13, 0.11, 0.1], np.float32)
    body[..., :3] = body[..., :3] * (1 - hole[..., None]) + inside * hole[..., None]
    sx0, sx1 = min(p[0] for p in DOOR) + 14, max(p[0] for p in DOOR) - 10
    sy0, sy1 = 330, 470
    seat = np.zeros((h, w), np.float32)
    seat[sy0:sy1, sx0:sx1] = 1
    seat = cv2.GaussianBlur(seat, (0, 0), 6) * hole
    body[..., :3] = body[..., :3] * (1 - seat[..., None] * 0.6) + np.array([0.32, 0.3, 0.28], np.float32) * seat[..., None] * 0.6
    keep("sub", body[y0:y1, x0:x1], k)
    # a wheel, round, to turn over the ones in the picture as it drives
    cx, cy = WHEELS[0]
    yy, xx = np.mgrid[0:h, 0:w]
    disc = np.clip(TYRE + 0.5 - np.hypot(xx - cx, yy - cy), 0, 1)
    wheel = cut.copy()
    wheel[..., 3] = disc
    keep("sub-wheel", wheel[cy - TYRE - 1:cy + TYRE + 2, cx - TYRE - 1:cx + TYRE + 2], k)
    OUT["sub"] = dict(
        w=SUB_W, at=[round((middle - x0) / (x1 - x0), 4), round((GROUND - y0) / (y1 - y0), 4)],
        windows={who: rel(p) for who, p in WINDOWS.items()}, wheels=[rel(p) for p in WHEELS], tyre=round(TYRE * k, 1),
        door=dict(x0=rel((dx0, 0))[0], x1=rel((dx1, 0))[0], y0=rel((0, dy0))[1], y1=rel((0, dy1))[1]),
        head=round((355 - 250) * k, 1),
    )


# ---- Christian and Branson (TR2, TR3) ---------------------------------------------------------------

# Rolled up, a boy is drawn so that the round of him is a ball this big across (his middle is the
# middle of all of him, head and all, and he turns round it). Sitting, the seat of a chair is this
# high above the floor, in the game's pixels (SEAT in layout.ts).
BALL_ACROSS = 74
SEAT_HIGH = 44


def ball(name, who):
    cut = mc.load(f"{name}-cutout.png")
    head = mc.selection(f"{name}-headmask.png")
    rest = mc.without_heads(cut, [head])
    (cx, cy), tall = mc.chin_of(head)
    ys, xs = np.where(cut[..., 3] > 0.3)
    mx, my = float(xs.mean()), float(ys.mean())                  # the middle of all of him
    across = 2 * np.sqrt(len(xs) / np.pi)                         # as round as he is
    scale = BALL_ACROSS / across
    x0, x1, y0, y1 = mc.boxed(rest)
    piece = rest[y0:y1, x0:x1]
    h = keep(f"ball-{who}", piece, scale)
    OUT.setdefault("ball", {})[who] = dict(
        h=h, at=[round((mx - x0) / (x1 - x0), 4), round((my - y0) / (y1 - y0), 4)],
        chin=[round((cx - mx) * scale, 1), round((cy - my) * scale, 1)], head=round(tall * scale, 1))


def sheet_head(mask, box):
    """A head selected on the whole sheet, brought to the boy's own picture (cut off the sheet, made bigger)."""
    m = mc.selection(mask)
    x0, y0, x1, y1 = box
    return cv2.resize(m[y0:y1, x0:x1], ((x1 - x0) * DOUBLED, (y1 - y0) * DOUBLED), interpolation=cv2.INTER_LINEAR)


def seat_of(piece):
    """Where somebody sitting on nothing sits: the lowest of the back half of them (the seat of their
    pants), the floor under their feet, and the tip of the hand they hold out in front."""
    a = piece[..., 3] > 0.3
    ys, xs = np.where(a)
    left, right = xs.min(), xs.max()
    back = xs < left + (right - left) * 0.35
    seat_y = float(ys[back].max())
    seat_x = float(np.median(xs[back & (ys > seat_y - 6)]))
    floor = float(ys.max())
    above = ys < seat_y - 40
    j = int(np.argmax(np.where(above, xs, -1)))
    return (seat_x, seat_y), floor, (float(xs[j]), float(ys[j]))


def sitting(name, piece, head=None):
    """Somebody sitting on nothing, to be sat on a chair: held where they sit, at the size that puts the
    seat SEAT_HIGH above the floor. Their head is taken off if `head` is given."""
    rest = mc.without_heads(piece, [head]) if head is not None else piece
    (sx, sy), floor, (hx, hy) = seat_of(piece)
    scale = SEAT_HIGH / (floor - sy)
    x0, x1, y0, y1 = mc.boxed(rest)
    out = dict(h=keep(name, rest[y0:y1, x0:x1], scale), at=[round((sx - x0) / (x1 - x0), 4), round((sy - y0) / (y1 - y0), 4)],
               reach=round((hx - sx) * scale, 1), desk=round((floor - hy) * scale, 1))
    if head is not None:
        (cx, cy), tall = mc.chin_of(head)
        out.update(chin=[round((cx - sx) * scale, 1), round((cy - sy) * scale, 1)], head=round(tall * scale, 1))
    return out


def boys():
    for name, who in (("TR2a-christian-ball", "christian"), ("TR2b-branson-ball", "branson")):
        if has(f"{name}-cutout.png", f"{name}-headmask.png"):
            ball(name, who)
    for name, who, side in (("TR3a-christian-sit", "christian", "left"), ("TR3b-branson-sit", "branson", "right")):
        if has(f"{name}-cutout.png", f"TR3-sitting-headmask-{side}.png"):
            head = sheet_head(f"TR3-sitting-headmask-{side}.png", PEOPLE[name][1])
            OUT.setdefault("sit", {})[who] = sitting(f"sit-{who}", mc.load(f"{name}-cutout.png"), head)


# ---- everybody else -------------------------------------------------------------------------------

# How tall each is drawn, from the floor to the top of their head, in the game's pixels.
TALL = {"guard": 230, "teacher": 236, "kid": 150}
# The crossing guard's STOP sign is cut from her hand left of this (in her picture's pixels), and
# turns round her grip on its handle, here.
SIGN_CUT = 222
GRIP = (258, 544)


def everybody():
    if has("TR4-guard-cutout.png", "TR4-guard-signmask.png"):
        cut = mc.load("TR4-guard-cutout.png")
        h, w = cut.shape[:2]
        sign = mc.selection("TR4-guard-signmask.png") > 0.5
        ys, xs = np.where(sign)
        box = np.zeros((h, w), bool)
        box[ys.min() - 8:ys.max() + 9, :SIGN_CUT] = True
        paddle = cut.copy()
        paddle[~box, 3] = 0
        her = cut.copy()
        her[box, 3] = 0
        x0, x1, y0, y1 = mc.boxed(her)
        her = her[y0:y1, x0:x1]
        info, scale = standing("guard", her, TALL["guard"])
        fx, fy = info["at"]
        feet = (x0 + fx * her.shape[1], y0 + fy * her.shape[0])
        px0, px1, py0, py1 = mc.boxed(paddle)
        size = keep("stop", paddle[py0:py1, px0:px1], scale)
        mid = (float(xs.mean()), float(ys.mean()))
        info.update(hand=[round((GRIP[0] - feet[0]) * scale, 1), round((GRIP[1] - feet[1]) * scale, 1)])
        OUT["guard"] = info
        OUT["stop"] = dict(h=size, at=[round((GRIP[0] - px0) / (px1 - px0), 4), round((GRIP[1] - py0) / (py1 - py0), 4)],
                           sign=[round((mid[0] - GRIP[0]) * scale, 1), round((mid[1] - GRIP[1]) * scale, 1)],
                           r=round((ys.max() - ys.min()) / 2 * scale, 1))
    if has("TR7-kids-cutout.png"):
        kids = sheet("TR7-kids-cutout.png", 4)
        ys = np.where(kids[0][..., 3] > 0.3)[0]
        scale = TALL["kid"] / float(ys.max() - ys.min())
        OUT["kids"] = [dict(h=keep(f"kid{i}", p, scale), at=foot(p)) for i, p in enumerate(kids)]
    if has("TR8-classmates-cutout.png"):
        OUT["mates"] = [sitting(f"mate{i}", p) for i, p in enumerate(sheet("TR8-classmates-cutout.png", 2))]
    if has("TR9-teacher-cutout.png"):
        two = sheet("TR9-teacher-cutout.png", 2)
        ys = np.where(two[0][..., 3] > 0.3)[0]
        scale = TALL["teacher"] / float(ys.max() - ys.min())
        OUT["teacher"] = [dict(h=keep(name, p, scale), at=foot(p)) for name, p in zip(("teacher", "teacher-point"), two)]


# ---- things ---------------------------------------------------------------------------------------

# How tall each thing is drawn, in the game's pixels: the ones in the way as tall as the game
# takes them to be (SPECS in TucknrollMini.ts); the bucket by the bucket, not the mop in it.
THING_TALL = {"sign": 116, "backpack": 36, "can": 60, "sprinkler": 22, "flag": 300,
              "wetfloor": 60, "desk": None, "chair": None}
BUCKET = 50
TABLE_UNDER = 110


def things():
    if has("TR10-outside-cutout.png"):
        out = sheet("TR10-outside-cutout.png", 5)
        for name, p in zip(("sign", "backpack", "can", "sprinkler", "flag"), out):
            OUT[name], _ = standing(name, p, THING_TALL[name], middle=name != "flag")
        # where the blank panel of the sign is, for the game to letter it
        p = out[0]
        tone = mc.hsv(p)
        blue = (tone[..., 0] > 200) & (tone[..., 0] < 250) & (tone[..., 1] > 0.4) & (p[..., 3] > 0.9)
        ys, xs = np.where(blue)
        h, w = p.shape[:2]
        OUT["sign"]["panel"] = [round(float(xs.min()) / w, 4), round(float(ys.min()) / h, 4), round(float(xs.max()) / w, 4), round(float(ys.max()) / h, 4)]
    if has("TR11-inside-cutout.png"):
        bucket, wet, table, desk, chair = sheet("TR11-inside-cutout.png", 5)
        # the bucket by its own height (the mop sticks up out of it)
        a = bucket[..., 3] > 0.3
        ys, xs = np.where(a)
        right = xs > xs.min() + (xs.max() - xs.min()) * 0.55            # (its far side has no mop over it)
        scale = BUCKET / float(ys.max() - ys[right].min())
        OUT["bucket"] = dict(h=keep("bucket", bucket, scale), at=foot(bucket, True))
        OUT["wetfloor"], _ = standing("wetfloor", wet, THING_TALL["wetfloor"], middle=True)
        # the table by the underside of its top; the desk by the top of it, as high as a boy's hand
        # rests (the height his picture says); the chair by its seat
        rows = np.where(table[..., 3].mean(axis=1) > 0.6)[0]              # the top: the rows it fills across
        ys = np.where(table[..., 3] > 0.3)[0]
        scale = TABLE_UNDER / float(ys.max() - rows.max())
        OUT["table"] = dict(h=keep("table", table, scale), at=foot(table, True), w=round(table.shape[1] * scale, 1),
                            top=round((ys.max() - rows.min()) * scale, 1))
        hand = OUT.get("sit", {}).get("christian", {}).get("desk", 80) - 3
        rows = np.where(desk[..., 3].mean(axis=1) > 0.6)[0]
        ys = np.where(desk[..., 3] > 0.3)[0]
        scale = hand / float(ys.max() - rows.min())
        OUT["desk"] = dict(h=keep("desk", desk, scale), at=foot(desk, True), w=round(desk.shape[1] * scale, 1))
        # (the chair's seat: the lowest row that is mostly chair, below its back)
        a = chair[..., 3] > 0.3
        ys = np.where(a)[0]
        fill = a.mean(axis=1)
        seat = int(np.where(fill > 0.55)[0].min())
        scale = SEAT_HIGH / float(ys.max() - seat)
        OUT["chair"] = dict(h=keep("chair", chair, scale), at=foot(chair, True), w=round(chair.shape[1] * scale, 1))


# ---- the places (TR5, TR6) ------------------------------------------------------------------------

# The school's front: from the top of its roof to the foot of its walls (the sky and the grass are
# cut off), and then the same turned round beside it, so that it repeats with no seam.
SCHOOL = (136, 630)
# The classroom: where the floor meets the wall (the foot of the baseboard) and where the board's
# green is, read off the picture with tools/test/grid.py. The posters on the right (a calendar, the
# weather, the numbers) and its clock (the game has its own, top right) are painted out with the plain
# wall from the left, where the window goes; and
# the floor is made deeper by the same floor turned over under it.
ROOM_FLOOR = 565
BOARD = (352, 180, 1140, 408)
POSTERS = (1150, 122, 1412, 432)
WALL_FROM = 50


def places():
    school = mc.original("TR5-school.jpg")[SCHOOL[0]:SCHOOL[1]]
    jpeg("school.jpg", np.concatenate([school, school[:, ::-1]], axis=1))
    OUT["school"] = dict(h=SCHOOL[1] - SCHOOL[0], w=school.shape[1] * 2)
    room = mc.original("TR6-classroom.jpg").copy()
    x0, y0, x1, y1 = POSTERS
    patch = room[y0:y1, WALL_FROM:WALL_FROM + (x1 - x0)].copy()
    # (the wall on the left is lit more brightly: each row of the patch is brought to the light of the
    # wall beside where it goes, on the right of it)
    beside = room[y0:y1, x1 + 6:x1 + 70].mean(axis=1)
    own = patch.mean(axis=1)
    patch *= cv2.GaussianBlur((beside / np.maximum(own, 1e-3))[:, None, :], (0, 0), 6)
    edge = np.ones((y1 - y0, x1 - x0), np.float32)
    edge = cv2.GaussianBlur(cv2.erode(edge, np.ones((13, 13), np.uint8)), (0, 0), 4)
    room[y0:y1, x0:x1] = room[y0:y1, x0:x1] * (1 - edge[..., None]) + patch * edge[..., None]
    floor = room[ROOM_FLOOR:]
    room = np.concatenate([room, floor[::-1]], axis=0)
    jpeg("room.jpg", room)
    OUT["room"] = dict(h=room.shape[0], w=room.shape[1], floor=ROOM_FLOOR, board=list(BOARD))


def cut():
    import json
    suburban()
    boys()
    everybody()
    things()
    places()
    table = os.path.join(HERE, "cut.ts")
    with open(table, "w") as f:
        f.write("/** Where things are in this game's photos: how big each piece is, where it is held, where a chin\n")
        f.write(" *  goes. Written by cut.py from the pictures themselves: do not edit by hand. */\n")
        f.write("export const CUT = " + json.dumps(OUT, indent=2) + ";\n")
    print("wrote", os.path.relpath(table, ROOT))


if __name__ == "__main__":
    if sys.argv[1:2] == ["send"]:
        send(sys.argv[2])
    else:
        cut()
