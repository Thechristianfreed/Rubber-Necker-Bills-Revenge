import Phaser from 'phaser';
import { cutText } from '../../art/paper';
import { Ctx, makePhotoTile } from '../../art/sticker';
import { MiniGame, Piece } from '../kit';
import { buildArt } from './art';
import { CUT } from './cut';
import { SCHOOL_TALL } from './layout';
import { TucknrollMini } from './TucknrollMini';

type Held = { h: number; at: number[] };
const at = (p: { at: number[] }) => p.at as [number, number];
/** Something standing on the floor, or somebody: as tall as cut.py says, held where it says. */
const piece = (key: string, file: string, p: Held, border = 2.2): Piece => ({ key: `tucknroll_${key}`, file, h: p.h, border, anchor: at(p) });

/** The school's sign came blank: the game letters it, in the blue of it. */
const lettered = (c: Ctx, w: number, h: number) => {
  const [x0, y0, x1, y1] = CUT.sign.panel, mx = ((x0 + x1) / 2) * w, top = y0 * h, tall = (y1 - y0) * h;
  cutText(c, 'PLACER', mx, top + tall * 0.34, tall * 0.36, 'white');
  cutText(c, 'ELEMENTARY', mx, top + tall * 0.74, tall * 0.27, 'yellow');
};

const sub = CUT.sub, door = sub.door;

/** The photos of this game: each takes the place of the paper stand-in with the same key. The
 *  files are in ./assets, cut by ./cut.py from what the owner made (TR1 to TR11, in
 *  art-src/games/tucknroll); where each is held and how big, ./cut.ts. Every key starts with
 *  "tucknroll_". */
const PIECES: Piece[] = [
  // the Suburban, its back door by itself (hinged at its front edge), and a wheel to turn over its own
  { key: 'tucknroll_sub', file: 'sub.png', w: sub.w, border: 2.6, anchor: at(sub) },
  { key: 'tucknroll_sub_door', file: 'sub-door.png', w: door.x1 - door.x0, border: 0, anchor: [1, 0.5] },
  { key: 'tucknroll_wheel', file: 'sub-wheel.png', w: sub.tyre * 2 * (175 / 172), border: 0, anchor: [0.5, 0.5] },
  // Christian and Branson, rolled up and sitting (their own faces go on at the chin)
  ...(['christian', 'branson'] as const).flatMap((who): Piece[] => [
    piece(`ball_${who}`, `ball-${who}.png`, CUT.ball[who]),
    piece(`sit_${who}`, `sit-${who}.png`, CUT.sit[who]),
  ]),
  // the crossing guard, and her STOP sign (held at her grip on its handle)
  piece('guard', 'guard.png', CUT.guard),
  piece('stop', 'stop.png', CUT.stop, 1.8),
  // four children in the hall, two in the class, and the teacher
  ...CUT.kids.map((p, i) => piece(`kid${i}`, `kid${i}.png`, p)),
  ...CUT.mates.map((p, i) => piece(`mate${i}`, `mate${i}.png`, p)),
  piece('teacher', 'teacher.png', CUT.teacher[0]),
  piece('teacher_point', 'teacher-point.png', CUT.teacher[1]),
  // outside the school, and in it
  { ...piece('sign', 'sign.png', CUT.sign, 2.4), decorate: lettered },
  ...(['backpack', 'can', 'sprinkler', 'flag', 'bucket', 'wetfloor', 'table', 'desk', 'chair'] as const).map((k) => piece(k, `${k}.png`, CUT[k])),
];

/** The school's front, behind the lawn (it repeats); and the classroom, the whole of its front wall. */
function photos(scene: Phaser.Scene, loaded: Map<string, HTMLImageElement>): void {
  const school = loaded.get('school.jpg'), room = loaded.get('room.jpg');
  if (school) makePhotoTile(scene, 'tucknroll_school', school, SCHOOL_TALL, true);
  if (room) makePhotoTile(scene, 'tucknroll_room', room, CUT.room.h, true);
}

/** TUCK 'N ROLL. Mom peels out in the Suburban outside Placer Elementary, opens the door,
 *  and Christian and Branson tuck 'n roll all the way to the classroom, before the bell. */
export const tucknroll: MiniGame = {
  id: 'tucknroll', make: (host) => new TucknrollMini(host), art: buildArt, pieces: PIECES, files: ['school.jpg', 'room.jpg'], photos,
};
