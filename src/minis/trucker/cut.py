"""Cut this game's pictures: from what the owner sent and Adobe's cutouts of it
(art-src/games/trucker) into the pieces the game loads (src/minis/trucker/assets),
and write the table of where everything is in them (src/minis/trucker/bodies.ts).

Run:  .venv/bin/python src/minis/trucker/cut.py        (how the cutouts are made: docs/cutting.md)

It borrows the cutting tool's helpers (load, save, selection, without_heads, chin_of,
head_only...) and points them at this game's own folders, so nothing here reads or
writes any other game's pictures.

What there is (the prompts are in README.md):

  TK1, TK2, TK3   Bill, four poses a sheet. His head is taken off (Adobe selected the
                  four heads on each sheet), and the game hangs his own face at the chin.
  TK4             The trucker, four poses. He keeps his head; the selection of it says
                  where his chin is, for what he says to come from.
  TK5, TK6        The trucker's other five poses: NOT MADE YET. Until they are, each is
                  one of the four there are (STAND_INS), and the table says so.
  TK7, TK9        The office and the yard: backdrops, made wide enough for any screen and
                  deep enough for the page by mirror images of their own edges.
  TK8, TK8D, E    The desk and what is on it; the door, shut and open.
  TK10, TK11      The big rig, two drums and the pallets; the crowd.
"""
import os
import sys

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import make_cutouts as mc  # noqa: E402

mc.SRC = os.path.join(ROOT, "art-src", "games", "trucker")   # Adobe's cutouts and masks
mc.GEN = mc.SRC                                              # ...and the pictures they were made from
mc.OUT = os.path.join(HERE, "assets")                        # where the pieces go

BILL_SHEETS = [("TK1-bill-sheet1", ["mic", "point", "yell", "stance"]),
               ("TK2-bill-sheet2", ["knuckles", "neck", "box", "flex"]),
               ("TK3-bill-sheet3", ["shock", "cover", "sorry", "shake"])]
MAN_SHEETS = [("TK4-trucker-sheet1", ["storm", "point", "fist", "thumb"]),
              ("TK5-trucker-sheet2", ["yell", "knuckles", "folded", "shake"])]
# The pose on each of his sheets that he stands up straightest in: each sheet is drawn to the size
# that makes him MAN_TALL in it (the two sheets were made separately, and need not match).
MAN_STANDS = {"TK4-trucker-sheet1": "point", "TK5-trucker-sheet2": "folded"}
# The trucker's poses that have no photo yet, and the photo each borrows meanwhile.
STAND_INS = {"lunge": "storm"}
# His face on the VS screen: everything of him above the collar of his shirt, in this pose.
MUG = ("TK5-trucker-sheet2", "yell")
# How big they are drawn: Bill's chin this high above the floor when he stands on the radio,
# and the trucker this tall, cap to boots, pointing (a head shorter than Bill, as the story has it).
BILL_CHIN = 252
MAN_TALL = 272
# Where the working hand is: the end of the arm, this way.
HANDS = {("bill", "shake"): "right", ("man", "point"): "left", ("man", "storm"): "left", ("man", "shake"): "left"}

# The backdrops: how big each is drawn (game pixels to one of the photo's), and the rows and
# columns in the photo that the game puts things by.
OFFICE = dict(src="TK7-office.jpg", scale=0.7, wall=(92, 1248), plain=(950, 1240), floor=630, mid=672,
              glass=(690, 320, 915, 410))
YARD = dict(src="TK9-yard.jpg", scale=0.72, dock=440, dirt=515, mid=746)
# ...and how far they must reach: past the widest screen, and down past the bottom of the page.
WIDEST = 1240 + 2 * 48 + 40
DEEPEST = 540 + 48


def figures(rgba, count, min_area=6000):
    """The separate figures on a sheet, left to right: for each, its box in the sheet and the piece."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((rgba[..., 3] > 0.3).astype(np.uint8), 8)
    big = sorted((i for i in range(1, n) if st[i][4] > min_area), key=lambda i: st[i][0])
    assert len(big) == count, f"{len(big)} figures, not {count}"
    out = []
    for i in big:
        near = cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
        piece = rgba.copy()
        piece[~near] = 0
        ys, xs = np.where(piece[..., 3] > 0.08)
        x0, x1, y0, y1 = max(0, xs.min() - 2), xs.max() + 3, max(0, ys.min() - 2), ys.max() + 3
        out.append(((x0, y0, x1, y1), piece[y0:y1, x0:x1]))
    return out


def heads_of(sheet, count):
    """Adobe's selection of the heads on a sheet, one mask each, left to right."""
    sel = (mc.selection(f"{sheet}-headmask.png") > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(sel, 8)
    big = max(st[i][4] for i in range(1, n))
    found = sorted((i for i in range(1, n) if st[i][4] > big * 0.4), key=lambda i: st[i][0])
    assert len(found) == count, f"{sheet}: {len(found)} heads"
    return [(lab == i).astype(np.float32) for i in found]


def spot_of(piece):
    """Where a figure stands: the middle of its feet (the bottom tenth of it), at the bottom."""
    ys, xs = np.where(piece[..., 3] > 0.3)
    feet = xs[ys > ys.max() - piece.shape[0] * 0.1]
    return (float(feet.min() + feet.max()) / 2, float(ys.max()))


def hand_of(piece, way):
    ys, xs = np.where(piece[..., 3] > 0.3)
    end = xs > xs.max() - 8 if way == "right" else xs < xs.min() + 8
    return float(xs[end].mean()), float(ys[end].mean())


def tilt_of(head, chin):
    ys, xs = np.where(head > 0.5)
    return float(np.arctan2(-(chin[0] - xs.mean()), chin[1] - ys.mean()))


def people(pieces, bodies):
    """Bill's bodies, without their heads, and the trucker's, with his."""
    scale = {}
    for who, sheets in (("bill", BILL_SHEETS), ("man", MAN_SHEETS)):
        for sheet, poses in sheets:
            cut = mc.load(f"{sheet}-cutout.png")
            heads = heads_of(sheet, len(poses))
            body = mc.without_heads(cut, heads) if who == "bill" else cut
            found = figures(body, len(poses))
            for pose, head, ((x0, y0, x1, y1), piece) in zip(poses, heads, found):
                (cx, cy), tall = mc.chin_of(head)
                tilt = tilt_of(head, (cx, cy))
                if who == "bill":
                    # His bodies have their heads turned a little to the right, so the point of the chin
                    # that came off is in front of the neck. His own face is square to the camera, and is
                    # hung over the middle of the jaw instead (the lower part of what came off), and a
                    # little lower, so that no gap shows under it.
                    ys, xs = np.where(head > 0.5)
                    cx = float(xs[ys > ys.min() + (ys.max() - ys.min()) * 0.6].mean())
                    cy += 3
                spot = spot_of(piece)
                at = (spot[0] + x0, spot[1] + y0)
                if who == "bill" and pose == "mic":
                    scale["bill"] = BILL_CHIN / (at[1] - cy)
                if who == "man" and MAN_STANDS[sheet] == pose:
                    ys, _ = np.where(head > 0.5)
                    scale[sheet] = MAN_TALL / (at[1] - ys.min())
                mc.save(f"{who}-{pose}.png", piece)
                entry = dict(file=f"{who}-{pose}.png", sheet=sheet, at=(spot[0] / piece.shape[1], spot[1] / piece.shape[0]),
                             chin=(cx - at[0], cy - at[1]), tilt=tilt, tall=tall)
                if (who, pose) in HANDS:
                    hx, hy = hand_of(piece, HANDS[(who, pose)])
                    entry["hand"] = (hx - spot[0], hy - spot[1])
                bodies[(who, pose)] = entry
                if (sheet, pose) == MUG:
                    mug(cut, head, sheet)
    # Bill's heads are turned a little towards the right in every photo, which leans what is
    # measured: his own face is square to the camera, so it takes only how far each one tips
    # beside the rest of them.
    usual = float(np.median([e["tilt"] for (who, _), e in bodies.items() if who == "bill"]))
    for (who, _), e in bodies.items():
        if who == "bill":
            e["tilt"] = e["tilt"] - usual if abs(e["tilt"] - usual) > 0.06 else 0.0
    for pose, borrowed in STAND_INS.items():
        bodies[("man", pose)] = dict(bodies[("man", borrowed)], stand_in=borrowed)
    for (who, pose), e in bodies.items():
        k = scale["bill"] if who == "bill" else scale[e["sheet"]]
        e["scale"] = k
        pieces.append(dict(key=f"trucker_{'bill' if who == 'bill' else 'man'}_{pose}", file=e["file"], scale=k, anchor=e["at"]))
    pieces.append(dict(key="trucker_mug", file="man-mug.png", h=210, border=3))


def mug(cut, head, sheet):
    """The trucker's whole head, big, for the VS screen: all there is of him round his head (Adobe's
    cutout, so the cap, the hair, the ears, the open mouth and the beard are all there, which Adobe's
    selection of his head is not), less his shirt and hands (Adobe's selection of those)."""
    ys, xs = np.where(head > 0.5)
    pad = 14
    y0, y1, x0, x1 = ys.min() - pad, ys.max() + pad, xs.min() - pad, xs.max() + pad
    shirt = cv2.dilate((mc.selection(f"{sheet}-clothesmask.png") > 0.5).astype(np.uint8), np.ones((3, 3), np.uint8))
    # and it ends in a clean line from the bottom of his beard round to the back of his head (the
    # outline of Adobe's head selection, pulled tight and let out a little), not wherever the box does
    hull = np.zeros(head.shape, np.uint8)
    cv2.fillConvexPoly(hull, cv2.convexHull(np.column_stack([xs, ys]).astype(np.int32)), 1)
    hull = cv2.dilate(hull, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    part = cut[y0:y1, x0:x1].copy()
    part[..., 3] *= (1 - shirt[y0:y1, x0:x1]) * hull[y0:y1, x0:x1]
    # only the head and what hangs from it: the biggest piece, with no holes in it
    n, lab, st, _ = cv2.connectedComponentsWithStats((part[..., 3] > 0.3).astype(np.uint8), 8)
    keep = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    outline, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    keep = np.zeros_like(keep)
    cv2.drawContours(keep, outline, -1, 1, thickness=cv2.FILLED)
    part[..., 3] = np.minimum(part[..., 3], cv2.GaussianBlur(cv2.dilate(keep, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.7))
    mc.save("man-mug.png", mc.trim(part))


def things(pieces):
    """The desk and what is on it, the doors, the yard's things, and the crowd."""
    desk, radio, mic, mug, clip = (p for _, p in figures(mc.load("TK8-office-things-cutout.png"), 5, 2000))
    mc.save("desk.png", desk)
    mc.save("radio.png", radio)
    mc.save("mic.png", np.rot90(mic).copy())       # hung up by its cord
    mc.save("cup.png", mug)
    mc.save("clipboard.png", clip)
    pieces += [dict(key="trucker_desk", file="desk.png", h=136, anchor=(0.5, 1)),
               dict(key="trucker_radio", file="radio.png", h=40, anchor=(0.5, 1)),
               dict(key="trucker_mic", file="mic.png", h=50, anchor=(0.5, 0)),
               dict(key="trucker_cup", file="cup.png", h=26, anchor=(0.5, 1)),
               dict(key="trucker_clipboard", file="clipboard.png", w=58, anchor=(0.5, 1))]

    # The door, shut; and open, with the dark of the doorway put back (Adobe took it for background).
    # Both are pinned at the middle of the bottom of the frame, which is the same in the two photos.
    (box, door), = figures(mc.load("TK8D-door-cutout.png"), 1)
    mc.save("door.png", door)
    frame_mid, frame_foot = (box[0] + box[2]) / 2, box[3]
    (obox, opened), = figures(mc.load("TK8E-door-open-cutout.png"), 1)
    src = mc.original("TK8E-door-open.jpg")[obox[1]:obox[3], obox[0]:obox[2]]
    solid = opened[..., 3] > 0.5
    rows = np.where(solid.any(axis=1))[0]
    for y in range(rows.min() + 30, rows.max() - 2):
        xs = np.where(solid[y])[0]
        runs = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
        if len(runs) >= 2:
            a, b = runs[0][-1] + 1, runs[1][0]
            opened[y, a:b, :3] = src[y, a:b]
            opened[y, a:b, 3] = 1.0
    mc.save("door-open.png", opened)
    tall = 320
    pieces += [dict(key="trucker_door", file="door.png", h=tall, anchor=((frame_mid - box[0]) / (box[2] - box[0]), (frame_foot - box[1]) / (box[3] - box[1]))),
               dict(key="trucker_doorway", file="door-open.png", h=tall * (obox[3] - obox[1]) / (box[3] - box[1]),
                    anchor=((frame_mid - obox[0]) / (obox[2] - obox[0]), (frame_foot - obox[1]) / (obox[3] - obox[1])))]

    rig, blue, red, pallets = (p for _, p in figures(mc.load("TK10-yard-things-cutout.png"), 4, 3000))
    mc.save("rig.png", rig)
    mc.save("drum-blue.png", blue)
    mc.save("drum-red.png", red)
    mc.save("pallets.png", pallets)
    pieces += [dict(key="trucker_rig", file="rig.png", h=250, anchor=(0.5, 1)),
               dict(key="trucker_drum", file="drum-blue.png", h=96, anchor=(0.5, 1)),
               dict(key="trucker_drum_red", file="drum-red.png", h=96, anchor=(0.5, 1)),
               dict(key="trucker_pallet", file="pallets.png", h=52, anchor=(0.5, 1))]

    for i, (_, fan) in enumerate(figures(mc.load("TK11-crowd-cutout.png"), 6)):
        mc.save(f"fan{i}.png", fan)
        sx, sy = spot_of(fan)
        pieces.append(dict(key=f"trucker_fan{i}", file=f"fan{i}.png", h=100, border=1.8, anchor=(sx / fan.shape[1], sy / fan.shape[0])))


def mirrored(strip, width):
    """A strip repeated, mirror image and then not, until it is `width` wide."""
    out, flip = [], True
    while sum(s.shape[1] for s in out) < width:
        out.append(strip[:, ::-1] if flip else strip)
        flip = not flip
    return np.concatenate(out, axis=1)[:, :width]


def deeper(photo, rows, more):
    """Add `more` rows to the bottom of a photo, from its last `rows`, mirrored and not, in turn."""
    band, out, flip = photo[-rows:], [photo], True
    while sum(o.shape[0] for o in out) < photo.shape[0] + more:
        out.append(band[::-1] if flip else band)
        flip = not flip
    return np.concatenate(out, axis=0)[:photo.shape[0] + more]


def backdrop(name, photo):
    path = os.path.join(mc.OUT, name)
    Image.fromarray((np.clip(photo, 0, 1) * 255).astype(np.uint8), "RGB").save(path, quality=82)
    print(name, photo.shape[1], "x", photo.shape[0], os.path.getsize(path), "bytes")


def places():
    """The office and the yard, wide and deep enough, and where the game is to put things in each."""
    o = OFFICE
    photo = mc.original(o["src"])
    wall = photo[:, o["wall"][0]:o["wall"][1]]
    plain = photo[:, o["plain"][0]:o["plain"][1]]
    side = int(np.ceil((WIDEST / o["scale"] - wall.shape[1]) / 2))
    office = np.concatenate([mirrored(plain[:, ::-1], side)[:, ::-1], wall, mirrored(plain, side)], axis=1)
    office = deeper(office, office.shape[0] - o["floor"] - 10, int(np.ceil(DEEPEST / o["scale"])) - office.shape[0] + o["floor"] - int(398 / o["scale"]) + 20)
    backdrop("office.jpg", office)
    shift = side - o["wall"][0]
    g = o["glass"]
    office_at = dict(file="office.jpg", scale=o["scale"], w=office.shape[1], h=office.shape[0], floor=o["floor"], mid=o["mid"] + shift,
                     glass=(g[0] + shift, g[1], g[2] + shift, g[3]))

    y = YARD
    photo = mc.original(y["src"])
    side = int(np.ceil((WIDEST / y["scale"] - photo.shape[1]) / 2))
    yard = np.concatenate([photo[:, :side][:, ::-1], photo, photo[:, -side:][:, ::-1]], axis=1)
    yard = deeper(yard, photo.shape[0] - y["dirt"], int(np.ceil((DEEPEST - 306) / y["scale"])) - (photo.shape[0] - y["dock"]) + 20)
    # (and a little more sky on top, so that a shake of the screen never shows its edge)
    up = 60
    yard = np.concatenate([yard[:up][::-1], yard], axis=0)
    backdrop("yard.jpg", yard)
    yard_at = dict(file="yard.jpg", scale=y["scale"], w=yard.shape[1], h=yard.shape[0], dock=y["dock"] + up, mid=y["mid"] + side)
    return office_at, yard_at


def write(pieces, bodies, office, yard):
    table = os.path.join(HERE, "bodies.ts")
    f2 = lambda v: f"[{v[0]:.1f}, {v[1]:.1f}]"  # noqa: E731
    with open(table, "w") as f:
        f.write("/** Where things are in this game's photos. Written by ./cut.py: do not edit by hand.\n"
                " *\n"
                " *  TRUCKER_PIECES: every photo, under the name of the paper it replaces, how big it is\n"
                " *  drawn and where it is pinned. TRUCKER_BODIES: for each pose, where the chin is from the\n"
                " *  spot the figure stands on, in game pixels, how far the head tips, how tall the head is\n"
                " *  (the trucker's, which is his own), and where the working hand is; `standIn` names the\n"
                " *  photo a pose borrows until it has one of its own. TRUCKER_PLACES: the two backdrops,\n"
                " *  how big each is drawn, and the rows and columns in them that things are put by. */\n"
                "import { Piece } from '../kit';\n\n"
                "export const TRUCKER_PIECES: Piece[] = [\n")
        for p in pieces:
            size = f"scale: {p['scale']:.4f}" if "scale" in p else f"h: {p['h']:.1f}" if "h" in p else f"w: {p['w']:.1f}"
            extra = f", border: {p['border']}" if "border" in p else ""
            anchor = f", anchor: [{p['anchor'][0]:.3f}, {p['anchor'][1]:.3f}]" if "anchor" in p else ""
            f.write(f"  {{ key: '{p['key']}', file: '{p['file']}', {size}{anchor}{extra} }},\n")
        f.write("];\n\nexport const TRUCKER_BODIES: Record<string, { chin: [number, number]; tilt: number; tall?: number; hand?: [number, number]; standIn?: string }> = {\n")
        for (who, pose), e in bodies.items():
            k = e["scale"]
            hand = f", hand: {f2((e['hand'][0] * k, e['hand'][1] * k))}" if "hand" in e else ""
            tall = f", tall: {e['tall'] * k:.1f}" if who == "man" else ""
            stand = f", standIn: '{e['stand_in']}'" if "stand_in" in e else ""
            f.write(f"  trucker_{who}_{pose}: {{ chin: {f2((e['chin'][0] * k, e['chin'][1] * k))}, tilt: {e['tilt']:.2f}{tall}{hand}{stand} }},\n")
        f.write("};\n\nexport const TRUCKER_PLACES = {\n")
        f.write(f"  office: {{ file: '{office['file']}', scale: {office['scale']}, w: {office['w']}, h: {office['h']}, floor: {office['floor']}, mid: {office['mid']}, glass: [{', '.join(str(v) for v in office['glass'])}] }},\n")
        f.write(f"  yard: {{ file: '{yard['file']}', scale: {yard['scale']}, w: {yard['w']}, h: {yard['h']}, dock: {yard['dock']}, mid: {yard['mid']} }},\n")
        f.write("};\n")
    print("wrote", table)


def cut():
    pieces, bodies = [], {}
    people(pieces, bodies)
    things(pieces)
    office, yard = places()
    write(pieces, bodies, office, yard)


if __name__ == "__main__":
    cut()
