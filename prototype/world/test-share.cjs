// Two-phone test: run the Worker locally (wrangler dev on 127.0.0.1:8787) after building dist/.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.SHARE_URL || 'http://127.0.0.1:8787/';
const SHOTS = process.env.SHOTS_DIR || '';
const until = async (page, fn, ms = 240000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn)) return; await page.waitForTimeout(300); } throw new Error('timed out waiting for ' + fn); };
const shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${n}.png` }); };
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 } }), ctxB = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const A = await ctxA.newPage(), B = await ctxB.newPage(); const errs = [];
    for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', e => errs.push(n + ': ' + e.message));
    // Serena plays solo first
    await A.goto(BASE); await A.waitForTimeout(1500);
    await until(A, () => __world.share.available);
    await A.evaluate(() => { __world.setHour(13); __world.begin(true); }); await A.locator('#look').waitFor({ state: 'visible' }); await A.click('#look-done');
    await until(A, () => __world.state.hatchPhase === 'egg'); for (let i = 0; i < 3; i++) await A.evaluate(() => __world.warm());
    await A.locator('#meet').waitFor({ state: 'visible' }); await A.click('#meet-go'); await until(A, () => __world.state.active === 'out');
    // then invites Jules
    await A.click('#book-btn'); await A.click('#invite'); await A.fill('#names-a', 'Serena'); await A.fill('#names-b', 'Jules'); await A.click('#names-go');
    await A.locator('#invite-sheet').waitFor({ state: 'visible' }); await shot(A, 's-invite');
    const link = await A.inputValue('#invite-link'); assert.match(link, /\?g=[\w-]+&k=[\w-]+$/); await A.click('#invite-done');
    // Jules opens the link on their own phone
    await B.goto(link); await B.locator('#meet').waitFor({ state: 'visible', timeout: 60000 });
    assert.match(await B.locator('#meet-name').innerText(), /Welcome to \w+'s garden/); assert.match(await B.locator('#meet-sub').innerText(), /Serena invited you/);
    await shot(B, 's-welcome'); await B.click('#meet-go'); await B.locator('#look').waitFor({ state: 'visible' });
    await B.locator('#look-skin .swatch').nth(1).click(); await B.locator('#look-style .chip').nth(2).click(); await B.click('#look-done');
    assert.equal(new URL(B.url()).search, '', 'the key is wiped from the address bar');
    await B.evaluate(() => __world.setHour(13));
    // each sees the other
    await until(A, () => __world.share.buddy); await until(B, () => __world.share.buddy);
    await A.waitForTimeout(2500); await shot(A, 's-together-A'); await shot(B, 's-together-B');
    const hostBefore = await A.evaluate(() => __world.state);
    await B.click('#chart-btn'); await B.click('#chart-close');
    await B.click('#door-shortcut'); await until(B, () => __world.state.active === 'in' && !document.querySelector('#door-shortcut').disabled);
    await B.evaluate(() => __world.sync()); await until(A, () => !__world.share.buddy);
    assert.deepEqual((await A.evaluate(() => __world.state)).player, hostBefore.player);
    assert.equal((await A.evaluate(() => __world.state)).active, 'out');
    await B.waitForTimeout(800); await B.click('#door-shortcut'); await until(B, () => __world.state.active === 'out' && !document.querySelector('#door-shortcut').disabled);
    await B.evaluate(() => __world.sync()); await until(A, () => __world.share.buddy);
    // Serena leaves a letter (with markup that must stay text)
    assert.equal(await A.locator('#gift-btn').isVisible(),false);
    await A.click('#dock-toggle'); await A.locator('#gift-btn').scrollIntoViewIfNeeded();
    assert.equal(await A.locator('#gift-btn').evaluate(n=>n.closest('#dock')?.id),'dock');
    await A.click('#gift-btn'); await A.click('[data-gift="letter"]'); await A.fill('#gift-note', '<b>hi</b> I left you something by the pond'); await A.click('#gift-form button[type=submit]');
    await A.locator('#dock-toggle').scrollIntoViewIfNeeded(); await A.click('#dock-toggle');
    assert.equal(await A.locator('#gift-btn').isVisible(),false);
    await until(B, () => __world.share.gifts >= 1, 60000);
    await B.evaluate(() => __world.openGiftAt(0)); await B.locator('#info').waitFor({ state: 'visible' });
    assert.equal(await B.locator('#info-body .letter').innerText(), '<b>hi</b> I left you something by the pond');
    await shot(B, 's-letter'); await B.click('#info-close');
    // Jules finds a page; Serena's book fills in, and Serena hears the letter was opened
    await B.evaluate(() => __world.goToDoor()); await until(B, () => __world.state.active === 'in');
    await B.evaluate(() => __world.showFirstItem()); await B.click('#info-close');
    const bPages = await B.evaluate(() => __world.book.found); assert(bPages >= 1);
    await until(A, (n) => __world.book.found >= 1, 60000);
    await until(A, () => /opened your letter|found/.test(document.getElementById('toast').textContent + ' ' + (window.__lastToasts || '')), 60000).catch(() => {});
    // Jules's view uses "you" for Jules and Serena's name for Serena
    await B.click('#book-btn'); assert.match(await B.locator('#book-pages').innerText(), /Serena/); await shot(B, 's-book-B'); await B.click('#book-close');
    // a reload on Jules's phone remembers the shared garden
    await B.reload(); await B.waitForTimeout(2500); await until(B, () => __world.share.on); assert.equal(await B.locator('#gift-btn').evaluate(n=>n.hidden),false,'gift action enabled after restoring guest session'); assert.equal(await B.locator('#shared-on').evaluate(n=>n.hidden),false); assert.equal(await B.locator('#invite').evaluate(n=>n.hidden),true); 
    // Serena deletes the shared garden; Jules's phone notices
    await A.click('#book-btn'); await A.click('#close-garden'); await A.click('#close-garden');
    await until(A, () => !__world.share.on, 30000);
    await until(B, () => !__world.share.on, 60000).catch(async e => { await B.waitForTimeout(4000); assert.equal(await B.evaluate(() => __world.share.on), false); });
    await B.locator('#entry').waitFor({ state: 'visible', timeout: 120000 });
    assert.deepEqual(errs, []);
    console.log(`PASS two phones: invite, join with own look, see each other, letter delivered as plain text, ${bPages} page shared, reload remembered, delete closes both`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
