// Browser verification for the living-garden prototype.
// Run from the repo root with a static server on 127.0.0.1:8765.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const URL = 'http://127.0.0.1:8765/prototype/living-garden/index.html';
const SHOTS = process.env.SHOTS_DIR || '';

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, reduced] of [[320, false], [390, false], [1440, false], [390, true]]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) errors.push(r.status() + ' ' + r.url()); });
      await page.goto(URL);
      assert(await page.locator('#intro').isVisible());
      assert.equal(await page.evaluate(() => document.body.classList.contains('calm')), reduced);
      await page.locator('#enter').click();
      await page.locator('#map-image').evaluate(i => i.decode());
      await page.waitForTimeout(reduced ? 50 : 1300);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal overflow');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/map-${width}${reduced ? '-calm' : ''}.png` });

      for (const selector of ['.sigil', '.card']) {
        const buttons = page.locator(selector);
        assert.equal(await buttons.count(), 4);
        for (let i = 0; i < 4; i++) {
          const b = buttons.nth(i);
          const box = await b.boundingBox();
          assert(box.width >= 44 && box.height >= 44, `${selector} ${i} target size`);
          await b.focus();
          await b.press('Enter');
          await page.locator('#detail').waitFor({ state: 'visible' });
          assert(await page.locator('#scene-name').evaluate(e => document.activeElement === e), 'focus moves to scene heading');
          assert(await page.locator('#scene').evaluate(i => i.complete && i.naturalWidth > 0));
          assert.match(await page.locator('#aspect').innerText(), /Illustrative aspect:/);
          assert((await page.locator('#note-full').textContent()).length > 20, 'full field note available to screen readers');
          if (SHOTS && selector === '.card' && (i === 2 || width === 1440)) {
            await page.waitForTimeout(reduced ? 50 : 1800);
            await page.screenshot({ path: `${SHOTS}/scene-${i}-${width}${reduced ? '-calm' : ''}.png`, fullPage: true });
          }
          if (i % 2) await page.keyboard.press('Escape'); else await page.locator('#back').click();
          assert(await page.locator('#overview').isVisible());
          assert(await b.evaluate(e => document.activeElement === e), 'focus returns to the control that opened it');
        }
      }
      await page.locator('#veil').click();
      assert(await page.locator('#weather-note').isVisible());
      await page.locator('#calm').click();
      assert.equal(await page.evaluate(() => document.body.classList.contains('calm')), !reduced);
      if (SHOTS && width === 390 && !reduced) { await page.locator('#calm').click(); await page.waitForTimeout(1800); await page.screenshot({ path: `${SHOTS}/veiling-390.png` }); }
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px${reduced ? ' reduced-motion' : ''}: intro, 8 district controls, decoded scenes, focus return, weather and calm toggles, no overflow or errors`);
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
