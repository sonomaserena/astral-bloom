
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const pair={a:{name:'A',date:'1994-04-21',time:'08:15',city:0},b:{name:'B',date:'1992-11-03',time:'22:40',city:1},hatched:true,found:[],tapped:[],journal:[]};
const base='http://127.0.0.1:8765';
const wait=(p,fn,arg=null)=>p.waitForFunction(fn,arg,{timeout:30000,polling:100});
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
// CI supplies the digest-checked bundle from this exact run; local runs still build.
if(process.env.WORLD_BUNDLE_PREBUILT==='1')assert(fs.existsSync('dist/index.html'),'verified bundle missing');
else execFileSync('python3',['tools/build_site.py'],{stdio:'inherit'});
(async()=>{
 const b=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
 for(const [label,url,width,height] of [['dev-small',base+'/prototype/world/index.html',320,568],['bundle-phone',base+'/dist/index.html',390,844],['bundle-landscape',base+'/dist/index.html',844,390]]){
  const ctx=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,timezoneId:'America/Los_Angeles'});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(60000);
  await ctx.addInitScript(pair=>{localStorage.setItem('astralbloom.world.v1',JSON.stringify(pair));localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false}));},pair);
  await p.goto(url,{waitUntil:'commit',timeout:120000});
  await p.waitForFunction(()=>window.__world&&__world.state.active==='out'&&!document.querySelector('#map-btn').hidden,null,{timeout:180000,polling:250});
  await p.evaluate(()=>{__world.setHour(13);__world.preview('clear');});
  const state=()=>p.evaluate(()=>__world.mapState());
  const center=async sel=>{const l=p.locator(sel);await l.scrollIntoViewIfNeeded();const b=await l.boundingBox();assert(b,sel);return {x:b.x+b.width/2,y:b.y+b.height/2};};
  const tap=async sel=>{const pt=await center(sel);assert(await p.evaluate(({sel,pt})=>document.querySelector(sel).contains(document.elementFromPoint(pt.x,pt.y)),{sel,pt}),label+' covered '+sel);await p.touchscreen.tap(pt.x,pt.y);};
  const open=async()=>{await tap('#map-btn');await wait(p,()=>document.querySelector('#globe-map').open);};
  const close=async()=>{await tap('#map-close');await wait(p,()=>!document.querySelector('#globe-map').open);};
  const cdp=await ctx.newCDPSession(p);
  const gesture=async(start,end,cancel=false)=>{
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...start,id:1}]});
   if(end)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...end,id:1}]});
   await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});
  };
  const drag=async()=>{await p.locator('#map-sphere').scrollIntoViewIfNeeded();const box=await p.locator('#map-sphere').boundingBox();await gesture({x:box.x+box.width*.7,y:box.y+box.height*.45},{x:box.x+box.width*.42,y:box.y+box.height*.55});};
  const sameLocal=(a,b)=>{assert.deepEqual(a.camera,b.camera);assert.deepEqual(a.journal,b.journal);assert.deepEqual(a.book,b.book);assert.deepEqual(a.tapped,b.tapped);assert.deepEqual(a.markers.find(m=>m.id==='player').position,b.markers.find(m=>m.id==='player').position);};
  await open();const initial=await state();
  // Normal native/synthesized click and the pointer fallback must rotate only once.
  await tap('#map-flip');await wait(p,front=>__world.mapState().basis.front.some((v,i)=>Math.abs(v+front[i])<1e-6)&&__world.mapState().markers.find(m=>m.id==='player').visible===false,initial.basis.front);
  await p.waitForTimeout(350);let s=await state();near(dot(s.basis.front,initial.basis.front),-1);
  await tap('#map-center');await wait(p,()=>__world.mapState().markers.find(m=>m.id==='player').z>.999999);
  for(let i=0;i<3;i++){
   const before=await state();await drag();await wait(p,b=>JSON.stringify(__world.mapState().basis)!==b,JSON.stringify(before.basis));
   const rotated=await state();sameLocal(initial,rotated);
   await tap('#map-flip');await wait(p,front=>__world.mapState().basis.front.reduce((sum,v,i)=>sum+v*front[i],0)<-.999999,rotated.basis.front);
   await p.waitForTimeout(350);near(dot((await state()).basis.front,rotated.basis.front),-1);
   await tap('#map-center');await wait(p,()=>__world.mapState().markers.find(m=>m.id==='player').z>.999999);
   const centered=await state();await tap('[data-map-turn="1,0"]');
   await wait(p,b=>JSON.stringify(__world.mapState().basis)!==b,JSON.stringify(centered.basis));
   await p.waitForTimeout(350);const turned=await state();
   const angle=Math.PI/4,c=Math.cos(angle),sn=Math.sin(angle),[x,y,z]=centered.basis.front;
   [x*c+z*sn,y,z*c-x*sn].forEach((v,k)=>near(turned.basis.front[k],v));
   await tap('#map-center');await wait(p,()=>__world.mapState().markers.find(m=>m.id==='player').z>.999999);
  }
  // A drag starting at a button, a cancelled touch, and a globe drag ending
  // over Close cannot activate it.
  let pt=await center('#map-close');await gesture(pt,{x:pt.x-70,y:pt.y+60});await p.waitForTimeout(350);assert(await p.locator('#globe-map').evaluate(n=>n.open));
  pt=await center('#map-close');await gesture(pt,null,true);await p.waitForTimeout(350);assert(await p.locator('#globe-map').evaluate(n=>n.open));
  const g=await center('#map-sphere');pt=await center('#map-close');await gesture(g,pt);await p.waitForTimeout(350);assert(await p.locator('#globe-map').evaluate(n=>n.open));
  sameLocal(initial,await state());
  if(process.env.DIAG_SHOTS){fs.mkdirSync(process.env.DIAG_SHOTS,{recursive:true});await p.screenshot({path:process.env.DIAG_SHOTS+'/activation-'+label+'.png'});}
  await close();assert.deepEqual((await state()).markers.find(m=>m.id==='player').position,initial.markers.find(m=>m.id==='player').position);
  await open();await drag();await close();await open();
  await p.locator('#map-close').focus();await p.keyboard.press('Enter');await wait(p,()=>!document.querySelector('#globe-map').open);
  await p.locator('#map-btn').focus();await p.keyboard.press('Space');await wait(p,()=>document.querySelector('#globe-map').open);
  await p.locator('#map-close').click({noWaitAfter:true});await wait(p,()=>!document.querySelector('#globe-map').open);
  assert.deepEqual(errors,[]);await cdp.detach();await ctx.close();console.log('PASS touch activation '+label);
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
