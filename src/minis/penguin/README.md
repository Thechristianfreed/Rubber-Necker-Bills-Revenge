# The Penguin

Bill's story from Orchard Supply Hardware in the late sixties: the guy he
worked with who would take a running start and slide round the aisles on his
stomach like a penguin, and the day he bowled the manager over. Its short
name is `penguin`; on its tape it is THE PENGUIN.

**By itself:** https://claude.ai/artifact/3EJi4aeYQKvFCJ2UNciosc (built with
`node tools/make_preview.mjs <out>/penguin.html --only penguin`, and published
from the same file each time, which keeps the address).

## The story

In the owner's words (29 November 2026):

> Setting: Orchard Supply Hardware in the late 60s.
>
> Establishing shot: exterior of OSH in the late 60s
>
> Story: bill tells a story of a coworker that would get a running start,
> then slide around the aisles on his stomach like a penguin. One day his
> manager was angry and looking for Bill's coworker, suddenly the manager was
> bowled over by the coworker, but before the manager realized what had
> happened the coworker had popped up and walked off. The manager was furious
> and confused and had no idea what had just happened.
>
> Make a game of this

**What is made up, and is the owner's to put right:** the coworker has no
name here (the game calls him the Penguin, which is the story's word for
him, not a nickname anybody is known to have used); what he and the manager
look like (a shaggy mop-top and sideburns; a bald, moustached man in
horn-rimmed glasses and a tie); the store's red apron over a white
short-sleeved shirt; what the front of the store looks like; the names on
the aisles (PAINT, PLUMBING, HARDWARE, GARDEN); that Bill was there, on a
step stool stocking a shelf; that Bill's Bug is in the car park; and every
word that is said: "THERE HE GOES AGAIN.", "WHERE IS HE?!", "WHERE IS THAT
KID?!", "NOT IN GARDEN...", "...HUH? MUST BE SEEING THINGS.", "I KNOW YOU'RE
HERE SOMEWHERE!", "THERE YOU ARE!", "YOU!!", "WHAT JUST HAPPENED?!", "DID YOU
SEE THAT?!", Bill's "SEE WHAT?" and "WHY I OUGHTA...". The words along the
bottom are the owner's story, cut short; "HE NEVER DID FIGURE OUT WHAT HIT
HIM." is made up. All of the lines are at the top of `PenguinMini.ts`.

## How it plays

It is a story that waits for the player (`timed = false`): there is no
clock. It can be lost.

**The store, from the car park.** Orchard Supply Hardware, in the late '60s,
pushing in slowly towards the doors: "BILL WORKED WITH A GUY WHO..." (a tap
goes straight in).

**The first slide.** Inside, the main aisle from the side: the ends of four
aisles with a sign over each, Bill on a step stool stocking a shelf, and a
pile of paint cans on sale at the left. "...WOULD GET A RUNNING START...":
**hold to run**, and he picks up speed; **let go to slide**, and he dives,
flat on his belly, head first, arms back like a penguin's flippers
("WHEEE!"), and the polished floor carries him as far as his speed will. The
longer the run, the further the slide. Bill: "THERE HE GOES AGAIN." This one
cannot go wrong.

**The manager comes looking for him.** "WHERE IS HE?!", from off to the
right; the Penguin is back behind the paint cans in a flash, and the manager
stomps in: "WHERE IS THAT KID?!"

**The game.** The manager works his way along the main aisle towards the
cans, stopping at each aisle in turn to look down it ("NOT IN GARDEN..."),
his back to the main aisle. Over his head an eye says whether he is looking
this way: shut while he is looking down an aisle, half open just before he
turns round, wide open while he walks this way.

- **Standing up out in the open, the Penguin can be seen.** Behind the cans
  he cannot. So run only while the manager's back is turned, and be down on
  the floor before he turns round.
- **Down on his belly, he is under the man's notice** (the manager is
  looking for somebody standing up), unless he is lying still right in front
  of him. So a slide that stops short is safe for now, and the next run can
  start from there.
- **Seen**: "HEY!", and he is back behind the cans before the man can make
  out who it was ("...HUH? MUST BE SEEING THINGS."). Each time is a "?" on
  the SUSPICION board at the top. The third time, the manager knows who it
  is: "THERE YOU ARE!" and BUSTED.
- **Into the manager, sliding fast enough: STRIKE.** He goes up in the air,
  round, and down flat on his back (THUD), with bluebirds round his head.
  (Arriving too slowly, the Penguin just stops at his heels, in plain view.)
- **"QUICK! GET UP AND WALK AWAY!"**: tap within the second and a half or
  so before he sits up, and the Penguin pops up and strolls off, whistling,
  round the corner into the nearest aisle. Too slow, and the manager sits up
  and sees him lying there: "YOU!!", BUSTED.
- If the manager gets all the way to the cans, he looks behind them: "THERE
  YOU ARE!"

**Won:** the manager sits up and looks round (nobody), gets to his feet ("WHAT
JUST HAPPENED?!"), asks Bill ("DID YOU SEE THAT?!"; "SEE WHAT?"), and fumes,
steam out of his ears. "HE NEVER DID FIGURE OUT WHAT HIT HIM." YOU DID IT.

The two bots: the careful one goes the moment the manager's back is turned,
holds on for just long enough to slide all the way into him (`holdFor()`
works it out), and is up and away straight after. The careless one runs out
while the man is walking this way (seen), stops short the next time, and,
once it has bowled him over, lies there too long: caught.

Tuning, in `layout.ts`: how fast he picks up speed, how fast he can go and
how quickly the floor stops him (`RUN`), how fast he must be going to bowl
the man over (`BOWLS`), how long the manager looks down each aisle and the
warning before he turns (`PEER`, `WARN`), how close he notices somebody on
the floor (`NEAR`), how many near misses he allows (`DOUBTS`), and how long
there is to get up (`GETUP`). Where the aisles are for each width of page is
`aisles()`.

## Pictures

**None yet: every picture is cut paper** (`art.ts`), drawn under the name a
photo will have. Bill's face is his own, from everybody's set
(`docs/characters.md`): calm, laugh, smile, smug, shocked and worried. The
two from the cars on the highway are used as they are: Bill's Bug (`bug`),
and `pickup_blue` and `sedan_red`, in the car park.

The Penguin and the manager are generated people, in this game only. Each is
a body and a head apart, as the family are, so that a face can change
without the body: first a portrait, then each look as an edit of it, then
the bodies with the same man in them (their heads come off, and the looks go
on). Each of their bodies is held at the spot it stands on, and the chin of
each pose is written by `cut.py` into a `cut.ts`, as in the other games.

| Prompt | What it would be in the game |
| --- | --- |
| PN1 | `penguin_store`: the front of the store, whole (the cars are the game's own, parked in front) |
| PN2 | the main aisle, whole: the shelves, the ends of the aisles and the floor (the signs over them stay paper) |
| PN3, PN3a to e | the Penguin's six looks: `penguin_guy_head_grin` (PN3 itself), `_sly`, `_glee`, `_shock`, `_whistle`, `_sheep` |
| PN4, PN5 | his bodies: `penguin_guy_run1`, `_run2`, `_slide`, `_hide`; `_up`, `_stroll1`, `_stroll2`, `_caught`, `_stand` |
| PN6, PN6a to f | the manager's seven: `penguin_boss_head_angry` (PN6 itself), `_yell`, `_squint`, `_shock`, `_dazed`, `_fume`, and `_back` |
| PN7, PN8 | his bodies: `penguin_boss_walk1`, `_walk2`, `_look`, `_peer`, `_point`; `_fly`, `_flat`, `_sit`, `_fume` |
| PN9 | Bill's body, his head off: `penguin_bill_stock`, `penguin_bill_lean` |
| PN10 | `penguin_cans`, `penguin_ladder` (the step stool) |

### The prompts

**PN1. The store, from the car park**

```text
A photograph of a California hardware store in about 1968, seen from its car park on a bright sunny morning, square on to the front of the building. A long, low, flat-roofed building with painted block walls, big plate-glass shop windows with posters in them, and glass double doors in the middle. Across the top of the front, a big sign that reads ORCHARD SUPPLY HARDWARE. A strip of pavement along the front, a stack of bags of potting soil and a rack of rakes outside. Two palm trees, one at each end. The car park in front is empty, and the tarmac fills the bottom quarter of the picture. A blue sky with a few small clouds. Nobody in the picture. No other text. Wide 16:9 image.
```

**PN2. The main aisle**

```text
A photograph of the inside of a hardware store in about 1968, taken exactly side-on across the wide main aisle at the front of the store, the camera at waist height. Across the back of the picture, the ends of four long aisles going away from the camera, evenly spaced, with tall grey metal shelving between them, packed with paint cans, boxes of nails and screws, garden hoses, tools and light bulbs. A polished floor of big pale green and cream linoleum squares, very shiny, reflecting the lights. White ceiling with long fluorescent strip lights. No signs over the aisles. Nobody in the picture. No text. Wide 21:9 image.
```

**PN3. The Penguin** (his portrait, and then five edits of it, one look to
an image, each starting from PN3)

```text
A photograph of a young man of about twenty in about 1968, head and shoulders, facing the camera square on, on a plain flat light-grey background. A shaggy brown mop-top haircut that covers his ears and comes down over his forehead, long sideburns, clean shaven. He wears a white short-sleeved shirt under a red work apron. A cheeky grin, as if he is up to something. Keep his head upright and facing the camera, and nothing covers his head or neck. Soft even light. No text. Tall 3:4 image.
```

```text
Edit this photo. Keep this young man exactly as he is: the same face, age, skin, hair, sideburns and clothes, the same lighting, the same background and the same framing. Keep his head upright and facing the camera. Change one thing only, his expression: <the look, from below>
```

| | The look |
| --- | --- |
| PN3a (sly) | a sly smirk, peeking at somebody. One corner of the mouth pulled up, one eyebrow raised, eyes looking to one side. |
| PN3b (glee) | gleeful, laughing with delight. Eyes creased shut, mouth wide open in a big laugh. |
| PN3c (shock) | shocked. Eyes as wide as they will go, eyebrows right up, mouth dropped open in a round O. |
| PN3d (whistle) | whistling innocently. Lips pursed in a small round O as if whistling a tune, eyes half closed, eyebrows raised, the picture of innocence. |
| PN3e (sheep) | sheepish and caught out. An awkward guilty grimace, eyes looking off to one side, cheeks a little red. |

**PN4. His body: running and sliding** (four poses on one sheet; his head
will be taken off, so keep it clear)

```text
Four full-length photographs of the same young man as in the first picture, side by side with wide clear gaps between them, on one plain flat light-grey studio background. He wears a white short-sleeved shirt under a red work apron, brown trousers and white sneakers. All four face the right of the picture. First: running flat out to the right, leaning forward, his left knee up and his right leg stretched out behind him, arms pumping. Second: the next stride, legs and arms the other way round. Third: lying flat on his stomach on the floor, sliding head first to the right, chin up and looking ahead, both arms held straight back along his sides like a penguin's flippers, his feet lifted off the floor behind him. Fourth: crouching down low on his heels, both hands raised in front of his chest as if resting them on top of a low wall, peeking over it. His whole body is in frame from head to feet in every one, and nothing covers his head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**PN5. His body: getting away with it** (five poses on one sheet)

```text
Five full-length photographs of the same young man, side by side with wide clear gaps between them, on one plain flat light-grey studio background, in the same white short-sleeved shirt, red work apron, brown trousers and white sneakers. First: half way up off the floor, crouched on the balls of his feet with his hands on his knees, springing up. Second: strolling to the left, hands in his pockets, leaning back, without a care in the world. Third: the next step of the same stroll. Fourth: standing facing the camera, shoulders hunched up round his ears and hands behind his back, caught. Fifth: standing facing the camera, arms at his sides. His whole body is in frame from head to feet in every one, and nothing covers his head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**PN6. The manager** (his portrait, then five edits of it, then the back of
his head)

```text
A photograph of a store manager of about fifty-five in about 1968, head and shoulders, facing the camera square on, on a plain flat light-grey background. Bald on top with short grey hair round the sides and back, thick black horn-rimmed glasses, a neat grey moustache. A white short-sleeved shirt buttoned to the neck, a narrow dark blue tie, a pen in his shirt pocket. Scowling: eyebrows pulled down, mouth turned down, cross. Keep his head upright and facing the camera, and nothing covers his head or neck. Soft even light. No text. Tall 3:4 image.
```

```text
Edit this photo. Keep this man exactly as he is: the same face, age, skin, glasses, moustache, hair and clothes, the same lighting, the same background and the same framing. Keep his head upright and facing the camera. Change one thing only, his expression: <the look, from below>
```

| | The look |
| --- | --- |
| PN6a (yell) | yelling in fury. Mouth wide open, teeth showing, eyebrows hard down, red in the face. |
| PN6b (squint) | squinting suspiciously. One eye narrowed almost shut, the other wide, mouth pulled to one side. |
| PN6c (shock) | shocked. Eyes as wide as they will go behind his glasses, eyebrows right up, mouth dropped open in a round O. |
| PN6d (dazed) | dazed, as if knocked flat a moment ago. Eyes unfocused and crossed, glasses knocked crooked, mouth hanging slack. |
| PN6e (fume) | fuming. Bright red in the face, teeth gritted, eyebrows hard down, a vein standing out on his forehead. |

```text
Edit this photo. Keep this man exactly as he is, the same lighting, the same background and the same framing, but show him from directly behind: the back of his bald head with its grey fringe of hair, the backs of his ears, his collar and the back of his white shirt. His head upright. Nothing covers his head or neck.
```

**PN7. His body: looking for him** (five poses on one sheet; his head will
be taken off)

```text
Five full-length photographs of the same man, side by side with wide clear gaps between them, on one plain flat light-grey studio background. He wears a white short-sleeved shirt, a narrow dark blue tie, grey trousers and black shoes. First: stomping angrily to the right, fists clenched, mid stride. Second: the next stride. Third: standing leaning forward to the right, one hand raised flat above his eyebrows to shade his eyes, the other on his hip, searching. Fourth: seen from directly behind, feet apart, both hands on his hips. Fifth: standing facing right, pointing straight ahead at somebody with his arm out. His whole body is in frame from head to feet in every one, and nothing covers his head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**PN8. His body: bowled over** (four poses on one sheet)

```text
Four full-length photographs of the same man in the same white shirt, tie, grey trousers and black shoes, side by side with wide clear gaps between them, on one plain flat light-grey studio background. Comic, like a silent film. First: knocked clean off his feet, in mid-air, arms and legs flung out. Second: lying flat on his back on the floor, his head to the left, knees up and feet in the air. Third: sitting up on the floor, legs out in front of him to the right, propped on his hands behind him, dazed. Fourth: standing facing the camera, both arms flung out wide with the palms up: what just happened? His whole body is in frame from head to feet in every one, and nothing covers his head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**PN9. Bill's body, in the store's apron** (two poses on one sheet; his
head will be his own face)

```text
Two full-length photographs of the same young man, side by side with a wide clear gap between them, on one plain flat light-grey studio background. He wears a white short-sleeved shirt under a red work apron, brown trousers and brown shoes. First: standing on top of a small grey metal step stool, reaching up with his right arm to put a paint can on a high shelf, his other arm at his side. Second: standing on the same step stool facing the camera, one hand on his hip, looking down at somebody. His whole body is in frame from head to feet in both, his hair is short, and nothing covers his head or neck. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**PN10. The paint cans and the step stool**

```text
Two things photographed side by side with a wide clear gap between them, on one plain flat light-grey background. First: a pyramid of ten one-gallon paint cans on a low wooden pallet, four on the bottom row, then three, two and one, their labels in red, blue, yellow, green and white, with a small yellow cardboard SALE sign on a stick beside them. Second: a small grey metal two-step stool, side on. Soft even light, no shadows on the background. No other text. Wide 16:9 image.
```

## Sound

All of it is made up from notes and hisses, in `sounds.ts`. Nobody has heard
any of it: whether a sound is the right sound is for the owner to say, in the
preview.

How loud each came out (`tools/test/listen.cjs`, on the effects channel by
itself, where the mouth "bonk" reads 0.195; they are reached as
`window.__penguin.strike()` and so on). Measured on the master instead,
everything quiet reads about 0.09, which is the music underneath, not the
sound: measure these on `sfx`.

| Sound | When | Loudest 46 ms |
| --- | --- | --- |
| `step` | each stride of the run up | about 0.06 to 0.14 (it is noise, and reads differently each time) |
| `flop` | down on his belly | 0.22 |
| `glide` | along the floor, every 0.08 s of the slide: louder and higher the faster he goes | 0.06 nearly stopped, 0.11 at 40%, 0.15 at 70%, 0.19 flat out |
| `squeak` | he comes to a stop | 0.14 |
| `strike` | into the manager: the pins going down | 0.26 |
| `thud` | the manager lands on his back | 0.30 |
| `spring` | up off the floor | 0.20 |
| `whistle` | strolling off | 0.13 |
| `grumble` | the manager, muttering | 0.10 |
| `hey` | he has seen something | 0.14 |
| `glimpse` | ...and a sting with it | 0.10 |
| `scurry` | back behind the cans | 0.11 |
| `steam` | out of his ears, at the end | 0.20 |

Borrowed as they are from the game's own sound: `tick` (the manager is about
to turn round), `busted` (caught) and `win` (the end).
