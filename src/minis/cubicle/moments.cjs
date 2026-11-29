// The moments of this game worth a picture, for tools/test/mini_show.cjs: a name, and
// the condition that says the moment has come. `m` is the game, `r` the scene; `bot`
// is who is playing ('' for the careful one, or 'clumsy'). See docs/testing.md.
// Cubicle prison. The careful bot keeps Christian in his seat: both pills go in, and he
// gets to work. The careless one dives at nothing twice, lets the chain slip, and hits Dan
// with its first pill: Dan blows, and the two of them are flung onto the dump.
module.exports = (bot) => [
  ['01-office', "m.beat === 'office' && m.t > 0.9"],
  ['02-dump', "m.beat === 'dump' && m.t > 2.4"],
  ['03-lights', "m.stage === 'office' && m.beat === 'lights' && m.t > 1.2"],
  ['04-cannot', "m.beat === 'cannot' && said('OOH')"],
  ['05-boing', "m.stage === 'chase' && m.hops === 1 && !m.diving && m.christian.box.y < 400"],
  ...(bot ? [['06-whiff', "m.beat === 'whiff'"]] : [['06-dive', "m.stage === 'chase' && m.diving && m.branson.box.x > 200"]]),
  ['07-tackle', "m.stage === 'wrestle' && m.taps === 0"],
  ['08-wrestle', "m.stage === 'wrestle' && m.push > 0.5"],
  ['09-sit', "m.beat === 'seated'"],
  ['10-chain', "m.stage === 'chain' && m.loops.length === 3"],
  ['11-padlock', "m.beat === 'locked'"],
  ['12-aim', "m.stage === 'sling' && m.aiming && m.shots === 0"],
  ...(bot ? [
    ['13-at-dan', "m.stage === 'sling' && m.flight && m.shots === 1 && m.flight.x > m.christian.box.x + 60"],
    ['14-blow', "m.beat === 'blow'"],
    ['15-fired', "m.beat === 'fired' && said('FIRED') && m.said.some((b) => b.left < 1.2)"],
    ['16-dumped', "m.flung === 2"],
  ] : [
    ['13-first-pill', "m.stage === 'sling' && m.flight && m.shots === 1 && m.flight.x > m.christian.box.x - 80"],
    ['14-gulp', "m.beat === 'gulp1'"],
    ['14b-opossums', "said('OPOSSUMS')"],
    ['15-vyvanse', "m.stage === 'sling' && m.hits === 1 && m.aiming"],
    ['16-focus', "m.beat === 'typing' && m.bits.length > 4"],
    ['17-spreadsheet', "m.beat === 'here' && said('EXCEL') && m.said.some((b) => b.left < 2.6)"],
    ['18-good', "m.beat === 'good' && said('NOW THAT') && m.said.some((b) => b.left < 1.6)"],
  ]),
];
