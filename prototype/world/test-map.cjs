
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const base='http://127.0.0.1:8765';
const pair={a:{name:'A',date:'1994-04-21',time:'08:15',city:0},b:{name:'B',date:'1992-11-03',time:'22:40',city:1},hatched:true,found:[],tapped:[],journal:[]};
const wait=(p,fn,timeout=180000)=>p.waitForFunction(fn,null,{timeout,polling:250});
const near=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<tol,a+' != '+b);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const normalized=p=>p.map(v=>v/Math.hypot(...p));
// CI supplies the digest-checked bundle from this exact run; local runs still build.
if(process.env.WORLD_BUNDLE_PREBUILT==='1')assert(fs.existsSync('dist/index.html'),'verified bundle missing');
else execFileSync('python3',['tools/build_site.py'],{stdio:'inherit'});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
 for(const [label,url,width,height,touch,known] of [
 ['dev-small',base+'/prototype/world/index.html',320,568,true,false],
 ['bundle-phone',base+'/dist/index.html',390,844,true,true],
 ['bundle-landscape',base+'/dist/index.html',844,390,true,false],
 ['bundle-desktop',base+'/dist/index.html',1440,900,false,true]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,timezoneId:'America/Los_Angeles'});
  const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>errors.push(e.message));
  await ctx.addInitScript(({pair,known})=>{if(!localStorage.getItem('astralbloom.world.v1'))localStorage.setItem('astralbloom.world.v1',JSON.stringify({...pair,journal:known?['frog']:[]}));localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false}));},{pair,known});
  await p.goto(url,{waitUntil:'commit',timeout:120000});await wait(p,()=>window.__world&&__world.state.active==='out'&&!document.querySelector('#map-btn').hidden);
  await p.evaluate(()=>{__world.setHour(13);__world.preview('clear');});await wait(p,()=>__world.weather.now==='clear');
  // Use a genuine screen tap on the visible control. Verify hit testing after
  // any scroll, so a clipped or covered button fails with a useful diagnosis.
  const click=async sel=>{
   const loc=p.locator(sel);
   if(!touch){await loc.click({noWaitAfter:true});return;}
   await loc.scrollIntoViewIfNeeded();
   const box=await loc.boundingBox();assert(box,label+' missing '+sel);
   const x=box.x+box.width/2,y=box.y+box.height/2;
   assert(await p.evaluate(({sel,x,y})=>document.elementFromPoint(x,y)?.closest(sel)===document.querySelector(sel),{sel,x,y}),label+' covered '+sel);
   await p.touchscreen.tap(x,y);
  };
  const snap=()=>p.evaluate(()=>__world.mapState());
  const check=async()=>{
   const s=await snap(),world=await p.evaluate(()=>__world.landscape()),markers=await p.locator('[data-map-marker]').evaluateAll(ns=>ns.map(n=>({id:n.dataset.mapMarker,x:+n.dataset.x,y:+n.dataset.y,z:+n.dataset.z,visible:n.dataset.visible==='true'})));
   for(const m of s.markers){const actual=markers.find(n=>n.id===m.id),v=normalized(m.position);assert(actual);near(actual.x,160+132*dot(v,s.basis.right));near(actual.y,160-132*dot(v,s.basis.up));near(actual.z,dot(v,s.basis.front));assert.equal(actual.visible,actual.z>=-1e-9);}
   assert.deepEqual(s.markers.find(m=>m.id==='player').position,world.player);
   assert.deepEqual(s.markers.find(m=>m.id==='dock').position,world.dock);
   assert(s.markers.find(m=>m.id==='cottage').position.every((v,i)=>v===[0,11.95,0][i]),'cottage coordinates must match exactly (signed zero is geographically identical)');
   return s;
  };
  const shot=async name=>{if(process.env.LANDSCAPE_SHOTS){fs.mkdirSync(process.env.LANDSCAPE_SHOTS,{recursive:true});await p.screenshot({path:process.env.LANDSCAPE_SHOTS+'/map-'+label+'-'+name+'.png'});}};
  const open=async()=>{await click('#map-btn');await wait(p,()=>document.querySelector('#globe-map').open);return check();};
  const close=async()=>{await click('#map-close');await wait(p,()=>!document.querySelector('#globe-map').open,30000);console.log(label+' closed map');};
  if(width<700)assert(await p.locator('#dock').evaluate(n=>n.classList.contains('collapsed')));
  let s=await open();near(s.markers.find(m=>m.id==='player').x,160);near(s.markers.find(m=>m.id==='player').y,160);
  assert.equal(s.markers.find(m=>m.id==='dock').name,known?'Fishing dock':'Unexplored dock');
  await shot('cottage');
  await click('#map-flip');let other=await check();assert(!other.markers.find(m=>m.id==='player').visible);
  await click('#map-center');await check();
  if(touch){
   await p.locator('#map-sphere').scrollIntoViewIfNeeded();
   const box=await p.locator('#map-sphere').boundingBox(),cdp=await ctx.newCDPSession(p),x=box.x+box.width*.7,y=box.y+box.height*.45;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-box.width*.28,y:y+box.height*.1}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await cdp.detach();
   // Let Chromium complete the real drag gesture before the next distinct tap.
   await p.waitForTimeout(400);
  }else{await click('[data-map-turn="1,0"]');}
  let rotated=await check();assert.notDeepEqual(rotated.basis,s.basis);
  assert.deepEqual(rotated.camera,s.camera);assert.deepEqual(rotated.journal,s.journal);assert.deepEqual(rotated.book,s.book);assert.deepEqual(rotated.tapped,s.tapped);
  assert.deepEqual(rotated.markers.find(m=>m.id==='player').position,s.markers.find(m=>m.id==='player').position);
  const probe=await p.evaluate(()=>__world.mapRelocationProbe('dock',[8,8,4]));
  const v=normalized(probe.position);near(probe.x,160+132*dot(v,rotated.basis.right));near(probe.y,160-132*dot(v,rotated.basis.up));assert.notEqual(probe.x,rotated.markers.find(m=>m.id==='dock').x);await check();
  await close();assert.deepEqual((await snap()).markers.find(m=>m.id==='player').position,s.markers.find(m=>m.id==='player').position);
  if(label==='bundle-phone'){
   await p.evaluate(()=>__world.goToDock());await wait(p,()=>__world.state.near==='angler'&&!__world.landscape().moving,420000);
   s=await open();assert(s.markers.find(m=>m.id==='dock').distance<1);await shot('dock');await close();
   // Use the real route and movement loop; sample the equator and far hemisphere.
   const route=await p.evaluate(()=>__world.landscape().route);
   for(const i of [7,8,9,10,11,12]){
    const q=route[i],theta=Math.acos(q[1]/Math.hypot(...q))*180/Math.PI,phi=Math.atan2(q[0],-q[2])*180/Math.PI;
    await p.evaluate(([t,f])=>__world.walkTo(t,f),[theta,phi]);await wait(p,()=>!__world.landscape().moving,420000);
    const pos=await p.evaluate(()=>__world.landscape());assert(Math.abs(pos.theta-theta)<8);
    s=await open();near(s.markers.find(m=>m.id==='player').x,160);near(s.markers.find(m=>m.id==='player').y,160);
    console.log(label+' route '+i+' theta '+pos.theta);
    if(i===8){assert(Math.abs(pos.theta-90)<8);await shot('equator');}if(i===12){assert(pos.theta>150);assert(!s.markers.find(m=>m.id==='cottage').visible);await shot('far-side');await click('#map-flip');assert((await check()).markers.find(m=>m.id==='cottage').visible);}
    await close();
   }
   await p.reload({waitUntil:'commit',timeout:120000});await wait(p,()=>window.__world&&__world.state.active==='out'&&!document.querySelector('#map-btn').hidden);
   s=await open();assert.equal(s.markers.find(m=>m.id==='dock').name,'Fishing dock');assert(s.journal.includes('frog'));await close();
  }
  await click('#door-shortcut');await wait(p,()=>__world.state.active==='in'&&document.querySelector('#map-btn').hidden);
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS globe map '+label);
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
