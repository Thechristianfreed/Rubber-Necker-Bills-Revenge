# TAKE IT OUTSIDE

Bill and an angry trucker: over the CB, then in the dispatch office, then out
in the yard of a big rig distribution center, which is a fighting game. The
fight never happens. Its short name is `trucker`.

## The story

In the owner's own words:

> Setting: Big Rig Trucking Distribution Center interior, then exterior.
>
> Bill and an angry trucker get into an argument over coms. The angry trucker
> bursts into the room and he and Bill get into a wild argument, they both
> decide that they should "take this outside"
> They take it outside and are both furious ready to fight. The angry truckers
> shouts that Bill may be bigger, and that Bill will probably will take him
> down, but that he'd better hope that he does because if he doesn't, then the
> angry trucker will pull his pants down in front of everybody, and "fuck his
> ass into the dirt". My dad suddenly changed his whole mindset...he didn't want
> to fight anymore...clearly this angry trucker was much more motivated than he
> was. My dad apologized, and they shook hands.

What the owner asked of the game:

> For the game I want the moment where they "take out outside" to look just
> like the Streetfighter 2 level where they are in the steel mill (zangeif's
> level I believe). I want the prefight to have all the yelling that the angry
> trucker does. And I want Bill to be doing his prefight warmups and stances,
> but to change everything when the angry trucker yells that he will "pull your
> pants down and F#$k you into the dirt". Suddenly the object isn't to win a
> fight it is to diffuse the situation.

The yard is made as a stage of its own in the style of those old arcade
fighting games, out of the distribution center itself: a steel frame across
the top, the dock workers watching from up on the loading dock, the health
bars, a VS screen, ROUND 1. It is not a copy of that game's stage.

On screen the trucker says "...AND F#$K YOUR ASS INTO THE DIRT!", with the
grawlix the owner used for the game. (One word to change in `SPEECH` in
`TruckerMini.ts` if he wants it spelled out.)

## How it plays

It is a story that runs by itself, about 70 seconds, with the taps being
Bill's. It has no clock of its own on the tape (`timed = false`); it ends when
it ends, won or lost.

1. **On the radio** (the dispatch office). The trucker yells over the CB, in a
   zig-zag bubble out of the radio's speaker. When it is Bill's turn the PUSH
   TO TALK button lights up: a tap keys the microphone and he yells back (he
   answers by himself if nobody taps). Four times, until "THAT'S IT! I'M
   COMING IN THERE!"
2. **Footsteps.** Bill puts the microphone down (it swings on its curly cord).
   The trucker is seen through the window, stomping past to the door.
3. **BAM.** The door flies open and he storms straight up to Bill: "SAY THAT
   TO MY FACE!"
4. **Face to face.** Tap to yell: grawlix in jagged bubbles both ways, and a
   tug of war between the two of them at the top. Then, both at once: LET'S
   TAKE THIS OUTSIDE!
5. **VS.** Bill's angry face against the trucker's, THE LOADING DOCK.
6. **ROUND 1, and the speech.** The yard: sunset, the steel frame, the
   warehouse and its dock doors, the crowd up on the dock, a big rig, oil
   drums, dirt underfoot. Health bars for BILL and ANGRY TRUCKER, the clock at
   99. Four buttons are Bill's warm-ups (CRACK KNUCKLES, NECK ROLL, SHADOW BOX,
   FLEX), and each fills his PUMPED meter and gets a cheer. Meanwhile the
   trucker says his piece, a line at a time, in the owner's words: "ALRIGHT,
   BIG MAN." "YOU MAY BE BIGGER THAN ME." ("THAT'S RIGHT.") "AND YOU'LL
   PROBABLY TAKE ME DOWN." ("YOU BET.") "BUT YOU'D BETTER HOPE YOU DO..."
   (the crowd goes quiet) "...'CAUSE IF YOU DON'T..." "I'M GONNA PULL YOUR
   PANTS DOWN IN FRONT OF EVERYBODY..." "...AND F#$K YOUR ASS INTO THE
   DIRT!" (the crowd: OOOOH!)
7. **The record stops.** SCRRRATCH, the music cuts out, the PUMPED meter goes
   down like a balloon. A close-up of Bill's face, shocked: "...INTO THE
   WHAT?" Then both hands go round over the seat of his pants. The TALE OF THE
   TAPE comes up: SIZE, Bill five stars, the trucker two; STRENGTH, four and
   two; MOTIVATION, Bill one, and the trucker's stars keep coming until they
   run off the card, and Bill's one star falls off it. "CLEARLY, HE WAS MUCH
   MORE MOTIVATED." NEW PLAN! CALM HIM DOWN!
8. **Calming him down.** The buttons have turned over: APOLOGIZE, COMPLIMENT
   HIS TRUCK, OFFER A HANDSHAKE, PUT 'EM UP. His health bar is now HIS TEMPER,
   full, and the clock counts down from 15 (faster the angrier he is) while he
   walks in on Bill. Saying sorry takes a lot off his temper and a compliment a
   little less; the same thing twice running only half as much ("YOU SAID
   THAT."). A handshake is slapped away until he has cooled right down, and
   costs time; then its button lights up. PUT 'EM UP is the old habit: his
   temper goes back up, the clock loses four seconds, and he cracks his
   knuckles.
9. **Won:** "...ALRIGHT." They shake hands, TRUCE!, the crowd goes "Dawww",
   "NO HARD FEELINGS." and on the tape: BILL APOLOGIZED, AND THEY SHOOK HANDS.
   **Lost** (the clock runs out): "THAT'S IT!", he lunges, and the tape cuts
   to colour bars and a tone: PLEASE STAND BY, and "(the rest of this tape has
   been erased)".

The careful bot answers the radio at once, yells fast, warms up, and then
says sorry, says something nice, says sorry and offers his hand: it wins. The
careless one is slow on the radio and then puts 'em up, offers his hand too
soon, and puts 'em up again: it loses. `moments.cjs` photographs both.

Tuning is at the top of `TruckerMini.ts`: what is said (`RADIO`, `SPEECH`,
`SORRY`, `NICE` and the trucker's answers), how much each kind word takes off
his temper (`SORRY_TAKES`, `NICE_TAKES`), how fast it creeps back (`CREEPS`),
how low it must be for a handshake (`SHAKES_BELOW`), and the clock
(`DEFUSE_FOR`, `TICK_CALM`, `DUKES_COST`, `SLAP_COST`).

## Who is in it

- **Bill** is his own set of faces (`docs/characters.md`), hung by the chin on
  a body: angry and yelling on the radio, smug at "YOU MAY BE BIGGER", shocked,
  worried and guilty after, smiling and laughing at the handshake. Two of them
  are drawn big from the same files for the close-ups (`PIECES` in
  `index.ts`): angry on the VS screen, shocked when he hears it. Nothing new is
  needed of his faces.
- **The angry trucker** is somebody who is only ever in this one story, so he
  has no set: his face comes with each photo of him, as the other girl's does
  in the fight. (In paper, where a photo is missing, his head is drawn on: a
  trucker's cap, a beard, a red flannel shirt.)
- **The crowd** on the dock: six onlookers, cheering.

Every pose is written down joint by joint in `poses.ts` (what the paper is
drawn from, and where a head hangs until there are photos). Once the photos
are cut, `cut.py` writes where each chin and working hand is into `bodies.ts`,
and the game uses those.

## Pictures

**Made and in the game** (29 November 2026, from the owner's Drive folder "Big
Rig Trucking Assets"): TK1, TK2, TK3, TK4, TK7, TK8, TK8D, TK8E, TK9, TK10 and
TK11. **Not made yet: TK5 and TK6**, the trucker's other five poses (roaring,
cracking his knuckles, arms folded, offering his hand, lunging) and his
portrait. Until they come, each of those poses borrows one of his four
(`STAND_INS` in `cut.py`: roaring is the raised fist, the knuckles and the arms
folded are the thumb at his chest, the handshake and the lunge are storming in,
which at least has his fist out in front of him where Bill's hand is), so there
is no real handshake yet, and his face on the VS screen is cut from the pointing
photo and is a little soft. When TK5 and TK6
come: their poses go in `MAN_SHEETS`, out of `STAND_INS`, and the portrait
becomes `man-mug.png`.

How they were cut: Adobe took the background off each sheet, and selected the
heads on Bill's three and the trucker's (Hair, Face, ears, Beard, and Hat for
him). `cut.py` takes Bill's heads off (his own face is hung at the chin), keeps
the trucker's, finds where each figure stands and where its chin and working
hand are, puts the dark back in the open doorway (Adobe took it for
background), and makes the office and the yard wide and deep enough for any
screen out of mirror images of their own edges. It writes all of that into
`bodies.ts`. The game uses a photo's numbers only for a picture that really is
the photo: if the pictures cannot be fetched, the paper is drawn by its own.
Bill is drawn a little bigger than the trucker (`BILL_CHIN`, `MAN_TALL`). His
bodies have their heads turned a little to the right, so his own face (square to
the camera) is hung over the middle of the jaw that came off, not the point of
its chin, which is in front of his neck. Adobe's selection of the trucker's head
leaves out his open mouth: for the VS screen it is closed up first. His
photo has him on a handheld radio on his belt, with its own curly cord, so the
paper cord to the desk is not drawn then.

These are the prompts for the photos that
replace the paper, for Nano Banana in the Gemini app, one per message (the rules at
the top of `docs/art-prompts.md` apply: clean photos on a plain background,
the full-size file, sent back labelled with its number). They go in
`art-src/games/trucker/`, named by number (`TK1-bill-sheet1.webp`), and their
Adobe cutouts beside them.

### TK1, TK2, TK3. Bill's body (three sheets)

His head is taken off and his own face put on, so the face in these does not
matter. He faces right.

```text
Four full-length photographs of the same man side by side with wide clear gaps between them, on one plain flat light-grey studio background. He is a big, tall, broad-shouldered man in his fifties with a bit of a belly, in a short-sleeved blue button-up work shirt tucked in, a brown leather belt, dark grey work trousers and black work boots. His body is turned towards the right of the picture in all four, and he is angry. First: standing, holding a black hand-held CB radio microphone with a coiled cord up to his mouth with his right hand, his left hand on his hip. Second: pointing hard at somebody to his right with his right arm straight out, left hand on his hip. Third: leaning forward with his chin out and his fists clenched down at his sides, yelling. Fourth: a boxer's fighting stance, feet wide, knees bent, both fists up in front of his face. His whole body is in frame from head to feet in every one. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

Then, with that sheet attached:

```text
The same man in the same clothes, on the same background in the same light: four more full-length photographs side by side with wide clear gaps between them, his body turned towards the right of the picture. First: cracking his knuckles, his hands pressed together in front of his chest. Second: hands on his hips, his head tipped right over to one side, stretching his neck. Third: throwing a straight punch to the right, his right arm fully out, his left fist guarding his chin. Fourth: a double-biceps flex, both arms raised and bent, fists up by his head. His whole body is in frame in every one. No text, no borders. Wide 16:9 image.
```

Then, with the first sheet attached:

```text
The same man in the same clothes, on the same background in the same light: four more full-length photographs side by side with wide clear gaps between them, his body turned towards the right of the picture. First: recoiling in shock, leaning back, both open hands up by his shoulders. Second: knees pressed together, both hands reached round behind him clutching the seat of his trousers, protecting his backside. Third: an apologetic shrug, both palms turned up and out to the sides. Fourth: offering a handshake, his right hand held out in front of him at waist height. His whole body is in frame in every one. No text, no borders. Wide 16:9 image.
```

### TK4, TK5. The angry trucker (two sheets)

He keeps his own face. He faces left, towards Bill, and is a head shorter
than Bill. (Change his description to the real man's, if the owner remembers
him.)

```text
Four full-length photographs of the same man side by side with wide clear gaps between them, on one plain flat light-grey studio background. He is a wiry, sunburnt long-haul truck driver in his forties, shorter and slighter than average but with a beer belly, a scruffy brown beard, a red-and-white mesh trucker cap, a faded red-and-black plaid flannel shirt with the sleeves down, worn blue jeans, a big belt buckle and scuffed brown work boots. His body is turned towards the left of the picture in all four, and he is absolutely furious. First: storming forward mid-stride, fists clenched, yelling. Second: pointing straight at somebody to his left, yelling. Third: shaking one raised fist up beside his head, mouth open mid-word. Fourth: jabbing his own chest with his thumb, yelling. His whole body is in frame from head to feet in every one. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

Then, with that sheet attached:

```text
The same truck driver in the same clothes, on the same background in the same light: four more full-length photographs side by side with wide clear gaps between them, his body turned towards the left of the picture. First: leaning forward with his chin jutting out and his fists clenched at his sides, roaring. Second: cracking his knuckles, glaring. Third: arms folded, chin up, looking away, grumbling and starting to calm down. Fourth: holding out his right hand for a handshake, a gruff half smile. His whole body is in frame in every one. No text, no borders. Wide 16:9 image.
```

### TK6. The trucker lunging, and his face for the VS screen

```text
The same truck driver in the same clothes, on the same background in the same light, two photographs side by side with a wide clear gap between them. First: full length, lunging forward to the left, both hands out to grab somebody, yelling. Second: a head-and-shoulders portrait of him facing the camera, yelling with his mouth wide open, his cap on. No text, no borders. Wide 16:9 image.
```

### TK7. The dispatch office

The door the trucker comes through is a picture of its own (TK8D), so it can
fly open: leave the right-hand end of the wall plain.

```text
The inside of a small truck dispatch office at a big distribution center in the 1990s, photographed straight on from the middle of the room: a pale green painted cinder-block wall, a wall clock, a corkboard with paperwork pinned to it, and a window with half-open venetian blinds looking out onto a truck yard with a parked trailer. A grey speckled vinyl tile floor fills the bottom quarter of the picture. The right-hand third of the wall is plain. No desk, no furniture, no people. Flat even light. No text. Wide 16:9 image.
```

### TK8. What is in the office

```text
Five things photographed straight on, side by side with wide clear gaps between them, on one plain flat light-grey background. First: a grey steel office desk with drawers down one side, nothing on it. Second: a black CB radio base station with a speaker grille, a signal meter and two knobs. Third: a black hand-held CB microphone on its own, its coiled cord cut short. Fourth: a white coffee mug. Fifth: a clipboard with a form on it. Soft even light. No borders. Wide 16:9 image.
```

### TK8D, TK8E. The door, shut and flung open

```text
A grey steel door with a small wired-glass window and a push bar, shut in its grey steel frame, photographed straight on, on a plain flat light-grey background. A small yellow sign on the door reads DRIVERS. Soft even light. No borders.
```

Then, with that one attached:

```text
The same grey steel door in the same frame, on the same background in the same light, flung wide open: the door swung right back against the wall, and nothing but darkness through the doorway. No borders.
```

### TK9. The yard

```text
The truck yard of a big American distribution center at sunset, photographed straight on and dead level, laid out like the background stage of an old arcade fighting game: a long corrugated-metal warehouse wall across the whole picture with three roll-up dock doors in it, along a raised concrete loading dock whose edge is painted in yellow and black stripes, with black rubber dock bumpers; a heavy rusty steel I-beam frame across the top of the picture, with a steel column at each side; a big orange, pink and purple sunset sky above the roof. A dirt and gravel lot with tyre tracks fills the bottom third. No trucks, no people, nothing on the dock. No text. As wide an image as you can make, 21:9 if offered.
```

### TK10. What is in the yard

```text
Three things photographed straight on, side by side with wide clear gaps between them, on one plain flat light-grey background. First: a big red American semi truck tractor with a long nose, chrome grille, chrome exhaust stacks and a sleeper cab, no trailer, seen exactly from the side, facing left. Second: two steel oil drums, one blue and one red, a little dented. Third: a stack of three wooden pallets. Soft even light. No borders. Wide 16:9 image.
```

### TK11. The crowd on the dock

```text
Six full-length photographs of six different people side by side with wide clear gaps between them, on one plain flat light-grey studio background: the warehouse crew and truck drivers of a distribution center, men and women, young and old, in hard hats and high-visibility vests, trucker caps, flannel shirts, coveralls and work boots. All six are watching a fight and cheering it on: fists in the air, arms up, mouths open. Their whole bodies are in frame from head to feet in every one. Soft even light, no shadows on the background. No text, no borders. Wide 16:9 image.
```

The pictures as they came are in `art-src/games/trucker/` under these
numbers, with Adobe's cutouts and head selections beside them;
`.venv/bin/python src/minis/trucker/cut.py` cuts them all again.

## Sound

All of it is made in `TruckerMini.ts` out of `sound.tone()` and
`sound.noise()`, besides the effects every game has (stomp, boom, clang,
whoosh, tick, the "Dawww", the trombone). Measured with
`tools/test/listen.cjs` at the master, beside the mouth "bonk" at 0.19:

| | Loudest 46 ms |
| --- | --- |
| The slap of a handshake turned down | 0.18 |
| The crowd's "OOOOH" | 0.13 |
| The CB's hiss | 0.11 |
| The balloon going down (the PUMPED meter) | 0.11 |
| The needle off the record | 0.10 (with the music cut at the same moment) |
| Knuckles | 0.10 |
| The tone under PLEASE STAND BY | 0.10 |
| The roger beep | 0.09 |

Whether any of them is the right sound is for the owner to say, in the
preview.

## Still to ask the owner

- **What was Bill's job there?** The game has him as the dispatcher, in the
  office with the CB. If he was on the dock, or driving himself, the office
  changes.
- **When was it?** The pictures are written for the 1990s.
- **What were they arguing about?** The CB lines are made up (a late truck
  and a long wait); the real words, if anybody remembers them, go in `RADIO`.
- **The trucker:** what he looked like, and a name or CB handle for his
  health bar (it says ANGRY TRUCKER).
- **The words:** "F#$K" with the grawlix, or spelled out.
