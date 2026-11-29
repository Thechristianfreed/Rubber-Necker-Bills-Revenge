/** Where everything is in "Tuck 'n Roll", in the game's own pixels (the page is 540 tall).
 *
 *  The way to school is one long strip, seen from the side, that the boys roll along from
 *  left to right: the road, the kerb, the school's front walk, the front doors, the
 *  hallway, the classroom door, and the classroom. A place along it is a "world" x: how
 *  far it is from where the Suburban stops. The page shows the part of it the boys are in. */

export type V = [number, number];

/** The line the boys roll along, and the Suburban's wheels stand on. */
export const G = 458;
/** A boy rolled up into a ball is drawn this much bigger than his picture, and his middle is this
 *  far above the ground. */
export const BALL_SIZE = 1.22;
export const R = 45;
/** Christian (in front) is kept this far across the page; Branson rolls this far behind him... */
export const LEAD_AT = 0.3;
export const GAP = 112;
/** ...and never closer than this: any closer and he has run into him. */
export const BUMP = 80;
/** Branson is a little nearer the camera than his brother: this much lower on the page. */
export const NEARER = 5;

/** The far edge of the road (and the bottom of the houses behind it), and where the path the boys
 *  roll on begins: in front of that is the road, then the school's front walk. */
export const BACK = 380;
export const PATH = G - 10;

/** The Suburban: how big, and where its anchor is (the middle, at the bottom of its wheels). */
export const SUB = { w: 440, h: 176, ax: 220, ay: 174 };
/** Where things are on it, from its anchor: the window each of them is in (where a chin goes),
 *  its wheels, and its back door (hinged at its front edge, `hinge`). */
export const SUB_AT = {
  mom: [80, -98] as V,
  christian: [-24, -98] as V,
  branson: [-142, -98] as V,
  wheels: [[-128, -28], [136, -28]] as V[],
  wheelR: 28,
  door: { x0: -78, x1: 32, y0: -152, y1: -34 },
  /** How tall a head is in a window. */
  head: 46,
};
/** Where it stops for Mom to say her piece (its anchor). */
export const SUB_X = 120;

/** Where things are along the way. */
export const WAY = {
  /** Where Christian lands, out of the car (Branson lands behind him). */
  land: 260,
  /** The crosswalk, with its crossing guard. */
  guard: 980,
  /** The kerb, and after it the school's front walk and lawn. */
  kerb: 1520,
  /** The school sign, on the lawn. */
  sign: 1790,
  /** The school building, behind the lawn, from here. */
  school: 2000,
  backpack: 2060,
  /** The sprinkler, and the puddle on the walk in front of it. */
  puddle: 2620,
  flag: 2930,
  can: 3180,
  /** The front wall of the school, and its doors: inside from here. */
  wall1: 3660,
  bucket: 4180,
  /** The book fair's table, in the middle of the hall. */
  table: 4760,
  /** Four children in the hall, in a row. */
  kids: 5300,
  wetfloor: 5940,
  /** The classroom wall, and its door: the classroom from here. */
  wall2: 6440,
};

/** In the classroom, from its door: the desks (Branson's, and then Christian's, which is further in),
 *  the two other children's, the blackboard (its top left; the photo of the room has its own board
 *  there), the window (its top left), and the teacher. Where the floor meets the wall. */
export const ROOM = {
  branson: 600,
  christian: 820,
  mates: [180, 390] as number[],
  board: [340, 33] as V,
  window: [1170, 104] as V,
  teacher: 1060,
  /** How far in the page stops going with them (less, on a page so wide that it would show past the
   *  end of the room), and how far the room goes on. */
  stop: 515,
  end: 1493,
  floorLine: 430,
};

/** The school's front, behind the lawn: how tall it is drawn. */
export const SCHOOL_TALL = 210;

/** A desk and its chair: the top of the seat is this high, and a boy sitting in it has his seat
 *  this far behind the desk's front legs. */
export const SEAT = { high: 44, behind: 50 };

/** The doorways in the two walls: how tall, and how thick the wall is. */
export const DOORWAY = 168;
export const WALL = 64;
