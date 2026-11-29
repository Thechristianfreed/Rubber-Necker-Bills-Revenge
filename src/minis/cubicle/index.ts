import { MiniGame, Piece } from '../kit';
import { buildArt } from './art';
import { CubicleMini } from './CubicleMini';
import { CUT } from './cut';

/** The photos of this game: each takes the place of the paper stand-in with the same
 *  key. The files are in ./assets (cut by ./cut.py). Every key starts with "cubicle_".
 *
 *  So far, the photo the owner sent of Dan: his suit (his head off, held where his chin
 *  was), and his head (hung by the chin, the same size as everybody's faces). */
const PIECES: Piece[] = [
  { key: 'cubicle_dan', file: 'dan.png', h: CUT.dan.h, border: 2.4, anchor: CUT.dan.chin as [number, number] },
  { key: 'cubicle_dan_head', file: 'dan-head.png', h: CUT.danHead.h, border: 2.4, anchor: CUT.danHead.chin as [number, number] },
];

/** CUBICLE PRISON: Christian cannot stay in his seat, and Branson has to keep him in it
 *  (tackle him, chain him to it, and dose him with a slingshot) before their boss Dan blows. */
export const cubicle: MiniGame = { id: 'cubicle', make: (host) => new CubicleMini(host), art: buildArt, pieces: PIECES };
