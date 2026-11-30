import Phaser from 'phaser';
import { H, MAX_W, TEX, view } from '../../config';
import { BLEED } from '../../art/finish';
import { ART, applyArt, img } from '../../art/sticker';
import { sound } from '../../audio/sound';
import { bubble } from '../../ui/bubble';
import { label, written } from '../../ui/text';
import { Mini, Point } from '../Mini';
import { FACE, face } from '../shared/people';
import { Boy, CHALK } from './art';
import { CUT } from './cut';
import { CarFit, ballFit, carFit, guardFit, isPhoto, roomFit, seatFit, sitFit, tableFit } from './fit';
import { BACK, BALL_SIZE, BUMP, DOORWAY, G, GAP, LEAD_AT, NEARER, PATH, R, ROOM, SCHOOL_TALL, SUB_X, WAY } from './layout';
import { SOUNDS } from './sounds';

type Image = Phaser.GameObjects.Image;
type Box = Phaser.GameObjects.Container;
type Who = Boy | 'stephanie';

// ---- the story: everything anybody says ---------------------------------------------------------

const LATE = "WE'RE LATE AGAIN!";
const PEEL = "HOLD ON, BOYS. I'M GONNA PEEL OUT AND OPEN THE DOOR...";
/** The last thing she says before they are out of the car: this, and nothing after it (the owner's wish). */
const ROLL = "TUCK 'N ROLL, TUCK 'N ROLL!";
const HAHA = 'HA HA HA HA!';
const ON_TIME = 'RIGHT ON TIME, BOYS.';
const LATE_AGAIN = "YOU'RE LATE!";

// ---- tuning -------------------------------------------------------------------------------------

/** How fast they roll, and how quickly they get back up to it. */
const SPEED = 470;
const ACCEL = 1100;
/** A hop: how fast it starts up, and how fast it comes down again (it peaks this long after the tap). */
const HOP = 640;
const GRAV = 1900;
const PEAK = HOP / GRAV;
/** A tap this long before he lands still makes him hop as he does. */
const BUFFER = 0.12;
/** Run into something: he is knocked back for this long, then sees stars for this long. */
const KNOCKED = 0.22;
const DAZED = 0.75;
/** The U-turn: the Suburban slides round half a circle, this far forward at the most (`r`), over
 *  into the far lane (`far` higher up the page, and `shrink` smaller, being further off), in this
 *  long; and the back of it comes round ahead of the way it is going (`slide`: it is sliding). The
 *  back door flies open, and out they go, this far round (`throw`, of the half circle). */
const ARC = { r: 150, far: 54, shrink: 0.12, secs: 0.9, slide: 1.25, throw: 0.3 };
/** Rubber on the road behind each wheel as it slides: a piece of it this far apart. */
const RUBBER = 9;
/** Thrown out of the car by the swing of it: this fast along (they slow to SPEED as they roll). */
const THROWN = [760, 690];
const SLOWS = 520;
/** Mom going by outside the classroom window at the end: how big the Suburban is drawn, and how long
 *  she stops in the window with her face in it, laughing. */
const PASS_SIZE = 0.75;
const PASS_HOLD = 1.3;
/** Through the puddle: this much of his speed is left. */
const SPLASHED = 0.5;
/** From the moment they are out of the car to the bell. A careful run gets to the classroom door
 *  with about three and a half seconds to spare, which is two things run into, and a little over
 *  (the careless bot, three things and the puddle, is half a second late). */
const BELL = 16.2;

/** What is in the way, and what it does: hopped over (a block, as tall as `h`), rolled under (a
 *  bar, its underside `lo` above the ground: a hop runs into it), a puddle (slows him down), or
 *  children (knocked flying, and no harm done). Where each is, is WAY (layout.ts). */
type Kind = 'guard' | 'kerb' | 'backpack' | 'puddle' | 'can' | 'bucket' | 'table' | 'kids' | 'wetfloor';
interface Spec { type: 'block' | 'bar' | 'puddle' | 'pins'; w: number; h?: number; lo?: number }
const SPECS: Record<Kind, Spec> = {
  guard: { type: 'bar', w: 58, lo: 110 },   // (lo and w: where her sign is, set in course())
  kerb: { type: 'block', w: 40, h: 22 },
  backpack: { type: 'block', w: 48, h: 34 },
  puddle: { type: 'puddle', w: 116 },
  can: { type: 'block', w: 46, h: 58 },
  bucket: { type: 'block', w: 58, h: 48 },
  table: { type: 'bar', w: 154, lo: 110 },   // (set from the table, in course())
  kids: { type: 'pins', w: 190 },
  wetfloor: { type: 'block', w: 46, h: 58 },
};
const COURSE: Kind[] = ['guard', 'kerb', 'backpack', 'puddle', 'can', 'bucket', 'table', 'kids', 'wetfloor'];
/** The careless bot hops into the crossing guard's sign, too late at the backpack and the bucket,
 *  and not at all at the puddle. */
const CLUMSY_LATE: Kind[] = ['backpack', 'bucket'];

/** The four children in the hall: how far apart they stand. */
const KID_STEP = 50;
/** The middle of the crossing guard's sign is this high above the ground. */
const SIGN_UP = 150;

interface Thing { kind: Kind; spec: Spec; x: number; im: Image; done: boolean; flying: boolean }
interface Kid { x: number; im: Image; down: boolean }
interface Prop { im: Image | Box | Phaser.GameObjects.Text; x: number }
interface Strip { ts: Phaser.GameObjects.TileSprite; x0?: number; k: number; d: number }
interface Bit { im: Image; x: number; vx: number; vy: number; spin: number; life: number; drop: number; grow: number }

/** Somebody's face: their own, from everybody's set, or a paper one for a page with no photos. */
function faceKey(scene: Phaser.Scene, who: Who, look: string): string {
  const key = face(who, look);
  return scene.textures.exists(key) ? key : `tucknroll_head_${who === 'stephanie' ? 'mom' : who}`;
}

/** One of the boys, rolled up into a ball: his body and his own head, turning together. */
class Ball {
  readonly box: Box;
  private readonly head: Image;
  readonly birds: Image[];
  /** How far along he is, how far off the ground, how fast up and along, how far round. */
  x = 0;
  h = 0;
  vy = 0;
  v = 0;
  spin = 0;
  air = false;
  /** Seconds left knocked back, and seeing stars. */
  back = 0;
  daze = 0;
  /** A tap that came just before he landed. */
  buffered = 0;
  /** Lifted off by something other than a hop (into his seat), and drawn upright. */
  lift = 0;
  upright = false;
  look = '';
  private hold = 0;
  /** Out of the car, and in his own hands (Branson follows his brother from when he lands). */
  out = false;
  seated = false;

  private readonly fit: { chin: [number, number]; head: number };

  constructor(private readonly scene: Phaser.Scene, readonly who: Boy, readonly rolling: string) {
    this.fit = ballFit(who);
    const body = img(scene, 0, 0, `tucknroll_ball_${who}`);
    this.head = img(scene, this.fit.chin[0], this.fit.chin[1], faceKey(scene, who, rolling));
    this.box = scene.add.container(0, 0, [body, this.head]).setDepth(who === 'branson' ? 21 : 20).setScale(BALL_SIZE).setVisible(false);
    this.set(rolling);
    const bird = scene.textures.exists('bird_up') ? 'bird_up' : 'tucknroll_bird';
    this.birds = [0, 1, 2].map(() => img(scene, 0, 0, bird).setDepth(26).setVisible(false));
  }

  /** Change his look; with `secs`, only for that long, and then back to how he looks rolling. */
  set(look: string, secs = 0): void {
    this.hold = secs;
    if (look === this.look) return;
    this.look = look;
    applyArt(this.head, faceKey(this.scene, this.who, look));
    this.head.setScale(this.fit.head / FACE / TEX);
  }

  tick(dt: number): void {
    if (this.hold > 0) {
      this.hold -= dt;
      if (this.hold <= 0 && this.daze <= 0 && this.back <= 0) this.set(this.rolling);
    }
  }
}

/** Tuck 'n Roll. Stephanie used to drop Christian and Branson off late at Placer Elementary
 *  in the 2002 Chevy Suburban, and thought the funniest thing in the world was to tell them
 *  that she was going to peel out, open the door while it peeled out, and they would tuck
 *  'n roll all the way to the classroom.
 *
 *  So she does. The Suburban pulls up, she says so, she laughs, and peels out; the back
 *  door flies open and out they come, rolled up like balls. Then it is a race against the
 *  school bell, from the road to their desks: tap to hop over what is in the way (the kerb,
 *  a backpack, a dustbin, the janitor's bucket, the wet floor sign), roll under what is
 *  held out across it (the crossing guard's sign, the book fair's table), through the
 *  puddle if need be, and through four children in the hall like skittles. Branson rolls
 *  behind his brother and does whatever he does.
 *
 *  In their seats before the bell, and the teacher says they are right on time (outside,
 *  the Suburban goes by, and Mom is still laughing). Late, and the classroom door is shut
 *  in their faces.
 *
 *  It waits for the story at the start (there is no clock while Mom is talking): the clock
 *  that counts is the school's, which starts when they are out of the car. */
export class TucknrollMini extends Mini {
  readonly title = "TUCK 'N ROLL";
  readonly prompt = 'BEAT THE BELL!';
  readonly seconds = 60;
  readonly timed = false;

  stage: 'car' | 'roll' | 'class' | 'tardy' | 'done' = 'car';
  /** Where the story has got to, for the tests to photograph: a word for each moment. */
  beat = '';
  t = 0;
  /** Seconds since they came out of the car (the school's clock), and whether the bell has gone. */
  rollT = 0;
  rung = false;
  /** How many things Christian has run into, and how many children are down. */
  bonks = 0;
  /** When (on the school's clock) Christian was through the classroom door, for the tests. */
  madeAt = 0;
  knocked = 0;
  splashed = false;

  private cues: { at: number; run: () => void }[] = [];
  private later: { left: number; run: () => void }[] = [];
  said: { box: Box; left: number; follow?: () => Point }[] = [];
  private bits: Bit[] = [];
  private caption?: Phaser.GameObjects.Text;

  /** The page's left edge, in world x. */
  camX = 0;
  private strips: Strip[] = [];
  private props: Prop[] = [];
  things: Thing[] = [];
  kids: Kid[] = [];

  // ---- the Suburban
  private sub!: CarFit;
  private car!: Box;
  private carX = SUB_X;
  /** Where the ground under it is on the page, how big it is drawn, which way it faces (1 is right,
   *  -1 left, and in between it is turning), and how far round the U-turn it is. */
  private carY = G;
  private carScale = 1;
  private facing = 1;
  private drift?: { start: number; x0: number; rubber: Point[] };
  private carV = 0;
  private carGone = false;
  private wheels: Image[] = [];
  private door!: Image;
  private faces: Partial<Record<Who, Image>> = {};
  private inWindow = false;
  private sills: Partial<Record<Boy, Image>> = {};
  private spinning = 0;
  private talker?: { who: Who; im: Image; looks: [string, string]; left: number };

  // ---- the boys
  c!: Ball;
  b!: Ball;
  /** Where Christian hopped (Branson hops at the same places). */
  private hops: number[] = [];
  private bumped = false;
  private rolled = 0;

  // ---- the school
  private frontDoor!: Image;
  private frontOpen = false;
  private classDoor!: Image;
  /** The classroom door, shut at the bell. */
  classShut = false;
  private stop!: Image;
  private tableTop = 128;
  private guard!: Image;
  private teacher!: Image;
  private window!: { x: number; y: number; w: number; h: number };
  private passer?: Box;
  private passerParts: Image[] = [];
  private passFace?: Image;
  /** Where the Suburban going by is (world x of its anchor), and whether it has stopped in the window. */
  passX = 0;
  passHeld = false;
  private seats: Partial<Record<Boy, Box>> = {};

  // ---- the clock
  private clockAt: Point = { x: 0, y: 0 };
  private hands!: Phaser.GameObjects.Graphics;
  private bell!: Image;
  private zip = 0;
  private ticked = 0;
  private botIn = 0;

  private get W(): number {
    return view.W;
  }

  // ==== putting it on the page ======================================================================

  build(): void {
    const s = this.scene;
    this.sub = carFit();
    this.camX = SUB_X - this.sub.w / 2 - 70;
    this.lay();
    this.course();
    this.room();
    this.buildCar();
    this.c = new Ball(s, 'christian', 'shocked');
    this.b = new Ball(s, 'branson', 'worried');
    this.buildClock();
    this.story();
    this.place();
  }

  /** A strip that goes by behind: at `k` times the speed of the boys (from where it starts, `x0`, if it starts somewhere). */
  private strip(key: string, y: number, tall: number, depth: number, k = 1, x0?: number): void {
    if (!this.scene.textures.exists(key) || !ART[key]) return;
    const d = ART[key].tex ?? TEX;
    const ts = this.scene.add.tileSprite(-BLEED, y, (MAX_W + BLEED * 2) * d, tall * d, key).setOrigin(0, 0).setScale(1 / d).setDepth(depth);
    this.strips.push({ ts, x0, k, d });
  }

  /** Something that stays where it is on the way to school, at world x. */
  private prop<T extends Image | Box | Phaser.GameObjects.Text>(im: T, x: number): T {
    this.props.push({ im, x });
    return im;
  }

  /** The way to school, from the road to the classroom: what is behind, and what they roll on. */
  private lay(): void {
    const s = this.scene;
    s.add.rectangle(this.W / 2, H / 2, MAX_W * 2, H * 2, 0x9fcbe8).setDepth(0);
    // the street from the paper route, going by behind; the road in front of it
    const houses = ART.houses;
    if (houses) this.strip('houses', BACK - houses.h, houses.h, 1, 0.45);
    this.strip('asphalt', BACK, H - BACK + BLEED, 2);
    this.strip('line_yellow', 414, ART.line_yellow?.h ?? 5, 2.1);
    this.strip('line_white', 527, ART.line_white?.h ?? 6, 2.1);
    // the school: its brick front behind the lawn, the lawn, and the front walk
    this.strip('tucknroll_school', BACK - SCHOOL_TALL + 4, SCHOOL_TALL, 2.3, 1, WAY.school);
    this.strip(this.scene.textures.exists('lawn') ? 'lawn' : 'tucknroll_lawn', BACK - 6, PATH - BACK + 8, 2.5, 1, WAY.kerb);
    this.strip('sidewalk', PATH, H - PATH + BLEED, 2.6, 1, WAY.kerb);
    // inside: the hallway, and the classroom
    this.strip(s.textures.exists('hallway') ? 'hallway' : 'tucknroll_hall', -12, 573, 5, 1, WAY.wall1);
    const room = roomFit();
    this.strip('tucknroll_room', room.y, room.tall, 6.5, 1, WAY.wall2);
  }

  /** Everything in the way, and everything beside it. */
  private course(): void {
    const s = this.scene;
    this.prop(img(s, 0, BACK + 82, 'tucknroll_crosswalk').setDepth(2.2), WAY.guard);
    // the crossing guard, behind the line they roll along, with her sign held out over it
    // (the middle of her sign is over the line they roll along: so her hand is beside it, and her feet behind)
    const gf = guardFit(), grip = { x: WAY.guard - gf.sign[0], y: G - SIGN_UP - gf.sign[1] };
    this.guard = this.prop(img(s, 0, grip.y - gf.hand[1], 'tucknroll_guard').setDepth(3), grip.x - gf.hand[0]);
    this.stop = this.prop(img(s, 0, grip.y, 'tucknroll_stop').setDepth(30), grip.x);
    this.stop.setScale(gf.size / TEX);
    SPECS.guard.lo = SIGN_UP - gf.r;
    SPECS.guard.w = gf.r * 2;
    const table = tableFit();
    SPECS.table.w = table.w - 16;
    SPECS.table.lo = table.under;
    this.tableTop = table.top;
    this.prop(img(s, 0, BACK + 44, 'tucknroll_sign').setDepth(3), WAY.sign);
    this.prop(img(s, 0, BACK + 34, 'tucknroll_flag').setDepth(2.7), WAY.flag);
    const spray = this.prop(img(s, 0, BACK + 52, 'tucknroll_spray').setDepth(3.1), WAY.puddle + 10);
    s.tweens.add({ targets: spray, angle: { from: -14, to: 14 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.prop(img(s, 0, BACK + 52, 'tucknroll_sprinkler').setDepth(3.2), WAY.puddle + 10);

    for (const kind of COURSE) {
      const x = WAY[kind], spec = SPECS[kind];
      if (kind === 'guard') {
        this.things.push({ kind, spec, x, im: this.stop, done: false, flying: false });
        continue;
      }
      if (kind === 'kids') {
        for (let i = 0; i < 4; i++) {
          const kx = x + (i - 1.5) * KID_STEP;
          this.kids.push({ x: kx, im: this.prop(img(s, 0, G + 2, `tucknroll_kid${i}`).setDepth(13 - i * 0.1).setFlipX(i % 2 === 1), kx), down: false });
        }
        this.things.push({ kind, spec, x, im: this.kids[0].im, done: false, flying: false });
        continue;
      }
      const key = `tucknroll_${kind}`, y = kind === 'puddle' ? G + 4 : G + 1;
      const im = this.prop(img(s, 0, y, key).setDepth(kind === 'puddle' ? 2.8 : 12), x);
      this.things.push({ kind, spec, x, im, done: false, flying: false });
    }

    // the two walls, and their doors: the front doors are shut until they are banged open; the
    // classroom's stands open until the bell
    this.prop(img(s, 0, G - DOORWAY, 'tucknroll_wall').setDepth(30), WAY.wall1);
    this.frontDoor = this.prop(img(s, 0, G, 'tucknroll_frontdoor').setDepth(19), WAY.wall1);
    this.frontDoor.setScale(0.14 / TEX, 1 / TEX);
    this.prop(img(s, 0, G - DOORWAY, 'tucknroll_classwall').setDepth(30), WAY.wall2);
    this.classDoor = this.prop(img(s, 0, G, 'tucknroll_classdoor').setDepth(19), WAY.wall2);
  }

  /** The classroom: the blackboard, the window, the desks, two other children and the teacher. */
  private room(): void {
    const s = this.scene, x0 = WAY.wall2, room = roomFit();
    if (!room.photo) this.prop(img(s, 0, ROOM.board[1], 'tucknroll_board').setDepth(6.6), x0 + ROOM.board[0]);
    else {
      // (the photo has its own board, wiped clean: the game writes on it)
      const [bx0, by0, bx1, by1] = CUT.room.board;
      for (const [text, fx, fy, size, colour] of CHALK) {
        const t = written(s, 0, room.y + by0 + fy * (by1 - by0), text, size, colour).setDepth(6.7).setAlpha(0.92);
        this.prop(t, x0 + bx0 + fx * (bx1 - bx0));
      }
    }
    const wx = x0 + ROOM.window[0], wy = ROOM.window[1], ow = ART.tucknroll_outside;
    this.window = { x: wx, y: wy, w: ow.w, h: ow.h };
    this.prop(img(s, 0, wy, 'tucknroll_outside').setDepth(6.6), wx);
    this.prop(img(s, 0, wy, 'tucknroll_window').setDepth(6.8), wx);
    this.teacher = this.prop(img(s, 0, G - 2, 'tucknroll_teacher').setDepth(21.5), x0 + ROOM.teacher);
    const seat = seatFit();
    const desk = (at: number) => {
      // (the chair in the photo faces the other way)
      this.prop(img(s, 0, G, 'tucknroll_chair').setDepth(21).setFlipX(isPhoto('tucknroll_chair')), x0 + at - seat.behind + seat.chair);
      this.prop(img(s, 0, G, 'tucknroll_desk').setDepth(23), x0 + at);
    };
    ROOM.mates.forEach((at, i) => {
      desk(at);
      this.prop(img(s, 0, G - seat.high, `tucknroll_mate${i}`).setDepth(22), x0 + at - seat.behind);
    });
    desk(ROOM.branson);
    desk(ROOM.christian);
  }

  /** The Suburban, with Mom at the wheel and the two of them in the back. */
  private buildCar(): void {
    const s = this.scene, at = this.sub;
    this.wheels = at.wheels.map(([x, y]) => img(s, x, y, 'tucknroll_wheel'));
    const body = img(s, 0, 0, 'tucknroll_sub');
    const d = at.door;
    this.door = img(s, d.x1, (d.y0 + d.y1) / 2, 'tucknroll_sub_door');
    const head = (who: Who) => {
      const [x, y] = at.windows[who === 'stephanie' ? 'mom' : who];
      const im = img(s, x, y, faceKey(s, who, who === 'stephanie' ? 'smile' : 'calm')).setScale(at.head / FACE / TEX);
      this.faces[who] = im;
      return im;
    };
    const sill = (who: 'mom' | Boy) => img(s, at.windows[who][0], at.windows[who][1] + 4, 'tucknroll_sill');
    const heads = [head('stephanie'), head('christian'), head('branson')];
    // (in the paper Suburban a strip of its paint goes over each neck; in the photo, each head is cut
    // off at the foot of its window, so that they are inside it)
    const sills = isPhoto('tucknroll_sub') ? [] : [sill('mom'), (this.sills.christian = sill('christian')), (this.sills.branson = sill('branson'))];
    this.inWindow = sills.length === 0;
    for (const who of ['stephanie', 'christian', 'branson'] as Who[]) this.sitIn(who);
    this.car = s.add.container(0, G, [...this.wheels, body, this.door, ...heads, ...sills]).setDepth(18);
    this.carX = SUB_X - 760;
  }

  /** The school clock, top right: its hands, and the red of what is left before the bell. */
  private buildClock(): void {
    const s = this.scene;
    this.clockAt = { x: this.W - 100, y: 70 };
    img(s, this.clockAt.x, this.clockAt.y, 'tucknroll_clock').setDepth(85);
    this.hands = s.add.graphics().setDepth(86);
    this.bell = img(s, this.clockAt.x - 62, this.clockAt.y - 30, 'tucknroll_bell').setDepth(85);
    this.drawClock();
  }

  // ==== the story: the Suburban pulls up, and Mom says what she is going to do =======================

  private script(steps: [number, () => void][]): void {
    let at = this.t;
    for (const [gap, run] of steps) {
      at += gap;
      this.cues.push({ at, run });
    }
  }

  private after(secs: number, run: () => void): void {
    this.later.push({ left: secs, run });
  }

  private story(): void {
    const s = this.scene;
    this.beat = 'pullup';
    s.tweens.add({ targets: this, carX: SUB_X, duration: 1300, ease: 'Quad.out' });
    SOUNDS.idle(1.4);
    this.script([
      [1.4, () => {
        this.beat = 'late';
        this.talk('stephanie', ['talking', 'calm'], 1.2);
        this.say(this.mouth('stephanie'), LATE, 1.5, 60, -80, 21);
        this.face('christian', 'worried');
        this.face('branson', 'worried');
      }],
      [1.6, () => {
        this.beat = 'peel';
        this.talk('stephanie', ['smug', 'talking'], 1.9);
        this.say(this.mouth('stephanie'), PEEL, 2.2, 120, -92, 19);
      }],
      [2.3, () => {
        this.beat = 'roll';
        this.talk('stephanie', ['yell', 'laugh'], 1.5);
        this.say(this.mouth('stephanie'), ROLL, 1.9, 120, -92, 22);
        this.face('christian', 'shocked');
        this.face('branson', 'shocked');
      }],
      // (she peels out while she is still saying it)
      [1.1, () => this.peelOut()],
    ]);
  }

  private face(who: Who, look: string): void {
    const im = this.faces[who];
    if (!im) return;
    const { scaleX, scaleY } = im;
    applyArt(im, faceKey(this.scene, who, look));
    im.setScale(scaleX, scaleY);
    this.sitIn(who);
  }

  /** In the photo of the Suburban, nothing of a head shows below the foot of its window. */
  private sitIn(who: Who): void {
    const im = this.faces[who];
    if (!im || !this.inWindow) return;
    const foot = this.sub.windows[who === 'stephanie' ? 'mom' : who][1] - 1;
    const top = im.y - im.originY * im.frame.height * im.scaleY;
    im.setCrop(0, 0, im.frame.width, Phaser.Math.Clamp((foot - top) / im.scaleY, 0, im.frame.height));
  }

  /** Somebody in the car says something: their face goes between two looks while they do. */
  private talk(who: Who, looks: [string, string], secs: number): void {
    const im = this.faces[who];
    if (im) this.talker = { who, im, looks, left: secs };
    this.face(who, looks[0]);
  }

  /** Where somebody's mouth is in the car, on the page. */
  private mouth(who: Who): Point {
    const [x, y] = this.sub.windows[who === 'stephanie' ? 'mom' : who];
    return { x: this.carX - this.camX + x * this.carScale * this.facing, y: this.carY + (y - this.sub.head * 0.27) * this.carScale };
  }

  /** She peels out: the back wheels spin and smoke, and she whips it round in a U-turn, sliding.
   *  The back door flies open in the swing of it, and the swing throws them out, rolled up already,
   *  towards the school; and she roars off back the way she came, laughing. */
  private peelOut(): void {
    const s = this.scene, car = this.car;
    this.beat = 'screech';
    this.face('stephanie', 'laugh');
    this.spinning = 1;
    SOUNDS.screech(1.4);
    const rear = this.carX + this.sub.wheels[0][0];
    this.host.word('tucknroll_screech', rear - this.camX - 30, G - 150);
    this.prop(img(s, 0, G - 2, 'tucknroll_skid').setDepth(2.4).setScale(1.2 / TEX, 1 / TEX), rear);
    s.tweens.add({ targets: car, angle: -2, duration: 110, yoyo: true });
    this.after(0.24, () => {
      // the snap: round she goes, sliding, in half a circle across the road (slide())
      this.beat = 'drift';
      SOUNDS.screech(0.9);
      this.drift = { start: this.t, x0: this.carX, rubber: [] };
    });
    // the back door flies open in the swing of it, and out they go
    const thrown = 0.24 + ARC.secs * (Math.acos(1 - 2 * ARC.throw) / Math.PI);
    this.after(thrown, () => {
      this.beat = 'tuck';
      SOUNDS.door();
      s.tweens.add({ targets: this.door, scaleX: 0.3 / TEX, duration: 120, ease: 'Back.out' });
      this.popOut(this.c, THROWN[0]);
      this.stage = 'roll';
    });
    this.after(thrown + 0.12, () => this.popOut(this.b, THROWN[1]));
    this.after(0.24 + ARC.secs + 0.05, () => {
      // and away she goes, back the way she came
      this.beat = 'away';
      this.spinning = 0;
      this.carV = -260;
      SOUNDS.roar();
      SOUNDS.haha();
      this.face('stephanie', 'laugh');
      const m = this.mouth('stephanie'), box = bubble(s, Phaser.Math.Clamp(m.x + 40, 130, this.W - 130), Math.max(110, m.y - 92), HAHA, m, 20);
      box.setDepth(120);
      this.said.push({ box, left: 1.3, follow: () => this.mouth('stephanie') });
    });
  }

  /** The U-turn, a frame at a time. Seen from the side, it goes forward and over into the far lane in
   *  half a circle: further off as it goes (higher up the page, and smaller), and turning as it goes,
   *  from side on, to facing away (thin), to side on the other way; its back end comes round ahead
   *  of the way it is going, and it leans. Its wheels leave rubber on the road all the way round. */
  private slide(): void {
    const d = this.drift!, p = Phaser.Math.Clamp((this.t - d.start) / ARC.secs, 0, 1);
    const round = Math.PI * (1 - Math.cos(Math.PI * p)) / 2, deep = (1 - Math.cos(round)) / 2;
    this.carX = d.x0 + ARC.r * Math.sin(round);
    this.carY = G - ARC.far * deep;
    this.carScale = 1 - ARC.shrink * deep;
    this.facing = Math.cos(Math.min(Math.PI, round * ARC.slide));
    this.car.setAngle(-8 * Math.sin(round));
    this.sub.wheels.forEach((_, i) => {
      const at = this.wheelOnRoad(i), last = d.rubber[i];
      if (!last) {
        d.rubber[i] = at;
        return;
      }
      const far = Math.hypot(at.x - last.x, at.y - last.y);
      if (far < RUBBER) return;
      const mark = this.prop(img(this.scene, 0, at.y, 'tucknroll_rubber').setDepth(2.4), at.x);
      mark.setScale((far + 2) / ART.tucknroll_rubber.w / TEX, 1 / TEX).setRotation(Math.atan2(at.y - last.y, at.x - last.x));
      d.rubber[i] = at;
    });
    if (p >= 1) {
      this.drift = undefined;
      this.facing = -1;
      this.car.setAngle(0);
    }
  }

  /** Where one of the Suburban's wheels meets the road: world x, and y on the page. */
  private wheelOnRoad(i: number): Point {
    const [wx, wy] = this.sub.wheels[i], k = this.carScale;
    return { x: this.carX + wx * k * this.facing, y: this.carY + (wy + this.sub.tyre) * k };
  }

  /** One of them, out of the back door, rolled up already, and thrown clear by the swing of the car. */
  private popOut(ball: Ball, along: number): void {
    const d = this.sub.door;
    this.faces[ball.who]?.setVisible(false);
    this.sills[ball.who]?.setVisible(false);
    ball.x = this.carX + this.carScale * this.facing * ((d.x0 + d.x1) / 2);
    ball.h = G - R - (this.carY + this.carScale * ((d.y0 + d.y1) / 2));
    ball.vy = 430;
    ball.v = along;
    ball.air = true;
    ball.box.setVisible(true);
    ball.set('yell', 0.6);
    sound.whoosh();
  }

  // ==== the roll ===================================================================================

  press(_at: Point): void {
    if (this.stage !== 'roll' && this.stage !== 'tardy') return;
    const c = this.c;
    if (c.back > 0 || c.daze > 0 || c.seated) return;
    if (!c.air) this.hop(c);
    else c.buffered = BUFFER;
  }

  private hop(ball: Ball, vy = HOP): void {
    ball.air = true;
    ball.vy = vy;
    ball.set('yell', 0.5);
    if (ball === this.c) {
      this.hops.push(ball.x);
      SOUNDS.hop();
    }
  }

  /** One of them along the ground or through the air, for a frame. */
  private move(ball: Ball, dt: number): void {
    if (ball.seated) return;
    const before = ball.x;
    if (ball.back > 0) {
      ball.back -= dt;
      ball.x += ball.v * dt;
      if (ball.back <= 0) {
        ball.v = 0;
        ball.daze = DAZED;
        ball.set('dazed');
      }
    } else if (ball.daze > 0) {
      ball.daze -= dt;
      if (ball.daze <= 0) this.recover(ball);
    } else if (ball.out && (ball === this.c || !ball.air)) {
      ball.v = ball.v > SPEED ? Math.max(SPEED, ball.v - SLOWS * dt) : Math.min(SPEED, ball.v + ACCEL * dt);
      if (ball === this.c || this.stage === 'car') ball.x += ball.v * dt;
    } else ball.x += ball.v * dt;
    if (ball.air) {
      ball.vy -= GRAV * dt;
      ball.h += ball.vy * dt;
      if (ball.h <= 0) {
        ball.h = 0;
        ball.vy = 0;
        ball.air = false;
        if (!ball.out) {
          ball.out = true;
          if (ball === this.c) this.landed();
        }
        SOUNDS.land();
        if (ball.buffered > 0 && ball.back <= 0 && ball.daze <= 0) this.hop(ball);
      }
    }
    ball.buffered = Math.max(0, ball.buffered - dt);
    // round he goes (and right side up, when he has stopped to see stars)
    if (ball.back > 0 || ball.daze > 0 || ball.upright) {
      const up = Math.round(ball.spin / (Math.PI * 2)) * Math.PI * 2;
      ball.spin += (up - ball.spin) * Math.min(1, dt * 9);
    } else ball.spin += (ball.x - before) / R;
    ball.tick(dt);
  }

  private landed(): void {
    this.beat = 'landed';
    this.words('TAP TO HOP!');
    this.after(2.6, () => this.caption?.destroy());
  }

  /** On his way again, after the stars. */
  private recover(ball: Ball): void {
    ball.set(ball.rolling);
    if (ball === this.c) {
      this.bumped = false;
      // (the kerb is still there: up and over it)
      const kerb = this.things.find((t) => t.kind === 'kerb');
      if (kerb && Math.abs(kerb.x - ball.x) < R + 40 && ball.x < kerb.x) this.hop(ball, 430);
    }
  }

  /** Branson rolls along behind his brother, and hops where he hopped. */
  private follow(dt: number): void {
    const b = this.b, c = this.c;
    if (!b.out || b.seated || b.back > 0 || b.daze > 0) this.move(b, dt);
    else {
      const before = b.x, go = Math.max(0, Math.max(0, c.v) * dt + (c.x - GAP - b.x) * 3 * dt);
      b.x += go;
      b.v = go / Math.max(dt, 1e-4);
      if (b.air) {
        b.vy -= GRAV * dt;
        b.h += b.vy * dt;
        if (b.h <= 0) {
          b.h = 0;
          b.vy = 0;
          b.air = false;
          SOUNDS.land();
        }
      }
      b.spin += (b.x - before) / R;
      b.tick(dt);
    }
    if (!b.out || b.seated) return;
    // ...and runs into the back of him, when he has stopped short
    if (b.x > c.x - BUMP) {
      b.x = c.x - BUMP;
      if (!this.bumped && (c.back > 0 || c.daze > 0 || c.seated)) {
        this.bumped = true;
        b.daze = 0.55;
        b.v = 0;
        b.set('ouch');
        this.after(0.3, () => b.daze > 0 && b.set('dazed'));
        SOUNDS.thump();
      }
    }
    while (this.hops.length && b.x >= this.hops[0]) {
      const at = this.hops.shift()!;
      if (!b.air && b.daze <= 0 && b.x - at < 60) this.hop(b);
    }
  }

  /** What Christian has rolled into. */
  private collide(): void {
    const c = this.c;
    if (c.back > 0 || c.daze > 0 || c.seated) return;
    for (const t of this.things) {
      if (t.done) continue;
      const dx = Math.abs(c.x - t.x), w = t.spec.w;
      if (t.spec.type === 'block' && dx < R + w / 2 - 8 && c.h < (t.spec.h ?? 0) - 3) this.bonk(t);
      else if (t.spec.type === 'bar' && dx < R + w / 2 - 10 && c.h + R * 2 + 6 > (t.spec.lo ?? 0)) this.bonk(t);
      else if (t.spec.type === 'puddle' && dx < w / 2 && c.h < 4) this.splash(t);
      if (c.back > 0) return;
    }
    for (const ball of [c, this.b]) {
      for (const k of this.kids) if (!k.down && Math.abs(ball.x - k.x) < R + 8 && ball.h < 70 && ball.box.visible) this.knock(k, ball);
    }
  }

  /** He has run into something: knocked back, stars, and whatever it was goes flying (but the kerb). */
  private bonk(t: Thing): void {
    const c = this.c, s = this.scene, x = t.x - this.camX;
    t.done = true;
    this.bonks++;
    c.back = KNOCKED;
    c.v = -170;
    c.set('ouch');
    if (c.air && c.vy > 0) c.vy = 0;
    if (!c.air) {
      c.air = true;
      c.vy = 160;
    }
    c.buffered = 0;
    this.hops = this.hops.filter((h) => h < c.x - 30);
    s.cameras.main.shake(120, 0.004);
    this.beat = `bonk-${t.kind}`;
    if (t.spec.type === 'bar') {
      sound.bonk(false);
      this.host.word('smack', x, G - 180);
      if (t.kind === 'guard') {
        s.tweens.add({ targets: this.stop, angle: -360, duration: 500, ease: 'Quad.out' });
        s.tweens.add({ targets: this.guard, angle: { from: -6, to: 6 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => this.guard.setAngle(0) });
      } else {
        // the books go everywhere
        for (let i = 0; i < 7; i++) this.puff(`tucknroll_book${i % 3}`, t.x + (Math.random() - 0.5) * 120, G - this.tableTop - 10, (Math.random() - 0.3) * 320, -260 - Math.random() * 260, 1.3, 900, 0, 31);
        SOUNDS.clatter();
      }
      return;
    }
    if (t.kind === 'kerb') {
      sound.bonk(false);
      this.host.word('bonk', x, G - 130);
      return;
    }
    sound.bonk(false);
    SOUNDS.clatter();
    this.host.word(t.kind === 'can' ? 'crash' : 'bonk', x, G - 150);
    this.fling(t.im, 1);
  }

  /** Something sent flying off along the way: it no longer stays where it was. */
  private fling(im: Image, dir: number, high = 230): void {
    const s = this.scene, p = this.props.find((q) => q.im === im);
    if (!p) return;
    im.setDepth(31);
    s.tweens.add({ targets: p, x: p.x + 360 * dir, duration: 1100, ease: 'Linear' });
    s.tweens.add({
      targets: im, y: im.y - high, angle: 420 * dir, duration: 600, ease: 'Quad.out',
      onComplete: () => s.tweens.add({ targets: im, y: H + 160, duration: 500, ease: 'Quad.in' }),
    });
  }

  private splash(t: Thing): void {
    const c = this.c, x = t.x - this.camX;
    t.done = true;
    this.splashed = true;
    this.beat = 'splash';
    c.v *= SPLASHED;
    c.set('disgusted', 0.9);
    this.after(0.12, () => this.b.set('disgusted', 0.9));
    SOUNDS.splash();
    this.host.word('tucknroll_splash', x, G - 120);
    for (let i = 0; i < 14; i++) this.puff('tucknroll_drop', t.x + (Math.random() - 0.5) * 80, G - 6, (Math.random() - 0.5) * 380, -200 - Math.random() * 300, 0.8, 1300, 0, 31);
  }

  /** A child in the hall, bowled over. */
  private knock(k: Kid, ball: Ball): void {
    k.down = true;
    this.knocked++;
    const sx = k.x - this.camX;
    this.fling(k.im, this.knocked % 2 ? 1.1 : 0.7, 200 + Math.random() * 110);
    SOUNDS.clatter();
    if (this.knocked === 4) {
      this.beat = 'strike';
      SOUNDS.strike();
      this.host.word('tucknroll_strike', sx + 60, G - 230, true);
      this.c.set('laugh', 1.1);
      this.b.set('laugh', 1.1);
      for (const t of this.things) if (t.kind === 'kids') t.done = true;
    } else {
      sound.ouch();
      if (ball === this.b) ball.set('smug', 0.5);
    }
  }

  /** The doors, the bell, and whether they made it. */
  private school(): void {
    const c = this.c;
    if (!this.frontOpen && c.x > WAY.wall1 - R - 26) {
      // BAM: through the front doors
      this.frontOpen = true;
      this.beat = 'doors';
      SOUNDS.bam();
      this.host.word('tucknroll_bam', WAY.wall1 - this.camX + 30, G - 190);
      this.scene.tweens.add({ targets: this.frontDoor, scaleX: 1 / TEX, duration: 160, ease: 'Back.out' });
    }
    if (this.stage === 'roll' && !this.rung && c.x > WAY.wall2 + 20) this.madeIt();
    if (this.stage === 'tardy' && c.x > WAY.wall2 - ART.tucknroll_classdoor.w / 2 - R + 4 && !c.seated) this.splat();
  }

  private ring(): void {
    this.rung = true;
    SOUNDS.bell();
    this.host.word('tucknroll_ring', this.clockAt.x - 100, this.clockAt.y + 60, true);
    this.scene.tweens.add({ targets: this.bell, angle: { from: -24, to: 24 }, duration: 60, yoyo: true, repeat: 12, onComplete: () => this.bell.setAngle(0) });
    if (this.stage !== 'roll') return;
    if (this.c.x > WAY.wall2 - R - 10) {
      // (in the doorway as it went: that counts)
      this.madeIt();
      return;
    }
    // too late: the classroom door is shut, and they are still on their way
    this.stage = 'tardy';
    this.beat = 'bell';
    this.classShut = true;
    // (it swings to, and is then a shut door, filling the doorway)
    const door = this.classDoor, p = this.props.find((q) => q.im === door)!;
    this.scene.tweens.add({
      targets: door, scaleX: 0.05 / TEX, duration: 110, ease: 'Quad.in',
      onComplete: () => {
        p.x = WAY.wall2 - ART.tucknroll_classdoor.w / 2;
        door.setDepth(19.5);
        this.scene.tweens.add({ targets: door, scaleX: 1 / TEX, duration: 90, ease: 'Quad.out' });
        SOUNDS.slam();
        this.scene.cameras.main.shake(90, 0.003);
      },
    });
    this.c.set('shocked', 1.2);
    this.b.set('shocked', 1.2);
  }

  // ==== made it: into their seats ==================================================================

  private madeIt(): void {
    this.madeAt = this.rollT;
    this.stage = 'class';
    this.beat = 'class';
    this.caption?.destroy();
  }

  /** Up out of the roll, over, and down into his own chair. */
  private toSeat(ball: Ball, desk: number): void {
    const s = this.scene, fit = seatFit(), seat = WAY.wall2 + desk - fit.behind;
    ball.seated = true;
    ball.upright = true;
    ball.set('yell');
    SOUNDS.hop();
    const from = ball.x, up = { p: 0 };
    s.tweens.add({
      targets: up, p: 1, duration: 520, ease: 'Sine.inOut',
      onUpdate: () => {
        ball.x = from + (seat - from) * up.p;
        ball.lift = Math.sin(up.p * Math.PI) * 120 + up.p * (fit.high + 6 - R + 30);
        ball.spin = up.p * Math.PI * 2;
      },
      onComplete: () => {
        ball.box.setVisible(false);
        for (const bird of ball.birds) bird.setVisible(false);
        const body = img(s, 0, 0, `tucknroll_sit_${ball.who}`);
        const sf = sitFit(ball.who);
        const head = img(s, sf.chin[0], sf.chin[1], faceKey(s, ball.who, 'dazed')).setScale(sf.head / FACE / TEX);
        const box = this.prop(s.add.container(0, G - fit.high, [body, head]).setDepth(22), seat);
        this.seats[ball.who] = box;
        box.setData('head', head);
        s.tweens.add({ targets: box, scaleY: { from: 0.86, to: 1 }, duration: 200, ease: 'Back.out' });
        SOUNDS.plop();
        if (this.seats.christian && this.seats.branson) this.seated();
      },
    });
  }

  private seatLook(who: Boy, look: string): void {
    const head = this.seats[who]?.getData('head') as Image | undefined;
    if (!head) return;
    applyArt(head, faceKey(this.scene, who, look));
    head.setScale(sitFit(who).head / FACE / TEX);
  }

  /** Both in their seats: the bell, the teacher, and Mom going by outside. */
  private seated(): void {
    this.beat = 'seated';
    this.script([
      [0.5, () => { this.zip = 1; }],
      [0.6, () => {
        if (!this.rung) this.ring();
        this.beat = 'ontime';
        applyArt(this.teacher, 'tucknroll_teacher_point');
        const t = this.teacherMouth();
        this.say(t, ON_TIME, 1.9, -90, -70, 20);
        this.host.word('tucknroll_ontime', this.W / 2, 150, true);
      }],
      [1.3, () => {
        this.seatLook('christian', 'smug');
        this.seatLook('branson', 'smile');
      }],
      [0.6, () => this.driveBy()],
      [0.9 + PASS_HOLD + 0.9, () => {
        this.stage = 'done';
        this.host.finish(true);
      }],
    ]);
  }

  private teacherMouth(): Point {
    return { x: WAY.wall2 + ROOM.teacher - this.camX - 2, y: G - 2 - ART[this.teacher.texture.key].h * 0.84 };
  }

  /** Outside the window, the Suburban goes by, its back door shut again, and stops with Mom in the
   *  window: she honks, and she is still laughing. */
  private driveBy(): void {
    const s = this.scene, at = this.sub, win = this.window;
    this.beat = 'honk';
    const wheels = at.wheels.map(([x, y]) => img(s, x, y, 'tucknroll_wheel'));
    const body = img(s, 0, 0, 'tucknroll_sub');
    const d = at.door;
    const door = img(s, d.x1, (d.y0 + d.y1) / 2, 'tucknroll_sub_door');
    const [mx, my] = at.windows.mom;
    this.passFace = img(s, mx, my, faceKey(s, 'stephanie', 'laugh')).setScale(at.head / FACE / TEX);
    const parts = [...wheels, body, door, this.passFace];
    if (!this.inWindow) parts.push(img(s, mx, my + 4, 'tucknroll_sill'));
    this.passerParts = parts;
    this.passer = s.add.container(0, win.y + win.h - 8, parts).setScale(PASS_SIZE).setDepth(6.7);
    // in from the left, until her face is in the right-hand pane; a stop; and away
    const half = (at.w / 2) * PASS_SIZE;
    this.passX = win.x - half - 20;
    const stop = win.x + win.w * 0.73 - mx * PASS_SIZE;
    s.tweens.add({
      targets: this, passX: stop, duration: 900, ease: 'Sine.out',
      onComplete: () => {
        this.passHeld = true;
        SOUNDS.honk();
        this.host.word('tucknroll_honk', win.x - this.camX + 30, win.y + 26);
        this.after(0.3, () => {
          SOUNDS.haha();
          const face = { x: stop + mx * PASS_SIZE - this.camX, y: win.y + win.h - 8 + (my - at.head * 0.45) * PASS_SIZE };
          this.say(face, HAHA, PASS_HOLD, -128, -34, 20);
        });
        this.after(PASS_HOLD, () => {
          this.passHeld = false;
          s.tweens.add({ targets: this, passX: win.x + win.w + half + 20, duration: 750, ease: 'Sine.in' });
        });
      },
    });
  }

  // ==== late: the door shut in their faces =========================================================

  private splat(): void {
    const c = this.c, s = this.scene;
    c.seated = true;
    c.upright = true;
    c.v = 0;
    c.set('ouch');
    c.back = 0;
    c.daze = 0;
    c.x = Math.min(c.x, WAY.wall2 - ART.tucknroll_classdoor.w / 2 - R + 6);
    s.tweens.add({ targets: c, spin: Math.round(c.spin / (Math.PI * 2)) * Math.PI * 2, h: 0, duration: 300, ease: 'Quad.out' });
    this.beat = 'splat';
    sound.splat();
    this.host.word('splat', WAY.wall2 - this.camX - 40, G - 120);
    s.cameras.main.shake(140, 0.006);
    s.tweens.add({ targets: c.box, scaleX: 0.62, duration: 90, yoyo: true, hold: 260 });
    this.after(0.35, () => {
      c.set('cry');
      this.b.set('cry');
      SOUNDS.noo();
      this.beat = 'tardy';
      const door = { x: WAY.wall2 - this.camX + 10, y: G - 130 };
      this.say(door, LATE_AGAIN, 2.2, 40, -120, 24);
      this.host.word('tucknroll_tardy', this.W / 2, 150, true);
      // a tardy slip each, under the door
      for (const [i, ball] of [c, this.b].entries()) {
        const slip = img(s, door.x, G - 4, 'tucknroll_slip').setDepth(32).setAlpha(0);
        s.tweens.add({ targets: slip, x: ball.x - this.camX + 6, y: G - 100 - i * 8, alpha: 1, angle: -8 + i * 14, duration: 500, delay: 500 + i * 300, ease: 'Quad.out' });
      }
    });
    this.after(2.8, () => {
      this.stage = 'done';
      this.host.finish(false);
    });
  }

  // ==== every frame ================================================================================

  update(dt: number): void {
    if (this.stage === 'done') return;
    this.t += dt;
    while (this.cues.length && this.cues[0].at <= this.t) this.cues.shift()!.run();
    for (const l of this.later) l.left -= dt;
    const due = this.later.filter((l) => l.left <= 0);
    this.later = this.later.filter((l) => l.left > 0);
    for (const l of due) l.run();

    // the car
    if (this.drift) this.slide();
    if (this.spinning) {
      for (const w of this.wheels) w.rotation += 34 * dt;
      const smoke = this.scene.textures.exists('puff') ? 'puff' : 'tucknroll_drop', sliding = this.beat !== 'screech';
      this.sub.wheels.forEach((_, i) => {
        if (i > 0 && !sliding) return;
        const at = this.wheelOnRoad(i);
        if (Math.random() < 0.6) this.puff(smoke, at.x - 10, at.y - 14, -120 - Math.random() * 160, -40 - Math.random() * 70, 0.9, -20, 1.6, 17);
      });
    }
    if (this.carV !== 0) {
      this.carV = Math.sign(this.carV) * Math.min(2000, Math.abs(this.carV) + 1900 * dt);
      this.carX += this.carV * dt;
      for (const w of this.wheels) w.rotation += (Math.abs(this.carV) * dt) / this.sub.tyre;
    } else if (!this.spinning && this.stage === 'car') {
      const prev = this.car.getData('x') as number | undefined;
      if (prev !== undefined) for (const w of this.wheels) w.rotation += (this.carX - prev) / this.sub.tyre;
    }
    this.car.setData('x', this.carX);
    const onPage = this.carX - this.camX;
    if (!this.carGone && (onPage > this.W + this.sub.w || onPage < -this.sub.w)) {
      this.carGone = true;
      this.car.setVisible(false);
    }
    if (this.talker) {
      const tk = this.talker;
      tk.left -= dt;
      this.face(tk.who, tk.left > 0 ? tk.looks[Math.floor(this.t * 7) % 2] : tk.looks[0]);
      if (tk.left <= 0) this.talker = undefined;
    }

    // the boys
    this.move(this.c, dt);
    this.follow(dt);
    if (this.stage === 'roll' || this.stage === 'tardy') {
      this.rollT += dt;
      this.collide();
      this.school();
      if (!this.rung && this.rollT >= BELL) this.ring();
      // the clock, in the last few seconds
      const left = BELL - this.rollT;
      if (!this.rung && left < 5 && Math.ceil(left) !== this.ticked) {
        this.ticked = Math.ceil(left);
        sound.tick();
      }
      // a thump each time round
      if (!this.c.air && this.c.v > 120) {
        this.rolled += (this.c.v * dt) / (Math.PI * R);
        if (this.rolled >= 1) {
          this.rolled = 0;
          SOUNDS.roll();
        }
      }
    }
    if (this.stage === 'class') {
      this.rollT += dt;
      for (const ball of [this.b, this.c]) {
        const desk = ROOM[ball.who];
        if (!ball.seated && ball.x > WAY.wall2 + desk - seatFit().behind - 130) this.toSeat(ball, desk);
      }
    }
    if (this.zip > 0 && !this.rung) this.rollT = Math.min(BELL, this.rollT + dt * 9);

    this.place(dt);
    for (const b of this.said) {
      b.left -= dt;
      if (b.follow) {
        const at = b.follow();
        b.box.setX(Phaser.Math.Clamp(at.x + 120, 130, this.W - 130));
      }
      if (b.left <= 0) b.box.destroy();
    }
    this.said = this.said.filter((b) => b.left > 0);
    for (const b of this.bits) {
      b.life -= dt;
      b.vy += b.drop * dt;
      b.x += b.vx * dt;
      b.im.setPosition(b.x - this.camX, b.im.y + b.vy * dt).setRotation(b.im.rotation + b.spin * dt).setAlpha(Math.min(1, b.life * 3));
      if (b.grow) b.im.setScale(b.im.scaleX * (1 + b.grow * dt));
      if (b.life <= 0) b.im.destroy();
    }
    this.bits = this.bits.filter((b) => b.life > 0);
  }

  /** Where the page is along the way, and everything on it put where it goes. */
  private place(dt = 0): void {
    const W = this.W;
    // the page goes with Christian once he is out (and stops in the classroom, with both desks and the teacher on it)
    if (this.c.out) {
      let to = this.c.x - LEAD_AT * W;
      if (this.stage === 'class' || this.stage === 'done') to = Math.min(to, WAY.wall2 + Math.min(ROOM.stop, ROOM.end - W));
      this.camX += (to - this.camX) * (1 - Math.exp(-dt * 7));
    }
    for (const st of this.strips) {
      if (st.x0 === undefined) {
        st.ts.tilePositionX = this.camX * st.k * st.d;
        continue;
      }
      const s0 = st.x0 - this.camX;
      st.ts.setVisible(s0 < W + BLEED);
      if (s0 > -BLEED) st.ts.setX(s0).setTilePosition(0, 0);
      else st.ts.setX(-BLEED).setTilePosition((-BLEED - s0) * st.d, 0);
    }
    for (const p of this.props) p.im.setX(p.x - this.camX);
    this.car.setPosition(this.carX - this.camX, this.carY).setScale(this.carScale * this.facing, this.carScale);
    for (const ball of [this.c, this.b]) {
      const y = G - R - ball.h - ball.lift + (ball.who === 'branson' ? NEARER : 0);
      ball.box.setPosition(ball.x - this.camX, y).setRotation(ball.spin);
      const dazed = ball.box.visible && !ball.seated && ball.daze > 0;
      ball.birds.forEach((bird, i) => {
        bird.setVisible(dazed);
        if (!dazed) return;
        const a = this.t * 6 + (i * Math.PI * 2) / 3;
        bird.setPosition(ball.box.x + Math.cos(a) * 34, y - 66 + Math.sin(a) * 9).setDepth(Math.sin(a) > 0 ? 26 : 19);
        if (bird.texture.key.startsWith('bird_')) applyArt(bird, Math.floor(this.t * 9 + i) % 2 ? 'bird_up' : 'bird_down');
      });
    }
    if (this.passer) {
      // (seen only through the window: each piece of it cut to the window, and her face to hers too)
      const p = this.passer, k = p.scaleX, win = this.window, x0 = win.x - this.camX, x1 = x0 + win.w;
      p.setX(this.passX - this.camX);
      if (this.passFace) {
        applyArt(this.passFace, faceKey(this.scene, 'stephanie', this.passHeld ? ['laugh', 'talking'][Math.floor(this.t * 7) % 2] : 'laugh'));
        this.passFace.setScale(this.sub.head / FACE / TEX);
      }
      for (const im of this.passerParts) {
        const sx = im.scaleX * k, fw = im.frame.width, fh = im.frame.height, left = p.x + im.x * k - im.originX * fw * sx;
        const a = Math.max(left, x0), b = Math.min(left + fw * sx, x1);
        let tall = fh;
        if (im === this.passFace && this.inWindow) {
          const top = im.y - im.originY * fh * im.scaleY;
          tall = Phaser.Math.Clamp((this.sub.windows.mom[1] - 1 - top) / im.scaleY, 0, fh);
        }
        if (b <= a) im.setVisible(false);
        else im.setVisible(true).setCrop((a - left) / sx, 0, (b - a) / sx, tall);
      }
    }
    this.drawClock();
  }

  /** The school clock: a minute to eight, and the second hand on its way round to the bell. */
  private drawClock(): void {
    const g = this.hands, { x, y } = this.clockAt;
    const left = Math.max(0, BELL - this.rollT), sec = 60 - left;
    const at = (turn: number, r: number): Point => ({ x: x + Math.sin(turn * Math.PI * 2) * r, y: y - Math.cos(turn * Math.PI * 2) * r });
    g.clear();
    if (left > 0) {
      g.fillStyle(left < 5 ? 0xd83a2a : 0xf0a090, 0.55);
      g.slice(x, y, 33, (sec / 60) * Math.PI * 2 - Math.PI / 2, Math.PI * 1.5, false);
      g.fillPath();
    }
    const hand = (turn: number, r: number, w: number, colour: number) => {
      const p = at(turn, r);
      g.lineStyle(w, colour, 1);
      g.lineBetween(x, y, p.x, p.y);
    };
    const minute = (59 + sec / 60) / 60;
    hand((7 + minute) / 12, 18, 4.5, 0x231d1b);
    hand(minute, 27, 3.2, 0x231d1b);
    hand(sec / 60, 31, 1.8, 0xc8281e);
    g.fillStyle(0xc8281e, 1);
    g.fillCircle(x, y, 3.2);
  }

  // ==== what is said, and what flies about ==========================================================

  /** Something said, on a scrap of paper up and to one side of whoever says it. */
  private say(mouth: Point, text: string, secs: number, dx: number, dy: number, size = 19): void {
    const box = bubble(this.scene, Phaser.Math.Clamp(mouth.x + dx, 130, this.W - 130), Math.max(110, mouth.y + dy), text, mouth, size).setDepth(120);
    this.said.push({ box, left: secs });
  }

  /** What to do, in big letters along the bottom. */
  private words(text: string): void {
    this.caption?.destroy();
    const words = label(this.scene, this.W / 2, 506, text, 34, '#f6c430').setDepth(130);
    words.setScale(1.3);
    this.scene.tweens.add({ targets: words, scale: 1, duration: 150, ease: 'Back.out' });
    this.caption = words;
  }

  /** Something small in the air, at world x: it flies, falls (or floats up, and grows), and is gone. */
  private puff(key: string, x: number, y: number, vx: number, vy: number, life: number, drop: number, grow = 0, depth = 30): void {
    const im = img(this.scene, x - this.camX, y, key).setDepth(depth);
    this.bits.push({ im, x, vx, vy, spin: grow ? 0 : (Math.random() - 0.5) * 9, life, drop, grow });
  }

  timeUp(): boolean {
    return false;
  }

  // ==== the bots ===================================================================================

  /** The careful one hops over everything in the way, just in time, and rolls under what is held
   *  out over it. The careless one hops into the crossing guard's sign, too late at the backpack
   *  and the janitor's bucket, and goes through the puddle. */
  bot(dt: number): void {
    if (this.stage !== 'roll' && this.stage !== 'tardy') return;
    const c = this.c, clumsy = this.host.auto === 'clumsy';
    this.botIn -= dt;
    if (c.air || c.back > 0 || c.daze > 0 || !c.out || this.botIn > 0) return;
    const next = this.things.find((t) => !t.done && t.x + t.spec.w / 2 > c.x - R && t.spec.type !== 'pins');
    if (!next) return;
    const dist = next.x - c.x, ideal = Math.max(c.v, 220) * PEAK;
    let go = false;
    if (next.spec.type === 'bar') go = clumsy && next.kind === 'guard' && dist < 150;
    else if (clumsy && next.kind === 'puddle') go = false;
    else if (clumsy && CLUMSY_LATE.includes(next.kind)) go = dist < 30;
    else go = dist <= ideal;
    if (go) {
      this.press({ x: this.W / 2, y: H / 2 });
      this.botIn = 0.2;
    }
  }
}
