// Browser verification for the little world. Serve the repo root on 127.0.0.1:8765 first.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const URL = process.env.WORLD_URL || 'http://127.0.0.1:8765/prototype/world/index.html';
const SHOTS = process.env.SHOTS_DIR || '';
const until = async (page, fn, ms = 300000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn)) return; await page.waitForTimeout(200); } throw new Error('timed out waiting for ' + fn); };
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const [w, h] of (process.env.SIZES || '390x844,1440x900').split(',').map(s => s.split('x').map(Number))) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) errors.push(r.status() + ' ' + r.url()); });
      await page.goto(URL); await page.waitForTimeout(1500);
      // first visit: the entry form
      assert(await page.locator('#entry').isVisible());
      await page.evaluate(() => __world.setHour(19)); await page.waitForTimeout(500);
      await shot(page, `r-entry-${w}`);
      await page.fill('#a-name', 'Serena'); await page.fill('#a-date', '1994-04-21'); await page.fill('#a-time', '08:15');
      await page.fill('#b-name', 'Jules'); await page.fill('#b-date', '1992-11-03'); await page.fill('#b-time', '22:40');
      await page.click('#births button[type=submit]');
      // hatching by the door
      await page.waitForTimeout(1500); await shot(page, `r-stars-${w}`);
      await until(page, () => __world.state.hatchPhase === 'egg');
      await page.waitForTimeout(400); await shot(page, `r-egg-${w}`);
      for (let i = 0; i < 3; i++) await page.click('#warm');
      await page.locator('#meet').waitFor({ state: 'visible', timeout: 300000 });
      assert.match(await page.locator('#meet-name').innerText(), /^Meet \w+!$/);
      await page.waitForTimeout(800); await shot(page, `r-meet-${w}`);
      await page.click('#meet-go');
      await until(page, () => __world.state.active === 'out');
      assert.match(await page.locator('#book-btn').innerText(), /0\/22/);
      await page.evaluate(() => __world.setHour(13));
      // inside, touch everything on both floors
      await page.evaluate(() => __world.goToDoor()); await until(page, () => __world.state.active === 'in');
      await page.waitForTimeout(800);
      await page.evaluate(() => __world.showFirstItem()); await page.waitForTimeout(300); await shot(page, `r-discover-${w}`);
      await page.click('#info-close');
      await page.evaluate(() => __world.touchAll());
      await page.evaluate(() => __world.goToStairs()); await until(page, () => __world.state.floorOf === 'B');
      await page.evaluate(() => __world.touchAll());
      const book = await page.evaluate(() => __world.book);
      assert.equal(book.found, book.total, `every page can be found (${book.found}/${book.total})`);
      await page.click('#book-btn'); await page.waitForTimeout(300);
      assert.equal(await page.locator('#book-pages .page').count(), book.total);
      await shot(page, `r-book-${w}`);
      await page.click('#book-close');
      // remembered on the next visit
      await page.reload(); await page.waitForTimeout(2000);
      const s2 = await page.evaluate(() => __world.state);
      assert.equal(s2.active, 'out'); assert(!(await page.locator('#entry').isVisible()));
      assert.match(await page.locator('#book-btn').innerText(), new RegExp(`${book.total}/${book.total}`));
      // start over clears it
      await page.click('#book-btn'); await page.click('#restart'); await page.waitForTimeout(1500);
      assert(await page.locator('#entry').isVisible());
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(errors, []);
      console.log(`PASS ${w}px: entry, hatched, ${book.found}/${book.total} pages found, remembered after reload, start over, no errors`);
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
