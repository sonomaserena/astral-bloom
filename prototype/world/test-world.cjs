// Browser verification for the look test. Serve the repo root on 127.0.0.1:8765 first.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const URL = process.env.WORLD_URL || 'http://127.0.0.1:8765/prototype/world/index.html';
const SHOTS = process.env.SHOTS_DIR || '';
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) errors.push(r.status() + ' ' + r.url()); });
      await page.goto(URL); await page.waitForTimeout(2500);
      for (const [name, hour] of [['day', 13], ['dusk', 16.9], ['night', 21.5]]) {
        await page.evaluate(hr => __world.setHour(hr), hour); await page.waitForTimeout(1400);
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/w-${name}-${w}.png` });
      }
      for (const fam of ['fox', 'bear', 'bunny', 'axolotl', 'bond']) {
        await page.click(`[data-fam="${fam}"]`); await page.waitForTimeout(300);
        if (SHOTS && w === 1440) { await page.evaluate(() => { __world.setHour(11); __world.follow(true); }); await page.waitForTimeout(1500); await page.screenshot({ path: `${SHOTS}/w-${fam}.png` }); }
      }
      await page.click('#now'); await page.mouse.click(w / 2, h / 2);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(errors, []);
      console.log(`PASS ${w}px: day, dusk, night, five creatures, no errors`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
