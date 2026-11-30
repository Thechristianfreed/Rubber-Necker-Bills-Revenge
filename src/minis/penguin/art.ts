import Phaser from 'phaser';
import { Doll, Look, doll } from '../../art/fight';
import { Paper, cutText, fillPaper, glued, makePaperArt, makeWord, strokePaper, textWidth } from '../../art/paper';
import { Ctx, circle, ellipse, poly, rr } from '../../art/sticker';
import { BILL, BODY_AX, BODY_AY, BODY_H, BODY_W, BOSS, CANS_H, FLOOR, GUY, HEAD, SHELF_TOP, SIGNS, AISLE_W, STEP } from './layout';

/** The paper stand-ins for "The Penguin": what is on the page until there is a photo (a photo
 *  registered under the same key in index.ts takes its place).
 *
 *  Every key starts with "penguin_" (a word on a burst: "word_penguin_..."). The game cannot
 *  make a picture by any other name, or draw over one that is not its own.
 *
 *  The two of them (the Penguin and the manager) are a body and a head apart, so that a face
 *  can change without the body: the heads are drawn here, one for each look. Bill's head is his
 *  own photo, from everybody's set; the paper one here is only for a page that could not fetch
 *  its photos. */

/** A wash of colour over the shape that has just been filled with paper. */
function wash(c: Ctx, colour: string): void {
  c.fillStyle = colour;
  c.fill();
}

function box(c: Ctx, x: number, y: number, w: number, h: number, sheet: Paper): void {
  c.beginPath();
  c.rect(x, y, w, h);
  fillPaper(c, sheet);
}

const DARK = '#241a14';

function pen(c: Ctx, draw: () => void, w = 2.6, colour = DARK): void {
  c.beginPath();
  draw();
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke();
}

function dot(c: Ctx, x: number, y: number, r: number, colour = DARK): void {
  circle(c, x, y, r);
  c.fillStyle = colour;
  c.fill();
}

// ---- outside: the store, in the late sixties ------------------------------------------------------

/** How big the front of the store is drawn, and where its foot is. */
export const STORE_W = 760;
export const STORE_H = 300;

function outside(scene: Phaser.Scene): void {
  makePaperArt(scene, 'penguin_store', STORE_W, STORE_H, (c) => {
    const W = STORE_W, H = STORE_H, top = 96;
    // the building: long and low, painted block, a flat roof with a deep fascia
    glued(c, () => box(c, 0, top, W, H - top, 'cream'));
    wash(c, 'rgba(210, 170, 110, 0.18)');
    c.fillStyle = 'rgba(120, 90, 50, 0.13)';
    for (let y = top + 26; y < H; y += 22) c.fillRect(0, y, W, 2);
    glued(c, () => box(c, -2, top - 8, W + 4, 34, 'red'));
    c.fillStyle = 'rgba(255, 255, 255, 0.25)';
    c.fillRect(-2, top - 8, W + 4, 4);
    // the sign on the roof: big letters on a white board, on posts
    for (const x of [160, W - 160]) glued(c, () => box(c, x - 5, 30, 10, 60, 'grey'));
    glued(c, () => { rr(c, 70, 4, W - 140, 78, 6); fillPaper(c, 'white'); });
    c.strokeStyle = 'rgba(180, 40, 30, 0.9)';
    c.lineWidth = 4;
    rr(c, 78, 11, W - 156, 64, 4);
    c.stroke();
    cutText(c, 'ORCHARD SUPPLY', W / 2, 33, 40, 'red');
    cutText(c, 'HARDWARE', W / 2, 62, 25, 'green');
    // the shop windows, with what is on in them
    const posters: [number, string, Paper][] = [[86, 'PAINT SALE', 'yellow'], [216, 'GARDEN', 'green'], [W - 216, 'TOOLS', 'red'], [W - 86, 'KEYS CUT', 'yellow']];
    for (const [x, , ] of posters) {
      glued(c, () => box(c, x - 58, top + 52, 116, 120, 'white'));
      box(c, x - 52, top + 58, 104, 108, 'sky');
      wash(c, 'rgba(30, 60, 90, 0.35)');
      c.fillStyle = 'rgba(255, 255, 255, 0.35)';
      poly(c, [x - 46, top + 62, x - 26, top + 62, x - 52, top + 120, x - 52, top + 92]);
      c.fill();
    }
    for (const [x, text, sheet] of posters) {
      glued(c, () => { rr(c, x - 44, top + 108, 88, 32, 3); fillPaper(c, sheet); });
      cutText(c, text, x, top + 125, 15, sheet === 'yellow' ? 'red' : 'white');
    }
    // the doors in the middle, under a little canopy
    const dx = W / 2;
    glued(c, () => box(c, dx - 82, top + 40, 164, H - top - 40, 'white'));
    for (const s of [-1, 1]) {
      box(c, dx + (s < 0 ? -76 : 4), top + 48, 72, H - top - 48, 'sky');
      wash(c, 'rgba(20, 40, 70, 0.45)');
      c.fillStyle = 'rgba(200, 200, 200, 0.9)';
      c.fillRect(dx + s * 14 - 2, top + 120, 4, 34);
    }
    glued(c, () => { poly(c, [dx - 110, top + 24, dx + 110, top + 24, dx + 96, top + 46, dx - 96, top + 46]); fillPaper(c, 'green'); });
    for (let x = dx - 100; x < dx + 100; x += 24) {
      c.fillStyle = 'rgba(255, 255, 255, 0.55)';
      poly(c, [x, top + 26, x + 12, top + 26, x + 10, top + 44, x - 2, top + 44]);
      c.fill();
    }
    cutText(c, 'COME IN', dx, top + 36, 12, 'white');
    // a stack of bags of potting soil, and a rack of rakes, out front
    for (let i = 0; i < 3; i++) glued(c, () => { rr(c, 16 + i * 6, H - 26 - i * 18, 70, 20, 5); fillPaper(c, 'brown'); });
    for (let i = 0; i < 5; i++) strokePaper(c, [W - 70 + i * 10, H, W - 66 + i * 10, H - 92], 'brown', 3);
  }, { border: 2.6, ax: STORE_W / 2, ay: STORE_H });

  // the pavement along the front of the store, and its kerb
  makePaperArt(scene, 'penguin_walk', 64, 26, (c) => {
    box(c, 0, 0, 64, 26, 'cream');
    wash(c, 'rgba(120, 120, 110, 0.25)');
    c.fillStyle = 'rgba(0, 0, 0, 0.18)';
    c.fillRect(0, 0, 1.6, 20);
    c.fillRect(0, 19, 64, 7);
  }, { border: 0, ax: 0, ay: 0 });
}

// ---- inside: the main aisle ---------------------------------------------------------------------

/** What is on the shelves: a row of things on a shelf, in the colours of the late sixties. */
function goods(c: Ctx, x0: number, x1: number, y: number, kind: number): void {
  const colours: Paper[] = ['red', 'yellow', 'green', 'blue', 'brown', 'cream', 'sky'];
  let x = x0 + 3, i = kind;
  while (x < x1 - 12) {
    const w = kind % 3 === 0 ? 14 : kind % 3 === 1 ? 20 : 26, h = kind % 3 === 0 ? 22 : kind % 3 === 1 ? 30 : 38;
    const sheet = colours[(i * 3 + kind) % colours.length];
    if (kind % 3 === 0) {
      // cans: a lid and a label
      c.beginPath();
      c.rect(x, y - h, w, h);
      fillPaper(c, 'grey');
      c.fillStyle = 'rgba(255, 255, 255, 0.35)';
      c.fillRect(x, y - h, w, 3);
      c.beginPath();
      c.rect(x, y - h + 7, w, 10);
      fillPaper(c, sheet);
    } else {
      // boxes, with a band across
      c.beginPath();
      c.rect(x, y - h, w, h);
      fillPaper(c, sheet);
      c.fillStyle = 'rgba(255, 255, 255, 0.45)';
      c.fillRect(x + 2, y - h * 0.6, w - 4, 5);
      c.fillStyle = 'rgba(0, 0, 0, 0.18)';
      c.fillRect(x + w - 3, y - h, 3, h);
    }
    x += w + 2;
    i++;
  }
}

function inside(scene: Phaser.Scene): void {
  const tall = FLOOR - SHELF_TOP;
  // the ceiling: acoustic tile, and a run of strip lights
  makePaperArt(scene, 'penguin_ceiling', 200, SHELF_TOP + 6, (c) => {
    box(c, 0, 0, 200, SHELF_TOP + 6, 'cream');
    wash(c, 'rgba(120, 120, 110, 0.18)');
    c.fillStyle = 'rgba(0, 0, 0, 0.12)';
    for (let x = 0; x < 200; x += 50) c.fillRect(x, 0, 2, SHELF_TOP);
    glued(c, () => { rr(c, 24, 12, 152, 12, 5); fillPaper(c, 'white'); });
    c.fillStyle = 'rgba(255, 255, 220, 0.8)';
    c.fillRect(30, 15, 140, 5);
  }, { border: 0, ax: 0, ay: 0 });

  // the long run of shelving across the back of the main aisle: five shelves, full
  makePaperArt(scene, 'penguin_shelves', 180, tall, (c) => {
    box(c, 0, 0, 180, tall, 'grey');
    wash(c, 'rgba(255, 255, 255, 0.35)');
    // the pegboard back
    c.fillStyle = 'rgba(60, 50, 40, 0.22)';
    for (let y = 8; y < tall - 40; y += 14) for (let x = 7; x < 180; x += 14) c.fillRect(x, y, 2.2, 2.2);
    const shelves = [74, 144, 214, 284, 354];
    shelves.forEach((y, k) => {
      goods(c, 4, 176, y, k);
      glued(c, () => box(c, 0, y, 180, 9, 'cream'));
      c.fillStyle = 'rgba(204, 48, 42, 0.9)';
      c.fillRect(0, y + 2, 180, 3);
    });
    // the uprights at each end, and the kick plate along the floor
    for (const x of [0, 174]) glued(c, () => box(c, x, 0, 6, tall, 'white'));
    glued(c, () => box(c, 0, tall - 24, 180, 24, 'black'));
  }, { border: 0, ax: 0, ay: 0 });

  // the mouth of an aisle: the shelves either side going away from us, and the far end of it
  makePaperArt(scene, 'penguin_aisle', AISLE_W, tall, (c) => {
    const W = AISLE_W, mid = W / 2, far = { l: mid - 16, r: mid + 16, top: 150, bottom: 300 };
    box(c, 0, 0, W, tall, 'cream');
    wash(c, 'rgba(40, 40, 50, 0.55)');
    // the floor of the aisle, going away, with a shine down the middle
    c.beginPath();
    c.moveTo(0, tall);
    c.lineTo(far.l, far.bottom);
    c.lineTo(far.r, far.bottom);
    c.lineTo(W, tall);
    c.closePath();
    fillPaper(c, 'cream');
    wash(c, 'rgba(110, 140, 130, 0.3)');
    c.fillStyle = 'rgba(255, 255, 255, 0.4)';
    poly(c, [mid - 6, far.bottom, mid + 6, far.bottom, mid + 18, tall, mid - 18, tall]);
    c.fill();
    // the shelves down either side
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? 0 : W, x1 = s < 0 ? far.l : far.r;
      c.beginPath();
      c.moveTo(x0, 0);
      c.lineTo(x1, far.top);
      c.lineTo(x1, far.bottom);
      c.lineTo(x0, tall);
      c.closePath();
      fillPaper(c, 'grey');
      wash(c, 'rgba(255, 255, 255, 0.2)');
      for (let k = 1; k <= 5; k++) {
        const t = k / 6, ya = tall * t, yb = far.top + (far.bottom - far.top) * t;
        const colours = ['rgba(204, 48, 42, 0.55)', 'rgba(246, 196, 48, 0.55)', 'rgba(43, 92, 173, 0.5)', 'rgba(84, 158, 77, 0.55)'];
        c.fillStyle = colours[(k + (s > 0 ? 2 : 0)) % colours.length];
        poly(c, [x0, ya - 22, x1, yb - 8, x1, yb, x0, ya]);
        c.fill();
        c.fillStyle = 'rgba(255, 255, 255, 0.6)';
        poly(c, [x0, ya, x1, yb, x1, yb + 2, x0, ya + 4]);
        c.fill();
      }
    }
    // the far wall at the end of the aisle
    box(c, far.l, far.top, far.r - far.l, far.bottom - far.top, 'cream');
    wash(c, 'rgba(60, 60, 70, 0.3)');
    // the ends of the shelving either side of it, facing us
    for (const x of [0, W - 7]) glued(c, () => box(c, x, 0, 7, tall, 'white'));
  }, { border: 0, ax: AISLE_W / 2, ay: 0 });

  // the signs that hang over the aisles, one for each (narrow enough to hang side by side on the narrowest page)
  SIGNS.forEach((name, i) => {
    makePaperArt(scene, `penguin_sign${i}`, 104, 70, (c) => {
      for (const x of [22, 82]) strokePaper(c, [x, 0, x, 22], 'grey', 2);
      glued(c, () => { rr(c, 2, 20, 100, 48, 5); fillPaper(c, 'red'); });
      glued(c, () => { circle(c, 20, 44, 14); fillPaper(c, 'white'); });
      cutText(c, String(i + 1), 20, 46, 20, 'red');
      let size = 16;
      while (size > 9 && textWidth(name, size) > 64) size--;
      cutText(c, name, 68, 45, size, 'white');
    }, { border: 1.6, ax: 52, ay: 0 });
  });

  // the floor: big squares of speckled linoleum, polished (which is the point)
  makePaperArt(scene, 'penguin_floor', 128, 104, (c) => {
    for (const [x, sheet] of [[0, 'cream'], [64, 'white']] as [number, Paper][]) {
      box(c, x, 0, 64, 104, sheet);
      wash(c, x ? 'rgba(150, 175, 160, 0.22)' : 'rgba(150, 175, 160, 0.34)');
    }
    c.fillStyle = 'rgba(40, 40, 40, 0.16)';
    for (let i = 0; i < 70; i++) c.fillRect((i * 37) % 128, (i * 53) % 104, 1.8, 1.8);
    c.fillStyle = 'rgba(0, 0, 0, 0.12)';
    c.fillRect(0, 0, 128, 2);
    c.fillRect(63, 0, 2, 104);
    // the shine
    c.fillStyle = 'rgba(255, 255, 255, 0.55)';
    poly(c, [14, 6, 30, 6, 22, 40, 6, 40]);
    c.fill();
    poly(c, [80, 50, 92, 50, 86, 80, 74, 80]);
    c.fill();
  }, { border: 0, ax: 0, ay: 0 });

  // the paint cans on sale at the end of the first run: a pyramid of them, to hide behind
  makePaperArt(scene, 'penguin_cans', 140, CANS_H + 28, (c) => {
    const rows = [[0, 4], [1, 3], [2, 2], [3, 1]];
    const colours: Paper[] = ['red', 'blue', 'yellow', 'green', 'white', 'red', 'blue', 'yellow', 'green', 'white'];
    let n = 0;
    glued(c, () => box(c, 0, CANS_H + 14, 140, 14, 'brown'));
    for (const [row, count] of rows) {
      for (let i = 0; i < count; i++) {
        const x = 6 + row * 16 + i * 32, y = CANS_H + 14 - (row + 1) * 32;
        glued(c, () => box(c, x, y, 30, 32, 'grey'));
        c.fillStyle = 'rgba(255, 255, 255, 0.4)';
        c.fillRect(x, y, 30, 3);
        box(c, x, y + 9, 30, 14, colours[n++]);
      }
    }
    strokePaper(c, [20, CANS_H + 14, 20, 44], 'brown', 4);
    glued(c, () => { rr(c, 2, 24, 52, 24, 4); fillPaper(c, 'yellow'); });
    cutText(c, 'SALE!', 28, 37, 16, 'red');
  }, { border: 2.4, ax: 70, ay: CANS_H + 28 });

  // Bill's step stool: held by its feet; he stands on its top
  makePaperArt(scene, 'penguin_ladder', 90, STEP + 6, (c) => {
    strokePaper(c, [12, STEP + 6, 24, 10], 'grey', 6);
    strokePaper(c, [78, STEP + 6, 66, 10], 'grey', 6);
    strokePaper(c, [18, STEP - 14, 72, STEP - 14], 'grey', 5);
    glued(c, () => { rr(c, 10, 0, 70, 12, 3); fillPaper(c, 'red'); });
  }, { border: 2, ax: 45, ay: STEP + 6 });
}

// ---- the people ---------------------------------------------------------------------------------

/** The two of them work there: the store's red apron over a white shirt with short sleeves. */
const APRON: Look = { skin: 'manila', top: 'red', legs: 'brown', arm: 12, leg: 17 };
/** The manager: a white shirt, a tie, grey slacks. */
const SUIT: Look = { skin: 'manila', top: 'white', legs: 'grey', arm: 14, leg: 19 };

/** Short sleeves, over the tops of the arms the doll has just drawn. */
function sleeves(c: Ctx, p: Doll, sheet: Paper, w: number): void {
  for (const side of [0, 1]) {
    const [sx, sy] = p.shoulders[side], [ex, ey] = p.elbows[side];
    glued(c, () => strokePaper(c, [sx, sy, sx + (ex - sx) * 0.5, sy + (ey - sy) * 0.5], sheet, w));
  }
}

/** A tie, down the middle of the shirt. */
function tie(c: Ctx, p: Doll): void {
  const [[lx, ly], [rx, ry]] = p.shoulders, [[hx, hy], [kx, ky]] = p.hips;
  const nx = (lx + rx) / 2, ny = (ly + ry) / 2, wx = (hx + kx) / 2, wy = (hy + ky) / 2;
  const t = (k: number): [number, number] => [nx + (wx - nx) * k, ny + (wy - ny) * k];
  const [ax, ay] = t(0.04), [bx, by] = t(0.72);
  glued(c, () => strokePaper(c, [ax, ay, bx, by], 'blue', 8));
  // and a pen in the shirt pocket
  const [px, py] = t(0.24);
  strokePaper(c, [px + 8, py - 6, px + 8, py + 6], 'black', 3);
}

/** A body in a pose (no head: that is hung on separately). */
function body(scene: Phaser.Scene, key: string, p: Doll, look: Look, extra?: (c: Ctx) => void): void {
  makePaperArt(scene, key, BODY_W, BODY_H, (c) => {
    c.translate(BODY_AX, BODY_AY);
    doll(c, p, look);
    extra?.(c);
  }, { border: 2.4, ax: BODY_AX, ay: BODY_AY });
}

/** Where a head is drawn on its own picture: the chin is held, HEAD below the top of the hair. */
const HW = 84, HH = 82, HX = HW / 2, HY = HH - 8;

function headArt(scene: Phaser.Scene, key: string, draw: (c: Ctx) => void): void {
  makePaperArt(scene, key, HW, HH, (c) => {
    c.translate(HX, HY);
    c.scale(HEAD / 58, HEAD / 58);
    draw(c);
  }, { border: 2.2, ax: HX, ay: HY });
}

/** The Penguin's head: a shaggy mop of brown hair and sideburns. (0, 0) is his chin. */
function guyHead(c: Ctx, look: string): void {
  // hair behind
  glued(c, () => { ellipse(c, 0, -34, 27, 26); fillPaper(c, 'brown'); });
  for (const s of [-1, 1]) glued(c, () => { ellipse(c, s * 21, -24, 6, 9); fillPaper(c, 'manila'); });
  glued(c, () => { ellipse(c, 0, -26, 19, 26); fillPaper(c, 'manila'); });
  // the mop on top, bangs down over his forehead, and sideburns
  glued(c, () => {
    c.beginPath();
    c.moveTo(-24, -24);
    c.quadraticCurveTo(-30, -62, 0, -60);
    c.quadraticCurveTo(30, -62, 24, -24);
    c.lineTo(19, -22);
    c.lineTo(18, -38);
    for (let i = 0; i <= 6; i++) c.lineTo(16 - i * 5.5, -40 + (i % 2 ? 4 : 0));
    c.lineTo(-18, -38);
    c.lineTo(-19, -22);
    c.closePath();
    fillPaper(c, 'brown');
  });
  c.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ellipse(c, -6, -54, 10, 3, -0.2);
  c.fill();
  // the face
  const eyesY = -30;
  if (look === 'glee') {
    for (const s of [-1, 1]) pen(c, () => { c.moveTo(s * 11, eyesY + 1); c.quadraticCurveTo(s * 7, eyesY - 4, s * 3, eyesY + 1); });
    c.beginPath();
    c.moveTo(-10, -14);
    c.quadraticCurveTo(0, -12, 10, -14);
    c.quadraticCurveTo(0, 2, -10, -14);
    c.fillStyle = DARK;
    c.fill();
  } else if (look === 'shock') {
    for (const s of [-1, 1]) {
      circle(c, s * 7, eyesY, 4.6);
      c.fillStyle = '#fff';
      c.fill();
      dot(c, s * 7, eyesY, 2);
      pen(c, () => { c.moveTo(s * 12, eyesY - 10); c.lineTo(s * 3, eyesY - 11); });
    }
    ellipse(c, 0, -10, 4.5, 6);
    c.fillStyle = DARK;
    c.fill();
  } else if (look === 'whistle') {
    for (const s of [-1, 1]) pen(c, () => { c.moveTo(s * 11, eyesY); c.lineTo(s * 3, eyesY); });
    pen(c, () => { c.moveTo(-14, eyesY - 9); c.lineTo(-4, eyesY - 11); });
    pen(c, () => { c.moveTo(4, eyesY - 10); c.lineTo(14, eyesY - 9); });
    circle(c, 4, -11, 3.4);
    c.strokeStyle = DARK;
    c.lineWidth = 2.4;
    c.stroke();
  } else if (look === 'sheep') {
    for (const s of [-1, 1]) dot(c, s * 7 - 3, eyesY, 2.4);
    for (const s of [-1, 1]) pen(c, () => { c.moveTo(s * 12, eyesY - 8); c.lineTo(s * 3, eyesY - 11); });
    pen(c, () => { c.moveTo(-9, -12); c.quadraticCurveTo(-4, -15, 0, -12); c.quadraticCurveTo(4, -9, 9, -12); });
    c.fillStyle = 'rgba(220, 80, 80, 0.35)';
    for (const s of [-1, 1]) { ellipse(c, s * 12, -19, 5, 3); c.fill(); }
  } else {
    // grin (and sly, peeping over the cans: one brow up)
    for (const s of [-1, 1]) dot(c, s * 7, eyesY, 2.5);
    pen(c, () => { c.moveTo(-12, eyesY - 8); c.lineTo(-3, eyesY - (look === 'sly' ? 7 : 10)); });
    pen(c, () => { c.moveTo(3, eyesY - 10); c.lineTo(12, eyesY - (look === 'sly' ? 14 : 8)); });
    pen(c, () => { c.moveTo(-10, -15); c.quadraticCurveTo(0, -5, 11, -16); });
  }
  pen(c, () => { c.moveTo(0, -27); c.lineTo(-2, -20); c.lineTo(1, -19); }, 1.6, 'rgba(80, 40, 20, 0.6)');
}

/** The manager's head: bald on top, grey round the sides, horn-rimmed glasses and a moustache.
 *  (0, 0) is his chin. */
function bossHead(c: Ctx, look: string): void {
  const red = look === 'fume' ? 'rgba(214, 50, 40, 0.5)' : look === 'yell' || look === 'angry' ? 'rgba(214, 70, 50, 0.3)' : 'rgba(214, 96, 70, 0.14)';
  for (const s of [-1, 1]) glued(c, () => { ellipse(c, s * 23, -26, 6, 9); fillPaper(c, 'manila'); wash(c, red); });
  glued(c, () => { ellipse(c, 0, -29, 22, 29); fillPaper(c, 'manila'); wash(c, red); });
  // the grey fringe round the sides, and three hairs combed over
  for (const s of [-1, 1]) glued(c, () => { ellipse(c, s * 20, -38, 6, 12, s * 0.2); fillPaper(c, 'grey'); });
  for (let i = 0; i < 3; i++) pen(c, () => { c.moveTo(-15, -46 - i * 3); c.quadraticCurveTo(0, -60 - i * 2, 15, -48 - i * 3); }, 1.4, 'rgba(90, 90, 90, 0.9)');
  c.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ellipse(c, -7, -50, 8, 4, -0.3);
  c.fill();
  if (look === 'back') {
    // from behind: no face, a fringe all the way round, and the backs of his ears
    glued(c, () => {
      c.beginPath();
      c.moveTo(-22, -40);
      c.quadraticCurveTo(-24, -4, 0, -2);
      c.quadraticCurveTo(24, -4, 22, -40);
      c.quadraticCurveTo(12, -22, 0, -22);
      c.quadraticCurveTo(-12, -22, -22, -40);
      fillPaper(c, 'grey');
      wash(c, 'rgba(255, 255, 255, 0.3)');
    });
    for (let i = 0; i < 4; i++) pen(c, () => { c.moveTo(-14 + i * 9, -16); c.lineTo(-15 + i * 9, -6); }, 1.2, 'rgba(60, 60, 60, 0.5)');
    return;
  }
  const eyesY = -30;
  // the glasses (the eyes go in them)
  const lens = (s: number) => { rr(c, s > 0 ? 2 : -17, eyesY - 7, 15, 13, 4); };
  if (look === 'dazed') {
    // round and round
    for (const s of [-1, 1]) {
      pen(c, () => {
        for (let a = 0; a < Math.PI * 4; a += 0.3) {
          const r = 0.6 * a, x = s * 9 + Math.cos(a) * r, y = eyesY + Math.sin(a) * r;
          if (a === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
      }, 1.4);
    }
  } else if (look === 'shock') {
    for (const s of [-1, 1]) {
      circle(c, s * 9, eyesY, 5);
      c.fillStyle = '#fff';
      c.fill();
      dot(c, s * 9, eyesY, 2);
    }
  } else if (look === 'squint') {
    pen(c, () => { c.moveTo(-14, eyesY); c.lineTo(-4, eyesY); });
    circle(c, 9, eyesY, 4.6);
    c.fillStyle = '#fff';
    c.fill();
    dot(c, 9, eyesY, 2);
  } else {
    for (const s of [-1, 1]) dot(c, s * 9, eyesY + 1, 2.4);
  }
  for (const s of [-1, 1]) {
    lens(s);
    c.strokeStyle = DARK;
    c.lineWidth = 3;
    c.stroke();
  }
  pen(c, () => { c.moveTo(-2, eyesY - 2); c.lineTo(2, eyesY - 2); }, 3);
  // brows
  const cross = look === 'angry' || look === 'yell' || look === 'fume';
  for (const s of [-1, 1]) {
    pen(c, () => {
      if (cross) { c.moveTo(s * 18, eyesY - 14); c.lineTo(s * 4, eyesY - 9); }
      else if (look === 'shock') { c.moveTo(s * 17, eyesY - 15); c.quadraticCurveTo(s * 10, eyesY - 20, s * 4, eyesY - 15); }
      else if (look === 'squint') { c.moveTo(s * 17, eyesY - (s < 0 ? 8 : 15)); c.lineTo(s * 4, eyesY - (s < 0 ? 9 : 13)); }
      else { c.moveTo(s * 17, eyesY - 12); c.lineTo(s * 4, eyesY - 12); }
    }, 3);
  }
  // the moustache, and the mouth under it
  glued(c, () => { ellipse(c, 0, -15, 10, 3.6); fillPaper(c, 'grey'); });
  if (look === 'yell' || look === 'shock') {
    ellipse(c, 0, -8, look === 'yell' ? 8 : 5, look === 'yell' ? 6 : 6);
    c.fillStyle = DARK;
    c.fill();
  } else if (look === 'fume') {
    rr(c, -9, -11, 18, 7, 2);
    c.fillStyle = '#fff';
    c.fill();
    c.strokeStyle = DARK;
    c.lineWidth = 1.6;
    c.stroke();
    for (const x of [-4, 0, 4]) pen(c, () => { c.moveTo(x, -11); c.lineTo(x, -4); }, 1);
  } else if (look === 'dazed') {
    pen(c, () => { c.moveTo(-8, -8); c.quadraticCurveTo(-3, -4, 0, -8); c.quadraticCurveTo(4, -12, 8, -7); });
  } else if (look === 'squint') {
    pen(c, () => { c.moveTo(-7, -8); c.lineTo(8, -10); });
  } else {
    pen(c, () => { c.moveTo(-8, -6); c.quadraticCurveTo(0, -11, 8, -6); });
  }
}

/** Bill's head in paper, for a page that could not fetch his photos: brown hair and a beard. */
function billHead(c: Ctx): void {
  glued(c, () => { ellipse(c, 0, -30, 23, 28); fillPaper(c, 'brown'); });
  glued(c, () => { ellipse(c, 0, -28, 19, 24); fillPaper(c, 'manila'); });
  glued(c, () => {
    c.beginPath();
    c.moveTo(-19, -26);
    c.quadraticCurveTo(-20, 2, 0, 2);
    c.quadraticCurveTo(20, 2, 19, -26);
    c.quadraticCurveTo(10, -12, 0, -14);
    c.quadraticCurveTo(-10, -12, -19, -26);
    fillPaper(c, 'brown');
  });
  for (const s of [-1, 1]) dot(c, s * 7, -32, 2.4);
  pen(c, () => { c.moveTo(-6, -15); c.quadraticCurveTo(0, -11, 6, -15); }, 2.4, '#fff');
}

function people(scene: Phaser.Scene): void {
  for (const [pose, p] of Object.entries(GUY)) body(scene, `penguin_guy_${pose}`, p, APRON, (c) => sleeves(c, p, 'white', 15));
  for (const [pose, p] of Object.entries(BOSS)) {
    body(scene, `penguin_boss_${pose}`, p, SUIT, (c) => {
      if (pose !== 'peer') tie(c, p);
      sleeves(c, p, 'white', 17);
    });
  }
  for (const [pose, p] of Object.entries(BILL)) {
    body(scene, `penguin_bill_${pose}`, p, APRON, (c) => {
      sleeves(c, p, 'white', 15);
      if (pose !== 'stock') return;
      const [hx, hy] = p.hands[1];
      glued(c, () => box(c, hx - 11, hy - 30, 22, 28, 'grey'));
      box(c, hx - 11, hy - 22, 22, 11, 'green');
    });
  }

  for (const look of ['grin', 'sly', 'glee', 'shock', 'whistle', 'sheep']) headArt(scene, `penguin_guy_head_${look}`, (c) => guyHead(c, look));
  for (const look of ['angry', 'yell', 'squint', 'shock', 'dazed', 'fume', 'back']) headArt(scene, `penguin_boss_head_${look}`, (c) => bossHead(c, look));
  headArt(scene, 'penguin_bill_head', billHead);
}

// ---- what is on top of it all -------------------------------------------------------------------

function extras(scene: Phaser.Scene): void {
  // over the manager's head: whether he is looking this way
  makePaperArt(scene, 'penguin_eye_open', 66, 44, (c) => {
    glued(c, () => {
      c.beginPath();
      c.moveTo(4, 26);
      c.quadraticCurveTo(33, 0, 62, 26);
      c.quadraticCurveTo(33, 48, 4, 26);
      fillPaper(c, 'white');
    });
    circle(c, 30, 26, 11);
    fillPaper(c, 'blue');
    dot(c, 30, 26, 5);
    c.fillStyle = '#fff';
    circle(c, 27, 22, 2.4);
    c.fill();
    // a brow drawn down: he is cross
    glued(c, () => { poly(c, [4, 6, 62, 14, 60, 21, 6, 13]); fillPaper(c, 'black'); });
  }, { border: 2 });
  makePaperArt(scene, 'penguin_eye_half', 66, 44, (c) => {
    glued(c, () => {
      c.beginPath();
      c.moveTo(4, 26);
      c.quadraticCurveTo(33, 16, 62, 26);
      c.quadraticCurveTo(33, 44, 4, 26);
      fillPaper(c, 'white');
    });
    circle(c, 33, 30, 8);
    fillPaper(c, 'blue');
    glued(c, () => { c.beginPath(); c.moveTo(2, 25); c.quadraticCurveTo(33, 12, 64, 25); c.quadraticCurveTo(33, 22, 2, 25); fillPaper(c, 'manila'); });
  }, { border: 2 });
  makePaperArt(scene, 'penguin_eye_shut', 66, 44, (c) => {
    pen(c, () => { c.moveTo(6, 22); c.quadraticCurveTo(33, 38, 60, 22); }, 4);
    for (const x of [16, 26, 40, 50]) pen(c, () => { c.moveTo(x, 30); c.lineTo(x - (33 - x) * 0.1, 38); }, 2.4);
  }, { border: 2 });

  // what he suspects: a question mark for every time he has nearly seen him
  for (const [key, sheet, ink] of [['penguin_doubt', 'yellow', 'red'], ['penguin_doubt_off', 'cream', 'grey']] as [string, Paper, Paper][]) {
    makePaperArt(scene, key, 38, 44, (c) => {
      glued(c, () => { rr(c, 1, 1, 36, 42, 6); fillPaper(c, sheet); });
      cutText(c, '?', 19, 24, 36, ink);
    }, { border: 1.8 });
  }

  // a note, whistled
  makePaperArt(scene, 'penguin_note', 26, 34, (c) => {
    glued(c, () => {
      ellipse(c, 8, 27, 7, 5, -0.4);
      fillPaper(c, 'black');
      c.beginPath();
      c.rect(13, 2, 3, 25);
      fillPaper(c, 'black');
      poly(c, [13, 2, 24, 8, 24, 14, 16, 9]);
      fillPaper(c, 'black');
    });
  }, { border: 1.6 });

  makeWord(scene, 'word_penguin_wheee', 'WHEEE!', 'sky', 'white', 150, 36, 3);
  makeWord(scene, 'word_penguin_strike', 'STRIKE!', 'red', 'yellow', 230, 56, 5);
  makeWord(scene, 'word_penguin_hey', 'HEY!', 'yellow', 'red', 120, 40, 7);
  makeWord(scene, 'word_penguin_thud', 'THUD!', 'white', 'black', 120, 32, 9);
}

/** Every stand-in this game has. */
export function buildArt(scene: Phaser.Scene): void {
  outside(scene);
  inside(scene);
  people(scene);
  extras(scene);
}
