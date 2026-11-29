// usage: node tools/test/tape_whole.cjs <base url> <out.png> [bot] [width]
// The whole of Home Movies playing itself, at the narrowest the game goes (880) unless
// told otherwise: the bot takes every tape off the shelf in turn, plays it, and comes back
// to the shelf for the next. Says which games came up, in what order, how each went, and
// every error, counting any file that did not load. Run it on the built page (dist-single),
// where the sound files are. The picture is of the shelf at the end, with every mark on it.
//
// ONLY for a change to the shelf itself (src/scenes/MiniScene.ts). It takes about eight
// minutes a bot. A game, new or being brought into main, is tested by its own tape alone:
// mini_show.cjs, or &mini=<id> on the address.
const { open, auto, tally } = require('./lib.cjs');
(async () => {
  const [base, out, bot = '', width = '880'] = process.argv.slice(2);
  const { browser, page, errs } = await open(`${base}${auto(bot)}&level=minis`, { width: +width, sound: true, strict: true });
  await page.waitForFunction(() => window.__rn && window.__rn.scene.key === 'minis', null, { timeout: 40000 });
  const seen = [], t0 = Date.now();
  for (;;) {
    const now = await page.evaluate(() => ({ state: window.__rn.state, mini: window.__rn.playing, done: window.__rn.done }));
    if (now.mini && seen[seen.length - 1] !== now.mini) seen.push(now.mini);
    // (about 35 seconds a game, so this is room for twenty-five)
    if (now.done || now.state === 'over' || Date.now() - t0 > 900000) break;
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: out });
  console.log(seen.join(' > '), JSON.stringify(await tally(page)), 'took', Math.round((Date.now() - t0) / 1000) + 's');
  console.log(errs.join('\n') || 'no errors');
  await browser.close();
})();
