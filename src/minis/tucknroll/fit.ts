import { FROM } from '../../art/sticker';
import { BALL, Boy, GUARD, SIT, TABLE } from './art';
import { CUT } from './cut';
import { ROOM, SEAT, SUB, SUB_AT, V } from './layout';

/** Where things are on the pictures the game has: the photos where they have come (cut.py measured
 *  them, ./cut.ts), and the paper stand-ins where they have not (a page that could not fetch its
 *  photos plays in paper). Each is asked once, when the game is put on the page. */

/** Whether a picture is a photo now (and not the paper it takes the place of). */
export const isPhoto = (key: string): boolean => !!FROM[key];

/** The STOP sign is drawn this much bigger than it is in her hand in the photo, so that it is plainly
 *  in the way. */
export const STOP_SIZE = 1.5;

export interface CarFit {
  w: number;
  /** Where a chin goes in each window (Mom's at the wheel, Christian's in the back door, Branson's at the back). */
  windows: Record<'mom' | 'christian' | 'branson', V>;
  wheels: V[];
  tyre: number;
  door: { x0: number; x1: number; y0: number; y1: number };
  /** How tall a head is in a window. */
  head: number;
}

/** The Suburban: everything from its anchor, the middle of it at the bottom of its wheels. */
export function carFit(): CarFit {
  if (isPhoto('tucknroll_sub')) {
    const c = CUT.sub;
    return { w: c.w, windows: c.windows as Record<'mom' | 'christian' | 'branson', V>, wheels: c.wheels as V[], tyre: c.tyre, door: c.door, head: c.head };
  }
  return {
    w: SUB.w, windows: { mom: SUB_AT.mom, christian: SUB_AT.christian, branson: SUB_AT.branson },
    wheels: SUB_AT.wheels, tyre: SUB_AT.wheelR, door: SUB_AT.door, head: SUB_AT.head,
  };
}

/** A boy rolled up: where his chin goes from the middle he turns round, and how tall his head is. */
export function ballFit(who: Boy): { chin: V; head: number } {
  return isPhoto(`tucknroll_ball_${who}`) ? { chin: CUT.ball[who].chin as V, head: CUT.ball[who].head } : { chin: BALL.chin, head: BALL.head };
}

/** A boy at his desk: where his chin goes from where he sits, and how tall his head is. */
export function sitFit(who: Boy): { chin: V; head: number } {
  return isPhoto(`tucknroll_sit_${who}`) ? { chin: CUT.sit[who].chin as V, head: CUT.sit[who].head } : { chin: SIT.chin, head: SIT.head };
}

/** A desk and its chair: how high the seat is, how far behind the desk's middle somebody sits (so
 *  that the hand they hold out is on the desk), and where the chair's middle is from where they sit. */
export function seatFit(): { high: number; behind: number; chair: number } {
  if (isPhoto('tucknroll_desk') && isPhoto('tucknroll_sit_christian')) return { high: SEAT.high, behind: CUT.sit.christian.reach - 16, chair: 8 };
  return { high: SEAT.high, behind: SEAT.behind, chair: -6 };
}

/** The crossing guard: her grip on the sign's handle, from her feet; the middle of the sign from her
 *  grip, and how far across it is from its middle; and how much bigger than it was cut it is drawn. */
export function guardFit(): { hand: V; sign: V; r: number; size: number } {
  if (isPhoto('tucknroll_guard') && isPhoto('tucknroll_stop')) {
    const s = CUT.stop;
    return { hand: CUT.guard.hand as V, sign: [s.sign[0] * STOP_SIZE, s.sign[1] * STOP_SIZE], r: s.r * STOP_SIZE, size: STOP_SIZE };
  }
  return { hand: GUARD.hand, sign: [GUARD.sign, 0], r: 30, size: 1 };
}

/** The book fair's table: how long, how high the underside of its top, and how high its top. */
export function tableFit(): { w: number; under: number; top: number } {
  return isPhoto('tucknroll_table') ? { w: CUT.table.w, under: TABLE.under, top: CUT.table.top } : TABLE;
}

/** The classroom: the photo of its front wall (with its own board), set so that its floor meets the
 *  wall at ROOM.floorLine; or the paper one. */
export function roomFit(): { photo: boolean; y: number; tall: number } {
  return isPhoto('tucknroll_room') ? { photo: true, y: ROOM.floorLine - CUT.room.floor, tall: CUT.room.h } : { photo: false, y: -12, tall: 573 };
}
