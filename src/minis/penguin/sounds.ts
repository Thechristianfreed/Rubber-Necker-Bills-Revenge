import { sound } from '../../audio/sound';

/** What "The Penguin" sounds like: all of it made up out of notes and hisses (sound.tone,
 *  sound.noise), in this folder. How loud each came out is in the README
 *  (tools/test/listen.cjs: they are reached as `window.__penguin`). */
export const SOUNDS = {
  /** A sneaker on a polished floor, running: a slap and a little squeak. */
  step(): void {
    sound.noise({ dur: 0.05, vol: 4.4, filter: 'lowpass', f0: 900, f1: 300 });
    sound.tone({ type: 'triangle', f0: 1900 + Math.random() * 400, f1: 2600, dur: 0.04, vol: 0.4, at: 0.01 });
  },

  /** Down on his belly: a thump, and the air knocked out of him. */
  flop(): void {
    sound.tone({ type: 'sine', f0: 150, f1: 55, dur: 0.2, vol: 0.7 });
    sound.noise({ dur: 0.14, vol: 0.9, filter: 'lowpass', f0: 1200, f1: 200 });
    sound.noise({ dur: 0.2, vol: 0.3, filter: 'bandpass', f0: 900, f1: 500, q: 1, at: 0.06 });
  },

  /** Shirt buttons on linoleum, going along: higher and louder the faster he is going (0 to 1). */
  glide(speed: number): void {
    sound.noise({ dur: 0.09, vol: 1.8 + speed * 1.4, filter: 'bandpass', f0: 1400 + speed * 2200, f1: 1200 + speed * 1600, q: 1.6 });
    if (speed > 0.35) sound.tone({ type: 'sine', f0: 2400 + speed * 1400, f1: 2100 + speed * 1200, dur: 0.07, vol: 0.08 + speed * 0.08 });
  },

  /** He comes to a stop: one long squeak. */
  squeak(): void {
    sound.tone({ type: 'triangle', f0: 2300, f1: 1500, dur: 0.18, vol: 0.6, vibrato: { rate: 30, depth: 120 } });
  },

  /** A strike: the ball into the pins, and the pins everywhere. */
  strike(): void {
    sound.tone({ type: 'sine', f0: 120, f1: 50, dur: 0.3, vol: 0.7 });
    sound.noise({ dur: 0.08, vol: 1.2, filter: 'lowpass', f0: 2200, f1: 600 });
    for (let i = 0; i < 9; i++) {
      const at = 0.03 + i * 0.035 + Math.random() * 0.03;
      sound.tone({ type: 'triangle', f0: 700 + Math.random() * 600, f1: 400 + Math.random() * 300, dur: 0.07, vol: 0.22, at });
      sound.noise({ dur: 0.05, vol: 0.7, filter: 'bandpass', f0: 1800 + Math.random() * 1500, q: 2, at });
    }
  },

  /** The manager, landing on the floor flat on his back. */
  thud(): void {
    sound.tone({ type: 'sine', f0: 100, f1: 38, dur: 0.32, vol: 0.8 });
    sound.noise({ dur: 0.22, vol: 0.9, filter: 'lowpass', f0: 700, f1: 90 });
  },

  /** Up off the floor in one go. */
  spring(): void {
    sound.tone({ type: 'sine', f0: 300, f1: 900, dur: 0.13, vol: 0.8, vibrato: { rate: 26, depth: 60 } });
  },

  /** A whistled tune, walking away, as if nothing had happened. */
  whistle(): void {
    const tune: [number, number][] = [[1568, 0.16], [1760, 0.16], [1976, 0.16], [1568, 0.3], [1319, 0.16], [1568, 0.34]];
    let at = 0;
    for (const [f, d] of tune) {
      sound.tone({ type: 'sine', f0: f, f1: f * 1.01, dur: d * 0.92, vol: 0.38, attack: 0.03, at, vibrato: { rate: 7, depth: 14 } });
      at += d;
    }
  },

  /** The manager, muttering to himself. */
  grumble(seconds = 0.8): void {
    const n = Math.max(2, Math.round(seconds / 0.16));
    for (let i = 0; i < n; i++) {
      const f = 150 + Math.random() * 70;
      sound.tone({ type: 'sawtooth', f0: f, f1: f * (0.8 + Math.random() * 0.4), dur: 0.12, vol: 0.6, attack: 0.02, at: i * 0.16 });
    }
  },

  /** HEY! */
  hey(): void {
    sound.tone({ type: 'sawtooth', f0: 330, f1: 520, dur: 0.12, vol: 0.7, attack: 0.01 });
    sound.tone({ type: 'sawtooth', f0: 520, f1: 440, dur: 0.18, vol: 0.7, at: 0.12 });
  },

  /** Back behind the cans in a hurry. */
  scurry(): void {
    for (let i = 0; i < 6; i++) sound.noise({ dur: 0.03, vol: 2.6, filter: 'lowpass', f0: 1100, at: i * 0.045 });
    sound.tone({ type: 'square', f0: 900, f1: 1400, dur: 0.08, vol: 0.28 });
  },

  /** The manager steaming. */
  steam(): void {
    sound.noise({ dur: 0.7, vol: 0.5, filter: 'highpass', f0: 3200, f1: 5200 });
    sound.tone({ type: 'sine', f0: 1800, f1: 2600, dur: 0.6, vol: 0.06, attack: 0.1 });
  },

  /** He catches sight of something: a short sting. */
  glimpse(): void {
    sound.tone({ type: 'square', f0: 880, f1: 880, dur: 0.07, vol: 0.36 });
    sound.tone({ type: 'square', f0: 1175, f1: 1175, dur: 0.12, vol: 0.36, at: 0.08 });
  },
};

// (for the tests, which measure how loud each of these comes out)
(window as unknown as { __penguin: typeof SOUNDS }).__penguin = SOUNDS;
