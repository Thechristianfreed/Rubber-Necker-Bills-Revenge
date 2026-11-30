// The moments of "Tuck 'n Roll" worth a picture, for tools/test/mini_show.cjs: a name,
// and the condition that says the moment has come. `m` is the game, `r` the scene;
// `bot` is who is playing ('' for the careful one, or 'clumsy'). See docs/testing.md.
// (Where things are along the way, `m.c.x`, is WAY in layout.ts.)
module.exports = (bot) => [
  ['01-late', "m.beat === 'late' && m.said.length > 0 && m.said[0].left < 1.1"],
  ['02-peel', "m.beat === 'peel' && m.said.length > 0 && m.said[0].left < 1.6"],
  ['03-tuck-n-roll', "m.beat === 'roll' && m.said.length > 0 && m.said[0].left < 1.6"],
  ['04-the-u-turn', "m.beat !== 'screech' && m.carV === 0 && Math.abs(m.car.scaleX) < 0.6"],
  ['05-out-the-door', "m.beat === 'tuck' && m.b.box.visible"],
  ['06-off-she-goes', "m.carV < 0 && m.said.length > 0"],
  ...(bot
    ? [
        ['07-smack', "m.beat === 'bonk-guard' && m.c.daze > 0.4"],
        ['08-backpack', "m.beat === 'bonk-backpack' && m.c.daze > 0.3"],
        ['09-bucket', "m.beat === 'bonk-bucket' && m.b.daze > 0.2"],
        ['10-the-bell', "m.beat === 'bell'"],
        ['11-shut', "m.beat === 'bell' && m.classDoor.depth === 19.5"],
        ['12-splat', "m.beat === 'splat'"],
        ['13-tardy', "m.beat === 'tardy' && m.said.length > 0 && m.said[0].left < 1.4"],
      ]
    : [
        ['07-under-the-sign', 'm.c.x > 955 && m.c.x < 1000'],
        ['08-over-the-kerb', 'm.c.x > 1500 && m.c.air && m.c.h > 50'],
        ['09-the-school', 'm.c.x > 2000 && m.c.x < 2030'],
        ['10-over-the-puddle', 'm.c.x > 2610 && m.c.air && m.c.h > 60'],
        ['11-through-the-doors', 'm.c.x > 3700'],
        ['12-under-the-table', 'm.c.x > 4745 && m.c.x < 4790'],
        ['13-strike', 'm.knocked === 4 && m.c.x > 5420'],
        ['14-into-class', "m.stage === 'class' && m.c.x > 6640"],
        ['15-right-on-time', "m.beat === 'ontime' && m.said.length > 0 && m.said[0].left < 1.4"],
        ['16-mom-goes-by', "m.beat === 'honk' && m.passHeld && m.said.length > 0"],
      ]),
];
