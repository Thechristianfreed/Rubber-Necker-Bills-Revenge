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

Christian and Branson are children here, with their faces as they are now
(as Chad and Shane are five-year-olds with theirs, and Curt and Stephanie
children in "Take 'em for a ride"). In the story she only said it; in the
game she does it.

**What is made up, and is the owner's to put right:** everything said
("WE'RE LATE AGAIN!", "HOLD ON, BOYS. I'M GONNA PEEL OUT AND OPEN THE
DOOR...", "...AND YOU TWO TUCK 'N ROLL ALL THE WAY TO CLASS!", her "HA HA HA
HA!", the teacher's "RIGHT ON TIME, BOYS." and "YOU'RE LATE!"); the
Suburban's color (dark green); what the boys have on (Christian a red T-shirt
and khaki shorts, Branson a light blue T-shirt and jeans, a backpack each);
how old they look (about eight, both); that they are in the same classroom,
and that it is Room 8; that Branson rolls behind and does what his brother
does; everything on the way (the crossing guard, the kerb, a backpack, the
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
GONNA PEEL OUT AND OPEN THE DOOR..." "...AND YOU TWO TUCK 'N ROLL ALL THE WAY
TO CLASS!", and she laughs; they look at each other. Then she does: the back
wheels spin and smoke (SCREEEECH!), the back door flies open (TUCK 'N ROLL!),
out they come rolled up into balls, one and then the other, and she roars off
laughing.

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
Suburban goes by, honking, and Mom is still laughing.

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
the stars last (`KNOCKED`, `DAZED`), the puddle (`SPLASHED`), and when the
bell goes (`BELL`, from the moment they are out of the car). What is in the
way and how big (`SPECS`, `COURSE`), and where (`WAY` in `layout.ts`).

## Pictures

Everything is cut paper for now (`art.ts`), but what the game borrows:
the street of houses from the paper route (`houses`), the road and the
pavement (`asphalt`, `sidewalk`, `lawn`, the road lines), the hallway photo
from the bully's locker (`hallway`), the bluebirds and the puffs of smoke,
the words BONK, SMACK, CRASH and SPLAT, and everybody's faces: Stephanie's
calm, talking, smug and laugh, and Christian's and Branson's calm, worried,
shocked, yell, ouch, dazed, disgusted, laugh, smug, smile and cry. Nothing
new is needed of them.

What the prompts below would replace, with the key each becomes (`PIECES`
in `index.ts`, cut by `cut.py`, as in the other games):

| Prompt | What it is in the game |
| --- | --- |
| TR1 | `tucknroll_sub`, and its back door cut out of it as a piece of its own (`tucknroll_sub_door`), with the doorway behind it darkened. Its own wheels: the paper ones that turn are left off. |
| TR2 | `tucknroll_ball_christian`, `tucknroll_ball_branson`, heads off |
| TR3 | `tucknroll_sit_christian`, `tucknroll_sit_branson`, heads off |
| TR4 | `tucknroll_guard` and `tucknroll_stop` (the sign cut from her hand) |
| TR5 | `tucknroll_school` (a strip) |
| TR6 | `tucknroll_room` (a strip) and `tucknroll_board` |
| TR7 | `tucknroll_kid0` to `tucknroll_kid3` |
| TR8 | `tucknroll_mate0`, `tucknroll_mate1` |
| TR9 | `tucknroll_teacher`, `tucknroll_teacher_point` |
| TR10 | `tucknroll_sign` (lettered by the game), `tucknroll_backpack`, `tucknroll_can`, `tucknroll_sprinkler`, `tucknroll_flag` |
| TR11 | `tucknroll_bucket`, `tucknroll_wetfloor`, `tucknroll_table`, `tucknroll_desk`, `tucknroll_chair` |

Meant to stay paper: the walls in cross-section and their doors, the clock
and the bell, the crosswalk, the puddle, the spray, the skid marks, the
window and what is seen through it, the books, the tardy slip, and the words.

### The prompts

**TR1. The Suburban** (the color is a guess: say which it was)

```text
A photograph of a 2002 Chevrolet Suburban, dark green, seen exactly side on, facing the right of the picture, on a plain flat light-grey studio background. All four doors shut, the windows tinted dark, a roof rack, chrome-and-grey bumpers. The whole vehicle is in frame, wheels and all. Soft even light, no shadows on the background. No people, no text, no number plate, no borders. Wide 16:9 image.
```

**TR2. Christian and Branson, rolled up** (two on one sheet)

```text
Two photographs of two boys of about eight, side by side with a wide clear gap between them, on one plain flat light-grey studio background. Each is curled up in a tight ball as if about to roll, seen exactly from the side, facing the right of the picture: knees pulled up hard against his chest, both arms wrapped round his shins, his chin resting on top of his knees and his face turned to the camera, a school backpack on his back. First: a red T-shirt, khaki shorts, white trainers, a navy backpack. Second: a light blue T-shirt, blue jeans, white trainers, an orange backpack. Their whole bodies are in frame, and nothing covers their heads or necks. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**TR3. Christian and Branson, at their desks** (two on one sheet)

```text
Two photographs of two boys of about eight, side by side with a wide clear gap between them, on one plain flat light-grey studio background. Each sits on a plain stool hidden under him, seen exactly from the side, facing the right of the picture, sitting up straight with his feet on the floor and one forearm resting forward at the height of a school desk, his face turned to the camera, a little dazed. First: a red T-shirt, khaki shorts, white trainers. Second: a light blue T-shirt, blue jeans, white trainers. Their whole bodies are in frame, and nothing covers their heads or necks. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**TR4. The crossing guard**

```text
A full-length photograph of a school crossing guard, a woman of about fifty, on a plain flat light-grey studio background, seen from the side, facing the left of the picture. She wears a fluorescent orange safety vest with silver stripes over a white shirt, navy trousers, black shoes and a white cap. She leans forward with one arm stretched out in front of her, low, at the height of a child's head, holding a red octagonal STOP paddle out on its handle, firmly, as if to say stop. Her whole body and the whole sign are in frame. Soft even light, no shadows on the background. No other text, no borders. Tall 3:4 image.
```

**TR5. Placer Elementary, from the front**

```text
A wide photograph of the front of a one-storey American elementary school built in the 1970s, seen straight on from across its lawn, on a sunny morning: a long low building of red-brown brick with a flat roof and a white fascia, and a long row of tall classroom windows with white frames. Only the building, from the bottom of its walls to a strip of blue sky above the roof; the ground in front of it is cut off by the bottom of the picture. No people, no cars, no signs, no doors, no text. Very wide 21:9 image.
```

**TR6. The classroom wall**

```text
A wide photograph of the front wall of an American elementary school classroom in the early 2000s, seen straight on, with nobody in it: a pale green painted block wall, a big green chalkboard in a wooden frame with a chalk tray (the board wiped clean), a strip of alphabet cards along the top of the wall, a round white wall clock, a brown baseboard, and a pale speckled tile floor running across the bottom fifth of the picture. No desks, no people, no windows, no doors. Very wide 21:9 image.
```

**TR7. Four children in the hall** (four on one sheet)

```text
Four full-length photographs of four different American schoolchildren of about eight, side by side with wide clear gaps between them, on one plain flat light-grey studio background, early 2000s: a boy in a yellow T-shirt, a boy in a green T-shirt, a girl with long fair hair in a pink T-shirt, a boy in a blue T-shirt, all in jeans and white trainers. Each stands facing the left of the picture, turned a little towards the camera, arms by his or her sides, looking surprised. Their whole bodies are in frame, about the same size. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**TR8. Two others in the class** (two on one sheet)

```text
Two photographs of two American schoolchildren of about eight, side by side with a wide clear gap between them, on one plain flat light-grey studio background, early 2000s: a girl with brown hair in a green T-shirt, and a boy with short black hair in a yellow T-shirt, both in jeans. Each sits on a plain stool hidden under them, seen exactly from the side, facing the right of the picture, one forearm resting forward at the height of a school desk, looking at the camera. Their whole bodies are in frame. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**TR9. The teacher** (two on one sheet)

```text
Two full-length photographs of the same elementary school teacher, a woman of about forty with brown hair to her shoulders and glasses, in a pale pink blouse and a long navy skirt, side by side with a wide clear gap between them, on one plain flat light-grey studio background. First: standing facing the camera, arms folded, unimpressed. Second: the same, pointing straight up with one finger, as if at a clock on the wall above her. Her whole body is in frame in both. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**TR10. Things outside the school** (five on one sheet)

```text
Five things photographed side by side with wide clear gaps between them, on one plain flat light-grey studio background: a low school sign on a red brick base with a blank navy-blue panel and no words on it; a child's red school backpack lying on its side; a green metal dustbin with its lid on; a small yellow-and-green lawn sprinkler; and a tall white flagpole with an American flag flying from the top, the whole pole in frame. Each whole thing is in frame, seen from the side. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**TR11. Things inside the school** (five on one sheet)

```text
Five things photographed side by side with wide clear gaps between them, on one plain flat light-grey studio background, seen exactly from the side: a yellow janitor's mop bucket on wheels with a mop standing in it; a yellow plastic "CAUTION WET FLOOR" A-frame sign; a long folding table on thin metal legs, with stacks of colorful children's books standing on it; an empty school desk with a wooden top and a book box under it; and an empty blue plastic school chair. Each whole thing is in frame. Soft even light, no shadows on the background. No other text, no borders. Wide 16:9 image.
```

### Faces

Everybody's own, from their set (`docs/characters.md`): Stephanie's calm,
smile, talking, smug and laugh; Christian's and Branson's calm, worried,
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
