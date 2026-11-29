import { MiniGame, Piece } from '../kit';
import { buildArt } from './art';
import { TucknrollMini } from './TucknrollMini';

/** The photos of this game: each takes the place of the paper stand-in with the same
 *  key. The files are in ./assets (cut by ./cut.py). Every key starts with "tucknroll_".
 *  (None yet: the prompts for them are in the README.) */
const PIECES: Piece[] = [];

/** TUCK 'N ROLL. Mom peels out in the Suburban outside Placer Elementary, opens the door,
 *  and Christian and Branson tuck 'n roll all the way to the classroom, before the bell. */
export const tucknroll: MiniGame = { id: 'tucknroll', make: (host) => new TucknrollMini(host), art: buildArt, pieces: PIECES };
