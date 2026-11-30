// The moments of this game worth a picture, for tools/test/mini_show.cjs: a name, and
// the condition that says the moment has come. `m` is the game, `r` the scene; `bot`
// is who is playing ('' for the careful one, or 'clumsy'). See docs/testing.md.
// The Penguin. The careful one goes the moment the manager's back is turned, slides
// all the way into him, and is up and away before he sits up. The careless one runs
// out while the man is looking (seen once), stops short, and lies there too long
// once he has bowled him over: caught.
module.exports = (bot) => [
  ['01-outside', "m.phase === 'outside' && m.t > 1.2"],
  ['02-told', "m.phase === 'outside' && m.t > 3.0"],
  ['03-hold', "m.phase === 'practice' && m.act === 'stand' && m.t > 0.2 && m.hintText"],
  ['04-run', "m.phase === 'practice' && m.act === 'run' && m.v > 380"],
  ['05-dive', "m.phase === 'practice' && m.act === 'dive' && m.lift > 28"],
  ['06-slide', "m.phase === 'practice' && m.act === 'slide' && m.v > 150 && said('AGAIN')"],
  ['07-one-day', "m.phase === 'enter' && said('WHERE IS HE')"],
  ['08-in-he-comes', "m.phase === 'enter' && m.act === 'hide' && m.bossAct === 'walk' && m.bossX < r.cameras.main.width / r.cameras.main.zoom - 60"],
  ['09-where', "m.phase === 'enter' && said('THAT KID')"],
  ['10-peer', "m.phase === 'hunt' && m.bossAct === 'peer' && m.act === 'hide' && m.stop === 0 && m.bossT > 0.15"],
  ...(bot ? [
    ['11-out-too-soon', "m.phase === 'hunt' && m.act === 'run' && m.bossAct === 'walk'"],
    ['12-hey', "m.doubts === 1 && m.act === 'scurry'"],
    ['13-seeing-things', "m.doubts === 1 && said('SEEING THINGS')"],
    ['14-stopped-short', "m.phase === 'hunt' && m.act === 'lie' && m.doubts === 1"],
    ['15-down', "m.phase === 'down' && m.boss.pose === 'flat' && m.getup > 0 && m.getup < 1.0"],
    ['16-you', "m.phase === 'caught' && m.act === 'caught'"],
    ['17-busted', "m.phase === 'caught' && word('busted')"],
  ] : [
    ['11-run', "m.phase === 'hunt' && m.act === 'run' && m.v > 400"],
    ['12-slide', "m.phase === 'hunt' && m.act === 'slide' && m.v > 300"],
    ['13-strike', "m.phase === 'down' && m.boss.pose === 'fly' && m.boss.box.y < 440 - 90"],
    ['14-flat', "m.phase === 'down' && m.boss.pose === 'flat' && m.getup > 0"],
    ['15-away', "m.phase === 'escape' && m.act === 'stroll'"],
    ['16-what', "m.phase === 'escape' && m.boss.pose === 'sit'"],
    ['17-what-happened', "said('WHAT JUST HAPPENED')"],
    ['18-did-you-see', "said('DID YOU SEE THAT')"],
    ['19-see-what', "said('SEE WHAT')"],
    ['20-fuming', "said('WHY I OUGHTA') && m.bits.length > 2"],
    ['21-youdidit', "word('youdidit')"],
  ]),
];
