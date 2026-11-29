import Phaser from 'phaser';
import { Paper, cutText, fillPaper, glued, makePaperArt, makeWord, strokePaper } from '../../art/paper';
import { Ctx, circle, ellipse, poly, rr } from '../../art/sticker';
import { BILL, Grip, Mouth, Pose, TRUCKER, V } from './poses';

/** The paper stand-ins for TAKE IT OUTSIDE: what is on the page until there is a photo
 *  (a photo registered under the same key in index.ts takes its place).
 *
 *  Every key starts with "trucker_" (a word on a burst: "word_trucker_..."). The game
 *  cannot make a picture by any other name, or draw over one that is not its own.
 *
 *  Inside: the dispatch office (its wall and floor, the window onto the yard, the door
 *  the trucker comes through, the desk and the CB radio on it). Outside: the yard at
 *  the loading docks, laid out like the stage of an arcade fighting game (a sunset, the
 *  warehouse and its dock doors under a frame of steel beams, a crowd up on the dock,
 *  a big rig, oil drums, and dirt underfoot). And the two of them, in every pose. */

const DARK = '#241a14';
const mid = (a: V, b: V, k = 0.5): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const unit = (a: V, b: V): V => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};

/** How a figure is dressed and built. */
interface Outfit {
  skin: Paper;
  shirt: Paper;
  sleeves: 'short' | 'long';
  legs: Paper;
  boots: Paper;
  /** How far his belly comes out in front, and how thick his arms and legs are. */
  belly: number;
  arm: number;
  leg: number;
  /** Flannel: a check over the shirt. A hi-vis vest over it. */
  check?: boolean;
  vest?: boolean;
  /** A head drawn on (Bill's is a photo, hung on afterwards). */
  head?: Hat;
}
type Hat = { hat: 'cap' | 'hardhat' | 'none'; hatColour: Paper; hair: Paper; beard: boolean };

const BILL_LOOK: Outfit = { skin: 'manila', shirt: 'blue', sleeves: 'short', legs: 'grey', boots: 'black', belly: 16, arm: 21, leg: 28 };
const TRUCKER_LOOK: Outfit = {
  skin: 'manila', shirt: 'red', sleeves: 'long', legs: 'blue', boots: 'brown', belly: 20, arm: 17, leg: 24, check: true,
  head: { hat: 'cap', hatColour: 'red', hair: 'brown', beard: true },
};

/** The canvas a figure is drawn on, and the spot on it the figure stands on. */
const FIG_W = 420, FIG_H = 400, FIG_AX = 210, FIG_AY = 380;

/** A hand, doing what it is doing. `dir` is the way the forearm points. */
function hand(c: Ctx, at: V, dir: V, grip: Grip, o: Outfit): void {
  const r = o.arm * 0.62, [x, y] = at;
  if (grip === 'point') glued(c, () => strokePaper(c, [x, y, x + dir[0] * (r + 13), y + dir[1] * (r + 13)], o.skin, 7));
  if (grip === 'thumb') glued(c, () => strokePaper(c, [x, y, x - r - 11, y - 2], o.skin, 7));
  if (grip === 'mic') {
    // the CB microphone, held up to his mouth: a black block with a grille, and its cord
    glued(c, () => {
      c.save();
      c.translate(x + 2, y - 12);
      c.rotate(-0.25);
      rr(c, -9, -16, 18, 30, 6);
      fillPaper(c, 'black');
      c.fillStyle = 'rgba(255,255,255,0.28)';
      for (let i = 0; i < 4; i++) c.fillRect(-5, -11 + i * 5, 10, 1.6);
      c.restore();
    });
  }
  glued(c, () => {
    if (grip === 'open') {
      ellipse(c, x + dir[0] * 3, y + dir[1] * 3, r * 1.12, r * 0.86, Math.atan2(dir[1], dir[0]));
      fillPaper(c, o.skin);
      ellipse(c, x - dir[1] * r * 0.9, y + dir[0] * r * 0.9, r * 0.45, r * 0.3, Math.atan2(dir[1], dir[0]));
      fillPaper(c, o.skin);
    } else {
      circle(c, x, y, r);
      fillPaper(c, o.skin);
    }
  });
  if (grip === 'fist') {
    c.strokeStyle = 'rgba(60,35,20,0.35)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(x, y, r * 0.55, -0.6, 0.9);
    c.stroke();
  }
}

/** A head drawn on: for the trucker, and for the crowd. Its chin is at (0, 0); it faces right. */
function drawnHead(c: Ctx, h: Hat, mouth: Mouth, angry: boolean, skin: Paper = 'manila'): void {
  glued(c, () => {
    // hair at the back, below the hat
    ellipse(c, -13, -38, 11, 14);
    fillPaper(c, h.hair);
    ellipse(c, -12, -28, 5, 7);
    fillPaper(c, skin);
    ellipse(c, 3, -30, 21, 26);
    fillPaper(c, skin);
  });
  if (h.beard) {
    glued(c, () => {
      ellipse(c, 4, -13, 22, 15);
      fillPaper(c, h.hair);
      ellipse(c, 13, -21, 10, 4);
      fillPaper(c, h.hair);
    });
  }
  // nose
  glued(c, () => { ellipse(c, 23, -27, 5, 6); fillPaper(c, skin); });
  c.fillStyle = DARK;
  for (const ex of [7, 17]) { circle(c, ex, -33, 2.6); c.fill(); }
  c.strokeStyle = DARK;
  c.lineCap = 'round';
  c.lineWidth = 3;
  c.beginPath();
  if (angry) {
    c.moveTo(1, -43); c.lineTo(10, -38);
    c.moveTo(14, -38); c.lineTo(23, -43);
  } else {
    c.moveTo(1, -41); c.lineTo(10, -41);
    c.moveTo(14, -41); c.lineTo(22, -41);
  }
  c.stroke();
  c.lineWidth = 2.6;
  if (mouth === 'yell' || mouth === 'talk') {
    ellipse(c, 13, -15, mouth === 'yell' ? 7 : 5.5, mouth === 'yell' ? 8.5 : 4);
    c.fillStyle = DARK;
    c.fill();
    if (mouth === 'yell') { ellipse(c, 13, -10, 4, 2.5); c.fillStyle = '#c0453c'; c.fill(); }
  } else {
    c.beginPath();
    if (mouth === 'scowl') { c.moveTo(6, -12); c.quadraticCurveTo(13, -19, 20, -12); }
    else if (mouth === 'smile') { c.moveTo(6, -17); c.quadraticCurveTo(13, -9, 20, -17); }
    else { c.moveTo(6, -14); c.lineTo(20, -15); }
    c.stroke();
  }
  // the hat
  if (h.hat === 'cap') {
    glued(c, () => {
      ellipse(c, 1, -46, 24, 16);
      fillPaper(c, h.hatColour);
      ellipse(c, 8, -50, 13, 10);
      fillPaper(c, 'white');
      ellipse(c, 24, -42, 17, 4.5, -0.12);
      fillPaper(c, h.hatColour);
    });
    circle(c, 9, -51, 4);
    fillPaper(c, 'yellow');
  } else if (h.hat === 'hardhat') {
    glued(c, () => {
      c.beginPath();
      c.ellipse(1, -44, 25, 21, 0, Math.PI, Math.PI * 2);
      c.closePath();
      fillPaper(c, h.hatColour);
      ellipse(c, 3, -44, 31, 5);
      fillPaper(c, h.hatColour);
    });
  } else {
    glued(c, () => { ellipse(c, -1, -50, 22, 11); fillPaper(c, h.hair); });
  }
}

/** A figure in a pose, facing right: legs, the arms behind, the body, the arms in front, the head. */
function figure(c: Ctx, p: Pose, o: Outfit): void {
  const limb = (pts: V[], sheet: Paper, w: number) => glued(c, () => strokePaper(c, pts.flat(), sheet, w));
  const grips = p.grip ?? ['fist', 'fist'];
  const arm = (side: number) => {
    const s = p.shoulders[side], e = p.elbows[side], h = p.hands[side];
    if (o.sleeves === 'long') {
      limb([s, e, mid(e, h, 0.8)], o.shirt, o.arm);
      limb([mid(e, h, 0.8), h], o.skin, o.arm * 0.8);
      limb([mid(e, h, 0.72), mid(e, h, 0.8)], o.shirt, o.arm + 3);
    } else {
      limb([s, e, h], o.skin, o.arm);
      limb([s, mid(s, e, 0.6)], o.shirt, o.arm + 6);
    }
    hand(c, h, unit(e, h), grips[side], o);
  };
  for (const side of [0, 1]) {
    const hip = p.hips[side], knee = p.knees[side], foot = p.feet[side];
    limb([hip, knee, foot], o.legs, o.leg);
    glued(c, () => { rr(c, foot[0] - o.leg * 0.45, foot[1] - 13, o.leg * 1.25, 14, 5); fillPaper(c, o.boots); });
  }
  const behind = p.arms === 'none' ? [0, 1] : p.arms === 'both' ? [] : [0];
  for (const side of behind) arm(side);

  const [sl, sr] = p.shoulders, [hl, hr] = p.hips;
  const neck = mid(sl, sr), seat = mid(hl, hr);
  const across = unit(sl, sr);
  const torso = () => {
    c.beginPath();
    c.moveTo(sl[0] - across[0] * 6, sl[1] - across[1] * 6);
    c.lineTo(sr[0] + across[0] * 6, sr[1] + across[1] * 6);
    // round the front of him, where the belly is
    c.quadraticCurveTo(Math.max(sr[0], hr[0]) + o.belly * 1.6, (sr[1] + hr[1]) * 0.5 + 18, hr[0] + 6, hr[1] + 4);
    c.lineTo(hl[0] - 6, hl[1] + 4);
    c.quadraticCurveTo(Math.min(sl[0], hl[0]) - 8, (sl[1] + hl[1]) * 0.5, sl[0] - across[0] * 6, sl[1] - across[1] * 6);
    c.closePath();
  };
  glued(c, () => { torso(); fillPaper(c, o.shirt); });
  if (o.check) {
    c.save();
    torso();
    c.clip();
    c.strokeStyle = 'rgba(30,18,22,0.42)';
    c.lineWidth = 4;
    for (let x = -120; x < 160; x += 14) { c.beginPath(); c.moveTo(x, -260); c.lineTo(x, 0); c.stroke(); }
    for (let y = -260; y < 0; y += 14) { c.beginPath(); c.moveTo(-120, y); c.lineTo(160, y); c.stroke(); }
    c.restore();
  }
  if (o.vest) {
    glued(c, () => {
      poly(c, [sl[0] + 4, sl[1] + 2, neck[0] - 6, neck[1] + 4, seat[0] - 4, seat[1] - 8, hl[0] + 2, hl[1] - 4]);
      fillPaper(c, 'yellow');
      poly(c, [sr[0] - 4, sr[1] + 2, neck[0] + 6, neck[1] + 4, seat[0] + 4, seat[1] - 8, hr[0] - 2, hr[1] - 4]);
      fillPaper(c, 'yellow');
    });
    strokePaper(c, [hl[0] + 2, (neck[1] + seat[1]) / 2 + 12, hr[0] + 2, (neck[1] + seat[1]) / 2 + 12], 'white', 5);
  }
  // the belt, and its buckle
  strokePaper(c, [hl[0] - 4, hl[1] - 2, hr[0] + 8, hr[1] - 2], 'brown', 8);
  glued(c, () => { rr(c, hr[0] - 4, hr[1] - 7, 11, 10, 2); fillPaper(c, 'yellow'); });
  // the neck, up to the chin
  limb([[neck[0], neck[1] + 6], p.chin], o.skin, o.arm + 4);
  const front = p.arms === 'none' ? [] : p.arms === 'both' ? [0, 1] : [1];
  for (const side of front) arm(side);
  if (o.head) {
    c.save();
    c.translate(p.chin[0], p.chin[1]);
    c.rotate(p.tilt);
    drawnHead(c, o.head, p.mouth ?? 'flat', p.mouth !== 'smile' && p.mouth !== 'flat', o.skin);
    c.restore();
  }
}

/** Every pose of somebody, as `<prefix>_<pose>`: stood on its spot, and turned round if `left`. */
function figures(scene: Phaser.Scene, prefix: string, poses: Record<string, Pose>, o: Outfit, left: boolean): void {
  for (const [name, p] of Object.entries(poses)) {
    makePaperArt(scene, `${prefix}_${name}`, FIG_W, FIG_H, (c) => {
      c.translate(FIG_AX, FIG_AY);
      if (left) c.scale(-1, 1);
      figure(c, p, o);
    }, { border: 2.5, ax: FIG_AX, ay: FIG_AY });
  }
}

/** A flat strip of something that repeats, with no edge. */
function tile(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void): void {
  makePaperArt(scene, key, w, h, draw, { border: 0, ax: 0, ay: 0 });
}

function rect(c: Ctx, x: number, y: number, w: number, h: number, sheet: Paper): void {
  c.beginPath();
  c.rect(x, y, w, h);
  fillPaper(c, sheet);
}

/** Lighten (or, with black, darken) what has just been drawn, by laying a wash over it. */
function wash(c: Ctx, x: number, y: number, w: number, h: number, colour: string): void {
  c.fillStyle = colour;
  c.fillRect(x, y, w, h);
}

export function buildArt(scene: Phaser.Scene): void {
  figures(scene, 'trucker_bill', BILL, BILL_LOOK, false);
  figures(scene, 'trucker_man', TRUCKER, TRUCKER_LOOK, true);
  buildOffice(scene);
  buildYard(scene);
  buildCrowd(scene);
  buildFaces(scene);
  buildWords(scene);
}

// ---- inside: the dispatch office -----------------------------------------------------------

function buildOffice(scene: Phaser.Scene): void {
  // painted block, pale green
  tile(scene, 'trucker_wall', 128, 96, (c) => {
    rect(c, 0, 0, 128, 96, 'green');
    wash(c, 0, 0, 128, 96, 'rgba(250,246,226,0.62)');
    c.strokeStyle = 'rgba(60,70,50,0.2)';
    c.lineWidth = 1.6;
    for (const y of [0, 32, 64]) { c.beginPath(); c.moveTo(0, y + 0.8); c.lineTo(128, y + 0.8); c.stroke(); }
    for (const [x, y] of [[0, 0], [64, 0], [32, 32], [96, 32], [0, 64], [64, 64]]) { c.beginPath(); c.moveTo(x + 0.8, y); c.lineTo(x + 0.8, y + 32); c.stroke(); }
  });
  // vinyl tiles, scuffed
  tile(scene, 'trucker_floor', 128, 64, (c) => {
    rect(c, 0, 0, 128, 64, 'grey');
    wash(c, 0, 0, 128, 64, 'rgba(235,228,210,0.42)');
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.fillRect(0, 0, 64, 32);
    c.fillRect(64, 32, 64, 32);
    c.strokeStyle = 'rgba(40,30,30,0.18)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(12, 44); c.quadraticCurveTo(30, 38, 48, 46); c.stroke();
  });
  // the window onto the yard: what is out there (a trailer, the dock lights)...
  makePaperArt(scene, 'trucker_window_view', 250, 140, (c) => {
    rect(c, 0, 0, 250, 140, 'sky');
    wash(c, 0, 0, 250, 90, 'rgba(255,190,120,0.25)');
    rect(c, 0, 92, 250, 48, 'brown');
    wash(c, 0, 92, 250, 48, 'rgba(255,240,220,0.3)');
    glued(c, () => { rr(c, 120, 50, 116, 40, 3); fillPaper(c, 'white'); });
    c.fillStyle = DARK;
    for (const x of [134, 150]) { circle(c, x, 93, 6); c.fill(); }
    strokePaper(c, [40, 92, 40, 30], 'grey', 4);
    glued(c, () => { rr(c, 30, 22, 22, 10, 2); fillPaper(c, 'yellow'); });
  }, { border: 0 });
  // ...and its frame and blinds, with a hole for the glass
  makePaperArt(scene, 'trucker_window', 276, 166, (c) => {
    rr(c, 0, 0, 276, 166, 6);
    fillPaper(c, 'grey');
    wash(c, 0, 0, 276, 166, 'rgba(255,255,255,0.25)');
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = '#000';
    c.fillRect(13, 13, 250, 140);
    c.restore();
    // the blinds, pulled half up
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.rect(13, 13 + i * 7, 250, 5);
      fillPaper(c, 'cream');
    }
    strokePaper(c, [138, 13, 138, 153], 'grey', 6);
  }, { border: 2.2 });
  // the door in from the yard, shut...
  makePaperArt(scene, 'trucker_door', 136, 266, (c) => {
    rr(c, 0, 0, 136, 266, 3);
    fillPaper(c, 'grey');
    rr(c, 10, 10, 116, 256, 2);
    fillPaper(c, 'grey');
    wash(c, 10, 10, 116, 256, 'rgba(230,236,240,0.38)');
    glued(c, () => { rr(c, 46, 34, 44, 60, 2); fillPaper(c, 'sky'); });
    c.strokeStyle = 'rgba(40,40,40,0.35)';
    c.lineWidth = 1;
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(46, 34 + i * 12); c.lineTo(90, 34 + i * 12); c.stroke(); }
    glued(c, () => { rr(c, 18, 140, 100, 12, 5); fillPaper(c, 'white'); });
    glued(c, () => { rr(c, 30, 104, 76, 24, 3); fillPaper(c, 'yellow'); });
    c.fillStyle = DARK;
    c.font = '17px Bangers, Impact, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('DRIVERS', 68, 117);
    rect(c, 10, 236, 116, 30, 'grey');
  }, { border: 2.2, ax: 68, ay: 266 });
  // ...and flung open: the dark of the doorway, and the door back against the wall
  makePaperArt(scene, 'trucker_doorway', 170, 266, (c) => {
    rr(c, 0, 0, 136, 266, 3);
    fillPaper(c, 'grey');
    rect(c, 10, 10, 116, 256, 'black');
    wash(c, 10, 10, 116, 256, 'rgba(255,160,80,0.18)');
    glued(c, () => { poly(c, [128, 6, 168, -4 + 16, 168, 256, 128, 266]); fillPaper(c, 'grey'); });
  }, { border: 2.2, ax: 68, ay: 266 });
  // the dispatcher's desk, and what is on it
  makePaperArt(scene, 'trucker_desk', 310, 132, (c) => {
    glued(c, () => { rr(c, 0, 0, 310, 16, 3); fillPaper(c, 'grey'); });
    rect(c, 10, 16, 120, 116, 'grey');
    wash(c, 10, 16, 120, 116, 'rgba(225,230,236,0.4)');
    for (const y of [26, 62, 98]) {
      glued(c, () => { rr(c, 18, y, 104, 30, 2); fillPaper(c, 'grey'); });
      glued(c, () => { rr(c, 56, y + 11, 28, 6, 3); fillPaper(c, 'white'); });
    }
    rect(c, 286, 16, 16, 116, 'grey');
    rect(c, 130, 16, 156, 22, 'grey');
    wash(c, 130, 16, 156, 22, 'rgba(225,230,236,0.25)');
  }, { border: 2.2, ax: 155, ay: 132 });
  makePaperArt(scene, 'trucker_radio', 126, 62, (c) => {
    glued(c, () => { rr(c, 0, 6, 126, 56, 6); fillPaper(c, 'black'); });
    rr(c, 8, 14, 110, 40, 4);
    fillPaper(c, 'grey');
    wash(c, 8, 14, 110, 40, 'rgba(255,255,255,0.3)');
    // the speaker
    c.fillStyle = DARK;
    for (let i = 0; i < 6; i++) c.fillRect(16, 20 + i * 5, 30, 2.4);
    // the meter, and two knobs
    glued(c, () => { rr(c, 54, 20, 30, 18, 2); fillPaper(c, 'cream'); });
    c.strokeStyle = '#c0453c';
    c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(69, 36); c.lineTo(76, 23); c.stroke();
    for (const x of [94, 108]) { glued(c, () => { circle(c, x, 34, 6); fillPaper(c, 'black'); }); }
    c.fillStyle = '#fbf6ea';
    c.font = '9px Bangers, Impact, sans-serif';
    c.fillText('CB', 60, 49);
  }, { border: 2.2, ax: 63, ay: 62 });
  makePaperArt(scene, 'trucker_mic', 24, 38, (c) => {
    rr(c, 2, 4, 20, 32, 7);
    fillPaper(c, 'black');
    c.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 4; i++) c.fillRect(6, 10 + i * 5, 12, 1.6);
  }, { border: 2, ax: 12, ay: 4 });
  makePaperArt(scene, 'trucker_cup', 30, 32, (c) => {
    rr(c, 2, 2, 22, 30, 3);
    fillPaper(c, 'white');
    c.lineWidth = 4;
    c.strokeStyle = '#fbfaf4';
    c.beginPath(); c.arc(25, 16, 6, -1.2, 1.2); c.stroke();
    rect(c, 6, 12, 14, 8, 'red');
  }, { border: 2, ax: 15, ay: 32 });
  makePaperArt(scene, 'trucker_clipboard', 48, 62, (c) => {
    rr(c, 0, 4, 48, 58, 3);
    fillPaper(c, 'brown');
    rect(c, 5, 10, 38, 48, 'white');
    c.strokeStyle = 'rgba(40,40,40,0.4)';
    c.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(9, 17 + i * 6); c.lineTo(39, 17 + i * 6); c.stroke(); }
    rr(c, 16, 0, 16, 9, 2);
    fillPaper(c, 'grey');
  }, { border: 2, ax: 24, ay: 62 });
  makePaperArt(scene, 'trucker_clock', 62, 62, (c) => {
    circle(c, 31, 31, 30);
    fillPaper(c, 'black');
    circle(c, 31, 31, 25);
    fillPaper(c, 'white');
    c.strokeStyle = DARK;
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(31, 31); c.lineTo(31, 14); c.moveTo(31, 31); c.lineTo(43, 37); c.stroke();
  }, { border: 2 });
  makePaperArt(scene, 'trucker_board', 180, 116, (c) => {
    rr(c, 0, 0, 180, 116, 3);
    fillPaper(c, 'brown');
    rr(c, 7, 7, 166, 102, 2);
    fillPaper(c, 'manila');
    for (const [x, y, w, h, r] of [[16, 30, 46, 60, -0.06], [70, 26, 44, 56, 0.05], [122, 32, 42, 54, -0.03]]) {
      c.save();
      c.translate(x + w / 2, y + h / 2);
      c.rotate(r);
      glued(c, () => { c.beginPath(); c.rect(-w / 2, -h / 2, w, h); fillPaper(c, 'white'); });
      c.strokeStyle = 'rgba(40,40,40,0.35)';
      c.lineWidth = 1.1;
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-w / 2 + 5, -h / 2 + 10 + i * 7); c.lineTo(w / 2 - 5, -h / 2 + 10 + i * 7); c.stroke(); }
      circle(c, 0, -h / 2 + 4, 3);
      fillPaper(c, 'red');
      c.restore();
    }
    cutText(c, 'DOCK SCHEDULE', 90, 16, 13, 'black');
  }, { border: 2.2 });
}

// ---- outside: the yard at the loading docks -----------------------------------------------

function buildYard(scene: Phaser.Scene): void {
  // a sunset, the way an arcade stage has one
  tile(scene, 'trucker_sky', 64, 380, (c) => {
    rect(c, 0, 0, 64, 380, 'sky');
    const g = c.createLinearGradient(0, 0, 0, 380);
    g.addColorStop(0, 'rgba(58,40,96,0.92)');
    g.addColorStop(0.45, 'rgba(196,86,106,0.85)');
    g.addColorStop(0.8, 'rgba(244,164,76,0.85)');
    g.addColorStop(1, 'rgba(250,206,120,0.85)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 380);
  });
  // the warehouse: corrugated siding
  tile(scene, 'trucker_shed', 128, 200, (c) => {
    rect(c, 0, 0, 128, 200, 'grey');
    wash(c, 0, 0, 128, 200, 'rgba(200,214,226,0.32)');
    for (let x = 0; x < 128; x += 16) {
      c.fillStyle = 'rgba(255,255,255,0.18)';
      c.fillRect(x, 0, 5, 200);
      c.fillStyle = 'rgba(20,20,30,0.2)';
      c.fillRect(x + 10, 0, 4, 200);
    }
  });
  // a dock door, rolled down
  makePaperArt(scene, 'trucker_bay', 136, 170, (c) => {
    rect(c, 0, 0, 136, 170, 'black');
    rect(c, 8, 8, 120, 162, 'white');
    wash(c, 8, 8, 120, 162, 'rgba(120,130,140,0.25)');
    c.fillStyle = 'rgba(30,30,40,0.3)';
    for (let y = 16; y < 170; y += 11) c.fillRect(8, y, 120, 2);
    glued(c, () => { rr(c, 52, 140, 32, 8, 3); fillPaper(c, 'grey'); });
  }, { border: 2.2, ax: 68, ay: 170 });
  // the steel frame across the top of the stage, and its posts
  tile(scene, 'trucker_beam', 128, 36, (c) => {
    rect(c, 0, 0, 128, 36, 'brown');
    wash(c, 0, 0, 128, 36, 'rgba(80,30,10,0.25)');
    rect(c, 0, 0, 128, 7, 'brown');
    rect(c, 0, 29, 128, 7, 'brown');
    wash(c, 0, 0, 128, 7, 'rgba(0,0,0,0.25)');
    wash(c, 0, 29, 128, 7, 'rgba(0,0,0,0.25)');
    c.fillStyle = 'rgba(40,20,10,0.6)';
    for (let x = 8; x < 128; x += 20) { circle(c, x, 3.5, 2); c.fill(); circle(c, x, 32.5, 2); c.fill(); }
  });
  makePaperArt(scene, 'trucker_post', 28, 300, (c) => {
    rect(c, 0, 0, 28, 300, 'brown');
    rect(c, 9, 0, 10, 300, 'brown');
    wash(c, 9, 0, 10, 300, 'rgba(0,0,0,0.28)');
    c.fillStyle = 'rgba(40,20,10,0.6)';
    for (let y = 10; y < 300; y += 26) { circle(c, 4, y, 1.8); c.fill(); circle(c, 24, y, 1.8); c.fill(); }
  }, { border: 2, ax: 14, ay: 300 });
  // the face of the dock, with its edge painted in warning stripes
  tile(scene, 'trucker_dock', 128, 60, (c) => {
    rect(c, 0, 0, 128, 60, 'grey');
    wash(c, 0, 0, 128, 60, 'rgba(240,236,226,0.45)');
    c.save();
    c.beginPath(); c.rect(0, 0, 128, 10); c.clip();
    rect(c, 0, 0, 128, 10, 'yellow');
    c.fillStyle = DARK;
    for (let x = -16; x < 140; x += 16) { c.beginPath(); c.moveTo(x, 10); c.lineTo(x + 8, 10); c.lineTo(x + 18, 0); c.lineTo(x + 10, 0); c.closePath(); c.fill(); }
    c.restore();
    glued(c, () => { rr(c, 44, 18, 40, 34, 4); fillPaper(c, 'black'); });
  });
  // dirt, gravel and tyre tracks
  tile(scene, 'trucker_dirt', 160, 160, (c) => {
    rect(c, 0, 0, 160, 160, 'brown');
    wash(c, 0, 0, 160, 160, 'rgba(235,200,150,0.32)');
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = rnd() > 0.5 ? 'rgba(255,240,220,0.35)' : 'rgba(50,30,15,0.35)';
      ellipse(c, rnd() * 160, rnd() * 160, 1 + rnd() * 2.5, 1 + rnd() * 1.6);
      c.fill();
    }
    c.strokeStyle = 'rgba(50,30,15,0.18)';
    c.lineWidth = 9;
    for (const y of [46, 64]) { c.beginPath(); c.moveTo(0, y); c.lineTo(160, y + 4); c.stroke(); }
  });
  // a big rig, parked, nose to the left
  makePaperArt(scene, 'trucker_rig', 360, 236, (c) => {
    // the frame, the fuel tank and the stacks
    rect(c, 20, 168, 330, 16, 'black');
    glued(c, () => { rr(c, 196, 150, 64, 28, 12); fillPaper(c, 'white'); });
    for (const x of [262, 280]) glued(c, () => { rr(c, x, 18, 9, 150, 4); fillPaper(c, 'white'); });
    // the sleeper and the cab
    glued(c, () => { rr(c, 196, 44, 150, 128, 8); fillPaper(c, 'red'); });
    glued(c, () => { poly(c, [120, 70, 150, 34, 200, 34, 200, 170, 120, 170]); fillPaper(c, 'red'); });
    glued(c, () => { poly(c, [136, 74, 156, 46, 190, 46, 190, 86, 136, 86]); fillPaper(c, 'sky'); });
    // the long nose, its grille and bumper
    glued(c, () => { rr(c, 12, 92, 130, 78, 10); fillPaper(c, 'red'); });
    glued(c, () => { rr(c, 2, 88, 22, 84, 4); fillPaper(c, 'white'); });
    c.fillStyle = 'rgba(30,30,40,0.35)';
    for (let y = 94; y < 168; y += 7) c.fillRect(5, y, 16, 3);
    glued(c, () => { rr(c, 0, 172, 40, 12, 3); fillPaper(c, 'white'); });
    glued(c, () => { circle(c, 30, 100, 8); fillPaper(c, 'yellow'); });
    strokePaper(c, [30, 128, 140, 128], 'white', 4);
    // wheels
    for (const x of [64, 238, 312]) {
      glued(c, () => { circle(c, x, 196, 34); fillPaper(c, 'black'); });
      circle(c, x, 196, 16);
      fillPaper(c, 'white');
      c.fillStyle = DARK;
      circle(c, x, 196, 5);
      c.fill();
    }
  }, { border: 2.4, ax: 180, ay: 230 });
  for (const [key, colour] of [['trucker_drum', 'blue'], ['trucker_drum_red', 'red']] as const) drum(scene, key, colour);
  makePaperArt(scene, 'trucker_pallet', 116, 52, (c) => {
    for (const y of [0, 26]) {
      rect(c, 0, y + 4, 116, 8, 'manila');
      rect(c, 0, y + 18, 116, 8, 'manila');
      for (const x of [4, 52, 100]) rect(c, x, y + 12, 12, 6, 'brown');
    }
  }, { border: 2, ax: 58, ay: 52 });
}

function drum(scene: Phaser.Scene, key: string, colour: Paper): void {
  makePaperArt(scene, key, 60, 86, (c) => {
    rr(c, 2, 2, 56, 84, 6);
    fillPaper(c, colour);
    for (const y of [22, 62]) { c.beginPath(); c.rect(2, y, 56, 5); fillPaper(c, 'black'); }
    ellipse(c, 30, 6, 26, 5);
    fillPaper(c, 'grey');
    wash(c, 10, 2, 8, 84, 'rgba(255,255,255,0.16)');
  }, { border: 2, ax: 30, ay: 86 });
}

// ---- the crowd up on the dock --------------------------------------------------------------

/** Who is watching: hard hats and caps, vests and flannel. Each is drawn cheering. */
const FANS: { o: Outfit; up: 'both' | 'one' }[] = [
  { o: { skin: 'manila', shirt: 'grey', sleeves: 'short', legs: 'blue', boots: 'brown', belly: 10, arm: 15, leg: 20, vest: true, head: { hat: 'hardhat', hatColour: 'yellow', hair: 'brown', beard: false } }, up: 'both' },
  { o: { skin: 'brown', shirt: 'blue', sleeves: 'long', legs: 'blue', boots: 'black', belly: 18, arm: 16, leg: 21, check: true, head: { hat: 'cap', hatColour: 'blue', hair: 'black', beard: true } }, up: 'one' },
  { o: { skin: 'manila', shirt: 'green', sleeves: 'short', legs: 'grey', boots: 'black', belly: 6, arm: 14, leg: 19, vest: true, head: { hat: 'hardhat', hatColour: 'white', hair: 'black', beard: false } }, up: 'both' },
  { o: { skin: 'brown', shirt: 'white', sleeves: 'short', legs: 'grey', boots: 'brown', belly: 8, arm: 15, leg: 20, vest: true, head: { hat: 'none', hatColour: 'black', hair: 'black', beard: false } }, up: 'one' },
  { o: { skin: 'manila', shirt: 'red', sleeves: 'long', legs: 'blue', boots: 'brown', belly: 22, arm: 17, leg: 22, check: true, head: { hat: 'cap', hatColour: 'green', hair: 'grey', beard: true } }, up: 'both' },
  { o: { skin: 'manila', shirt: 'brown', sleeves: 'short', legs: 'blue', boots: 'black', belly: 12, arm: 15, leg: 20, head: { hat: 'hardhat', hatColour: 'yellow', hair: 'manila', beard: false } }, up: 'one' },
];

function buildCrowd(scene: Phaser.Scene): void {
  const both: Pose = {
    feet: [[-22, 0], [24, 0]], knees: [[-20, -52], [22, -52]], hips: [[-20, -100], [20, -100]],
    shoulders: [[-30, -184], [34, -184]], elbows: [[-56, -214], [60, -214]], hands: [[-46, -262], [52, -262]],
    chin: [2, -206], tilt: 0, mouth: 'yell',
  };
  const one: Pose = { ...both, elbows: [[-58, -150], [60, -222]], hands: [[-34, -110], [42, -268]], chin: [4, -206], tilt: 0.08 };
  FANS.forEach((f, i) => {
    makePaperArt(scene, `trucker_fan${i}`, 92, 150, (c) => {
      c.translate(46, 146);
      c.scale(0.5, 0.5);
      if (i % 2) c.scale(-1, 1);
      figure(c, f.up === 'both' ? both : one, f.o);
    }, { border: 1.8, ax: 46, ay: 146 });
  });
}

// ---- the faces seen close up -----------------------------------------------------------------

function buildFaces(scene: Phaser.Scene): void {
  // the trucker's head, big, for the VS screen
  makePaperArt(scene, 'trucker_mug', 230, 250, (c) => {
    c.translate(96, 238);
    c.scale(3.2, 3.2);
    drawnHead(c, TRUCKER_LOOK.head!, 'yell', true);
  }, { border: 3 });
  // Bill's, which are photos (index.ts makes them big from his faces): paper only if those are missing
  for (const [key, open] of [['trucker_closeup_mad', false], ['trucker_closeup_shock', true]] as const) {
    makePaperArt(scene, key, 170, 200, (c) => {
      glued(c, () => { ellipse(c, 85, 104, 72, 92); fillPaper(c, 'manila'); });
      glued(c, () => { ellipse(c, 85, 36, 66, 34); fillPaper(c, 'white'); });
      c.fillStyle = DARK;
      for (const x of [58, 112]) { circle(c, x, 92, open ? 11 : 6); c.fill(); }
      ellipse(c, 85, 150, open ? 22 : 26, open ? 26 : 5);
      c.fill();
    }, { border: 3 });
  }
}

// ---- words ---------------------------------------------------------------------------------------

function buildWords(scene: Phaser.Scene): void {
  makeWord(scene, 'word_trucker_outside', "LET'S TAKE THIS OUTSIDE!", 'red', 'yellow', 520, 46, 61);
  makeWord(scene, 'word_trucker_bam', 'BAM!', 'yellow', 'red', 170, 58, 62);
  makeWord(scene, 'word_trucker_scratch', 'SCRRRATCH!', 'white', 'black', 330, 50, 63);
  makeWord(scene, 'word_trucker_truce', 'TRUCE!', 'blue', 'white', 290, 72, 64);
  makeWord(scene, 'word_trucker_ooh', 'OOOOH!', 'white', 'red', 170, 40, 65);
  makeWord(scene, 'word_trucker_newplan', 'NEW PLAN!', 'yellow', 'red', 420, 76, 66);
  makeWord(scene, 'word_trucker_slap', 'SLAP!', 'red', 'white', 126, 36, 67);
  makeWord(scene, 'word_trucker_crack', 'CRACK!', 'white', 'black', 126, 32, 68);
  makeWord(scene, 'word_trucker_yeah', 'YEAH!', 'yellow', 'black', 116, 32, 69);
  makeWord(scene, 'word_trucker_kssh', 'KSSHHH', 'grey', 'white', 136, 30, 70);
  makeWord(scene, 'word_trucker_stomp', 'STOMP', 'brown', 'white', 130, 32, 71);
  makeWord(scene, 'word_trucker_hmph', 'HMPH.', 'cream', 'black', 112, 32, 72);
}
