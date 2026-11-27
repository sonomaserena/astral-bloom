/* Astral Bloom — hatchling prototype: chart and synastry engine.
   Real planetary positions (astronomy-engine), whole-sign houses, synastry aspects,
   house overlays, and the creature that grows out of them. Runs entirely on the device. */
(function (root) {
'use strict';
const PLANETS = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
const BODY = {sun:'Sun',moon:'Moon',mercury:'Mercury',venus:'Venus',mars:'Mars',jupiter:'Jupiter',saturn:'Saturn',uranus:'Uranus',neptune:'Neptune',pluto:'Pluto'};
const GLYPH = {sun:'☉︎',moon:'☽︎',mercury:'☿︎',venus:'♀︎',mars:'♂︎',jupiter:'♃︎',saturn:'♄︎',uranus:'♅︎',neptune:'♆︎',pluto:'♇︎'};
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_GLYPH = ['♈︎','♉︎','♊︎','♋︎','♌︎','♍︎','♎︎','♏︎','♐︎','♑︎','♒︎','♓︎'];
const ELEMENT = ['fire','earth','air','water'];
const signElement = s => ELEMENT[s % 4];

// What each planet "means" in plain words, what it becomes in the home, and what the creature loves about it.
const PLANET = {
  sun:     {means:'sense of self',   item:'a sunny lamp',          joy:'being made a fuss of'},
  moon:    {means:'feelings',        item:'a moon nightlight',     joy:'a warm, quiet nest'},
  mercury: {means:'way of talking',  item:'a stack of letters',    joy:'being talked to'},
  venus:   {means:'way of loving',   item:'a flower pot',          joy:'cuddles and pretty things'},
  mars:    {means:'drive',           item:'a little woodstove',    joy:'running in circles'},
  jupiter: {means:'generosity',      item:'a big squishy beanbag', joy:'exploring somewhere new'},
  saturn:  {means:'sense of duty',   item:'a grandfather clock',   joy:'its bedtime routine'},
  uranus:  {means:'need for freedom',item:'a funny little radio',  joy:'surprises'},
  neptune: {means:'dreaminess',      item:'a fishbowl',            joy:'daydreaming'},
  pluto:   {means:'intensity',       item:'a cellar door',         joy:'hiding its treasures'}
};
const HOUSE = [
  ['Front door','how each of you shows up'],
  ['Pantry','what you treasure and keep'],
  ['Hallway & mailbox','everyday talk and little errands'],
  ['Kitchen hearth','home, roots and comfort'],
  ['Playroom','fun, flirting and play'],
  ['Workshop','routines and taking care'],
  ['Porch with two chairs','partnership, face to face'],
  ['Cellar','closeness and what you share'],
  ['Map nook','adventures and big ideas'],
  ['Balcony','how you look to the world'],
  ['Sitting room','friends and hopes'],
  ['Attic','dreams and quiet secrets']
];
const ASPECTS = [
  {type:'conjunction',angle:0,  orb:7, phrase:'merges with'},
  {type:'sextile',    angle:60, orb:4, phrase:'gently encourages'},
  {type:'square',     angle:90, orb:6, phrase:'rubs against'},
  {type:'trine',      angle:120,orb:6, phrase:'flows easily with'},
  {type:'opposition', angle:180,orb:7, phrase:'pulls across from'}
];
const WEIGHT = {sun:3,moon:3,venus:2.5,mars:2.2,mercury:1.8,saturn:1.6,jupiter:1.4,uranus:1,neptune:1,pluto:1};
const OUTER = new Set(['uranus','neptune','pluto']);

const norm = d => ((d % 360) + 360) % 360;
const rad = d => d * Math.PI / 180;

// ---------- Time zones: local birth time -> UTC using the browser's own zone database ----------
function tzOffsetMs(utcMs, timeZone) {
  const f = new Intl.DateTimeFormat('en-US', {timeZone, hourCycle:'h23', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit'});
  const p = Object.fromEntries(f.formatToParts(new Date(utcMs)).map(x => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - utcMs;
}
function localToUTC(dateStr, timeStr, timeZone) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let utc = guess - tzOffsetMs(guess, timeZone);
  utc = guess - tzOffsetMs(utc, timeZone);
  return new Date(utc);
}


// New entry uses a round-trip wall-clock resolver and stores the chosen UTC
// instant. Legacy saves continue using localToUTC unchanged.
function utcParts(y,m,d,h=0,min=0,s=0) {
  const t=new Date(0);t.setUTCFullYear(y,m-1,d);t.setUTCHours(h,min,s,0);return t.getTime();
}
function wallOffset(utcMs, timeZone) {
  const f=new Intl.DateTimeFormat('en-US',{timeZone,calendar:'gregory',numberingSystem:'latn',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const p=Object.fromEntries(f.formatToParts(new Date(utcMs)).map(x=>[x.type,x.value]));
  return utcParts(+p.year,+p.month,+p.day,+p.hour,+p.minute,+p.second)-utcMs;
}
function localCandidates(dateStr,timeStr,timeZone) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)||!/^\d{2}:\d{2}$/.test(timeStr))return [];
  const [y,m,d]=dateStr.split('-').map(Number),[h,min]=timeStr.split(':').map(Number);
  if(y<1||m<1||m>12||d<1||d>31||h>23||min>59)return [];
  const wall=utcParts(y,m,d,h,min), check=new Date(wall);
  if(check.getUTCFullYear()!==y||check.getUTCMonth()!==m-1||check.getUTCDate()!==d)return [];
  // Observe offsets on both sides of possible transitions, including
  // half-hour shifts, date-line jumps and historical second offsets.
  const offsets=new Set();
  for(let hours=-36;hours<=36;hours+=6)offsets.add(wallOffset(wall+hours*3600000,timeZone));
  return [...offsets].map(offset=>wall-offset).filter(ms=>ms+wallOffset(ms,timeZone)===wall).sort((a,b)=>a-b).map(ms=>({utc:new Date(ms).toISOString(),offset:(wall-ms)/1000}));
}
function offsetLabel(seconds) {
  const sign=seconds<0?'−':'+',n=Math.abs(seconds),pad=x=>String(x).padStart(2,'0');
  return 'UTC'+sign+pad(Math.floor(n/3600))+':'+pad(Math.floor(n/60)%60)+(n%60?':'+pad(n%60):'');
}

// ---------- One natal chart ----------
function chart(birth) {
  const A = root.Astronomy;
  const known = !!birth.time;
  const when = birth.utc ? new Date(birth.utc) : localToUTC(birth.date, known ? birth.time : '12:00', birth.city.tz);
  if (!Number.isFinite(when.getTime())) throw new Error('Invalid resolved birth instant');
  const lon = {};
  for (const p of PLANETS) lon[p] = norm(A.Ecliptic(A.GeoVector(BODY[p], when, true)).elon);
  let asc = null;
  if (known) {
    const ramc = rad(norm(A.SiderealTime(when) * 15 + birth.city.lon));
    const eps = rad(23.4392911), phi = rad(birth.city.lat);
    asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * 180 / Math.PI);
  }
  // Whole-sign houses: the rising sign is the 1st house. Without a birth time, the Sun's sign stands in (solar houses).
  const firstSign = Math.floor((asc ?? lon.sun) / 30);
  const houseOf = l => ((Math.floor(l / 30) - firstSign + 12) % 12) + 1;
  const sign = l => Math.floor(l / 30);
  const elements = {fire:0, earth:0, air:0, water:0};
  for (const p of PLANETS) elements[signElement(sign(lon[p]))] += (WEIGHT[p] || 1);
  if (asc != null) elements[signElement(sign(asc))] += 2;
  const dominant = Object.entries(elements).sort((a, b) => b[1] - a[1])[0][0];
  return {birth, when, lon, asc, firstSign, houseOf, sign, elements, dominant, timeKnown: known};
}

// ---------- Synastry ----------
function synastry(A, B) {
  const list = [];
  for (const pa of PLANETS) for (const pb of PLANETS) {
    if (OUTER.has(pa) && OUTER.has(pb)) continue; // generational, shared by everyone born near each other
    const sep = Math.abs(norm(A.lon[pa] - B.lon[pb] + 180) - 180);
    for (const asp of ASPECTS) {
      const lum = (pa === 'sun' || pa === 'moon' || pb === 'sun' || pb === 'moon') ? 1 : 0;
      const max = asp.orb + lum, orb = Math.abs(sep - asp.angle);
      if (orb <= max) list.push({a:pa, b:pb, type:asp.type, phrase:asp.phrase, orb, strength:WEIGHT[pa] * WEIGHT[pb] * (1 - orb / max + 0.15)});
    }
  }
  return list.sort((x, y) => y.strength - x.strength);
}

// ---------- Plain language ----------
const poss = n => (/^you$/i.test(n) ? 'Your' : /^them$/i.test(n) ? 'Their' : n + "'s");
const PLURAL = {'merges with':'merge with','gently encourages':'gently encourage','rubs against':'rub against','flows easily with':'flow easily with','pulls across from':'pull across from'};
function aspectLine(asp, nameA, nameB) {
  const means = PLANET[asp.a].means, verb = /s$/.test(means) ? PLURAL[asp.phrase] : asp.phrase;
  return `${poss(nameA)} ${means} ${verb} ${poss(nameB).replace(/^Y/, 'y').replace(/^T/, 't')} ${PLANET[asp.b].means}.`;
}
function quirk(asp) {
  const a = PLANET[asp.a].joy, b = PLANET[asp.b].joy;
  if (asp.a === asp.b) {
    return {conjunction:`Is completely, entirely about ${a}.`, trine:`Lights up for ${a}, every single time.`, sextile:`Perks up whenever there's ${a}.`,
      square:`Wants ${a}, but only on its own terms.`, opposition:`Wants ${a} from both of you at once.`}[asp.type];
  }
  return {
    conjunction:`Can't have ${a} without ${b}. To it, they're the same thing.`,
    trine:`Gets very happy when ${a} and ${b} happen together.`,
    sextile:`Perks up for ${a}, and even more if ${b} comes next.`,
    square:`Gets grumpy when ${a} gets in the way of ${b}. A little patience helps.`,
    opposition:`Swings between ${a} and ${b}, and needs you both to meet in the middle.`
  }[asp.type];
}

// ---------- The creature ----------
const PALETTE = {
  fire:  {body:'#ffb59e', accent:'#ffe0c2', name:'peach'},
  earth: {body:'#b9d8a8', accent:'#f1e6c8', name:'sage'},
  air:   {body:'#fff0a6', accent:'#cfe6ff', name:'butter'},
  water: {body:'#c9b8f0', accent:'#bfeee8', name:'lavender'}
};
const EGG = {fire:'#ff9f86', earth:'#98cc86', air:'#ffd866', water:'#ad94ea'};
const SHAPE = {fire:'drop', earth:'bean', air:'puff', water:'round'};
const EARS = {fire:'horns', earth:'bear', air:'bunny', water:'fins'};
function seeded(n) { let s = n >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function creature(A, B, syn) {
  const both = {fire:0, earth:0, air:0, water:0};
  for (const k in both) both[k] = A.elements[k] + B.elements[k];
  const top = Object.entries(both).sort((a, b) => b[1] - a[1])[0][0];
  const venusA = signElement(A.sign(A.lon.venus)), venusB = signElement(B.sign(B.lon.venus));
  const moonA = signElement(A.sign(A.lon.moon)), moonB = signElement(B.sign(B.lon.moon));
  const marsTie = syn.find(s => s.a === 'mars' || s.b === 'mars');
  const rnd = seeded(Math.round(A.lon.moon * 1000 + B.lon.venus * 7919));
  const syl = ['mo','chi','pip','lu','nu','bo','mi','ta','ku','ri','sa','po','fu','ni','ba','yo'];
  const name = (syl[Math.floor(rnd() * 16)] + syl[Math.floor(rnd() * 16)] + (rnd() < .4 ? syl[Math.floor(rnd() * 16)] : '')).replace(/^./, c => c.toUpperCase());
  const picked = [], seenPair = new Set();
  for (const s of syn) { const k = [s.a, s.b].sort().join(); if (seenPair.has(k)) continue; seenPair.add(k); picked.push(s); if (picked.length === 3) break; }
  return {
    name,
    shape: SHAPE[top], element: top,
    body: PALETTE[A.dominant].body, belly: PALETTE[B.dominant].accent,
    ears: EARS[venusA === venusB ? venusA : (rnd() < .5 ? venusA : venusB)],
    markings: moonA === 'water' || moonB === 'water' ? 'freckles' : moonA === 'fire' || moonB === 'fire' ? 'blush' : 'spots',
    tail: marsTie && (marsTie.type === 'square' || marsTie.type === 'opposition') ? 'spiky' : marsTie ? 'curl' : 'nub',
    quirks: picked.map(s => ({text: quirk(s), aspect: s})),
    favorite: syn[0] || null,
    eggColors: [EGG[A.dominant], EGG[B.dominant]]
  };
}


// ---------- Today's sky against both charts (for garden weather) ----------
const T_ORB = {moon:3, sun:1.5, mercury:1.5, venus:1.5, mars:1.5, jupiter:1.2, saturn:1.2, uranus:1, neptune:1};
const T_WEIGHT = {neptune:6, uranus:6, saturn:5, jupiter:4, venus:3.2, mars:3, sun:2.2, mercury:2, moon:1.5};
const T_VERB = {conjunction:'passing over', opposition:'facing', square:'nudging', trine:'smiling at'};
function transits(A, B, date) {
  const E = root.Astronomy, sky = {};
  for (const p of Object.keys(T_ORB)) sky[p] = norm(E.Ecliptic(E.GeoVector(BODY[p], date, true)).elon);
  const out = [];
  for (const [who, C] of [['A', A], ['B', B]]) for (const tp of Object.keys(T_ORB)) for (const np of ['sun', 'moon', 'mercury', 'venus', 'mars']) {
    const sep = Math.abs(norm(sky[tp] - C.lon[np] + 180) - 180);
    for (const [type, ang] of [['conjunction', 0], ['opposition', 180], ['square', 90], ['trine', 120]]) {
      const orb = Math.abs(sep - ang);
      if (orb <= T_ORB[tp]) out.push({tp, who, np, type, verb:T_VERB[type], orb, score:T_WEIGHT[tp] * (1 - orb / T_ORB[tp] + .2) * (np === 'sun' || np === 'moon' || np === 'venus' ? 1.2 : 1)});
    }
  }
  return out.sort((a, b) => b.score - a.score);
}

root.AstroBloom = {transits, quirk, PLANETS, GLYPH, SIGNS, SIGN_GLYPH, PLANET, HOUSE, chart, synastry, creature, aspectLine, poss, localToUTC, localCandidates, offsetLabel, signElement};
})(typeof window !== 'undefined' ? window : globalThis);
