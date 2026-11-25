
const { chromium } = require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const URL='http://127.0.0.1:8765/dist/index.html';
execFileSync('python3',['tools/build_site.py'],{stdio:'inherit'});
const pair={a:{name:'Orchid Alpha',date:'1994-04-21',time:'08:15',city:0},b:{name:'Maple Beta',date:'1992-11-03',time:'22:40',city:1},hatched:true,found:[],tapped:[],journal:[]};
const wait=(p,fn,timeout=180000)=>p.waitForFunction(fn,null,{timeout});
(async()=>{
 const b=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,timezoneId:'America/Los_Angeles'});
 await c.addInitScript(p=>{if(!localStorage.getItem('astralbloom.world.v1'))localStorage.setItem('astralbloom.world.v1',JSON.stringify(p));localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false}));},pair);
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(URL);await wait(p,()=>window.__world&&__world.state.active==='out');
 const state=()=>p.evaluate(()=>__world.state),book=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('astralbloom.world.v1')).found);
 const tap=id=>p.locator(id).tap({timeout:60000});
 await p.evaluate(()=>__world.goToDock());await wait(p,()=>__world.state.near==='angler'&&!__world.landscape().moving,420000);
 assert(await p.locator('#dock').evaluate(n=>n.classList.contains('collapsed')));
 const dock=await state(),before=await book();
 await tap('#chart-btn');assert(await p.locator('#our-chart').isVisible());
 const expected=await p.evaluate(()=>{const data=JSON.parse(localStorage.getItem('astralbloom.world.v1'));const calc=x=>{const c=AB_CITIES[x.city];return AstroBloom.chart({date:x.date,time:x.time,city:{name:c[0],lat:c[1],lon:c[2],tz:c[3]}});};const a=calc(data.a),b=calc(data.b),s=AstroBloom.synastry(a,b);return {lon:a.lon.sun,sign:AstroBloom.SIGNS[Math.floor(a.lon.sun/30)],orb:s[0].orb.toFixed(1),type:s[0].type,n:s.length};});
 await p.locator('[data-chart-target="A-sun"]').dispatchEvent('click');const placement=await p.locator('#chart-detail').innerText();assert(placement.includes((Math.floor(expected.lon%30*10)/10).toFixed(1)+'° '+expected.sign));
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
 const outside=await state();await p.evaluate(()=>__world.walkTo(170,180));await wait(p,()=>__world.landscape().moving);await tap('#door-shortcut');await wait(p,()=>__world.state.active==='in'&&!document.querySelector('#door-shortcut').disabled);
 assert.deepEqual((await state()).player,entrance.player);await p.waitForTimeout(800);assert.deepEqual((await state()).player,entrance.player);
 await p.evaluate(()=>{const n=document.querySelector('#door-shortcut');n.click();n.click();});await wait(p,()=>__world.state.active==='out'&&!document.querySelector('#door-shortcut').disabled);
 assert.deepEqual((await state()).player,outside.player);
 await p.evaluate(()=>__world.goToDoor());await wait(p,()=>__world.state.active==='in'&&!document.querySelector('#door-shortcut').disabled);
 assert.deepEqual(await book(),before);
 for(const missing of [['A'],['A','B']]){
  await p.evaluate(m=>{const data=JSON.parse(localStorage.getItem('astralbloom.world.v1'));m.forEach(w=>data[w.toLowerCase()].time='');localStorage.setItem('astralbloom.world.v1',JSON.stringify(data));},missing);
  await p.reload();await wait(p,()=>window.__world&&__world.state.active==='out');await tap('#chart-btn');await tap('#chart-list-tab');
  assert((await p.locator('[data-chart-row="A-sun"]').innerText()).includes('noon estimate'));
  assert((await p.locator('[data-chart-row="A-sun"]').innerText()).includes('Person A houses unavailable'));
  assert.equal(await p.locator('#chart-house-frame option').count(),3-missing.length);
  assert((await p.locator('[data-chart-row="aspect-0"]').innerText()).includes('noon estimate'));
  await tap('#chart-close');
 }
 assert.deepEqual(errors,[]);console.log('PASS bundled phone touch: saved pair, full chart parity, discovery unchanged, export PNG/share cancellation/fallback, dock and both floors, pending walking and double tap, original door, unknown times');
 await c.close();
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
