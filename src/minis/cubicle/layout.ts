import { Doll } from '../../art/fight';
import { ART, FROM } from '../../art/sticker';
import { CUT } from './cut';

/** Where things are in "Cubicle prison": what the art and the game both have to agree
 *  on. Everything is in the game's own pixels (the page is 540 tall, and 880 to 1240
 *  wide: `plan` spreads the office across whatever width there is).
 *
 *  Each person is a body and a head apart. The bodies are paper until there are photos
 *  of them; the heads are the brothers' own faces (everybody's set) and Dan's, cut from
 *  the photo the owner sent. Dan's body and his wife are that photo already: where a
 *  photo has taken a stand-in's place, its numbers come from cut.ts (cut.py writes it). */

export type V = [number, number];

/** The bottom edge of the drop ceiling; where the wall meets the carpet; where feet go. */
export const CEIL = 64;
export const SKIRT = 432;
export const FEET = 470;
/** How tall a head is, hair to chin, on everybody. */
export const HEAD = 62;
/** How high the seat of his chair is off the floor. */
export const SEAT_UP = 100;
/** The back wall of his cubicle, and the low one in front of Dan. */
export const PART = { w: 340, top: 200, foot: 456 };
export const LOW = { w: 150, top: 330 };
/** His desk: the top of it, how wide, and how far its picture reaches above that (the monitor). */
export const DESK = { top: 326, w: 170, above: 100, below: 142 };
/** The water cooler, and Dan's office door. */
export const COOLER = { w: 64, h: 172 };
export const DOOR = { w: 120, h: 256 };
/** Where the pivot of the dial over his door is, how high Dan's chin is, and the seat of the chair. */
export const DIAL_Y = 142;
export const DAN_Y = 196;
export const SEAT_Y = FEET - SEAT_UP;
/** The dial over Dan's door: how wide, and where its pivot is on it. */
export const DIAL = { w: 150, h: 100, px: 75, py: 72, r: 62 };

/** Where everybody and everything goes across a page W wide. */
export function plan(W: number) {
  const cx = Math.round(W * 0.44);
  return {
    branson: Math.round(W * 0.1),
    cooler: Math.round(W * 0.22),
    /** the middle of his cubicle, his chair in it, and the left end of his desk */
    cx,
    chair: cx - 40,
    desk: cx + 40,
    door: W - 172,
    dan: W - 264,
    wife: W - 60,
    lights: [W * 0.2, W * 0.5, W * 0.8],
  };
}
export type Plan = ReturnType<typeof plan>;

// ---- the people ---------------------------------------------------------------------------------

/** A paper body: how big its picture is, where on it the spot it is held by is, where the chin of
 *  its head goes from there, and how far the head tips. The doll is how it is drawn. */
export interface Body { w: number; h: number; ax: number; ay: number; chin: V; tilt: number; doll?: Doll }

/** Christian: in his chair (held at the middle of the seat), and loose (held by his feet, or by
 *  his hands, hanging from a light). He faces the camera, his head always does. */
const sitLegs = { hips: [[-16, -4], [16, -4]] as [V, V], knees: [[-24, 10], [24, 10]] as [V, V], feet: [[-28, 90], [28, 90]] as [V, V] };
export const CHRISTIAN: Record<string, Body> = {
  sit: {
    w: 160, h: 230, ax: 80, ay: 128, chin: [0, -92], tilt: 0,
    doll: { ...sitLegs, shoulders: [[-30, -76], [30, -76]], elbows: [[-40, -38], [40, -38]], hands: [[-26, -12], [26, -12]], head: [0, -116], tilt: 0 },
  },
  type: {
    w: 200, h: 230, ax: 80, ay: 128, chin: [4, -92], tilt: 0.06,
    doll: { ...sitLegs, shoulders: [[-28, -76], [32, -74]], elbows: [[-16, -36], [58, -44]], hands: [[30, -44], [92, -56]], head: [6, -116], tilt: 0.06 },
  },
  wriggle: {
    w: 200, h: 250, ax: 100, ay: 150, chin: [-1, -92], tilt: -0.06,
    doll: {
      hips: [[-16, -4], [16, -4]], knees: [[-34, 6], [30, 2]], feet: [[-54, 74], [46, 88]],
      shoulders: [[-30, -76], [30, -76]], elbows: [[-64, -100], [64, -98]], hands: [[-80, -138], [82, -134]], head: [0, -116], tilt: -0.06,
    },
  },
  run: {
    w: 220, h: 290, ax: 110, ay: 276, chin: [4, -204], tilt: 0.1,
    doll: {
      hips: [[-12, -112], [12, -112]], knees: [[-40, -70], [28, -62]], feet: [[-64, -26], [42, 0]],
      shoulders: [[-28, -186], [28, -186]], elbows: [[-60, -208], [54, -160]], hands: [[-66, -246], [80, -140]], head: [6, -228], tilt: 0.1,
    },
  },
  dance: {
    w: 200, h: 300, ax: 100, ay: 286, chin: [0, -204], tilt: -0.08,
    doll: {
      hips: [[-14, -112], [14, -112]], knees: [[-18, -58], [46, -108]], feet: [[-20, 0], [58, -62]],
      shoulders: [[-28, -186], [28, -186]], elbows: [[-62, -214], [60, -212]], hands: [[-58, -260], [62, -256]], head: [0, -228], tilt: -0.08,
    },
  },
  perch: {
    w: 170, h: 200, ax: 85, ay: 186, chin: [0, -142], tilt: 0.05,
    doll: {
      hips: [[-16, -52], [16, -52]], knees: [[-38, -90], [38, -90]], feet: [[-30, 0], [30, 0]],
      shoulders: [[-28, -124], [28, -124]], elbows: [[-48, -96], [48, -96]], hands: [[-34, -78], [34, -78]], head: [0, -166], tilt: 0.05,
    },
  },
  hang: {
    w: 180, h: 290, ax: 90, ay: 22, chin: [0, 64], tilt: 0,
    doll: {
      hands: [[-28, 0], [28, 0]], elbows: [[-36, 34], [36, 34]], shoulders: [[-28, 72], [28, 72]],
      hips: [[-14, 146], [14, 146]], knees: [[-28, 196], [36, 190]], feet: [[-44, 246], [60, 230]], head: [0, 44], tilt: 0,
    },
  },
};

/** Branson: standing, walking round the chair with the chain, diving (held at his middle),
 *  aiming the slingshot (his front hand holds it), and pleased with himself. */
const standLegs = { hips: [[-15, -112], [15, -112]] as [V, V], knees: [[-20, -58], [20, -58]] as [V, V], feet: [[-24, 0], [24, 0]] as [V, V] };
export const BRANSON: Record<string, Body> = {
  stand: {
    w: 170, h: 280, ax: 85, ay: 266, chin: [0, -204], tilt: 0,
    doll: { ...standLegs, shoulders: [[-30, -186], [30, -186]], elbows: [[-60, -142], [60, -142]], hands: [[-36, -116], [36, -116]], head: [0, -228], tilt: 0 },
  },
  smug: {
    w: 170, h: 280, ax: 85, ay: 266, chin: [0, -204], tilt: -0.05,
    doll: { ...standLegs, shoulders: [[-30, -186], [30, -186]], elbows: [[-40, -150], [40, -150]], hands: [[24, -158], [-24, -156]], head: [0, -228], tilt: -0.05 },
  },
  walk: {
    w: 200, h: 280, ax: 90, ay: 266, chin: [2, -204], tilt: 0.04,
    doll: {
      hips: [[-14, -112], [14, -112]], knees: [[-32, -62], [24, -58]], feet: [[-46, 0], [36, 0]],
      shoulders: [[-28, -186], [28, -186]], elbows: [[-4, -150], [44, -150]], hands: [[32, -136], [72, -142]], head: [2, -228], tilt: 0.04,
    },
  },
  lunge: {
    w: 300, h: 120, ax: 160, ay: 60, chin: [44, -2], tilt: Math.PI / 2,
    doll: {
      shoulders: [[24, -14], [24, 10]], elbows: [[62, -22], [62, 16]], hands: [[100, -28], [100, 22]],
      hips: [[-54, -8], [-54, 8]], knees: [[-102, -8], [-100, 14]], feet: [[-150, -20], [-146, 22]], head: [68, -2], tilt: Math.PI / 2,
    },
  },
  aim: {
    w: 220, h: 280, ax: 90, ay: 266, chin: [-4, -204], tilt: -0.04,
    doll: {
      hips: [[-14, -112], [14, -112]], knees: [[-30, -58], [30, -58]], feet: [[-46, 0], [46, 0]],
      shoulders: [[-26, -186], [28, -186]], elbows: [[-14, -158], [66, -180]], hands: [[14, -172], [106, -178]], head: [-4, -228], tilt: -0.04,
    },
  },
};

/** On Branson aiming, from his feet: where he holds the slingshot (by its handle). */
export const GRIP: V = [106, -178];
/** On the slingshot, from where it is held: the tips of its two prongs, where the band is tied. */
export const PRONGS: [V, V] = [[-14, -50], [14, -50]];

/** Where the middle of him is, on each loose pose, from the spot he is held by: what a tap has to
 *  be near to get him. */
export const MIDDLE: Record<string, V> = { run: [0, -130], dance: [0, -140], perch: [0, -100], hang: [0, 110] };

/** Dan, standing (paper, until a photo; held at the chin, as the photo of him is). */
export const DAN: Body = {
  w: 130, h: 244, ax: 65, ay: 20, chin: [0, 0], tilt: 0,
  doll: {
    hips: [[-17, 100], [17, 100]], knees: [[-20, 162], [20, 162]], feet: [[-22, 218], [22, 218]],
    shoulders: [[-34, 20], [34, 20]], elbows: [[-44, 82], [44, 82]], hands: [[-38, 140], [40, 140]], head: [0, -22], tilt: 0,
  },
};

/** His wife, Ms. Elevator Controls, in paper: how big, and where her display is (left, top,
 *  right, bottom, as fractions of her). The photo of her says its own. */
export const WIFE = { w: 88, h: 352, display: [0.33, 0.255, 0.66, 0.293] as [number, number, number, number] };

// ---- the map ------------------------------------------------------------------------------------

/** The office from the air, with the dump on three sides of it: how big the picture is, and
 *  (from its middle) where the pin is, and where on the dump the tags go and the two of them land. */
export const MAP = {
  w: 1300, h: 600,
  pin: [40, 30] as V,
  tags: [[200, -210], [370, 40], [-40, 220]] as V[],
  land: [[160, -190], [330, 70]] as V[],
};

// ---- paper, or the photo that has taken its place ----------------------------------------------

/** Whether one of this game's pictures is its photo yet (and not the paper it is drawn as until then). */
export const isPhoto = (name: string): boolean => !!FROM[`cubicle_${name}`];

/** A body: its picture, where its chin goes, and how far the head tips. */
export function bodyOf(who: string, pose: string): { key: string; chin: V; tilt: number } {
  if (who === 'dan') return { key: 'cubicle_dan', chin: [0, 0], tilt: 0 };
  const b = (who === 'christian' ? CHRISTIAN : BRANSON)[pose];
  return { key: `cubicle_${who}_${pose}`, chin: b.chin, tilt: b.tilt };
}

/** Where her display is on her, from where she is held (the foot of her dress), and how big. */
export function displayOn(): { x: number; y: number; w: number; h: number } {
  const a = ART.cubicle_wife;
  const [l, t, r, b] = isPhoto('wife') ? (CUT.wife.display as [number, number, number, number]) : WIFE.display;
  return { x: (l - 0.5) * a.w, y: -a.h + t * a.h, w: (r - l) * a.w, h: (b - t) * a.h };
}

/** How tall she is drawn (the pipes up out of the top of her go on to the ceiling). */
export const wifeTall = (): number => ART.cubicle_wife.h;
