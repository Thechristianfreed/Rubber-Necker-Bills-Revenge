import Phaser from 'phaser';
import { H, MAX_W, TEX, view } from '../../config';
import { BLEED } from '../../art/finish';
import { ART, FROM, applyArt, img } from '../../art/sticker';
import { sound } from '../../audio/sound';
import { label, written } from '../../ui/text';
import { Mini, Point } from '../Mini';
import { head, setLook } from '../shared/people';
import { TRUCKER_BODIES, TRUCKER_PLACES } from './bodies';
import { BILL, Pose, TRUCKER } from './poses';

type Image = Phaser.GameObjects.Image;
type Text = Phaser.GameObjects.Text;
type Thing = Phaser.GameObjects.GameObject & { destroy(): void };

// ---- the two places -------------------------------------------------------------------------

/** Inside: where the wall meets the floor, and where feet go. */
const WALL_ENDS = 398;
const FLOOR_IN = 448;
/** Outside: the top of the warehouse wall, the top of the loading dock (where the crowd stands),
 *  the steel beam along the top of the stage, and where the two of them stand. */
const SHED_TOP = 150;
const DOCK_TOP = 306;
const BEAM_Y = 118;
const FLOOR_OUT = 460;
/** How far apart they stand outside, each from the middle; and how close he can get before it is over. */
const APART = 138;
const CLOSEST = 150;
/** Bill's head, hair to chin. */
const BILL_HEAD = 82;

// ---- what is said ------------------------------------------------------------------------------

/** Over the CB: what the trucker says, and what Bill says back (a tap keys the microphone). */
const RADIO: [string, string][] = [
  ["DISPATCH! I'VE BEEN SITTING OUT HERE THREE HOURS!", 'YOU WERE TWO HOURS LATE, DRIVER!'],
  ["DON'T YOU TAKE THAT TONE WITH ME!", 'THEN GET OFF MY CHANNEL!'],
  ['WHO DO YOU THINK YOU ARE?!', 'THE GUY WITH YOUR PAPERWORK!'],
  ["THAT'S IT! I'M COMING IN THERE!", 'COME ON IN, THEN!'],
];
/** Face to face, nobody is saying words any more. */
const CURSES = ['#@$%!!', '%&#@!', '!!@#$%', '&%$#@!!', '#$%&!', '@#%&!!'];
/** What he says outside, in his own words, and what he is doing while he says it. */
const SPEECH: { at: number; pose: string; text: string; secs: number; shout?: boolean }[] = [
  { at: 1.0, pose: 'fist', text: 'ALRIGHT, BIG MAN.', secs: 1.5 },
  { at: 2.7, pose: 'point', text: 'YOU MAY BE BIGGER THAN ME.', secs: 1.9 },
  { at: 5.0, pose: 'fist', text: "AND YOU'LL PROBABLY TAKE ME DOWN.", secs: 2.1 },
  { at: 7.6, pose: 'point', text: "BUT YOU'D BETTER HOPE YOU DO...", secs: 2.2 },
  { at: 10.0, pose: 'thumb', text: "...'CAUSE IF YOU DON'T...", secs: 1.9 },
  { at: 12.1, pose: 'yell', text: "I'M GONNA PULL YOUR PANTS DOWN IN FRONT OF EVERYBODY...", secs: 2.9 },
  { at: 15.1, pose: 'yell', text: '...AND F#$K YOUR ASS INTO THE DIRT!', secs: 3.2, shout: true },
];
/** When the speech is over, and the fight goes out of Bill. */
const SPEECH_ENDS = 16.4;

/** What Bill can do to get ready, and the pose for each. */
const WARMUPS = ['CRACK KNUCKLES', 'NECK ROLL', 'SHADOW BOX', 'FLEX'];
const WARMUP_POSES = ['knuckles', 'neck', 'box', 'flex'];
/** ...and, once he has heard it, what he can do instead. */
const PLEAS = ['APOLOGIZE', 'COMPLIMENT HIS TRUCK', 'OFFER A HANDSHAKE', "PUT 'EM UP"];
const SORRY = ["HEY... I'M SORRY, MAN.", 'I WAS OUT OF LINE.', "IT'S BEEN A LONG DAY.", "YOU'RE RIGHT. I'M SORRY."];
const NICE = ["THAT'S A REAL NICE TRUCK.", 'IS THAT NEW CHROME?', 'YOU KEEP HER REAL CLEAN.'];
const SORRY_BACK = ['...WHAT?', '...GO ON.', 'HMPH.', '...YEAH. YOU WERE.'];
const NICE_BACK = ["...SHE IS A NICE TRUCK.", '...BRAND NEW.', '...THANKS.'];

/** How his temper goes, once it is about calming him down: how much each kind word takes
 *  off it (half as much said twice running), how fast it creeps back, and how low it has
 *  to be before he will shake on it. */
const SORRY_TAKES = 0.3;
const NICE_TAKES = 0.22;
const CREEPS = 0.02;
const SHAKES_BELOW = 0.32;
/** How long Bill has, and how fast it goes: faster the angrier he is. */
const DEFUSE_FOR = 15;
const TICK_CALM = 0.4;
/** What putting 'em up costs, and a handshake offered too soon. */
const DUKES_COST = 4;
const SLAP_COST = 1.5;

/** Speech bubbles: never above the names under the health bars (or, inside, the scoreboard), or over the buttons. */
const SAY_TOP = 122;
const SAY_TOP_IN = 54;
const SAY_BOTTOM = 462;
const INK_COLOUR = 0x2a2320;
const PAPER_COLOUR = 0xfbf6ea;
const RADIO_COLOUR = 0xe2edf6;

type Phase = 'radio' | 'storm' | 'burst' | 'shout' | 'vs' | 'warmup' | 'twist' | 'defuse' | 'truce' | 'erased' | 'done';
type Who = 'bill' | 'man' | 'radio';
/** Something said: the paper it is on, how big, where it sits from the speaker's mouth, and how much longer it has. */
interface Bubble { who: Who; box: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; w: number; h: number; dx: number; dy: number; left: number; style: Style }
type Style = 'plain' | 'shout' | 'radio';
interface Box { x0: number; y0: number; x1: number; y1: number }
const boxAt = (x: number, y: number, w: number, h: number): Box => ({ x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 });
const shared = (a: Box, b: Box): number => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

/** A line too long for one row, broken into rows of about the same length. */
function wrap(text: string, most: number): string {
  if (text.length <= most) return text;
  const rows = Math.ceil(text.length / most), each = text.length / rows, words = text.split(' ');
  const out: string[] = [];
  let row = '';
  for (const w of words) {
    if (row && (row + ' ' + w).length > each + 4 && out.length < rows - 1) {
      out.push(row);
      row = w;
    } else row = row ? `${row} ${w}` : w;
  }
  out.push(row);
  return out.join('\n');
}

/** TAKE IT OUTSIDE. A true story of Bill's, from a big rig distribution center.
 *
 *  Bill and a trucker get into it over the CB, the trucker storms into the office,
 *  and the two of them decide to take it outside. Outside it is a fighting game:
 *  health bars, a crowd up on the loading dock, ROUND 1. While Bill warms up, the
 *  trucker says his piece: Bill may be bigger, and will probably take him down, but
 *  had better hope he does, because if he doesn't... and Bill's whole mind changes.
 *  From then on the game is not about winning a fight but about not having one:
 *  calm the man down and shake his hand before he gets to you. (If he does, the
 *  rest of the tape has been erased.)
 *
 *  It waits for nobody: the story runs by itself, and the taps are Bill's. */
export class TruckerMini extends Mini {
  readonly title = 'TAKE IT OUTSIDE';
  readonly prompt = 'WIN THE ARGUMENT!';
  readonly seconds = 90;
  readonly timed = false;

  private phase: Phase = 'radio';
  private t = 0;
  private cues: { at: number; run: () => void }[] = [];
  private bubbles: Bubble[] = [];
  /** Everything belonging to the place they are in, cleared away when they go outside. */
  private set: Thing[] = [];
  private bits: { im: Image; vx: number; vy: number; spin: number; life: number }[] = [];

  // Bill
  private bill!: Image;
  private billHead!: Image;
  private pose = 'mic';
  private look = 'angry';
  private bx = 0;
  /** Bill is saying something: his mouth goes, for this much longer. */
  private talking = 0;
  /** A warm-up, and how long he holds it. */
  private holding = 0;
  private roll = 0;
  private bounce = 0;

  // the trucker
  private man!: Image;
  private manPose = 'storm';
  private mx = 0;
  private stomp = 0;
  private lean = 0;

  // inside
  private radio?: Image;
  private radioLight?: Phaser.GameObjects.Graphics;
  private cord?: Phaser.GameObjects.Graphics;
  private mic?: Image;
  private door?: Image;
  private tiny?: Image;
  /** The window's glass, from side to side, and where the ground is in it: for the trucker going past. */
  private glass = { x0: 0, x1: 0, foot: 0 };
  private exchange = 0;
  /** It is Bill's turn on the radio: how long until he answers anyway. */
  private waiting = -1;
  private keyed = 0;
  private hearing = 0;
  private talkPlate?: { plate: Image; text: Text };
  /** Face to face: who is winning the shouting (-1 the trucker, 1 Bill). */
  private volume = 0;
  private volumeBar?: Phaser.GameObjects.Graphics;
  private yells = 0;
  private yellIn = 0;

  // outside
  private outdoors = false;
  private fans: { im: Image; x: number; y: number; phase: number }[] = [];
  private cheering = 0;
  private barL?: Phaser.GameObjects.Graphics;
  private barR?: Phaser.GameObjects.Graphics;
  private nameR?: Text;
  private clock?: Text;
  private pumpG?: Phaser.GameObjects.Graphics;
  private pumpText?: Text;
  private pumped = 0;
  private plates: { plate: Image; text: Text; x: number }[] = [];
  private pleading = false;
  private temper = 1;
  private left = DEFUSE_FOR;
  private last = -1;
  private said = [0, 0];
  private answered = 0;
  private idle = 0;
  private botIn = 0.6;
  private botStep = 0;

  private get cx(): number {
    return view.W / 2;
  }

  build(): void {
    this.layOffice();
    this.place();
    this.enter('radio');
  }

  // ---- the places ------------------------------------------------------------------------------

  private keep<T extends Thing>(o: T): T {
    this.set.push(o);
    return o;
  }

  private strip(key: string, y: number, tall: number, depth: number): void {
    const s = this.scene, d = ART[key].tex ?? TEX;
    this.keep(s.add.tileSprite(-BLEED, y, (MAX_W + BLEED * 2) * d, tall * d, key).setOrigin(0, 0).setScale(1 / d).setDepth(depth));
  }

  /** Lay a photo that is the whole of a place, if there is one: its column `mid` in the middle of the
   *  page, and its row `row` at `y`. Says whether it did. */
  private backdrop(key: string, at: { scale: number; mid: number }, y: number, row: number): boolean {
    const s = this.scene;
    if (!s.textures.exists(key)) return false;
    const d = ART[key].tex ?? TEX;
    this.keep(s.add.image(this.cx - at.mid * at.scale, y - row * at.scale, key).setOrigin(0, 0).setScale(1 / d).setDepth(1));
    return true;
  }

  /** Whether a picture is the photo, and not the paper it stands in for until there is one (or if it
   *  could not be fetched): only a photo's numbers in bodies.ts are any use. */
  private isPhoto(key: string): boolean {
    return !!FROM[key];
  }

  /** The dispatch office: block wall, a window onto the yard, the door in, the desk with the CB on it. */
  private layOffice(): void {
    const s = this.scene, W = view.W, cx = this.cx;
    // the photo of it (the clock, the corkboard and the window are in it), or paper
    const tiny = this.keep(img(s, 0, 0, 'trucker_man_storm').setDepth(2.5).setVisible(false).setFlipX(true));
    if (this.backdrop('trucker_office', TRUCKER_PLACES.office, WALL_ENDS, TRUCKER_PLACES.office.floor)) {
      const o = TRUCKER_PLACES.office, k = o.scale, [x0, y0, x1, y1] = o.glass;
      const left = cx - o.mid * k, top = WALL_ENDS - o.floor * k;
      this.glass = { x0: left + x0 * k, x1: left + x1 * k, foot: top + y1 * k - 10 };
      tiny.setScale((tiny.scale * (y1 - y0) * k * 0.7) / ART.trucker_man_storm.h);
    } else {
      this.strip('trucker_wall', -BLEED, WALL_ENDS + BLEED, 1);
      this.strip('trucker_floor', WALL_ENDS, H - WALL_ENDS + BLEED, 1);
      const base = this.keep(s.add.graphics().setDepth(2));
      base.fillStyle(0x3a3436, 1);
      base.fillRect(-BLEED, WALL_ENDS - 12, MAX_W + BLEED * 2, 13);
      const wx = cx + 110, wy = 196;
      this.keep(img(s, wx, wy, 'trucker_window_view').setDepth(2));
      this.keep(img(s, wx, wy, 'trucker_window').setDepth(3));
      this.keep(img(s, W * 0.33, 96, 'trucker_clock').setDepth(3));
      this.keep(img(s, 150, 176, 'trucker_board').setDepth(3).setRotation(-0.02));
      this.glass = { x0: wx - 110, x1: wx + 110, foot: wy + 56 };
      tiny.setScale(tiny.scale * 0.24);
    }
    this.tiny = tiny;
    this.door = this.keep(img(s, W - 110, WALL_ENDS + 4, 'trucker_door').setDepth(4));
    // the desk, and on it the CB, a clipboard and a cup, wherever on it they fit
    const deskX = 158, dw = ART.trucker_desk.w;
    this.keep(img(s, deskX, FLOOR_IN - 8, 'trucker_desk').setDepth(6));
    const top = FLOOR_IN - 8 - ART.trucker_desk.h;
    this.radio = this.keep(img(s, deskX + dw * 0.12, top + 2, 'trucker_radio').setDepth(7));
    this.keep(img(s, deskX - dw * 0.3, top + 2, 'trucker_clipboard').setDepth(7).setRotation(-0.08));
    this.keep(img(s, deskX + dw * 0.38, top + 2, 'trucker_cup').setDepth(7));
    this.radioLight = this.keep(s.add.graphics().setDepth(7.5));
    // (Bill's photo has a handheld on his belt, with its own cord: the paper one is on a cord to the desk)
    if (!this.isPhoto('trucker_bill_mic')) this.cord = this.keep(s.add.graphics().setDepth(12.5));

    this.bx = cx - 70;
    this.mx = W + 200;
    this.bill = img(s, this.bx, FLOOR_IN, 'trucker_bill_mic').setDepth(12);
    this.billHead = head(s, 'bill', 'angry', 0, 0, BILL_HEAD).setDepth(14);
    this.man = img(s, this.mx, FLOOR_IN, 'trucker_man_storm').setDepth(11).setVisible(false);
  }

  /** Out in the yard, at the loading docks, as an arcade fighting game would have it. */
  private layYard(): void {
    const s = this.scene, W = view.W, cx = this.cx;
    for (const o of this.set) o.destroy();
    this.set = [];
    this.radio = this.radioLight = this.cord = this.mic = this.door = this.tiny = undefined;
    // the photo of it (the steel frame, the warehouse and its dock, the dirt), or paper
    const photo = this.backdrop('trucker_yard', TRUCKER_PLACES.yard, DOCK_TOP, TRUCKER_PLACES.yard.dock);
    if (!photo) {
      this.strip('trucker_sky', -BLEED, DOCK_TOP + BLEED, 1);
      this.strip('trucker_shed', SHED_TOP, DOCK_TOP - SHED_TOP, 2);
      for (const k of [0.17, 0.45, 0.73]) this.keep(img(s, W * k, DOCK_TOP, 'trucker_bay').setDepth(2.5));
      this.strip('trucker_beam', BEAM_Y, ART.trucker_beam.h, 3.4);
      for (const x of [22, W - 22]) this.keep(img(s, x, DOCK_TOP + 2, 'trucker_post').setDepth(3.5));
    }
    // the crowd, up on the dock
    this.fans = [];
    const room = W - 380;
    for (let i = 0; i < 6; i++) {
      const x = 56 + (room * i) / 5, y = DOCK_TOP + 3;
      this.fans.push({ im: this.keep(img(s, x, y, `trucker_fan${i}`).setDepth(4)), x, y, phase: i * 1.7 });
    }
    if (!photo) {
      this.strip('trucker_dock', DOCK_TOP, ART.trucker_dock.h, 5);
      this.strip('trucker_dirt', DOCK_TOP + ART.trucker_dock.h - 2, H - DOCK_TOP + BLEED, 5);
      [0.17, 0.45, 0.73].forEach((k, i) => this.keep(label(s, W * k - 46, DOCK_TOP + 34, `${7 + i}`, 22, '#f6c430').setDepth(5.5)));
    }
    this.keep(img(s, W - 120, 404, 'trucker_rig').setDepth(6));
    this.keep(img(s, cx + 14, 392, 'trucker_pallet').setDepth(6.5));
    this.keep(img(s, 54, 416, 'trucker_drum').setDepth(7));
    this.keep(img(s, 112, 424, 'trucker_drum_red').setDepth(7).setRotation(0.04));

    this.outdoors = true;
    this.bx = cx - APART;
    this.mx = cx + APART;
    this.lean = 0;
    this.pose = 'stance';
    this.manPose = 'fist';
    this.man.setVisible(true);

    // the scoreboard of a proper fighting game
    const hud = 96, len = cx - 46 - 24;
    this.barL = this.keep(s.add.graphics().setDepth(hud).setPosition(24 + len / 2, 60));
    this.barR = this.keep(s.add.graphics().setDepth(hud).setPosition(W - 24 - len / 2, 60));
    this.keep(label(s, 26, 86, 'BILL', 18).setOrigin(0, 0.5).setDepth(hud));
    this.nameR = this.keep(label(s, W - 26, 86, 'ANGRY TRUCKER', 18).setOrigin(1, 0.5).setDepth(hud));
    this.clock = this.keep(label(s, cx, 66, '99', 34, '#f6c430').setDepth(hud));
    this.pumpG = this.keep(s.add.graphics().setDepth(hud));
    this.pumpText = this.keep(label(s, 92, 86, 'PUMPED', 14, '#9fe870').setOrigin(0, 0.5).setDepth(hud));
    const bw = Math.min(230, (W - 70) / 4);
    for (let i = 0; i < 4; i++) {
      const x = cx + (i - 1.5) * (bw + 10);
      const plate = this.keep(img(s, x, 502, 'fight_btn').setDepth(90));
      plate.setScale((plate.scaleX * bw) / 260, plate.scaleY);
      const text = this.keep(written(s, x, 502, WARMUPS[i], 18).setDepth(91));
      this.plates.push({ plate, text, x });
    }
    this.drawBars();
  }

  // ---- one thing after another ----------------------------------------------------------------

  private cue(at: number, run: () => void): void {
    this.cues.push({ at, run });
    this.cues.sort((a, b) => a.at - b.at);
  }

  private enter(phase: Phase): void {
    this.phase = phase;
    this.t = 0;
    this.cues = [];
    const s = this.scene, W = view.W;
    if (phase === 'radio') {
      this.talkPlate = { plate: this.keep(img(s, this.cx, 502, 'fight_btn_sad').setDepth(90)), text: this.keep(written(s, this.cx, 502, 'PUSH TO TALK', 20).setDepth(91)) };
      this.cue(0.5, () => this.overTheAir());
    } else if (phase === 'storm') {
      // the radio goes dead, and then there are footsteps
      this.hush();
      this.talkPlate?.plate.setVisible(false);
      this.talkPlate?.text.setVisible(false);
      this.dropMic();
      this.pose = 'yell';
      this.look = 'angry';
      for (const [i, at] of [0.5, 0.9, 1.3, 1.7, 2.05, 2.4].entries()) {
        this.cue(at, () => {
          sound.stomp();
          s.cameras.main.shake(90, 0.003 + i * 0.0016);
          if (i === 3) this.host.word('trucker_stomp', W - 150, 200);
        });
      }
      this.cue(0.4, () => this.tiny?.setVisible(true));
      this.cue(2.7, () => this.enter('burst'));
    } else if (phase === 'burst') {
      this.tiny?.setVisible(false);
      if (this.door) applyArt(this.door, 'trucker_doorway');
      sound.boom();
      sound.clang();
      s.cameras.main.shake(260, 0.016);
      this.host.word('trucker_bam', W - 120, 240, true);
      for (let i = 0; i < 5; i++) this.fling('puff', W - 110, WALL_ENDS - 40 - i * 40, 1, 160);
      this.mx = W - 110;
      this.manPose = 'storm';
      this.man.setVisible(true);
      this.look = 'shocked';
      this.cue(0.5, () => this.look = 'angry');
      this.cue(0.35, () => this.say('man', 'SAY THAT TO MY FACE!', 1.6, true));
      this.cue(2.1, () => {
        this.pose = 'point';
        this.speak('bill', "YOU'RE LATE, AND YOU'RE RUDE!", 1.5);
      });
      this.cue(3.6, () => this.enter('shout'));
    } else if (phase === 'shout') {
      this.manPose = 'point';
      this.pose = 'yell';
      this.volume = 0;
      this.volumeBar = this.keep(s.add.graphics().setDepth(96));
      this.keep(label(s, this.cx, 470, 'TAP TO YELL!', 30, '#f6c430').setDepth(96));
      this.yellIn = 0.3;
      this.cue(4.6, () => this.outside());
    } else if (phase === 'vs') {
      this.versus();
    } else if (phase === 'warmup') {
      this.cue(0.1, () => { this.host.word('round', this.cx, 220, true); sound.rageReady(); this.cheering = 1.6; });
      for (const line of SPEECH) {
        this.cue(line.at, () => {
          this.manPose = line.pose;
          this.say('man', line.text, line.secs, line.shout);
          sound.stomp();
          if (line.shout) {
            s.cameras.main.shake(320, 0.014);
            this.cheering = 0;
            this.host.word('trucker_ooh', 150, DOCK_TOP - 130, true);
            this.ooh();
          }
        });
      }
      this.cue(3.9, () => { this.speak('bill', "THAT'S RIGHT.", 1.0); this.look = 'smug'; });
      this.cue(6.5, () => { this.speak('bill', 'YOU BET.', 0.9); this.look = 'smug'; });
      // the crowd goes quiet, waiting for the rest of it
      this.cue(10.0, () => { this.cheering = 0; });
      this.cue(SPEECH_ENDS, () => this.enter('twist'));
    } else if (phase === 'twist') {
      this.twist();
    } else if (phase === 'defuse') {
      this.temper = 1;
      this.left = DEFUSE_FOR;
      this.idle = 0;
      this.manPose = 'yell';
      this.speak('bill', '...UH. HEY, MAN.', 1.2);
    } else if (phase === 'truce') {
      this.shakeHands();
    } else if (phase === 'erased') {
      this.erased();
    }
  }

  // ---- inside --------------------------------------------------------------------------------------

  /** The trucker, over the CB: the next thing he has to say. */
  private overTheAir(): void {
    const [his] = RADIO[this.exchange];
    this.bubbles = this.bubbles.filter((b) => (b.who === 'bill' ? (b.box.destroy(), false) : true));
    this.say('radio', his, 2.2);
    this.static(0.25);
    this.hearing = 1.6;
    this.cue(this.t + 1.4, () => {
      this.waiting = 2.6;
      if (this.talkPlate) {
        applyArt(this.talkPlate.plate, 'fight_btn');
        this.talkPlate.plate.setScale(this.talkPlate.plate.scaleX * 0.9, this.talkPlate.plate.scaleY);
      }
    });
  }

  /** Bill keys the microphone and says his piece back. */
  private answer(): void {
    if (this.waiting < 0) return;
    this.waiting = -1;
    if (this.talkPlate) applyArt(this.talkPlate.plate, 'fight_btn_sad');
    const [, mine] = RADIO[this.exchange];
    this.rogerBeep(0);
    this.keyed = 1.3;
    this.speak('bill', mine, 1.6, this.exchange === RADIO.length - 1);
    this.exchange++;
    this.cue(this.t + 1.5, () => {
      this.rogerBeep(0.0);
      if (this.exchange < RADIO.length) this.overTheAir();
      else {
        this.static(0.6);
        this.host.word('trucker_kssh', (this.radio?.x ?? 200) + 30, (this.radio?.y ?? 300) - 90);
        this.cue(this.t + 0.7, () => this.enter('storm'));
      }
    });
  }

  /** Bill puts the microphone down: it hangs off the desk by its cord. */
  private dropMic(): void {
    if (!this.radio || !this.cord) return;
    const s = this.scene;
    this.mic = this.keep(img(s, this.radio.x + 82, this.radio.y + 20, 'trucker_mic').setDepth(7.2));
    s.tweens.add({ targets: this.mic, rotation: { from: 0.7, to: -0.5 }, duration: 520, yoyo: true, repeat: 2, ease: 'Sine.inOut',
      onComplete: () => this.mic?.setRotation(0) });
  }

  /** Face to face, louder and louder, until it can only go one way. */
  private outside(): void {
    const s = this.scene;
    this.hush();
    this.manPose = 'point';
    this.pose = 'point';
    this.look = 'yell';
    this.volumeBar?.clear();
    const big = img(s, this.cx, 230, 'word_trucker_outside').setDepth(98).setRotation(-0.05);
    const full = big.scale * Math.min(1, (view.W - 50) / ART.word_trucker_outside.w);
    big.setScale(full * 2.4).setAlpha(0);
    s.tweens.add({ targets: big, scale: full, alpha: 1, duration: 150, ease: 'Cubic.in', onComplete: () => { s.cameras.main.shake(200, 0.012); sound.boom(); } });
    this.cue(this.t + 1.9, () => s.tweens.add({ targets: big, x: view.W + 500, duration: 220, ease: 'Quad.in', onComplete: () => big.destroy() }));
    this.cue(this.t + 2.0, () => this.enter('vs'));
  }

  // ---- the VS screen -----------------------------------------------------------------------------

  private versus(): void {
    const s = this.scene, tw = s.tweens, W = view.W, cx = this.cx;
    this.hush();
    const parts: Thing[] = [];
    const dark = s.add.rectangle(cx, H / 2, MAX_W * 2, H * 2, 0x120c1c).setDepth(97).setAlpha(0);
    parts.push(dark);
    tw.add({ targets: dark, alpha: 1, duration: 160 });
    const side = (from: number, colour: number, key: string, name: string, x: number) => {
      const g = s.add.graphics().setDepth(98);
      g.fillStyle(colour, 1);
      const k = from < 0 ? 1 : -1;
      g.fillPoints([new Phaser.Math.Vector2(cx - k * (W / 2 + 60), 90), new Phaser.Math.Vector2(cx + k * 40, 90), new Phaser.Math.Vector2(cx - k * 10, 470), new Phaser.Math.Vector2(cx - k * (W / 2 + 60), 470)], true);
      const face = img(s, x, 270, key).setDepth(98.5);
      const who = label(s, x, 440, name, 34, '#f6c430').setDepth(98.6);
      for (const o of [g, face, who]) {
        const ox = o === g ? 0 : (o as Image).x;
        (o as Image).x = ox + from * 700;
        tw.add({ targets: o, x: ox, duration: 260, ease: 'Cubic.out' });
        parts.push(o);
      }
    };
    side(-1, 0xb8322c, 'trucker_closeup_mad', 'BILL', cx - W * 0.26);
    side(1, 0x2b5cad, 'trucker_mug', 'ANGRY TRUCKER', cx + W * 0.26);
    sound.whoosh();
    this.cue(0.3, () => {
      const vs = label(s, cx, 260, 'VS', 110, '#f6c430').setDepth(99).setScale(3).setAlpha(0);
      parts.push(vs);
      tw.add({ targets: vs, scale: 1, alpha: 1, duration: 150, ease: 'Cubic.in', onComplete: () => { s.cameras.main.shake(220, 0.014); sound.boom(); } });
      parts.push(label(s, cx, 500, 'THE LOADING DOCK', 22, '#fbf6ea').setDepth(99));
    });
    // behind it, the yard is made ready
    this.cue(0.5, () => this.layYard());
    this.cue(2.7, () => {
      tw.add({ targets: parts, alpha: 0, duration: 260, onComplete: () => parts.forEach((p) => p.destroy()) });
    });
    this.cue(2.9, () => this.enter('warmup'));
  }

  // ---- outside: the warm-up, and the speech ------------------------------------------------------

  private warmUp(i: number): void {
    if (this.holding > 0.15) return;
    this.pose = WARMUP_POSES[i];
    this.holding = 0.55;
    this.look = ['angry', 'smug', 'yell', 'smug'][i];
    this.pumped = Math.min(10, this.pumped + 1);
    this.squash(i);
    if (i === 0) {
      this.crack();
      this.host.word('trucker_crack', this.bx + 60, FLOOR_OUT - 250);
    } else if (i === 2) {
      sound.whoosh();
    } else if (i === 3) {
      this.cheering = Math.max(this.cheering, 1.2);
      if (Math.random() < 0.5) this.host.word('trucker_yeah', this.fans[Math.floor(Math.random() * 3)].x, DOCK_TOP - 150);
    }
    if (i === 1) this.roll = 0;
    this.cheering = Math.max(this.cheering, 0.6);
    if (this.pumped === 6) this.speak('bill', "LET'S DO THIS.", 1.0);
  }

  // ---- the moment ------------------------------------------------------------------------------

  /** The record stops. Bill hears what he has just heard, the numbers are looked at again,
   *  and the fight goes out of him. */
  private twist(): void {
    const s = this.scene, tw = s.tweens, W = view.W, cx = this.cx;
    this.scratch();
    sound.dim(0);
    this.host.word('trucker_scratch', cx, 200, true);
    this.cheering = 0;
    this.pose = 'shock';
    this.look = 'shocked';
    this.holding = 0;
    for (const p of this.plates) tw.add({ targets: [p.plate, p.text], alpha: 0, duration: 200 });
    this.cue(0.15, () => this.deflate());

    // close up on his face, the way the screen stops for a special move
    this.cue(0.45, () => {
      const dark = s.add.rectangle(cx, H / 2, MAX_W * 2, H * 2, 0x120c1c).setDepth(95).setAlpha(0);
      const lines = img(s, cx, 260, 'speed_lines').setDepth(95.5).setAlpha(0);
      lines.setScale(lines.scale * 2);
      const face = img(s, cx, 268, 'trucker_closeup_shock').setDepth(96).setAlpha(0);
      const full = face.scale;
      face.setScale(full * 0.4);
      const thought = written(s, cx + 190, 150, '...INTO THE WHAT?', 26, '#fbf6ea').setDepth(96.5).setRotation(0.05).setAlpha(0);
      tw.add({ targets: [dark], alpha: 0.86, duration: 90 });
      tw.add({ targets: lines, alpha: 0.85, rotation: 0.8, duration: 1700 });
      tw.add({ targets: face, scale: full, alpha: 1, duration: 140, ease: 'Back.out', onComplete: () => s.cameras.main.shake(140, 0.01) });
      this.cue(this.t + 0.55, () => tw.add({ targets: thought, alpha: 1, duration: 120 }));
      this.cue(this.t + 1.75, () => {
        tw.add({ targets: [dark, lines, face, thought], alpha: 0, duration: 200, onComplete: () => [dark, lines, face, thought].forEach((o) => o.destroy()) });
        this.pose = 'cover';
        this.look = 'worried';
      });
    });
    this.cue(2.6, () => this.taleOfTheTape());
    this.cue(9.6, () => {
      // and so: a new plan
      const big = img(s, cx, 220, 'word_trucker_newplan').setDepth(98).setRotation(-0.06);
      const full = big.scale * Math.min(1, (W - 50) / ART.word_trucker_newplan.w);
      big.setScale(full * 2.2).setAlpha(0);
      tw.add({ targets: big, scale: full, alpha: 1, duration: 140, ease: 'Cubic.in', onComplete: () => { s.cameras.main.shake(160, 0.01); sound.boom(); } });
      const what = label(s, cx, 300, 'CALM HIM DOWN!', 40, '#fbf6ea').setDepth(98).setAlpha(0);
      tw.add({ targets: what, alpha: 1, duration: 200, delay: 250 });
      // (gone by itself: the calming down has started by then, and that clears what was waiting to happen)
      tw.add({ targets: [big, what], alpha: 0, y: '-=40', duration: 220, delay: 1700, onComplete: () => { big.destroy(); what.destroy(); } });
      this.beg();
      sound.dim(0.45);
    });
    this.cue(11.2, () => this.enter('defuse'));
  }

  /** What each of them has going for him, by stars: Bill has the size and the strength.
   *  The other man has the motivation, and it does not fit on the card. */
  private taleOfTheTape(): void {
    const s = this.scene, tw = s.tweens, cx = this.cx;
    const card = s.add.container(cx, 262).setDepth(97);
    const w = Math.min(640, view.W - 50), h = 250;
    const g = s.add.graphics();
    g.fillStyle(INK_COLOUR, 1);
    g.fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 12);
    g.fillStyle(PAPER_COLOUR, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
    g.fillStyle(0xe8dcc0, 1);
    g.fillRect(-w / 2 + 10, -h / 2 + 52, w - 20, 2);
    card.add(g);
    const tape = img(s, 0, -h / 2 - 6, 'tape_l').setRotation(-0.02);
    const title = written(s, 0, -h / 2 - 6, 'TALE OF THE TAPE', 22).setRotation(-0.02);
    tape.setScale(tape.scale * Math.max(0.5, (title.width + 50) / ART.tape_l.w), tape.scale);
    card.add([tape, title]);
    const colA = -w / 2 + 170, colB = colA + 5 * 26 + 56, rows = [-30, 24, 78];
    card.add(written(s, colA + 52, -h / 2 + 34, 'BILL', 22));
    card.add(written(s, colB + 52, -h / 2 + 34, 'TRUCKER', 22));
    ['SIZE', 'STRENGTH', 'MOTIVATION'].forEach((r, i) => card.add(written(s, -w / 2 + 80, rows[i], r, 20)));
    const rule = s.add.graphics();
    rule.fillStyle(0xe8dcc0, 1);
    rule.fillRect(colB - 30, -h / 2 + 18, 2, h - 30);
    card.add(rule);
    card.y = H + 200;
    tw.add({ targets: card, y: 262, duration: 260, ease: 'Back.out' });

    let at = 0.4;
    const starAt = (x: number, y: number) => {
      const st = img(s, x, y, 'star').setScale(0);
      card.add(st);
      tw.add({ targets: st, scale: 1 / TEX, duration: 110, ease: 'Back.out' });
      sound.tick();
      return st;
    };
    const row = (count: number, col: number, y: number, each: number) => {
      for (let i = 0; i < count; i++, at += each) {
        const x = col + i * 26;
        this.cue(this.t + at, () => starAt(x, y));
      }
    };
    row(5, colA, rows[0], 0.08);
    row(2, colB, rows[0], 0.12);
    at += 0.25;
    row(4, colA, rows[1], 0.08);
    row(2, colB, rows[1], 0.12);
    at += 0.3;
    let mine: Image | undefined;
    this.cue(this.t + at, () => { mine = starAt(colA, rows[2]); });
    at += 0.35;
    // ...and his do not stop
    for (let i = 0; i < 16; i++, at += Math.max(0.05, 0.16 - i * 0.012)) {
      const x = colB + i * 26, n = i;
      this.cue(this.t + at, () => {
        starAt(x, rows[2]);
        if (n > 6) { card.x = cx + (Math.random() - 0.5) * 8; card.y = 262 + (Math.random() - 0.5) * 6; }
        if (n === 9 && mine) {
          // Bill's one star gives up, and falls off the card
          const was = mine;
          tw.add({ targets: was, y: was.y + 300, rotation: 2, duration: 700, ease: 'Quad.in' });
          sound.wahwah(0.7);
        }
      });
    }
    this.cue(this.t + at + 0.2, () => { card.setPosition(cx, 262); });
    const caption = at + 0.5;
    this.cue(this.t + caption, () => {
      const strip = img(s, cx, 430, 'tape_l').setDepth(98).setRotation(0.015);
      const words = written(s, cx, 430, 'CLEARLY, HE WAS MUCH MORE MOTIVATED.', 22).setDepth(98.5).setRotation(0.015);
      strip.setScale(strip.scale * Math.max(0.6, (words.width + 60) / ART.tape_l.w), strip.scale);
      this.cue(this.t + 2.2, () => tw.add({ targets: [strip, words, card], alpha: 0, duration: 250, onComplete: () => { strip.destroy(); words.destroy(); card.destroy(); } }));
    });
  }

  /** The buttons turn over: no more getting ready. */
  private beg(): void {
    this.pleading = true;
    this.plates.forEach((p, i) => {
      applyArt(p.plate, i === 3 ? 'fight_btn' : 'fight_btn_sad');
      p.plate.setScale((p.plate.scaleX * Math.min(230, (view.W - 70) / 4)) / 260, p.plate.scaleY);
      p.text.setText(PLEAS[i]).setFontSize(PLEAS[i].length > 14 ? 15 : 18);
      this.scene.tweens.add({ targets: [p.plate, p.text], alpha: 1, duration: 200, delay: i * 90 });
    });
    this.pumpText?.setVisible(false);
    this.pumpG?.clear();
    this.nameR?.setText('HIS TEMPER');
  }

  // ---- calming him down -----------------------------------------------------------------------

  private plead(i: number): void {
    if (this.holding > 0.1) return;
    const s = this.scene;
    this.holding = 0.5;
    this.idle = 0;
    this.squash(i);
    if (i === 0 || i === 1) {
      const again = this.last === i;
      const lines = i === 0 ? SORRY : NICE, back = i === 0 ? SORRY_BACK : NICE_BACK;
      this.pose = i === 0 ? 'sorry' : 'shake';
      this.look = i === 0 ? 'worried' : 'smile';
      this.speak('bill', lines[this.said[i] % lines.length], 1.3);
      const takes = (i === 0 ? SORRY_TAKES : NICE_TAKES) * (again ? 0.5 : 1);
      this.temper = Math.max(0, this.temper - takes);
      const n = this.said[i]++;
      this.answered++;
      this.cue(this.t + 0.7, () => {
        if (this.phase !== 'defuse') return;
        this.say('man', again ? 'YOU SAID THAT.' : back[n % back.length], 1.2);
        if (!again && this.temper < 0.55) this.host.word('trucker_hmph', this.mx + 40, FLOOR_OUT - 300);
      });
      sound.tock();
      this.mx = Math.min(this.mx + 12, this.cx + APART);
    } else if (i === 2) {
      this.pose = 'shake';
      this.look = 'smile';
      if (this.temper <= SHAKES_BELOW) {
        this.speak('bill', 'NO HARD FEELINGS?', 1.3);
        this.enter('truce');
      } else {
        this.speak('bill', 'SHAKE ON IT?', 0.9);
        this.cue(this.t + 0.35, () => {
          if (this.phase !== 'defuse') return;
          sound.noise({ dur: 0.08, vol: 1.2, filter: 'highpass', f0: 2400 });
          this.host.word('trucker_slap', this.bx + 120, FLOOR_OUT - 200);
          this.say('man', this.temper > 0.6 ? "DON'T YOU TOUCH ME!" : 'NOT YET, BUDDY.', 1.2);
          this.temper = Math.min(1, this.temper + 0.1);
          this.left -= SLAP_COST;
          this.look = 'ouch';
        });
      }
    } else {
      // the old habit: the worst thing he could do
      this.pose = 'stance';
      this.look = 'angry';
      this.speak('bill', 'COME ON THEN!', 1.0);
      this.temper = Math.min(1, this.temper + 0.4);
      this.left -= DUKES_COST;
      this.mx = Math.max(this.bx + CLOSEST, this.mx - 40);
      this.manPose = 'knuckles';
      this.crack();
      s.cameras.main.shake(140, 0.008);
      this.cue(this.t + 0.5, () => {
        if (this.phase !== 'defuse') return;
        this.say('man', this.said[1] + this.said[0] > 0 ? "OH, NOW YOU WANT SOME?!" : 'OH, YOU WANT SOME?!', 1.3, true);
        this.host.word('trucker_ooh', 160, DOCK_TOP - 130);
        this.ooh();
      });
    }
    this.last = i;
  }

  private defuse(dt: number): void {
    this.temper = Math.min(1, this.temper + CREEPS * dt);
    this.left -= dt * (TICK_CALM + this.temper);
    this.idle += dt;
    // where he is: closer, the less time there is
    const want = this.bx + CLOSEST + (APART * 2 - CLOSEST) * Phaser.Math.Clamp(this.left / DEFUSE_FOR, 0, 1);
    if (want < this.mx) {
      const before = this.mx;
      this.mx = Math.max(want, this.mx - 40 * dt);
      if (Math.floor(before / 22) !== Math.floor(this.mx / 22)) { sound.stomp(); this.stomp = 1; }
    }
    if (this.holding <= 0) {
      this.manPose = this.temper > 0.7 ? 'yell' : this.temper > 0.42 ? 'knuckles' : 'folded';
      this.pose = this.temper > 0.6 ? 'cover' : 'sorry';
      this.look = this.temper > 0.6 ? 'worried' : 'guilty';
    }
    if (this.idle > 3) {
      this.idle = 0;
      this.say('man', ['WELL?!', "I'M WAITING!", 'I MEANT EVERY WORD.'][Math.floor(Math.random() * 3)], 1.1);
    }
    // the handshake button lights up when he is ready for it
    const ready = this.temper <= SHAKES_BELOW, p = this.plates[2];
    if (p) {
      const key = ready ? 'fight_btn' : 'fight_btn_sad';
      if (p.plate.texture.key !== key) {
        applyArt(p.plate, key);
        p.plate.setScale((p.plate.scaleX * Math.min(230, (view.W - 70) / 4)) / 260, p.plate.scaleY);
      }
      p.text.setScale(ready ? 1 + Math.sin(this.t * 9) * 0.06 : 1);
    }
    this.clock?.setText(`${Math.max(0, Math.ceil(this.left))}`).setColor(this.left < 5 ? '#ff7a5c' : '#f6c430');
    if (this.left <= 0) this.enter('erased');
  }

  /** He will shake on it. */
  private shakeHands(): void {
    const s = this.scene, tw = s.tweens, cx = this.cx;
    this.hush();
    this.cue(0.25, () => this.say('man', '...ALRIGHT.', 1.0));
    this.cue(0.9, () => {
      this.manPose = 'shake';
      this.pose = 'shake';
      this.look = 'smile';
      const meet = this.handOf('bill').x - (this.handOf('man').x - this.mx);
      tw.add({ targets: this, mx: meet, duration: 420, ease: 'Quad.out' });
    });
    this.cue(1.45, () => {
      sound.bonk(true);
      // (over on the side that is free once they have met, clear of both their faces)
      const big = img(s, cx + 230, 200, 'word_trucker_truce').setDepth(98).setRotation(-0.04);
      const full = big.scale * Math.min(1, (view.W - 50) / ART.word_trucker_truce.w);
      big.setScale(full * 2).setAlpha(0);
      tw.add({ targets: big, scale: full, alpha: 1, duration: 140, ease: 'Cubic.in', onComplete: () => s.cameras.main.shake(140, 0.008) });
      this.cue(this.t + 1.8, () => tw.add({ targets: big, alpha: 0, duration: 250, onComplete: () => big.destroy() }));
      sound.aww();
      this.cheering = 3;
      this.temper = 0;
      this.look = 'laugh';
    });
    this.cue(2.4, () => this.say('man', 'NO HARD FEELINGS.', 1.4));
    this.cue(3.5, () => {
      const strip = img(s, cx, 420, 'tape_l').setDepth(98).setRotation(-0.015);
      const words = written(s, cx, 420, 'BILL APOLOGIZED, AND THEY SHOOK HANDS.', 22).setDepth(98.5).setRotation(-0.015);
      strip.setScale(strip.scale * Math.max(0.6, (words.width + 60) / ART.tape_l.w), strip.scale);
    });
    this.cue(6.2, () => {
      this.phase = 'done';
      sound.dim(1);
      this.host.finish(true);
    });
  }

  /** He gets to Bill. What happens next is not on the tape. */
  private erased(): void {
    const s = this.scene, W = view.W, cx = this.cx;
    this.hush();
    this.manPose = 'lunge';
    this.pose = 'cover';
    this.look = 'shocked';
    this.say('man', "THAT'S IT!", 0.6, true);
    s.tweens.add({ targets: this, mx: this.bx + 90, duration: 380, ease: 'Quad.in' });
    this.cue(0.42, () => {
      this.hush();
      sound.dim(0);
      // the colour bars, and the tone
      const g = s.add.graphics().setDepth(99);
      const bars = [0xc0c0c0, 0xc0c000, 0x00c0c0, 0x00c000, 0xc000c0, 0xc00000, 0x0000c0];
      const each = (W + BLEED * 2) / bars.length;
      bars.forEach((c, i) => { g.fillStyle(c, 1); g.fillRect(-BLEED + i * each, -BLEED, each + 1, H * 0.72 + BLEED); });
      const low = [0x0000c0, 0x131313, 0xc000c0, 0x131313, 0x00c0c0, 0x131313, 0xc0c0c0];
      low.forEach((c, i) => { g.fillStyle(c, 1); g.fillRect(-BLEED + i * each, H * 0.72, each + 1, H * 0.08); });
      g.fillStyle(0x101018, 1);
      g.fillRect(-BLEED, H * 0.8, W + BLEED * 2, H * 0.2 + BLEED);
      const plate = s.add.graphics().setDepth(99.2);
      plate.fillStyle(0x101018, 0.92);
      plate.fillRoundedRect(cx - 230, 168, 460, 84, 10);
      label(s, cx, 210, 'PLEASE STAND BY', 50, '#fbf6ea').setDepth(99.5);
      sound.tone({ type: 'sine', f0: 1000, dur: 3.2, vol: 0.16, attack: 0.01 });
      s.cameras.main.shake(120, 0.01);
    });
    this.cue(1.5, () => {
      written(s, cx, 488, '(the rest of this tape has been erased)', 22, '#fbf6ea').setDepth(99.5);
    });
    this.cue(4.0, () => {
      this.phase = 'done';
      sound.dim(1);
      this.host.finish(false);
    });
  }

  // ---- what they say ---------------------------------------------------------------------------

  /** Bill says something: his mouth goes while he does. */
  private speak(who: 'bill', text: string, secs: number, shout = false): void {
    this.talking = Math.min(secs, 0.25 + text.length * 0.045);
    this.say(who, text, secs, shout);
  }

  /** Where a speaker's mouth is just now, and the top of their head. */
  private mouthOf(who: Who): { mouth: Point; top: number; out: number } {
    if (who === 'radio') {
      const r = this.radio;
      const a = ART.trucker_radio, x = r?.x ?? 200, y = r?.y ?? 300;
      return { mouth: { x: x - a.w * 0.27, y: y - a.h * 0.55 }, top: y - a.h - 54, out: 1 };
    }
    if (who === 'bill') {
      const r = this.billHead.rotation, ux = Math.sin(r), uy = -Math.cos(r);
      return { mouth: { x: this.billHead.x + ux * 22, y: this.billHead.y + uy * 22 }, top: this.billHead.y - BILL_HEAD - 6, out: -1 };
    }
    const c = this.chin('man', this.manPose);
    const x = this.mx + this.lean + c.x, y = this.floor + c.y;
    return { mouth: { x: x - 10, y: y - c.tall * 0.25 }, top: y - c.tall, out: 1 };
  }

  private get floor(): number {
    return this.outdoors ? FLOOR_OUT : FLOOR_IN;
  }

  /** Somebody says something, on a scrap of paper above or beside their head (a shout is
   *  jagged and shakes; the radio's comes in a zig-zag), where it covers least of anything
   *  else being said and neither face. */
  private say(who: Who, text: string, secs: number, shout = false): void {
    const s = this.scene;
    this.bubbles = this.bubbles.filter((b) => (b.who === who ? (b.box.destroy(), false) : true));
    const words = written(s, 0, 0, wrap(text, shout ? 18 : 22), shout ? 25 : 19).setLineSpacing(-4);
    const w = words.width + (shout ? 64 : 28), h = words.height + (shout ? 38 : 14);
    const me = this.mouthOf(who);
    const others = this.bubbles.map((b) => boxAt(b.box.x, b.box.y, b.w + 10, b.h + 10));
    const faces = (['bill', 'man'] as const).filter((p) => p !== 'man' || this.man.visible).map((p) => {
      const m = this.mouthOf(p);
      return boxAt(m.mouth.x, m.mouth.y - 18, 70, 84);
    });
    const above = me.top - h / 2 - 8;
    const spots: Point[] = [0, 0.3, -0.3, 0.6, -0.6].map((k) => ({ x: me.mouth.x + k * me.out * w, y: above }));
    spots.push({ x: me.mouth.x + me.out * (w / 2 + 50), y: me.top + 20 }, { x: me.mouth.x - me.out * (w / 2 + 50), y: me.top + 20 }, { x: me.mouth.x, y: above - h - 10 });
    let best = spots[0], least = Infinity;
    spots.forEach((p, i) => {
      const at = this.keepIn(p.x, p.y, w, h), box = boxAt(at.x, at.y, w, h);
      let cost = i * 30 + (Math.abs(at.x - p.x) + Math.abs(at.y - p.y)) * 1.5;
      for (const o of others) cost += shared(box, o) * 3;
      for (const f of faces) cost += shared(box, f) * 2;
      if (cost < least) { least = cost; best = at; }
    });
    const g = s.add.graphics();
    const box = s.add.container(best.x, best.y, [g, words]).setDepth(94);
    const b: Bubble = { who, box, g, w, h, dx: best.x - me.mouth.x, dy: best.y - me.mouth.y, left: secs, style: who === 'radio' ? 'radio' : shout ? 'shout' : 'plain' };
    this.bubbles.push(b);
    this.settle(b);
    box.setScale(0.55);
    s.tweens.add({ targets: box, scale: 1, duration: 120, ease: 'Back.out' });
  }

  /** Put a bubble by its speaker, wherever they have got to, and point it at their mouth. A shout shakes. */
  private settle(b: Bubble): void {
    const me = this.mouthOf(b.who), at = this.keepIn(me.mouth.x + b.dx, me.mouth.y + b.dy, b.w, b.h);
    const jolt = b.style === 'shout' ? 3 : 0;
    b.box.setPosition(at.x + (Math.random() - 0.5) * jolt, at.y + (Math.random() - 0.5) * jolt);
    this.drawBubble(b.g, b.w, b.h, { x: me.mouth.x - at.x, y: me.mouth.y - at.y }, b.style);
  }

  private keepIn(x: number, y: number, w: number, h: number): Point {
    const foot = this.plates.length && this.plates[0].plate.alpha > 0.5 ? SAY_BOTTOM : H - 14;
    const top = this.outdoors ? SAY_TOP : SAY_TOP_IN;
    return { x: Phaser.Math.Clamp(x, w / 2 + 10, view.W - w / 2 - 10), y: Phaser.Math.Clamp(y, top + h / 2, foot - h / 2) };
  }

  /** The paper, with its tail pointing at whoever said it. */
  private drawBubble(g: Phaser.GameObjects.Graphics, w: number, h: number, to: Point, style: Style): void {
    const a = w / 2 - 3, c = h / 2 - 3;
    const ex = Math.abs(to.x) - a, ey = Math.abs(to.y) - c;
    let tail: number[][] | undefined;
    if (ex > 6 || ey > 6) {
      const down = ey >= ex * 0.6, inset = style === 'shout' ? 12 : 0;
      const bx = down ? Phaser.Math.Clamp(to.x, -a + 20, a - 20) : Math.sign(to.x) * (a - inset);
      const by = down ? Math.sign(to.y) * (c - inset) : Phaser.Math.Clamp(to.y, -c + 14, c - 14);
      const far = Math.hypot(to.x - bx, to.y - by) || 1, ux = (to.x - bx) / far, uy = (to.y - by) / far;
      const long = Phaser.Math.Clamp(far - 18, style === 'radio' ? 40 : 10 + inset, 64 + inset);
      const ax = down ? 1 : 0, ay = down ? 0 : 1;
      tail = [
        [bx - ax * 12, by - ay * 12, bx + ax * 12, by + ay * 12, bx + ux * (long + 5), by + uy * (long + 5)],
        [bx - ax * 8.5, by - ay * 8.5, bx + ax * 8.5, by + ay * 8.5, bx + ux * long, by + uy * long],
      ];
      if (style === 'radio') {
        // a zig-zag, the way a radio signal is drawn
        const nx = -uy, ny = ux, zig = (k: number, side: number) => [bx + ux * long * k + nx * side * 9, by + uy * long * k + ny * side * 9];
        const pts = [[bx - ax * 10, by - ay * 10], zig(0.35, 1), zig(0.3, -1), zig(0.7, 0.8), zig(0.65, -1.2), [bx + ux * long, by + uy * long], zig(0.5, -0.2), zig(0.55, 1.4), zig(0.2, 0.4), [bx + ax * 10, by + ay * 10]];
        tail = [pts.flat()];
      }
    }
    const sheet = (grow: number) => {
      if (style !== 'shout') {
        g.fillRoundedRect(-a - grow, -c - grow, (a + grow) * 2, (c + grow) * 2, 13 + grow);
        return;
      }
      const pts: Phaser.Math.Vector2[] = [], n = 28;
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2, k = i % 2 ? 1 : 0.8, cx = Math.cos(th), sy = Math.sin(th);
        pts.push(new Phaser.Math.Vector2(Math.sign(cx) * Math.abs(cx) ** 0.55 * (a + grow) * k, Math.sign(sy) * Math.abs(sy) ** 0.55 * (c + grow) * k));
      }
      g.fillPoints(pts, true);
    };
    const paper = style === 'radio' ? RADIO_COLOUR : PAPER_COLOUR;
    g.clear();
    if (style === 'radio' && tail) {
      g.lineStyle(9, INK_COLOUR, 1);
      g.strokePoints(this.vec(tail[0]), false);
      g.lineStyle(4, paper, 1);
      g.strokePoints(this.vec(tail[0]), false);
    }
    g.fillStyle(INK_COLOUR, 1);
    sheet(3);
    if (tail && style !== 'radio') g.fillTriangle(tail[0][0], tail[0][1], tail[0][2], tail[0][3], tail[0][4], tail[0][5]);
    g.fillStyle(paper, 1);
    sheet(0);
    if (tail && style !== 'radio') g.fillTriangle(tail[1][0], tail[1][1], tail[1][2], tail[1][3], tail[1][4], tail[1][5]);
  }

  private vec(flat: number[]): Phaser.Math.Vector2[] {
    const out: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < flat.length; i += 2) out.push(new Phaser.Math.Vector2(flat[i], flat[i + 1]));
    return out;
  }

  private hush(): void {
    for (const b of this.bubbles) b.box.destroy();
    this.bubbles = [];
  }

  private fling(key: string, x: number, y: number, n: number, speed: number): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
      const im = img(this.scene, x + (Math.random() - 0.5) * 30, y, key).setDepth(60).setRotation(a);
      this.bits.push({ im, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.3, spin: (Math.random() - 0.5) * 8, life: 1.1 });
    }
  }

  // ---- sounds of its own -------------------------------------------------------------------

  /** The CB: a hiss and a crackle. */
  private static(secs: number): void {
    sound.noise({ dur: secs, vol: 0.4, filter: 'highpass', f0: 2200, f1: 3000 });
    sound.noise({ dur: secs * 0.7, vol: 0.55, f0: 900, f1: 1800, q: 3, at: 0.03 });
  }

  /** The two little notes a CB makes when somebody lets go of the button. */
  private rogerBeep(at: number): void {
    sound.tone({ type: 'square', f0: 1250, dur: 0.07, vol: 0.09, at });
    sound.tone({ type: 'square', f0: 940, dur: 0.09, vol: 0.09, at: at + 0.075 });
  }

  /** Knuckles. */
  private crack(): void {
    for (let i = 0; i < 3; i++) sound.noise({ dur: 0.035, vol: 1.0, filter: 'highpass', f0: 1800, at: i * 0.07 });
  }

  /** The needle comes off the record. */
  private scratch(): void {
    sound.noise({ dur: 0.14, vol: 1.6, f0: 400, f1: 3200, q: 1.4 });
    sound.noise({ dur: 0.22, vol: 1.4, f0: 3000, f1: 300, q: 1.4, at: 0.13 });
    sound.tone({ type: 'sawtooth', f0: 180, f1: 900, dur: 0.12, vol: 0.28 });
    sound.tone({ type: 'sawtooth', f0: 900, f1: 120, dur: 0.22, vol: 0.28, at: 0.13 });
  }

  /** The fight going out of somebody, like the air out of a balloon. */
  private deflate(): void {
    sound.tone({ type: 'sawtooth', f0: 520, f1: 70, dur: 1.3, vol: 0.18, vibrato: { rate: 22, depth: 40 } });
    sound.noise({ dur: 1.1, vol: 0.27, f0: 1400, f1: 300, q: 1.5 });
    this.scene.tweens.add({ targets: this, pumped: 0, duration: 1200, ease: 'Quad.in' });
  }

  /** A crowd going "ooooh". */
  private ooh(): void {
    for (const f of [196, 247, 262, 294, 330, 392]) {
      const late = Math.random() * 0.08;
      sound.tone({ type: 'triangle', f0: f * 0.9, f1: f * 1.12, dur: 0.35, vol: 0.11, attack: 0.08, at: late });
      sound.tone({ type: 'triangle', f0: f * 1.12, f1: f * 0.82, dur: 0.9, vol: 0.11, attack: 0.05, at: late + 0.3, vibrato: { rate: 5, depth: 4 } });
    }
  }

  /** A crowd cheering. */
  private roar(): void {
    sound.noise({ dur: 0.7, vol: 0.22, f0: 900, f1: 1300, q: 0.8 });
  }

  // ---- what the player can do ------------------------------------------------------------------

  press(at: Point): void {
    const which = this.plates.findIndex((p) => Math.abs(at.x - p.x) < Math.min(230, (view.W - 70) / 4) / 2 + 5 && at.y > 468);
    if (this.phase === 'radio') this.answer();
    else if (this.phase === 'shout') this.yell();
    else if (this.phase === 'warmup') this.warmUp(which >= 0 ? which : Math.floor(Math.random() * 4));
    else if (this.phase === 'defuse' && which >= 0) this.plead(which);
  }

  private yell(): void {
    this.yells++;
    this.volume = Math.min(1, this.volume + 0.075);
    this.look = this.yells % 2 ? 'yell' : 'angry';
    this.talking = 0.3;
    if (this.yells % 3 === 1) this.say('bill', CURSES[this.yells % CURSES.length], 0.7, true);
    sound.tone({ type: 'sawtooth', f0: 160 + Math.random() * 60, f1: 120, dur: 0.12, vol: 0.11 });
  }

  private squash(i: number): void {
    const p = this.plates[i]?.plate;
    if (!p) return;
    const y = p.scaleY;
    this.scene.tweens.add({ targets: p, scaleY: y * 0.86, duration: 60, yoyo: true });
  }

  // ---- every frame ----------------------------------------------------------------------------

  update(dt: number): void {
    if (this.phase === 'done') return;
    this.t += dt;
    this.talking -= dt;
    this.holding -= dt;
    this.keyed -= dt;
    this.hearing -= dt;
    this.cheering -= dt;
    this.stomp = Math.max(0, this.stomp - dt * 5);
    while (this.cues.length && this.cues[0].at <= this.t) this.cues.shift()!.run();

    if (this.phase === 'radio') {
      if (this.waiting >= 0) {
        this.waiting -= dt;
        if (this.talkPlate) this.talkPlate.text.setScale(1 + Math.sin(this.t * 10) * 0.06);
        if (this.waiting < 0) { this.waiting = 0; this.answer(); }
      } else this.talkPlate?.text.setScale(1);
    } else if (this.phase === 'storm' && this.tiny) {
      // past the window, on his way to the door
      const go = Phaser.Math.Clamp((this.t - 0.4) / 2.1, 0, 1), g = this.glass;
      const x = g.x0 + 14 + go * (g.x1 - g.x0 - 28);
      this.tiny.setPosition(x, g.foot - Math.abs(Math.sin(this.t * 9)) * 3).setAlpha(Math.min(1, (1 - Math.abs(go - 0.5) * 2) * 4));
    } else if (this.phase === 'burst') {
      // in through the door, and straight up to him
      const go = Phaser.Math.Clamp(this.t / 0.9, 0, 1);
      this.mx = view.W - 110 + (this.bx + 280 - (view.W - 110)) * (1 - (1 - go) * (1 - go));
      if (go < 1 && Math.floor(this.t * 5) !== Math.floor((this.t - dt) * 5)) { sound.stomp(); this.stomp = 1; }
      if (go >= 1 && this.manPose === 'storm') this.manPose = 'point';
    } else if (this.phase === 'shout') {
      this.volume = Math.max(-1, this.volume - dt * 0.32);
      this.yellIn -= dt;
      if (this.yellIn <= 0) {
        this.yellIn = 0.55;
        this.say('man', CURSES[Math.floor(Math.random() * CURSES.length)], 0.6, true);
        this.manPose = this.manPose === 'point' ? 'yell' : 'point';
      }
      this.lean = this.volume * 16;
      this.drawVolume();
    } else if (this.phase === 'warmup') {
      if (this.holding <= 0 && WARMUP_POSES.includes(this.pose)) { this.pose = 'stance'; this.look = 'angry'; }
    } else if (this.phase === 'defuse') {
      this.defuse(dt);
    }
    if (this.pose === 'neck') this.roll += dt * 9;
    this.bounce = this.pose === 'stance' && (this.phase === 'warmup') ? Math.abs(Math.sin(this.t * 6)) * 6 : 0;

    // the crowd
    for (const f of this.fans) {
      const hop = this.cheering > 0 ? Math.abs(Math.sin(this.t * 9 + f.phase)) * 9 : this.phase === 'warmup' && this.t < 10 ? Math.abs(Math.sin(this.t * 3 + f.phase)) * 3 : 0;
      f.im.setY(f.y - hop).setRotation(this.cheering > 0 ? Math.sin(this.t * 7 + f.phase) * 0.06 : 0);
    }
    if (this.cheering > 0 && Math.floor(this.t * 2.5) !== Math.floor((this.t - dt) * 2.5)) this.roar();

    for (const b of this.bits) {
      b.life -= dt;
      b.vy += 500 * dt;
      b.im.setPosition(b.im.x + b.vx * dt, b.im.y + b.vy * dt).setRotation(b.im.rotation + b.spin * dt).setAlpha(Math.min(1, b.life * 3));
      if (b.life <= 0) b.im.destroy();
    }
    this.bits = this.bits.filter((b) => b.life > 0);
    for (const b of this.bubbles) {
      b.left -= dt;
      if (b.left <= 0) b.box.destroy();
      else if (b.who !== 'radio') this.settle(b);
    }
    this.bubbles = this.bubbles.filter((b) => b.left > 0);
    this.place();
    this.drawRadio();
    if (this.barL) this.drawBars();
  }

  /** The tug of war between the two of them, face to face. */
  private drawVolume(): void {
    const g = this.volumeBar;
    if (!g) return;
    const w = 300, x = this.cx - w / 2, y = 128, mid = this.cx + (this.volume * w) / 2;
    g.clear();
    g.fillStyle(INK_COLOUR, 1);
    g.fillRoundedRect(x - 5, y - 5, w + 10, 26, 7);
    g.fillStyle(0x2b5cad, 1);
    g.fillRect(x, y, mid - x, 16);
    g.fillStyle(0xcc302a, 1);
    g.fillRect(mid, y, x + w - mid, 16);
    g.fillStyle(PAPER_COLOUR, 1);
    g.fillRect(mid - 3, y - 4, 6, 24);
  }

  /** The light on the radio, and the curly cord to the microphone. */
  private drawRadio(): void {
    const r = this.radio, light = this.radioLight, cord = this.cord;
    if (!r || !light || !cord) return;
    light.clear();
    const on = this.keyed > 0 ? 0xff3b2a : this.hearing > 0 && Math.random() > 0.3 ? 0x7cff5a : 0x3a3030;
    light.fillStyle(on, 1);
    light.fillCircle(r.x + ART.trucker_radio.w * 0.36, r.y - ART.trucker_radio.h * 0.76, 3.5);
    cord.clear();
    const from = { x: r.x + 56, y: r.y - 18 };
    let to: Point;
    if (this.pose === 'mic') {
      const hnd = this.handOf('bill');
      to = { x: hnd.x + 2, y: hnd.y + 2 };
    } else if (this.mic) {
      to = { x: this.mic.x, y: this.mic.y };
    } else return;
    const sag = Math.max(40, Math.abs(to.x - from.x) * 0.35);
    const ctrl = { x: (from.x + to.x) / 2, y: Math.max(from.y, to.y) + sag };
    cord.lineStyle(2.4, 0x1d1b22, 1);
    cord.beginPath();
    const n = 90, turns = 16;
    for (let i = 0; i <= n; i++) {
      const k = i / n, a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
      const x = a * from.x + b * ctrl.x + c * to.x, y = a * from.y + b * ctrl.y + c * to.y;
      const dx = 2 * (1 - k) * (ctrl.x - from.x) + 2 * k * (to.x - ctrl.x), dy = 2 * (1 - k) * (ctrl.y - from.y) + 2 * k * (to.y - ctrl.y);
      const len = Math.hypot(dx, dy) || 1, wob = Math.sin(k * Math.PI * 2 * turns) * 4 * Math.min(1, k * 8, (1 - k) * 8);
      const px = x - (dy / len) * wob, py = y + (dx / len) * wob;
      if (i === 0) cord.moveTo(px, py); else cord.lineTo(px, py);
    }
    cord.strokePath();
  }

  /** The two health bars, the clock, and how pumped up Bill is. */
  private drawBars(): void {
    const len = this.cx - 46 - 24, h = 16;
    const bar = (g: Phaser.GameObjects.Graphics, frac: number, colour: number, fromRight: boolean) => {
      g.clear();
      g.fillStyle(INK_COLOUR, 1);
      g.fillRoundedRect(-len / 2 - 4, -h / 2 - 4, len + 8, h + 8, 6);
      g.fillStyle(PAPER_COLOUR, 1);
      g.fillRoundedRect(-len / 2 - 1, -h / 2 - 1, len + 2, h + 2, 4);
      g.fillStyle(0x45343a, 1);
      g.fillRect(-len / 2, -h / 2, len, h);
      g.fillStyle(colour, 1);
      g.fillRect(fromRight ? -len / 2 + len * (1 - frac) : -len / 2, -h / 2, len * frac, h);
    };
    if (this.barL) bar(this.barL, 1, 0x59c36a, false);
    if (this.barR) bar(this.barR, this.pleading ? this.temper : 1, this.pleading ? 0xe0432f : 0xf6c430, true);
    const g = this.pumpG;
    if (g && !this.pleading) {
      g.clear();
      const x0 = 172, y = 86;
      for (let i = 0; i < 10; i++) {
        g.fillStyle(INK_COLOUR, 1);
        g.fillRect(x0 + i * 15 - 1, y - 7, 13, 14);
        g.fillStyle(i < this.pumped ? 0x9fe870 : 0x45343a, 1);
        g.fillRect(x0 + i * 15 + 1, y - 5, 9, 10);
      }
    }
  }

  /** Where the chin is in a pose, from the spot the figure stands on, facing the way they face. */
  private chin(who: 'bill' | 'man', pose: string): { x: number; y: number; tilt: number; tall: number } {
    const key = who === 'bill' ? `trucker_bill_${pose}` : `trucker_man_${pose}`;
    const photo = this.isPhoto(key) ? TRUCKER_BODIES[key] : undefined;
    // (written as he faces: Bill to the right, the trucker to the left)
    const turn = who === 'man' ? -1 : 1;
    if (photo) return { x: photo.chin[0], y: photo.chin[1], tilt: photo.tilt, tall: photo.tall ?? BILL_HEAD };
    const p: Pose = (who === 'bill' ? BILL : TRUCKER)[pose];
    return { x: p.chin[0] * turn, y: p.chin[1], tilt: p.tilt, tall: 74 };
  }

  /** Where somebody's working hand is on the page (Bill's right, the trucker's out in front of him). */
  private handOf(who: 'bill' | 'man'): Point {
    const pose = who === 'bill' ? this.pose : this.manPose;
    const key = who === 'bill' ? `trucker_bill_${pose}` : `trucker_man_${pose}`;
    const photo = this.isPhoto(key) ? TRUCKER_BODIES[key]?.hand : undefined;
    const at = photo ?? (who === 'bill' ? BILL : TRUCKER)[pose].hands[1];
    // (the paper trucker is drawn turned round; his photos face left as they are)
    const x = who === 'bill' ? at[0] : photo ? at[0] : -at[0];
    return { x: (who === 'bill' ? this.bx : this.mx) + x, y: this.floor + at[1] };
  }

  /** Put the two of them where they are, and Bill's head on Bill. */
  private place(): void {
    const floor = this.floor;
    const key = `trucker_bill_${this.pose}`;
    if (this.bill.texture.key !== key) applyArt(this.bill, key);
    const by = floor - this.bounce;
    this.bill.setPosition(this.bx, by);
    const c = this.chin('bill', this.pose);
    const tilt = c.tilt + (this.pose === 'neck' ? Math.sin(this.roll) * 0.42 : 0);
    // his mouth goes while he is speaking
    const look = this.talking > 0 && (this.look === 'yell' || this.look === 'angry' || this.look === 'talking' || this.look === 'smug' || this.look === 'worried' || this.look === 'smile' || this.look === 'guilty')
      ? (Math.floor(this.t * 9) % 2 ? (this.look === 'angry' || this.look === 'yell' ? 'yell' : 'talking') : this.look) : this.look;
    if (this.billHead.getData('look') !== look) {
      setLook(this.billHead, 'bill', look);
      this.billHead.setData('look', look);
    }
    this.billHead.setPosition(this.bx + c.x, by + c.y).setRotation(tilt);

    const mkey = `trucker_man_${this.manPose}`;
    if (this.man.texture.key !== mkey) applyArt(this.man, mkey);
    const hop = this.stomp * -6;
    this.man.setPosition(this.mx + this.lean, floor + hop);
  }

  timeUp(): boolean {
    return false;
  }

  bot(dt: number): void {
    this.botIn -= dt;
    if (this.botIn > 0) return;
    const good = this.host.auto !== 'clumsy';
    if (this.phase === 'radio') {
      this.botIn = good ? 0.15 : 0.4;
      // the careful one answers back straight away; the careless one lets the radio wait
      if (this.waiting >= 0 && (good || this.waiting < 1.2)) this.press({ x: this.cx, y: 502 });
    } else if (this.phase === 'shout') {
      this.botIn = good ? 0.11 : 0.3;
      this.press({ x: this.cx, y: 300 });
    } else if (this.phase === 'warmup') {
      this.botIn = good ? 0.62 : 1.1;
      const p = this.plates[Math.floor(Math.random() * 4)];
      this.press({ x: p.x, y: 502 });
    } else if (this.phase === 'defuse') {
      // the careful one says sorry, says something nice, says sorry, and offers his hand;
      // the careless one does what he came out here to do
      const plan = good ? [0, 1, 0, 2, 1, 0, 2] : [3, 2, 3, 3, 3];
      this.botIn = good ? 1.15 : 0.9;
      const i = plan[Math.min(this.botStep++, plan.length - 1)];
      this.press({ x: this.plates[i].x, y: 502 });
    } else {
      this.botIn = 0.2;
    }
  }
}
