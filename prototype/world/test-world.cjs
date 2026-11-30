// Browser verification for the little world. Serve the repo root on 127.0.0.1:8765 first.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const URL = process.env.WORLD_URL || 'http://127.0.0.1:8765/prototype/world/index.html';
const SHOTS = process.env.SHOTS_DIR || '';
const until = async (page, fn, ms = 300000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn)) return; await page.waitForTimeout(200); } throw new Error('timed out waiting for ' + fn); };
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };

(async () => {
  await require('./test-voices.cjs')();
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const [w, h] of (process.env.SIZES || '390x844,1440x900').split(',').map(s => s.split('x').map(Number))) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, timezoneId: 'America/Los_Angeles' });
      await ctx.route('**/places-data/*.json',r=>r.fulfill({json:[
        [1,'San Francisco','California','United States',37.77,-122.42,'America/Los_Angeles',800000,['san francisco'],'US CA',''],
        [2,'New York','New York','United States',40.71,-74.01,'America/New_York',8000000,['new york'],'US NY','']
      ]}));
      const page = await ctx.newPage();
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1') && !r.url().endsWith('/api/health')) errors.push(r.status() + ' ' + r.url()); });
      await page.goto(URL,{waitUntil:'commit',timeout:120000}); await until(page,()=>window.__world&&__world.state.active==='entry');
      // first visit: the entry form
      assert(await page.locator('#entry').isVisible());
      await page.evaluate(() => __world.setHour(19)); await page.waitForTimeout(500);
      await shot(page, `r-entry-${w}`);
      await page.fill('#a-name', 'Serena'); await page.fill('#a-date', '1994-04-21'); await page.fill('#a-time', '08:15');
      await page.fill('#b-name', 'Jules'); await page.fill('#b-date', '1992-11-03'); await page.fill('#b-time', '22:40');
      await page.fill('#a-city','San Francisco');await page.locator('#a-city-results [role=option]').first().click();
      await page.fill('#b-city','New York');await page.locator('#b-city-results [role=option]').first().click();
      await page.click('#births button[type=submit]');
      // your look comes next on a first visit
      await page.locator('#look').waitFor({ state: 'visible' });
      await page.locator('#look-skin .swatch').nth(7).click(); await page.locator('#look-style .chip').nth(1).click(); await page.locator('#look-sweater .swatch').nth(2).click();
      await page.waitForTimeout(w > 400 ? 3500 : 2000); await shot(page, `p-look-${w}`);
      const lk = await page.evaluate(() => __world.look); assert.equal(lk.skin, 7); assert.equal(lk.style, 'afro');
      for (const [i, st] of [[0, 'buns'], [2, 'curls'], [3, 'crop'], [4, 'long']]) { await page.locator('#look-style .chip').nth(i).click(); await page.locator('#look-skin .swatch').nth(i).click(); await page.waitForTimeout(w > 400 ? 1800 : 900); if (w < 400) await shot(page, `p-hair-${st}`); }
      await page.locator('#look-style .chip').nth(1).click(); await page.locator('#look-skin .swatch').nth(6).click();
      await page.click('#look-done');
      // hatching by the door
      await page.waitForTimeout(1500); await shot(page, `r-stars-${w}`);
      await until(page, () => __world.state.hatchPhase === 'egg');
      await page.waitForTimeout(400); await shot(page, `r-egg-${w}`);
      // Warming is an in-page action, not a navigation. Wait for each actual
      // state transition instead of Playwright's post-click navigation heuristic.
      const warm = page.locator('#warm');
      await warm.click({ noWaitAfter: true, timeout: 120000 });
      await until(page, () => document.querySelector('#hint-text').textContent.includes('Keep it warm'));
      await warm.click({ noWaitAfter: true, timeout: 120000 });
      await until(page, () => document.querySelector('#hint-text').textContent.includes('one more'));
      await warm.click({ noWaitAfter: true, timeout: 120000 });
      await until(page, () => __world.state.hatchPhase === 'burst');
      await page.locator('#meet').waitFor({ state: 'visible', timeout: 300000 });
      assert.match(await page.locator('#meet-name').innerText(), /^Meet \w+!$/);
      await page.waitForTimeout(800); await shot(page, `r-meet-${w}`);
      await page.click('#meet-go');
      await until(page, () => __world.state.active === 'out');

      await until(page,()=>Object.values(__world.residentState()).every(s=>s.state!=='loading'));
      const residents=await page.evaluate(()=>__world.residentState());
      for(const [n,bones] of [['angler',24],['birdsong',24],['button',10]]){
        assert.equal(residents[n].state,'ready',n+': '+residents[n].error);
        assert.equal(residents[n].bones,bones);if(n!=='birdsong')assert(residents[n].colored,n+' must be colored');
      }
      assert.deepEqual(residents.button.wings.sort(),['wing.L','wing.R']);
      const cf=residents.birdsong.modular;assert(cf,'CF-08 modular resident required');
      assert.equal(residents.birdsong.correctives,0);assert.equal(residents.birdsong.colored,false);
      assert.equal(cf.body,'master_body');assert.equal(cf.skinned,7);assert(cf.flatFelt>=8);assert.equal(cf.vertexColors,false);assert(cf.srgbMaterials>=12);assert(cf.srgbMatches,'CF-08 materials match authored sRGB');
      assert.deepEqual(cf.clips.sort(),['Blink','Curious','Expression study','Happy','Neutral','Sleepy','Surprise','Wink']);
      assert.deepEqual(cf.face.sort(),['eyeLeft','eyeRight','glintLeft','glintRight']);assert.deepEqual(cf.hat,[0,.45,-.03]);assert(cf.perched);assert.deepEqual(cf.perch,[-.035,.645,0]);
      for(const n of ['angler']){
        assert.equal(residents[n].correctives,12);
        const p=await page.evaluate(n=>__world.residentPoseProbe(n),n);
        assert(Math.abs(p.seat_1-1)<1e-6);assert(Math.abs(p.strideL_1-1)<1e-6);
        for(const [k,v] of Object.entries(p))if(k!=='seat_1'&&k!=='strideL_1')assert(Math.abs(v)<1e-6,k);
      }
      for(const [pose,expected] of [['sleep',[0,0,0,0,.9,.1]],['guilty pebble',[0,0,0,0,0,1]],['flight',[0,0,0,0,0,0]]]){
        const p=await page.evaluate(n=>__world.residentPoseProbe('button',n),pose);
        for(const name of ['wing.L','wing.R']){assert.equal(p[name].length,6);p[name].forEach((v,i)=>assert(Math.abs(v-expected[i])<1e-6,name+' '+pose+' stage '+i));}
      }
      console.log('  founding residents: CF-08 modular materials and face, legacy Angler corrective and Button wrap blending verified');

      assert.match(await page.locator('#book-btn').innerText(), /0\/22/);
      // The real creature hit path must produce a voice while preserving its bubble.
      await until(page,()=>__world.sound.ctx==='running');
      for(let attempt=0;attempt<6;attempt++){
        await until(page,()=>__world.creatureVoiceTargets().length>0);
        const target=await page.evaluate(()=>__world.creatureVoiceTargets()[0]);
        if(!target)continue; // a live companion can move between frames
        await page.mouse.click(...target);
        if(await page.evaluate(()=>__world.voice.last?.character==='hatchling'))break;
      }
      assert.equal(await page.evaluate(()=>__world.voice.last?.character),'hatchling');
      assert.equal(await page.evaluate(()=>__world.lastTap),'creature');
      assert(await page.locator('#bubble').textContent());
      await page.click('#map-btn',{noWaitAfter:true});await until(page,()=>document.querySelector('#globe-map').open);
      assert.equal(await page.locator('[data-map-marker="player"]').getAttribute('data-visible'),'true');
      await page.click('#map-close',{noWaitAfter:true});assert.match(await page.locator('#book-btn').innerText(), /0\/22/);
      await page.click('#chart-btn'); assert.equal(await page.locator('#our-chart').isVisible(),true);
      await page.click('#chart-list-tab'); assert.equal(await page.locator('#chart-list [data-chart-row]').count()>=20,true);
      await page.click('#chart-close'); assert.match(await page.locator('#book-btn').innerText(), /0\/22/);
      await page.evaluate(() => __world.setHour(13));
      if (w < 500) {
        await page.evaluate(() => { __world.preview('clear'); __world.goToDock(); });
        await until(page, () => __world.state.near === 'angler' && __world.dbg().night < .3);
        await page.getByRole('button', {name:'Talk to the angler'}).click();
        assert.match(await page.locator('#info-body').innerText(), /Come back/);
        await until(page,()=>__world.voice.last?.character==='angler');
        assert.equal(await page.locator('#look-by-lily').count(), 0);
        await page.click('#info-close');
        // Voices off must not disable the written dusk clue or frog discovery.
        if (!(await page.locator('[data-snd="voices"]').isVisible())) await page.locator('#dock-toggle').click();
        await page.locator('[data-snd="voices"]').click();
        const mutedCount=await page.evaluate(()=>__world.voice.count);
        await page.evaluate(() => __world.setHour(22));
        await until(page, () => __world.dbg().night > .3);
        await page.getByRole('button', {name:'Talk to the angler'}).click();
        assert.equal(await page.evaluate(()=>__world.voice.count),mutedCount);
        await page.getByRole('button', {name:'Look by the lily pad'}).click();
        assert.equal(await page.locator('#discover-title').innerText(), 'Pond frog');
        await page.reload();
        await until(page,()=>window.__world&&__world.state.active==='out');
        assert.equal(await page.evaluate(()=>__world.sound.voices),false);
        await page.click('#book-btn'); await page.click('#tab-journal');
        assert.equal(await page.getByRole('heading', {name:'Pond frog', exact:true}).count(), 1);
        await page.click('#book-close');
        await page.evaluate(() => __world.setHour(13));
      }
      // the living world: every weather and season, by preview
      const real = await page.evaluate(() => __world.weather);
      console.log(`  today's real garden weather: ${real.real}${real.slow ? ' with ' + real.slow : ''}, ${real.season}`);
      for (const [v, hr] of [['rain', 13], ['blooming', 11], ['mist', 9], ['frost', 8], ['rainbow', 15], ['aurora', 22], ['s-autumn', 14], ['s-winter', 14], ['s-spring', 12], ['real', 13]]) {
        await page.evaluate(([v, hr]) => { __world.setHour(hr); __world.preview(v); }, [v, hr]); await page.waitForTimeout(w > 400 ? 2600 : 1400);
        if (w < 400 || ['rain', 'aurora', 's-winter'].includes(v)) await shot(page, `l-${v}-${w}`);
      }
      const jn = await page.evaluate(() => __world.weather.journal);
      assert(jn >= 6, `weather and seasons noted in the journal (${jn})`);
      await page.click('#clock-btn'); assert(await page.locator('#info').isVisible()); assert.match(await page.locator('#info-title').innerText(), /garden weather/);
      await shot(page, `l-weathercard-${w}`); await page.click('#info-close');
      await page.click('#book-btn'); await page.click('#tab-journal'); await page.waitForTimeout(300); await shot(page, `l-journal-${w}`);
      assert.equal(await page.locator('#journal-pages .page').count(), 23); await page.click('#book-close');
      // inside, touch everything on both floors
      await page.evaluate(() => __world.goToDoor()); await until(page, () => __world.state.active === 'in');
      await page.waitForTimeout(800);
      await page.evaluate(() => __world.showFirstItem()); await page.waitForTimeout(300); await shot(page, `r-discover-${w}`);
      await page.click('#info-close');
      for (const deg of [165, 225, 285, 345, 45, 105]) { const r = 7.3, x = r * Math.cos(deg * Math.PI / 180), z = -r * Math.sin(deg * Math.PI / 180);
        await page.evaluate(([x, z, deg]) => { __world.focusAt(x, .7, z); __world.cam.tDist = 4.2; __world.cam.tEl = .42; __world.cam.tAz = (deg + 90 + 180) * Math.PI / 180 * -1 + Math.PI; }, [x, z, deg]); await page.waitForTimeout(w > 400 ? 3500 : 2200); if (w < 400) await shot(page, `p-furn-${deg}`); }
      await page.evaluate(() => { __world.focusAt(null); __world.cam.tDist = 14; __world.cam.tEl = .88; __world.cam.tAz = 0; });
      await page.evaluate(() => __world.showFirstItem());
      await page.click('#info-close');
      await page.evaluate(() => __world.touchAll());
      await page.evaluate(() => __world.goToStairs()); await until(page, () => __world.state.floorOf === 'B');
      await page.evaluate(() => __world.touchAll());
      const book = await page.evaluate(() => __world.book);
      assert.equal(book.found, book.total, `every page can be found (${book.found}/${book.total})`);
      await page.click('#book-btn'); await page.click('#tab-bond'); await page.waitForTimeout(300);
      assert.equal(await page.locator('#book-pages .page').count(), book.total);
      await shot(page, `r-book-${w}`);
      await page.click('#book-close');
      // remembered on the next visit
      await page.reload(); await page.waitForTimeout(2000);
      const s2 = await page.evaluate(() => __world.state);
      assert.equal(s2.active, 'out'); assert(!(await page.locator('#entry').isVisible()));
      assert.match(await page.locator('#book-btn').innerText(), new RegExp(`${book.total}/${book.total}`));
      // the look and the sound settings survive, the controls fold
      assert.equal((await page.evaluate(() => __world.look)).skin, 6);
      await page.locator('#dock-toggle').click(); await page.locator('#dock-toggle').click();
      const musicBtn = page.locator('#dock [data-snd="music"]'); if (!(await musicBtn.isVisible())) await page.locator('#dock-toggle').click();
      await musicBtn.click(); assert.equal((await page.evaluate(() => __world.sound)).music, false);
      await musicBtn.click(); assert.equal((await page.evaluate(() => __world.sound)).music, true);
      const voiceBtn=page.locator('#dock [data-snd="voices"]'),soundsBtn=page.locator('#dock [data-snd="sfx"]');
      const oldVoice=await page.evaluate(()=>__world.sound.voices);
      await soundsBtn.click();assert.equal(await page.evaluate(()=>__world.sound.voices),oldVoice);
      await voiceBtn.click();assert.deepEqual(await page.evaluate(()=>[__world.sound.music,__world.sound.sfx,__world.sound.voices]),[true,false,!oldVoice]);
      await page.reload();await until(page,()=>window.__world&&__world.state.active==='out');
      assert.deepEqual(await page.evaluate(()=>[__world.sound.music,__world.sound.sfx,__world.sound.voices]),[true,false,!oldVoice]);
      if (!(await voiceBtn.isVisible()))await page.locator('#dock-toggle').click();
      assert.equal(await voiceBtn.getAttribute('aria-pressed'),String(!oldVoice));
      await soundsBtn.click();
      await shot(page, `p-dock-${w}`);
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
