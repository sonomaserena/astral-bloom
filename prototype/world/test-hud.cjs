
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const base='http://127.0.0.1:8765';
// Use an existing garden whose automatic discoveries have already been recorded.
 // The living garden can add weather, seasonal snow, falling stars and a
 // companion's randomly timed flower gift while the HUD is being inspected.
 // Keep exact journal equality meaningful without altering gameplay or ignoring
 // newly introduced entries. The frog and bond-book discovery regressions
 // remain covered by the original browser and landscape suites.
const pair={a:{name:'Alexandria Willow',date:'1994-04-21',time:'08:15',city:0},b:{name:'Christopher Moon',date:'1992-11-03',time:'22:40',city:1},hatched:true,found:[],tapped:[],journal:['frog','gift','star','flake','w-rain','w-blooming','w-breezy','w-mist','w-frost','w-aurora','w-rainbow']};
const wait=(p,fn,arg=null,timeout=120000)=>p.waitForFunction(fn,arg,{timeout,polling:250});
// CI supplies the digest-checked bundle from this exact run; local runs still build.
if(process.env.WORLD_BUNDLE_PREBUILT==='1')assert(fs.existsSync('dist/index.html'),'verified bundle missing');
else execFileSync('python3',['tools/build_site.py'],{stdio:'inherit'});
(async()=>{
 const b=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
 const cases=[['dev-small',base+'/prototype/world/index.html',320,568,true],['bundle-phone',base+'/dist/index.html',390,844,true],['bundle-landscape',base+'/dist/index.html',844,390,true],['bundle-desktop',base+'/dist/index.html',1440,900,false]];
 const requested=process.env.HUD_CASES?process.env.HUD_CASES.split(','):cases.map(c=>c[0]);
 assert(requested.length>0&&new Set(requested).size===requested.length&&requested.every(label=>cases.some(c=>c[0]===label)),'invalid HUD_CASES: '+requested);
 for(const [label,url,w,h,touch] of cases.filter(c=>requested.includes(c[0]))){
  const caseStart=Date.now();console.log('START pocket HUD '+label);
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,timezoneId:'America/Los_Angeles'});
  await ctx.addInitScript(pair=>{if(!localStorage.getItem('astralbloom.world.v1'))localStorage.setItem('astralbloom.world.v1',JSON.stringify(pair));localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false}));},pair);
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(60000);
  await p.goto(url,{waitUntil:'commit',timeout:120000});await wait(p,()=>window.__world&&__world.state.active==='out'&&!document.querySelector('#map-btn').hidden);
  await p.evaluate(()=>{__world.setHour(13);__world.preview('clear');});await wait(p,()=>__world.weather.now==='clear');
  const tap=async sel=>{const l=p.locator(sel);await l.scrollIntoViewIfNeeded();if(touch)await l.tap({noWaitAfter:true});else await l.click({noWaitAfter:true});};
  const shot=async name=>{if(process.env.HUD_SHOTS){fs.mkdirSync(process.env.HUD_SHOTS,{recursive:true});await p.screenshot({path:process.env.HUD_SHOTS+'/'+label+'-'+name+'.png'});}};
  const snapshot=()=>p.evaluate(()=>({space:__world.state.active,floor:__world.state.floorOf,player:__world.state.player,book:__world.book,journal:__world.mapState().journal}));
  const shown=sel=>p.locator(sel).isVisible();
  const layout=async()=>{
   const result=await p.evaluate(()=>{
    const visible=n=>!!n&&!n.hidden&&n.getBoundingClientRect().width>0&&getComputedStyle(n).visibility==='visible'&&getComputedStyle(n).display!=='none';
    const bounds=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height};};
    const rects=Object.fromEntries(['#clock-btn','.location-badge','#pocket-toolbar','#dock','#act','#gift-btn','#toast','#discover','#chart-btn','#door-shortcut','#book-btn','#map-btn'].map(s=>[s,document.querySelector(s)]).filter(([,n])=>visible(n)).map(([s,n])=>[s,bounds(n)]));
    const hits=Object.fromEntries(['#chart-btn','#door-shortcut','#book-btn','#map-btn','#dock-toggle','#clock-btn'].map(s=>[s,document.querySelector(s)]).filter(([,n])=>visible(n)).map(([s,n])=>{const r=n.getBoundingClientRect();return [s,n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))];}));
    return {rects,hits,viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth};
   });
   const {rects:r,hits,viewport:[vw,vh]}=result;assert(!result.overflow,label+' horizontal overflow');
   const overlap=(a,b)=>a.x<b.right-.5&&a.right>b.x+.5&&a.y<b.bottom-.5&&a.bottom>b.y+.5;
   for(const [s,v] of Object.entries(r)){assert(v.x>=-1&&v.y>=-1&&v.right<=vw+1&&v.bottom<=vh+1,label+' offscreen '+s+' '+JSON.stringify(v));}
   for(const [s,hit] of Object.entries(hits))assert(hit,label+' not hit-testable '+s);
   const core=['#chart-btn','#door-shortcut','#book-btn','#map-btn'].filter(s=>r[s]);
   for(const s of core){assert(r[s].w>=44&&r[s].h>=44,label+' small target '+s);for(const k of core.filter(k=>k!==s))assert(!overlap(r[s],r[k]),label+' overlapping '+s+' '+k);}
   for(const s of ['#clock-btn','.location-badge','#dock','#act','#gift-btn','#toast','#discover'])if(r[s])assert(!overlap(r[s],r['#pocket-toolbar']),label+' toolbar overlap '+s);
   if(r['#clock-btn']&&r['.location-badge'])assert(!overlap(r['#clock-btn'],r['.location-badge']));
   return r;
  };
  const suppress=async()=>{for(const s of ['#hud-top','#hud-bottom','#bubble','#buddy-tag'])assert(await p.locator(s).evaluate(n=>getComputedStyle(n).visibility==='hidden'),label+' leaked '+s);};
  assert.equal(await p.locator('#gift-btn').evaluate(n=>n.closest('#dock')?.id),'dock');
  assert.equal(await shown('#gift-btn'),false,label+' solo gift action visible');
  await layout();await shot('outside');
  if(!(await p.locator('#dock').evaluate(n=>n.classList.contains('collapsed'))))await tap('#dock-toggle');
  await layout();
  const out=await snapshot();const doorX=(await layout())['#door-shortcut'].x;
  await tap('#chart-btn');await wait(p,()=>document.querySelector('#our-chart').open);await suppress();
  assert(await p.locator('#chart-frame-owner').innerText().then(s=>s.includes(pair.a.name)));
  const wheel=await p.locator('#chart-wheel svg').boundingBox();assert(Math.abs(wheel.width-wheel.height)<2,label+' wheel letterboxed');
  const select=await p.locator('#chart-house-frame').boundingBox();assert(select.width>=180);
  await shot('chart-wheel');await tap('#chart-list-tab');await shot('chart-list');await tap('#chart-close');await wait(p,()=>!document.querySelector('#our-chart').open);assert.deepEqual(await snapshot(),out);
  await tap('#map-btn');await wait(p,()=>document.querySelector('#globe-map').open);await suppress();await shot('map');await tap('#map-close');await wait(p,()=>!document.querySelector('#globe-map').open);assert.deepEqual(await snapshot(),out);
  await tap('#book-btn');await p.locator('#book').waitFor({state:'visible'});await suppress();
  // Locked hints had inherited the fixed-position hatch hint rule. All 22
  // page hints must stay in their own cards, including during book scroll.
  const hints=await p.locator('#book-pages .page .hint').evaluateAll(ns=>ns.map(n=>({position:getComputedStyle(n).position,inside:n.getBoundingClientRect().left>=n.closest('.page').getBoundingClientRect().left&&n.getBoundingClientRect().right<=n.closest('.page').getBoundingClientRect().right+1})));
  assert(hints.length>0&&hints.every(n=>n.position==='static'&&n.inside),label+' book hint overlap');await shot('book');
  await p.locator('#book').evaluate(n=>n.scrollTop=n.scrollHeight);assert(await p.locator('#book-close').evaluate(n=>{const r=n.getBoundingClientRect();return r.y>=0&&r.bottom<=innerHeight&&n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),label+' sticky close');
  await tap('#tab-journal');assert.equal(await p.getByRole('heading',{name:'Pond frog',exact:true}).count(),1);await shot('journal');await tap('#book-close');assert.deepEqual(await snapshot(),out);
  await tap('#dock-toggle');assert.equal(await shown('#gift-btn'),false,label+' solo gift action visible in Controls');await layout();await shot('expanded');await tap('#dock-toggle');
  await tap('#door-shortcut');await wait(p,()=>__world.state.active==='in'&&!document.querySelector('#door-shortcut').disabled);let r=await layout();assert.equal(r['#door-shortcut'].x,doorX);assert(!(await shown('#map-btn')));assert.match(await p.locator('#door-shortcut').innerText(),/Go outside/);await shot('floor-a');
  await p.evaluate(()=>__world.showFirstItem());await p.locator('#info').waitFor({state:'visible'});await suppress();await shot('planet-panel');await tap('#info-close');await layout();
  await p.evaluate(()=>__world.goToStairs());await wait(p,()=>__world.state.floorOf==='B'&&!document.querySelector('#door-shortcut').disabled);await layout();await shot('floor-b');
  const upstairs=await snapshot();await tap('#book-btn');await suppress();await tap('#book-close');assert.deepEqual(await snapshot(),upstairs);
  await tap('#door-shortcut');await wait(p,()=>__world.state.active==='out'&&!document.querySelector('#door-shortcut').disabled);await layout();
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS pocket HUD '+label+' elapsed_ms='+ (Date.now()-caseStart));
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
