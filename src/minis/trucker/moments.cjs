// The moments of this game worth a picture, for tools/test/mini_show.cjs: a name,
// and the condition that says the moment has come. `m` is the game, `r` the scene;
// `bot` is who is playing ('' for the careful one, or 'clumsy'). See docs/testing.md.
module.exports = (bot) => [
  ['01-on-the-radio', "m.phase === 'radio' && m.exchange === 1 && m.hearing > 0.6"],
  ['02-talking-back', "m.phase === 'radio' && m.exchange === 2 && m.keyed > 0.6"],
  ['03-past-the-window', "m.phase === 'storm' && m.t > 1.5"],
  ['04-bam', "m.phase === 'burst' && m.t > 0.7"],
  ['05-face-to-face', "m.phase === 'shout' && m.t > 2.6"],
  ['06-take-it-outside', "m.phase === 'shout' && m.t > 4.95"],
  ['07-vs', "m.phase === 'vs' && m.t > 1.3"],
  ['08-round-one', "m.phase === 'warmup' && m.t > 0.3"],
  ['09-bigger', "m.phase === 'warmup' && m.t > 3.2"],
  ['10-pants', "m.phase === 'warmup' && m.t > 13.4"],
  ['11-the-dirt', "m.phase === 'warmup' && m.t > 15.7"],
  ['12-close-up', "m.phase === 'twist' && m.t > 1.3"],
  ['13-tale-of-the-tape', "m.phase === 'twist' && m.t > 7.6"],
  ['14-new-plan', "m.phase === 'twist' && m.t > 10.0"],
  ...(bot === 'clumsy'
    ? [
      ['15-put-em-up', "m.phase === 'defuse' && m.last === 3 && m.t > 0.6"],
      ['16-erased', "m.phase === 'erased' && m.t > 1.9"],
    ]
    : [
      ['15-calming-down', "m.phase === 'defuse' && m.answered >= 2 && m.holding > 0.2"],
      ['16-truce', "m.phase === 'truce' && m.t > 2.0"],
      ['17-they-shook-hands', "m.phase === 'truce' && m.t > 4.2"],
    ]),
];
