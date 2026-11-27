
const { chromium } = require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const URL='http://127.0.0.1:8765/dist/index.html';
// CI supplies the digest-checked bundle from this exact run; local runs still build.
if(process.env.WORLD_BUNDLE_PREBUILT==='1')assert(fs.existsSync('dist/index.html'),'verified bundle missing');
else execFileSync('python3',['tools/build_site.py'],{stdio:'inherit'});
const pair={a:{name:'Orchid Alpha',date:'1994-04-21',time:'08:15',city:0},b:{name:'Maple Beta',date:'1992-11-03',time:'22:40',city:1},hatched:true,found:[],tapped:[],journal:[]};
const wait=(p,fn,timeout=180000)=>p.waitForFunction(fn,null,{timeout,polling:250});
(async()=>{
 const b=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,timezoneId:'America/Los_Angeles'});
 await c.addInitScript(p=>{if(!localStorage.getItem('astralbloom.world.v1'))localStorage.setItem('astralbloom.world.v1',JSON.stringify(p));localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false}));},pair);
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(URL,{waitUntil:'commit',timeout:120000});await wait(p,()=>window.__world&&__world.state.active==='out');
 const state=()=>p.evaluate(()=>__world.state),book=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('astralbloom.world.v1')).found);
 const tap=id=>p.locator(id).tap({timeout:60000});
 await p.evaluate(()=>__world.goToDock());await wait(p,()=>__world.state.near==='angler'&&!__world.landscape().moving,420000);
 assert(await p.locator('#dock').evaluate(n=>n.classList.contains('collapsed')));
 const dock=await state(),before=await book();
 await tap('#chart-btn');assert(await p.locator('#our-chart').isVisible());
 const expected=await p.evaluate(()=>{const data=JSON.parse(localStorage.getItem('astralbloom.world.v1'));const calc=x=>{const c=AB_CITIES[x.city];return AstroBloom.chart({date:x.date,time:x.time,city:{name:c[0],lat:c[1],lon:c[2],tz:c[3]}});};const a=calc(data.a),b=calc(data.b),s=AstroBloom.synastry(a,b);return {lon:a.lon.sun,sign:AstroBloom.SIGNS[Math.floor(a.lon.sun/30)],orb:s[0].orb.toFixed(1),type:s[0].type,n:s.length};});
 await p.locator('[data-chart-target="A-sun"]').dispatchEvent('click');const placement=await p.locator('#chart-detail').innerText();assert(placement.includes((Math.floor(expected.lon%30*10)/10).toFixed(1)+'° '+expected.sign));
 await p.locator('#chart-wheel').scrollIntoViewIfNeeded();
 const lineTap=await p.evaluate(()=>{for(const g of document.querySelectorAll('[data-chart-target^="aspect-"]')){const l=g.lastElementChild;for(let i=2;i<9;i++){const q=l.ownerSVGElement.createSVGPoint();q.x=+l.getAttribute('x1')+(+l.getAttribute('x2')-+l.getAttribute('x1'))*i/10;q.y=+l.getAttribute('y1')+(+l.getAttribute('y2')-+l.getAttribute('y1'))*i/10;const s=q.matrixTransform(l.getScreenCTM());if(document.elementFromPoint(s.x,s.y)?.closest('[data-chart-target]')===g)return {x:s.x,y:s.y,id:g.dataset.chartTarget};}}return null;});
 assert(lineTap,'a wheel aspect must be directly tappable');await p.touchscreen.tap(lineTap.x,lineTap.y);assert.equal(await p.locator('#chart-pick').inputValue(),lineTap.id);assert.equal(await p.locator('[data-highlighted=true]').count(),2);
 await p.locator('[data-chart-target="aspect-0"]').dispatchEvent('click');assert.equal(await p.locator('[data-highlighted=true]').count(),2);const aspect=await p.locator('#chart-detail').innerText();assert(aspect.includes(expected.orb+'° orb')&&aspect.includes(expected.type));
 await tap('#chart-list-tab');assert.equal(await p.locator('#chart-list [data-chart-row]').count(),20+expected.n);assert.equal(await p.locator('[data-chart-row="aspect-0"]').innerText(),aspect);assert(placement.startsWith((await p.locator('[data-chart-row="A-sun"]').innerText()).split('\n')[0]));
 await tap('#chart-save');await p.locator('#chart-export-save').waitFor({state:'visible'});await wait(p,()=>!document.querySelector('#chart-export-save').disabled);
 const first=await p.locator('#chart-preview').getAttribute('src');
 assert(first.startsWith('blob:'));
 const getPNG=()=>p.evaluate(async()=>{const blob=await(await fetch(document.querySelector('#chart-preview').src)).blob();return Array.from(new Uint8Array(await blob.arrayBuffer()));});
 const bytes=await getPNG();assert.deepEqual(bytes.slice(0,8),[137,80,78,71,13,10,26,10]);
 if(process.env.LANDSCAPE_SHOTS){fs.mkdirSync(process.env.LANDSCAPE_SHOTS,{recursive:true});fs.writeFileSync(process.env.LANDSCAPE_SHOTS+'/chart-neutral.png',Buffer.from(bytes));}
 await p.locator('#chart-name-A').check();await p.locator('#chart-birth-A').check();await wait(p,()=>!document.querySelector('#chart-export-save').disabled);
 const second=await getPNG();assert.notDeepEqual(second,bytes);
 if(process.env.LANDSCAPE_SHOTS)fs.writeFileSync(process.env.LANDSCAPE_SHOTS+'/chart-one-person.png',Buffer.from(second));
 await p.evaluate(()=>{Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.sharedImage=Array.from(new Uint8Array(await data.files[0].arrayBuffer()));throw new DOMException('Cancelled','AbortError');}});});
 await tap('#chart-export-share');await wait(p,()=>document.querySelector('#chart-export-status').textContent.includes('cancelled'));assert.deepEqual(await p.evaluate(()=>window.sharedImage),second);
 await p.evaluate(()=>Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false}));
 const download=p.waitForEvent('download');await tap('#chart-export-share');const d=await download;assert.deepEqual(fs.readFileSync(await d.path()),Buffer.from(second));
 await tap('#chart-close');assert.deepEqual((await state()).player,dock.player);assert.deepEqual(await book(),before);
 await tap('#door-shortcut');await wait(p,()=>__world.state.active==='in'&&!document.querySelector('#door-shortcut').disabled);
 const entrance=await state();assert.equal(entrance.floorOf,'A');
 await p.evaluate(()=>__world.goToStairs());await wait(p,()=>__world.state.floorOf==='B'&&!document.querySelector('#door-shortcut').disabled);
 const upstairs=await state();await tap('#chart-btn');await tap('#chart-close');assert.deepEqual((await state()).player,upstairs.player);
 await tap('#door-shortcut');await wait(p,()=>__world.state.active==='out'&&!document.querySelector('#door-shortcut').disabled);
 const outside=await state();await p.evaluate(()=>__world.walkTo(30,190));await wait(p,()=>__world.landscape().moving);await wait(p,()=>!__world.landscape().moving,180000);assert.notDeepEqual((await state()).player,outside.player);
 await p.evaluate(()=>__world.walkTo(170,180));await wait(p,()=>!__world.landscape().moving&&__world.landscape().theta>160,420000);
 await p.evaluate(()=>__world.goToDoor());await wait(p,()=>__world.landscape().moving);await tap('#door-shortcut');await wait(p,()=>__world.state.active==='in'&&!document.querySelector('#door-shortcut').disabled);
 assert.deepEqual((await state()).player,entrance.player);await p.waitForTimeout(800);assert.deepEqual((await state()).player,entrance.player);
 await p.evaluate(()=>{const n=document.querySelector('#door-shortcut');n.click();n.click();});await wait(p,()=>__world.state.active==='out'&&!document.querySelector('#door-shortcut').disabled);
 assert.deepEqual((await state()).player,outside.player);
 await p.evaluate(()=>__world.goToDoor());await wait(p,()=>__world.state.active==='in'&&!document.querySelector('#door-shortcut').disabled);
 assert.deepEqual(await book(),before);
 await p.waitForTimeout(800);await tap('#door-shortcut');await wait(p,()=>__world.state.active==='out'&&!document.querySelector('#door-shortcut').disabled);
 for(const missing of [['A'],['A','B']]){
  await p.evaluate(m=>{const data=JSON.parse(localStorage.getItem('astralbloom.world.v1'));m.forEach(w=>data[w.toLowerCase()].time='');localStorage.setItem('astralbloom.world.v1',JSON.stringify(data));},missing);
  await p.reload();await wait(p,()=>window.__world&&__world.state.active==='out');await tap('#chart-btn');await tap('#chart-list-tab');
  assert((await p.locator('[data-chart-row="A-sun"]').innerText()).includes('noon estimate'));
  assert((await p.locator('[data-chart-row="A-sun"]').innerText()).includes('Person A houses unavailable'));
  assert.equal(await p.locator('#chart-house-frame option').count(),3-missing.length);
  assert((await p.locator('[data-chart-row="aspect-0"]').innerText()).includes('noon estimate'));
  await tap('#chart-close');
 }
 // Release the completed solo WebGL context before running two live renderers.
 assert.deepEqual(errors,[]);await c.close();
 // Exercise the real client invitation/join/position code with an isolated in-memory API.
 // Production garden data is never modified by this test.
 const people={A:{look:{skin:1,style:'crop',hair:1,sweater:1},pos:{space:'out',p:[0,12,0]},seenAt:Date.now()},B:{look:{skin:2,style:'curls',hair:1,sweater:1},pos:{space:'out',p:[0,12,0]},seenAt:Date.now()}};
 const sharedBirths={a:pair.a,b:pair.b};const found=[],gifts=[];
 async function mock(ctx){
  await ctx.route('**/api/health',r=>r.fulfill({json:{ok:true}}));
  await ctx.route('**/api/gardens/*',async r=>{
   const req=r.request(),me=req.headers().authorization==='Bearer guest-test-key'?'B':'A';
   if(req.method()==='PATCH'){const data=req.postDataJSON();if(data.pos)people[me].pos=data.pos;if(data.look)people[me].look=data.look;if(data.gift){const gift=data.gift;gifts.push({id:'gift-'+gifts.length,from:me,kind:gift.kind,note:gift.note,space:gift.pos.space,pos:gift.pos,createdAt:Date.now(),openedAt:null});}if(data.openGift){const g=gifts.find(g=>g.id===data.openGift&&g.from!==me);if(g)g.openedAt=Date.now();}for(const item of data.found||[])found.push({...item,who:me,at:Date.now()});}
   people[me].seenAt=Date.now();await r.fulfill({json:{id:'isolated-test',me,births:sharedBirths,people,found,gifts,invited:true,now:Date.now()}});
  });
 }
 const aCtx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const bCtx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 for(const ctx of [aCtx,bCtx]){await mock(ctx);await ctx.addInitScript(()=>localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false})));}
 await aCtx.addInitScript(p=>localStorage.setItem('astralbloom.world.v1',JSON.stringify({...p,share:{id:'isolated-test',key:'owner-test-key',me:'A'}})),pair);
 const host=await aCtx.newPage(),guest=await bCtx.newPage();
 for(const page of [host,guest])page.on('pageerror',e=>errors.push(e.message));
 // The bundled game initializes asynchronously; wait on client readiness
 // rather than the browser load event, which can stall under software WebGL.
 for(const page of [host,guest])page.setDefaultTimeout(120000);
 await host.goto(URL,{waitUntil:'commit',timeout:120000});await wait(host,()=>window.__world&&__world.share.on&&__world.state.active==='out',300000);
 await guest.goto(URL+'?g=isolated-test&k=guest-test-key',{waitUntil:'commit',timeout:120000});await wait(guest,()=>window.__world&&__world.share.on&&__world.state.active==='out',300000);
 assert.equal((await guest.evaluate(()=>__world.share)).me,'B');
 await host.evaluate(()=>__world.sync());await guest.evaluate(()=>__world.sync());
 const hostSpot=await host.evaluate(()=>__world.state.player);const hostServer=JSON.stringify(people.A.pos);
 // Shared-garden gift action is reachable only within expanded Controls.
 async function giftControls(page){
  const button=page.locator('#gift-btn');
  assert.equal(await button.evaluate(n=>n.closest('#dock')?.id),'dock');
  assert.equal(await page.locator('.context-actions #gift-btn').count(),0);
  assert.equal(await button.evaluate(n=>n.hidden),false,'active sharing must enable the gift action, including a restored session');
  assert.equal(await page.locator('#shared-on').evaluate(n=>n.hidden),false,'shared controls must reflect the restored session');
  assert.equal(await page.locator('#invite').evaluate(n=>n.hidden),true,'active sharing must not offer another invite');
  assert.equal(await page.locator('#dock-toggle').getAttribute('aria-expanded'),'false');
  assert.equal(await button.isVisible(),false);
  await page.locator('#dock-toggle').tap();
  assert.equal(await page.locator('#dock-toggle').getAttribute('aria-expanded'),'true');
  await button.waitFor({state:'visible'});
  await button.scrollIntoViewIfNeeded();
  assert(await button.isVisible());
  const hit=await button.evaluate(n=>{const r=n.getBoundingClientRect(),d=document.querySelector('#dock').getBoundingClientRect(),t=document.querySelector('#pocket-toolbar').getBoundingClientRect();return r.height>=44&&r.width>=44&&r.top>=d.top-1&&r.bottom<=d.bottom+1&&r.bottom<=t.top&&n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
  assert(hit,'gift action must be a usable in-panel touch target');
  await button.tap();
  await page.locator('#gift-sheet').waitFor({state:'visible'});
  assert.equal(await page.locator('#hud-bottom').evaluate(n=>getComputedStyle(n).visibility),'hidden');
 }
 async function fold(page){await page.locator('#dock-toggle').scrollIntoViewIfNeeded();await page.locator('#dock-toggle').tap();assert.equal(await page.locator('#gift-btn').isVisible(),false);}
 await giftControls(host);
 await host.locator('[data-gift="letter"]').tap();
 await host.locator('#gift-note').fill('<b>hello</b>');
 await host.locator('#gift-form button[type=submit]').tap();
 await wait(host,()=>__world.share.gifts===1);
 assert.equal(gifts.length,1);assert.equal(gifts[0].kind,'letter');assert.equal(gifts[0].note,'<b>hello</b>');assert.equal(gifts[0].space,'out');
 assert.deepEqual(gifts[0].pos.p,await host.evaluate(()=>__world.landscape().player));
 await fold(host);
 await wait(guest,()=>!__world.share.busy);await guest.evaluate(()=>__world.sync());await wait(guest,()=>__world.share.gifts===1);
 await guest.evaluate(()=>__world.openGiftAt(0));await guest.locator('#info').waitFor({state:'visible'});
 assert.equal(await guest.locator('#info-body .letter').innerText(),'<b>hello</b>');
 await guest.locator('#info-close').tap();await wait(guest,()=>__world.share.gifts===0);await wait(host,()=>__world.share.gifts===0);
 await giftControls(guest);await guest.locator('#gift-cancel').tap();await fold(guest);
 await guest.locator('#map-btn').tap({noWaitAfter:true});
 await wait(guest,()=>document.querySelector('#globe-map').open);
 const guestMap=await guest.evaluate(()=>__world.mapState());assert.deepEqual(guestMap.markers.find(m=>m.id==='player').position,await guest.evaluate(()=>__world.landscape().player));
 await guest.locator('#map-flip').tap({noWaitAfter:true});await guest.locator('#map-center').tap({noWaitAfter:true});await guest.locator('#map-close').tap({noWaitAfter:true});
 assert.deepEqual(await host.evaluate(()=>__world.state.player),hostSpot);assert.equal(JSON.stringify(people.A.pos),hostServer);
 await guest.locator('#chart-btn').tap();await guest.locator('#chart-close').tap();
 await guest.locator('#door-shortcut').tap();await wait(guest,()=>__world.state.active==='in'&&!document.querySelector('#door-shortcut').disabled);
 await guest.evaluate(()=>__world.sync());await wait(guest,()=>!__world.share.busy);await guest.evaluate(()=>__world.sync());
 assert.equal(people.B.pos.space,'A');assert.equal(JSON.stringify(people.A.pos),hostServer);
 await giftControls(guest);await guest.locator('#gift-cancel').tap();await fold(guest);
 assert.deepEqual(await host.evaluate(()=>__world.state.player),hostSpot);assert.equal(await host.evaluate(()=>__world.state.active),'out');
 await guest.waitForTimeout(800);await guest.locator('#door-shortcut').tap();await wait(guest,()=>__world.state.active==='out'&&!document.querySelector('#door-shortcut').disabled);
 await guest.evaluate(()=>__world.sync());await wait(guest,()=>!__world.share.busy);await guest.evaluate(()=>__world.sync());
 assert.equal(people.B.pos.space,'out');assert.deepEqual(await host.evaluate(()=>__world.state.player),hostSpot);
 await aCtx.close();await bCtx.close();
 assert.deepEqual(errors,[]);console.log('PASS isolated two-client invitation: guest shortcut updates only guest position');
 assert.deepEqual(errors,[]);console.log('PASS bundled phone touch: saved pair, full chart parity, discovery unchanged, export PNG/share cancellation/fallback, dock and both floors, pending walking and double tap, original door, unknown times');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
