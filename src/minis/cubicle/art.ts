import Phaser from 'phaser';
import { Doll, Look, doll } from '../../art/fight';
import { Paper, cutText, fillPaper, glued, makePaperArt, makeWord, strokePaper } from '../../art/paper';
import { Ctx, circle, ellipse, makeArt, poly, rr } from '../../art/sticker';
import { BRANSON, Body, CHRISTIAN, COOLER, DAN, DESK, DIAL, DOOR, LOW, MAP, PART, WIFE } from './layout';

/** The paper stand-ins for "Cubicle prison": what is on the page until there is a
 *  photo (a photo registered under the same key in index.ts takes its place).
 *
 *  Every key starts with "cubicle_" (a word on a burst: "word_cubicle_..."). The game
 *  cannot make a picture by any other name, or draw over one that is not its own.
 *
 *  The people are a body and a head apart: the heads are their own faces (the
 *  brothers' from everybody's set, Dan's from his photo), hung on by the chin. The
 *  paper heads here are only for a page that could not fetch its photos. */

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

/** The same scatter every time (so a picture drawn again is the same picture). */
function seeded(seed: number): () => number {
  let s = seed * 7919 + 13;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

const DARK = '#241a14';
const STEEL = 'rgba(255, 255, 255, 0.42)';
const BRASS = 'rgba(150, 90, 10, 0.3)';

// ---- the office -------------------------------------------------------------------------------

function office(scene: Phaser.Scene): void {
  // painted block wall, the colour of nothing in particular
  makePaperArt(scene, 'cubicle_wall', 128, 128, (c) => {
    box(c, 0, 0, 128, 128, 'cream');
    wash(c, 'rgba(120, 132, 108, 0.3)');
    c.fillStyle = 'rgba(60, 64, 50, 0.13)';
    for (let row = 0; row < 4; row++) {
      const y = row * 32;
      c.fillRect(0, y, 128, 2);
      for (let k = -1; k < 3; k++) c.fillRect((row % 2 ? 32 : 0) + k * 64, y, 2, 32);
    }
  }, { border: 0, ax: 0, ay: 0 });

  // the drop ceiling: speckled tiles in a metal grid
  makePaperArt(scene, 'cubicle_ceiling', 120, 64, (c) => {
    box(c, 0, 0, 120, 64, 'white');
    wash(c, 'rgba(190, 190, 176, 0.32)');
    const r = seeded(4);
    c.fillStyle = 'rgba(90, 90, 80, 0.28)';
    for (let i = 0; i < 70; i++) c.fillRect(r() * 120, r() * 64, 1.4, 1.4);
    c.fillStyle = 'rgba(150, 150, 140, 0.95)';
    c.fillRect(0, 0, 120, 3);
    c.fillRect(0, 0, 3, 64);
    c.fillRect(60, 0, 3, 64);
  }, { border: 0, ax: 0, ay: 0 });

  // grey-blue office carpet
  makePaperArt(scene, 'cubicle_carpet', 128, 108, (c) => {
    box(c, 0, 0, 128, 108, 'grey');
    wash(c, 'rgba(70, 90, 130, 0.3)');
    const r = seeded(9);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = r() < 0.5 ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.12)';
      c.fillRect(r() * 128, r() * 108, 2, 2);
    }
  }, { border: 0, ax: 0, ay: 0 });

  // the fluorescent lights, on and (for a moment, now and then) off; and what one throws on the wall
  for (const on of [true, false]) {
    makePaperArt(scene, on ? 'cubicle_troffer' : 'cubicle_troffer_off', 150, 24, (c) => {
      glued(c, () => { rr(c, 0, 0, 150, 24, 3); fillPaper(c, 'white'); wash(c, 'rgba(150, 150, 140, 0.35)'); });
      c.fillStyle = on ? 'rgba(255, 252, 222, 1)' : 'rgba(120, 126, 122, 1)';
      c.fillRect(6, 5, 138, 14);
      c.fillStyle = on ? 'rgba(200, 220, 200, 0.5)' : 'rgba(0, 0, 0, 0.2)';
      for (let x = 6; x < 144; x += 11.5) c.fillRect(x, 5, 1, 14);
      c.fillRect(6, 11.5, 138, 1);
    }, { border: 1.5, ax: 75, ay: 0 });
  }
  makeArt(scene, 'cubicle_glow', 420, 320, (c) => {
    const g = c.createRadialGradient(210, 0, 10, 210, 0, 320);
    g.addColorStop(0, 'rgba(250, 255, 225, 0.42)');
    g.addColorStop(0.5, 'rgba(240, 255, 220, 0.12)');
    g.addColorStop(1, 'rgba(240, 255, 220, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 420, 320);
  }, { ax: 210, ay: 0 });

  // the back wall of his cubicle: grey-blue fabric, an aluminium edge, and what is pinned to it
  const part = (key: string, w: number, h: number, pinned: boolean) => makePaperArt(scene, key, w, h, (c) => {
    glued(c, () => { rr(c, 0, 0, w, h, 5); fillPaper(c, 'white'); wash(c, 'rgba(130, 130, 136, 0.45)'); });
    box(c, 7, 7, w - 14, h - 24, 'grey');
    wash(c, 'rgba(110, 140, 175, 0.36)');
    c.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let y = 9; y < h - 18; y += 4) c.fillRect(7, y, w - 14, 1);
    box(c, 0, h - 16, w, 16, 'black');
    if (!pinned) return;
    // a calendar
    glued(c, () => { c.save(); c.translate(26, 34); c.rotate(-0.04); box(c, 0, 0, 62, 74, 'white'); box(c, 0, 0, 62, 16, 'red'); c.restore(); });
    c.fillStyle = 'rgba(40, 40, 40, 0.35)';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) c.fillRect(30 + i * 11.5, 56 + j * 12, 8, 8);
    // sticky notes
    for (const [x, y, t] of [[110, 44, 0.1], [128, 64, -0.08], [104, 80, 0.04]] as [number, number, number][]) {
      glued(c, () => { c.save(); c.translate(x, y); c.rotate(t); box(c, 0, 0, 22, 22, 'yellow'); c.restore(); });
    }
    // a printout
    glued(c, () => { c.save(); c.translate(w - 106, 30); c.rotate(0.05); box(c, 0, 0, 72, 92, 'white'); c.restore(); });
    cutText(c, 'TPS', w - 70, 48, 16, 'black');
    c.fillStyle = 'rgba(40, 40, 40, 0.3)';
    for (let i = 0; i < 6; i++) c.fillRect(w - 98, 64 + i * 8, 56 - (i % 3) * 9, 2.4);
  }, { border: 2, ax: w / 2, ay: h });
  part('cubicle_partition', PART.w, PART.foot - PART.top, true);
  part('cubicle_lowpart', LOW.w, 470 - LOW.top, false);

  // his desk: the monitor (a spreadsheet), the keyboard and a mug on top; drawers below.
  // Held at the left end of the top of it.
  const D = DESK, top = D.above, dh = D.above + D.below;
  makePaperArt(scene, 'cubicle_desk', D.w, dh, (c) => {
    // the front, and the pedestal of drawers
    glued(c, () => { box(c, 0, top + 10, D.w, D.below - 10, 'manila'); wash(c, 'rgba(110, 70, 30, 0.32)'); });
    box(c, 102, top + 16, 62, D.below - 20, 'manila');
    wash(c, 'rgba(90, 55, 20, 0.4)');
    c.fillStyle = 'rgba(0, 0, 0, 0.25)';
    for (const y of [top + 52, top + 92]) c.fillRect(102, y, 62, 2);
    c.fillStyle = 'rgba(200, 200, 200, 0.9)';
    for (const y of [top + 32, top + 70, top + 110]) c.fillRect(124, y, 18, 4);
    // the top
    glued(c, () => { box(c, 0, top, D.w, 11, 'manila'); wash(c, 'rgba(120, 80, 40, 0.18)'); });
    // the monitor
    glued(c, () => {
      box(c, 88, top - 22, 14, 22, 'black');
      ellipse(c, 95, top - 2, 26, 5);
      fillPaper(c, 'black');
      rr(c, 44, 10, 104, 70, 5);
      fillPaper(c, 'black');
    });
    box(c, 50, 16, 92, 58, 'sky');
    wash(c, 'rgba(40, 90, 200, 0.3)');
    c.fillStyle = 'rgba(255, 255, 255, 0.6)';
    for (let y = 24; y < 72; y += 7) c.fillRect(52, y, 88, 1);
    for (let x = 64; x < 140; x += 18) c.fillRect(x, 18, 1, 54);
    c.fillStyle = 'rgba(70, 170, 80, 0.8)';
    c.fillRect(52, 18, 88, 5);
    // the keyboard, and a mug
    glued(c, () => { rr(c, 6, top - 8, 66, 9, 2); fillPaper(c, 'black'); });
    c.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let x = 10; x < 70; x += 6) c.fillRect(x, top - 6, 3, 2);
    glued(c, () => { rr(c, 150, top - 18, 14, 18, 3); fillPaper(c, 'red'); });
    c.strokeStyle = '#a32622';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(165, top - 10, 4.5, -Math.PI / 2, Math.PI / 2);
    c.stroke();
  }, { border: 2, ax: 0, ay: top });

  // his chair, from the front: held at the middle of the seat
  makePaperArt(scene, 'cubicle_chair', 112, 232, (c) => {
    const m = 56, seat = 130;
    glued(c, () => {
      // the base: five legs on wheels, and the column
      for (const [x, y] of [[8, 216], [104, 216], [28, 226], [84, 226], [m, 222]]) strokePaper(c, [m, 204, x, y], 'black', 7);
      box(c, m - 4, seat + 8, 8, 66, 'grey');
      rr(c, 14, 6, 84, 110, 18);
      fillPaper(c, 'black');
      ellipse(c, m, seat, 52, 15);
      fillPaper(c, 'black');
    });
    for (const [x, y] of [[8, 220], [104, 220], [28, 228], [84, 228]]) {
      circle(c, x, y, 5);
      fillPaper(c, 'grey');
    }
    c.fillStyle = 'rgba(255, 255, 255, 0.12)';
    rr(c, 22, 14, 68, 20, 10);
    c.fill();
    // the arms
    glued(c, () => { strokePaper(c, [4, 98, 4, 126], 'black', 8); strokePaper(c, [108, 98, 108, 126], 'black', 8); });
  }, { border: 2, ax: 56, ay: 130 });

  // the water cooler
  makePaperArt(scene, 'cubicle_cooler', COOLER.w, COOLER.h, (c) => {
    glued(c, () => { rr(c, 4, 60, 56, COOLER.h - 60, 4); fillPaper(c, 'white'); wash(c, 'rgba(120, 120, 120, 0.22)'); });
    glued(c, () => { rr(c, 10, 0, 44, 54, 12); fillPaper(c, 'sky'); wash(c, 'rgba(80, 160, 230, 0.3)'); box(c, 24, 50, 16, 12, 'sky'); });
    c.fillStyle = 'rgba(255, 255, 255, 0.5)';
    c.fillRect(16, 8, 5, 38);
    box(c, 14, 82, 8, 11, 'red');
    box(c, 42, 82, 8, 11, 'blue');
    box(c, 10, 98, 44, 5, 'grey');
  }, { border: 2, ax: COOLER.w / 2, ay: COOLER.h });

  // a poster of a window, for the room that has none
  makePaperArt(scene, 'cubicle_poster', 132, 100, (c) => {
    glued(c, () => box(c, 0, 0, 132, 100, 'white'));
    box(c, 7, 7, 118, 66, 'sky');
    c.beginPath();
    c.moveTo(7, 60);
    c.quadraticCurveTo(50, 36, 125, 56);
    c.lineTo(125, 73);
    c.lineTo(7, 73);
    c.closePath();
    fillPaper(c, 'green');
    circle(c, 98, 26, 10);
    fillPaper(c, 'yellow');
    cutText(c, 'WINDOW', 66, 87, 17, 'black');
    c.fillStyle = 'rgba(250, 245, 220, 0.7)';
    for (const [x, y, t] of [[0, 0, -0.6], [132, 0, 0.6]]) {
      c.save();
      c.translate(x, y);
      c.rotate(t);
      c.fillRect(-12, -4, 24, 8);
      c.restore();
    }
  }, { border: 2 });

  // Dan's door, with his name on it
  makePaperArt(scene, 'cubicle_door', DOOR.w, DOOR.h, (c) => {
    glued(c, () => { box(c, 0, 0, DOOR.w, DOOR.h, 'white'); wash(c, 'rgba(120, 120, 120, 0.3)'); });
    box(c, 10, 10, DOOR.w - 20, DOOR.h - 10, 'brown');
    wash(c, 'rgba(255, 200, 140, 0.16)');
    c.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (const [y, h] of [[110, 72], [196, 84]]) c.fillRect(22, y, DOOR.w - 44, h);
    glued(c, () => { rr(c, 28, 52, DOOR.w - 56, 26, 3); fillPaper(c, 'yellow'); wash(c, BRASS); });
    cutText(c, 'DAN', DOOR.w / 2, 66, 18, 'black');
    glued(c, () => { circle(c, DOOR.w - 24, 168, 6.5); fillPaper(c, 'yellow'); });
  }, { border: 2, ax: DOOR.w / 2, ay: DOOR.h });

  // the dial over his door, like the floor dial over an old elevator: G to 9, and then the red
  makePaperArt(scene, 'cubicle_dial', DIAL.w, DIAL.h, (c) => {
    const { px, py } = DIAL, r = DIAL.r + 6;
    glued(c, () => {
      c.beginPath();
      c.arc(px, py, r, Math.PI, 0);
      c.closePath();
      fillPaper(c, 'yellow');
      wash(c, BRASS);
      c.beginPath();
      c.arc(px, py, r - 6, Math.PI, 0);
      c.closePath();
      fillPaper(c, 'cream');
    });
    // the red end
    c.beginPath();
    c.arc(px, py, r - 13, Math.PI * 1.88, Math.PI * 2);
    c.strokeStyle = '#cc302a';
    c.lineWidth = 10;
    c.lineCap = 'butt';
    c.stroke();
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (i / 10) * Math.PI;
      c.strokeStyle = DARK;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(px + Math.cos(a) * (r - 8), py + Math.sin(a) * (r - 8));
      c.lineTo(px + Math.cos(a) * (r - 15), py + Math.sin(a) * (r - 15));
      c.stroke();
      if (i < 10) {
        const b = Math.PI + ((i + 0.5) / 10) * Math.PI;
        cutText(c, i === 0 ? 'G' : String(i), px + Math.cos(b) * (r - 26), py + Math.sin(b) * (r - 26) + 1, 12, i >= 8 ? 'red' : 'black');
      }
    }
    glued(c, () => { rr(c, px - 30, py + 6, 60, 20, 3); fillPaper(c, 'yellow'); wash(c, BRASS); });
    cutText(c, 'DAN', px, py + 17, 14, 'black');
  }, { border: 2, ax: DIAL.px, ay: DIAL.py });
  makePaperArt(scene, 'cubicle_needle', 64, 14, (c) => {
    glued(c, () => {
      poly(c, [6, 4, 56, 6, 64, 7, 56, 8, 6, 10]);
      fillPaper(c, 'red');
      circle(c, 7, 7, 6.5);
      fillPaper(c, 'black');
    });
  }, { border: 1.2, ax: 7, ay: 7 });
}

// ---- Dan's wife ---------------------------------------------------------------------------------

/** Ms. Elevator Controls: a stainless steel elevator control panel, its pipes, and her green dress.
 *  Held at the foot of the dress. (The photo of her takes this one's place.) */
function wife(scene: Phaser.Scene): void {
  const { w, h } = WIFE, [l, t, r, b] = WIFE.display;
  makePaperArt(scene, 'cubicle_wife', w, h, (c) => {
    glued(c, () => {
      for (const [x, pw] of [[22, 6], [38, 11], [62, 6]]) { box(c, x, 0, pw, 52, 'grey'); wash(c, STEEL); }
      rr(c, 6, 48, w - 12, 172, 3);
      fillPaper(c, 'grey');
      wash(c, STEEL);
    });
    box(c, l * w, t * h, (r - l) * w, (b - t) * h, 'black');
    wash(c, 'rgba(20, 40, 120, 0.5)');
    for (const [x, y] of [[30, 140], [56, 140], [30, 166], [56, 166]]) {
      circle(c, x, y, 5);
      fillPaper(c, 'black');
    }
    // the dress, hung on by its straps
    glued(c, () => {
      strokePaper(c, [24, 178, 26, 206], 'green', 3);
      strokePaper(c, [66, 176, 64, 206], 'green', 3);
      poly(c, [20, 204, 70, 204, 76, 250, 70, 300, 62, h, 26, h, 18, 300, 13, 250]);
      fillPaper(c, 'green');
      wash(c, 'rgba(210, 245, 210, 0.42)');
    });
  }, { border: 2, ax: w / 2, ay: h });
}

// ---- the people ---------------------------------------------------------------------------------

/** How each of them is dressed. (Made up: the owner's to put right.) */
const CHRIS_LOOK: Look = { skin: 'manila', top: 'sky', legs: 'grey', arm: 13, leg: 18 };
const BRAN_LOOK: Look = { skin: 'manila', top: 'green', legs: 'blue', arm: 14, leg: 19 };
const DAN_LOOK: Look = { skin: 'manila', top: 'blue', legs: 'blue', arm: 15, leg: 20 };

/** A doll with sleeves: the paper doll's arms are bare, so the top is drawn down each of them, so
 *  far towards the hand. */
function dressed(c: Ctx, p: Doll, look: Look, sleeve: number): void {
  doll(c, p, look);
  for (const side of [0, 1]) {
    const [s, e, h] = [p.shoulders[side], p.elbows[side], p.hands[side]];
    const pts = sleeve > 1 ? [...s, ...e, e[0] + (h[0] - e[0]) * (sleeve - 1), e[1] + (h[1] - e[1]) * (sleeve - 1)] : [...s, s[0] + (e[0] - s[0]) * sleeve, s[1] + (e[1] - s[1]) * sleeve];
    glued(c, () => strokePaper(c, pts, look.top, look.arm + 4));
  }
}

function bodies(scene: Phaser.Scene, who: string, poses: Record<string, Body>, look: Look, sleeve: number): void {
  for (const [pose, b] of Object.entries(poses)) {
    makePaperArt(scene, `cubicle_${who}_${pose}`, b.w, b.h, (c) => {
      c.translate(b.ax, b.ay);
      dressed(c, b.doll!, look, sleeve);
    }, { border: 2.4, ax: b.ax, ay: b.ay });
  }
}

/** A head, for a page that could not fetch everybody's faces: 80 from hair to chin, held at the chin. */
function paperHead(scene: Phaser.Scene, key: string, hair: string, beard: string, goatee: boolean): void {
  makePaperArt(scene, key, 72, 96, (c) => {
    c.translate(36, 90);
    glued(c, () => {
      ellipse(c, 0, -52, 30, 32);
      c.fillStyle = hair;
      c.fill();
      ellipse(c, 0, -40, 26, 34);
      fillPaper(c, 'manila');
    });
    if (!goatee) {
      c.beginPath();
      c.moveTo(-26, -42);
      c.quadraticCurveTo(-24, 4, 0, 0);
      c.quadraticCurveTo(24, 4, 26, -42);
      c.quadraticCurveTo(14, -20, 0, -22);
      c.quadraticCurveTo(-14, -20, -26, -42);
      c.fillStyle = beard;
      c.fill();
    } else {
      ellipse(c, 0, -8, 7, 9);
      c.fillStyle = beard;
      c.fill();
      c.fillRect(-12, -24, 24, 3);
    }
    for (const s of [-1, 1]) {
      circle(c, s * 10, -46, 3);
      c.fillStyle = DARK;
      c.fill();
    }
    c.strokeStyle = DARK;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-9, -20);
    c.quadraticCurveTo(0, -14, 9, -20);
    c.stroke();
  }, { border: 2.2, ax: 36, ay: 90 });
}

function people(scene: Phaser.Scene): void {
  bodies(scene, 'christian', CHRISTIAN, CHRIS_LOOK, 1.8);
  bodies(scene, 'branson', BRANSON, BRAN_LOOK, 0.6);
  // Dan, in a suit and tie (his photo takes this one's place), held at the chin
  makePaperArt(scene, 'cubicle_dan', DAN.w, DAN.h, (c) => {
    c.translate(DAN.ax, DAN.ay);
    dressed(c, DAN.doll!, DAN_LOOK, 1.8);
    glued(c, () => { poly(c, [-11, 14, 11, 14, 0, 50]); fillPaper(c, 'white'); });
    strokePaper(c, [0, 20, 0, 76], 'black', 6);
  }, { border: 2.4, ax: DAN.ax, ay: DAN.ay });
  paperHead(scene, 'cubicle_head_christian', '#5a3a22', 'rgba(120, 72, 36, 0.95)', false);
  paperHead(scene, 'cubicle_head_branson', '#2e2018', 'rgba(50, 32, 22, 0.95)', false);
  paperHead(scene, 'cubicle_dan_head', '#17100c', 'rgba(30, 20, 14, 0.95)', true);

  // the two of them, rolling about the floor: a cloud of dust with arms and legs out of it, twice
  for (const k of [0, 1]) {
    makePaperArt(scene, `cubicle_cloud${k}`, 230, 170, (c) => {
      c.translate(115, 85);
      c.rotate(k * 0.7);
      const limb = (a: number, long: number, sheet: Paper, end: Paper, w: number) => {
        const x = Math.cos(a) * long, y = Math.sin(a) * long;
        glued(c, () => {
          strokePaper(c, [0, 0, x, y], sheet, w);
          circle(c, x, y, w * 0.62);
          fillPaper(c, end);
        });
      };
      limb(-2.6, 100, 'sky', 'manila', 13);
      limb(-0.5, 102, 'green', 'manila', 14);
      limb(0.6, 96, 'grey', 'white', 18);
      limb(2.5, 98, 'blue', 'white', 19);
      c.rotate(-k * 0.7);
      glued(c, () => {
        for (const [x, y, r] of [[-40, 6, 44], [0, -16, 52], [38, 4, 46], [-8, 26, 42], [24, 30, 36], [-46, -22, 30]]) {
          c.beginPath();
          c.arc(x, y, r, 0, Math.PI * 2);
          fillPaper(c, 'white');
        }
      });
      c.fillStyle = 'rgba(150, 138, 112, 0.28)';
      for (const [x, y, r] of [[-30, 20, 30], [20, 18, 34], [0, -10, 30]]) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    }, { border: 2.2 });
  }
}

// ---- what he is chained up with, and what he is dosed with ------------------------------------

function things(scene: Phaser.Scene): void {
  // a length of chain, one turn of it round him
  makePaperArt(scene, 'cubicle_chain', 132, 18, (c) => {
    for (let i = 0; i < 11; i++) {
      const x = 7 + i * 11.8;
      c.strokeStyle = '#4a4a52';
      c.lineWidth = 3.4;
      c.beginPath();
      if (i % 2 === 0) c.ellipse(x, 9, 8, 5.2, 0, 0, Math.PI * 2);
      else c.ellipse(x, 9, 8, 1.6, 0, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(x - 1, 8, 6, i % 2 === 0 ? 3.6 : 0.8, 0, Math.PI * 1.1, Math.PI * 1.8);
      c.stroke();
    }
  }, { border: 1.4 });
  makePaperArt(scene, 'cubicle_lock', 38, 46, (c) => {
    c.strokeStyle = '#5a5a62';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(19, 18, 10, Math.PI, 0);
    c.lineTo(29, 22);
    c.moveTo(9, 18);
    c.lineTo(9, 22);
    c.stroke();
    glued(c, () => { rr(c, 3, 18, 32, 26, 4); fillPaper(c, 'yellow'); wash(c, BRASS); });
    circle(c, 19, 28, 3.4);
    c.fillStyle = DARK;
    c.fill();
    c.fillRect(17.6, 29, 2.8, 8);
  }, { border: 1.6, ax: 19, ay: 30 });

  // the office slingshot: two pencils taped into a Y. Held by its handle; the band is drawn by the game.
  makePaperArt(scene, 'cubicle_slingshot', 44, 74, (c) => {
    glued(c, () => {
      strokePaper(c, [22, 72, 22, 40], 'yellow', 8);
      strokePaper(c, [22, 44, 8, 10], 'yellow', 7);
      strokePaper(c, [22, 44, 36, 10], 'yellow', 7);
    });
    for (const x of [8, 36]) {
      circle(c, x, 8, 4.2);
      fillPaper(c, 'red');
    }
    glued(c, () => { rr(c, 14, 36, 16, 12, 2); fillPaper(c, 'white'); wash(c, 'rgba(120, 120, 120, 0.3)'); });
  }, { border: 1.6, ax: 22, ay: 58 });
  makePaperArt(scene, 'cubicle_fist', 24, 24, (c) => {
    glued(c, () => { circle(c, 12, 12, 10.5); fillPaper(c, 'manila'); });
    c.strokeStyle = 'rgba(90, 50, 20, 0.45)';
    c.lineWidth = 1.5;
    for (const y of [8, 12, 16]) {
      c.beginPath();
      c.moveTo(13, y);
      c.lineTo(20, y);
      c.stroke();
    }
  }, { border: 1.4 });

  // the pills: an Adderall (round and orange) and a Vyvanse (a capsule); and his bottle of them
  makePaperArt(scene, 'cubicle_adderall', 20, 20, (c) => {
    glued(c, () => { circle(c, 10, 10, 9); fillPaper(c, 'yellow'); wash(c, 'rgba(255, 110, 0, 0.5)'); });
    c.fillStyle = 'rgba(120, 50, 0, 0.5)';
    c.fillRect(3, 9.4, 14, 1.4);
  }, { border: 1.4 });
  makePaperArt(scene, 'cubicle_vyvanse', 32, 15, (c) => {
    glued(c, () => {
      rr(c, 1, 1, 30, 13, 6.5);
      fillPaper(c, 'white');
      c.save();
      c.beginPath();
      c.rect(0, 0, 16, 15);
      c.clip();
      rr(c, 1, 1, 30, 13, 6.5);
      fillPaper(c, 'sky');
      wash(c, 'rgba(30, 80, 200, 0.45)');
      c.restore();
    });
  }, { border: 1.4 });
  makePaperArt(scene, 'cubicle_bottle', 38, 58, (c) => {
    glued(c, () => {
      rr(c, 6, 12, 26, 46, 4);
      fillPaper(c, 'yellow');
      wash(c, 'rgba(255, 120, 0, 0.45)');
      rr(c, 3, 0, 32, 14, 3);
      fillPaper(c, 'white');
    });
    box(c, 8, 24, 22, 24, 'white');
    c.fillStyle = DARK;
    c.font = 'bold 5px Arial, sans-serif';
    c.textAlign = 'center';
    c.fillText('CHRISTIAN', 19, 31);
    c.fillText('VYVANSE', 19, 39);
    c.fillText('70 MG', 19, 45);
  }, { border: 1.6, ax: 19, ay: 58 });

  // a fly (from the dump), a sheet of paper (flying off the desk), and a seagull (over the dump)
  makePaperArt(scene, 'cubicle_fly', 24, 18, (c) => {
    c.fillStyle = 'rgba(230, 240, 255, 0.85)';
    ellipse(c, 8, 5, 6, 4, -0.5);
    c.fill();
    ellipse(c, 16, 5, 6, 4, 0.5);
    c.fill();
    ellipse(c, 12, 11, 6, 5);
    fillPaper(c, 'black');
  }, { border: 1 });
  makePaperArt(scene, 'cubicle_sheet', 26, 32, (c) => {
    glued(c, () => box(c, 0, 0, 26, 32, 'white'));
    c.fillStyle = 'rgba(40, 40, 40, 0.35)';
    for (let i = 0; i < 6; i++) c.fillRect(4, 6 + i * 4, 18 - (i % 2) * 5, 1.6);
  }, { border: 1.2 });
  makePaperArt(scene, 'cubicle_gull', 26, 12, (c) => {
    c.strokeStyle = '#fbfaf4';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(1, 4);
    c.quadraticCurveTo(7, 0, 13, 9);
    c.quadraticCurveTo(19, 0, 25, 4);
    c.stroke();
  }, { border: 0.8 });

  // round and round him: an arrow that goes round in a flat circle
  makePaperArt(scene, 'cubicle_spin', 230, 84, (c) => {
    const pts: number[] = [];
    for (let i = 0; i <= 30; i++) {
      const a = 0.3 + (i / 30) * Math.PI * 1.75;
      pts.push(115 + Math.cos(a) * 100, 42 + Math.sin(a) * 30);
    }
    glued(c, () => {
      strokePaper(c, pts, 'yellow', 7);
      const a = 0.3 + Math.PI * 1.75, x = 115 + Math.cos(a) * 100, y = 42 + Math.sin(a) * 30;
      poly(c, [x + 14, y + 6, x - 6, y - 12, x - 8, y + 14]);
      fillPaper(c, 'yellow');
    });
  }, { border: 2 });
}

// ---- the office from the air ---------------------------------------------------------------------

/** A map of it, from above: the office park in the middle, the railway down the left, the road along
 *  the bottom, and the dump, in mountains, on three sides (north, east and south), as the owner
 *  drew it on the satellite picture. Held at its middle. (A photo of it takes this one's place.) */
function aerial(scene: Phaser.Scene): void {
  const { w, h } = MAP;
  makePaperArt(scene, 'cubicle_aerial', w, h, (c) => {
    const r = seeded(21);
    box(c, 0, 0, w, h, 'manila');
    wash(c, 'rgba(120, 100, 60, 0.38)');
    // dirt tracks across the fields
    c.strokeStyle = 'rgba(255, 240, 210, 0.35)';
    c.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(r() * w, r() * h);
      c.quadraticCurveTo(r() * w, r() * h, r() * w, r() * h);
      c.stroke();
    }
    const roof = (x: number, y: number, rw: number, rh: number) => {
      glued(c, () => box(c, x, y, rw, rh, 'white'));
      c.fillStyle = 'rgba(0, 0, 0, 0.12)';
      c.fillRect(x, y + rh - 3, rw, 3);
    };
    const lot = (x: number, y: number, lw: number, lh: number) => {
      box(c, x, y, lw, lh, 'grey');
      c.fillStyle = 'rgba(255, 255, 255, 0.5)';
      for (let i = x + 6; i < x + lw - 4; i += 9) c.fillRect(i, y + 4, 1.5, lh - 8);
    };
    // the railway, down the left
    c.strokeStyle = 'rgba(60, 40, 30, 0.85)';
    c.lineWidth = 3;
    for (const d of [-5, 5]) {
      c.beginPath();
      c.moveTo(60 + d, 190);
      c.lineTo(380 + d, h);
      c.stroke();
    }
    c.lineWidth = 2;
    for (let k = 0; k < 1; k += 0.025) {
      const x = 60 + 320 * k, y = 190 + (h - 190) * k;
      c.beginPath();
      c.moveTo(x - 9, y + 4);
      c.lineTo(x + 9, y - 4);
      c.stroke();
    }
    // warehouses to the west, and down by the road
    for (const [x, y] of [[20, 170], [20, 260], [110, 200], [20, 360], [120, 330], [40, 470], [130, 470], [230, 480], [300, 480]]) roof(x, y, 74, 58);
    lot(110, 280, 70, 40);
    lot(30, 430, 140, 30);
    // the office park: one big warehouse, then rows of them round a loop of road
    roof(250, 120, 92, 96);
    c.strokeStyle = 'rgba(70, 70, 76, 0.9)';
    c.lineWidth = 9;
    rr(c, 270, 262, 410, 124, 26);
    c.stroke();
    for (let x = 266; x < 690; x += 54) roof(x, 220, 44, 30);
    for (let x = 300; x < 650; x += 66) roof(x, 290, 54, 34);
    for (let x = 300; x < 650; x += 66) roof(x, 336, 54, 32);
    for (let x = 266; x < 690; x += 54) roof(x, 400, 44, 30);
    lot(360, 446, 160, 26);
    // the dump: mountains of it, north, east and south, with what is in it showing
    const mound = (x: number, y: number, mw: number, mh: number) => {
      glued(c, () => { ellipse(c, x, y, mw / 2, mh / 2); fillPaper(c, 'brown'); wash(c, 'rgba(84, 76, 64, 0.38)'); });
      c.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ellipse(c, x - mw * 0.12, y - mh * 0.16, mw * 0.26, mh * 0.18);
      c.fill();
      c.strokeStyle = 'rgba(230, 200, 150, 0.4)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(x, y, mw * 0.32, mh * 0.3, 0, 0.4, 2.6);
      c.stroke();
      const colours = ['#cc302a', '#2b5cad', '#fbfaf4', '#f6c430', '#549e4d', '#9ecae6'];
      for (let i = 0; i < (mw * mh) / 420; i++) {
        const a = r() * Math.PI * 2, k = Math.sqrt(r()) * 0.9;
        c.fillStyle = colours[Math.floor(r() * colours.length)];
        c.fillRect(x + Math.cos(a) * k * mw / 2, y + Math.sin(a) * k * mh / 2, 2 + r() * 4, 2 + r() * 3);
      }
    };
    for (let x = 380; x < w + 60; x += 125) mound(x + (r() - 0.5) * 30, 62 + r() * 60, 140 + r() * 50, 100 + r() * 40);
    for (let y = 230; y < 470; y += 90) for (let x = 790; x < w + 60; x += 125) mound(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, 140 + r() * 50, 100 + r() * 40);
    for (let x = 470; x < 880; x += 110) mound(x, 505 + (r() - 0.5) * 20, 140 + r() * 40, 80 + r() * 20);
    // a bulldozer or two up on it
    for (const [x, y] of [[600, 92], [1010, 300], [700, 500]]) {
      box(c, x, y, 12, 8, 'yellow');
      c.fillStyle = DARK;
      c.fillRect(x - 4, y + 1, 3, 6);
    }
    // and the road along the bottom
    box(c, 0, h - 42, w, 28, 'grey');
    c.fillStyle = 'rgba(246, 196, 48, 0.85)';
    for (let x = 0; x < w; x += 40) c.fillRect(x, h - 29, 22, 2.5);
    cutText(c, 'FRUITRIDGE RD', 210, h - 28, 14, 'white');
  }, { border: 0 });

  // the pin on it: "WORK"
  makePaperArt(scene, 'cubicle_pin', 66, 92, (c) => {
    glued(c, () => {
      c.beginPath();
      c.arc(33, 32, 29, Math.PI * 0.8, Math.PI * 0.2);
      c.lineTo(33, 90);
      c.closePath();
      fillPaper(c, 'blue');
    });
    circle(c, 33, 32, 19);
    fillPaper(c, 'white');
    glued(c, () => { rr(c, 21, 26, 24, 17, 3); fillPaper(c, 'brown'); });
    c.strokeStyle = '#5a3a1a';
    c.lineWidth = 2.5;
    c.strokeRect(28, 21, 10, 6);
  }, { border: 2, ax: 33, ay: 90 });
}

// ---- words --------------------------------------------------------------------------------------

function words(scene: Phaser.Scene): void {
  makeWord(scene, 'word_cubicle_boing', 'BOING!', 'yellow', 'red', 140, 30, 3);
  makeWord(scene, 'word_cubicle_tackle', 'TACKLE!', 'red', 'yellow', 160, 30, 5);
  makeWord(scene, 'word_cubicle_sit', 'SIT!', 'blue', 'white', 120, 36, 7);
  makeWord(scene, 'word_cubicle_click', 'CLICK!', 'grey', 'yellow', 130, 30, 2);
  makeWord(scene, 'word_cubicle_clink', 'CLINK!', 'white', 'grey', 120, 26, 4);
  makeWord(scene, 'word_cubicle_gulp', 'GULP!', 'green', 'yellow', 130, 32, 6);
  makeWord(scene, 'word_cubicle_focus', 'FOCUS!', 'sky', 'blue', 170, 34, 8);
  makeWord(scene, 'word_cubicle_ding', 'DING!', 'yellow', 'black', 110, 28, 9);
  makeWord(scene, 'word_cubicle_plink', 'PLINK!', 'white', 'red', 120, 26, 10);
  makeWord(scene, 'word_cubicle_fired', 'FIRED!', 'red', 'white', 190, 40, 11);
}

export function buildArt(scene: Phaser.Scene): void {
  office(scene);
  wife(scene);
  people(scene);
  things(scene);
  aerial(scene);
  words(scene);
}

