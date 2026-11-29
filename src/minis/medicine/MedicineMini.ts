import Phaser from 'phaser';
import { H, MAX_W, TEX, view } from '../../config';
import { BLEED } from '../../art/finish';
import { ART, FROM, applyArt, img } from '../../art/sticker';
import { sound } from '../../audio/sound';
import { bubble } from '../../ui/bubble';
import { written } from '../../ui/text';
import { Mini, Point } from '../Mini';
import { head, setLook } from '../shared/people';
import { BOWL, BURNER, COUNTER_TOP, DISH, LEAF, OVEN, PAN, PLANT, TRAY } from './art';
import { SONG } from './song';

type Image = Phaser.GameObjects.Image;
type Box = Phaser.GameObjects.Container;
type Thing = Phaser.GameObjects.GameObject & { destroy(): void };
type Step = 'intro' | 'herb' | 'stir' | 'pour' | 'bake' | 'cut' | 'serve' | 'end';

/** Where things are on the page. The counter runs along the bottom, with Bill behind it on
 *  the left and Mammy sat at the end of it on the right; what is being made is on the counter
 *  between them. */
const COUNTER = 384;
/** Where things stand on the counter. */
const ON = 404;
const BILL = { x: 112, chin: 236, head: 118 };
/** Mammy's chin, so far in from the right-hand edge. */
const MAMMY = { in: 124, chin: 264, head: 112 };
/** Where the near edge of the counter is in Bath time's photo of the kitchen, from its top (row 585
 *  of 640): that edge goes behind this counter. */
const KITCHEN_EDGE = 585 / 640;

/** How many points of ten (two a step) feed Mammy something worth eating. */
export const WIN = 6;
/** How long the music takes to start once it has been asked for, near enough. */
const DECODE = 0.15;

/** The sound, as far as this game looks into it: whether its own song is the one playing, and
 *  the clock the sound keeps. Only read, never changed; if it is not there (no sound yet, or
 *  the sound has been rebuilt differently), the game keeps time by its own guess. */
type Hearing = { ctx?: AudioContext; playing?: { track: string } };

/** Picking the herb: how many leaves there are, and how many make it a good batch. */
const LEAVES_GOOD = 6, LEAVES_OK = 4;
/** Stirring: how many times round the bowl. */
const TURNS_GOOD = 4, TURNS_OK = 2;
/** Pouring: how fast the dish fills while the bowl is tipped (a full dish a second and a half),
 *  and how near the line is near enough. */
const FLOW = 0.62, POUR_GOOD = 0.06, POUR_OK = 0.15;
/** Baking: how long from the oven door shutting to the ding, and how done is done
 *  (1 is the ding; burnt by 1.45, when Bill takes them out himself). */
const BAKE_FOR = 4.0, BURNT = 1.45;
const BAKE_GOOD: [number, number] = [0.92, 1.14], BAKE_OK: [number, number] = [0.78, 1.26];
/** Cutting: how much of a line has to be gone along for it to be cut. */
const CUT_ALONG = 0.6, CUT_NEAR = 32;

const RATING = ['medicine_oops', 'medicine_good', 'medicine_perfect'];

/** The colours of what is in the pan, the bowl and the dish. */
const BUTTER = 0xf2d466, HERB = 0x86a43a, BATTER = 0x5d3421, BAKED = 0x3d2215, BURNT_C = 0x1b1511;

function mix(a: number, b: number, k: number): number {
  k = Phaser.Math.Clamp(k, 0, 1);
  const ch = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** Mammy's Medicine: there was a time when Bill made pot brownies for Mammy, his
 *  mother-in-law, and she called them "Mammy's Medicine". Here he makes a batch, a step at a
 *  time, like a cooking show, to the reggae song the owner made about it: each step is a line
 *  of the song's second verse, which is the recipe ("We take the green herb from me little
 *  garden, and me simmer it down in the butter so sweet..."), and comes and goes with it.
 *
 *  Pick the herb into the butter (tap the leaves), stir in the chocolate and the cocoa (go
 *  round and round the bowl), pour it into the dish (hold, and let go at the line), take it
 *  out of the oven at the ding (tap), and cut it into squares (swipe along the lines). Each
 *  step is worth two points, and six of the ten is a batch worth eating. Mammy, at the
 *  end of the kitchen counter with a whole heap of stress and a heavy heart, smells it baking, smiles,
 *  and eats it through the chorus; and if it was a good batch, "Mammy's Medicine did the
 *  trick". If it was not, she is not pleased, and the music stops before that line.
 *
 *  It keeps time by the song (song.ts, made by song.py): the music starts as the game is
 *  laid out, so the game knows how far into it the song is by how long the card was up. */
export class MedicineMini extends Mini {
  readonly title = "MAMMY'S MEDICINE";
  readonly prompt = 'WHIP UP A BATCH!';
  readonly seconds = Math.ceil(SONG.seconds);
  readonly timed = false;
  readonly music = 'medicine';

  /** Seconds since the game started, and how far into the song it had got by then. */
  private t = 0;
  private lead = -1;
  private builtAt = 0;
  /** When the song started, by the sound's own clock, once it is known to be playing. */
  private songFrom = -1;
  private cues: { at: number; run: () => void }[] = [];

  private step: Step = 'intro';
  /** Whether the step that is on is taking its turn: it is played between these two moments of the song. */
  private open = false;
  private openAt = 0;
  private closeAt = 0;
  private points: number[] = [];
  private won = false;

  private down = false;
  private finger: Point = { x: 0, y: 0 };

  private wx = 0;
  private mx = 0;

  // the people
  private bill!: Box;
  private billBody!: Image;
  private billHead!: Image;
  private billLook = 'smug';
  private billPose = 'stand';
  /** Bill is pulling a face at something until then, and not singing along. */
  private billBusy = 0;
  private mammy!: Box;
  private mammyBody!: Image;
  private mammyHead!: Image;
  private mammyBusy = 0;
  /** Mammy has had her medicine, and moves to the music. */
  private mellow = false;
  private storm!: Image;
  private speech?: Box;
  private speechUntil = 0;
  /** The bite on its way to Mammy's mouth, and when she has swallowed it. */
  private morsel?: Image;
  private chewUntil = 0;

  // the step on the page
  private banner!: Image;
  private bannerText!: Phaser.GameObjects.Text;
  private marks: Image[] = [];
  private clock!: Phaser.GameObjects.Graphics;
  private props: Thing[] = [];

  // the herb
  private leaves: { im: Image; picked: boolean; x: number; y: number; rot: number }[] = [];
  private picked = 0;
  private herbIn = 0;
  private butter?: Phaser.GameObjects.Graphics;
  private panAt = { x: 0, y: 0 };
  private simmer = 0;

  // the bowl, which is stirred and then poured
  private bowl?: Box;
  private batter?: Phaser.GameObjects.Graphics;
  private spoon?: Image;
  private stirred = 0;
  private lastAngle: number | null = null;
  private stirAngle = 0;
  private chocAt = -1;
  private cocoaAt = -1;
  private nextSlosh = 0;
  private batterColor = BATTER;

  // the dish
  private dish?: Box;
  private inDish?: Phaser.GameObjects.Graphics;
  private stream?: Phaser.GameObjects.Graphics;
  private fill = 0;
  private tilt = 0;
  private spilt = false;
  private glug = 0;

  // the oven
  private ovenAt = { x: 0, y: 0 };
  private ovenBack?: Phaser.GameObjects.Graphics;
  private ovenFront?: Phaser.GameObjects.Graphics;
  private bakeFrom = 0;
  private done = 0;
  private dinged = false;
  private baking = false;
  private tickIn = 0;
  private waftIn = 0;
  /** How done it was when it came out. */
  private outAt = 0;

  // the cutting
  private guides: { a: Point; b: Point; lo: number; hi: number; cut: boolean }[] = [];
  private cuts = 0;
  private knife?: Image;
  private cutMarks?: Phaser.GameObjects.Graphics;

  // the serving
  private plate?: Image;
  private square?: Image;
  private bites = 0;

  private botIn = 0.3;
  private botAngle = 0;
  private botGuide = 0;
  private botAlong = -1;

  private get song(): number {
    return Math.max(0, this.lead) + this.t;
  }

  build(): void {
    const s = this.scene, W = view.W;
    this.builtAt = performance.now();
    this.wx = Math.round(W / 2 - 35);
    this.mx = W - MAMMY.in;

    // The kitchen: Mammy and Pappy's, from Bath time (its photo, or its paper until that has come),
    // with the near edge of its own counter hidden behind this one. Then the top of the counter
    // they are at, and Bath time's cupboards under it.
    const kitchen = ART.catbath_kitchen;
    if (kitchen && FROM.catbath_kitchen) {
      s.add.image(W / 2 - kitchen.w / 2, COUNTER + 4 - kitchen.h * KITCHEN_EDGE, 'catbath_kitchen').setOrigin(0, 0).setScale(1 / (kitchen.tex ?? TEX)).setDepth(0);
    } else if (kitchen) {
      img(s, -BLEED, -BLEED, 'catbath_kitchen').setDepth(0);
    } else {
      s.add.tileSprite(-BLEED, -BLEED, (MAX_W + BLEED * 2) * TEX, (H + BLEED * 2) * TEX, 'medicine_wall').setOrigin(0, 0).setScale(1 / TEX).setDepth(0);
    }
    const top = ART.medicine_counter, deep = top?.h ?? COUNTER_TOP, td = top?.tex ?? TEX;
    const cupboards = ART.catbath_counter, cd = cupboards?.tex ?? TEX, under = COUNTER + deep - 2;
    if (cupboards) {
      s.add.tileSprite(-BLEED, under, (MAX_W + BLEED * 2) * cd, (H - under + BLEED) * cd, 'catbath_counter').setOrigin(0, 0).setScale(1 / cd).setDepth(8);
    } else {
      const g = s.add.graphics().setDepth(8);
      g.fillStyle(0x6b4423, 1);
      g.fillRect(-BLEED, under, MAX_W + BLEED * 2, H - under + BLEED);
    }
    s.add.tileSprite(-BLEED, COUNTER, (MAX_W + BLEED * 2) * td, deep * td, 'medicine_counter').setOrigin(0, 0).setScale(1 / td).setDepth(8.5);

    // Mammy, sat at the end of the counter, with a cloud over her
    this.mammyBody = img(s, 0, 0, 'medicine_mammy_sit');
    this.mammyHead = head(s, 'mammy', 'angry', 0, 0, MAMMY.head);
    this.mammy = s.add.container(this.mx, MAMMY.chin, [this.mammyBody, this.mammyHead]).setDepth(3);
    this.storm = img(s, this.mx + 8, MAMMY.chin - 160, 'medicine_storm').setDepth(7);

    // Bill, behind the counter
    this.billBody = img(s, 0, 0, 'medicine_bill_stand');
    this.billHead = head(s, 'bill', 'smug', 0, 0, BILL.head);
    this.bill = s.add.container(BILL.x, BILL.chin, [this.billBody, this.billHead]).setDepth(6);

    // what step it is, and how each has gone
    this.banner = img(s, W / 2, 76, 'tape_l').setDepth(60).setRotation(-0.015).setVisible(false);
    this.bannerText = written(s, W / 2, 76, '', 22).setDepth(61).setRotation(-0.015);
    for (let i = 0; i < 5; i++) this.marks.push(img(s, W / 2 + (i - 2) * 34, 114, 'medicine_mark').setDepth(60).setVisible(false));
    this.clock = s.add.graphics().setDepth(60);

    this.plan();
    this.watchForSong();
  }

  // ---- the order of things, by the song -----------------------------------------------------

  private plan(): void {
    const at = SONG.at, cue = (when: number, run: () => void) => this.cues.push({ at: when, run });
    // Mammy, come from the country with a whole heap of stress and a heavy heart
    cue(at.stress, () => { this.mammyFace('yell', 0.9); this.thunder(); });
    cue(at.heart, () => this.mammyFace('worried'));

    // "We take the green herb from me little garden, and me simmer it down in the butter so sweet"
    cue(at.bar_verse - 0.35, () => this.herbBegin());
    cue(at.herb, () => this.openStep(at.bar_stir - 0.4));
    cue(at.bar_stir - 0.4, () => this.herbEnd());
    // "Then me add some chocolate and some dark rich cocoa, to make the mixture complete"
    cue(at.bar_stir - 0.2, () => this.stirBegin());
    cue(at.bar_stir, () => this.openStep(at.bar_pour - 0.45));
    cue(at.chocolate, () => this.dropChocolate());
    cue(at.cocoa, () => this.dropCocoa());
    cue(at.bar_pour - 0.45, () => this.stirEnd());
    // "Me pour it in a the pan and me put it in a the oven"
    cue(at.bar_pour - 0.3, () => this.pourBegin());
    cue(at.bar_pour, () => this.openStep(at.oven + 0.4));
    cue(at.oven + 0.4, () => this.pourEnd());
    // "Let the sweet aroma fill up the air. My mother-in-law, she a sniff and she a smile"
    cue(at.bar_bake - 0.1, () => this.bakeBegin());
    cue(at.aroma, () => { this.waftIn = 0; });
    cue(at.sniff, () => this.sniff());
    cue(at.smile, () => this.smile());
    // "She say something good a-cooking today"
    cue(at.smells, () => this.smells());
    cue(at.bar_cut - 0.25, () => this.cutBegin());
    cue(at.bar_cut + 0.2, () => this.openStep(at.bar_serve - 0.45));
    cue(at.bar_serve - 0.45, () => this.cutEnd());
    // the chorus: "Me a make the Mammy's Medicine, sweet and fine, to make her feel good and ease her mind"
    cue(at.bar_serve, () => this.serve());
    cue(at.feelgood + 1.0, () => this.bite());
    cue(at.medicine, () => this.bite());
    cue(at.taste, () => this.bite());
    cue(at.need, () => this.afterglow());
    // "Mammy's Medicine did the trick. Yes it did!" (or, if it did not, no more song)
    cue(at.bar_end + 0.15, () => { if (!this.won) this.theEnd(); });
    cue(at.trick, () => this.trick());
    cue(at.yes, () => this.yesItDid());
    cue(at.yes + 1.0, () => this.theEnd());
    this.cues.sort((a, b) => a.at - b.at);
  }

  private openStep(until: number): void {
    this.open = true;
    this.openAt = this.song;
    this.closeAt = until;
    this.botIn = 0.25;
  }

  /** A new step: say what it is, and clear away the last one's things. */
  private begin(step: Step, words: string): void {
    this.clear();
    this.step = step;
    this.open = false;
    this.down = false;
    const s = this.scene;
    this.banner.setVisible(true);
    this.bannerText.setText(words);
    this.banner.setScale((this.banner.scaleY * Math.max(0.6, (this.bannerText.width + 48) / ART.tape_l.w)), this.banner.scaleY);
    this.marks.forEach((m) => m.setVisible(true));
    for (const o of [this.banner, this.bannerText]) {
      o.setY(30);
      s.tweens.add({ targets: o, y: 76, duration: 220, ease: 'Back.out' });
    }
    const now = this.marks[this.points.length];
    if (now) s.tweens.add({ targets: now, scale: now.scale * 1.3, duration: 260, yoyo: true, repeat: 1 });
    sound.tick();
  }

  /** The step is over: how did it go? Two for a good job, one for near enough, none for a mess. */
  private rate(points: number): void {
    this.open = false;
    this.down = false;
    const i = this.points.length;
    this.points.push(points);
    const mark = this.marks[i];
    if (mark) {
      applyArt(mark, `medicine_mark_${points}`);
      const full = mark.scale;
      mark.setScale(full * 2);
      this.scene.tweens.add({ targets: mark, scale: full, duration: 200, ease: 'Back.out' });
    }
    this.host.word(RATING[points], this.wx, 184, points === 2);
    if (points === 2) {
      sound.twinkle();
      this.billFace('laugh', 1.3, 'cheer');
    } else if (points === 1) {
      sound.tock();
      this.billFace('smile', 1.1);
    } else {
      this.wah();
      this.billFace('guilty', 1.3);
      this.mammyFace('angry', 1.3);
    }
  }

  private get total(): number {
    return this.points.reduce((a, b) => a + b, 0);
  }

  /** Take the last step's things off the counter. */
  private clear(): void {
    const s = this.scene;
    for (const o of this.props) {
      if (!o.scene) continue;
      const k = o as unknown as Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.Alpha;
      if (k.setAlpha === undefined) { o.destroy(); continue; }
      s.tweens.add({ targets: o, alpha: 0, y: k.y + 30, duration: 220, onComplete: () => o.destroy() });
    }
    this.props = [];
  }

  private keep<T extends Thing>(o: T): T {
    this.props.push(o);
    return o;
  }

  // ---- 1. the herb ------------------------------------------------------------------------

  private herbBegin(): void {
    const s = this.scene;
    this.begin('herb', 'PICK THE HERB!');
    this.mammyFace('worried');
    const px = this.wx - 104, bx = this.wx + 92;
    const plant = this.keep(img(s, px, ON, 'medicine_plant').setDepth(12));
    this.keep(img(s, bx, ON + 8, 'medicine_burner').setDepth(11));
    this.panAt = { x: bx + BURNER.coil.x, y: ON + 8 + BURNER.coil.y + 4 };
    this.keep(img(s, this.panAt.x, this.panAt.y, 'medicine_pan').setDepth(13));
    this.butter = this.keep(s.add.graphics().setDepth(14));
    this.leaves = PLANT.leaves.map(([x, y, rot]) => {
      const im = this.keep(img(s, px + x, ON + y, 'medicine_leaf').setDepth(15).setRotation(rot));
      return { im, picked: false, x: px + x, y: ON + y, rot };
    });
    for (const o of [plant, ...this.leaves.map((l) => l.im)]) {
      const y = o.y;
      o.setY(y + 60).setAlpha(0);
      s.tweens.add({ targets: o, y, alpha: 1, duration: 260, ease: 'Back.out' });
    }
  }

  private pick(at: Point): void {
    // the nearest leaf still on the plant, if the finger is anywhere near it
    let best = -1, near = 70;
    this.leaves.forEach((l, i) => {
      if (l.picked) return;
      const cx = l.x + Math.sin(l.rot) * LEAF.h * 0.45, cy = l.y - Math.cos(l.rot) * LEAF.h * 0.45;
      const d = Math.hypot(at.x - cx, at.y - cy);
      if (d < near) { near = d; best = i; }
    });
    if (best < 0) return;
    const leaf = this.leaves[best];
    leaf.picked = true;
    this.picked++;
    this.pluck();
    const s = this.scene, im = leaf.im, from = { x: im.x, y: im.y }, to = { x: this.panAt.x + Phaser.Math.Between(-30, 30), y: this.panAt.y - 72 };
    im.setDepth(40);
    const fly = { k: 0 };
    s.tweens.add({
      targets: fly, k: 1, duration: 460, ease: 'Sine.in',
      onUpdate: () => {
        const k = fly.k;
        im.setPosition(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 90);
        im.setRotation(leaf.rot + k * 5).setScale((1 - k * 0.45) / TEX);
      },
      onComplete: () => {
        im.setVisible(false);
        this.herbIn++;
        this.plop(0.8);
        this.steam(this.panAt.x, this.panAt.y - 80);
      },
    });
  }

  private drawButter(dt: number): void {
    const g = this.butter;
    if (!g) return;
    const b = PAN.butter, x = this.panAt.x + b.x, y = this.panAt.y + b.y;
    g.clear();
    g.fillStyle(mix(BUTTER, HERB, (this.herbIn / PLANT.leaves.length) * 0.85), 1);
    g.fillEllipse(x, y, b.rx * 2, b.ry * 2);
    // simmering: little bubbles coming up and going
    this.simmer += dt;
    g.fillStyle(0xfff6c8, 0.7);
    for (let i = 0; i < 6; i++) {
      const k = (this.simmer * 0.9 + i / 6) % 1, a = i * 2.4;
      g.fillCircle(x + Math.cos(a) * b.rx * 0.6, y + Math.sin(a) * b.ry * 0.6, 2 + k * 3.5);
    }
    // the leaves that have gone in, floating
    g.fillStyle(0x3f7d2c, 1);
    for (let i = 0; i < this.herbIn; i++) {
      const a = i * 1.9 + this.simmer * 0.3;
      g.fillEllipse(x + Math.cos(a) * b.rx * 0.5, y + Math.sin(a) * b.ry * 0.45, 14, 6);
    }
  }

  private herbEnd(): void {
    this.rate(this.picked >= LEAVES_GOOD ? 2 : this.picked >= LEAVES_OK ? 1 : 0);
  }

  // ---- 2. the chocolate, and stirring -------------------------------------------------------

  private stirBegin(): void {
    const s = this.scene;
    this.begin('stir', 'STIR IT ROUND!');
    const bowl = img(s, 0, BOWL.h / 2, 'medicine_bowl');
    this.batter = s.add.graphics();
    this.spoon = img(s, 40, BOWL.batter.y + BOWL.h / 2 + 6, 'medicine_spoon').setRotation(0.3);
    this.bowl = this.keep(s.add.container(this.wx, ON - BOWL.h / 2, [bowl, this.batter, this.spoon]).setDepth(16));
    this.bowl.bringToTop(this.spoon);
    this.batterColor = mix(BUTTER, HERB, (this.herbIn / PLANT.leaves.length) * 0.85);
    this.bowl.setY(ON - BOWL.h / 2 + 80).setAlpha(0);
    s.tweens.add({ targets: this.bowl, y: ON - BOWL.h / 2, alpha: 1, duration: 280, ease: 'Back.out' });
    this.drawBatter();
  }

  /** The middle of the batter in the bowl, on the page. */
  private get mouth(): Point {
    return { x: this.bowl!.x + BOWL.batter.x, y: this.bowl!.y + BOWL.batter.y + BOWL.h / 2 };
  }

  private dropChocolate(): void {
    if (this.step !== 'stir') return;
    const s = this.scene, m = this.mouth;
    const bar = img(s, m.x - 40, -60, 'medicine_choc').setDepth(30).setRotation(-0.4);
    s.tweens.add({
      targets: bar, y: m.y - 10, rotation: 0.3, duration: 420, ease: 'Quad.in',
      onComplete: () => { bar.destroy(); this.chocAt = this.stirred; this.plop(1); },
    });
  }

  private dropCocoa(): void {
    if (this.step !== 'stir') return;
    const s = this.scene, m = this.mouth;
    const tin = this.keep(img(s, m.x + 70, -60, 'medicine_cocoa').setDepth(30));
    s.tweens.add({ targets: tin, y: m.y - 120, duration: 300, ease: 'Back.out' });
    s.tweens.add({
      targets: tin, rotation: -2.2, delay: 300, duration: 260,
      onComplete: () => {
        // a cloud of it, falling in
        for (let i = 0; i < 14; i++) {
          const dot = s.add.circle(tin.x - 30 + Math.random() * 20, tin.y + 10, 3 + Math.random() * 4, 0x6b4426).setDepth(29);
          s.tweens.add({ targets: dot, x: m.x + (Math.random() - 0.5) * 90, y: m.y + (Math.random() - 0.5) * 24, alpha: 0.2, duration: 300 + Math.random() * 300, delay: i * 25, onComplete: () => dot.destroy() });
        }
        this.cocoaAt = this.stirred;
        this.cocoaPuff();
        s.tweens.add({ targets: tin, y: -80, rotation: -2.8, delay: 500, duration: 300 });
      },
    });
  }

  private stir(): void {
    const b = BOWL.batter, m = this.mouth;
    const dx = (this.finger.x - m.x) / b.rx, dy = (this.finger.y - m.y) / b.ry;
    const r = Math.hypot(dx, dy);
    if (r < 0.15 || r > 2.4) { this.lastAngle = null; return; }
    const a = Math.atan2(dy, dx);
    if (this.lastAngle !== null) {
      const d = Phaser.Math.Angle.Wrap(a - this.lastAngle);
      if (Math.abs(d) < 1.3) {
        this.stirred += Math.abs(d);
        this.stirAngle += d;
        if (this.stirred > this.nextSlosh) {
          this.nextSlosh = this.stirred + Math.PI / 2;
          this.slosh();
        }
      }
    }
    this.lastAngle = a;
    // the spoon goes where the finger is, kept inside the bowl
    const k = Math.min(1, 0.82 / r);
    this.spoon!.setPosition(dx * k * b.rx, BOWL.h / 2 + b.y + dy * k * b.ry).setRotation(dx * k * 0.45);
  }

  /** How far it has been stirred since something went in: 0 just in, 1 all mixed. */
  private blend(since: number): number {
    return since < 0 ? 0 : Phaser.Math.Clamp((this.stirred - since) / (Math.PI * 2 * 2.2), 0, 1);
  }

  private drawBatter(): void {
    const g = this.batter;
    if (!g) return;
    const b = BOWL.batter, y = BOWL.h / 2 + b.y, turns = this.stirred / (Math.PI * 2);
    const inCount = (this.chocAt >= 0 ? 1 : 0) + (this.cocoaAt >= 0 ? 1 : 0);
    const mixed = ((this.chocAt >= 0 ? this.blend(this.chocAt) : 0) + (this.cocoaAt >= 0 ? this.blend(this.cocoaAt) : 0)) / 2;
    const base = this.step === 'stir' ? mix(this.batterColor, BATTER, inCount * 0.2 + mixed * 0.6 + (inCount === 2 ? 0.2 : 0)) : this.batterColor;
    // how much is left in it: all of it, until it is poured
    const left = 1 - this.fill * 0.85;
    g.clear();
    g.fillStyle(base, 1);
    g.fillEllipse(b.x, y + (1 - left) * 18, b.rx * 2 * (0.55 + left * 0.45), b.ry * 2 * (0.55 + left * 0.45));
    if (this.step !== 'stir') return;
    // swirls of what has not been stirred in yet, turning with the spoon
    const swirl = (color: number, alpha: number, n: number, size: number, off: number) => {
      if (alpha <= 0.02) return;
      g.fillStyle(color, alpha);
      for (let i = 0; i < n; i++) {
        const a = this.stirAngle * 0.8 + off + (i / n) * Math.PI * 2, rr = 0.35 + ((i * 37) % 10) / 20;
        g.fillEllipse(b.x + Math.cos(a) * b.rx * rr, y + Math.sin(a) * b.ry * rr, size, size * 0.45);
      }
    };
    swirl(0xfbe58c, (1 - Math.min(1, turns / TURNS_GOOD)) * 0.7, 5, 34, 0.5);
    if (this.chocAt >= 0) swirl(0x2a160c, 1 - this.blend(this.chocAt), 7, 22, 0);
    if (this.cocoaAt >= 0) swirl(0x9a6a44, 1 - this.blend(this.cocoaAt), 6, 40, 2);
    // where the spoon goes in
    const sp = this.spoon!;
    g.fillStyle(mix(base, 0xffffff, 0.18), 1);
    g.fillEllipse(sp.x, sp.y + 2, 30, 10);
    g.fillStyle(mix(base, 0x000000, 0.25), 1);
    g.fillEllipse(sp.x, sp.y + 1, 16, 5);
    // how to stir, until it has been: round and round
    if (this.open && turns < 0.6) {
      const a0 = this.t * 3;
      g.lineStyle(5, 0xfbf6ea, 0.85);
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const a = a0 + (i / 24) * Math.PI * 1.6;
        const px = b.x + Math.cos(a) * b.rx * 0.62, py = y + Math.sin(a) * b.ry * 0.62;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.strokePath();
      const a = a0 + Math.PI * 1.6, hx = b.x + Math.cos(a) * b.rx * 0.62, hy = y + Math.sin(a) * b.ry * 0.62;
      const tx = -Math.sin(a) * b.rx, ty = Math.cos(a) * b.ry, tl = Math.hypot(tx, ty) || 1;
      g.fillStyle(0xfbf6ea, 0.9);
      g.fillTriangle(hx + (tx / tl) * 14, hy + (ty / tl) * 14, hx - (ty / tl) * 9, hy + (tx / tl) * 9, hx + (ty / tl) * 9, hy - (tx / tl) * 9);
    }
  }

  private stirEnd(): void {
    const turns = this.stirred / (Math.PI * 2);
    this.batterColor = mix(this.batterColor, BATTER, 0.4 + Math.min(1, turns / TURNS_GOOD) * 0.6);
    this.rate(turns >= TURNS_GOOD ? 2 : turns >= TURNS_OK ? 1 : 0);
  }

  // ---- 3. into the dish ----------------------------------------------------------------------

  private pourBegin(): void {
    const s = this.scene;
    // the bowl is kept: it is lifted up over the dish
    const bowl = this.bowl!;
    this.props = this.props.filter((o) => o !== bowl);
    this.spoon?.setVisible(false);
    this.begin('pour', 'HOLD TO POUR. STOP AT THE LINE!');
    this.keep(bowl);
    s.tweens.add({ targets: bowl, x: this.wx - 112, y: 200, duration: 300, ease: 'Quad.out' });
    this.inDish = s.add.graphics();
    this.dish = this.keep(s.add.container(this.wx + 44, ON, [this.inDish, img(s, 0, 0, 'medicine_dish')]).setDepth(15));
    this.dish.setAlpha(0);
    s.tweens.add({ targets: this.dish, alpha: 1, duration: 200 });
    this.stream = this.keep(s.add.graphics().setDepth(14));
    this.drawDish();
  }

  /** Where the batter leaves the bowl, tipped as it is. */
  private get lip(): Point {
    const b = this.bowl!, r = b.rotation, lx = BOWL.mouth.rx - 6, ly = BOWL.mouth.y + BOWL.h / 2;
    return { x: b.x + lx * Math.cos(r) - ly * Math.sin(r), y: b.y + lx * Math.sin(r) + ly * Math.cos(r) };
  }

  private pour(dt: number): void {
    const want = this.open && this.down && !this.spilt ? 1.05 : 0;
    this.tilt += Phaser.Math.Clamp(want - this.tilt, -dt * 7, dt * 5);
    this.bowl!.setRotation(this.tilt);
    const flowing = this.tilt > 0.6 && this.open && this.down && !this.spilt;
    if (flowing) {
      this.fill = Math.min(1, this.fill + FLOW * dt);
      this.glug -= dt;
      if (this.glug <= 0) { this.glug = 0.16; this.glugSound(); }
      if (this.fill >= 1) {
        // over the top
        this.spilt = true;
        sound.splat();
        const d = this.dish!;
        for (const dx of [-120, 118]) {
          const blob = this.keep(img(this.scene, d.x + dx, ON - 12, 'blob').setDepth(17).setTint(this.batterColor));
          blob.setScale(blob.scale * 2.4);
        }
      }
    }
    const g = this.stream!;
    g.clear();
    if (flowing) {
      const i = DISH.inside, a = this.lip, top = this.dish!.y + i.bottom + (i.top - i.bottom) * this.fill + 3;
      g.fillStyle(this.batterColor, 1);
      g.beginPath();
      g.moveTo(a.x - 6, a.y);
      g.lineTo(a.x + 8, a.y);
      g.lineTo(a.x + 10, top);
      g.lineTo(a.x - 2, top);
      g.closePath();
      g.fillPath();
      g.fillEllipse(a.x + 4, top, 34, 8);
    }
    this.drawDish();
  }

  /** The batter in the dish: as full as it is, as done as it is. */
  private drawDish(): void {
    const g = this.inDish;
    if (!g) return;
    const i = DISH.inside, rise = this.baking || this.outAt ? Math.min(this.done, 1) * 0.14 : 0;
    const full = Math.min(1, this.fill * (1 + rise));
    // how far across the inside is at a height (0 the bottom, 1 the top of the walls)
    const across = (k: number): [number, number] => [i.bottomX[0] + (i.topX[0] - i.bottomX[0]) * k, i.bottomX[1] + (i.topX[1] - i.bottomX[1]) * k];
    const yAt = (k: number) => i.bottom + (i.top - i.bottom) * k;
    g.clear();
    if (full > 0.01) {
      let color = this.batterColor;
      if (this.done > 0) color = this.done <= 1 ? mix(color, BAKED, this.done) : mix(BAKED, BURNT_C, (this.done - 1) / (BURNT - 1));
      const [b0, b1] = across(0), [t0, t1] = across(full), y = yAt(full);
      g.fillStyle(color, 1);
      g.beginPath();
      g.moveTo(b0 + 2, i.bottom);
      g.lineTo(b1 - 2, i.bottom);
      g.lineTo(t1 - 2, y);
      g.lineTo(t0 + 2, y);
      g.closePath();
      g.fillPath();
      g.fillStyle(0xffffff, this.done > 0.6 ? 0.08 : 0.25);
      g.fillRect(t0 + 4, y, t1 - t0 - 8, 2.5);
    }
    // the line to fill it to, in marker on the glass (the paper dish has its own)
    if (DISH.drawLine && !this.baking && !this.outAt) {
      const [l0, l1] = across(DISH.line), y = yAt(DISH.line);
      g.lineStyle(2.5, 0xcc2a1e, 0.95);
      for (let x = l0 + 6; x < l1 - 6; x += 15) g.lineBetween(x, y, Math.min(x + 8, l1 - 6), y);
    }
  }

  private pourEnd(): void {
    const miss = Math.abs(this.fill - DISH.line);
    this.rate(this.spilt || this.fill < 0.05 ? 0 : miss <= POUR_GOOD ? 2 : miss <= POUR_OK ? 1 : 0);
    this.stream?.clear();
    const s = this.scene;
    // the bowl goes; the oven comes up, and the dish goes in it
    if (this.bowl) s.tweens.add({ targets: this.bowl, x: -200, rotation: 0, duration: 320, ease: 'Quad.in' });
    this.ovenAt = { x: this.wx, y: ON + 8 };
    const w = OVEN.window, ox = this.ovenAt.x, oy = this.ovenAt.y;
    this.ovenBack = this.keep(s.add.graphics().setDepth(19));
    const oven = this.keep(img(s, ox, oy, 'medicine_oven').setDepth(23));
    this.ovenFront = this.keep(s.add.graphics().setDepth(24));
    const parts = [this.ovenBack, oven, this.ovenFront];
    for (const p of parts) { p.setY(p.y + 340); s.tweens.add({ targets: p, y: p.y - 340, duration: 380, ease: 'Back.out' }); }
    const dish = this.dish!;
    this.props = this.props.filter((o) => o !== dish);
    this.keep(dish);
    s.tweens.add({
      targets: dish, x: ox, y: oy + w.y + w.h - 10, scale: 0.78, duration: 520, delay: 300, ease: 'Quad.inOut',
      onStart: () => dish.setDepth(21),
      onComplete: () => this.thunk(),
    });
  }

  // ---- 4. the oven --------------------------------------------------------------------------

  private bakeBegin(): void {
    // the oven and the dish stay
    const keep = this.props;
    this.props = [];
    this.begin('bake', 'TAKE THEM OUT AT THE DING!');
    this.props = keep;
    this.bakeFrom = SONG.at.bar_bake + 0.1;
    this.baking = true;
    this.tickIn = 0;
    this.openStep(SONG.at.bar_cut - 0.3);
  }

  private bake(dt: number): void {
    if (this.baking) {
      this.done = Math.max(0, (this.song - this.bakeFrom) / BAKE_FOR);
      this.tickIn -= dt;
      if (this.tickIn <= 0 && !this.dinged) { this.tickIn = SONG.beat / 2; this.tick(); }
      if (!this.dinged && this.done >= 1) { this.dinged = true; this.ding(); }
      if (this.done >= BURNT) this.takeOut();
    }
    this.drawOven();
    this.drawDish();
  }

  private drawOven(): void {
    const b = this.ovenBack, f = this.ovenFront;
    if (!b || !f) return;
    const w = OVEN.window, x = this.ovenAt.x + w.x, y = this.ovenAt.y + w.y;
    b.clear();
    b.fillStyle(0x1d1410, 1);
    b.fillRect(x - 4, y - 4, w.w + 8, w.h + 8);
    if (this.baking) {
      const glow = this.dinged ? 0.85 + Math.sin(this.t * 14) * 0.15 : 0.6 + Math.min(1, this.done) * 0.2;
      b.fillStyle(0xff8a2a, glow);
      b.fillRect(x, y, w.w, w.h);
    }
    // the glass, and the timer's hand going round to the ding
    f.clear();
    f.fillStyle(0x2a1a10, 0.12);
    f.fillRect(x, y, w.w, w.h);
    f.lineStyle(4, 0xffffff, 0.35);
    f.lineBetween(x + 14, y + w.h - 12, x + 44, y + 10);
    const t = OVEN.timer, tx = this.ovenAt.x + t.x, ty = this.ovenAt.y + t.y;
    if (!OVEN.face) {
      f.fillStyle(0xf7f1e0, 1);
      f.fillCircle(tx, ty, t.r);
    }
    f.fillStyle(0xcc302a, 1);
    f.fillTriangle(tx - 5, ty - t.r - 1, tx + 5, ty - t.r - 1, tx, ty - t.r + 7);
    const a = -Math.PI / 2 + Math.min(this.done, 1.5) * Math.PI * 2;
    f.lineStyle(3.5, 0x231d1b, 1);
    f.lineBetween(tx, ty, tx + Math.cos(a) * (t.r - 4), ty + Math.sin(a) * (t.r - 4));
  }

  private takeOut(): void {
    if (!this.baking) return;
    this.baking = false;
    this.outAt = this.done;
    const d = this.done;
    this.rate(d >= BAKE_GOOD[0] && d <= BAKE_GOOD[1] ? 2 : d >= BAKE_OK[0] && d <= BAKE_OK[1] ? 1 : 0);
    if (d > BAKE_OK[1]) {
      this.host.word('medicine_burnt', this.ovenAt.x, this.ovenAt.y - 150, true);
      for (let i = 0; i < 4; i++) this.scene.time.delayedCall(i * 180, () => this.puff(this.ovenAt.x + (i - 1.5) * 40, this.ovenAt.y - 140));
    }
    this.thunk();
    const s = this.scene, dish = this.dish!;
    s.tweens.add({ targets: dish, y: dish.y + 40, x: dish.x + 30, alpha: 0, duration: 300, ease: 'Quad.in' });
  }

  /** "Let the sweet aroma fill up the air": a waft of it, from the oven to Mammy. */
  private waft(): void {
    const s = this.scene, from = { x: this.ovenAt.x + (Math.random() - 0.5) * 120, y: this.ovenAt.y - 260 };
    const to = { x: this.mx - 8, y: MAMMY.chin - 52 };
    const burnt = (this.baking ? this.done : this.outAt) > BAKE_OK[1];
    const w = img(s, from.x, from.y, burnt ? 'puff' : 'medicine_waft').setDepth(9).setAlpha(0);
    if (burnt) w.setTint(0x555555);
    const go = { k: 0 };
    s.tweens.add({
      targets: go, k: 1, duration: 2000, ease: 'Sine.inOut',
      onUpdate: () => {
        const k = go.k;
        w.setPosition(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 70 + Math.sin(k * 12) * 8);
        w.setAlpha(Math.sin(k * Math.PI) * 0.95).setScale((0.7 + k * 0.5) / TEX);
      },
      onComplete: () => w.destroy(),
    });
  }

  private sniff(): void {
    this.mammyFace('calm', 0.7);
    this.sniffSound();
  }

  private smile(): void {
    const burnt = (this.baking ? this.done : this.outAt) > BAKE_OK[1];
    if (burnt) { this.mammyFace('disgusted'); return; }
    this.mammyFace('smile');
    // the cloud lifts
    this.scene.tweens.add({ targets: this.storm, y: this.storm.y - 60, alpha: 0, duration: 700 });
  }

  private smells(): void {
    const burnt = (this.baking ? this.done : this.outAt) > BAKE_OK[1];
    this.say(burnt ? "SOMETHING'S BURNING!" : 'SOMETHING SMELLS GOOD!', 2.6);
  }

  // ---- 5. cutting it up -------------------------------------------------------------------

  private cutBegin(): void {
    if (this.baking) this.takeOut();
    const s = this.scene;
    this.begin('cut', 'CUT IT INTO SQUARES!');
    const d = this.outAt, key = d < BAKE_OK[0] ? 'medicine_tray_raw' : d > BAKE_OK[1] ? 'medicine_tray_burnt' : 'medicine_tray';
    const ty = 286;
    const tray = this.keep(img(s, this.wx, ty, key).setDepth(20));
    tray.setScale(tray.scale * 1.25).setAlpha(0);
    s.tweens.add({ targets: tray, scale: tray.scale / 1.25, alpha: 1, duration: 240, ease: 'Back.out' });
    const i = TRAY.inside, x0 = this.wx + i.x, y0 = ty + i.y;
    this.guides = [
      { a: { x: x0 + i.w / 3, y: y0 + 6 }, b: { x: x0 + i.w / 3, y: y0 + i.h - 6 } },
      { a: { x: x0 + (i.w * 2) / 3, y: y0 + 6 }, b: { x: x0 + (i.w * 2) / 3, y: y0 + i.h - 6 } },
      { a: { x: x0 + 6, y: y0 + i.h / 2 }, b: { x: x0 + i.w - 6, y: y0 + i.h / 2 } },
    ].map((g) => ({ ...g, lo: 1, hi: 0, cut: false }));
    const lines = this.keep(s.add.graphics().setDepth(21));
    for (const g of this.guides) {
      const n = Math.ceil(Math.hypot(g.b.x - g.a.x, g.b.y - g.a.y) / 16);
      for (let k = 0; k < n; k += 1) {
        const p = k / n, q = Math.min(1, (k + 0.55) / n);
        lines.lineStyle(3, 0xfbf6ea, 0.9);
        lines.lineBetween(g.a.x + (g.b.x - g.a.x) * p, g.a.y + (g.b.y - g.a.y) * p, g.a.x + (g.b.x - g.a.x) * q, g.a.y + (g.b.y - g.a.y) * q);
      }
    }
    this.cutMarks = this.keep(s.add.graphics().setDepth(22));
    this.knife = this.keep(img(s, this.wx + i.w / 2 + 60, ty + 40, 'medicine_knife').setDepth(40).setRotation(-0.3));
  }

  private cutting(): void {
    const f = this.finger, knife = this.knife!;
    // the knife's edge is where the finger is, along whichever line is nearest
    let near = this.guides[0], best = Infinity;
    for (const g of this.guides) {
      const len2 = (g.b.x - g.a.x) ** 2 + (g.b.y - g.a.y) ** 2;
      const t = ((f.x - g.a.x) * (g.b.x - g.a.x) + (f.y - g.a.y) * (g.b.y - g.a.y)) / len2;
      const px = g.a.x + (g.b.x - g.a.x) * t, py = g.a.y + (g.b.y - g.a.y) * t, d = Math.hypot(f.x - px, f.y - py);
      if (d < best && !g.cut) { best = d; near = g; }
      if (g.cut || d > CUT_NEAR || t < -0.15 || t > 1.15) continue;
      g.lo = Math.min(g.lo, t);
      g.hi = Math.max(g.hi, t);
      if (g.hi - g.lo >= CUT_ALONG) this.cutLine(g);
    }
    const upright = Math.abs(near.b.x - near.a.x) < Math.abs(near.b.y - near.a.y);
    knife.setPosition(f.x, f.y).setRotation(upright ? -Math.PI / 2 : 0);
  }

  private cutLine(g: { a: Point; b: Point; cut: boolean }): void {
    g.cut = true;
    this.cuts++;
    this.chop();
    const l = this.cutMarks!;
    l.lineStyle(5, 0x1c0f08, 0.9);
    l.lineBetween(g.a.x, g.a.y, g.b.x, g.b.y);
    l.lineStyle(1.5, 0xc89a6a, 0.6);
    l.lineBetween(g.a.x + 2, g.a.y + 2, g.b.x + 2, g.b.y + 2);
    if (this.cuts === this.guides.length) this.closeAt = Math.min(this.closeAt, this.song + 0.5);
  }

  private cutEnd(): void {
    this.rate(this.cuts >= 3 ? 2 : this.cuts >= 2 ? 1 : 0);
  }

  // ---- serving, and how it went down ---------------------------------------------------

  private serve(): void {
    const s = this.scene;
    this.won = this.total >= WIN;
    this.clear();
    this.step = 'serve';
    this.open = false;
    this.banner.setVisible(false);
    this.bannerText.setText('');
    this.clock.clear();
    this.billFace('smug', 1.4, 'serve');
    const d = this.outAt, key = d > BAKE_OK[1] ? 'medicine_tray_burnt' : 'medicine_tray';
    this.plate = img(s, this.wx, ON - 30, 'medicine_plate').setDepth(30);
    this.square = img(s, this.wx, ON - 38, 'medicine_square').setDepth(31);
    if (key !== 'medicine_tray') this.square.setTint(0x3a3a3a);
    if (d < BAKE_OK[0]) this.square.setTint(0xc8a070);
    const to = { x: this.mx - 92, y: COUNTER + 12 };
    s.tweens.add({ targets: this.plate, x: to.x, y: to.y, duration: 700, ease: 'Quad.inOut', onComplete: () => this.plate!.setDepth(9) });
    s.tweens.add({ targets: this.square, x: to.x, y: to.y - 8, duration: 700, ease: 'Quad.inOut', onComplete: () => this.square!.setDepth(9.5) });
  }

  /** Mammy takes a bite. */
  private bite(): void {
    if (!this.square || this.bites >= 3) return;
    this.bites++;
    this.mammyPose('eat');
    this.munch();
    const sq = this.square, fw = sq.frame.width, fh = sq.frame.height;
    if (this.bites < 3) sq.setCrop(0, 0, fw * (1 - this.bites / 3), fh);
    else sq.setVisible(false);
    // the piece itself, at her mouth (in front of her face, which her hand is behind)
    this.morsel ??= img(this.scene, 0, 0, 'medicine_square').setDepth(3.5);
    this.morsel.setPosition(this.mx - 24, MAMMY.chin - 8).setScale(0.62 / TEX).setRotation(-0.3).setVisible(true);
    if (!this.won && this.outAt > BAKE_OK[1]) this.morsel.setTint(0x3a3a3a);
    this.chewUntil = this.t + 0.65;
    if (this.won) {
      const look = ['smile', 'laugh', 'dazed'][this.bites - 1];
      this.mammyFace(look);
      this.host.word('medicine_mmm', this.mx - 110, MAMMY.chin - 110);
      this.hearts(this.bites + 2);
      if (this.bites === 3) this.mellow = true;
      this.billFace(this.bites === 2 ? 'laugh' : 'smug', 1.2);
    } else {
      this.mammyFace(['disgusted', 'angry', 'yell'][this.bites - 1]);
      this.billFace(['guilty', 'worried', 'shocked'][this.bites - 1], 2);
      if (this.bites === 2) this.scene.tweens.add({ targets: this.storm, y: MAMMY.chin - 160, alpha: 1, duration: 500 });
    }
  }

  private afterglow(): void {
    if (this.won) this.billFace('laugh', 1.5, 'cheer');
  }

  private trick(): void {
    if (!this.won) return;
    this.host.word('medicine_trick', this.wx, 200, true);
    this.mammyFace('laugh');
    this.billFace('laugh', 2.4, 'cheer');
    this.hearts(6);
  }

  private yesItDid(): void {
    if (!this.won) return;
    this.mammyFace('smile');
    this.billFace('smile', 2);
  }

  private theEnd(): void {
    if (!this.won) sound.stopMusic();
    this.host.finish(this.won);
  }

  // ---- the people's faces -------------------------------------------------------------------

  private billFace(look: string, hold = 0, pose = 'stand'): void {
    this.billLook = look;
    setLook(this.billHead, 'bill', look);
    if (pose !== this.billPose) {
      this.billPose = pose;
      applyArt(this.billBody, `medicine_bill_${pose}`);
    }
    this.billBusy = hold ? this.t + hold : 0;
  }

  private mammyFace(look: string, hold = 0): void {
    setLook(this.mammyHead, 'mammy', look);
    this.mammyBusy = hold ? this.t + hold : 0;
  }

  private mammyPose(pose: string): void {
    applyArt(this.mammyBody, `medicine_mammy_${pose}`);
  }

  private say(words: string, seconds: number): void {
    this.speech?.destroy();
    const mouth = { x: this.mx - 6, y: MAMMY.chin - 28 };
    const box = bubble(this.scene, this.mx - 66, MAMMY.chin - 150, words, mouth, 19, 'left');
    this.speech = box;
    this.speechUntil = this.t + seconds;
  }

  private thunder(): void {
    const s = this.scene, st = this.storm;
    s.tweens.add({ targets: st, x: st.x + 6, duration: 50, yoyo: true, repeat: 5 });
    st.setTint(0xfff6a0);
    s.time.delayedCall(260, () => st.clearTint());
    this.rumble();
  }

  private hearts(n: number): void {
    const s = this.scene;
    for (let i = 0; i < n; i++) {
      const h = img(s, this.mx + (Math.random() - 0.5) * 90, MAMMY.chin - 60, i % 3 === 2 ? 'sparkle' : 'heart').setDepth(9).setAlpha(0);
      s.tweens.add({ targets: h, y: h.y - 120 - Math.random() * 60, x: h.x + (Math.random() - 0.5) * 60, alpha: { from: 1, to: 0 }, duration: 1400, delay: i * 140, onComplete: () => h.destroy() });
    }
  }

  private steam(x: number, y: number): void {
    const s = this.scene, p = img(s, x + (Math.random() - 0.5) * 40, y, 'steam').setDepth(35).setAlpha(0.8);
    s.tweens.add({ targets: p, y: y - 60, alpha: 0, duration: 900, onComplete: () => p.destroy() });
  }

  private puff(x: number, y: number): void {
    const s = this.scene, p = img(s, x, y, 'puff').setDepth(35).setTint(0x444444);
    s.tweens.add({ targets: p, y: y - 70, alpha: 0, scale: p.scale * 1.8, duration: 900, onComplete: () => p.destroy() });
  }

  // ---- the sounds of the kitchen (its own, made of tones and noise) ------------------------
  // How loud each comes out, by its loudest moment (tools/test/listen.cjs; the mouth "bonk" is
  // 0.18): the README has them.

  private pluck(): void {
    sound.tone({ type: 'triangle', f0: 760, f1: 420, dur: 0.1, vol: 0.75 });
    sound.noise({ dur: 0.05, vol: 0.5, filter: 'highpass', f0: 2400 });
  }

  private plop(k: number): void {
    sound.tone({ type: 'sine', f0: 340 * k, f1: 110, dur: 0.16, vol: 0.65 });
    sound.noise({ dur: 0.1, vol: 0.4, filter: 'lowpass', f0: 900 });
  }

  /** The spoon going round in the batter: wet. */
  private slosh(): void {
    sound.noise({ dur: 0.2, vol: 0.9, filter: 'lowpass', f0: 1300, f1: 380 });
    sound.tone({ type: 'sine', f0: 150 + Math.random() * 30, f1: 90, dur: 0.12, vol: 0.25 });
  }

  /** The batter going into the dish. */
  private glugSound(): void {
    sound.tone({ type: 'sine', f0: 190 + Math.random() * 40, f1: 110, dur: 0.11, vol: 0.45 });
    sound.noise({ dur: 0.1, vol: 0.6, filter: 'lowpass', f0: 900 });
  }

  private cocoaPuff(): void {
    sound.noise({ dur: 0.3, vol: 0.4, filter: 'highpass', f0: 1800, f1: 3200 });
  }

  /** The kitchen timer, ticking. */
  private tick(): void {
    sound.tone({ type: 'square', f0: 2200, dur: 0.03, vol: 0.35 });
  }

  private ding(): void {
    for (const [f, v] of [[1568, 0.32], [3136, 0.1], [2350, 0.08]] as const) sound.tone({ type: 'sine', f0: f, dur: 1.3, vol: v });
  }

  /** The oven door. */
  private thunk(): void {
    sound.tone({ type: 'square', f0: 140, f1: 60, dur: 0.14, vol: 0.5 });
    sound.noise({ dur: 0.1, vol: 0.7, filter: 'lowpass', f0: 700 });
  }

  private chop(): void {
    sound.noise({ dur: 0.07, vol: 1, filter: 'bandpass', f0: 2600 });
    sound.tone({ type: 'triangle', f0: 200, f1: 90, dur: 0.1, vol: 0.85 });
  }

  /** Mammy, eating. */
  private munch(): void {
    for (let i = 0; i < 3; i++) {
      sound.noise({ dur: 0.08, vol: 1.3, filter: 'lowpass', f0: 1500, at: 0.12 + i * 0.17 });
      sound.tone({ type: 'sine', f0: 170, f1: 120, dur: 0.08, vol: 0.5, at: 0.12 + i * 0.17 });
    }
  }

  /** Two sniffs. */
  private sniffSound(): void {
    for (const at of [0, 0.24]) sound.noise({ dur: 0.18, vol: 0.45, filter: 'highpass', f0: 2000, f1: 3500, at });
  }

  /** Thunder, in Mammy's cloud. */
  private rumble(): void {
    sound.tone({ type: 'sine', f0: 70, f1: 40, dur: 0.7, vol: 0.4 });
    sound.noise({ dur: 0.7, vol: 0.55, filter: 'lowpass', f0: 500, f1: 150 });
  }

  private wah(): void {
    sound.tone({ type: 'sawtooth', f0: 330, f1: 220, dur: 0.34, vol: 0.45 });
  }

  // ---- input -------------------------------------------------------------------------------

  press(at: Point): void {
    this.down = true;
    this.finger = { ...at };
    this.lastAngle = null;
    if (!this.open) return;
    if (this.step === 'herb') this.pick(at);
    else if (this.step === 'bake' && this.baking && this.done >= 0.4) this.takeOut();
    else if (this.step === 'cut') for (const g of this.guides) { g.lo = 1; g.hi = 0; }
  }

  release(_at: Point): void {
    this.down = false;
    this.lastAngle = null;
  }

  timeUp(): boolean {
    return this.won;
  }

  // ---- once a frame ------------------------------------------------------------------------

  update(dt: number): void {
    if (this.lead < 0) {
      // how long the card was up: the music started with it
      const card = 0.3 + (this.host.auto ? 0.5 : 1.9);
      this.lead = Phaser.Math.Clamp((performance.now() - this.builtAt) / 1000 - DECODE, 0, card + 0.6);
    }
    this.t += dt;
    this.listen(dt);
    while (this.cues.length && this.song >= this.cues[0].at) this.cues.shift()!.run();

    if (!this.host.auto && this.down) {
      const p = this.scene.input.activePointer;
      this.finger = this.scene.cameras.main.getWorldPoint(p.x, p.y);
    }
    if (this.open && this.song >= this.closeAt && this.step !== 'bake') this.open = false;

    if (this.step === 'herb') {
      this.drawButter(dt);
      this.leaves.forEach((l, i) => { if (!l.picked) l.im.setRotation(l.rot + Math.sin(this.t * 2.2 + i) * 0.06); });
    } else if (this.step === 'stir') {
      if (this.open && this.down) this.stir();
      this.drawBatter();
    } else if (this.step === 'pour') {
      this.pour(dt);
      this.drawBatter();
    } else if (this.step === 'bake') {
      this.bake(dt);
      if (this.song >= SONG.at.aroma) {
        this.waftIn -= dt;
        if (this.waftIn <= 0) { this.waftIn = 0.5; this.waft(); }
      }
    } else if (this.step === 'cut') {
      if (this.open && this.down) this.cutting();
    }
    if (this.speech && this.t > this.speechUntil) { this.speech.destroy(); this.speech = undefined; }
    if (this.chewUntil && this.t > this.chewUntil) {
      this.chewUntil = 0;
      this.morsel?.setVisible(false);
      this.mammyPose('relax');
    }
    this.drawClock();
    this.people();
  }

  /** Keep to the song as it is heard. The music started as the game was laid out, so the card's
   *  length is a good guess at how far in it is; but where the song can be heard playing, its own
   *  clock says exactly, and the game is drawn into step with that (a jump if it is far out). */
  private listen(dt: number): void {
    const s = sound as unknown as Hearing, ctx = s.ctx;
    if (this.songFrom < 0 || !ctx || ctx.state !== 'running' || s.playing?.track !== this.music) return;
    const heard = ctx.currentTime - this.songFrom - (ctx.outputLatency || 0);
    const off = heard - this.song;
    this.lead += Math.abs(off) > 0.4 ? off : off * Math.min(1, dt * 3);
  }

  /** Watch for the song starting (it starts while the card is up, before the game is being
   *  played), and note when it did by the sound's clock. Stops watching once it has, or after
   *  ten seconds of not (no sound, or the game was skipped). */
  private watchForSong(): void {
    const ev = this.scene.events, s = sound as unknown as Hearing;
    let left = 10;
    const watch = (_time: number, delta: number) => {
      left -= delta / 1000;
      if (s.ctx && s.playing?.track === this.music) {
        // (it began some time since the last frame)
        this.songFrom = s.ctx.currentTime - Math.min(delta, 50) / 2000;
        ev.off(Phaser.Scenes.Events.UPDATE, watch);
      } else if (left <= 0) ev.off(Phaser.Scenes.Events.UPDATE, watch);
    };
    ev.on(Phaser.Scenes.Events.UPDATE, watch);
  }

  /** How long is left of the step, under its name. */
  private drawClock(): void {
    const g = this.clock;
    g.clear();
    if (!this.open || this.step === 'bake') return;
    const k = Phaser.Math.Clamp((this.closeAt - this.song) / (this.closeAt - this.openAt), 0, 1), w = 150, x = view.W / 2 - w / 2, y = 134;
    g.fillStyle(0x18100a, 0.3);
    g.fillRoundedRect(x + 2, y + 2, w, 9, 4);
    g.fillStyle(0xf9f4e4, 1);
    g.fillRoundedRect(x, y, w, 9, 4);
    g.fillStyle(k < 0.25 ? 0xcc302a : 0x549e4d, 1);
    g.fillRoundedRect(x + 2, y + 2, (w - 4) * k, 5, 2);
  }

  /** Bill sings along when he is not busy; both of them nod to the music once there is something to nod about. */
  private people(): void {
    const song = this.song, beat = (song - SONG.firstBar) / SONG.beat;
    const nod = Math.pow(Math.abs(Math.sin(beat * Math.PI)), 3);
    this.bill.setY(BILL.chin - nod * 3);
    this.billHead.setRotation(Math.sin(beat * Math.PI) * 0.03);
    if (this.billBusy && this.t > this.billBusy) {
      this.billBusy = 0;
      this.billFace(this.step === 'serve' && this.won ? 'smile' : 'smug');
    }
    if (!this.billBusy && this.singing(song)) {
      const look = Math.floor(song / 0.2) % 2 ? 'talking' : 'smug';
      if (look !== this.billLook) { this.billLook = look; setLook(this.billHead, 'bill', look); }
    } else if (!this.billBusy && this.billLook === 'talking') {
      this.billLook = 'smug';
      setLook(this.billHead, 'bill', 'smug');
    }
    if (this.mammyBusy && this.t > this.mammyBusy) {
      this.mammyBusy = 0;
      const back = this.storm.alpha > 0.5 ? 'worried' : this.mellow ? 'dazed' : 'smile';
      this.mammyFace(this.step === 'intro' ? 'angry' : back);
    }
    if (this.mellow) {
      this.mammy.setRotation(Math.sin(beat * Math.PI * 0.5) * 0.05);
      this.mammy.setY(MAMMY.chin - nod * 3);
    }
    this.storm.setY(this.storm.y + Math.sin(this.t * 3) * 0.15);
  }

  /** Whether the song has Bill singing just now (it is sung as him: "So me go in the kitchen..."):
   *  in the first two lines, and the chorus at the end. */
  private singing(song: number): boolean {
    const at = SONG.at;
    const spans: [number, number][] = [[at.mil, at.heart + 0.5], [at.chorus, at.need + 0.6], [at.trick, at.yes + 0.6]];
    return spans.some(([a, b]) => song >= a && song <= b);
  }

  // ---- self-play, for the tests -------------------------------------------------------------

  bot(dt: number): void {
    const clumsy = this.host.auto === 'clumsy';
    if (!this.open) {
      if (this.down) this.release(this.finger);
      return;
    }
    this.botIn -= dt;
    if (this.step === 'herb') {
      if (this.botIn > 0) return;
      this.botIn = clumsy ? 1.7 : 0.42;
      const leaf = this.leaves.find((l) => !l.picked);
      if (!leaf) return;
      const at = { x: leaf.x + Math.sin(leaf.rot) * LEAF.h * 0.45, y: leaf.y - Math.cos(leaf.rot) * LEAF.h * 0.45 };
      this.press(at);
      this.release(at);
    } else if (this.step === 'stir') {
      const m = this.mouth, b = BOWL.batter;
      this.botAngle += dt * Math.PI * 2 * (clumsy ? 0.28 : 1.2);
      this.finger = { x: m.x + Math.cos(this.botAngle) * b.rx * 0.7, y: m.y + Math.sin(this.botAngle) * b.ry * 0.7 };
      if (!this.down) this.press(this.finger);
    } else if (this.step === 'pour') {
      const stop = clumsy ? 0.97 : DISH.line - 0.01;
      if (!this.down && this.fill < stop && this.botIn <= 0) this.press({ x: view.W / 2, y: H / 2 });
      else if (this.down && this.fill >= stop) this.release(this.finger);
    } else if (this.step === 'bake') {
      if (this.baking && this.done >= (clumsy ? 1.33 : 1.04)) {
        this.press({ x: view.W / 2, y: H / 2 });
        this.release(this.finger);
      }
    } else if (this.step === 'cut') {
      if (this.botIn > 0) return;
      const g = this.guides[this.botGuide];
      // (the careless one cuts one line, and then forgets)
      if (!g || (clumsy && this.botGuide > 0)) return;
      if (this.botAlong < 0) {
        this.botAlong = 0;
        this.finger = { ...g.a };
        this.press(this.finger);
      }
      this.botAlong = Math.min(1, this.botAlong + dt / 0.4);
      this.finger = { x: g.a.x + (g.b.x - g.a.x) * this.botAlong, y: g.a.y + (g.b.y - g.a.y) * this.botAlong };
      if (this.botAlong >= 1) {
        this.release(this.finger);
        this.botAlong = -1;
        this.botGuide++;
        this.botIn = 0.3;
      }
    }
  }
}
