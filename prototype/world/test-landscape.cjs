// Phone-sized acceptance walk: real screen taps and the production movement loop.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const URL=process.env.WORLD_URL||'http://127.0.0.1:8765/prototype/world/index.html';
const dir=process.env.LANDSCAPE_SHOTS||'';
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const unit=(p,r=12)=>p.map(v=>v*r/Math.hypot(...p));
const surface=(theta,phi)=>{const t=theta*Math.PI/180,p=phi*Math.PI/180;return [12*Math.sin(t)*Math.sin(p),12*Math.cos(t),-12*Math.sin(t)*Math.cos(p)];};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,timezoneId:'America/Los_Angeles'});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Pre-existing saved garden: the new scenery must require no reset or migration.
  await page.addInitScript(()=>{
   if(!localStorage.getItem('astralbloom.world.v1'))localStorage.setItem('astralbloom.world.v1',JSON.stringify({a:{name:'A',date:'1994-04-21',time:'08:15',city:0},b:{name:'B',date:'1992-11-03',time:'22:40',city:1},hatched:true,found:[],tapped:[],journal:[]}));
   localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false}));
  });
  await page.goto(URL,{waitUntil:'commit',timeout:120000});await page.waitForFunction(()=>window.__world&&__world.state.active==='out',null,{timeout:180000,polling:250});
  await page.evaluate(()=>{__world.setHour(13);__world.preview('clear');});
  const info=()=>page.evaluate(()=>__world.landscape());
  const shot=async name=>{if(dir){fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:dir+'/'+name+'.png'});}};
  const aim=async(p,offset=0)=>{
   await page.evaluate(([p,offset])=>__world.aimAt(p,offset),[p,offset]);
   await page.waitForFunction(()=>Math.abs(__world.cam.az-__world.cam.tAz)<.02,{},{timeout:30000});
   await page.waitForTimeout(400);
  };
  // Long trail walks run slowly on CI machines with no graphics card (a few frames a second), so they get more time.
  const settle=async(ms=120000)=>{await page.waitForFunction(()=>!__world.landscape().moving,{},{timeout:ms});await page.waitForTimeout(350);};
  // A real screen tap can hit the angler (including the dock's talk hit
  // target) and open a dialogue on arrival. Cards remain open until dismissed;
  // never click through one or reuse its earlier time-of-day clue.
  const cardState=()=>page.evaluate(()=>({open:!document.querySelector('#info').hidden,title:document.querySelector('#info-title').textContent,body:document.querySelector('#info-body').innerText,night:__world.dbg().night,weather:__world.weather.now,near:__world.state.near,lastTap:__world.lastTap}));
  const closeAnglerCard=async label=>{
   const card=await cardState();
   if(!card.open)return;
   console.log('Encounter card before '+label,JSON.stringify(card));
   assert.equal(card.title,'The pond angler',label+' unexpected open card');
   // Verify a real angler clue before closing; do not silently dismiss unrelated cards.
   assert.match(card.body,/Come back|Little fellow by the pink water lily|rain has company/);
   await page.locator('#info-close').click();
   await page.locator('#info').waitFor({state:'hidden'});
  };
  const openFreshAngler=async label=>{
   await closeAnglerCard(label);
   assert.equal(await page.evaluate(()=>__world.state.near),'angler',label+' must be near the angler');
   await page.getByRole('button',{name:'Talk to the angler'}).click();
   await page.locator('#info').waitFor({state:'visible'});
   const card=await cardState();
   assert.equal(card.title,'The pond angler');
   console.log('Fresh encounter '+label,JSON.stringify(card));
  };
  const tap=async(p,label,tolerance=.8,offset=0)=>{
   await closeAnglerCard('navigation '+label);
   await aim(p,offset);
   const xy=await page.evaluate(p=>__world.screenPoint(p),p);
   assert(xy[0]>1&&xy[0]<389&&xy[1]>1&&xy[1]<843,label+' target off screen '+xy);
   let q;
   // The creature, butterflies and fireflies wander on their own. If one drifts under the tap,
   // the tap touches it instead of walking (as it should for a person), so aim again and retry.
   // A wanderer under the tap is retried on the same aim once it moves; then the aim swings
   // either side (some swung views are blocked by original trees, in every build).
   const offsets=[0,0,.65,-.65];
   for(let attempt=0;attempt<offsets.length;attempt++){
    const before=(await info()).player;
    let at;
    if(label==='approach-1'){
     // Choose a camera angle where the intended first waypoint is tappable.
     // The companion and cottage can occlude this ground point.
     const probes=[];
     for(const delta of [0,-.35,-.65,.35,.65,-1,1]){
      await aim(p,offset+delta);
      const candidate=await page.evaluate(p=>__world.screenPoint(p),p);
      if(candidate[0]<=1||candidate[0]>=389||candidate[1]<=1||candidate[1]>=843)continue;
      const hit=await page.evaluate(([x,y])=>__world.groundTapProbe(x,y),candidate);
      probes.push({delta,candidate,hit});
      if(hit.canvas&&hit.ground&&distance(unit(hit.point),unit(p))<tolerance){at=candidate;break;}
     }
     assert(at,label+' no unobstructed walking target '+JSON.stringify(probes));
     console.log(label+' selected ground tap '+JSON.stringify({attempt,at,probes}));
    }else at=attempt?await (async()=>{await aim(p,offset+offsets[attempt]);return page.evaluate(p=>__world.screenPoint(p),p);})():xy;
    assert(at[0]>1&&at[0]<389&&at[1]>1&&at[1]<843,label+' retry target off screen '+at);
    await page.touchscreen.tap(...at);await page.waitForTimeout(200);await settle();
    q=await info();const hit=await page.evaluate(()=>__world.lastTap);
    await closeAnglerCard('navigation '+label+' attempt '+(attempt+1));
    if(distance(unit(q.player),unit(p))<tolerance)break;
    if(hit==='ground'||distance(q.player,before)>.3)break;
    console.log(label+': tap landed on '+hit+', trying again');await page.waitForTimeout(1200);
   }
   assert(distance(unit(q.player),unit(p))<tolerance,label+' missed target '+JSON.stringify({target:p,actual:q.player,xy,lastTap:await page.evaluate(()=>__world.lastTap)}));
   assert(q.localGrass>=20,label+' has bare ground '+q.localGrass);
   assert(Math.abs(q.zoom-15)<.3,label+' unexpected zoom '+q.zoom);
   console.log(label,JSON.stringify({theta:+q.theta.toFixed(1),grass:q.localGrass,trees:q.localTrees,calls:q.calls,triangles:q.triangles,companionDistance:+distance(q.player,q.companion).toFixed(2)}));
   return q;
  };
  const initial=await info(),route=initial.route;
  assert(initial.grassNorth>1700&&initial.grassSouth>1700);
  assert(initial.treeNorth>=15&&initial.treeSouth>=15);
  const coverage=await page.evaluate(()=>__world.landscapeCoverage());
  assert(coverage.checked>1850&&coverage.minimum>=12,'whole-globe sample uncovered '+JSON.stringify(coverage));
  console.log('Global coverage',JSON.stringify({grassNorth:initial.grassNorth,grassSouth:initial.grassSouth,treeNorth:initial.treeNorth,treeSouth:initial.treeSouth,...coverage}));
  assert.equal((await page.evaluate(()=>__world.sound)).music,false);
  assert.equal((await page.evaluate(()=>__world.sound)).sfx,false);
  await aim([0,12,0]);assert((await info()).cottageVisible);await shot('01-cottage');
  let lost=false,revealed=false;
  // First waypoint lies just inside the initial player position; walk forward.
  for(let i=1;i<7;i++){
   await aim(route[i]);
   const before=await info();
   if(before.lanternVisible){assert(lost,'lantern appeared before the cottage was over the curve');revealed=true;}
   const q=await tap(route[i],'approach-'+i,.8,i===1?-.7:0);
   await aim([0,12,0]);
   if((await info()).cottageOccluded)lost=true;
   await aim(route[i+1]);
   const next=await info();
   if(next.lanternVisible){assert(lost,'lantern appeared before the cottage was over the curve');if(!revealed)await shot('02-lantern-reveal');revealed=true;}
  }
  assert(lost&&revealed,'both horizon events must occur');
  await tap(route[7],'dock-bank',1.8);
  // Tap the dock itself, using its production hit target and walkable deck.
  if(distance((await info()).player,initial.dock)>.3){
   await aim(initial.dock);const xy=await page.evaluate(p=>__world.screenPoint(p),initial.dock);
   await page.touchscreen.tap(...xy);await page.waitForTimeout(200);await settle();
  }
  assert.equal(await page.evaluate(()=>__world.state.near),'angler');
  assert(distance((await info()).player,initial.dock)<.65,'must stand on the actual dock');
  await aim([0,12,0]);const dock=await info();assert(dock.cottageOccluded&&!dock.cottageVisible,'cottage must be hidden by the globe from dock');
  await shot('03-dock-looking-home');
  console.log('Dock looking home',JSON.stringify({theta:dock.theta,cottageOccluded:dock.cottageOccluded,grass:dock.localGrass,trees:dock.localTrees}));
  await openFreshAngler('daylight');
  assert.match(await page.locator('#info-body').innerText(),/Come back/);
  assert.equal(await page.locator('#look-by-lily').count(),0);await page.click('#info-close');await page.locator('#info').waitFor({state:'hidden'});
  for(let i=8;i<route.length;i++){
   const q=await tap(route[i],'loop-'+i,1.1);
   if(i===8)await shot('04-equator');
   if(q.theta>170)await shot('05-far-side');
   if(i===15)await shot('06-return-hemisphere');
  }
  assert((await info()).theta<19,'circle home');
  // A second, unmarked heading, using the ordinary keyboard control as well.
  await tap(surface(29,210),'off-path',1.2,-.7);
  await aim(surface(45,205));await page.evaluate(()=>document.activeElement.blur());
  await page.keyboard.down('w');await page.waitForFunction(()=>__world.landscape().theta>35,{},{timeout:60000});await page.keyboard.up('w');await settle();
  const off=await info();assert(off.localGrass>=20);await shot('07-off-path');
  console.log('Off path',JSON.stringify({theta:off.theta,grass:off.localGrass,trees:off.localTrees}));
  // Return via the walking route (the same path the dock tap queues).
  await page.evaluate(()=>__world.goToDock());await settle(420000);
  assert.equal(await page.evaluate(()=>__world.state.near),'angler');
  await closeAnglerCard('arrival before dusk');
  let twilight=false;
  for(let hour=16;hour<=22;hour+=.25){
   await page.evaluate(hour=>__world.setHour(hour),hour);await page.waitForTimeout(450);
   const n=await page.evaluate(()=>__world.dbg().night);if(n>.3&&n<.95){twilight=true;break;}
  }
  assert(twilight,'find dusk with visible frog');
  await openFreshAngler('dusk');
  assert.match(await page.locator('#info-body').innerText(),/pink water lily/);
  await page.getByRole('button',{name:'Look by the lily pad'}).click();
  await page.locator('#info').waitFor({state:'hidden'});
  assert.equal(await page.locator('#discover-title').innerText(),'Pond frog');await shot('08-muted-dusk-frog');
  await page.reload();await page.waitForFunction(()=>window.__world&&__world.state.active==='out');
  await page.click('#book-btn');await page.click('#tab-journal');
  assert.equal(await page.getByRole('heading',{name:'Pond frog',exact:true}).count(),1);await page.click('#book-close');
  await page.evaluate(()=>{__world.setHour(13);__world.preview('rain');__world.goToDock();});await settle(420000);
  await page.waitForFunction(()=>__world.weather.now==='rain');
  await openFreshAngler('rain');
  assert.match(await page.locator('#info-body').innerText(),/rain has company/);
  assert.equal(await page.locator('#look-by-lily').count(),1);
  assert.deepEqual(errors,[]);
  console.log('PASS phone viewport: existing save, continuous full loop, cottage horizon, off-path heading, daytime clue, muted dusk journal reload, rain clue.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
