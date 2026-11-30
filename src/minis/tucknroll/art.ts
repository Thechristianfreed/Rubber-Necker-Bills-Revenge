import Phaser from 'phaser';
import { Paper, cutText, fillPaper, glued, makePaperArt, makeWord, paper } from '../../art/paper';
import { Ctx, circle, ellipse, makeArt, poly, rr, star } from '../../art/sticker';
import { DOORWAY, SUB, WALL } from './layout';

/** The paper stand-ins for "Tuck 'n Roll": what is on the page until there is a photo (a
 *  photo registered under the same key in index.ts takes its place).
 *
 *  Every key starts with "tucknroll_" (a word on a burst: "word_tucknroll_..."). The game
 *  cannot make a picture by any other name, or draw over one that is not its own.
 *
 *  Christian, Branson and their mother are a body and a head apart: the heads are their
 *  real faces (everybody's set, docs/characters.md), hung on by the chin. The paper heads
 *  here are only for a page that could not fetch its photos. Everybody else (the crossing
 *  guard, the teacher, the other children) is one picture, face and all. */

const DARK = '#241a14';
/** The Suburban's paint (GM's Light Pewter Metallic: a light, warm silver-grey), and its trim. */
const PAINT: [Paper, string] = ['white', 'rgba(132, 126, 114, 0.5)'];
const TRIM: [Paper, string] = ['grey', 'rgba(20, 20, 24, 0.55)'];
const GLASS = 'rgba(14, 22, 34, 0.82)';
const SKIN = 'rgba(236, 170, 138, 0.55)';

/** What the boys have on: what a five-year-old wore in the late nineties (the owner's word), and
 *  the rest made up. Christian: a red T-shirt with a navy band across the chest, baggy denim shorts,
 *  a navy backpack. Branson: a teal T-shirt with purple stripes, under denim overall shorts, an orange
 *  backpack. Both in white Velcro sneakers that light up. */
interface Outfit {
  shirt: [Paper, string];
  legs: [Paper, string];
  pack: [Paper, string];
  /** A band of another colour across the chest, stripes all the way down, or a bib and straps. */
  band?: string;
  stripes?: string;
  overalls?: boolean;
}
export const CLOTHES: Record<'christian' | 'branson', Outfit> = {
  christian: { shirt: ['red', ''], legs: ['blue', 'rgba(90, 140, 200, 0.3)'], pack: ['blue', 'rgba(10, 14, 50, 0.45)'], band: 'rgba(24, 30, 86, 0.9)' },
  branson: { shirt: ['green', 'rgba(20, 170, 170, 0.5)'], legs: ['blue', 'rgba(20, 40, 90, 0.2)'], pack: ['yellow', 'rgba(235, 110, 10, 0.55)'], stripes: 'rgba(110, 46, 150, 0.85)', overalls: true },
};
export type Boy = keyof typeof CLOTHES;

/** Over a shirt, once it is drawn (inside the shape `torso` makes): its band, its stripes, or the bib of the overalls. */
function onShirt(c: Ctx, k: Outfit, torso: () => void, bib: [number, number, number, number], strap: number[]): void {
  c.save();
  c.beginPath();
  torso();
  c.clip();
  if (k.band) {
    c.fillStyle = k.band;
    c.fillRect(0, bib[1] - 14, 100, 9);
  }
  if (k.stripes) {
    c.fillStyle = k.stripes;
    for (let y = 0; y < 120; y += 11) c.fillRect(0, y, 100, 4);
  }
  if (k.overalls) {
    c.beginPath();
    c.rect(bib[0], bib[1], bib[2], bib[3]);
    fillPaper(c, k.legs[0]);
    c.fillStyle = k.legs[1];
    c.fill();
  }
  c.restore();
  if (k.overalls) {
    limb(c, strap, 4, k.legs[0], k.legs[1]);
    dot(c, strap[strap.length - 2], strap[strap.length - 1], 2, '#e8c860');
  }
}

/** A white Velcro sneaker, with lights in its sole. */
function sneaker(c: Ctx, x: number, y: number, w: number, h: number): void {
  shape(c, () => rr(c, x, y, w, h, h / 2), 'white');
  ink(c, () => { c.moveTo(x + w * 0.25, y + 2); c.lineTo(x + w * 0.45, y + h * 0.55); }, 2.4, 'rgba(120, 120, 130, 0.7)');
  for (const [i, colour] of ['#ff3b3b', '#ffd23b', '#3bff7a'].entries()) dot(c, x + w * (0.3 + i * 0.2), y + h - 2, 1.8, colour);
}

/** Rolled up: the picture is this big, pinned at the middle it rolls round, and his chin goes here from that. */
export const BALL = { w: 80, h: 78, ax: 40, ay: 40, chin: [13, -6] as [number, number], head: 42 };
/** Sitting at his desk, pinned where he sits on the chair, and his chin goes here from that. */
export const SIT = { w: 80, h: 112, ax: 22, ay: 76, chin: [12, -66] as [number, number], head: 44 };
/** What is written on the blackboard: the words, where (as fractions across and down the board's
 *  green), how big, and in what colour of chalk. On the paper board and the photo's alike. */
export const CHALK: [string, number, number, number, string][] = [
  ['GOOD MORNING CLASS!', 0.5, 0.2, 34, 'rgba(250, 250, 240, 0.86)'],
  ['A B C   1 2 3', 0.3, 0.52, 30, 'rgba(250, 250, 240, 0.8)'],
  ['SCHOOL STARTS AT 8:00', 0.72, 0.62, 20, 'rgba(255, 215, 215, 0.88)'],
];

/** A paper head is drawn as big as a face from the set, and pinned at its chin the same way. */
export const PAPER_HEAD = { w: 64, h: 80 };
/** The crossing guard's hand, from her feet, and the middle of her sign from her hand. */
export const GUARD = { hand: [-82, -98] as [number, number], sign: -60 };
/** The book fair's table: how long it is, and the underside of its top above the floor. */
export const TABLE = { w: 170, under: 110, top: 128 };

// ---- drawing ----------------------------------------------------------------------------------

/** Fill the shape `draw` makes with paper, glued down, and a wash of colour over it if one is given. */
function shape(c: Ctx, draw: () => void, sheet: Paper, wash?: string): void {
  glued(c, () => {
    c.beginPath();
    draw();
    fillPaper(c, sheet);
    if (wash) {
      c.fillStyle = wash;
      c.fill();
    }
  });
}

/** The same, not glued (flat on whatever is under it). */
function flat(c: Ctx, draw: () => void, sheet: Paper, wash?: string): void {
  c.beginPath();
  draw();
  fillPaper(c, sheet);
  if (wash) {
    c.fillStyle = wash;
    c.fill();
  }
}

function ink(c: Ctx, draw: () => void, w = 2.4, colour = DARK): void {
  c.beginPath();
  draw();
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke();
}

function dot(c: Ctx, x: number, y: number, r: number, colour = DARK): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = colour;
  c.fill();
}

/** An arm or a leg: a strip of paper with round ends, from one point to the next. */
function limb(c: Ctx, pts: number[], width: number, sheet: Paper, wash?: string): void {
  glued(c, () => {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = width;
    c.strokeStyle = paper(c, sheet);
    c.stroke();
    if (wash) {
      c.strokeStyle = wash;
      c.stroke();
    }
  });
}

/** Text in marker, straight onto the paper. */
function hand(c: Ctx, text: string, x: number, y: number, size: number, colour = DARK, font = '"Permanent Marker", "Comic Sans MS", cursive'): void {
  c.save();
  c.font = `${size}px ${font}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = colour;
  c.fillText(text, x, y);
  c.restore();
}

/** A die that always throws the same numbers, so the paper comes out the same every time. */
function dice(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function buildArt(scene: Phaser.Scene): void {
  suburban(scene);
  boys(scene);
  heads(scene);
  outside(scene);
  school(scene);
  hall(scene);
  classroom(scene);
  odds(scene);
  makeWord(scene, 'word_tucknroll_screech', 'SCREEEECH!', 'white', 'black', 210, 32, 5);
  makeWord(scene, 'word_tucknroll_strike', 'STRIKE!', 'red', 'yellow', 170, 42, 2);
  makeWord(scene, 'word_tucknroll_splash', 'SPLASH!', 'sky', 'white', 150, 32, 4);
  makeWord(scene, 'word_tucknroll_bam', 'BAM!', 'yellow', 'red', 120, 40, 6);
  makeWord(scene, 'word_tucknroll_ring', 'RIIIING!', 'yellow', 'black', 190, 36, 7);
  makeWord(scene, 'word_tucknroll_tardy', 'TARDY!', 'red', 'white', 170, 40, 8);
  makeWord(scene, 'word_tucknroll_ontime', 'ON TIME!', 'green', 'yellow', 190, 38, 9);
  makeWord(scene, 'word_tucknroll_honk', 'HONK HONK!', 'white', 'red', 180, 28, 1);
}

// ---- the 2002 Chevy Suburban ---------------------------------------------------------------------

function suburban(scene: Phaser.Scene): void {
  const { w, h, ax, ay } = SUB;
  makePaperArt(scene, 'tucknroll_sub', w, h, (c) => {
    // the roof rack
    shape(c, () => rr(c, 40, 4, 270, 6, 3), 'grey', 'rgba(0, 0, 0, 0.35)');
    for (const x of [60, 290]) shape(c, () => rr(c, x, 2, 8, 12, 2), 'black');
    // the body: a long box with a sloped windscreen and a short bonnet
    const body = () => {
      c.moveTo(8, 146);
      c.lineTo(8, 30);
      c.quadraticCurveTo(8, 12, 26, 12);
      c.lineTo(322, 12);
      c.quadraticCurveTo(334, 12, 340, 24);
      c.lineTo(364, 66);
      c.lineTo(418, 74);
      c.quadraticCurveTo(434, 78, 434, 96);
      c.lineTo(434, 146);
      c.closePath();
    };
    c.save();
    shape(c, body, PAINT[0], PAINT[1]);
    c.beginPath();
    body();
    c.clip();
    // the dark plastic along the bottom, and a pinstripe over it
    flat(c, () => c.rect(0, 116, w, 40), TRIM[0], TRIM[1]);
    flat(c, () => c.rect(0, 106, w, 3), 'grey', 'rgba(255, 255, 255, 0.3)');
    c.restore();
    // the windows: the back one, the one in the back door, the driver's, and the windscreen
    flat(c, () => rr(c, 22, 24, 108, 48, 6), 'black', GLASS);
    flat(c, () => poly(c, [258, 24, 324, 24, 352, 72, 258, 72]), 'black', GLASS);
    flat(c, () => poly(c, [330, 18, 342, 24, 366, 64, 356, 66]), 'sky', 'rgba(10, 20, 40, 0.55)');
    // the back doorway: the door shuts over it (tucknroll_sub_door), and when it is open, the inside
    flat(c, () => rr(c, 142, 22, 110, 118, 4), 'black', 'rgba(40, 24, 14, 0.55)');
    shape(c, () => rr(c, 150, 76, 96, 30, 8), 'grey', 'rgba(70, 60, 50, 0.4)');
    shape(c, () => rr(c, 150, 44, 22, 52, 6), 'grey', 'rgba(70, 60, 50, 0.4)');
    // the seams of the front door, its handle, the mirror
    ink(c, () => { c.moveTo(254, 22); c.lineTo(254, 142); c.moveTo(358, 70); c.lineTo(358, 142); }, 1.8, 'rgba(10, 20, 12, 0.55)');
    shape(c, () => rr(c, 264, 84, 16, 5, 2), 'grey', 'rgba(255, 255, 255, 0.4)');
    shape(c, () => rr(c, 346, 58, 16, 14, 4), PAINT[0], PAINT[1]);
    // lights, grille and bumpers
    shape(c, () => rr(c, 412, 80, 22, 16, 4), 'white', 'rgba(255, 230, 150, 0.5)');
    shape(c, () => rr(c, 424, 100, 12, 22, 3), 'grey', 'rgba(255, 255, 255, 0.45)');
    shape(c, () => rr(c, 6, 34, 10, 62, 3), 'red');
    shape(c, () => rr(c, 412, 124, 26, 18, 5), 'grey', 'rgba(255, 255, 255, 0.35)');
    shape(c, () => rr(c, 2, 124, 24, 18, 5), 'grey', 'rgba(255, 255, 255, 0.35)');
    // the step along the side
    shape(c, () => rr(c, 140, 138, 210, 8, 3), 'black');
    // the wheel arches (the wheels go on top, and turn)
    for (const x of [92, 356]) flat(c, () => { c.arc(x, 146, 34, Math.PI, 0); c.closePath(); }, 'black');
  }, { border: 2.6, ax, ay });

  // the back door, by itself: it covers the doorway, and is hinged at its front edge
  makePaperArt(scene, 'tucknroll_sub_door', 110, 118, (c) => {
    c.save();
    shape(c, () => rr(c, 0, 0, 110, 118, 3), PAINT[0], PAINT[1]);
    c.beginPath();
    rr(c, 0, 0, 110, 118, 3);
    c.clip();
    flat(c, () => c.rect(0, 94, 110, 30), TRIM[0], TRIM[1]);
    flat(c, () => c.rect(0, 84, 110, 3), 'grey', 'rgba(255, 255, 255, 0.3)');
    c.restore();
    flat(c, () => rr(c, 4, 2, 104, 48, 6), 'black', GLASS);
    shape(c, () => rr(c, 8, 62, 16, 5, 2), 'grey', 'rgba(255, 255, 255, 0.4)');
  }, { border: 1.4, ax: 110, ay: 59 });

  makePaperArt(scene, 'tucknroll_wheel', 56, 56, (c) => {
    shape(c, () => circle(c, 28, 28, 27), 'black');
    shape(c, () => circle(c, 28, 28, 15), 'grey', 'rgba(255, 255, 255, 0.4)');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      dot(c, 28 + Math.cos(a) * 9, 28 + Math.sin(a) * 9, 2.2, '#3a3530');
    }
    dot(c, 28, 28, 3.4, '#3a3530');
  }, { border: 1.4 });

  // the bottom edge of a window, over the neck of whoever is looking out of it
  makeArt(scene, 'tucknroll_sill', 104, 12, (c) => {
    c.beginPath();
    c.rect(0, 0, 104, 12);
    fillPaper(c, PAINT[0]);
    c.fillStyle = PAINT[1];
    c.fill();
  }, { border: 0, ax: 52, ay: 6 });

  // rubber laid on the road by a tyre sliding sideways: a short piece of it at a time, end to end
  makeArt(scene, 'tucknroll_rubber', 24, 9, (c) => {
    rr(c, 0, 0.5, 24, 8, 4);
    c.fillStyle = 'rgba(16, 12, 10, 0.62)';
    c.fill();
  }, { border: 0, ax: 22, ay: 4.5 });

  // rubber on the road, where the back wheels spun
  makeArt(scene, 'tucknroll_skid', 120, 10, (c) => {
    const g = c.createLinearGradient(0, 0, 120, 0);
    g.addColorStop(0, 'rgba(16, 12, 10, 0)');
    g.addColorStop(0.2, 'rgba(16, 12, 10, 0.75)');
    g.addColorStop(1, 'rgba(16, 12, 10, 0.85)');
    c.fillStyle = g;
    rr(c, 0, 1, 120, 8, 4);
    c.fill();
  }, { border: 0, ax: 120, ay: 5 });
}

// ---- Christian and Branson ----------------------------------------------------------------------

function boys(scene: Phaser.Scene): void {
  for (const who of ['christian', 'branson'] as Boy[]) {
    const k = CLOTHES[who];
    // rolled up as tight as he will go, facing the way he is rolling, his backpack on his back
    makePaperArt(scene, `tucknroll_ball_${who}`, BALL.w, BALL.h, (c) => {
      shape(c, () => rr(c, 0, 16, 26, 44, 9), k.pack[0], k.pack[1]);
      ink(c, () => { c.moveTo(4, 30); c.quadraticCurveTo(13, 26, 24, 30); }, 1.6, 'rgba(0, 0, 0, 0.35)');
      shape(c, () => ellipse(c, 33, 42, 26, 31, -0.35), k.shirt[0], k.shirt[1] || undefined);
      onShirt(c, k, () => ellipse(c, 33, 42, 26, 31, -0.35), [30, 40, 40, 40], [42, 20, 46, 30, 50, 40]);
      limb(c, [32, 62, 60, 32], 22, k.legs[0], k.legs[1]);
      limb(c, [62, 34, 66, 62], 14, 'manila', SKIN);
      sneaker(c, 56, 60, 24, 14);
      limb(c, [42, 30, 54, 40], 13, k.shirt[0], k.shirt[1] || undefined);
      limb(c, [54, 40, 70, 46], 10, 'manila', SKIN);
      shape(c, () => circle(c, 71, 46, 6.5), 'manila', SKIN);
    }, { border: 2.2, ax: BALL.ax, ay: BALL.ay });

    // sitting at his desk, facing the front of the class, his arm on the desk
    makePaperArt(scene, `tucknroll_sit_${who}`, SIT.w, SIT.h, (c) => {
      shape(c, () => rr(c, 0, 24, 18, 38, 7), k.pack[0], k.pack[1]);
      limb(c, [24, 72, 58, 72], 20, k.legs[0], k.legs[1]);
      limb(c, [60, 74, 62, 102], 13, 'manila', SKIN);
      sneaker(c, 52, 100, 26, 12);
      const torso = () => poly(c, [12, 80, 10, 40, 18, 16, 40, 14, 44, 44, 40, 80]);
      shape(c, torso, k.shirt[0], k.shirt[1] || undefined);
      onShirt(c, k, torso, [12, 46, 32, 36], [24, 16, 24, 30, 26, 46]);
      limb(c, [32, 22, 38, 46], 12, k.shirt[0], k.shirt[1] || undefined);
      limb(c, [38, 46, 64, 42], 10, 'manila', SKIN);
      shape(c, () => circle(c, 66, 42, 6), 'manila', SKIN);
    }, { border: 2.2, ax: SIT.ax, ay: SIT.ay });
  }
}

/** Paper heads, for a page that could not fetch its photos: the size of a face from the set, pinned at the chin. */
function heads(scene: Phaser.Scene): void {
  const head = (key: string, hair: [Paper, string], long: boolean) => {
    const { w, h } = PAPER_HEAD;
    makePaperArt(scene, key, w, h, (c) => {
      if (long) shape(c, () => rr(c, 4, 10, 56, 64, 22), hair[0], hair[1]);
      shape(c, () => ellipse(c, 32, 46, 24, 30), 'manila', SKIN);
      shape(c, () => { c.moveTo(8, 40); c.quadraticCurveTo(6, 8, 32, 8); c.quadraticCurveTo(58, 8, 56, 40); c.quadraticCurveTo(44, 22, 32, 24); c.quadraticCurveTo(18, 22, 8, 40); }, hair[0], hair[1]);
      dot(c, 23, 46, 3);
      dot(c, 41, 46, 3);
      ink(c, () => { c.moveTo(24, 62); c.quadraticCurveTo(32, 68, 40, 62); }, 2.2);
    }, { border: 2, ax: w / 2, ay: h - 2 });
  };
  head('tucknroll_head_christian', ['brown', 'rgba(60, 30, 10, 0.3)'], false);
  head('tucknroll_head_branson', ['manila', 'rgba(150, 100, 30, 0.35)'], false);
  head('tucknroll_head_mom', ['manila', 'rgba(170, 110, 40, 0.3)'], true);
}

// ---- outside: the road, the crossing, the front walk ---------------------------------------------

function outside(scene: Phaser.Scene): void {
  // the crosswalk: wide white bars across the road
  makeArt(scene, 'tucknroll_crosswalk', 300, 124, (c) => {
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.rect(i * 44, 0, 26, 124);
      fillPaper(c, 'white');
      c.fillStyle = 'rgba(255, 255, 255, 0.25)';
      c.fill();
    }
  }, { border: 0, ax: 150, ay: 62 });

  // the crossing guard: facing the boys, leaning, her arm out with the sign in it (the sign is a piece of its own)
  makePaperArt(scene, 'tucknroll_guard', 150, 196, (c) => {
    limb(c, [104, 128, 100, 188], 16, 'blue', 'rgba(10, 20, 60, 0.4)');
    limb(c, [116, 128, 122, 188], 16, 'blue', 'rgba(10, 20, 60, 0.4)');
    shape(c, () => rr(c, 88, 182, 22, 12, 5), 'black');
    shape(c, () => rr(c, 112, 182, 22, 12, 5), 'black');
    shape(c, () => poly(c, [92, 52, 128, 50, 134, 132, 88, 134]), 'white');
    shape(c, () => poly(c, [90, 56, 106, 52, 108, 134, 88, 134]), 'yellow', 'rgba(255, 120, 0, 0.55)');
    shape(c, () => poly(c, [114, 52, 130, 54, 134, 134, 114, 134]), 'yellow', 'rgba(255, 120, 0, 0.55)');
    for (const y of [92, 112]) flat(c, () => c.rect(88, y, 46, 5), 'white', 'rgba(220, 220, 220, 0.4)');
    limb(c, [100, 58, 64, 78, 34, 98], 12, 'yellow', 'rgba(255, 120, 0, 0.55)');
    shape(c, () => circle(c, 31, 99, 7), 'manila', SKIN);
    // her head, and her cap
    shape(c, () => ellipse(c, 108, 30, 18, 22), 'manila', SKIN);
    shape(c, () => rr(c, 92, 30, 10, 26, 5), 'brown', 'rgba(60, 30, 10, 0.25)');
    shape(c, () => { c.moveTo(88, 20); c.quadraticCurveTo(108, -2, 128, 16); c.lineTo(128, 22); c.lineTo(88, 22); }, 'white');
    shape(c, () => rr(c, 78, 18, 24, 6, 3), 'white');
    dot(c, 98, 30, 2.4);
    ink(c, () => { c.moveTo(92, 42); c.lineTo(102, 42); }, 2);
  }, { border: 2.2, ax: 110, ay: 194 });

  makePaperArt(scene, 'tucknroll_stop', 100, 62, (c) => {
    shape(c, () => rr(c, 50, 27, 48, 8, 3), 'grey', 'rgba(255, 255, 255, 0.2)');
    const oct: number[] = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      oct.push(30 + Math.cos(a) * 30, 31 + Math.sin(a) * 30);
    }
    shape(c, () => poly(c, oct), 'red');
    cutText(c, 'STOP', 30, 32, 19, 'white');
  }, { border: 2, ax: 90, ay: 31 });

  makePaperArt(scene, 'tucknroll_kerb', 44, 24, (c) => {
    shape(c, () => poly(c, [0, 24, 6, 3, 12, 0, 44, 0, 44, 24]), 'grey', 'rgba(255, 255, 255, 0.55)');
    shape(c, () => poly(c, [0, 24, 6, 3, 12, 0, 14, 24]), 'grey', 'rgba(0, 0, 0, 0.2)');
    flat(c, () => c.rect(14, 0, 30, 4), 'yellow');
  }, { border: 2, ax: 22, ay: 24 });

  // the sign out front, on the lawn
  makePaperArt(scene, 'tucknroll_sign', 250, 116, (c) => {
    shape(c, () => rr(c, 8, 80, 234, 36, 4), 'red', 'rgba(120, 40, 20, 0.45)');
    for (let y = 86; y < 116; y += 9) ink(c, () => { c.moveTo(10, y); c.lineTo(240, y); }, 1, 'rgba(255, 255, 255, 0.35)');
    shape(c, () => rr(c, 0, 0, 250, 82, 8), 'cream');
    shape(c, () => rr(c, 6, 6, 238, 70, 6), 'blue', 'rgba(10, 20, 60, 0.35)');
    cutText(c, 'PLACER', 125, 28, 30, 'white');
    cutText(c, 'ELEMENTARY', 125, 58, 26, 'yellow');
  }, { border: 2.4, ax: 125, ay: 116 });

  makePaperArt(scene, 'tucknroll_backpack', 52, 36, (c) => {
    shape(c, () => rr(c, 0, 4, 52, 32, 10), 'red', 'rgba(140, 20, 80, 0.4)');
    shape(c, () => rr(c, 6, 0, 28, 14, 6), 'red', 'rgba(60, 0, 30, 0.35)');
    ink(c, () => { c.moveTo(6, 20); c.lineTo(46, 20); }, 2, 'rgba(0, 0, 0, 0.4)');
    shape(c, () => rr(c, 36, 8, 8, 6, 2), 'grey');
  }, { border: 2, ax: 26, ay: 36 });

  makePaperArt(scene, 'tucknroll_sprinkler', 30, 22, (c) => {
    shape(c, () => rr(c, 2, 12, 26, 10, 4), 'yellow', 'rgba(40, 160, 60, 0.6)');
    shape(c, () => rr(c, 12, 0, 6, 14, 2), 'grey');
  }, { border: 1.6, ax: 15, ay: 22 });
  makeArt(scene, 'tucknroll_spray', 220, 110, (c) => {
    const roll = dice(7);
    for (let i = 0; i < 70; i++) {
      const a = Math.PI * (0.12 + roll() * 0.76), r = 30 + roll() * 80;
      const x = 110 - Math.cos(a) * r * 1.2, y = 108 - Math.sin(a) * r;
      c.beginPath();
      c.arc(x, y, 1.6 + roll() * 2, 0, Math.PI * 2);
      c.fillStyle = `rgba(190, 230, 255, ${0.55 + roll() * 0.4})`;
      c.fill();
    }
  }, { border: 0, ax: 110, ay: 108 });
  makeArt(scene, 'tucknroll_puddle', 140, 20, (c) => {
    ellipse(c, 70, 10, 68, 9);
    c.fillStyle = 'rgba(120, 170, 210, 0.75)';
    c.fill();
    ellipse(c, 60, 8, 40, 4);
    c.fillStyle = 'rgba(255, 255, 255, 0.45)';
    c.fill();
  }, { border: 0, ax: 70, ay: 10 });
  makeArt(scene, 'tucknroll_drop', 10, 12, (c) => {
    c.beginPath();
    c.moveTo(5, 0);
    c.quadraticCurveTo(10, 8, 5, 12);
    c.quadraticCurveTo(0, 8, 5, 0);
    c.fillStyle = 'rgba(150, 205, 245, 0.95)';
    c.fill();
  }, { border: 0 });

  makePaperArt(scene, 'tucknroll_flag', 96, 300, (c) => {
    shape(c, () => rr(c, 2, 0, 7, 300, 3), 'grey', 'rgba(255, 255, 255, 0.4)');
    shape(c, () => circle(c, 5.5, 3, 5), 'yellow');
    c.save();
    c.beginPath();
    c.rect(9, 10, 86, 52);
    c.clip();
    for (let i = 0; i < 13; i++) flat(c, () => c.rect(9, 10 + i * 4, 86, 4), i % 2 ? 'white' : 'red');
    flat(c, () => c.rect(9, 10, 38, 28), 'blue');
    c.restore();
    for (let i = 0; i < 9; i++) dot(c, 14 + (i % 3) * 13, 15 + Math.floor(i / 3) * 9, 1.6, '#fffaf0');
  }, { border: 2, ax: 5, ay: 300 });

  makePaperArt(scene, 'tucknroll_can', 48, 60, (c) => {
    shape(c, () => poly(c, [4, 8, 44, 8, 40, 60, 8, 60]), 'green', 'rgba(10, 60, 30, 0.35)');
    for (const x of [15, 24, 33]) ink(c, () => { c.moveTo(x, 14); c.lineTo(x - (x - 24) * 0.1, 56); }, 2, 'rgba(0, 0, 0, 0.22)');
    shape(c, () => rr(c, 0, 2, 48, 9, 4), 'green', 'rgba(10, 60, 30, 0.5)');
  }, { border: 2, ax: 24, ay: 60 });

  // the school, behind the lawn: brick, a long row of windows, a flat roof (it repeats)
  makeArt(scene, 'tucknroll_school', 300, 210, (c) => {
    c.beginPath();
    c.rect(0, 22, 300, 188);
    fillPaper(c, 'red');
    c.fillStyle = 'rgba(150, 70, 40, 0.5)';
    c.fill();
    for (let y = 28; y < 210; y += 10) ink(c, () => { c.moveTo(0, y); c.lineTo(300, y); }, 1, 'rgba(255, 240, 220, 0.25)');
    c.beginPath();
    c.rect(0, 0, 300, 24);
    fillPaper(c, 'cream');
    c.fill();
    c.fillStyle = 'rgba(0, 0, 0, 0.12)';
    c.fillRect(0, 20, 300, 4);
    for (const x of [30, 180]) {
      c.beginPath();
      c.rect(x, 62, 96, 84);
      fillPaper(c, 'cream');
      c.beginPath();
      c.rect(x + 5, 67, 86, 74);
      fillPaper(c, 'sky');
      c.fillStyle = 'rgba(30, 70, 120, 0.35)';
      c.fill();
      ink(c, () => { c.moveTo(x + 48, 67); c.lineTo(x + 48, 141); c.moveTo(x + 5, 104); c.lineTo(x + 91, 104); }, 3, '#f4ecd8');
    }
  }, { border: 0, ax: 0, ay: 0 });

  // grass, for a page that has no photo of the street
  makeArt(scene, 'tucknroll_lawn', 64, 64, (c) => {
    c.beginPath();
    c.rect(0, 0, 64, 64);
    fillPaper(c, 'green');
    const roll = dice(3);
    for (let i = 0; i < 30; i++) ink(c, () => { const x = roll() * 64, y = roll() * 64; c.moveTo(x, y); c.lineTo(x + 1, y - 4); }, 1, 'rgba(20, 70, 20, 0.35)');
  }, { border: 0, ax: 0, ay: 0 });
}

// ---- the walls and doors -------------------------------------------------------------------------

function school(scene: Phaser.Scene): void {
  // the front wall, in cross-section: brick, with a canopy over the doors (pinned at the top of the doorway)
  const tall = 420;
  makePaperArt(scene, 'tucknroll_wall', WALL + 56, tall, (c) => {
    c.beginPath();
    c.rect(56, 0, WALL, tall);
    fillPaper(c, 'red');
    c.fillStyle = 'rgba(150, 70, 40, 0.5)';
    c.fill();
    for (let y = 6; y < tall; y += 10) ink(c, () => { c.moveTo(56, y); c.lineTo(56 + WALL, y); }, 1, 'rgba(255, 240, 220, 0.3)');
    shape(c, () => rr(c, 50, tall - 16, WALL + 6, 16, 2), 'cream');
    shape(c, () => poly(c, [0, tall - 30, 58, tall - 34, 58, tall - 20, 4, tall - 18]), 'blue', 'rgba(10, 20, 60, 0.3)');
  }, { border: 1.6, ax: 56 + WALL / 2, ay: tall });

  // the classroom wall: painted block, and a sign sticking out over the door
  makePaperArt(scene, 'tucknroll_classwall', WALL + 90, tall, (c) => {
    c.beginPath();
    c.rect(90, 0, WALL, tall);
    fillPaper(c, 'cream');
    c.fillStyle = 'rgba(200, 190, 150, 0.35)';
    c.fill();
    for (let y = 12; y < tall; y += 22) ink(c, () => { c.moveTo(90, y); c.lineTo(90 + WALL, y); }, 1, 'rgba(120, 100, 70, 0.3)');
    shape(c, () => rr(c, 86, tall - 14, WALL + 8, 14, 2), 'brown');
    shape(c, () => rr(c, 6, tall - 76, 86, 40, 4), 'white');
    cutText(c, 'ROOM 8', 49, tall - 55, 20, 'blue');
    ink(c, () => { c.moveTo(88, tall - 70); c.lineTo(92, tall - 70); c.moveTo(88, tall - 42); c.lineTo(92, tall - 42); }, 2);
  }, { border: 1.6, ax: 90 + WALL / 2, ay: tall });

  // the front doors: glass, an aluminium frame and a push bar (pinned at the hinge, at the floor)
  const dh = DOORWAY - 8;
  makePaperArt(scene, 'tucknroll_frontdoor', 80, dh, (c) => {
    shape(c, () => rr(c, 0, 0, 80, dh, 3), 'grey', 'rgba(255, 255, 255, 0.35)');
    flat(c, () => rr(c, 8, 8, 64, dh - 40, 2), 'sky', 'rgba(30, 80, 130, 0.35)');
    ink(c, () => { c.moveTo(18, 18); c.lineTo(40, 40); c.moveTo(26, 14); c.lineTo(50, 38); }, 2, 'rgba(255, 255, 255, 0.6)');
    shape(c, () => rr(c, 6, dh * 0.56, 68, 7, 3), 'grey', 'rgba(0, 0, 0, 0.2)');
  }, { border: 1.6, ax: 0, ay: dh });
  // the classroom door: wood, with a long narrow window
  makePaperArt(scene, 'tucknroll_classdoor', 78, dh, (c) => {
    shape(c, () => rr(c, 0, 0, 78, dh, 3), 'brown', 'rgba(170, 110, 50, 0.25)');
    flat(c, () => rr(c, 46, 14, 18, 60, 2), 'sky', 'rgba(30, 80, 130, 0.3)');
    shape(c, () => circle(c, 10, dh * 0.55, 5), 'yellow');
  }, { border: 1.6, ax: 0, ay: dh });

  // the hallway, for a page that has no photo of it: a painted wall, blue lockers, a checked floor
  makeArt(scene, 'tucknroll_hall', 240, 573, (c) => {
    c.beginPath();
    c.rect(0, 0, 240, 573);
    fillPaper(c, 'cream');
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.rect(i * 60 + 2, 100, 56, 306);
      fillPaper(c, 'sky');
      c.fillStyle = 'rgba(40, 90, 120, 0.3)';
      c.fill();
      for (let y = 112; y < 150; y += 7) ink(c, () => { c.moveTo(i * 60 + 16, y); c.lineTo(i * 60 + 44, y); }, 2, 'rgba(0, 0, 0, 0.25)');
    }
    for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) {
      c.beginPath();
      c.rect(k * 30, 408 + r * 28, 30, 28);
      fillPaper(c, (r + k) % 2 ? 'cream' : 'manila');
    }
  }, { border: 0, ax: 0, ay: 0 });
}

// ---- in the hallway ------------------------------------------------------------------------------

function hall(scene: Phaser.Scene): void {
  // the janitor's mop bucket, and the mop in it
  makePaperArt(scene, 'tucknroll_bucket', 64, 96, (c) => {
    limb(c, [40, 2, 30, 58], 5, 'brown', 'rgba(200, 150, 80, 0.3)');
    shape(c, () => poly(c, [4, 50, 58, 50, 54, 88, 8, 88]), 'yellow');
    shape(c, () => rr(c, 2, 46, 60, 8, 3), 'yellow', 'rgba(0, 0, 0, 0.1)');
    shape(c, () => rr(c, 36, 34, 18, 18, 3), 'grey');
    for (const x of [14, 50]) shape(c, () => circle(c, x, 90, 5), 'black');
  }, { border: 2, ax: 32, ay: 96 });

  // the book fair's table: a top on long thin legs, books on it, and a banner along its front
  const { w, top, under } = TABLE;
  makePaperArt(scene, 'tucknroll_table', w, top + 30, (c) => {
    const y0 = 30, y1 = 30 + (top - under);
    for (const x of [8, w - 14]) shape(c, () => rr(c, x, y1, 6, top + 30 - y1, 2), 'grey', 'rgba(0, 0, 0, 0.25)');
    const roll = dice(11);
    let x = 10;
    while (x < w - 24) {
      const bw = 10 + roll() * 12, bh = 16 + roll() * 14;
      shape(c, () => rr(c, x, y0 - bh, bw, bh, 1.5), (['red', 'blue', 'green', 'yellow'] as Paper[])[Math.floor(roll() * 4)]);
      x += bw + 1;
    }
    shape(c, () => rr(c, 0, y0, w, y1 - y0, 2), 'brown', 'rgba(200, 150, 90, 0.3)');
    shape(c, () => rr(c, 30, y0 + 2, w - 60, y1 - y0 - 4, 2), 'white');
    cutText(c, 'BOOK FAIR', w / 2, y0 + (y1 - y0) / 2 + 1, 15, 'red');
  }, { border: 2, ax: w / 2, ay: top + 30 });
  for (const [i, colour] of (['red', 'blue', 'green'] as Paper[]).entries()) {
    makePaperArt(scene, `tucknroll_book${i}`, 26, 20, (c) => {
      shape(c, () => rr(c, 0, 0, 26, 20, 2), colour);
      flat(c, () => c.rect(3, 3, 3, 14), 'white');
    }, { border: 1.4 });
  }

  // four children in the hall, standing about (one picture each, face and all)
  const kids: [Paper, string, Paper, string, number][] = [
    ['yellow', '', 'brown', 'rgba(60, 30, 10, 0.4)', 118],
    ['green', '', 'black', '', 110],
    ['red', 'rgba(255, 120, 160, 0.5)', 'manila', 'rgba(170, 110, 30, 0.3)', 124],
    ['blue', '', 'brown', 'rgba(140, 70, 20, 0.2)', 114],
  ];
  kids.forEach(([shirt, sw, hair, hw, tall], i) => {
    const hx = 24, hy = 128 - tall + 20;
    makePaperArt(scene, `tucknroll_kid${i}`, 48, 130, (c) => {
      limb(c, [18, 128 - tall * 0.42, 17, 124], 9, 'blue', 'rgba(10, 20, 60, 0.3)');
      limb(c, [30, 128 - tall * 0.42, 31, 124], 9, 'blue', 'rgba(10, 20, 60, 0.3)');
      shape(c, () => rr(c, 8, 122, 16, 8, 4), 'white');
      shape(c, () => rr(c, 26, 122, 16, 8, 4), 'white');
      shape(c, () => rr(c, 10, hy + 18, 28, tall * 0.42, 7), shirt, sw || undefined);
      limb(c, [11, hy + 24, 6, hy + 50], 7, shirt, sw || undefined);
      limb(c, [37, hy + 24, 42, hy + 50], 7, shirt, sw || undefined);
      if (i === 2) shape(c, () => rr(c, hx - 18, hy - 14, 36, 40, 14), hair, hw || undefined);
      shape(c, () => ellipse(c, hx, hy, 14, 16), 'manila', SKIN);
      shape(c, () => { c.moveTo(hx - 15, hy - 2); c.quadraticCurveTo(hx - 14, hy - 20, hx, hy - 19); c.quadraticCurveTo(hx + 14, hy - 20, hx + 15, hy - 2); c.quadraticCurveTo(hx, hy - 12, hx - 15, hy - 2); }, hair, hw || undefined);
      dot(c, hx - 6, hy + 1, 2);
      dot(c, hx + 6, hy + 1, 2);
      ink(c, () => { c.moveTo(hx - 4, hy + 9); c.lineTo(hx + 4, hy + 9); }, 1.6);
    }, { border: 2, ax: 24, ay: 130 });
  });

  // the yellow sign that says the floor is wet
  makePaperArt(scene, 'tucknroll_wetfloor', 48, 60, (c) => {
    shape(c, () => poly(c, [14, 0, 34, 0, 48, 60, 0, 60]), 'yellow');
    shape(c, () => poly(c, [20, 14, 28, 14, 30, 24, 18, 24]), 'black');
    hand(c, 'WET', 24, 36, 10, DARK, 'Bangers, Impact, sans-serif');
    hand(c, 'FLOOR', 24, 48, 10, DARK, 'Bangers, Impact, sans-serif');
  }, { border: 2, ax: 24, ay: 60 });
}

// ---- the classroom -------------------------------------------------------------------------------

function classroom(scene: Phaser.Scene): void {
  // the wall and the floor (it repeats)
  makeArt(scene, 'tucknroll_room', 200, 573, (c) => {
    c.beginPath();
    c.rect(0, 0, 200, 408);
    fillPaper(c, 'green');
    c.fillStyle = 'rgba(230, 240, 200, 0.55)';
    c.fill();
    c.beginPath();
    c.rect(0, 0, 200, 30);
    fillPaper(c, 'white');
    c.beginPath();
    c.rect(0, 394, 200, 14);
    fillPaper(c, 'brown');
    for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.rect(k * 40, 408 + r * 30, 40, 30);
      fillPaper(c, 'cream');
      c.fillStyle = (r + k) % 3 === 0 ? 'rgba(120, 140, 160, 0.25)' : 'rgba(200, 190, 160, 0.2)';
      c.fill();
    }
  }, { border: 0, ax: 0, ay: 0 });

  // the blackboard, and what is on it
  const bw = 810, bh = 260;
  makePaperArt(scene, 'tucknroll_board', bw, bh, (c) => {
    shape(c, () => rr(c, 0, 0, bw, bh, 4), 'brown', 'rgba(200, 150, 90, 0.35)');
    flat(c, () => rr(c, 8, 8, bw - 16, bh - 26, 2), 'black', 'rgba(20, 60, 40, 0.55)');
    shape(c, () => rr(c, 4, bh - 16, bw - 8, 10, 2), 'brown');
    for (const [text, x, y, size, colour] of CHALK) hand(c, text, x * bw, y * bh, size, colour);
    shape(c, () => rr(c, 60, bh - 18, 20, 6, 2), 'white');
  }, { border: 2.2, ax: 0, ay: 0 });

  // what is seen through the window: the sky, a tree and the road outside
  const [w0, w1] = [0, 220];
  const ww = w1 - w0, wh = 180;
  makeArt(scene, 'tucknroll_outside', ww, wh, (c) => {
    c.beginPath();
    c.rect(0, 0, ww, wh);
    fillPaper(c, 'sky');
    c.beginPath();
    c.rect(0, wh - 62, ww, 62);
    fillPaper(c, 'green');
    c.beginPath();
    c.rect(0, wh - 40, ww, 30);
    fillPaper(c, 'grey');
    c.fillStyle = 'rgba(0, 0, 0, 0.25)';
    c.fill();
    shape(c, () => circle(c, 170, 70, 34), 'green', 'rgba(10, 60, 20, 0.25)');
    shape(c, () => rr(c, 166, 96, 8, 30, 2), 'brown');
  }, { border: 0, ax: 0, ay: 0 });
  // its frame, and the bars across it (the glass is left out: what is outside shows through)
  makePaperArt(scene, 'tucknroll_window', ww + 16, wh + 16, (c) => {
    const W = ww + 16, H = wh + 16;
    for (const [x, y, w, h] of [[0, 0, W, 8], [0, H - 10, W, 10], [0, 0, 8, H], [W - 8, 0, 8, H], [W / 2 - 3, 0, 6, H], [0, H / 2 - 3, W, 6]]) {
      shape(c, () => c.rect(x, y, w, h), 'white');
    }
  }, { border: 1.6, ax: 8, ay: 8 });

  // a desk, its chair, and the clock on the wall
  makePaperArt(scene, 'tucknroll_desk', 84, 78, (c) => {
    for (const x of [8, 70]) shape(c, () => rr(c, x, 20, 6, 58, 2), 'grey', 'rgba(0, 0, 0, 0.2)');
    shape(c, () => rr(c, 10, 12, 64, 18, 2), 'grey', 'rgba(0, 0, 0, 0.35)');
    shape(c, () => rr(c, 0, 2, 84, 10, 3), 'manila', 'rgba(170, 110, 40, 0.3)');
  }, { border: 2, ax: 42, ay: 78 });
  makePaperArt(scene, 'tucknroll_chair', 50, 84, (c) => {
    for (const x of [8, 40]) shape(c, () => rr(c, x, 44, 5, 40, 2), 'grey', 'rgba(0, 0, 0, 0.2)');
    shape(c, () => rr(c, 4, 0, 6, 44, 2), 'grey', 'rgba(0, 0, 0, 0.2)');
    shape(c, () => rr(c, 0, 4, 14, 26, 4), 'blue', 'rgba(255, 120, 0, 0.45)');
    shape(c, () => rr(c, 2, 38, 46, 8, 3), 'blue', 'rgba(255, 120, 0, 0.45)');
  }, { border: 2, ax: 25, ay: 84 });

  // two others in the class, at their desks (one picture each, face and all)
  ([['green', 'brown'], ['yellow', 'black']] as [Paper, Paper][]).forEach(([shirt, hair], i) => {
    makePaperArt(scene, `tucknroll_mate${i}`, SIT.w, SIT.h + 30, (c) => {
      c.translate(0, 30);
      limb(c, [24, 72, 58, 72], 18, 'blue', 'rgba(10, 20, 60, 0.3)');
      limb(c, [60, 74, 62, 102], 12, 'blue', 'rgba(10, 20, 60, 0.3)');
      shape(c, () => rr(c, 52, 100, 24, 12, 6), 'white');
      shape(c, () => poly(c, [12, 80, 10, 40, 18, 16, 40, 14, 44, 44, 40, 80]), shirt);
      limb(c, [32, 22, 38, 46], 11, shirt);
      limb(c, [38, 46, 64, 42], 9, 'manila', SKIN);
      const hx = 30, hy = -6;
      if (i === 0) shape(c, () => rr(c, hx - 20, hy - 18, 40, 46, 16), hair, 'rgba(60, 30, 10, 0.3)');
      shape(c, () => ellipse(c, hx, hy, 16, 19), 'manila', SKIN);
      shape(c, () => { c.moveTo(hx - 17, hy - 2); c.quadraticCurveTo(hx - 16, hy - 23, hx, hy - 22); c.quadraticCurveTo(hx + 16, hy - 23, hx + 17, hy - 2); c.quadraticCurveTo(hx, hy - 14, hx - 17, hy - 2); }, hair);
      dot(c, hx + 2, hy, 2.2);
      dot(c, hx + 11, hy, 2.2);
      ink(c, () => { c.moveTo(hx + 3, hy + 10); c.lineTo(hx + 10, hy + 10); }, 1.6);
    }, { border: 2, ax: SIT.ax, ay: SIT.ay + 30 });
  });

  // the teacher: arms folded; and pointing at the clock
  const teacher = (key: string, pointing: boolean) => makePaperArt(scene, key, 110, 210, (c) => {
    shape(c, () => poly(c, [34, 120, 76, 120, 84, 196, 26, 196]), 'blue', 'rgba(60, 20, 80, 0.3)');
    limb(c, [44, 194, 44, 206], 8, 'manila', SKIN);
    limb(c, [66, 194, 66, 206], 8, 'manila', SKIN);
    shape(c, () => rr(c, 34, 202, 16, 8, 4), 'black');
    shape(c, () => rr(c, 58, 202, 16, 8, 4), 'black');
    shape(c, () => rr(c, 34, 54, 42, 74, 12), 'white', 'rgba(250, 210, 230, 0.45)');
    if (pointing) {
      limb(c, [44, 64, 26, 40, 22, 10], 10, 'white', 'rgba(250, 210, 230, 0.45)');
      shape(c, () => circle(c, 22, 8, 6), 'manila', SKIN);
      limb(c, [68, 64, 70, 104], 10, 'white', 'rgba(250, 210, 230, 0.45)');
    } else {
      limb(c, [38, 66, 36, 92, 70, 92], 10, 'white', 'rgba(250, 210, 230, 0.45)');
      limb(c, [72, 66, 74, 86, 40, 88], 10, 'white', 'rgba(250, 210, 230, 0.45)');
    }
    shape(c, () => rr(c, 36, 8, 40, 52, 16), 'brown', 'rgba(60, 30, 10, 0.4)');
    shape(c, () => ellipse(c, 54, 30, 17, 21), 'manila', SKIN);
    shape(c, () => { c.moveTo(36, 26); c.quadraticCurveTo(40, 4, 58, 6); c.quadraticCurveTo(74, 8, 72, 28); c.quadraticCurveTo(56, 14, 36, 26); }, 'brown', 'rgba(60, 30, 10, 0.4)');
    ink(c, () => { c.rect(40, 24, 11, 8); c.rect(54, 24, 11, 8); c.moveTo(51, 28); c.lineTo(54, 28); }, 1.4);
    dot(c, 45, 28, 1.8);
    dot(c, 59, 28, 1.8);
    ink(c, () => { c.moveTo(46, 42); c.lineTo(58, 42); }, 2);
  }, { border: 2.2, ax: 55, ay: 206 });
  teacher('tucknroll_teacher', false);
  teacher('tucknroll_teacher_point', true);
}

// ---- the clock, the bell, the slip ---------------------------------------------------------------

function odds(scene: Phaser.Scene): void {
  makePaperArt(scene, 'tucknroll_clock', 84, 84, (c) => {
    shape(c, () => circle(c, 42, 42, 41), 'black');
    shape(c, () => circle(c, 42, 42, 35), 'white');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, big = i % 3 === 0;
      ink(c, () => { c.moveTo(42 + Math.sin(a) * (big ? 25 : 29), 42 - Math.cos(a) * (big ? 25 : 29)); c.lineTo(42 + Math.sin(a) * 33, 42 - Math.cos(a) * 33); }, big ? 3 : 1.6);
    }
  }, { border: 2 });
  makePaperArt(scene, 'tucknroll_bell', 44, 44, (c) => {
    shape(c, () => rr(c, 19, 0, 6, 8, 2), 'grey');
    shape(c, () => { c.moveTo(6, 36); c.quadraticCurveTo(8, 8, 22, 6); c.quadraticCurveTo(36, 8, 38, 36); c.closePath(); }, 'yellow', 'rgba(200, 120, 0, 0.3)');
    shape(c, () => rr(c, 2, 34, 40, 6, 3), 'yellow', 'rgba(160, 90, 0, 0.4)');
    shape(c, () => circle(c, 22, 41, 3.6), 'grey');
  }, { border: 1.8, ax: 22, ay: 4 });
  makePaperArt(scene, 'tucknroll_slip', 70, 36, (c) => {
    shape(c, () => rr(c, 0, 0, 70, 36, 2), 'white', 'rgba(255, 140, 180, 0.55)');
    hand(c, 'TARDY', 35, 14, 13, '#a02040', 'Bangers, Impact, sans-serif');
    ink(c, () => { c.moveTo(8, 27); c.lineTo(62, 27); }, 1, 'rgba(0, 0, 0, 0.4)');
  }, { border: 1.6 });
  makePaperArt(scene, 'tucknroll_bird', 24, 18, (c) => {
    shape(c, () => star(c, 12, 9, 10, 4.5, 5), 'yellow');
  }, { border: 1.2 });
}
