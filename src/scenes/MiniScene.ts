import Phaser from 'phaser';
import { DEPTH, H, MAX_W, ONLY_MINI, view } from '../config';
import { cutText, fillPaper, glued, makePaperArt, tapePath } from '../art/paper';
import { ART, applyArt, circle, img, rr } from '../art/sticker';
import { sound } from '../audio/sound';
import { TapeResult, loadTapes, saveTape } from '../data/progress';
import { Mini, MiniHost } from '../minis/Mini';
import { ROSTER } from '../minis/roster';
import { label, written } from '../ui/text';

type Image = Phaser.GameObjects.Image;

const BAR_W = 250;
/** What plays under the games that have no music of their own, and on the shelf. */
const MUSIC = 'minis';
/** One tape on the shelf, as drawn before it is sized to fit: the cassette, and the label on it. */
const TAPE_W = 184;
const TAPE_H = 118;
const LABEL = { y: 41 - TAPE_H / 2, w: 148, h: 56 };
/** The paper marks for how a game went, on its tape. */
const MARK: Record<TapeResult, string> = { win: 'mini_mark_win', lose: 'mini_mark_lose', ko: 'mini_mark_ko' };

/** What a game's tape says, and whether it can be won: read once, from the game itself. */
const LABELS = new Map<string, { title: string; scored: boolean }>();

/** Home Movies: the family's old video tapes, every quick game on a shelf of its own.
 *  Tap a tape and it plays: what to do, against the clock, and stamped a hit or a
 *  miss. Then it is back to the shelf, where each tape keeps a mark for how it went.
 *
 *  A page made to show one game (or `&mini=` on the address) goes straight into that
 *  game, and ends on a card that offers it again. */
export class MiniScene extends Phaser.Scene {
  private state: 'menu' | 'snow' | 'card' | 'play' | 'stamp' | 'over' = 'menu';
  /** Seconds left in this state (for 'play', seconds left on the clock). */
  private t = 0;
  private mini?: Mini;
  private miniId = '';
  /** Which game this is kept to, if it is kept to one (-1: the whole shelf). */
  private single = -1;
  /** How each game went: the best of this device's tries, and this visit's. */
  private results: Record<string, TapeResult> = {};
  /** Games played this visit, how many of them counted (one that cannot be won does not), and how many were cleared. */
  private played = 0;
  private counted = 0;
  private score = 0;
  /** The tapes on the shelf, where they are and how big. */
  private tapes: { i: number; x: number; y: number; k: number; box: Phaser.GameObjects.Container }[] = [];
  private levelsAt = { x: 0, y: 0 };
  /** The tag that goes back to the shelf in the middle of a game. */
  private backAt = { x: 52, y: 26 };
  private backTag: (Image | Phaser.GameObjects.Text)[] = [];
  private auto: '' | 'good' | 'clumsy' = '';
  /** For the self-play test: the next tape the bot takes off the shelf, and whether it has had them all. */
  private botNext = 0;
  private done = false;
  private picking = false;
  private canRestart = false;
  private host!: MiniHost;

  /** Everything the scene itself owns; whatever else is on the page belongs to the game being played, or the shelf. */
  private keep = new Set<Phaser.GameObjects.GameObject>();
  private bar!: Phaser.GameObjects.Graphics;
  private mute!: Image;
  private snow!: Phaser.GameObjects.TileSprite;
  private card: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('minis');
  }

  create(data?: { shelf?: boolean }): void {
    const q = new URLSearchParams(location.search);
    const auto = q.get('auto');
    this.auto = auto === null ? '' : auto === 'clumsy' ? 'clumsy' : 'good';
    // (a page built to show one game plays that one, unless the address says otherwise)
    const only = data?.shelf ? '' : q.get('mini') ?? ONLY_MINI;
    this.single = only ? ROSTER.findIndex((g) => g.id === only) : -1;
    // a bot's results are its own: it starts from a clean shelf, and nothing it does is kept
    this.results = this.auto ? {} : loadTapes();
    this.played = this.counted = this.score = 0;
    this.botNext = 0;
    this.done = false;
    this.picking = false;
    this.mini = undefined;
    this.miniId = '';
    this.canRestart = false;
    this.card = [];
    this.tapes = [];
    this.tweens.timeScale = 1;
    this.cameras.main.setZoom(view.RES).centerOn(view.W / 2, H / 2);
    const onResize = () => {
      this.cameras.main.setZoom(view.RES).centerOn(view.W / 2, H / 2);
      // the shelf is laid out for the width of the page: lay it out again
      if (this.state === 'menu' && !this.picking) this.shelf(true);
    };
    this.scale.on('resize', onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off('resize', onResize));
    this.makeArt();

    // what stays on the page throughout: the clock, the sound button, the way back, and the snow between channels
    const d = DEPTH.hud;
    this.bar = this.add.graphics().setDepth(d);
    this.mute = img(this, view.W - 28, 28, sound.muted ? 'snd_off' : 'snd_on').setDepth(d);
    this.backTag = [img(this, this.backAt.x, this.backAt.y, 'tape_s').setDepth(d).setRotation(0.02), written(this, this.backAt.x, this.backAt.y, 'BACK', 14).setDepth(d + 1).setRotation(0.02)];
    this.snow = this.add.tileSprite(view.W / 2, H / 2, MAX_W + 96, H + 96, 'tv_snow').setDepth(DEPTH.overlay + 5).setAlpha(0);
    this.keep = new Set(this.children.list);

    this.host = {
      scene: this,
      auto: this.auto,
      speed: 1,
      finish: (won) => this.finish(won),
      word: (word, x, y, big) => this.word(word, x, y, big),
    };

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      sound.unlock();
      const at = this.cameras.main.getWorldPoint(p.x, p.y);
      if (Math.hypot(at.x - (view.W - 28), at.y - 28) < 30) {
        sound.setMuted(!sound.muted);
        applyArt(this.mute, sound.muted ? 'snd_off' : 'snd_on');
      } else if (this.state === 'menu') {
        const tape = this.tapes.find((s) => {
          // (the tape is turned a little: undo that before asking whether the finger is on it)
          const v = new Phaser.Math.Vector2(at.x - s.x, at.y - s.y).rotate(-s.box.rotation);
          return Math.abs(v.x) < (TAPE_W / 2) * s.k && Math.abs(v.y) < (TAPE_H / 2) * s.k;
        });
        if (tape) this.pick(tape.i);
        else if (!ONLY_MINI && Math.abs(at.x - this.levelsAt.x) < 80 && Math.abs(at.y - this.levelsAt.y) < 22) this.scene.start('levels');
      } else if (this.state !== 'over' && this.single < 0 && Math.abs(at.x - this.backAt.x) < 44 && Math.abs(at.y - this.backAt.y) < 20) {
        this.back();
      } else if (this.state === 'play') {
        this.mini?.press(at);
      } else if (this.state === 'over' && this.canRestart) {
        // again, or (where there is a shelf to go to) every tape
        if (at.x > view.W / 2 && !ONLY_MINI) this.scene.restart({ shelf: true });
        else this.scene.restart();
      }
    });
    const up = (p: Phaser.Input.Pointer) => {
      if (this.state === 'play') this.mini?.release(this.cameras.main.getWorldPoint(p.x, p.y));
    };
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);
    const space = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    space?.on('down', () => { if (this.state === 'play') this.mini?.press({ x: view.W / 2, y: H / 2 }); });
    space?.on('up', () => { if (this.state === 'play') this.mini?.release({ x: view.W / 2, y: H / 2 }); });

    sound.loadMusic(MUSIC);
    (window as unknown as { __rn: unknown }).__rn = this;
    if (this.single >= 0) this.play(this.single);
    else this.shelf(true);
  }

  /** Which game is on (or was last on), for the self-play tests. */
  get playing(): string {
    return this.miniId;
  }

  /** The games in the order of the shelf, for the self-play tests. */
  get order(): string[] {
    return ROSTER.map((g) => g.id);
  }

  // ---- the shelf -----------------------------------------------------------------------

  private makeArt(): void {
    if (this.textures.exists('minis_tape')) return;
    // a video cassette, face on, with a blank label to write the game on
    makePaperArt(this, 'minis_tape', TAPE_W, TAPE_H, (c) => {
      rr(c, 0, 0, TAPE_W, TAPE_H, 7);
      fillPaper(c, 'black');
      glued(c, () => { c.beginPath(); c.rect(12, 8, TAPE_W - 24, 60); fillPaper(c, 'white'); });
      c.beginPath();
      c.rect(12, 8, TAPE_W - 24, 6);
      fillPaper(c, 'red');
      rr(c, 44, 76, TAPE_W - 88, 32, 5);
      fillPaper(c, 'grey');
      for (const x of [68, TAPE_W - 68]) {
        circle(c, x, 92, 11);
        fillPaper(c, 'white');
        circle(c, x, 92, 4.5);
        fillPaper(c, 'black');
      }
    }, { border: 2.5 });
    makePaperArt(this, 'minis_header', 330, 60, (c) => {
      tapePath(c, 0, 0, 330, 60);
      fillPaper(c, 'red');
      cutText(c, 'HOME MOVIES', 165, 32, 42, 'yellow');
    }, { border: 3 });
  }

  /** What every game's tape says, and whether it can be won: asked of each game once. */
  private readLabels(): void {
    for (const entry of ROSTER) {
      if (LABELS.has(entry.id)) continue;
      const game = entry.make(this.host);
      LABELS.set(entry.id, { title: game.title, scored: game.scored });
    }
  }

  /** Every tape, on the shelf, sized to fit the page; the one just played gets its mark stamped on. */
  private shelf(fresh: boolean): void {
    this.readLabels();
    this.sweep();
    this.state = 'menu';
    this.mini = undefined;
    this.picking = false;
    this.bar.clear();
    this.backTag.forEach((o) => o.setVisible(false));
    this.t = this.auto ? 0.6 : 0;
    const W = view.W;
    this.cameras.main.setZoom(view.RES).centerOn(W / 2, H / 2);
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x1b1820, 1);
    g.fillRect(-48, -48, MAX_W + 96, H + 96);
    img(this, W / 2, 44, 'minis_header').setRotation(-0.02).setDepth(2);

    // as many to a row as makes them biggest, and the last row in the middle
    const n = ROSTER.length, top = 84, areaW = W - 40, areaH = H - 58 - top;
    let fit = { k: 0, cols: 1, rows: 1 };
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const k = Math.min(1.15, (areaW / cols - 18) / TAPE_W, (areaH / rows - 16) / TAPE_H);
      if (k > fit.k) fit = { k, cols, rows };
    }
    const { k, cols, rows } = fit;
    this.tapes = [];
    ROSTER.forEach((entry, i) => {
      const row = Math.floor(i / cols), col = i % cols;
      const inRow = Math.min(cols, n - row * cols);
      const x = W / 2 + (col - (inRow - 1) / 2) * (areaW / cols);
      const y = top + (row + 0.5) * (areaH / rows);
      const tape = img(this, 0, 0, 'minis_tape');
      tape.setScale(tape.scale * k);
      // the name of it, written on the label in marker: as big as fits in two lines
      const words = LABELS.get(entry.id)!.title;
      let size = 19;
      const title = written(this, 0, LABEL.y * k, words, size * k).setWordWrapWidth(LABEL.w * k);
      while (size > 11 && (title.height > (LABEL.h + 12) * k || title.width > (LABEL.w + 12) * k)) title.setFontSize((size -= 1) * k);
      const box = this.add.container(x, y, [tape, title]).setDepth(5).setRotation(((i * 7) % 5 - 2) * 0.012);
      const result = this.results[entry.id];
      if (result) {
        const mark = img(this, (TAPE_W / 2 - 14) * k, (14 - TAPE_H / 2) * k, MARK[result]);
        const full = mark.scale * 1.15 * Math.max(0.8, k);
        mark.setScale(full);
        box.add(mark);
        // the game just played gets its mark stamped on, there and then
        if (!fresh && entry.id === this.miniId) {
          mark.setScale(full * 2).setAlpha(0);
          this.tweens.add({ targets: mark, scale: full, alpha: 1, duration: 180, delay: 260, ease: 'Quad.in' });
        }
      }
      this.tapes.push({ i, x, y, k, box });
    });

    // along the bottom: the way back to the levels, what to do, and how many are cleared
    const y = H - 28;
    if (!ONLY_MINI) {
      this.levelsAt = { x: 96, y };
      const tape = img(this, this.levelsAt.x, y, 'tape_m').setDepth(6).setRotation(-0.02);
      tape.setScale(tape.scale * 0.95, tape.scale * 1.1);
      written(this, this.levelsAt.x, y, 'LEVELS', 20).setDepth(7).setRotation(-0.02);
    }
    written(this, W / 2, y, 'Pick a tape', 22, '#fbf6ea').setDepth(6);
    const scored = ROSTER.filter((e) => LABELS.get(e.id)!.scored);
    const cleared = scored.filter((e) => this.results[e.id] === 'win').length;
    const count = img(this, W - 130, y, 'tape_m').setDepth(6).setRotation(0.02);
    count.setScale(count.scale * 1.1, count.scale * 1.1);
    written(this, W - 130, y, `CLEARED ${cleared} OF ${scored.length}`, 17).setDepth(7).setRotation(0.02);

    // changing over from a game: a flicker of snow
    if (!fresh) {
      this.snow.setAlpha(1);
      sound.flick(true);
      this.tweens.add({ targets: this.snow, alpha: 0.1, duration: 300 });
    } else {
      this.snow.setAlpha(0.1);
    }
    sound.startMusic(MUSIC);
  }

  /** A tape is taken off the shelf: it lifts, and then it plays. */
  private pick(i: number): void {
    if (this.state !== 'menu' || this.picking) return;
    this.picking = true;
    sound.tock();
    const tape = this.tapes.find((s) => s.i === i);
    if (tape) {
      tape.box.setDepth(8);
      this.tweens.add({ targets: tape.box, scale: 1.12, duration: 110, yoyo: true, ease: 'Quad.out' });
    }
    this.time.delayedCall(240, () => this.play(i));
  }

  // ---- one game ------------------------------------------------------------------------

  /** Clear away whatever the last game (or the shelf) left on the page. */
  private sweep(): void {
    this.tweens.killAll();
    this.time.removeAllEvents();
    sound.stopBreath();
    sound.stopPower();
    for (const o of [...this.children.list]) if (!this.keep.has(o)) o.destroy();
    this.card = [];
    this.cameras.main.setZoom(view.RES).centerOn(view.W / 2, H / 2);
    this.cameras.main.resetFX();
  }

  /** Change the channel: snow, then the game with its instructions over it. */
  private play(i: number): void {
    this.sweep();
    const entry = ROSTER[i];
    this.miniId = entry.id;
    this.picking = false;
    this.mini = entry.make(this.host);
    LABELS.set(entry.id, { title: this.mini.title, scored: this.mini.scored });
    this.mini.build();
    // its own music if it has some (and the file is there), the usual otherwise
    if (this.mini.music) sound.startMusic(this.mini.music, MUSIC);
    else sound.startMusic(MUSIC);

    // what it is, on a strip of tape, and what to do, in big letters
    const veil = this.add.rectangle(view.W / 2, H / 2, MAX_W * 2, H * 2, 0x14121a, 0.5).setDepth(DEPTH.overlay);
    const tape = img(this, view.W / 2, 170, 'tape_l').setDepth(DEPTH.overlay + 1).setRotation(-0.015);
    const title = written(this, view.W / 2, 170, this.mini.title, 22).setDepth(DEPTH.overlay + 2).setRotation(-0.015);
    tape.setScale(tape.scale * Math.max(0.5, (title.width + 40) / ART.tape_l.w), tape.scale);
    let size = 58;
    const prompt = label(this, view.W / 2, 262, this.mini.prompt, size, '#f6c430').setDepth(DEPTH.overlay + 2);
    while (prompt.width > view.W - 60 && size > 26) prompt.setFontSize(size -= 4);
    this.card = [veil, tape, title, prompt];
    this.snow.setAlpha(1);
    sound.flick(true);
    this.state = 'snow';
    this.t = 0.3;
    this.backTag.forEach((o) => o.setVisible(this.single < 0));
    this.bar.setVisible(this.mini.timed);
    this.drawBar(1);
  }

  /** Back to the shelf in the middle of a game: it is not counted. */
  private back(): void {
    if (this.state === 'menu' || this.state === 'over') return;
    sound.tock();
    this.shelf(false);
  }

  private startPlay(): void {
    for (const o of this.card) o.destroy();
    this.card = [];
    this.state = 'play';
    this.t = this.mini!.seconds;
  }

  /** The game is over, one way or the other: stamp it, and keep how it went. */
  private finish(won: boolean): void {
    if (this.state !== 'play') return;
    this.state = 'stamp';
    this.t = 1.05;
    this.played++;
    const scored = this.mini!.scored;
    const result: TapeResult = !scored ? 'ko' : won ? 'win' : 'lose';
    if (scored) this.counted++;
    if (this.results[this.miniId] !== 'win') this.results[this.miniId] = result;
    if (!this.auto) saveTape(this.miniId, result);
    if (won) {
      this.score++;
      sound.cash();
    } else {
      sound.clang();
      this.cameras.main.shake(160, 0.006);
    }
    // a game that was never going to be won has said so itself: no stamp on top of that
    if (!scored) return;
    const stamp = img(this, view.W / 2, 230, won ? 'stamp_win' : 'stamp_lose').setDepth(DEPTH.overlay + 3).setRotation(-0.08);
    const full = stamp.scale;
    stamp.setScale(full * 1.8).setAlpha(0);
    this.tweens.add({ targets: stamp, scale: full, alpha: 1, duration: 140, ease: 'Quad.in' });
  }

  private word(word: string, x: number, y: number, big = false): void {
    const im = img(this, x, y, `word_${word}`).setDepth(DEPTH.fx + 8).setRotation((Math.random() - 0.5) * 0.3);
    const full = im.scale;
    im.setScale(full * 0.3).setAlpha(0);
    this.tweens.add({ targets: im, scale: full, alpha: 1, duration: 110, ease: 'Back.out' });
    this.tweens.add({ targets: im, y: y - 36, alpha: 0, duration: 320, delay: big ? 800 : 460, onComplete: () => im.destroy() });
  }

  private drawBar(frac: number): void {
    // at the top, a little right of the middle, out of the way of whatever the game has put top left
    const g = this.bar, x = view.W / 2 + 92, y = 10;
    g.clear();
    g.fillStyle(0x18100a, 0.3);
    g.fillRoundedRect(x + 2, y + 3, BAR_W, 14, 5);
    g.fillStyle(0xf9f4e4, 1);
    g.fillRoundedRect(x, y, BAR_W, 14, 5);
    g.fillStyle(0x242022, 1);
    g.fillRoundedRect(x + 3, y + 3, BAR_W - 6, 8, 3);
    if (frac > 0.005) {
      g.fillStyle(frac < 0.25 ? 0xcc302a : 0xf6c430, 1);
      g.fillRoundedRect(x + 3, y + 3, (BAR_W - 6) * Math.min(1, frac), 8, 3);
    }
  }

  // ---- the end of a page that shows one game -------------------------------------------

  /** The one game has been played: the tape ends, and says how it went. */
  private theEnd(): void {
    this.sweep();
    this.state = 'over';
    this.mini = undefined;
    sound.stopMusic();
    const result = this.results[this.miniId];
    if (result === 'win') sound.win();
    else sound.lose();
    this.bar.clear();
    this.backTag.forEach((o) => o.setVisible(false));
    const W = view.W, d = DEPTH.overlay + 2, px = W / 2, py = H / 2 + 8, pw = 500, ph = 300;
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x1b1820, 1);
    g.fillRect(-48, -48, MAX_W + 96, H + 96);
    this.snow.setAlpha(0.16);
    makePaperArt(this, 'mini_results', pw, ph, (c) => {
      c.beginPath();
      c.rect(0, 0, pw, ph);
      fillPaper(c, 'cream');
      cutText(c, result === 'win' ? "THAT'S A WRAP!" : 'END OF TAPE', pw / 2, 56, 50, 'red');
    }, { border: 0 });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.textures.remove('mini_results'));
    img(this, px, py, 'mini_results').setDepth(d - 1).setRotation(-0.01);
    const title = LABELS.get(this.miniId)?.title ?? '';
    const said = result === 'win' ? 'cleared' : result === 'lose' ? 'missed' : result === 'ko' ? 'lost, as always' : 'not played';
    written(this, px - 190, py + 2, title.charAt(0) + title.slice(1).toLowerCase(), 22).setOrigin(0, 0.5).setDepth(d);
    written(this, px + 190, py + 2, said, 22, '#b8372a').setOrigin(1, 0.5).setDepth(d);
    const note = (x: number, text: string) => {
      const t = written(this, 0, 0, text, 20);
      const tape = img(this, 0, 0, 'tape_m');
      tape.setScale(tape.scale * 1.05, tape.scale * 1.1);
      return this.add.container(x, py + 112, [tape, t]).setDepth(d + 1).setAlpha(0);
    };
    const notes = ONLY_MINI ? [note(px, 'PLAY AGAIN')] : [note(px - 118, 'PLAY AGAIN'), note(px + 118, 'ALL TAPES')];
    this.time.delayedCall(900, () => {
      this.canRestart = true;
      notes.forEach((n) => n.setAlpha(1));
    });
  }

  // ---- main loop -----------------------------------------------------------------------

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.snow.tilePositionX = Math.random() * 256;
    this.snow.tilePositionY = Math.random() * 256;
    if (this.state === 'over') return;

    if (this.state === 'menu') {
      // a bot takes the tapes off the shelf in order, and stops when it has had them all
      if (!this.auto || this.done || this.picking) return;
      this.t -= dt;
      if (this.t > 0) return;
      if (this.botNext >= ROSTER.length) this.done = true;
      else this.pick(this.botNext++);
      return;
    }

    if (this.state === 'play') {
      const g = dt * this.host.speed;
      this.mini!.update(g);
      if (this.auto && this.state === 'play') this.mini!.bot(g);
      if (this.state !== 'play' || !this.mini!.timed) return;
      this.t -= g;
      this.drawBar(this.t / this.mini!.seconds);
      if (this.t <= 0) this.finish(this.mini!.timeUp());
      return;
    }

    this.t -= dt;
    if (this.state === 'snow') {
      this.snow.setAlpha(Math.max(0, this.t / 0.3));
      if (this.t <= 0) {
        this.snow.setAlpha(0);
        this.state = 'card';
        this.t = this.auto ? 0.5 : 1.9;
      }
    } else if (this.state === 'card' && this.t <= 0) {
      this.startPlay();
    } else if (this.state === 'stamp' && this.t <= 0) {
      if (this.single >= 0) this.theEnd();
      else this.shelf(false);
    }
  }
}
