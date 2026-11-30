import { MiniGame, Piece } from '../kit';
import { buildArt } from './art';
import { PenguinMini } from './PenguinMini';

/** The photos of this game: each takes the place of the paper stand-in with the same
 *  key. The files are in ./assets (cut by ./cut.py). Every key starts with "penguin_".
 *  None has come yet: the prompts for them are in the README. */
const PIECES: Piece[] = [];

/** THE PENGUIN. Bill's story from Orchard Supply Hardware, in the late sixties: the guy he
 *  worked with who slid round the aisles on his stomach, and the day he bowled the manager over. */
export const penguin: MiniGame = { id: 'penguin', make: (host) => new PenguinMini(host), art: buildArt, pieces: PIECES };
