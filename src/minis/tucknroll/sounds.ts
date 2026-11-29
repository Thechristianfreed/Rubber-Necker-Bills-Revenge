import { sound } from '../../audio/sound';

/** What "Tuck 'n Roll" sounds like: all of it made up out of notes and hisses (sound.tone,
 *  sound.noise), in this folder. How loud each came out is in the README
 *  (tools/test/listen.cjs: they are reached as `window.__tucknroll`). */
export const SOUNDS = {
  /** The Suburban, idling as it pulls up. */
  idle(seconds = 1): void {
    sound.tone({ type: 'sawtooth', f0: 58, f1: 52, dur: seconds, vol: 0.34, attack: 0.05, vibrato: { rate: 16, depth: 6 } });
  },

  /** Tires spinning on the spot, smoking: the peel-out. */
  screech(seconds = 1.1): void {
    sound.noise({ dur: seconds, vol: 1.0, filter: 'bandpass', f0: 2600, f1: 2100, q: 4 });
    sound.tone({ type: 'square', f0: 1750, f1: 1620, dur: seconds, vol: 0.12, attack: 0.02, vibrato: { rate: 23, depth: 70 } });
    sound.tone({ type: 'sawtooth', f0: 80, f1: 170, dur: seconds, vol: 0.4, attack: 0.04 });
  },

  /** ...and the engine roaring as it goes. */
  roar(): void {
    sound.tone({ type: 'sawtooth', f0: 90, f1: 260, dur: 1.2, vol: 0.45, attack: 0.03, vibrato: { rate: 24, depth: 12 } });
    sound.noise({ dur: 0.8, vol: 0.5, filter: 'lowpass', f0: 600, f1: 1200 });
  },

  /** A car door flung open. */
  door(): void {
    sound.tone({ type: 'sine', f0: 240, f1: 120, dur: 0.12, vol: 0.8 });
    sound.noise({ dur: 0.1, vol: 0.7, filter: 'bandpass', f0: 1200, q: 1.2 });
  },

  /** A boy rolling along the ground: one soft thump for each time round. */
  roll(): void {
    sound.noise({ dur: 0.07, vol: 0.75, filter: 'lowpass', f0: 420, f1: 180 });
  },

  /** A hop: a little spring. */
  hop(): void {
    sound.tone({ type: 'triangle', f0: 340, f1: 720, dur: 0.13, vol: 0.85, attack: 0.01 });
  },

  /** Landing again. */
  land(): void {
    sound.tone({ type: 'sine', f0: 150, f1: 70, dur: 0.09, vol: 0.45 });
  },

  /** One brother rolling into the back of the other. */
  thump(): void {
    sound.tone({ type: 'sine', f0: 130, f1: 60, dur: 0.14, vol: 0.7 });
    sound.noise({ dur: 0.05, vol: 0.4, filter: 'lowpass', f0: 800 });
  },

  /** Through a puddle. */
  splash(): void {
    sound.noise({ dur: 0.35, vol: 0.6, filter: 'bandpass', f0: 1800, f1: 700, q: 0.9 });
    sound.noise({ dur: 0.2, vol: 0.35, filter: 'highpass', f0: 3500, at: 0.05 });
  },

  /** Something hard sent flying (a can, a bucket, a sign). */
  clatter(): void {
    sound.noise({ dur: 0.18, vol: 2.2, filter: 'bandpass', f0: 2400, f1: 900, q: 1.1 });
    sound.tone({ type: 'square', f0: 620, f1: 430, dur: 0.12, vol: 0.3 });
    sound.tone({ type: 'triangle', f0: 1250, f1: 800, dur: 0.1, vol: 0.35, at: 0.04 });
  },

  /** Four children knocked over like skittles. */
  strike(): void {
    for (let i = 0; i < 6; i++) {
      sound.tone({ type: 'triangle', f0: 900 + i * 130, f1: 500 + i * 60, dur: 0.07, vol: 0.75, at: i * 0.045 });
      sound.noise({ dur: 0.04, vol: 1.2, filter: 'highpass', f0: 2000, at: i * 0.045 });
    }
  },

  /** A school door, banged open. */
  bam(): void {
    sound.tone({ type: 'sine', f0: 160, f1: 50, dur: 0.22, vol: 0.6 });
    sound.noise({ dur: 0.16, vol: 0.5, filter: 'lowpass', f0: 1600, f1: 300 });
  },

  /** The classroom door, slammed shut. */
  slam(): void {
    sound.tone({ type: 'sine', f0: 120, f1: 40, dur: 0.3, vol: 0.62 });
    sound.noise({ dur: 0.12, vol: 0.55, filter: 'lowpass', f0: 1200 });
  },

  /** The school bell. */
  bell(seconds = 1.6): void {
    sound.tone({ type: 'square', f0: 1480, f1: 1460, dur: seconds, vol: 0.2, attack: 0.01, vibrato: { rate: 28, depth: 160 } });
    sound.tone({ type: 'triangle', f0: 2960, f1: 2930, dur: seconds, vol: 0.27, attack: 0.01, vibrato: { rate: 28, depth: 240 } });
  },

  /** Sitting down hard on a plastic chair. */
  plop(): void {
    sound.tone({ type: 'sine', f0: 420, f1: 110, dur: 0.12, vol: 0.8 });
  },

  /** Mom, laughing her head off. */
  haha(): void {
    for (let i = 0; i < 6; i++) {
      sound.tone({ type: 'sawtooth', f0: 520 - i * 14, f1: 430 - i * 14, dur: 0.1, vol: 0.62, attack: 0.01, at: i * 0.15 });
      sound.tone({ type: 'triangle', f0: 1040 - i * 24, f1: 880 - i * 24, dur: 0.09, vol: 0.32, attack: 0.01, at: i * 0.15 + 0.02 });
    }
  },

  /** The Suburban's horn, twice. */
  honk(): void {
    for (const at of [0, 0.28]) {
      sound.tone({ type: 'square', f0: 392, dur: 0.2, vol: 0.17, attack: 0.01, at });
      sound.tone({ type: 'square', f0: 494, dur: 0.2, vol: 0.13, attack: 0.01, at });
    }
  },

  /** Two boys, dismayed. */
  noo(): void {
    sound.tone({ type: 'sawtooth', f0: 520, f1: 300, dur: 0.7, vol: 0.25, attack: 0.04, vibrato: { rate: 8, depth: 20 } });
    sound.tone({ type: 'sawtooth', f0: 640, f1: 380, dur: 0.7, vol: 0.2, attack: 0.04, at: 0.04, vibrato: { rate: 9, depth: 24 } });
  },
};

// (for the tests, which measure how loud each of these comes out)
(window as unknown as { __tucknroll: typeof SOUNDS }).__tucknroll = SOUNDS;
