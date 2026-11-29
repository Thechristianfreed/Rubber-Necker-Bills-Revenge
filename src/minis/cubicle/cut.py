"""Cut this game's pictures: from what the owner sent and Adobe's cutouts of it
(art-src/games/cubicle) into the pieces the game loads (src/minis/cubicle/assets).

Run:  .venv/bin/python src/minis/cubicle/cut.py        (how the cutouts are made: docs/cutting.md)

It borrows the cutting tool's helpers (load, save, pieces, trim, selection,
head_only, without_heads, chin_of, ...) and points them at this game's own
folders, so nothing here reads or writes any other game's pictures.

What there is so far: the owner's photo of Dan, their boss, beside his wife, Ms.
Elevator Controls (an elevator's control panel in a green dress), sent in the chat
on 29 November 2026 (DAN-dan-and-wife.jpg). It went to Adobe once, whole, and came
back as four files beside it:

    -cutout.png     the background off (Adobe took Dan, and only Dan, as the subject)
    -danmask.png    "the man in the navy suit"
    -headmask.png   the same man, Hair, Face, both ears and Beard
    -wifemask.png   "the stainless steel elevator control panel and the green dress hanging on it"

Writes cut.ts: how big each piece is drawn, where Dan's chin is, and where on his wife
the little blue display is (it says what floor his temper has got to).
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
# How tall Dan's head is drawn in the game, hair to chin, in the game's own pixels: the same
# as the brothers' (HEAD in layout.ts). His body and his wife are drawn at the size that
# makes it so: everything in the photo keeps its size beside everything else.
HEAD = 62
# Everybody's faces are kept this tall, hair to chin, as they come (FACE in people.ts):
# his head is cut to the same size, and hung the same way.
FACE = 80
# How much finer than the game's own pixels a piece is kept (twice over for sharp screens).
DETAIL = 2.2

# Where her display is in the photo (left, top, width, height): "FLOOR: G".
DISPLAY = (486, 306, 112, 46)

OUT = {}


def biggest(alpha):
    """Only the biggest piece of a selection (Adobe leaves crumbs)."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((alpha > 0.3).astype(np.uint8), 8)
    best = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    near = cv2.dilate((lab == best).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    return np.where(near, alpha, 0)


def dan():
    """Dan: his head, from his own photo, hung by the chin like everybody's; and the rest of him
    (the navy suit), with his head off, held by where his chin was."""
    cut = mc.load(f"{PHOTO}-cutout.png")
    sel = mc.selection(f"{PHOTO}-headmask.png")
    (cx, cy), tall = mc.chin_of(sel)
    k = HEAD / tall                                         # game pixels for each pixel of the photo

    head = mc.head_only(cut, f"{PHOTO}-headmask.png")
    head[..., 3] = biggest(head[..., 3])
    x0, x1, y0, y1 = mc.boxed(head)
    piece = head[y0:y1, x0:x1]
    keep = min(1.0, FACE * DETAIL / tall)
    mc.save("dan-head.png", mc.smaller(piece, keep))
    OUT["danHead"] = dict(h=round((y1 - y0) * FACE / tall, 1), chin=[round((cx - x0) / (x1 - x0), 4), round((cy - y0) / (y1 - y0), 4)])

    body = mc.without_heads(cut, [sel])
    body[..., 3] = biggest(body[..., 3])
    x0, x1, y0, y1 = mc.boxed(body)
    piece = body[y0:y1, x0:x1]
    mc.save("dan.png", mc.smaller(piece, min(1.0, k * DETAIL)))
    OUT["dan"] = dict(h=round((y1 - y0) * k, 1), chin=[round((cx - x0) / (x1 - x0), 4), round((cy - y0) / (y1 - y0), 4)])
    print(f"  Dan's head is {tall:.0f} pixels tall in the photo: drawn {k:.3f} of a game pixel to each")
    return k


def wife(k):
    """Ms. Elevator Controls: the panel, the pipes up out of the top of her, and the dress, at the
    size Dan is drawn. Held at the foot of her dress. Where her display is, so that the game can
    write on it."""
    photo = mc.original(f"{PHOTO}.jpg")
    sel = mc.selection(f"{PHOTO}-wifemask.png")
    # (round the foot of the dress Adobe took in bits of the dark cabinet she stands against: below
    # the panel only what is as light as the dress is kept)
    dim = photo.max(axis=2) < 0.33
    dim[: int(photo.shape[0] * 0.62)] = False
    sel = biggest(np.where(dim, 0, sel))
    rgba = np.dstack([photo, sel])
    x0, x1, y0, y1 = mc.boxed(rgba)
    piece = rgba[y0:y1, x0:x1]
    mc.save("wife.png", mc.smaller(piece, min(1.0, k * DETAIL)))
    # the display: the dark glass with the blue letters on it, near the top of the panel (read off
    # the photo: its dark pixels, a row at a time)
    dx, dy, dw, dh = DISPLAY
    w, h = x1 - x0, y1 - y0
    OUT["wife"] = dict(h=round(h * k, 1), display=[round((dx - x0) / w, 4), round((dy - y0) / h, 4), round((dx + dw - x0) / w, 4), round((dy + dh - y0) / h, 4)])


def cut():
    k = dan()
    wife(k)
    table = os.path.join(HERE, "cut.ts")
    with open(table, "w") as f:
        f.write("/** Where things are in this game's photos: how big each piece is drawn, where it is held, where a chin\n")
        f.write(" *  goes. Written by cut.py from the pictures themselves: do not edit by hand. */\n")
        f.write("export const CUT = " + json.dumps(OUT, indent=2) + ";\n")
    print("wrote", os.path.relpath(table, ROOT))


if __name__ == "__main__":
    cut()
