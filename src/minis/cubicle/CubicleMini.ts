import Phaser from 'phaser';
import { H, MAX_W, TEX, view } from '../../config';
import { BLEED } from '../../art/finish';
import { ART, applyArt, img } from '../../art/sticker';
import { sound } from '../../audio/sound';
import { bubble } from '../../ui/bubble';
import { label, tape } from '../../ui/text';
import { Mini, Point } from '../Mini';
import { FACE, face } from '../shared/people';
import {
  CEIL, CHRISTIAN, COOLER, DESK, DIAL_Y, FEET, HEAD, PART, Plan, SEAT_Y, SKIRT, bodyOf, gripOf, mapPlan, middleOf, officePhoto, plan, prongsOf,
  walkHand,
} from './layout';
import { SOUNDS } from './sounds';

type Image = Phaser.GameObjects.Image;
type Box = Phaser.GameObjects.Container;
type Thing = Phaser.GameObjects.GameObject;
type Who = 'christian' | 'branson';

// ---- the story: what they say ------------------------------------------------------------------

/** In the owner's words. */
const CANNOT = 'CHRISTIAN CANNOT STAY IN HIS SEAT.';
const MUST = 'BRANSON MUST HELP.';
/** Christian, wherever he has got to, when it is next to Dan. (Made up: the owner's to put right.) */
const HI_DAN = 'HI DAN!';
/** Christian, chained to his chair and still going: the first is the owner's, and is the first he says. (The rest are made up.) */
const CHATTER = [
  'DID YOU KNOW OPOSSUMS CAN\'T GET RABIES?...',
  'WAIT, WHAT IF WE...',
  'OOH, IS THAT A FLY?',
  'WE SHOULD START A PODCAST!',
  'I\'M GONNA LEARN THE BANJO.',
  'HOW BIG IS THE DUMP, ACTUALLY?',
  'I HAVE A GREAT IDEA FOR AN APP.',
];
const SLOWER = '...WAIT. WHAT WAS I SAYING?';
/** ...and once he is working, handing Dan a printout (the owner's words). */
const HERE = 'HERE I DID THAT EXCEL SPREADSHEET ON THE REPORTS FOR ALPHABETIZING YOUR REPORT ABOUT THE REPORTING TOOL.';
/** Dan, as his temper goes up a floor at a time (he never stops smiling), and at the end. (Made up.) */
const DAN_SAYS: Record<number, string> = { 3: 'CHRISTIAN?', 5: 'BRANSON. HANDLE IT.', 7: 'I\'M NOT MAD.', 9: 'I AM VERY CALM.' };
const DAN_HIT = 'BRANSON!';
const DAN_GOOD = 'NOW THAT\'S WHAT I LIKE TO SEE.';
const DAN_FIRED = 'YOU\'RE BOTH FIRED!';

// ---- tuning -------------------------------------------------------------------------------------

/** Dan's temper, in floors: it goes up all the time, faster the further Christian is from his seat;
 *  at the top it blows. */
const TOP = 10;
const RATE: Record<string, number> = { chase: 0.35, wrestle: 0.3, chain: 0.2, sling: 0.18 };
/** ...and by this much more for: Branson diving at nothing; Christian right next to Dan; a turn of the
 *  chain that slips off; a pill that misses; and a pill that hits Dan. */
const COST = { whiff: 0.35, hiDan: 0.6, slip: 0.15, miss: 0.3, dan: 1.2 };
/** How long Christian stays anywhere before he is off again (less, the longer it goes on). */
const STAY = [1.15, 1.0, 0.9, 0.8];
/** How near his middle a tap has to be to get him. */
const REACH = 88;
/** Wrestling him into his chair: how far each tap gets the two of them, and how fast he gets back. */
const PUSH = 0.085;
const BACK = 0.12;
/** How many turns of chain it takes, and how long it is left before one slips off. */
const TURNS = 5;
const SLIPS_AFTER = 1.3;
/** The slingshot: how far it pulls back, how fast a pill goes for each pixel of that, and gravity. */
const MAX_PULL = 115;
const SPRING = 7;
const GRAVITY = 1100;
/** How near the middle of his face a pill has to go to go in, across and up and down: anywhere on his
 *  head will do (he never stops talking, so his mouth is always open). His head is taller than it is
 *  wide; each is half of it, and the pill's own size. And the same for Dan, to hit Dan. */
const HIT = { x: 36, y: 47 };
const DAN_R = { x: 34, y: 44 };
/** Each turn of the chain round him, from the middle of his seat: how far up, and how it lies. */
const LOOPS: [number, number, number][] = [[0, -60, 0.06], [0, -36, -0.05], [0, -12, 0.06], [0, 14, -0.05], [0, 38, 0.05]];

type Stage = 'aerial' | 'office' | 'chase' | 'wrestle' | 'chain' | 'sling' | 'between' | 'focus' | 'fired' | 'dumped' | 'done';
interface Spot { pose: string; x: number; y: number; dan?: boolean }
interface Move { box: Box; from: Point; to: Point; k: number; secs: number; lift: number; then?: () => void }
interface Flight { im: Image; x: number; y: number; vx: number; vy: number; off: boolean }

/** Whether something going from `a` to `b` passes through the oval round `c` (`r` across, and up and
 *  down) on the way. */
function passes(a: Point, b: Point, c: Point, r: { x: number; y: number }): boolean {
  // (squashed so that the oval is a circle of radius 1, and then the nearest point of the way to it)
  const ax = (a.x - c.x) / r.x, ay = (a.y - c.y) / r.y, dx = (b.x - a.x) / r.x, dy = (b.y - a.y) / r.y, len = dx * dx + dy * dy;
  const k = len ? Phaser.Math.Clamp(-(ax * dx + ay * dy) / len, 0, 1) : 0;
  return Math.hypot(ax + dx * k, ay + dy * k) < 1;
}

/** A face: theirs, from everybody's set, or (on a page that could not fetch its photos) paper. */
function headKey(scene: Phaser.Scene, who: Who, look: string): string {
  const key = face(who, look);
  return scene.textures.exists(key) ? key : `cubicle_head_${who}`;
}

/** Christian or Branson: a body in a pose, and his own head hung on it by the chin. */
class Person {
  readonly box: Box;
  readonly body: Image;
  readonly head: Image;
  pose = '';
  look = '';
  /** Which way the body faces (the head always looks at the camera), and how far the head is turned. */
  private left = false;
  turn = 0;

  constructor(private readonly scene: Phaser.Scene, readonly who: Who, pose: string, look: string, x: number, y: number) {
    this.body = img(scene, 0, 0, bodyOf(who, pose).key);
    this.head = img(scene, 0, 0, headKey(scene, who, look));
    this.box = scene.add.container(x, y, [this.body, this.head]);
    this.set(pose, look);
  }

  set(pose: string, look = this.look): void {
    this.pose = pose;
    this.look = look;
    applyArt(this.body, bodyOf(this.who, pose).key);
    applyArt(this.head, headKey(this.scene, this.who, look));
    this.place();
  }

  face(look: string): void {
    if (look !== this.look) this.set(this.pose, look);
  }

  /** Facing left (true) or right. */
  facing(left: boolean): void {
    this.left = left;
    this.place();
  }

  private place(): void {
    const b = bodyOf(this.who, this.pose), s = this.left ? -1 : 1;
    this.body.setFlipX(this.left);
    this.head.setScale(HEAD / FACE / TEX).setPosition(b.chin[0] * s, b.chin[1]).setRotation(b.tilt * s + this.turn);
  }

  /** Turn the head this far from how the pose holds it (about the chin). */
  tip(turn: number): void {
    this.turn = turn;
    this.head.setRotation(bodyOf(this.who, this.pose).tilt * (this.left ? -1 : 1) + turn);
  }

  /** A point on his head, so many heads up from the chin, on the page. */
  up(k: number): Point {
    const p = this.head.getWorldTransformMatrix().transformPoint(0, -k * FACE * TEX);
    return { x: p.x, y: p.y };
  }
}

/** CUBICLE PRISON. Christian and Branson work in an office that is surrounded by the
 *  dump on three sides: a bleak, windowless cubicle prison lit by buzzy, pulsating
 *  fluorescent lights. Christian cannot stay in his seat: he has severe ADHD, and no
 *  matter how hard he tries he cannot stay in it. Branson must help, before their boss
 *  Dan gets too angry.
 *
 *  From the air first: the office, and the dump on three sides of it. Then the office,
 *  and Christian is off. Tap him to tackle him; tap fast to wrestle him into his chair;
 *  go round and round him to chain him to it; and then, with an office slingshot, pull
 *  back and let go to get his Adderall, and then his Vyvanse, into his mouth. Dan's
 *  temper goes up a floor at a time all the while, on the dial over his door: at the
 *  top, he fires them both, onto the dump.
 *
 *  There is no clock but Dan (`timed = false`). */
export class CubicleMini extends Mini {
  readonly title = 'CUBICLE PRISON';
  readonly prompt = 'KEEP CHRISTIAN IN HIS SEAT!';
  readonly seconds = 90;
  readonly timed = false;

  stage: Stage = 'aerial';
  /** Where the story has got to, for the tests to photograph. */
  beat = '';
  t = 0;
  clock = 0;
  private cues: { at: number; run: () => void }[] = [];
  private later: { left: number; run: () => void }[] = [];
  said: { box: Box; left: number }[] = [];
  bits: { im: Image; vx: number; vy: number; spin: number; life: number; drop: number }[] = [];
  private shot: Thing[] = [];
  private caption?: Phaser.GameObjects.Text;
  private moves: Move[] = [];

  private P: Plan = plan(view.W);
  christian?: Person;
  branson?: Person;
  danHead?: Image;
  /** Where Dan's chin is (his head hangs from it). */
  private danChin: Point = { x: 0, y: 0 };
  private chair?: Image;
  private needle?: Image;
  private shade?: Phaser.GameObjects.Rectangle;
  /** The lights: where each is (its middle, and the bottom of it, which is what he hangs from), and what is
   *  drawn of it: a paper light and its glow, or (on the photo of the office) a shadow put over it when it is off. */
  private lights: { x: number; y: number; on?: Image; glow?: Image; dark?: Phaser.GameObjects.Rectangle }[] = [];
  private flickerIn = 3;
  private flickers = 0;
  private humIn = 0;
  private fly?: { im: Image; ph: number };
  private map?: Box;
  private gulls: { im: Image; ph: number; at: Point }[] = [];

  /** How many of the two of them have landed on the dump. */
  flung = 0;
  /** Dan's temper, in floors, and the last whole floor it reached. */
  anger = 0;
  floor = 0;
  private draining = false;

  // ---- the chase, and the wrestle
  private spots: Spot[] = [];
  spot = -1;
  private stay = 0;
  hops = 0;
  diving = false;
  whiffs = 0;
  private cloud?: Image;
  private cloudFrom: Point = { x: 0, y: 0 };
  private cloudHeads: Image[] = [];
  /** How far the two of them have got to his chair (0 to 1). */
  push = 0;
  taps = 0;
  private frameIn = 0;

  // ---- the chain
  loops: Image[] = [];
  private idle = 0;
  private finger = false;
  private lastAng: number | null = null;
  private spun = 0;
  private orbit = Math.PI;
  private orbitTo: number | null = null;
  private spinner?: Image;
  private lock?: Image;
  private strand?: Phaser.GameObjects.Graphics;

  // ---- the slingshot
  hits = 0;
  shots = 0;
  private fist?: Image;
  private band?: Phaser.GameObjects.Graphics;
  private pill?: Image;
  loaded = false;
  aiming: '' | 'finger' | 'key' | 'bot' = '';
  private aimFrom: Point = { x: 0, y: 0 };
  pull: Point = { x: 0, y: 0 };
  private creakAt = 0;
  flight?: Flight;
  /** How far along his rocking about he is, how fast it goes, and how much of it there is. */
  private bob = 0;
  private bobRate = 1;
  private bobBig = 1;
  private chatterIn = 0;
  private saying?: Box;
  private lines = 0;
  private talkIn = 0;
  private hold = 0;

  private bar?: Phaser.GameObjects.Graphics;
  private barName?: Phaser.GameObjects.Text;
  private botIn = 0;
  private botAng = 0;
  private botPause = 0;
  private botFireIn = 0;

  private get cx(): number {
    return view.W / 2;
  }

  // ==== from the air ==============================================================================

  build(): void {
    this.P = plan(view.W);
    this.aerial(false);
    this.script([
      [0.3, () => {
        this.beat = 'office';
        this.dropPin();
        this.words('THE OFFICE.');
      }],
      [1.3, () => {
        this.beat = 'dump';
        this.words('THE DUMP. ON THREE SIDES.');
        mapPlan().tags.forEach(([x, y], i) => this.after(i * 0.22, () => {
          const tag = tape(this.scene, x, y, 'THE DUMP', 16).setRotation((i - 1) * 0.06);
          this.map!.add(tag);
          tag.setScale(0.2);
          this.scene.tweens.add({ targets: tag, scale: 1, duration: 160, ease: 'Back.out' });
          SOUNDS.plink();
        }));
      }],
      [1.9, () => this.zoomIn()],
    ]);
  }

  /** The map, the pin on it, and the gulls over the dump. */
  private aerial(pinned: boolean): void {
    const s = this.scene;
    const map = this.keep(s.add.container(this.cx, H / 2).setDepth(1));
    // (a photo of it is kept at its own size, not twice the game's: it is drawn at whatever that is)
    map.add(img(s, 0, 0, 'cubicle_aerial').setScale(1 / (ART.cubicle_aerial?.tex ?? TEX)));
    this.map = map;
    this.gulls = [];
    for (let i = 0; i < 6; i++) {
      const at = { x: 60 + (i % 3) * 170, y: -200 + Math.floor(i / 3) * 190 };
      const im = img(s, at.x, at.y, 'cubicle_gull');
      map.add(im);
      this.gulls.push({ im, ph: i * 1.7, at });
    }
    if (pinned) this.dropPin(true);
  }

  private dropPin(now = false): void {
    const s = this.scene, [x, y] = mapPlan().pin;
    const pin = img(s, x, y, 'cubicle_pin');
    const tag = label(s, x + 62, y - 56, 'WORK', 24);
    this.map!.add([pin, tag]);
    if (now) return;
    pin.setY(y - 80).setAlpha(0);
    tag.setAlpha(0);
    s.tweens.add({ targets: pin, y, alpha: 1, duration: 260, ease: 'Bounce.out' });
    s.tweens.add({ targets: tag, alpha: 1, duration: 200, delay: 200 });
    SOUNDS.plink();
  }

  /** Down onto the pin, and in. */
  private zoomIn(): void {
    const s = this.scene, [x, y] = mapPlan().pin, k = 5;
    this.beat = 'zoom';
    this.caption?.destroy();
    s.tweens.add({ targets: this.map, scale: k, x: this.cx - x * k, y: H / 2 - y * k, duration: 700, ease: 'Quad.in' });
    sound.whoosh();
    this.after(0.45, () => this.blackout(() => this.office()));
  }

  // ==== the office =================================================================================

  private office(): void {
    const s = this.scene, W = view.W, P = this.P;
    this.clear();
    this.stage = 'office';
    this.beat = 'lights';
    const strip = (key: string, y: number, tall: number, depth: number) => {
      const d = ART[key]?.tex ?? TEX;
      return this.keep(s.add.tileSprite(-BLEED, y, (MAX_W + BLEED * 2) * d, tall * d, key).setOrigin(0, 0).setScale(1 / d).setDepth(depth));
    };
    const photo = officePhoto(W);
    if (photo) {
      // the photo of it (CU2): its own walls, ceiling, carpet and lights
      const d = ART.cubicle_office.tex ?? TEX;
      this.keep(s.add.image(photo.left, photo.top, 'cubicle_office').setOrigin(0, 0).setScale(1 / d).setDepth(1));
      this.lights = photo.lights.map(([x0, y0, x1, y1]) => ({
        x: (x0 + x1) / 2, y: y1,
        dark: this.keep(s.add.rectangle(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4, 0x30362f).setOrigin(0, 0).setDepth(1.2).setAlpha(0.92).setVisible(false)),
      }));
    } else {
      strip('cubicle_wall', -BLEED, SKIRT + BLEED, 1);
      strip('cubicle_carpet', SKIRT, H - SKIRT + BLEED, 1.5);
      // (the skirting, and the edge of the ceiling)
      this.keep(s.add.rectangle(-BLEED, SKIRT - 7, MAX_W + BLEED * 2, 8, 0x2a2a30).setOrigin(0, 0).setDepth(1.6));
      strip('cubicle_ceiling', -BLEED, CEIL + BLEED, 4);
      this.keep(s.add.rectangle(-BLEED, CEIL - 2, MAX_W + BLEED * 2, 3, 0x8c8c84).setOrigin(0, 0).setDepth(4.1));
      this.lights = P.lights.map((x) => ({
        x, y: CEIL,
        glow: this.keep(img(s, x, CEIL, 'cubicle_glow').setDepth(2)),
        on: this.keep(img(s, x, CEIL - 30, 'cubicle_troffer').setDepth(4.2)),
      }));
    }

    // (on the photo, the wall starts lower: under the ceiling's own edge)
    this.keep(img(s, W * 0.2, photo ? 228 : 158, 'cubicle_poster').setDepth(3).setRotation(-0.02));
    this.keep(img(s, P.door, SKIRT + 2, 'cubicle_door').setDepth(3));
    this.keep(img(s, P.door, DIAL_Y, 'cubicle_dial').setDepth(3.2));
    this.needle = this.keep(img(s, P.door, DIAL_Y, 'cubicle_needle').setDepth(3.3));

    // his cubicle, the cooler, Dan behind his low wall, and the two of them
    this.keep(img(s, P.cx, PART.foot, 'cubicle_partition').setDepth(6));
    this.keep(img(s, P.desk, DESK.top, 'cubicle_desk').setDepth(7));
    this.keep(img(s, P.cooler, FEET, 'cubicle_cooler').setDepth(8));
    // Dan, on the floor by his door (a little further back than the two of them)
    const danFeet = { x: P.dan, y: FEET - 8 }, [dcx, dcy] = bodyOf('dan', '').chin;
    this.danChin = { x: danFeet.x + dcx, y: danFeet.y + dcy };
    this.keep(img(s, danFeet.x, danFeet.y, 'cubicle_dan').setDepth(9));
    this.danHead = this.keep(img(s, this.danChin.x, this.danChin.y, 'cubicle_dan_head').setDepth(9.1));
    this.danHead.setScale(HEAD / FACE / TEX);
    this.chair = this.keep(img(s, P.chair, SEAT_Y, 'cubicle_chair').setDepth(12));
    this.christian = new Person(s, 'christian', 'type', 'calm', P.chair, SEAT_Y);
    this.keep(this.christian.box.setDepth(13));
    this.branson = new Person(s, 'branson', 'stand', 'calm', P.branson, FEET);
    this.keep(this.branson.box.setDepth(16));

    // the light, buzzing and pulsing over all of it; and how far along a thing is, at the top
    this.shade = this.keep(s.add.rectangle(-BLEED, -BLEED, MAX_W + BLEED * 2, H + BLEED * 2, 0x0c140c).setOrigin(0, 0).setDepth(58).setAlpha(0.85));
    this.bar = this.keep(s.add.graphics().setDepth(88));
    this.barName = this.keep(label(s, this.cx - 150, 60, '', 18, '#f6c430').setDepth(89).setOrigin(1, 0.5));
    this.spots = this.spotList();
    this.setNeedle();

    this.script([
      [0.25, () => {
        // the lights come on, the way they do
        this.flickers = 5;
        this.flickerIn = 0;
        this.words('A WINDOWLESS CUBICLE PRISON.');
      }],
      [1.5, () => {
        this.beat = 'cannot';
        this.words(CANNOT);
        this.christian!.face('worried2');
        this.fly = { im: this.keep(img(s, P.chair - 120, SEAT_Y - 200, 'cubicle_fly').setDepth(30)), ph: 0 };
        SOUNDS.fly(1.6);
      }],
      [1.1, () => {
        this.say(this.christian!.up(0.27), 'OOH!', 0.9, 40, -70);
        this.christian!.face('shocked');
      }],
      [0.6, () => {
        this.beat = 'boing';
        SOUNDS.boing();
        this.host.word('cubicle_boing', P.chair + 30, SEAT_Y - 170);
        this.fly?.im.destroy();
        this.fly = undefined;
        this.startChase();
      }],
    ]);
  }

  /** Everywhere he goes, when he is not in his chair. */
  private spotList(): Spot[] {
    const P = this.P;
    return [
      { pose: 'dance', x: P.desk + ART.cubicle_desk.w * 0.72, y: DESK.top },
      { pose: 'perch', x: P.cx - 118, y: PART.top + 4 },
      { pose: 'dance', x: P.cooler, y: FEET - COOLER.h + 2 },
      { pose: 'run', x: P.dan - 70, y: FEET + 10, dan: true },
      { pose: 'run', x: P.desk + 200, y: FEET + 14 },
      // (hanging from any light that is far enough in from the edges of the page; the one by Dan is next to Dan)
      ...this.lights.filter((l) => l.x > 80 && l.x < view.W - 90).map((l): Spot => ({ pose: 'hang', x: l.x, y: l.y + 2, dan: l.x > P.dan - 120 })),
    ];
  }

  // ==== round one: get him back in his chair =======================================================

  private startChase(): void {
    this.stage = 'chase';
    this.beat = 'chase';
    this.words('TAP CHRISTIAN TO TACKLE HIM!');
    this.after(2.2, () => {
      if (this.stage === 'chase') this.words(MUST + ' TAP HIM!');
    });
    this.hopOn();
  }

  /** He is off again, to somewhere else. */
  private hopOn(): void {
    const c = this.christian!, from = { x: c.box.x, y: c.box.y };
    let i = this.spot;
    while (i === this.spot) i = Math.floor(Math.random() * this.spots.length);
    // (the first time, never straight up to Dan: he gets there in his own time)
    if (this.hops === 0 && this.spots[i].dan) i = 0;
    const to = this.spots[i];
    this.spot = i;
    this.hops++;
    c.set(to.pose, Phaser.Utils.Array.GetRandom(['laugh', 'yell2', 'worried2', 'smile']));
    c.facing(to.x < from.x);
    c.box.setDepth(13);
    SOUNDS.zip();
    this.speed(from);
    this.move(c.box, { x: to.x, y: to.y }, 0.28, 70, () => {
      this.stay = STAY[Math.min(STAY.length - 1, Math.floor(this.hops / 3))];
      this.botIn = this.host.auto === 'clumsy' ? 0.7 : 0.3;
      if (to.dan && this.stage === 'chase') {
        this.say(c.up(0.27), HI_DAN, 1.0, to.x > this.P.dan ? -90 : 90, -60);
        this.angrier(COST.hiDan);
      }
    });
  }

  /** A puff of dust where he went from. */
  private speed(from: Point): void {
    for (let i = 0; i < 4; i++) this.puff('puff', from.x + (Math.random() - 0.5) * 50, from.y - 20 - Math.random() * 60, (Math.random() - 0.5) * 120, -40 - Math.random() * 60, 0.45, 0, 12.4, 0.8);
  }

  /** The middle of him, wherever he is: a tap has to be near it. */
  middle(): Point {
    const c = this.christian!, m = middleOf(c.pose);
    return { x: c.box.x + m[0], y: c.box.y + m[1] };
  }

  private moving(box: Box): boolean {
    return this.moves.some((m) => m.box === box);
  }

  /** Branson dives at where the finger went down: at him, or at nothing. */
  private dive(at: Point): void {
    const b = this.branson!, c = this.middle(), got = Math.hypot(at.x - c.x, at.y - c.y) < REACH;
    this.diving = true;
    const to = got ? c : at;
    b.set('lunge', 'yell');
    b.facing(to.x < b.box.x);
    b.box.setDepth(17);
    sound.whoosh();
    this.move(b.box, to, 0.22, 40, () => {
      if (got && this.stage === 'chase') this.wrestle(to);
      else this.whiffed();
    });
  }

  /** Nothing there: flat on his face, and back for another go. */
  private whiffed(): void {
    const b = this.branson!;
    this.whiffs++;
    this.beat = 'whiff';
    SOUNDS.whiff();
    this.host.word('whiff', b.box.x, b.box.y - 70);
    this.angrier(COST.whiff);
    b.face('ouch');
    this.move(b.box, { x: b.box.x, y: FEET - 24 }, 0.18, 0);
    this.after(0.55, () => {
      if (this.stage !== 'chase') return;
      b.set('stand', 'angry');
      b.box.setY(FEET);
      this.move(b.box, { x: Phaser.Math.Clamp(b.box.x, 60, view.W - 60), y: FEET }, 0.01, 0, () => (this.diving = false));
    });
  }

  /** Got him: the two of them, rolling about in a cloud of dust. */
  private wrestle(at: Point): void {
    const s = this.scene;
    this.stage = 'wrestle';
    this.beat = 'wrestle';
    this.diving = false;
    this.moves = this.moves.filter((m) => m.box !== this.christian!.box);
    this.christian!.box.setVisible(false);
    this.branson!.box.setVisible(false);
    this.cloudFrom = { x: at.x, y: Math.min(at.y, FEET - 90) };
    this.cloud = this.keep(img(s, this.cloudFrom.x, this.cloudFrom.y, 'cubicle_cloud0').setDepth(17));
    this.cloudHeads = [
      this.keep(img(s, 0, 0, headKey(s, 'christian', 'yell2')).setDepth(17.5)),
      this.keep(img(s, 0, 0, headKey(s, 'branson', 'angry')).setDepth(17.4)),
    ];
    for (const h of this.cloudHeads) h.setScale(HEAD / FACE / TEX);
    this.push = 0;
    this.taps = 0;
    SOUNDS.tackle();
    this.host.word('cubicle_tackle', at.x, at.y - 110, true);
    s.cameras.main.shake(140, 0.006);
    this.words('TAP FAST! INTO HIS CHAIR!');
    this.showBar('TO HIS CHAIR', 0);
    this.botIn = 0.2;
  }

  /** A shove nearer his chair. */
  private shove(): void {
    this.taps++;
    this.push = Math.min(1, this.push + PUSH);
    SOUNDS.scuffle();
    const at = this.cloud!;
    this.puff('puff', at.x + (Math.random() - 0.5) * 120, at.y + 40, (Math.random() - 0.5) * 200, -80, 0.5, 0, 18);
    if (this.taps % 4 === 1) this.host.word(Phaser.Utils.Array.GetRandom(['pow', 'smack', 'thwack']), at.x + (Math.random() - 0.5) * 160, at.y - 80);
    if (this.push >= 1) this.seated();
  }

  /** ...and into it. */
  private seated(): void {
    const s = this.scene, P = this.P, c = this.christian!, b = this.branson!;
    this.stage = 'between';
    this.beat = 'seated';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.puff('puff', this.cloud!.x + Math.cos(a) * 40, this.cloud!.y + Math.sin(a) * 30, Math.cos(a) * 160, Math.sin(a) * 120, 0.6, 0, 18);
    }
    this.cloud!.destroy();
    for (const h of this.cloudHeads) h.destroy();
    this.cloudHeads = [];
    this.hideBar();
    this.caption?.destroy();
    c.facing(false);
    c.set('sit', 'shocked');
    c.box.setPosition(P.chair, SEAT_Y).setVisible(true).setDepth(13);
    b.set('smug', 'smug');
    b.facing(false);
    b.box.setPosition(P.chair - 130, FEET).setVisible(true).setDepth(16);
    SOUNDS.thud();
    this.host.word('cubicle_sit', P.chair + 6, SEAT_Y - 200, true);
    s.cameras.main.shake(120, 0.005);
    this.after(0.6, () => c.face('angry'));
    this.after(1.1, () => this.startChain());
  }

  // ==== round two: chain him to it =================================================================

  private startChain(): void {
    const s = this.scene, P = this.P, c = this.christian!, b = this.branson!;
    this.stage = 'chain';
    this.beat = 'chain';
    c.set('wriggle', 'yell2');
    b.set('walk', 'angry');
    this.orbit = Math.PI;
    this.orbitTo = null;
    this.placeOrbit();
    this.idle = 0;
    this.spun = 0;
    this.lastAng = null;
    this.strand = this.keep(s.add.graphics().setDepth(15.5));
    this.spinner = this.keep(img(s, P.chair, FEET - 8, 'cubicle_spin').setDepth(60).setAlpha(0.85));
    s.tweens.add({ targets: this.spinner, scale: { from: this.spinner.scale * 0.92, to: this.spinner.scale * 1.06 }, duration: 380, yoyo: true, repeat: -1 });
    this.words('GO ROUND AND ROUND HIM TO CHAIN HIM UP!');
    this.showBar('CHAIN', 0);
    this.botIn = 0.2;
  }

  /** The middle of him, in his chair: what the finger goes round. */
  private hub(): Point {
    return { x: this.P.chair, y: SEAT_Y - 40 };
  }

  /** Branson, round the chair at the angle he has got to: in front of it (and bigger) or behind. */
  private placeOrbit(): void {
    const b = this.branson!, a = this.orbit, front = Math.sin(a) > 0;
    b.box.setPosition(this.P.chair + Math.cos(a) * 128, FEET - 14 + Math.sin(a) * 22);
    b.box.setScale(1 + Math.sin(a) * 0.06).setDepth(front ? 16 : 11);
    // (he faces the way he is going, round and round anticlockwise as the page has it)
    b.facing(Math.sin(a) > 0);
  }

  /** The finger has gone round to here: every half a turn is another turn of chain. */
  private twistTo(ang: number, far: number): void {
    if (far < 30) return;
    if (this.lastAng !== null) {
      let d = ang - this.lastAng;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      this.spun += Math.abs(d);
      this.orbit = ang;
      this.placeOrbit();
      while (this.spun >= Math.PI && this.stage === 'chain') {
        this.spun -= Math.PI;
        this.wrap();
      }
    }
    this.lastAng = ang;
  }

  /** Another turn of chain round him. */
  private wrap(): void {
    const c = this.christian!, n = this.loops.length, [dx, dy, r] = LOOPS[n];
    const loop = this.keep(img(this.scene, c.box.x + dx, c.box.y + dy, 'cubicle_chain').setDepth(14).setRotation(r));
    loop.setData('at', [dx, dy]);
    const k = loop.scale;
    loop.setScale(k * 0.86, k * 0.2);
    this.scene.tweens.add({ targets: loop, scaleY: k * 0.86, duration: 120, ease: 'Back.out' });
    this.loops.push(loop);
    this.idle = 0;
    SOUNDS.clink();
    if (n % 2 === 1) this.host.word('cubicle_clink', c.box.x + 110, c.box.y - 60 - n * 10);
    if (n === 0) c.set('sit', 'yell2');
    c.face(n % 2 ? 'angry' : 'yell2');
    this.showBar('CHAIN', this.loops.length / TURNS);
    if (this.loops.length >= TURNS) this.locked();
  }

  /** Left too long: he wriggles out of a turn of it. */
  private slip(): void {
    const loop = this.loops.pop()!, c = this.christian!;
    this.idle = SLIPS_AFTER - 0.6;
    this.scene.tweens.add({ targets: loop, y: loop.y + 70, alpha: 0, angle: 20, duration: 360, onComplete: () => loop.destroy() });
    SOUNDS.clink();
    this.angrier(COST.slip);
    c.face('laugh');
    if (!this.loops.length) c.set('wriggle', 'laugh');
    this.showBar('CHAIN', this.loops.length / TURNS);
  }

  /** Padlocked to it. */
  private locked(): void {
    const s = this.scene, c = this.christian!, b = this.branson!;
    this.stage = 'between';
    this.beat = 'locked';
    this.finger = false;
    this.caption?.destroy();
    this.hideBar();
    this.spinner?.destroy();
    this.strand?.clear();
    this.lock = this.keep(img(s, c.box.x, c.box.y - 18, 'cubicle_lock').setDepth(15));
    this.lock.setData('at', [0, -18]);
    SOUNDS.click();
    this.host.word('cubicle_click', c.box.x + 100, c.box.y - 150, true);
    c.face('angry');
    b.box.setScale(1);
    this.move(b.box, { x: this.P.chair - 130, y: FEET }, 0.3, 0, () => {
      b.set('smug', 'smug');
      b.facing(false);
      b.box.setDepth(16);
    });
    this.after(1.2, () => this.startSling());
  }

  // ==== round three: the slingshot ==================================================================

  private startSling(): void {
    const s = this.scene, P = this.P, b = this.branson!;
    this.stage = 'sling';
    this.beat = 'sling';
    this.hits = 0;
    this.shots = 0;
    this.bob = 0;
    this.bobRate = 1;
    this.bobBig = 1;
    this.chatterIn = 0.5;
    b.set('walk', 'calm');
    b.facing(true);
    this.move(b.box, { x: P.branson, y: FEET }, 0.45, 0, () => {
      b.set('aim', 'angry');
      b.facing(false);
      this.keep(img(s, P.branson - 46, FEET + 6, 'cubicle_bottle').setDepth(15));
      const g = this.grip();
      this.keep(img(s, g.x, g.y, 'cubicle_slingshot').setDepth(17));
      this.band = this.keep(s.add.graphics().setDepth(17.5));
      this.fist = this.keep(img(s, g.x, g.y, 'cubicle_fist').setDepth(18)).setVisible(false);
      this.load();
      this.words('PULL BACK AND LET GO: THE ADDERALL, IN HIS MOUTH!');
    });
  }

  private grip(): Point {
    const [gx, gy] = gripOf();
    return { x: this.P.branson + gx, y: FEET + gy };
  }

  /** Where the band rests, between the tips of the prongs. */
  private rest(): Point {
    const g = this.grip();
    const [a, b] = prongsOf();
    return { x: g.x + (a[0] + b[0]) / 2, y: g.y + (a[1] + b[1]) / 2 };
  }

  /** The next pill in the pouch: the Adderall first, then the Vyvanse. */
  private load(): void {
    const r = this.rest();
    this.pill = this.keep(img(this.scene, r.x, r.y, this.hits === 0 ? 'cubicle_adderall' : 'cubicle_vyvanse').setDepth(41));
    this.loaded = true;
    this.aiming = '';
    this.pull = { x: 0, y: 0 };
    this.botIn = this.host.auto === 'clumsy' ? 0.7 : 0.35;
  }

  /** How he rocks about in his chair, at a moment of it: the chair rolls, he bounces, his head goes. */
  private rock(t: number): { x: number; y: number; r: number } {
    const k = this.bobBig;
    return { x: (Math.sin(t * 2.1) * 26 + Math.sin(t * 3.7 + 1) * 10) * k, y: -Math.abs(Math.sin(t * 5.2)) * 9 * k, r: Math.sin(t * 4.3) * 0.2 * k };
  }

  /** Where his mouth is, at a moment of his rocking about (and so, where a pill has to go). */
  mouthAt(t: number): Point {
    const k = this.rock(t), [cx, cy] = CHRISTIAN.sit.chin, a = CHRISTIAN.sit.tilt + k.r, m = HEAD * 0.27;
    return { x: this.P.chair + k.x + cx + Math.sin(a) * m, y: SEAT_Y + k.y + cy - Math.cos(a) * m };
  }

  /** The middle of his face (half a head up from his chin), at a moment of his rocking about. */
  headAt(t: number): Point {
    const k = this.rock(t), [cx, cy] = CHRISTIAN.sit.chin, a = CHRISTIAN.sit.tilt + k.r, m = HEAD * 0.5;
    return { x: this.P.chair + k.x + cx + Math.sin(a) * m, y: SEAT_Y + k.y + cy - Math.cos(a) * m };
  }

  private danFace(): Point {
    return { x: this.danChin.x, y: this.danChin.y - HEAD * 0.5 };
  }

  /** Let go. */
  private fire(): void {
    const len = Math.hypot(this.pull.x, this.pull.y);
    this.aiming = '';
    if (len < 14 || !this.pill) return;
    const r = this.rest(), at = { x: r.x + this.pull.x, y: r.y + this.pull.y };
    this.flight = { im: this.pill, x: at.x, y: at.y, vx: -this.pull.x * SPRING, vy: -this.pull.y * SPRING, off: false };
    this.pill = undefined;
    this.loaded = false;
    this.shots++;
    this.beat = `shot${this.shots}`;
    SOUNDS.twang();
    this.pull = { x: 0, y: 0 };
  }

  /** In his mouth. */
  private gulp(): void {
    const c = this.christian!, m = this.mouthAt(this.bob), pill = this.flight!.im;
    this.flight = undefined;
    // (wherever on his face it got him, it goes in at his mouth)
    this.scene.tweens.add({ targets: pill, x: m.x, y: m.y, scale: pill.scale * 0.5, duration: 70, onComplete: () => pill.destroy() });
    this.hits++;
    this.beat = `gulp${this.hits}`;
    SOUNDS.gulp();
    this.host.word('cubicle_gulp', m.x + 90, m.y - 60, true);
    c.face('shocked');
    this.hold = 0.7;
    const sc = c.head.scale;
    this.scene.tweens.add({ targets: c.head, scaleY: sc * 1.12, duration: 90, yoyo: true, repeat: 1, onComplete: () => c.head.setScale(sc) });
    if (this.hits === 1) {
      this.bobRate = 0.55;
      this.bobBig = 0.75;
      this.after(0.6, () => {
        this.chatter(SLOWER, 1.6, 120, -70);
        this.chatterIn = 2.2;
        this.load();
        this.words('NOW THE VYVANSE!');
      });
    } else this.focus();
  }

  /** Off Dan. */
  private bonkDan(f: Flight): void {
    f.off = true;
    f.vx = -Math.abs(f.vx) * 0.3;
    f.vy = -200;
    sound.bonk(false);
    const d = this.danFace();
    this.host.word('bonk', d.x - 50, d.y - 70);
    this.say({ x: d.x, y: this.danChin.y - 14 }, DAN_HIT, 1.1, -100, -40);
    this.angrier(COST.dan);
    if (this.danHead) this.scene.tweens.add({ targets: this.danHead, angle: -14, duration: 80, yoyo: true });
  }

  /** On the floor. */
  private landed(f: Flight): void {
    this.flight = undefined;
    this.scene.tweens.add({ targets: f.im, y: f.im.y - 14, alpha: 0, duration: 300, yoyo: false, onComplete: () => f.im.destroy() });
    SOUNDS.plink();
    if (!f.off) this.host.word('missed', Phaser.Math.Clamp(f.x, 80, view.W - 80), FEET - 60);
    this.angrier(COST.miss);
    this.after(0.4, () => {
      if (this.stage === 'sling') this.load();
    });
  }

  // ==== the end: he is working ======================================================================

  private focus(): void {
    const s = this.scene, P = this.P, c = this.christian!, b = this.branson!;
    this.stage = 'focus';
    this.beat = 'focus';
    this.caption?.destroy();
    this.band?.clear();
    this.fist?.setVisible(false);
    s.tweens.add({ targets: this, bobBig: 0, duration: 400 });
    this.bobRate = 0.2;
    this.after(0.6, () => c.face('dazed2'));
    this.after(1.3, () => {
      this.beat = 'typing';
      c.set('type', 'calm');
      c.tip(0);
      this.host.word('cubicle_focus', P.chair + 40, SEAT_Y - 210, true);
      this.draining = true;
      this.typing(14);
    });
    this.after(2.4, () => {
      this.beat = 'here';
      this.chatter(HERE, 3.4, 90, -110, 16);
      this.handOver();
    });
    this.after(5.9, () => {
      this.beat = 'good';
      this.say({ x: this.danChin.x, y: this.danChin.y - 14 }, DAN_GOOD, 2.2, -120, -50);
      b.set('stand', 'laugh');
    });
    this.after(7.3, () => b.face('smug'));
    this.after(8.4, () => {
      this.stage = 'done';
      this.host.finish(true);
    });
  }

  /** A printout, off his desk and across to Dan, who keeps hold of it. */
  private handOver(): void {
    const s = this.scene, from = { x: this.P.desk + 90, y: DESK.top - 70 }, to = { x: this.danChin.x + 24, y: this.danChin.y + 96 };
    const sheet = this.keep(img(s, from.x, from.y, 'cubicle_sheet').setDepth(9.5));
    sheet.setScale(sheet.scale * 1.6);
    const k = { t: 0 };
    s.tweens.add({
      targets: k, t: 1, duration: 700, ease: 'Sine.inOut',
      onUpdate: () => sheet.setPosition(from.x + (to.x - from.x) * k.t, from.y + (to.y - from.y) * k.t - Math.sin(k.t * Math.PI) * 90).setRotation(k.t * 6.6),
    });
    sound.whoosh();
  }

  /** Typing, very fast, and the paper flying off his desk. */
  private typing(n: number): void {
    if (n <= 0 || this.stage !== 'focus') return;
    SOUNDS.typing(9);
    const x = this.P.desk + 90, y = DESK.top - 70;
    for (let i = 0; i < 2; i++) this.puff('cubicle_sheet', x + (Math.random() - 0.5) * 30, y, 60 + Math.random() * 200, -260 - Math.random() * 200, 1.3, 520, 19);
    this.christian!.box.setY(SEAT_Y + (n % 2) * 2);
    this.after(0.28, () => this.typing(n - 1));
  }

  // ==== the end: Dan blows ===========================================================================

  /** Dan's temper goes up so much. A floor at a time, the bell goes; at the top, he blows. */
  private angrier(by: number): void {
    if (!['chase', 'wrestle', 'chain', 'sling', 'between'].includes(this.stage)) return;
    this.anger = Math.min(TOP, this.anger + by);
    while (Math.floor(this.anger) > this.floor) {
      this.floor++;
      SOUNDS.ding(this.floor);
      const line = DAN_SAYS[this.floor];
      if (line && this.floor < TOP) this.say({ x: this.danChin.x, y: this.danChin.y - 14 }, line, 1.5, -110, -40);
    }
    if (this.anger >= TOP) this.fired();
  }

  private fired(): void {
    const s = this.scene, c = this.christian!, b = this.branson!, d = this.danFace();
    this.stage = 'fired';
    this.beat = 'blow';
    this.caption?.destroy();
    this.hideBar();
    this.aiming = '';
    this.band?.clear();
    if (this.cloud?.active) {
      this.cloud.destroy();
      for (const h of this.cloudHeads) h.destroy();
      c.box.setPosition(this.cloudFrom.x, FEET).setVisible(true);
      c.set('run', 'shocked');
      b.box.setPosition(this.cloudFrom.x - 120, FEET).setVisible(true);
      b.set('stand', 'worried');
    }
    this.moves = [];
    c.face('shocked');
    b.face('worried');
    SOUNDS.blow();
    s.cameras.main.shake(400, 0.01);
    this.host.word('thatsit', d.x - 110, d.y - 60, true);
    if (this.danHead) s.tweens.add({ targets: this.danHead, scale: this.danHead.scale * 1.35, duration: 220, ease: 'Back.out' });
    for (let i = 0; i < 6; i++) this.after(i * 0.18, () => this.steam());
    this.after(0.7, () => {
      this.beat = 'fired';
      this.say({ x: d.x, y: this.danChin.y - 14 }, DAN_FIRED, 1.7, -150, -30, 22);
    });
    this.after(2.6, () => this.blackout(() => this.dumped()));
  }

  private steam(): void {
    if (!this.danHead || !this.scene.textures.exists('steam')) return;
    const d = this.danFace();
    for (const side of [-1, 1]) this.puff('steam', d.x + side * 30, d.y - 20, side * 60, -140, 0.9, 0, 30);
    SOUNDS.steam();
  }

  /** From the air again: the two of them, flung out of the office onto the dump. */
  private dumped(): void {
    const s = this.scene;
    this.clear();
    this.stage = 'dumped';
    this.beat = 'dumped';
    this.aerial(true);
    this.words('FIRED. ONTO THE DUMP.');
    const [px, py] = mapPlan().pin;
    ([['christian', 'yell2'], ['branson', 'shocked']] as [Who, string][]).forEach(([who, look], i) => {
      const h = img(s, px, py - 40, headKey(s, who, look)).setScale((HEAD / FACE / TEX) * 1.5);
      this.map!.add(h);
      const [lx, ly] = mapPlan().land[i], k = { t: 0 };
      s.tweens.add({
        targets: k, t: 1, duration: 900, delay: 300 + i * 250, ease: 'Sine.in',
        onUpdate: () => h.setPosition(px + (lx - px) * k.t, py - 40 + (ly - py + 40) * k.t - Math.sin(k.t * Math.PI) * 220).setRotation(k.t * 9 * (i ? -1 : 1)),
        onComplete: () => {
          this.flung++;
          SOUNDS.thud();
          this.host.word('cubicle_fired', this.cx + (i ? 150 : -150), 140 + i * 30, true);
        },
      });
    });
    this.after(3.0, () => {
      this.stage = 'done';
      this.host.finish(false);
    });
  }

  // ==== fingers =====================================================================================

  press(at: Point): void {
    const pointer = this.scene.input.activePointer, byFinger = !!pointer?.isDown;
    if (this.stage === 'chase') {
      if (!this.diving) this.dive(at);
    } else if (this.stage === 'wrestle') this.shove();
    else if (this.stage === 'chain') {
      if (byFinger) {
        this.finger = true;
        this.lastAng = null;
      } else {
        // (a key: half a turn)
        this.orbitTo = this.orbit + Math.PI;
        this.wrap();
      }
    } else if (this.stage === 'sling' && this.loaded && !this.aiming) {
      this.aiming = byFinger ? 'finger' : 'key';
      this.aimFrom = { ...at };
      if (!byFinger) this.pull = this.keyPull();
    }
  }

  release(): void {
    this.finger = false;
    this.lastAng = null;
    if (this.aiming === 'finger' || this.aiming === 'key') this.fire();
  }

  /** For a key, the pull that sends a pill to where his mouth is when he is in the middle of his rocking. */
  private keyPull(): Point {
    return this.pullFor(this.mouthAt(0), 0.36);
  }

  /** How far back to pull to get a pill to `to` in `secs` (or, without, as soon as the band can get it there).
   *  It leaves from where it was pulled back to, at SPRING times as fast as that is far: so a pull p
   *  puts it at rest + p (1 - SPRING t) + gravity's drop, t seconds later. */
  private pullFor(to: Point, secs?: number): Point {
    const r = this.rest();
    const raw = (t: number) => ({ x: (to.x - r.x) / (1 - SPRING * t), y: (to.y - r.y - 0.5 * GRAVITY * t * t) / (1 - SPRING * t) });
    let p = raw(secs ?? 0.3);
    for (let t = 0.3; secs === undefined && t < 1.6 && Math.hypot(p.x, p.y) > MAX_PULL; t += 0.02) p = raw(t);
    const len = Math.hypot(p.x, p.y);
    return len > MAX_PULL ? { x: (p.x * MAX_PULL) / len, y: (p.y * MAX_PULL) / len } : p;
  }

  // ==== odds and ends ===============================================================================

  private keep<T extends Thing>(thing: T): T {
    this.shot.push(thing);
    return thing;
  }

  private clear(): void {
    const tw = this.scene.tweens;
    this.hush();
    for (const b of this.bits) b.im.destroy();
    this.bits = [];
    for (const o of this.shot) {
      tw.killTweensOf(o);
      o.destroy();
    }
    this.shot = [];
    this.moves = [];
    this.caption?.destroy();
    this.caption = undefined;
    this.later = [];
    this.cues = [];
    this.lights = [];
    this.gulls = [];
    this.fly = undefined;
    this.scene.cameras.main.resetFX();
  }

  private blackout(then: () => void): void {
    const s = this.scene;
    const black = s.add.rectangle(this.cx, H / 2, MAX_W * 2, H * 2, 0x000000).setDepth(150).setAlpha(0);
    s.tweens.add({
      targets: black, alpha: 1, duration: 260,
      onComplete: () => {
        then();
        s.tweens.add({ targets: black, alpha: 0, duration: 300, delay: 80, onComplete: () => black.destroy() });
      },
    });
  }

  /** Send something across the page, in `secs`, with a hop of `lift` in the middle of it. */
  private move(box: Box, to: Point, secs: number, lift: number, then?: () => void): void {
    this.moves = this.moves.filter((m) => m.box !== box);
    this.moves.push({ box, from: { x: box.x, y: box.y }, to, k: 0, secs: Math.max(0.01, secs), lift, then });
  }

  private after(secs: number, run: () => void): void {
    this.later.push({ left: secs, run });
  }

  private script(steps: [number, () => void][]): void {
    this.t = 0;
    this.cues = [];
    let at = 0;
    for (const [wait, run] of steps) {
      at += wait;
      this.cues.push({ at, run });
    }
  }

  private say(mouth: Point, text: string, secs: number, dx: number, dy: number, size = 19): Box {
    const box = bubble(this.scene, Phaser.Math.Clamp(mouth.x + dx, 130, view.W - 130), Math.max(110, mouth.y + dy), text, mouth, size).setDepth(120);
    this.said.push({ box, left: secs });
    return box;
  }

  /** Christian says something: one thing at a time (whatever he was saying, he has moved on from). */
  private chatter(text: string, secs: number, dx: number, dy: number, size = 19): void {
    const was = this.said.find((b) => b.box === this.saying);
    if (was) was.left = 0;
    this.saying = this.say(this.christian!.up(0.27), text, secs, dx, dy, size);
  }

  private hush(): void {
    for (const b of this.said) b.box.destroy();
    this.said = [];
  }

  private words(text: string): void {
    this.caption?.destroy();
    let size = 32;
    const words = label(this.scene, this.cx, 510, text, size, '#f6c430').setDepth(130);
    while (words.width > view.W - 30 && size > 18) words.setFontSize(--size);
    words.setScale(1.3);
    this.scene.tweens.add({ targets: words, scale: 1, duration: 150, ease: 'Back.out' });
    this.caption = words;
  }

  /** How far along a thing is, along the top. */
  private showBar(name: string, full: number): void {
    const k = Phaser.Math.Clamp(full, 0, 1);
    this.barName?.setText(name).setVisible(true);
    const g = this.bar!, x = this.cx - 140, y = 50, w = 280;
    g.clear().setVisible(true);
    g.fillStyle(0x18100a, 0.75);
    g.fillRoundedRect(x - 4, y - 4, w + 8, 26, 8);
    g.fillStyle(0xfbf6ea, 1);
    g.fillRoundedRect(x, y, w, 18, 6);
    if (k > 0) {
      g.fillStyle(name === 'CHAIN' ? 0x6b6e78 : 0x4f8fd8, 1);
      g.fillRoundedRect(x, y, Math.max(12, w * k), 18, 6);
    }
  }

  private hideBar(): void {
    this.bar?.setVisible(false);
    this.barName?.setVisible(false);
  }

  private puff(key: string, x: number, y: number, vx: number, vy: number, life: number, drop: number, depth = 30, size = 1): void {
    if (!this.scene.textures.exists(key)) return;
    const im = img(this.scene, x, y, key).setDepth(depth);
    im.setScale(im.scale * size);
    this.bits.push({ im, vx, vy, spin: (Math.random() - 0.5) * 6, life, drop });
  }

  /** The dial over Dan's door, and the redness of his face, from his temper. */
  private setNeedle(): void {
    this.needle?.setRotation(-Math.PI + (Math.min(this.anger, TOP) / TOP) * Math.PI);
    if (!this.danHead) return;
    const k = Phaser.Math.Clamp((this.anger - 1) / 8, 0, 1);
    this.danHead.setTint(Phaser.Display.Color.GetColor(255, Math.round(255 - 150 * k), Math.round(255 - 165 * k)));
  }

  // ==== every frame =================================================================================

  update(dt: number): void {
    if (this.stage === 'done') return;
    this.t += dt;
    this.clock += dt;
    while (this.cues.length && this.cues[0].at <= this.t) this.cues.shift()!.run();
    for (const l of this.later) l.left -= dt;
    const due = this.later.filter((l) => l.left <= 0);
    this.later = this.later.filter((l) => l.left > 0);
    for (const l of due) l.run();

    // what is on its way somewhere
    for (const m of [...this.moves]) {
      m.k = Math.min(1, m.k + dt / m.secs);
      const e = m.k < 0.5 ? 2 * m.k * m.k : 1 - Math.pow(-2 * m.k + 2, 2) / 2;
      m.box.setPosition(m.from.x + (m.to.x - m.from.x) * e, m.from.y + (m.to.y - m.from.y) * e - Math.sin(m.k * Math.PI) * m.lift);
      if (m.k >= 1) {
        this.moves = this.moves.filter((n) => n !== m);
        m.then?.();
      }
    }

    // the gulls over the dump, the fly, and the lights
    for (const g of this.gulls) {
      g.ph += dt * 1.6;
      g.im.setPosition(g.at.x + Math.cos(g.ph) * 40, g.at.y + Math.sin(g.ph) * 14);
    }
    if (this.fly) {
      this.fly.ph += dt * 6;
      const c = this.christian!.up(0.6);
      this.fly.im.setPosition(c.x + Math.cos(this.fly.ph) * 70, c.y - 30 + Math.sin(this.fly.ph * 1.7) * 26).setFlipX(Math.sin(this.fly.ph) > 0);
    }
    this.lighting(dt);

    // Dan's temper
    const rate = RATE[this.stage];
    if (rate) this.angrier(rate * dt);
    if (this.draining && this.anger > 0) {
      this.anger = Math.max(0, this.anger - dt * 5);
      while (this.floor > Math.ceil(this.anger) && this.floor > 0) {
        this.floor--;
        SOUNDS.ding(this.floor, true);
      }
    }
    if (this.needle) this.setNeedle();
    if (this.danHead && this.stage !== 'dumped') {
      const k = this.stage === 'fired' ? 1 : Phaser.Math.Clamp((this.anger - 6) / 4, 0, 1);
      this.danHead.setPosition(this.danChin.x + Math.sin(this.clock * 47) * 3 * k, this.danChin.y);
      if (this.stage !== 'fired' && this.anger > 7 && Math.random() < dt * 0.8) this.steam();
    }

    if (this.stage === 'chase') this.chasing(dt);
    if (this.stage === 'wrestle') this.wrestling(dt);
    if (this.stage === 'chain') this.chaining(dt);
    if (['sling', 'focus'].includes(this.stage) || (this.stage === 'between' && this.beat === 'locked')) this.rocking(dt);
    if (this.stage === 'sling') this.slinging(dt);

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
  }

  /** The fluorescent lights: always pulsing a little, and now and then a buzz and a flicker. */
  private lighting(dt: number): void {
    if (!this.shade) return;
    this.humIn -= dt;
    if (this.humIn <= 0) {
      this.humIn = 2.4;
      SOUNDS.hum(2.5);
    }
    this.flickerIn -= dt;
    let off = false;
    if (this.flickerIn <= 0) {
      if (this.flickers > 0) {
        this.flickers--;
        this.flickerIn = 0.05 + Math.random() * 0.09;
        off = this.flickers % 2 === 1;
        if (!off) SOUNDS.flicker();
        const which = this.lights[this.flickers % this.lights.length] ?? this.lights[0];
        for (const l of this.lights) {
          const dark = this.beat === 'lights' ? off : off && l === which;
          if (l.on) applyArt(l.on, dark ? 'cubicle_troffer_off' : 'cubicle_troffer');
          l.glow?.setVisible(!dark);
          l.dark?.setVisible(dark);
        }
        this.shade.setData('off', off);
      } else {
        this.flickers = 2 + Math.floor(Math.random() * 3) * 2;
        this.flickerIn = 2.5 + Math.random() * 3;
      }
    }
    const dim = this.beat === 'lights' && this.t < 0.3 ? 0.85 : this.shade.getData('off') ? 0.3 : 0.07 + Math.sin(this.clock * 7.5) * 0.03;
    this.shade.setAlpha(dim);
  }

  private chasing(dt: number): void {
    const c = this.christian!;
    if (this.moving(c.box) || this.diving) return;
    this.stay -= dt;
    // (on the spot, he does not keep still either)
    c.box.setY(this.spots[this.spot].y + (c.pose === 'hang' ? Math.sin(this.clock * 9) * 4 : -Math.abs(Math.sin(this.clock * 11)) * 6));
    if (this.stay <= 0) this.hopOn();
  }

  private wrestling(dt: number): void {
    const cl = this.cloud;
    if (!cl) return;
    this.push = Math.max(0, this.push - BACK * dt);
    const k = this.push, e = k * k * (3 - 2 * k), to = { x: this.P.chair, y: SEAT_Y - 60 };
    cl.setPosition(this.cloudFrom.x + (to.x - this.cloudFrom.x) * e + Math.sin(this.clock * 31) * 6, this.cloudFrom.y + (to.y - this.cloudFrom.y) * e + Math.sin(this.clock * 23) * 5);
    cl.setRotation(Math.sin(this.clock * 13) * 0.12);
    this.frameIn -= dt;
    if (this.frameIn <= 0) {
      this.frameIn = 0.09;
      applyArt(cl, cl.texture.key === 'cubicle_cloud0' ? 'cubicle_cloud1' : 'cubicle_cloud0');
      // heads, popping out of it here and there
      const i = Math.floor(this.clock * 11) % 2, h = this.cloudHeads[i], a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      if (h) {
        applyArt(h, headKey(this.scene, i ? 'branson' : 'christian', Phaser.Utils.Array.GetRandom(i ? ['angry', 'yell', 'ouch'] : ['yell2', 'laugh', 'shocked', 'ouch'])));
        h.setScale(HEAD / FACE / TEX).setPosition(cl.x + Math.cos(a) * 80, cl.y + Math.sin(a) * 50 + 30).setRotation((Math.random() - 0.5) * 0.8);
      }
    }
    this.showBar('TO HIS CHAIR', this.push);
  }

  private chaining(dt: number): void {
    const s = this.scene, c = this.christian!, b = this.branson!;
    if (this.finger) {
      const p = s.input.activePointer, w = s.cameras.main.getWorldPoint(p.x, p.y), hub = this.hub();
      this.twistTo(Math.atan2(w.y - hub.y, w.x - hub.x), Math.hypot(w.x - hub.x, w.y - hub.y));
    }
    if (this.orbitTo !== null) {
      this.orbit = Math.min(this.orbitTo, this.orbit + dt * 11);
      if (this.orbit >= this.orbitTo) this.orbitTo = null;
      this.placeOrbit();
    }
    if (this.stage !== 'chain') return;
    this.idle += dt;
    if (this.idle > SLIPS_AFTER && this.loops.length) this.slip();
    // he does not stop wriggling (less, the more chain there is on him)
    const k = 1 - this.loops.length / TURNS;
    c.box.setPosition(this.P.chair + Math.sin(this.clock * 17) * 5 * k, SEAT_Y - Math.abs(Math.sin(this.clock * 13)) * 12 * k);
    for (const l of this.loops) {
      const [dx, dy] = l.getData('at') as [number, number];
      l.setPosition(c.box.x + dx, c.box.y + dy);
    }
    // the chain, from his hands to the last turn round him
    // (his front hand, as the walking pose has it)
    const [hx, hy] = walkHand(), g = this.strand!, hand = { x: b.box.x + hx * b.box.scaleX * (b.body.flipX ? -1 : 1), y: b.box.y + hy * b.box.scaleY };
    const end = { x: c.box.x + (hand.x < c.box.x ? -60 : 60), y: c.box.y - 30 };
    g.clear();
    g.lineStyle(5, 0x4a4a52, 1);
    g.beginPath();
    g.moveTo(hand.x, hand.y);
    g.lineTo(end.x, end.y);
    g.strokePath();
    g.lineStyle(1.5, 0xffffff, 0.5);
    for (let i = 0; i < 1; i += 0.08) g.strokeCircle(hand.x + (end.x - hand.x) * i, hand.y + (end.y - hand.y) * i, 2.2);
    g.setDepth(b.box.depth - 0.5);
  }

  /** In his chair, chained to it, he still does not keep still. */
  private rocking(dt: number): void {
    const c = this.christian!;
    this.bob += dt * this.bobRate;
    const k = this.rock(this.bob), x = this.P.chair + k.x, y = SEAT_Y + k.y;
    c.box.setPosition(x, y);
    c.tip(k.r);
    this.chair?.setPosition(x, SEAT_Y);
    for (const l of [...this.loops, ...(this.lock ? [this.lock] : [])]) {
      const [dx, dy] = l.getData('at') as [number, number];
      l.setPosition(x + dx, y + dy);
    }
    if (this.stage !== 'sling') return;
    // and he does not stop talking
    this.hold -= dt;
    this.talkIn -= dt;
    if (this.hold <= 0 && this.talkIn <= 0) {
      this.talkIn = 0.11 / Math.max(0.4, this.bobRate);
      c.face(c.look === 'talking' ? 'smile' : 'talking');
    }
    this.chatterIn -= dt;
    if (this.chatterIn <= 0 && this.hold <= 0) {
      this.chatterIn = (1.7 + Math.random() * 0.6) / Math.max(0.4, this.bobRate);
      this.chatter(this.lines++ ? Phaser.Utils.Array.GetRandom(CHATTER) : CHATTER[0], 1.6, 110, -80, 17);
      SOUNDS.chatter();
    }
  }

  private slinging(dt: number): void {
    const s = this.scene, r = this.rest(), g = this.grip();
    // the pull: where the finger has got to from where it went down (a key, or a bot, says its own)
    if (this.aiming === 'finger') {
      const p = s.input.activePointer, w = s.cameras.main.getWorldPoint(p.x, p.y);
      let px = w.x - this.aimFrom.x, py = w.y - this.aimFrom.y;
      const len = Math.hypot(px, py);
      if (len > MAX_PULL) {
        px *= MAX_PULL / len;
        py *= MAX_PULL / len;
      }
      this.pull = { x: px, y: py };
    }
    const len = Math.hypot(this.pull.x, this.pull.y);
    if (this.aiming && Math.abs(len - this.creakAt) > 22) {
      this.creakAt = len;
      SOUNDS.creak(len / MAX_PULL);
    }
    const pouch = this.aiming ? { x: r.x + this.pull.x, y: r.y + this.pull.y } : r;
    this.pill?.setPosition(pouch.x, pouch.y);
    this.fist?.setPosition(pouch.x - 8, pouch.y + 2).setVisible(!!this.aiming);
    const band = this.band;
    if (band) {
      band.clear();
      band.lineStyle(3.5, 0xb83a2e, 1);
      for (const [dx, dy] of prongsOf()) {
        band.beginPath();
        band.moveTo(g.x + dx, g.y + dy);
        band.lineTo(pouch.x, pouch.y);
        band.strokePath();
      }
      if (this.aiming && len > 14) {
        // where it will go
        band.fillStyle(0xfbf6ea, 0.9);
        const vx = -this.pull.x * SPRING, vy = -this.pull.y * SPRING;
        for (let i = 1; i <= 7; i++) {
          const t = i * 0.05;
          band.fillCircle(pouch.x + vx * t, pouch.y + vy * t + 0.5 * GRAVITY * t * t, 3.2 - i * 0.25);
        }
      }
    }
    // the pill on its way
    const f = this.flight;
    if (!f) return;
    const from = { x: f.x, y: f.y };
    f.x += f.vx * dt;
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    f.im.setPosition(f.x, f.y).setRotation(f.im.rotation + dt * 14);
    // (all the way along where it went this frame, so that a fast one cannot go through him)
    if (!f.off) {
      if (passes(from, f, this.headAt(this.bob), HIT)) return this.gulp();
      if (passes(from, f, this.danFace(), DAN_R)) this.bonkDan(f);
    }
    if (f.y > FEET + 10 || f.x > view.W + 40 || f.x < -40) this.landed(f);
  }

  timeUp(): boolean {
    return false;
  }

  // ==== the bots ====================================================================================

  bot(dt: number): void {
    const clumsy = this.host.auto === 'clumsy';
    this.botIn -= dt;
    if (this.stage === 'chase') {
      const c = this.christian!;
      if (this.botIn > 0 || this.diving || this.moving(c.box)) return;
      const m = this.middle();
      // (the careless one dives at where he was a moment ago, twice, before it gets him)
      if (clumsy && this.whiffs < 2) this.press({ x: m.x + 150, y: m.y + 40 });
      else this.press(m);
      this.botIn = clumsy ? 0.8 : 0.4;
    } else if (this.stage === 'wrestle') {
      if (this.botIn > 0) return;
      this.botIn = clumsy ? 0.23 : 0.1;
      this.shove();
    } else if (this.stage === 'chain') {
      // round and round, as a finger would (the careless one stops for a rest, and loses a turn)
      if (clumsy) {
        this.botPause -= dt;
        if (this.botPause < -1.6) this.botPause = 1.5;
        if (this.botPause > 0) return;
      }
      this.botAng += dt * (clumsy ? 5 : 10);
      this.twistTo(this.botAng, 80);
    } else if (this.stage === 'sling') {
      if (this.aiming === 'bot') {
        this.botFireIn -= dt;
        if (this.botFireIn <= 0) this.fire();
        return;
      }
      if (this.botIn > 0 || !this.loaded || this.flight) return;
      // aim for where his mouth will be when the pill gets there (the careless one hits Dan, then the floor)
      const hold = 0.35, secs = 0.36;
      let to = this.mouthAt(this.bob + this.bobRate * (hold + secs));
      if (clumsy && this.shots === 0) to = this.danFace();
      else if (clumsy && this.shots === 1) to = { x: to.x - 40, y: to.y + 60 };
      this.pull = clumsy && this.shots === 0 ? this.pullFor(to) : this.pullFor(to, secs);
      this.aiming = 'bot';
      this.botFireIn = hold;
    }
  }
}
