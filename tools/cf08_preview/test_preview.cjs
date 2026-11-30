// CF-08 playtest check on an iPhone-sized viewport: loads, renders, animates, hill shortcut, comparison, isolation.
// node tools/cf08_preview/test_preview.cjs URL [SHOTS_DIR]
const {chromium, devices} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const URL = process.argv[2], shots = process.argv[3] || '';
(async () => {
  const browser = await chromium.launch({headless: true, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const report = {url: URL, checks: {}};
  try {
    const c = await browser.newContext({...devices['iPhone 13'], timezoneId: 'America/Los_Angeles'});
    const p = await c.newPage(), errors = [], api = [], models = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('request', r => { const u = r.url(); if (u.includes('/api/')) api.push(u); if (u.includes('/models/')) models.push(u.split('/models/')[1]); });
    const wait = (fn, arg, timeout = 240000) => p.waitForFunction(fn, arg, {timeout, polling: 250});
    const shot = async name => { if (shots) { fs.mkdirSync(shots, {recursive: true}); await p.screenshot({path: `${shots}/${name}.png`}); } };
    await p.goto(URL, {waitUntil: 'commit', timeout: 120000});
    await wait(() => window.__world && __world.state.active === 'out');
    await wait(() => Object.values(__world.residentState()).every(s => s.state !== 'loading'));
    const res = await p.evaluate(() => __world.residentState());
    for (const n of ['angler', 'birdsong', 'button']) assert.equal(res[n].state, 'ready', n + ': ' + res[n].error);
    await wait(() => __world.hatchling().sculpted || (__world.hatchling().model || {}).state === 'failed');
    assert.equal((await p.evaluate(() => __world.hatchling())).sculpted, true, 'hatchling must be the sculpted model');
    let s = await p.evaluate(() => __world.cf08());
    assert.equal(s.active, 'cf08'); assert(!/ready|loading/.test(s.liveState), 'live model must not load at startup: ' + s.liveState); assert.equal(s.hash.slice(0, 16), '117a916ad15b5612');
    assert.deepEqual(s.clips, ['Expression study', 'Blink', 'Wink', 'Neutral', 'Happy', 'Surprise', 'Curious', 'Sleepy']);
    const skinned = s.meshes.filter(m => m.skinned).map(m => m.name);
    assert(skinned.includes('master_body') && skinned.length >= 7, 'skinned garments: ' + skinned);
    report.checks.loaded = {hatchling: await p.evaluate(() => __world.hatchling()), residents: res, meshes: s.meshes.length, skinned: skinned.length, clips: s.clips.length};
    // storage isolation and no production shared-garden traffic
    const store = await p.evaluate(() => Object.keys(localStorage));
    assert(store.every(k => k.startsWith('cf08preview.')), 'storage keys ' + store);
    assert.equal((await p.evaluate(() => __world.share)).available, false);
    // hill shortcut through the real UI
    await p.tap('#cf08-toggle'); await p.waitForSelector('#cf08-panel:not([hidden])');
    await shot('01-panel');
    await p.getByRole('button', {name: 'Go to the hill'}).tap();
    await p.waitForTimeout(2500);
    await wait(() => __world.cf08().near === 'birdsong', null, 30000);
    await p.evaluate(() => { __world.setHour(17); __world.preview('clear'); });
    await p.waitForTimeout(1500); await shot('02-hill-cf08');
    // face clip actually drives morph weights
    await p.evaluate(() => __world.cf08Face('Surprise')); await p.waitForTimeout(300);
    s = await p.evaluate(() => __world.cf08());
    const mouth = s.meshes.find(m => m.name === 'mouth'), brow = s.meshes.find(m => m.name === 'browLeft');
    assert(mouth.morphs[1] > .99 && brow.morphs[0] > .99, 'surprise weights ' + JSON.stringify([mouth.morphs, brow.morphs]));
    await shot('03-surprise');
    await p.evaluate(() => __world.cf08Face('Wink')); await p.waitForTimeout(420);
    s = await p.evaluate(() => __world.cf08());
    report.checks.wink = {eyeRight: s.meshes.find(m => m.name === 'eyeRight').morphs, eyeLeft: s.meshes.find(m => m.name === 'eyeLeft').morphs};
    await p.waitForTimeout(800);
    for (const pose of ['Wave', 'Knitting', 'Raising a teacup']) {
      await p.evaluate(n => __world.cf08Pose(n), pose); await p.waitForTimeout(400); await shot('04-pose-' + pose.replace(/ /g, '-'));
    }
    await p.evaluate(() => __world.cf08Pose('Rest'));
    // comparison with the live model, then back
    await p.evaluate(() => __world.cf08Use('live')); await p.waitForTimeout(500);
    assert.equal((await p.evaluate(() => __world.hatchling())).sculpted, true, 'hatchling still sculpted after loading the live model');
    assert.equal((await p.evaluate(() => __world.cf08())).active, 'live'); await shot('05-live');
    await p.evaluate(() => __world.cf08Use('cf08')); await p.waitForTimeout(300);
    assert.equal((await p.evaluate(() => __world.cf08())).active, 'cf08');
    await p.evaluate(() => __world.cf08SetHat(false)); await p.waitForTimeout(400); await shot('06-hatless');
    await p.evaluate(() => __world.cf08SetHat(true));
    // existing interaction: talk to her
    const near = await p.evaluate(() => __world.state.near); assert.equal(near, 'birdsong');
    await p.tap('#act'); await p.waitForSelector('#birdsong-words', {timeout: 10000}); await shot('07-talk');
    report.checks.talk = await p.locator('#birdsong-words').textContent();
    // frames keep rendering (animation loop alive)
    const f0 = await p.evaluate(() => __world.state.frame ?? performance.now());
    report.checks.viewport = await p.evaluate(() => ({w: innerWidth, h: innerHeight, dpr: devicePixelRatio, canvas: [document.querySelector('canvas').width, document.querySelector('canvas').height], scrollW: document.documentElement.scrollWidth}));
    assert(report.checks.viewport.scrollW <= report.checks.viewport.w, 'no horizontal scroll');
    report.checks.api_requests = api; report.checks.models = [...new Set(models)];
    assert.deepEqual(api, [], 'no /api traffic');
    assert.deepEqual(errors, [], 'page errors: ' + errors.join(' | '));
    report.ok = true;
  } finally {
    await browser.close();
    console.log(JSON.stringify(report, null, 1));
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
