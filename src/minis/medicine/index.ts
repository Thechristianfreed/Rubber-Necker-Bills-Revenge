import Phaser from 'phaser';
import { sound } from '../../audio/sound';
import { MiniGame, Piece } from '../kit';
import { buildArt } from './art';
import { MedicineMini } from './MedicineMini';

/** The photos of this game: each takes the place of the paper stand-in with the same
 *  key. The files are in ./assets (cut by ./cut.py). Every key starts with "medicine_".
 *  None yet: the prompts for them are in ./README.md. */
const PIECES: Piece[] = [];

/** Mammy's Medicine: Bill bakes a batch of pot brownies for his mother-in-law, a step at a
 *  time, to the reggae song about them. The game keeps time by the song, so it is fetched
 *  as soon as the game is loaded, to be ready when the game comes on. */
export const medicine: MiniGame = {
  id: 'medicine',
  make: (host) => new MedicineMini(host),
  art: (scene: Phaser.Scene) => {
    buildArt(scene);
    sound.loadMusic('medicine');
  },
  pieces: PIECES,
};
