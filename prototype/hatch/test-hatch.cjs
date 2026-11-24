// Browser verification for the hatchling prototype. Serve the repo root on 127.0.0.1:8765 first.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const URL = process.env.HATCH_URL || 'http://127.0.0.1:8765/prototype/hatch/index.html';
const SHOTS = process.env.SHOTS_DIR || '';

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const [width, height, reduced] of [[390, 844, false], [1440, 900, false], [390, 844, true]]) {
      const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) errors.push(r.status() + ' ' + r.url()); });
      await page.goto(URL);
      const tag = `${width}${reduced ? '-calm' : ''}`;
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/h-entry-${tag}.png` });
      await page.click('#go');
      if (!reduced) { await page.waitForTimeout(1600); if (SHOTS) await page.screenshot({ path: `${SHOTS}/h-stars-${tag}.png` }); }
      await page.locator('#warm').waitFor({ state: 'visible', timeout: 15000 });
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/h-egg-${tag}.png` });
      await page.click('#warm'); await page.click('#warm');
      if (SHOTS) { await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/h-cracked-${tag}.png` }); }
      await page.click('#warm');
      await page.locator('#meet').waitFor({ state: 'visible', timeout: 10000 });
      const name = await page.locator('#meet-name').innerText();
      assert.match(name, /^Meet \w+!$/);
      assert.equal(await page.locator('#meet-quirks li').count(), 3);
      if (SHOTS) { await page.waitForTimeout(900); await page.screenshot({ path: `${SHOTS}/h-meet-${tag}.png` }); }
      await page.click('#home-go');
      await page.locator('#topbar').waitFor({ state: 'visible' });
      await page.waitForTimeout(reduced ? 300 : 2500);
      const counts = await page.evaluate(() => ({ items: __hatch.items().length, threads: __hatch.threads().length }));
      assert.equal(counts.items, 20, 'both people\'s ten planets are furnished');
      assert(counts.threads >= 3, 'aspect threads drawn');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/h-home-${tag}.png` });
      // tap the creature through the accessible list, then a piece of furniture
      await page.locator('#inventory summary').click();
      await page.locator('#inventory-list button').first().click();
      assert(await page.locator('#info').isVisible());
      await page.locator('#info-close').click();
      await page.locator('#inventory summary').click();
      await page.locator('#inventory-list button').nth(3).click();
      assert.match(await page.locator('#info-body').innerText(), /room/);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/h-item-${tag}.png` });
      await page.locator('#info-close').click();
      await page.click('#floor-b'); await page.waitForTimeout(reduced ? 200 : 1300);
      assert.equal(await page.locator('#floor-b').getAttribute('aria-pressed'), 'true');
      await page.click('#wheel'); await page.waitForTimeout(reduced ? 200 : 2200);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/h-wheel-${tag}.png` });
      // a real tap on the canvas centre should not throw
      await page.mouse.click(width / 2, height / 2);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(errors, []);
      console.log(`PASS ${tag}: hatch, meet ${name.replace(/Meet |!/g, '')}, 20 furnishings, ${counts.threads} threads, floors, chart view, no errors`);
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
