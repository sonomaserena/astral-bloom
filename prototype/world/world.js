/* Astral Bloom — look test.
   A tiny round planet with a cottage, a garden and a fuzzy creature, lit by the real sun and moon.
   Matte storybook shading: stepped light, soft outlines, no shine. */
(() => {
'use strict';
const T = window.THREE, AE = window.Astronomy, AB = window.AstroBloom;
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const say = t => { $('live').textContent = t; };

/* ---------- Where you are (time zone -> a nearby place, so the sky is roughly yours) ---------- */
const TZ_PLACE = {
  'America/Los_Angeles':[37.77,-122.42],'America/Denver':[39.74,-104.99],'America/Phoenix':[33.45,-112.07],'America/Chicago':[41.88,-87.63],
  'America/New_York':[40.71,-74.01],'America/Detroit':[42.33,-83.05],'America/Toronto':[43.65,-79.38],'America/Vancouver':[49.28,-123.12],
  'Pacific/Honolulu':[21.31,-157.86],'America/Anchorage':[61.22,-149.9],'Europe/London':[51.51,-.13],'Europe/Paris':[48.86,2.35],
  'Europe/Berlin':[52.52,13.4],'Asia/Tokyo':[35.68,139.69],'Asia/Kolkata':[28.61,77.21],'Australia/Sydney':[-33.87,151.21],'Africa/Lagos':[6.52,3.38]
};
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const [LAT, LON] = TZ_PLACE[zone] || [37.77, -122.42];
const observer = new AE.Observer(LAT, LON, 10);

/* ---------- Renderer ---------- */
const canvas = $('world');
const renderer = new T.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(42, 1, .1, 600);

/* ---------- Storybook materials: three soft steps of light, warm outlines ---------- */
const ramp = (() => { const d = new Uint8Array([120,120,120,255, 190,190,190,255, 255,255,255,255]); const t = new T.DataTexture(d, 3, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const toonCache = {};
const toon = (c, o = {}) => { const k = c + JSON.stringify(o); return toonCache[k] || (toonCache[k] = new T.MeshToonMaterial(Object.assign({color:c, gradientMap:ramp}, o))); };
const OUTLINE = new T.MeshBasicMaterial({color:'#5b4660', side:T.BackSide});
function outline(m, w = .045) {
  const o = new T.Mesh(m.geometry, OUTLINE); o.userData.isOutline = true;
  o.onBeforeRender = () => {}; m.add(o);
  // push the shell out along the surface by a constant amount, whatever the object's size
  const s = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere);
  const r = Math.max(.01, s.radius); o.scale.setScalar(1 + w / r);
  return m;
}
function mk(geo, color, o = {}) { const m = new T.Mesh(geo, toon(color, o.mat)); m.castShadow = o.cast !== false; m.receiveShadow = true; if (o.line !== false) outline(m, o.lw); return m; }
const S = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b);

/* ---------- Light ---------- */
const hemi = new T.HemisphereLight(0xffffff, 0x8a7aa8, .55); scene.add(hemi);
const sunLight = new T.DirectionalLight(0xffffff, .9); sunLight.castShadow = true; sunLight.shadow.mapSize.set(2048, 2048);
Object.assign(sunLight.shadow.camera, {left:-9, right:9, top:9, bottom:-9, near:1, far:80}); sunLight.shadow.bias = -.0015;
scene.add(sunLight, sunLight.target);

/* ---------- The planet ---------- */
const PR = 12;
const world = new T.Group(); scene.add(world);
const UP = new T.Vector3(0, 1, 0);
// place something on the surface: theta = degrees from the cottage (north pole), phi = compass direction around it
function surf(theta, phi, lift = 0) { const t = theta * Math.PI / 180, p = phi * Math.PI / 180; return new T.Vector3(Math.sin(t) * Math.sin(p), Math.cos(t), -Math.sin(t) * Math.cos(p)).multiplyScalar(PR + lift); }
function place(obj, theta, phi, yaw = 0, lift = 0) {
  const pos = surf(theta, phi, lift); obj.position.copy(pos);
  obj.quaternion.setFromUnitVectors(UP, pos.clone().normalize());
  obj.rotateY(yaw * Math.PI / 180); world.add(obj); return obj;
}
{ // ground with soft patches of colour baked into the vertices
  const g = new T.SphereGeometry(PR, 96, 64), c = [], tmp = new T.Color();
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * .7) * Math.cos(z * .6) + Math.sin(y * .9 + x * .3) * .6;
    tmp.set(n > .55 ? '#a9dc8f' : n < -.6 ? '#8fcf86' : '#9ed78c'); c.push(tmp.r, tmp.g, tmp.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const ground = new T.Mesh(g, new T.MeshToonMaterial({vertexColors:true, gradientMap:ramp})); ground.receiveShadow = true; world.add(ground);
}
// winding dirt path from the door
for (let i = 0; i < 16; i++) {
  const st = mk(new T.CylinderGeometry(.42 + (i % 3) * .06, .48, .08, 9), i % 2 ? '#e9d2b0' : '#e2c7a2', {line:false, cast:false});
  place(st, 11 + i * 3.2, 172 + Math.sin(i * .7) * 10, i * 37, .02);
}

/* ---------- The cottage ---------- */
const cottage = new T.Group();
const nightGlow = [];
{
  const wall = mk(new T.CylinderGeometry(2.3, 2.45, 2.4, 40), '#fff1dc'); wall.position.y = 1.2; cottage.add(wall);
  for (let i = 0; i < 9; i++) { const b = mk(new T.CylinderGeometry(2.48, 2.48, .16, 40, 1, true, i * .7, .45), '#e9c9a6', {line:false}); b.position.y = .15; cottage.add(b); }
  const roof = mk(new T.ConeGeometry(3.05, 2.5, 40, 3), '#f2a3b3'); roof.position.y = 3.6; cottage.add(roof);
  const lip = mk(new T.TorusGeometry(2.92, .17, 10, 48), '#e78ea2'); lip.rotation.x = Math.PI / 2; lip.position.y = 2.42; cottage.add(lip);
  const tip = mk(S(.22), '#ffe27a'); tip.position.y = 4.95; cottage.add(tip);
  const chimney = mk(new T.CylinderGeometry(.28, .32, 1.2, 12), '#c99c86'); chimney.position.set(1.1, 4.2, -.6); cottage.add(chimney);
  // round door with a little awning
  const arch = new T.Shape(); arch.moveTo(-.6, 0); arch.lineTo(-.6, 1.1); arch.absarc(0, 1.1, .6, Math.PI, 0, true); arch.lineTo(.6, 0); arch.lineTo(-.6, 0);
  const door = mk(new T.ExtrudeGeometry(arch, {depth:.14, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, bevelSegments:2, curveSegments:20}), '#b98bd9'); door.position.set(0, .16, 2.3); cottage.add(door);
  for (const x of [-.22, .22]) { const plank = mk(new T.BoxGeometry(.04, 1.3, .02), '#a679c9', {line:false}); plank.position.set(x, .85, 2.48); cottage.add(plank); }
  const knob = mk(S(.07, 10, 8), '#ffe27a', {line:false}); knob.position.set(.38, .85, 2.5); cottage.add(knob);
  const step = mk(new T.CylinderGeometry(.9, 1, .16, 24), '#e2c7a2'); step.position.set(0, .08, 2.75); cottage.add(step);
  // round windows that glow at night, with flower boxes
  for (const a of [-50, 50, 140, 220]) {
    const r = a * Math.PI / 180, x = Math.sin(r) * 2.34, z = Math.cos(r) * 2.34;
    const frame = mk(new T.TorusGeometry(.42, .08, 8, 24), '#ffffff'); frame.position.set(x, 1.55, z); frame.lookAt(x * 2, 1.55, z * 2); cottage.add(frame);
    const glass = new T.Mesh(new T.CircleGeometry(.4, 24), new T.MeshToonMaterial({color:'#9fc4e8', gradientMap:ramp, emissive:'#ffcf7a', emissiveIntensity:0}));
    glass.position.set(x * 1.005, 1.55, z * 1.005); glass.lookAt(x * 2, 1.55, z * 2); cottage.add(glass); nightGlow.push(glass.material);
    const box = mk(new T.BoxGeometry(.9, .22, .3), '#c99c86'); box.position.set(x * 1.06, 1.05, z * 1.06); box.lookAt(x * 2, 1.05, z * 2); cottage.add(box);
    for (let k = -1; k <= 1; k++) { const f = mk(S(.11, 10, 8), ['#ff8fb1', '#fff0a6', '#c9a0ff'][k + 1], {line:false}); f.position.copy(box.position).add(new T.Vector3(Math.cos(r) * k * .28, .18, -Math.sin(r) * k * .28)); cottage.add(f); }
  }
  // a lantern by the door
  const post = mk(new T.CylinderGeometry(.05, .06, 1.5, 8), '#6e5a86'); post.position.set(1.15, .75, 2.9); cottage.add(post);
  const lamp = new T.Mesh(S(.17, 14, 10), new T.MeshToonMaterial({color:'#fff3c9', gradientMap:ramp, emissive:'#ffc86b', emissiveIntensity:0})); lamp.position.set(1.15, 1.6, 2.9); outline(lamp); cottage.add(lamp); nightGlow.push(lamp.material);
  const lampLight = new T.PointLight(0xffc27a, 0, 7, 2); lampLight.position.set(1.15, 1.7, 3.1); cottage.add(lampLight); cottage.userData.lamp = lampLight;
  cottage.userData.chimneyTop = new T.Vector3(1.1, 4.9, -.6);
}
place(cottage, 0, 0, 0, -.05);

/* ---------- Garden ---------- */
const trees = [], flowers = [];
function makeTree(kind) {
  const g = new T.Group(), trunkC = '#b88a6a';
  const trunk = mk(new T.CylinderGeometry(.18, .3, 1.6, 10), trunkC); trunk.position.y = .8; g.add(trunk);
  const crown = new T.Group(); crown.position.y = 1.7; g.add(crown);
  const col = {blossom:['#ffc2d4', '#ffadc6'], apple:['#9fd38a', '#8cc97a'], round:['#b6e39b', '#a3d98a'], lilac:['#d9c2ff', '#c7acf5']}[kind];
  for (const [x, y, z, r] of [[0, .5, 0, 1.0], [-.65, .2, .2, .72], [.66, .25, -.15, .75], [.1, .05, .7, .66], [-.1, .95, -.2, .68]]) { const b = mk(S(r, 18, 14), col[Math.round(Math.abs(x * 3)) % 2]); b.position.set(x, y, z); crown.add(b); }
  if (kind === 'apple' || kind === 'blossom') for (let i = 0; i < 6; i++) { const a = i * 1.1, f = mk(S(.12, 10, 8), kind === 'apple' ? '#ff7d7d' : '#ffffff', {line:false}); f.position.set(Math.cos(a) * .85, .35 + Math.sin(i * 2) * .35, Math.sin(a) * .85); crown.add(f); }
  g.userData = {crown, kind, shake:0}; return g;
}
for (const [th, ph, k, s] of [[17, 58, 'blossom', 1.05], [21, 118, 'apple', 1], [24, 300, 'round', 1.15], [16, 250, 'lilac', .9], [31, 20, 'round', 1.2], [34, 200, 'apple', 1.1], [29, 150, 'blossom', .95], [40, 90, 'round', 1.3], [42, 270, 'lilac', 1.1]]) {
  const t = makeTree(k); t.scale.setScalar(s); place(t, th, ph, ph * 1.7); trees.push(t);
}
// pond with lily pads
const pond = new T.Group();
{ const water = new T.Mesh(new T.CircleGeometry(2.1, 40), new T.MeshToonMaterial({color:'#9fd6ea', gradientMap:ramp})); water.rotation.x = -Math.PI / 2; water.position.y = .03; water.receiveShadow = true; pond.add(water);
  const rim = mk(new T.TorusGeometry(2.1, .14, 8, 40), '#e2d6c4', {cast:false}); rim.rotation.x = Math.PI / 2; pond.add(rim);
  for (const [x, z, r] of [[.6, .4, .32], [-.7, -.3, .26], [.1, -.9, .22]]) { const p = mk(new T.CylinderGeometry(r, r, .03, 16, 1, false, .3, 5.8), '#8cc97a', {cast:false}); p.position.set(x, .06, z); pond.add(p); }
  const lily = mk(S(.1, 10, 8), '#ffd1e0', {line:false}); lily.position.set(.6, .14, .4); pond.add(lily);
  pond.userData.ripples = [];
}
place(pond, 19, 205, 0, .01);
// rocks, a fence and flowers
for (const [th, ph, s] of [[13, 95, .5], [14, 270, .4], [27, 230, .55], [22, 165, .35], [36, 330, .6]]) { const r = mk(new T.DodecahedronGeometry(s, 0), '#d8cfe3'); r.scale.y = .6; place(r, th, ph, ph); }
for (let i = 0; i < 9; i++) { const p = mk(new T.CylinderGeometry(.08, .09, .7, 8), '#fff6ea'); p.position.y = .35; const cap = mk(S(.1, 10, 8), '#ffd6e0', {line:false}); cap.position.y = .74; const g = new T.Group(); g.add(p, cap); place(g, 26, 70 + i * 5); }
{ const pts = []; for (let i = 0; i <= 64; i++) { const k = i / 64, ph = 70 + k * 40, sag = Math.abs(Math.sin(k * 8 * Math.PI)) * .12; pts.push(surf(26, ph, .58 - sag)); } const rope = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, .03, 6), toon('#e9c9a6')); world.add(rope); }
const PETALS = ['#ff9bb3', '#fff0a6', '#c9a0ff', '#ffb59e', '#ffffff', '#9fd6ea'];
for (let i = 0; i < 70; i++) {
  const g = new T.Group(), c = PETALS[i % PETALS.length];
  const stem = mk(new T.CylinderGeometry(.025, .03, .45, 5), '#7fbf72', {line:false, cast:false}); stem.position.y = .22; g.add(stem);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, p = mk(S(.075, 8, 6), c, {line:false, cast:false}); p.position.set(Math.cos(a) * .09, .47, Math.sin(a) * .09); g.add(p); }
  const mid = mk(S(.055, 8, 6), '#ffd166', {line:false, cast:false}); mid.position.y = .5; g.add(mid);
  const th = 9 + Math.random() * 38, ph = Math.random() * 360;
  if (th < 13 && Math.abs(ph - 180) < 25) continue; // keep the doorstep clear
  place(g, th, ph, Math.random() * 360); flowers.push(g);
}
// swaying grass tufts, one draw call
const grassUniform = {value:0};
{
  const blade = new T.ConeGeometry(.05, .5, 3); blade.translate(0, .25, 0);
  const parts = []; for (const [x, z, r] of [[0, 0, 0], [.08, .04, .3], [-.07, .05, -.35], [.02, -.08, .1]]) { const b = blade.clone(); b.rotateZ(r); b.translate(x, 0, z); parts.push(b); }
  const geo = mergeGeos(parts);
  const m = new T.MeshToonMaterial({color:'#86c97a', gradientMap:ramp});
  m.onBeforeCompile = sh => { sh.uniforms.uTime = grassUniform; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvec4 ip = instanceMatrix * vec4(0.,0.,0.,1.);\ntransformed.x += sin(uTime*1.6 + ip.x*.8 + ip.z*.6) * .12 * position.y;\ntransformed.z += cos(uTime*1.3 + ip.x*.5) * .06 * position.y;'); };
  const N = 1400, inst = new T.InstancedMesh(geo, m, N), d = new T.Object3D(); inst.receiveShadow = true;
  for (let i = 0; i < N; i++) {
    const th = 6 + Math.pow(Math.random(), .8) * 60, ph = Math.random() * 360;
    const p = surf(th, ph); d.position.copy(p); d.quaternion.setFromUnitVectors(UP, p.clone().normalize()); d.rotateY(Math.random() * 6.3); d.scale.setScalar(.7 + Math.random() * .7); d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
  }
  world.add(inst);
}
function mergeGeos(list) { // small merge so the grass stays one draw call
  let pos = [], nor = [];
  for (const g of list) { const n = g.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return out;
}
// chimney smoke
const smoke = [];
for (let i = 0; i < 7; i++) { const p = new T.Mesh(S(.22, 10, 8), new T.MeshToonMaterial({color:'#ffffff', gradientMap:ramp, transparent:true, opacity:.8})); p.userData.t = i / 7; cottage.add(p); smoke.push(p); }

/* ---------- Fur: shells of a body, each a little sparser and further out ---------- */
const SUN_DIR = new T.Vector3(0, 1, 0), FUR_LIGHT = {value:new T.Color(1, 1, 1)}, FUR_AMB = {value:new T.Color(.6, .6, .7)};
const FUR_V = `uniform float shell, len; varying vec3 vN; varying vec2 vUv; varying float vH;
void main(){ vUv = uv; vH = shell; vec3 p = position + normal * len * shell; p.y -= len * shell * shell * .35;
 vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const FUR_F = `uniform vec3 base, tip, sunDir, light, amb; uniform float shell, density; varying vec3 vN; varying vec2 vUv; varying float vH;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){ vec2 g = vUv * vec2(density * 2., density); vec2 id = floor(g); float n = h(id);
 vec2 f = fract(g) - .5 - (vec2(h(id + 3.1), h(id + 7.7)) - .5) * .5;
 if (shell > 0.) { if (n < shell * .62) discard; if (length(f) > (1. - shell) * (.38 + .34 * h(id + 1.3)) + .06) discard; }
 float d = max(dot(normalize(vN), sunDir), 0.); float stepL = d > .55 ? 1. : d > .2 ? .78 : .58;
 vec3 c = mix(base * .86, tip, smoothstep(0., 1., vH) * .8 + .05); gl_FragColor = vec4(min(c * (amb * 1.25 + light * stepL * 1.15), vec3(1.)), 1.); }`;
function furry(geo, base, tip, len = .06, shells = 16, density = 24) {
  const g = new T.Group();
  for (let i = 0; i <= shells; i++) {
    const m = new T.ShaderMaterial({vertexShader:FUR_V, fragmentShader:FUR_F, uniforms:{shell:{value:i / shells}, len:{value:len}, density:{value:density}, base:{value:new T.Color(base)}, tip:{value:new T.Color(tip)}, sunDir:{value:SUN_DIR}, light:FUR_LIGHT, amb:FUR_AMB}});
    const mesh = new T.Mesh(geo, m); mesh.castShadow = i === 0; if (i === 0) outline(mesh, .03); g.add(mesh);
  }
  return g;
}

/* ---------- Creature families, built from parts ---------- */
const FAMILY_OF = {fire:'fox', earth:'bear', air:'bunny', water:'axolotl'};
const COATS = {
  fox:{base:'#ffab85', tip:'#ffd9c2', belly:'#fff4ea', accent:'#ffffff'},
  bear:{base:'#d9b48f', tip:'#f2dcc1', belly:'#fff1dc', accent:'#a9806a'},
  bunny:{base:'#fff0f4', tip:'#ffffff', belly:'#ffe0ea', accent:'#ffb3c8'},
  axolotl:{base:'#ffc7dc', tip:'#ffe6f0', belly:'#fff2f7', accent:'#ff8fb1'}
};
function buildCreature(fam, tintA, tintB) {
  const coat = Object.assign({}, COATS[fam]);
  if (tintA) { coat.base = new T.Color(coat.base).lerp(new T.Color(tintA), .22).getStyle(); coat.tip = new T.Color(coat.tip).lerp(new T.Color(tintB || tintA), .15).getStyle(); }
  const root = new T.Group(), rig = new T.Group(); root.add(rig);
  const bodyGeo = S(.55, 40, 30); bodyGeo.scale(fam === 'axolotl' ? .95 : 1, fam === 'bear' ? .92 : 1, fam === 'axolotl' ? 1.15 : 1);
  const furLen = fam === 'axolotl' ? .025 : .065, sz = fam === 'axolotl' ? 1.15 : 1;
  const front = .55 * sz + furLen * .8; // where the face should sit
  const body = furry(bodyGeo, coat.base, coat.tip, furLen); body.position.y = .62; rig.add(body);
  const belly = mk(S(.36, 24, 16), coat.belly, {line:false}); belly.scale.set(1, .95, .55); belly.position.set(0, .52, front - .2); rig.add(belly);
  const dark = toon('#3b2f4a'), white = new T.MeshBasicMaterial({color:'#ffffff'});
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = new T.Mesh(S(.08, 16, 12), dark); e.position.set(sx * .18, .72, front - .03); e.scale.set(1, 1.15, .7); rig.add(e); eyes.push(e);
    const hl = new T.Mesh(S(.025, 8, 6), white); hl.position.set(.025, .035, .06); e.add(hl);
    const blush = new T.Mesh(S(.08, 12, 8), toon('#ff9fb8')); blush.position.set(sx * .3, .6, front - .1); blush.scale.set(1, .5, .3); blush.lookAt(sx * 2, .6, 3); rig.add(blush);
  }
  const nose = mk(S(.045, 10, 8), fam === 'bunny' ? '#ff8fb1' : '#5b4660', {line:false}); nose.position.set(0, .64, front + .01); rig.add(nose);
  const parts = {};
  if (fam === 'fox') {
    for (const sx of [-1, 1]) { const ear = furry(new T.ConeGeometry(.18, .42, 16), coat.base, coat.tip, .03, 8); ear.position.set(sx * .27, 1.18, -.02); ear.rotation.z = -sx * .28; rig.add(ear);
      const inner = mk(new T.ConeGeometry(.1, .26, 12), coat.belly, {line:false}); inner.position.set(sx * .27, 1.14, .06); inner.rotation.z = -sx * .28; rig.add(inner); }
    const tail = furry(S(.3, 20, 14), coat.base, coat.accent, .08, 12); tail.scale.set(.7, .7, 1.4); tail.position.set(0, .55, -.7); tail.rotation.x = .6; rig.add(tail); parts.tail = tail;
    const tipT = mk(S(.17, 14, 10), '#ffffff', {line:false}); tipT.position.set(0, .85, -1.05); rig.add(tipT);
  } else if (fam === 'bear') {
    for (const sx of [-1, 1]) { const ear = furry(S(.15, 16, 12), coat.base, coat.tip, .04, 8); ear.position.set(sx * .36, 1.1, 0); rig.add(ear); const inner = mk(S(.08, 10, 8), coat.accent, {line:false}); inner.position.set(sx * .36, 1.1, .1); rig.add(inner); }
    const snout = mk(S(.17, 16, 12), coat.belly, {line:false}); snout.scale.set(1.1, .8, .8); snout.position.set(0, .6, front - .06); rig.add(snout);
    const tail = furry(S(.12, 12, 10), coat.base, coat.tip, .05, 8); tail.position.set(0, .4, -.58); rig.add(tail); parts.tail = tail;
  } else if (fam === 'bunny') {
    for (const sx of [-1, 1]) { const ear = furry(new T.CapsuleGeometry(.11, .5, 6, 14), coat.base, coat.tip, .03, 8); ear.position.set(sx * .17, 1.35, -.05); ear.rotation.z = -sx * .18; rig.add(ear); parts['ear' + sx] = ear;
      const inner = mk(new T.CapsuleGeometry(.055, .38, 4, 10), coat.accent, {line:false}); inner.position.set(sx * .17, 1.35, .04); inner.rotation.z = -sx * .18; rig.add(inner); }
    const tail = furry(S(.15, 14, 10), '#ffffff', '#ffffff', .07, 10); tail.position.set(0, .4, -.6); rig.add(tail); parts.tail = tail;
  } else {
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const fr = mk(new T.CapsuleGeometry(.045, .28, 4, 8), coat.accent, {lw:.02}); fr.position.set(sx * (.5 + k * .02), .95 - k * .14, -.05); fr.rotation.z = -sx * (.9 - k * .45); rig.add(fr); }
    const tail = mk(new T.ConeGeometry(.2, .7, 14), coat.base); tail.rotation.x = -Math.PI / 2; tail.scale.set(.5, 1, 1.2); tail.position.set(0, .5, -.85); rig.add(tail); parts.tail = tail;
  }
  const feet = [];
  for (const sx of [-1, 1]) for (const sz of [1, -1]) { const f = mk(S(.12, 12, 8), coat.base, {lw:.02}); f.scale.set(1, .6, 1.2); f.position.set(sx * .24, .07, sz * .22); rig.add(f); feet.push(f); }
  root.traverse(o => { o.userData.creature = true; });
  let blink = -1, nextBlink = 1.2, hop = 0;
  return {root, rig, fam,
    hop() { hop = 1; },
    update(t, dt, moving) {
      const br = Math.sin(t * 2.1) * .025;
      if (hop > 0) hop = Math.max(0, hop - dt * 1.7);
      rig.position.y = (hop > 0 ? Math.sin((1 - hop) * Math.PI) * .6 : 0) + (moving ? Math.abs(Math.sin(t * 8)) * .12 : 0);
      rig.scale.set(1 - br * .5, 1 + br, 1 - br * .5);
      feet.forEach((f, i) => { f.position.y = .07 + (moving ? Math.max(0, Math.sin(t * 8 + i * Math.PI)) * .08 : 0); });
      if (parts.tail) parts.tail.rotation.y = Math.sin(t * 3) * .35;
      if (parts['ear-1']) { parts['ear-1'].rotation.x = Math.sin(t * 1.7) * .08; parts.ear1.rotation.x = Math.sin(t * 1.7 + 1) * .08; }
      if (t > nextBlink && blink < 0) blink = t;
      if (blink >= 0) { const k = (t - blink) / .14; const s = k < 1 ? Math.max(.12, Math.abs(1 - 2 * k)) : 1.15; eyes.forEach(e => { e.scale.y = s; }); if (k >= 1) { blink = -1; nextBlink = t + 2.4 + Math.random() * 3.5; } }
    }};
}

/* ---------- The bond (the sample pair from the hatchling prototype) ---------- */
const sampleA = AB.chart({date:'1994-04-21', time:'08:15', city:{lat:34.05, lon:-118.24, tz:'America/Los_Angeles'}});
const sampleB = AB.chart({date:'1992-11-03', time:'22:40', city:{lat:40.71, lon:-74.01, tz:'America/New_York'}});
const syn = AB.synastry(sampleA, sampleB), bond = AB.creature(sampleA, sampleB, syn);
const bondFamily = FAMILY_OF[bond.element];
let critter = null, critterFam = 'bond';
function setCreature(fam) {
  const pos = critter ? critter.root.position.clone() : null, q = critter ? critter.root.quaternion.clone() : null;
  if (critter) world.remove(critter.root);
  const f = fam === 'bond' ? bondFamily : fam;
  critter = buildCreature(f, fam === 'bond' ? bond.eggColors[0] : null, fam === 'bond' ? bond.eggColors[1] : null);
  critter.root.scale.setScalar(1.15);
  if (pos) { critter.root.position.copy(pos); critter.root.quaternion.copy(q); world.add(critter.root); } else place(critter.root, 15, 188, 180);
  walker.path = []; walker.wait = .6;
}

/* ---------- Walking on a sphere ---------- */
const walker = {path:[], wait:1, heading:new T.Vector3()};
function stepOnSphere(obj, target, speed, dt) {
  const p = obj.position.clone().normalize(), q = target.clone().normalize();
  const ang = p.angleTo(q); if (ang < .01) return true;
  const axis = new T.Vector3().crossVectors(p, q).normalize(), step = Math.min(ang, speed * dt / PR);
  const np = p.clone().applyAxisAngle(axis, step);
  const fwd = np.clone().sub(p).normalize();
  obj.position.copy(np.multiplyScalar(PR));
  const up = obj.position.clone().normalize();
  const m = new T.Matrix4().lookAt(new T.Vector3(), fwd.clone().negate(), up); const tq = new T.Quaternion().setFromRotationMatrix(m);
  obj.quaternion.slerp(tq, Math.min(1, dt * 8));
  return false;
}
function walkTick(t, dt) {
  let moving = false;
  if (walker.wait > 0) walker.wait -= dt;
  else if (!walker.path.length) {
    // wander to a garden spot, walking around the cottage rather than through it
    const spots = [[16, 190], [18, 215], [16, 60], [21, 120], [17, 300], [19, 160], [24, 250], [20, 20]];
    const s = spots[Math.floor(Math.random() * spots.length)], p = critter.root.position.clone().normalize();
    const curTh = Math.acos(Math.min(1, p.y)) * 180 / Math.PI, curPh = (Math.atan2(p.x, -p.z) * 180 / Math.PI + 360) % 360;
    let d = ((s[1] - curPh + 540) % 360) - 180; const steps = Math.max(1, Math.ceil(Math.abs(d) / 25));
    walker.path = [];
    for (let i = 1; i <= steps; i++) { const k = i / steps; walker.path.push(surf(Math.max(15, curTh + (s[0] - curTh) * k), curPh + d * k)); }
  } else {
    if (stepOnSphere(critter.root, walker.path[0], 1.3, dt)) { walker.path.shift(); if (!walker.path.length) walker.wait = 2.5 + Math.random() * 4; }
    else moving = true;
    // keep feet on the ground as the up direction changes
    const up = critter.root.position.clone().normalize(); const cur = new T.Vector3(0, 1, 0).applyQuaternion(critter.root.quaternion);
    critter.root.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(cur, up));
  }
  critter.update(t, dt, moving);
}

/* ---------- Bugs ---------- */
const butterflies = [], fireflies = [];
for (let i = 0; i < 6; i++) {
  const g = new T.Group(), c = ['#ffb59e', '#c9a0ff', '#fff0a6', '#9fd6ea', '#ff9bb3', '#ffffff'][i];
  const wingGeo = new T.CircleGeometry(.22, 16); wingGeo.scale(1, 1.3, 1);
  const wings = [];
  for (const sx of [-1, 1]) { const piv = new T.Group(); const w = new T.Mesh(wingGeo, new T.MeshToonMaterial({color:c, gradientMap:ramp, side:T.DoubleSide})); w.position.x = sx * .2; piv.add(w); g.add(piv); wings.push(piv); }
  const bod = mk(new T.CapsuleGeometry(.04, .2, 4, 8), '#5b4660', {line:false}); bod.rotation.x = Math.PI / 2; g.add(bod);
  g.userData = {wings, home:[12 + Math.random() * 28, Math.random() * 360], ph:Math.random() * 10, flee:0, name:['Peach wing', 'Lilac sail', 'Butter dot', 'Sky flutter', 'Rose flicker', 'Paper ghost'][i]};
  g.traverse(o => { o.userData.bug = g; }); world.add(g); butterflies.push(g);
}
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,220,1)'); r.addColorStop(.3, 'rgba(255,240,150,.7)'); r.addColorStop(1, 'rgba(255,240,150,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
for (let i = 0; i < 40; i++) { const s = new T.Sprite(new T.SpriteMaterial({map:glowTex, transparent:true, depthWrite:false, blending:T.AdditiveBlending})); s.scale.setScalar(.45); s.userData = {th:8 + Math.random() * 30, ph:Math.random() * 360, h:.5 + Math.random() * 1.6, sp:.2 + Math.random() * .5, o:Math.random() * 10}; world.add(s); fireflies.push(s); }

/* ---------- Sky: real sun and moon for your place and time ---------- */
const skyU = {top:{value:new T.Color()}, bottom:{value:new T.Color()}, glowC:{value:new T.Color()}, sunDir:{value:new T.Vector3()}};
const sky = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({side:T.BackSide, depthWrite:false, uniforms:skyU,
  vertexShader:'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader:'uniform vec3 top, bottom, glowC, sunDir; varying vec3 vP; void main(){ float h = clamp(vP.y * .5 + .5, 0., 1.); vec3 c = mix(bottom, top, pow(h, 1.6)); float g = pow(max(dot(vP, sunDir), 0.), 8.); gl_FragColor = vec4(c + glowC * g * .45, 1.); }'}));
scene.add(sky);
const stars = (() => { const g = new T.BufferGeometry(), p = []; for (let i = 0; i < 700; i++) { const v = new T.Vector3(Math.random() * 2 - 1, Math.random() * 1.1 - .1, Math.random() * 2 - 1).normalize().multiplyScalar(360); p.push(v.x, v.y, v.z); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return new T.Points(g, new T.PointsMaterial({color:'#fffbe8', size:2.2, sizeAttenuation:false, transparent:true, opacity:0, depthWrite:false})); })();
scene.add(stars);
function discSprite(draw, size) { const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d')); const s = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c), transparent:true, depthWrite:false, fog:false})); s.scale.setScalar(size); scene.add(s); return s; }
const sunDisc = discSprite(x => { const r = x.createRadialGradient(128, 128, 30, 128, 128, 128); r.addColorStop(0, '#fff7d6'); r.addColorStop(.42, '#ffe08a'); r.addColorStop(.48, 'rgba(255,214,120,.5)'); r.addColorStop(1, 'rgba(255,214,120,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256); }, 70);
let moonDisc = null, moonPhaseDrawn = -1;
function drawMoon(phaseDeg) { // phase: 0 new, 90 first quarter, 180 full, 270 last quarter
  if (moonDisc && Math.abs(phaseDeg - moonPhaseDrawn) < 2) return; moonPhaseDrawn = phaseDeg;
  if (moonDisc) scene.remove(moonDisc);
  moonDisc = discSprite(x => {
    const r = x.createRadialGradient(128, 128, 50, 128, 128, 128); r.addColorStop(0, 'rgba(230,235,255,.35)'); r.addColorStop(1, 'rgba(230,235,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#5a5b85'; x.beginPath(); x.arc(128, 128, 56, 0, Math.PI * 2); x.fill();
    const k = Math.cos(phaseDeg * Math.PI / 180), waxing = phaseDeg < 180;
    x.fillStyle = '#fbf6e6'; x.beginPath();
    x.arc(128, 128, 56, -Math.PI / 2, Math.PI / 2, !waxing);
    x.ellipse(128, 128, Math.abs(k) * 56, 56, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === waxing ? !waxing : waxing);
    x.fill();
  }, 42);
}
const lerpC = (a, b, k) => new T.Color(a).lerp(new T.Color(b), Math.min(1, Math.max(0, k)));
function horizonDir(alt, az, dist) { const a = alt * Math.PI / 180, z = az * Math.PI / 180; return new T.Vector3(Math.sin(z) * Math.cos(a), Math.sin(a), -Math.cos(z) * Math.cos(a)).multiplyScalar(dist); }
let night = 0;
function phaseName(p) { return p < 10 || p > 350 ? 'new moon' : p < 80 ? 'waxing crescent' : p < 100 ? 'first quarter moon' : p < 170 ? 'waxing gibbous' : p < 190 ? 'full moon' : p < 260 ? 'waning gibbous' : p < 280 ? 'last quarter moon' : 'waning crescent'; }
function updateSky(date) {
  const sEq = AE.Equator('Sun', date, observer, true, true), sH = AE.Horizon(date, observer, sEq.ra, sEq.dec, 'normal');
  const mEq = AE.Equator('Moon', date, observer, true, true), mH = AE.Horizon(date, observer, mEq.ra, mEq.dec, 'normal');
  const phase = AE.MoonPhase(date);
  const sAlt = sH.altitude;
  const day = Math.min(1, Math.max(0, (sAlt + 4) / 14)), dusk = Math.max(0, 1 - Math.abs(sAlt - 1) / 9);
  night = 1 - Math.min(1, Math.max(0, (sAlt + 10) / 12));
  const top = lerpC('#1f2456', '#8fc8ff', day).lerp(new T.Color('#7a6fc0'), dusk * .5);
  const bottom = lerpC('#403e78', '#fde7f0', day).lerp(new T.Color('#ffb3a0'), dusk * .85);
  skyU.top.value.copy(top); skyU.bottom.value.copy(bottom);
  const sd = horizonDir(sAlt, sH.azimuth, 1); skyU.sunDir.value.copy(sd); skyU.glowC.value.copy(lerpC('#000000', '#ffd2a8', Math.max(dusk, day * .4)));
  sunDisc.position.copy(horizonDir(sAlt, sH.azimuth, 300)); sunDisc.visible = sAlt > -6;
  drawMoon(phase); moonDisc.position.copy(horizonDir(mH.altitude, mH.azimuth, 300)); moonDisc.visible = mH.altitude > -4;
  stars.material.opacity = night * .95;
  // the key light follows the sun by day and the moon by night
  const useMoon = sAlt < -2 && mH.altitude > 0;
  const keyDir = useMoon ? horizonDir(Math.max(mH.altitude, 12), mH.azimuth, 1) : horizonDir(Math.max(sAlt, 8), sH.azimuth, 1);
  sunLight.position.copy(keyDir.clone().multiplyScalar(40).add(new T.Vector3(0, PR, 0))); sunLight.target.position.set(0, PR, 0);
  const illum = useMoon ? .25 + .35 * (1 - Math.abs(phase - 180) / 180) : 0;
  sunLight.intensity = useMoon ? illum : .18 + .5 * day;
  sunLight.color.copy(useMoon ? new T.Color('#b9c6ff') : lerpC('#ffb38a', '#fff6e8', day));
  hemi.intensity = .26 + .2 * day; hemi.color.copy(lerpC('#6f78c8', '#ffffff', day)); hemi.groundColor.copy(lerpC('#2c2650', '#8a7aa8', day));
  scene.fog = null;
  SUN_DIR.copy(keyDir.clone().normalize()); FUR_LIGHT.value.copy(sunLight.color).multiplyScalar(sunLight.intensity); FUR_AMB.value.copy(hemi.color).multiplyScalar(hemi.intensity * .9);
  for (const m of nightGlow) m.emissiveIntensity = night * 1.1;
  cottage.userData.lamp.intensity = night * 1.4;
  OUTLINE.color.copy(lerpC('#5b4660', '#2a2440', night));
  document.body.style.background = top.getStyle();
  // words
  const time = date.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'});
  $('clock').textContent = date.toLocaleDateString([], {weekday:'short'}) + ' · ' + time;
  $('sky-line').textContent = `${sAlt > 0 ? 'Sun up' : sAlt > -6 ? 'Twilight' : 'Night'} · ${phaseName(phase)}`;
  $('hour').setAttribute('aria-valuetext', time);
}

/* ---------- Time: now, or scrub through the day ---------- */
let followNow = true, scrubHour = 0;
const hourOf = d => d.getHours() + d.getMinutes() / 60;
function skyDate() { if (followNow) return new Date(); const d = new Date(); d.setHours(0, 0, 0, 0); return new Date(d.getTime() + scrubHour * 3600e3); }
$('hour').value = hourOf(new Date());
$('hour').addEventListener('input', e => { followNow = false; scrubHour = +e.target.value; $('now').setAttribute('aria-pressed', 'false'); });
$('now').addEventListener('click', () => { followNow = true; $('now').setAttribute('aria-pressed', 'true'); $('hour').value = hourOf(new Date()); });
document.querySelectorAll('[data-fam]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('[data-fam]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  critterFam = b.dataset.fam; setCreature(critterFam); say(`Showing the ${b.textContent.toLowerCase()} creature.`);
}));

/* ---------- Camera: orbit the cottage, zoom from doorstep to whole planet ---------- */
const cam = {az:-.25, el:.42, dist:15, tAz:-.25, tEl:.42, tDist:15};
function fitDist() { return camera.aspect < .8 ? 24 : 17.5; }
const HOME_FOCUS = new T.Vector3(0, PR + 1.2, 0), FOCUS = HOME_FOCUS.clone(); let follow = false;
function updateCamera(dt) {
  const k = reduce ? 1 : Math.min(1, dt * 5);
  const want = follow ? critter.root.localToWorld(new T.Vector3(0, .8, 0)) : HOME_FOCUS; FOCUS.lerp(want, k * .6);
  cam.az += (cam.tAz - cam.az) * k; cam.el += (cam.tEl - cam.el) * k; cam.dist += (cam.tDist - cam.dist) * k;
  const look = FOCUS.clone().lerp(new T.Vector3(0, 0, 0), Math.min(1, Math.max(0, (cam.dist - 22) / 30)));
  camera.position.set(Math.sin(cam.az) * Math.cos(cam.el) * cam.dist, Math.sin(cam.el) * cam.dist, Math.cos(cam.az) * Math.cos(cam.el) * cam.dist).add(look);
  camera.lookAt(look);
}
let down = null;
const pointers = new Map();
canvas.addEventListener('pointerdown', e => { pointers.set(e.pointerId, {x:e.clientX, y:e.clientY}); canvas.setPointerCapture(e.pointerId); down = {x:e.clientX, y:e.clientY, moved:0, pinch:pointers.size === 2 ? dist2() : 0}; });
canvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return; const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
  if (!down) return;
  if (pointers.size === 2) { const d = dist2(); if (down.pinch) { cam.tDist = Math.min(60, Math.max(7, cam.tDist * down.pinch / d)); } down.pinch = d; down.moved += 20; return; }
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y; down.moved += Math.abs(dx) + Math.abs(dy);
  cam.tAz -= dx * .006; cam.tEl = Math.min(1.35, Math.max(.12, cam.tEl + dy * .004));
});
function dist2() { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }
canvas.addEventListener('pointerup', e => {
  pointers.delete(e.pointerId); if (!down) return; const tap = down.moved < 8; if (!tap && follow && down.moved > 160) { follow = false; cam.tDist = fitDist(); } if (pointers.size === 0) down = null; if (!tap) return; tapAt(e.clientX, e.clientY);
});
canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); down = null; });
canvas.addEventListener('wheel', e => { e.preventDefault(); cam.tDist = Math.min(60, Math.max(7, cam.tDist * (1 + Math.sign(e.deltaY) * .1))); }, {passive:false});
addEventListener('keydown', e => {
  if (e.target.closest('input,button')) return;
  if (e.key === 'ArrowLeft') cam.tAz += .2; if (e.key === 'ArrowRight') cam.tAz -= .2;
  if (e.key === 'ArrowUp') cam.tEl = Math.min(1.35, cam.tEl + .1); if (e.key === 'ArrowDown') cam.tEl = Math.max(.12, cam.tEl - .1);
  if (e.key === '+' || e.key === '=') cam.tDist = Math.max(7, cam.tDist * .9); if (e.key === '-') cam.tDist = Math.min(60, cam.tDist * 1.1);
});

/* ---------- Taps ---------- */
const ray = new T.Raycaster(), fallen = [];
let bubbleT = 0, toastT = 0;
function toast(t) { $('toast').textContent = t; $('toast').hidden = false; toastT = 3; say(t); }
function tapAt(x, y) {
  ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), camera);
  const targets = [critter.root, ...trees, ...butterflies];
  const hit = ray.intersectObjects(targets, true).find(h => !h.object.userData.isOutline);
  if (!hit) return;
  let o = hit.object; while (o && !trees.includes(o) && !butterflies.includes(o) && o !== critter.root) o = o.parent;
  if (o === critter.root) {
    critter.hop(); if (!follow) { follow = true; cam.tDist = 7; cam.tEl = .32; } const q = bond.quirks[Math.floor(Math.random() * bond.quirks.length)].text;
    $('bubble').textContent = critterFam === 'bond' ? q : 'Hi!'; $('bubble').hidden = false; bubbleT = 3.4; say($('bubble').textContent);
  } else if (trees.includes(o)) {
    o.userData.shake = 1;
    if (o.userData.kind === 'apple' || o.userData.kind === 'blossom') {
      const f = mk(S(.14, 10, 8), o.userData.kind === 'apple' ? '#ff7d7d' : '#ffd1e0'); const p = o.localToWorld(new T.Vector3(.5, 2.1, .4)); world.worldToLocal(p);
      f.position.copy(p); world.add(f); fallen.push({m:f, v:0, rest:p.length() > PR ? PR + .12 : PR + .12});
      toast(o.userData.kind === 'apple' ? 'An apple dropped!' : 'A blossom drifted down.');
    } else toast('The leaves rustled.');
  } else if (butterflies.includes(o)) {
    o.userData.flee = 2.2; toast(`Field journal: ${o.userData.name} butterfly, noted. It fluttered off.`);
  }
}

/* ---------- Loop ---------- */
const clock = new T.Clock(); let t = 0, skyTimer = 0;
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); cam.tDist = Math.max(cam.tDist, fitDist()); }
addEventListener('resize', resize);
function tick() {
  const dt = Math.min(clock.getDelta(), .05); t += reduce ? 0 : dt;
  skyTimer -= dt; if (skyTimer <= 0) { updateSky(skyDate()); skyTimer = followNow ? 5 : 0; if (followNow) $('hour').value = hourOf(new Date()); }
  grassUniform.value = t;
  walkTick(t, reduce ? 0 : dt);
  for (const tr of trees) { const s = tr.userData; if (s.shake > 0) { s.shake = Math.max(0, s.shake - dt * 1.5); s.crown.rotation.z = Math.sin(s.shake * 30) * .08 * s.shake; } else s.crown.rotation.z = Math.sin(t * .8 + tr.position.x) * .015; }
  for (const f of fallen) { const r = f.m.position.length(); if (r > f.rest) { f.v += 9 * dt; f.m.position.setLength(Math.max(f.rest, r - f.v * dt)); } }
  for (const p of smoke) { p.userData.t = (p.userData.t + dt * .12) % 1; const k = p.userData.t; p.position.copy(cottage.userData.chimneyTop).add(new T.Vector3(Math.sin(k * 6 + t * .3) * .25 + k * .6, k * 2.4, 0)); p.scale.setScalar(.4 + k * 1.3); p.material.opacity = (1 - k) * .75; }
  const dayish = 1 - night;
  butterflies.forEach((b, i) => { const u = b.userData; b.visible = dayish > .3;
    if (u.flee > 0) { u.flee -= dt; u.home[0] += dt * 6; }
    const th = u.home[0] + Math.sin(t * .5 + u.ph) * 4, ph = u.home[1] + t * 12 + Math.sin(t * .7 + u.ph) * 20;
    const p = surf(th, ph, 1.2 + Math.sin(t * 2 + u.ph) * .4 + (u.flee > 0 ? (2.2 - u.flee) * 2 : 0)); b.position.copy(p);
    b.quaternion.setFromUnitVectors(UP, p.clone().normalize()); b.rotateY(-ph * Math.PI / 180);
    u.wings[0].rotation.y = Math.sin(t * 14 + i) * .9; u.wings[1].rotation.y = -Math.sin(t * 14 + i) * .9;
    if (u.flee <= 0 && u.home[0] > 40) u.home[0] = 12 + Math.random() * 20; });
  fireflies.forEach(f => { const u = f.userData; f.visible = night > .3; const p = surf(u.th + Math.sin(t * u.sp + u.o) * 3, u.ph + t * u.sp * 8, u.h + Math.sin(t * u.sp * 2 + u.o) * .3); f.position.copy(p); f.material.opacity = night * (.35 + .65 * Math.abs(Math.sin(t * 1.3 + u.o))); });
  if (bubbleT > 0) { bubbleT -= dt; const h = critter.root.localToWorld(new T.Vector3(0, 1.9, 0)).project(camera); Object.assign($('bubble').style, {left:(h.x * .5 + .5) * innerWidth + 'px', top:(-h.y * .5 + .5) * innerHeight + 'px'}); if (bubbleT <= 0) $('bubble').hidden = true; }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').hidden = true; }
  updateCamera(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
setCreature('bond'); resize(); cam.dist = cam.tDist = fitDist(); tick();
window.__world = {faceCamera:() => { walker.wait = 1e9; walker.path = []; const p = critter.root.position.clone(), up = p.clone().normalize(); const to = world.worldToLocal(camera.position.clone()).sub(p); to.sub(up.clone().multiplyScalar(to.dot(up))).normalize(); critter.root.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(new T.Vector3(), to.negate(), up)); },follow:on => { follow = on; if (on) { cam.tDist = 6; cam.tEl = .3; } },setHour:h => { followNow = false; scrubHour = h; skyTimer = 0; }, cam, bond, bondFamily, tapCreature:() => { critter.hop(); }};
})();
