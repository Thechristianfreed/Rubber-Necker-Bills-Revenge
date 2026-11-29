import Phaser from 'phaser';
import { ART, FROM, makePhotoTile } from '../../art/sticker';
import { sound } from '../../audio/sound';
import { MiniGame, Piece } from '../kit';
import { BOWL, BURNER, DISH, OVEN, PAN, PLANT, TRAY, buildArt } from './art';
import { CUT } from './cut';
import { MedicineMini } from './MedicineMini';

/** The photos of this game: each takes the place of the paper stand-in with the same key. The
 *  files are in ./assets, cut by ./cut.py, which also measured how big each is drawn and where it
 *  is held (./cut.ts). Every key starts with "medicine_". */
const body = (who: 'bill' | 'mammy', pose: string): Piece => {
  const b = (CUT.bodies as Record<string, { h: number; at: number[] }>)[`${who}_${pose}`];
  return { key: `medicine_${who}_${pose}`, file: `${who}-${pose}.png`, h: b.h, anchor: b.at as [number, number] };
};
const PIECES: Piece[] = [
  ...['stand', 'cheer', 'serve'].map((pose) => body('bill', pose)),
  ...['sit', 'eat', 'relax'].map((pose) => body('mammy', pose)),
  { key: 'medicine_plant', file: 'plant.png', h: CUT.plant.h, anchor: CUT.plant.at as [number, number] },
  { key: 'medicine_leaf', file: 'leaf.png', h: CUT.leaf.h, anchor: CUT.leaf.at as [number, number], border: 1.8 },
  { key: 'medicine_pan', file: 'pan.png', w: CUT.pan.w, anchor: CUT.pan.at as [number, number] },
  { key: 'medicine_burner', file: 'hotplate.png', w: CUT.hotplate.w, anchor: CUT.hotplate.at as [number, number] },
  { key: 'medicine_bowl', file: 'bowl.png', w: CUT.bowl.w, anchor: CUT.bowl.at as [number, number] },
  { key: 'medicine_spoon', file: 'spoon.png', h: CUT.spoon.h, anchor: [0.5, 1], border: 2 },
  { key: 'medicine_choc', file: 'choc.png', w: CUT.choc.w },
  { key: 'medicine_cocoa', file: 'cocoa.png', h: CUT.cocoa.h },
  { key: 'medicine_oven', file: 'oven.png', w: CUT.oven.w, anchor: [0.5, 1] },
  { key: 'medicine_tray_raw', file: 'tray-raw.png', w: CUT.tray_raw.w },
  { key: 'medicine_tray', file: 'tray.png', w: CUT.tray.w },
  { key: 'medicine_tray_burnt', file: 'tray-burnt.png', w: CUT.tray_burnt.w },
  { key: 'medicine_knife', file: 'knife.png', w: CUT.knife.w, anchor: CUT.knife.at as [number, number], border: 2 },
  { key: 'medicine_plate', file: 'plate.png', w: CUT.plate.w, border: 2 },
  { key: 'medicine_square', file: 'square.png', w: CUT.square.w, anchor: CUT.square.at as [number, number], border: 2 },
];

/** Where each leaf to be picked goes on the photo of the plant (its own leaves are higher and
 *  wider than the paper's, over a smaller pot): where its stalk joins, and which way it points. */
const PHOTO_LEAVES: [number, number, number][] = [
  [-58, -150, -0.9], [-34, -198, -0.4], [2, -228, 0.02], [36, -200, 0.4], [60, -154, 0.9], [-46, -114, -1.25], [46, -112, 1.25],
];

/** The two that are not cut out like the rest. The glass dish is see-through, and a paper edge
 *  round it would turn it white: it is put in as it is, held at the middle of its bottom. The top
 *  of the counter is a strip, as deep as the picture has it. Then, for each photo that has come,
 *  the game is told where things are in it, in place of where they are in the paper. */
function photos(scene: Phaser.Scene, loaded: Map<string, HTMLImageElement>): void {
  const dish = loaded.get('dish.png'), counter = loaded.get('counter.jpg');
  if (dish) {
    makePhotoTile(scene, 'medicine_dish', dish, CUT.dish.h);
    const a = ART.medicine_dish;
    if (a) { a.ax = a.w / 2; a.ay = a.h; }
  }
  if (counter) makePhotoTile(scene, 'medicine_counter', counter, COUNTER_DEEP, true);

  if (FROM.medicine_plant) PLANT.leaves = PHOTO_LEAVES;
  if (FROM.medicine_pan) PAN.butter = { ...CUT.pan.butter };
  if (FROM.medicine_burner) BURNER.coil = { ...CUT.hotplate.coil };
  if (FROM.medicine_bowl) {
    BOWL.h = (ART.medicine_bowl?.h ?? BOWL.h);
    BOWL.mouth = { ...CUT.bowl.mouth };
    BOWL.batter = { ...CUT.bowl.batter };
  }
  if (FROM.medicine_dish) {
    const i = CUT.dish.inside;
    DISH.inside = { bottom: i.bottom, top: i.top, bottomX: [...i.bottomX], topX: [...i.topX] };
    DISH.drawLine = true;
  }
  if (FROM.medicine_oven) {
    OVEN.window = { ...CUT.oven.window };
    OVEN.timer = { ...CUT.oven.timer };
    OVEN.face = true;
  }
  if (FROM.medicine_tray) TRAY.inside = { ...CUT.tray.inside };
}

/** How deep the photo of the top of the counter is drawn, its steel edge and all. */
const COUNTER_DEEP = 46;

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
  files: ['dish.png', 'counter.jpg'],
  photos,
};
