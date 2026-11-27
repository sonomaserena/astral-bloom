// Real phone touches on the existing route and orchard sign, exact bundled build.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const pair={a:{name:'A',date:'1994-04-21',time:'08:15',city:0},b:{name:'B',date:'1992-11-03',time:'22:40',city:1},hatched:true,journal:[],found:[],tapped:[]};
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,timezoneId:'America/Los_Angeles'});
  await c.addInitScript(d=>{if(!localStorage.getItem('astralbloom.world.v1'))localStorage.setItem('astralbloom.world.v1',JSON.stringify(d));localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false}));},pair);
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  const wait=(fn,arg,timeout=180000)=>p.waitForFunction(fn,arg,{timeout,polling:250});
  const world=()=>p.evaluate(()=>__world.landscape()),orchard=()=>p.evaluate(()=>__world.orchardState()),map=()=>p.evaluate(()=>__world.mapState());
  const settle=()=>wait(()=>!__world.landscape().moving,null,420000);
  const shot=async n=>{if(process.env.ORCHARD_SHOTS){fs.mkdirSync(process.env.ORCHARD_SHOTS,{recursive:true});await p.screenshot({path:process.env.ORCHARD_SHOTS+'/'+n+'.png'});}};
  const button=async s=>{const b=await p.locator(s).boundingBox();assert(b,s);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);};
  const aim=async(v,o=0)=>{await p.evaluate(([v,o])=>__world.aimAt(v,o),[v,o]);await wait(()=>Math.abs(__world.cam.az-__world.cam.tAz)<.025,null,60000);};
  const ground=async target=>{
   for(const off of [0,.6,-.6,1,-1]){
    await aim(target,off);const xy=await p.evaluate(v=>__world.screenPoint(v),target);
    const hit=await p.evaluate(([x,y])=>__world.groundTapProbe(x,y),xy);
    if(!hit.canvas||!hit.ground||dist(hit.point,target)>1.1)continue;
    await p.touchscreen.tap(...xy);await settle();if(dist((await world()).player,target)<1.3)return;
   }
   assert.fail('unreachable route point '+JSON.stringify(target));
  };
  await p.goto('http://127.0.0.1:8765/dist/index.html',{waitUntil:'commit',timeout:120000});
  await wait(()=>window.__world&&__world.state.active==='out');
  await p.evaluate(()=>{__world.setHour(13);__world.preview('s-summer');});
  await wait(()=>__world.folkcraftState().season==='summer');
  const folk=()=>p.evaluate(()=>__world.folkcraftState());
  const initialFolk=await folk();assert.deepEqual(initialFolk.treeKinds.slice().sort(),['apple','blossom','lilac','round']);assert.deepEqual(initialFolk.fruitCount,[6,6,6,6]);assert(initialFolk.plants.every(n=>n>0),'clustered plants present');assert(initialFolk.foliage.every(n=>n===1),'one felt crown per orchard tree');
  const o=await orchard(),route=(await world()).route;
  assert.equal(o.trees.length,4);assert(o.trees.every(t=>t.kind==='apple'));
  assert(o.index>=16&&o.index<=20);assert(o.pathClear>1.6,'tree trunks encroach on path');assert(o.signPath>.85,'sign encroaches on path');assert(o.clearance>1.4,'orchard trees collide with original trees');
  const before=await map();assert.equal(before.markers.find(m=>m.id==='orchard').name,'Unexplored grove');assert.deepEqual(before.markers.find(m=>m.id==='orchard').position,o.position);
  // Use the ordinary movement loop to reach the preceding return-trail segment.
  // Existing landscape and hill suites cover every earlier route waypoint.
  const q=route[o.index],theta=Math.acos(q[1]/Math.hypot(...q))*180/Math.PI,phi=Math.atan2(q[0],-q[2])*180/Math.PI;
  // Approach by the established dock route rather than a teleport.
  await p.evaluate(()=>__world.goToDock());await settle();
  const h=await p.evaluate(()=>__world.hillState());
  for(let i=8;i<=o.index;i++){
   const v=route[i],th=Math.acos(v[1]/Math.hypot(...v))*180/Math.PI,ph=Math.atan2(v[0],-v[2])*180/Math.PI;
   await p.evaluate(([a,b])=>__world.walkTo(a,b),[th,ph]);await settle();
   assert(dist((await world()).player,v)<1.5,'return-trail waypoint '+i);
  }
  let target=null;
  for(const off of [0,.45,-.45,.85,-.85]){
   await aim(o.sign,off);const xy=await p.evaluate(v=>__world.screenPoint(v),o.sign);
   for(const dy of [0,6,-6,12,-12]){
    const at=[xy[0],xy[1]+dy],hit=await p.evaluate(([x,y])=>__world.orchardTapProbe(x,y),at);
    if(hit.canvas&&hit.orchard){target=at;break;}
   }if(target)break;
  }
  assert(target,'orchard sign must be a genuine touch target');await p.touchscreen.tap(...target);await settle();
  assert(dist((await world()).player,o.position)<1.1,'walk to orchard');assert((await orchard()).known);
  await shot('orchard-summer');
  for(const [season,visible,color] of [['spring',true,'fff0ec'],['autumn',true,'d96960'],['winter',false,null]]){
   await p.evaluate(s=>__world.preview('s-'+s),season);
   await wait(([v,col])=>__world.orchardState().trees.every(t=>t.fruitVisible===v&&(!col||t.fruitColor===col)),[visible,color]);
   await wait(s=>__world.folkcraftState().season===s,season);
   const f=await folk();assert(f.foliage.every(n=>n===(season==='winter'?0:1)),'seasonal canopy state');assert.equal(f.storedFruit,season==='autumn'||season==='winter'?5:0,'seasonal basket display');assert.deepEqual((await orchard()).trees.map(t=>t.position),o.trees.map(t=>t.position),'season must not relocate trees');
   await shot('orchard-'+season);
  }
  // Wide view must restore foliage rather than leave trees faded. Restore the
  // ordinary camera before running the existing touch/map acceptance.
  await p.evaluate(()=>{__world.preview('s-summer');__world.setHour(22);__world.cam.tDist=40;});
  await wait(()=>__world.cam.dist>=24&&__world.folkcraftState().faded===0&&__world.folkcraftState().season==='summer');
  await shot('folkcraft-orchard-night-globe');
  await p.evaluate(()=>{__world.setHour(13);__world.cam.tDist=15;});await wait(()=>Math.abs(__world.cam.dist-15)<.1);
  await button('#map-btn');await wait(()=>document.querySelector('#globe-map').open);
  const m=(await map()).markers.find(m=>m.id==='orchard');assert.equal(m.name,'Orchard');assert.deepEqual(m.position,o.position);
  const marker=p.locator('[data-map-marker="orchard"]');assert(Math.abs(Number(await marker.getAttribute('data-x'))-m.x)<1e-6);
  const relocated=await p.evaluate(()=>__world.mapRelocationProbe('orchard',[8,8,4]));assert.deepEqual(relocated.position,[8,8,4]);assert.deepEqual((await map()).markers.find(m=>m.id==='orchard').position,o.position);
  await shot('orchard-map');await button('#map-close');
  await ground(route[o.index+1]);assert.deepEqual((await map()).book,before.book);
  assert.deepEqual((await map()).tapped,before.tapped);
  await p.evaluate(()=>__world.goToDoor());await wait(()=>__world.state.active==='in',null,420000);
  assert.deepEqual(errors,[]);await c.close();console.log('PASS orchard seasonal route, sign touch, map and return home');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
