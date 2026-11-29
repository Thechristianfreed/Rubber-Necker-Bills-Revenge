import { makePhotoTile } from '../../art/sticker';
import { MiniGame, Piece } from '../kit';
import { buildArt } from './art';
import { TRUCKER_PIECES, TRUCKER_PLACES } from './bodies';
import { TruckerMini } from './TruckerMini';

/** The photos of this game: each takes the place of the paper stand-in with the same
 *  key. The files are in ./assets, cut by ./cut.py, which also writes where each is
 *  pinned (bodies.ts); and two of Bill's own faces from the common pictures, drawn big
 *  for the close-ups. Every key starts with "trucker_". */
const PIECES: Piece[] = [
  // Bill's faces, big: glaring on the VS screen, and the moment he hears it
  { key: 'trucker_closeup_mad', file: 'face-bill-angry.png', h: 200, border: 3 },
  { key: 'trucker_closeup_shock', file: 'face-bill-shocked.png', h: 270, border: 3.5 },
  ...TRUCKER_PIECES,
];

/** The two places are photos that are the whole of the backdrop, kept at their own size. */
const PLACES = [['trucker_office', TRUCKER_PLACES.office], ['trucker_yard', TRUCKER_PLACES.yard]] as const;

/** TAKE IT OUTSIDE. Bill and an angry trucker, on the CB, then in the office, then out
 *  in the yard: and the moment the fight stops being worth it. */
export const trucker: MiniGame = {
  id: 'trucker',
  make: (host) => new TruckerMini(host),
  art: buildArt,
  pieces: PIECES,
  files: PLACES.map(([, at]) => at.file),
  photos: (scene, loaded) => {
    for (const [key, at] of PLACES) {
      const image = loaded.get(at.file);
      if (image) makePhotoTile(scene, key, image, at.h * at.scale, true);
    }
  },
};
