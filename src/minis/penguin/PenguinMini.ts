import Phaser from 'phaser';
import { H, MAX_W, TEX, view } from '../../config';
import { Doll } from '../../art/fight';
import { applyArt, img } from '../../art/sticker';
import { sound } from '../../audio/sound';
import { bubble } from '../../ui/bubble';
import { label } from '../../ui/text';
import { Mini, Point } from '../Mini';
import { FACE, face } from '../shared/people';
import { STORE_H, STORE_W } from './art';
import {
  AISLES, BILL, BILL_HEAD, BOSS, BOSS_WALK, BOWLS, CANS_X, CLUMSY_HOLDS, COVER, DOUBTS, FLOOR, GETUP, GUY, HEAD, HEELS,
  NEAR, NOSE, PEER, RUN, SHELF_TOP, SIGNS, START_X, STEP, STOPPED, WARN, aisles, billX, chinOf,
} from './layout';
import { SOUNDS } from './sounds';

type Image = Phaser.GameObjects.Image;
type Box = Phaser.GameObjects.Container;
type Thing = Phaser.GameObjects.GameObject;
type Who = 'guy' | 'boss' | 'bill';

// ---- what is said ---------------------------------------------------------------------------------
// All of it is made up but the story itself (README.md): the owner's to put right.

/** Along the bottom, as Bill tells it. */
const TOLD = {
  where: "ORCHARD SUPPLY HARDWARE, THE LATE '60s",
  who: 'BILL WORKED WITH A GUY WHO...',
  start: '...WOULD GET A RUNNING START...',
  slide: '...AND SLIDE AROUND THE AISLES ON HIS STOMACH. LIKE A PENGUIN.',
  oneDay: 'ONE DAY, THE MANAGER CAME LOOKING FOR HIM.',
  sneak: "DON'T LET HIM SEE YOU!",
  getUp: 'QUICK! GET UP AND WALK AWAY!',
  gone: "BEFORE HE KNEW WHAT HAD HAPPENED, HE'D POPPED UP AND WALKED OFF.",
  never: 'HE NEVER DID FIGURE OUT WHAT HIT HIM.',
  busted: 'BUSTED.',
};
/** What the manager says while he looks for him, and down each aisle (they are named on the signs). */
const OFFSTAGE = 'WHERE IS HE?!';
const ARRIVES = 'WHERE IS THAT KID?!';
const NOT_HERE = (aisle: number) => `NOT IN ${SIGNS[aisle]}...`;
/** ...and each time he nearly sees him: he cannot be sure what he saw. */
const DOUBTED = ['...HUH? MUST BE SEEING THINGS.', "I KNOW YOU'RE HERE SOMEWHERE!"];
const FOUND = 'THERE YOU ARE!';
/** After he has been bowled over. */
const AFTER = { sit: '...?', what: 'WHAT JUST HAPPENED?!', ask: 'DID YOU SEE THAT?!', bill: 'SEE WHAT?', last: 'WHY I OUGHTA...' };
/** Bill, the first time he sees him at it. */
const AGAIN = 'THERE HE GOES AGAIN.';

/** How far above the spot a figure stands on its middle is: it turns about that when it spins. */
const MID = 118;
/** Where the Penguin starts the first slide: out in the open, to the right of the cans. */
const PRACTICE_X = 236;
/** How fast he scurries back behind the cans, and strolls away at the end. */
const SCURRY = 820;
const STROLL = 170;

type Phase = 'outside' | 'practice' | 'enter' | 'hunt' | 'down' | 'escape' | 'caught' | 'done';
/** What the Penguin is doing. Standing up and out in the open he can be seen; down on the floor
 *  he is under the manager's notice (the man is looking for somebody standing up), unless he is
 *  lying still right in front of him. */
type Act = 'stand' | 'hide' | 'run' | 'dive' | 'slide' | 'lie' | 'scurry' | 'up' | 'stroll' | 'caught' | 'gone';
/** What the manager is doing: walking this way, looking this way, down an aisle (his back to
 *  us), about to turn round, wondering what he just saw, or flat on the floor. */
type BossAct = 'off' | 'walk' | 'look' | 'peer' | 'warn' | 'squint' | 'down' | 'after';

const POSES: Record<Who, Record<string, Doll>> = { guy: GUY, boss: BOSS, bill: BILL };

/** Somebody in this game: a body in a pose, and a head hung on it by the chin. The two of them
 *  have heads of their own, a look to each picture (art.ts); Bill's is his own face, from
 *  everybody's set. Everybody is drawn facing right; `turn(-1)` faces them left. The body turns
 *  about its middle when it is sent flying (`spin`). */
class Figure {
  readonly box: Box;
  readonly spin: Box;
  private readonly body: Image;
  private readonly head: Image;
  pose = '';
  look = '';
  way = 1;

  constructor(private readonly scene: Phaser.Scene, readonly who: Who, pose: string, look: string) {
    this.body = img(scene, 0, MID, `penguin_${who}_${pose}`);
    this.head = img(scene, 0, 0, this.headKey(look));
    this.spin = scene.add.container(0, -MID, [this.body, this.head]);
    this.box = scene.add.container(0, 0, [this.spin]);
    this.set(pose, look);
  }

  private headKey(look: string): string {
    if (this.who !== 'bill') return `penguin_${this.who}_head_${look}`;
    const key = face('bill', look);
    return this.scene.textures.exists(key) ? key : 'penguin_bill_head';
  }

  /** Strike a pose (and, if one is given, pull a face). */
  set(pose: string, look = this.look): this {
    this.pose = pose;
    this.look = look;
    applyArt(this.body, `penguin_${this.who}_${pose}`);
    this.body.setPosition(0, MID);
    const key = this.headKey(look), chin = chinOf(POSES[this.who][pose]);
    applyArt(this.head, key);
    const k = this.who !== 'bill' ? 1 : key === 'penguin_bill_head' ? BILL_HEAD / HEAD : BILL_HEAD / FACE;
    this.head.setScale(k / TEX).setPosition(chin.x, chin.y + MID).setRotation(chin.tilt);
    return this;
  }

  face(look: string): this {
    return look === this.look ? this : this.set(this.pose, look);
  }

  turn(way: number): this {
    this.way = way;
    this.box.setScale(way, 1);
    return this;
  }

  private get tall(): number {
    return this.who === 'bill' ? BILL_HEAD : HEAD;
  }

  /** So far up the head from the chin (a fraction of how tall it is), on the page. */
  private up(k: number): Point {
    const c = chinOf(POSES[this.who][this.pose]), d = this.tall * k;
    return { x: this.box.x + (c.x + Math.sin(c.tilt) * d) * this.way, y: this.box.y + c.y - Math.cos(c.tilt) * d };
  }

  get mouth(): Point {
    return this.up(0.27);
  }

  get top(): Point {
    return this.up(1.05);
  }

  get eyes(): Point {
    return this.up(0.55);
  }
}

/** THE PENGUIN. Bill's story of a guy he worked with at Orchard Supply Hardware, in the late
 *  sixties, who would get a running start and slide round the aisles on his stomach like a
 *  penguin; and of the day the manager, angry and looking for him, was bowled over by him,
 *  and never knew what had hit him.
 *
 *  It opens on the store from the car park. Then the main aisle, from the side: the first slide
 *  is the player's to try (hold to run, let go to dive). Then the manager comes looking. He
 *  walks this way along the main aisle, stopping to look down each aisle in turn. Standing up
 *  out in the open, the Penguin can be seen; while the manager has his back turned (looking down
 *  an aisle) he can run, and once he is down on his belly he is under the man's notice. Slide
 *  into him fast enough and over he goes: STRIKE. Then get up and walk away before he sits up.
 *
 *  Three near misses (or being found behind the cans, or still lying there when he sits up)
 *  and he is caught. It is a story that waits for the player: there is no clock. */
export class PenguinMini extends Mini {
  readonly title = 'THE PENGUIN';
  readonly prompt = 'HOLD TO RUN, LET GO TO SLIDE!';
  readonly seconds = 60;
  readonly timed = false;

  phase: Phase = 'outside';
  private t = 0;
  private cues: { at: number; run: () => void }[] = [];
  private later: { left: number; run: () => void }[] = [];
  private said: { box: Box; left: number }[] = [];
  private bits: { im: Image; vx: number; vy: number; spin: number; life: number; drop: number }[] = [];
  private caption?: Phaser.GameObjects.Text;
  private hintText?: Phaser.GameObjects.Text;

  // ---- outside
  private street: Thing[] = [];
  private shot?: Box;

  // ---- inside
  private aisleX: number[] = [];
  guy!: Figure;
  boss!: Figure;
  bill!: Figure;
  /** Where the Penguin is (the spot he stands on, or that is under his belly), how fast he is going,
   *  and how high off the floor (diving). */
  act: Act = 'stand';
  x = PRACTICE_X;
  v = 0;
  lift = 0;
  /** A finger is down. */
  held = false;
  private stride = 0;
  private glideIn = 0;
  /** How many slides he has done, and how many he has been seen. */
  slides = 0;
  doubts = 0;
  private doubtTags: Image[] = [];

  // ---- the manager
  bossAct: BossAct = 'off';
  bossX = 0;
  private bossT = 0;
  /** Which of his stops he is at, or heading for: the aisles from right to left, and then the cans. */
  stop = 0;
  private walkStride = 0;
  private eye?: Image;
  private birds: Image[] = [];
  private birdsAt?: Point;

  // ---- bowled over
  /** Seconds left to get up in, before he sits up and sees who it was (and whether a tap has done it). */
  getup = 0;
  struck = false;
  /** Where he strolls off to afterwards, and whether that is round the corner into an aisle. */
  private whereTo = 0;
  private intoAisle = false;

  // ---- the bots
  private botWait = 0;
  private botHold = -1;
  private botTry = 0;
  private botFor = -1;

  private get cx(): number {
    return view.W / 2;
  }

  // ---- outside: the store, from the car park ----------------------------------------------------

  build(): void {
    const s = this.scene, cx = this.cx, W = view.W;
    const keep = <T extends Thing>(thing: T): T => {
      this.street.push(thing);
      return thing;
    };
    const has = (key: string) => s.textures.exists(key);
    const pick = (...keys: string[]) => keys.find(has);
    const ground = 404;
    keep(s.add.rectangle(cx, H / 2, MAX_W * 2, H * 2, 0x9ecae6).setDepth(0.5));
    const parts: Thing[] = [];
    const add = (x: number, y: number, key: string | undefined, depth: number, scale = 1): Image | undefined => {
      if (!key) return undefined;
      const im = img(s, x, y, key).setDepth(depth);
      im.setScale(im.scale * scale);
      parts.push(im);
      return im;
    };
    add(cx - 330, 70, pick('cloud'), 1);
    add(cx + 250, 56, pick('cloud'), 1, 0.8);
    add(W - 70, 64, pick('sun'), 1);
    // the car park, and its lines
    if (has('asphalt')) {
      parts.push(s.add.tileSprite(-48, ground - 6, (MAX_W + 96) * TEX, (H - ground + 60) * TEX, 'asphalt').setOrigin(0, 0).setScale(1 / TEX).setDepth(2));
    } else parts.push(s.add.rectangle(cx, (ground + H) / 2 + 20, MAX_W * 2, H - ground + 60, 0x6b666e).setDepth(2));
    parts.push(s.add.tileSprite(-48, ground - 4, (MAX_W + 96) * TEX, 26 * TEX, 'penguin_walk').setOrigin(0, 0).setScale(1 / TEX).setDepth(3));
    add(cx, ground + 4, 'penguin_store', 4);
    add(cx - STORE_W / 2 - 30, ground + 2, pick('palm'), 3.5, 1.1);
    add(cx + STORE_W / 2 + 30, ground + 2, pick('palm'), 3.5, 1.2);
    // what is parked out front: Bill's Bug, among others
    add(cx - 250, 500, pick('bug'), 6, 0.95);
    add(cx + 300, 494, pick('pickup_blue', 'pickup0'), 6, 0.95);
    add(cx + 40, 474, pick('sedan_red', 'sedan0'), 5, 0.8);
    // (it pushes in, slowly, towards the doors)
    this.shot = keep(s.add.container(cx, ground - STORE_H / 2, parts.map((p) => {
      const o = p as unknown as Phaser.GameObjects.Components.Transform;
      o.x -= cx;
      o.y -= ground - STORE_H / 2;
      return p;
    })).setDepth(1));
    this.words(TOLD.where);
  }

  // ---- inside: the main aisle ---------------------------------------------------------------------

  /** In through the doors: the main aisle, from the side. */
  private inside(): void {
    const s = this.scene, W = view.W;
    for (const o of this.street) {
      s.tweens.killTweensOf(o);
      o.destroy();
    }
    this.street = [];
    const strip = (key: string, x: number, y: number, w: number, h: number, depth: number) =>
      s.add.tileSprite(x, y, w * TEX, h * TEX, key).setOrigin(0, 0).setScale(1 / TEX).setDepth(depth);
    s.add.rectangle(this.cx, -30, MAX_W * 2, 64, 0xd9d3c3).setDepth(1);
    strip('penguin_ceiling', -48, 0, MAX_W + 96, SHELF_TOP + 6, 1);
    strip('penguin_shelves', -48, SHELF_TOP, MAX_W + 96, FLOOR - SHELF_TOP, 1);
    strip('penguin_floor', -48, FLOOR, MAX_W + 96, H - FLOOR + 48, 1);
    this.aisleX = aisles(W);
    this.aisleX.forEach((x, i) => {
      img(s, x, SHELF_TOP, 'penguin_aisle').setDepth(2);
      img(s, x, SHELF_TOP + 2 + (i % 2) * 8, `penguin_sign${i}`).setDepth(4).setRotation((i % 2 ? 1 : -1) * 0.02);
    });
    img(s, CANS_X, FLOOR + 6, 'penguin_cans').setDepth(12);

    // Bill on his stepladder, stocking a shelf
    const bx = billX(W);
    img(s, bx, FLOOR, 'penguin_ladder').setDepth(6);
    this.bill = new Figure(s, 'bill', 'stock', 'calm');
    this.bill.box.setPosition(bx, FLOOR - STEP).setDepth(7);

    this.guy = new Figure(s, 'guy', 'stand', 'grin');
    this.guy.box.setDepth(11);
    this.boss = new Figure(s, 'boss', 'walk1', 'angry').turn(-1);
    this.boss.box.setDepth(10).setVisible(false);
    this.bossX = W + 120;
    this.x = PRACTICE_X;
    this.act = 'stand';
    this.place();
    const white = s.add.rectangle(this.cx, H / 2, MAX_W * 2, H * 2, 0xffffff).setDepth(60);
    s.tweens.add({ targets: white, alpha: 0, duration: 260, onComplete: () => white.destroy() });
    this.phase = 'practice';
    this.words(TOLD.start);
    this.after(0.5, () => {
      if (this.act === 'stand' && this.phase === 'practice') this.hint('HOLD TO RUN!');
    });
    this.botWait = 0.7;
  }

  /** The first slide is over: one day, the manager came looking for him. */
  private enter(): void {
    const W = view.W;
    this.phase = 'enter';
    this.hint('');
    this.script([
      [0.2, () => {
        this.words(TOLD.oneDay);
        SOUNDS.grumble(0.9);
        // (from off to the right: the tail of it points that way)
        this.scrap(W - 150, 150, OFFSTAGE, { x: W + 30, y: 220 }, 22, 1.6);
        this.guy.set('stand', 'shock');
        this.bill.face('shocked');
        this.puff('alert', this.guy.top.x + 20, this.guy.top.y - 6, 0, -20, 0.8, 0, 30);
      }],
      [0.8, () => {
        // ...and back behind the paint cans with him, quick
        SOUNDS.scurry();
        this.act = 'scurry';
        this.guy.turn(-1);
      }],
      [0.9, () => {
        this.bill.face('calm');
        this.boss.box.setVisible(true);
        this.bossAct = 'walk';
      }],
    ]);
  }

  /** He is at the first aisle: the game proper. */
  private hunt(): void {
    const s = this.scene, cx = this.cx;
    this.phase = 'hunt';
    this.stop = 0;
    this.bossAt();
    this.eye = img(s, 0, 0, 'penguin_eye_open').setDepth(30);
    label(s, cx - 92, 25, 'SUSPICION', 20, '#fbf6ea').setDepth(88);
    this.doubtTags = [0, 1, 2].map((i) => {
      const tag = img(s, cx - 6 + i * 40, 25, 'penguin_doubt_off').setDepth(88).setRotation((i - 1) * 0.06);
      return tag.setScale(tag.scale * 0.86);
    });
    this.words(TOLD.sneak);
    this.hint('GO WHEN HE LOOKS AWAY!');
    this.peer();
  }

  // ---- the manager --------------------------------------------------------------------------------

  /** Where his stops are: the aisles from right to left, and last of all the cans. */
  private stopX(i: number): number {
    return i < AISLES ? this.aisleX[AISLES - 1 - i] : CANS_X + 190;
  }

  /** At the aisle: he turns his back and looks down it. */
  private peer(): void {
    this.bossAct = 'peer';
    this.bossT = 0;
    this.boss.set('peer', 'back').turn(1);
    // (to one side of his head: the eye over it says whether he is looking)
    const top = this.boss.top;
    this.scrap(Phaser.Math.Clamp(top.x - 130, 130, view.W - 130), top.y + 6, NOT_HERE(AISLES - 1 - this.stop), { x: top.x - 20, y: top.y + 20 }, 20, 1.4);
    SOUNDS.grumble(0.6);
    this.botFor = -1;
  }

  private bossAt(): void {
    this.bossX = this.stopX(this.stop);
  }

  /** What he does, once a frame, while he is looking for him. */
  private hunting(dt: number): void {
    const boss = this.boss;
    this.bossT += dt;
    if (this.bossAct === 'walk') {
      const to = this.stopX(this.stop);
      this.bossX = Math.max(to, this.bossX - BOSS_WALK * dt);
      this.walkStride += BOSS_WALK * dt;
      const pose = Math.floor(this.walkStride / 38) % 2 ? 'walk2' : 'walk1';
      if (pose !== boss.pose) boss.set(pose);
      if (this.bossX <= to) {
        if (this.stop < AISLES) this.peer();
        else this.found();
      }
    } else if (this.bossAct === 'peer' && this.bossT >= PEER[Math.min(this.stop, PEER.length - 1)]) {
      this.bossAct = 'warn';
      this.bossT = 0;
      sound.tick();
    } else if (this.bossAct === 'warn' && this.bossT >= WARN) {
      // round he turns, and on to the next
      this.stop++;
      this.bossAct = 'walk';
      this.bossT = 0;
      boss.set('walk1', 'angry').turn(-1);
    } else if (this.bossAct === 'squint' && this.bossT >= 1.7 && this.act === 'hide') {
      this.bossAct = 'walk';
      this.bossT = 0;
      boss.set('walk1', 'angry').turn(-1);
    }
    // can he see him?
    if (this.watching() && this.seen()) this.spotted();
  }

  /** He is facing this way, and looking. */
  private watching(): boolean {
    return this.bossAct === 'walk' || this.bossAct === 'look';
  }

  /** Standing up and out in the open, he can be seen; down on the floor, only lying still right in
   *  front of him. */
  private seen(): boolean {
    const upright = this.act === 'stand' || this.act === 'run' || this.act === 'up';
    if (upright) return this.x > COVER;
    return this.act === 'lie' && this.bossX - (this.x + NOSE) < NEAR;
  }

  /** He caught sight of something. */
  private spotted(): void {
    const s = this.scene, boss = this.boss;
    this.doubts++;
    this.doubtTags.forEach((t, i) => applyArt(t, i < this.doubts ? 'penguin_doubt' : 'penguin_doubt_off'));
    const tag = this.doubtTags[this.doubts - 1];
    if (tag) s.tweens.add({ targets: tag, scale: tag.scale * 1.5, duration: 140, yoyo: true });
    this.held = false;
    SOUNDS.hey();
    this.host.word('penguin_hey', Phaser.Math.Clamp(this.guy.top.x, 90, view.W - 90), this.guy.top.y - 50);
    if (this.doubts >= DOUBTS) return this.caught(FOUND);
    SOUNDS.glimpse();
    this.bossAct = 'squint';
    this.bossT = 0;
    boss.set('look', 'squint').turn(-1);
    this.hush();
    this.after(0.35, () => {
      if (this.phase !== 'hunt') return;
      const m = this.boss.mouth;
      this.scrap(Phaser.Math.Clamp(m.x - 30, 150, view.W - 150), m.y - 92, DOUBTED[this.doubts - 1], m, 21, 1.8);
    });
    // back behind the cans with him, quick, before the man can make out who it was
    this.guy.set('run1', 'shock').turn(-1);
    this.lift = 0;
    this.v = 0;
    this.act = 'scurry';
    SOUNDS.scurry();
  }

  /** He walked all the way to the cans, and looked behind them. */
  private found(): void {
    this.bossAct = 'look';
    this.boss.set('look', 'yell').turn(-1);
    this.caught(FOUND);
  }

  // ---- the Penguin ---------------------------------------------------------------------------------

  /** Off he goes: up on his feet (if he was not), and running. */
  private go(): void {
    if (this.act === 'hide') this.x = START_X;
    this.act = 'run';
    this.v = Math.max(this.v, 60);
    this.stride = 0;
    this.guy.set('run1', 'grin').turn(1);
    this.hint(this.phase === 'practice' ? 'LET GO TO SLIDE!' : '');
  }

  /** Down on his belly, head first. */
  private dive(): void {
    const s = this.scene;
    this.act = 'dive';
    this.slides++;
    this.guy.set('slide', 'glee').turn(1);
    this.hint('');
    s.tweens.add({ targets: this, lift: 34, duration: 120, ease: 'Quad.out', yoyo: true, onComplete: () => this.land() });
    this.host.word('penguin_wheee', Phaser.Math.Clamp(this.x + 60, 110, view.W - 110), FLOOR - 150);
    if (this.phase === 'practice') {
      this.words(TOLD.slide);
      this.after(0.35, () => {
        this.bill.set('stock', 'laugh');
        this.say(this.bill, AGAIN, 1.8, 70, -64);
      });
    }
  }

  private land(): void {
    if (this.act !== 'dive') return;
    this.lift = 0;
    this.act = 'slide';
    SOUNDS.flop();
    for (const side of [-1, 1]) this.puff('puff', this.x + side * 50, FLOOR - 4, side * 70, -40, 0.45, 60, 13, 0.6);
  }

  /** Once a frame: running, sliding, or scurrying back. */
  private moveGuy(dt: number): void {
    const W = view.W;
    if (this.act === 'run') {
      this.v = Math.min(RUN.top, this.v + RUN.accel * dt);
      this.x += this.v * dt;
      this.stride += this.v * dt;
      const pose = Math.floor(this.stride / 46) % 2 ? 'run2' : 'run1';
      if (pose !== this.guy.pose) {
        this.guy.set(pose);
        SOUNDS.step();
      }
      // he cannot run any further than this: he goes down whether the finger is up or not
      const room = this.phase === 'practice' ? W * 0.48 : this.bossX - HEELS - 170;
      if (this.x >= room) this.dive();
    } else if (this.act === 'dive' || this.act === 'slide') {
      if (this.act === 'slide') this.v = Math.max(0, this.v - RUN.friction * dt);
      // (the right of the page is as far as anybody goes)
      if (this.x + NOSE > W - 40) this.v = Math.max(0, this.v - 2600 * dt);
      this.x += this.v * dt;
      this.glideIn -= dt;
      if (this.act === 'slide' && this.glideIn <= 0 && this.v > STOPPED) {
        this.glideIn = 0.08;
        SOUNDS.glide(this.v / RUN.top);
        if (this.v > 200) this.puff('puff', this.x - 110, FLOOR - 10, -40, -16, 0.3, 30, 10, 0.35);
      }
      // into the manager?
      if (this.phase === 'hunt' && this.x + NOSE >= this.bossX - HEELS) {
        if (this.v >= BOWLS) return this.strike();
        this.x = this.bossX - HEELS - NOSE;
        this.v = 0;
      }
      if (this.act === 'slide' && this.v <= STOPPED) this.stopped();
    } else if (this.act === 'scurry') {
      this.x = Math.max(START_X, this.x - SCURRY * dt);
      this.stride += SCURRY * dt;
      const pose = Math.floor(this.stride / 40) % 2 ? 'run2' : 'run1';
      if (pose !== this.guy.pose) this.guy.set(pose);
      if (this.x <= START_X) {
        this.act = 'hide';
        this.guy.set('hide', 'sly').turn(1);
      }
    }
  }

  /** He has come to a stop, on his belly. */
  private stopped(): void {
    this.v = 0;
    this.act = 'lie';
    SOUNDS.squeak();
    if (this.phase === 'practice') {
      this.after(0.5, () => {
        this.act = 'up';
        this.guy.set('up', 'grin');
        SOUNDS.spring();
        this.after(0.25, () => {
          this.act = 'stand';
          this.guy.set('stand', 'grin');
          this.bill.face('smile');
        });
        this.after(0.9, () => this.enter());
      });
    } else this.guy.face('grin');
  }

  // ---- STRIKE --------------------------------------------------------------------------------------

  private strike(): void {
    const s = this.scene, boss = this.boss, guy = this.guy;
    s.tweens.killTweensOf(this);
    this.lift = 0;
    this.phase = 'down';
    this.struck = true;
    this.act = 'lie';
    this.v = 0;
    this.x = this.bossX - HEELS - NOSE - 10;
    this.hush();
    this.hint('');
    this.eye?.destroy();
    this.eye = undefined;
    guy.face('glee');
    this.bossAct = 'down';
    // up he goes, round, and down flat on his back
    SOUNDS.strike();
    s.cameras.main.shake(220, 0.01);
    this.host.word('penguin_strike', Phaser.Math.Clamp(this.bossX - 170, 160, view.W - 160), 250, true);
    boss.set('fly', 'shock').turn(-1);
    // (he comes down head away from the Penguin, his feet just past the top of the Penguin's head)
    const to = Math.min(this.bossX + 112, view.W - 140);
    s.tweens.add({ targets: this, bossX: to, duration: 700, ease: 'Sine.out' });
    s.tweens.add({ targets: boss.box, y: FLOOR - 120, duration: 330, ease: 'Quad.out', yoyo: true });
    s.tweens.add({
      targets: boss.spin, rotation: Math.PI * 3.5, duration: 700, ease: 'Sine.out',
      onComplete: () => {
        boss.spin.setRotation(0);
        boss.set('flat', 'dazed').turn(-1);
        SOUNDS.thud();
        s.cameras.main.shake(160, 0.008);
        this.host.word('penguin_thud', this.bossX + 30, FLOOR - 90);
        for (const side of [-1, 1]) this.puff('puff', this.bossX + side * 60, FLOOR - 6, side * 80, -30, 0.5, 60, 13, 0.7);
        this.circleBirds(true);
      },
    });
    this.bill.face('shocked');
    this.after(0.45, () => {
      if (this.phase !== 'down') return;
      this.words(TOLD.getUp);
      this.hint('TAP!');
      this.getup = GETUP;
      this.bill.face('laugh');
    });
  }

  /** Up off the floor, and away, as if nothing had happened. */
  private escape(): void {
    const s = this.scene, guy = this.guy;
    this.phase = 'escape';
    this.getup = 0;
    this.hint('');
    this.words(TOLD.gone);
    this.act = 'up';
    guy.set('up', 'grin');
    SOUNDS.spring();
    s.tweens.add({ targets: guy.box, y: FLOOR - 10, duration: 90, yoyo: true });
    // where he goes: round the corner into the nearest aisle on his way back, or behind the cans
    const into = [...this.aisleX].reverse().find((a) => a < this.x - 30);
    this.after(0.3, () => {
      this.act = 'stroll';
      guy.set('stroll1', 'whistle').turn(-1);
      SOUNDS.whistle();
    });
    this.whereTo = into ?? START_X;
    this.intoAisle = into !== undefined;
    this.script([
      [2.2, () => {
        // ...and he comes round
        this.circleBirds(false);
        this.boss.set('sit', 'dazed').turn(-1);
        this.circleBirds(true);
        this.say(this.boss, AFTER.sit, 1.0, 40, -70);
      }],
      [1.2, () => {
        this.circleBirds(false);
        this.boss.face('squint').turn(1);
      }],
      [0.7, () => this.boss.turn(-1)],
      [0.6, () => {
        this.boss.set('fume', 'fume').turn(-1);
        this.bossAct = 'after';
        s.tweens.add({ targets: this.boss.box, y: FLOOR - 16, duration: 90, yoyo: true });
        SOUNDS.grumble(1.0);
        this.say(this.boss, AFTER.what, 1.6, -40, -96);
      }],
      [1.7, () => {
        // ...and asks the only other man there
        this.boss.set('look', 'yell').turn(-1);
        this.say(this.boss, AFTER.ask, 1.4, -40, -96);
        this.bill.set('lean', 'calm').turn(1);
      }],
      [1.5, () => {
        this.bill.face('smug');
        this.say(this.bill, AFTER.bill, 1.5, 60, -70);
      }],
      [1.6, () => {
        this.boss.set('fume', 'fume');
        SOUNDS.steam();
        s.cameras.main.shake(300, 0.005);
        this.say(this.boss, AFTER.last, 1.6, -40, -96);
        const top = this.boss.top;
        for (const side of [-1, 1]) for (let i = 0; i < 3; i++) this.after(i * 0.18, () => this.puff('steam', top.x + side * 26, top.y + 24, side * 70, -60, 1.0, -20, 31));
        this.words(TOLD.never);
      }],
      [1.4, () => {
        this.bill.face('laugh');
        this.host.word('youdidit', this.cx, 300, true);
        sound.win();
      }],
      [2.0, () => {
        this.phase = 'done';
        this.host.finish(true);
      }],
    ]);
  }

  /** Caught, one way or another. */
  private caught(line: string): void {
    const s = this.scene, boss = this.boss, guy = this.guy;
    this.phase = 'caught';
    this.held = false;
    this.getup = 0;
    this.hint('');
    this.hush();
    this.eye?.destroy();
    this.eye = undefined;
    this.circleBirds(false);
    this.lift = 0;
    this.v = 0;
    s.tweens.killTweensOf(this);
    this.after(0.15, () => {
      // the Penguin, up on his feet where he is, sheepish; and the manager, pointing at him
      if (this.act === 'hide') this.x = this.bossX - 120;
      this.act = 'caught';
      guy.set('caught', 'sheep').turn(1);
      boss.set('point', 'yell').turn(-1);
      if (this.bossX - this.x < 130) this.bossX = this.x + 130;
      this.bossAct = 'after';
      SOUNDS.hey();
      this.say(boss, line, 1.8, -60, -96);
      this.bill.face('worried');
    });
    this.after(1.0, () => {
      this.host.word('busted', this.cx, 250, true);
      sound.busted();
      this.words(TOLD.busted);
    });
    this.after(2.6, () => {
      this.phase = 'done';
      this.host.finish(false);
    });
  }

  /** Bluebirds round the manager's head, while he is down (or not). */
  private circleBirds(on: boolean): void {
    for (const b of this.birds) b.destroy();
    this.birds = [];
    this.birdsAt = undefined;
    if (!on) return;
    const s = this.scene, key = s.textures.exists('bird_up') ? 'bird_up' : 'star';
    this.birdsAt = this.boss.eyes;
    for (let i = 0; i < 3; i++) this.birds.push(img(s, 0, 0, key).setDepth(31));
  }

  // ---- fingers -------------------------------------------------------------------------------------

  press(at: Point): void {
    if (this.phase === 'outside') {
      // (a tap goes in through the doors without waiting)
      if (this.t > 0.6) this.goInside();
      return;
    }
    this.held = true;
    if (this.phase === 'practice' && this.act === 'stand') this.go();
    else if (this.phase === 'hunt' && (this.act === 'hide' || this.act === 'lie')) this.go();
    else if (this.phase === 'down' && this.getup > 0) this.escape();
    void at;
  }

  release(): void {
    this.held = false;
    if (this.act === 'run') this.dive();
  }

  private goInside(): void {
    if (this.phase !== 'outside') return;
    this.cues = [];
    this.inside();
  }

  // ---- odds and ends --------------------------------------------------------------------------------

  /** Do something in so many seconds of the game's own time. */
  private after(secs: number, run: () => void): void {
    this.later.push({ left: secs, run });
  }

  /** Do these one after another, each so many seconds after the one before. */
  private script(steps: [number, () => void][]): void {
    this.t = 0;
    this.cues = [];
    let at = 0;
    for (const [wait, run] of steps) {
      at += wait;
      this.cues.push({ at, run });
    }
  }

  /** A scrap of paper with something said on it, its tail to whoever says it, for so many seconds. */
  private scrap(x: number, y: number, text: string, from: Point, size: number, secs: number): void {
    const box = bubble(this.scene, x, Math.max(64, y), text, from, size);
    this.said.push({ box, left: secs });
  }

  /** Something said by somebody, up and to one side of them. */
  private say(who: Figure, text: string, secs: number, dx: number, dy: number): void {
    const m = who.mouth;
    this.scrap(Phaser.Math.Clamp(m.x + dx, 140, view.W - 140), m.y + dy, text, m, 22, secs);
  }

  private hush(): void {
    for (const b of this.said) b.box.destroy();
    this.said = [];
  }

  /** What is going on, as Bill tells it, in big letters along the bottom. */
  private words(text: string): void {
    this.caption?.destroy();
    let size = 32;
    const words = label(this.scene, this.cx, 508, text, size, '#f6c430').setDepth(92);
    while (words.width > view.W - 30 && size > 17) words.setFontSize(--size);
    words.setScale(1.25);
    this.scene.tweens.add({ targets: words, scale: 1, duration: 150, ease: 'Back.out' });
    this.caption = words;
  }

  /** What to do now, big, in the middle (nothing, to take it away). */
  private hint(text: string): void {
    this.hintText?.destroy();
    this.hintText = undefined;
    if (!text) return;
    const s = this.scene, t = label(s, this.cx, 464, text, 34, '#fbf6ea').setDepth(93);
    s.tweens.add({ targets: t, scale: 1.1, duration: 330, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.hintText = t;
  }

  /** Something small in the air: it flies, falls (or floats up) and is gone. */
  private puff(key: string, x: number, y: number, vx: number, vy: number, life: number, drop: number, depth = 30, size = 1): void {
    if (!this.scene.textures.exists(key)) return;
    const im = img(this.scene, x, y, key).setDepth(depth);
    im.setScale(im.scale * size);
    this.bits.push({ im, vx, vy, spin: key === 'puff' ? (Math.random() - 0.5) * 4 : 0, life, drop });
  }

  /** Put everybody where they are. */
  private place(): void {
    if (!this.guy) return;
    this.guy.box.setPosition(this.x, FLOOR - this.lift);
    if (!this.scene.tweens.isTweening(this.boss.box)) {
      const bob = this.bossAct === 'walk' ? Math.abs(Math.sin(this.walkStride / 38 * Math.PI)) * 4 : 0;
      this.boss.box.setPosition(this.bossX, FLOOR - bob);
    } else this.boss.box.setX(this.bossX);
    if (this.eye) {
      const top = this.boss.top, key = this.bossAct === 'peer' ? 'penguin_eye_shut' : this.bossAct === 'warn' ? 'penguin_eye_half' : 'penguin_eye_open';
      if (this.eye.texture.key !== key) {
        applyArt(this.eye, key);
        if (key === 'penguin_eye_open') this.scene.tweens.add({ targets: this.eye, scale: this.eye.scale * 1.35, duration: 110, yoyo: true });
      }
      this.eye.setPosition(top.x, top.y - 34 + (this.bossAct === 'warn' ? Math.sin(this.t * 40) * 2 : 0));
    }
  }

  update(dt: number): void {
    if (this.phase === 'done') return;
    this.t += dt;
    while (this.cues.length && this.cues[0].at <= this.t) this.cues.shift()!.run();
    for (const l of this.later) l.left -= dt;
    const due = this.later.filter((l) => l.left <= 0);
    this.later = this.later.filter((l) => l.left > 0);
    for (const l of due) l.run();

    if (this.phase === 'outside') {
      if (this.t > 0.2 && this.shot && !this.scene.tweens.isTweening(this.shot) && this.shot.scale === 1) {
        this.scene.tweens.add({ targets: this.shot, scale: 1.08, y: this.shot.y + 14, duration: 4200, ease: 'Sine.inOut' });
      }
      if (this.t > 2.0 && this.caption?.text === TOLD.where) this.words(TOLD.who);
      if (this.t > 4.2) this.goInside();
    } else if (this.phase === 'practice' || this.phase === 'enter' || this.phase === 'hunt') {
      this.moveGuy(dt);
      if (this.phase === 'enter' && this.bossAct === 'walk') {
        // in he comes, from the right
        const to = this.stopX(0);
        this.bossX = Math.max(to, this.bossX - BOSS_WALK * 1.3 * dt);
        this.walkStride += BOSS_WALK * dt;
        const pose = Math.floor(this.walkStride / 38) % 2 ? 'walk2' : 'walk1';
        if (pose !== this.boss.pose) this.boss.set(pose);
        if (this.bossX <= to && this.act === 'hide') {
          this.bossAct = 'look';
          this.boss.set('look', 'yell');
          SOUNDS.grumble(0.9);
          this.say(this.boss, ARRIVES, 1.5, -60, -96);
          this.after(1.6, () => this.hunt());
        }
      }
      if (this.phase === 'hunt') this.hunting(dt);
    } else if (this.phase === 'down') {
      if (this.getup > 0) {
        this.getup -= dt;
        if (this.getup <= 0) {
          // too slow: he sits up, and there he is
          this.boss.set('sit', 'shock').turn(-1);
          this.caught('YOU!!');
        }
      }
    } else if (this.phase === 'escape' && this.act === 'stroll') {
      const way = Math.sign(this.whereTo - this.x);
      this.x += way * STROLL * dt;
      this.stride += STROLL * dt;
      const pose = Math.floor(this.stride / 34) % 2 ? 'stroll2' : 'stroll1';
      if (pose !== this.guy.pose) this.guy.set(pose);
      if (Math.floor(this.t / 0.45) !== Math.floor((this.t - dt) / 0.45)) {
        const top = this.guy.top;
        this.puff('penguin_note', top.x - 10, top.y + 6, -30 - Math.random() * 30, -50, 1.0, -10, 31);
      }
      if ((way < 0 && this.x <= this.whereTo) || (way > 0 && this.x >= this.whereTo) || way === 0) {
        this.x = this.whereTo;
        this.act = 'gone';
        if (this.intoAisle) {
          // round the corner, down the aisle, and gone
          this.guy.box.setDepth(3);
          this.scene.tweens.add({ targets: this.guy.box, alpha: 0, scaleY: 0.8, y: FLOOR - 30, duration: 600 });
          this.scene.tweens.add({ targets: this.guy.box, scaleX: -0.8, duration: 600 });
        } else this.guy.set('hide', 'sly').turn(1);
      }
    }

    // the birds go round his head
    if (this.birdsAt) {
      const c = this.boss.eyes;
      this.birds.forEach((b, i) => {
        const a = this.t * 4 + (i * Math.PI * 2) / 3;
        b.setPosition(c.x + Math.cos(a) * 40, c.y - 34 + Math.sin(a) * 12).setDepth(Math.sin(a) > 0 ? 31 : 9);
        if (this.scene.textures.exists('bird_down')) applyArt(b, Math.floor(this.t * 8 + i) % 2 ? 'bird_up' : 'bird_down');
      });
    }

    for (const b of this.said) {
      b.left -= dt;
      if (b.left <= 0) b.box.destroy();
    }
    this.said = this.said.filter((b) => b.left > 0);
    for (const b of this.bits) {
      b.life -= dt;
      b.vy += b.drop * dt;
      b.im.setPosition(b.im.x + b.vx * dt, b.im.y + b.vy * dt).setRotation(b.im.rotation + b.spin * dt).setAlpha(Math.min(1, b.life * 3));
      if (b.life <= 0) b.im.destroy();
    }
    this.bits = this.bits.filter((b) => b.life > 0);
    if (this.phase !== 'outside') this.place();
  }

  timeUp(): boolean {
    return false;
  }

  // ---- the bots ------------------------------------------------------------------------------------

  /** How long to keep a finger down for, from where he is, to reach the manager's heels with
   *  something to spare (it carries him 1816 t² pixels until he is at the top speed). */
  private holdFor(): number {
    const want = this.bossX - HEELS - ((this.act === 'hide' ? START_X : this.x) + NOSE) + 46;
    const a = RUN.accel, top = RUN.top, f = RUN.friction, k = a / 2 + (a * a) / (2 * f);
    const t = Math.sqrt(Math.max(0, want) / k), tTop = top / a;
    if (t <= tTop) return t;
    const atTop = (a / 2) * tTop * tTop + (top * top) / (2 * f);
    return tTop + (want - atTop) / top;
  }

  bot(dt: number): void {
    const clumsy = this.host.auto === 'clumsy';
    if (this.botHold >= 0) {
      this.botHold -= dt;
      if (this.botHold < 0 || this.act !== 'run') {
        this.botHold = -1;
        if (this.act === 'run') this.release();
        this.held = false;
      }
      return;
    }
    if (this.phase === 'practice' && this.act === 'stand') {
      this.botWait -= dt;
      if (this.botWait > 0) return;
      this.press({ x: this.cx, y: H / 2 });
      this.botHold = 0.5;
    } else if (this.phase === 'hunt' && (this.act === 'hide' || this.act === 'lie')) {
      // the careful one goes as soon as the man's back is turned; the careless one does not wait for that the first time
      const plan = clumsy ? Math.min(this.botTry, CLUMSY_HOLDS.length - 1) : -1;
      const ready = clumsy && this.botTry === 0 ? this.bossAct === 'walk' && this.bossT > 0.3 : this.bossAct === 'peer' && this.bossT > 0.25;
      if (!ready || this.botFor === this.stop) return;
      this.botFor = this.stop;
      this.botTry++;
      this.press({ x: this.cx, y: H / 2 });
      this.botHold = plan >= 0 ? CLUMSY_HOLDS[plan] : this.holdFor();
    } else if (this.phase === 'down' && this.getup > 0 && !clumsy && this.getup < GETUP - 0.45) {
      this.press({ x: this.cx, y: H / 2 });
      this.held = false;
    }
  }
}
