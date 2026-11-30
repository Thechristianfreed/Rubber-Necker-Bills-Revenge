import { Doll } from '../../art/fight';

/** Where things are in "The Penguin": what the art and the game both have to agree on.
 *  Everything is in the game's own pixels (the page is 540 tall, and 880 to 1240 wide).
 *
 *  What is written here is the paper: how the stand-ins are drawn. When photos come, the
 *  numbers that belong to a photo (where a chin is, where the aisles are in the picture of
 *  the store) are written by cut.py into a cut.ts beside this file, as the other games do. */

type V = [number, number];

// ---- inside the store -----------------------------------------------------------------------------

/** Where everybody's feet are: the front edge of the shelves meets the floor here. */
export const FLOOR = 440;
/** How far down the page the shelves start (above them, the ceiling and its lights). */
export const SHELF_TOP = 44;
/** How wide the opening of an aisle is drawn, and how many of them the manager looks down. */
export const AISLE_W = 108;
export const AISLES = 4;
/** What each aisle is, on the sign over it, left to right. */
export const SIGNS = ['PAINT', 'PLUMBING', 'HARDWARE', 'GARDEN'];

/** The display of paint cans at the left that he hides behind: its middle, and how far right
 *  of that it gives cover (anybody standing up further right than this can be seen). */
export const CANS_X = 112;
export const COVER = 168;
/** Where he stands when he steps out to run. */
export const START_X = 146;

/** Where the aisles open on to the main aisle, for a page `w` wide: the last one is the first the
 *  manager looks down (he comes in from the right). */
export function aisles(w: number): number[] {
  // (the last stops well short of the right of the page: he is bowled over to the right of where he stood)
  const first = 330, last = w - 210, out: number[] = [];
  for (let i = 0; i < AISLES; i++) out.push(first + ((last - first) * i) / (AISLES - 1));
  return out;
}

/** Bill, on his stepladder between the first two aisles, stocking a shelf. */
export function billX(w: number): number {
  const [a, b] = aisles(w);
  return (a + b) / 2;
}
/** How high the step he stands on is. */
export const STEP = 50;

// ---- the people -----------------------------------------------------------------------------------

/** How tall a head is, hair to chin: the two of them, and Bill's (whose face is his own, from
 *  everybody's set: docs/characters.md). */
export const HEAD = 58;
export const BILL_HEAD = 76;
/** How far under the middle of a paper doll's head its chin is. */
export const CHIN = 25;

/** Where the chin is on a paper doll, from the spot it stands on, and how far the head tips. */
export function chinOf(p: Doll): { x: number; y: number; tilt: number } {
  return { x: p.head[0] - Math.sin(p.tilt) * CHIN, y: p.head[1] + Math.cos(p.tilt) * CHIN, tilt: p.tilt };
}

/** The Penguin: the guy Bill worked with. Lanky, in the store's apron. He faces right (the way he
 *  runs and slides); turned round, he faces left. Lying down he is held by the spot on the floor
 *  under his belly, and his head is the end that goes first. */
export const GUY: Record<string, Doll> = {
  stand: {
    hips: [[-12, -116], [12, -116]], knees: [[-14, -58], [14, -58]], feet: [[-18, 0], [20, 0]],
    shoulders: [[-24, -192], [24, -192]], elbows: [[-32, -150], [32, -150]], hands: [[-30, -110], [34, -110]],
    head: [2, -232], tilt: 0,
  },
  // crouched behind the paint cans, hands on top of them, peeping over
  hide: {
    hips: [[-38, -62], [-16, -64]], knees: [[2, -66], [18, -62]], feet: [[-32, 0], [-6, 0]],
    shoulders: [[-26, -126], [8, -128]], elbows: [[-4, -106], [26, -108]], hands: [[-14, -130], [12, -132]],
    head: [-8, -166], tilt: 0.06,
  },
  run1: {
    hips: [[-10, -112], [12, -112]], knees: [[-40, -72], [36, -84]], feet: [[-74, -40], [46, -12]],
    shoulders: [[2, -186], [30, -188]], elbows: [[-26, -160], [54, -162]], hands: [[-34, -128], [70, -186]],
    head: [38, -224], tilt: 0.16,
  },
  run2: {
    hips: [[-10, -112], [12, -112]], knees: [[34, -80], [-36, -70]], feet: [[44, -10], [-68, -36]],
    shoulders: [[2, -186], [30, -188]], elbows: [[52, -164], [-24, -158]], hands: [[66, -186], [-30, -126]],
    head: [38, -224], tilt: 0.16,
  },
  // flat on his belly, head first and chin up, arms back along his sides like a penguin's flippers
  slide: {
    hips: [[-34, -6], [-34, -34]], knees: [[-80, -8], [-80, -32]], feet: [[-120, -22], [-118, -46]],
    shoulders: [[52, -8], [52, -40]], elbows: [[16, -2], [18, -50]], hands: [[-22, -2], [-18, -56]],
    head: [94, -44], tilt: 1.02,
  },
  // half way up off the floor, quick as you like
  up: {
    hips: [[-22, -66], [0, -68]], knees: [[18, -64], [34, -56]], feet: [[-28, 0], [10, 0]],
    shoulders: [[-8, -136], [24, -138]], elbows: [[6, -100], [34, -98]], hands: [[18, -70], [40, -62]],
    head: [16, -176], tilt: 0.14,
  },
  // strolling off: hands in his pockets, leaning back, not a care in the world
  stroll1: {
    hips: [[-10, -116], [12, -116]], knees: [[-24, -60], [22, -60]], feet: [[-38, -4], [34, 0]],
    shoulders: [[-26, -192], [20, -192]], elbows: [[-38, -150], [30, -152]], hands: [[-18, -118], [16, -118]],
    head: [-6, -232], tilt: -0.1,
  },
  stroll2: {
    hips: [[-10, -116], [12, -116]], knees: [[-4, -58], [4, -60]], feet: [[-8, 0], [12, -6]],
    shoulders: [[-26, -194], [20, -194]], elbows: [[-38, -152], [30, -154]], hands: [[-18, -120], [16, -120]],
    head: [-6, -234], tilt: -0.1,
  },
  // caught: shoulders up round his ears, hands behind his back
  caught: {
    hips: [[-12, -114], [12, -114]], knees: [[-8, -56], [8, -56]], feet: [[-14, 0], [14, 0]],
    shoulders: [[-20, -184], [20, -184]], elbows: [[-30, -150], [30, -150]], hands: [[-10, -124], [10, -124]],
    head: [0, -220], tilt: 0.12,
  },
};

/** The manager: a white short-sleeved shirt and a tie. He faces right as drawn; he comes in from the
 *  right, so for most of it he is turned round, facing left. */
export const BOSS: Record<string, Doll> = {
  walk1: {
    hips: [[-14, -114], [14, -114]], knees: [[-30, -62], [24, -60]], feet: [[-50, -10], [34, 0]],
    shoulders: [[-24, -190], [30, -190]], elbows: [[-40, -152], [44, -158]], hands: [[-40, -116], [48, -124]],
    head: [10, -232], tilt: 0.08,
  },
  walk2: {
    hips: [[-14, -114], [14, -114]], knees: [[22, -62], [-26, -60]], feet: [[30, 0], [-46, -8]],
    shoulders: [[-24, -190], [30, -190]], elbows: [[-38, -156], [46, -152]], hands: [[-44, -120], [44, -114]],
    head: [10, -232], tilt: 0.08,
  },
  // one hand shading his eyes, the other on his hip, leaning in: where IS he?
  look: {
    hips: [[-14, -114], [14, -114]], knees: [[-20, -58], [22, -58]], feet: [[-28, 0], [30, 0]],
    shoulders: [[-20, -188], [32, -186]], elbows: [[-48, -150], [62, -212]], hands: [[-20, -120], [40, -264]],
    head: [16, -228], tilt: 0.1,
  },
  // from behind, hands on his hips, looking down an aisle
  peer: {
    hips: [[-16, -114], [16, -114]], knees: [[-22, -58], [22, -58]], feet: [[-30, 0], [30, 0]],
    shoulders: [[-30, -190], [30, -190]], elbows: [[-58, -150], [58, -150]], hands: [[-22, -122], [22, -122]],
    head: [0, -232], tilt: 0,
  },
  // pointing: THERE you are
  point: {
    hips: [[-14, -114], [14, -114]], knees: [[-20, -58], [22, -58]], feet: [[-30, 0], [32, 0]],
    shoulders: [[-24, -188], [30, -190]], elbows: [[-38, -150], [70, -184]], hands: [[-30, -112], [108, -180]],
    head: [8, -230], tilt: 0.04,
  },
  // up in the air, his feet gone from under him: held by his middle
  fly: {
    hips: [[-14, -116], [14, -116]], knees: [[-52, -150], [46, -158]], feet: [[-64, -206], [78, -196]],
    shoulders: [[-26, -190], [28, -190]], elbows: [[-70, -186], [72, -176]], hands: [[-104, -210], [104, -150]],
    head: [4, -232], tilt: 0, hold: [0, -150],
  },
  // flat on his back, legs in the air
  flat: {
    hips: [[24, -6], [24, -30]], knees: [[52, -46], [62, -40]], feet: [[84, -64], [94, -58]],
    shoulders: [[-56, -8], [-56, -34]], elbows: [[-80, -16], [-30, -50]], hands: [[-112, -10], [-14, -78]],
    head: [-92, -26], tilt: -1.5,
  },
  // sitting up on the floor, legs out in front, propped on his hands: what was THAT?
  sit: {
    hips: [[-20, -12], [6, -16]], knees: [[44, -36], [56, -30]], feet: [[96, -6], [104, 0]],
    shoulders: [[-34, -88], [-6, -90]], elbows: [[-56, -50], [12, -54]], hands: [[-62, -8], [30, -16]],
    head: [-18, -128], tilt: -0.08,
  },
  // on his feet again, arms out: WHAT JUST HAPPENED?
  fume: {
    hips: [[-16, -114], [16, -114]], knees: [[-22, -58], [22, -58]], feet: [[-32, 0], [32, 0]],
    shoulders: [[-28, -190], [28, -190]], elbows: [[-70, -176], [70, -176]], hands: [[-92, -212], [92, -212]],
    head: [0, -232], tilt: 0,
  },
};

/** Bill, stocking a shelf from his stepladder (his feet are on the step, at the spot), and leaning
 *  on it to watch. He faces right as drawn, and is turned round to face whoever is talking. */
export const BILL: Record<string, Doll> = {
  stock: {
    hips: [[-12, -116], [12, -116]], knees: [[-12, -58], [14, -58]], feet: [[-16, 0], [18, 0]],
    shoulders: [[-24, -192], [24, -192]], elbows: [[-34, -150], [44, -226]], hands: [[-26, -112], [44, -272]],
    head: [4, -232], tilt: -0.08,
  },
  lean: {
    hips: [[-12, -116], [12, -116]], knees: [[-12, -58], [14, -58]], feet: [[-16, 0], [18, 0]],
    shoulders: [[-22, -190], [26, -190]], elbows: [[-36, -150], [52, -158]], hands: [[-28, -114], [36, -136]],
    head: [8, -230], tilt: 0.14,
  },
};

/** How a paper body is drawn: the big picture each pose is on, and where on it the spot it
 *  stands on is. */
export const BODY_W = 300;
export const BODY_H = 300;
export const BODY_AX = 150;
export const BODY_AY = 290;

/** The slide, and the run up to it: how fast he picks up speed while a finger is down, how fast
 *  he can go, and how quickly the floor slows him down once he is on his belly. A finger kept
 *  down for t seconds (up to the top speed) carries him about 1816 t² pixels, running and
 *  sliding together. */
export const RUN = { accel: 1000, top: 760, friction: 380 };
/** Going any slower than this he is not sliding: he has stopped. And going at least this fast
 *  when he reaches the manager, the manager goes over (any slower and he just stops at his heels). */
export const STOPPED = 26;
export const BOWLS = 90;
/** How far in front of the spot under his belly the top of his head is, lying down. */
export const NOSE = 120;
/** How close the manager's feet are to the spot he stands on, either side. */
export const HEELS = 30;

/** The manager: how fast he walks, how long he looks down each aisle (and the moment's warning
 *  before he turns round), and how near he has to be to notice somebody lying on the floor. */
export const BOSS_WALK = 118;
export const PEER = [1.7, 1.6, 1.5, 1.4];
export const WARN = 0.45;
export const NEAR = 190;
/** How many times he can catch sight of somebody before he knows who it is. */
export const DOUBTS = 3;
/** How long there is to get up again, once he is down, before he sits up and sees who did it. */
export const GETUP = 1.7;

/** The two bots: how long each holds a finger down at each go (the careful one works it out). */
export const CLUMSY_HOLDS = [2.0, 0.16, 0.4];

/** On the paint cans' picture, from the spot it stands on: how tall it is. */
export const CANS_H = 132;

export type { V };
