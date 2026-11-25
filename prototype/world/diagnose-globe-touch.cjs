
const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const pair={a:{name:'A',date:'1994-04-21',time:'08:15',city:0},b:{name:'B',date:'1992-11-03',time:'22:40',city:1},hatched:true,found:[],tapped:[],journal:[]};
const url='http://127.0.0.1:8765/prototype/world/index.html';
const out=process.env.DIAG_SHOTS||'/tmp/globe-touch';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const results=[];
 try{
 for(const mode of ['tap-only','drag-detach','drag-keep','drag-same-session','drag-detach-no-probe','drag-same-session-no-prevent','drag-keep-large']){
  const width=mode.endsWith('large')?390:320,height=width===390?844:568;
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,timezoneId:'America/Los_Angeles'});
  await ctx.addInitScript(pair=>{
   localStorage.setItem('astralbloom.world.v1',JSON.stringify(pair));
   localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false}));
   window.__touchTrace=[];window.__traceEnabled=false;
   const types=['pointerdown','pointermove','pointerup','pointercancel','gotpointercapture','lostpointercapture','touchstart','touchmove','touchend','touchcancel','mousedown','mouseup','click','close','cancel','scroll','focusin'];
   function record(e,phase){if(!window.__traceEnabled)return;const t=e.target;const id=t?.id||t?.nodeName;const dialog=document.querySelector('#globe-map');const row={phase,type:e.type,id,path:e.composedPath().slice(0,4).map(n=>n.id||n.nodeName),trusted:e.isTrusted,prevented:e.defaultPrevented,x:e.clientX??e.changedTouches?.[0]?.clientX,y:e.clientY??e.changedTouches?.[0]?.clientY,pointer:e.pointerId,primary:e.isPrimary,touches:e.touches?.length,open:dialog?.open,scroll:dialog?.scrollTop,at:Math.round(performance.now())};window.__touchTrace.push(row);}
   for(const type of types){document.addEventListener(type,e=>record(e,'capture'),true);document.addEventListener(type,e=>record(e,'bubble'),false);}
  },pair);
  const p=await ctx.newPage();p.setDefaultTimeout(45000);p.on('pageerror',e=>console.log(mode+' PAGEERROR '+e.message));
  let session;
  const center=async sel=>{const l=p.locator(sel);await l.scrollIntoViewIfNeeded();const b=await l.boundingBox();assert(b);const x=b.x+b.width/2,y=b.y+b.height/2;const hit=await p.evaluate(({x,y})=>{const e=document.elementFromPoint(x,y);return {id:e?.id,tag:e?.tagName,closest:e?.closest('button')?.id};},{x,y});return {x,y,hit};};
  const tap=async sel=>{const {x,y}=await center(sel);await p.touchscreen.tap(x,y);};
  try{
   await p.goto(url,{waitUntil:'commit',timeout:120000});
   await p.waitForFunction(()=>window.__world&&__world.state.active==='out'&&!document.querySelector('#map-btn').hidden,null,{timeout:180000,polling:250});
   await p.evaluate(()=>{__world.setHour(13);__world.preview('clear');window.__traceEnabled=true;});
   await tap('#map-btn');await p.waitForFunction(()=>document.querySelector('#globe-map').open);
   await tap('#map-flip');await tap('#map-center');
   const before=await p.evaluate(()=>__world.mapState());
   if(mode!=='tap-only'){
    if(mode.endsWith('no-prevent')){
     // Diagnostic-only override: suppress preventDefault only on globe pointer events.
     await p.evaluate(()=>{const old=Event.prototype.preventDefault;Event.prototype.preventDefault=function(){if(this.type.startsWith('pointer')&&this.target?.closest?.('#map-sphere'))return;return old.call(this);};});
    }
    await p.locator('#map-sphere').scrollIntoViewIfNeeded();
    const b=await p.locator('#map-sphere').boundingBox(),x=b.x+b.width*.7,y=b.y+b.height*.45;
    session=await ctx.newCDPSession(p);
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-b.width*.28,y:y+b.height*.1,id:1}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    if(mode.includes('detach')){await session.detach();session=null;}
    await p.waitForTimeout(400);
    if(!mode.endsWith('no-probe'))await p.evaluate(()=>__world.mapRelocationProbe('dock',[8,8,4]));
   }
   const after=await p.evaluate(()=>__world.mapState());
   const rotated=JSON.stringify(before.basis)!==JSON.stringify(after.basis);
   const point=await center('#map-close');
   const geometry=await p.evaluate(()=>{const d=document.querySelector('#globe-map'),b=document.querySelector('#map-close'),s=document.querySelector('#map-sphere');const rect=n=>n.getBoundingClientRect().toJSON();return {dialog:rect(d),button:rect(b),sphere:rect(s),scroll:d.scrollTop,clientHeight:d.clientHeight,scrollHeight:d.scrollHeight,active:document.activeElement?.id,visualViewport:{width:visualViewport.width,height:visualViewport.height,offsetTop:visualViewport.offsetTop,scale:visualViewport.scale}};});
   await p.screenshot({path:out+'/'+mode+'-before-close.png'});
   if(mode.startsWith('drag-same-session')){
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point.x,y:point.y,id:2}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else await p.touchscreen.tap(point.x,point.y);
   await p.waitForTimeout(700);
   const closed=await p.evaluate(()=>!document.querySelector('#globe-map').open);
   const trace=await p.evaluate(()=>window.__touchTrace);
   const result={mode,rotated,closed,point,geometry,trace};results.push(result);
   console.log('DIAGNOSTIC '+JSON.stringify({mode,rotated,closed,point,geometry,tail:trace.slice(-20)}));
   await p.screenshot({path:out+'/'+mode+'-after-close.png'});
  }catch(e){const trace=await p.evaluate(()=>window.__touchTrace).catch(()=>[]);results.push({mode,error:String(e),trace});console.log('DIAGNOSTIC ERROR '+mode+' '+e.stack);}
  finally{if(session)await session.detach().catch(()=>{});await ctx.close();}
 }
 }finally{await browser.close();fs.writeFileSync(out+'/trace.json',JSON.stringify(results,null,2));}
 const baseline=results.find(r=>r.mode==='tap-only'),repro=results.find(r=>r.mode==='drag-detach');
 assert(baseline&&repro&&!baseline.error&&!repro.error,'diagnostic cases must execute');
 console.log('SUMMARY '+JSON.stringify(results.map(({mode,rotated,closed,error})=>({mode,rotated,closed,error}))));
 // A failure of the original interaction is intentionally still a failing diagnostic.
 assert.equal(results.length,7);for(const r of results){assert(!r.error&&r.closed&&(r.mode==='tap-only'||r.rotated),r.mode+' failed; inspect trace artifact');}
})().catch(e=>{console.error(e);process.exit(1);});
