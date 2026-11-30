# Tuck 'n Roll

Mom peels out in the Suburban outside Placer Elementary, opens the back door,
and Christian and Branson tuck 'n roll all the way to the classroom, before
the bell. Its short name is `tucknroll`.

## The story

In the owner's words (29 November 2026):

> Setting: the road to school (Placer Elementary)
>
> We would often be late getting dropped off to school and my mother
> (Stephanie) used to think the funniest thing in the world was the tell us
> that she was going to peel out in the 2002 Chevy Suburban and while it
> peeled out she was going to open up the door and Branson and I (Christian)
> would "Tuck n Roll" all the way to the classroom.
>
> I want to make a game of this where the gameplay is Branson and Christian
> rolling from the road into the classroom

Christian and Branson are five here (the owner's word), with their faces as
they are now (as Chad and Shane are five-year-olds with theirs, and Curt and
Stephanie children in "Take 'em for a ride"), and in the same classroom. In
the story she only said it; in the game she does it.

What the owner has said since (29 November 2026):

- The Suburban was the factory color, **Light Pewter Metallic**.
- They were **five**, and wear **what a five-year-old wore in the late
  nineties**: Christian a red T-shirt with a navy band across the chest,
  baggy denim shorts and a navy backpack; Branson a teal T-shirt with purple
  stripes under denim overall shorts, and an orange backpack; both in white
  Velcro sneakers that light up. (Which of them wears which is made up.)
- **Both in the same classroom.**
- **The last thing Mom says before they are out of the car is "TUCK 'N ROLL,
  TUCK 'N ROLL!"**, and nothing after it to end the sentence. (She laughs as
  she drives off, once they are out.)

**What is made up, and is the owner's to put right:** the rest of what is
said ("WE'RE LATE AGAIN!", "HOLD ON, BOYS. I'M GONNA PEEL OUT AND OPEN THE
DOOR...", her "HA HA HA HA!", the teacher's "RIGHT ON TIME, BOYS." and
"YOU'RE LATE!"); that it is a kindergarten, and Room 8; that Branson rolls
behind and does what his brother does; everything on the way (the crossing guard, the kerb, a backpack, the
sprinkler and its puddle, a dustbin, the janitor's bucket, the book fair,
four children in the hall, the wet floor sign); that school starts at 8:00;
the teacher; and Mom going by outside the classroom window at the end, still
laughing. All of the lines are at the top of `TucknrollMini.ts`; where
everything is along the way is `WAY` in `layout.ts`.

**By itself:** https://claude.ai/artifact/WztBofwtrvdPD28NweKMQe (built with
`node tools/make_preview.mjs <out>/tucknroll.html --only tucknroll`, and
published from the same file each time, which keeps the address).

## How it plays

It waits for the story at the start (`timed = false`), and then the clock
that counts is the school's: the clock at the top right, a minute to eight,
with its second hand on its way round to the bell (the red is what is left).

**The Suburban.** It pulls up on the street from the paper route. Mom at the
wheel, the two of them in the back. "WE'RE LATE AGAIN!" "HOLD ON, BOYS. I'M
GONNA PEEL OUT AND OPEN THE DOOR..." and, as she peels out, "TUCK 'N ROLL,
TUCK 'N ROLL!": the back wheels spin and smoke (SCREEEECH!), and she whips it
round in a snapping U-turn, sliding. Seen from the side, the Suburban slides
forward and over into the far lane in half a circle (further off as it goes,
so higher up the page and smaller), swinging round as it goes from side on,
to facing away, to side on the other way, its back end coming round ahead of
it and leaning; and its wheels leave curved black rubber on the road all the
way round. The back door flies open in the swing of it, and the swing throws
them out, rolled up into balls, one and then the other, towards the school
and faster than they can roll (they slow down to rolling speed); and she
roars off back the way she came, in the far lane, laughing. (The owner's
wish, 30 November 2026: a U-turn drift that slides in an arc, so that the
swing of it is what throws them.)

**The roll.** From the road to the classroom, seen from the side, one long
way: the road (with a crosswalk), the kerb, the school's front walk past the
sign and the flagpole, BAM through the front doors, the hallway (the lockers
from the bully's locker), and through the classroom door. **Tap to hop.**

- Hop over: the kerb, a backpack, a dustbin, the janitor's bucket, the wet
  floor sign. Run into one and he is knocked back and sees stars (bluebirds),
  and it goes flying (but the kerb, which he climbs over after).
- Roll under, and do not hop: the crossing guard's STOP sign, held out low,
  and the book fair's table. A hop goes into it: SMACK (the sign spins; the
  books go everywhere).
- The puddle in front of the sprinkler: hop it, or go through it, which
  slows him down (SPLASH).
- Four children in the hall: straight through them, like skittles (STRIKE!).
  No harm done, and no time lost.

Christian is in front, and is the one the player hops. Branson rolls behind
him and hops wherever he hopped; when Christian stops short, Branson rolls
into the back of him.

A careful run gets to the classroom door with about three and a half
seconds to spare: two things run into, and a little over. Each one costs
about a second and a quarter, and the puddle about half a second.

**On time.** They roll in, up and over into their own desks (Branson's is
nearer the door), and sit there seeing stars. The bell. The teacher points
at the clock: "RIGHT ON TIME, BOYS." (ON TIME!). Outside the window the
Suburban comes by, its back door shut again, and stops with Mom at the
wheel in the window: she honks, and she is still laughing (the owner's wish).
Then she drives on.

**Late.** The bell goes while they are still on their way, and the
classroom door swings shut. They roll into it (SPLAT), and sit there
crying; "YOU'RE LATE!" from behind it (TARDY!), and a tardy slip each comes
out under the door.

The two bots: the careful one hops everything just in time and rolls under
the sign and the table. The careless one hops into the crossing guard's
sign, hops too late at the backpack and the bucket, and goes through the
puddle; it gets there just after the bell.

Tuning, at the top of `TucknrollMini.ts`: how fast they roll and get back up
to speed (`SPEED`, `ACCEL`), the hop (`HOP`, `GRAV`), how long a knock and
the stars last (`KNOCKED`, `DAZED`), the puddle (`SPLASHED`), how fast the
swing throws them out and how quickly they slow from it (`THROWN`, `SLOWS`),
the U-turn (`ARC`: how far it slides forward and over, how long it takes,
how far round its back end is ahead of it, and when they are thrown out),
when the bell goes (`BELL`, from the moment they are out of the car), and
how big Mom's Suburban is in the window at the end and how long she stops
there (`PASS_SIZE`, `PASS_HOLD`). What is in the
way and how big (`SPECS`, `COURSE`), and where (`WAY` in `layout.ts`).

## Pictures

**Every picture is a photo now**, but the few meant to stay paper. The owner
made TR1 to TR11 from the prompts below with Gemini Spark (29 November 2026,
in his Drive: "Home Movie Assets", "Tuck n Roll"), and `cut.py` cut them. They
are kept as they came in `art-src/games/tucknroll` (`TR1-suburban.jpg` and so
on), with Adobe's answers beside them (`-cutout.png`, the background off;
`-headmask.png`, a boy's head selected; `TR4-guard-signmask.png`, the STOP
sign). What went to Adobe is each boy by himself, cut off his sheet and made
twice the size (`PEOPLE` in `cut.py`; `cut.py send <folder>` writes them out
again), and the other sheets whole. Adobe could not find the heads of the
boys sitting down by themselves, so those two were selected on the whole of
TR3 (`TR3-sitting-headmask-left.png`, `-right.png`), and `cut.py` brings each
to the boy's own picture. TR5 and TR6 are places, and went nowhere.

Where each photo is held, how big it is drawn and where a chin goes is
written by `cut.py` into `cut.ts`; `fit.ts` hands the game those numbers, or
the paper stand-in's where a photo has not come (a page that cannot fetch
its pictures plays in paper, and plays the same).

| Prompt | What it is in the game |
| --- | --- |
| TR1 | `tucknroll_sub`, with its back door cut out of it by its outline as a piece of its own (`tucknroll_sub_door`, which swings open) and the doorway behind darkened, with the back of the seat in it; and one of its own wheels, round, cut out to turn over the ones in the picture (`tucknroll_wheel`). The heads in its windows are cut off at the foot of each window, so that they are inside it. |
| TR2 | `tucknroll_ball_christian`, `tucknroll_ball_branson`, heads off. Each turns round the middle of all of him, and is as big as a ball 74 across. |
| TR3 | `tucknroll_sit_christian`, `tucknroll_sit_branson`, heads off, held where they sit, at the size that puts the seat 44 above the floor. |
| TR4 | `tucknroll_guard`, and her STOP sign by itself (`tucknroll_stop`), held at her grip on its handle, drawn half as big again as it is in her hand, and spun when somebody hops into it |
| TR5 | `tucknroll_school`: from the roof to the foot of the walls, beside itself turned round, so that it repeats |
| TR6 | `tucknroll_room`: the whole front wall, with its own board (the game writes on it in chalk); the calendar, the weather, the numbers and the wall clock painted out with the plain wall, where the window goes (and the game has its own clock); the floor made deeper with the same floor turned over under it |
| TR7 | `tucknroll_kid0` to `tucknroll_kid3` |
| TR8 | `tucknroll_mate0`, `tucknroll_mate1`, held where they sit |
| TR9 | `tucknroll_teacher`, `tucknroll_teacher_point` |
| TR10 | `tucknroll_sign` (lettered PLACER ELEMENTARY by the game, in the blue of it), `tucknroll_backpack`, `tucknroll_can`, `tucknroll_sprinkler`, `tucknroll_flag` |
| TR11 | `tucknroll_bucket` (sized by the bucket; the mop sticks up out of it), `tucknroll_wetfloor`, `tucknroll_table` (by the underside of its top), `tucknroll_desk` (its top as high as a boy's hand rests), `tucknroll_chair` (by its seat; it faced the other way, and is turned round) |

The classroom was laid out again round the photo of its wall: the desks
under the board, the teacher at its right-hand end, the window where the
posters were (`ROOM` in `layout.ts`).

Still paper, and meant to be: the walls in cross-section and their doors,
the clock and the bell, the crosswalk, the kerb, the puddle, the spray, the
skid marks, the window and what is seen through it, the books, the tardy
slip, and the words. What the game borrows: the street of houses from the
paper route (`houses`), the road and the pavement (`asphalt`, `sidewalk`,
`lawn`, the road lines), the hallway photo from the bully's locker
(`hallway`), the bluebirds and the puffs of smoke, the words BONK, SMACK,
CRASH and SPLAT, and everybody's faces: Stephanie's calm, talking, smug,
yell and laugh, and Christian's and Branson's calm, worried, shocked, yell,
ouch, dazed, disgusted, laugh, smug, smile and cry.

### The prompts

All eleven in one go, for Gemini Spark, which made them and saved them in
the owner's Drive, in "Home Movie Assets", in a folder of their own called
"Tuck n Roll" (each file named by its code, "TR1 The Suburban.png" and so on).
From there they went into `art-src/games/tucknroll`, and through Adobe and
`cut.py` (`docs/cutting.md`).

The two boys are generated whole and their heads are taken off: their own
faces from the set go on at the chin. The backgrounds are plain so that
Adobe can lift each one off; the Suburban's is sky blue, so that a light
silver car stands out from it.

```text
Please make 11 images for me, one at a time, from the 11 prompts below (TR1 to TR11). Each prompt is an image of its own: never put two prompts into one image. Where a prompt asks for several people or things side by side, they all go together in that one image. Follow each prompt exactly, and do not add any words, captions, labels, logos, watermarks or borders unless the prompt asks for them.

When all 11 are made, go to my Google Drive, open the folder called "Home Movie Assets", make a new folder inside it called "Tuck n Roll", and save all 11 images into "Tuck n Roll", each named with its code and name exactly as in its heading below (for example "TR1 The Suburban.png"). Put them nowhere else, and tell me when all 11 are saved.

TR1 The Suburban
A photograph of a 2002 Chevrolet Suburban LS in GM's factory Light Pewter Metallic paint (a light, warm silver-grey), with dark grey plastic trim along the bottom of the doors and the bumpers, seen exactly side on, facing the right of the picture, on a plain flat sky-blue studio background. All four doors shut, the windows tinted dark, a black roof rack. The whole vehicle is in frame, wheels and all. Soft even light, no shadows on the background. No people, no text, no number plate. Wide 16:9 image.

TR2 The boys rolled up
Two photographs of two American boys of about five, in the late 1990s, side by side with a wide clear gap between them, on one plain flat light-grey studio background. Each is curled up in a tight ball as if about to roll, seen exactly from the side, facing the right of the picture: knees pulled up hard against his chest, both arms wrapped round his shins, his chin resting on top of his knees and his face turned to the camera, a small school backpack on his back. First boy: a red T-shirt with a wide navy band across the chest, baggy denim shorts, white Velcro sneakers with light-up soles, a navy backpack. Second boy: a teal T-shirt with purple stripes under denim overall shorts, white Velcro sneakers with light-up soles, an orange backpack. Their whole bodies are in frame, and nothing covers their heads or necks. Soft even light, no shadows on the background. Wide 16:9 image.

TR3 The boys at their desks
Two photographs of two American boys of about five, in the late 1990s, side by side with a wide clear gap between them, on one plain flat light-grey studio background. Each sits on a plain low stool hidden under him, seen exactly from the side, facing the right of the picture, sitting up straight with his feet on the floor and one forearm resting forward at the height of a small school desk, his face turned to the camera, a little dazed. First boy: a red T-shirt with a wide navy band across the chest, baggy denim shorts, white Velcro sneakers with light-up soles. Second boy: a teal T-shirt with purple stripes under denim overall shorts, white Velcro sneakers with light-up soles. Their whole bodies are in frame, and nothing covers their heads or necks. Soft even light, no shadows on the background. Wide 16:9 image.

TR4 The crossing guard
A full-length photograph of a school crossing guard in the late 1990s, a woman of about fifty, on a plain flat light-grey studio background, seen from the side, facing the left of the picture. She wears a fluorescent orange safety vest with silver stripes over a white shirt, navy trousers, black shoes and a white cap. She leans forward with one arm stretched out in front of her, low, at the height of a small child's head, holding a red octagonal STOP paddle out on its handle, firmly, as if to say stop. Her whole body and the whole sign are in frame. Soft even light, no shadows on the background. No text other than STOP on the sign. Tall 3:4 image.

TR5 Placer Elementary from the front
A wide photograph of the front of a one-storey American elementary school built in the 1970s, seen straight on from across its lawn, on a sunny morning: a long low building of red-brown brick with a flat roof and a white fascia, and a long row of tall classroom windows with white frames. Only the building, from the bottom of its walls to a strip of blue sky above the roof; the ground in front of it is cut off by the bottom of the picture. No people, no cars, no signs, no doors, no text. Very wide 21:9 image.

TR6 The classroom wall
A wide photograph of the front wall of an American kindergarten classroom in the late 1990s, seen straight on, with nobody in it: a pale green painted block wall, a big green chalkboard in a wooden frame with a chalk tray (the board wiped clean), a strip of alphabet cards along the top of the wall, a round white wall clock, a brown baseboard, and a pale speckled tile floor running across the bottom fifth of the picture. No desks, no people, no windows, no doors. Very wide 21:9 image.

TR7 Four children in the hall
Four full-length photographs of four different American kindergarten children of about five, in the late 1990s, side by side with wide clear gaps between them, on one plain flat light-grey studio background: a boy in a yellow T-shirt and jeans, a boy in a green T-shirt and jeans, a girl with long fair hair in a pink T-shirt and denim overalls, and a boy in a blue T-shirt and jeans, all in white sneakers. Each stands facing the left of the picture, turned a little towards the camera, arms by their sides, looking surprised. Their whole bodies are in frame, all about the same size. Soft even light, no shadows on the background. Wide 16:9 image.

TR8 Two others in the class
Two photographs of two American kindergarten children of about five, in the late 1990s, side by side with a wide clear gap between them, on one plain flat light-grey studio background: a girl with brown hair in a green T-shirt and jeans, and a boy with short black hair in a yellow T-shirt and jeans. Each sits on a plain low stool hidden under them, seen exactly from the side, facing the right of the picture, one forearm resting forward at the height of a small school desk, looking at the camera. Their whole bodies are in frame. Soft even light, no shadows on the background. Wide 16:9 image.

TR9 The teacher
Two full-length photographs of the same kindergarten teacher in the late 1990s, a woman of about forty with brown hair to her shoulders and glasses, in a pale pink blouse and a long navy skirt, side by side with a wide clear gap between them, on one plain flat light-grey studio background. First: standing facing the camera with her arms folded, unimpressed. Second: the same, pointing straight up with one finger, as if at a clock on the wall above her. Her whole body is in frame in both. Soft even light, no shadows on the background. Wide 16:9 image.

TR10 Things outside the school
Five things photographed side by side with wide clear gaps between them, on one plain flat light-grey studio background: a low school sign on a red brick base with a blank navy-blue panel and no words on it; a child's red school backpack lying on its side; a green metal trash can with its lid on; a small yellow-and-green lawn sprinkler; and a tall white flagpole with an American flag flying from the top, the whole pole in frame. Each whole thing is in frame, seen from the side. Soft even light, no shadows on the background. Wide 16:9 image.

TR11 Things inside the school
Five things photographed side by side with wide clear gaps between them, on one plain flat light-grey studio background, each seen exactly from the side: a yellow janitor's mop bucket on wheels with a mop standing in it; a yellow plastic "CAUTION WET FLOOR" A-frame sign; a long folding table on thin metal legs with stacks of colorful children's books standing on it; an empty small kindergarten desk with a wooden top and a book box under it; and an empty small blue plastic kindergarten chair. Each whole thing is in frame. Soft even light, no shadows on the background. No text other than the words on the wet floor sign. Wide 16:9 image.
```

### Faces

Everybody's own, from their set (`docs/characters.md`): Stephanie's calm,
smile, talking, smug, yell and laugh; Christian's and Branson's calm, worried,
shocked, yell, ouch, dazed, disgusted, laugh, smug, smile and cry. Nothing
new is needed. (A photo of either of them as a boy, if there is one, would be
a face of its own for this game.)

## Sound

All of it is made up from notes and hisses, in `sounds.ts`. Nobody has heard
any of it: whether a sound is the right sound is for the owner to say, in
the preview. A real "tuck 'n roll!" or a laugh from Mom would go in as
`public/sfx/tucknroll-<name>.mp3`.

On the effects channel, where the mouth "bonk" reads 0.19 (each measured by
its loudest 46 ms with `tools/test/listen.cjs`; they are reached as
`window.__tucknroll.hop()` and so on):

| Sound | When | Loudest 46 ms |
| --- | --- | --- |
| `idle` | the Suburban pulling up | 0.13 |
| `screech` | the peel-out: the wheels spinning on the spot | 0.17 |
| `roar` | and away she goes | 0.21 |
| `door` | the back door flung open | 0.20 |
| `roll` | a thump each time round (meant to be under everything) | 0.12 |
| `hop` | a hop | 0.17 |
| `land` | landing again (often, so quiet) | 0.10 |
| `thump` | Branson rolling into the back of his brother | 0.19 |
| `splash` | through the puddle | 0.23 |
| `clatter` | something knocked flying | 0.19 |
| `strike` | the four children in the hall | 0.18 |
| `bam` | through the front doors | 0.20 |
| `slam` | the classroom door, shut at the bell | 0.24 |
| `bell` | the school bell | 0.21 |
| `plop` | sitting down hard | 0.21 |
| `haha` | Mom, laughing | 0.19 |
| `honk` | the Suburban's horn, outside the window | 0.14 |
| `noo` | the two of them, shut out | 0.21 |

Borrowed as they are from the game's own sound: `bonk` (running into
something), `ouch` (a child bowled over), `splat` (into the shut door),
`whoosh` (out of the car), `tick` (the last five seconds before the bell).
