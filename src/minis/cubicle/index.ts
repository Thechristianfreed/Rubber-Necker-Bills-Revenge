import Phaser from 'phaser';
import { ART, Ctx, makePhotoTile } from '../../art/sticker';
import { cutText } from '../../art/paper';
import { MiniGame, Piece } from '../kit';
import { buildArt } from './art';
import { CubicleMini } from './CubicleMini';
import { CUT } from './cut';
import { OFFICE_TALL, PIECE } from './layout';

/** The photos of this game: each takes the place of the paper stand-in with the same key. The files
 *  are in ./assets (cut by ./cut.py). Every key starts with "cubicle_".
 *
 *  Dan, from the photo the owner sent: his suit (his head off, held where his chin was), and his head
 *  (hung by the chin, the same size as everybody's faces). And CU3 to CU8, from the prompts in the
 *  README: the furniture, the brothers' bodies (their own faces go on them), the chain, the slingshot,
 *  the pills, Dan's door and the poster of a window. Each is drawn the size cut.py says, and held where
 *  it says (both in cut.ts). */
const KEYS: Record<string, string> = { 'partition-one': 'cubicle_lowpart' };
const keyOf = (name: string): string => KEYS[name] ?? `cubicle_${name.replace(/-/g, '_')}`;

/** What is written on three of them: his name on his bottle, Dan's on his door, WINDOW under the window. */
function writing(name: string): ((c: Ctx, w: number, h: number) => void) | undefined {
  const row = PIECE[name];
  const lines = (c: Ctx, box: number[], w: number, h: number, text: string[], colour: string) => {
    const [l, t, r, b] = box, x = ((l + r) / 2) * w, top = t * h, tall = (b - t) * h, size = Math.min(tall / (text.length + 0.6), ((r - l) * w) / 6.2);
    c.fillStyle = colour;
    c.font = `bold ${size}px Arial, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    text.forEach((line, i) => c.fillText(line, x, top + (tall * (i + 0.8)) / (text.length + 0.6)));
  };
  if (name === 'bottle' && row?.label) return (c, w, h) => lines(c, row.label!, w, h, ['CHRISTIAN', 'VYVANSE', '70 MG'], '#2a2320');
  if (name === 'door' && row?.plate) {
    return (c, w, h) => {
      const [l, t, r, b] = row.plate!, size = (b - t) * h * 0.9;
      c.fillStyle = '#2a1d10';
      c.font = `bold ${size}px Georgia, serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('DAN', ((l + r) / 2) * w, ((t + b) / 2) * h + size * 0.05);
    };
  }
  if (name === 'poster' && row?.strip) return (c, w, h) => cutText(c, 'WINDOW', w / 2, ((row.strip![0] + row.strip![1]) / 2) * h, (row.strip![1] - row.strip![0]) * h * 0.62, 'black');
  return undefined;
}

const PIECES: Piece[] = [
  { key: 'cubicle_dan', file: 'dan.png', h: CUT.dan.h, border: 2.4, anchor: CUT.dan.chin as [number, number] },
  { key: 'cubicle_dan_head', file: 'dan-head.png', h: CUT.danHead.h, border: 2.4, anchor: CUT.danHead.chin as [number, number] },
  ...Object.entries(PIECE).map(([name, row]): Piece => ({
    key: keyOf(name), file: `${name}.png`, h: row.h, anchor: row.at as [number, number], decorate: writing(name),
    // (the pills, the chain and the lock are small: a thinner edge)
    border: ['adderall', 'vyvanse', 'chain', 'lock'].includes(name) ? 1.4 : name.includes('-') && !name.startsWith('partition') ? 2.4 : 2,
  })),
];

/** The two places are photos kept at their own size: the map (held at its middle) and the office
 *  (held at its top left, and put where its floor line goes: officePhoto in layout.ts). */
function photos(scene: Phaser.Scene, loaded: Map<string, HTMLImageElement>): void {
  const aerial = loaded.get('aerial.jpg'), office = loaded.get('office.jpg');
  if (aerial) {
    makePhotoTile(scene, 'cubicle_aerial', aerial, CUT.aerial.h, true);
    const a = ART.cubicle_aerial;
    if (a) Object.assign(a, { ax: a.w / 2, ay: a.h / 2 });
  }
  if (office) makePhotoTile(scene, 'cubicle_office', office, OFFICE_TALL, true);
}

/** CUBICLE PRISON: Christian cannot stay in his seat, and Branson has to keep him in it
 *  (tackle him, chain him to it, and dose him with a slingshot) before their boss Dan blows. */
export const cubicle: MiniGame = {
  id: 'cubicle', make: (host) => new CubicleMini(host), art: buildArt, pieces: PIECES, files: ['aerial.jpg', 'office.jpg'], photos,
};
