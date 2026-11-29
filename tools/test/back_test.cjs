// usage: node tools/test/back_test.cjs <base url> <outPrefix>
// The Home Movies shelf, with nobody playing, by real taps where things are on the page: a
// tape is picked and BACK is tapped on its card; another is picked and BACK is tapped in
// the middle of it; then LEVELS. Says where each tap landed, and whether anything was kept
// on the device for a game nobody finished (nothing should be).
const { open } = require('./lib.cjs');
(async () => {
  const [base, out] = process.argv.slice(2);
  const { browser, page, errs } = await open(base, { scale: 2 });
  await page.waitForFunction(() => window.__game && window.__game.scene.isActive('title'), null, { timeout: 40000 });
  await page.waitForTimeout(600);
  await page.evaluate(() => { localStorage.removeItem('rubber-necker-tapes'); window.__game.scene.getScene('title').scene.start('minis'); });
  await page.waitForFunction(() => window.__rn && window.__rn.state === 'menu', null, { timeout: 20000 });
  const where = () => page.evaluate(() => { const r = window.__rn; return { scene: window.__game.scene.getScenes(true).map((s) => s.scene.key).join(','), state: r.state, playing: r.playing, played: r.played, back: r.backTag[0].visible }; });
  const canvas = await page.locator('canvas').boundingBox();
  const tap = async (x, y) => {
    const k = canvas.width / await page.evaluate(() => window.__rn.cameras.main.width / window.__rn.cameras.main.zoom);
    await page.mouse.click(canvas.x + x * k, canvas.y + y * k);
    await page.waitForTimeout(150);
  };
  const tape = (n) => page.evaluate((n) => { const s = window.__rn.tapes.find((t) => t.i === n); return { x: s.x, y: s.y }; }, n);
  const back = async () => { const b = await page.evaluate(() => window.__rn.backAt); await tap(b.x, b.y); };
  const games = await page.evaluate(() => window.__rn.order.length);
  console.log('start', games, 'tapes', JSON.stringify(await where()));
  await page.screenshot({ path: `${out}-shelf.png` });
  // the first tape, and BACK on its card
  const a = await tape(0);
  await tap(a.x, a.y);
  await page.waitForFunction(() => window.__rn.state === 'card', null, { timeout: 20000 });
  console.log('picked the first', JSON.stringify(await where()));
  await back();
  await page.waitForTimeout(500);
  console.log('BACK on its card', JSON.stringify(await where()));
  // the last tape, and BACK in the middle of it
  const b = await tape(games - 1);
  await tap(b.x, b.y);
  await page.waitForFunction(() => window.__rn.state === 'play', null, { timeout: 20000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}-tag.png` });
  console.log('picked the last', JSON.stringify(await where()));
  await back();
  await page.waitForTimeout(600);
  console.log('BACK in the middle', JSON.stringify(await where()));
  await page.screenshot({ path: `${out}-back.png` });
  console.log('kept:', await page.evaluate(() => localStorage.getItem('rubber-necker-tapes')));
  const lv = await page.evaluate(() => window.__rn.levelsAt);
  await tap(lv.x, lv.y);
  await page.waitForTimeout(800);
  console.log('LEVELS', JSON.stringify(await page.evaluate(() => window.__game.scene.getScenes(true).map((s) => s.scene.key))));
  console.log(errs.join('\n') || 'no errors');
  await browser.close();
})();
