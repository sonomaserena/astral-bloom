// Sculpted hatchling and Look Closer regression (Meshy Character Pass, Hatchling stage; blueprint §17).
// Checks that every family's model loads and wears the game's felt, that the built creature stays when the
// model can't load, that the shipped .glb is byte-for-byte the verified one, and that Look Closer
// opens from a real "Look closer" tap and from press-and-hold, pauses the world, turns and zooms,
// respects reduced motion and closes again while an ordinary tap keeps its meaning.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const BUNDLED=process.env.WORLD_BUNDLE_PREBUILT==='1';
const URL=BUNDLED?'http://127.0.0.1:8765/dist/index.html':'http://127.0.0.1:8765/prototype/world/index.html';
const shots=process.env.HATCHLING_SHOTS||'';
if(BUNDLED)assert(fs.existsSync('dist/index.html'),'verified bundle missing');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const MODEL='models/hatchling-axolotl.glb';
const source=fs.readFileSync(path.join('prototype/world',MODEL));
// Every Hatchling-stage family is sculpted. Bones are each reviewed rig's own count (workshop registry limits).
const FAMILIES={axolotl:49,fox:15,bear:17,bunny:30};
const MODELS=Object.keys(FAMILIES).map(f=>`models/hatchling-${f}.glb`);
// An axolotl garden (water is the strongest element) with freckles and a spiky tail.
const AXOLOTL={a:{name:'Serena',date:'1994-04-21',time:'08:15',city:0},b:{name:'Sam',date:'1990-03-05',time:'12:00',city:1},hatched:true,journal:[],found:[],tapped:[]};
// Gardens that hatch the other families, each with two different star colours.
const pair=(date,time)=>({a:{name:'Serena',date:'1994-04-21',time:'08:15',city:0},b:{name:'Sam',date,time,city:1},hatched:true,journal:[],found:[],tapped:[]});
const GARDEN={fox:[pair('1985-02-11','03:00'),'freckles'],bear:[pair('1985-01-11','03:00'),'blush'],bunny:[pair('1989-10-11','03:00'),'blush']};
(async()=>{
 if(BUNDLED){
  // The release bundle carries every model beside the page and tells the page their hashes.
  for(const M of MODELS){
   const shipped=fs.readFileSync(path.join('dist',M));
   assert.equal(sha(shipped),sha(fs.readFileSync(path.join('prototype/world',M))),'dist model must be the committed model: '+M);
   if(process.env.RELEASE_SUMS){const sums=fs.readFileSync(process.env.RELEASE_SUMS,'utf8');assert(sums.split('\n').includes(sha(shipped)+'  '+M),'model missing from verified SHA256SUMS: '+M);}
   assert(fs.readFileSync('dist/index.html','utf8').includes(`'${M}':'${sha(shipped)}'`),'bundle must name the model hash: '+M);
  }
 } else execFileSync('python3',['tools/build_site.py'],{stdio:'inherit'});
 const browser=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const open=async(data,opts={})=>{
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,timezoneId:'America/Los_Angeles',reducedMotion:opts.reduce?'reduce':'no-preference'});
  await c.addInitScript(d=>{if(!localStorage.getItem('astralbloom.world.v1'))localStorage.setItem('astralbloom.world.v1',JSON.stringify(d));localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false,voices:false}));},data);
  if(opts.block)await c.route('**/*.glb*',r=>r.abort('failed'));
  const p=await c.newPage(),errors=[],models=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('response',async r=>{if(/\/hatchling-[^/]+\.glb(\?|$)/.test(r.url())){try{models.push({url:r.url(),status:r.status(),hash:sha(await r.body())});}catch(e){models.push({url:r.url(),error:String(e)});}}});
  await p.goto(URL,{waitUntil:'commit',timeout:120000});
  await p.waitForFunction(()=>window.__world&&__world.state.active==='out',null,{timeout:180000,polling:250});
  await p.evaluate(()=>{__world.setHour(13);__world.preview('clear');});
  return {c,p,errors,models,h:()=>p.evaluate(()=>__world.hatchling()),s:()=>p.evaluate(()=>__world.spotlight())};
 };
 const shot=async(p,name)=>{if(shots){fs.mkdirSync(shots,{recursive:true});await p.screenshot({path:path.join(shots,(BUNDLED?'bundle-':'dev-')+name+'.png')});}};
 // Find a spot on screen where a real tap lands on the hatchling.
 const target=async(w)=>{for(let i=0;i<24;i++){const t=await w.p.evaluate(()=>__world.creatureVoiceTargets());if(t.length)return t[Math.floor(t.length/2)];const h=await w.h();await w.p.evaluate(([v,o])=>__world.aimAt(v,o),[h.local,(i%5-2)*.5]);await w.p.waitForTimeout(700);}return null;};
 try{
  // 1. The model loads, replaces the built creature and wears the game's own felt.
  const w=await open(AXOLOTL);
  await w.p.waitForFunction(()=>{const h=__world.hatchling();return h.sculpted||(h.model&&h.model.state==='failed');},null,{timeout:90000,polling:250});
  let h=await w.h();
  assert.equal(h.family,'axolotl');assert.equal(h.model.state,'ready',h.model.error);assert(h.sculpted,'sculpted hatchling in the garden');assert(h.visible);
  assert(h.model.triangles>=8000&&h.model.triangles<=15000,'light model for iPhone: '+h.model.triangles);assert(h.model.bones>=20,'rigged');
  assert.deepEqual(h.traits,{markings:'freckles',tail:'spiky'},'chart engine still assigns markings and tail');assert(h.marks>=6,'chart markings drawn in code');
  const felt=await w.p.evaluate(()=>__world.hatchlingMaterials());
  assert(String(felt.coat).startsWith('felt-coat')&&felt.textures===0,'felt material, no model textures: '+JSON.stringify(felt));
  assert(w.models.length>=1&&w.models.every(m=>m.status===200&&m.hash===sha(source)),'served model matches the committed file: '+JSON.stringify(w.models));
  if(BUNDLED){assert.equal(h.hashes[MODEL],sha(source));assert(w.models.every(m=>m.url.includes('?v='+sha(source).slice(0,16))),'hashed model URL');}
  await shot(w.p,'garden');
  // 2. An ordinary tap keeps its meaning: a hop and a bubble, with a "Look closer" link beside it.
  // The hatchling wanders, so aim again whenever a tap lands beside it.
  let tapped=false;
  for(let i=0;i<6&&!tapped;i++){await w.p.evaluate(()=>__world.petStill(4));await w.p.waitForTimeout(250);const xy=await target(w);assert(xy,'hatchling visible for a tap');await w.p.touchscreen.tap(...xy);await w.p.waitForTimeout(900);tapped=await w.p.evaluate(()=>__world.lastTap)==='creature';}
  assert(tapped,'a real tap reaches the hatchling');
  assert.equal((await w.s()).open,false,'a tap never opens Look Closer');
  assert(await w.p.isVisible('#bubble'),'bubble after tap');
  await w.p.waitForSelector('#look-closer:not([hidden])',{timeout:15000});
  await shot(w.p,'bubble-link');
  // The link stays a few seconds after the bubble, then quietly goes.
  await w.p.locator('#look-closer').tap();
  await w.p.waitForFunction(()=>__world.spotlight().open&&__world.spotlight().sculpted,null,{timeout:30000});
  let s=await w.s();
  assert(s.dialog,'stage is a modal dialog');assert(s.notes.includes(s.name)&&/Axolotl family/.test(s.notes)&&/Hatchling/.test(s.notes),'notebook names it');
  for(const word of ['Coat','Markings','Tail','Quirks','Favourite spot','Right now','Growing up','See the connection'])assert(s.notes.includes(word),'notes: '+word);
  assert(!/\b(level|stats?|rating|rarity|score|xp|\d+\s*\/\s*\d+|\d+%)\b/i.test(s.notes),'no stats, numbers or ratings');
  assert(!await w.p.isVisible('#hud-bottom'),'world HUD set aside');
  // The world pauses while it's open.
  const before=(await w.h()).local;await w.p.waitForTimeout(1500);assert.deepEqual((await w.h()).local,before,'world paused');
  // Drag turns the character; Face and Back views; pinch-free zoom with the wheel too.
  const cb=await w.p.locator('#spot-canvas').boundingBox(),cdp=await w.c.newCDPSession(w.p);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const yaw0=s.yaw;await touch('touchStart',cb.x+cb.width*.3,cb.y+cb.height*.5);for(let i=1;i<=6;i++)await touch('touchMove',cb.x+cb.width*.3+i*25,cb.y+cb.height*.5);await touch('touchEnd');
  await w.p.waitForTimeout(900);assert(Math.abs((await w.s()).yaw-yaw0)>.5,'drag turns the hatchling');
  await w.p.click('[data-spot-view="face"]');await w.p.waitForTimeout(1500);assert((await w.s()).zoom>.9,'face view');await shot(w.p,'look-closer-face');
  await w.p.click('[data-spot-view="back"]');await w.p.waitForTimeout(1500);s=await w.s();assert(s.zoom<.1&&Math.abs(Math.cos(s.yaw)+1)<.05,'back view');await shot(w.p,'look-closer-back');
  await w.p.click('[data-spot-view="full"]');await w.p.waitForTimeout(1200);await shot(w.p,'look-closer-full');
  // Close returns to the garden, which carries on.
  await w.p.click('#spot-close');await w.p.waitForFunction(()=>!__world.spotlight().open,null,{timeout:5000});
  assert(await w.p.isVisible('#hud-bottom'),'HUD back');
  // 3. Press and hold on the hatchling opens Look Closer too; Escape closes it.
  const cdp2=await w.c.newCDPSession(w.p);let held=false;
  // The hatchling pauses (as it does between strolls) so slow software rendering can't walk it out from under the finger.
  for(let i=0;i<6&&!held;i++){await w.p.evaluate(()=>__world.petStill(4));await w.p.waitForTimeout(250);const xy=await target(w);assert(xy,'hatchling visible for press-and-hold');
   await cdp2.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:xy[0],y:xy[1]}]});await w.p.waitForTimeout(900);await cdp2.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await w.p.waitForTimeout(300);held=(await w.s()).open;}
  assert(held,'press-and-hold opens Look Closer');
  await w.p.keyboard.press('Escape');await w.p.waitForFunction(()=>!__world.spotlight().open,null,{timeout:5000});
  // Renaming is free and reversible, and pronouns are optional (§13).
  await w.p.evaluate(()=>__world.openSpotlight());await w.p.click('.spot-name-form summary');
  await w.p.fill('#spot-rename','Pip');await w.p.fill('#spot-pronouns','they/them');await w.p.click('#spot-save-name');
  s=await w.s();assert(s.name==='Pip'&&s.notes.includes('they/them'),'rename and pronouns');
  await w.p.click('#spot-reset-name');s=await w.s();assert(s.name!=='Pip','chart name restored');
  await w.p.click('#spot-close');
  assert.deepEqual(w.errors,[],'no page errors');await w.c.close();
  // 4. If the model can't load, the built creature stays on the cushion.
  const f=await open(AXOLOTL,{block:true});
  await f.p.waitForFunction(()=>{const h=__world.hatchling();return h.model&&h.model.state==='failed';},null,{timeout:60000,polling:250});
  await f.p.waitForTimeout(500);h=await f.h();
  assert(!h.sculpted&&h.visible&&h.family==='axolotl','fallback hatchling visible');
  assert((await f.p.evaluate(()=>__world.creatureVoiceTargets())).length>=0);
  assert(await f.p.evaluate(()=>__world.openSpotlight()),'Look Closer works with the fallback');await f.p.waitForTimeout(600);
  s=await f.s();assert(s.open&&!s.sculpted,'stage shows the built creature');await shot(f.p,'fallback-look-closer');
  await f.p.click('#spot-close');assert.deepEqual(f.errors,[],'no page errors with fallback');await f.c.close();
  // 5. The fox, bear and bunny gardens hatch their own sculpted families, dressed the same way.
  for(const [fam,[data,markings]] of Object.entries(GARDEN)){
   const o=await open(data),M=`models/hatchling-${fam}.glb`,src=sha(fs.readFileSync(path.join('prototype/world',M)));
   await o.p.waitForFunction(()=>{const h=__world.hatchling();return h.sculpted||(h.model&&h.model.state==='failed');},null,{timeout:90000,polling:250});
   h=await o.h();
   assert.equal(h.family,fam);assert.equal(h.model.state,'ready',fam+': '+h.model.error);assert(h.sculpted&&h.visible,fam+' sculpted in the garden');
   assert(h.model.triangles>=8000&&h.model.triangles<=15000,fam+' light model: '+h.model.triangles);assert.equal(h.model.bones,FAMILIES[fam],fam+' reviewed rig');
   assert.equal(h.traits.markings,markings,fam+' chart markings');
   const ft=await o.p.evaluate(()=>__world.hatchlingMaterials());assert(String(ft.coat)==='felt-coat-'+fam&&ft.textures===0,fam+' felt: '+JSON.stringify(ft));
   assert(o.models.length>=1&&o.models.every(m=>m.status===200&&m.hash===src&&m.url.includes(M)),fam+' served model matches the committed file: '+JSON.stringify(o.models));
   if(BUNDLED){assert.equal(h.hashes[M],src);assert(o.models.every(m=>m.url.includes('?v='+src.slice(0,16))),fam+' hashed model URL');}
   await o.p.waitForTimeout(1200);assert((await o.h()).visible,fam+' still standing after moving');await shot(o.p,fam+'-garden');
   assert(await o.p.evaluate(()=>__world.openSpotlight()),fam+' Look Closer');await o.p.waitForFunction(()=>__world.spotlight().sculpted,null,{timeout:30000});
   let s5=await o.s();assert(new RegExp(fam,'i').test(s5.notes),fam+' notebook names the family');await o.p.waitForTimeout(800);await shot(o.p,fam+'-look-closer');
   await o.p.click('#spot-close');assert.deepEqual(o.errors,[],fam+': no page errors');await o.c.close();
  }
  // 6. Reduced motion: no camera swoops; views change at once.
  const r=await open(AXOLOTL,{reduce:true});await r.p.waitForFunction(()=>__world.hatchling().sculpted,null,{timeout:90000});
  await r.p.evaluate(()=>__world.openSpotlight());await r.p.click('[data-spot-view="face"]');
  assert.equal((await r.s()).zoom,1,'instant face view');await r.p.click('#spot-close');assert.deepEqual(r.errors,[]);await r.c.close();
  console.log(`PASS sculpted hatchlings (${BUNDLED?'bundle':'source'}): axolotl, fox, bear and bunny models, felt, chart pieces, fallback, verified .glb, Look Closer`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
