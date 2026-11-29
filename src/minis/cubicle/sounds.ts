import { sound } from '../../audio/sound';

/** What "Cubicle prison" sounds like: all of it made up out of notes and hisses
 *  (sound.tone, sound.noise), in this folder, but for a few of the game's own that are
 *  borrowed as they are (the boing, the whoosh, the bonk, the boom, the win). How loud
 *  each came out is in the README (tools/test/listen.cjs: they are reached as
 *  `window.__cubicle`). */
export const SOUNDS = {
  /** The lights: the hum they never stop making (quiet: it is under everything). */
  hum(seconds = 2.4): void {
    sound.tone({ type: 'sawtooth', f0: 120, dur: seconds, vol: 0.05, attack: 0.3 });
    sound.tone({ type: 'square', f0: 240, dur: seconds, vol: 0.02, attack: 0.3 });
  },

  /** ...and the buzz and tick of one of them flickering. */
  flicker(): void {
    sound.tone({ type: 'square', f0: 120, f1: 118, dur: 0.18, vol: 0.16 });
    sound.noise({ dur: 0.05, vol: 0.75, filter: 'highpass', f0: 3000 });
    sound.noise({ dur: 0.04, vol: 0.6, filter: 'highpass', f0: 2600, at: 0.11 });
  },

  /** Out of his chair (the game's own boing). */
  boing(): void {
    sound.boing(1.1);
  },

  /** Off to somewhere else, fast. */
  zip(): void {
    sound.noise({ dur: 0.2, vol: 0.9, filter: 'bandpass', f0: 700, f1: 3400, q: 1.6 });
  },

  /** Branson, diving at nothing. */
  whiff(): void {
    sound.whoosh();
    sound.tone({ type: 'sine', f0: 140, f1: 50, dur: 0.16, vol: 0.6, at: 0.28 });
  },

  /** ...and at him. */
  tackle(): void {
    sound.tone({ type: 'sine', f0: 170, f1: 48, dur: 0.24, vol: 0.62 });
    sound.noise({ dur: 0.16, vol: 0.8, filter: 'lowpass', f0: 1500, f1: 200 });
  },

  /** A shove, in the dust cloud: a thump and a slap. */
  scuffle(): void {
    const f = 120 + Math.random() * 80;
    sound.tone({ type: 'sine', f0: f, f1: 50, dur: 0.12, vol: 0.6 });
    sound.noise({ dur: 0.05, vol: 1.3, filter: 'highpass', f0: 1600 + Math.random() * 1200, at: 0.02 });
  },

  /** Into the chair: a thump, and its spring. */
  thud(): void {
    sound.tone({ type: 'sine', f0: 130, f1: 44, dur: 0.24, vol: 0.62 });
    sound.tone({ type: 'square', f0: 700, f1: 1200, dur: 0.12, vol: 0.12, at: 0.1 });
    sound.tone({ type: 'square', f0: 1200, f1: 800, dur: 0.12, vol: 0.1, at: 0.22 });
  },

  /** A turn of chain. */
  clink(): void {
    for (const [f, at] of [[2600, 0], [3900, 0.01], [2300, 0.07], [3500, 0.08]]) sound.tone({ type: 'sine', f0: f, dur: 0.16, vol: 0.36, at });
    sound.noise({ dur: 0.05, vol: 0.8, filter: 'highpass', f0: 4000 });
  },

  /** The padlock. */
  click(): void {
    sound.tone({ type: 'square', f0: 1900, dur: 0.03, vol: 0.3 });
    sound.noise({ dur: 0.04, vol: 1.0, filter: 'highpass', f0: 2500 });
    sound.tone({ type: 'square', f0: 1300, dur: 0.04, vol: 0.3, at: 0.09 });
    sound.noise({ dur: 0.05, vol: 1.0, filter: 'highpass', f0: 2000, at: 0.09 });
  },

  /** The rubber band, pulled further (`k`, from 0 to 1): a creak that goes up as it stretches. */
  creak(k: number): void {
    sound.tone({ type: 'triangle', f0: 180 + k * 260, f1: 200 + k * 280, dur: 0.07, vol: 0.55 });
  },

  /** ...and let go. */
  twang(): void {
    sound.tone({ type: 'triangle', f0: 320, f1: 90, dur: 0.3, vol: 0.55, vibrato: { rate: 30, depth: 30 } });
    sound.tone({ type: 'sawtooth', f0: 640, f1: 160, dur: 0.12, vol: 0.18 });
  },

  /** Down the hatch. */
  gulp(): void {
    sound.tone({ type: 'sine', f0: 340, f1: 120, dur: 0.18, vol: 0.7 });
    sound.tone({ type: 'sine', f0: 220, f1: 80, dur: 0.22, vol: 0.6, at: 0.16 });
  },

  /** A pill off his face, or the floor. */
  plink(): void {
    sound.tone({ type: 'triangle', f0: 1900, f1: 2500, dur: 0.07, vol: 0.75 });
    sound.tone({ type: 'triangle', f0: 1500, dur: 0.05, vol: 0.45, at: 0.09 });
  },

  /** One floor further up (or, coming down, `down`): an elevator's bell. */
  ding(floor: number, down = false): void {
    const f = (down ? 1046 : 1175) * (1 + floor * 0.015);
    sound.tone({ type: 'sine', f0: f, dur: 0.9, vol: 0.32, attack: 0.004 });
    sound.tone({ type: 'sine', f0: f * 2.01, dur: 0.35, vol: 0.08, attack: 0.004 });
  },

  /** Dan, letting off steam. */
  steam(): void {
    sound.noise({ dur: 0.6, vol: 0.3, filter: 'highpass', f0: 2800, f1: 4400 });
  },

  /** Typing, very fast: `n` keys. */
  typing(n = 10): void {
    for (let i = 0; i < n; i++) sound.noise({ dur: 0.025, vol: 1.9, filter: 'bandpass', f0: 2600 + Math.random() * 1400, q: 1.5, at: i * (0.035 + Math.random() * 0.02) });
  },

  /** Christian, talking a mile a minute: a run of quick blips. */
  chatter(): void {
    const n = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const f = 260 + Math.random() * 240;
      sound.tone({ type: 'triangle', f0: f, f1: f * (0.8 + Math.random() * 0.5), dur: 0.06, vol: 0.5, at: i * 0.07 });
    }
  },

  /** A fly. */
  fly(seconds = 1.5): void {
    sound.tone({ type: 'sawtooth', f0: 210, f1: 240, dur: seconds, vol: 0.07, attack: 0.1, vibrato: { rate: 9, depth: 30 } });
  },

  /** Dan, all the way up. */
  blow(): void {
    sound.boom();
    sound.noise({ dur: 1.0, vol: 0.6, filter: 'highpass', f0: 2400, f1: 5000, at: 0.1 });
  },
};

// (for tools/test/listen.cjs: how loud each of these comes out is in the README)
(window as unknown as { __cubicle: typeof SOUNDS }).__cubicle = SOUNDS;
