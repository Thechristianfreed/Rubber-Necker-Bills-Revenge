"""Make this game's music: the game's own cut of the owner's song, "Mammy's
Medicine" (audio-src/medicine/mammys-medicine.mp3, a reggae song he generated),
and the table of when each line is sung in it (song.ts), which the game keeps
time by.

Run:  .venv/bin/python src/minis/medicine/song.py        (needs numpy, and ffmpeg on the path)

The whole song is two and a half minutes. The game is under one, so it plays
three pieces of it, joined on the beat (the song is 75 beats a minute, four to
a bar, so a bar is 3.2 seconds and every piece starts and stops at the same
place in its bar):

  1. "My mother-in-law, she come from the country, with a whole heap of stress
     and a heavy heart" (Mammy at the table, before anything is cooked);
  2. the whole second verse, which is the recipe a line at a time ("We take the
     green herb from me little garden, and me simmer it down in the butter so
     sweet...": a step of the game to each line or two), and the chorus after it
     ("Me a make the Mammy's Medicine, sweet and fine...": she eats);
  3. the last two lines, where the band drops away: "Mammy's Medicine did the
     trick. Yes it did!" (only heard if it did).

Then it is levelled like the other music (tools/make_music.sh) and saved small
as public/music/medicine.mp3. Where each word is in the song was found by a
speech recogniser (faster-whisper, tools/test/voice_find.py's), and where each
bar starts by its beat; both are written down below, so this needs neither.
"""
import os
import subprocess

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
SRC = os.path.join(ROOT, "audio-src", "medicine", "mammys-medicine.mp3")
OUT = os.path.join(ROOT, "public", "music", "medicine.mp3")
TABLE = os.path.join(HERE, "song.ts")
SR = 44100

BEAT = 0.8
# the first downbeat of the song (every bar after it is 3.2 seconds on)
BAR0 = 0.085

# The pieces, in seconds of the song: from, to, how long each end fades, and how much
# louder it is played (the end is a breakdown, a good deal quieter than the rest). Each
# starts where the one before it would have been in its bar: the first two meet at a
# bar line (19.285 and 51.285, ten bars apart), the last two at another (89.685, 147.285).
PIECES = [
    # (from,   to,     fade in, fade out, decibels, the song's bar line that lines up with the one before's)
    (12.55, 19.28, 0.12, 0.18, 0.0, None),
    (51.06, 90.25, 0.08, 0.30, 0.0, (19.285, 51.285)),
    (147.85, 151.40, 0.10, 0.40, 5.0, (89.685, 147.285)),
]
TAIL = 0.4

# When each line (or the word that matters in it) is sung, in seconds of the whole song.
LINES = {
    "mil": 12.78,         # "My mother-in-law, she come from the country"
    "stress": 17.84,      # "with a whole heap of stress
    "heart": 18.72,       #   and a heavy heart"
    "herb": 51.20,        # "We take the green herb from me little garden"
    "simmer": 54.40,      # "and me simmer it down in the butter so sweet"
    "butter": 56.02,
    "add": 57.54,         # "Then me add some chocolate
    "chocolate": 58.94,
    "cocoa": 60.26,       #   and some dark rich cocoa"
    "complete": 61.90,    # "to make the mixture complete"
    "pour": 64.02,        # "Me pour it in a the pan
    "oven": 65.54,        #   and me put it in a the oven"
    "aroma": 67.70,       # "Let the sweet aroma fill up the air"
    "mil2": 70.56,        # "My mother-in-law,
    "sniff": 72.14,       #   she a sniff
    "smile": 72.76,       #   and she a smile"
    "smells": 73.44,      # "She say something good a-cooking today"
    "chorus": 76.52,      # "Me a make the Mammy's Medicine, sweet and fine"
    "feelgood": 79.98,    # "to make her feel good and ease her mind"
    "medicine": 83.44,    # "Mammy's Medicine, chocolate and sweet"
    "taste": 86.10,       # "A little taste of this is all she need"
    "need": 88.96,
    "trick": 148.25,      # "Mammy's Medicine did the trick.
    "yes": 150.06,        #   Yes it did!"
}
# The bars the steps keep to, in seconds of the whole song.
BARS = {
    "verse": 51.285,      # the recipe: two bars a step, but the pouring, which has one
    "stir": 57.685,
    "pour": 64.085,
    "bake": 67.285,
    "cut": 73.685,
    "chorus": 76.885,
    "serve": 80.085,
    "end": 89.685,
}


def placed():
    """Where each piece starts in the game's music, and so how a moment of the song maps into it."""
    out, starts = 0.0, []
    for i, (a, b, _, _, _, meet) in enumerate(PIECES):
        if meet:
            prev_a, _, _, _, _, _ = PIECES[i - 1]
            out = starts[-1] + (meet[0] - prev_a) - (meet[1] - a)
        starts.append(out)
    return starts


def where(t, starts):
    """A moment of the song, in seconds of the game's music (None if it is not in it)."""
    for (a, b, *_), s in zip(PIECES, starts):
        if a <= t <= b:
            return s + (t - a)
    return None


def load():
    pcm = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", SRC, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, dtype=np.float32).reshape(-1, 2)


def build():
    song = load()
    starts = placed()
    total = starts[-1] + (PIECES[-1][1] - PIECES[-1][0]) + TAIL
    mix = np.zeros((int(total * SR) + 1, 2), dtype=np.float32)
    for (a, b, fin, fout, db, _), s in zip(PIECES, starts):
        piece = song[int(a * SR):int(b * SR)].copy()
        n = len(piece)
        env = np.ones(n, dtype=np.float32)
        k = int(fin * SR)
        env[:k] = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
        k = int(fout * SR)
        env[n - k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        piece *= (env * 10 ** (db / 20))[:, None]
        at = int(round(s * SR))
        mix[at:at + n] += piece
    raw = os.path.join(HERE, ".song.raw")
    mix.tofile(raw)
    try:
        subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw,
                        "-af", "loudnorm=I=-18:TP=-2:LRA=11", "-ar", str(SR), "-ac", "2", "-codec:a", "libmp3lame", "-b:a", "112k",
                        "-map_metadata", "-1", OUT], check=True)
    finally:
        os.remove(raw)

    first_bar = where(BARS["verse"], starts) % (BEAT * 4)
    rows = []
    for name, t in {**LINES, **{f"bar_{k}": v for k, v in BARS.items()}}.items():
        w = where(t, starts)
        if w is None:
            raise SystemExit(f"{name} ({t}) is not in any of the pieces")
        rows.append(f"    {name}: {w:.2f},")
    with open(TABLE, "w") as f:
        f.write("// Written by song.py: do not edit by hand. When each line of the song is sung in the\n"
                "// game's cut of it (public/music/medicine.mp3), in seconds from its start.\n"
                "export const SONG = {\n"
                f"  /** How long it is. */\n  seconds: {total:.2f},\n"
                f"  /** A beat, and where the first bar starts (every bar is four beats). */\n  beat: {BEAT},\n  firstBar: {first_bar:.3f},\n"
                "  at: {\n" + "\n".join(rows) + "\n  },\n} as const;\n")
    print(f"{OUT}: {total:.2f} s, from {len(PIECES)} pieces starting at {', '.join(f'{s:.3f}' for s in starts)}")
    print(f"{TABLE}: {len(rows)} moments")


if __name__ == "__main__":
    build()
