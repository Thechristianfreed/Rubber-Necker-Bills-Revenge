// The moments of this game worth a picture, for tools/test/mini_show.cjs: a name,
// and the condition that says the moment has come. `m` is the game, `r` the scene;
// `bot` is who is playing ('' for the careful one, or 'clumsy'). See docs/testing.md.
// Mammy's Medicine: the five steps, the oven's ding, and Mammy eating.
module.exports = (bot) => [
  ['01-intro', "m.step === 'intro' && m.song > 4"],
  ['02-herb', "m.step === 'herb' && m.picked >= 3"],
  ['03-herb-done', "m.step === 'herb' && m.points.length === 1"],
  ['04-stir', "m.step === 'stir' && m.cocoaAt >= 0 && m.stirred - m.cocoaAt > 2"],
  ['05-pour', "m.step === 'pour' && m.fill > 0.45"],
  ['06-oven', "m.step === 'bake' && m.done > 0.55"],
  ['07-ding', "m.step === 'bake' && (m.dinged || !m.baking) && m.song > m.bakeFrom + 4.3"],
  ['08-smell', "m.song > 28.4 && m.song < 28.9"],
  ['09-cut', "m.step === 'cut' && m.song > 30.6"],
  ['10-serve', "m.step === 'serve' && m.bites >= 1"],
  ['11-eaten', "m.step === 'serve' && m.bites >= 3 && m.song > 43.5"],
  ...(bot ? [] : [['12-trick', 'm.song > 46.7']]),
];
