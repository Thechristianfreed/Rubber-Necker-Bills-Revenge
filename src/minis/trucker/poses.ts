/** The poses in TAKE IT OUTSIDE, joint by joint: what the paper stand-ins are drawn
 *  from, and where a head hangs and a hand is until there are photos (then the
 *  photo's own numbers, in bodies.ts, are used instead).
 *
 *  x is to the right and y is down, from the spot on the floor the figure stands
 *  on. Everybody is written here facing right. Bill faces right in the game; the
 *  trucker faces left, so his stand-ins are drawn the other way round (and the game
 *  turns his x round too). */

export type V = [number, number];
/** What a hand is doing. */
export type Grip = 'fist' | 'open' | 'point' | 'thumb' | 'mic';
/** The trucker's mouth (Bill's face is a photo, hung on). */
export type Mouth = 'yell' | 'talk' | 'scowl' | 'flat' | 'smile';

export interface Pose {
  feet: [V, V];
  knees: [V, V];
  hips: [V, V];
  shoulders: [V, V];
  elbows: [V, V];
  hands: [V, V];
  /** The chin, which a head hangs from, and how far the head tips (radians, forward is more). */
  chin: V;
  tilt: number;
  grip?: [Grip, Grip];
  /** Which arms are drawn in front of the body: the near one only (as usual), both, or neither. */
  arms?: 'near' | 'both' | 'none';
  mouth?: Mouth;
}

const STAND = {
  feet: [[-30, 0], [32, 0]] as [V, V],
  knees: [[-26, -58], [28, -58]] as [V, V],
  hips: [[-24, -114], [24, -114]] as [V, V],
  shoulders: [[-38, -210], [42, -210]] as [V, V],
};
const HIP_L = { elbow: [-70, -164] as V, hand: [-40, -122] as V };

/** Bill. A big man: his head (a photo, about 74 tall from hair to chin) hangs at the chin. */
export const BILL: Record<string, Pose> = {
  // on the radio, the microphone up at his mouth
  mic: {
    ...STAND, elbows: [HIP_L.elbow, [64, -172]], hands: [HIP_L.hand, [34, -222]],
    chin: [6, -234], tilt: 0.06, grip: ['fist', 'mic'],
  },
  point: {
    ...STAND, elbows: [HIP_L.elbow, [92, -200]], hands: [HIP_L.hand, [138, -208]],
    chin: [10, -234], tilt: 0.1, grip: ['fist', 'point'],
  },
  // face to face: fists down at his sides, chin out
  yell: {
    ...STAND, shoulders: [[-30, -208], [48, -208]], elbows: [[-52, -160], [72, -166]], hands: [[-34, -118], [80, -124]],
    chin: [16, -232], tilt: 0.16,
  },
  stance: {
    feet: [[-54, 0], [56, 0]], knees: [[-52, -56], [54, -58]], hips: [[-20, -106], [26, -106]],
    shoulders: [[-30, -202], [46, -204]], elbows: [[8, -172], [76, -170]], hands: [[38, -218], [96, -214]],
    chin: [16, -226], tilt: 0.08, arms: 'both',
  },
  knuckles: {
    ...STAND, elbows: [[-16, -160], [76, -158]], hands: [[40, -180], [50, -174]],
    chin: [8, -234], tilt: 0.16, arms: 'both',
  },
  // hands on his hips while his head goes round (the game tips it)
  neck: {
    ...STAND, elbows: [[-74, -168], [78, -168]], hands: [[-42, -122], [46, -122]],
    chin: [4, -234], tilt: 0,
  },
  box: {
    feet: [[-60, 0], [52, 0]], knees: [[-52, -54], [48, -60]], hips: [[-14, -108], [30, -108]],
    shoulders: [[-20, -206], [54, -202]], elbows: [[14, -176], [106, -202]], hands: [[38, -218], [156, -206]],
    chin: [24, -228], tilt: 0.1, arms: 'both',
  },
  flex: {
    ...STAND, feet: [[-42, 0], [42, 0]], elbows: [[-86, -216], [94, -216]], hands: [[-74, -264], [82, -264]],
    chin: [4, -234], tilt: 0,
  },
  // what he has just heard
  shock: {
    feet: [[-30, 0], [38, 0]], knees: [[-30, -56], [30, -58]], hips: [[-30, -112], [18, -114]],
    shoulders: [[-54, -206], [26, -210]], elbows: [[-88, -218], [54, -234]], hands: [[-72, -262], [58, -276]],
    chin: [-12, -232], tilt: -0.2, grip: ['open', 'open'],
  },
  // both hands round behind him, over the seat of his pants, knees together
  cover: {
    feet: [[-16, 0], [24, 0]], knees: [[0, -58], [10, -58]], hips: [[-22, -110], [22, -110]],
    shoulders: [[-26, -202], [48, -204]], elbows: [[-62, -152], [-20, -150]], hands: [[-44, -112], [-36, -102]],
    chin: [18, -228], tilt: 0.12, grip: ['open', 'open'], arms: 'none',
  },
  sorry: {
    ...STAND, shoulders: [[-38, -214], [42, -214]], elbows: [[-64, -172], [68, -172]], hands: [[-84, -196], [96, -192]],
    chin: [4, -238], tilt: -0.1, grip: ['open', 'open'],
  },
  shake: {
    ...STAND, elbows: [HIP_L.elbow, [72, -172]], hands: [HIP_L.hand, [118, -160]],
    chin: [10, -234], tilt: 0.06, grip: ['fist', 'open'],
  },
};

const T_STAND = {
  feet: [[-28, 0], [28, 0]] as [V, V],
  knees: [[-24, -52], [24, -52]] as [V, V],
  hips: [[-22, -102], [22, -102]] as [V, V],
  shoulders: [[-32, -188], [38, -188]] as [V, V],
};
const T_HIP = { elbow: [-62, -146] as V, hand: [-36, -110] as V };

/** The angry trucker: smaller than Bill, and a great deal more motivated. His head is drawn on
 *  with the pose, until there are photos of him (his own face comes with each photo). */
export const TRUCKER: Record<string, Pose> = {
  storm: {
    feet: [[-46, -18], [36, 0]], knees: [[-36, -58], [26, -54]], hips: [[-20, -100], [22, -100]],
    shoulders: [[-26, -186], [42, -188]], elbows: [[-54, -150], [62, -150]], hands: [[-42, -112], [68, -114]],
    chin: [16, -208], tilt: 0.16, mouth: 'yell',
  },
  point: {
    ...T_STAND, elbows: [T_HIP.elbow, [80, -184]], hands: [T_HIP.hand, [126, -196]],
    chin: [10, -212], tilt: 0.08, grip: ['fist', 'point'], mouth: 'yell',
  },
  // leaning in, fists at his sides, chin out: the speech
  yell: {
    ...T_STAND, shoulders: [[-22, -184], [46, -186]], elbows: [[-36, -142], [64, -142]], hands: [[-26, -106], [72, -106]],
    chin: [26, -206], tilt: 0.26, mouth: 'yell',
  },
  // a fist shaken up by his head
  fist: {
    ...T_STAND, elbows: [T_HIP.elbow, [72, -178]], hands: [T_HIP.hand, [62, -232]],
    chin: [8, -212], tilt: -0.05, mouth: 'talk',
  },
  thumb: {
    ...T_STAND, elbows: [T_HIP.elbow, [66, -160]], hands: [T_HIP.hand, [22, -168]],
    chin: [6, -212], tilt: 0.04, grip: ['fist', 'thumb'], mouth: 'yell', arms: 'near',
  },
  knuckles: {
    ...T_STAND, elbows: [[-12, -142], [64, -142]], hands: [[42, -162], [50, -158]],
    chin: [12, -210], tilt: 0.14, arms: 'both', mouth: 'scowl',
  },
  folded: {
    ...T_STAND, elbows: [[-36, -142], [46, -140]], hands: [[30, -152], [-8, -150]],
    chin: [0, -212], tilt: -0.2, arms: 'both', mouth: 'flat',
  },
  shake: {
    ...T_STAND, elbows: [T_HIP.elbow, [64, -152]], hands: [T_HIP.hand, [106, -144]],
    chin: [8, -212], tilt: 0, grip: ['fist', 'open'], mouth: 'smile',
  },
  lunge: {
    feet: [[-62, 0], [52, -10]], knees: [[-40, -46], [58, -60]], hips: [[-14, -92], [24, -94]],
    shoulders: [[2, -170], [66, -176]], elbows: [[52, -176], [112, -180]], hands: [[98, -190], [152, -186]],
    chin: [54, -196], tilt: 0.36, grip: ['open', 'open'], arms: 'both', mouth: 'yell',
  },
};
