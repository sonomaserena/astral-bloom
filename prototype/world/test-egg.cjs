// The felt egg (CH-13): the approved spec, the three warmings, the petal opening, reduced motion and
// matching star colours. Serve the repo root on 127.0.0.1:8765 first.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const URL = process.env.WORLD_URL || 'http://127.0.0.1:8765/prototype/world/index.html';
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, '../../workshop/staging/egg/spec.json'), 'utf8')).egg;
const A = {name:'Serena', date:'1994-04-21', time:'08:15', city:0};
const garden = b => ({a:A, b, hatched:false, journal:[], found:[], tapped:[], look:{skin:3, style:'curls'}});
const TWO = garden({name:'Sam', date:'1985-02-11', time:'03:00', city:1}), SAME = garden(Object.assign({}, A, {name:'Sam'}));
(async () => {
  const browser = await chromium.launch({headless:true, args:['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const open = async (data, reduce = false) => {
    const c = await browser.newContext({viewport:{width:390, height:844}, isMobile:true, hasTouch:true, timezoneId:'America/Los_Angeles', reducedMotion:reduce ? 'reduce' : 'no-preference'});
    await c.addInitScript(d => { localStorage.setItem('astralbloom.world.v1', JSON.stringify(d)); localStorage.setItem('astralbloom.sound.v1', JSON.stringify({music:false, sfx:false, voices:false})); }, data);
    await c.route('**/places-data/*.json', r => r.fulfill({json:[]}));
    const p = await c.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(URL, {waitUntil:'commit', timeout:120000});
    await p.waitForFunction(() => window.__world && __world.state.hatchPhase === 'egg', null, {timeout:300000, polling:250});
    return {c, p, errors, egg:() => p.evaluate(() => __world.egg())};
  };
  const until = async (w, fn, arg) => { for (let i = 0; i < 600; i++) { if (await w.p.evaluate(fn, arg)) return; await w.p.waitForTimeout(500); } throw new Error('timed out: ' + fn); };
  // Game time runs slowly under software rendering, so wait for each warming's glow to settle, not for wall time.
  const warm = async (w, n, glow) => { await w.p.locator('#warm').click({noWaitAfter:true, timeout:120000}); await until(w, ([n, g]) => __world.egg().taps === n && Math.abs(__world.egg().glow - g) < .01, [n, glow]); return w.egg(); };
  try {
    // 1. The egg is the approved eight-band spec, in the two star colours, and warms three times.
    const w = await open(TWO);
    let e = await w.egg();
    assert.deepEqual(e.spec, SPEC, 'the egg is built from the approved workshop/staging/egg/spec.json');
    assert.equal(e.bands, 8); assert.equal(e.colors.length, 2); assert.notEqual(e.colors[0], e.colors[1], 'two star colours');
    assert(e.visible); assert(e.open.every(k => k === 0), 'closed'); assert.equal(e.glow, 0);
    e = await warm(w, 1, .22); assert(e.glow > .15, 'warm 1 glows'); assert(e.open.every(k => k === 0), 'warm 1 stays closed');
    e = await warm(w, 2, .34); assert.equal(e.seams.filter(k => k > .9).length, 1, 'warm 2 lights one seam');
    assert.equal(e.open.filter(k => k > .02).length, 2, 'the two petals beside it part a little'); assert(Math.max(...e.open) < .05);
    await w.p.evaluate(() => __world.eggHold(.85)); await w.p.locator('#warm').click({noWaitAfter:true, timeout:120000});
    await until(w, () => __world.egg().phase === 'burst' && __world.egg().t >= .849);
    e = await w.egg(); assert(e.seams.every(k => k > .8), 'warm 3 lights every seam'); assert(e.open.every(k => k > .03 && k < .05), 'and the light leaks through');
    assert(await w.p.locator('#warm').isHidden(), 'no fourth tap');
    const full = e.timing.leak + e.timing.open + .1;
    await w.p.evaluate(t => __world.eggHold(t), full); await until(w, t => __world.egg().t >= t - 1e-3, full);
    e = await w.egg(); assert(e.open.every(k => k > .99), 'all eight petals open'); assert(e.visible);
    await w.p.evaluate(() => __world.eggHold(null));
    await w.p.locator('#meet').waitFor({state:'visible', timeout:300000});
    assert.equal((await w.egg()).visible, false, 'the opened egg gives way to the hatchling');
    await w.p.click('#meet-go'); await until(w, () => __world.state.active === 'out');
    assert.equal(await w.egg(), null, 'the egg is cleared away');
    assert.deepEqual(w.errors, []); await w.c.close();
    // 2. Reduced motion: no wobble or shiver, a slower opening, nothing flies.
    const r = await open(TWO, true);
    e = await r.egg(); assert.equal(e.timing.open, 2.6);
    for (const [n, g] of [[1, .22], [2, .34]]) { e = await warm(r, n, g); assert.equal(e.tilt, 0, 'no wobble with reduced motion'); }
    await r.p.locator('#warm').click({noWaitAfter:true, timeout:120000});
    await until(r, () => __world.egg().phase === 'burst' && __world.egg().t > .3);
    assert.equal((await r.egg()).tilt, 0, 'no shiver with reduced motion');
    await r.p.locator('#meet').waitFor({state:'visible', timeout:300000});
    assert.deepEqual(r.errors, []); await r.c.close();
    // 3. Two players of one element: the bands still read, in two tones of the shared colour.
    const s = await open(SAME);
    e = await s.egg(); assert.notEqual(e.colors[0], e.colors[1], 'matching star colours still make two tones');
    assert.deepEqual(s.errors, []); await s.c.close();
    console.log('felt egg: spec, warmings, opening, reduced motion and matching colours pass');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
