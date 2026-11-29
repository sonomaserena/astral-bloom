const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
// PLACES_DATA_ONLY=1 runs the data, time-zone and server-validation assertions without a browser,
// for build machines that cannot run Chromium. The full release runs the whole file.
const DATA_ONLY=process.env.PLACES_DATA_ONLY==='1';
const path='dist/places-data/';
const read=n=>JSON.parse(fs.readFileSync(path+n+'.json','utf8'));
const ctx=vm.createContext({window:{},Intl,Date});
vm.runInContext(fs.readFileSync('prototype/world/places.js','utf8'),ctx);
const P=ctx.window.AB_PLACES;
vm.runInContext(fs.readFileSync('prototype/hatch/chart.js','utf8'),ctx);
const A=ctx.window.AstroBloom;
const search=q=>P.searchRecords(read(P.bucket(q)),q,40);
const has=(q,predicate)=>{const r=search(q).find(predicate);assert(r,'Missing '+q);return r.city;};
const manifest=read('manifest');
assert(manifest.places>=100000&&manifest.countries>=200&&manifest.shards===256);
const greenvilleNC=has('Greenville North Carolina',r=>r.label.includes('North Carolina')&&r.city.tz==='America/New_York');
has('Greenville South Carolina',r=>r.label.includes('South Carolina'));
has('Oxford North Carolina',r=>r.label.includes('North Carolina'));
has('Sao Paulo',r=>r.label.includes('Brazil')&&r.city.tz==='America/Sao_Paulo');
has('München',r=>r.label.includes('Germany'));
has('Kathmandu',r=>r.label.includes('Nepal')&&/Kathmandu|Katmandu/.test(r.city.tz));
const ny=has('New York',r=>r.label.includes('United States')&&r.city.tz==='America/New_York');
const times=(d,t,z)=>Array.from(A.localCandidates(d,t,z),x=>x.utc);
assert.deepEqual(times('2021-11-07','01:30','America/New_York'),['2021-11-07T05:30:00.000Z','2021-11-07T06:30:00.000Z']);
assert.deepEqual(times('2021-03-14','02:30','America/New_York'),[]);
assert.deepEqual(times('1993-03-19','10:20','America/New_York'),['1993-03-19T15:20:00.000Z']);
assert.deepEqual(times('2020-01-01','12:00','Asia/Kathmandu'),['2020-01-01T06:15:00.000Z']);
assert.deepEqual(times('2011-12-30','12:00','Pacific/Apia'),[]);
assert.deepEqual(times('2024-04-07','01:45','Australia/Lord_Howe'),['2024-04-06T14:45:00.000Z','2024-04-06T15:15:00.000Z']);
assert.deepEqual(times('2024-02-30','12:00','UTC'),[]);
assert.equal(A.localToUTC('1994-04-21','08:15','Africa/Accra').toISOString(),'1994-04-21T08:15:00.000Z');
assert.equal(P.toBirth({name:'Legacy',date:'1994-04-21',time:'08:15',city:0}).city.name,'Accra, Ghana');
(async()=>{
  // Use the real server's POST validation with an isolated in-memory DB.
  const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('server/worker.js').toString('base64'))).default;
  let captured;
  const env={DB:{prepare:sql=>({bind:(...args)=>{if(sql.startsWith('INSERT INTO gardens'))captured=JSON.parse(args[3]);return {sql,args};}}),batch:async()=>[]}};
  const a={name:'A',date:'2021-11-07',time:'01:30',city:ny,utc:'2021-11-07T06:30:00.000Z'},b={name:'B',date:'1992-11-03',time:'',city:greenvilleNC,utc:times('1992-11-03','12:00',greenvilleNC.tz)[0]};
  const post=(aa,bb)=>worker.fetch(new Request('https://example.test/api/gardens',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({births:{a:aa,b:bb}})}),env);
  assert.equal((await post(a,b)).status,200);assert.deepEqual(captured,JSON.parse(JSON.stringify({a,b})));
  assert.equal((await post({...a,city:{...a.city,lat:100}},b)).status,400);
  assert.equal((await post({...a,utc:'bad'},b)).status,400);
  assert.equal((await post({...a,city:0,utc:undefined},{...b,city:1,utc:undefined})).status,200);assert.equal(captured.a.city,0);
  if(DATA_ONLY){console.log('PASS worldwide index data, DST gap/fold, historical and fractional offsets, legacy saves, shared birth validation (no browser)');return;}
  const {chromium}=require('playwright');
  const browser=await chromium.launch({headless:true,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'America/Los_Angeles'});
    await c.addInitScript(()=>localStorage.setItem('astralbloom.sound.v1',JSON.stringify({music:false,sfx:false,voices:false})));
    const p=await c.newPage(),errors=[],queries=[];p.setDefaultTimeout(120000);
    p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/places-data/'))queries.push(r.url());});
    await p.goto('http://127.0.0.1:8765/dist/index.html',{waitUntil:'commit',timeout:120000});
    await p.waitForFunction(()=>window.__world&&__world.state.active==='entry',null,{timeout:300000});
    const tap=s=>p.locator(s).tap({noWaitAfter:true});
    const select=async(person,q,text)=>{
      await p.locator('#'+person+'-city').fill(q);
      const opt=p.locator('#'+person+'-city-results [role=option]').filter({hasText:text}).first();
      await opt.waitFor({state:'visible'});await opt.tap({noWaitAfter:true});
      assert.match(await p.locator('#'+person+'-city-status').innerText(),/Selected:/);
    };
    await p.fill('#a-name','PrivateNameA');await p.fill('#a-date','2021-11-07');await p.fill('#a-time','01:30');
    await p.fill('#b-name','PrivateNameB');await p.fill('#b-date','1992-11-03');await p.locator('#b-notime').check();
    await p.fill('#a-city','New York');await p.locator('#a-city-results [role=option]').first().waitFor({state:'visible'});
    await tap('#births button[type=submit]');assert.equal(await p.evaluate(()=>__world.state.active),'entry');
    await select('a','New York','United States');
    await select('b','Greenville North Carolina','North Carolina');
    await p.fill('#a-date','2021-03-14');await p.fill('#a-time','02:30');await tap('#births button[type=submit]');
    assert.match(await p.locator('#a-birth-error').innerText(),/did not occur/);
    await p.fill('#a-date','2021-11-07');await p.fill('#a-time','01:30');await tap('#births button[type=submit]');
    assert(await p.locator('#a-time-occurrence').isVisible());assert.match(await p.locator('#a-birth-error').innerText(),/more than once/);
    await p.selectOption('#a-time-occurrence','2021-11-07T06:30:00.000Z');
    // Editing the selected place invalidates the old coordinates; choose again.
    await p.fill('#b-city','zzzzzzzzzzzzzz');await p.waitForFunction(()=>document.getElementById('b-city-status').textContent.includes('No matching places.'));
    await tap('#births button[type=submit]');assert.equal(await p.evaluate(()=>__world.state.active),'entry');
    await select('b','Greenville North Carolina','North Carolina');
    await tap('#births button[type=submit]');await p.locator('#look').waitFor({state:'visible'});
    const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('astralbloom.world.v1')));
    assert.equal(saved.a.utc,'2021-11-07T06:30:00.000Z');assert.equal(saved.b.time,'');assert.equal(saved.b.utc,'1992-11-03T17:00:00.000Z');
    assert.equal(saved.a.city.tz,'America/New_York');assert.match(saved.b.city.name,/North Carolina/);
    assert(queries.length>=2);assert(queries.every(u=>/\/places-data\/[0-9a-f]{2}\.json$/.test(new URL(u).pathname)&&!new URL(u).search&&!u.includes('PrivateName')));
    assert.deepEqual(errors,[]);await c.close();
  }finally{await browser.close();}
  console.log('PASS worldwide index, duplicate/small/alternate place names, DST gap/fold, historical and fractional offsets, legacy saves, shared birth validation, private phone entry');
})().catch(e=>{console.error(e);process.exit(1);});
