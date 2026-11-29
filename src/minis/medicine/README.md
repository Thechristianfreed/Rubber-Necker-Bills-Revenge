# Mammy's Medicine

Bill bakes a batch of pot brownies for Mammy, a step at a time, like a
cooking show, to the reggae song the owner made about them. Its short name
is `medicine`.

## The story

In the owner's words (29 November 2026):

> Setting: suburban kitchen
>
> Story: there was a period of time where Bill used to make pot brownies
> for mammy that she would call "Mammy's Medicine".
>
> I want a cooking Mama style minigame where Bill whips up a batch of
> "Mammy's Medicine". I have attached audio of a reggae song I generated
> that sings about "Mammy's Medicine"

Mammy is Stephanie's mother, so Bill's mother-in-law, which is who the song
is sung to: "My mother-in-law, she come from the country, with a whole heap
of stress and a heavy heart."

**What is made up, and is the owner's to put right:** that it is Mammy and
Pappy's kitchen (it is the one from Bath time, already a photo, so nothing
had to be made for it; Bill's own would be a new picture); that Mammy sits
at the end of the counter while he bakes, in a green cardigan; what she
says ("SOMETHING SMELLS GOOD!", which is the song's "She say something good
a-cooking today", and "SOMETHING'S BURNING!" if he has burnt it); the storm
cloud over her head until she smells it; the five steps, and how each is
scored; the words on the screen ("WHIP UP A BATCH!", "PICK THE HERB!",
"STIR IT ROUND!", "HOLD TO POUR. STOP AT THE LINE!", "TAKE THEM OUT AT THE
DING!", "CUT IT INTO SQUARES!", "DID THE TRICK!"); Bill mouthing along to the
song, which is sung as him ("So me go in the kitchen and me pull out me
pot"); and what happens if the batch is no good (she is disgusted, then
furious, and the song stops before "did the trick").

**By itself:** https://claude.ai/artifact/MKXHAGykZ2e1dte6xT2D1p (built with
`node tools/make_preview.mjs <out>/medicine.html --only medicine`, and published
from the same file each time, which keeps the address).

## The song

The owner's song is two and a half minutes; the game is under one. It plays
its own cut of it (`public/music/medicine.mp3`, made by `song.py` from
`audio-src/medicine/mammys-medicine.mp3`): three pieces, joined on the beat
(75 beats a minute, a bar every 3.2 seconds), levelled like the other music
(-18 LUFS, which is what the others come out at):

1. "My mother-in-law, she come from the country, with a whole heap of stress
   and a heavy heart." (Under the title card, and Mammy at the counter.)
2. The second verse, which is the recipe a line at a time, and the chorus
   after it: "We take the green herb from me little garden, and me simmer it
   down in the butter so sweet. Then me add some chocolate and some dark rich
   cocoa, to make the mixture complete. Me pour it in a the pan and me put it
   in a the oven. Let the sweet aroma fill up the air. My mother-in-law, she a
   sniff and she a smile. She say something good a-cooking today." Then "Me a
   make the Mammy's Medicine, sweet and fine, to make her feel good and ease
   her mind. Mammy's Medicine, chocolate and sweet. A little taste of this is
   all she need."
3. Where the band drops away at the very end: "Mammy's Medicine did the
   trick. Yes it did!" Heard only if it did.

Where each word is was found with a speech recogniser (faster-whisper, as
`tools/test/voice_find.py` uses), and where each bar starts from the beat;
both are written down in `song.py`, which also writes `song.ts`: when each
line is sung in the game's cut, which is what the game keeps time by. The cut
was heard back by the same recogniser, and every line is whole and in order.

**Keeping to the song.** The music starts as the game is laid out, under the
title card, and each step comes and goes with its own line. The game watches
for its song starting, notes when it did by the sound's own clock, and keeps
to that clock while the song plays (with the output's latency taken off): it
was found 0.04 to 0.07 seconds from what was playing, all the way through.
Where there is no sound (no tap yet, or the file is missing), it goes by how
long the card was up instead. To do that it reads, and only reads, two
things inside `src/audio/sound.ts` that are not offered to games (which
track is playing, and the sound's clock); if either were ever not there, the
game simply keeps its own time. A public `musicTime()` in `sound.ts` would
be the tidy way to do it, but that is a change to the shared sound, and is
the owner's to ask for.

## How it plays

Not against the scene's clock (`timed = false`): it is as long as its song,
about 50 seconds, and ends itself. Five steps, two points each; six of the
ten is a batch worth eating. Each step's name goes up on a strip of tape,
with five marks under it (a star for two, a tick for one, a cross for none)
and a bar for the time it has left. Bill's face says how it went, and
Mammy's, when it went badly.

1. **Pick the herb** (two bars: "We take the green herb..."). A plant in a
   pot, seven leaves on it, and the butter melting in a saucepan beside it.
   **Tap a leaf** and it flies into the butter, which goes greener. Six
   leaves for two points, four for one.
2. **Stir it round** (two bars). The bowl, with the green butter in it; the
   chocolate bar drops in on "chocolate" and the tin of cocoa tips in on
   "cocoa". **Go round and round the bowl** with a finger (or the mouse):
   the spoon follows, and the swirls of what has not been stirred in fade
   into the batter. Four times round for two points, twice for one.
3. **Pour it in the dish** (one bar). The bowl is up over a glass dish with a
   red line marked on it. **Hold** to tip it, **let go** at the line. Within
   six hundredths of the line for two, fifteen for one; over the top and it
   spills, for none. Then the oven comes up and the dish goes in ("...and me
   put it in a the oven").
4. **Take them out at the ding** (two bars). The oven glows, the timer's hand
   goes round, and the batter rises and browns behind the glass; the smell
   drifts across to Mammy ("Let the sweet aroma fill up the air"). The timer
   **dings**: **tap**. Near the ding for two; a little early or late for one;
   too early is raw and too late is burnt (it goes black, smokes, and comes
   out by itself), for none. On "she a sniff" Mammy sniffs; on "and she a
   smile" she smiles and the cloud lifts (or, if it is burnt, she pulls a
   face and it stays).
5. **Cut it into squares** (two bars). The dish from above, with three
   dashed lines. **Swipe along each line** (most of the way along it) and the
   knife cuts it. All three for two, two for one. Mammy: "SOMETHING SMELLS
   GOOD!"

Then the chorus: Bill slides her a square on a plate, and she eats it in
three bites, one to a line. A good batch: she smiles, laughs, and goes
dazed and happy, swaying to the music, with hearts; "DID THE TRICK!", and
the game ends on "Yes it did!". A bad one: disgusted, then cross, then
yelling, the cloud comes back, and the game ends at the end of the chorus
with the music stopped.

The two bots: the careful one picks every leaf, stirs five times round,
pours to the line, takes them out just after the ding and makes all three
cuts (ten points). The careless one picks four leaves, stirs not quite twice round,
pours till it spills, burns them and makes one cut (one point, and the bad
ending). Both were played through, and a real mouse as well (taps, circles,
a hold, swipes), which scored ten.

Tuning is at the top of `MedicineMini.ts`: what each step needs for two
points and for one (`LEAVES_GOOD`, `TURNS_GOOD`, `POUR_GOOD`, `BAKE_GOOD`
...), how fast the dish fills (`FLOW`), how long the brownies take to the
ding (`BAKE_FOR`), how much of a line is a cut (`CUT_ALONG`), and the pass
mark (`WIN`). When each step starts and stops is in `plan()`, by the lines
of the song (`song.ts`).

## What it uses that was already made

- **The kitchen and its cupboards** are Bath time's photos (`catbath_kitchen`,
  `catbath_counter`), used as they are, by their names in the catalogue: the
  near edge of that photo's counter is hidden behind this game's own counter
  top (`medicine_counter`), as Bath time hides it behind its own. So this
  game needs Bath time on the tape; without it, it falls back to a papered
  wall of its own.
- **The faces** are Bill's and Mammy's sets (`head()`, `setLook()`): Bill's
  smug, talking, smile, laugh, guilty, worried and shocked; Mammy's angry,
  yell, worried, calm, smile, laugh, dazed, disgusted.
- **Effects:** `heart`, `sparkle`, `steam`, `puff` and `blob`, and the strip of
  tape (`tape_l`) the step names go on.

## Pictures

Everything of its own is cut paper for now (`art.ts`). The prompts below
are for the owner to make; each picture comes back to `art-src/games/medicine`
and is cut by `cut.py`, and then registered in `PIECES` in `index.ts` under
the same name as its stand-in. Where the game needs to know where something
is in a picture (the mouth of the bowl, the window in the oven, where each
leaf is on the plant), the stand-in's numbers are at the top of `art.ts`, and
a photo's will be written by `cut.py`.

Bill's body and Mammy's are cut with their heads off; their own faces go on
at the chin. The counter hides everything from the waist down.

| Prompt | What it is in the game |
| --- | --- |
| MM1 | `medicine_bill_stand`, `_cheer`, `_serve` |
| MM2 | `medicine_mammy_sit`, `_eat`, `_relax` |
| MM3 | `medicine_plant`, `medicine_leaf`, `medicine_pan`, `medicine_bowl`, `medicine_spoon` |
| MM4 | `medicine_choc`, `medicine_cocoa`, `medicine_dish`, `medicine_knife`, `medicine_plate`, `medicine_square` |
| MM5 | `medicine_tray_raw`, `medicine_tray`, `medicine_tray_burnt` |
| MM6 | `medicine_oven` (its window cut out, so the dish shows through it) |
| MM4b | `medicine_dish`, again: from the side this time |
| MM7 | `medicine_counter`: the top of the counter, a strip |
| MM8 | `medicine_burner`: the hot plate |

The leaves on the plant are one leaf (MM3), put on the plant seven times, so
that each can be picked; the plant itself is wanted with only a few leaves
of its own. If a generator will not make a cannabis plant, "a leafy green
herb plant with serrated seven-fingered leaves" gets the same shape.

### What came back, and what is still to make

MM1 to MM6 came back on 29 November 2026 (the owner's Drive, "Mammy
Medicine assets"), and are kept as they came in `art-src/games/medicine`
(`MM1-bill.jpg` ... `MM6-oven.jpg`). All but one thing in them is right:

- **MM1, MM2:** the three poses each, as asked. The hands on the counter
  are lower than the paper ones, and go behind the counter's front.
- **MM3:** all five. The plant has more leaves of its own than was asked,
  which is fine: the seven to pick go on over it.
- **MM4:** all but the dish. The chocolate, the tin (with a blank label),
  the knife, the plate and the brownie are right; **the glass dish came
  from above**, not from the side, and small, so the batter could not be
  seen to rise in it to a line. It is asked for again (MM4b).
- **MM5:** all three, but standing up the picture (tall, not wide): they
  are turned on their side when they are cut, to lie the way the cutting
  lines go.
- **MM6:** a range, with two hot plates on top, the knobs, a clock dial for
  the timer on the right, and the window. Its window is cut out, for the
  dish behind it to show through.

Still to make, all three standing by themselves, so one batch:

| Prompt | What it is in the game |
| --- | --- |
| MM4b | `medicine_dish`: the glass dish from the side, which the batter is poured into |
| MM7 | `medicine_counter`: the top of the counter, a strip, so that the last of the kitchen is a photo too (it goes over Bath time's cupboards) |
| MM8 | `medicine_burner`: the hot plate the butter melts on |

The glass is see-through: `cut.py` keeps its edges and lets the rest of it
show what is behind, by how far each pixel is from the grey of the
background.

```text
Make each of the three pictures below as its own separate image: three images, one for each, in the order given. Do not put them together in one image, and do not write the numbers on them. Each is a clean photograph on a plain flat light-grey background, with no border, no frame and no text.

MM4b. A photograph of an empty clear glass rectangular baking dish with a handle moulded into each end, seen exactly from the side at the height of its rim, so that only its long front wall shows and none of the inside of it: a long, low, see-through rectangle with slightly rounded bottom corners, the two handles sticking out at the left and right ends. It fills most of the width of the picture. On a plain flat light-grey studio background. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.

MM7. A photograph of a long strip of 1970s kitchen countertop seen from the front and a little from above, filling the picture from edge to edge: the top is beige laminate with a fine speckle of grey and brown, shown as a wide band across the picture, and along its near edge a narrow rounded strip of brushed steel trim. Nothing on the counter, and nothing below the steel edge but the plain flat light-grey studio background. Soft even light. No text, no borders. Very wide 21:9 image.

MM8. A photograph of a small portable electric hot plate with one black coiled burner on top and a cream-coloured enamel body with one white knob on its front, seen from the front and a little from above, on a plain flat light-grey studio background. The whole hot plate is in frame. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

### How to send them

All six stand by themselves (nothing is attached, and none waits on
another's result). Five go to Gemini as one batch, in one message, below;
MM3 goes by itself, because it has the cannabis plant in it, and if the
generator will not make that it should not take the other five down with
it. If it will not, the second MM3 below is the same picture without the
word. Each comes back as its own full-size picture, named by its number.

The batch (MM1, MM2, MM4, MM5, MM6):

```text
Make each of the five pictures below as its own separate image: five images, one for each, in the order given. Do not put them together in one image, and do not write the numbers on them. Each is a clean photograph on a plain flat light-grey background, with no border, no frame and no text.

MM1. Three photographs of the same fair-skinned man in his sixties from the waist up, side by side with wide clear gaps between them, on one plain flat light-grey studio background. He faces the camera in every one. He wears a plain blue short-sleeved T-shirt and a plain white cooking apron over it, tied at the waist. First: both forearms held forward at waist height, hands flat and palms down, as if resting them on a kitchen counter in front of him (the counter is not in the picture). Second: his right hand (the left of the picture) flat at waist height in the same way, and his left arm raised with the elbow bent and a fist held up beside his head, clear of it, thumb up. Third: his right hand flat at waist height, and his left arm held straight out to his side (the right of the picture) at the height of his chest, palm up and flat, as if holding out a plate. Nothing in his hands, and nothing covers his head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.

MM2. Three photographs of the same fair-skinned woman in her sixties from the waist up, side by side with wide clear gaps between them, on one plain flat light-grey studio background. She sits on a stool facing the camera in every one. She wears a green cardigan, buttoned, over a white blouse with a collar. First: her arms folded across her at waist height, resting on a counter in front of her (the counter is not in the picture), shoulders up, cross. Second: one forearm resting forward at waist height, and her other hand raised to just under her chin as if about to take a bite of something small held in her fingers. Third: sat back and relaxed, both forearms resting forward at waist height a little apart, hands open and palms down. Nothing in her hands, and nothing covers her head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.

MM4. Six things photographed side by side with wide clear gaps between them, on one plain flat light-grey studio background. First: a bar of dark chocolate, the red wrapper torn back from one end. Second: a red tin of cocoa powder with a cream label, standing upright, its lid on. Third: an empty clear glass rectangular baking dish, seen exactly from the side, at the height of its rim. Fourth: a kitchen knife with a black handle, lying flat, the blade pointing left. Fifth: a plain white dinner plate, seen from the front and a little from above. Sixth: one square chocolate brownie, seen from the front and a little from above. Each whole thing is in frame. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.

MM5. Three photographs side by side with wide clear gaps between them, on one plain flat light-grey studio background, each of the same clear glass rectangular baking dish seen from straight above, the dish filling its photograph. First: full of raw, glossy chocolate brownie batter. Second: full of perfectly baked chocolate brownies, a dark crackled top, uncut. Third: full of burnt brownies, black and cracked, uncut. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.

MM6. A photograph of the front of a 1970s cream-coloured electric oven, seen exactly from the front, on a plain flat light-grey studio background: the control panel along the top with four white knobs and a round wind-up kitchen timer dial on the right, and below it the oven door with a long chrome handle and a big rectangular window, the inside dark. The whole oven is in frame. Soft even light, no shadows on the background. No text, no borders. Square image.
```

By itself (MM3, the one below; or, if that is refused, this):

```text
Five things photographed side by side with wide clear gaps between them, on one plain flat light-grey studio background. First: a small leafy green herb plant with serrated seven-fingered leaves, in a terracotta clay pot, seen from the front, with a few leaves, and its stalks bare where leaves have been picked. Second: a single one of its leaves by itself, seven serrated fingers spread like a hand, its stalk at the bottom. Third: a steel saucepan with a black handle pointing to the right, seen from the front and a little from above, empty. Fourth: a big cream-coloured ceramic mixing bowl with two blue stripes round the outside, seen from the front and a little from above so that the inside shows, empty. Fifth: a long wooden spoon, standing upright, the bowl of the spoon at the bottom. Each whole thing is in frame. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

### MM1. Bill, behind the counter

```text
Three photographs of the same fair-skinned man in his sixties from the waist up, side by side with wide clear gaps between them, on one plain flat light-grey studio background. He faces the camera in every one. He wears a plain blue short-sleeved T-shirt and a plain white cooking apron over it, tied at the waist. First: both forearms held forward at waist height, hands flat and palms down, as if resting them on a kitchen counter in front of him (the counter is not in the picture). Second: his right hand (the left of the picture) flat at waist height in the same way, and his left arm raised with the elbow bent and a fist held up beside his head, clear of it, thumb up. Third: his right hand flat at waist height, and his left arm held straight out to his side (the right of the picture) at the height of his chest, palm up and flat, as if holding out a plate. Nothing in his hands, and nothing covers his head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

### MM2. Mammy, sat at the counter

```text
Three photographs of the same fair-skinned woman in her sixties from the waist up, side by side with wide clear gaps between them, on one plain flat light-grey studio background. She sits on a stool facing the camera in every one. She wears a green cardigan, buttoned, over a white blouse with a collar. First: her arms folded across her at waist height, resting on a counter in front of her (the counter is not in the picture), shoulders up, cross. Second: one forearm resting forward at waist height, and her other hand raised to just under her chin as if about to take a bite of something small held in her fingers. Third: sat back and relaxed, both forearms resting forward at waist height a little apart, hands open and palms down. Nothing in her hands, and nothing covers her head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

### MM3. The herb, the butter, and the bowl

```text
Five things photographed side by side with wide clear gaps between them, on one plain flat light-grey studio background. First: a small cannabis plant in a terracotta clay pot, seen from the front, with a few leaves, and its stalks bare where leaves have been picked. Second: a single cannabis leaf by itself, seven fingers spread, its stalk at the bottom. Third: a steel saucepan with a black handle pointing to the right, seen from the front and a little from above, empty. Fourth: a big cream-coloured ceramic mixing bowl with two blue stripes round the outside, seen from the front and a little from above so that the inside shows, empty. Fifth: a long wooden spoon, standing upright, the bowl of the spoon at the bottom. Each whole thing is in frame. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

### MM4. The chocolate, the cocoa, the dish, the knife and the plate

```text
Six things photographed side by side with wide clear gaps between them, on one plain flat light-grey studio background. First: a bar of dark chocolate, the red wrapper torn back from one end. Second: a red tin of cocoa powder with a cream label, standing upright, its lid on. Third: an empty clear glass rectangular baking dish, seen exactly from the side, at the height of its rim. Fourth: a kitchen knife with a black handle, lying flat, the blade pointing left. Fifth: a plain white dinner plate, seen from the front and a little from above. Sixth: one square chocolate brownie, seen from the front and a little from above. Each whole thing is in frame. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

### MM5. The brownies in the dish, from above

```text
Three photographs side by side with wide clear gaps between them, on one plain flat light-grey studio background, each of the same clear glass rectangular baking dish seen from straight above, the dish filling its photograph. First: full of raw, glossy chocolate brownie batter. Second: full of perfectly baked chocolate brownies, a dark crackled top, uncut. Third: full of burnt brownies, black and cracked, uncut. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

### MM6. The oven

```text
A photograph of the front of a 1970s cream-coloured electric oven, seen exactly from the front, on a plain flat light-grey studio background: the control panel along the top with four white knobs and a round wind-up kitchen timer dial on the right, and below it the oven door with a long chrome handle and a big rectangular window, the inside dark. The whole oven is in frame. Soft even light, no shadows on the background. No text, no borders. Square image.
```

## Sound

Its own, made of tones and noise in `MedicineMini.ts`, and measured as they
come out (`tools/test/listen.cjs`, by the loudest 46 ms; the mouth "bonk" is
0.18 beside them):

| | |
| --- | --- |
| A leaf picked | 0.14 |
| Into the butter, or the bowl | 0.17 |
| The spoon going round (every quarter turn) | 0.08 |
| The batter going into the dish | 0.10 |
| The cocoa going in | 0.11 |
| The timer ticking | 0.05 |
| The ding | 0.16 |
| The oven door | 0.15 |
| A cut | 0.14 |
| Mammy eating | 0.13 |
| Mammy sniffing | 0.10 |
| Thunder in her cloud | 0.17 |
| A step gone wrong | 0.11 |

And from the shared sound: the twinkle for two points (0.10), the tock for
one, and the splat when it spills. The song is the music, at -18.4 LUFS
beside the others' -18.3.
