// Focused bundled phone regression. Real taps use the normal walking/picking loop.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const URL='http://127.0.0.1:8765/dist/index.html';
const shots=process.env.HILL_SHOTS||'';
const pair={a:{name:'A',date:'1994-04-21',time:'08:15',city:0},b:{name:'B',date:'1992-11-03',time:'22:40',city:1},hatched:true,journal:[],found:[],tapped:[]};
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
  for(const n of [0,1]){
   const data=JSON.parse(JSON.stringify(pair));if(n){data.b.date='1990-07-15';data.b.time='';}
   const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,timezoneId:'America/Los_Angeles'});
   await c.addInitScript(d=>{if(!localStorage.getItem('astralbloom.world.v1'))localStorage.setItem('astralbloom.world.v1',JSON.stringify(d));if(!localStorage.getItem('astralbloom.sound.v1'))localStorage.setItem('astralbloom.sound.v1',JSON.stringify(d.b.time?{music:false,sfx:false,voices:true}:{music:false,sfx:false}));},data);
   const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   const wait=(fn,arg,timeout=180000)=>p.waitForFunction(fn,arg,{timeout,polling:250});
   await p.goto(URL,{waitUntil:'commit',timeout:120000});await wait(()=>window.__world&&__world.state.active==='out');
   await p.evaluate(h=>{__world.setHour(h);__world.preview('clear');},n?18:13);
   const shot=async name=>{if(shots){fs.mkdirSync(shots,{recursive:true});await p.screenshot({path:shots+'/'+n+'-'+name+'.png'});}};
   const tap=async sel=>{const b=await p.locator(sel).boundingBox();assert(b,sel);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);};
   const aim=async (v,offset=0)=>{await p.evaluate(([v,o])=>__world.aimAt(v,o),[v,offset]);await wait(()=>Math.abs(__world.cam.az-__world.cam.tAz)<.025,null,60000);};
   const settle=()=>wait(()=>!__world.landscape().moving,null,420000);
   const world=()=>p.evaluate(()=>__world.landscape());
   await wait(()=>Object.values(__world.residentState()).every(s=>s.state!=='loading'));
   const residents=await p.evaluate(()=>__world.residentState());
   for(const n of ['angler','birdsong','button']){assert.equal(residents[n].state,'ready',n+': '+residents[n].error);if(n!=='birdsong')assert(residents[n].colored);}
   const cf=residents.birdsong.modular;assert(cf);assert(!cf.vertexColors);assert.equal(cf.body,'master_body');assert.equal(cf.clips.length,8);assert(cf.perched);assert.deepEqual(cf.hat,[0,.45,-.03]);
   const hill=await p.evaluate(()=>__world.hillState());
   const map=()=>p.evaluate(()=>__world.mapState());
   assert.equal((await map()).markers.find(m=>m.id==='hill').name,'Unexplored hill');
   assert.deepEqual((await map()).markers.find(m=>m.id==='hill').position,hill.position);
   await p.evaluate(()=>__world.goToDock());await settle();assert.equal(await p.evaluate(()=>__world.state.near),'angler');
   const route=(await world()).route;
   // A normal screen tap on the dock-side trail, then another at the hill.
   let revealed=false;
   for(let i=8;i<=hill.index+1;i++){
    const target=route[i];let moved=false;
    for(const off of [0,.6,-.6,1,-1]){
     await aim(target,off);
     const xy=await p.evaluate(v=>__world.screenPoint(v),target);
     const probe=await p.evaluate(([x,y])=>__world.groundTapProbe(x,y),xy);
     if(!probe.canvas||!probe.ground||distance(probe.point,target)>1.1)continue;
     await p.touchscreen.tap(...xy);await settle();
     if(distance((await world()).player,target)<1.3){moved=true;break;}
    }
    assert(moved,'dock-side waypoint '+i);
    await aim(hill.lens);
    if((await world()).hillVisible){revealed=true;await shot('telescope-reveal');break;}
   }
   assert(revealed,'telescope must be visible along the dock-side trail');
   // Tap a visible telescope surface; this queues an ordinary walk.
   let target=null;
   for(const off of [0,.45,-.45,.85,-.85]){
    await aim(hill.lens,off);
    const xy=await p.evaluate(v=>__world.screenPoint(v),hill.lens);
    for(const dy of [0,6,12,-6,20]){
     const hit=await p.evaluate(([x,y])=>__world.hillTapProbe(x,y),[xy[0],xy[1]+dy]);
     if(hit.canvas&&hit.hill){target=[xy[0],xy[1]+dy];break;}
    }if(target)break;
   }
   assert(target,'telescope touch target');await p.touchscreen.tap(...target);await settle();
   assert.equal(await p.evaluate(()=>__world.state.near),'birdsong');
   assert(distance((await world()).player,hill.stand)<1.1);
   if(await p.locator('#info').isVisible())await tap('#info-close');
   let residentTap=null;
   for(const off of [0,.55,-.55,1,-1]){
    await aim(hill.head,off);const xy=await p.evaluate(v=>__world.screenPoint(v),hill.head);
    const hit=await p.evaluate(([x,y])=>__world.hillTapProbe(x,y),xy);
    if(hit.canvas&&hit.birdsong){residentTap=xy;break;}
   }
   assert(residentTap,'resident has a real touch target');await p.touchscreen.tap(...residentTap);
   await p.locator('#info').waitFor({state:'visible'});assert.equal(await p.locator('#info-title').innerText(),'Mrs. Birdsong');
   assert.equal(await p.evaluate(()=>__world.sound.voices),!n);
   if(!n)await wait(()=>__world.voice.last?.character==='birdsong');else assert.equal(await p.evaluate(()=>__world.voice.count),0);
   const initialBlinks=await p.evaluate(()=>__world.residentState().birdsong.modular.blinks);
   await wait(b=>__world.residentState().birdsong.modular.blinks>b,initialBlinks);
   assert((await p.evaluate(()=>__world.residentState().birdsong.modular.blinkPeak))>.9,'all four CF-06B eye/glint morphs actually closed');
   await shot('resident');
   await tap('#info-close');await tap('#act');assert.equal(await p.locator('#info-title').innerText(),'Mrs. Birdsong');
   const before=await map(),state=await p.evaluate(()=>__world.state);
   const beforeAsk=await p.evaluate(()=>__world.voice.count);
   // Allow the preceding greeting's short debounce to expire before asking.
   await p.waitForTimeout(180);
   await tap('#birdsong-ask');const observation=await p.locator('#birdsong-observation').innerText();
   if(!n)await wait(c=>__world.voice.count>c,beforeAsk);else assert.equal(await p.evaluate(()=>__world.voice.count),0);
   const expected=await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('astralbloom.world.v1'));const chart=x=>{const a=AB_CITIES[x.city];return AstroBloom.chart({date:x.date,time:x.time,city:{name:a[0],lat:a[1],lon:a[2],tz:a[3]}});};return AstroBloom.synastry(chart(d.a),chart(d.b))[0];});
   assert(expected);assert(observation.includes(expected.type));assert(observation.includes(expected.orb.toFixed(1)+'° orb'));if(n)assert(observation.includes('noon estimate'));
   await tap('#birdsong-show');await p.locator('#our-chart').waitFor({state:'visible'});
   assert.equal(await p.locator('#chart-pick').inputValue(),'aspect-0');assert.equal(await p.locator('[data-highlighted=true]').count(),2);
   const detail=await p.locator('#chart-detail').innerText();assert(observation.startsWith(detail));await shot('chart-contact');await tap('#chart-close');
   const after=await map();assert.deepEqual(after.book,before.book);assert.deepEqual(after.tapped,before.tapped);// The existing living-world tick can independently record gifts, falling stars,
   // weather and first snow while the encounter or chart is open. Preserve every
   // prior entry, its order, and all non-ambient discoveries; reject any other addition.
   const ambient=new Set(['gift','star','flake','w-rain','w-blooming','w-breezy','w-mist','w-frost','w-aurora','w-rainbow']);
   const additions=after.journal.filter(id=>!before.journal.includes(id));
   assert.deepEqual(after.journal.filter(id=>before.journal.includes(id)),before.journal,'existing journal entries changed');
   assert(additions.every(id=>ambient.has(id)),'unexpected encounter journal additions: '+JSON.stringify(additions));
   assert.equal(new Set(after.journal).size,after.journal.length,'duplicate journal entry');
   console.log('Ambient journal additions during encounter:',JSON.stringify(additions));
   assert.deepEqual(await p.evaluate(()=>__world.state),state);
   await tap('#map-btn');await p.locator('#globe-map').waitFor({state:'visible'});
   const m=(await map()).markers.find(m=>m.id==='hill');assert.equal(m.name,'Stargazing Hill');assert.deepEqual(m.position,hill.position);
   const marker=p.locator('[data-map-marker="hill"]');assert(Math.abs(Number(await marker.getAttribute('data-x'))-m.x)<1e-6);
   await shot('map');await tap('#map-close');
   await aim(hill.bank);
   let left=false;for(const off of [0,.6,-.6,1,-1]){
    await aim(hill.bank,off);const xy=await p.evaluate(v=>__world.screenPoint(v),hill.bank);
    const hit=await p.evaluate(([x,y])=>__world.groundTapProbe(x,y),xy);
    if(!hit.canvas||!hit.ground)continue;
    await p.touchscreen.tap(...xy);await settle();if(distance((await world()).player,hill.bank)<1.3){left=true;break;}
   }
   assert(left,'leave the hill by walking');assert.deepEqual(errors,[]);await c.close();console.log('PASS Stargazing Hill pair '+n);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
