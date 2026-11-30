# Cubicle prison

Christian and Branson's office, the dump all round it, and a boss called Dan.
Its short name is `cubicle`.

## The story

In the owner's words (29 November 2026):

> Setting Christian and Branson's office.
>
> Christian and Branson work in an office that is surrounded by the dump on 3
> sides. It is a bleak windowless cubicle prison lit by buzzy pulsating
> fluorescent lights. Christian cannot stay in his seat. Turns out he has
> severe ADHD and no matter how hard he tries he cannot stay in his seat.
> Branson must help.
>
> The gameplay should be something like trying to wrestle Christian into his
> office chair, chain him to his cubicle, or launch Adderall / Vyvanse into his
> mouth using some sort off office sling shot before their boss Dan gets too
> angry the uploaded images show a satellite shot of the office and the second
> image shows blue squiggles for every portion of the surrounding that is giant
> landfill mountains of trash. The third image is their boss Dan and his wife:
> Ms. Elevator Controls

He sent three pictures with it: a satellite map of the office (the pin
"Work"), the same map with the dump scribbled over in blue (north of the
office, east of it, and south of it, down to Fruitridge Road), and a photo of
Dan in a navy suit standing beside an elevator's stainless-steel control panel
that has a green dress hung on it: his wife, Ms. Elevator Controls.

She was in the game at first, on the wall by Dan's door, and the owner had her
taken out (29 November 2026): "it serves no narrative purpose". Adobe's
selection of her is still beside the photo, and nothing is cut from it.

The photo of Dan is in the game (`art-src/games/cubicle/DAN-dan-and-wife.jpg`,
and what Adobe made of it beside it). The two maps are not: they are Google's
pictures. The map in the game is drawn from them, in paper (the office park,
the railway down the left, the road along the bottom with its name on it, and
the dump in mountains on the three sides he drew), until a picture of it is
made from the prompt below.

**By itself:** https://claude.ai/artifact/Wv2C4rzbqdNVpVaHccY45R (built with `node tools/make_preview.mjs <out>/cubicle.html --only cubicle`, and published from the same file each time, which keeps the address).

**In the owner's words** (29 November 2026), and so not to be changed: the first
thing Christian says once he is chained down, "DID YOU KNOW OPOSSUMS CAN'T GET
RABIES?...", and what he says to Dan once he is working, as he hands him a
printout: "HERE I DID THAT EXCEL SPREADSHEET ON THE REPORTS FOR ALPHABETIZING
YOUR REPORT ABOUT THE REPORTING TOOL."

**What is made up, and is the owner's to put right:**

- what everybody wears: Christian a light blue shirt and grey trousers,
  Branson a green polo shirt and jeans (only the paper bodies; Dan's is his
  photo);
- that the three things the owner suggested come one after another: tackle
  him and wrestle him into the chair, chain him to it, and then the pills
  (the Adderall first, the Vyvanse second);
- that the office slingshot is two yellow pencils taped into a Y with a red
  rubber band;
- that Dan's temper goes up a floor at a time, like an elevator: on a dial
  over his door (G to 9, and then the red), with an elevator's bell at every
  floor; and that when it gets to the top he fires them both, and they are
  flung out onto the dump;
- that Dan never stops smiling (his photo is a smile) and only goes redder,
  and what he says on the way up: "CHRISTIAN?", "BRANSON. HANDLE IT.", "I'M
  NOT MAD.", "I AM VERY CALM.", "BRANSON!" when a pill hits him, "YOU'RE BOTH
  FIRED!", and "NOW THAT'S WHAT I LIKE TO SEE." when Christian hands him the
  spreadsheet;
- Christian's "OOH!" at a fly, his "HI DAN!" when he gets near him, the rest of
  what he chatters chained to his chair after the opossums ("WE SHOULD START A
  PODCAST!" and the others, at the top of `CubicleMini.ts`), and "...WAIT. WHAT
  WAS I SAYING?" after the first pill;
- the poster of a window on the wall of the room that has none, the water
  cooler, the TPS report pinned to his cubicle, and the bottle of Vyvanse with
  his name on it.

## How it plays

There is no clock but Dan (`timed = false`): his temper is always going up,
faster the further Christian is from his chair, and if it gets to the top
the game is lost. It is won when Christian is working.

**From the air.** The map: "THE OFFICE." (the pin drops in: WORK), and "THE
DUMP. ON THREE SIDES." (a tag on each). Down onto the pin, and in.

**The office.** The lights come on the way fluorescent lights do, and do not
stop buzzing, pulsing and now and then flickering. Christian at his desk,
typing; Branson by the water cooler; Dan by his door.
"CHRISTIAN CANNOT STAY IN HIS SEAT." A fly.
"OOH!" BOING: he is out of his chair.

1. **Tackle him.** He is all over the office: dancing on his desk, crouched on
   top of his cubicle, hanging from the lights, standing on the water cooler,
   and right up next to Dan ("HI DAN!", which does not help). **Tap him** and
   Branson dives at him; tap where he is not and Branson lands on his face
   (WHIFF). Got him: the two of them are a cloud of dust with arms and legs
   out of it. **Tap fast** to wrestle him across the office into his chair
   (he drags it back if the taps stop). SIT!
2. **Chain him to it.** **Go round and round him with a finger** (the space bar
   is half a turn) and Branson walks round and round the chair with a chain:
   every half a turn is another turn of chain, five of them. Stop, and he
   wriggles out of one. Then the padlock: CLICK.
3. **Dose him.** He is chained down and still going: rolling his chair about,
   bouncing, and talking without a breath ("DID YOU KNOW OPOSSUMS CAN'T GET
   RABIES?..."). Branson has the office slingshot.
   **Press anywhere and pull back, and let go**: dots show where the pill will
   go. Anywhere on his head and it counts (he never stops talking, so his mouth
   is always open: GULP). Under his chin, or past him onto the floor (MISSED),
   or into Dan (BONK), and it does not, and Dan's temper goes up again. The
   Adderall first, which slows him down; then the Vyvanse.

Then he stops, stares, turns to his computer and types faster than anybody
has ever typed, paper flying off his desk (FOCUS!), and Dan's temper comes
all the way back down to G, a bell at every floor. A printout sails across to
Dan: "HERE I DID THAT EXCEL SPREADSHEET ON THE REPORTS FOR ALPHABETIZING YOUR
REPORT ABOUT THE REPORTING TOOL." Dan: "NOW THAT'S WHAT I LIKE TO SEE."

If Dan gets to the top first: he swells up, red, steaming, "THAT'S IT!",
"YOU'RE BOTH FIRED!", and from the air again the two of them are flung out
of the office onto the dump.

The bots: the careful one gets him first time, wrestles him in, chains him
without stopping and puts both pills in his mouth (Dan gets to about 3). The
careless one dives at nothing twice, stops for a rest while chaining him (and
loses a turn of chain), and puts its first pill into Dan: that is the losing
ending, and what its pictures are of.

Tuning, at the top of `CubicleMini.ts`: how fast Dan's temper goes up in each
part (`RATE`) and what each mistake costs (`COST`), how long Christian stays
anywhere (`STAY`), how near a tap has to be (`REACH`), how far each tap gets
the wrestling (`PUSH`, `BACK`), how many turns of chain and how soon one
slips (`TURNS`, `SLIPS_AFTER`), and the slingshot (`MAX_PULL`, `SPRING`,
`GRAVITY`, and how big his head is to a pill, across and up and down: `HIT`). Where things are
on the page, and how each paper body is posed, is `layout.ts`.

## Pictures

**Dan is a photo already**: the owner's photo went to Adobe (the background
off, Dan selected, Dan's head selected, and the panel in the dress beside him,
which is no longer used), and `cut.py` cuts two pieces from it: `cubicle_dan`
(his suit, head off, held between his feet) and `cubicle_dan_head` (cut to the
size of everybody's faces, and hung the same way). The photo stops below his
knees, and at first he stood behind a low cubicle wall to hide it; the owner
said that made no sense (30 November 2026), so Adobe extended the photo down
to his shoes ("generative expand": `DAN-dan-full.jpg`), and he stands on the
floor by his door. He is drawn so far from the chin to the feet as the
brothers are, so that his face is as big on him as theirs on them.

Christian and Branson have their own faces, from everybody's set: Christian's
calm, worried2 (the nervous grin), shocked, laugh, yell2, smile, talking,
angry, ouch and dazed2; Branson's calm, angry, yell, ouch, smug, laugh and
worried. Nothing new is needed of them.

**Dan has one face**, the smile in his photo. It goes redder as he gets angrier
and does not change otherwise. He is not in everybody's faces: whether he
should be (with looks of his own made from his photo, as Rick DeGour, Cindy and
Betty are to have six) is the owner's to say, since that is a change for every
game.

**Everything else is a photo too**, from the prompts below: the owner made CU1 to
CU8 (Nano Banana, in a batch) and put them in his Drive on 30 November 2026. They
are kept as they came in `art-src/games/cubicle`, with Adobe's answers beside
them. What went to Adobe: CU3 to CU8, each whole and at twice its size, for its
background (`-cutout.png`); the heads on the three sheets of people, all of a
sheet at once (`-headmask.png`: it found every one); and the wooden slingshot
Branson came holding (`CU6-branson-slingmask.png`), which is taken out of his
hand for the game's own, made of pencils. CU1 and CU2 are places, and went
nowhere.

| Prompt | What it is in the game |
| --- | --- |
| CU1 | `cubicle_aerial`: the map, held at its middle; the pin, the tags and where the two of them land are written by `cut.py` (`AERIAL`) |
| CU2 | `cubicle_office`: the whole office, put so that its floor line is where the paper one has it (`officePhoto` in `layout.ts`); its three lights flicker by a shadow put over each |
| CU3 | `cubicle_partition` (the panel twice, in a row), `cubicle_desk`, `cubicle_chair` (held at its seat), `cubicle_cooler` |
| CU4 | Christian in his chair: `cubicle_christian_sit`, `_type`, `_wriggle`, heads off, held at the seat |
| CU5 | Christian loose: `cubicle_christian_run` (turned round, to face right), `_dance`, `_perch`, held by the feet, and `_hang`, held by the hands |
| CU6 | Branson: `cubicle_branson_stand`, `_smug`, `_walk`, `_aim`, held by the feet, and `_lunge`, held by the middle |
| CU7 | `cubicle_chain`, `cubicle_lock`, `cubicle_slingshot` (held at the tape; its prongs found), `cubicle_bottle` (the game writes CHRISTIAN, VYVANSE, 70 MG on the label), `cubicle_adderall`, `cubicle_vyvanse` |
| CU8 | `cubicle_door` (the game writes DAN on its plate) and `cubicle_poster` (the game writes WINDOW under it) |

How they came, and what was done about it:

- **The fourth of CU5** is a jump with both fists up, not hanging from
  anything: held by the fists, it hangs from a light well enough.
- **CU6's aiming pose** came holding a real wooden slingshot, drawn back: it
  is cut out (Adobe's selection of it), and the game's pencil one goes in his
  front fist, which `cut.py` finds.
- **CU8's poster** came with "poster of a hypothetical window" written along
  its foot: the strip is painted the colour of its own paper, and the game
  writes WINDOW there.
- **The people are drawn the size of the paper bodies,** chin to feet (a
  standing one 204, a seated one 92 to the seat and 90 more to the feet), so
  their heads, which are everybody's faces at the usual size, are as big on
  them as on the paper: bigger than the heads they came with. It is a
  scrapbook.
- **The diving pose** has its head tipped forward (`TIPS` in `layout.ts`).

Each piece's numbers (how tall it is drawn, where it is held, where the chin
goes, where a hand is) are written by `cut.py` into `cut.ts`. The paper
stand-ins are all still in `art.ts`: a page that cannot fetch its pictures
plays in paper.

Meant to stay paper: the dial over Dan's door and its needle, the dust cloud
they wrestle in, the fly, the gulls over the dump, the sheets of paper flying
off his desk, the arrow that goes round, and the words.

### The prompts

For Nano Banana in the Gemini app (`docs/art-prompts.md`), one to a message,
each standing by itself: only CU1 has a picture attached. Clean photos on a
plain background: the game adds the white border and the shadow itself. The
clothes are made up, as everywhere above: a picture made again with what they
really wear goes in under the same number. Asked for, and made, 30 November 2026.

**CU1. The office from the air** (attach the owner's satellite map with the
blue scribbles: it is only a guide to where the dump is)

```text
Using the attached map only as a guide to the layout, make an aerial photograph looking straight down from high above, like a satellite picture, of a small business park in dry brown California fields: rows of long, flat, white-roofed warehouses and office buildings around a loop of road, with a few parking lots. On three sides of the business park (the top, the right and the bottom of the picture, where the map is scribbled in blue) it is surrounded by an enormous landfill: towering mountains of garbage, brown and grey with bright specks of trash all over them, a few bulldozers on top, seagulls circling. A railway line runs diagonally down the left side, and a straight road runs along the bottom edge. Clear daylight. No text, no labels, no map pins, no blue scribbles. Very wide 21:9 image.
```

**CU2. The office** (the new place)

```text
A wide photograph of the inside of a bleak, windowless office, seen straight on at the height of a person's chest, looking at the far wall: a wall of painted cinder block in a dull grey-green, a strip of dark skirting along its foot, a grey office carpet in front, and a low drop ceiling of speckled white tiles in a metal grid with three long fluorescent light panels set into it, casting a flat, greenish light. The room is completely empty: no furniture, no people, no doors, no windows, nothing on the walls. Depressing and fluorescent. No text. Very wide 21:9 image.
```

**CU3. The cubicle** (four on one sheet)

```text
Four things photographed side by side with wide clear gaps between them, all on one continuous plain flat light-grey studio background with no dividing lines or panels, each seen straight from the front. First: one office cubicle partition panel, wide and about chest high, covered in grey-blue fabric with an aluminium edge, standing on the floor, with a calendar, three yellow sticky notes and a printed report pinned to it. Second: a plain office desk in light wood laminate with a pedestal of drawers on its right, a computer monitor showing a spreadsheet, a black keyboard and a red coffee mug on top. Third: a black office chair on five wheels, empty, seen from the front. Fourth: an office water cooler with a big blue water bottle upside down on top. Each whole thing is in frame. Soft even light, no shadows on the background. No text on anything but the report, no borders. Wide 16:9 image.
```

**CU4. Christian, sitting** (three on one sheet; his own head goes on afterwards)

```text
Three full-length photographs of the same slim man in his thirties side by side with wide clear gaps between them, all on one continuous plain flat light-grey studio background with no dividing lines or panels. He wears a light blue button-down shirt with the sleeves down, grey trousers and white sneakers. In all three he is sitting as if on an office chair, but there is no chair in the picture: he sits on nothing, facing the camera, his thighs level and his feet on the floor. First: sitting still, hands resting in his lap. Second: turned a little to his left, both hands reaching out to his left at chest height as if typing on a keyboard (the keyboard is not in the picture). Third: wriggling, both arms flung up in the air, knees bouncing. Nothing covers his face or neck in any of them: his hands stay clear of his head. The whole of him is in frame in each. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**CU5. Christian, out of his chair** (four on one sheet)

```text
Four full-length photographs of the same slim man in his thirties side by side with wide clear gaps between them, all on one continuous plain flat light-grey studio background with no dividing lines or panels, comic and full of manic energy. He wears a light blue button-down shirt with the sleeves down, grey trousers and white sneakers, and faces the camera in all four. First: running flat out, one arm thrown up in the air. Second: dancing on one leg, the other knee up, both arms up over his head. Third: crouching low, knees up, hands on his knees, as if perched on top of a wall. Fourth: hanging by both hands from something above him (it is not in the picture), arms straight up, legs kicking. Nothing covers his face or neck in any of them: his hands and arms stay clear of his head. The whole of him is in frame in each. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**CU6. Branson** (five on one sheet)

```text
Five full-length photographs of the same big, broad, bearded man in his thirties side by side with wide clear gaps between them, all on one continuous plain flat light-grey studio background with no dividing lines or panels. He wears a green polo shirt, blue jeans and white sneakers, and faces the camera. First: standing, hands on his hips. Second: standing, arms folded, pleased with himself. Third: walking to his left, both hands held out in front of him at chest height as if carrying a heavy chain (the chain is not in the picture). Fourth: diving through the air head first to his left, body flat out like a football tackle, arms out in front of him. Fifth: standing side on, his left arm held straight out at shoulder height gripping a small slingshot, his right hand pulled back to his chest as if drawing it. Nothing covers his face or neck in any of them: his hands and arms stay clear of his head. The whole of him is in frame in each. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**CU7. The chain, the slingshot and the pills** (six on one sheet)

```text
Six things photographed side by side with wide clear gaps between them, all on one continuous plain flat light-grey studio background with no dividing lines or panels. First: a short straight length of heavy steel chain, lying flat. Second: a brass padlock, closed. Third: a homemade slingshot made of two yellow pencils taped together into a Y with grey tape, a red rubber band tied between the tips, standing upright. Fourth: an orange plastic prescription pill bottle with a white cap and a plain white label. Fifth: a single round orange tablet. Sixth: a single capsule, half blue and half white. Each whole thing is in frame, and the small ones are shown big enough to see clearly. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

**CU8. Dan's door, and a poster of a window** (two on one sheet)

```text
Two things photographed side by side with a wide clear gap between them, on one continuous plain flat light-grey studio background with no dividing lines or panels, each seen straight from the front. First: a plain brown wood office door in a grey metal frame, closed, with a brass door handle and a small blank brass name plate at eye height. Second: a cheap framed poster of a sunny view through a window, blue sky, a green hill and the sun, in a thin white frame, with a plain white strip along its bottom edge. Each whole thing is in frame. Soft even light, no shadows on the background. No text anywhere, no borders. Wide 16:9 image.
```

## Sound

All of it is made up from notes and hisses, in `sounds.ts`, but for the
game's own boing, whoosh, bonk and boom, borrowed as they are. Nobody has
heard any of it: whether a sound is the right sound is for the owner to say,
in the preview.

How loud each came out, measured with `tools/test/listen.cjs` (they are
reached as `window.__cubicle.ding(3)` and so on), on the effects channel,
where the mouth "bonk" reads 0.20 (each by its loudest 46 ms, each by itself):

| Sound | When | Loudest 46 ms |
| --- | --- | --- |
| `hum` | the lights, under everything (meant to be quiet) | 0.06 |
| `flicker` | a light flickering | 0.14 |
| `boing` | out of his chair (the game's own) | 0.15 |
| `zip` | off somewhere else | 0.09 |
| `whiff` | Branson, diving at nothing | 0.17 |
| `tackle` | ...and at him | 0.19 |
| `scuffle` | a shove, in the dust cloud | 0.24 |
| `thud` | into his chair | 0.22 |
| `clink` | a turn of chain | 0.20 |
| `click` | the padlock | 0.14 |
| `creak` | the rubber band, pulled further (over and over, while it is pulled) | 0.09 |
| `twang` | ...and let go | 0.16 |
| `gulp` | a pill, swallowed | 0.20 |
| `plink` | a pill on the floor | 0.13 |
| `ding` | Dan's temper, a floor further | 0.19 |
| `steam` | Dan, letting off steam | 0.11 |
| `typing` | Christian, working | 0.10 |
| `chatter` | Christian, talking | 0.11 |
| `fly` | the fly | 0.12 |
| `blow` | Dan, all the way up | 0.27 |
