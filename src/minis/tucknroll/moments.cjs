// The moments of "Tuck 'n Roll" worth a picture, for tools/test/mini_show.cjs: a name,
// and the condition that says the moment has come. `m` is the game, `r` the scene;
// `bot` is who is playing ('' for the careful one, or 'clumsy'). See docs/testing.md.
// (Where things are along the way, `m.c.x`, is WAY in layout.ts.)
module.exports = (bot) => [
  ['01-late', "m.beat === 'late' && m.said.length > 0 && m.said[0].left < 1.1"],
  ['02-peel', "m.beat === 'peel' && m.said.length > 0 && m.said[0].left < 1.6"],
  ['03-tuck-n-roll', "m.beat === 'roll' && m.said.length > 0 && m.said[0].left < 1.6"],
  ['04-out-the-door', "m.beat === 'tuck' && m.b.box.visible"],
  ['05-off-she-goes', "m.b.out && m.camX > -40"],
  ...(bot
    ? [
        ['06-smack', "m.beat === 'bonk-guard' && m.c.daze > 0.4"],
        ['07-backpack', "m.beat === 'bonk-backpack' && m.c.daze > 0.3"],
        ['08-bucket', "m.beat === 'bonk-bucket' && m.b.daze > 0.2"],
        ['09-the-bell', "m.beat === 'bell'"],
        ['10-shut', "m.beat === 'bell' && m.classDoor.depth === 19.5"],
        ['11-splat', "m.beat === 'splat'"],
        ['12-tardy', "m.beat === 'tardy' && m.said.length > 0 && m.said[0].left < 1.4"],
      ]
    : [
        ['06-under-the-sign', 'm.c.x > 955 && m.c.x < 1000'],
        ['07-over-the-kerb', 'm.c.x > 1500 && m.c.air && m.c.h > 50'],
        ['08-the-school', 'm.c.x > 2000 && m.c.x < 2030'],
        ['09-over-the-puddle', 'm.c.x > 2610 && m.c.air && m.c.h > 60'],
        ['10-through-the-doors', 'm.c.x > 3700'],
        ['11-under-the-table', 'm.c.x > 4745 && m.c.x < 4790'],
        ['12-strike', 'm.knocked === 4 && m.c.x > 5420'],
        ['13-into-class', "m.stage === 'class' && m.c.x > 6640"],
        ['14-right-on-time', "m.beat === 'ontime' && m.said.length > 0 && m.said[0].left < 1.4"],
        ['15-mom-goes-by', "m.beat === 'honk' && m.passer && m.passer.getData('x') > m.window.x + m.window.w / 2"],
      ]),
];
