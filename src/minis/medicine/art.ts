import Phaser from 'phaser';
import { Paper, cutText, fillPaper, glued, makePaperArt, makeWord, strokePaper } from '../../art/paper';
import { Ctx, circle, ellipse, makeArt, poly, rr, star } from '../../art/sticker';

/** The paper stand-ins for Mammy's Medicine: what is on the page until there is a photo
 *  (a photo registered under the same key in index.ts takes its place). Every key starts
 *  with "medicine_" (a word on a burst: "word_medicine_...").
 *
 *  Where the game needs to know where something is in a picture (the mouth of the bowl,
 *  the window in the oven, where each leaf grows), it is written down here, measured from
 *  the spot the picture is pinned at. A photo that takes a stand-in's place will need its
 *  own measurements, from its cut.py. */

type V = [number, number];

// ---- what the game needs to know about the pictures -----------------------------------------

/** The plant on the windowsill: pinned at the middle of the bottom of its pot. Each leaf that
 *  can be picked grows at one of these (where its stalk joins, and which way it points). */
export const PLANT = { w: 190, h: 252, leaves: [
  [-60, -150, -0.8], [-30, -198, -0.35], [4, -226, 0.05], [38, -194, 0.42], [64, -146, 0.85], [-40, -110, -1.15], [40, -106, 1.15],
] as [number, number, number][] };
/** A leaf: pinned where its stalk is. */
export const LEAF = { w: 70, h: 68 };
/** The saucepan: pinned under the middle of the pan (the handle goes off to the right); where the butter is in it. */
export const PAN = { w: 206, h: 92, ax: 80, butter: { x: 0, y: -66, rx: 63, ry: 15 } };
/** The mixing bowl: pinned at the middle of its foot; its mouth, and the batter in it. */
export const BOWL = { w: 290, h: 170, mouth: { x: 0, y: -120, rx: 136, ry: 46 }, batter: { x: 0, y: -116, rx: 120, ry: 37 } };
/** The glass baking dish from the side: pinned at the middle of its bottom; the inside, and the line to fill it to. */
export const DISH = { w: 270, h: 92, inside: { x: -117, y: -84, w: 234, h: 74 }, line: 0.7 };
/** The oven: pinned at the middle of its foot; the window in its door, and the timer dial. */
export const OVEN = { w: 310, h: 280, window: { x: -104, y: -182, w: 208, h: 108 }, timer: { x: 96, y: -250, r: 19 } };
/** The dish of brownies from above: pinned at its middle; the brownies in it. */
export const TRAY = { w: 304, h: 198, inside: { x: -134, y: -84, w: 268, h: 168 } };
/** The table Mammy sits at: pinned at the middle of its top edge. */
export const TABLE = { w: 310, h: 176 };

/** Bill behind the counter and Mammy at the table, pinned at the chin: where a head goes. */
const BILL_POSES = ['stand', 'cheer', 'serve'] as const;
const MAMMY_POSES = ['sit', 'eat', 'relax'] as const;

// ---- drawing ---------------------------------------------------------------------------------

function fill(c: Ctx, sheet: Paper): void {
  fillPaper(c, sheet);
}

/** A tint laid over paper that has just been filled (paper comes in a few colours only). */
function tint(c: Ctx, rgba: string): void {
  c.fillStyle = rgba;
  c.fill();
}

function rect(c: Ctx, x: number, y: number, w: number, h: number, sheet: Paper): void {
  c.beginPath();
  c.rect(x, y, w, h);
  fill(c, sheet);
}

/** An arm: shoulder, elbow and hand, bare, with a sleeve over it as far as `sleeve` goes
 *  (0.5 is half way down the upper arm, 1.8 most of the way down the forearm). */
function arm(c: Ctx, [a, b, h]: V[], top: Paper, skin: Paper, w: number, sleeve: number): void {
  const at = (k: number): V => (k <= 1 ? [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] : [b[0] + (h[0] - b[0]) * (k - 1), b[1] + (h[1] - b[1]) * (k - 1)]);
  glued(c, () => strokePaper(c, [a[0], a[1], b[0], b[1], h[0], h[1]], skin, w - 5));
  const end = at(sleeve);
  glued(c, () => strokePaper(c, sleeve <= 1 ? [a[0], a[1], end[0], end[1]] : [a[0], a[1], b[0], b[1], end[0], end[1]], top, w));
  glued(c, () => { circle(c, h[0], h[1], w * 0.5); fill(c, skin); });
}

/** A body from the chest up, drawn about its chin (0, 0): the neck, the shoulders, and the
 *  top it is wearing. The arms go on afterwards. */
function torso(c: Ctx, top: Paper, wide: number, deep: number, neck: Paper): void {
  glued(c, () => { rr(c, -11, -14, 22, 34, 8); fill(c, neck); });
  glued(c, () => {
    c.beginPath();
    c.moveTo(-wide, 40);
    c.quadraticCurveTo(-wide + 2, 18, -wide * 0.55, 16);
    c.lineTo(wide * 0.55, 16);
    c.quadraticCurveTo(wide - 2, 18, wide, 40);
    c.lineTo(wide - 8, deep);
    c.lineTo(-wide + 8, deep);
    c.closePath();
    fill(c, top);
  });
}

function bill(c: Ctx, pose: (typeof BILL_POSES)[number]): void {
  torso(c, 'blue', 64, 270, 'manila');
  // the apron: a bib on a strap round his neck, and its ties
  glued(c, () => {
    c.beginPath();
    c.moveTo(-36, 52);
    c.lineTo(36, 52);
    c.lineTo(40, 120);
    c.lineTo(56, 128);
    c.lineTo(52, 270);
    c.lineTo(-52, 270);
    c.lineTo(-56, 128);
    c.lineTo(-40, 120);
    c.closePath();
    fill(c, 'white');
  });
  strokePaper(c, [-30, 54, -16, 18, 16, 18, 30, 54], 'white', 6);
  strokePaper(c, [-46, 124, 46, 124], 'red', 5);
  glued(c, () => { rr(c, -22, 150, 44, 34, 5); fill(c, 'red'); });
  // the arms: a hand on the counter, unless it is busy
  const left: V[] = [[-58, 32], [-82, 100], [-70, 160]];
  const right: V[] = pose === 'cheer' ? [[58, 32], [96, 6], [100, -54]]
    : pose === 'serve' ? [[58, 32], [104, 70], [158, 66]]
      : [[58, 32], [82, 100], [70, 160]];
  arm(c, left, 'blue', 'manila', 24, 0.55);
  arm(c, right, 'blue', 'manila', 24, 0.55);
  if (pose === 'cheer') {
    // a thumb up
    glued(c, () => { rr(c, right[2][0] - 5, right[2][1] - 30, 10, 22, 5); fill(c, 'manila'); });
  }
}

function mammy(c: Ctx, pose: (typeof MAMMY_POSES)[number]): void {
  torso(c, 'green', 60, 200, 'manila');
  // a white blouse at the neck of the cardigan, and its buttons
  glued(c, () => { poly(c, [-24, 16, 24, 16, 0, 46]); fill(c, 'white'); });
  for (const y of [70, 100, 130]) { circle(c, 0, y, 3.5); fill(c, 'cream'); }
  if (pose === 'sit') {
    // arms folded on the table, and not best pleased
    arm(c, [[-56, 32], [-76, 100], [40, 104]], 'green', 'manila', 24, 1.8);
    arm(c, [[56, 32], [76, 108], [-40, 112]], 'green', 'manila', 24, 1.8);
  } else if (pose === 'eat') {
    // a bite up to her mouth with the hand nearest Bill (the bite itself is put on in the game), the other on the table
    arm(c, [[56, 32], [80, 100], [34, 112]], 'green', 'manila', 24, 1.8);
    arm(c, [[-56, 32], [-90, 80], [-28, 6]], 'green', 'manila', 24, 1.8);
  } else {
    // sat back, hands open on the table
    arm(c, [[-56, 32], [-82, 96], [-96, 116]], 'green', 'manila', 24, 1.8);
    arm(c, [[56, 32], [82, 96], [96, 116]], 'green', 'manila', 24, 1.8);
  }
}

/** One leaf of the herb: seven fingers spread from its stalk, at (w/2, h - 4). */
function leaf(c: Ctx, w: number, h: number): void {
  const bx = w / 2, by = h - 4;
  const fingers: [number, number][] = [[0, 1], [-0.42, 0.86], [0.42, 0.86], [-0.85, 0.62], [0.85, 0.62], [-1.25, 0.36], [1.25, 0.36]];
  glued(c, () => {
    strokePaper(c, [bx, by + 2, bx, by - 8], 'green', 3);
    for (const [a, k] of fingers) {
      const len = (h - 6) * k, x = bx + Math.sin(a) * len * 0.5, y = by - Math.cos(a) * len * 0.5;
      ellipse(c, x, y, len * 0.11 + 2, len * 0.5, a);
      fill(c, 'green');
    }
  });
  c.strokeStyle = 'rgba(20, 60, 20, 0.45)';
  c.lineWidth = 1;
  for (const [a, k] of fingers) {
    const len = (h - 6) * k;
    c.beginPath();
    c.moveTo(bx, by);
    c.lineTo(bx + Math.sin(a) * len * 0.92, by - Math.cos(a) * len * 0.92);
    c.stroke();
  }
}

function brownieTop(c: Ctx, x: number, y: number, w: number, h: number, look: 'raw' | 'baked' | 'burnt'): void {
  c.beginPath();
  c.rect(x, y, w, h);
  fill(c, look === 'raw' ? 'manila' : look === 'burnt' ? 'black' : 'brown');
  if (look === 'raw') tint(c, 'rgba(120, 70, 30, 0.55)');
  if (look === 'baked') tint(c, 'rgba(60, 30, 10, 0.35)');
  // the crackled top
  c.strokeStyle = look === 'burnt' ? 'rgba(90, 80, 70, 0.5)' : look === 'raw' ? 'rgba(255, 240, 220, 0.4)' : 'rgba(200, 150, 100, 0.45)';
  c.lineWidth = 1.6;
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 16; i++) {
    const px = x + 10 + rnd() * (w - 20), py = y + 10 + rnd() * (h - 20);
    c.beginPath();
    c.moveTo(px, py);
    c.quadraticCurveTo(px + 10 - rnd() * 20, py + 6, px + 16 - rnd() * 32, py + 4 - rnd() * 8);
    c.stroke();
  }
}

export function buildArt(scene: Phaser.Scene): void {
  // ---- the kitchen -------------------------------------------------------------------------
  makeArt(scene, 'medicine_wall', 128, 128, (c) => {
    rect(c, 0, 0, 128, 128, 'cream');
    tint(c, 'rgba(250, 226, 150, 0.35)');
    // a stripe, and a little sprig of something between
    c.fillStyle = 'rgba(214, 168, 80, 0.22)';
    for (const x of [0, 64]) c.fillRect(x + 28, 0, 8, 128);
    for (const [x, y] of [[12, 20], [76, 84], [12, 84], [76, 20]]) {
      c.fillStyle = 'rgba(80, 140, 70, 0.45)';
      ellipse(c, x, y, 3, 6, 0.6);
      c.fill();
      ellipse(c, x + 6, y + 2, 3, 6, -0.6);
      c.fill();
      c.fillStyle = 'rgba(200, 70, 60, 0.5)';
      circle(c, x + 3, y - 5, 3);
      c.fill();
    }
  }, { ax: 0, ay: 0 });

  makeArt(scene, 'medicine_cabinets', 132, 116, (c) => {
    rect(c, 0, 0, 132, 116, 'manila');
    tint(c, 'rgba(150, 90, 40, 0.35)');
    for (const x of [6, 70]) {
      rr(c, x, 6, 56, 100, 4);
      c.strokeStyle = 'rgba(70, 40, 15, 0.5)';
      c.lineWidth = 2;
      c.stroke();
      rr(c, x + 8, 16, 40, 80, 3);
      c.strokeStyle = 'rgba(70, 40, 15, 0.3)';
      c.stroke();
    }
    for (const x of [56, 76]) { circle(c, x, 86, 3.5); c.fillStyle = '#c9b26a'; c.fill(); }
    c.fillStyle = 'rgba(40, 20, 5, 0.35)';
    c.fillRect(0, 110, 132, 6);
  }, { ax: 0, ay: 0 });

  makePaperArt(scene, 'medicine_window', 230, 160, (c) => {
    rect(c, 0, 0, 230, 160, 'white');
    rect(c, 12, 12, 206, 130, 'sky');
    glued(c, () => { circle(c, 172, 46, 18); fill(c, 'yellow'); });
    glued(c, () => { for (const [x, y, r] of [[50, 60, 16], [70, 52, 20], [92, 62, 15]]) { circle(c, x, y, r); fill(c, 'white'); } });
    rect(c, 12, 104, 206, 38, 'green');
    strokePaper(c, [115, 12, 115, 142], 'white', 7);
    strokePaper(c, [12, 76, 218, 76], 'white', 7);
    // gingham curtains, tied back
    for (const side of [0, 1]) {
      glued(c, () => {
        c.beginPath();
        const x = side ? 230 : 0, d = side ? -1 : 1;
        c.moveTo(x, -4);
        c.lineTo(x + d * 64, -4);
        c.quadraticCurveTo(x + d * 30, 70, x + d * 18, 100);
        c.quadraticCurveTo(x + d * 36, 130, x + d * 46, 164);
        c.lineTo(x, 164);
        c.closePath();
        fill(c, 'white');
        c.save();
        c.clip();
        c.fillStyle = 'rgba(200, 50, 40, 0.38)';
        for (let i = -4; i < 240; i += 16) { c.fillRect(i, -4, 8, 170); c.fillRect(-4, i, 240, 8); }
        c.restore();
      });
    }
    strokePaper(c, [0, 4, 230, 4], 'manila', 8);
  }, { border: 2.5 });

  makeArt(scene, 'medicine_counter', 128, 172, (c) => {
    // the top, seen a little from above, its edge, and the cupboard doors under it
    rect(c, 0, 0, 128, 32, 'cream');
    tint(c, 'rgba(240, 236, 220, 0.4)');
    c.fillStyle = 'rgba(120, 110, 90, 0.25)';
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 40; i++) c.fillRect(rnd() * 128, rnd() * 30, 1.6, 1.6);
    rect(c, 0, 30, 128, 10, 'grey');
    tint(c, 'rgba(230, 230, 230, 0.35)');
    rect(c, 0, 40, 128, 132, 'manila');
    tint(c, 'rgba(150, 90, 40, 0.38)');
    for (const x of [4, 66]) {
      rr(c, x, 48, 58, 118, 4);
      c.strokeStyle = 'rgba(70, 40, 15, 0.5)';
      c.lineWidth = 2;
      c.stroke();
    }
    for (const x of [54, 74]) { circle(c, x, 64, 3.5); c.fillStyle = '#c9b26a'; c.fill(); }
    c.fillStyle = 'rgba(40, 20, 5, 0.3)';
    c.fillRect(0, 40, 128, 5);
  }, { ax: 0, ay: 0 });

  makePaperArt(scene, 'medicine_table', TABLE.w, TABLE.h, (c) => {
    // legs, then the cloth, red and white check, hanging over the front
    for (const x of [30, 280]) { glued(c, () => { rr(c, x - 8, 60, 16, 116, 3); fill(c, 'manila'); }); }
    glued(c, () => {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(310, 0);
      c.lineTo(306, 96);
      for (let x = 306; x > 4; x -= 30) c.quadraticCurveTo(x - 15, 108, x - 30, 96);
      c.closePath();
      fill(c, 'white');
      c.save();
      c.clip();
      c.fillStyle = 'rgba(200, 45, 40, 0.36)';
      for (let i = 0; i < 320; i += 20) { c.fillRect(i, 0, 10, 120); c.fillRect(0, i, 320, 10); }
      c.restore();
    });
    c.fillStyle = 'rgba(40, 20, 10, 0.18)';
    c.fillRect(0, 12, 310, 4);
  }, { border: 2, ax: TABLE.w / 2, ay: 0 });

  // ---- the people --------------------------------------------------------------------------
  for (const pose of BILL_POSES) {
    makePaperArt(scene, `medicine_bill_${pose}`, 340, 340, (c) => {
      c.translate(130, 70);
      bill(c, pose);
    }, { border: 2.5, ax: 130, ay: 70 });
  }
  for (const pose of MAMMY_POSES) {
    makePaperArt(scene, `medicine_mammy_${pose}`, 260, 270, (c) => {
      c.translate(130, 60);
      mammy(c, pose);
    }, { border: 2.5, ax: 130, ay: 60 });
  }

  // ---- the herb, and the butter it goes into ----------------------------------------------
  makePaperArt(scene, 'medicine_plant', PLANT.w, PLANT.h, (c) => {
    const bx = PLANT.w / 2, by = PLANT.h;
    // stalks out to where each leaf grows, and a few leaves that stay on
    for (const [x, y] of PLANT.leaves) strokePaper(c, [bx, by - 84, bx + x * 0.45, by + y * 0.6 + 20, bx + x, by + y], 'green', 4);
    strokePaper(c, [bx, by - 80, bx, by - 236], 'green', 6);
    for (const [x, y, a, k] of [[0, -238, 0, 0.7], [-16, -176, -0.5, 0.5], [18, -172, 0.5, 0.5], [-6, -132, -0.2, 0.45]]) {
      c.save();
      c.translate(bx + x, by + y);
      c.rotate(a);
      c.scale(k, k);
      c.translate(-LEAF.w / 2, -LEAF.h + 4);
      leaf(c, LEAF.w, LEAF.h);
      c.restore();
    }
    // a clay pot
    glued(c, () => {
      poly(c, [bx - 52, by - 80, bx + 52, by - 80, bx + 40, by, bx - 40, by]);
      fill(c, 'manila');
      tint(c, 'rgba(190, 80, 40, 0.55)');
    });
    glued(c, () => {
      rr(c, bx - 58, by - 92, 116, 20, 4);
      fill(c, 'manila');
      tint(c, 'rgba(180, 70, 35, 0.6)');
    });
    c.beginPath();
    c.ellipse(bx, by - 88, 50, 5, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(70, 40, 20, 0.85)';
    c.fill();
  }, { border: 2.5, ax: PLANT.w / 2, ay: PLANT.h });

  makePaperArt(scene, 'medicine_leaf', LEAF.w, LEAF.h, (c) => leaf(c, LEAF.w, LEAF.h), { border: 1.8, ax: LEAF.w / 2, ay: LEAF.h - 4 });

  makePaperArt(scene, 'medicine_pan', PAN.w, PAN.h, (c) => {
    const x = PAN.ax;
    glued(c, () => { rr(c, 140, 22, 64, 15, 7); fill(c, 'black'); });
    glued(c, () => {
      c.beginPath();
      c.ellipse(x, 26, 74, 21, 0, Math.PI, 0);
      c.lineTo(x + 70, 78);
      c.ellipse(x, 78, 70, 14, 0, 0, Math.PI);
      c.closePath();
      fill(c, 'grey');
      tint(c, 'rgba(220, 220, 225, 0.35)');
    });
    ellipse(c, x, 26, 72, 19);
    fill(c, 'black');
    tint(c, 'rgba(80, 80, 85, 0.6)');
    c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - 58, 44);
    c.lineTo(x - 56, 70);
    c.stroke();
  }, { border: 2.2, ax: PAN.ax, ay: PAN.h });

  makePaperArt(scene, 'medicine_burner', 170, 34, (c) => {
    ellipse(c, 85, 17, 82, 15);
    fill(c, 'black');
    c.strokeStyle = 'rgba(160, 160, 160, 0.6)';
    c.lineWidth = 2;
    for (const k of [0.3, 0.55, 0.8]) { ellipse(c, 85, 17, 80 * k, 14 * k); c.stroke(); }
  }, { border: 1.6 });

  // ---- the bowl, the spoon, and what goes in ----------------------------------------------
  makePaperArt(scene, 'medicine_bowl', BOWL.w, BOWL.h, (c) => {
    const x = BOWL.w / 2, m = BOWL.mouth, my = BOWL.h + m.y;
    glued(c, () => {
      c.beginPath();
      c.ellipse(x, my, m.rx, m.ry, 0, Math.PI, 0);
      c.bezierCurveTo(x + m.rx, my + 70, x + 76, BOWL.h - 12, x + 58, BOWL.h - 4);
      c.lineTo(x - 58, BOWL.h - 4);
      c.bezierCurveTo(x - 76, BOWL.h - 12, x - m.rx, my + 70, x - m.rx, my);
      c.closePath();
      fill(c, 'cream');
      tint(c, 'rgba(240, 210, 140, 0.35)');
    });
    // two blue bands round the outside
    c.save();
    c.beginPath();
    c.ellipse(x, my, m.rx, m.ry, 0, 0, Math.PI);
    c.bezierCurveTo(x - m.rx, my + 70, x - 76, BOWL.h - 12, x - 58, BOWL.h - 4);
    c.lineTo(x + 58, BOWL.h - 4);
    c.bezierCurveTo(x + 76, BOWL.h - 12, x + m.rx, my + 70, x + m.rx, my);
    c.clip();
    for (const y of [my + 42, my + 58]) {
      c.beginPath();
      c.ellipse(x, y, m.rx + 10, m.ry, 0, 0, Math.PI);
      c.strokeStyle = 'rgba(43, 92, 173, 0.8)';
      c.lineWidth = 6;
      c.stroke();
    }
    c.restore();
    // the inside, and the rim
    ellipse(c, x, my, m.rx, m.ry);
    fill(c, 'cream');
    tint(c, 'rgba(160, 140, 110, 0.35)');
    ellipse(c, x, my, m.rx, m.ry);
    c.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    c.lineWidth = 4;
    c.stroke();
  }, { border: 2.4, ax: BOWL.w / 2, ay: BOWL.h });

  // a wooden spoon, stood in the batter: only its handle shows
  makePaperArt(scene, 'medicine_spoon', 30, 180, (c) => {
    glued(c, () => {
      c.beginPath();
      c.moveTo(10, 8);
      c.quadraticCurveTo(15, 2, 20, 8);
      c.lineTo(21, 150);
      c.quadraticCurveTo(26, 166, 24, 180);
      c.lineTo(6, 180);
      c.quadraticCurveTo(4, 166, 9, 150);
      c.closePath();
      fill(c, 'manila');
      tint(c, 'rgba(150, 90, 40, 0.3)');
    });
    c.fillStyle = 'rgba(70, 40, 20, 0.85)';
    c.fillRect(4, 166, 22, 14);
  }, { border: 2, ax: 15, ay: 176 });

  makePaperArt(scene, 'medicine_choc', 120, 60, (c) => {
    glued(c, () => {
      rr(c, 2, 4, 116, 52, 4);
      fill(c, 'brown');
      tint(c, 'rgba(50, 25, 10, 0.4)');
    });
    c.strokeStyle = 'rgba(30, 15, 5, 0.5)';
    c.lineWidth = 2;
    for (const x of [31, 60, 89]) { c.beginPath(); c.moveTo(x, 6); c.lineTo(x, 54); c.stroke(); }
    c.beginPath(); c.moveTo(4, 30); c.lineTo(116, 30); c.stroke();
    // the wrapper, torn back
    glued(c, () => { poly(c, [70, 0, 120, 0, 120, 60, 84, 60, 92, 44, 78, 30, 90, 16]); fill(c, 'red'); });
    glued(c, () => { poly(c, [64, 0, 72, 0, 90, 16, 78, 30, 92, 44, 84, 60, 76, 60, 86, 44, 72, 30, 82, 16]); fill(c, 'white'); });
  }, { border: 2.2 });

  makePaperArt(scene, 'medicine_cocoa', 74, 96, (c) => {
    glued(c, () => { rr(c, 4, 10, 66, 84, 6); fill(c, 'red'); tint(c, 'rgba(90, 20, 10, 0.25)'); });
    glued(c, () => { rr(c, 2, 2, 70, 14, 5); fill(c, 'grey'); });
    glued(c, () => { rr(c, 10, 34, 54, 40, 4); fill(c, 'cream'); });
    cutText(c, 'COCOA', 37, 54, 16, 'brown');
  }, { border: 2.2 });

  // ---- the dish, the oven, and what comes out of it ----------------------------------------
  makeArt(scene, 'medicine_dish', DISH.w, DISH.h, (c) => {
    // glass, seen from the side: whatever is in it shows through
    const x0 = 10, x1 = DISH.w - 10, top = 6, bottom = DISH.h - 4;
    c.beginPath();
    c.moveTo(x0, top);
    c.lineTo(x1, top);
    c.lineTo(x1 - 6, bottom - 6);
    c.quadraticCurveTo(x1 - 7, bottom, x1 - 14, bottom);
    c.lineTo(x0 + 14, bottom);
    c.quadraticCurveTo(x0 + 7, bottom, x0 + 6, bottom - 6);
    c.closePath();
    c.fillStyle = 'rgba(200, 232, 236, 0.22)';
    c.fill();
    c.strokeStyle = 'rgba(110, 165, 175, 0.95)';
    c.lineWidth = 4;
    c.stroke();
    // the lips it is carried by, and the light on it
    for (const [x, d] of [[x0, -1], [x1, 1]]) {
      c.beginPath();
      c.moveTo(x, top);
      c.lineTo(x + d * 10, top - 2);
      c.lineTo(x + d * 10, top + 7);
      c.lineTo(x, top + 9);
      c.fillStyle = 'rgba(150, 200, 210, 0.9)';
      c.fill();
    }
    c.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x0 + 18, top + 12);
    c.lineTo(x0 + 22, bottom - 12);
    c.stroke();
    // where to fill it to, in marker
    const y = bottom - (bottom - top - 4) * DISH.line;
    c.setLineDash([9, 7]);
    c.strokeStyle = 'rgba(200, 40, 30, 0.95)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x0 + 16, y);
    c.lineTo(x1 - 16, y);
    c.stroke();
    c.setLineDash([]);
  }, { ax: DISH.w / 2, ay: DISH.h });

  makePaperArt(scene, 'medicine_oven', OVEN.w, OVEN.h, (c) => {
    const w = OVEN.w, h = OVEN.h, x = w / 2, wy = h + OVEN.window.y, wx = x + OVEN.window.x;
    // the control panel, the door, and a hole for the window
    glued(c, () => { rr(c, 0, 0, w, 62, 6); fill(c, 'grey'); });
    for (const kx of [34, 74, 114, 154]) { glued(c, () => { circle(c, kx, 31, 13); fill(c, 'white'); }); }
    glued(c, () => { circle(c, x + OVEN.timer.x, h + OVEN.timer.y, OVEN.timer.r + 6); fill(c, 'black'); });
    glued(c, () => {
      c.beginPath();
      c.rect(0, 66, w, h - 66);
      c.rect(wx + OVEN.window.w, wy, -OVEN.window.w, OVEN.window.h);
      fillPaper(c, 'cream');
    });
    c.beginPath();
    c.rect(wx - 8, wy - 8, OVEN.window.w + 16, OVEN.window.h + 16);
    c.rect(wx + OVEN.window.w, wy, -OVEN.window.w, OVEN.window.h);
    c.fillStyle = '#2a2624';
    c.fill();
    glued(c, () => { rr(c, 34, 74, w - 68, 12, 6); fill(c, 'grey'); });
    c.fillStyle = 'rgba(60, 40, 20, 0.25)';
    c.fillRect(8, h - 30, w - 16, 3);
  }, { border: 2.5, ax: OVEN.w / 2, ay: OVEN.h });

  for (const look of ['raw', 'baked', 'burnt'] as const) {
    makePaperArt(scene, look === 'baked' ? 'medicine_tray' : `medicine_tray_${look}`, TRAY.w, TRAY.h, (c) => {
      glued(c, () => { rr(c, 0, 0, TRAY.w, TRAY.h, 18); c.fillStyle = 'rgba(190, 225, 232, 0.95)'; c.fill(); });
      const i = TRAY.inside;
      brownieTop(c, TRAY.w / 2 + i.x, TRAY.h / 2 + i.y, i.w, i.h, look);
      c.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      c.lineWidth = 3;
      rr(c, 6, 6, TRAY.w - 12, TRAY.h - 12, 14);
      c.stroke();
    }, { border: 2.4 });
  }

  makePaperArt(scene, 'medicine_knife', 210, 44, (c) => {
    glued(c, () => {
      c.beginPath();
      c.moveTo(4, 30);
      c.quadraticCurveTo(40, 6, 128, 8);
      c.lineTo(128, 34);
      c.lineTo(4, 34);
      c.closePath();
      fill(c, 'grey');
      tint(c, 'rgba(235, 235, 240, 0.55)');
    });
    glued(c, () => { rr(c, 126, 6, 82, 30, 9); fill(c, 'black'); tint(c, 'rgba(110, 60, 30, 0.5)'); });
    for (const x of [148, 170, 192]) { circle(c, x, 21, 3); c.fillStyle = '#d8d0c0'; c.fill(); }
  }, { border: 2, ax: 66, ay: 34 });

  makePaperArt(scene, 'medicine_plate', 160, 52, (c) => {
    glued(c, () => { ellipse(c, 80, 26, 78, 24); fill(c, 'white'); });
    ellipse(c, 80, 26, 52, 14);
    c.strokeStyle = 'rgba(120, 160, 200, 0.6)';
    c.lineWidth = 2;
    c.stroke();
  }, { border: 1.8 });

  makePaperArt(scene, 'medicine_square', 66, 48, (c) => {
    glued(c, () => { poly(c, [6, 14, 52, 14, 62, 6, 62, 34, 52, 44, 6, 44]); fill(c, 'brown'); tint(c, 'rgba(50, 25, 10, 0.4)'); });
    glued(c, () => { poly(c, [6, 14, 16, 4, 62, 4, 52, 14]); fill(c, 'brown'); tint(c, 'rgba(30, 15, 5, 0.2)'); });
    c.strokeStyle = 'rgba(220, 170, 120, 0.5)';
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(22, 8); c.lineTo(34, 10); c.lineTo(44, 7); c.stroke();
  }, { border: 2, ax: 33, ay: 44 });

  // ---- moods, and the smell -----------------------------------------------------------------
  makePaperArt(scene, 'medicine_storm', 126, 92, (c) => {
    glued(c, () => { for (const [x, y, r] of [[34, 40, 24], [62, 28, 30], [92, 40, 24], [62, 50, 24]]) { circle(c, x, y, r); fill(c, 'grey'); } });
    glued(c, () => { poly(c, [64, 54, 50, 76, 62, 76, 52, 92, 76, 68, 64, 68, 72, 54]); fill(c, 'yellow'); });
    strokePaper(c, [28, 70, 22, 84], 'sky', 3);
    strokePaper(c, [98, 70, 92, 84], 'sky', 3);
  }, { border: 2 });

  makePaperArt(scene, 'medicine_waft', 96, 34, (c) => {
    c.beginPath();
    for (let x = 4; x <= 92; x += 2) {
      const y = 17 + Math.sin((x / 88) * Math.PI * 2.2) * 9;
      if (x === 4) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.strokeStyle = 'rgba(250, 246, 232, 0.95)';
    c.lineWidth = 7;
    c.stroke();
    c.strokeStyle = 'rgba(160, 110, 60, 0.55)';
    c.lineWidth = 2.5;
    c.stroke();
  }, { border: 0 });

  // ---- how each step went -------------------------------------------------------------------
  makePaperArt(scene, 'medicine_mark', 30, 30, (c) => {
    circle(c, 15, 15, 13);
    fill(c, 'cream');
    c.strokeStyle = 'rgba(80, 70, 60, 0.5)';
    c.lineWidth = 2;
    c.stroke();
  }, { border: 1.6 });
  makePaperArt(scene, 'medicine_mark_2', 34, 34, (c) => { star(c, 17, 18, 16, 7.5); fill(c, 'yellow'); }, { border: 1.8 });
  makePaperArt(scene, 'medicine_mark_1', 30, 30, (c) => {
    circle(c, 15, 15, 13);
    fill(c, 'green');
    strokePaper(c, [8, 15, 13, 21, 22, 9], 'white', 4);
  }, { border: 1.6 });
  makePaperArt(scene, 'medicine_mark_0', 30, 30, (c) => {
    circle(c, 15, 15, 13);
    fill(c, 'red');
    strokePaper(c, [9, 9, 21, 21], 'white', 4);
    strokePaper(c, [21, 9, 9, 21], 'white', 4);
  }, { border: 1.6 });

  makeWord(scene, 'word_medicine_perfect', 'PERFECT!', 'yellow', 'red', 150, 32, 3);
  makeWord(scene, 'word_medicine_good', 'GOOD!', 'sky', 'blue', 118, 32, 5);
  makeWord(scene, 'word_medicine_oops', 'OOPS!', 'grey', 'white', 118, 32, 7);
  makeWord(scene, 'word_medicine_burnt', 'BURNT!', 'black', 'red', 128, 32, 9);
  makeWord(scene, 'word_medicine_mmm', 'MMMM!', 'red', 'yellow', 128, 32, 11);
  makeWord(scene, 'word_medicine_trick', 'DID THE TRICK!', 'green', 'yellow', 250, 36, 13);
}
