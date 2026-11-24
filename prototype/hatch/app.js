/* Astral Bloom — hatchling prototype: the 3D world.
   Two birth moments become two stars, the stars become an egg, the egg becomes a creature,
   and the creature lives in a round twelve-room home furnished from the real synastry. */
(() => {
'use strict';
const AB = window.AstroBloom, T = window.THREE;
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const say = t => { $('live').textContent = t; };

/* ---------- Places (IANA zones let the browser handle daylight saving history) ---------- */
const CITIES = [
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
for (const [sel, def] of [['a-city','Los Angeles, CA'],['b-city','New York, NY']]) {
  $(sel).innerHTML = CITIES.map((c, i) => `<option value="${i}"${c[0] === def ? ' selected' : ''}></option>`).join('');
  [...$(sel).options].forEach((o, i) => { o.textContent = CITIES[i][0]; });
}
for (const p of ['a','b']) $(p + '-notime').addEventListener('change', e => { $(p + '-time').disabled = e.target.checked; });

/* ---------- Renderer, camera, light ---------- */
const canvas = $('stage');
const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38, 1, 0.1, 200);
scene.add(new T.HemisphereLight(0xfff3f8, 0xb9a6dd, 0.62));
const sun = new T.DirectionalLight(0xfff8f0, 0.62);
sun.position.set(5, 12, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {left:-8, right:8, top:8, bottom:-8, near:1, far:40}); sun.shadow.radius = 4;
scene.add(sun);
const camGoal = {pos:new T.Vector3(0, 2, 9), look:new T.Vector3(0, 0, 0)}, camLook = new T.Vector3();
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix(); if (mode === 'home') aimHome(false);
}
addEventListener('resize', () => resize());

/* ---------- Little helpers ---------- */
const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({color:c, roughness:.82, metalness:0}, o));
function mesh(geo, m, x = 0, y = 0, z = 0, cast = true) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; }
const S = (r, w = 24, h = 18) => new T.SphereGeometry(r, w, h);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const glow = (color, size, add = false) => { const s = new T.Sprite(new T.SpriteMaterial({map:glowTex, color, transparent:true, depthWrite:false, blending:add ? T.AdditiveBlending : T.NormalBlending})); s.scale.setScalar(size); return s; };
const ease = t => 1 - Math.pow(1 - t, 3);
const back = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function textSprite(lines, {w = 256, h = 128, size = 34, color = '#4a3f5c', bg = 'rgba(255,255,255,.88)'} = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; const r = 26; g.beginPath(); g.roundRect ? g.roundRect(4, 4, w - 8, h - 8, r) : g.rect(4, 4, w - 8, h - 8); g.fill();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { g.font = `${i ? 600 : 700} ${i ? size * .62 : size}px Nunito, system-ui, sans-serif`; g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * .95); });
  const s = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c), transparent:true, depthTest:false}));
  s.scale.set(w / 160, h / 160, 1); s.renderOrder = 10; return s;
}

/* ---------- The creature ---------- */
function buildCreature(c) {
  const root = new T.Group(), rig = new T.Group(); root.add(rig); rig.position.y = .5;
  const skin = mat(c.body, {roughness:.65}), belly = mat(c.belly, {roughness:.7}), dark = mat('#3b2f4a', {roughness:.3}), white = mat('#ffffff', {emissive:'#ffffff', emissiveIntensity:.6});
  const body = mesh(S(.5, 40, 30), skin); rig.add(body);
  const shape = {round:[1, .92, 1], bean:[1.08, .84, .92], drop:[.9, 1.06, .9], puff:[1, .95, 1]}[c.shape];
  body.scale.set(...shape);
  if (c.shape === 'drop') { const tuft = mesh(new T.ConeGeometry(.16, .32, 20), skin, 0, .6, -.02); tuft.rotation.z = .3; rig.add(tuft); }
  if (c.shape === 'puff') for (const [x, y, z, r] of [[-.34, .26, 0, .22], [.34, .26, 0, .22], [0, .42, -.08, .25], [-.2, .38, -.2, .18], [.2, .38, -.2, .18]]) rig.add(mesh(S(r), skin, x, y, z));
  const bel = mesh(S(.36, 30, 20), belly, 0, -.08, .25); bel.scale.set(1, .92, .62); rig.add(bel);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = mesh(S(.072, 20, 14), dark, sx * .16, .1, .44, false); rig.add(e); eyes.push(e);
    e.add(mesh(S(.026, 10, 8), white, .025, .03, .055, false));
  }
  const smile = mesh(new T.TorusGeometry(.04, .013, 8, 18, Math.PI), dark, 0, -.01, .475, false); smile.rotation.z = Math.PI; rig.add(smile);
  const blushM = mat('#ff9bb3', {roughness:.9, transparent:true, opacity:.85});
  if (c.markings === 'blush') for (const sx of [-1, 1]) { const b = mesh(S(.075, 16, 10), blushM, sx * .29, -.03, .38, false); b.scale.set(1, .55, .3); b.lookAt(sx * 1.2, -.03, 1.6); rig.add(b); }
  if (c.markings === 'freckles') for (const sx of [-1, 1]) for (const [dx, dy] of [[0, 0], [.05, -.03], [-.04, -.04]]) rig.add(mesh(S(.016, 8, 6), mat('#c47a6a'), sx * (.27 + dx), -.02 + dy, .4, false));
  if (c.markings === 'spots') for (const [x, y, z] of [[.22, .3, -.32], [-.28, .22, -.3], [0, .38, -.36]]) rig.add(mesh(S(.08, 14, 10), belly, x, y, z, false));
  const earM = c.ears === 'horns' ? mat('#fff0a6') : skin;
  for (const sx of [-1, 1]) {
    let ear;
    if (c.ears === 'bear') { ear = mesh(S(.13, 18, 12), skin, sx * .3, .4, 0); ear.add(mesh(S(.07, 12, 8), belly, 0, 0, .06, false)); }
    else if (c.ears === 'bunny') { ear = mesh(new T.CapsuleGeometry(.075, .32, 6, 14), skin, sx * .16, .66, -.02); ear.rotation.z = -sx * .25; }
    else if (c.ears === 'horns') { ear = mesh(new T.ConeGeometry(.07, .2, 14), earM, sx * .2, .5, 0); ear.rotation.z = -sx * .35; }
    else { ear = mesh(S(.2, 18, 12), skin, sx * .5, .08, -.02); ear.scale.set(.25, .75, 1); ear.rotation.z = sx * .5; }
    rig.add(ear);
  }
  const feet = [];
  for (const sx of [-1, 1]) { const f = mesh(S(.12, 16, 10), skin, sx * .19, -.46, .1); f.scale.set(1, .55, 1.25); rig.add(f); feet.push(f); }
  let tail;
  if (c.tail === 'curl') { tail = mesh(new T.TorusGeometry(.1, .045, 10, 20, Math.PI * 1.6), skin, 0, -.22, -.5); tail.rotation.y = Math.PI / 2; }
  else if (c.tail === 'spiky') { tail = mesh(new T.ConeGeometry(.09, .3, 12), mat(c.belly), 0, -.18, -.56); tail.rotation.x = -1.2; }
  else tail = mesh(S(.1, 14, 10), belly, 0, -.25, -.48);
  rig.add(tail);
  root.traverse(o => { o.userData.creature = true; });
  let nextBlink = 1.5, blinkT = -1, hop = 0;
  return {
    root, rig, eyes,
    hop(strength = 1) { hop = strength; },
    update(t, dt, moving) {
      const breathe = Math.sin(t * 2.2) * .03;
      if (hop > 0) { hop = Math.max(0, hop - dt * 1.8); }
      const jump = hop > 0 ? Math.sin((1 - hop) * Math.PI) * .55 : 0;
      const step = moving ? Math.abs(Math.sin(t * 9)) * .16 : 0;
      rig.position.y = .5 + jump + step;
      const sq = moving ? Math.sin(t * 18) * .05 : 0;
      rig.scale.set(1 - breathe * .5 - sq, 1 + breathe + sq, 1 - breathe * .5 - sq);
      tail.rotation.z = Math.sin(t * 3) * .3;
      if (t > nextBlink && blinkT < 0) blinkT = t;
      if (blinkT >= 0) { const k = (t - blinkT) / .14; const s = k < 1 ? Math.max(.12, Math.abs(1 - 2 * k)) : 1; eyes.forEach(e => e.scale.y = s); if (k >= 1) { blinkT = -1; nextBlink = t + (Math.random() < .2 ? .25 : 2.5 + Math.random() * 3); } }
    }
  };
}

/* ---------- State ---------- */
let mode = 'entry', data = null, critter = null, clockT = 0;
const hatch = new T.Group(), home = new T.Group(); scene.add(hatch, home);

/* ---------- Hatching ---------- */
let H = null;
function eggTexture(c1, c2) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 4, 0, 7); g.fill(); }
  return {canvas:c, g, tex:new T.CanvasTexture(c)};
}
function crack(E, n) {
  const g = E.g; g.strokeStyle = 'rgba(90,60,90,.85)'; g.lineWidth = 3; g.lineJoin = 'round';
  const y = 110 + n * 8; g.beginPath(); let x = 30 + Math.random() * 40; g.moveTo(x, y);
  while (x < 230) { x += 12 + Math.random() * 14; g.lineTo(x, y + (Math.random() < .5 ? -14 : 14) * Math.random() * 1.4); }
  g.stroke(); E.tex.needsUpdate = true;
}
function startHatch() {
  mode = 'hatch'; hatch.clear(); hatch.visible = true; home.visible = false;
  const [cA, cB] = data.creature.eggColors;
  const starA = new T.Group(), starB = new T.Group();
  for (const [g, c] of [[starA, cA], [starB, cB]]) { g.add(mesh(S(.2), mat(c, {emissive:c, emissiveIntensity:.55}), 0, 0, 0, false)); g.add(glow(c, 1.2)); g.add(glow('#ffffff', .45, true)); hatch.add(g); }
  const fill = new T.PointLight(0xfff1e8, .35, 20); fill.position.set(-1.5, 1.5, 5); hatch.add(fill);
  const sparkles = new T.Group(); hatch.add(sparkles);
  for (let i = 0; i < 70; i++) { const s = glow(['#ffffff', '#fff0a6', '#c9b8f0', '#ffb59e'][i % 4], .12 + Math.random() * .2); s.position.set((Math.random() - .5) * 16, (Math.random() - .5) * 10, -4 - Math.random() * 6); s.userData.ph = Math.random() * 6; sparkles.add(s); }
  const E = eggTexture(cA, cB);
  const egg = mesh(S(.8, 48, 36), new T.MeshStandardMaterial({map:E.tex, emissiveMap:E.tex, emissive:'#ffffff', emissiveIntensity:.3, roughness:.95}), 0, 0, 0);
  egg.scale.set(.001, .001, .001); egg.visible = false; hatch.add(egg);
  const flash = glow('#ffffff', .1); flash.material.opacity = 0; hatch.add(flash);
  const trail = []; H = {starA, starB, egg, E, flash, sparkles, trail, phase:'stars', t:0, taps:0, shards:[]};
  camGoal.pos.set(0, .4, 9); camGoal.look.set(0, 0, 0); camera.position.copy(camGoal.pos); camLook.copy(camGoal.look);
  $('hatch-hint').hidden = false; $('hint-text').textContent = 'Two birth moments, finding each other…'; $('warm').hidden = true;
  say('Two stars are drifting toward each other.');
  if (reduce) { H.phase = 'egg'; showEgg(); }
}
function showEgg() {
  H.starA.visible = H.starB.visible = false; H.egg.visible = true; H.egg.scale.set(1, 1.28, 1); H.phase = 'egg'; H.t = 0;
  $('hint-text').textContent = 'Something is inside. Tap the egg to keep it warm.'; $('warm').hidden = false; $('warm').focus({preventScroll:true});
  say('The stars became an egg. Warm it three times to help it hatch.');
}
function warm() {
  if (!H || H.phase !== 'egg') return;
  H.taps++; H.wobble = 1; crack(H.E, H.taps);
  if (H.taps < 3) { $('hint-text').textContent = ['', 'It wiggled! Keep going…', 'Almost… one more.'][H.taps]; say($('hint-text').textContent); }
  else { H.phase = 'burst'; H.t = 0; $('warm').hidden = true; $('hint-text').textContent = ''; burst(); }
}
function burst() {
  H.egg.visible = false;
  const shellM = H.egg.material;
  for (let i = 0; i < 14; i++) {
    const s = mesh(new T.SphereGeometry(.5, 10, 6, 0, 1.1, 0, 1.1), shellM, 0, 0, 0); s.scale.setScalar(.6 + Math.random() * .3);
    const a = Math.random() * Math.PI * 2; s.userData.v = new T.Vector3(Math.cos(a) * (2 + Math.random() * 2), 3 + Math.random() * 3, Math.sin(a) * 2 + 1);
    s.userData.spin = new T.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8); hatch.add(s); H.shards.push(s);
  }
  critter = buildCreature(data.creature); critter.root.position.set(0, -.55, 0); critter.root.scale.setScalar(.001); hatch.add(critter.root);
  H.popT = 0; H.flash.material.opacity = 1; H.flash.scale.setScalar(.5);
}
function hatchTick(dt) {
  const h = H; if (!h) return; h.t += dt;
  h.sparkles.children.forEach(s => { s.material.opacity = .4 + .6 * Math.abs(Math.sin(clockT * 1.5 + s.userData.ph)); });
  if (h.phase === 'stars') {
    const k = Math.min(1, h.t / 3.4), r = Math.min(3.2, 3.1 * camera.aspect * .8) * Math.pow(1 - k, 1.15), ang = k * k * 11 + .4;
    h.starA.position.set(Math.cos(ang) * r, Math.sin(ang) * r * .55, Math.sin(ang) * r * .3);
    h.starB.position.set(-Math.cos(ang) * r, -Math.sin(ang) * r * .55, -Math.sin(ang) * r * .3);
    if (Math.random() < .7) for (const s of [h.starA, h.starB]) { const g = glow(s.children[0].material.color, .3); g.position.copy(s.position); g.userData.life = 1; hatch.add(g); h.trail.push(g); }
    if (k >= 1) { h.phase = 'flash'; h.t = 0; h.flash.material.opacity = 1; }
  } else if (h.phase === 'flash') {
    const k = Math.min(1, h.t / .7); h.flash.scale.setScalar(.5 + k * 7); h.flash.material.opacity = 1 - k;
    if (!h.egg.visible) { h.egg.visible = true; h.starA.visible = h.starB.visible = false; }
    const s = back(Math.min(1, h.t / .6)); h.egg.scale.set(s, s * 1.28, s);
    if (k >= 1) showEgg();
  } else if (h.phase === 'egg') {
    h.wobble = Math.max(0, (h.wobble || 0) - dt * 1.6);
    h.egg.rotation.z = Math.sin(clockT * (2 + h.taps)) * (.04 + h.taps * .025) + Math.sin(clockT * 30) * h.wobble * .18;
    h.egg.position.y = Math.abs(Math.sin(clockT * 1.6)) * .05 * (1 + h.taps);
  } else if (h.phase === 'burst') {
    const k = Math.min(1, h.t / .6); h.flash.scale.setScalar(.5 + k * 6); h.flash.material.opacity = 1 - k;
    for (const s of h.shards) { s.userData.v.y -= 9.8 * dt; s.position.addScaledVector(s.userData.v, dt); s.rotation.x += s.userData.spin.x * dt; s.rotation.y += s.userData.spin.y * dt; }
    const p = Math.min(1, h.t / .7); critter.root.scale.setScalar(Math.max(.001, back(p)));
    if (h.t > .7 && !h.met) { h.met = true; critter.hop(1); meet(); }
  }
  for (let i = h.trail.length - 1; i >= 0; i--) { const g = h.trail[i]; g.userData.life -= dt * 1.6; g.material.opacity = Math.max(0, g.userData.life) * .7; if (g.userData.life <= 0) { hatch.remove(g); h.trail.splice(i, 1); } }
  if (critter && h.phase === 'burst') { critter.update(clockT, dt, false); critter.root.rotation.y = Math.sin(clockT * .8) * .3; }
}
function meet() {
  const c = data.creature;
  $('hatch-hint').hidden = true;
  $('meet-name').textContent = `Meet ${c.name}!`;
  const own = n => /^you$/i.test(n) ? 'yours' : /^them$/i.test(n) ? 'theirs' : n + "'s";
  $('meet-sub').textContent = `Hatched from ${pl(data.nameA)} chart and ${own(data.nameB)}. Here's what makes ${c.name} ${c.name}:`;
  $('meet-quirks').innerHTML = c.quirks.map(() => '<li><span></span><small></small></li>').join('');
  [...$('meet-quirks').children].forEach((li, i) => { li.firstChild.textContent = c.quirks[i].text; li.lastChild.textContent = AB.aspectLine(c.quirks[i].aspect, data.nameA, data.nameB); });
  $('meet').hidden = false; $('home-go').focus({preventScroll:true});
  camGoal.look.set(0, innerWidth < 700 ? -2.4 : -1.4, 0);
  say(`${c.name} hatched.`);
}

/* ---------- The home ---------- */
const R = 5;
const ROOM_TINTS = ['#ffd3de', '#ffe9b8', '#cdeedc', '#ddd2f7', '#ffd9c4', '#cfe4f7', '#f7d3ea', '#e0efc0', '#ffe2c4', '#c9ebef', '#e9d6fb', '#fbe7a6'];
let floorOf = 'A', items = [], threads = [], labels = [], wheel = false, pickables = [], spin = 0, spinV = 0;
const houseRoot = new T.Group(); home.add(houseRoot);
const roomAngle = h => 180 + 30 * (h - 1) + 15; // chart convention: 1st house just below the left horizon, then counterclockwise
const polar = (r, deg, y = 0) => new T.Vector3(r * Math.cos(deg * Math.PI / 180), y, -r * Math.sin(deg * Math.PI / 180));

function buildItem(planet, color) {
  const g = new T.Group();
  const P = (geo, c, x, y, z, o) => { const m = mesh(geo, mat(c, o), x, y, z); g.add(m); return m; };
  const G = (c, sz, x, y, z) => { const q = glow(c, sz); q.position.set(x, y, z); g.add(q); };
  switch (planet) {
    case 'sun': P(new T.CylinderGeometry(.18, .24, .08, 20), '#f7d9a8', 0, .04, 0); P(new T.CylinderGeometry(.03, .03, .55, 10), '#e8c48c', 0, .32, 0); P(S(.17), '#ffe27a', 0, .66, 0, {emissive:'#ffd23f', emissiveIntensity:.9}); G('#ffe9a8', 1.1, 0, .66, 0); break;
    case 'moon': P(new T.BoxGeometry(.3, .16, .3), '#d9d2f5', 0, .08, 0); P(S(.16), '#eef4ff', 0, .32, 0, {emissive:'#cfe0ff', emissiveIntensity:.8}); P(S(.12), '#d9d2f5', .07, .37, .06); G('#dbe6ff', .9, 0, .32, 0); break;
    case 'mercury': for (let i = 0; i < 4; i++) { const b = P(new T.BoxGeometry(.42, .06, .3), ['#ffffff', '#fff6d8', '#e9f6ff', '#fff0f4'][i], 0, .04 + i * .065, 0); b.rotation.y = (i - 1.5) * .25; } P(new T.ConeGeometry(.08, .1, 3), '#ff9bb3', .1, .33, 0); break;
    case 'venus': P(new T.CylinderGeometry(.2, .14, .26, 18), '#f2a7a0', 0, .13, 0); P(new T.CylinderGeometry(.02, .02, .3, 8), '#8cc79a', 0, .4, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; P(S(.075, 12, 8), '#ff8fb1', Math.cos(a) * .1, .58, Math.sin(a) * .1); } P(S(.06, 12, 8), '#fff0a6', 0, .6, 0); break;
    case 'mars': P(new T.BoxGeometry(.44, .4, .36), '#f08a7e', 0, .2, 0); P(new T.PlaneGeometry(.2, .14), '#ffb347', 0, .2, .181, {emissive:'#ff8a2a', emissiveIntensity:1.1}); P(new T.CylinderGeometry(.05, .05, .35, 10), '#a96060', .12, .55, -.08); G('#ffb070', .7, 0, .2, .25); break;
    case 'jupiter': { const b = P(S(.36, 24, 16), '#ffd27f', 0, .2, 0); b.scale.set(1.1, .55, 1); P(S(.12, 12, 8), '#ffe9b8', .05, .36, .05); break; }
    case 'saturn': P(new T.BoxGeometry(.3, .8, .2), '#b99ad8', 0, .4, 0); P(new T.CylinderGeometry(.11, .11, .03, 20), '#fff6e8', 0, .6, .105).rotation.x = Math.PI / 2; P(new T.ConeGeometry(.17, .14, 4), '#a385c9', 0, .87, 0).rotation.y = Math.PI / 4; break;
    case 'uranus': P(new T.BoxGeometry(.38, .26, .2), '#8fd6cf', 0, .13, 0); P(new T.CylinderGeometry(.012, .012, .32, 6), '#7a7a8f', .1, .42, 0); P(S(.035, 8, 6), '#ff9bb3', .1, .58, 0); P(S(.06, 12, 8), '#fff6d8', -.08, .14, .1); break;
    case 'neptune': P(new T.CylinderGeometry(.14, .16, .06, 16), '#c9e8f5', 0, .03, 0); P(S(.22, 24, 16), '#bfe6ff', 0, .26, 0, {transparent:true, opacity:.42, roughness:.1}); P(S(.05, 10, 8), '#ffa36b', 0, .25, 0); P(new T.ConeGeometry(.035, .06, 6), '#ffa36b', -.06, .25, 0).rotation.z = Math.PI / 2; break;
    case 'pluto': P(new T.BoxGeometry(.5, .05, .4), '#6e5a86', 0, .025, 0); P(new T.TorusGeometry(.05, .015, 8, 14), '#e8c48c', .12, .06, 0).rotation.x = Math.PI / 2; for (const x of [-.12, 0, .12]) P(new T.BoxGeometry(.015, .052, .38), '#5c4a72', x, .027, 0); break;
  }
  const coaster = mesh(new T.CylinderGeometry(.34, .34, .02, 28), mat(color, {roughness:.9}), 0, .005, 0, false); g.add(coaster);
  return g;
}

function buildHome(owner) {
  houseRoot.clear(); items = []; threads = []; labels = []; pickables = [];
  const X = owner === 'A' ? data.A : data.B, Y = owner === 'A' ? data.B : data.A;
  const nameX = owner === 'A' ? data.nameA : data.nameB, nameY = owner === 'A' ? data.nameB : data.nameA;
  const colorX = owner === 'A' ? '#ffb59e' : '#c3aef0', colorY = owner === 'A' ? '#c3aef0' : '#ffb59e';
  // island, floor slices, walls
  houseRoot.add(mesh(new T.CylinderGeometry(R + .5, R + .1, .5, 64), mat('#bfe8cf'), 0, -.27, 0));
  for (let h = 1; h <= 12; h++) {
    const geo = new T.CircleGeometry(R, 20, (180 + 30 * (h - 1)) * Math.PI / 180, Math.PI / 6); geo.rotateX(-Math.PI / 2);
    const f = mesh(geo, mat(ROOM_TINTS[h - 1], {roughness:.95}), 0, .001, 0, false); f.userData.room = h; houseRoot.add(f);
  }
  const wallM = mat('#fffaf2');
  for (let h = 0; h < 12; h++) {
    const a = 180 + 30 * h, w = mesh(new T.BoxGeometry(R * .5, .42, .1), wallM); w.position.copy(polar(R * .74, a, .21)); w.rotation.y = a * Math.PI / 180; houseRoot.add(w);
    const cap = mesh(S(.08, 12, 8), mat('#ffd6e0'), 0, 0, 0); cap.position.copy(polar(R * .49, a, .42)); houseRoot.add(cap);
  }
  const outer = mesh(new T.CylinderGeometry(R + .05, R + .05, .55, 72, 1, true), mat('#fffaf2', {side:T.DoubleSide}), 0, .27, 0); houseRoot.add(outer);
  const rim = mesh(new T.TorusGeometry(R + .05, .07, 10, 72), mat('#ffd6e0'), 0, .55, 0); rim.rotation.x = Math.PI / 2; houseRoot.add(rim);
  const rug = mesh(new T.CircleGeometry(1.25, 40), mat('#ffe0ea', {roughness:1}), 0, .012, 0, false); rug.rotation.x = -Math.PI / 2; houseRoot.add(rug);
  const bed = mesh(new T.TorusGeometry(.42, .14, 12, 30), mat(data.creature.belly), 0, .1, 0); bed.rotation.x = Math.PI / 2; houseRoot.add(bed);
  // furniture: both people's planets, placed by this floor owner's houses
  const byRoom = {};
  for (const who of ['X', 'Y']) for (const p of AB.PLANETS) {
    const C = who === 'X' ? X : Y, house = X.houseOf(C.lon[p]);
    (byRoom[house] = byRoom[house] || []).push({who, planet:p, house, lon:C.lon[p]});
  }
  const slots = [[.6, 0], [.84, -8], [.84, 8], [.6, -9], [.6, 9], [.86, 0], [.42, -5], [.42, 5], [.74, -11], [.74, 11], [.96, -6], [.96, 6]];
  for (const [house, list] of Object.entries(byRoom)) {
    list.sort((a, b) => a.lon - b.lon).forEach((it, k) => {
      const [rf, da] = slots[k % slots.length], g = buildItem(it.planet, it.who === 'X' ? colorX : colorY);
      g.scale.setScalar(1.55); g.userData.base = 1.55;
      g.position.copy(polar(R * rf - (k >= slots.length ? .3 : 0), roomAngle(+house) + da));
      g.rotation.y = (roomAngle(+house) + 90) * Math.PI / 180 + (Math.random() - .5) * .4;
      const entry = {...it, owner:it.who === 'X' ? 'X' : 'Y', name:it.who === 'X' ? nameX : nameY, group:g, index:items.length};
      g.traverse(o => { o.userData.item = entry.index; }); pickables.push(g);
      houseRoot.add(g); items.push(entry);
      const lab = textSprite([AB.GLYPH[it.planet]], {w:96, h:96, size:52, bg:it.who === 'X' ? 'rgba(255,214,200,.95)' : 'rgba(225,214,250,.95)'});
      lab.scale.setScalar(camera.aspect < .9 ? .75 : .5); lab.position.copy(g.position).add(new T.Vector3(0, 1.7, 0)); lab.visible = wheel; houseRoot.add(lab); labels.push(lab);
    });
  }
  // threads for the strongest aspects
  const find = (who, p) => items.find(i => i.who === who && i.planet === p);
  const shown = data.syn.slice(0, 9);
  for (const s of shown) {
    const ia = find(owner === 'A' ? 'X' : 'Y', s.a), ib = find(owner === 'A' ? 'Y' : 'X', s.b);
    if (!ia || !ib) continue;
    const pa = ia.group.position.clone().setY(1.05), pb = ib.group.position.clone().setY(1.05);
    const mid = pa.clone().lerp(pb, .5), dist = pa.distanceTo(pb);
    mid.y = s.type === 'opposition' ? 1.4 : 1.2 + dist * .24;
    let pts = [pa, mid, pb];
    if (s.type === 'square') { pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16, p = new T.QuadraticBezierCurve3(pa, mid, pb).getPoint(k); p.x += Math.sin(k * 40) * .09; p.z += Math.cos(k * 33) * .09; p.y += Math.sin(k * 27) * .07; pts.push(p); } }
    if (s.type === 'conjunction') mid.y = 1.25;
    const curve = new T.CatmullRomCurve3(pts);
    const col = {trine:'#fff4c2', sextile:'#e8f6ff', square:'#e48aa0', opposition:'#a9b8e8', conjunction:'#ffb3c8'}[s.type];
    const tube = mesh(new T.TubeGeometry(curve, s.type === 'square' ? 80 : 40, s.type === 'square' ? .055 : .03, 6), mat(col, {roughness:.6}), 0, 0, 0, false);
    const g = new T.Group(); g.add(tube); const beads = [];
    if (s.type === 'trine' || s.type === 'sextile' || s.type === 'conjunction') {
      const n = Math.max(4, Math.round(dist * 2.2));
      for (let i = 1; i < n; i++) { const c = ['#fff0a6', '#ffb3c8', '#bfeee8', '#d9c8ff'][i % 4]; const b = mesh(S(.085, 12, 8), mat(c, {emissive:c, emissiveIntensity:.9}), 0, 0, 0, false); b.position.copy(curve.getPoint(i / n)); b.userData.ph = i; g.add(b); beads.push(b); }
    }
    if (s.type === 'square') { const ball = mesh(S(.22, 16, 12), mat('#e48aa0'), 0, 0, 0); ball.position.copy(mid).setY(.22); g.add(ball); }
    houseRoot.add(g); threads.push({s, group:g, beads, a:ia, b:ib});
  }
  // room labels for the chart view
  for (let h = 1; h <= 12; h++) {
    const sign = (X.firstSign + h - 1) % 12;
    const lab = textSprite([`${h} · ${AB.SIGN_GLYPH[sign]} ${AB.SIGNS[sign]}`, AB.HOUSE[h - 1][0]], {w:300, h:120, size:34});
    const big = camera.aspect < .9 ? 1.6 : 1; lab.position.copy(polar(R * .99, roomAngle(h), .9)); lab.scale.set(1.5 * big, .6 * big, 1); lab.visible = wheel; houseRoot.add(lab); labels.push(lab);
  }
  // the creature moves in
  houseRoot.add(critter.root); critter.root.position.set(0, .12, 0); critter.root.scale.setScalar(1); critter.root.rotation.set(0, 0, 0);
  pickables.push(critter.root);
  walker.target = null; walker.wait = 1;
  // inventory list (keyboard and screen reader parity with tapping)
  const list = $('inventory-list'); list.innerHTML = '';
  const add = (label, fn) => { const li = document.createElement('li'), b = document.createElement('button'); b.textContent = label; b.addEventListener('click', fn); li.appendChild(b); list.appendChild(li); };
  add(`${data.creature.name}, your little one`, () => tapCreature());
  items.slice().sort((a, b) => a.house - b.house).forEach(it => add(`${AB.poss(it.name)} ${AB.PLANET[it.planet].item.replace(/^an? /, '')} · room ${it.house}`, () => showItem(it)));
  threads.forEach(t => add(`${t.s.type[0].toUpperCase() + t.s.type.slice(1)}: ${AB.aspectLine(t.s, data.nameA, data.nameB)}`, () => showThread(t)));
  $('who').textContent = `${AB.poss(nameX)} floor${X.timeKnown ? '' : ' (no birth time, so rooms are approximate)'}`;
}

/* ---------- Info cards ---------- */
const pl = n => /^you$/i.test(n) ? 'your' : /^them$/i.test(n) ? 'their' : n + "'s";
const subj = n => /^you$/i.test(n) ? 'you touch' : /^them$/i.test(n) ? 'they touch' : n + ' touches';
const nth = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
function card(title, html) { $('inventory').open = false; $('info-title').textContent = title; $('info-body').innerHTML = html; $('info').hidden = false; $('info-close').focus({preventScroll:true}); }
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
function showItem(it) {
  const X = floorOf === 'A' ? data.nameA : data.nameB, P = AB.PLANET[it.planet], room = AB.HOUSE[it.house - 1];
  const sign = AB.SIGNS[Math.floor(it.lon / 30)], mine = it.who === 'X';
  const where = mine
    ? `This is ${pl(it.name)} own ${P.means}, at home in the ${room[0].toLowerCase()}: the room for ${room[1]}.`
    : `${AB.poss(it.name)} ${P.means} has come to visit ${pl(X)} ${room[0].toLowerCase()}: the room for ${room[1]}. It shows where ${subj(it.name)} that part of ${pl(X)} life.`;
  const ties = threads.filter(t => t.a === it || t.b === it).map(t => `<li>${esc(AB.aspectLine(t.s, data.nameA, data.nameB))}</li>`).join('');
  card(`${AB.poss(it.name)} ${P.item.replace(/^an? /, '')}`,
    `<p><span class="tag">${AB.GLYPH[it.planet]} ${esc(it.planet[0].toUpperCase() + it.planet.slice(1))} in ${esc(sign)}</span><span class="tag">${nth(it.house)} room</span></p><p>${esc(where)}</p>${ties ? `<p><strong>Threads from here</strong></p><ul class="quirks">${ties}</ul>` : ''}`);
  pulse(it.group);
}
function showThread(t) {
  const kind = {trine:'Fairy lights', sextile:'Fairy lights', conjunction:'A ribbon', square:'A tangle of yarn', opposition:'A taut string'}[t.s.type];
  card(`${kind}: ${t.s.type}`, `<p>${esc(AB.aspectLine(t.s, data.nameA, data.nameB))}</p><p class="sub">${esc({trine:'Easy, warm, no effort needed.', sextile:'A small, friendly nudge.', conjunction:'Two things that move as one.', square:'Friction that asks for patience, and teaches you something.', opposition:'Two sides that need to meet in the middle.'}[t.s.type])}</p>`);
  pulse(t.a.group); pulse(t.b.group);
}
let bubbleT = 0;
function tapCreature() {
  const c = data.creature; critter.hop(1);
  const atFav = walker.atFavorite;
  const line = atFav ? 'This is my favorite spot.' : c.quirks[Math.floor(Math.random() * c.quirks.length)].text;
  $('bubble').textContent = line; $('bubble').hidden = false; bubbleT = 3.5; say(`${c.name}: ${line}`);
  card(c.name, `<ul class="quirks">${c.quirks.map(q => `<li>${esc(q.text)}<small>${esc(AB.aspectLine(q.aspect, data.nameA, data.nameB))}</small></li>`).join('')}</ul>`);
}
const pulses = [];
function pulse(g) { pulses.push({g, t:0}); }
$('info-close').addEventListener('click', () => { $('info').hidden = true; });

/* ---------- Creature wandering ---------- */
const walker = {target:null, path:[], wait:1, atFavorite:false};
function favoriteSpot() {
  const f = data.creature.favorite; if (!f) return null;
  const t = threads.find(x => x.s === f); if (!t) return null;
  const p = t.a.group.position.clone().lerp(t.b.group.position, .5); p.y = .12;
  if (p.length() > R * .8) p.setLength(R * .8);
  if (p.length() < 1.4) p.setLength(1.4);
  return p;
}
function pickTarget() {
  const fav = favoriteSpot(), roll = Math.random();
  let dest, fav2 = false;
  if (fav && roll < .45) { dest = fav; fav2 = true; }
  else if (roll < .6) dest = new T.Vector3(0, .12, 0);
  else { const h = 1 + Math.floor(Math.random() * 12); dest = polar(R * (.4 + Math.random() * .35), roomAngle(h) + (Math.random() - .5) * 14, .12); }
  const from = critter.root.position.clone(), hub = (v) => v.clone().setLength(Math.min(v.length(), R * .32)).setY(.12);
  walker.path = [hub(from), hub(dest), dest]; walker.atFavorite = false; walker.goingFav = fav2;
}
function walkTick(dt) {
  if (!critter) return;
  let moving = false;
  if (walker.wait > 0) walker.wait -= dt;
  else if (!walker.path.length) pickTarget();
  if (walker.wait <= 0 && walker.path.length) {
    const p = critter.root.position, goal = walker.path[0], d = goal.clone().sub(p); d.y = 0;
    if (d.length() < .06) { walker.path.shift(); if (!walker.path.length) { walker.wait = 3 + Math.random() * 4; walker.atFavorite = walker.goingFav; } }
    else { const step = Math.min(d.length(), dt * 1.1); p.addScaledVector(d.normalize(), step); moving = true;
      const ang = Math.atan2(d.x, d.z); critter.root.rotation.y += ((ang - critter.root.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 8); }
  }
  critter.update(clockT, dt, moving);
}

/* ---------- Camera ---------- */
function aimHome(snap) {
  const t = Math.tan(camera.fov * Math.PI / 360), asp = camera.aspect;
  if (wheel) { const d = Math.max(7.4 / (t * Math.min(asp, 1)), 7.4 / t) + 1; camGoal.pos.set(0, d, .01); camGoal.look.set(0, 0, 0); }
  else { const tall = asp < .9, d = Math.max(15, 5.35 / (t * asp)); const dir = new T.Vector3(0, tall ? .86 : .62, tall ? .5 : .78).normalize(); camGoal.pos.copy(dir.multiplyScalar(d)); camGoal.look.set(0, tall ? -.6 : -.3, tall ? .4 : .3); }
  if (snap) { camera.position.copy(camGoal.pos); camLook.copy(camGoal.look); }
}

/* ---------- Pointer: drag to turn the house, tap to touch things ---------- */
let down = null;
canvas.addEventListener('pointerdown', e => {
  if (mode === 'hatch') { warm(); return; }
  if (mode !== 'home') return; down = {x:e.clientX, y:e.clientY, last:e.clientX, moved:0}; canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.last; down.last = e.clientX; down.moved += Math.abs(dx); spinV = dx * .008; spin += dx * .008; });
canvas.addEventListener('pointerup', e => {
  if (!down) return; const tap = down.moved < 8; down = null; if (!tap) return;
  const ray = new T.Raycaster(), v = new T.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(v, camera);
  const hit = ray.intersectObjects(pickables, true)[0];
  if (!hit) return;
  if (hit.object.userData.creature) tapCreature(); else if (hit.object.userData.item != null) showItem(items[hit.object.userData.item]);
});
addEventListener('keydown', e => {
  if (mode !== 'home' || e.target.closest('input,select')) return;
  if (e.key === 'ArrowLeft') { spin -= .25; } if (e.key === 'ArrowRight') { spin += .25; }
  if (e.key === 'Escape') $('info').hidden = true;
});

/* ---------- Flow ---------- */
$('births').addEventListener('submit', e => {
  e.preventDefault();
  const read = p => ({name:($(p + '-name').value || (p === 'a' ? 'You' : 'Them')).trim(), date:$(p + '-date').value, time:$(p + '-notime').checked ? '' : $(p + '-time').value, city:(([n, lat, lon, tz]) => ({name:n, lat, lon, tz}))(CITIES[+$(p + '-city').value])});
  const a = read('a'), b = read('b');
  if (!a.date || !b.date) { say('Please add both birth dates.'); (a.date ? $('b-date') : $('a-date')).focus(); return; }
  const A = AB.chart(a), Bc = AB.chart(b), syn = AB.synastry(A, Bc);
  data = {A, B:Bc, syn, nameA:a.name, nameB:b.name, creature:AB.creature(A, Bc, syn)};
  $('entry').hidden = true; startHatch();
});
$('warm').addEventListener('click', warm);
$('home-go').addEventListener('click', () => {
  $('meet').hidden = true; mode = 'home'; hatch.visible = false; home.visible = true; hatch.remove(critter.root);
  floorOf = 'A'; buildHome('A'); spin = -.35; houseRoot.rotation.y = spin; wheel = false; aimHome(true); camera.position.y += 6; camera.position.z += 4;
  $('topbar').hidden = false; $('inventory').hidden = false;
  $('floor-a').textContent = `${AB.poss(data.nameA)} floor`; $('floor-b').textContent = `${AB.poss(data.nameB)} floor`;
  setPressed(); say(`Welcome home. ${data.creature.name} is exploring ${pl(data.nameA)} floor.`);
});
function setPressed() { $('floor-a').setAttribute('aria-pressed', String(floorOf === 'A')); $('floor-b').setAttribute('aria-pressed', String(floorOf === 'B')); $('wheel').setAttribute('aria-pressed', String(wheel)); $('wheel').textContent = wheel ? 'Back to the home' : 'Show the chart'; }
let swap = null;
function goFloor(f) { if (f === floorOf || swap) return; $('info').hidden = true; swap = {t:0, to:f}; if (reduce) { floorOf = f; buildHome(f); swap = null; setPressed(); } }
$('floor-a').addEventListener('click', () => goFloor('A'));
$('floor-b').addEventListener('click', () => goFloor('B'));
$('wheel').addEventListener('click', () => { wheel = !wheel; if (wheel) { spin = 0; spinV = 0; } labels.forEach(l => { l.visible = wheel; }); aimHome(reduce); setPressed(); say(wheel ? 'Showing the chart wheel. Each room is a house.' : 'Back to the cozy view.'); });
$('restart').addEventListener('click', () => {
  mode = 'entry'; home.visible = false; hatch.visible = false; houseRoot.clear(); critter = null; H = null;
  for (const id of ['topbar', 'inventory', 'info', 'bubble', 'meet', 'hatch-hint']) $(id).hidden = true;
  $('entry').hidden = false; $('go').focus();
});

/* ---------- Loop ---------- */
const clock = new T.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), .05); clockT += dt;
  if (mode === 'hatch') hatchTick(dt);
  if (mode === 'home') {
    if (!down) { spinV *= .9; spin += spinV * .2; }
    houseRoot.rotation.y += (spin - houseRoot.rotation.y) * Math.min(1, dt * 8);
    if (swap) {
      swap.t += dt; const k = swap.t / .45;
      if (k < 1) houseRoot.scale.setScalar(Math.max(.02, 1 - ease(k)));
      else if (!swap.built) { swap.built = true; floorOf = swap.to; buildHome(floorOf); setPressed(); say(`Now on ${pl(floorOf === 'A' ? data.nameA : data.nameB)} floor.`); }
      else { const k2 = Math.min(1, (swap.t - .45) / .5); houseRoot.scale.setScalar(Math.max(.02, back(k2))); if (k2 >= 1) { houseRoot.scale.setScalar(1); swap = null; } }
    }
    walkTick(dt);
    for (const t of threads) for (const b of t.beads) b.material.emissiveIntensity = reduce ? .8 : .5 + .5 * Math.abs(Math.sin(clockT * 2 + b.userData.ph));
    for (let i = pulses.length - 1; i >= 0; i--) { const p = pulses[i]; p.t += dt; const b0 = p.g.userData.base || 1, s = b0 * (1 + Math.sin(Math.min(1, p.t / .5) * Math.PI) * .25); p.g.scale.setScalar(s); if (p.t > .5) { p.g.scale.setScalar(b0); pulses.splice(i, 1); } }
    if (bubbleT > 0) {
      bubbleT -= dt; const head = new T.Vector3(); critter.root.getWorldPosition(head); head.y += 1.25; head.project(camera);
      Object.assign($('bubble').style, {left:(head.x * .5 + .5) * innerWidth + 'px', top:(-head.y * .5 + .5) * innerHeight + 'px'});
      $('bubble').style.opacity = Math.min(1, bubbleT); if (bubbleT <= 0) $('bubble').hidden = true;
    }
  }
  const lerp = reduce ? 1 : Math.min(1, dt * 2.4);
  camera.position.lerp(camGoal.pos, lerp); camLook.lerp(camGoal.look, lerp); camera.lookAt(camLook);
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
resize(); tick();
window.__hatch = {get data() { return data; }, get mode() { return mode; }, items:() => items, threads:() => threads, warm, showItem, tapCreature};
})();
