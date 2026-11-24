// Browser verification for the little world. Serve the repo root on 127.0.0.1:8765 first.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const URL = process.env.WORLD_URL || 'http://127.0.0.1:8765/prototype/world/index.html';
const SHOTS = process.env.SHOTS_DIR || '';
const until = async (page, fn, ms = 90000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn)) return; await page.waitForTimeout(200); } throw new Error('timed out waiting for ' + fn); };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) errors.push(r.status() + ' ' + r.url()); });
      await page.goto(URL); await page.waitForTimeout(2000);
      await page.evaluate(() => __world.setHour(13)); await page.waitForTimeout(800);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/g-out-${w}.png` });
      // walk somewhere on the planet
      const before = await page.evaluate(() => __world.state.player);
      await page.evaluate(() => __world.walkTo(28, 120)); await page.waitForTimeout(2500);
      const after = await page.evaluate(() => __world.state.player);
      assert.notDeepEqual(before, after, 'you walked');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/g-walk-${w}.png` });
      for (const name of ['dusk', 'night']) { await page.evaluate(n => __world.setHour(n === 'dusk' ? 16.9 : 21.5), name); await page.waitForTimeout(900); if (SHOTS && w === 390) await page.screenshot({ path: `${SHOTS}/g-${name}-${w}.png` }); }
      await page.evaluate(() => __world.setHour(13));
      // the door
      await page.evaluate(() => __world.goToDoor());
      await until(page, () => __world.state.active === 'in');
      await page.waitForTimeout(1800);
      const s1 = await page.evaluate(() => __world.state);
      assert.equal(s1.floorOf, 'A'); assert.equal(s1.items, 20); assert(s1.threads >= 3, 'threads strung');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/g-in-${w}.png` });
      await page.evaluate(() => __world.walkIn(5, 200)); await page.waitForTimeout(2500);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/g-in2-${w}.png` });
      await page.evaluate(() => __world.showFirstItem());
      assert(await page.locator('#info').isVisible()); assert.match(await page.locator('#info-body').innerText(), /House \d+/);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/g-card-${w}.png` });
      await page.click('#info-close');
      // upstairs and back
      await page.evaluate(() => __world.goToStairs()); await until(page, () => __world.state.floorOf === 'B');
      await page.waitForTimeout(1500); if (SHOTS) await page.screenshot({ path: `${SHOTS}/g-up-${w}.png` });
      assert.match(await page.locator('#where').innerText(), /upstairs/);
      await page.evaluate(() => __world.goToStairs()); await until(page, () => __world.state.floorOf === 'A');
      await page.evaluate(() => __world.goToDoor()); await until(page, () => __world.state.active === 'out');
      await page.waitForTimeout(800);
      // a real tap somewhere on screen, and the keyboard
      await page.mouse.click(w / 2, h * .45); await page.keyboard.down('w'); await page.waitForTimeout(500); await page.keyboard.up('w');
      await page.selectOption('#family', 'bunny'); await page.waitForTimeout(300);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(errors, []);
      console.log(`PASS ${w}px: walked outside, entered, ${s1.items} furnishings and ${s1.threads} threads, card, upstairs and down, back outside, no errors`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
