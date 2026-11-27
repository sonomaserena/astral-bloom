/* Birth places for the entry form. IANA zones let the browser handle daylight-saving history. */
window.AB_CITIES = (() => { const CITIES = [
 ['Accra, Ghana',5.6,-0.19,'Africa/Accra'],['Atlanta, GA',33.75,-84.39,'America/New_York'],['Austin, TX',30.27,-97.74,'America/Chicago'],
 ['Baltimore, MD',39.29,-76.61,'America/New_York'],['Bangkok, Thailand',13.76,100.5,'Asia/Bangkok'],['Berlin, Germany',52.52,13.4,'Europe/Berlin'],
 ['Birmingham, AL',33.52,-86.8,'America/Chicago'],['Bogotá, Colombia',4.71,-74.07,'America/Bogota'],['Boston, MA',42.36,-71.06,'America/New_York'],
 ['Buenos Aires, Argentina',-34.6,-58.38,'America/Argentina/Buenos_Aires'],['Cairo, Egypt',30.04,31.24,'Africa/Cairo'],['Charlotte, NC',35.23,-80.84,'America/New_York'],
 ['Chicago, IL',41.88,-87.63,'America/Chicago'],['Cleveland, OH',41.5,-81.69,'America/New_York'],['Dallas, TX',32.78,-96.8,'America/Chicago'],
 ['Delhi, India',28.61,77.21,'Asia/Kolkata'],['Denver, CO',39.74,-104.99,'America/Denver'],['Detroit, MI',42.33,-83.05,'America/Detroit'],
 ['Dublin, Ireland',53.35,-6.26,'Europe/Dublin'],['Durham, NC',35.99,-78.9,'America/New_York'],['Honolulu, HI',21.31,-157.86,'Pacific/Honolulu'],
 ['Houston, TX',29.76,-95.37,'America/Chicago'],['Istanbul, Türkiye',41.01,28.98,'Europe/Istanbul'],['Jacksonville, FL',30.33,-81.66,'America/New_York'],
 ['Johannesburg, South Africa',-26.2,28.05,'Africa/Johannesburg'],['Kansas City, MO',39.1,-94.58,'America/Chicago'],['Kingston, Jamaica',18.02,-76.8,'America/Jamaica'],
 ['Lagos, Nigeria',6.52,3.38,'Africa/Lagos'],['Las Vegas, NV',36.17,-115.14,'America/Los_Angeles'],['Lima, Peru',-12.05,-77.04,'America/Lima'],
 ['London, UK',51.51,-0.13,'Europe/London'],['Los Angeles, CA',34.05,-118.24,'America/Los_Angeles'],['Madrid, Spain',40.42,-3.7,'Europe/Madrid'],
 ['Manila, Philippines',14.6,120.98,'Asia/Manila'],['Memphis, TN',35.15,-90.05,'America/Chicago'],['Mexico City, Mexico',19.43,-99.13,'America/Mexico_City'],
 ['Miami, FL',25.76,-80.19,'America/New_York'],['Minneapolis, MN',44.98,-93.27,'America/Chicago'],['Montréal, Canada',45.5,-73.57,'America/Toronto'],
 ['Mumbai, India',19.08,72.88,'Asia/Kolkata'],['Nairobi, Kenya',-1.29,36.82,'Africa/Nairobi'],['Nashville, TN',36.16,-86.78,'America/Chicago'],
 ['New Orleans, LA',29.95,-90.07,'America/Chicago'],['New York, NY',40.71,-74.01,'America/New_York'],['Oakland, CA',37.8,-122.27,'America/Los_Angeles'],
 ['Paris, France',48.86,2.35,'Europe/Paris'],['Philadelphia, PA',39.95,-75.17,'America/New_York'],['Phoenix, AZ',33.45,-112.07,'America/Phoenix'],
 ['Port-au-Prince, Haiti',18.59,-72.31,'America/Port-au-Prince'],['Portland, OR',45.52,-122.68,'America/Los_Angeles'],['Raleigh, NC',35.78,-78.64,'America/New_York'],
 ['Rome, Italy',41.9,12.5,'Europe/Rome'],['Sacramento, CA',38.58,-121.49,'America/Los_Angeles'],['San Antonio, TX',29.42,-98.49,'America/Chicago'],
 ['San Diego, CA',32.72,-117.16,'America/Los_Angeles'],['San Francisco, CA',37.77,-122.42,'America/Los_Angeles'],['San Juan, Puerto Rico',18.47,-66.11,'America/Puerto_Rico'],
 ['São Paulo, Brazil',-23.55,-46.63,'America/Sao_Paulo'],['Seattle, WA',47.61,-122.33,'America/Los_Angeles'],['Seoul, South Korea',37.57,126.98,'Asia/Seoul'],
 ['St. Louis, MO',38.63,-90.2,'America/Chicago'],['Sydney, Australia',-33.87,151.21,'Australia/Sydney'],['Tokyo, Japan',35.68,139.69,'Asia/Tokyo'],
 ['Toronto, Canada',43.65,-79.38,'America/Toronto'],['Vancouver, Canada',49.28,-123.12,'America/Vancouver'],['Washington, DC',38.91,-77.04,'America/New_York']
];
return CITIES; })();


/* New gardens store complete selected locations; the legacy city array above
   is immutable because old saves and shared gardens store its numeric index. */
window.AB_PLACES = (() => {
  'use strict';
  const fold = s => String(s || '').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const bucket = q => Array.from(fold(q)).slice(0,2).reduce((h,c)=>(h*31+c.codePointAt(0))&255,0).toString(16).padStart(2,'0');
  const supportedZone = z => {
    if (typeof z !== 'string' || z.length > 100 || !/^(?:UTC|[A-Za-z_+\-0-9]+(?:\/[A-Za-z_+\-0-9]+)+)$/.test(z)) return false;
    try { new Intl.DateTimeFormat('en-US',{timeZone:z}).format(0); return true; } catch (_) { return false; }
  };
  const validCity = c => !!c && typeof c.name==='string' && c.name.trim().length>0 && c.name.length<=300 &&
    typeof c.lat==='number' && Number.isFinite(c.lat) && Math.abs(c.lat)<=90 &&
    typeof c.lon==='number' && Number.isFinite(c.lon) && Math.abs(c.lon)<=180 && supportedZone(c.tz);
  function legacyCity(i) {
    const c=Number.isInteger(i)&&window.AB_CITIES[i];
    if (!c) throw new Error('Saved birthplace is unavailable');
    return {name:c[0],lat:c[1],lon:c[2],tz:c[3]};
  }
  function toBirth(p) {
    const city=Number.isInteger(p.city)?legacyCity(p.city):p.city;
    if (!validCity(city)) throw new Error('Birthplace is unavailable or its time zone is unsupported');
    const b={name:p.name,date:p.date,time:p.time,city:{...city}};
    if (!Number.isInteger(p.city) && p.utc) b.utc=p.utc;
    return b;
  }
  // Records: [GeoNames id, place, region, country, latitude, longitude,
  // IANA zone, population, aliases in this shard, region/country codes, district].
  const rowLabel = r => [r[1],r[10] && r[10]!==r[2] && r[10]!==r[1]?r[10]:'',r[2],r[3]].filter(Boolean).join(', ');
  function searchRecords(rows, text, limit=18) {
    const q=fold(text), words=q.split(' ');
    if(Array.from(q).length<2)return [];
    const out=[];
    for(const r of rows){
      const label=rowLabel(r), tail=fold([r[2],r[3],r[9],r[10]].join(' ')).split(' ');
      let best=99;
      for(const alias of new Set([fold(r[1]),...r[8]])){
        if(!alias || !alias.startsWith(words[0]))continue;
        if(alias===q)best=Math.min(best,0);
        else if(alias.startsWith(q))best=Math.min(best,1);
        else if(words.every(w=>[...alias.split(' '),...tail].some(t=>t.startsWith(w))))best=Math.min(best,2);
      }
      if(best<99)out.push({score:best,pop:r[7],label,city:{name:label,lat:r[4],lon:r[5],tz:r[6],id:String(r[0]),source:'geonames'}});
    }
    return out.sort((a,b)=>a.score-b.score||b.pop-a.pop||a.label.localeCompare(b.label)||a.city.id.localeCompare(b.city.id)).slice(0,limit);
  }
  const cache=new Map();
  function assetUrl(key){
    // Source preview and deployed single-page bundle both resolve to the
    // same built static index. Only the hashed two-character bucket is sent.
    const direct=/\/prototype\/world\/index\.html$/.test(location.pathname);
    return new URL((direct?'../../dist/':'')+'places-data/'+key+'.json',location.href).href;
  }
  async function loadBucket(key){
    if(!cache.has(key)){
      const request=fetch(assetUrl(key),{credentials:'omit',referrerPolicy:'no-referrer'}).then(async r=>{
        if(!r.ok)throw new Error('Place index unavailable');
        const rows=await r.json();
        if(!Array.isArray(rows))throw new Error('Invalid place index');
        return rows;
      }).catch(e=>{cache.delete(key);throw e;});
      cache.set(key,request);
    }
    return cache.get(key);
  }
  function offlineMatches(text){
    const q=fold(text);
    return window.AB_CITIES.map((c,i)=>({city:{...legacyCity(i),source:'legacy'},label:c[0]}))
      .filter(r=>fold(r.label).startsWith(q)).slice(0,18);
  }
  function mount(p,onChange){
    const el=s=>document.getElementById(p+'-'+s);
    const input=el('city'), list=el('city-results'), status=el('city-status'), manual=el('city-manual');
    let selected=null, seq=0, timer=null, results=[], active=-1;
    function clearList(){list.replaceChildren();list.hidden=true;results=[];active=-1;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');}
    function message(s){status.textContent=s;}
    function choose(city){
      if(!validCity(city)){message('This place uses a time zone this browser cannot resolve. Use the exact-location option or update your browser.');return;}
      clearTimeout(timer);seq++;selected={...city};input.value=city.name;clearList();
      input.removeAttribute('aria-invalid');message('Selected: '+city.name+' · '+city.tz);manual.open=false;onChange();
    }
    function highlight(i){
      if(!results.length)return;
      active=(i+results.length)%results.length;
      Array.from(list.children).forEach((n,k)=>n.setAttribute('aria-selected',String(k===active)));
      const option=list.children[active];input.setAttribute('aria-activedescendant',option.id);option.scrollIntoView({block:'nearest'});
    }
    function render(matches,offline=false){
      clearList();results=matches;
      if(!matches.length){message(offline?'Worldwide lookup is unavailable. Retry or enter an exact location below.':'No matching places. Try another spelling, add the region, or enter an exact location below.');return;}
      matches.forEach((r,i)=>{
        const n=document.createElement('div');n.id=p+'-place-'+i;n.setAttribute('role','option');n.setAttribute('aria-selected','false');n.className='place-result';
        const title=document.createElement('strong');title.textContent=r.label;
        const sub=document.createElement('small');sub.textContent=r.city.tz+(offline?' · limited offline location':'');
        n.append(title,sub);
        // Keep the textbox focus for keyboard navigation, without preventing touch scrolling.
        n.addEventListener('mousedown',e=>e.preventDefault());n.addEventListener('click',()=>choose(r.city));list.append(n);
      });
      list.hidden=false;input.setAttribute('aria-expanded','true');
      message(offline?'Worldwide lookup is unavailable. Limited offline matches are shown; retry for more places.':matches.length+' matching places shown. Select one; add a region or country to narrow the search.');
    }
    async function lookup(ticket,text){
      try{
        const rows=await loadBucket(bucket(text));
        if(ticket===seq)render(searchRecords(rows,text));
      }catch(_){if(ticket===seq)render(offlineMatches(text),true);}
    }
    function search(){
      selected=null;onChange();input.removeAttribute('aria-invalid');clearTimeout(timer);clearList();
      const ticket=++seq,text=input.value.trim();
      if(Array.from(fold(text)).length<2){message('Type at least two letters of a city or town.');return;}
      message('Looking for places…');timer=setTimeout(()=>lookup(ticket,text),200);
    }
    input.addEventListener('input',search);
    input.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown'&&results.length){e.preventDefault();highlight(active+1);}
      else if(e.key==='ArrowUp'&&results.length){e.preventDefault();highlight(active<0?results.length-1:active-1);}
      else if(e.key==='Enter'&&results.length&&!list.hidden){e.preventDefault();if(active>=0)choose(results[active].city);else message('Choose a matching birthplace using the arrow keys or tap a result.');}
      else if(e.key==='Escape'){e.preventDefault();seq++;clearTimeout(timer);clearList();}
    });
    el('city-retry').addEventListener('click',()=>{search();input.focus();});
    el('manual-use').addEventListener('click',()=>{
      const name=el('manual-name').value.trim(), lat=el('manual-lat').value.trim(),lon=el('manual-lon').value.trim(),tz=el('manual-tz').value.trim();
      const city={name,lat:Number(lat),lon:Number(lon),tz,source:'manual'};
      if(!lat||!lon||!validCity(city)){el('manual-error').textContent='Enter the exact place name, valid latitude/longitude, and an IANA time zone such as America/New_York.';return;}
      el('manual-error').textContent='';choose(city);input.focus();
    });
    return {get:()=>selected, require(){if(selected)return true;input.setAttribute('aria-invalid','true');message('Select your birthplace from the results, or enter its exact location below.');input.focus();return false;}};
  }
  return {fold,bucket,supportedZone,validCity,legacyCity,toBirth,searchRecords,mount};
})();
