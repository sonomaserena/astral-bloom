/* Astral Bloom — the little world.
   A tiny round planet with a cottage, a garden and a fuzzy creature, lit by the real sun and moon.
   You walk it, step inside, and find both people's charts furnishing twelve house nooks on two floors.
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
const FC = window.Folkcraft;
// Celestial Folkcraft shadows are soft lavender pools, never black cut-outs: a shadow keeps
// part of the key light, so the cool hemisphere fill colours it. Patched once, before any
// material compiles; affects every lit built-in material the same way.
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace(
  '? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
  '? mix( 0.46, 1.0, getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) ) : 1.0;');

/* ---------- Storybook materials: soft painted steps of light, warm outlines ---------- */
// Gently stepped ramp with filtered edges: storybook bands without hard toon cut lines.
const ramp = (() => { const d = new Uint8Array([150,150,150,255,170,170,170,255,200,200,200,255,226,226,226,255,244,244,244,255,255,255,255,255]); const t = new T.DataTexture(d, 6, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
// Shared live uniforms for the Folkcraft surfaces (rim light, time, night) — updated by the sky.
const FOLK = {uRim:{value:new T.Color('#ffe9c8')}, uRimK:{value:.22}, uTime:{value:0}, uNight:{value:0}, uBloom:{value:1}};
// Foliage shading: keep the crown's soft volume normal on both leaf faces, add a gentle rim.
function folkFoliage(mat){
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uRim:FOLK.uRim,uRimK:FOLK.uRimK});
    sh.fragmentShader='uniform vec3 uRim; uniform float uRimK;\n'+sh.fragmentShader
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal = normalize( vNormal ); geometryNormal = normal;')
      .replace('#include <output_fragment>','outgoingLight += uRim * uRimK * pow( 1.0 - clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ), 2.5 ) * diffuseColor.rgb;\n#include <output_fragment>');};
  mat.customProgramCacheKey=()=>'folk-foliage';return mat;
}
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
// Small original procedural surface swatches. Neutral modulation preserves the palette;
// no image files, reference pixels, external fetches or new dependencies.
const folkTextures={},folkMaterialCache=new WeakMap();
function folkMaterial(base,kind){
  let variants=folkMaterialCache.get(base);if(!variants){variants={};folkMaterialCache.set(base,variants);}
  if(variants[kind])return variants[kind];
  if(!folkTextures[kind])folkTextures[kind]={wood:FC.tex.woodGrain,felt:FC.tex.felt,bark:FC.tex.bark,stone:FC.tex.stone,plaster:FC.tex.plaster,weave:FC.tex.weave}[kind]();
  const m=base.clone();m.map=folkTextures[kind];variants[kind]=m;return m;
}
const folk=(color,kind,o={})=>folkMaterial(toon(color,o),kind);

/* ---------- Light ---------- */
const hemi = new T.HemisphereLight(0xffffff, 0x8a7aa8, .55); scene.add(hemi);
const globeFill=new T.AmbientLight(0xc9c4e6,.12);scene.add(globeFill);
const sunLight = new T.DirectionalLight(0xffffff, .9); sunLight.castShadow = true; sunLight.shadow.mapSize.set(2048, 2048);
Object.assign(sunLight.shadow.camera, {left:-9, right:9, top:9, bottom:-9, near:1, far:80}); sunLight.shadow.bias = -.0008; sunLight.shadow.normalBias = .045;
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
let groundMesh;
{ // felted meadow ground: painted patches baked into vertices, fibre texture mapped triplanar
  // (no UV pinch at the cottage pole). The patch value is stored so seasons repaint it.
  const g = new T.SphereGeometry(PR, 128, 96), c = [], patch = [];
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = FC.fbm3(x * .16 + 3, y * .16, z * .16 - 2, 3), m = FC.fbm3(x * .55, y * .55 + 9, z * .55, 2);
    patch.push(n, m); c.push(1, 1, 1);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.userData.patch = patch;
  const mat = new T.MeshToonMaterial({vertexColors:true, gradientMap:ramp});
  const meadowTex = FC.tex.meadow();
  mat.onBeforeCompile = sh => { sh.uniforms.uMeadow = {value:meadowTex};
    sh.vertexShader = 'varying vec3 vPlanet;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlanet = position;');
    sh.fragmentShader = 'uniform sampler2D uMeadow; varying vec3 vPlanet;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\nvec3 tw = pow(abs(normalize(vPlanet)), vec3(4.)); tw /= tw.x + tw.y + tw.z; vec3 q = vPlanet * .55;\n' +
      'float fib = texture2D(uMeadow, q.yz).g * tw.x + texture2D(uMeadow, q.zx).g * tw.y + texture2D(uMeadow, q.xy).g * tw.z;\n' +
      'vec3 q2 = vPlanet * .13; float big = texture2D(uMeadow, q2.yz + .3).r * tw.x + texture2D(uMeadow, q2.zx + .3).r * tw.y + texture2D(uMeadow, q2.xy + .3).r * tw.z;\n' +
      'diffuseColor.rgb *= (.84 + .24 * fib) * (.97 + .06 * big);'); };
  mat.customProgramCacheKey = () => 'folk-ground';
  groundMesh = new T.Mesh(g, mat); groundMesh.receiveShadow = true; world.add(groundMesh);
}
// Deterministic equal-area globe sampling: no polar cap or latitude seam.
function landscapeRandom(seed) {
  return () => { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; };
}
function globePoint(i,n) { return surf(Math.acos(1-2*(i+.5)/n)*180/Math.PI,i*137.507764); }
function region(p) { return Math.sin(p.x*.37+p.z*.24)+.75*Math.cos(p.y*.42-p.z*.28)+.45*Math.sin(p.z*.68+p.y*.17); }
function arcPoint(a,b,u) {
  const p=a.clone().normalize(),q=b.clone().normalize(),angle=p.angleTo(q);
  if(angle<1e-6)return p.multiplyScalar(PR);
  return p.multiplyScalar(Math.sin((1-u)*angle)/Math.sin(angle)).addScaledVector(q,Math.sin(u*angle)/Math.sin(angle)).setLength(PR);
}

/* ---------- The cottage ---------- */
const cottage = new T.Group();
const nightGlow = [];
{
  // Plaster wall with set stones, on a rounded stone footing.
  const wall = mk(new T.CylinderGeometry(2.3, 2.45, 2.4, 48), '#fff0dc'); wall.position.y = 1.2; wall.material = folk('#fff0dc', 'plaster'); wall.material.map = wall.material.map.clone(); wall.material.map.repeat.set(3, 1); wall.material.map.needsUpdate = true; cottage.add(wall);
  { const footing = new T.InstancedMesh(FC.mossStone(5), folk('#e6dbe2', 'stone', {vertexColors:true}), 30), d = new T.Object3D(), r = FC.rng(12);
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .32) { d.scale.setScalar(0); } else { d.position.set(Math.sin(a) * 2.47, .06, Math.cos(a) * 2.47); d.rotation.set(0, a + r(), 0); d.scale.set(.62 + r() * .2, .5 + r() * .25, .45); } d.updateMatrix(); footing.setMatrixAt(i, d.matrix); }
    footing.receiveShadow = true; cottage.add(footing); }
  // Painted cone roof (same volume as before) with a softly flared eave and scalloped shingle rows.
  const prof = []; for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push(new T.Vector2(Math.max(.01, 3.05 * (1 - t) + (t < .14 ? .16 * Math.pow(1 - t / .14, 2) : 0) - .05 * Math.sin(t * Math.PI)), -1.25 + t * 2.5 + (t < .1 ? -.06 * (1 - t / .1) : 0))); }
  const roofGeo = new T.LatheGeometry(prof, 48); roofGeo.computeVertexNormals();
  const shTex = FC.tex.shingles().clone(); shTex.repeat.set(11, 3.4); shTex.needsUpdate = true;
  const roof = mk(roofGeo, '#d98b9c'); roof.material = new T.MeshToonMaterial({color:'#d9808f', gradientMap:ramp, map:shTex}); roof.position.y = 3.6; cottage.add(roof);
  const lip = mk(new T.TorusGeometry(2.96, .15, 10, 56), '#d77d93'); lip.rotation.x = Math.PI / 2; lip.position.y = 2.38; lip.material = folk('#d77d93', 'felt'); cottage.add(lip);
  const tip = mk(S(.2, 16, 12), '#f2c66a'); tip.position.y = 4.92; cottage.add(tip);
  const finial = mk(new T.ConeGeometry(.09, .32, 10), '#c99a52', {line:false}); finial.position.y = 5.18; cottage.add(finial);
  const chimney = mk(new T.CylinderGeometry(.3, .34, 1.3, 14), '#c9a291'); chimney.position.set(1.1, 4.2, -.6); chimney.material = folk('#cdb2a6', 'stone'); cottage.add(chimney);
  const pot = mk(new T.CylinderGeometry(.36, .32, .14, 14), '#b88e80'); pot.position.set(1.1, 4.88, -.6); pot.material = folk('#b88e80', 'stone'); cottage.add(pot);
  // Arched door in painted planks, framed by a ring of rounded stones; no footprint change.
  const arch = new T.Shape(); arch.moveTo(-.6, 0); arch.lineTo(-.6, 1.1); arch.absarc(0, 1.1, .6, Math.PI, 0, true); arch.lineTo(.6, 0); arch.lineTo(-.6, 0);
  const door = mk(new T.ExtrudeGeometry(arch, {depth:.14, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, bevelSegments:2, curveSegments:20}), '#b98bd9'); door.position.set(0, .16, 2.3);door.material=folk('#a98ad0','wood'); cottage.add(door);
  for (const x of [-.3, 0, .3]) { const plank = mk(new T.BoxGeometry(.03, 1.45, .02), '#8f6fb8', {line:false}); plank.position.set(x, .86, 2.48); cottage.add(plank); }
  for (const y of [.5, 1.2]) { const band = mk(new T.BoxGeometry(1.08, .07, .03), '#c99a52', {line:false}); band.position.set(0, y, 2.49); cottage.add(band); }
  const knob = mk(new T.TorusGeometry(.07, .018, 6, 14), '#e8c070', {line:false}); knob.position.set(.38, .85, 2.51); cottage.add(knob);
  { const ring = new T.InstancedMesh(FC.mossStone(9), folk('#f4eef2', 'stone', {vertexColors:true}), 13), d = new T.Object3D();
    for (let i = 0; i < 13; i++) { const a = Math.PI * (i / 8); if (i < 9) d.position.set(Math.cos(a) * .8, 1.26 + Math.sin(a) * .8, 2.36); else d.position.set((i % 2 ? -1 : 1) * .8, .36 + Math.floor((i - 9) / 2) * .4, 2.36); d.rotation.set(Math.PI / 2, 0, i < 9 ? a : 0); d.scale.set(.3, .34, .26); d.updateMatrix(); ring.setMatrixAt(i, d.matrix); }
    cottage.add(ring); }
  const step = mk(new T.CylinderGeometry(.9, 1, .16, 24), '#e2c7a2'); step.position.set(0, .08, 2.75); step.material = folk('#d8cbd0', 'stone'); cottage.add(step);
  const mat = mk(new T.CylinderGeometry(.46, .46, .03, 20), '#c48a6c', {line:false}); mat.scale.z = .62; mat.position.set(0, .18, 2.82); mat.material = folk('#c47f6a', 'weave'); cottage.add(mat);
  // Round windows with crossed wooden mullions; warm light at night.
  for (const a of [-50, 50, 140, 220]) {
    const r = a * Math.PI / 180, x = Math.sin(r) * 2.34, z = Math.cos(r) * 2.34;
    const frame = mk(new T.TorusGeometry(.42, .08, 8, 24), '#ffffff'); frame.position.set(x, 1.55, z); frame.lookAt(x * 2, 1.55, z * 2); frame.material = folk('#f6e6d3', 'wood'); cottage.add(frame);
    const glass = new T.Mesh(new T.CircleGeometry(.4, 24), new T.MeshToonMaterial({color:'#a9c4e0', gradientMap:ramp, emissive:'#ffc66e', emissiveIntensity:0}));
    glass.position.set(x * 1.005, 1.55, z * 1.005); glass.lookAt(x * 2, 1.55, z * 2); cottage.add(glass); nightGlow.push(glass.material);
    const mull = new T.Group(); mull.position.set(x * 1.012, 1.55, z * 1.012); mull.lookAt(x * 2, 1.55, z * 2); for (const rz of [0, Math.PI / 2]) { const bar = mk(new T.BoxGeometry(.05, .8, .03), '#d9c3a8', {line:false, cast:false}); bar.rotation.z = rz; mull.add(bar); } cottage.add(mull);
    const shutters=new T.Group();shutters.position.set(x,1.55,z);shutters.lookAt(x*2,1.55,z*2);for(const side of [-1,1]){const board=mk(new T.BoxGeometry(.23,.73,.09),'#b49abf',{line:false});board.material=folk('#a990bf','wood');board.position.set(side*.59,0,.02);shutters.add(board);for(const y of [-.22,.22]){const rail=mk(new T.BoxGeometry(.24,.055,.035),'#8d709d',{line:false,cast:false});rail.position.set(side*.59,y,.078);shutters.add(rail);}}cottage.add(shutters);
    const box = mk(new T.BoxGeometry(.9, .22, .3), '#c99c86'); box.material = folk('#b98d72', 'wood'); box.position.set(x * 1.06, 1.05, z * 1.06); box.lookAt(x * 2, 1.05, z * 2); cottage.add(box);
    const bloom = FC.flowerHead(6, .11, .07, .3, 7 + a);
    for (let k = -2; k <= 2; k++) { const f = new T.Mesh(bloom, toon(['#f3a3be', '#fff3c4', '#c4a6ee', '#ffffff', '#f3a3be'][k + 2])); f.position.copy(box.position).add(new T.Vector3(Math.cos(r) * k * .17, .17 + (k % 2) * .03, -Math.sin(r) * k * .17)); f.rotation.set((k % 2) * .3, k, 0); cottage.add(f);
      const leaf = new T.Mesh(FC.LEAF, toon('#7ea862', {side:T.DoubleSide})); leaf.scale.setScalar(.2); leaf.position.copy(f.position).add(new T.Vector3(0, -.08, 0)); leaf.rotation.set(-.9, k * 1.3, 0); cottage.add(leaf); }
  }
  // Climbing vine with felt leaves and small white flowers, beside the door.
  { const pts = [], r = FC.rng(33); for (let i = 0; i <= 9; i++) { const y = .2 + i * .27, a = .58 - i * .035 + Math.sin(i * 1.3) * .05; pts.push(new T.Vector3(Math.sin(a) * 2.37, y, Math.cos(a) * 2.37)); }
    const vine = new T.Mesh(FC.sweep(pts, [.035, .03, .02], 5), toon('#7a6a4e')); cottage.add(vine);
    const leafMat = folkFoliage(new T.MeshToonMaterial({color:'#86aa66', gradientMap:ramp, side:T.DoubleSide, map:FC.tex.feltLeaf()}));
    const flowerMat = toon('#fff8ee'), bloom = FC.flowerHead(5, .09, .06, .25, 5);
    for (let i = 0; i < 26; i++) { const k = i / 26 * 9, p = pts[Math.floor(k)].clone().lerp(pts[Math.min(9, Math.floor(k) + 1)], k % 1), out = p.clone().setY(0).normalize();
      const l = new T.Mesh(FC.LEAF, leafMat); l.position.copy(p).addScaledVector(out, .05).add(new T.Vector3((r() - .5) * .18, (r() - .5) * .1, 0)); l.scale.setScalar(.18 + r() * .08); l.lookAt(l.position.clone().add(out)); l.rotateZ((r() - .5) * 2.6); cottage.add(l);
      if (i % 4 === 1) { const f = new T.Mesh(bloom, flowerMat); f.position.copy(l.position).addScaledVector(out, .05); f.lookAt(f.position.clone().add(out)); f.rotateX(Math.PI / 2); cottage.add(f); } } }
  // Ceramic pots of lavender by the doorstep.
  for (const [x, z, s] of [[-1.05, 2.72, 1], [-1.4, 2.35, .8]]) { const pp = mk(new T.CylinderGeometry(.2 * s, .15 * s, .3 * s, 14), '#8f85c6'); pp.position.set(x, .15 * s, z); pp.material = toon('#8b82c4'); cottage.add(pp);
    const sp = FC.spike(), g = new T.Group(); for (let k = 0; k < 5; k++) { const a = k * 1.25; const pe = new T.Mesh(sp.petal, toon('#a98ee0')), re = new T.Mesh(sp.rest, toon('#ffffff', {vertexColors:true, side:T.DoubleSide})); for (const m of [pe, re]) { m.position.set(Math.cos(a) * .07 * s, 0, Math.sin(a) * .07 * s); m.scale.setScalar(.8 * s); m.rotation.y = a; g.add(m); } } g.position.set(x, .3 * s, z); cottage.add(g); }
  // A folk lantern on a curved bracket post by the door.
  const post = mk(new T.CylinderGeometry(.05, .07, 1.62, 8), '#6e5a86'); post.position.set(1.15, .81, 2.9); post.material = folk('#6f5a74', 'wood'); cottage.add(post);
  const arm = new T.Mesh(FC.sweep([new T.Vector3(1.15, 1.58, 2.9), new T.Vector3(1.15, 1.72, 3.02), new T.Vector3(1.15, 1.7, 3.16)], [.03, .025, .02], 5), toon('#5d4b63')); cottage.add(arm);
  const lampMat = new T.MeshToonMaterial({color:'#fff3c9', gradientMap:ramp, emissive:'#ffbf62', emissiveIntensity:0});
  const lamp = FC.lantern(toon('#5d4b63'), lampMat); lamp.position.set(1.15, 1.47, 3.16); lamp.scale.setScalar(1.05); cottage.add(lamp); nightGlow.push(lampMat);
  const lampHalo = new T.Sprite(new T.SpriteMaterial({map:FC.tex.glow(), color:'#ffc47a', transparent:true, depthWrite:false, blending:T.AdditiveBlending, opacity:0})); lampHalo.scale.setScalar(1.25); lampHalo.position.set(1.15, 1.47, 3.16); lampHalo.raycast = () => {}; cottage.add(lampHalo); cottage.userData.halo = lampHalo;
  const lampLight = new T.PointLight(0xffbd78, 0, 4.6, 2); lampLight.position.set(1.15, 1.45, 3.3); cottage.add(lampLight); cottage.userData.lamp = lampLight;
  cottage.userData.chimneyTop = new T.Vector3(1.1, 4.95, -.6);
}
place(cottage, 0, 0, 0, -.05);

/* ---------- Garden ---------- */
const trees = [], flowers = [];
// Original procedural forms; no concept artwork is a runtime asset.
// Shared Folkcraft tree materials: felt leaves (seasonal colour lives in vertex paint),
// grained bark, and per-species geometry variants shared between trees.
const FOLIAGE_MAT=folkFoliage(new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:T.DoubleSide,map:FC.tex.feltLeaf()}));
const BARK_MAT=new T.MeshToonMaterial({color:'#c79a74',gradientMap:ramp,map:(()=>{const t=FC.tex.bark().clone();t.repeat.set(2,1.4);t.needsUpdate=true;return t;})()});
const FRUIT_GEO=FC.APPLE.clone().scale(.17,.17,.17),STEM_GEO=FC.STEM_LEAF.clone().scale(.17,.17,.17),BLOSSOM_GEO=FC.BLOSSOM_CLUSTER.clone().scale(.24,.24,.24);
const DETAIL_MAT=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:T.DoubleSide});
const treeVariantOf=p=>Math.floor(FC.noise3(p.x*3.1+.5,p.y*3.1+.5,p.z*3.1+.5)*997)%4;
function makeTree(kind,low=false,cultivated=false,variant=0){
  const g=new T.Group(),v=FC.treeVariant(kind,variant,cultivated),h=v.height;
  const trunk=new T.Mesh(v.trunk,BARK_MAT);trunk.castShadow=trunk.receiveShadow=true;outline(trunk,.022);g.add(trunk);
  const crown=new T.Group();crown.position.y=h+.08;g.add(crown);
  const fol=new T.Mesh(v.foliage,FOLIAGE_MAT);fol.castShadow=fol.receiveShadow=true;fol.userData.treeRole='foliage';
  const shell=new T.Mesh(v.core,OUTLINE);shell.userData.isOutline=true;shell.scale.setScalar(1+.035/v.crownR);shell.position.y=0;fol.add(shell);crown.add(fol);
  // Fruit sits on the outer, lower face of the crown where it reads from walking distance.
  const ring=v.plan.slice(1),spot=i=>{const l=ring[i%ring.length],o=new T.Vector3(l[0],0,l[2]).normalize(),d=o.clone().setY(-.28+(i%3)*.17).normalize();return new T.Vector3(l[0],l[1],l[2]).add(new T.Vector3(d.x*l[3],d.y*l[3]*l[4],d.z*l[3]).multiplyScalar(.98));};
  if(cultivated)for(let i=0;i<6;i++){const f=new T.Mesh(FRUIT_GEO,toon('#c96872'));f.castShadow=true;f.position.copy(spot(i));f.rotation.set((i%2)*.3,i,(i%3-1)*.25);f.userData.treeRole='fruit';const stem=new T.Mesh(STEM_GEO,DETAIL_MAT);stem.userData.fruitDetail=true;f.add(stem);crown.add(f);}
  else if(kind==='apple'||kind==='blossom'){
    const m=FC.Merge(),n=kind==='apple'?6:9;for(let i=0;i<n;i++){const p=spot(i+(kind==='blossom'?2:0));if(kind==='blossom')p.y+=(i%3)*.22;m.add(kind==='apple'?FC.APPLE:FC.BLOSSOM_CLUSTER,new T.Matrix4().makeRotationY(i*1.7).scale(new T.Vector3(1,1,1).multiplyScalar(kind==='apple'?.15:.2)).setPosition(p));}
    const f=new T.Mesh(m.build(),toon(kind==='apple'?'#cf6a72':'#fff3f0'));f.castShadow=true;f.userData.treeRole=kind==='apple'?'fruit':'blossom';crown.add(f);
  }
  g.userData={crown,kind,shake:0,occlusion:0,variant:v,vi:variant%4};return g;
}
for (const [th, ph, k, s] of [[17, 58, 'blossom', 1.05], [21, 118, 'apple', 1], [24, 300, 'round', 1.15], [16, 250, 'lilac', .9], [31, 20, 'round', 1.2], [46, 222, 'apple', 1.1], [29, 150, 'blossom', .95], [40, 90, 'round', 1.3], [42, 270, 'lilac', 1.1]]) {
  const t = makeTree(k, false, false, (th + ph) % 4); t.scale.setScalar(s); place(t, th, ph, ph * 1.7); trees.push(t);
}
// pond with lily pads
const pond = new T.Group();
{ // Pond teal deepening toward the middle, with drifting soft ripple light and a few
  // night sparkles; no reflection pipeline, just the existing disc with a stylised shader.
  const wm = new T.MeshToonMaterial({color:'#86c0be', gradientMap:ramp});
  wm.onBeforeCompile = sh => { Object.assign(sh.uniforms, {uTime:FOLK.uTime, uNight:FOLK.uNight});
    sh.vertexShader = 'varying vec2 vPond;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPond = position.xy;');
    sh.fragmentShader = 'uniform float uTime, uNight; varying vec2 vPond;\n' + sh.fragmentShader.replace('#include <output_fragment>',
      'float rr = length(vPond) / 2.1; outgoingLight *= mix(1.08, .74, smoothstep(.15, 1., 1. - rr) * .6 + rr * rr * .0);\n' +
      'float rip = sin(length(vPond - vec2(.6, -.4)) * 13. - uTime * 1.3) * sin(vPond.x * 3.1 + uTime * .4) * sin(vPond.y * 2.7 - uTime * .33);\n' +
      'outgoingLight += vec3(.85, .95, 1.) * smoothstep(.55, .9, rip) * (.10 + .10 * uNight);\n' +
      'float tw = fract(sin(dot(floor(vPond * 9.), vec2(12.9898, 78.233))) * 43758.5453); outgoingLight += vec3(1., .95, .8) * step(.985, tw) * uNight * (.5 + .5 * sin(uTime * 2. + tw * 40.));\n' +
      'outgoingLight = mix(outgoingLight, outgoingLight * vec3(.75, .85, 1.25), uNight * .35);\n#include <output_fragment>'); };
  wm.customProgramCacheKey = () => 'folk-water';
  const water = new T.Mesh(new T.CircleGeometry(2.1, 48), wm); water.rotation.x = -Math.PI / 2; water.position.y = .03; water.receiveShadow = true; pond.add(water);
  const rim = mk(new T.TorusGeometry(2.1, .1, 8, 48), '#cfc3b8', {cast:false, line:false}); rim.rotation.x = Math.PI / 2; rim.position.y = -.02; pond.add(rim);
  // A ring of rounded mossy bank stones (the bank side under the dock stays open).
  const stones = new T.InstancedMesh(FC.mossStone(31), folk('#ddd2dc', 'stone', {vertexColors:true}), 34), d = new T.Object3D(), r = FC.rng(88);
  let sc = 0; for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + r() * .08; if (a < .9 && a > -.1) continue; d.position.set(Math.cos(a) * (2.18 + r() * .08), .02, Math.sin(a) * (2.18 + r() * .08)); d.rotation.set(0, r() * 6, 0); d.scale.set(.42 + r() * .22, .32 + r() * .2, .38 + r() * .18); d.updateMatrix(); stones.setMatrixAt(sc++, d.matrix); }
  stones.count = sc; stones.receiveShadow = true; pond.add(stones);
  // Notched lily pads with felt grain, more of them, and the pink lily that hides the frog.
  const padMat = folk('#86bf74', 'felt');
  for (const [x, z, r] of [[.6, .4, .32], [-.7, -.3, .26], [.1, -.9, .22], [-1.15, .55, .2], [-.25, .95, .18], [.95, -.55, .24], [-1.3, -.75, .17], [.25, -.25, .15]]) { const p = mk(new T.CylinderGeometry(r, r, .03, 18, 1, false, .3, 5.8), '#8cc97a', {cast:false, lw:.02}); p.material = padMat; p.position.set(x, .06, z); p.rotation.y = x * 4 + z * 3; pond.add(p); }
  const lilyGeo = FC.lilyFlower();
  const lily = new T.Mesh(lilyGeo, toon('#ffbfd6', {side:T.DoubleSide})); lily.position.set(.6, .09, .4); pond.add(lily);
  for (const [x, z] of [[-.7, -.3], [.95, -.55]]) { const l = new T.Mesh(lilyGeo, toon(x < 0 ? '#fff2f6' : '#ffbfd6', {side:T.DoubleSide})); l.scale.setScalar(.8); l.position.set(x + .05, .08, z); pond.add(l); }
  // Reeds and cattails at the far banks, away from the dock and its approach.
  const reeds = new T.InstancedMesh(FC.reed(), new T.MeshToonMaterial({vertexColors:true, gradientMap:ramp}), 16); let rc = 0;
  for (let i = 0; i < 16; i++) { const a = 1.5 + i * .27 + r() * .12; if (a > 5.3) break; d.position.set(Math.cos(a) * (2.05 + r() * .25), 0, Math.sin(a) * (2.05 + r() * .25)); d.rotation.set(0, r() * 6, 0); d.scale.setScalar(.75 + r() * .45); d.updateMatrix(); reeds.setMatrixAt(rc++, d.matrix); }
  reeds.count = rc; pond.add(reeds); pond.userData.reeds = reeds;
  pond.userData.ripples = [];
}
// The entire encounter uses this one surface frame, including dock collisions.
place(pond, 88, 180, 45, .01);

/* The dock runs from the cottage-side bank (positive x) to the lily pads.
   Its last planks slope down to the curved ground. All dock coordinates are local to the pond. */
const dock = new T.Group();
pond.add(dock);
const dockTop = x => .24 - Math.max(0, x - 2.05) * .51;
function dockPart(parent, geometry, color, x, y, z) {
  const part = mk(geometry, color, {line:false});
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}
for (let i = 0; i < 12; i++) {
  const x = .92 + i * .2;
  const plank = dockPart(dock, new T.BoxGeometry(.194, .10, 1.4),
    ['#bf9067', '#cf9f72', '#c89970'][i % 3], x, dockTop(x) - .05, .98);
  plank.material=folkMaterial(plank.material,'wood');if (x > 2.05) plank.rotation.z = -.47;
}
for (const x of [1.0, 2.0]) for (const z of [.40, 1.55]) {
  dockPart(dock, new T.CylinderGeometry(.085, .10, .72, 8), '#83604d', x, -.10, z);
}
// A low bench faces the water. The lantern sits on the upstream post.
dockPart(dock, new T.BoxGeometry(.41, .11, .96), '#876855', 1.49, .65, .78);
for (const z of [.46, 1.09]) dockPart(dock, new T.BoxGeometry(.20, .39, .10), '#77594a', 1.49, .43, z);
dockPart(dock, new T.CylinderGeometry(.06, .08, 1.63, 8), '#776055', 2.20, .95, .34);
dockPart(dock, new T.CylinderGeometry(.20, .17, .10, 8), '#5a4a58', 2.20, 1.77, .34);
const dockLamp = dockPart(dock, new T.CylinderGeometry(.14, .13, .35, 8), '#ffdf98', 2.20, 1.98, .34);
dockLamp.material = toon('#ffe3a4', {emissive:'#ffb85e', emissiveIntensity:0});
nightGlow.push(dockLamp.material);
const dockLight = new T.PointLight(0xffcc91, 0, 5, 1);
dockLamp.add(dockLight);
dockPart(dock, new T.ConeGeometry(.23, .19, 8), '#5a4a58', 2.20, 2.24, .34);
// Lantern frame: four slim posts, a ring handle and rope wraps on the dock posts.
for (const [dx, dz] of [[-.13, -.13], [.13, -.13], [-.13, .13], [.13, .13]]) dockPart(dock, new T.BoxGeometry(.03, .4, .03), '#5a4a58', 2.20 + dx, 1.98, .34 + dz);
{ const h = dockPart(dock, new T.TorusGeometry(.06, .014, 4, 10), '#5a4a58', 2.20, 2.38, .34); h.rotation.y = .6; }
for (const x of [1.0, 2.0]) for (const z of [.40, 1.55]) { const w = dockPart(dock, new T.TorusGeometry(.105, .025, 5, 14), '#d8c49a', x, .2, z); w.rotation.x = Math.PI / 2; }

const dockFrameInverse = pond.quaternion.clone().invert();
const dockLocal = new T.Vector3();
function projectOntoDock(v) {
  dockLocal.copy(v).setLength(PR).sub(pond.position).applyQuaternion(dockFrameInverse);
  // Only the open side of the bench is walkable.
  if (dockLocal.y < -1 || dockLocal.x < 1.07 || dockLocal.x > 3.22 || dockLocal.z < .83 || dockLocal.z > 1.66) return false;
  if (dockLocal.x < 1.84 && dockLocal.z < 1.30) return false;
  // Raise the walker along the planet radius so each step retains its heading.
  const surface = pond.position.length() + dockLocal.y;
  const deck = pond.position.length() + dockTop(dockLocal.x);
  v.setLength(PR * Math.max(1, deck / surface));
  return true;
}
function onPondOrDock(v) {
  dockLocal.copy(v).sub(pond.position).applyQuaternion(dockFrameInverse);
  return dockLocal.y > -1.2 && (dockLocal.x ** 2 + dockLocal.z ** 2 < 2.26 ** 2 ||
    (dockLocal.x >= .70 && dockLocal.x < 3.37 && dockLocal.z > .10 && dockLocal.z < 1.85));
}
const dockStand = new T.Vector3(2.05, dockTop(2.05), 1.34).applyQuaternion(pond.quaternion).add(pond.position);
const dockEntrance = new T.Vector3(3.12, dockTop(3.12), 1.34).applyQuaternion(pond.quaternion).add(pond.position);

// The approach winds from the front door to the dry bank. The quiet
// continuation crosses the equator and comes back on the opposite meridian.
const approach = [[15,180],[25,180],[35,166],[46,128],[58,110],[72,117],[79,143]].map(p=>surf(...p));
approach.push(dockEntrance.clone().setLength(PR));
const beyond = [[91,162],[105,154],[122,166],[140,183],[158,197],[176,205],[164,20],[143,14],[121,0],[100,350],[78,345],[56,353],[36,5],[30,345],[32,315],[32,280],[29,245],[21,215],[15,180]].map(p=>surf(...p));
const trail=[...approach,...beyond], trailSamples=[];
const stoneGeo=new T.CylinderGeometry(.43,.48,.08,9), pathRandom=landscapeRandom(7231);
for(let i=1;i<trail.length;i++){
  const a=trail[i-1],b=trail[i],n=Math.ceil(a.angleTo(b)*PR/.64);
  for(let k=0;k<n;k++)trailSamples.push(arcPoint(a,b,k/n));
}
const trailStones=[new T.InstancedMesh(FC.pebble(1.3),folk('#efe2d6','stone'),trailSamples.length),new T.InstancedMesh(FC.pebble(4.1),folk('#e4d3cf','stone'),trailSamples.length)];
const trailCounts=[0,0], stoneDummy=new T.Object3D();
trailSamples.forEach((p,i)=>{
  if(onPondOrDock(p)||trees.some(t=>t.position.distanceTo(p)<1.2))return;
  if(i>26&&i<trailSamples.length-9&&i%6===4)return;
  const j=i%2;stoneDummy.position.copy(p).setLength(PR+.02);
  stoneDummy.quaternion.setFromUnitVectors(UP,p.clone().normalize());stoneDummy.rotateY(pathRandom()*6.28);
  stoneDummy.scale.set(.83+pathRandom()*.28,1,.83+pathRandom()*.28);stoneDummy.updateMatrix();
  trailStones[j].setMatrixAt(trailCounts[j]++,stoneDummy.matrix);
});
trailStones.forEach((m,i)=>{m.count=trailCounts[i];m.frustumCulled=false;m.receiveShadow=true;world.add(m);});
// A soft worn-earth ribbon under the stepping stones, feathered at its edges.
const pathRibbon=(()=>{
  const P=[],C=[],A=[],I=[];let v=0;
  for(let i=0;i<trailSamples.length;i++){
    const p=trailSamples[i],q=trailSamples[Math.min(trailSamples.length-1,i+1)],o=trailSamples[Math.max(0,i-1)],up=p.clone().normalize();
    const tan=q.clone().sub(o);tan.addScaledVector(up,-tan.dot(up)).normalize();const side=new T.Vector3().crossVectors(up,tan).normalize();
    const w=.62+(FC.noise3(p.x*.9,p.y*.9,p.z*.9)-.5)*.35,gap=onPondOrDock(p)||(i>0&&p.distanceTo(o)>1.5);
    for(const k of [-1,-.55,0,.55,1]){const s=p.clone().addScaledVector(side,k*w).setLength(PR+.02);P.push(s.x,s.y,s.z);A.push(gap?0:1-Math.pow(Math.abs(k),2.2)*(k*k>.9?1:.25));const n=FC.noise3(s.x*2.3,s.y*2.3,s.z*2.3);C.push(.9+n*.1,.86+n*.1,.84+n*.08);}
    if(i>0)for(let k=0;k<4;k++){const a=v-5+k,b=v+k;I.push(a,b,a+1,b,b+1,a+1);}v+=5;
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aEdge',new T.Float32BufferAttribute(A,1));g.setIndex(I);g.computeVertexNormals();
  const m=new T.MeshToonMaterial({color:'#c8a985',gradientMap:ramp,vertexColors:true,transparent:true,depthWrite:false});
  m.onBeforeCompile=sh=>{sh.vertexShader='attribute float aEdge; varying float vEdge;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEdge=aEdge;');sh.fragmentShader='varying float vEdge;\n'+sh.fragmentShader.replace('#include <output_fragment>','#include <output_fragment>\ngl_FragColor.a *= vEdge * .78;');};
  m.customProgramCacheKey=()=>'folk-path';
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.renderOrder=1;mesh.raycast=()=>{};world.add(mesh);return mesh;
})();
function nearTrail(p,r){return trailSamples.some(q=>q.distanceToSquared(p)<r*r);}
const landscapeRng=landscapeRandom(20261124);
const clearings=[surf(72,320),surf(132,70),surf(152,285),surf(106,225)];
function inClearing(p){return clearings.some(c=>c.distanceToSquared(p)<3.7*3.7);}
function canPlantTree(p){
  return p.distanceTo(cottage.position)>5&&p.distanceTo(pond.position)>4.5&&!nearTrail(p,1.95)&&!inClearing(p)&&trees.every(t=>t.position.distanceTo(p)>3);
}
const distantTreeGeos=new Map();
function addLandscapeTree(p,kind,scale){
  const g=makeTree(kind,true,false,treeVariantOf(p));g.scale.setScalar(scale);g.position.copy(p);g.quaternion.setFromUnitVectors(UP,p.clone().normalize());g.rotateY(landscapeRng()*6.28);
  world.add(g);trees.push(g);
}
for(let i=0;i<190;i++){
  const p=globePoint(i,190);if(!canPlantTree(p))continue;
  const field=region(p);if(landscapeRng()>(field>.35?.88:field>-.5?.43:.17))continue;
  const kinds=['round','round','lilac','blossom','apple'];
  addLandscapeTree(p,kinds[Math.floor(landscapeRng()*kinds.length)],.72+landscapeRng()*.37);
}
for(const c of clearings){
  const up=c.clone().normalize(),e=new T.Vector3().crossVectors(Math.abs(up.y)>.9?new T.Vector3(1,0,0):UP,up).normalize(),z=new T.Vector3().crossVectors(up,e);
  for(let i=0;i<7;i++){const a=i*2*Math.PI/7,p=c.clone().addScaledVector(e,Math.cos(a)*4.4).addScaledVector(z,Math.sin(a)*4.4).setLength(PR);if(canPlantTree(p))addLandscapeTree(p,i%3===0?'lilac':'round',.8+landscapeRng()*.22);}
}
// rocks, a fence and flowers
for (const [th, ph, s] of [[13, 95, .5], [14, 270, .4], [27, 230, .55], [22, 165, .35], [36, 330, .6]]) { const r = new T.Mesh(FC.mossStone(th + ph), folk('#e2d8e2', 'stone', {vertexColors:true})); r.castShadow = r.receiveShadow = true; outline(r, .03); r.scale.setScalar(s * 1.7); place(r, th, ph, ph, -.04); }
for (let i = 0; i < 9; i++) { const p = mk(new T.CylinderGeometry(.075, .09, .7, 8), '#fff6ea'); p.material = folk('#f3e4d4', 'wood'); p.position.y = .35; const cap = mk(new T.ConeGeometry(.11, .14, 8), '#d98b9c', {line:false}); cap.position.y = .76; const g = new T.Group(); g.add(p, cap); place(g, 26, 70 + i * 5); }
{ const pts = []; for (let i = 0; i <= 64; i++) { const k = i / 64, ph = 70 + k * 40, sag = Math.abs(Math.sin(k * 8 * Math.PI)) * .12; pts.push(surf(26, ph, .58 - sag)); } const rope = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, .03, 6), toon('#e9c9a6')); world.add(rope); }
const PETALS = ['#f39bb6', '#fff0b0', '#c4a3f0', '#ffb39a', '#ffffff', '#a9d4ee'];
// Flowers are instanced (one draw call per part); each keeps a light Group anchor so
// ladybugs, seasons and existing deterministic placement behave exactly as before.
const FLOWER_KINDS=[FC.daisy(),FC.bell(),FC.spike()];
const flowerSlots=[];
for (let i = 0; i < 106; i++) {
  const p=i<70?surf(9+landscapeRng()*38,landscapeRng()*360):globePoint(i-70,36);
  if(p.distanceTo(cottage.position)<2.9||nearTrail(p,.68)||onPondOrDock(p)||trees.some(t=>t.position.distanceTo(p)<.75))continue;
  const g = new T.Group(), c = PETALS[i % PETALS.length];
  g.position.copy(p);g.quaternion.setFromUnitVectors(UP,p.clone().normalize());g.rotateY(landscapeRng()*6.28);world.add(g);flowers.push(g);
  flowerSlots.push({g,c,kind:i%7===3?2:i%5===1?1:0,cluster:true});
}
// swaying grass tufts, one draw call
const grassUniform = {value:0}, windUniform = {value:1}; let grassMat;
const grassPoints=[];let grassInstances;
{
  const geo = FC.grassTuft(); // curved felt blades, darker at the root
  const m = new T.MeshToonMaterial({color:'#86c97a', gradientMap:ramp, vertexColors:true, side:T.DoubleSide}); grassMat = m;
  m.customProgramCacheKey = () => 'folk-grass';
  m.onBeforeCompile = sh => { sh.uniforms.uTime = grassUniform; sh.uniforms.uWind = windUniform; sh.vertexShader = 'uniform float uTime, uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvec4 ip = instanceMatrix * vec4(0.,0.,0.,1.);\ntransformed.x += sin(uTime*1.6*uWind + ip.x*.8 + ip.z*.6) * .12 * uWind * position.y;\ntransformed.z += cos(uTime*1.3*uWind + ip.x*.5) * .06 * uWind * position.y;'); };
  const N=5400,inst=new T.InstancedMesh(geo,m,N),d=new T.Object3D();inst.receiveShadow=true;grassInstances=inst;
  const rnd=landscapeRandom(98427),tint=new T.Color();let grassCount=0;
  for(let i=0;i<N;i++){
    const p=globePoint(i,N),up=p.clone().normalize(),j=new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5);
    j.addScaledVector(up,-j.dot(up));p.addScaledVector(j,.56).setLength(PR);
    if(onPondOrDock(p)||p.distanceTo(cottage.position)<2.85||nearTrail(p,.42))continue;
    const field=region(p),quiet=inClearing(p)||field<-.65;if(quiet&&i%5===0)continue;
    d.position.copy(p);d.quaternion.setFromUnitVectors(UP,p.clone().normalize());d.rotateY(rnd()*6.3);
    const tuft=(quiet?.42:.72)+rnd()*(quiet?.36:.64);d.scale.set(tuft,tuft*(nearTrail(p,1.25)?.5:.64),tuft);d.updateMatrix();
    inst.setMatrixAt(grassCount,d.matrix);tint.set(quiet?'#d9ead1':field>.5?'#d4ebd4':'#f2ffe5');inst.setColorAt(grassCount,tint);
    grassPoints.push(p.clone());grassCount++;
  }
  inst.count=grassCount;inst.frustumCulled=false;world.add(inst);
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
      if (this.sleep) { eyes.forEach(e => { e.scale.y = .12; }); rig.scale.set(1.02, 1 + Math.sin(t * 1.1) * .03, 1.02); return; }
      if (t > nextBlink && blink < 0) blink = t;
      if (blink >= 0) { const k = (t - blink) / .14; const s = k < 1 ? Math.max(.12, Math.abs(1 - 2 * k)) : 1.15; eyes.forEach(e => { e.scale.y = s; }); if (k >= 1) { blink = -1; nextBlink = t + 2.4 + Math.random() * 3.5; } }
    }};
}

/* ---------- Sculpted hatchlings · Meshy shapes, dressed in the game's own felt ---------- */
// Only the shape and its bones come from the model file. Colour, felt nap, seam stitching, the
// face, the chart's markings and tail, and every movement are made here. If a model can't load,
// the creature above stays on the cushion: the player never sees an empty spot.
const MODEL_HASH = {}; // tools/build_site.py fills this with each shipped model's sha256
// One entry per sculpted family. Everything the game needs to dress a Meshy shape lives here, in
// the model's own bind-pose units, so a new family is mostly numbers: the Asset Workshop's
// manifest (workshop/staging/<asset>/manifest.json) proposes this block and Claude Code copies it in.
//  fit      the model's height and floor in model units, and the height it stands in the garden
//  coat     felt colours; tint says which egg colour (A or B) pulls each one and by how much
//  zones    colour regions, applied in order: coat = mix(coat, colour, mask * amount). A mask is a
//           product of factors [axis, e0, e1] (smoothstep, or step when e0 == e1; axis x, y, z, ax
//           for |x|, or -y and similar) or ['ell', e0, e1, centre, radii] (distance in an ellipsoid)
//  stitch   the pale running stitch down the centre seam, kept off the face and off noStitch zones
//  face     front-ray x, y for the eyes, cheeks and mouth; freckles and spots for chart markings
//  bones    the rig's names for head, chest, tail, ears or frills and legs
const SCULPT_FAMILY = {
  axolotl:{
    model:'models/hatchling-axolotl.glb',
    fit:{height:1.32, span:1.58, floor:-.793},
    // The CH-07 rose felt, deeper on the frills, paler on the belly; then the CH-09 tint from both egg colours.
    // Each star colour gets its own place and a strong share, as in the other families: the first
    // colours the body, the second the frills and belly. Rose sits opposite most star colours, so it
    // takes a larger share than the other families for sage to read as sage (at 30% it went cream).
    coat:{base:'#e98ea6', frill:'#d65b7e', belly:'#f4bfcb', stitch:'#fff3ea', blush:'#ff6f94', freckle:'#b4486a'},
    tint:{base:['A', .7], frill:['B', .7], belly:['B', .45]},
    zones:[
      {color:'belly', amount:.8, mask:[['z', .1, .3], ['y', -.18, -.36], ['ax', .3, .14]]},
      {color:'frill', amount:1, noStitch:true, mask:[['ell', 1.0, 1.1, [0, .17, .36], [.54, .46, .62]], ['y', -.3, -.18], ['ax', .3, .3]]}],
    stitch:{width:[.007, .016], freq:16, amount:.7, face:[['z', .55, .55], ['y', -.12, -.12], ['-y', -.42, -.42]]},
    face:{eyes:[.27, .2], cheeks:[.4, .04], mouth:[.032, .1], freckles:[[0, .14], [.07, .11], [-.06, .1]], spots:[[.12, .05, 1], [-.16, -.08, .8], [.04, -.25, .7], [-.05, .22, .9]]},
    bones:{head:'head', chest:'chest', tail:['tail1', 'tail2', 'tail3', 'tail4', 'tail_05'], nub:'tail2', ridge:[1, 4],
      sway:{left:['head_03', 'head_09', 'ear.L_01'], right:['head_06', 'head_12', 'ear.R_01']},
      legs:[['frontUpr.L', 1], ['frontUpr.R', -1], ['rearLwr.L', -1], ['rearLwr.R', 1]]}},
  fox:{ // The CH-04 russet felt with cream belly, muzzle and tail tip; legless seated rig, so only the ear tips sway. From workshop/staging/hatchling-fox/manifest.json
    model:'models/hatchling-fox.glb',
    fit:{height:1.32, span:1.9026, floor:-.9519},
    coat:{base:'#D99258', belly:'#F4DEBA', muzzle:'#F6DCB9', inner:'#E8B38C', tip:'#FFF3DF', nose:'#604038', stitch:'#FFF3EA', blush:'#E98C91', freckle:'#A95B49'},
    tint:{base:['A', .55], belly:['B', .45], muzzle:['B', .28], inner:['B', .55]},
    zones:[{color:'belly', amount:.93, mask:[['z', .16, .37], ['-y', .27, .4], ['x', -.33, -.2], ['-x', -.33, -.2]]}, {color:'muzzle', amount:.92, mask:[['z', .39, .68], ['y', -.28, -.14], ['-y', -.23, -.1]]}, {color:'inner', amount:.9, noStitch:true, mask:[['ax', .32, .43], ['y', .44, .6], ['z', .04, .24]]}, {color:'tip', amount:1, noStitch:true, mask:[['-z', .68, .84], ['-y', .2, .35]]}, {color:'nose', amount:1, noStitch:true, mask:[['z', .924, .944], ['x', -.078, -.047], ['-x', -.078, -.047], ['y', .065, .1], ['-y', -.18, -.14]]}],
    stitch:{width:[.006, .014], freq:16, amount:.45, face:[['z', .52, .52], ['y', -.25, -.25], ['-y', -.55, -.55]]},
    face:{eyes:[.25, .15], cheeks:[.43, -.025], mouth:[.036, .015], freckles:[[0, .03], [.05, 0], [-.05, 0]], spots:[[.12, .18, 1], [-.16, .08, .8], [.04, -.1, .7], [-.05, .28, .9]]},
    bones:{head:'joint_08', chest:'joint_09', tail:['joint_06', 'joint_05', 'joint_04'], nub:'joint_05', ridge:[1, 3], sway:{left:['joint_14'], right:['joint_12']}, legs:[]}},
  bear:{ // The CH-05 honey felt with cream belly and muzzle; feet step (hindFoot), ears stay still. From workshop/staging/hatchling-bear/manifest.json
    model:'models/hatchling-bear.glb',
    fit:{height:1.32, span:1.9012, floor:-.9524},
    coat:{base:'#C6955B', belly:'#F3DFBB', muzzle:'#F4DBB7', inner:'#96623E', tip:'#F5DEBD', nose:'#604038', stitch:'#FFF3EA', blush:'#E58D8D', freckle:'#9A6043'},
    tint:{base:['A', .55], belly:['B', .45], muzzle:['B', .28], inner:['B', .4]},
    zones:[{color:'belly', amount:.95, mask:[['z', .2, .43], ['-y', .18, .32], ['x', -.32, -.2], ['-x', -.32, -.2]]}, {color:'muzzle', amount:.94, mask:[['z', .64, .79], ['x', -.29, -.2], ['-x', -.29, -.2], ['y', -.04, .04], ['-y', -.46, -.36]]}, {color:'inner', amount:.9, noStitch:true, mask:[['ax', .32, .47], ['x', -.72, -.62], ['-x', -.72, -.62], ['y', .45, .59], ['-y', -.88, -.78], ['z', -.01, .11]]}, {color:'tip', amount:.95, noStitch:true, mask:[['-z', .7, .85], ['-y', .2, .35]]}, {color:'nose', amount:1, noStitch:true, mask:[['z', .924, .943], ['x', -.075, -.045], ['-x', -.075, -.045], ['y', .265, .3], ['-y', -.39, -.35]]}],
    stitch:{width:[.006, .014], freq:16, amount:.45, face:[['z', .52, .52], ['y', -.13, -.13], ['-y', -.55, -.55]]},
    face:{eyes:[.27, .32], cheeks:[.47, .17], mouth:[.043, .2], freckles:[[0, .225], [.05, .195], [-.05, .195]], spots:[[.12, .18, 1], [-.16, .08, .8], [.04, -.1, .7], [-.05, .28, .9]]},
    bones:{head:'joint_08', chest:'joint_09', tail:['joint_06', 'joint_05', 'joint_04'], nub:'joint_05', ridge:[1, 3], sway:{left:[], right:[]}, legs:[['hindFoot.L', 1], ['hindFoot.R', -1]]}},
  bunny:{ // The CH-06 cream felt with pink inner ears; the middle ear joints sway, never the roots. From workshop/staging/hatchling-bunny/manifest.json
    model:'models/hatchling-bunny.glb',
    fit:{height:1.32, span:1.9029, floor:-.952},
    coat:{base:'#F2E7D5', belly:'#FFF5E7', inner:'#E9AAA9', tip:'#FFF8EE', nose:'#C77F85', stitch:'#E8D5C4', blush:'#ED9BA2', freckle:'#B88076'},
    tint:{base:['A', .5], belly:['B', .45], inner:['B', .55]},
    zones:[{color:'belly', amount:.93, mask:[['z', .18, .38], ['-y', .43, .54], ['x', -.3, -.15], ['-x', -.3, -.15]]}, {color:'inner', amount:.9, noStitch:true, mask:[['ax', .27, .39], ['x', -.68, -.59], ['-x', -.68, -.59], ['y', .29, .47], ['z', -.1, .035]]}, {color:'tip', amount:1, noStitch:true, mask:[['-z', .65, .76], ['-y', .5, .66]]}, {color:'nose', amount:1, noStitch:true, mask:[['z', .805, .815], ['x', -.075, -.045], ['-x', -.075, -.045], ['y', -.075, -.04], ['-y', -.02, .015]]}],
    stitch:{width:[.006, .014], freq:16, amount:.45, face:[['z', .52, .52], ['y', -.42, -.42], ['-y', -.55, -.55]]},
    face:{eyes:[.28, .045], cheeks:[.43, -.14], mouth:[.038, -.12], freckles:[[0, -.085], [.05, -.115], [-.05, -.115]], spots:[[.12, .18, 1], [-.16, .08, .8], [.04, -.1, .7], [-.05, .28, .9]]},
    bones:{head:'joint_24', chest:'joint_07', tail:['joint_06', 'joint_05'], nub:'joint_05', ridge:[1, 2], sway:{left:['joint_26'], right:['joint_29']}, legs:[['joint_17', 1], ['joint_22', -1], ['joint_12', -1], ['joint_10', 1]]}}
};
const HATCHLING_MODEL = Object.fromEntries(Object.entries(SCULPT_FAMILY).map(([f, c]) => [f, c.model]));
const sculpt = {}; // family -> {state:'loading'|'ready'|'failed', url, buffer, error}
function modelUrl(fam) { const u = HATCHLING_MODEL[fam], h = MODEL_HASH[u]; return h ? u + '?v=' + h.slice(0, 16) : u; }
function parseSculpt(buffer) { return new Promise((ok, no) => new T.GLTFLoader().parse(buffer.slice(0), '', ok, no)); }
function loadSculpt(fam) {
  if (!HATCHLING_MODEL[fam]) return null;
  if (!sculpt[fam]) {
    const s = sculpt[fam] = {state:'loading', url:modelUrl(fam)};
    s.promise = (async () => {
      if (!T.GLTFLoader) throw new Error('glTF loader missing');
      const r = await fetch(s.url, {credentials:'omit'}); if (!r.ok) throw new Error('model ' + r.status);
      const buf = await r.arrayBuffer(), g = await parseSculpt(buf);
      let skinned = null; g.scene.traverse(o => { if (o.isSkinnedMesh) skinned = o; });
      if (!skinned) throw new Error('model has no rig');
      s.buffer = buf; s.triangles = skinned.geometry.index ? skinned.geometry.index.count / 3 : skinned.geometry.attributes.position.count / 3;
      s.bones = skinned.skeleton.bones.length; s.state = 'ready'; return true;
    })().catch(e => { s.state = 'failed'; s.error = String(e && e.message || e); return false; });
  }
  return sculpt[fam];
}
const FELT_NAP = FC.tex.felt();
const glf = n => { const t = String(+n); return /[.e]/.test(t) ? t : t + '.'; }; // a GLSL float literal
function glslMask(factors) { // the zone and face masks above, written out as shader expressions
  return factors.map(f => {
    if (f[0] === 'ell') { const [, e0, e1, c, r] = f; return `smoothstep(${glf(e0)}, ${glf(e1)}, length(vec3((q.x - ${glf(c[0])}) / ${glf(r[0])}, (q.y - ${glf(c[1])}) / ${glf(r[1])}, (q.z - ${glf(c[2])}) / ${glf(r[2])})))`; }
    const [axis, e0, e1] = f, v = axis === 'ax' ? 'abs(q.x)' : axis[0] === '-' ? `-q.${axis[1]}` : `q.${axis}`;
    return e0 === e1 ? `step(${glf(e0)}, ${v})` : `smoothstep(${glf(e0)}, ${glf(e1)}, ${v})`;
  }).join(' * ') || '1.';
}
function feltCoat(fam, c) {
  const F = SCULPT_FAMILY[fam], m = new T.MeshToonMaterial({color:'#ffffff', gradientMap:ramp});
  const colors = [...new Set(['base', 'stitch', ...F.zones.map(z => z.color)])];
  const U = {uFelt:{value:FELT_NAP}, uRim:FOLK.uRim, uRimK:FOLK.uRimK, uNight:FOLK.uNight};
  for (const k of colors) U['uC_' + k] = {value:new T.Color(c[k])};
  const zones = F.zones.map((z, i) => `  float z${i} = ${glslMask(z.mask)};\n  coat = mix(coat, uC_${z.color}, z${i} * ${glf(z.amount)});`).join('\n');
  const keep = F.zones.map((z, i) => z.noStitch ? ` * (1. - z${i})` : '').join('');
  const st = F.stitch;
  m.userData.coat = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vBind; varying vec3 vBindN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind = position; vBindN = normal;');
    sh.fragmentShader = `uniform vec3 ${colors.map(k => 'uC_' + k).join(', ')}, uRim; uniform float uRimK, uNight; uniform sampler2D uFelt; varying vec3 vBind; varying vec3 vBindN;\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 q = vBind, bn = normalize(vBindN);
  vec3 coat = uC_base;
${zones}
  // Short, even nap: the felt fibre texture laid on from three sides, so no seam shows.
  vec3 w = pow(abs(bn), vec3(4.)); w /= w.x + w.y + w.z;
  float nap = texture2D(uFelt, q.yz * 2.4).r * w.x + texture2D(uFelt, q.xz * 2.4).r * w.y + texture2D(uFelt, q.xy * 2.4).r * w.z;
  coat *= .8 + .24 * nap;
  // Pale running stitch down the centre seam, kept off the face.
  float face = ${glslMask(st.face)};
  float seam = (1. - smoothstep(${glf(st.width[0])}, ${glf(st.width[1])}, abs(q.x))) * step(.5, fract((q.y - q.z) * ${glf(st.freq)}))${keep} * (1. - face);
  coat = mix(coat, uC_stitch, seam * ${glf(st.amount)});
  diffuseColor.rgb = coat;`)
      .replace('#include <output_fragment>', 'outgoingLight += uRim * uRimK * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.5) * diffuseColor.rgb;\noutgoingLight += diffuseColor.rgb * uNight * .12;\n#include <output_fragment>');
  };
  m.customProgramCacheKey = () => 'felt-coat-' + fam;
  return m;
}
function skinnedOutline(src, w) { // the warm storybook outline, following the bones
  const m = new T.MeshBasicMaterial({color:'#5b4660', side:T.BackSide});
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normalize(normal) * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'felt-line';
  const o = new T.SkinnedMesh(src.geometry, m); o.bind(src.skeleton, src.bindMatrix); o.userData.isOutline = true; o.frustumCulled = false; o.raycast = () => {};
  return o;
}
async function buildSculptedCreature(fam, tintA, tintB, traits) {
  const s = sculpt[fam], F = SCULPT_FAMILY[fam]; if (!s || s.state !== 'ready' || !F) return null;
  const g = await parseSculpt(s.buffer); let body = null; g.scene.traverse(o => { if (o.isSkinnedMesh) body = o; });
  const C = Object.assign({}, F.coat);
  if (tintA) for (const [k, [which, amt]] of Object.entries(F.tint)) C[k] = new T.Color(C[k]).lerp(new T.Color(which === 'B' ? tintB || tintA : tintA), amt).getStyle();
  const root = new T.Group(), rig = new T.Group(), model = g.scene; root.add(rig);
  const SC = F.fit.height / F.fit.span; model.scale.setScalar(SC); model.position.y = -F.fit.floor * SC; rig.add(model);
  body.material = feltCoat(fam, C); body.castShadow = true; body.receiveShadow = false; body.frustumCulled = false; // no muddy self-shadow under the big head
  body.parent.add(skinnedOutline(body, .012));
  const bone = {}; body.skeleton.bones.forEach(b => { bone[b.name] = b; b.userData.rest = b.quaternion.clone(); b.userData.restPos = b.position.clone(); });
  const B = F.bones, headName = B.head;
  // Find the surface in the bind pose, then pin face pieces and markings to the nearest bone.
  root.updateMatrixWorld(true);
  const probe = new T.Mesh(body.geometry), rc = new T.Raycaster(); probe.matrixWorld.copy(body.matrixWorld);
  const surface = (x, y, z, dir) => { rc.set(new T.Vector3(x, y, z).applyMatrix4(body.matrixWorld), dir.clone().transformDirection(body.matrixWorld)); const h = rc.intersectObject(probe, false)[0]; return h ? {p:h.point, n:h.face.normal.clone().transformDirection(body.matrixWorld)} : null; };
  const pin = (mesh, at, boneName, lift = .004) => { const b = bone[boneName] || bone[headName]; const p = at.p.clone().addScaledVector(at.n, lift); mesh.position.copy(b.worldToLocal(p.clone())); const look = b.worldToLocal(p.clone().add(at.n)); mesh.lookAt(look); b.add(mesh); return mesh; };
  const fwd = new T.Vector3(0, 0, -1), down = new T.Vector3(0, -1, 0), dark = toon('#3b2f4a'), white = new T.MeshBasicMaterial({color:'#ffffff'}), Fc = F.face;
  const eyes = [], happy = [], blushes = [];
  for (const sx of [-1, 1]) {
    const at = surface(sx * Fc.eyes[0], Fc.eyes[1], 3, fwd); if (!at) continue;
    const e = pin(new T.Mesh(S(.075, 16, 12), dark), at, headName, .018); e.scale.set(1, 1.22, .45); eyes.push(e);
    const hl = new T.Mesh(S(.024, 8, 6), white); hl.position.set(sx * -.02, .03, .06); e.add(hl);
    const arc = pin(new T.Mesh(new T.TorusGeometry(.055, .014, 6, 14, Math.PI), dark), at, headName, .02); arc.visible = false; happy.push(arc);
    const ba = surface(sx * Fc.cheeks[0], Fc.cheeks[1], 3, fwd);
    if (ba) { const b = pin(new T.Mesh(S(.085, 14, 10), toon(C.blush, {transparent:true, opacity:.72})), ba, headName, .006); b.scale.set(1, .62, .18); blushes.push(b); }
  }
  for (const sx of [-1, 1]) { const at = surface(sx * Fc.mouth[0], Fc.mouth[1], 3, fwd); if (at) { pin(new T.Mesh(new T.TorusGeometry(.03, .009, 6, 12, Math.PI), dark), at, headName, .008).rotateZ(Math.PI); } }
  // Chart markings: the chart engine decides which (freckles, blush or spots); code draws them.
  const marks = [];
  if (traits.markings === 'freckles') for (const sx of [-1, 1]) for (const [dx, y] of Fc.freckles) { const at = surface(sx * Fc.cheeks[0] + dx, y, 3, fwd); if (at) marks.push(pin(new T.Mesh(S(.017, 8, 6), toon(C.freckle)), at, headName, .006)); }
  if (traits.markings === 'blush') blushes.forEach(b => { b.scale.multiplyScalar(1.35); b.material = toon(C.freckle, {transparent:true, opacity:.55}); });
  if (traits.markings === 'spots') for (const [x, z, sz] of Fc.spots) { const at = surface(x, 3, z, down); if (at) { const m = pin(new T.Mesh(S(.06 * sz, 12, 8), toon(C.frill || C.base)), at, headName, .004); m.scale.z = .2; marks.push(m); } }
  // The tail's shape comes from the chart too: a short nub, a curl, or a little stitched ridge.
  const tailBones = B.tail.map(n => bone[n]).filter(Boolean);
  if (traits.tail === 'nub' && bone[B.nub]) { bone[B.nub].scale.setScalar(.62); }
  if (traits.tail === 'spiky') tailBones.slice(B.ridge[0], B.ridge[1]).forEach((b, i) => { const at = surface(0, 3, b.getWorldPosition(new T.Vector3()).applyMatrix4(new T.Matrix4().copy(body.matrixWorld).invert()).z, down); if (!at) return; const c = pin(mk(new T.ConeGeometry(.07 - i * .012, .19 - i * .035, 8), C.frill || C.base, {lw:.012}), at, b.name, .02); c.rotateX(Math.PI / 2); marks.push(c); });
  const curl = traits.tail === 'curl' ? .32 : 0;
  root.traverse(o => { o.userData.creature = true; });
  const legs = B.legs.map(([n, s]) => [bone[n], s]).filter(l => l[0]);
  const sway = [...B.sway.left.map(n => [bone[n], -1]), ...B.sway.right.map(n => [bone[n], 1])].filter(f => f[0]);
  const turn = (b, x, y, z) => { if (!b) return; b.quaternion.copy(b.userData.rest); b.rotateX(x); b.rotateY(y); b.rotateZ(z); };
  let blink = -1, nextBlink = 1.2, hop = 0, wiggle = 0;
  return {root, rig, fam, sculpted:true, body, bone, eyes, marks, traits,
    hop() { hop = 1; wiggle = 1; },
    update(t, dt, moving) {
      const still = reduce, br = Math.sin(t * 2.1) * (still ? .008 : .02);
      if (hop > 0) hop = Math.max(0, hop - dt * 1.7); if (wiggle > 0) wiggle = Math.max(0, wiggle - dt * .9);
      rig.position.y = still ? 0 : (hop > 0 ? Math.sin((1 - hop) * Math.PI) * .5 : 0) + (moving ? Math.abs(Math.sin(t * 8)) * .1 : 0);
      if (bone[B.chest]) bone[B.chest].scale.set(1 + br * .6, 1 + br, 1 + br * .6);
      const sleep = !!this.sleep, wig = still ? 0 : wiggle;
      turn(bone[headName], sleep ? .22 : 0, still ? 0 : Math.sin(t * .7) * .06 + Math.sin(t * 14) * .14 * wig, still ? 0 : Math.sin(t * .9) * .05 + Math.sin(t * 11) * .1 * wig);
      tailBones.slice(0, 4).forEach((b, i) => turn(b, curl * (i + 1) * .5 + (sleep ? .05 : 0), still ? 0 : Math.sin(t * (moving ? 6 : 2.4) - i * .7) * (moving ? .22 : .12) * (1 + wig * 2), 0));
      sway.forEach(([b, side], i) => turn(b, 0, 0, side * ((sleep ? -.18 : 0) + (still ? 0 : Math.sin(t * 2.2 + i) * .07 + wig * .25 * Math.sin(t * 16 + i)))));
      legs.forEach(([b, s]) => turn(b, moving && !still ? Math.sin(t * 8) * .35 * s : 0, 0, 0));
      happy.forEach(a => { a.visible = hop > 0 && !sleep; }); eyes.forEach(e => { e.visible = !(hop > 0 && !sleep); });
      if (sleep) { eyes.forEach(e => { e.scale.y = .14; }); return; }
      if (t > nextBlink && blink < 0) blink = t;
      if (blink >= 0) { const k = (t - blink) / .14; const s = k < 1 ? Math.max(.14, Math.abs(1 - 2 * k)) * 1.22 : 1.22; eyes.forEach(e => { e.scale.y = s; }); if (k >= 1) { blink = -1; nextBlink = t + 2.4 + Math.random() * 3.5; } }
    }};
}

/* ---------- The bond (the sample pair, until the hatching flow hands over real births) ---------- */
let NAME_A = 'You', NAME_B = 'Them', chartA = null, chartB = null, syn = [], bond = null, bondFamily = 'bear';
let critter = null, critterFam = 'bond';
function setCreature(fam) {
  const parent = critter ? critter.root.parent : null, pos = critter ? critter.root.position.clone() : null, q = critter ? critter.root.quaternion.clone() : null;
  if (critter && parent) parent.remove(critter.root);
  const f = fam === 'bond' ? bondFamily : fam;
  critter = buildCreature(f, fam === 'bond' ? bond.eggColors[0] : null, fam === 'bond' ? bond.eggColors[1] : null);
  critter.root.scale.setScalar(1.15);
  if (parent) { critter.root.position.copy(pos); critter.root.quaternion.copy(q); parent.add(critter.root); } else place(critter.root, 16, 196, 180);
  pal.path = []; pal.wait = .6;
  // The sculpted model replaces the built creature as soon as it's ready; until then, or if it
  // never arrives, the built one stays. Position, scale, visibility and sleep carry over.
  const s = loadSculpt(f), token = critter;
  if (s) s.promise.then(ok => ok ? buildSculptedCreature(f, fam === 'bond' ? bond.eggColors[0] : null, fam === 'bond' ? bond.eggColors[1] : null, fam === 'bond' ? bond : {}) : null)
    .then(sc => { if (sc && critter === token) swapCritter(sc); })
    .catch(e => { if (sculpt[f]) { sculpt[f].state = 'failed'; sculpt[f].error = String(e && e.message || e); } });
}
function swapCritter(next) {
  const old = critter, r = old.root, parent = r.parent;
  next.root.position.copy(r.position); next.root.quaternion.copy(r.quaternion); next.root.scale.copy(r.scale); next.root.visible = r.visible; next.sleep = old.sleep;
  if (parent) { parent.remove(r); parent.add(next.root); }
  critter = next;
}

/* ---------- Walking on the little planet ---------- */
const obstacles = [{p:new T.Vector3(0, PR, 0), r:2.85}, {p:pond.position.clone(), r:2.35}];
trees.forEach(t => obstacles.push({p:t.position.clone(), r:.95 * t.scale.x}));
function pushOut(v) { if (projectOntoDock(v)) return v; for (const o of obstacles) { const d = v.distanceTo(o.p); if (d < o.r) v.copy(o.p.clone().add(v.clone().sub(o.p).setLength(o.r))); } return v.setLength(PR); }
function faceAlong(obj, fwd, up, dt) {
  if (fwd.lengthSq() < 1e-8) return;
  const m = new T.Matrix4().lookAt(new T.Vector3(), fwd.clone().negate(), up);
  obj.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(m), Math.min(1, dt * 10));
}
function stepSphere(obj, target, speed, dt) { // returns true on arrival
  const p = obj.position.clone().normalize(), q = target.clone().normalize();
  const ang = p.angleTo(q); if (ang * PR < .08) return true;
  const axis=new T.Vector3().crossVectors(p,q);
  if(axis.lengthSq()<1e-10)axis.crossVectors(p,Math.abs(p.y)>.9?new T.Vector3(1,0,0):UP);
  axis.normalize();const step=Math.min(ang,speed*dt/PR);
  const np = pushOut(p.clone().applyAxisAngle(axis, step).multiplyScalar(PR));
  const fwd = np.clone().sub(obj.position); const up = np.clone().normalize();
  fwd.sub(up.clone().multiplyScalar(fwd.dot(up)));
  const moved = obj.position.distanceTo(np); obj.position.copy(np);
  faceAlong(obj, fwd, up, dt);
  return moved < speed * dt * .15; // blocked counts as arrived so nobody grinds against a tree
}
function stepPlane(obj, target, speed, dt) {
  const d = target.clone().sub(obj.position); d.y = 0; if (d.length() < .08) return true;
  const np = clampInside(obj.position.clone().add(d.clone().setLength(Math.min(d.length(), speed * dt))));
  const fwd = np.clone().sub(obj.position); const moved = fwd.length(); obj.position.copy(np);
  faceAlong(obj, fwd, UP, dt);
  return moved < speed * dt * .15;
}

/* ---------- You: a little doll-like walker ---------- */
const LOOK = {
  skin:['#f6d7c3', '#eec1a1', '#dba27c', '#c68a62', '#b07450', '#935c3c', '#74452c', '#55311f'],
  hair:['#2b1d1a', '#5a3825', '#a0623a', '#e0b66a', '#c9a0ff', '#ff9bb3'],
  sweater:['#c9a0ff', '#ffb59e', '#9fd6ea', '#b8e6a0', '#fff0a6', '#f59bb5'],
  style:['buns', 'afro', 'curls', 'crop', 'long']
};
const STYLE_NAME = {buns:'Two buns', afro:'Afro puff', curls:'Curls', crop:'Short crop', long:'Long'};
const DEFAULT_LOOK = {skin:5, hair:0, sweater:0, style:'buns'};
function makePlayer(look) {
  const root = new T.Group(), rig = new T.Group(); root.add(rig);
  let head = null, limbs = {}, phase = 0;
  function build(L) {
    rig.clear(); limbs = {};
    const skin = LOOK.skin[L.skin], sweater = LOOK.sweater[L.sweater], hair = LOOK.hair[L.hair], pants = '#6e5a9a';
    const trim = new T.Color(sweater).offsetHSL(0, 0, -.08).getStyle();
    const body = mk(new T.CapsuleGeometry(.27, .26, 8, 16), sweater); body.position.y = .72; rig.add(body);
    const hem = mk(new T.TorusGeometry(.27, .06, 8, 20), trim, {line:false}); hem.rotation.x = Math.PI / 2; hem.position.y = .5; rig.add(hem);
    const collar = mk(new T.TorusGeometry(.15, .05, 8, 18), trim, {line:false}); collar.rotation.x = Math.PI / 2; collar.position.y = 1.0; rig.add(collar);
    head = new T.Group(); head.position.y = 1.32; rig.add(head);
    head.add(mk(S(.34, 24, 18), skin));
    const H = (geo, x, y, z, sc) => { const m = mk(geo, hair); m.position.set(x, y, z); if (sc) m.scale.set(...sc); head.add(m); return m; };
    if (L.style !== 'afro') { const cap = mk(new T.SphereGeometry(.365, 24, 14, 0, Math.PI * 2, 0, Math.PI * (L.style === 'crop' ? .42 : .55)), hair); cap.rotation.x = -.25; cap.position.set(0, .02, -.02); head.add(cap); }
    if (L.style === 'buns') { for (const sx of [-1, 1]) H(S(.15, 14, 10), sx * .27, .26, -.05); }
    else if (L.style === 'afro') { H(S(.47, 24, 18), 0, .25, -.17, [1.02, .95, .92]); }
    else if (L.style === 'curls') { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; H(S(.11, 10, 8), Math.cos(a) * .3, .14 + Math.sin(i * 1.7) * .1, Math.sin(a) * .28 - .04); } H(S(.13, 10, 8), 0, .34, 0); }
    else if (L.style === 'crop') { H(S(.09, 10, 8), .1, .27, .22, [1.6, .6, 1]); }
    else if (L.style === 'long') { H(new T.CapsuleGeometry(.3, .32, 6, 14), 0, -.18, -.16, [1.05, 1, .55]); for (const sx of [-1, 1]) H(new T.CapsuleGeometry(.09, .3, 4, 10), sx * .3, -.12, .05); }
    const clip = mk(new T.OctahedronGeometry(.07), '#ffe27a', {line:false}); clip.position.set(.24, L.style === 'afro' ? .42 : .24, L.style === 'afro' ? .3 : .18); head.add(clip);
    for (const sx of [-1, 1]) {
      const e = new T.Mesh(S(.045, 12, 8), toon('#2b2236')); e.position.set(sx * .12, -.01, .31); e.scale.set(1, 1.25, .6); head.add(e);
      const b = new T.Mesh(S(.06, 10, 8), toon(L.skin >= 5 ? '#d9708f' : '#ff9fb8')); b.position.set(sx * .2, -.09, .27); b.scale.set(1, .5, .3); head.add(b);
    }
    const smile = new T.Mesh(new T.TorusGeometry(.04, .012, 6, 12, Math.PI), toon('#5b3b3b')); smile.rotation.z = Math.PI; smile.position.set(0, -.1, .325); head.add(smile);
    for (const sx of [-1, 1]) {
      const leg = new T.Group(); leg.position.set(sx * .13, .5, 0); rig.add(leg);
      const l = mk(new T.CapsuleGeometry(.09, .22, 4, 10), pants); l.position.y = -.2; leg.add(l);
      const shoe = mk(S(.1, 10, 8), '#fff1e6'); shoe.scale.set(1, .6, 1.4); shoe.position.set(0, -.42, .04); leg.add(shoe);
      const arm = new T.Group(); arm.position.set(sx * .33, .9, 0); rig.add(arm);
      const a = mk(new T.CapsuleGeometry(.075, .24, 4, 10), sweater); a.position.y = -.17; a.rotation.z = sx * .15; arm.add(a);
      const hand = mk(S(.075, 10, 8), skin, {line:false}); hand.position.set(sx * .04, -.36, 0); arm.add(hand);
      limbs[sx] = {leg, arm};
    }
    root.traverse(o => { o.userData.player = true; });
  }
  build(look || DEFAULT_LOOK);
  return {root, get head() { return head; }, setLook:build,
    fishingPose(lift) {
      for (const side of [-1, 1]) limbs[side].leg.rotation.x = -1.10;
      limbs[1].arm.rotation.x = -1.16 - lift;
      limbs[-1].arm.rotation.x = -.55 - lift * 1.4;
      head.rotation.x = .10 + lift * .22;
    },
    update(t, dt, moving) {
      phase += dt * (moving ? 9 : 0);
      const sw = moving ? Math.sin(phase) * .7 : 0;
      limbs[-1].leg.rotation.x = sw; limbs[1].leg.rotation.x = -sw; limbs[-1].arm.rotation.x = -sw * .8; limbs[1].arm.rotation.x = sw * .8;
      rig.position.y = moving ? Math.abs(Math.cos(phase)) * .06 : Math.sin(t * 2) * .01;
      head.rotation.z = moving ? Math.sin(phase * .5) * .05 : Math.sin(t * .9) * .04;
    }};
}

/* ---------- Founding residents: approved Workshop sculpts ---------- */
// Keep the existing scene roots, interaction flags, and activity logic. Only their visible rigs change.
// A failed network load leaves the existing procedural resident usable; checked releases require all loads.
const residentModels = {};
const residentMotion = {"head tilt left":{"head":{"z":0.35}},"head tilt right":{"head":{"z":-0.35}},"head nod down":{"head":{"x":0.3}},"head look up":{"head":{"x":-0.25}},"head turn":{"head":{"y":0.6}},"tuft sway":{"tuft.1":{"z":0.3},"tuft.2":{"z":0.3}},"tuft droop":{"tuft.1":{"x":0.5},"tuft.2":{"x":0.6}},"puff":{"chest":{"s":1.12}},"wing flutter":{"wing.L":{"z":0.5},"wing.R":{"z":-0.5}},"wing spread (flight)":{"wing.L":{"z":1.3},"wing.R":{"z":-1.3}},"wing wrap (sleep)":{"wing.L":{"wrap":0.85},"wing.R":{"wrap":0.85}},"wing clutch":{"wing.L":{"wrap":1},"wing.R":{"wrap":1}},"tail flick":{"tail":{"x":0.4}},"foot step":{"foot.L":{"x":0.35},"foot.R":{"x":-0.35}},"foot tuck":{"foot.L":{"x":-0.5},"foot.R":{"x":-0.5}},"scold":{"chest":{"s":1.1},"head":{"x":-0.2},"tuft.1":{"z":0.2},"wing.L":{"z":0.4},"wing.R":{"z":-0.4}},"sleep":{"head":{"x":0.35},"tuft.1":{"x":0.5},"tuft.2":{"x":0.6},"foot.L":{"x":-0.3},"foot.R":{"x":-0.3},"wing.L":{"wrap":0.85},"wing.R":{"wrap":0.85}},"flight":{"wing.L":{"z":1.3},"wing.R":{"z":-1.3},"foot.L":{"x":-0.5},"foot.R":{"x":-0.5},"tail":{"x":0.25},"head":{"x":-0.15}},"carry letter":{"head":{"x":-0.1},"wing.L":{"z":0.15},"wing.R":{"z":-0.15}},"guilty pebble":{"head":{"y":0.3,"z":0.15},"wing.L":{"wrap":1},"wing.R":{"wrap":1}},"perch grip":{"foot.L":{"x":0.3},"foot.R":{"x":0.3},"tail":{"x":0.2}},"hop crouch":{"chest":{"x":0.15},"foot.L":{"x":0.3},"foot.R":{"x":0.3},"tail":{"x":0.3}}};
const residentWingRoots = {"wing.L":[0.58239,-0.12589,0.37911],"wing.R":[-0.58258,-0.12583,0.3792]};
const residentNames = ['angler','birdsong','button'];
residentNames.forEach(n => residentModels[n] = {state:'loading'});
const clamp01 = n => Math.max(0,Math.min(1,n));
const residentURL = n => { const p='models/resident-'+n+'.glb'; return MODEL_HASH[p] ? p+'?v='+MODEL_HASH[p].slice(0,16) : p; };
async function residentGLTF(n) {
  const response=await fetch(residentURL(n),{credentials:'omit'});
  if(!response.ok)throw Error(n+' model HTTP '+response.status);
  return parseSculpt(await response.arrayBuffer());
}
function originalNodeName(o) {return o.userData.name || o.name;}
function residentTint(geo,kind) {
  const P=geo.attributes.position, col=new Float32Array(P.count*3);
  const palette={
    angler:{skin:'#935c3c',hair:'#805033',hat:'#e5c997',band:'#4b837b',coat:'#75866a',knit:'#a9b99a',pants:'#8e6b53',boot:'#c69a58'},
    birdsong:{skin:'#e9bf9d',hair:'#cbb99e',silver:'#e5dfd2',knit:'#ac87b9',rib:'#c9aed4',pants:'#829577',boot:'#9b785b',brass:'#b28a55'},
    button:{russet:'#b66f4b',cream:'#f5ddad',beak:'#d49a43',feet:'#ce9346'},
    wing:{russet:'#b57655',lavender:'#b99ac8',stitch:'#ead5df'}
  }[kind];
  const C=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,new T.Color(v)]));
  for(let i=0;i<P.count;i++){
    const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ax=Math.abs(x);
    let k, mixed=null;
    if(kind==='angler'){
      if(y<.12)k='boot';else if(y<.43)k='pants';
      else if(y<1.015){
        k=(y<.60&&ax>.355)?'skin':(ax<.105&&z>.10&&y>.52)?'knit':'coat';
      }else{
        const hatY=y-(1.31+.44*z);
        const ribbon=z<-.31&&ax<.14&&y<1.36&&y>.90;
        if(ribbon)k='band';
        else if(hatY>-.015 || y>1.50&&z<.20)k=(hatY>.035&&hatY<.12&&Math.hypot(x,z*.85)<.36)?'band':'hat';
        else k=(z>.13&&ax<.28&&y<1.45&&y>1.025)?'skin':'hair';
      }
    }else if(kind==='birdsong'){
      if(y<.17)k='boot';else if(y<.45)k='pants';
      else if(y<1.04){
        k=(y<.59&&ax>.35)?'skin':(y<.53||y>.91||(ax>.37&&y<.63))?'rib':'knit';
      }else{
        const face=z>.15&&ax<.30&&y<1.51-.36*ax&&y>1.03;
        const rr=Math.hypot(ax-.155,y-1.265);
        k=face?(z>.31&&Math.abs(rr-.086)<.012?'brass':'skin'):'hair';
        if(k==='hair')mixed=C.hair.clone().lerp(C.silver,clamp01((y-1.08)*1.25+.18*Math.cos(x*18+z*8)));
      }
    }else if(kind==='button'){
      if(y<-.835)k='feet';
      else if(z>.70&&ax<.10&&y>-.04&&y<.18)k='beak';
      else k=(z>.19&&ax<.49&&((x/.49)**2+((y+.17)/.74)**2<1.05))?'cream':'russet';
    }else{
      // The workshop's procedural wing ordering is outer rings, shared rim, then inner rings.
      // Colour its sewn edge in the authored lavender; the morph targets share this same topology.
      const ring=i>=1&&i<=720?Math.ceil(i/72):i>=722?Math.ceil((i-721)/72):0;
      const m=i>=722?(i-722)%72:(i-1)%72;
      k=ring>=10?'lavender':ring===9&&(m%6<3)?'stitch':ring===9?'lavender':'russet';
    }
    (mixed||C[k]).toArray(col,i*3);
  }
  geo.setAttribute('color',new T.BufferAttribute(col,3));
}
function residentFelt(kind) {
  // The same neutral procedural nap and warm rim as the hatchlings. Bind coordinates
  // keep the material attached to the cloth throughout skinning and morphing.
  const mat=new T.MeshToonMaterial({color:'#ffffff',gradientMap:ramp,vertexColors:true});
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uResidentNap:{value:FELT_NAP},uRim:FOLK.uRim,uRimK:FOLK.uRimK,uNight:FOLK.uNight});
    sh.vertexShader='varying vec3 vResidentP; varying vec3 vResidentN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvResidentP=position; vResidentN=normal;');
    sh.fragmentShader='uniform sampler2D uResidentNap; uniform vec3 uRim; uniform float uRimK,uNight; varying vec3 vResidentP; varying vec3 vResidentN;\n'+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\nvec3 rw=pow(abs(normalize(vResidentN)),vec3(4.)); rw/=max(.001,rw.x+rw.y+rw.z); float nap=texture2D(uResidentNap,vResidentP.yz*2.4).r*rw.x+texture2D(uResidentNap,vResidentP.xz*2.4).r*rw.y+texture2D(uResidentNap,vResidentP.xy*2.4).r*rw.z; diffuseColor.rgb*=.82+.22*nap;')
      .replace('#include <output_fragment>','outgoingLight+=uRim*uRimK*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5)*diffuseColor.rgb; outgoingLight+=diffuseColor.rgb*uNight*.12;\n#include <output_fragment>');
  };
  mat.customProgramCacheKey=()=> 'resident-felt-v1';
  return mat;
}
function morphStage(mesh,prefix,count,value) {
  const dict=mesh.morphTargetDictionary||{}, w=mesh.morphTargetInfluences;
  if(!w)throw Error('missing morph targets '+prefix);
  for(let i=1;i<=count;i++){const j=dict[prefix+'_'+i];if(j===undefined)throw Error('missing '+prefix+'_'+i);w[j]=0;}
  const s=clamp01(value)*count,lo=Math.floor(s),f=s-lo;
  if(lo>0)w[dict[prefix+'_'+lo]]=1-f;
  if(lo<count)w[dict[prefix+'_'+(lo+1)]]=f;
}
function humanCorrectives(r) {
  if(r.cf08)return; // Exact CF-08 modular rig: no legacy corrective targets.
  const l=clamp01(r.bones.LeftUpLeg.rotation.x/-1.35), rr=clamp01(r.bones.RightUpLeg.rotation.x/-1.35), seat=Math.min(l,rr);
  morphStage(r.body,'seat',4,seat);morphStage(r.body,'strideL',4,l-seat);morphStage(r.body,'strideR',4,rr-seat);
}
function setResidentPose(r,pose) {
  for(const b of Object.values(r.bones)){b.quaternion.identity();b.scale.setScalar(1);}
  for(const [name,v] of Object.entries(pose)){
    const b=r.bones[name];if(!b)throw Error('missing resident joint '+name);
    for(const [axis,vec] of [['x',new T.Vector3(1,0,0)],['y',new T.Vector3(0,1,0)],['z',new T.Vector3(0,0,1)]])
      if(v[axis])b.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(vec,v[axis]));
    if(v.s!==undefined)b.scale.setScalar(v.s);
  }
  if(r.kind==='button')for(const n of ['wing.L','wing.R'])morphStage(r.parts[n],'wrap',6,pose[n]?.wrap||0);
  else humanCorrectives(r);
}
function addResidentFace(r) {
  const {body,model,bones,kind}=r,head=bones[kind==='button'?'head':'Head'];
  model.updateMatrixWorld(true);
  const probe=new T.Mesh(body.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));probe.matrixWorld.copy(body.matrixWorld);
  const ray=new T.Raycaster(),dark=toon('#382d34'),white=new T.MeshBasicMaterial({color:'#ffffff'});
  const surface=(x,y)=>{ray.set(new T.Vector3(x,y,3).applyMatrix4(body.matrixWorld),new T.Vector3(0,0,-1).transformDirection(body.matrixWorld));return ray.intersectObject(probe,false)[0]?.point;};
  const place=(m,x,y,lift)=>{const p=surface(x,y);if(!p)return null;p.z+=lift;m.position.copy(head.worldToLocal(p));head.add(m);return m;};
  const bird=kind==='button', eyeY=bird?.12:1.265, eyeX=bird?.20:.145, size=bird?.052:.035;
  for(const sign of [-1,1]){
    const e=place(new T.Mesh(S(size,16,12),dark),sign*eyeX,eyeY,bird?.014:.008);
    if(e){e.scale.set(1,1.28,.48);const hl=new T.Mesh(S(size*.28,8,6),white);hl.position.set(-size*.22,size*.34,size*.39);e.add(hl);}
    const b=place(new T.Mesh(S(bird?.055:.052,12,8),toon(kind==='angler'?'#d3817f':'#e9a1a0')),sign*(bird?.32:.235),bird?-.035:1.15,.005);
    if(b)b.scale.set(1,.55,.23);
  }
  if(!bird){
    const m=place(new T.Mesh(new T.TorusGeometry(.032,.008,6,16,Math.PI),toon('#78504a')),0,1.125,.009);
    if(m)m.rotation.z=Math.PI;
  }
  probe.material.dispose();
}
const CF08_FACE = {eye:'#3c2219', stitch:'#522c1e'};
const CF08_FELT = new Set(['skin','knit','rib','felt-sage','felt-brown','hair-honey','hair-silver','hair-honey-light']);
const cf08Hex = c => '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
function cf08Felt(hex) {
  const m = residentFelt('birdsong'); m.vertexColors = false; m.color.set(hex);
  m.customProgramCacheKey = () => 'resident-felt-v1-flat'; return m;
}
function cf08Line(src, w) { // the same warm storybook outline for the head-fixed pieces
  const m = new T.MeshBasicMaterial({color:'#5b4660', side:T.BackSide});
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normalize(normal) * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'felt-line';
  const o = new T.Mesh(src.geometry, m); o.userData.isOutline = true; o.raycast = () => {}; src.add(o); return o;
}
async function cf08Birdsong() {
  const gltf = await residentGLTF('birdsong'), model = gltf.scene;
  let body = null; const meshes = [];
  model.traverse(o => { if (o.isMesh) meshes.push(o); if (o.isSkinnedMesh && o.name === 'master_body') body = o; });
  if (!body) throw Error('CF-08 body missing');
  const materialRefs=[];
  for (const o of meshes) {
    const src = o.material, name = src.name, srgb = src.userData && src.userData.srgb;
    if (srgb && CF08_FELT.has(name)) o.material = cf08Felt(cf08Hex(srgb));
    else if (srgb) o.material = toon(cf08Hex(srgb));
    else if (name === 'glint') o.material = new T.MeshBasicMaterial({color:'#fff6e8'});
    else o.material = toon(CF08_FACE[name] || '#522c1e');
    if(srgb)materialRefs.push({mesh:o,expected:new T.Color(cf08Hex(srgb))});
    src.dispose();
    o.castShadow = true; o.receiveShadow = false;
    if (o.isSkinnedMesh) { o.frustumCulled = false; if (name !== 'stitch') o.parent.add(skinnedOutline(o, o === body ? .007 : .006)); }
    else if (/^hair/.test(name) || name === 'nose') cf08Line(o, .005);
  }
  const bones = Object.fromEntries(body.skeleton.bones.map(b => [originalNodeName(b), b]));
  const r = {kind:'birdsong', cf08:true, model, body, bones, meshes, materialRefs, parts:{}, clips:gltf.animations, mixer:new T.AnimationMixer(model)};
  r.face = ['eyeLeft','eyeRight','glintLeft','glintRight'].map(n => model.getObjectByName(n));
  if(r.face.some(m=>!m || m.morphTargetDictionary?.closed===undefined) || r.clips.length!==8)throw Error('CF-08 face or clips missing');
  r.blinkClock = -(2.5 + Math.random()*3.5); r.blinks = 0; r.blinkPeak = 0;
  setResidentPose(r, {});
  return r;
}
function updateCF08Face(r,dt) {
  r.mixer.update(dt);
  if(reduce)return;
  r.blinkClock+=dt;
  const t=r.blinkClock, w=t<0?0:t<.09?t/.09:t<.13?1:t<.27?1-(t-.13)/.14:0;
  for(const m of r.face)m.morphTargetInfluences[m.morphTargetDictionary.closed]=w;
  r.blinkPeak=Math.max(r.blinkPeak,Math.min(...r.face.map(m=>m.morphTargetInfluences[m.morphTargetDictionary.closed])));
  if(t>.3){r.blinks++;r.blinkClock=-(2.5+Math.random()*3.5);}
}
function cf08State(r) {
  const meshes=r.meshes; // original CF-08 primitives only; exclude the attached hat and Button.
  const perch=residentModels.button.rig?.model.parent;
  return {body:r.body.name,skinned:meshes.filter(m=>m.isSkinnedMesh).length,
    flatFelt:meshes.filter(m=>m.material.customProgramCacheKey()==='resident-felt-v1-flat').length,
    vertexColors:meshes.some(m=>m.geometry.attributes.color||m.material.vertexColors),
    clips:r.clips.map(c=>c.name),face:r.face.map(m=>m.name),blinks:r.blinks,blinkPeak:r.blinkPeak,
    srgbMaterials:r.materialRefs.length, srgbMatches:r.materialRefs.every(({mesh,expected})=>mesh.material.color.equals(expected)),
    hat:r.hat?.position.toArray(),perched:!!(perch&&perch.parent===r.hat),
    perch:perch?.position.toArray(),season:birdSeason};
}

async function makeResident(kind) {
  const gltf=await residentGLTF(kind), model=gltf.scene;
  let body=null;model.traverse(o=>{if(o.isSkinnedMesh)body=o;});if(!body)throw Error(kind+' has no skinned mesh');
  const bones=Object.fromEntries(body.skeleton.bones.map(b=>[originalNodeName(b),b]));
  const r={kind,model,body,bones,parts:{}};
  residentTint(body.geometry,kind);body.material=residentFelt(kind);body.castShadow=true;body.receiveShadow=false;body.frustumCulled=false;
  const edge=skinnedOutline(body,.007);if(body.morphTargetInfluences){edge.morphTargetInfluences=body.morphTargetInfluences;edge.morphTargetDictionary=body.morphTargetDictionary;}body.parent.add(edge);
  addResidentFace(r);
  if(kind==='button'){
    const wingFile=await residentGLTF('button-wings');
    const parts=[];wingFile.scene.traverse(o=>{if(o.isMesh)parts.push(o);});
    for(const p of parts){
      const n=originalNodeName(p),root=residentWingRoots[n],bone=bones[n];if(!root||!bone)throw Error('unknown wing '+n);
      if(!p.geometry.morphTargetsRelative)throw Error('expected relative wing morphs');
      // The GLB's vertices are in model space. Convert the rest positions to
      // the joint's local frame; relative wrap deltas must remain unchanged.
      residentTint(p.geometry,'wing');
      const pos=p.geometry.attributes.position;
      for(let i=0;i<pos.count;i++)pos.setXYZ(i,pos.getX(i)-root[0],pos.getY(i)-root[1],pos.getZ(i)-root[2]);
      pos.needsUpdate=true;p.geometry.computeBoundingBox();p.geometry.computeBoundingSphere();
      p.position.set(0,0,0);p.quaternion.identity();p.scale.setScalar(1);p.material=residentFelt('wing');p.castShadow=true;p.frustumCulled=false;
      bone.add(p);r.parts[n]=p;
    }
    if(Object.keys(r.parts).length!==2)throw Error('Button needs both wings');
    setResidentPose(r,residentMotion['perch grip']);
  }else setResidentPose(r,{});
  return r;
}
function tagResident(o,kind){o.traverse(p=>{delete p.userData.player;if(kind==='angler'){p.userData.dock=true;p.userData.angler=true;}else{p.userData.hill=true;if(kind==='birdsong')p.userData.birdsong=true;}});}
function installHuman(r,legacy){
  const oldRig=legacy.root.children[0],head=r.bones.Head;
  // Keep the interaction's original height target and the seasonal hat anchors.
  r.model.updateMatrixWorld(true);
  const aim=new T.Group();aim.position.copy(head.worldToLocal(new T.Vector3(0,1.27,.12)));head.add(aim);
  Object.defineProperty(legacy,'head',{configurable:true,get:()=>aim});
  if(r.kind==='birdsong'){
    const hat=new T.Group();hat.position.copy(r.cf08?new T.Vector3(0,.45,-.03):head.worldToLocal(new T.Vector3(0,1.47,0)));hat.scale.setScalar(.84);head.add(hat);
    hat.add(birdHat,birdCap,birdHatTrim);r.hat=hat;
  }else{
    // The bench surface is at .705 in dock coordinates; align the seated pelvis.
    r.model.position.y=.705-legacy.root.position.y+.06-r.bones.Hips.position.y;
    legacy.fishingPose=lift=>{
      setResidentPose(r,{LeftUpLeg:{x:-1.35},RightUpLeg:{x:-1.35},LeftLeg:{x:1.35},RightLeg:{x:1.35},
        LeftArm:{x:-.6-lift*.65},RightArm:{x:-.6-lift*.45},LeftForeArm:{x:-.5},RightForeArm:{x:-.5},Head:{x:.15+lift*.22}});
      legacy.root.updateWorldMatrix(true,true);
      rod.position.copy(legacy.root.worldToLocal(r.bones.LeftHand.getWorldPosition(new T.Vector3())));
      rod.position.y+=.02;rod.position.z+=.025;
    };
  }
  legacy.root.remove(oldRig);legacy.root.add(r.model);tagResident(r.model,r.kind);
  if(r.kind==='angler')legacy.fishingPose(0);
}
function startResidentModels(){
  function fail(n,e){residentModels[n]={state:'failed',error:String(e?.message||e)};console.warn('resident '+n,e);}
  makeResident('angler').then(r=>{installHuman(r,angler);residentModels.angler={state:'ready',rig:r};}).catch(e=>fail('angler',e));
  cf08Birdsong().then(r=>{
    installHuman(r,bird);residentModels.birdsong={state:'ready',rig:r};
    return makeResident('button').then(b=>{
      // Button has no previous live actor on this revision. His approved home is
      // the hat; keep him perched without adding activity schedules or delivery.
      const stand=new T.Group();stand.position.set(-.035,.645,0);r.hat.add(stand);
      b.model.scale.setScalar(.43/1.8995);b.model.position.y=.9519*b.model.scale.y;
      stand.add(b.model);tagResident(b.model,'button');residentModels.button={state:'ready',rig:b};
    }).catch(e=>fail('button',e));
  }).catch(e=>{fail('birdsong',e);fail('button',Error('waiting for Birdsong'))});
}
function residentState(){
  return Object.fromEntries(residentNames.map(n=>{const s=residentModels[n],r=s.rig;
    return [n,{state:s.state,error:s.error,bones:r?Object.keys(r.bones).length:0,colored:!!r?.body.geometry.attributes.color,
      correctives:r&&n!=='button'?Object.keys(r.body.morphTargetDictionary||{}).length:0,wings:r?Object.keys(r.parts):[],...(r?.cf08?{modular:cf08State(r)}:{})}];}));
}
function residentPoseProbe(name,poseName){
  const r=residentModels[name]?.rig;if(!r)return null;
  if(name==='button'){
    const pose=residentMotion[poseName];if(!pose)return null;setResidentPose(r,pose);
    const result=Object.fromEntries(Object.entries(r.parts).map(([n,p])=>[n,Array.from(p.morphTargetInfluences)]));
    setResidentPose(r,residentMotion['perch grip']);return result;
  }
  if(r.cf08)return {}; // CF-08 is tested by the modular replay, not legacy morph weights.
  const a=r.body.morphTargetDictionary,w=r.body.morphTargetInfluences,read=()=>Object.fromEntries(Object.entries(a).map(([k,i])=>[k,w[i]]));
  const previous=Object.fromEntries(Object.entries(r.bones).map(([n,b])=>[n,{q:b.quaternion.clone(),s:b.scale.clone()}]));
  setResidentPose(r,{LeftUpLeg:{x:-.675},RightUpLeg:{x:-.3375}});const result=read();
  for(const [n,v] of Object.entries(previous)){r.bones[n].quaternion.copy(v.q);r.bones[n].scale.copy(v.s);}humanCorrectives(r);return result;
}

// The existing dock actor, kept as a loading fallback until its approved sculpt is ready.
const angler = makePlayer({skin:5, hair:1, sweater:3, style:'crop'});
angler.root.position.set(1.49, .22, .74);
angler.root.rotation.y = -1.75;
dock.add(angler.root);
dockPart(angler.head, new T.CylinderGeometry(.49, .49, .06, 20), '#d6b780', 0, .22, 0);
dockPart(angler.head, new T.CylinderGeometry(.26, .32, .22, 16), '#ddbd86', 0, .33, 0);
dockPart(angler.head, new T.CylinderGeometry(.315, .33, .065, 16), '#49746c', 0, .26, 0);
const rod = new T.Group();
rod.position.set(.32, .78, .27);
angler.root.add(rod);
const pole = dockPart(rod, new T.CylinderGeometry(.014, .035, 1.45, 8), '#8d6845', 0, .51, .51);
pole.rotation.x = Math.PI / 4;
const cork = dockPart(pond, new T.SphereGeometry(.074, 12, 8), '#e8886d', -.22, .09, .83);
const linePositions = new T.Float32BufferAttribute(new Float32Array(6), 3);
const lineGeo = new T.BufferGeometry();
lineGeo.setAttribute('position', linePositions);
const fishingLine = new T.Line(lineGeo, new T.LineBasicMaterial({color:'#927e78'}));
fishingLine.frustumCulled = false;
pond.add(fishingLine);
const rodTip = new T.Vector3();
let anglerPause = 0, anglerTime = 0;
function animateAngler(dt) {
  anglerPause = Math.max(0, anglerPause - dt);
  if (!reduce && anglerPause === 0) anglerTime += dt;
  // Every so often the angler lifts the tip and works a snag out of the line.
  const tug = Math.max(0, Math.sin(anglerTime * .40)) ** 12;
  const lift = .23 * tug * (.65 + .35 * Math.cos(anglerTime * 5));
  const makeRoom = active === 'out' && critter.root.position.distanceTo(dockStand) < 2.5;
  const seatZ = makeRoom ? .57 : .74;
  angler.root.position.z += (seatZ - angler.root.position.z) * (reduce ? 1 : Math.min(1, dt * 2));
  angler.fishingPose(lift);
  rod.rotation.x = -lift;
  cork.position.y = .10 + .016 * Math.sin(anglerTime * 2.3) + .08 * lift;
  rodTip.set(0, 1.02, 1.02).applyEuler(rod.rotation).add(rod.position)
    .applyEuler(angler.root.rotation).add(angler.root.position);
  linePositions.setXYZ(0, rodTip.x, rodTip.y, rodTip.z);
  linePositions.setXYZ(1, cork.position.x, cork.position.y, cork.position.z);
  linePositions.needsUpdate = true;
}
dock.traverse(o => { o.userData.dock = true; });
angler.root.traverse(o => { o.userData.angler = true; });

// Stargazing Hill: select a quiet shoulder of the existing trail without moving
// any original trees, waypoints or ground coverage. All placement is deterministic.
const hillCandidates=[];
for(const i of [9,10]){
  const a=trail[i],b=trail[i+1],side=new T.Vector3().crossVectors(a,b).normalize();
  for(const u of [.32,.58,.78])for(const sign of [-1,1]){
    const bank=arcPoint(a,b,u),center=bank.clone().multiplyScalar(Math.cos(4.1/PR)).addScaledVector(side,sign*PR*Math.sin(4.1/PR));
    const clearance=Math.min(...trees.map(t=>t.position.distanceTo(center)));
    const approachClear=Math.min(...trees.map(t=>Math.min(...[.25,.5,.75].map(k=>t.position.distanceTo(arcPoint(bank,center,k))))));
    hillCandidates.push({center,bank,index:i,score:Math.min(clearance,approachClear+1.15)- (nearTrail(center,3.4)?10:0)});
  }
}
hillCandidates.sort((a,b)=>b.score-a.score);
const hillSite=hillCandidates[0],hill=new T.Group();
hill.position.copy(hillSite.center);
hill.quaternion.setFromUnitVectors(UP,hill.position.clone().normalize());
const hillFront=hillSite.bank.clone().sub(hill.position).applyQuaternion(hill.quaternion.clone().invert());
hill.rotateY(Math.atan2(hillFront.x,hillFront.z));world.add(hill);
const hillPoint=(x,z)=>new T.Vector3(x,0,z).applyQuaternion(hill.quaternion).add(hill.position).setLength(PR);
const hillStand=hillPoint(0,1.55);
const hillApproach=hillPoint(0,2.65);
for(const [x,z,r] of [[-1.05,-.65,.85],[.85,-.75,.75],[.15,-1.55,.65]])
  obstacles.push({p:hillPoint(x,z),r});
const hp=(parent,g,c,x,y,z)=>dockPart(parent,g,c,x,y,z);
const telescope=new T.Group();telescope.position.set(-1.05,-.08,-.65);hill.add(telescope);
for(const a of [0,2.094,4.189]){
  const foot=new T.Vector3(Math.cos(a)*.72,0,Math.sin(a)*.72),top=new T.Vector3(0,1.67,0);
  const leg=hp(telescope,new T.CylinderGeometry(.055,.085,foot.distanceTo(top),8),'#8e6749',0,0,0);
  leg.position.copy(foot).lerp(top,.5);leg.quaternion.setFromUnitVectors(UP,top.clone().sub(foot).normalize());
}
hp(telescope,new T.CylinderGeometry(.19,.23,.22,12),'#be9456',0,1.66,0);
const hillTube=new T.Group();hillTube.position.y=1.83;telescope.add(hillTube);
hp(hillTube,new T.CylinderGeometry(.23,.25,1.86,18),'#47666d',0,0,0).material=toon('#cf9f58');
for(const y of [-.78,.72])hp(hillTube,new T.CylinderGeometry(.29,.29,.13,18),'#e0b76b',0,y,0).material=toon('#9a6a3c');
for(const y of [-.3,.2])hp(hillTube,new T.TorusGeometry(.24,.018,6,20),'#9a6a3c',0,y,0).rotation.x=Math.PI/2;
hp(hillTube,new T.CylinderGeometry(.23,.23,.045,18),'#b0dce2',0,1,0);
hp(hillTube,new T.CylinderGeometry(.12,.15,.26,12),'#96724c',0,-1.02,0);
const hillLens=new T.Vector3(0,1,0);
const bird=makePlayer({skin:2,hair:3,sweater:0,style:'buns'});
bird.root.position.set(.65,-.055,.05);bird.root.rotation.y=-.22;hill.add(bird.root);
const birdRig=bird.root.children[0];
const knit=hp(birdRig,new T.CapsuleGeometry(.33,.22,6,16),'#a881ba',0,.72,0);
for(const y of [.52,.63,.82]){const rib=hp(birdRig,new T.TorusGeometry(.32,.025,6,18),'#d7bddb',0,y,0);rib.rotation.x=Math.PI/2;}
for(const x of [-.13,.13]){
  hp(bird.head,new T.TorusGeometry(.105,.022,8,20),'#805b46',x,-.008,.34);
  hp(birdRig,new T.CylinderGeometry(.12,.105,.27,10),'#647c63',x,.17,0);
}
hp(bird.head,new T.BoxGeometry(.08,.025,.035),'#805b46',0,0,.35);
const birdHat=hp(bird.head,new T.CylinderGeometry(.35,.39,.12,18),'#925d72',0,.26,0);
const birdCap=hp(bird.head,new T.SphereGeometry(.34,18,12,0,Math.PI*2,0,Math.PI/2),'#925d72',0,.29,0);
const birdHatTrim=hp(bird.head,S(.09,10,8),'#f6ddae',.23,.48,0);
const table=new T.Group();table.position.set(.85,-.08,-.75);hill.add(table);
hp(table,new T.CylinderGeometry(.54,.54,.12,18),'#b48a65',0,.74,0).material=folk('#b48a65','wood');
hp(table,new T.CylinderGeometry(.09,.14,.72,10),'#84644e',0,.36,0);
for(const x of [-.23,.23]){
  hp(table,new T.CylinderGeometry(.115,.08,.15,12),'#fff1d8',x,.88,.06);
  hp(table,new T.TorusGeometry(.065,.019,6,12),'#fff1d8',x+.12,.89,.06);
  hp(table,new T.CylinderGeometry(.085,.085,.015,12),'#9a684c',x,.958,.06);
}
const crossword=hp(table,new T.BoxGeometry(.32,.025,.24),'#fff4df',.05,.82,-.24);
const hillLampMat=new T.MeshToonMaterial({color:'#fff1c4',gradientMap:ramp,emissive:'#ffbe66',emissiveIntensity:0});nightGlow.push(hillLampMat);
{const l=FC.lantern(toon('#6a5562'),hillLampMat);l.scale.setScalar(.62);l.position.set(.34,.93,-.2);table.add(l);const h=new T.Sprite(new T.SpriteMaterial({map:FC.tex.glow(),color:'#ffc47a',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));h.scale.setScalar(.8);h.position.set(.34,.93,-.2);h.raycast=()=>{};table.add(h);table.userData.halo=h;}
for(let j=0;j<4;j++)for(let k=0;k<4;k++)if((j+k*3)%5===0)hp(crossword,new T.BoxGeometry(.045,.007,.045),'#776979',(j-1.5)*.06,.016,(k-1.5)*.045);
const chair=new T.Group();chair.position.set(.15,-.12,-1.55);hill.add(chair);
hp(chair,new T.BoxGeometry(.65,.12,.64),'#b18b6d',0,.46,0).material=folk('#b18b6d','wood');
hp(chair,new T.BoxGeometry(.65,.58,.12),'#b18b6d',0,.78,-.29).material=folk('#b18b6d','wood');
{const throwRug=hp(chair,new T.BoxGeometry(.5,.5,.03),'#b48fc4',.05,.8,-.21);throwRug.material=folk('#a98ac0','weave');throwRug.rotation.x=-.12;}
for(const x of [-.24,.24])for(const z of [-.24,.24])hp(chair,new T.BoxGeometry(.075,.46,.075),'#84644e',x,.23,z);
for(const x of [-.22,.22]){const slipper=hp(chair,S(.22,12,8),'#9a7baa',x,.09,.55);slipper.scale.set(.7,.4,1.35);}
const yarn=hp(chair,S(.15,12,10),'#e5b0b5',-.18,.62,.02);
for(const a of [-.6,.6]){const needle=hp(chair,new T.CylinderGeometry(.014,.014,.58,6),'#d9b57e',.07,.72,.02);needle.rotation.z=a;}
hill.traverse(o=>{o.userData.hill=true;delete o.userData.player;});
bird.root.traverse(o=>{o.userData.birdsong=true;});
startResidentModels();
let hillKnown=false,birdTalkCount=0,birdSeason='';
function animateHill(dt){
  const se=seasonNow();
  if(se!==birdSeason){birdSeason=se;const colors={winter:'#788ea8',spring:'#ae779c',summer:'#d0a364',autumn:'#925d72'};birdHat.material=folk(colors[se]||colors.autumn,'felt');birdCap.material=birdHat.material;}
  hillTube.rotation.z=-.92+night*.32;
  hillTube.rotation.y=reduce?0:Math.sin(t*.24)*.06;
  const r=residentModels.birdsong.rig;if(r){if(r.cf08)updateCF08Face(r,dt);else humanCorrectives(r);}
  if(active==='out'&&player.root.position.distanceTo(hillStand)<2.2)hillKnown=true;
}
// Orchard: paired apple trees flank the existing return trail. Select the
// clearest existing segment, preserving all original terrain and waypoints.
const orchardSites=[];
for(const index of [16,17,18,19,20]){
  const a=trail[index],b=trail[index+1],side=new T.Vector3().crossVectors(a,b).normalize();
  for(const u of [.35,.5,.65]){
    const center=arcPoint(a,b,u),up=center.clone().normalize();
    const forward=b.clone().sub(up.clone().multiplyScalar(b.dot(up))).normalize();
    const point=(x,z)=>center.clone().addScaledVector(side,x).addScaledVector(forward,z).setLength(PR);
    for(const width of [2.65,3.1,3.5]){
      const rows=[-1,1].flatMap(sign=>[-1.6,1.6].map(z=>point(sign*width,z)));
      for(const sign of [-1,1]){
        const signPoint=point(sign*1.65,0);
        const clearance=Math.min(...rows.map(p=>Math.min(...trees.map(tr=>tr.position.distanceTo(p)))));
        const pathClear=Math.min(...rows.map(p=>Math.min(...trailSamples.map(q=>q.distanceTo(p)))));
        const signClear=Math.min(...trees.map(tr=>tr.position.distanceTo(signPoint)));
        const signPath=Math.min(...trailSamples.map(q=>q.distanceTo(signPoint)));
        orchardSites.push({index,center,forward,rows,signPoint,clearance,pathClear,signClear,signPath,
          score:Math.min(clearance-2.2,pathClear-2.15,signClear-1.6,signPath-1.15)});
      }
    }
  }
}
orchardSites.sort((a,b)=>b.score-a.score);
const orchardSite=orchardSites[0],orchard=new T.Group();
orchard.position.copy(orchardSite.center);world.add(orchard);
const orchardTrees=[];
for(const p of orchardSite.rows){
  const tr=makeTree('apple',true,true,orchardTrees.length);tr.scale.setScalar(.9);tr.position.copy(p);
  tr.quaternion.setFromUnitVectors(UP,p.clone().normalize());
  tr.rotateY(orchardTrees.length*.9);
  tr.userData.orchardApple=true;world.add(tr);trees.push(tr);orchardTrees.push(tr);
  obstacles.push({p:p.clone(),r:.86});
}
// A small wooden wayfinding sign sits off the walking corridor. Its two
// illustrated faces identify the orchard from either direction.
const orchardSign=new T.Group();
orchardSign.position.copy(orchardSite.signPoint).sub(orchard.position);
orchardSign.quaternion.setFromUnitVectors(UP,orchardSite.signPoint.clone().normalize());
const signForward=orchardSite.forward.clone().applyQuaternion(orchardSign.quaternion.clone().invert());
orchardSign.rotateY(Math.atan2(signForward.x,signForward.z));
orchard.add(orchardSign);
dockPart(orchardSign,new T.CylinderGeometry(.075,.10,1.4,8),'#987657',0,.7,0).material=folk('#987657','wood');
{const board=dockPart(orchardSign,new T.BoxGeometry(1.12,.58,.13),'#bd9269',0,1.31,0);board.material=folk('#b98d68','wood');outline(board,.02);const cap=dockPart(orchardSign,new T.CylinderGeometry(.08,.08,1.2,8),'#a57b58',0,1.62,0);cap.rotation.z=Math.PI/2;cap.material=folk('#a57b58','wood');}
const orchardLabel=document.createElement('canvas');orchardLabel.width=256;orchardLabel.height=128;
const orchardInk=orchardLabel.getContext('2d');
orchardInk.fillStyle='#f4dcb0';orchardInk.fillRect(0,0,256,128);for(let i=0;i<9;i++){orchardInk.strokeStyle='rgba(150,110,70,.18)';orchardInk.lineWidth=2;orchardInk.beginPath();orchardInk.moveTo(0,8+i*14);orchardInk.bezierCurveTo(80,4+i*14,170,14+i*14,256,8+i*14);orchardInk.stroke();}
orchardInk.strokeStyle='#8a9a5a';orchardInk.fillStyle='#93a865';orchardInk.lineWidth=3;for(const d of [-1,1]){orchardInk.beginPath();orchardInk.moveTo(128+d*30,104);orchardInk.quadraticCurveTo(128+d*95,104,128+d*112,64);orchardInk.stroke();for(let k=0;k<5;k++){const t=k/5,x=128+d*(38+t*72),y=104-t*t*36;orchardInk.beginPath();orchardInk.ellipse(x,y-6,7,3.5,d*(.6+t),0,Math.PI*2);orchardInk.fill();}}
orchardInk.fillStyle='#6b4a3a';orchardInk.font='bold 38px Georgia, serif';orchardInk.textAlign='center';orchardInk.fillText('Orchard',128,48);
orchardInk.fillStyle='#b75e59';orchardInk.beginPath();orchardInk.arc(128,86,15,0,Math.PI*2);orchardInk.fill();
orchardInk.strokeStyle='#74543f';orchardInk.lineWidth=5;orchardInk.beginPath();orchardInk.moveTo(128,73);orchardInk.lineTo(132,63);orchardInk.stroke();
const orchardTexture=new T.CanvasTexture(orchardLabel);
for(const sign of [-1,1]){
  const panel=new T.Mesh(new T.PlaneGeometry(1.04,.51),new T.MeshBasicMaterial({map:orchardTexture}));
  panel.position.set(0,1.31,sign*.071);if(sign<0)panel.rotation.y=Math.PI;orchardSign.add(panel);
}
// Original miniature orchard props on the outer side of the accepted tree rows.
const orchardWood='#ab8059',orchardStoredFruit=[];
function orchardDetail(row,build){const p=orchardSite.rows[row],up=p.clone().normalize(),out=p.clone().sub(orchardSite.center);out.addScaledVector(up,-out.dot(up)).normalize();const q=p.clone().addScaledVector(out,.78).setLength(PR),g=new T.Group();g.position.copy(q).sub(orchard.position);g.quaternion.setFromUnitVectors(UP,q.clone().normalize());orchard.add(g);build(g);}
orchardDetail(0,g=>{const b=mk(new T.CylinderGeometry(.37,.27,.32,16),'#b98b56',{line:false});b.material=folk('#c99a62','weave');b.material.map=b.material.map.clone();b.material.map.repeat.set(6,2);b.material.map.needsUpdate=true;b.position.y=.18;g.add(b);for(const [y,r] of [[.09,.29],[.17,.32],[.25,.35],[.34,.38]]){const ring=mk(new T.TorusGeometry(r,.023,5,18),'#d7aa70',{line:false,cast:false});ring.rotation.x=Math.PI/2;ring.position.y=y;g.add(ring);}const handle=mk(new T.TorusGeometry(.33,.035,6,16,Math.PI),'#bb8c56',{line:false});handle.position.y=.34;g.add(handle);const cloth=new T.Mesh(new T.PlaneGeometry(.34,.3),toon('#f3e6d6',{side:T.DoubleSide}));cloth.position.set(.2,.3,.26);cloth.rotation.set(-.3,.6,.1);g.add(cloth);for(let i=0;i<5;i++){const a=i*1.257,f=new T.Mesh(FC.APPLE,toon(i%2?'#dca85e':'#c96872'));f.scale.setScalar(.11);f.castShadow=true;f.position.set(Math.cos(a)*.18,.38,Math.sin(a)*.18);f.rotation.set(i*.4,i,0);g.add(f);orchardStoredFruit.push(f);}});
orchardDetail(2,g=>{const seat=dockPart(g,new T.CapsuleGeometry(.07,.86,4,10),orchardWood,0,.36,0);seat.rotation.z=Math.PI/2;seat.scale.set(1,1,2.4);seat.material=folk('#b0835c','wood');outline(seat,.02);for(const x of [-.34,.34]){const leg=dockPart(g,new T.CylinderGeometry(.06,.07,.32,8),'#8f6c50',x,.16,0);leg.material=folk('#8f6c50','wood');}});
const orchardFence=g=>{for(const x of [-.4,.4]){const post=dockPart(g,new T.CylinderGeometry(.055,.065,.52,8),'#927253',x,.26,0);post.material=folk('#9a7656','wood');const top=dockPart(g,S(.06,8,6),'#9a7656',x,.53,0);top.material=post.material;}for(const y of [.18,.36]){const rail=dockPart(g,new T.CapsuleGeometry(.035,.78,3,6),orchardWood,0,y,0);rail.rotation.z=Math.PI/2;rail.material=folk('#b0835c','wood');}};
orchardDetail(3,orchardFence);orchardDetail(1,orchardFence);
{const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3();for(let i=0;i<grassPoints.length;i++){if(grassPoints[i].distanceToSquared(orchard.position)>25)continue;grassInstances.getMatrixAt(i,m);m.decompose(p,q,sc);sc.y*=.56;m.compose(p,q,sc);grassInstances.setMatrixAt(i,m);}grassInstances.instanceMatrix.needsUpdate=true;}
orchard.traverse(o=>{o.userData.orchard=true;});
// Celestial Folkcraft flora. Everything below uses its own seeds and runs after every
// landmark site (hill, orchard, pond, cottage) is fixed, so no layout randomness, landmark
// position, route or hit target changes. Decorative clusters are instanced and never tappable.
const folkPlants=[],flora={};
{
  const rnd=landscapeRandom(261126),d=new T.Object3D(),q0=new T.Vector3();
  const frame=q=>{const up=q.clone().normalize(),e1=new T.Vector3().crossVectors(Math.abs(up.y)>.9?new T.Vector3(1,0,0):UP,up).normalize();return {up,e1,e2:new T.Vector3().crossVectors(up,e1)};};
  const around=(p,dist,a)=>{const f=frame(p);return p.clone().addScaledVector(f.e1,Math.cos(a)*dist).addScaledVector(f.e2,Math.sin(a)*dist).setLength(PR);};
  const blocked=(q,pad=0)=>nearTrail(q,.95+pad)||onPondOrDock(q)||q.distanceTo(cottage.position)<3.3+pad||q.distanceTo(hill.position)<2.4||q.distanceTo(hillApproach)<1.7||q.distanceTo(orchard.position)<1.4||q.distanceTo(orchardSite.signPoint)<.9||q.distanceTo(dockEntrance)<1.6;
  const put=(inst,i,q,sx,sy,sz,lift=0,yaw=rnd()*6.28)=>{d.position.copy(q).setLength(PR+lift);d.quaternion.setFromUnitVectors(UP,q.clone().normalize());d.rotateY(yaw);d.scale.set(sx,sy,sz);d.updateMatrix();inst.setMatrixAt(i,d.matrix);};
  // Lantern willows lean over the far pond bank, framing the dock without touching its approach.
  for(const [a,dist,sc] of [[3.55,3.35,1.05],[4.45,3.15,.92],[2.75,3.5,.85]]){const local=new T.Vector3(Math.cos(a)*dist,0,Math.sin(a)*dist),p=local.applyQuaternion(pond.quaternion).add(pond.position).setLength(PR);
    if(nearTrail(p,1.7)||p.distanceTo(dockEntrance)<2.6)continue;const tr=makeTree('lilac',false,false,Math.round(a)%4);tr.scale.setScalar(sc);tr.position.copy(p);tr.quaternion.setFromUnitVectors(UP,p.clone().normalize());tr.rotateY(a);world.add(tr);trees.push(tr);obstacles.push({p:p.clone(),r:.95*sc});}
  // More woodland in the quiet stretches between destinations (both hemispheres).
  const kinds=['round','round','round','blossom','lilac','round','apple'];let added=0;
  for(let i=0;i<420&&added<46;i++){
    const p=globePoint(i,420);p.applyAxisAngle(new T.Vector3(.3,1,.2).normalize(),.37).setLength(PR);
    if(!canPlantTree(p)||p.distanceTo(hill.position)<6.2||p.distanceTo(orchard.position)<5.2||p.distanceTo(pond.position)<7.5||p.distanceTo(cottage.position)<6.5||nearTrail(p,2.1))continue;
    const field=region(p);if(rnd()>(field>.2?.7:field>-.5?.34:.1))continue;
    const kind=kinds[Math.floor(rnd()*kinds.length)],sc=.78+rnd()*.42,tr=makeTree(kind,true,false,treeVariantOf(p));tr.scale.setScalar(sc);tr.position.copy(p);tr.quaternion.setFromUnitVectors(UP,p.clone().normalize());tr.rotateY(rnd()*6.28);world.add(tr);trees.push(tr);obstacles.push({p:p.clone(),r:.95*sc});added++;
  }
  // Moonleaf shrubs at woodland edges and around clearings (two shapes, one draw call each).
  const shrubMat=folkFoliage(new T.MeshToonMaterial({color:'#8fae70',vertexColors:true,gradientMap:ramp,side:T.DoubleSide,map:FC.tex.feltLeaf()}));
  const shrubs=[0,1].map(k=>new T.InstancedMesh(FC.shrub(70+k*13),shrubMat,70));const sCount=[0,0];
  const anchors=trees.filter((_,i)=>i%2===0).map(t=>({p:t.position,clear:false})).concat(clearings.map(c=>({p:c,clear:true})));
  for(const {p,clear:isClear} of anchors){const n=1+Math.floor(rnd()*3),base=rnd()*6.28;
    for(let k=0;k<n;k++){const q=around(p,(isClear?3.1:1.45)+rnd()*.6,base+k*(isClear?1.1:.55));if(blocked(q,.15))continue;const j=k%2;if(sCount[j]>=70)continue;const sc=.75+rnd()*.6;put(shrubs[j],sCount[j]++,q,sc,sc*(.8+rnd()*.3),sc,-.04);}}
  shrubs.forEach((m,j)=>{m.frustumCulled=false;m.count=sCount[j];m.castShadow=true;m.receiveShadow=true;world.add(m);});
  // Mushroom clusters at woodland roots, away from home; caps glow faintly after dark.
  const mush=FC.mushroom(),capMat=new T.MeshToonMaterial({color:'#ffffff',vertexColors:true,gradientMap:ramp,emissive:'#ffb98a',emissiveIntensity:0}),caps=new T.InstancedMesh(mush.cap,capMat,150),stems=new T.InstancedMesh(mush.stem,new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp}),150);
  let mc=0;const capColors=['#d9707a','#f0d3a8','#b9a0d8','#e88f6a'];
  trees.forEach((t,ti)=>{if(ti%3!==1||t.position.distanceTo(cottage.position)<8)return;const base=rnd()*6.28,col=new T.Color(capColors[ti%4]);
    for(let k=0;k<4&&mc<150;k++){const q=around(t.position,.95+rnd()*.35,base+k*.5);if(blocked(q))continue;const sc=.6+rnd()*.7;put(caps,mc,q,sc,sc,sc);stems.setMatrixAt(mc,d.matrix);caps.setColorAt(mc,col);mc++;}});
  caps.count=stems.count=mc;caps.frustumCulled=stems.frustumCulled=false;caps.castShadow=true;world.add(caps,stems);flora.mushroomCap=capMat;flora.mushrooms=[caps,stems];
  // Clover beds: thick around the orchard rows and in drifts at path edges.
  const cloverMat=new T.MeshToonMaterial({color:'#86b46c',gradientMap:ramp,side:T.DoubleSide,map:FC.tex.feltLeaf()}),clover=new T.InstancedMesh(FC.clover(),cloverMat,520);let cc=0;
  for(const p of orchardSite.rows)for(let k=0;k<26;k++){const q=around(p,.4+rnd()*1.3,rnd()*6.28);if(nearTrail(q,.55)||q.distanceTo(orchardSite.signPoint)<.5)continue;const sc=.8+rnd()*.7;put(clover,cc++,q,sc,sc,sc);}
  for(let i=0;i<trailSamples.length&&cc<520;i+=3){const p=trailSamples[i],f=frame(p);for(const side of [-1,1]){if(rnd()<.45)continue;const q=p.clone().addScaledVector(f.e1,side*(.8+rnd()*.5)).addScaledVector(f.e2,(rnd()-.5)*.6).setLength(PR);if(onPondOrDock(q)||q.distanceTo(cottage.position)<2.9)continue;const sc=.7+rnd()*.6;put(clover,cc++,q,sc,sc,sc);}}
  clover.count=cc;clover.frustumCulled=false;clover.receiveShadow=true;world.add(clover);
  // Mossy stones: a few at woodland edges, on the hill shoulder and along the far trail.
  const mossStones=new T.InstancedMesh(FC.mossStone(57),folk('#dcd2dc','stone',{vertexColors:true}),48);let ms=0;
  for(let i=0;i<trailSamples.length&&ms<30;i+=11){const p=trailSamples[i],f=frame(p),q=p.clone().addScaledVector(f.e1,(rnd()<.5?-1:1)*(1.25+rnd()*.5)).setLength(PR);if(blocked(q,.1))continue;const sc=.45+rnd()*.55;put(mossStones,ms++,q,sc,sc*.85,sc,-.05);}
  for(let k=0;k<7;k++){const q=around(hill.position,2.8+rnd()*.7,k*.9+.3);if(blocked(q,.2))continue;const sc=.5+rnd()*.5;put(mossStones,ms++,q,sc,sc,sc,-.05);}
  mossStones.count=ms;mossStones.frustumCulled=false;mossStones.castShadow=mossStones.receiveShadow=true;world.add(mossStones);
  // Flower colonies: lavender by home and on the hill, daisies in the meadows, bells in the woods.
  const slots=flowerSlots.slice();
  for(const s of flowerSlots){const p=s.g.position;for(let k=0;k<2;k++){const q=around(p,.22+rnd()*.25,rnd()*6.28);if(blocked(q,-.35))continue;slots.push({q,c:s.c,kind:s.kind,anchor:s.g});}}
  const colony=(center,kind,colors,n,spread)=>{for(let k=0;k<n;k++){const q=around(center,Math.sqrt(rnd())*spread,rnd()*6.28);if(blocked(q,-.25))continue;slots.push({q,c:colors[k%colors.length],kind,colony:true});}};
  for(let i=0;i<64;i++){const p=globePoint(i*7+3,460);p.applyAxisAngle(new T.Vector3(1,.2,0).normalize(),.9).setLength(PR);if(blocked(p,.3)||trees.some(t=>t.position.distanceTo(p)<1.1))continue;const f=region(p),kind=f>.4?1:f<-.4?2:0;colony(p,kind,kind===2?['#b79be6','#a58bd8']:kind===1?['#c8b0f0','#f3c7dd','#ffffff']:['#ffffff','#fff0b0','#f39bb6'],6+Math.floor(rnd()*5),.9);}
  for(let k=0;k<9;k++){colony(around(hill.position,3+rnd()*.8,k*.7),k%2?2:0,['#b79be6','#ffffff','#f6b8cf'],7,.8);}
  for(let k=0;k<26;k++){const a=.9+k/26*4.5,rr=2.15+rnd()*.55,q=hillPoint(Math.sin(a)*rr,Math.cos(a)*rr);if(nearTrail(q,.75)||q.distanceTo(hillApproach)<1.3||q.distanceTo(hillStand)<1.1)continue;slots.push({q,c:['#b79be6','#ffffff','#f6b8cf','#fff0b0'][k%4],kind:k%3===0?2:0,colony:true});}
  {const m=new T.Matrix4(),pp=new T.Vector3(),qq=new T.Quaternion(),sc=new T.Vector3();for(let i=0;i<grassPoints.length;i++){if(grassPoints[i].distanceToSquared(hill.position)>10)continue;grassInstances.getMatrixAt(i,m);m.decompose(pp,qq,sc);sc.y*=.6;m.compose(pp,qq,sc);grassInstances.setMatrixAt(i,m);}grassInstances.instanceMatrix.needsUpdate=true;}
  for(const [th,ph] of [[17,140],[16,215],[19,95],[15,300],[18,30]])colony(surf(th,ph),2,['#b79be6','#c9b1f2','#9e86d6'],7,.7);
  const heads=FLOWER_KINDS.map(k=>new T.InstancedMesh(k.petal,new T.MeshToonMaterial({color:'#ffffff',gradientMap:ramp,side:T.DoubleSide}),slots.length));
  const rests=FLOWER_KINDS.map(k=>new T.InstancedMesh(k.rest,new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:T.DoubleSide}),slots.length));
  for(const s of slots){if(s.g){s.g.updateMatrix();s.matrix=s.g.matrix.clone();}else{const sc=.85+rnd()*.4;put(heads[0],0,s.q,sc,sc*(.85+rnd()*.35),sc);s.matrix=d.matrix.clone();}s.color=new T.Color(s.c);}
  heads.forEach(m=>m.setColorAt(0,new T.Color()));flora.flowers={heads,rests,slots};
  heads.concat(rests).forEach(m=>{m.receiveShadow=true;m.frustumCulled=false;m.material.onBeforeCompile=sh=>{sh.uniforms.uBloom=FOLK.uBloom;sh.vertexShader='uniform float uBloom;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed *= uBloom;');};m.material.customProgramCacheKey=()=>'folk-bloom';world.add(m);});
  folkPlants.push(...shrubs,clover);
}
// Rebuild visible flower instances for the season (anchors keep their old visibility rule).
function layoutFlowers(se){
  const {heads,rests,slots}=flora.flowers,count=[0,0,0];
  slots.forEach((s,i)=>{const anchorIdx=s.g?flowers.indexOf(s.g):s.anchor?flowers.indexOf(s.anchor):i;
    const keep=se==='winter'?anchorIdx%6===0&&!s.colony:se==='autumn'?(s.colony?i%3!==0:anchorIdx%2===0):true;if(!keep)return;
    const k=s.kind,n=count[k]++;heads[k].setMatrixAt(n,s.matrix);rests[k].setMatrixAt(n,s.matrix);heads[k].setColorAt(n,se==='autumn'&&s.colony?s.color.clone().lerp(new T.Color('#e7a56a'),.35):s.color);});
  heads.forEach((m,k)=>{m.count=rests[k].count=count[k];m.instanceMatrix.needsUpdate=rests[k].instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;});
}
obstacles.push({p:orchardSite.signPoint.clone(),r:.42});
let orchardKnown=false;
function updateOrchard(){
  if(active==='out'&&player.root.position.distanceTo(orchard.position)<2.2)orchardKnown=true;
}
const player = makePlayer(); player.root.scale.setScalar(1.25);
const DOOR_OUT = surf(Math.atan2(2.98, PR) * 180 / Math.PI, 180);
place(player.root, 18, 180, 0);
const me = {path:[], moving:false, pending:null};

/* ---------- Your companion: wanders, but never strays far from you ---------- */
const pal = {path:[], wait:1};
function companionTick(t, dt, insideNow) {
  if (!critter || !critter.root.parent || active === 'hatch' || active === 'entry') return;
  let moving = false;
  const step = insideNow ? stepPlane : stepSphere;
  const far = critter.root.position.distanceTo(player.root.position);
  if (far > 4.5 && !pal.chasing && !critter.sleep) { pal.atFav = false; pal.goingFav = false; pal.path = insideNow ? routeIn(critter.root.position, player.root.position) : [player.root.position.clone()]; pal.chasing = true; pal.wait = 0; }
  if (pal.wait > 0) pal.wait -= dt;
  else if (!pal.path.length && (critter.sleep = false, hab.zoom = 0, habitPick(insideNow))) { /* a habit took over */ }
  else if (!pal.path.length) {
    const fav = insideNow ? favoriteSpot() : null;
    pal.atFav = false; pal.goingFav = !!(fav && Math.random() < .5);
    if (pal.goingFav) pal.path = insideNow ? routeIn(critter.root.position, fav) : [fav];
    else {
      const base = player.root.position.clone(), up = insideNow ? UP : base.clone().normalize();
      const side = new T.Vector3(Math.random() - .5, 0, Math.random() - .5); side.sub(up.clone().multiplyScalar(side.dot(up))).setLength(1.4 + Math.random() * 1.8);
      const dest = base.add(side); pal.path = insideNow ? routeIn(critter.root.position, dest) : [pushOut(dest)];
    }
  } else {
    if (pal.chasing) { if (!insideNow) {
      const from=critter.root.position, target=player.root.position;
      const fromDeck=projectOntoDock(from.clone()), toDeck=projectOntoDock(target.clone());
      // Follow the bank-side ramp instead of cutting across the water.
      const viaRamp=(fromDeck!==toDeck)&&from.distanceTo(dockEntrance)>.8;
      pal.path[0].copy(viaRamp?dockEntrance:target);
    } if (far < 1.8) { pal.path = []; pal.chasing = false; pal.wait = 1.5 + Math.random() * 2; } }
    if (pal.path.length && step(critter.root, pal.path[0], hab.zoom ? 5 : pal.chasing ? 3.2 : 1.4, dt)) { pal.path.shift(); if (!pal.path.length) { pal.chasing = false; pal.wait = 2 + Math.random() * 3.5; pal.atFav = pal.goingFav; hab.zoom = 0; if (hab.gift) giftDelivered(); } }
    else moving = !!pal.path.length;
  }
  if (!insideNow) { const up = critter.root.position.clone().normalize(), cur = UP.clone().applyQuaternion(critter.root.quaternion); critter.root.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(cur, up)); }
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
const dockHalo = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:'#ffcf83', transparent:true, depthWrite:false, blending:T.AdditiveBlending}));
dockHalo.scale.setScalar(1.10);
dockHalo.raycast = () => {};
dockLamp.add(dockHalo);
for (let i = 0; i < 40; i++) { const s = new T.Sprite(new T.SpriteMaterial({map:glowTex, transparent:true, depthWrite:false, blending:T.AdditiveBlending})); s.material.color.set('#ffe7a0'); s.scale.setScalar(.3); s.userData = {th:8 + Math.random() * 30, ph:Math.random() * 360, h:.5 + Math.random() * 1.6, sp:.2 + Math.random() * .5, o:Math.random() * 10}; world.add(s); fireflies.push(s); }

/* ---------- Sky: real sun and moon for your place and time ---------- */
const skyU = {top:{value:new T.Color()}, bottom:{value:new T.Color()}, glowC:{value:new T.Color()}, sunDir:{value:new T.Vector3()}, band:{value:new T.Color()}};
// Painted sky: zenith-to-horizon wash with a soft warm/pearl band low on the horizon.
const sky = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({side:T.BackSide, depthWrite:false, uniforms:skyU,
  vertexShader:'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader:'uniform vec3 top, bottom, glowC, sunDir, band; varying vec3 vP; void main(){ float h = clamp(vP.y * .5 + .5, 0., 1.); vec3 c = mix(bottom, top, pow(smoothstep(.38, 1., h), .8)); c = mix(c, band, exp(-pow((h - .5) * 9., 2.)) * .55); float g = pow(max(dot(vP, sunDir), 0.), 8.); gl_FragColor = vec4(c + glowC * g * .45, 1.); }'}));
scene.add(sky);
// Stars of several sizes that breathe slowly (twinkle is skipped with reduced motion).
const starU={uO:{value:0},uT:{value:0}};
const stars = (() => { const g = new T.BufferGeometry(), p = [], sz = [], ph = [], r = FC.rng(4242); for (let i = 0; i < 900; i++) { const v = new T.Vector3(r() * 2 - 1, r() * 1.1 - .1, r() * 2 - 1).normalize().multiplyScalar(360); p.push(v.x, v.y, v.z); const k = r(); sz.push(k > .97 ? 5.5 : k > .85 ? 3.4 : 1.8 + r()); ph.push(r() * 6.28); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aSize', new T.Float32BufferAttribute(sz, 1)); g.setAttribute('aPh', new T.Float32BufferAttribute(ph, 1));
  const m = new T.ShaderMaterial({uniforms:starU, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader:'attribute float aSize, aPh; uniform float uT; varying float vA; void main(){ vA = .65 + .35 * sin(uT * 1.3 + aPh); gl_PointSize = aSize * (.85 + .15 * vA) * '+Math.min(devicePixelRatio||1,2).toFixed(1)+'; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader:'uniform float uO; varying float vA; void main(){ vec2 q = gl_PointCoord - .5; float d = length(q); float a = smoothstep(.5, .0, d) + smoothstep(.06, .0, abs(q.x)) * smoothstep(.5, .1, d) * .5 + smoothstep(.06, .0, abs(q.y)) * smoothstep(.5, .1, d) * .5; gl_FragColor = vec4(vec3(1., .97, .88), a * vA * uO); }'});
  const pts = new T.Points(g, m); pts.frustumCulled = false; return pts; })();
stars.material.opacity = 0; // compatibility: night strength is mirrored into the uniform
scene.add(stars);
// Soft painted clouds low on the horizon, carried with the local sky.
const clouds=[];
for(let i=0;i<9;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:FC.tex.cloud(3+i%4),transparent:true,depthWrite:false,fog:false,opacity:.75}));const a=i/9*Math.PI*2+.3,el=.05+((i*7)%5)*.035;sp.position.set(Math.sin(a)*300*Math.cos(el),300*Math.sin(el),-Math.cos(a)*300*Math.cos(el));sp.scale.set(150+(i%3)*40,62+(i%2)*16,1);sp.raycast=()=>{};sky.add(sp);clouds.push(sp);}
// Astral Horizon: a thin luminous rim around the whole planet, seen mainly at globe zoom.
const haloU={uC:{value:new T.Color('#c9b8ff')},uA:{value:0}};
const halo=new T.Mesh(new T.SphereGeometry(PR*1.1,64,48),new T.ShaderMaterial({uniforms:haloU,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader:'uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = 1. - abs(dot(vN, vV)); float fade = 1. - smoothstep(.6, 1., f); float a = smoothstep(.38, .62, f) * fade * fade; gl_FragColor = vec4(uC, a * uA); }'}));
halo.raycast=()=>{};scene.add(halo);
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
const sunLocal=new T.Vector3(),moonLocal=new T.Vector3(),keyLocal=new T.Vector3();
function placeLocalSky(){
  // Carry the garden's symbolic time of day and nearby shadows with the walker.
  const up=player.root.position.clone().normalize(),frame=camFrame;
  sky.quaternion.copy(frame);stars.quaternion.copy(frame);
  sunDisc.position.copy(sunLocal).applyQuaternion(frame);if(moonDisc)moonDisc.position.copy(moonLocal).applyQuaternion(frame);
  SUN_DIR.copy(keyLocal).applyQuaternion(frame);sunLight.target.position.copy(player.root.position);
  sunLight.position.copy(SUN_DIR).multiplyScalar(40).add(sunLight.target.position);hemi.position.copy(up);
  // Little Universe framing: as the camera pulls back to the whole globe, the key and sky fill
  // swing toward the viewer, like a lamp over a tabletop diorama. Shadows tuck behind the
  // trees instead of streaking across the curve; walking-scale light is untouched.
  const k=Math.min(1,Math.max(0,(cam.dist-20)/16));
  if(k>0){const view=camera.position.clone().normalize(),dir=SUN_DIR.clone().lerp(view.clone().addScaledVector(up,.35).normalize(),k).normalize();
    sunLight.target.position.lerp(new T.Vector3(),k);sunLight.position.copy(dir).multiplyScalar(40).add(sunLight.target.position);hemi.position.copy(up.clone().lerp(view,k).normalize());}
}
function updateOutdoorFurLight(){FUR_LIGHT.value.copy(sunLight.color).multiplyScalar(sunLight.intensity);FUR_AMB.value.copy(hemi.color).multiplyScalar(hemi.intensity*.82).add(globeFill.color.clone().multiplyScalar(globeFill.intensity*.85));}
function phaseName(p) { return p < 10 || p > 350 ? 'new moon' : p < 80 ? 'waxing crescent' : p < 100 ? 'first quarter moon' : p < 170 ? 'waxing gibbous' : p < 190 ? 'full moon' : p < 260 ? 'waning gibbous' : p < 280 ? 'last quarter moon' : 'waning crescent'; }
function updateSky(date) {
  const sEq = AE.Equator('Sun', date, observer, true, true), sH = AE.Horizon(date, observer, sEq.ra, sEq.dec, 'normal');
  const mEq = AE.Equator('Moon', date, observer, true, true), mH = AE.Horizon(date, observer, mEq.ra, mEq.dec, 'normal');
  const phase = AE.MoonPhase(date);
  const sAlt = sH.altitude;
  const day = Math.min(1, Math.max(0, (sAlt + 4) / 14)), dusk = Math.max(0, 1 - Math.abs(sAlt - 1) / 9);
  night = 1 - Math.min(1, Math.max(0, (sAlt + 10) / 12));
  const top = lerpC('#1b1f52', '#6aa6e6', day).lerp(new T.Color('#5e57b0'), dusk * .55);
  const bottom = lerpC('#3a3878', '#bcd7f2', day).lerp(new T.Color('#f6a59a'), dusk * .8);
  skyU.top.value.copy(top); skyU.bottom.value.copy(bottom); skyU.band.value.copy(lerpC('#5d4f9c', '#fbeedd', day).lerp(new T.Color('#ffc08e'), dusk * .8));
  const sd = horizonDir(sAlt, sH.azimuth, 1); skyU.sunDir.value.copy(sd); skyU.glowC.value.copy(lerpC('#000000', '#ffd2a8', Math.max(dusk, day * .4)));
  sunLocal.copy(horizonDir(sAlt,sH.azimuth,300));sunDisc.visible=sAlt>-6;
  drawMoon(phase);moonLocal.copy(horizonDir(mH.altitude,mH.azimuth,300));moonDisc.visible=mH.altitude>-4;
  stars.material.opacity = night * .95; starU.uO.value = night * .95;
  // The key follows the sun's (or moon's) compass direction, art-directed high in the sky so
  // shadows pool under trees instead of raking across the path. Disc positions stay real.
  const useMoon = sAlt < -2 && mH.altitude > 0;
  const keyDir = useMoon ? horizonDir(Math.max(mH.altitude, 58), mH.azimuth, 1) : horizonDir(Math.max(sAlt, 54), sH.azimuth, 1);
  keyLocal.copy(keyDir).normalize();
  const moonK = useMoon ? .55 + .45 * (1 - Math.abs(phase - 180) / 180) : 0;
  sunLight.intensity = useMoon ? .2 + .18 * moonK : .26 + .36 * day + .16 * dusk;
  sunLight.color.copy(useMoon ? new T.Color('#b3c0ff') : lerpC('#ffb28c', '#fff3e2', day));
  hemi.intensity=.56-.06*day;hemi.color.copy(lerpC('#8d97dc','#fff7ec',day).lerp(new T.Color('#ffd9c6'),dusk*.5));hemi.groundColor.copy(lerpC('#4b4783','#b6a9c6',day));
  globeFill.intensity=.2-.08*day;globeFill.color.copy(lerpC('#a3a6e6','#efe2d2',day));
  FOLK.uRim.value.copy(lerpC('#a7b6ff','#fff1d8',day).lerp(new T.Color('#ffb48c'),dusk*.7));FOLK.uRimK.value=.16+.22*night+.2*dusk;FOLK.uNight.value=night;
  for(const c of clouds){c.material.color.copy(lerpC('#5f5a9e','#ffffff',day).lerp(new T.Color('#ffc1b2'),dusk*.7));c.material.opacity=.42+.38*day;}
  haloU.uC.value.copy(lerpC('#9d8cff','#cfe4ff',day).lerp(new T.Color('#ffb898'),dusk*.6));
  SUN_DIR.copy(keyDir.clone().normalize());updateOutdoorFurLight();
  for (const m of nightGlow) m.emissiveIntensity = Math.max(night, dusk * .75) * 1.05;
  flora.mushroomCap.emissiveIntensity = night * .32;
  cottage.userData.lamp.intensity = Math.max(night, dusk * .7) * .95;
  cottage.userData.halo.material.opacity = .55 * Math.max(night, dusk * .6); table.userData.halo.material.opacity = .45 * Math.max(night, dusk * .6);
  dockHalo.material.opacity = .04 + .5 * Math.max(night, dusk);
  dockLight.decay = 2; dockLight.distance = 4.2; dockLight.intensity = 1.05 * Math.max(night, dusk * .7);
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
$('hour').addEventListener('input', e => { followNow = false; scrubHour = +e.target.value; $('now').setAttribute('aria-pressed', 'false'); skyTimer = 0; });
$('now').addEventListener('click', () => { followNow = true; $('now').setAttribute('aria-pressed', 'true'); $('hour').value = hourOf(new Date()); skyTimer = 0; });
$('family').addEventListener('change', e => { if (!bond || active === 'hatch' || active === 'entry') return; voices.stop(); critterFam = e.target.value; setCreature(critterFam); say(`Showing the ${e.target.selectedOptions[0].textContent.toLowerCase()} creature.`); });

/* ---------- Inside the cottage: a round room, twelve alcoves, one for each house ---------- */
const inside = new T.Scene(); inside.background = new T.Color('#2f2536');
const R_IN = 7, WALL_H = 3.1;
const inHemi = new T.HemisphereLight(0xfff0de, 0x7a5a72, .52); inside.add(inHemi);
const inKey = new T.DirectionalLight(0xffe9d0, .42); inKey.position.set(5, 14, 8); inKey.castShadow = true; inKey.shadow.mapSize.set(2048, 2048);
Object.assign(inKey.shadow.camera, {left:-10, right:10, top:10, bottom:-10, near:1, far:40}); inKey.shadow.bias = -.002; inside.add(inKey);
const hearthLight = new T.PointLight(0xffa35c, .7, 11, 2); hearthLight.position.set(0, 1.6, 0); inside.add(hearthLight);
const polarIn = (r, deg, y = 0) => new T.Vector3(r * Math.cos(deg * Math.PI / 180), y, -r * Math.sin(deg * Math.PI / 180));
const ROOM_TINTS = ['#ffd3de', '#ffe9b8', '#cdeedc', '#ddd2f7', '#ffd9c4', '#cfe4f7', '#f7d3ea', '#e0efc0', '#ffe2c4', '#c9ebef', '#e9d6fb', '#fbe7a6'];
const ROOM = [['Front door', 'how each of you shows up'], ['Pantry', 'what you treasure'], ['Mail nook', 'everyday talk'], ['Hearthside', 'home and comfort'], ['Playroom', 'fun and flirting'], ['Workshop', 'routines and care'],
  ['Window seat for two', 'partnership'], ['Hidden cupboard', 'closeness and sharing'], ['Map corner', 'adventures and big ideas'], ['Balcony nook', 'how you look to the world'], ['Friends’ corner', 'friends and hopes'], ['Dream loft', 'dreams and secrets']];
const room = new T.Group(), furnish = new T.Group(); inside.add(room, furnish);
const sectors = [], inWindows = [], signs = [];
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
function textSprite(lines, w = 300, h = 90) {
  const tex = canvasTex(w, h, (g) => { g.fillStyle = 'rgba(255,248,236,.94)'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, w - 8, h - 8, 22) : g.rect(4, 4, w - 8, h - 8); g.fill();
    g.strokeStyle = '#d9b48f'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#5b4660'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { g.font = `${i ? 600 : 700} ${i ? 22 : 30}px Nunito, system-ui, sans-serif`; g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 30); }); });
  const s = new T.Sprite(new T.SpriteMaterial({map:tex, transparent:true, depthTest:true})); s.scale.set(w / 150, h / 150, 1); return s;
}
{
  // Honey floorboards with grain, knots and pegs, drawn from code.
  const planks = canvasTex(512, 512, (g, w, h) => { const cols = ['#e6c196', '#ddb487', '#eac9a0', '#d9ae80'], r = FC.rng(5); for (let i = 0; i < 12; i++) { const y0 = i * 512 / 12, bh = 512 / 12; g.fillStyle = cols[i % 4]; g.fillRect(0, y0, w, bh);
    g.strokeStyle = 'rgba(140,96,62,.16)'; g.lineWidth = 1.4; for (let k = 0; k < 5; k++) { const yy = y0 + 6 + k * (bh - 12) / 4; g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= w; x += 32) g.lineTo(x, yy + Math.sin(x * .02 + i + k) * 2.2); g.stroke(); }
    g.fillStyle = 'rgba(110,70,48,.35)'; g.fillRect(0, y0, w, 2.2); const off = (i * 137) % 400; for (const x of [off, (off + 230) % 512]) { g.fillRect(x, y0, 2.2, bh); g.fillStyle = 'rgba(110,70,48,.45)'; g.beginPath(); g.arc(x + 9, y0 + bh * .3, 2.4, 0, 7); g.arc(x + 9, y0 + bh * .7, 2.4, 0, 7); g.fill(); g.fillStyle = 'rgba(110,70,48,.35)'; }
    if (r() < .5) { const kx = r() * w, ky = y0 + bh * (.3 + r() * .4); g.strokeStyle = 'rgba(120,80,52,.35)'; for (const rr of [3, 6, 9]) { g.beginPath(); g.ellipse(kx, ky, rr * 1.8, rr * .7, 0, 0, 7); g.stroke(); } } } });
  planks.repeat.set(4, 4);
  const floor = new T.Mesh(new T.CircleGeometry(R_IN + 1.45, 72), new T.MeshToonMaterial({map:planks, gradientMap:ramp})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.floor = true; room.add(floor);
  // A braided folk rug: stitched coils, leaf sprigs and twelve pearl dots.
  const rugTex = canvasTex(512, 512, (g) => { const cs = ['#eeaabd', '#f3d39a', '#bfaee6', '#aed6bd', '#eeaabd', '#f3d39a', '#bfaee6', '#f6e6d2']; cs.forEach((c, i) => { const rr = 250 - i * 31; g.fillStyle = c; g.beginPath(); g.arc(256, 256, rr, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,60,80,.22)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(255,250,240,.55)'; g.setLineDash([7, 6]); g.lineWidth = 2.4; g.beginPath(); g.arc(256, 256, rr - 15, 0, 7); g.stroke(); g.setLineDash([]); });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#fff8ee'; g.beginPath(); g.arc(256 + Math.cos(a) * 218, 256 + Math.sin(a) * 218, 8, 0, 7); g.fill();
      const b = a + Math.PI / 12, x = 256 + Math.cos(b) * 155, y = 256 + Math.sin(b) * 155; g.strokeStyle = '#7f9e63'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - Math.cos(b) * 12, y - Math.sin(b) * 12); g.lineTo(x + Math.cos(b) * 12, y + Math.sin(b) * 12); g.stroke(); g.fillStyle = '#8fae72'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + Math.cos(b + d * 1.2) * 6, y + Math.sin(b + d * 1.2) * 6, 6, 3, b + d * .8, 0, 7); g.fill(); } } });
  const rug = new T.Mesh(new T.CircleGeometry(3, 48), new T.MeshToonMaterial({map:rugTex, gradientMap:ramp})); rug.rotation.x = -Math.PI / 2; rug.position.y = .015; rug.receiveShadow = true; rug.userData.floor = true; room.add(rug);
  // hearth: a stone ring, little logs, flickering flames, a copper hood
  { const stones = new T.InstancedMesh(FC.mossStone(71), folk('#e3d9df', 'stone'), 14), d = new T.Object3D(), r = FC.rng(71);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; d.position.set(Math.cos(a) * .88, .05, Math.sin(a) * .88); d.rotation.set(0, a + r(), 0); d.scale.set(.5 + r() * .12, .55 + r() * .2, .42); d.updateMatrix(); stones.setMatrixAt(i, d.matrix); }
    stones.castShadow = stones.receiveShadow = true; room.add(stones);
    const ash = new T.Mesh(new T.CircleGeometry(.72, 24), toon('#6b5560')); ash.rotation.x = -Math.PI / 2; ash.position.y = .03; room.add(ash); }
  for (let i = 0; i < 3; i++) { const log = mk(new T.CylinderGeometry(.1, .1, 1, 8), '#9b6b55'); log.material = BARK_MAT; log.rotation.set(Math.PI / 2, i * 1.05, 0); log.position.y = .2; room.add(log); }
  { const glow = new T.Sprite(new T.SpriteMaterial({map:FC.tex.glow(), color:'#ffb066', transparent:true, depthWrite:false, blending:T.AdditiveBlending, opacity:.55})); glow.scale.setScalar(2.4); glow.position.y = .7; glow.raycast = () => {}; room.add(glow); room.userData.hearthGlow = glow; }
  const flames = [];
  for (const [x, z, s, c] of [[0, 0, 1, '#ffb347'], [.15, .1, .7, '#ffe27a'], [-.15, -.05, .75, '#ff8a5c']]) { const f = new T.Mesh(new T.ConeGeometry(.22 * s, .7 * s, 10), new T.MeshBasicMaterial({color:c})); f.position.set(x, .45 * s + .2, z); room.add(f); flames.push(f); }
  room.userData.flames = flames;
  // the creature's bed by the fire
  const bed = mk(new T.TorusGeometry(.5, .2, 10, 24), '#fff0f4'); bed.material = folk('#f7e6ee', 'felt'); bed.rotation.x = Math.PI / 2; bed.position.set(1.9, .18, 1.0); room.add(bed);
  const pillow = mk(new T.CylinderGeometry(.48, .48, .1, 24), '#ffd3de', {line:false}); pillow.material = folk('#f6c6d4', 'weave'); pillow.position.set(1.9, .1, 1.0); room.add(pillow);
  // walls: pillars at the cusps, an arched alcove for each house
  const wallM = '#fff1dc', trim = '#e9c9a6';
  for (let h = 0; h < 12; h++) {
    const cusp = 180 + 30 * h, a = cusp + 15;
    const pg = new T.Group(); pg.userData.angle = cusp; room.add(pg); sectors.push(pg);
    const doorPillar = cusp === 270, stairPillar = cusp === 450 || cusp === 90;
    const pillar = mk(new T.BoxGeometry(doorPillar ? 1.7 : 1.15, WALL_H, .55), wallM); pillar.material = folk('#f0dcc2', 'wood'); pillar.position.copy(polarIn(R_IN + .2, cusp, WALL_H / 2)); pillar.rotation.y = (cusp + 90) * Math.PI / 180; pg.add(pillar);
    const cap = mk(new T.BoxGeometry(doorPillar ? 1.8 : 1.25, .16, .65), trim); cap.material = folk('#c9a27c', 'wood'); cap.position.copy(polarIn(R_IN + .2, cusp, WALL_H)); cap.rotation.y = pillar.rotation.y; pg.add(cap);
    if (doorPillar) { const arch = new T.Shape(); arch.moveTo(-.5, 0); arch.lineTo(-.5, 1.25); arch.absarc(0, 1.25, .5, Math.PI, 0, true); arch.lineTo(.5, 0); arch.lineTo(-.5, 0);
      const d = mk(new T.ExtrudeGeometry(arch, {depth:.1, bevelEnabled:true, bevelSize:.025, bevelThickness:.025, bevelSegments:2, curveSegments:16}), '#b98bd9'); d.material = folk('#a98ad0', 'wood'); d.position.copy(polarIn(R_IN - .1, cusp, 0)); d.rotation.y = (cusp + 90) * Math.PI / 180 + Math.PI; d.userData.doorIn = true; pg.add(d); room.userData.door = d; }
    const ag = new T.Group(); ag.userData.angle = a; room.add(ag); sectors.push(ag);
    const back = mk(new T.CylinderGeometry(R_IN + 1.35, R_IN + 1.35, WALL_H, 14, 1, true, (90 + a - 12) * Math.PI / 180, 24 * Math.PI / 180), wallM, {mat:{side:T.DoubleSide}, line:false}); back.material = folk('#fbecd8', 'plaster', {side:T.DoubleSide}); back.position.y = WALL_H / 2; ag.add(back);
    const wains = mk(new T.CylinderGeometry(R_IN + 1.3, R_IN + 1.3, .9, 14, 1, true, (90 + a - 12) * Math.PI / 180, 24 * Math.PI / 180), ROOM_TINTS[h], {mat:{side:T.DoubleSide}, line:false}); wains.material = folk(ROOM_TINTS[h], 'wood', {side:T.DoubleSide}); wains.position.y = .45; ag.add(wains);
    const rail = mk(new T.CylinderGeometry(R_IN + 1.28, R_IN + 1.28, .07, 14, 1, true, (90 + a - 12) * Math.PI / 180, 24 * Math.PI / 180), '#c9a27c', {mat:{side:T.DoubleSide}, line:false, cast:false}); rail.material = folk('#c9a27c', 'wood', {side:T.DoubleSide}); rail.position.y = .92; ag.add(rail);
    for (const s of [-1, 1]) { const side = mk(new T.BoxGeometry(.2, WALL_H, 1.5), wallM); side.material = folk('#fbecd8', 'plaster'); side.position.copy(polarIn(R_IN + .65, a + s * 11.5, WALL_H / 2)); side.rotation.y = (a + s * 11.5 + 90) * Math.PI / 180; ag.add(side); }
    const archR = R_IN * Math.sin(11 * Math.PI / 180);
    const archM = mk(new T.TorusGeometry(archR, .1, 8, 24, Math.PI), trim); archM.material = folk('#c9a27c', 'wood'); archM.position.copy(polarIn(R_IN - .02, a, 1.7)); archM.rotation.y = (a + 90) * Math.PI / 180; ag.add(archM);
    const alcFloor = new T.Mesh(new T.RingGeometry(R_IN - .35, R_IN + 1.3, 16, 1, (a - 11) * Math.PI / 180, 22 * Math.PI / 180), folk(ROOM_TINTS[h], 'felt')); alcFloor.rotation.x = -Math.PI / 2; alcFloor.position.y = .02; alcFloor.receiveShadow = true; alcFloor.userData.floor = true; ag.add(alcFloor);
    const glass = new T.Mesh(new T.CircleGeometry(.42, 24), new T.MeshBasicMaterial({color:'#bfe0ff'})); glass.position.copy(polarIn(R_IN + 1.3, a, 2.05)); glass.lookAt(0, 2.05, 0); ag.add(glass); inWindows.push(glass.material);
    const frame = mk(new T.TorusGeometry(.45, .07, 8, 24), '#ffffff'); frame.material = folk('#e9d2b6', 'wood'); frame.position.copy(glass.position); frame.lookAt(0, 2.05, 0); ag.add(frame);
    for (const rz of [0, Math.PI / 2]) { const bar = mk(new T.BoxGeometry(.045, .82, .03), '#d9c3a8', {line:false, cast:false}); bar.position.copy(glass.position).multiplyScalar(.997); bar.lookAt(0, 2.05, 0); bar.rotateZ(rz); ag.add(bar); }
    const sign = textSprite(['', ROOM[h][0]]); sign.position.copy(polarIn(R_IN - .2, a, WALL_H + .35)); sign.userData.house = h + 1; ag.add(sign); signs.push(sign);
  }
  // spiral stairs by the wall at the top of the chart
  const stairs = new T.Group(); stairs.position.copy(polarIn(R_IN - 1.5, 90)); room.add(stairs); room.userData.stairs = stairs;
  stairs.add(mk(new T.CylinderGeometry(.1, .1, 3.6, 10), '#c99c86')); stairs.children[0].material = folk('#b98d72', 'wood');
  stairs.children[0].position.y = 1.8;
  for (let i = 0; i < 12; i++) { const st = mk(new T.BoxGeometry(1.1, .1, .42), i % 2 ? '#e8c49a' : '#dfb68a'); st.material = folk(i % 2 ? '#e6c196' : '#d9ae80', 'wood'); st.position.set(Math.cos(i * .55) * .58, .25 + i * .27, -Math.sin(i * .55) * .58); st.rotation.y = i * .55; stairs.add(st); }
  stairs.traverse(o => { o.userData.stairs = true; });
}
const STAIRS_SPOT = polarIn(R_IN - 3, 90), DOOR_IN = polarIn(R_IN - 1, 270);
function routeIn(from, to) {
  const path = []; const a = from.clone().setY(0), b = clampInside(to.clone());
  const blockers = [{c:new T.Vector3(), r:1.75}, {c:room.userData.stairs.position.clone().setY(0), r:1.35}];
  let cur = a;
  for (const o of blockers) {
    const ab = b.clone().sub(cur), t0 = Math.max(0, Math.min(1, o.c.clone().sub(cur).dot(ab) / Math.max(1e-6, ab.lengthSq())));
    const closest = cur.clone().add(ab.clone().multiplyScalar(t0));
    if (closest.distanceTo(o.c) < o.r && t0 > 0 && t0 < 1) {
      let side = new T.Vector3(-ab.z, 0, ab.x).normalize(); if (side.dot(closest.clone().sub(o.c)) < 0) side.negate();
      const wp = clampInside(o.c.clone().add(side.multiplyScalar(o.r + .9))); path.push(wp); cur = wp;
    }
  }
  path.push(b); return path;
}
function clampInside(v) {
  v.y = 0; const r = Math.hypot(v.x, v.z), ang = (Math.atan2(-v.z, v.x) * 180 / Math.PI + 360) % 360;
  const inAlcove = ((ang - 195 + 720) % 30) < 9 || ((ang - 195 + 720) % 30) > 21;
  const maxR = inAlcove ? R_IN + .85 : R_IN - .55;
  if (r > maxR) v.multiplyScalar(maxR / r);
  if (Math.hypot(v.x, v.z) < 1.45) v.setLength(1.45).setY(0);
  const s = room.userData.stairs.position; const ds = Math.hypot(v.x - s.x, v.z - s.z); if (ds < 1.05) { const k = 1.05 / ds; v.x = s.x + (v.x - s.x) * k; v.z = s.z + (v.z - s.z) * k; }
  return v;
}

/* ---------- Furniture: both people's planets, placed by this floor's owner's houses ---------- */
const PLANET_NAME = p => p[0].toUpperCase() + p.slice(1);
function buildItem(planet, coaster) {
  const g = new T.Group(), anim = [];
  const P = (geo, c, x, y, z, o = {}) => { const m = mk(geo, c, o); m.position.set(x, y, z); (o.parent || g).add(m); return m; };
  const lathe = (pts, seg = 28) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg);
  const R = (w, h, d, r = .04) => { const sh = new T.Shape(), x = -w / 2, y = -h / 2; sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h); sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
    const geo = new T.ExtrudeGeometry(sh, {depth:d - r * 2, bevelEnabled:true, bevelSize:r * .8, bevelThickness:r, bevelSegments:3, curveSegments:6}); geo.translate(0, 0, -(d - r * 2) / 2); return geo; };
  switch (planet) {
    case 'sun': { // a pleated lamp with a warm bulb
      P(lathe([[0, 0], [.22, 0], [.24, .03], [.2, .07], [.07, .09], [0, .09]]), '#f7d9a8', 0, 0, 0);
      P(new T.CylinderGeometry(.028, .028, .55, 10), '#e8c48c', 0, .36, 0);
      P(new T.CylinderGeometry(.15, .3, .3, 16, 1, true), '#fff3c9', 0, .74, 0, {mat:{side:T.DoubleSide, emissive:'#ffd23f', emissiveIntensity:.25}});
      P(new T.TorusGeometry(.3, .022, 6, 28), '#f2b6c6', 0, .59, 0, {line:false}).rotation.x = Math.PI / 2;
      P(new T.TorusGeometry(.15, .018, 6, 20), '#f2b6c6', 0, .89, 0, {line:false}).rotation.x = Math.PI / 2;
      const bulb = new T.Mesh(S(.075, 12, 8), new T.MeshToonMaterial({color:'#fff7d6', gradientMap:ramp, emissive:'#ffd86b', emissiveIntensity:.9})); bulb.position.y = .68; g.add(bulb);
      anim.push(t => { bulb.material.emissiveIntensity = .85 + Math.sin(t * 2.3) * .1; }); break; }
    case 'moon': { // a crescent nightlight on a little stand
      P(lathe([[0, 0], [.2, 0], [.2, .06], [.16, .09], [0, .09]]), '#d9d2f5', 0, 0, 0);
      const cres = new T.Mesh(new T.TorusGeometry(.17, .065, 12, 28, Math.PI * 1.25), new T.MeshToonMaterial({color:'#fbf6e6', gradientMap:ramp, emissive:'#e9eeff', emissiveIntensity:.55})); cres.position.y = .32; cres.rotation.z = Math.PI * .9; outline(cres, .02); g.add(cres);
      for (const [x, y] of [[.12, .5], [-.16, .42]]) { const st = P(new T.OctahedronGeometry(.045), '#ffe27a', x, y, 0, {line:false}); anim.push(t => { st.rotation.y = t * 1.5; }); }
      anim.push(t => { cres.material.emissiveIntensity = .5 + Math.sin(t * 1.2) * .12; }); break; }
    case 'mercury': { // letters tied with ribbon, and a feather quill
      ['#ffffff', '#fff6d8', '#e9f6ff', '#fff0f4'].forEach((c, i) => { const b = P(R(.44, .05, .32, .015), c, 0, .03 + i * .058, 0); b.rotation.y = (i - 1.5) * .22; });
      const flap = P(new T.ConeGeometry(.2, .12, 4, 1), '#ffe0ea', 0, .25, .02, {line:false}); flap.rotation.set(Math.PI / 2, Math.PI / 4, 0); flap.scale.set(1, 1, .12);
      const rib = P(new T.TorusGeometry(.2, .015, 6, 24), '#ff9bb3', 0, .14, 0, {line:false}); rib.scale.set(1.1, 1, .75);
      const quill = new T.Group(); quill.position.set(.15, .26, -.05); quill.rotation.z = -.9; g.add(quill);
      P(new T.CapsuleGeometry(.045, .26, 4, 10), '#c9a0ff', 0, .17, 0, {parent:quill}); P(new T.ConeGeometry(.012, .08, 6), '#5b4660', 0, -.02, 0, {line:false, parent:quill}).rotation.x = Math.PI;
      anim.push(t => { quill.rotation.z = -.9 + Math.sin(t * 1.4) * .05; }); break; }
    case 'venus': { // a rounded pot with leaves and a tulip
      P(lathe([[0, 0], [.14, 0], [.2, .05], [.22, .2], [.25, .25], [.25, .29], [.2, .29], [0, .27]]), '#f2a7a0', 0, 0, 0);
      P(new T.CylinderGeometry(.19, .19, .02, 20), '#8a6252', 0, .27, 0, {line:false});
      const stem = new T.Group(); stem.position.y = .28; g.add(stem);
      P(new T.CylinderGeometry(.018, .022, .36, 8), '#7fbf72', 0, .18, 0, {line:false, parent:stem});
      for (const sx of [-1, 1]) { const leaf = P(S(.09, 12, 8), '#8cc97a', sx * .09, .12, 0, {parent:stem, lw:.015}); leaf.scale.set(.5, 1.6, .25); leaf.rotation.z = -sx * .6; }
      for (let k = 0; k < 3; k++) { const pe = P(S(.08, 12, 10), '#ff8fb1', Math.cos(k * 2.09) * .045, .42, Math.sin(k * 2.09) * .045, {parent:stem, lw:.015}); pe.scale.set(.75, 1.3, .75); pe.rotation.set(Math.sin(k * 2.09) * .3, 0, -Math.cos(k * 2.09) * .3); }
      anim.push(t => { stem.rotation.z = Math.sin(t * 1.1) * .06; }); break; }
    case 'mars': { // a little woodstove on legs, with a kettle
      P(R(.42, .36, .34, .05), '#f08a7e', 0, .26, 0);
      for (const [x, z] of [[-.15, -.12], [.15, -.12], [-.15, .12], [.15, .12]]) P(new T.CylinderGeometry(.025, .02, .09, 6), '#a96060', x, .045, z, {line:false});
      const win = new T.Mesh(new T.CircleGeometry(.09, 20), new T.MeshBasicMaterial({color:'#ffb347'})); win.position.set(0, .26, .176); g.add(win);
      P(new T.TorusGeometry(.095, .018, 6, 20), '#a96060', 0, .26, .176, {line:false});
      P(new T.CylinderGeometry(.045, .045, .34, 10), '#a96060', .12, .6, -.08);
      const kettle = P(S(.09, 14, 10), '#9fd6ea', -.08, .5, .04); kettle.scale.set(1.1, .8, 1.1); P(new T.ConeGeometry(.025, .09, 6), '#9fd6ea', .03, .52, .04, {line:false}).rotation.z = -1.1;
      anim.push(t => { const f = .7 + Math.sin(t * 9) * .15 + Math.sin(t * 23) * .1; win.material.color.setRGB(1, .55 + f * .2, .2 + f * .1); }); break; }
    case 'jupiter': { // a big beanbag with a book and a mug
      const bag = P(S(.36, 26, 18), '#ffd27f', 0, .2, 0); bag.scale.set(1.15, .58, 1.05);
      P(S(.2, 16, 12), '#ffc85e', -.02, .34, -.12, {line:false}).scale.set(1.2, .5, .7);
      const book = P(R(.2, .04, .14, .012), '#c9a0ff', .1, .34, .1); book.rotation.y = .4;
      P(lathe([[0, 0], [.05, 0], [.05, .09], [.045, .09], [0, .01]], 16), '#ffffff', -.2, .3, .14);
      break; }
    case 'saturn': { // a grandfather clock whose pendulum swings
      P(R(.3, .76, .2, .04), '#b99ad8', 0, .42, 0);
      P(new T.CylinderGeometry(.15, .15, .2, 20, 1, false, 0, Math.PI), '#a385c9', 0, .8, 0).rotation.set(Math.PI / 2, 0, Math.PI / 2);
      P(new T.CylinderGeometry(.1, .1, .02, 24), '#fff6e8', 0, .64, .105, {line:false}).rotation.x = Math.PI / 2;
      const hands = new T.Group(); hands.position.set(0, .64, .12); g.add(hands);
      const hr = P(new T.BoxGeometry(.012, .06, .006), '#5b4660', 0, .03, 0, {line:false, parent:hands}); const mn = P(new T.BoxGeometry(.008, .085, .006), '#5b4660', 0, .042, 0, {line:false, parent:hands});
      const pend = new T.Group(); pend.position.set(0, .5, .105); g.add(pend);
      P(new T.CylinderGeometry(.007, .007, .26, 6), '#e8c48c', 0, -.13, 0, {line:false, parent:pend}); P(new T.CylinderGeometry(.045, .045, .015, 16), '#ffd27f', 0, -.27, 0, {line:false, parent:pend}).rotation.x = Math.PI / 2;
      anim.push(t => { pend.rotation.z = Math.sin(t * 2.6) * .28; hands.rotation.z = -t * .05; mn.rotation.z = -t * .6; }); break; }
    case 'uranus': { // a rounded retro radio with a wobbly antenna
      const body = P(new T.CapsuleGeometry(.12, .24, 6, 14), '#8fd6cf', 0, .14, 0); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, .75);
      for (let r = .03; r < .1; r += .03) P(new T.TorusGeometry(r, .008, 6, 18), '#5a9e98', -.08, .14, .09, {line:false});
      for (const x of [.1, .16]) P(new T.CylinderGeometry(.025, .025, .03, 12), '#fff6d8', x, .16, .09, {line:false}).rotation.x = Math.PI / 2;
      const ant = new T.Group(); ant.position.set(.1, .26, -.02); g.add(ant);
      P(new T.CylinderGeometry(.008, .008, .32, 6), '#7a7a8f', 0, .16, 0, {line:false, parent:ant}); P(S(.03, 8, 6), '#ff9bb3', 0, .33, 0, {line:false, parent:ant});
      anim.push(t => { ant.rotation.z = Math.sin(t * 3.3) * .12; ant.rotation.x = Math.cos(t * 2.1) * .06; }); break; }
    case 'neptune': { // a fishbowl with a little orange fish going round
      P(lathe([[0, 0], [.13, 0], [.15, .03], [0, .03]], 20), '#c9e8f5', 0, 0, 0);
      const bowl = new T.Mesh(new T.SphereGeometry(.24, 26, 18, 0, Math.PI * 2, .35, Math.PI - .35), new T.MeshToonMaterial({color:'#d9f1ff', gradientMap:ramp, transparent:true, opacity:.35, side:T.DoubleSide})); bowl.position.y = .26; g.add(bowl);
      const water = new T.Mesh(new T.SphereGeometry(.225, 24, 14, 0, Math.PI * 2, Math.PI * .4, Math.PI * .6), new T.MeshToonMaterial({color:'#8fd0ea', gradientMap:ramp, transparent:true, opacity:.55})); water.position.y = .26; g.add(water);
      for (let k = 0; k < 5; k++) P(S(.03, 6, 4), ['#e2d6c4', '#c9b8e8', '#ffffff'][k % 3], Math.cos(k * 1.3) * .1, .08, Math.sin(k * 1.3) * .1, {line:false});
      const swim = new T.Group(); swim.position.y = .22; g.add(swim);
      const fish = new T.Group(); fish.position.x = .1; swim.add(fish);
      P(S(.045, 10, 8), '#ffa36b', 0, 0, 0, {line:false, parent:fish}).scale.set(1, .8, 1.4); P(new T.ConeGeometry(.03, .05, 6), '#ffa36b', 0, 0, -.07, {line:false, parent:fish}).rotation.x = -Math.PI / 2;
      anim.push(t => { swim.rotation.y = t * .9; fish.rotation.z = Math.sin(t * 8) * .2; }); break; }
    case 'pluto': { // a round cellar hatch with rivets and a glowing seam
      P(new T.CylinderGeometry(.27, .29, .05, 28), '#6e5a86', 0, .025, 0);
      const seam = new T.Mesh(new T.TorusGeometry(.27, .012, 6, 32), new T.MeshBasicMaterial({color:'#c9a0ff'})); seam.rotation.x = Math.PI / 2; seam.position.y = .05; g.add(seam);
      for (let k = 0; k < 8; k++) P(S(.018, 6, 4), '#e8c48c', Math.cos(k * .785) * .21, .055, Math.sin(k * .785) * .21, {line:false});
      P(new T.TorusGeometry(.055, .016, 8, 16), '#e8c48c', .05, .06, 0, {line:false}).rotation.x = Math.PI / 2;
      for (const x of [-.1, .02]) P(new T.BoxGeometry(.012, .055, .4), '#5c4a72', x, .028, 0, {line:false});
      anim.push(t => { seam.material.color.setHSL(.75, .7, .62 + Math.sin(t * 1.6) * .1); }); break; }
  }
  P(new T.CylinderGeometry(.36, .36, .03, 28), coaster, 0, .015, 0, {line:false, cast:false});
  g.userData.anim = t => { for (const f of anim) f(t); };
  return g;
}
const charts = {A:null, B:null}, names = {A:'You', B:'Them'};
let floorOf = 'A', items = [], threads = [];
const beads = [];
function furnishFloor(owner) {
  setTimeout(() => { renderGifts(); shareSync(true); }, 0);
  furnish.clear(); items = []; threads = []; beads.length = 0;
  const X = charts[owner], other = owner === 'A' ? 'B' : 'A', Y = charts[other];
  const coat = {A:'#ffc2ad', B:'#d5c4f7'};
  const byHouse = {};
  for (const who of [owner, other]) for (const p of AB.PLANETS) { const C = charts[who], house = X.houseOf(C.lon[p]); (byHouse[house] = byHouse[house] || []).push({who, planet:p, house, lon:C.lon[p], name:names[who]}); }
  const slots = [[R_IN + .6, 0], [R_IN + .45, -6.5], [R_IN + .45, 6.5], [R_IN - .45, -6], [R_IN - .45, 6], [R_IN - .55, 0], [R_IN - 1.4, -4], [R_IN - 1.4, 4]];
  for (const [house, list] of Object.entries(byHouse)) {
    const a = 180 + 30 * (house - 1) + 15;
    list.sort((p, q) => p.lon - q.lon).forEach((it, k) => {
      const [r, da] = slots[k % slots.length], g = buildItem(it.planet, coat[it.who]); g.scale.setScalar(1.45);
      g.position.copy(polarIn(r - (k >= slots.length ? .8 : 0), a + da)); g.rotation.y = (a + 90) * Math.PI / 180 + Math.PI;
      const entry = Object.assign({group:g, index:items.length}, it); g.traverse(o => { o.userData.item = entry.index;
        // Folkcraft finish: a soft felt-fibre grain on matte furniture surfaces; colours, glow and taps unchanged.
        if (o.isMesh && !o.userData.isOutline && o.material && o.material.isMeshToonMaterial && !o.material.map && !o.material.transparent && o.material.emissive.getHex() === 0) o.material = folkMaterial(o.material, 'felt'); });
      furnish.add(g); items.push(entry);
    });
  }
  // threads for the strongest contacts between you
  const find = (who, p) => items.find(i => i.who === who && i.planet === p);
  for (const s of syn.slice(0, 8)) {
    const ia = find('A', s.a), ib = find('B', s.b); if (!ia || !ib) continue;
    const pa = ia.group.position.clone().setY(1.25), pb = ib.group.position.clone().setY(1.25);
    const g = new T.Group(); furnish.add(g);
    if (s.type === 'square') { // a tangle of yarn across the floor, with the ball in the middle
      const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24, p = pa.clone().lerp(pb, k); p.y = .06; p.x += Math.sin(k * 23) * .25; p.z += Math.cos(k * 19) * .25; pts.push(p); }
      pts[0].copy(ia.group.position).setY(.06); pts[pts.length - 1].copy(ib.group.position).setY(.06);
      g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, .035, 6), toon('#e48aa0')));
      const ball = mk(S(.24, 16, 12), '#e48aa0'); ball.position.copy(pa.clone().lerp(pb, .5)).setY(.24); g.add(ball);
    } else {
      const top = Math.min(WALL_H - .2, 2.9), mid = pa.clone().lerp(pb, .5);
      const a2 = pa.clone().setY(top), b2 = pb.clone().setY(top); mid.y = s.type === 'opposition' ? top - .05 : top - .55 - pa.distanceTo(pb) * .04;
      const curve = new T.CatmullRomCurve3([ia.group.position.clone().setY(1.1), a2, mid, b2, ib.group.position.clone().setY(1.1)]);
      const col = {trine:'#fff4c2', sextile:'#e8f6ff', opposition:'#a9b8e8', conjunction:'#ffb3c8'}[s.type];
      g.add(new T.Mesh(new T.TubeGeometry(curve, 80, s.type === 'opposition' ? .025 : .02, 6), toon(col)));
      if (s.type !== 'opposition') { const n = Math.max(6, Math.round(pa.distanceTo(pb) * 2)); for (let i = 1; i < n; i++) { const c = ['#fff0a6', '#ffb3c8', '#bfeee8', '#d9c8ff'][i % 4]; const b = new T.Mesh(S(.075, 10, 8), new T.MeshBasicMaterial({color:c})); b.position.copy(curve.getPoint(i / n)); b.userData.ph = i; g.add(b); beads.push(b); } }
    }
    threads.push({s, group:g, a:ia, b:ib});
  }
  // signs show house, sign and room on this floor
  signs.forEach(sp => { const h = sp.userData.house, sign = (X.firstSign + h - 1) % 12; const fresh = textSprite([`${h} · ${AB.SIGN_GLYPH[sign]} ${AB.SIGNS[sign]}`, ROOM[h - 1][0]]); sp.material.map.dispose(); sp.material.map = fresh.material.map; sp.material.needsUpdate = true; });
  room.userData.door.visible = owner === 'A';
  $('where').textContent = owner === 'A' ? `${possessive(NAME_A)} floor` : `${possessive(NAME_B)} floor · upstairs`;
}
const possessive = n => /^you$/i.test(n) ? 'Your' : /^them$/i.test(n) ? 'Their' : n + "'s";
const lowerPoss = n => /^you$/i.test(n) ? 'your' : /^them$/i.test(n) ? 'their' : n + "'s";
function favoriteSpot() {
  const t = threads[0]; if (!t) return null;
  return clampInside(t.a.group.position.clone().lerp(t.b.group.position, .5).multiplyScalar(.75));
}

/* ---------- Cards ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
function card(title, html) { voices.stop(); $('info-title').textContent = title; $('info-body').innerHTML = html; $('info').hidden = false; }
$('info-close').addEventListener('click', () => { $('info').hidden = true; voices.stop(); });
function showItem(it) {
  tapped.add(`${it.who}-${it.planet}`);
  if (it.who !== floorOf) discover(`ov-${it.who}-${it.planet}`);
  for (const pg of pages) if (pg.kind === 'aspect' && tapped.has(`A-${pg.s.a}`) && tapped.has(`B-${pg.s.b}`)) discover(pg.id);
  persistBook();
  const P = AB.PLANET[it.planet], room = ROOM[it.house - 1], floorName = names[floorOf], mine = it.who === floorOf;
  const sign = AB.SIGNS[Math.floor(it.lon / 30)];
  const where = mine ? `This is ${lowerPoss(it.name)} own ${P.means}, at home in the ${room[0].toLowerCase()}: the nook for ${room[1]}.`
    : `${possessive(it.name)} ${P.means} has come to stay in ${lowerPoss(floorName)} ${room[0].toLowerCase()}: the nook for ${room[1]}. It shows where ${/^you$/i.test(it.name) ? 'you touch' : /^them$/i.test(it.name) ? 'they touch' : it.name + ' touches'} that part of ${lowerPoss(floorName)} life.`;
  const ties = threads.filter(t => t.a === it || t.b === it).map(t => `<li>${esc(AB.aspectLine(t.s, NAME_A, NAME_B))}<small>${esc(PLANET_NAME(t.s.a))} ${esc(t.s.type)} ${esc(PLANET_NAME(t.s.b))}, ${t.s.orb.toFixed(1)}° orb</small></li>`).join('');
  card(`${possessive(it.name)} ${P.item.replace(/^an? /, '')}`, `<p><span class="tag">${AB.GLYPH[it.planet]} ${esc(PLANET_NAME(it.planet))} ${Math.floor(it.lon % 30)}° ${esc(sign)}</span><span class="tag">House ${it.house}</span></p><p>${esc(where)}</p>${ties ? `<p><b>Threads from here</b></p><ul class="ties">${ties}</ul>` : ''}`);
}

/* ---------- Where you are, and the button that does the obvious next thing ---------- */
let active = 'entry', fading = 0;
function stopWalking() { me.path = []; me.pending = null; keys.clear(); pointers.clear(); down = null; }
function fadeThen(fn) {
  if (fading || chartDialog.open || mapDialog.open) return;
  fading = 1; stopWalking(); voices.stop(); sfx.door(); $('fade').classList.add('on');
  setTimeout(() => { stopWalking(); fn(); setTimeout(() => { $('fade').classList.remove('on'); fading = 0; }, 60); }, reduce ? 0 : 380);
}
function goInside() {
  if (active !== 'out') return;
  fadeThen(() => {
    active = 'in'; floorOf = 'A'; furnishFloor('A');
    inside.add(player.root); player.root.position.copy(DOOR_IN); player.root.quaternion.identity(); player.root.rotateY(Math.PI);
    inside.add(critter.root); critter.root.position.copy(DOOR_IN).add(new T.Vector3(1.1, 0, -.4)); critter.root.quaternion.identity(); critter.root.rotateY(Math.PI);
    me.path = []; pal.path = []; pal.wait = 1; cam.tAz = cam.az = 0; cam.tEl = cam.el = .88; cam.tDist = cam.dist = inDist(); camFrame.identity(); lastUp.set(0, 1, 0);
    say(`Inside. ${possessive(NAME_A)} floor. Twelve nooks, one for each house.`);
  });
}
function goOutside() {
  if (active !== 'in') return;
  fadeThen(() => {
    active = 'out'; $('info').hidden = true;
    world.add(player.root); player.root.position.copy(pushOut(DOOR_OUT.clone().setLength(PR).add(new T.Vector3(0, 0, .6)))); player.root.quaternion.setFromUnitVectors(UP, player.root.position.clone().normalize());
    world.add(critter.root); critter.root.position.copy(pushOut(surf(16, 196))); critter.root.quaternion.setFromUnitVectors(UP, critter.root.position.clone().normalize());
    me.path = []; pal.path = []; cam.tAz = cam.az = 0; cam.tEl = cam.el = .45; cam.tDist = cam.dist = fitDist(); camFrame.identity(); lastUp.set(0, 1, 0);
    $('where').textContent = 'Outside'; say('Back outside.');
  });
}
function changeFloor() {
  if (active !== 'in') return;
  fadeThen(() => { floorOf = floorOf === 'A' ? 'B' : 'A'; furnishFloor(floorOf); player.root.position.copy(STAIRS_SPOT); critter.root.position.copy(STAIRS_SPOT).add(new T.Vector3(1, 0, .6)); me.path = []; pal.path = []; say(`Now on ${lowerPoss(names[floorOf])} floor.`); });
}
function nearby() {
  if (active === 'hatch' || active === 'entry') return null;
  const p = player.root.position;
  if (active === 'out') {
    if (p.distanceTo(dockStand) < 1.65) return 'angler';
    if (p.distanceTo(hillStand) < 1.5) return 'birdsong';
    return p.distanceTo(DOOR_OUT) < 1.6 ? 'in' : null;
  }
  if (floorOf === 'A' && p.distanceTo(DOOR_IN) < 1.5) return 'out';
  if (p.distanceTo(STAIRS_SPOT) < 1.9) return floorOf === 'A' ? 'up' : 'down';
  return null;
}
const ACT_LABEL = {birdsong:'Talk to Mrs. Birdsong', angler:'Talk to the angler', in:'Go inside', out:'Go outside', up:'Go upstairs', down:'Go downstairs'};
function doAct(kind) { if (fading || chartDialog.open || mapDialog.open) return; if (kind === 'birdsong') talkToBirdsong(); else if (kind === 'angler') talkToAngler(); else if (kind === 'in') goInside(); else if (kind === 'out') goOutside(); else if (kind === 'up' || kind === 'down') changeFloor(); }
$('act').addEventListener('click', () => { const k = $('act').dataset.kind; if (k) doAct(k); });

/* ---------- Camera: follows you, and you can turn it around you ---------- */
const cam = {az:0, el:.45, dist:15, tAz:0, tEl:.45, tDist:15};
let focusOverride = null;
const camFrame = new T.Quaternion(), lastUp = new T.Vector3(0, 1, 0), FOCUS = new T.Vector3(0, PR + 1, 0);
function inDist() { return camera.aspect < .8 ? 24 : 15.5; }
function fitDist() { return camera.aspect < .8 ? 15 : 11.5; }
// Local foliage fade; bounded shared variants, no mutation of original materials.
const canopyFadeCache=new WeakMap();let canopyCheck=0;const canopyRay=new T.Raycaster();
// Stippled (screen-door) fade: stays opaque and depth-sorted, so no translucent ghost discs.
const fadedFoliage=o=>o.userData.treeRole==='foliage'&&(o.material.userData.fade||0)>.2;
function canopyMaterial(base,level){let variants=canopyFadeCache.get(base);if(!variants){variants=new Map();canopyFadeCache.set(base,variants);}if(!variants.has(level)){const m=base.clone(),f=[0,.3,.55,.82][level],prev=base.onBeforeCompile;m.userData.fade=f;
  m.onBeforeCompile=sh=>{prev.call(base,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{ vec2 g = mod(floor(gl_FragCoord.xy), 4.); float b = mod(g.x * 2. + g.y * 3. + floor(g.y / 2.) * 1.7 + g.x * g.y * 1.3, 4.) / 4. + mod(g.x + g.y * 2., 4.) / 16.; if (b < '+f.toFixed(2)+') discard; }');};
  m.customProgramCacheKey=()=>'folk-fade-'+level;m.shadowSide=base.shadowSide;variants.set(level,m);}return variants.get(level);}
function setCanopyFade(tr,level){if(tr.userData.occlusion===level)return;tr.userData.occlusion=level;for(const b of tr.userData.crown.children){if(b.userData.treeRole!=='foliage')continue;const base=b.userData.folkBase||b.material;b.userData.folkBase=base;b.material=level?canopyMaterial(base,level):base;b.castShadow=level===0;b.children.forEach(c=>{if(c.userData.isOutline)c.visible=level===0;});}}
function updateCanopyOcclusion(dt){
  canopyCheck-=dt;const enabled=active==='out'&&!lookOpen&&cam.dist<24;if(canopyCheck>0&&enabled)return;canopyCheck=.12;
  const wanted=new Set();
  if(enabled){const pp=player.root.position,targets=[pp.clone().setLength(PR+1.2)];if(critter?.root.parent===world&&critter.root.position.distanceToSquared(pp)<25)targets.push(critter.root.position.clone().setLength(PR+.55));for(const target of targets){const delta=target.clone().sub(camera.position),len=delta.length();if(len<.1)continue;canopyRay.set(camera.position,delta.clone().normalize());canopyRay.far=len-.10;for(const tr of trees){if(!tr.visible||tr.position.distanceToSquared(pp)>144)continue;const center=tr.position.clone().setLength(PR+2.2*tr.scale.x),along=Math.max(0,Math.min(1,center.clone().sub(camera.position).dot(delta)/delta.lengthSq()));if(center.distanceToSquared(camera.position.clone().addScaledVector(delta,along))>9)continue;tr.updateMatrixWorld(true);const foliage=tr.userData.crown.children.filter(b=>b.userData.treeRole==='foliage'&&b.visible);if(canopyRay.intersectObjects(foliage,false).length)wanted.add(tr);}}}
  for(const tr of trees){const old=tr.userData.occlusion||0,target=wanted.has(tr)?3:0;setCanopyFade(tr,reduce||!enabled?target:old+Math.sign(target-old));}
}
function updateCamera(dt) {
  const k = reduce ? 1 : Math.min(1, dt * 5);
  cam.az += (cam.tAz - cam.az) * k; cam.el += (cam.tEl - cam.el) * k; cam.dist += (cam.tDist - cam.dist) * k;
  let up, want;
  if (active === 'hatch') { up = H ? H.up : UP; want = (H ? H.spot.clone().add(H.up.clone().multiplyScalar(1)) : FOCUS.clone()); camFrame.premultiply(new T.Quaternion().setFromUnitVectors(lastUp, up)); lastUp.copy(up); }
  else if (active === 'out' || active === 'entry') {
    const pp = player.root.position; up = pp.clone().normalize(); want = pp.clone().add(up.clone().multiplyScalar(1.1));
    camFrame.premultiply(new T.Quaternion().setFromUnitVectors(lastUp, up)); lastUp.copy(up);
    want.lerp(new T.Vector3(), Math.min(1, Math.max(0, (cam.dist - 24) / 30)));
  } else { up = UP; want = player.root.position.clone().multiplyScalar(.35).setY(.6); if (camera.aspect < .8) want.z += 1.2; }
  if (lookOpen) want = player.root.position.clone().add((active === 'in' ? UP : player.root.position.clone().normalize()).multiplyScalar(camera.aspect < .8 ? -.35 : .55));
  if (focusOverride) want = focusOverride.clone();
  FOCUS.lerp(want, reduce ? 1 : Math.min(1, dt * 6));
  const off = new T.Vector3(Math.sin(cam.az) * Math.cos(cam.el), Math.sin(cam.el), Math.cos(cam.az) * Math.cos(cam.el)).multiplyScalar(cam.dist);
  if (active !== 'in') off.applyQuaternion(camFrame);
  camera.position.copy(FOCUS).add(off); camera.up.copy(up); camera.lookAt(FOCUS);
}
// walls on the camera's side duck down, like a dollhouse with the front swung open
function updateWalls(dt) {
  const camAng = Math.atan2(-camera.position.z, camera.position.x) * 180 / Math.PI;
  for (const g of sectors) {
    const diff = Math.abs(((g.userData.angle - camAng) % 360 + 540) % 360 - 180);
    const want = diff < 68 ? .08 : 1; g.scale.y += (want - g.scale.y) * Math.min(1, dt * 8);
    g.children.forEach(c => { if (c.isSprite) c.visible = g.scale.y > .6; });
  }
}

/* ---------- Input: tap to walk or touch, drag to look around ---------- */
const ray = new T.Raycaster(), fallen = [];
let down = null, bubbleT = 0, toastT = 0;
const pointers = new Map(), keys = new Set();
function toast(t) { $('toast').textContent = t; $('toast').hidden = false; toastT = 3; say(t); }
function dist2() { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }
canvas.addEventListener('pointerdown', e => { if (fading || chartDialog.open || mapDialog.open) return; pointers.set(e.pointerId, {x:e.clientX, y:e.clientY}); canvas.setPointerCapture(e.pointerId); down = {moved:0, pinch:pointers.size === 2 ? dist2() : 0}; });
canvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return; const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, {x:e.clientX, y:e.clientY}); if (!down) return;
  if (pointers.size === 2) { const d = dist2(); if (down.pinch) cam.tDist = zoomClamp(cam.tDist * down.pinch / d); down.pinch = d; down.moved += 20; return; }
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y; down.moved += Math.abs(dx) + Math.abs(dy);
  cam.tAz -= dx * .006; cam.tEl = Math.min(1.35, Math.max(.15, cam.tEl + dy * .004));
});
canvas.addEventListener('pointerup', e => { pointers.delete(e.pointerId); if (!down) return; const tap = down.moved < 8; if (pointers.size === 0) down = null; if (tap) tapAt(e.clientX, e.clientY); });
canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); down = null; });
const zoomClamp = d => active === 'out' ? Math.min(60, Math.max(6, d)) : Math.min(30, Math.max(6, d));
canvas.addEventListener('wheel', e => { e.preventDefault(); if(mapDialog.open)return; cam.tDist = zoomClamp(cam.tDist * (1 + Math.sign(e.deltaY) * .1)); }, {passive:false});
addEventListener('keydown', e => {
  if (!$('book').hidden) { if(e.key==='Escape')closeBook(); return; }
  if (fading || chartDialog.open || mapDialog.open || e.target.closest('input,select,button')) return;
  const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { keys.add(k); e.preventDefault(); }
  if (k === 'q') cam.tAz += .25; if (k === 'e' && !nearby()) cam.tAz -= .25;
  if ((k === 'enter' || k === 'e') && nearby()) doAct(nearby());
  if (k === 'escape') $('info').hidden = true;
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
function keyWalk() {
  if (!keys.size) return false;
  const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0), r = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  if (!f && !r) return false;
  const up = active === 'out' ? player.root.position.clone().normalize() : UP;
  const fwd = FOCUS.clone().sub(camera.position); fwd.sub(up.clone().multiplyScalar(fwd.dot(up))).normalize();
  const right = new T.Vector3().crossVectors(fwd, up).normalize();
  const dest = player.root.position.clone().add(fwd.multiplyScalar(f).add(right.multiplyScalar(r)).setLength(1.2));
  me.path = [active === 'out' ? pushOut(dest) : clampInside(dest)]; me.pending = null; return true;
}
function trailTo(targetIndex){
  const p=player.root.position,n=trail.length;let start=0;
  for(let i=1;i<n;i++)if(p.distanceToSquared(trail[i])<p.distanceToSquared(trail[start]))start=i;
  const forward=(targetIndex-start+n)%n,backward=(start-targetIndex+n)%n,dir=forward<=backward?1:-1,count=Math.min(forward,backward),out=[];
  if(p.distanceTo(trail[start])>1)out.push(trail[start].clone());
  for(let i=1;i<=count;i++)out.push(trail[(start+dir*i+n)%n].clone());
  return out;
}
function visitDock(talk){
  me.pending=null;me.path=[];
  if(talk&&nearby()==='angler'){talkToAngler();return;}
  if(player.root.position.distanceTo(dockStand)>1.65){
    if(player.root.position.distanceTo(dockEntrance)>5)me.path.push(...trailTo(approach.length-1));
    me.path.push(dockEntrance.clone());
  }
  me.path.push(dockStand.clone());if(talk)me.pending='angler';
}
function visitHill(talk){
  if(active!=='out')return;
  me.path=[];me.pending=null;
  if(nearby()==='birdsong'){if(talk)talkToBirdsong();return;}
  if(player.root.position.distanceTo(dockStand)<2.1)me.path.push(dockEntrance.clone());
  if(player.root.position.distanceTo(hillApproach)>4){
    me.path.push(...trailTo(hillSite.index),hillSite.bank.clone());
  }
  me.path.push(hillApproach.clone(),hillStand.clone());
  if(talk)me.pending='birdsong';
}
function visitOrchard(){
  if(active!=='out')return;
  me.path=[];me.pending=null;
  if(player.root.position.distanceTo(orchard.position)<.65)return;
  if(player.root.position.distanceTo(dockStand)<2.1)me.path.push(dockEntrance.clone());
  if(player.root.position.distanceTo(hillStand)<3){
    me.path.push(hillApproach.clone(),hillSite.bank.clone());
  }
  if(player.root.position.distanceTo(orchard.position)>4)me.path.push(...trailTo(orchardSite.index));
  me.path.push(orchard.position.clone());
}
function talkToBirdsong(){
  stopWalking();hillKnown=true;
  const lines=[
    'He went to fetch the Moon. I told him we already had one.',
    'Two cups of tea. One for me and one for whoever remembers where he put his slippers.',
    'I knit faster when the kettle whistles. Unfortunately, the kettle has no sense of rhythm.',
    'My grandson chose his own name. I think it suits him splendidly.',
    'The telescope has been waiting all afternoon. So have I, and I am considerably less patient.',
    'Mr. Birdsong has left me three letters of the crossword. Naturally, they are all vowels.',
    'A good tea should be hot enough to warm your hands and cool enough to enjoy.',
    'Take your time up here. The stars will keep their own hours.',
    'Look at how the little one moves. There is always something new to notice.',
    'A chart can give you something to think about. You decide what it means to you.'
  ];
  const words=lines[birdTalkCount++%lines.length];
  card('Mrs. Birdsong','<p id="birdsong-words"></p><button class="link" id="birdsong-ask">What did you notice about our charts?</button><p id="birdsong-observation" hidden></p><button class="link" id="birdsong-show" hidden>Show me</button>');
  $('birdsong-words').textContent='“'+words+'”';say(words);voices.play('birdsong',words);
  $('birdsong-ask').addEventListener('click',()=>{
    const i=syn.length?0:-1,s=syn[i],out=$('birdsong-observation');
    const reflections={conjunction:'Two lights close together give me a reason to look twice.',opposition:'I like to look from both ends of the telescope stand before settling in.',square:'My knitting reminds me that a change of direction can be worth noticing.',trine:'Some evenings the telescope settles with very little fuss.',sextile:'Small openings in the clouds can be worth a second look.'};
    out.hidden=false;
    out.textContent=s?chartAspect(s)+' — '+(reflections[String(s.type).toLowerCase()]||'There is a curious angle here. I wonder what you make of it.'):'I cannot find a cross-chart contact to point out today.';
    $('birdsong-show').hidden=!s;
    if(s)$('birdsong-show').onclick=()=>{openOurChart();if(chartDialog.open)selectChart('aspect-'+i);};
    say(out.textContent);voices.play('birdsong',out.textContent);
  });
}
function visitDoor(){
  if(active!=='out'){me.path=routeIn(player.root.position,DOOR_IN);me.pending='out';return;}
  me.path=[];
  if(player.root.position.distanceTo(dockStand)<2)me.path.push(dockEntrance.clone());
  if(player.root.position.distanceTo(DOOR_OUT)>5)me.path.push(...trailTo(0));
  me.path.push(DOOR_OUT.clone());me.pending='in';
}
function meetFrog() {
  frog.userData.hop = 1;
  toast('Ribbit. A little green chin lifts above the lily pad.');
  note('frog');
}
function talkToAngler() {
  me.path = [];
  me.pending = null;
  anglerPause = 3;
  let words = 'I can see all the way to the bottom today. Come back when the light goes, or when the rain starts. That pad with the pink flower has a regular.';
  if (frog.visible) {
    words = weatherNow() === 'rain'
      ? 'See that pink water lily? The rain has company. Watch the edge of the pad.'
      : 'Hear that? Little fellow by the pink water lily. He always starts before I’ve packed up.';
  }
  const look = frog.visible ? '<button class="link" id="look-by-lily">Look by the lily pad</button>' : '';
  card('The pond angler', '<p>“' + words + '”</p>' + look);
  say(words);voices.play('angler',words);
  if (look) $('look-by-lily').addEventListener('click', () => {
    $('info').hidden = true; voices.stop();
    if (frog.visible && active === 'out') meetFrog();
    else toast('Only the pink lily is there now.');
  });
}
// Shared picking query; the test probe observes the same hit without activating it.
function pickTap(x, y) {
  ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), camera);
  const targets = active === 'out' ? [...giftObjs.filter(o => o.parent === world), critter.root, ...ladybugs, ...(frog.visible ? [frog] : []), dock, ...(hill.visible?[hill]:[]), ...(orchard.visible?[orchard]:[]), ...snails, ...fireflies.filter(f => f.visible), ...trees.filter(o=>o.visible), ...butterflies, cottage, groundMesh] : [...giftObjs.filter(o => o.parent === inside && o.visible), critter.root, furnish, room];
  return ray.intersectObjects(targets,true).find(h=>{const o=h.object;if(o.userData.isOutline||!o.visible)return false;if(fadedFoliage(o))return false;for(let p=o.parent;p;p=p.parent)if(!p.visible)return false;return true;});
}
let lastTap = 'none', lookLinkT = 0, lookLinkPlaced = false; // the link follows bubbles a tap opened, never habit bubbles
function tapAt(x, y) {
  if (lookOpen || spot.open || fading || chartDialog.open || mapDialog.open || !$('book').hidden) return;
  if (active === 'hatch') { warm(); return; }
  if (active === 'entry') return;
  const hit = pickTap(x, y);
  lastTap = !hit ? 'nothing' : hit.object.userData.creature ? 'creature' : butterflies.some(b => { let o = hit.object; while (o && o !== b) o = o.parent; return !!o; }) ? 'butterfly' : trees.some(tr => { let o = hit.object; while (o && o !== tr) o = o.parent; return !!o; }) ? 'tree' : hit.object === groundMesh ? 'ground' : 'other';
  if (!hit) return;
  if (lastTap === 'creature') queueMicrotask(() => { lookLinkT = $('bubble').hidden ? 0 : 6; lookLinkPlaced = false; });
  sfx.tap();
  let o = hit.object; const ud = o.userData;
  if (ud.creature && active === 'in' && pal.atFav && critterFam === 'bond') { critter.hop(); const q = 'This is my favorite spot. Can you feel it?'; $('bubble').textContent = q; $('bubble').hidden = false; bubbleT = 3.4; say(q); hatchlingVoice(q); discover(pages[0] && pages[0].id); return; }
  if (ud.dock) { visitDock(!!ud.angler); return; }
  if (ud.hill) { visitHill(!!ud.birdsong); return; }
  if (ud.orchard) { visitOrchard(); return; }
  if (ud.giftId) { openGift(ud.giftId); return; }
  if (ud.creature && critter.sleep) { critter.sleep = false; pal.wait = 0; $('bubble').textContent = '…huh? Oh, hi.'; $('bubble').hidden = false; bubbleT = 2.5; hatchlingVoice('…huh? Oh, hi.','sleepy'); return; }
  if (ud.critter) { const c = ud.critter; if (c === 'frog') { meetFrog(); return; } else if (c === 'snail') toast('The snail tucks in, then peeks back out.'); else toast('A ladybug, napping on a flower.'); note(c); return; }
  if (fireflies.includes(o)) { o.scale.setScalar(1.2); toast('A firefly blinks hello.'); note('firefly'); return; }
  if (ud.creature) { critter.hop(); const q = critterFam === 'bond' ? bond.quirks[Math.floor(Math.random() * bond.quirks.length)].text : 'Hi!'; $('bubble').textContent = q; $('bubble').hidden = false; bubbleT = 3.4; say(q); hatchlingVoice(q,critterFam==='bond'&&bondFamily==='axolotl'&&active==='out'&&weatherNow()==='rain'?'splash':'normal'); return; }
  if (active === 'out') {
    while (o && !trees.includes(o) && !butterflies.includes(o) && o !== cottage && o !== groundMesh) o = o.parent;
    if (trees.includes(o)) { shakeTree(o); return; }
    if (butterflies.includes(o)) { o.userData.flee = 2.2; toast(`A ${o.userData.name.toLowerCase()} butterfly. It fluttered off.`); note('bf-' + o.userData.name); return; }
    if (o === cottage) { visitDoor(); return; }
    world.worldToLocal(hit.point);const dest=pushOut(hit.point.clone());me.path=nearby()==='angler'&&dest.distanceTo(dockStand)>2.1?[dockEntrance.clone(),dest]:[dest];me.pending=null;return;
  }
  if (ud.item != null) { showItem(items[ud.item]); return; }
  if (ud.stairs) { me.path = routeIn(player.root.position, STAIRS_SPOT); me.pending = floorOf === 'A' ? 'up' : 'down'; return; }
  if (ud.doorIn) { me.path = routeIn(player.root.position, DOOR_IN); me.pending = 'out'; return; }
  me.path = routeIn(player.root.position, hit.point.clone()); me.pending = null;
}
function shakeTree(o) {
  o.userData.shake = 1;
  if (o.userData.kind === 'apple' || o.userData.kind === 'blossom') {
    const f = mk(S(.14, 10, 8), o.userData.kind === 'apple' ? '#ff7d7d' : '#ffd1e0'); const p = o.localToWorld(new T.Vector3(.5, 2.1, .4)); world.worldToLocal(p);
    f.position.copy(p); world.add(f); fallen.push({m:f, v:0, rest:PR + .12}); toast(o.userData.kind === 'apple' ? 'An apple dropped!' : 'A blossom drifted down.'); note(o.userData.kind === 'apple' ? 'apple' : 'blossom');
  } else if (seasonNow() === 'autumn') { toast('A red leaf spun down into your hands.'); note('leaf'); } else toast('The leaves rustled.');
}

/* ---------- Saving on this device only ---------- */
const STORE = 'astralbloom.world.v1';
const load = () => { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } };
let saved = load();
function save() { try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch (e) { /* storage can be unavailable; the world still works this visit */ } }

/* ---------- The bond book: every contact and house visit is a page you find by living here ---------- */
const PERSONAL = ['sun', 'moon', 'mercury', 'venus', 'mars'];
const ADJ = {sun:'brighter', moon:'softer', mercury:'chattier', venus:'sweeter', mars:'livelier'};
const LIFE = ['sense of self', 'treasures', 'everyday talk', 'home life', 'fun and romance', 'daily routines', 'partnership', 'closeness', 'adventures', 'public life', 'friendships', 'private dreams'];
const THREAD = {trine:'Fairy lights', sextile:'Fairy lights', conjunction:'Fairy lights', square:'A tangle of yarn', opposition:'A taut string'};
const nth = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
const isYou = n => /^you$/i.test(n), isThem = n => /^them$/i.test(n);
const areAround = n => isYou(n) ? "you're" : isThem(n) ? "they're" : n + ' is';
const deg = l => `${Math.floor(l % 30)}° ${AB.SIGNS[Math.floor(l / 30)]}`;
let pages = [], found = new Set(), tapped = new Set();
function buildPages() {
  pages = [];
  syn.slice(0, 12).forEach((s, i) => pages.push({id:`asp-${s.a}-${s.type}-${s.b}`, kind:'aspect', s, strongest:i === 0}));
  for (const who of ['A', 'B']) { const other = who === 'A' ? 'B' : 'A'; for (const p of PERSONAL) pages.push({id:`ov-${who}-${p}`, kind:'overlay', who, other, planet:p, house:charts[other].houseOf(charts[who].lon[p])}); }
}
function pageText(pg) {
  if (pg.kind === 'aspect') {
    const s = pg.s, q = AB.quirk(s);
    return {
      title:`${THREAD[s.type]}: ${PLANET_NAME(s.a)} ${s.type} ${PLANET_NAME(s.b)}`,
      cozy:`${bond.name} ${q[0].toLowerCase() + q.slice(1)}`,
      plain:AB.aspectLine(s, NAME_A, NAME_B),
      detail:`${possessive(NAME_A)} ${PLANET_NAME(s.a)} at ${deg(charts.A.lon[s.a])} and ${lowerPoss(NAME_B)} ${PLANET_NAME(s.b)} at ${deg(charts.B.lon[s.b])} make a ${s.type}, ${s.orb.toFixed(1)}° from exact.${pg.strongest ? ` This is the strongest contact between you, and it's ${bond.name}'s favorite spot.` : ''}`,
      hint:pg.strongest ? `${bond.name} keeps wandering off to one particular spot indoors. Catch them there.` : `${THREAD[s.type]} tie${s.type === 'square' || s.type === 'opposition' ? 's' : ''} ${lowerPoss(NAME_A)} ${AB.PLANET[s.a].item.replace(/^an? /, '')} to ${lowerPoss(NAME_B)} ${AB.PLANET[s.b].item.replace(/^an? /, '')}. Touch both.`
    };
  }
  const W = names[pg.who], O = names[pg.other], P = AB.PLANET[pg.planet], h = pg.house;
  return {
    title:`${possessive(W)} ${P.item.replace(/^an? /, '')} in ${lowerPoss(O)} ${ROOM[h - 1][0].toLowerCase()}`,
    cozy:`When ${areAround(W)} around, ${lowerPoss(O)} ${LIFE[h - 1]} feels a little ${ADJ[pg.planet]}.`,
    plain:`${possessive(W)} ${P.means} lands in ${lowerPoss(O)} ${nth(h)} house, the house of ${LIFE[h - 1]}.`,
    detail:`${PLANET_NAME(pg.planet)} at ${deg(charts[pg.who].lon[pg.planet])} falls in ${lowerPoss(O)} ${nth(h)} whole-sign house${charts[pg.other].timeKnown ? '' : ' (counted from the Sun, since the birth time is unknown)'}.`,
    hint:`${possessive(W)} ${P.item.replace(/^an? /, '')} is visiting a nook on ${lowerPoss(O)} floor.`
  };
}
function discover(id) {
  if (!id || found.has(id) || !pages.some(p => p.id === id)) return;
  found.add(id); persistBook(); sfx.chime(); queueFind('page', id);
  const pg = pages.find(p => p.id === id), tx = pageText(pg);
  $('discover').querySelector('small').textContent = 'New page in your bond book'; $('discover-title').textContent = tx.title; $('discover').hidden = false; $('discover').classList.remove('show'); void $('discover').offsetWidth; $('discover').classList.add('show');
  discoverT = 4.2; updateBookButton(); say(`New page in your bond book: ${tx.title}.`);
}
let discoverT = 0;
function persistBook() { if (!saved) return; saved.found = [...found]; saved.tapped = [...tapped]; save(); }
function updateBookButton() { $('book-counter').textContent = `${found.size}/${pages.length}`; $('book-btn').setAttribute('aria-label',`Bond book · ${found.size}/${pages.length}`); }
function renderBook() {
  const list = $('book-pages'); list.innerHTML = '';
  $('book-progress').style.width = (found.size / pages.length * 100) + '%';
  $('book-count').textContent = `${found.size} of ${pages.length} pages found`;
  const order = pages.slice().sort((a, b) => (found.has(b.id) - found.has(a.id)));
  for (const pg of order) {
    const tx = pageText(pg), li = document.createElement('li'), open = found.has(pg.id);
    li.className = 'page' + (open ? '' : ' locked');
    if (open) {
      li.innerHTML = '<h3></h3><p class="cozy"></p><p class="plain"></p><details><summary>The astrology</summary><p></p></details>';
      li.querySelector('h3').textContent = tx.title; li.querySelector('.cozy').textContent = tx.cozy; li.querySelector('.plain').textContent = tx.plain; li.querySelector('details p').textContent = tx.detail;
    } else { li.innerHTML = '<h3>Still hidden</h3><p class="hint"></p>'; li.querySelector('.hint').textContent = tx.hint; }
    list.appendChild(li);
  }
}
$('book-btn').addEventListener('click', () => { stopWalking(); voices.stop(); renderBook(); $('book').hidden = false; $('book').scrollTop=0; $('book-close').focus({preventScroll:true}); });
function closeBook(){ $('book').hidden=true; $('book-btn').focus({preventScroll:true}); }
$('book-close').addEventListener('click', closeBook);
$('restart').addEventListener('click', () => { voices.stop(); try { localStorage.removeItem(STORE); } catch (e) {} location.replace(location.pathname); });

/* ---------- Two births in, everything else follows ---------- */
const CITIES = window.AB_CITIES;
const places=window.AB_PLACES;
const placeFields={};
for(const p of ['a','b']){
  const resetTime=()=>{const n=$(p+'-time-occurrence');n.replaceChildren(new Option('Choose the earlier or later occurrence',''));$(p+'-time-choice').hidden=true;$(p+'-birth-error').textContent='';};
  placeFields[p]=places.mount(p,resetTime);
  for(const k of ['date','time'])$(p+'-'+k).addEventListener('input',resetTime);
  $(p+'-notime').addEventListener('change',e=>{$(p+'-time').disabled=e.target.checked;resetTime();});
}
const SAMPLE = {a:{name:'You', date:'1994-04-21', time:'08:15', city:CITIES.findIndex(c => c[0] === 'Los Angeles, CA')}, b:{name:'Them', date:'1992-11-03', time:'22:40', city:CITIES.findIndex(c => c[0] === 'New York, NY')}};
const toBirth=places.toBirth;
function setBond(a, b) {
  NAME_A = a.name || 'You'; NAME_B = b.name || 'Them';
  chartA = AB.chart(toBirth(a)); chartB = AB.chart(toBirth(b));
  syn = AB.synastry(chartA, chartB); bond = AB.creature(chartA, chartB, syn); bondFamily = FAMILY_OF[bond.element];
  bond.chartName = bond.name; if (saved && saved.critter && saved.critter.name) bond.name = saved.critter.name; // free, reversible renaming (§13)
  charts.A = chartA; charts.B = chartB; names.A = NAME_A; names.B = NAME_B;
  buildPages(); updateBookButton(); computeWeather();
}
function readForm() {
  function read(p) {
    const date=$(p+'-date').value, unknown=$(p+'-notime').checked, time=unknown?'':$(p+'-time').value, error=$(p+'-birth-error');
    const fail=(msg,id)=>{error.textContent=msg;$(p+'-'+id).focus();return null;};
    error.textContent='';
    if(!date)return fail('Please add a birth date.','date');
    if(!unknown&&!time)return fail('Enter a birth time or select “I don’t know the time”.','time');
    if(!placeFields[p].require())return null;
    const city=placeFields[p].get();let options;
    try{options=AB.localCandidates(date,time||'12:00',city.tz);}catch(_){return fail('This time zone could not be resolved on this browser. Check the selected location.','city');}
    if(!options.length)return fail('That local date or clock time did not occur in this time zone. Check the date/time; if the time is unknown, select that option.','date');
    let chosen=options[0];
    const sel=$(p+'-time-occurrence'), wrap=$(p+'-time-choice');
    if(time&&options.length>1){
      if(wrap.hidden){sel.replaceChildren(new Option('Choose the earlier or later occurrence',''));options.forEach((o,i)=>sel.add(new Option((i===0?'Earlier occurrence':i===options.length-1?'Later occurrence':'Occurrence '+(i+1))+' · '+AB.offsetLabel(o.offset),o.utc)));wrap.hidden=false;}
      chosen=options.find(o=>o.utc===sel.value);
      if(!chosen)return fail('This clock time occurred more than once. Choose the occurrence from the options.','time-occurrence');
    }else wrap.hidden=true;
    return {name:($(p+'-name').value||'').trim()||(p==='a'?'You':'Them'),date,time,city,utc:chosen.utc};
  }
  const a=read('a');if(!a)return null;const b=read('b');return b?{a,b}:null;
}
function begin(pair) {
  hillKnown=false;birdTalkCount=0;orchardKnown=false;
  saved = {a:pair.a, b:pair.b, hatched:false, found:[], tapped:[]}; save();
  found = new Set(); tapped = new Set();
  setBond(pair.a, pair.b);
  $('entry').hidden = true; document.body.classList.remove('entering');
  if (savedLook) { saved.look = savedLook; save(); startHatchScene(); } else openLook(() => startHatchScene());
}
$('births').addEventListener('submit', e => { e.preventDefault(); const f = readForm(); if(f) begin(f); });
$('sample').addEventListener('click', () => begin(SAMPLE));

/* ---------- Hatching by the door, under the real sky ---------- */
let H = null;
/* ---------- The felt egg (CH-13), built in code ----------
   The values are workshop/staging/egg/spec.json, approved by Serena on November 28, 2026; lengths are
   fractions of the egg's width. Eight felt bands spiral round the egg in the two star colours, a braided
   cord along every seam and pale seed stitches on each band. Each band is also a petal: above a hinge low
   on the egg it can fold outward and untwist, so the spiral opens into a lotus. Nothing hints at the family. */
const EGG_SPEC = {aspect:1.24, taper:.16, bands:8, twist:.46, puff:.05, cord:{width:.038, height:.02}, speckle:{per_band:14, size:.011}, hinge:.23, open:{angle:72, untwist:.82}};
const EGG_W = 1, EGG_LIFT = .02;
function eggProfile(S) {
  // An upright egg: a sine lune whose upper half narrows by the taper, scaled to the approved width and height.
  const raw = v => { const c = -Math.cos(Math.PI * v); return [Math.sin(Math.PI * v) * (1 - S.taper * c), (1 + c) / 2]; };
  let m = 0; for (let i = 0; i <= 400; i++) m = Math.max(m, raw(i / 400)[0]);
  const R = EGG_W / 2, H = S.aspect * EGG_W, at = v => { const [r, y] = raw(Math.min(1, Math.max(0, v))); return [r / m * R, y * H]; };
  const prof = v => { const [r, y] = at(v), [r0, y0] = at(v - 1e-3), [r1, y1] = at(v + 1e-3); const nr = y1 - y0, ny = r0 - r1, l = Math.hypot(nr, ny) || 1; return {r, y, nr:nr / l, ny:ny / l}; };
  return {R, H, prof, vOf:y => Math.acos(Math.min(1, Math.max(-1, 1 - 2 * y / H))) / Math.PI};
}
function eggMaterial(color, U, H, side) {
  const m = new T.MeshToonMaterial({color, gradientMap:ramp, side});
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, {uFelt:{value:FELT_NAP}, uRim:FOLK.uRim, uRimK:FOLK.uRimK, uNight:FOLK.uNight, uGlow:U.glow, uSeamGlow:U.seam, uLining:U.lining});
    sh.vertexShader = `attribute vec3 aRest; attribute float aSeam; uniform float uSeamGlow[${U.seam.value.length}]; varying vec3 vRest; varying float vSeam;\n` + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = aRest; vSeam = aSeam < 0. ? 0. : uSeamGlow[int(aSeam + .5)];');
    sh.fragmentShader = 'uniform sampler2D uFelt; uniform vec3 uRim, uLining; uniform float uRimK, uNight, uGlow; varying vec3 vRest; varying float vSeam;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  // The felt nap, laid on from three sides in the closed egg's own space so it never swims as petals move.
  vec3 bn = normalize(vRest - vec3(0., ${glf(H / 2)}, 0.)), w = pow(abs(bn), vec3(4.)); w /= w.x + w.y + w.z;
  float nap = texture2D(uFelt, vRest.yz * 2.4).r * w.x + texture2D(uFelt, vRest.xz * 2.4).r * w.y + texture2D(uFelt, vRest.xy * 2.4).r * w.z;
  diffuseColor.rgb *= .82 + .22 * nap;
  // Inside, each petal is lined in a paler felt of its own star colour.
  if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, uLining * (.86 + .18 * nap), .3);`)
      .replace('#include <output_fragment>', `outgoingLight += uRim * uRimK * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.5) * diffuseColor.rgb;
  outgoingLight += diffuseColor.rgb * uNight * .12;
  outgoingLight += vec3(1., .8, .5) * uGlow * (gl_FrontFacing ? .16 : .2);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .78, .36), vSeam * .55); outgoingLight = mix(outgoingLight, vec3(1.15, .86, .42), vSeam * .6);
#include <output_fragment>`);
  };
  m.customProgramCacheKey = () => 'felt-egg';
  return m;
}
function buildFeltEgg(cA, cB) {
  const S = EGG_SPEC, P = eggProfile(S), {R, H, prof} = P, nB = S.bands, D = 2 * Math.PI / nB, TW = 2 * Math.PI * S.twist;
  // Two players of the same element share a star colour: the second band takes a paler tone of it, so the spiral still reads.
  const A = new T.Color(cA), B = new T.Color(cB); if (A.getHex() === B.getHex()) B.lerp(new T.Color('#fff6ea'), .38);
  const pos = [], petal = [], seam = [], idx = [], groups = [];
  const pt = (th, v, out = 0) => { const q = prof(v), r = q.r + q.nr * out; return [r * Math.sin(th), q.y + q.ny * out, r * Math.cos(th)]; };
  const add = (p, pe, se) => { pos.push(p[0], p[1], p[2]); petal.push(pe); seam.push(se); return pos.length / 3 - 1; };
  const puffAt = (u, q) => S.puff * EGG_W * Math.pow(Math.sin(Math.PI * u), .7) * (q.r / R);
  const group = (fn, mi) => { const s0 = idx.length; fn(); groups.push([s0, idx.length - s0, mi]); };
  // Shell: one lune per band, puffed between its seams; the petals share their edges while closed.
  const NU = 10, NV = 44, shell = p => { const b0 = pos.length / 3;
    for (let j = 0; j <= NV; j++) { const v = j / NV, q = prof(v); for (let i = 0; i <= NU; i++) { const u = i / NU; add(pt((p + u) * D + TW * v, v, puffAt(u, q)), p, -1); } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = b0 + j * (NU + 1) + i, b = a + NU + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } };
  // Cords: two thin strands along each seam, one on each petal's edge, weaving over each other like a braid.
  const rho = S.cord.width * EGG_W / 4, NC = 150, SIDES = 6, strand = (p, e) => { const b0 = pos.length / 3, side = e ? -1 : 1, ph = e ? Math.PI : 0, C = [];
    for (let j = 0; j <= NC; j++) { const v = .015 + .97 * j / NC, q = prof(v), k = Math.sqrt(Math.min(1, q.r / (.35 * R))), wv = 2 * Math.PI * 34 * v + ph;
      C.push({c:pt((p + e) * D + TW * v + side * rho * k * (1 + .35 * Math.sin(wv)) / Math.max(q.r, .01), v, (S.cord.height * EGG_W - rho) * k), q, th:(p + e) * D + TW * v, r:rho * k * (1 + .22 * Math.cos(wv))}); }
    C.forEach((s, j) => { const a = C[Math.max(0, j - 1)].c, b = C[Math.min(NC, j + 1)].c, Tn = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      const N = new T.Vector3(Math.sin(s.th) * s.q.nr, s.q.ny, Math.cos(s.th) * s.q.nr), Bn = new T.Vector3().crossVectors(Tn, N).normalize(), N2 = new T.Vector3().crossVectors(Bn, Tn);
      for (let i = 0; i < SIDES; i++) { const ang = i / SIDES * Math.PI * 2, cs = Math.cos(ang) * s.r, sn = Math.sin(ang) * s.r;
        add([s.c[0] + N2.x * cs + Bn.x * sn, s.c[1] + N2.y * cs + Bn.y * sn, s.c[2] + N2.z * cs + Bn.z * sn], p, (p + e) % nB); } });
    for (let j = 0; j < NC; j++) for (let i = 0; i < SIDES; i++) { const a = b0 + j * SIDES + i, a1 = b0 + j * SIDES + (i + 1) % SIDES; idx.push(a, a1, a + SIDES, a1, a1 + SIDES, a + SIDES); } };
  // Seed stitches: small pale stitches lying on each band, the same on every egg.
  let seed = 13; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const SP = S.speckle.size * EGG_W, ball = new T.SphereGeometry(1, 6, 4), bp = ball.attributes.position, bi = ball.index.array;
  const stitches = p => { for (let k = 0; k < S.speckle.per_band; k++) {
    let v; do v = .07 + .83 * rnd(); while (rnd() > prof(v).r / R);
    const u = .2 + .6 * rnd(), q = prof(v), th = (p + u) * D + TW * v, c = pt(th, v, puffAt(u, q) + SP * .25);
    const N = new T.Vector3(Math.sin(th) * q.nr, q.ny, Math.cos(th) * q.nr), t1 = new T.Vector3(Math.cos(th), 0, -Math.sin(th)), t2 = new T.Vector3().crossVectors(N, t1).normalize();
    const ang = rnd() * Math.PI, dir = t1.multiplyScalar(Math.cos(ang)).add(t2.multiplyScalar(Math.sin(ang))), sd = new T.Vector3().crossVectors(dir, N), b0 = pos.length / 3;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i) * SP * 1.1, y = bp.getY(i) * SP * .35, z = bp.getZ(i) * SP * .5;
      add([c[0] + dir.x * x + N.x * y + sd.x * z, c[1] + dir.y * x + N.y * y + sd.y * z, c[2] + dir.z * x + N.z * y + sd.z * z], p, -1); }
    for (const i of bi) idx.push(b0 + i); } };
  const bands = [...Array(nB).keys()];
  group(() => bands.filter(p => p % 2 === 0).forEach(shell), 0);
  group(() => bands.filter(p => p % 2 === 1).forEach(shell), 1);
  group(() => bands.forEach(p => { strand(p, 0); strand(p, 1); }), 2);
  group(() => bands.forEach(stitches), 3);
  ball.dispose();
  const geo = new T.BufferGeometry(), rest = new Float32Array(pos), pet = new Float32Array(petal);
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('aRest', new T.BufferAttribute(rest, 3)); geo.setAttribute('aSeam', new T.BufferAttribute(new Float32Array(seam), 1));
  geo.setIndex(idx); for (const [st, n, mi] of groups) geo.addGroup(st, n, mi); geo.computeVertexNormals();
  const U = {glow:{value:0}, seam:{value:new Array(nB).fill(0)}, lining:{value:new T.Color('#fff1dc')}};
  const mid = A.clone().lerp(B, .5), mats = [eggMaterial(A, U, H, T.DoubleSide), eggMaterial(B, U, H, T.DoubleSide), eggMaterial(new T.Color('#fff0da').lerp(mid, .18), U, H, T.FrontSide), eggMaterial(new T.Color('#fffaf0'), U, H, T.FrontSide)];
  const mesh = new T.Mesh(geo, mats); mesh.castShadow = true; mesh.receiveShadow = true; mesh.position.y = EGG_LIFT;
  // The storybook outline, pushed out along the surface so it follows the petals; only the shell carries it.
  const line = new T.MeshBasicMaterial({color:'#5b4660', side:T.BackSide}), hide = new T.MeshBasicMaterial({visible:false});
  line.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * .022;'); };
  line.customProgramCacheKey = () => 'egg-line';
  const ol = new T.Mesh(geo, [line, line, hide, hide]); ol.userData.isOutline = true; ol.raycast = () => {}; mesh.add(ol);
  // Light inside: seen only through the seams until the petals open.
  const core = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:'#ffe2a6', transparent:true, depthWrite:false, blending:T.AdditiveBlending, opacity:0}));
  core.position.y = EGG_LIFT + H * .42; core.scale.setScalar(.8); core.raycast = () => {};
  const pivot = new T.Group(); pivot.add(mesh, core);
  // Fold each petal: untwist above the hinge, then tilt it outward about its own hinge line. The tilt builds slowly along
  // the petal, from none at the hinge to the full approved angle at the tip, so the lower walls stay upright in a deep cup
  // and only the tips flare. As it opens, the upper petal also widens a little, so it reads round rather than spiky.
  const yh = S.hinge * H, vH = P.vOf(yh), rH = prof(vH).r, AO = S.open.angle * Math.PI / 180, bend = H - yh;
  const axis = bands.map(p => { const th = (p + .5) * D + TW * vH; return [Math.sin(th), Math.cos(th)]; });
  const vRest = new Float32Array(pet.length); for (let i = 0; i < pet.length; i++) vRest[i] = P.vOf(rest[3 * i + 1]) - vH;
  const open = new Array(nB).fill(0), shown = new Array(nB).fill(-1);
  const pose = () => {
    if (open.every((k, i) => Math.abs(k - shown[i]) < 1e-4)) return; open.forEach((k, i) => { shown[i] = k; });
    const a = geo.attributes.position.array;
    for (let i = 0, o = 0; i < pet.length; i++, o += 3) {
      const x0 = rest[o], y0 = rest[o + 1], z0 = rest[o + 2], p = pet[i], k = open[p];
      if (y0 <= yh || k <= 0) { a[o] = x0; a[o + 1] = y0; a[o + 2] = z0; continue; }
      const un = -TW * S.open.untwist * k * vRest[i], cu = Math.cos(un), su = Math.sin(un), x = x0 * cu + z0 * su, z = z0 * cu - x0 * su;
      const [nx, nz] = axis[p], hx = nx * rH, hz = nz * rH, dy = y0 - yh, dr = (x - hx) * nx + (z - hz) * nz, tx = x - hx - nx * dr, tz = z - hz - nz * dr;
      const f = Math.min(1, dy / bend), al = AO * k * Math.pow(f, 2.4), wide = 1 + .5 * k * Math.min(1, f * 1.6), ca = Math.cos(al), sa = Math.sin(al), dr2 = dr * ca + dy * sa;
      a[o] = hx + nx * dr2 + tx * wide; a[o + 1] = yh + dy * ca - dr * sa; a[o + 2] = hz + nz * dr2 + tz * wide;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  };
  // Which seam faces a point (in the egg's own space), for the stitched crack of the second warming.
  const seamToward = (x, z) => { const ph = Math.atan2(x, z); let best = 0, bd = 9; for (let s = 0; s < nB; s++) { const d = Math.abs(Math.atan2(Math.sin(s * D + TW * .6 - ph), Math.cos(s * D + TW * .6 - ph))); if (d < bd) { bd = d; best = s; } } return best; };
  const fade = o => { for (const m of [...mats, line]) { m.transparent = o < 1; m.opacity = o; } core.material.opacity = Math.min(core.material.opacity, o); };
  const dispose = () => { geo.dispose(); for (const m of [...mats, line, hide, core.material]) m.dispose(); };
  return {pivot, mesh, core, U, open, pose, seamToward, fade, dispose, H, bands:nB, colors:[A.getHexString(), B.getHexString()]};
}
function startHatchScene() {
  active = 'hatch'; $('where').textContent = 'A new arrival';
  if (critter && critter.root.parent) critter.root.parent.remove(critter.root);
  document.body.classList.add('hatching');
  const spot = surf(19, 191), up = spot.clone().normalize();
  world.add(player.root); player.root.position.copy(pushOut(surf(17, 174))); player.root.quaternion.setFromUnitVectors(UP, player.root.position.clone().normalize());
  faceAlong(player.root, spot.clone().sub(player.root.position), player.root.position.clone().normalize(), 1);
  const E = buildFeltEgg(bond.eggColors[0], bond.eggColors[1]), egg = E.mesh;
  const eggG = new T.Group(); eggG.add(E.pivot); place(eggG, 19, 191); eggG.scale.setScalar(.001); eggG.visible = false;
  const e1 = new T.Vector3(1, 0, 0).sub(up.clone().multiplyScalar(up.x)).normalize(), e2 = new T.Vector3().crossVectors(up, e1);
  const stars = [0, 1].map(i => { const s = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:bond.eggColors[i], transparent:true, depthWrite:false, blending:T.AdditiveBlending})); s.scale.setScalar(2.2); world.add(s); return s; });
  const flash = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:'#ffffff', transparent:true, depthWrite:false, blending:T.AdditiveBlending, opacity:0})); flash.position.copy(spot.clone().add(up.clone().multiplyScalar(.9))); world.add(flash);
  H = {phase:reduce ? 'egg' : 'fall', t:0, taps:0, spot, up, e1, e2, egg, eggG, E, stars, flash, trail:[], goal:{glow:0, open:new Array(E.bands).fill(0), seam:new Array(E.bands).fill(0)}};
  if (reduce) { eggG.visible = true; eggG.scale.setScalar(1); stars.forEach(s => { s.visible = false; }); }
  cam.tDist = cam.dist = camera.aspect < .8 ? 11 : 8.5; cam.tEl = cam.el = .78; cam.tAz = cam.az = -.1; camFrame.identity(); lastUp.set(0, 1, 0);
  $('hatch-hint').hidden = false; $('hint-text').textContent = reduce ? 'Something is inside. Warm the egg.' : 'Two birth moments, finding each other…'; $('warm').hidden = !reduce;
  say('Two stars are falling toward the garden.');
}
// The three warmings (CH-13): a glow and a wobble, a stitched crack of light along the seam that faces
// you, then light through every seam. The third leads straight into the opening; there is no fourth tap.
function warm() {
  if (!H || H.phase !== 'egg') return;
  H.taps++; H.wobble = 1; sfx.knock();
  const G = H.goal, E = H.E;
  if (H.taps === 1) G.glow = .22;
  if (H.taps === 2) {
    const c = E.pivot.worldToLocal(camera.position.clone()), s = E.seamToward(c.x, c.z);
    G.glow = .34; G.seam[s] = 1; G.open[s] = G.open[(s + E.bands - 1) % E.bands] = .03;
  }
  if (H.taps < 3) { $('hint-text').textContent = ['', 'It wiggled! Keep it warm…', 'Almost… one more.'][H.taps]; say($('hint-text').textContent); return; }
  H.phase = 'burst'; H.t = 0; $('warm').hidden = true; sfx.sparkle(); $('hint-text').textContent = '';
  G.glow = .7; G.seam.fill(.9); G.open.fill(.045);
  setCreature('bond'); if (critter.root.parent) critter.root.parent.remove(critter.root);
  place(critter.root, 19, 191, 10); critter.root.scale.setScalar(.001);
}
// The opening, as a function of time since the third warming, so a held moment is always the same picture.
const EGG_T = {leak:.9, open:reduce ? 2.6 : 1.7, hold:.35, fade:.7, meet:.9};
function eggEase(h, dt) { // glow, seams and petals drift toward the warming's goal
  const G = h.goal, E = h.E, r = Math.min(1, dt * 3);
  E.U.glow.value += (G.glow - E.U.glow.value) * r;
  G.seam.forEach((v, i) => { E.U.seam.value[i] += (v - E.U.seam.value[i]) * r; });
  G.open.forEach((v, i) => { E.open[i] += (v - E.open[i]) * r; });
  E.core.material.opacity = Math.min(1, E.U.glow.value * 1.3);
}
function hatchTick(dt) {
  const h = H; if (!h) return; h.t += dt;
  if (h.phase === 'fall') {
    const k = Math.min(1, h.t / 3.4);
    h.stars.forEach((s, i) => { const ang = k * k * 9 + i * Math.PI, r = 2.6 * (1 - k), ht = 11 * Math.pow(1 - k, 1.4) + .9;
      s.position.copy(h.spot).add(h.up.clone().multiplyScalar(ht)).add(h.e1.clone().multiplyScalar(Math.cos(ang) * r)).add(h.e2.clone().multiplyScalar(Math.sin(ang) * r));
      if (Math.random() < .6) { const tr = new T.Sprite(s.material.clone()); tr.scale.setScalar(.7); tr.position.copy(s.position); tr.userData.life = 1; world.add(tr); h.trail.push(tr); } });
    if (k >= 1) { h.phase = 'land'; h.t = 0; h.stars.forEach(s => { s.visible = false; }); h.eggG.visible = true; h.flash.material.opacity = 1; }
  } else if (h.phase === 'land') {
    const k = Math.min(1, h.t / .7); h.flash.scale.setScalar(.5 + k * 6); h.flash.material.opacity = 1 - k;
    const c = 1.7, p = Math.min(1, h.t / .6), b = 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); h.eggG.scale.setScalar(Math.max(.001, b));
    if (k >= 1) { h.phase = 'egg'; $('hint-text').textContent = 'Something is inside. Tap the egg to keep it warm.'; $('warm').hidden = false; say('The stars became an egg. Warm it three times.'); }
  } else if (h.phase === 'egg') {
    h.wobble = Math.max(0, (h.wobble || 0) - dt * 1.6);
    h.E.pivot.rotation.z = reduce ? 0 : Math.sin(t * (2 + h.taps)) * (.04 + h.taps * .03) + Math.sin(t * 30) * h.wobble * .2;
    eggEase(h, dt); h.E.pose();
  } else if (h.phase === 'burst') {
    if (h.holdAt != null) h.t = Math.min(h.t, h.holdAt);
    const E = h.E, T0 = EGG_T.leak, T1 = T0 + EGG_T.open, T2 = T1 + EGG_T.hold, T3 = T2 + EGG_T.fade, tt = h.t;
    if (tt < T0) { // warm 3: light through every seam, a last shiver
      h.wobble = Math.max(0, (h.wobble || 0) - dt * 1.6); eggEase(h, dt);
      E.pivot.rotation.z = reduce ? 0 : Math.sin(tt * 30) * h.wobble * .12;
    } else { // the petals fold open and untwist, and the light inside swells
      const k = Math.min(1, (tt - T0) / EGG_T.open), e = k * k * (3 - 2 * k);
      E.pivot.rotation.z = 0; E.open.fill(.045 + .955 * e);
      E.U.glow.value = .7 - .25 * e; E.U.seam.value.fill(.9 * (1 - e));
      E.core.material.opacity = .9 - .55 * e; E.core.scale.setScalar(.8 + .1 * e); E.core.position.y = EGG_LIFT + E.H * (.42 + .08 * e);
    }
    E.pose();
    if (tt >= T2) { const f = Math.min(1, (tt - T2) / .7); h.flash.material.opacity = .85 * (1 - f); h.flash.scale.setScalar(reduce ? 3 : 1 + f * 4); }
    if (tt >= T2) { const f = Math.min(1, (tt - T2) / EGG_T.fade); E.fade(1 - f); if (!reduce) E.pivot.scale.setScalar(1 - .2 * f); if (f >= 1) h.eggG.visible = false; }
    if (tt >= T2) { const p = Math.min(1, (tt - T2) / .7), c = 1.7, b = 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); critter.root.scale.setScalar(Math.max(.001, b * 1.15)); }
    critter.update(t, dt, false);
    if (tt > T2 + EGG_T.meet && !h.met) { h.met = true; critter.hop(); meet(); }
  }
  for (let i = h.trail.length - 1; i >= 0; i--) { const tr = h.trail[i]; tr.userData.life -= dt * 1.5; tr.material.opacity = Math.max(0, tr.userData.life) * .6; if (tr.userData.life <= 0) { world.remove(tr); h.trail.splice(i, 1); } }
}
function meet() {
  $('hatch-hint').hidden = true;
  $('meet-name').textContent = `Meet ${bond.name}!`;
  $('meet-sub').textContent = `Hatched from ${lowerPoss(NAME_A)} birth moment and ${isThem(NAME_B) ? 'theirs' : isYou(NAME_B) ? 'yours' : NAME_B + "'s"}. A little ${({fox:'fox-ish', bear:'bear-ish', bunny:'bunny-ish', axolotl:'axolotl-ish'})[bondFamily]} someone. Here's what makes ${bond.name} ${bond.name}:`;
  const ul = $('meet-quirks'); ul.innerHTML = '';
  bond.quirks.forEach(q => { const li = document.createElement('li'); li.innerHTML = '<span></span><small></small>'; li.firstChild.textContent = q.text; li.lastChild.textContent = AB.aspectLine(q.aspect, NAME_A, NAME_B); ul.appendChild(li); });
  $('meet').hidden = false; $('meet').scrollTop = 0; $('meet-go').focus({preventScroll:true}); say(`${bond.name} hatched.`);
}
$('warm').addEventListener('click', warm);
$('meet-go').addEventListener('click', () => {
  if (!H) return;
  $('meet').hidden = true; saved.hatched = true; { const d = new Date(); saved.hatchedOn = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } save(); document.body.classList.remove('hatching');
  world.remove(H.flash); world.remove(H.eggG); H.E.dispose(); H = null;
  active = 'out'; $('where').textContent = 'Outside'; cam.tDist = fitDist(); cam.tEl = .45;
  pal.path = []; pal.wait = 1;
  toast(`Your bond book is waiting. Explore to find its ${pages.length} pages.`);
});

/* ---------- The living world: seasons, garden weather, the field journal, and habits ---------- */
const FAST = new Set(['moon', 'sun', 'mercury', 'venus', 'mars']);
const WEATHER = {
  clear:{name:'Clear and bright', line:'Nothing in today’s sky is touching your charts. A quiet day.'},
  sunny:{name:'Sunny spells', line:'The Sun is lighting up one of your planets. Warm and easy.'},
  rain:{name:'Soft rain', line:'The Moon is stirring feelings today. A good day to stay close and cozy.'},
  blooming:{name:'The Blooming', line:'Venus is passing through. Affection and appreciation come easily.'},
  breezy:{name:'A brisk breeze', line:'Something quick is moving through: talk, plans, a little restlessness.'},
  aurora:{name:'Night lights', line:'Uranus is waking something up. Expect the unexpected, and look up after dark.'},
  mist:{name:'The Veiling', line:'Neptune is softening the edges. Lovely for dreaming, harder for clarity.'},
  frost:{name:'The Stillness', line:'Saturn is asking for patience. Slow things down.'},
  rainbow:{name:'A rainbow', line:'Jupiter is being generous. Something grows easier.'}
};
const FAST_WEATHER = {moon:'rain', venus:'blooming', mars:'breezy', mercury:'breezy', sun:'sunny'};
const SLOW_WEATHER = {uranus:'aurora', neptune:'mist', saturn:'frost', jupiter:'rainbow'};
let weatherReal = {day:'clear', slow:null, dayT:null, slowT:null}, weatherPreview = 'real', seasonPreview = 'real';
function computeWeather() {
  if (!chartA) return;
  const list = AB.transits(chartA, chartB, new Date());
  const day = list.find(x => FAST.has(x.tp)), slow = list.find(x => !FAST.has(x.tp));
  weatherReal = {day:day ? FAST_WEATHER[day.tp] : 'clear', slow:slow ? SLOW_WEATHER[slow.tp] : null, dayT:day || null, slowT:slow || null};
}
const weatherNow = () => weatherPreview === 'real' ? weatherReal.day : weatherPreview;
const slowNow = () => weatherPreview === 'real' ? weatherReal.slow : null;
function transitWords(x) { return x ? `${PLANET_NAME(x.tp)} is ${x.verb} ${lowerPoss(names[x.who])} ${PLANET_NAME(x.np)}` : ''; }
function seasonNow() {
  if (seasonPreview !== 'real') return seasonPreview;
  const m = new Date().getMonth(), south = LAT < 0, n = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][m];
  return south ? {winter:'summer', summer:'winter', spring:'autumn', autumn:'spring'}[n] : n;
}

/* seasons: trees, ground, grass, flowers */
// Felt palettes [main, highlight, accent]; each tree variant leans a little toward the accent.
const SEASON_TREES={
spring:{blossom:['#f2a9c4','#fbd3dc','#fff0f2'],apple:['#a8cd84','#cfe2a6','#f3d6de'],round:['#93bd78','#bcd897','#7fb58d'],lilac:['#c8b2ea','#e1d0f2','#f0c8e0']},
summer:{blossom:['#ec9db9','#f8c6d2','#f4b0a6'],apple:['#7fac5c','#a8c97a','#93b85e'],round:['#5f9a62','#8dbb74','#4f8f7a'],lilac:['#b9a3e2','#d6c3ee','#a99be0']},
autumn:{blossom:['#e0907a','#f2b98e','#d8707a'],apple:['#d69a4a','#ecc56e','#c8603f'],round:['#c27a3c','#e2a54e','#b0563a'],lilac:['#e6c25a','#f2da82','#d9a64a']},
winter:{blossom:['#cdbfd8','#e6dcef','#bfb4d6'],apple:['#b9c2c8','#d9dde6','#aab4c8'],round:['#6f8f86','#93ab9f','#5f7f80'],lilac:['#b8aed6','#d4cbe6','#a99fcf']}
};
const GROUND_SEASON={spring:['#86b46e','#aecb8c','#a2c486'],summer:['#6c9860','#93b276','#86ab6a'],autumn:['#8d955a','#b5a565','#b0835a'],winter:['#cdd0ea','#eceefa','#bdb6e0']};
const PLANT_SEASON={spring:['#a9c98a','#a8d08a'],summer:['#86ab68','#86b46c'],autumn:['#c79a5c','#b9a45e'],winter:['#dde3ea','#cdd6dc']};
let seasonApplied = null;
function paintGround(se){
  const col=groundMesh.geometry.attributes.color,pt=groundMesh.geometry.userData.patch,[lo,hi,pk]=GROUND_SEASON[se].map(c=>new T.Color(c)),c=new T.Color();
  for(let i=0;i<col.count;i++){const n=pt[i*2],m=pt[i*2+1];c.copy(lo).lerp(hi,FC.smooth(.32,.72,n)).lerp(pk,FC.smooth(.55,.85,m)*.6);col.setXYZ(i,c.r,c.g,c.b);}
  col.needsUpdate=true;
}
function applySeason(se) {
  if (se === seasonApplied) return; seasonApplied = se;
  const painted=new Set();
  for(const tr of trees){
    setCanopyFade(tr,0);const v=tr.userData.variant;
    if(!painted.has(v)){painted.add(v);const [a,b,acc]=SEASON_TREES[se][tr.userData.kind],f=[0,.35,.6,.2][tr.userData.vi];
      FC.paintFoliage(v.foliage,new T.Color(a).lerp(new T.Color(acc),f*.6),new T.Color(b).lerp(new T.Color(acc),f*.4),se==='winter');}
    tr.userData.crown.children.forEach(m=>{
      if(m.userData.treeRole==='foliage'){m.material=FOLIAGE_MAT;m.visible=!(tr.userData.orchardApple&&se==='winter');return;}
      m.visible=se!=='winter';
      if(tr.userData.orchardApple){m.material=toon(se==='spring'?'#fff0ec':se==='summer'?'#a7c77e':'#d96960');m.geometry=se==='spring'?BLOSSOM_GEO:FRUIT_GEO;m.scale.setScalar(se==='spring'?1:se==='summer'?.83:1);m.children.forEach(c=>{if(c.userData.fruitDetail)c.visible=se!=='spring';});}
    });
  }
  orchardStoredFruit.forEach(f=>{f.visible=se==='autumn'||se==='winter';});
  folkPlants.forEach((m,i)=>{m.material.color.set(PLANT_SEASON[se][i<2?0:1]);});
  flora.mushrooms.forEach(m=>{m.visible=se!=='winter';});
  paintGround(se);
  pathRibbon.material.color.set({spring:'#c9ab88',summer:'#c4a37f',autumn:'#b98f69',winter:'#ada3c8'}[se]);
  grassMat.color.set({spring:'#9cd284', summer:'#7fb47a', autumn:'#c0b76c', winter:'#c6d0e6'}[se]);
  flowers.forEach((f, i) => { f.visible = se === 'winter' ? i % 6 === 0 : se === 'autumn' ? i % 2 === 0 : true; });
  layoutFlowers(se);
}

/* weather layers */
const rainGeo = new T.BufferGeometry(), RAIN_N = 900, rainPos = new Float32Array(RAIN_N * 6), drops = [];
for (let i = 0; i < RAIN_N; i++) drops.push({x:(Math.random() - .5) * 16, z:(Math.random() - .5) * 16, h:Math.random() * 10});
rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({color:'#8d98cf', transparent:true, opacity:.85})); rain.frustumCulled = false; rain.visible = false; world.add(rain);
const flakeGeo = new T.BufferGeometry(), FLAKE_N = 400, flakePos = new Float32Array(FLAKE_N * 3), flakes = [];
for (let i = 0; i < FLAKE_N; i++) flakes.push({x:(Math.random() - .5) * 24, z:(Math.random() - .5) * 24, h:Math.random() * 10, ph:Math.random() * 6});
flakeGeo.setAttribute('position', new T.BufferAttribute(flakePos, 3));
const snow = new T.Points(flakeGeo, new T.PointsMaterial({color:'#ffffff', size:.16, transparent:true, opacity:.9, depthWrite:false})); snow.frustumCulled = false; snow.visible = false; world.add(snow);
function localFrame() { const up = (active === 'out' ? player.root.position : surf(0, 0)).clone().normalize(); const e1 = new T.Vector3(1, 0, 0).sub(up.clone().multiplyScalar(up.x)).normalize(), e2 = new T.Vector3().crossVectors(up, e1); return {up, e1, e2, base:player.root.position.clone()}; }
function rainTick(dt, on) {
  rain.visible = on; if (!on) return; const f = localFrame();
  for (let i = 0; i < RAIN_N; i++) { const d = drops[i]; d.h -= dt * 14; if (d.h < 0) { d.h = 9 + Math.random() * 2; d.x = (Math.random() - .5) * 16; d.z = (Math.random() - .5) * 16; }
    const p = f.base.clone().addScaledVector(f.e1, d.x).addScaledVector(f.e2, d.z); p.setLength(PR + d.h); const q = p.clone().setLength(PR + d.h + .8);
    rainPos.set([p.x, p.y, p.z, q.x, q.y, q.z], i * 6); }
  rainGeo.attributes.position.needsUpdate = true;
}
function snowTick(dt, on) {
  snow.visible = on; if (!on) return; const f = localFrame();
  for (let i = 0; i < FLAKE_N; i++) { const d = flakes[i]; d.h -= dt * 1.2; d.ph += dt; if (d.h < 0) { d.h = 9 + Math.random() * 2; d.x = (Math.random() - .5) * 24; d.z = (Math.random() - .5) * 24; }
    const p = f.base.clone().addScaledVector(f.e1, d.x + Math.sin(d.ph) * .4).addScaledVector(f.e2, d.z + Math.cos(d.ph * .8) * .4); p.setLength(PR + d.h); flakePos.set([p.x, p.y, p.z], i * 3); }
  flakeGeo.attributes.position.needsUpdate = true;
}
// drifting leaves or petals from the trees
const drifters = [];
for (let i = 0; i < 26; i++) { const m = new T.Mesh(new T.CircleGeometry(.12, 8), new T.MeshToonMaterial({color:'#f2a15e', gradientMap:ramp, side:T.DoubleSide})); m.scale.set(1, .6, 1); m.visible = false; m.userData = {t:Math.random() * 6}; world.add(m); drifters.push(m); }
function driftTick(dt, kind) {
  for (const m of drifters) {
    m.visible = !!kind; if (!kind) continue; const u = m.userData;
    if (!u.p || u.t <= 0) { const tr = trees[Math.floor(Math.random() * trees.length)]; u.p = tr.localToWorld(new T.Vector3((Math.random() - .5) * 1.6, 2.2, (Math.random() - .5) * 1.6)); u.t = 4 + Math.random() * 4; u.rest = 0;
      m.material.color.set(kind === 'petals' ? ['#ffb3c8', '#ffd1e0', '#fff0f4'][Math.floor(Math.random() * 3)] : ['#f2a15e', '#e9785a', '#ffcf7a', '#d98f5f'][Math.floor(Math.random() * 4)]); }
    u.t -= dt; const up = u.p.clone().normalize();
    if (u.p.length() > PR + .04) { u.p.addScaledVector(up, -dt * .7); const side = new T.Vector3(-up.z, 0, up.x).normalize(); u.p.addScaledVector(side, Math.sin(u.t * 3) * dt * .5); m.rotation.x += dt * 3; m.rotation.y += dt * 2; }
    else { u.p.setLength(PR + .04); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), up); }
    m.position.copy(u.p);
  }
}
// mist, frost sparkles, aurora, rainbow, falling stars
const frostGlints = [];
for (let i = 0; i < 60; i++) { const s = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:'#e6f2ff', transparent:true, depthWrite:false, blending:T.AdditiveBlending})); s.scale.setScalar(.25); s.position.copy(surf(8 + Math.random() * 40, Math.random() * 360, .08)); s.userData.o = Math.random() * 6; s.visible = false; world.add(s); frostGlints.push(s); }
const auroraMat = new T.ShaderMaterial({transparent:true, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide, uniforms:{uT:{value:0}, uA:{value:0}},
  vertexShader:'uniform float uT; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.y += sin(p.x * .05 + uT * .5) * 6.; p.z += sin(p.x * .03 + uT * .3) * 10.; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
  fragmentShader:'uniform float uT, uA; varying vec2 vUv; void main(){ float a = smoothstep(0., .3, vUv.y) * (1. - smoothstep(.45, 1., vUv.y)); float band = .6 + .4 * sin(vUv.x * 40. + uT); vec3 c = mix(vec3(.45, 1., .75), vec3(.85, .55, 1.), vUv.y); gl_FragColor = vec4(c, a * band * .85 * uA); }'});
const aurora = new T.Mesh(new T.PlaneGeometry(300, 70, 90, 6), auroraMat); aurora.position.set(0, 90, -170); aurora.rotation.x = .25; aurora.visible = false; scene.add(aurora);
const rainbowMat = new T.ShaderMaterial({transparent:true, depthWrite:false, side:T.DoubleSide, uniforms:{uA:{value:0}},
  vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader:'uniform float uA; varying vec2 vUv; vec3 hsv(float h){ vec3 k = clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); return k; } void main(){ float v = vUv.y; float a = smoothstep(0., .15, v) * (1. - smoothstep(.85, 1., v)); gl_FragColor = vec4(mix(hsv(v * .8), vec3(1.), .35), a * .45 * uA); }'});
const rainbow = new T.Mesh(new T.RingGeometry(110, 128, 96, 6, 0, Math.PI), rainbowMat); rainbow.visible = false; scene.add(rainbow);
const shooter = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:'#ffffff', transparent:true, depthWrite:false, blending:T.AdditiveBlending})); shooter.scale.set(8, 1.2, 1); shooter.visible = false; scene.add(shooter);
let shootT = 6;

/* little lives: ladybugs on flowers, a frog on a lily pad, snails in the rain */
const ladybugs = [];
for (let i = 0; i < 5; i++) {
  const f = flowers[(i * 13 + 5) % flowers.length]; const g = new T.Group();
  const shell = mk(new T.SphereGeometry(.09, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#ff5a5a', {lw:.012}); g.add(shell);
  for (const [x, z] of [[.04, .02], [-.04, .02], [0, -.05]]) { const d = new T.Mesh(S(.02, 6, 4), toon('#3b2f4a')); d.position.set(x, .07, z); g.add(d); }
  const hd = new T.Mesh(S(.04, 8, 6), toon('#3b2f4a')); hd.position.set(0, .02, .09); g.add(hd);
  g.position.set(.05, .47, 0); f.add(g); g.traverse(o => { o.userData.critter = 'ladybug'; }); ladybugs.push(g);
}
const frog = new T.Group();
{ const b = mk(S(.22, 16, 12), '#9fd38a'); b.scale.set(1.1, .7, 1); b.position.y = .14; frog.add(b);
  for (const sx of [-1, 1]) { const e = mk(S(.08, 10, 8), '#9fd38a'); e.position.set(sx * .1, .3, .08); frog.add(e); const p = new T.Mesh(S(.04, 8, 6), toon('#2b2236')); p.position.set(sx * .1, .33, .14); frog.add(p); }
  frog.position.set(.6, .06, .4); pond.add(frog); frog.traverse(o => { o.userData.critter = 'frog'; }); frog.userData.hop = 0; }
const snails = [];
for (let i = 0; i < 3; i++) {
  const g = new T.Group(); const shell = mk(new T.TorusGeometry(.1, .06, 8, 16), '#e8b48a'); shell.position.y = .16; g.add(shell);
  const body = mk(new T.CapsuleGeometry(.05, .22, 4, 8), '#c9b8a6', {lw:.012}); body.rotation.z = Math.PI / 2; body.position.y = .05; g.add(body);
  g.userData = {critter:'snail', th:14 + i * 9, ph:176 + i * 4}; g.traverse(o => { o.userData.critter = 'snail'; }); place(g, g.userData.th, g.userData.ph, 90); g.visible = false; snails.push(g);
}

/* the field journal */
const JOURNAL = [
  ['bf-Peach wing', 'Peach wing butterfly', 'Loves the warm side of the garden.'], ['bf-Lilac sail', 'Lilac sail butterfly', 'Drifts more than it flies.'], ['bf-Butter dot', 'Butter dot butterfly', 'Small, quick and very yellow.'],
  ['bf-Sky flutter', 'Sky flutter butterfly', 'The colour of a clear morning.'], ['bf-Rose flicker', 'Rose flicker butterfly', 'Always near the blossoms.'], ['bf-Paper ghost', 'Paper ghost butterfly', 'Pale as a page. Shy.'],
  ['firefly', 'Firefly', 'Only comes out after dark.'], ['ladybug', 'Ladybug', 'Napping on a flower.'], ['frog', 'Pond frog', 'Sings at dusk and in the rain.'],
  ['snail', 'Garden snail', 'Only out when it rains.'], ['star', 'Falling star', 'Seen on a night of night lights.'], ['apple', 'An apple', 'Shaken from the apple tree.'],
  ['blossom', 'A blossom', 'Drifted down from the blossom tree.'], ['leaf', 'An autumn leaf', 'Caught as it fell.'], ['flake', 'First snow', 'Seen when the garden went white.'], ['gift', 'A gift', 'Your little one brought you something.'],
  ['w-rain', 'Soft rain', 'Weather of a Moon day.'], ['w-blooming', 'The Blooming', 'Weather of a Venus day.'], ['w-breezy', 'A brisk breeze', 'Weather of a quick-planet day.'],
  ['w-mist', 'The Veiling', 'Neptune’s soft mist.'], ['w-frost', 'The Stillness', 'Saturn’s frost.'], ['w-aurora', 'Night lights', 'Uranus’s aurora.'], ['w-rainbow', 'A rainbow', 'Jupiter’s generosity.']
];
let journal = new Set();
function note(id) {
  const e = JOURNAL.find(j => j[0] === id); if (!e || journal.has(id)) return;
  journal.add(id); if (saved) { saved.journal = [...journal]; save(); } sfx.chime(true); queueFind('jot', id);
  $('discover').querySelector('small').textContent = 'New in your field journal'; $('discover-title').textContent = e[1];
  $('discover').hidden = false; $('discover').classList.remove('show'); void $('discover').offsetWidth; $('discover').classList.add('show'); discoverT = 3.6; say(`New in your field journal: ${e[1]}.`);
}
function renderJournal() {
  const list = $('journal-pages'); list.innerHTML = '';
  $('journal-count').textContent = `${journal.size} of ${JOURNAL.length} found`;
  for (const [id, title, line] of JOURNAL) { const li = document.createElement('li'); const got = journal.has(id); li.className = 'page jot' + (got ? '' : ' locked'); li.innerHTML = '<h3></h3><p></p>'; li.querySelector('h3').textContent = got ? title : '?'; li.querySelector('p').textContent = got ? line : (id.startsWith('w-') ? 'A kind of weather you haven’t seen yet.' : 'Something still out there.'); list.appendChild(li); }
}
for (const [btn, show, hide] of [['tab-bond', 'bond-view', 'journal-view'], ['tab-journal', 'journal-view', 'bond-view']]) $(btn).addEventListener('click', () => {
  $(show).hidden = false; $(hide).hidden = true; $('tab-bond').setAttribute('aria-selected', String(btn === 'tab-bond')); $('tab-journal').setAttribute('aria-selected', String(btn === 'tab-journal')); if (btn === 'tab-journal') renderJournal();
});
$('preview').addEventListener('change', e => { const v = e.target.value; if (v.startsWith('s-')) { seasonPreview = v.slice(2); weatherPreview = 'real'; } else { weatherPreview = v; seasonPreview = 'real'; } skyTimer = 0; });
$('clock-btn').addEventListener('click', () => {
  if (!chartA) return; const w = weatherNow(), s = slowNow();
  card(`Today's garden weather: ${WEATHER[w].name}`, `<p>${esc(WEATHER[w].line)}</p>${weatherPreview === 'real' && weatherReal.dayT ? `<p class="sub">${esc(transitWords(weatherReal.dayT))}, ${weatherReal.dayT.orb.toFixed(1)}° from exact.</p>` : ''}${s ? `<p><b>The longer weather: ${esc(WEATHER[s].name)}.</b> ${esc(WEATHER[s].line)}</p>${weatherReal.slowT ? `<p class="sub">${esc(transitWords(weatherReal.slowT))}, ${weatherReal.slowT.orb.toFixed(1)}° from exact.</p>` : ''}` : ''}<p class="sub">Garden weather is symbolic: it reads today's real sky against your two charts. It isn't a forecast of anything.</p><p class="sub">It's ${seasonNow()} in the garden.</p>`);
});

/* habits that come from the charts */
const hab = {zoom:0, giftAt:0, napping:false};
const topSyn = () => syn.slice(0, 6);
const hasMars = () => topSyn().some(s => s.a === 'mars' || s.b === 'mars');
const hasVenus = () => topSyn().some(s => s.a === 'venus' || s.b === 'venus');
function habitPick(insideNow) { // called when the companion is idle and about to choose somewhere to go
  if (critterFam !== 'bond') return null;
  const w = weatherNow(), now = performance.now() / 1000;
  if (!insideNow && night > .75 && Math.random() < .7) { hab.napping = true; critter.sleep = true; pal.wait = 9; $('bubble').textContent = 'Zzz…'; $('bubble').hidden = false; bubbleT = 4; return 'nap'; }
  if (!insideNow && w === 'rain') { if (bondFamily === 'axolotl') { critter.hop(); if (Math.random() < .3) { $('bubble').textContent = 'Rain!'; $('bubble').hidden = false; bubbleT = 2; } pal.wait = 1.2; return 'splash'; } pal.path = [pushOut(DOOR_OUT.clone())]; return 'shelter'; }
  if (hasMars() && Math.random() < .06) { const c = critter.root.position.clone(), up = insideNow ? UP : c.clone().normalize(), e1 = new T.Vector3(1, 0, 0).sub(up.clone().multiplyScalar(up.x)).normalize(), e2 = new T.Vector3().crossVectors(up, e1);
    pal.path = []; for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI * 2, p = c.clone().addScaledVector(e1, Math.cos(a) * 1.3 - 1.3).addScaledVector(e2, Math.sin(a) * 1.3); pal.path.push(insideNow ? clampInside(p) : pushOut(p)); }
    hab.zoom = 1; $('bubble').textContent = 'Zoomies!'; $('bubble').hidden = false; bubbleT = 2.2; return 'zoom'; }
  if (!insideNow && hasVenus() && night < .4 && now - hab.giftAt > 75 && Math.random() < .25) { hab.giftAt = now; hab.gift = true; pal.path = [player.root.position.clone()]; return 'gift'; }
  return null;
}
function giftDelivered() {
  hab.gift = false; const f = new T.Group(); const c = ['#ff9bb3', '#fff0a6', '#c9a0ff'][Math.floor(Math.random() * 3)];
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, p = mk(S(.07, 8, 6), c, {line:false}); p.position.set(Math.cos(a) * .08, .05, Math.sin(a) * .08); f.add(p); }
  const mid = mk(S(.05, 8, 6), '#ffd166', {line:false}); mid.position.y = .07; f.add(mid);
  const pp = critter.root.position.clone().lerp(player.root.position, .5); world.add(f); f.position.copy(pp.setLength(PR + .02)); f.quaternion.setFromUnitVectors(UP, pp.clone().normalize());
  critter.hop(); toast(`${bond.name} brought you a little flower.`); note('gift');
}

function livingTick(dt) {
  const se = seasonNow(); applySeason(se);
  const w = weatherNow(), sl = slowNow(), out = active !== 'in';
  rainTick(dt, out && w === 'rain'); snowTick(dt, out && se === 'winter');
  driftTick(dt, out ? (se === 'autumn' || w === 'breezy' ? 'leaves' : w === 'blooming' || se === 'spring' ? 'petals' : null) : null);
  windUniform.value += ((w === 'breezy' ? 3 : w === 'rain' ? 1.8 : 1) - windUniform.value) * Math.min(1, dt * 2);
  const misty = w === 'mist' || sl === 'mist' && (new Date().getHours() < 11);
  if (out && misty) { const fc = new T.Color(night > .5 ? '#4b4670' : '#ece6f6'); if (!scene.fog) scene.fog = new T.FogExp2(fc, .045); scene.fog.color.copy(fc); } else scene.fog = null;
  const frosty = w === 'frost' || sl === 'frost' && (night > .3 || new Date().getHours() < 10);
  frostGlints.forEach(s => { s.visible = out && frosty; if (s.visible) s.material.opacity = .3 + .7 * Math.abs(Math.sin(t * 1.5 + s.userData.o)); });
  const showAurora = (w === 'aurora' || sl === 'aurora') && night > .55; aurora.visible = showAurora; auroraMat.uniforms.uT.value = t; auroraMat.uniforms.uA.value += ((showAurora ? 1 : 0) - auroraMat.uniforms.uA.value) * Math.min(1, dt * 2.5);
  if (showAurora) { const fw = new T.Vector3(); camera.getWorldDirection(fw); const su = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); aurora.position.copy(camera.position).addScaledVector(fw, 150).addScaledVector(su, 150 * Math.tan(camera.fov * Math.PI / 360) * .72); aurora.up.copy(su); aurora.lookAt(camera.position); shootT -= dt; if (shootT < 0) { shootT = 5 + Math.random() * 7; shooter.userData.k = 0; shooter.visible = true; shooter.userData.from = camera.position.clone().add(new T.Vector3(-60 + Math.random() * 40, 70, -120)); note('star'); } }
  if (shooter.visible) { shooter.userData.k += dt * .8; const k = shooter.userData.k; shooter.position.copy(shooter.userData.from).add(new T.Vector3(k * 70, -k * 25, 0)); shooter.material.opacity = Math.sin(Math.min(1, k) * Math.PI); if (k > 1) shooter.visible = false; }
  const bow = (w === 'rainbow' || sl === 'rainbow') && night < .3; rainbow.visible = bow; rainbowMat.uniforms.uA.value += ((bow ? 1 : 0) - rainbowMat.uniforms.uA.value) * Math.min(1, dt * 2.5);
  if (bow) { const away = skyU.sunDir.value.clone().negate(); away.y = 0; if (away.lengthSq() < 1e-4) away.set(0, 0, -1); away.normalize(); rainbow.position.copy(camera.position).addScaledVector(away, 200).add(new T.Vector3(0, -30, 0)); rainbow.lookAt(camera.position); }
  flowers.forEach(f => { const s = w === 'blooming' ? 1.35 : 1; f.scale.setScalar(f.scale.x + (s - f.scale.x) * Math.min(1, dt * 2)); });
  FOLK.uBloom.value += ((w === 'blooming' ? 1.35 : 1) - FOLK.uBloom.value) * Math.min(1, dt * 2);
  ladybugs.forEach(l => { l.visible = night < .4 && l.parent.visible; });
  if (out) animateAngler(dt);
  frog.visible = night > .3 || w === 'rain'; frog.userData.hop = Math.max(0, frog.userData.hop - dt * 2); frog.position.y = .06 + Math.sin(frog.userData.hop * Math.PI) * .5;
  snails.forEach((s, i) => { s.visible = out && w === 'rain'; if (s.visible) { s.userData.ph += dt * .6; s.position.copy(surf(s.userData.th, s.userData.ph)); s.quaternion.setFromUnitVectors(UP, s.position.clone().normalize()); s.rotateY(Math.PI / 2); } });
  if (out) { if (w !== 'clear' && w !== 'sunny') note('w-' + w); if (sl && (sl !== 'aurora' || showAurora)) note('w-' + sl); if (se === 'winter') note('flake'); }
  // windows and rain on the inside, too
  if (active === 'in') inWindows.forEach(m => { if (w === 'rain' || misty) m.color.lerp(new T.Color('#c9cfe6'), .05); });
}

/* ---------- Your look ---------- */
let look = Object.assign({}, DEFAULT_LOOK), lookOpen = false, afterLook = null;
function renderLookUI() {
  const row = (id, list, key, label, isStyle) => {
    const el = $(id); el.innerHTML = '';
    list.forEach((v, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = isStyle ? 'chip' : 'swatch';
      const val = isStyle ? v : i; b.setAttribute('aria-pressed', String(look[key] === val));
      if (isStyle) b.textContent = STYLE_NAME[v]; else { b.style.background = v; b.setAttribute('aria-label', `${label} ${i + 1} of ${list.length}`); }
      b.addEventListener('click', () => { look[key] = val; player.setLook(look); renderLookUI(); });
      el.appendChild(b);
    });
  };
  row('look-skin', LOOK.skin, 'skin', 'Skin tone'); row('look-style', LOOK.style, 'style', 'Hairstyle', true);
  row('look-hair', LOOK.hair, 'hair', 'Hair color'); row('look-sweater', LOOK.sweater, 'sweater', 'Sweater color');
}
function openLook(then) {
  voices.stop(); lookOpen = true; afterLook = then || null; if (critter) critter.root.visible = false; renderLookUI(); $('look').hidden = false; document.body.classList.add('looking');
  cam.tDist = camera.aspect < .8 ? 7.5 : 5.2; cam.tEl = .1; me.path = []; say('Choose how you look. Changes show on your character right away.');
}
function closeLook() {
  lookOpen = false; $('look').hidden = true; if (critter) critter.root.visible = true; document.body.classList.remove('looking');
  if (saved) { saved.look = Object.assign({}, look); save(); } else { try { localStorage.setItem(STORE + '.look', JSON.stringify(look)); } catch (e) {} }
  cam.tDist = active === 'in' ? inDist() : fitDist(); cam.tEl = active === 'in' ? .88 : .45;
  const then = afterLook; afterLook = null; if (then) then();
}
$('look-done').addEventListener('click', closeLook);
$('look-btn').addEventListener('click', () => openLook());
function faceCameraTick(dt) {
  if (!lookOpen) return;
  const up = active === 'in' ? UP : player.root.position.clone().normalize();
  const to = (active === 'in' ? camera.position.clone() : world.worldToLocal(camera.position.clone())).sub(player.root.position); to.sub(up.clone().multiplyScalar(to.dot(up)));
  faceAlong(player.root, to, up, dt * .6);
}

/* ---------- Sound: made softly in the browser, nothing downloaded ---------- */
const SND_KEY = 'astralbloom.sound.v1';
const snd = (() => { try { return ABVoices.preferences(JSON.parse(localStorage.getItem(SND_KEY) || '{}')); } catch (e) { return ABVoices.preferences(null); } })();
let AC = null, master, sfxBus, musicBus, voiceBus, musicLP, verb;
const voices = ABVoices.createPlayer({context:()=>AC,output:()=>voiceBus,enabled:()=>snd.voices,visible:()=>!document.hidden});
function hatchlingVoice(words,mood='normal'){ voices.play('hatchling',words,{family:critterFam==='bond'?bondFamily:critterFam,mood}); }
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume().catch(()=>{}); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { AC = new C(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = .75; master.connect(AC.destination);
  verb = AC.createConvolver(); const len = Math.floor(AC.sampleRate * 3), buf = AC.createBuffer(2, len, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.4); }
  verb.buffer = buf; const wet = AC.createGain(); wet.gain.value = .32; verb.connect(wet); wet.connect(master);
  sfxBus = AC.createGain(); sfxBus.gain.value = snd.sfx ? .55 : 0; sfxBus.connect(master); sfxBus.connect(verb);
  voiceBus = AC.createGain(); voiceBus.gain.value = snd.voices ? .55 : 0; voiceBus.connect(master);
  musicBus = AC.createGain(); musicBus.gain.value = 0;
  musicLP = AC.createBiquadFilter(); musicLP.type = 'lowpass'; musicLP.frequency.value = 2400; musicBus.connect(musicLP); musicLP.connect(master); musicLP.connect(verb);
  setInterval(musicTick, 120);
}
// iPhones mute this kind of sound with the silent switch unless a real <audio> element is playing too,
// and some browsers only let sound start inside the tap itself, so wake it on every kind of gesture.
let unlockEl = null;
function silentWav() { const n = 4410, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], {type:'audio/wav'})); }
function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  audioInit();
  if (AC && AC.state !== 'running') AC.resume().catch(() => {});
  if (AC && !unlockEl) { try { unlockEl = new Audio(silentWav()); unlockEl.loop = true; unlockEl.volume = .01; unlockEl.setAttribute('playsinline', ''); unlockEl.play().catch(() => { unlockEl = null; }); } catch (e) {} }
  if (AC) { const b = AC.createBuffer(1, 1, 22050), src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(0); }
}
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, unlockAudio, {capture:true, passive:true}));
document.addEventListener('visibilitychange', () => { if (document.hidden) voices.stop(); else if (AC && AC.state !== 'running') AC.resume().catch(() => {}); });
function env(t0, peak, attack, dur, bus) { const g = AC.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + attack); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); g.connect(bus); return g; }
function tone(freq, t0, dur, {type = 'sine', gain = .1, attack = .005, bus = sfxBus, partials = [[1, 1]]} = {}) {
  const g = env(t0, gain, attack, dur, bus);
  for (const [m, a] of partials) { const o = AC.createOscillator(); o.type = type; o.frequency.value = freq * m; const ag = AC.createGain(); ag.gain.value = a; o.connect(ag); ag.connect(g); o.start(t0); o.stop(t0 + dur + .05); }
}
let noiseBuf = null;
function noise(t0, dur, freq, q, gain, bus = sfxBus, sweepTo = null) {
  if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const src = AC.createBufferSource(); src.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  src.connect(f); f.connect(env(t0, gain, .004, dur, bus)); src.start(t0); src.stop(t0 + dur + .05);
}
const ready = () => AC && AC.state === 'running' && snd.sfx;
const sfx = {
  tap() { if (!ready()) return; const t0 = AC.currentTime, f = 560 + Math.random() * 90; tone(f, t0, .14, {gain:.09, partials:[[1, 1], [2.6, .22]]}); noise(t0, .025, 1600, 1.2, .03); },
  step() { if (!ready()) return; noise(AC.currentTime, .05, 900 + Math.random() * 200, 1.5, .02); },
  type() { if (!ready()) return; const t0 = AC.currentTime; noise(t0, .035, 2200 + Math.random() * 900, 2.2, .04); tone(280 + Math.random() * 50, t0, .06, {gain:.025}); },
  chime(high) { if (!ready()) return; const t0 = AC.currentTime, base = high ? [1319, 1568, 2093] : [1047, 1319, 1568]; base.forEach((f, i) => tone(f, t0 + i * .1, 1.8, {gain:.055, partials:[[1, 1], [2.76, .25], [5.4, .08]]})); },
  knock() { if (!ready()) return; const t0 = AC.currentTime; tone(196, t0, .25, {type:'triangle', gain:.12}); noise(t0, .04, 700, 1, .05); },
  sparkle() { if (!ready()) return; const t0 = AC.currentTime; [1568, 1760, 2093, 2349, 2637, 3136].forEach((f, i) => tone(f, t0 + i * .06, 1.1, {gain:.035, partials:[[1, 1], [3, .15]]})); },
  door() { if (!ready()) return; const t0 = AC.currentTime; noise(t0, .6, 350, .9, .05, sfxBus, 1300); tone(392, t0 + .05, .5, {type:'triangle', gain:.03}); }
};
document.addEventListener('click', e => { if (e.target.closest('button, select, summary, input[type=checkbox]')) sfx.tap(); }, true);
document.addEventListener('keydown', e => { if (e.target.matches('input[type=text], input[type=date], input[type=time]') && e.key.length === 1 || e.key === 'Backspace') sfx.type(); }, true);

// music: a music-box lullaby for arriving, and a slow garden piece that never quite repeats
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
const MIDI = {C2:36, D2:38, E2:40, F2:41, G2:43, A2:45, B2:47, C3:48, D3:50, E3:52, F3:53, G3:55, A3:57, Bb3:58, C4:60, D4:62, E4:64, F4:65, G4:67, A4:69, Bb4:70, C5:72, D5:74, E5:76, F5:77, G5:79, A5:81, C6:84, D6:86, E6:88};
const LULLABY = [ // [note, beats] — an original tune in C
  ['E5', 1], ['G5', .5], ['A5', .5], ['G5', 1], ['E5', 1], ['D5', 1], ['E5', .5], ['G5', .5], ['C5', 2],
  ['E5', 1], ['G5', .5], ['A5', .5], ['C6', 1], ['A5', 1], ['G5', 1.5], ['E5', .5], ['D5', 2],
  ['A4', 1], ['C5', .5], ['D5', .5], ['E5', 1], ['G5', 1], ['A5', 1], ['G5', .5], ['E5', .5], ['D5', 2],
  ['C5', 1], ['D5', .5], ['E5', .5], ['G5', 1], ['E5', 1], ['D5', 1.5], ['E5', .5], ['C5', 2]];
const LULL_BASS = ['C3', 'G2', 'A2', 'E2', 'F2', 'C3', 'F2', 'G2', 'C3', 'G2', 'A2', 'E2', 'F2', 'G2', 'C3', 'C3'];
const DAY_CHORDS = [['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['Bb3', 'D4', 'F4', 'A4'], ['C3', 'E3', 'G3', 'A3']];
const NIGHT_CHORDS = [['D3', 'F3', 'A3', 'C4'], ['A2', 'C3', 'E3', 'G3'], ['Bb3', 'D4', 'F4', 'A4'], ['F3', 'A3', 'C4', 'E4']];
const DAY_PLUCK = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'C6'], NIGHT_PLUCK = ['A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
const mus = {piece:null, next:0, i:0, bar:0, chord:0, chordAt:0, pluckAt:0};
function musicBox(f, t0, g = .07) { tone(f, t0, 2.4, {gain:g, attack:.003, bus:musicBus, partials:[[1, 1], [3, .16], [4.1, .05]]}); }
function pad(notes, t0, dur, g = .018) { for (const n of notes) { const o = AC.createOscillator(); o.type = 'triangle'; o.frequency.value = NOTE(MIDI[n]); o.detune.value = (Math.random() - .5) * 8;
  const gg = AC.createGain(); gg.gain.setValueAtTime(0, t0); gg.gain.linearRampToValueAtTime(g, t0 + 2.2); gg.gain.setValueAtTime(g, t0 + dur - 2.5); gg.gain.linearRampToValueAtTime(0, t0 + dur + .5); o.connect(gg); gg.connect(musicBus); o.start(t0); o.stop(t0 + dur + .6); } }
function pluck(f, t0, g = .045) { tone(f, t0, 1.3, {gain:g, attack:.004, bus:musicBus, partials:[[1, 1], [4, .12], [9.8, .03]]}); }
function musicTick() {
  if (!AC || AC.state !== 'running') return;
  const want = ['entry', 'hatch'].includes(active) || (lookOpen && !saved?.hatched) ? 'lullaby' : 'garden';
  const now = AC.currentTime, target = snd.music ? (want === 'lullaby' ? .6 : .5) : 0;
  if (want !== mus.piece) { musicBus.gain.cancelScheduledValues(now); musicBus.gain.setTargetAtTime(0, now, .4); mus.piece = want; mus.next = now + 1.6; mus.i = 0; mus.pos = 0; mus.chordAt = now + 1.6; mus.pluckAt = now + 3; return; }
  musicBus.gain.setTargetAtTime(target, now, .8);
  musicLP.frequency.setTargetAtTime(active === 'in' ? 1500 : night > .6 ? 1800 : 2600, now, 1);
  const horizon = now + .6;
  if (mus.piece === 'lullaby') {
    const beat = 60 / 64;
    while (mus.next < horizon) {
      const [n, b] = LULLABY[mus.i % LULLABY.length];
      if (mus.pos % 2 === 0) pad([LULL_BASS[(mus.pos / 2) % LULL_BASS.length]], mus.next, beat * 2.2, .03);
      musicBox(NOTE(MIDI[n]), mus.next);
      mus.next += b * beat; mus.pos += b; mus.i++;
      if (mus.i % LULLABY.length === 0) { mus.next += beat * 2; mus.pos = 0; }
    }
  } else {
    const nightish = night > .6, chords = nightish ? NIGHT_CHORDS : DAY_CHORDS, len = nightish ? 11 : 9;
    if (mus.chordAt < horizon) { pad(chords[mus.chord % 4], mus.chordAt, len); mus.chord++; mus.chordAt += len; }
    if (mus.pluckAt < horizon) {
      const pool = nightish ? NIGHT_PLUCK : DAY_PLUCK, n = pool[Math.floor(Math.random() * pool.length)];
      pluck(NOTE(MIDI[n]), mus.pluckAt, nightish ? .03 : .04);
      if (Math.random() < .3) pluck(NOTE(MIDI[n]) * 1.5, mus.pluckAt + .22, .025);
      mus.pluckAt += (nightish ? 2.2 : 1.1) + Math.random() * (nightish ? 3 : 2.2);
    }
  }
}
function setSound(key, on) {
  snd[key] = on; try { localStorage.setItem(SND_KEY, JSON.stringify(snd)); } catch (e) {}
  if (AC && key === 'sfx') sfxBus.gain.setTargetAtTime(on ? .55 : 0, AC.currentTime, .1);
  if (key === 'voices') { if (!on) voices.stop(); if (AC) voiceBus.gain.value = on ? .55 : 0; }
  document.querySelectorAll(`[data-snd="${key}"]`).forEach(b => { b.setAttribute('aria-pressed', String(on)); b.textContent = ({music:'Music: ',sfx:'Sounds: ',voices:'Voices: '})[key] + (on ? 'on' : 'off'); });
}
document.querySelectorAll('[data-snd]').forEach(b => b.addEventListener('click', () => { audioInit(); setSound(b.dataset.snd, !snd[b.dataset.snd]); }));
setSound('music', snd.music); setSound('sfx', snd.sfx); setSound('voices', snd.voices);

/* ---------- Controls that fold away, and a tidy stack for messages ---------- */
function setDock(open) { $('dock').classList.toggle('collapsed', !open); $('dock-toggle').setAttribute('aria-expanded', String(open)); $('dock-toggle').textContent = open ? 'Hide controls' : 'Controls'; }
$('dock-toggle').addEventListener('click', () => setDock($('dock').classList.contains('collapsed')));
setDock(innerWidth >= 700);
// Context actions and controls now share the pocket toolbar's normal-flow stack.

/* ---------- Sharing: two phones, one garden (only when someone taps "Invite them") ---------- */
const share = {available:false, on:false, id:null, key:null, me:'A', other:'B', queue:[], lastPos:'', lastLook:'', state:null, timer:0, busy:false};
const buddy = makePlayer(DEFAULT_LOOK); buddy.root.scale.setScalar(1.25); buddy.root.visible = false;
const buddyState = {path:[], space:null, shownLook:'', seenAt:0};
const giftObjs = [];
const otherName = () => share.me === 'A' ? NAME_B : NAME_A;
const ago = ms => { const m = Math.round(ms / 60000); return m < 2 ? 'just now' : m < 60 ? `${m} minutes ago` : m < 120 ? 'an hour ago' : m < 60 * 24 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };
async function api(method, path, data) {
  const r = await fetch('/api/gardens' + path, {method, headers:Object.assign({'content-type':'application/json'}, share.key ? {authorization:'Bearer ' + share.key} : {}), body:data ? JSON.stringify(data) : undefined});
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || 'request failed'); e.status = r.status; throw e; } return j;
}
(async () => { // is the garden server here? (it isn't on claude.ai or when opened as a file)
  if (!/^https?:$/.test(location.protocol)) return;
  try { const r = await fetch('/api/health', {cache:'no-store'}); share.available = r.ok && (await r.json()).ok === true; } catch (e) { share.available = false; }
  renderShareControls();
  if (share.available && pendingJoin) joinGarden(pendingJoin.id, pendingJoin.key);
  else if (share.available && saved && saved.share) { Object.assign(share, saved.share, {on:true}); share.other = share.me === 'A' ? 'B' : 'A'; renderShareControls(); shareSync(true); }
})();
const pendingJoin = (() => { const q = new URLSearchParams(location.search), id = q.get('g'), key = q.get('k'); if (!id || !key) return null; history.replaceState(null, '', location.pathname); return {id, key}; })();

function renderShareControls() {
  $('share-box').hidden = !share.available;
  $('invite').hidden = share.on; $('shared-on').hidden = !share.on; $('gift-btn').hidden = !share.on;
  if (share.on) $('shared-line').textContent = `${possessive(NAME_A) === 'Your' ? 'You' : NAME_A} and ${NAME_B === 'You' ? 'you' : NAME_B} share this garden.`;
}
const isDefault = n => !n || /^(you|them)$/i.test(n);
$('invite').addEventListener('click', () => {
  if (!saved || !saved.hatched) return;
  $('names-a').value = isDefault(saved.a.name) ? '' : saved.a.name; $('names-b').value = isDefault(saved.b.name) ? '' : saved.b.name;
  $('book').hidden = true; $('names').hidden = false; $('names-a').focus();
});
$('names-form').addEventListener('submit', async e => {
  e.preventDefault();
  const a = $('names-a').value.trim(), b = $('names-b').value.trim();
  if (!a || !b) { (a ? $('names-b') : $('names-a')).focus(); say('Add both names, so each of you knows whose things are whose.'); return; }
  $('names-go').disabled = true;
  try {
    saved.a.name = a; saved.b.name = b; save(); setBond(saved.a, saved.b); if (active === 'in') furnishFloor(floorOf);
    share.key = null;
    const r = await api('POST', '', {births:{a:saved.a, b:saved.b}, look, found:[...[...found].map(item => ({kind:'page', item})), ...[...journal].map(item => ({kind:'jot', item}))]});
    Object.assign(share, {on:true, id:r.id, key:r.ownerKey, me:'A', other:'B'});
    saved.share = {id:r.id, key:r.ownerKey, me:'A', invite:`${location.origin}/?g=${r.id}&k=${r.guestKey}`}; save();
    $('names').hidden = true; showInvite(); renderShareControls(); shareSync(true);
  } catch (err) { toast('Couldn’t reach the garden server. Try again in a moment.'); }
  $('names-go').disabled = false;
});
$('names-cancel').addEventListener('click', () => { $('names').hidden = true; });
function showInvite() {
  $('invite-link').value = saved.share.invite; $('invite-who').textContent = NAME_B;
  $('invite-share').hidden = !navigator.share; $('invite-sheet').hidden = false;
}
$('invite-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('invite-link').value); $('invite-copy').textContent = 'Copied'; } catch (e) { $('invite-link').select(); $('invite-copy').textContent = 'Press copy on your keyboard'; } setTimeout(() => { $('invite-copy').textContent = 'Copy link'; }, 2500); });
$('invite-share').addEventListener('click', () => { navigator.share({title:'Come visit our little garden', text:`${NAME_A} invited you to visit ${bond.name}.`, url:$('invite-link').value}).catch(() => {}); });
$('invite-done').addEventListener('click', () => { $('invite-sheet').hidden = true; });
$('invite-again').addEventListener('click', () => { if (saved.share && saved.share.invite) { $('book').hidden = true; showInvite(); } });
$('close-garden').addEventListener('click', async () => {
  if ($('close-garden').dataset.sure !== 'yes') { $('close-garden').dataset.sure = 'yes'; $('close-garden').textContent = 'Tap again to delete the shared garden for both of you'; return; }
  try { await api('DELETE', '/' + share.id); } catch (e) { if (e.status !== 404) { toast('Couldn\u2019t delete it just now. Try again in a moment.'); return; } }
  leaveShared(share.me === 'A' ? 'The shared garden is deleted. Your garden here is still yours.' : 'The shared garden is deleted.');
});
function leaveShared(msg) {
  share.on = false; share.id = share.key = null; if (saved) { delete saved.share; save(); }
  buddy.root.visible = false; if (buddy.root.parent) buddy.root.parent.remove(buddy.root); $('buddy-tag').hidden = true;
  giftObjs.forEach(o => o.parent && o.parent.remove(o)); giftObjs.length = 0;
  $('close-garden').dataset.sure = ''; $('close-garden').textContent = 'Delete our shared garden';
  renderShareControls(); toast(msg);
  if (share.me === 'B') { try { localStorage.removeItem(STORE); } catch (e) {} setTimeout(() => location.reload(), 2500); }
}

/* the invited person arrives */
async function joinGarden(id, key) {
  share.id = id; share.key = key;
  let st; try { st = await api('GET', '/' + id); } catch (e) { toast(e.status === 404 ? 'That invite link has expired or the garden was closed.' : 'Couldn’t reach the garden. Check your connection.'); share.key = null; return; }
  if (st.me === 'A') { // the inviter, opening their own garden on another device
    saved = Object.assign({a:st.births.a, b:st.births.b, hatched:true, found:[], tapped:[], journal:[]}, saved && saved.share && saved.share.id === id ? saved : {}, {share:{id, key, me:'A'}}); save();
  } else {
    const keep = saved && saved.share && saved.share.id === id ? saved : null;
    saved = keep || {a:st.births.a, b:Object.assign({}, st.births.b), hatched:true, found:[], tapped:[], journal:[]};
    saved.share = {id, key, me:'B'}; save();
  }
  Object.assign(share, {on:true, me:st.me, other:st.me === 'A' ? 'B' : 'A'});
  const bView = st.me === 'B' ? Object.assign({}, st.births.b, {name:'You'}) : st.births.b;
  setBond(st.births.a, bView); found = new Set(saved.found || []); journal = new Set(saved.journal || []); tapped = new Set(saved.tapped || []);
  $('entry').hidden = true; document.body.classList.remove('entering'); setCreature('bond'); active = 'out'; $('where').textContent = 'Outside';
  applyState(st, true); renderShareControls();
  if (st.me === 'B' && !(st.people.B && st.people.B.look)) {
    $('meet-name').textContent = `Welcome to ${bond.name}'s garden`;
    $('meet-sub').textContent = `${NAME_A} invited you. ${bond.name} hatched from ${lowerPoss(NAME_A)} birth moment and yours, and lives in a little round house that holds both your charts. Here's what makes ${bond.name} ${bond.name}:`;
    const ul = $('meet-quirks'); ul.innerHTML = '';
    bond.quirks.forEach(q => { const li = document.createElement('li'); li.innerHTML = '<span></span><small></small>'; li.firstChild.textContent = q.text; li.lastChild.textContent = AB.aspectLine(q.aspect, NAME_A, NAME_B); ul.appendChild(li); });
    $('meet-go').textContent = 'Come in'; $('meet').hidden = false; joining = true;
  }
}
let joining = false;
$('meet-go').addEventListener('click', () => { if (!joining) return; joining = false; $('meet').hidden = true; $('meet-go').textContent = 'Welcome home'; openLook(() => { share.lastLook = ''; shareSync(true); toast(`Your bond book is shared with ${NAME_A}. Explore to fill it together.`); }); });

/* keeping both phones in step */
function queueFind(kind, item) { if (share.on) { share.queue.push({kind, item}); clearTimeout(share.timer); share.timer = setTimeout(() => shareSync(true), 600); } }
function myPos() { return {space:active === 'in' ? floorOf : 'out', p:player.root.position.toArray()}; }
async function shareSync(force) {
  if (!share.on || share.busy || (document.hidden && !force)) return;
  if (active !== 'out' && active !== 'in') return;
  share.busy = true;
  const body = {}, pos = myPos(), posKey = pos.space + pos.p.map(v => v.toFixed(1)).join(','), lookKey = JSON.stringify(look);
  if (posKey !== share.lastPos) { body.pos = pos; share.lastPos = posKey; }
  if (lookKey !== share.lastLook) { body.look = look; share.lastLook = lookKey; }
  if (share.queue.length) { body.found = share.queue.splice(0); }
  try { applyState(await api('PATCH', '/' + share.id, body)); }
  catch (e) { if (e.status === 404) leaveShared('This shared garden was closed.'); else if (body.found) share.queue.unshift(...body.found); }
  share.busy = false;
}
setInterval(() => shareSync(false), 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) shareSync(true); });

function applyState(st, first) {
  share.state = st; const other = st.people[share.other], mine = share.me;
  // the bond book and journal are shared: take in what the other person found
  let newPages = 0;
  for (const f of st.found) {
    if (f.kind === 'page' && !found.has(f.item) && pages.some(p => p.id === f.item)) { found.add(f.item); if (f.who !== mine) newPages++; }
    if (f.kind === 'jot' && !journal.has(f.item)) journal.add(f.item);
  }
  if (newPages) { persistBook(); if (saved) { saved.journal = [...journal]; save(); } updateBookButton(); if (!first) toast(`${otherName()} found ${newPages === 1 ? 'a new page' : newPages + ' new pages'} in your bond book.`); }
  // their visits, and what happened to the things you left
  if (other && other.seenAt && saved) {
    const away = st.now - other.seenAt;
    if (first && saved.lastOtherSeen && other.seenAt > saved.lastOtherSeen && away > 60000) toast(`${otherName()} visited ${ago(away)}.`);
    saved.lastOtherSeen = other.seenAt;
  }
  saved.seenOpened = saved.seenOpened || [];
  for (const g of st.gifts) if (g.from === mine && g.openedAt && !saved.seenOpened.includes(g.id)) { saved.seenOpened.push(g.id); toast(`${otherName()} opened your ${GIFT_NAME[g.kind]}.`); }
  save();
  // their character
  if (other && other.look) { const lk = JSON.stringify(other.look); if (lk !== buddyState.shownLook) { buddy.setLook(other.look); buddyState.shownLook = lk; } }
  buddyState.pos = other && other.pos; buddyState.seenAt = other ? other.seenAt : 0; buddyState.now = st.now; buddyState.nowLocal = Date.now();
  renderGifts();
}
function buddyTick(dt) {
  const here = share.on && buddyState.pos && (buddyState.now - buddyState.seenAt) < 90000 && (active === 'out' ? buddyState.pos.space === 'out' : active === 'in' && buddyState.pos.space === floorOf);
  const parent = active === 'in' ? inside : world;
  if (!here) { buddy.root.visible = false; $('buddy-tag').hidden = true; return; }
  const target = new T.Vector3().fromArray(buddyState.pos.p);
  if (buddy.root.parent !== parent || !buddy.root.visible) { parent.add(buddy.root); buddy.root.position.copy(target); buddy.root.quaternion.setFromUnitVectors(UP, active === 'in' ? UP : target.clone().normalize()); buddy.root.visible = true; if (!buddyState.greeted) { buddyState.greeted = true; toast(`${otherName()} is here too.`); } }
  const arrived = (active === 'out' ? stepSphere : stepPlane)(buddy.root, target, 3.2, dt);
  if (active === 'out') { const up = buddy.root.position.clone().normalize(), cur = UP.clone().applyQuaternion(buddy.root.quaternion); buddy.root.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(cur, up)); }
  buddy.update(t, dt, !arrived);
  const h = buddy.root.localToWorld(new T.Vector3(0, 2.1, 0)).project(camera);
  const tag = $('buddy-tag'); tag.hidden = h.z > 1; tag.textContent = otherName(); Object.assign(tag.style, {left:(h.x * .5 + .5) * innerWidth + 'px', top:(-h.y * .5 + .5) * innerHeight + 'px'});
}

/* leaving things for each other */
const GIFT_NAME = {berry:'berry', flower:'flower', stone:'shiny stone', letter:'letter'};
function giftMesh(kind) {
  const g = new T.Group();
  if (kind === 'berry') { for (const [x, z] of [[0, 0], [.09, .05], [-.06, .08]]) { const b = mk(S(.08, 12, 8), '#e0507a'); b.position.set(x, .08, z); g.add(b); } const leaf = mk(S(.06, 8, 6), '#7fbf72', {line:false}); leaf.scale.set(1.4, .3, .7); leaf.position.set(0, .17, .02); g.add(leaf); }
  else if (kind === 'flower') { const c = '#ff9bb3'; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, p = mk(S(.07, 8, 6), c, {line:false}); p.position.set(Math.cos(a) * .09, .05, Math.sin(a) * .09); g.add(p); } const m = mk(S(.05, 8, 6), '#ffd166', {line:false}); m.position.y = .07; g.add(m); }
  else if (kind === 'stone') { const s = mk(new T.IcosahedronGeometry(.11, 0), '#c9b8f0', {mat:{emissive:'#a98be0', emissiveIntensity:.3}}); s.position.y = .09; s.scale.set(1.2, .8, 1); g.add(s); }
  else { const env = mk(new T.BoxGeometry(.3, .03, .2), '#fff6ea'); env.position.y = .03; g.add(env); const seal = mk(new T.CylinderGeometry(.035, .035, .015, 12), '#e0507a', {line:false}); seal.position.y = .055; g.add(seal); }
  const glint = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:'#fff4c2', transparent:true, depthWrite:false, blending:T.AdditiveBlending})); glint.scale.setScalar(.7); glint.position.y = .25; g.add(glint); g.userData.glint = glint;
  g.scale.setScalar(1.6); return g;
}
function renderGifts() {
  const st = share.state; if (!st) return;
  const wanted = st.gifts.filter(g => !g.openedAt), ids = new Set(wanted.map(g => g.id));
  for (let i = giftObjs.length - 1; i >= 0; i--) if (!ids.has(giftObjs[i].userData.giftId)) { const o = giftObjs[i]; if (o.parent) o.parent.remove(o); giftObjs.splice(i, 1); }
  for (const g of wanted) {
    if (giftObjs.some(o => o.userData.giftId === g.id)) continue;
    const m = giftMesh(g.kind); m.userData.giftId = g.id; m.userData.gift = g; m.traverse(o => { o.userData.giftId = g.id; });
    const p = new T.Vector3().fromArray(g.pos.p);
    if (g.space === 'out') { m.position.copy(p.setLength(PR + .02)); m.quaternion.setFromUnitVectors(UP, p.clone().normalize()); world.add(m); }
    else { m.position.copy(p).setY(0); m.userData.floor = g.space; inside.add(m); }
    giftObjs.push(m);
  }
  giftObjs.forEach(o => { if (o.userData.floor) o.visible = active === 'in' && floorOf === o.userData.floor; });
}
function openGift(id) {
  const o = giftObjs.find(x => x.userData.giftId === id); if (!o) return; const g = o.userData.gift;
  if (g.from === share.me) { toast(`Your ${GIFT_NAME[g.kind]} is waiting for ${otherName()}.`); return; }
  const lines = {berry:`${bond.name} gobbled it before you could blink.`, flower:'You tuck it behind your ear.', stone:'It catches the light like a tiny planet.', letter:''};
  card(`${otherName()} left you a ${GIFT_NAME[g.kind]}`, `<p class="sub">${esc(ago(share.state.now - g.createdAt))}</p>${g.kind === 'letter' ? `<p class="letter">${esc(g.note || '…')}</p>` : `<p>${esc(lines[g.kind])}</p>`}`);
  if (g.kind === 'berry') critter.hop();
  sfx.chime(true); note('gift');
  if (o.parent) o.parent.remove(o); giftObjs.splice(giftObjs.indexOf(o), 1);
  api('PATCH', '/' + share.id, {openGift:id}).then(st => applyState(st)).catch(() => {});
}
let giftKind = 'berry';
$('gift-btn').addEventListener('click', () => { $('gift-sheet').hidden = false; $('gift-to').textContent = otherName(); });
document.querySelectorAll('[data-gift]').forEach(b => b.addEventListener('click', () => {
  giftKind = b.dataset.gift; document.querySelectorAll('[data-gift]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('gift-note-row').hidden = giftKind !== 'letter';
}));
$('gift-cancel').addEventListener('click', () => { $('gift-sheet').hidden = true; });
$('gift-form').addEventListener('submit', async e => {
  e.preventDefault(); if (!share.on) return;
  const gift = {kind:giftKind, note:giftKind === 'letter' ? $('gift-note').value : '', pos:myPos()};
  if (giftKind === 'letter' && !gift.note.trim()) { $('gift-note').focus(); return; }
  $('gift-sheet').hidden = true; $('gift-note').value = '';
  try { applyState(await api('PATCH', '/' + share.id, {gift})); toast(`You left a ${GIFT_NAME[giftKind]} for ${otherName()}.`); sfx.chime(); }
  catch (err) { toast(err.status === 429 ? 'The garden is full of gifts. Wait until some are opened.' : 'Couldn’t leave it just now. Try again in a moment.'); }
});

/* ---------- The spotlight stage · Look Closer (blueprint §17) ---------- */
// One small lit stage: the world dims and pauses the way the map does, and the hatchling sits on a
// round felt rug in a warm pool of light, parchment by day and indigo at night. Drag turns it, a pinch
// goes from full body to face, and a naturalist's notebook page sits beside it. Nothing to score.
const spotDialog = document.createElement('dialog');
spotDialog.id = 'spotlight'; spotDialog.setAttribute('aria-labelledby', 'spot-name');
spotDialog.innerHTML = `<div class="spot-inner"><div class="spot-stage"><canvas id="spot-canvas" aria-label="The hatchling on the spotlight rug. Drag to turn it; pinch or use the views to come closer." role="img"></canvas>
<div class="spot-views" role="group" aria-label="Views"><button class="chip" data-spot-view="face">Face</button><button class="chip" data-spot-view="full" aria-pressed="true">Full</button><button class="chip" data-spot-view="back">Back</button></div>
<button class="chip spot-close" id="spot-close" aria-label="Close Look Closer">Close ✕</button></div>
<article class="spot-notes" id="spot-notes" aria-live="polite"></article></div>`;
document.body.appendChild(spotDialog);
const spot = {open:false, renderer:null, scene:null, cam:null, stand:null, who:null, yaw:0, tYaw:0, zoom:0, tZoom:0, pointers:new Map(), pinch:0, token:0};
const ELEMENT_WORD = {fire:'fiery peach', earth:'earthy sage', air:'airy butter', water:'watery lavender'};
const FAMILY_WORD = {fox:'Fox', bear:'Bear', bunny:'Bunny', axolotl:'Axolotl'};
const PRONOUNS = ['she/her', 'he/him', 'they/them', 'it/its', 'ze/zir', 'xe/xem'];
function spotBackdrop() { return new T.Color('#f3e7cf').lerp(new T.Color('#2d2b55'), Math.min(1, Math.max(0, night))); }
function spotScene() {
  if (spot.scene) return;
  const sc = spot.scene = new T.Scene(); spot.cam = new T.PerspectiveCamera(34, 1, .05, 60);
  // Softer and less golden than the first stage, which washed the felt out and pulled every coat toward yellow.
  sc.add(new T.HemisphereLight('#fbf6ef', '#a898cc', .42));
  const key = new T.SpotLight('#fff0dc', .64, 0, .62, .65); key.position.set(1.6, 6, 3.2); key.target.position.set(0, .4, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; sc.add(key, key.target);
  const fill = new T.DirectionalLight('#d9ccff', .2); fill.position.set(-3, 2, -2); sc.add(fill);
  // The round felt rug with a pale blanket stitch around its edge.
  const rug = new T.Mesh(new T.CylinderGeometry(1.55, 1.6, .06, 56), new T.MeshToonMaterial({color:'#c98fa6', gradientMap:ramp, map:FC.tex.felt()})); rug.position.y = .03; rug.receiveShadow = true; sc.add(rug);
  const inner = new T.Mesh(new T.CylinderGeometry(1.22, 1.22, .065, 56), new T.MeshToonMaterial({color:'#e6b9c6', gradientMap:ramp, map:FC.tex.felt()})); inner.position.y = .033; inner.receiveShadow = true; sc.add(inner);
  const stitchMat = toon('#fff4e6');
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, s = new T.Mesh(new T.BoxGeometry(.11, .012, .025), stitchMat); s.position.set(Math.cos(a) * 1.42, .066, Math.sin(a) * 1.42); s.rotation.y = -a + Math.PI / 2; sc.add(s); }
  const pool = new T.Mesh(new T.CircleGeometry(2.6, 48), new T.MeshBasicMaterial({color:'#fff2d6', transparent:true, opacity:.18, depthWrite:false})); pool.rotation.x = -Math.PI / 2; pool.position.y = .002; sc.add(pool);
  spot.stand = new T.Group(); sc.add(spot.stand);
}
function spotCharacter() { // its own copy of the hatchling, so the one in the garden stays where it is
  const f = critterFam === 'bond' ? bondFamily : critterFam, tA = critterFam === 'bond' ? bond.eggColors[0] : null, tB = critterFam === 'bond' ? bond.eggColors[1] : null;
  const fallback = buildCreature(f, tA, tB); spot.who = fallback; spotRelease(); spot.stand.add(fallback.root);
  const s = loadSculpt(f), token = ++spot.token;
  if (s) s.promise.then(ok => ok ? buildSculptedCreature(f, tA, tB, critterFam === 'bond' ? bond : {}) : null).then(sc => { if (sc && spot.open && spot.token === token) { spotRelease(); spot.stand.add(sc.root); spot.who = sc; } }).catch(() => {});
  spot.stand.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
function hatchDay() { const d = saved && saved.hatchedOn; if (!d) return 'Before the garden began keeping dates'; const x = new Date(d + 'T12:00:00'); return isNaN(x) ? d : x.toLocaleDateString(undefined, {year:'numeric', month:'long', day:'numeric'}); }
function spotMood() {
  if (critter && critter.sleep) return 'Sleepy, curled up for a nap';
  if (hab && hab.zoom) return 'Full of zoomies';
  if (active === 'out' && weatherNow() === 'rain' && bondFamily === 'axolotl') return 'Delighted by the rain';
  if (night > .7) return 'Drowsy, but staying up with you';
  return 'Content, keeping you company';
}
function aspectWords(s) { return `${lowerPoss(NAME_A)} ${s.a.charAt(0).toUpperCase() + s.a.slice(1)} ${s.type === 'conjunction' ? 'meeting' : s.type === 'opposition' ? 'facing' : s.type === 'square' ? 'squaring' : s.type === 'trine' ? 'in trine with' : 'in sextile with'} ${lowerPoss(NAME_B)} ${s.b.charAt(0).toUpperCase() + s.b.slice(1)}`; }
function seeLink(s) { const i = syn.indexOf(s); return i < 0 ? '' : `<button class="link" data-spot-aspect="${i}">See the connection</button>`; }
function silhouette(stage) { // faint, original outlines of what's to come: fuller frills, then wings
  const wings = stage === 'bloom' ? '<path d="M14 30 C2 18 4 6 18 14 C20 22 18 28 14 30Z M50 30 C62 18 60 6 46 14 C44 22 46 28 50 30Z"/>' : stage === 'budling' ? '<ellipse cx="17" cy="33" rx="5" ry="3.5"/><ellipse cx="47" cy="33" rx="5" ry="3.5"/>' : '';
  const k = stage === 'hatchling' ? 1 : stage === 'budling' ? 1.18 : 1.34;
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(32 60) scale(${k}) translate(-32 -60)">${wings}<circle cx="32" cy="26" r="13"/><ellipse cx="32" cy="46" rx="10" ry="12"/><path d="M19 20 l-7 -4 M19 25 l-8 0 M19 30 l-7 4 M45 20 l7 -4 M45 25 l8 0 M45 30 l7 4" stroke-width="${stage === 'hatchling' ? 3 : 4}" stroke-linecap="round" fill="none"/><path d="M40 54 Q54 56 58 50" stroke-width="5" stroke-linecap="round" fill="none"/></g></svg>`;
}
function renderSpotNotes(formOpen) {
  const box = $('spot-notes'); if (!bond) { box.innerHTML = ''; return; }
  const fam = bondFamily, A = chartA, B = chartB, eA = A.dominant, eB = B.dominant;
  const moonA = AB.signElement(A.sign(A.lon.moon)), moonB = AB.signElement(B.sign(B.lon.moon));
  const marsTie = syn.find(s => s.a === 'mars' || s.b === 'mars');
  const markLine = {freckles:`Freckles, because a Moon in a water sign (${moonA === 'water' ? lowerPoss(NAME_A) : lowerPoss(NAME_B)} Moon in ${AB.SIGNS[(moonA === 'water' ? A : B).sign((moonA === 'water' ? A : B).lon.moon)]}) leaves little drops wherever it's been.`,
    blush:`A warm blush, because a Moon in a fire sign (${moonA === 'fire' ? lowerPoss(NAME_A) : lowerPoss(NAME_B)} Moon in ${AB.SIGNS[(moonA === 'fire' ? A : B).sign((moonA === 'fire' ? A : B).lon.moon)]}) wears its feelings on its cheeks.`,
    spots:`Soft spots, because both Moons sit in earth or air (${AB.SIGNS[A.sign(A.lon.moon)]} and ${AB.SIGNS[B.sign(B.lon.moon)]}), steady and patterned like stones in a stream.`}[bond.markings];
  const tailLine = {spiky:`A little stitched ridge along its tail, from ${aspectWords(marsTie || {a:'mars', b:'mars', type:'square'})}: a spark that keeps things lively.`,
    curl:`A tail that curls up at the end, from ${aspectWords(marsTie || {a:'mars', b:'mars', type:'trine'})}: energy that likes to play.`,
    nub:'A short, sweet tail. Neither Mars touches the other chart closely, so it saves its energy for cuddles.'}[bond.tail];
  const custom = saved && saved.critter || {};
  const quirks = bond.quirks.map(q => `<li>${esc(q.text)} ${seeLink(q.aspect)}</li>`).join('');
  const fav = bond.favorite ? `Indoors, under the ${THREAD[bond.favorite.type].toLowerCase().replace(/^a /, '')} between ${aspectWords(bond.favorite).replace(/ (meeting|facing|squaring|in trine with|in sextile with) /, ' and ')}, your strongest contact. ${seeLink(bond.favorite)}` : 'Wherever you are.';
  box.innerHTML = `<p class="kicker">Field notes</p><h2 id="spot-name">${esc(bond.name)}</h2>
<p class="sub">${FAMILY_WORD[fam]} family · Hatchling${custom.pronouns ? ' · ' + esc(custom.pronouns) : ''}</p>
<dl>
<dt>Hatched</dt><dd>${esc(hatchDay())}</dd>
<dt>Coat</dt><dd><span class="swatch-dot" style="background:${bond.eggColors[0]}"></span><span class="swatch-dot" style="background:${bond.eggColors[1]}"></span> One colour from each star: ${lowerPoss(NAME_A)} ${ELEMENT_WORD[eA]} and ${lowerPoss(NAME_B)} ${ELEMENT_WORD[eB]}, felted together.</dd>
<dt>Markings</dt><dd>${markLine}</dd>
<dt>Tail</dt><dd>${tailLine} ${marsTie && bond.tail !== 'nub' ? seeLink(marsTie) : ''}</dd>
<dt>Quirks</dt><dd><ul class="spot-quirks">${quirks}</ul></dd>
<dt>Favourite spot</dt><dd>${fav}</dd>
<dt>Right now</dt><dd>${esc(spotMood())}</dd>
<dt>Growing up</dt><dd><div class="spot-stages"><figure class="now">${silhouette('hatchling')}<figcaption>Hatchling</figcaption></figure><figure>${silhouette('budling')}<figcaption>Budling, someday</figcaption></figure><figure>${silhouette('bloom')}<figcaption>Bloom, someday</figcaption></figure></div></dd>
</dl>
<details class="spot-name-form"${formOpen ? ' open' : ''}><summary>Name and pronouns</summary>
<label>Name <input id="spot-rename" maxlength="24" autocomplete="off" value="${esc(bond.name)}"></label>
<label>Pronouns <input id="spot-pronouns" maxlength="24" autocomplete="off" list="spot-pronoun-list" placeholder="Optional" value="${esc(custom.pronouns || '')}"></label>
<datalist id="spot-pronoun-list">${PRONOUNS.map(p => `<option value="${p}">`).join('')}</datalist>
<p class="hint">Both are optional and can change any time. Its chart name is ${esc(bond.chartName || bond.name)}.</p>
<div class="row"><button class="chip" id="spot-save-name">Save</button><button class="chip" id="spot-reset-name">Use its chart name</button></div></details>`;
  box.querySelectorAll('[data-spot-aspect]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.spotAspect; closeSpotlight(); openOurChart(); if (chartDialog.open) selectChart('aspect-' + i); }));
  const keep = (name, pronouns) => { if (!saved) return; saved.critter = {}; if (name && name !== bond.chartName) saved.critter.name = name; if (pronouns) saved.critter.pronouns = pronouns; if (!Object.keys(saved.critter).length) delete saved.critter; save(); bond.name = (saved.critter && saved.critter.name) || bond.chartName; renderSpotNotes(true); say(`Saved. ${bond.name}${pronouns ? ', ' + pronouns : ''}.`); };
  $('spot-save-name').addEventListener('click', () => keep($('spot-rename').value.trim().replace(/\s+/g, ' ').slice(0, 24), $('spot-pronouns').value.trim().slice(0, 24)));
  $('spot-reset-name').addEventListener('click', () => keep('', $('spot-pronouns').value.trim().slice(0, 24)));
}
function spotView(v, instant) {
  spot.tYaw = v === 'back' ? Math.PI : 0; spot.tZoom = v === 'face' ? 1 : 0;
  if (instant || reduce) { spot.yaw = spot.tYaw; spot.zoom = spot.tZoom; }
  spotDialog.querySelectorAll('[data-spot-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.spotView === v)));
}
function openSpotlight() {
  if (spot.open || !bond || !critter || active === 'hatch' || active === 'entry' || lookOpen || fading || chartDialog.open || mapDialog.open || !$('book').hidden) return false;
  stopWalking(); voices.stop(); spotScene(); spotCharacter(); renderSpotNotes();
  if (!spot.renderer) { spot.renderer = new T.WebGLRenderer({canvas:$('spot-canvas'), antialias:true}); spot.renderer.shadowMap.enabled = true; spot.renderer.shadowMap.type = T.PCFSoftShadowMap; spot.renderer.outputEncoding = renderer.outputEncoding; }
  spot.scene.background = spotBackdrop(); spot.open = true; spotView('full', true);
  spotDialog.showModal(); spotDialog.scrollTop = 0; $('spot-close').focus({preventScroll:true});
  hatchlingVoice(bond.name); say(`Looking closer at ${bond.name}. Drag to turn ${bond.name} around.`);
  return true;
}
function closeSpotlight() { if (spotDialog.open) spotDialog.close(); }
function spotRelease() { // free the stage copy's geometry and its own felt; shared toon materials stay
  if (!spot.stand) return;
  spot.stand.traverse(o => { if (!o.isMesh) return; if (!o.userData.isOutline || !o.isSkinnedMesh) o.geometry.dispose(); const k = o.material.customProgramCacheKey && o.material.customProgramCacheKey(); if ((k && k.startsWith('felt-coat')) || k === 'felt-line' || o.material.isShaderMaterial) o.material.dispose(); });
  spot.stand.clear();
}
spotDialog.addEventListener('close', () => { spot.open = false; spot.token++; spot.pointers.clear(); spotRelease(); spot.who = null; voices.stop(); clock.getDelta(); });
$('spot-close').addEventListener('click', closeSpotlight);
spotDialog.querySelectorAll('[data-spot-view]').forEach(b => b.addEventListener('click', () => spotView(b.dataset.spotView)));
{
  const c = $('spot-canvas'), d2 = () => { const [a, b] = [...spot.pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  c.addEventListener('pointerdown', e => { spot.pointers.set(e.pointerId, {x:e.clientX, y:e.clientY}); c.setPointerCapture(e.pointerId); spot.pinch = spot.pointers.size === 2 ? d2() : 0; });
  c.addEventListener('pointermove', e => { const p = spot.pointers.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x; spot.pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
    if (spot.pointers.size === 2) { const d = d2(); if (spot.pinch) spot.tZoom = Math.min(1, Math.max(0, spot.tZoom + (d - spot.pinch) / 220)); spot.pinch = d; } else { spot.tYaw += dx * .012; } if (reduce) { spot.yaw = spot.tYaw; spot.zoom = spot.tZoom; } });
  const up = e => { spot.pointers.delete(e.pointerId); spot.pinch = 0; };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); spot.tZoom = Math.min(1, Math.max(0, spot.tZoom - Math.sign(e.deltaY) * .12)); if (reduce) spot.zoom = spot.tZoom; }, {passive:false});
  c.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') spot.tYaw -= .3; if (e.key === 'ArrowRight') spot.tYaw += .3; });
  c.tabIndex = 0;
}
function spotTick(dt) {
  if (!spot.open || !spot.renderer) return;
  const c = $('spot-canvas'), w = c.clientWidth | 0, h = c.clientHeight | 0; if (!w || !h) return;
  const pr = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(w * pr) || c.height !== Math.round(h * pr)) { spot.renderer.setPixelRatio(pr); spot.renderer.setSize(w, h, false); }
  const k = reduce ? 1 : Math.min(1, dt * 6); spot.yaw += (spot.tYaw - spot.yaw) * k; spot.zoom += (spot.tZoom - spot.zoom) * k;
  spot.stand.rotation.y = spot.yaw;
  const z = spot.zoom, aspect = w / h, fit = aspect < .9 ? 1 / aspect * .9 : 1;
  spot.cam.aspect = aspect; spot.cam.position.set(0, .95 + z * .05, (4.6 - z * 2.1) * Math.max(1, fit * .85)); spot.cam.lookAt(0, .62 + z * .28, 0); spot.cam.updateProjectionMatrix();
  if (spot.who) spot.who.update(performance.now() / 1000, reduce ? 0 : dt, false);
  spot.renderer.render(spot.scene, spot.cam);
}
// Press and hold on the hatchling opens Look Closer; an ordinary tap keeps its meaning.
const HOLD_MS = 550; let holdTimer = 0, held = false;
canvas.addEventListener('pointerdown', e => { held = false; clearTimeout(holdTimer); if (pointers.size !== 1 || active === 'hatch' || active === 'entry') return; const x = e.clientX, y = e.clientY;
  holdTimer = setTimeout(() => { if (!down || down.moved >= 8 || pointers.size !== 1) return; const hit = pickTap(x, y); if (hit && hit.object.userData.creature && openSpotlight()) { held = true; down = null; pointers.clear(); } }, HOLD_MS); });
['pointerup', 'pointercancel'].forEach(ev => canvas.addEventListener(ev, () => clearTimeout(holdTimer)));
$('look-closer').addEventListener('click', () => { openSpotlight(); });

/* ---------- Loop ---------- */
const clock = new T.Clock(); let t = 0, skyTimer = 0;
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
function tick() {
  const dt = Math.min(clock.getDelta(), .05);
  // The map is a modal navigation instrument: freeze local movement, camera and
  // discovery-producing simulation while reading it. Shared server sync continues.
  if(mapDialog.open){if(performance.now()-mapLastDraw>300&&mapEntrySignature()!==mapRenderedSignature)renderGlobeMap();requestAnimationFrame(tick);return;}
  // Look Closer pauses the world the same way; only its own small stage draws.
  if(spot.open){spotTick(dt);requestAnimationFrame(tick);return;}
  t += reduce ? 0 : dt;
  skyTimer -= dt; if (skyTimer <= 0) { updateSky(skyDate()); skyTimer = followNow ? 5 : .1; if (followNow) $('hour').value = hourOf(new Date()); inWindows.forEach(m => m.color.copy(skyU.bottom.value).lerp(skyU.top.value, .4)); inHemi.intensity = .42 + .18 * (1 - night);
    const w = weatherNow(); if (w === 'rain' || w === 'mist') { skyU.top.value.lerp(new T.Color(night > .5 ? '#2c2a48' : '#aeb0cc'), .55); skyU.bottom.value.lerp(new T.Color(night > .5 ? '#3d3b5c' : '#d9d6e8'), .55); sunLight.intensity *= .55; hemi.intensity *= .85; }
    updateOutdoorFurLight();if (chartA) $('sky-line').textContent += ` · ${WEATHER[w].name.toLowerCase()}`; }
  livingTick(dt);
  if (share.on) { buddyTick(reduce ? 0 : dt); giftObjs.forEach(o => { o.userData.glint.material.opacity = .4 + .6 * Math.abs(Math.sin(t * 2 + o.position.x)); }); }
  // you
  if (active === 'entry') cam.tAz += dt * .06;
  if (active === 'hatch' && !chartDialog.open) hatchTick(dt);
  if ((active === 'out' || active === 'in') && !lookOpen && !fading && !chartDialog.open) keyWalk();
  faceCameraTick(dt);
  let moving = false;
  if (me.path.length && !fading && !chartDialog.open) {
    const arrived = (active === 'out' ? stepSphere : stepPlane)(player.root, me.path[0], 3.4, dt);
    if (arrived) { me.path.shift(); if (me.pending && !me.path.length) { const k = me.pending; me.pending = null; if (nearby() === k) doAct(k); } } else moving = true;
  }
  if (active !== 'in') { const up = player.root.position.clone().normalize(), cur = UP.clone().applyQuaternion(player.root.quaternion); player.root.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(cur, up)); }
  player.update(t, reduce ? 0 : dt, moving);
  companionTick(t, reduce ? 0 : dt, active === 'in');
  animateHill(dt);updateOrchard();
  const k = nearby(); $('act').hidden = !k || fading || k === 'in' || k === 'out'; if (k) { $('act').textContent = ACT_LABEL[k]; $('act').dataset.kind = k; }
  updateChartControls(); updateMapButton();
  if (discoverT > 0) { discoverT -= dt; if (discoverT <= 0) $('discover').hidden = true; }
  if (active !== 'in') {
    grassUniform.value = t; FOLK.uTime.value = t; starU.uT.value = t;
    for (const tr of trees) { const s = tr.userData; if (s.shake > 0) { s.shake = Math.max(0, s.shake - dt * 1.5); s.crown.rotation.z = Math.sin(s.shake * 30) * .08 * s.shake; } else s.crown.rotation.z = Math.sin(t * .8 + tr.position.x) * .015; }
    for (const f of fallen) { const r = f.m.position.length(); if (r > f.rest) { f.v += 9 * dt; f.m.position.setLength(Math.max(f.rest, r - f.v * dt)); } }
    for (const p of smoke) { p.userData.t = (p.userData.t + dt * .12) % 1; const q = p.userData.t; p.position.copy(cottage.userData.chimneyTop).add(new T.Vector3(Math.sin(q * 6 + t * .3) * .25 + q * .6, q * 2.4, 0)); p.scale.setScalar(.4 + q * 1.3); p.material.opacity = (1 - q) * .75; }
    const dayish = 1 - night;
    butterflies.forEach((b, i) => { const u = b.userData; b.visible = dayish > .3;
      if (u.flee > 0) { u.flee -= dt; u.home[0] += dt * 6; }
      const th = u.home[0] + Math.sin(t * .5 + u.ph) * 4, ph = u.home[1] + t * 12 + Math.sin(t * .7 + u.ph) * 20;
      const p = surf(th, ph, 1.2 + Math.sin(t * 2 + u.ph) * .4 + (u.flee > 0 ? (2.2 - u.flee) * 2 : 0)); b.position.copy(p);
      b.quaternion.setFromUnitVectors(UP, p.clone().normalize()); b.rotateY(-ph * Math.PI / 180);
      u.wings[0].rotation.y = Math.sin(t * 14 + i) * .9; u.wings[1].rotation.y = -Math.sin(t * 14 + i) * .9;
      if (u.flee <= 0 && u.home[0] > 40) u.home[0] = 12 + Math.random() * 20; });
    fireflies.forEach(f => { const u = f.userData; f.visible = night > .3; f.position.copy(surf(u.th + Math.sin(t * u.sp + u.o) * 3, u.ph + t * u.sp * 8, u.h + Math.sin(t * u.sp * 2 + u.o) * .3)); f.material.opacity = night * (.35 + .65 * Math.abs(Math.sin(t * 1.3 + u.o))); });
  } else {
    items.forEach(it => it.group.userData.anim && it.group.userData.anim(t));
    room.userData.flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 9 + i * 2) * .15 + Math.sin(t * 23 + i) * .06; });
    hearthLight.intensity = .7 + Math.sin(t * 11) * .05 + Math.sin(t * 7.3) * .04; room.userData.hearthGlow.material.opacity = .45 + Math.sin(t * 9) * .05 + Math.sin(t * 5.1) * .04;
    beads.forEach(b => { b.material.color.offsetHSL(0, 0, 0); b.scale.setScalar(.85 + .3 * Math.abs(Math.sin(t * 2 + b.userData.ph))); });
    // warm, indoor light for the fur
    SUN_DIR.set(.35, 1, .45).normalize(); FUR_LIGHT.value.setRGB(.62, .52, .42); FUR_AMB.value.setRGB(.5, .44, .46);
  }
  if (bubbleT > 0) { bubbleT -= dt; const h = critter.root.localToWorld(new T.Vector3(0, 1.9, 0)).project(camera); Object.assign($('bubble').style, {left:(h.x * .5 + .5) * innerWidth + 'px', top:(-h.y * .5 + .5) * innerHeight + 'px'}); if (bubbleT <= 0) $('bubble').hidden = true; }
  { const lc = $('look-closer'); if (lookLinkT > 0) lookLinkT -= dt; const show = lookLinkT > 0 && critterFam === 'bond' && !!bond && (active === 'out' || active === 'in') && !critter.sleep; lc.hidden = !show;
    // It settles where it first appears, so it doesn't drift away from a thumb as the hatchling wanders.
    if (show && !lookLinkPlaced) { lookLinkPlaced = true; let x, y; if (!$('bubble').hidden) { const r = $('bubble').getBoundingClientRect(); x = r.left + r.width / 2; y = r.top - 52; } else { const h = critter.root.localToWorld(new T.Vector3(0, 1.7, 0)).project(camera); x = (h.x * .5 + .5) * innerWidth; y = (-h.y * .5 + .5) * innerHeight - 56; } Object.assign(lc.style, {left:Math.min(innerWidth - 70, Math.max(70, x)) + 'px', top:Math.max(8, y) + 'px'}); } }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').hidden = true; }
  updateCamera(dt);
  if(active==='in')updateWalls(dt);
  else{
    placeLocalSky();
    { const ext = 9 + Math.min(1, Math.max(0, (cam.dist - 15) / 25)) * 8, sc = sunLight.shadow.camera; if (Math.abs(sc.right - ext) > .05) { sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.updateProjectionMatrix(); }
      haloU.uA.value = Math.min(1, Math.max(0, (cam.dist - 18) / 18)) * (.3 + .22 * night); halo.visible = haloU.uA.value > .01; }
    const p=player.root.position,overview=cam.dist>24;
    hill.visible=overview||p.distanceToSquared(hill.position)<22*22;
    orchard.visible=overview||p.distanceToSquared(orchard.position)<22*22;
    trees.forEach(o=>{o.visible=overview||p.distanceToSquared(o.position)<22*22;});
    flowers.forEach((o,i)=>{o.visible=(overview||p.distanceToSquared(o.position)<18*18)&&(seasonApplied==='winter'?i%6===0:seasonApplied==='autumn'?i%2===0:true);});
  }
  updateCanopyOcclusion(dt);
  // Behind the welcome screen's near-opaque veil the garden only needs to turn gently:
  // half resolution, a still shadow map and every other frame keep the form responsive
  // and spare the battery. Full quality returns the moment the veil lifts.
  const veiled = active === 'entry' && !$('entry').hidden;
  if (veiled !== veilState.on) { veilState.on = veiled; renderer.shadowMap.autoUpdate = !veiled; renderer.shadowMap.needsUpdate = true; }
  // Adaptive resolution: if frames stay slow (older or warm phones, software rendering),
  // step the render scale down toward half; step back up once frames are quick again.
  const now = performance.now(), raw = now - (veilState.last || now); veilState.last = now;
  veilState.ema += (Math.min(raw, 1000) - veilState.ema) * .1;
  if (now > veilState.next) {
    const want = veilState.ema > 42 ? Math.max(.5, veilState.scale * .8) : veilState.ema < 21 ? Math.min(1, veilState.scale * 1.12) : veilState.scale;
    const target = (veiled ? .5 : want) * Math.min(devicePixelRatio || 1, 2);
    if (want !== veilState.scale || Math.abs(target - renderer.getPixelRatio()) > .01) { veilState.scale = want; renderer.setPixelRatio(target); resize(); }
    veilState.next = now + (veilState.ema > 42 ? 900 : 3500);
  }
  if (!veiled || (veilState.frame++ & 1) === 0) renderer.render(active === 'in' ? inside : scene, camera);
  requestAnimationFrame(tick);
}
const veilState = {on:false, frame:0, ema:16, scale:1, next:0, last:0};

/* ---------- Our Chart: read-only synastry, separate from discovery and sharing invitations ---------- */
const chartStyle = document.createElement('style');
chartStyle.textContent = `
#our-chart{position:fixed;inset:0;margin:auto;width:min(100%,680px);max-width:100%;max-height:100%;height:100%;height:100dvh;border:0;padding:0;background:#fffaf1;color:var(--ink);overflow:auto;overscroll-behavior:contain}
#our-chart::backdrop{background:#332642a6}
.chart-inner{padding:calc(7px + env(safe-area-inset-top)) 12px calc(16px + env(safe-area-inset-bottom));max-width:680px;margin:auto}
.chart-head{display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:0;background:#fffaf1;z-index:1;padding:4px 0}
.chart-head h2{margin:0;font:700 1.8rem/1.1 var(--title)}
#our-chart button,#our-chart select{min-height:44px}
.chart-nav,.chart-legend{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:5px 0}
.chart-legend span{border-radius:12px;padding:5px 9px;font-weight:700;overflow-wrap:anywhere}
.chart-a{background:#ffe3d7;color:#824027}.chart-b{background:#e7defb;color:#514080}
.chart-frame{display:grid;gap:3px;align-items:center;font-size:.86rem;overflow-wrap:anywhere}
.chart-frame select{width:100%;min-width:0;font-size:.9rem}
#chart-wheel svg{width:100%;height:auto;display:block;max-width:560px;margin:auto;touch-action:manipulation}
#chart-wheel [role=button]{cursor:pointer;outline-offset:2px}
#chart-wheel [role=button]:focus-visible{outline:2px solid #734cc4}
#chart-detail{min-height:56px;padding:10px;background:white;border:1px solid #e9ddf1;border-radius:14px;overflow-wrap:anywhere}
.chart-help{font-size:.82rem;line-height:1.3;margin:5px 0}
#chart-list h3,#chart-export h3{font-family:var(--title);margin:16px 0 6px}
#chart-list ul{list-style:none;margin:0;padding:0;display:grid;gap:4px}
#chart-list li{background:white;padding:7px 10px;border-radius:10px;overflow-wrap:anywhere}
#chart-list small{display:block;font-size:.86rem}
#chart-export fieldset{border:1px solid #e8d9ed;border-radius:12px;margin:8px 0}
#chart-export label{display:flex;align-items:center;gap:8px;min-height:44px;overflow-wrap:anywhere}
#chart-export input{width:20px;height:20px;flex:none;accent-color:#7957b4}
#chart-preview{display:block;width:100%;height:auto;background:#fffaf1;border:1px solid #e8d9ed;border-radius:12px;margin:12px 0}
#chart-export-status{min-height:1.5em}
`;
document.head.appendChild(chartStyle);
// Chart and door controls live in the shared pocket toolbar in index.html.
const chartDialog = document.createElement('dialog');
chartDialog.id = 'our-chart'; chartDialog.setAttribute('aria-labelledby','chart-title');
chartDialog.innerHTML = `<div class="chart-inner">
<div class="chart-head"><h2 id="chart-title">Our Chart</h2><button class="chip" id="chart-close" aria-label="Close Our Chart">Close ✕</button></div>
<div id="chart-main">
<div class="chart-nav" role="group" aria-label="Chart view"><button class="chip" id="chart-wheel-tab" aria-pressed="true">Wheel</button><button class="chip" id="chart-list-tab" aria-pressed="false">List</button></div>
<div id="chart-legend" class="chart-legend"></div><p id="chart-time-note" class="chart-help"></p>
<div id="chart-wheel-view">
<label class="chart-frame"><span>House frame <span id="chart-frame-owner"></span></span><select id="chart-house-frame"></select></label>
<div id="chart-wheel"></div>
<p class="chart-help">Tap a planet or line. Planets with close positions are spaced apart and connected to their true zodiac positions.</p>
<label class="chart-frame">Find a planet or aspect <select id="chart-pick"></select></label>
<p id="chart-detail" aria-live="polite">Choose a planet or an aspect to explore.</p>
</div>
<div id="chart-list" hidden></div>
<div class="chart-nav"><button class="chip" id="chart-save">Save chart image</button><button class="chip" id="chart-share">Share</button></div>
</div>
<div id="chart-export" hidden>
<h3>Image preview</h3><p class="chart-help">The wheel is generated on this device. Choose exactly which personal details appear; no garden link or access key is included.</p>
<fieldset><legend>Person A</legend><label><input type="checkbox" id="chart-name-A"> Include name</label><label><input type="checkbox" id="chart-birth-A"> Include birth date, time and city</label></fieldset>
<fieldset><legend>Person B</legend><label><input type="checkbox" id="chart-name-B"> Include name</label><label><input type="checkbox" id="chart-birth-B"> Include birth date, time and city</label></fieldset>
<img id="chart-preview" alt="Preview of the exact chart image to save or share">
<p id="chart-export-status" role="status"></p>
<div class="chart-nav"><button class="chip" id="chart-export-save" disabled>Save image</button><button class="chip" id="chart-export-share" disabled>Share image</button><button class="link" id="chart-export-back">Back to chart</button></div>
</div></div>`;
document.body.appendChild(chartDialog);
const CHART_OWNERS = ['A','B'];
const CHART_COLOR = {A:'#8f4935',B:'#59468c'};
const CHART_SHORT = {sun:'Su',moon:'Mo',mercury:'Me',venus:'Ve',mars:'Ma',jupiter:'Ju',saturn:'Sa',uranus:'Ur',neptune:'Ne',pluto:'Pl'};
const CHART_ASPECT = {conjunction:'#987145',sextile:'#458577',square:'#c15778',trine:'#4f879e',opposition:'#9271b7'};
const chartOwner = who => 'Person '+who;
const chartPerson = who => chartOwner(who)+' · '+names[who];
const chartRing = who => who==='A'?'outer ring':'inner ring';
const chartDegree = lon => (Math.floor((lon%30)*10)/10).toFixed(1)+'° '+AB.SIGNS[Math.floor(lon/30)];
const chartOrb = s => s.orb.toFixed(1)+'° orb';
const chartApprox = who => !charts[who].timeKnown;
const chartHouse = (who,p,frame) => charts[frame].timeKnown ? chartOwner(frame)+' house '+charts[frame].houseOf(charts[who].lon[p])+(chartApprox(who)?' (estimated placement)':'') : chartOwner(frame)+' houses unavailable';
const chartPlacement = (who,p) => chartPerson(who)+' · '+PLANET_NAME(p)+' · '+chartDegree(charts[who].lon[p])+(chartApprox(who)?' · noon estimate':'');
const chartAspect = s => chartPerson('A')+' '+PLANET_NAME(s.a)+' '+s.type+' '+chartPerson('B')+' '+PLANET_NAME(s.b)+' · '+chartOrb(s)+(CHART_OWNERS.some(chartApprox)?' · uses noon estimate':'');
const chartPoint = (lon,r) => [220-r*Math.cos(lon*Math.PI/180),220+r*Math.sin(lon*Math.PI/180)];
const chartNS='http://www.w3.org/2000/svg';
function chartSvgEl(parent,tag,attrs={},str) {
  const n=document.createElementNS(chartNS,tag);
  Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));
  if(str!==undefined)n.textContent=str;
  parent.appendChild(n);return n;
}
// Space close placements on each owner ring independently. True longitudes remain marked.
function chartSpread(who) {
  const sorted=AB.PLANETS.map(p=>({p,lon:charts[who].lon[p]})).sort((a,b)=>a.lon-b.lon);
  let gap=-1,start=0;
  sorted.forEach((x,i)=>{const g=(sorted[(i+1)%sorted.length].lon-x.lon+360)%360;if(g>gap){gap=g;start=(i+1)%sorted.length;}});
  const seq=sorted.slice(start).concat(sorted.slice(0,start));
  const raw=seq.map((x,i)=>x.lon+(i&&x.lon<seq[0].lon?360:0));
  const spread=raw.slice(), sep=who==='A'?15:19;
  for(let i=1;i<spread.length;i++)spread[i]=Math.max(spread[i],spread[i-1]+sep);
  const shift=spread.reduce((n,x,i)=>n+x-raw[i],0)/spread.length;
  return Object.fromEntries(seq.map((x,i)=>[x.p,spread[i]-shift]));
}
let chartSelection='', exportVersion=0, exportFile=null, exportUrl='', doorCooldown=0;
function chartWheel(interactive,frame,labels,detailLines=[]) {
  const svg=document.createElementNS(chartNS,'svg');
  const height=interactive?440:560;
  svg.setAttribute('viewBox','0 0 440 '+height);svg.setAttribute('width','440');svg.setAttribute('height',String(height));
  svg.setAttribute('font-family','system-ui, sans-serif');svg.setAttribute('role',interactive?'group':'img');svg.setAttribute('aria-label','Two-person zodiac wheel');
  chartSvgEl(svg,'rect',{width:440,height,rx:16,fill:'#fffaf1'});
  const line=(a,b,attrs={})=>chartSvgEl(svg,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs});
  const txt=(x,y,str,attrs={})=>chartSvgEl(svg,'text',{x,y,'text-anchor':'middle','dominant-baseline':'middle',fill:'#4a3f5c','font-size':12,...attrs},str);
  [194,166,141,107].forEach(r=>chartSvgEl(svg,'circle',{cx:220,cy:220,r,fill:'none',stroke:'#d8c7dd','stroke-width':1}));
  for(let i=0;i<12;i++){
    line(chartPoint(i*30,166),chartPoint(i*30,194),{stroke:'#c6b0ce'});
    const [x,y]=chartPoint(i*30+15,180);txt(x,y,AB.SIGNS[i].slice(0,3),{'font-size':12,'font-weight':700});
  }
  if(frame && charts[frame].timeKnown){
    for(let i=0;i<12;i++){
      const lon=(charts[frame].firstSign+i)*30;
      line(chartPoint(lon,146),chartPoint(lon,166),{stroke:CHART_COLOR[frame]});
      const [x,y]=chartPoint(lon+15,155);txt(x,y,String(i+1),{fill:CHART_COLOR[frame],'font-size':10});
    }
  }
  const points={};
  for(const who of CHART_OWNERS){
    const spread=chartSpread(who),r=who==='A'?130:96;
    for(const p of AB.PLANETS){
      const mark=chartPoint(spread[p],r),anchor=chartPoint(charts[who].lon[p],r+12);
      points[who+'-'+p]={mark,anchor,who,p};
    }
  }
  const selectedIndex=chartSelection.startsWith('aspect-')?+chartSelection.slice(7):-1;
  const selected=interactive?syn[selectedIndex]:null;
  const endpoints=new Set(selected?['A-'+selected.a,'B-'+selected.b]:interactive?[chartSelection]:[]);
  function makeTarget(node,id,label) {
    if(!interactive)return;
    node.setAttribute('role','button');node.setAttribute('tabindex','0');node.setAttribute('aria-label',label);
    node.dataset.chartTarget=id;
    const choose=()=>selectChart(id);
    node.addEventListener('click',choose);
    node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}});
  }
  // Draw all engine contacts, with a generous transparent hit stroke and a picker for dense intersections.
  const aspectLayer=chartSvgEl(svg,'g');
  syn.forEach((s,i)=>{
    const a=points['A-'+s.a].mark,b=points['B-'+s.b].mark;
    const g=chartSvgEl(aspectLayer,'g');
    const on=interactive&&i===selectedIndex;
    chartSvgEl(g,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:CHART_ASPECT[s.type],'stroke-width':on?3:1.3,opacity:on?1:selected ? .16 : .55,'stroke-linecap':'round'});
    if(interactive){chartSvgEl(g,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'transparent','stroke-width':14,'pointer-events':'stroke'});makeTarget(g,'aspect-'+i,chartAspect(s));}
    if(on)aspectLayer.appendChild(g);
  });
  for(const [id,{mark,anchor,who,p}] of Object.entries(points)){
    const col=CHART_COLOR[who],on=endpoints.has(id),g=chartSvgEl(svg,'g');
    chartSvgEl(g,'line',{x1:anchor[0],y1:anchor[1],x2:mark[0],y2:mark[1],stroke:col,'stroke-width':1,opacity:.8});
    chartSvgEl(g,'circle',{cx:anchor[0],cy:anchor[1],r:2.5,fill:col});
    chartSvgEl(g,'circle',{cx:mark[0],cy:mark[1],r:on?13:11,fill:who==='A'?'#ffe3d7':'#e7defb',stroke:col,'stroke-width':on?3:1.2});
    txt(mark[0],mark[1]+.5,CHART_SHORT[p],{fill:col,'font-size':9,'font-weight':750,'pointer-events':'none'});
    if(interactive){chartSvgEl(g,'circle',{cx:mark[0],cy:mark[1],r:14,fill:'transparent'});makeTarget(g,id,chartPlacement(who,p));if(on)g.dataset.highlighted='true';}
  }
  if(!interactive){
    txt(220,16,'Astral Bloom · Our Chart',{'font-size':15,'font-weight':750});
    txt(220,430,frame?'Houses: '+chartOwner(frame)+' (whole sign)':'No known house frame',{'font-size':11});
    for(const [i,who] of CHART_OWNERS.entries()){
      txt(220,450+i*42,labels[who]+' · '+chartRing(who),{fill:CHART_COLOR[who],'font-size':Math.min(14,680/(labels[who].length+13)),'font-weight':750});
      txt(220,468+i*42,detailLines[i]||'',{fill:CHART_COLOR[who],'font-size':Math.min(10,680/Math.max(1,(detailLines[i]||'').length))});
    }
    txt(220,544,CHART_OWNERS.some(chartApprox)?CHART_OWNERS.filter(chartApprox).map(chartOwner).join(' & ')+': noon estimate; no known houses.':'Both birth times provided.',{'font-size':10});
  }
  return svg;
}
function chartRenderWheel(){
  const frame=$('chart-house-frame').value;$('chart-frame-owner').textContent=frame?'· '+chartPerson(frame):'';
  $('chart-wheel').replaceChildren(chartWheel(true,$('chart-house-frame').value,{}));
}
function selectChart(id) {
  const wheelFocus=document.activeElement?.dataset?.chartTarget;
  chartSelection=id; $('chart-pick').value=id;
  const match=id.match(/^([AB])-(\w+)$/),s=id.startsWith('aspect-')?syn[+id.slice(7)]:null;
  $('chart-detail').textContent=match?chartPlacement(match[1],match[2])+' · '+CHART_OWNERS.map(w=>chartHouse(match[1],match[2],w)).join(' · '):s?chartAspect(s):'Choose a planet or an aspect to explore.';
  chartRenderWheel();
  if(wheelFocus) $('chart-wheel').querySelector('[data-chart-target="'+id+'"]')?.focus({preventScroll:true});
}
function chartList(){
  const list=$('chart-list');list.replaceChildren();
  function group(title,rows){const h=document.createElement('h3');h.textContent=title;list.appendChild(h);const ul=document.createElement('ul');list.appendChild(ul);
    rows.forEach(([main,sub,id])=>{const li=document.createElement('li');li.dataset.chartRow=id;li.textContent=main;if(sub){const sm=document.createElement('small');sm.textContent=sub;li.appendChild(sm);}ul.appendChild(li);});}
  for(const who of CHART_OWNERS)group(chartPerson(who)+' · placements',AB.PLANETS.map(p=>[chartPlacement(who,p),CHART_OWNERS.map(w=>chartHouse(who,p,w)).join(' · '),who+'-'+p]));
  group('Cross-chart aspects · '+syn.length,syn.map((s,i)=>[chartAspect(s),'','aspect-'+i]));
}
function chartView(which){
  $('chart-wheel-tab').setAttribute('aria-pressed',String(which==='wheel'));$('chart-list-tab').setAttribute('aria-pressed',String(which==='list'));
  $('chart-wheel-view').hidden=which!=='wheel';$('chart-list').hidden=which!=='list';
}
function openOurChart(){
  if(!charts.A||!charts.B||fading||chartDialog.open)return;
  stopWalking(); voices.stop(); $('info').hidden=true;
  $('chart-main').hidden=false;$('chart-export').hidden=true;chartView('wheel');
  const legend=$('chart-legend');legend.replaceChildren();
  for(const who of CHART_OWNERS){const s=document.createElement('span');s.className='chart-'+who.toLowerCase();s.textContent=chartPerson(who)+' · '+chartRing(who);legend.appendChild(s);}
  const unknown=CHART_OWNERS.filter(chartApprox);
  $('chart-time-note').textContent=(unknown.length?unknown.map(chartOwner).join(' and ')+' · birth time unknown. All their longitudes and related aspect orbs use the local-noon estimate; their house frames are omitted. ':'Whole-sign houses. ')+ 'Placement degrees are shown to a tenth (truncated within the sign); orbs rounded to a tenth.';
  const frame=$('chart-house-frame');frame.replaceChildren();
  for(const who of CHART_OWNERS.filter(w=>!chartApprox(w)))frame.add(new Option(chartOwner(who)+' · whole sign',who));
  frame.add(new Option('No house frame',''));
  const pick=$('chart-pick');pick.replaceChildren(new Option('Choose…',''));
  for(const who of CHART_OWNERS)for(const p of AB.PLANETS)pick.add(new Option(chartPerson(who)+' '+PLANET_NAME(p),who+'-'+p));
  syn.forEach((s,i)=>pick.add(new Option(chartAspect(s),'aspect-'+i)));
  chartList();selectChart('');chartDialog.showModal();chartDialog.scrollTop=0;$('chart-close').focus({preventScroll:true});
}
function updateChartControls(){
  $('chart-btn').hidden=!(charts.A&&charts.B);
  const inWorld=active==='out'||active==='in';
  $('door-shortcut').hidden=!inWorld||lookOpen;
  const label=active==='in'?'Go outside':'Go inside';
  if($('door-label').textContent!==label)$('door-label').textContent=label;
  $('door-shortcut').disabled=!!fading;
}
function clearChartExport(){
  exportVersion++;exportFile=null;
  if(exportUrl)URL.revokeObjectURL(exportUrl);exportUrl='';
  $('chart-preview').removeAttribute('src');
  $('chart-export-save').disabled=$('chart-export-share').disabled=true;
}
function exportLabel(who){
  const birth=saved && saved[who.toLowerCase()];
  const name=(birth&&birth.name)||charts[who].birth.name||names[who];
  return chartOwner(who)+($('chart-name-'+who).checked?' · '+name:'');
}
async function renderChartPreview(){
  clearChartExport();const v=exportVersion;
  $('chart-export-status').textContent='Preparing image…';
  const labels=Object.fromEntries(CHART_OWNERS.map(w=>[w,exportLabel(w)]));
  const details=CHART_OWNERS.map(w=>{const b=charts[w].birth;return $('chart-birth-'+w).checked?b.date+' · '+(b.time||'time unknown')+' · '+b.city.name:'Birth details hidden';});
  const svg=chartWheel(false,$('chart-house-frame').value,labels,details);
  const source=new XMLSerializer().serializeToString(svg);
  try{
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
    await img.decode();
    const c=document.createElement('canvas');c.width=1320;c.height=1680;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
    if(v!==exportVersion)return;if(!blob)throw Error('No image');
    exportFile=new File([blob],'astral-bloom-our-chart.png',{type:'image/png'});
    exportUrl=URL.createObjectURL(exportFile);$('chart-preview').src=exportUrl;
    $('chart-export-save').disabled=$('chart-export-share').disabled=false;$('chart-export-status').textContent='Ready. Your image matches this preview.';
  }catch(e){if(v===exportVersion)$('chart-export-status').textContent='Could not prepare the image. Change a choice to retry.';}
}
function openChartExport(mode){
  for(const who of CHART_OWNERS)for(const key of ['name','birth'])$('chart-'+key+'-'+who).checked=false;
  $('chart-main').hidden=true;$('chart-export').hidden=false;
  $('chart-export-save').textContent='Save image';$('chart-export-share').textContent='Share image';
  $('chart-export').dataset.mode=mode;renderChartPreview();chartDialog.scrollTop=0;
}
function saveChartImage(){
  if(!exportFile||!exportUrl)return;
  const a=document.createElement('a');a.href=exportUrl;a.download=exportFile.name;document.body.appendChild(a);a.click();a.remove();
  $('chart-export-status').textContent='Image download requested. You can also press and hold the preview to save it.';
}
async function shareChartImage(){
  if(!exportFile)return;
  const v=exportVersion,data={files:[exportFile]};
  try{
    if(!navigator.share||!navigator.canShare||!navigator.canShare(data)){saveChartImage();$('chart-export-status').textContent='File sharing is unavailable here. Image download requested; you can also press and hold the preview.';return;}
    await navigator.share(data);if(v===exportVersion)$('chart-export-status').textContent='Share completed.';
  }catch(e){if(v!==exportVersion)return;if(e.name==='AbortError')$('chart-export-status').textContent='Sharing cancelled. Your preview is still here.';
    else $('chart-export-status').textContent='Sharing is unavailable. Use Save image to keep the preview.';}
}
$('chart-btn').addEventListener('click',openOurChart);
$('door-shortcut').addEventListener('click',()=>{
  if(fading||chartDialog.open||performance.now()<doorCooldown)return;
  doorCooldown=performance.now()+700;
  if(active==='out')goInside();else if(active==='in')goOutside();
});
$('chart-close').addEventListener('click',()=>chartDialog.close());
chartDialog.addEventListener('close',()=>{clearChartExport();$('chart-btn').focus({preventScroll:true});});
$('chart-wheel-tab').addEventListener('click',()=>chartView('wheel'));
$('chart-list-tab').addEventListener('click',()=>chartView('list'));
$('chart-pick').addEventListener('change',e=>selectChart(e.target.value));
$('chart-house-frame').addEventListener('change',chartRenderWheel);
$('chart-save').addEventListener('click',()=>openChartExport('save'));
$('chart-share').addEventListener('click',()=>openChartExport('share'));
$('chart-export-back').addEventListener('click',()=>{clearChartExport();$('chart-main').hidden=false;$('chart-export').hidden=true;});
$('chart-export-save').addEventListener('click',saveChartImage);
$('chart-export-share').addEventListener('click',shareChartImage);
$('chart-export').querySelectorAll('input').forEach(n=>n.addEventListener('change',renderChartPreview));


/* ---------- Practical globe: a read-only view of the actual outdoor scene ---------- */
const mapStyle=document.createElement('style');
mapStyle.textContent=`
#globe-map{position:fixed;inset:0;margin:auto;width:min(100%,720px);max-width:100%;max-height:100%;border:0;border-radius:22px;padding:0;background:#fffaf1;color:var(--ink);overflow:auto;overscroll-behavior:contain;box-shadow:0 12px 48px #33264255}
#globe-map::backdrop{background:#332642a6}
.map-inner{padding:calc(12px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom))}
.map-head{position:sticky;top:0;z-index:2;background:#fffaf1;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0}.map-head h2{margin:0;font:700 1.65rem/1.2 var(--title)}
#globe-map button{min-height:44px;min-width:44px;touch-action:manipulation}
.map-body{display:grid;gap:6px;align-items:center}
#map-sphere{display:block;width:100%;max-width:390px;margin:auto;touch-action:none;cursor:grab;user-select:none}
#map-sphere:active{cursor:grabbing}
.map-help{font-size:.85rem;line-height:1.35;margin:5px 0;text-align:center}
.map-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:8px 0}
.map-legend{display:grid;gap:4px;margin:8px 0;padding:0;list-style:none;font-size:.89rem}
.map-legend li{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #eadff7;border-radius:12px;padding:5px 9px}
.map-legend b{flex:1}.map-legend small{color:#665775;text-align:right}
.map-key{display:inline-grid;place-items:center;width:25px;height:25px;border:1px solid #b8a2d5;border-radius:50%;background:#f0e5ff;font-weight:700;flex:none}
@media (orientation:landscape) and (min-width:560px){.map-body{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}#map-sphere{max-height:calc(100dvh - 108px);max-width:390px}}
@media (orientation:portrait) and (max-height:650px){#map-sphere{max-width:240px}.map-legend li{padding:3px 8px}.map-actions{margin:5px 0}.map-help{margin:3px 0}}
@media (max-width:360px){.map-inner{padding-left:10px;padding-right:10px}.map-actions{gap:4px}.map-actions button{padding:0 10px}}
`;
document.head.appendChild(mapStyle);
const mapButton=document.createElement('button');
mapButton.id='map-btn';mapButton.innerHTML='<svg class="pocket-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="12" fill="#dcebc9"/><ellipse cx="16" cy="16" rx="6" ry="12"/><path d="M4 16h24M7 9c6 3 12 3 18 0M7 23c6-3 12-3 18 0"/><circle cx="21" cy="12" r="2.6" fill="#bba5e3"/></svg><span>Map</span>';mapButton.setAttribute('aria-label','Globe Map');mapButton.setAttribute('aria-haspopup','dialog');mapButton.hidden=true;$('map-slot').appendChild(mapButton);
const mapDialog=document.createElement('dialog');
mapDialog.id='globe-map';mapDialog.setAttribute('aria-labelledby','map-title');
mapDialog.innerHTML=`<div class="map-inner"><div class="map-head"><h2 id="map-title">Our little globe</h2><button class="chip" id="map-close" aria-label="Close map">Close ✕</button></div>
<div class="map-body"><div><svg id="map-sphere" viewBox="0 0 320 320" role="img" aria-label="Rotatable globe with your location, cottage and waters"><defs><radialGradient id="map-grass" cx="35%" cy="25%" r="78%"><stop stop-color="#e8f2c9"/><stop offset="1" stop-color="#a6c79a"/></radialGradient></defs><circle cx="160" cy="160" r="145" fill="#eae0f4"/><circle cx="160" cy="160" r="132" fill="url(#map-grass)" stroke="#8da987" stroke-width="2"/><g id="map-grid"></g><g id="map-trail"></g><g id="map-markers"></g></svg><p class="map-help">Drag the globe to look around. The dotted trail follows the garden path.</p></div>
<div><div class="map-actions"><button class="chip" id="map-center">Find me</button><button class="chip" id="map-flip">Other side</button></div><div class="map-actions" role="group" aria-label="Rotate globe"><button class="chip" data-map-turn="-1,0" aria-label="Rotate left">←</button><button class="chip" data-map-turn="0,1" aria-label="Rotate north">↑</button><button class="chip" data-map-turn="0,-1" aria-label="Rotate south">↓</button><button class="chip" data-map-turn="1,0" aria-label="Rotate right">→</button></div><ul class="map-legend" id="map-legend"></ul><p class="map-help">Distances follow the surface of the planet. Walk at your own pace; the map never moves you.</p></div></div></div>`;
document.body.appendChild(mapDialog);
// Each entry reads its live world object or navigation anchor. Future destinations
// register here when they exist; no reserved coordinates or fictional markers.
const mapLandmarks=[
 {id:'cottage',position:()=>cottage.position,name:()=> 'Cottage',symbol:()=> '⌂'},
 {id:'pond',position:()=>pond.position,name:()=>mapWatersKnown()?'Fishing pond':'Quiet waters',symbol:()=> '≈'},
 {id:'dock',position:()=>dockStand,name:()=>mapWatersKnown()?'Fishing dock':'Unexplored dock',symbol:()=>mapWatersKnown()?'⚓':'◇'},
 {id:'hill',position:()=>hill.position,name:()=>hillKnown?'Stargazing Hill':'Unexplored hill',symbol:()=>hillKnown?'✦':'◇'},
 {id:'orchard',position:()=>orchard.position,name:()=>orchardKnown?'Orchard':'Unexplored grove',symbol:()=>orchardKnown?'♣':'◇'}
];
function mapWatersKnown(){return journal.has('frog')||player.root.position.distanceTo(dockStand)<2.5;}
const mapView={lon:0,lat:0};
const mapRadius=132,mapMid=160;
const mapClamp=v=>Math.max(-Math.PI/2,Math.min(Math.PI/2,v));
function mapBasis(){
 const {lon,lat}=mapView,s=Math.sin(lon),c=Math.cos(lon),u=Math.sin(lat),v=Math.cos(lat);
 return {right:new T.Vector3(c,0,-s),up:new T.Vector3(-u*s,v,-u*c),front:new T.Vector3(v*s,u,v*c)};
}
function mapProject(position,basis){
 const n=position.clone().normalize(),z=n.dot(basis.front);
 return {x:mapMid+mapRadius*n.dot(basis.right),y:mapMid-mapRadius*n.dot(basis.up),z,visible:z>=-1e-9};
}
function mapCenter(){
 const n=player.root.position.clone().normalize();
 mapView.lat=Math.asin(Math.max(-1,Math.min(1,n.y)));
 mapView.lon=Math.atan2(n.x,n.z);
 renderGlobeMap();
}
const mapNS='http://www.w3.org/2000/svg';
function mapNode(tag,attrs,parent){
 const node=document.createElementNS(mapNS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));parent.appendChild(node);return node;
}
const mapGrid=[];
for(const theta of [30,60,90,120,150])mapGrid.push(Array.from({length:73},(_,i)=>surf(theta,i*5)));
for(let phi=0;phi<360;phi+=45)mapGrid.push(Array.from({length:37},(_,i)=>surf(i*5,phi)));
function mapStroke(points,basis,parent,attrs){
 let d='',pen=false;
 for(const p of points){const q=mapProject(p,basis);if(!q.visible){pen=false;continue;}d+=(pen?'L':'M')+q.x.toFixed(2)+' '+q.y.toFixed(2)+' ';pen=true;}
 if(d)mapNode('path',{d,fill:'none',...attrs},parent);
}
function mapEntries(){
 const entries=mapLandmarks.map(l=>({id:l.id,name:l.name(),symbol:l.symbol(),position:l.position()}));
 if(share.on&&buddyState.pos&&buddyState.pos.space==='out'&&(buddyState.now-buddyState.seenAt)<90000&&Array.isArray(buddyState.pos.p)&&buddyState.pos.p.every(Number.isFinite)){
   const p=new T.Vector3().fromArray(buddyState.pos.p);if(p.lengthSq()>0)entries.push({id:'partner',name:otherName(),symbol:'✦',position:p});
 }
 entries.push({id:'player',name:'You',symbol:'●',position:player.root.position});return entries;
}
function mapSnapshot(){
 const basis=mapBasis(),playerPos=player.root.position.clone().normalize();
 return {basis:Object.fromEntries(Object.entries(basis).map(([k,v])=>[k,v.toArray()])),markers:mapEntries().map(e=>({id:e.id,name:e.name,position:e.position.toArray(),...mapProject(e.position,basis),distance:e.position.clone().normalize().angleTo(playerPos)*PR})),camera:{...cam,position:camera.position.toArray(),quaternion:camera.quaternion.toArray()},journal:[...journal],book:[...found],tapped:[...tapped]};
}
// Avoid rebuilding the DOM under a finger when the solo map has not changed.
// Remote positions and discovery labels still refresh when their data changes.
function mapEntrySignature(){return JSON.stringify(mapEntries().map(e=>[e.id,e.name,e.position.toArray()]));}
let mapLastDraw=0,mapRenderedSignature='';
function renderGlobeMap(){
 const basis=mapBasis(),grid=$('map-grid'),path=$('map-trail'),markers=$('map-markers'),legend=$('map-legend');
 grid.replaceChildren();path.replaceChildren();markers.replaceChildren();legend.replaceChildren();
 for(const line of mapGrid)mapStroke(line,basis,grid,{stroke:'#769b77','stroke-opacity':.35,'stroke-width':.85});
 for(const p of trailSamples){const q=mapProject(p,basis);if(q.visible)mapNode('circle',{cx:q.x,cy:q.y,r:1.7,fill:'#94794d','fill-opacity':.78},path);}
 // Water outline follows the actual pond centre and its existing collision radius.
 const n=pond.position.clone().normalize(),axis=new T.Vector3().crossVectors(n,Math.abs(n.y)>.9?new T.Vector3(1,0,0):UP).normalize(),side=new T.Vector3().crossVectors(n,axis);
 const angle=2.35/PR;
 const rim=Array.from({length:73},(_,i)=>n.clone().multiplyScalar(Math.cos(angle)).addScaledVector(axis,Math.sin(angle)*Math.cos(i*Math.PI/36)).addScaledVector(side,Math.sin(angle)*Math.sin(i*Math.PI/36)));
 mapStroke(rim,basis,path,{stroke:'#548eaf','stroke-width':3,'stroke-linecap':'round'});
 const playerPos=player.root.position.clone().normalize();
 for(const e of mapEntries()){
   const q=mapProject(e.position,basis),isPlayer=e.id==='player',isPartner=e.id==='partner';
   const g=mapNode('g',{'data-map-marker':e.id,'data-visible':q.visible,'data-x':q.x,'data-y':q.y,'data-z':q.z},markers);
   if(q.visible){
    if(isPlayer){mapNode('circle',{cx:q.x,cy:q.y,r:11,fill:'none',stroke:'#6542a0','stroke-width':2.5},g);mapNode('circle',{cx:q.x,cy:q.y,r:5.2,fill:'#6542a0',stroke:'#fff','stroke-width':1.5},g);}
    else {mapNode('circle',{cx:q.x,cy:q.y,r:e.id==='pond'?7:10,fill:isPartner?'#ffd9ca':e.id==='pond'?'#d8eef7':'#fffaf1',stroke:isPartner?'#a35a49':'#765b98','stroke-width':1.5,'stroke-dasharray':(e.id==='dock'&&!mapWatersKnown()||e.id==='hill'&&!hillKnown||e.id==='orchard'&&!orchardKnown)?'3 2':'none'},g);
     const label=mapNode('text',{x:q.x,y:q.y+4,'text-anchor':'middle','font-size':e.id==='pond'?12:15,'font-weight':'700',fill:'#524064'},g);label.textContent=e.symbol;}
    const title=mapNode('title',{},g);title.textContent=e.name;
   }
   const li=document.createElement('li'),key=document.createElement('span'),name=document.createElement('b'),detail=document.createElement('small');
   key.className='map-key';key.textContent=e.symbol;key.setAttribute('aria-hidden','true');name.textContent=e.name;
   const angle=e.position.clone().normalize().angleTo(playerPos);
   detail.textContent=isPlayer?(q.visible?'On this side':'Other side'):(Math.round(angle*PR)+' steps away · '+(q.visible?'this side':'other side'));
   li.append(key,name,detail);legend.appendChild(li);
 }
 mapRenderedSignature=mapEntrySignature();mapLastDraw=performance.now();
}
function updateMapButton(){mapButton.hidden=active!=='out'||lookOpen;mapButton.disabled=!!fading;}
function openGlobeMap(){
 if(active!=='out'||lookOpen||fading||chartDialog.open||mapDialog.open)return;
 stopWalking();voices.stop();mapCenter();mapDialog.showModal();mapDialog.scrollTop=0;$('map-close').focus({preventScroll:true});
}
// A completed primary touch tap activates even when a browser suppresses the
// compatibility click after dragging the globe. Mouse, keyboard and assistive
// technology retain native button activation. Keep the dialog open until the
// touch ends so the release cannot fall through to the walking canvas.
function bindMapAction(button,activate){
 let press=null,tap=null,timer=0;
 const clear=()=>{clearTimeout(timer);timer=0;};
 const enabled=()=>!button.disabled&&!button.hidden&&(button===mapButton?!mapDialog.open:mapDialog.open);
 function finish(){
   if(!tap||!tap.valid||tap.done)return;
   tap.done=true;clear();if(enabled())activate();
 }
 button.addEventListener('pointerdown',e=>{
   clear();tap=null;press=null;
   if(e.pointerType==='touch'&&e.isPrimary&&e.button===0&&enabled())press={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 });
 button.addEventListener('pointermove',e=>{
   if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)press.moved=true;
 });
 button.addEventListener('pointercancel',e=>{
   if(press&&press.id===e.pointerId){press=null;clear();tap={id:e.pointerId,time:performance.now(),valid:false,done:false};}
 });
 button.addEventListener('lostpointercapture',e=>{
   if(press&&press.id===e.pointerId){press=null;clear();tap={id:e.pointerId,time:performance.now(),valid:false,done:false};}
 });
 button.addEventListener('pointerup',e=>{
   if(!press||press.id!==e.pointerId)return;
   const hit=document.elementFromPoint(e.clientX,e.clientY);
   tap={id:e.pointerId,time:performance.now(),valid:!press.moved&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<=10&&button.contains(hit)&&enabled(),done:false};
   press=null;
   // Fallback for a Pointer Events implementation with no Touch Events.
   if(tap.valid)timer=setTimeout(finish,100);
 });
 button.addEventListener('touchend',e=>{
   if(!tap||performance.now()-tap.time>700)return;
   if(tap.valid){if(e.cancelable)e.preventDefault();finish();}
 },{passive:false});
 button.addEventListener('click',e=>{
   // detail=0 is keyboard/programmatic accessibility activation. Real mouse
   // presses reset tap above. Legacy compatibility clicks have no pointerType.
   if(e.detail!==0&&tap&&performance.now()-tap.time<700&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents||!e.pointerType)){
     e.preventDefault();finish();return;
   }
   if(enabled())activate();
 });
}
bindMapAction(mapButton,openGlobeMap);
bindMapAction($('map-close'),()=>mapDialog.close());
mapDialog.addEventListener('close',()=>{mapPointer=null;mapButton.focus({preventScroll:true});});
bindMapAction($('map-center'),mapCenter);
bindMapAction($('map-flip'),()=>{mapView.lon+=Math.PI;mapView.lat=-mapView.lat;renderGlobeMap();});
document.querySelectorAll('[data-map-turn]').forEach(b=>bindMapAction(b,()=>{const [x,y]=b.dataset.mapTurn.split(',').map(Number);mapView.lon+=x*Math.PI/4;mapView.lat=mapClamp(mapView.lat+y*Math.PI/4);renderGlobeMap();}));
let mapPointer=null;
const mapSphere=$('map-sphere');
mapSphere.addEventListener('pointerdown',e=>{if(mapPointer)return;e.preventDefault();mapPointer={id:e.pointerId,x:e.clientX,y:e.clientY};mapSphere.setPointerCapture(e.pointerId);});
mapSphere.addEventListener('pointermove',e=>{if(!mapPointer||mapPointer.id!==e.pointerId)return;e.preventDefault();const k=Math.PI/Math.max(1,mapSphere.getBoundingClientRect().width);mapView.lon-=(e.clientX-mapPointer.x)*k;mapView.lat=mapClamp(mapView.lat+(e.clientY-mapPointer.y)*k);mapPointer.x=e.clientX;mapPointer.y=e.clientY;renderGlobeMap();});
for(const event of ['pointerup','pointercancel','lostpointercapture'])mapSphere.addEventListener(event,e=>{if(mapPointer&&mapPointer.id===e.pointerId){mapPointer=null;if(mapSphere.hasPointerCapture(e.pointerId))mapSphere.releasePointerCapture(e.pointerId);}});
// Read-only snapshot, plus a reversible synchronous coordinate probe for regression tests.
function mapRelocationProbe(id,position){
 const l=mapLandmarks.find(x=>x.id===id);if(!l)return null;const anchor=l.position(),old=anchor.clone();
 try{anchor.fromArray(position);renderGlobeMap();const g=mapDialog.querySelector('[data-map-marker="'+id+'"]');return {position:l.position().toArray(),x:+g.dataset.x,y:+g.dataset.y,z:+g.dataset.z};}
 finally{anchor.copy(old);renderGlobeMap();}
}

resize(); cam.dist = cam.tDist = fitDist();
const savedLook = (saved && saved.look) || (() => { try { return JSON.parse(localStorage.getItem(STORE + '.look') || 'null'); } catch (e) { return null; } })();
if (savedLook) { look = Object.assign({}, DEFAULT_LOOK, savedLook); player.setLook(look); }
if (saved && saved.a && saved.b) {
  setBond(saved.a, saved.share && saved.share.me === 'B' ? Object.assign({}, saved.b, {name:'You'}) : saved.b); journal = new Set(saved.journal || []); found = new Set(saved.found || []); tapped = new Set(saved.tapped || []); updateBookButton();
  if (saved.hatched) { setCreature('bond'); active = 'out'; $('where').textContent = 'Outside'; $('entry').hidden = true; }
  else { $('entry').hidden = true; startHatchScene(); }
} else { active = 'entry'; $('entry').hidden = false; $('where').textContent = 'Welcome'; document.body.classList.add('entering'); }
setInterval(computeWeather, 10 * 60e3);
tick();
window.__world = {petStill:(sec = 3) => { pal.path = []; pal.chasing = false; pal.wait = sec; }, // tests: the same pause it takes between strolls
  spotlight:() => ({open:spot.open, dialog:spotDialog.open, sculpted:!!(spot.who && spot.who.sculpted), yaw:+spot.yaw.toFixed(3), zoom:+spot.zoom.toFixed(3), name:bond && bond.name, notes:$('spot-notes').innerText}), openSpotlight:() => openSpotlight(), closeSpotlight:() => closeSpotlight(), spotView:v => spotView(v),
  hatchlingMaterials:() => { const b = critter && critter.body; if (!b) return {coat:null, textures:0}; let tex = 0; critter.root.traverse(o => { if (o.isSkinnedMesh && o.material !== b.material && !o.userData.isOutline) tex += 100; }); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (b.material[k]) tex++; return {coat:b.material.customProgramCacheKey(), textures:tex}; },
  hatchling:() => { const s = sculpt[critterFam === 'bond' ? bondFamily : critterFam] || null, v = critter && critter.root.getWorldPosition(new T.Vector3()).add((active === 'in' ? UP : critter.root.getWorldPosition(new T.Vector3()).normalize()).multiplyScalar(.7)).project(camera);
  return {family:critterFam === 'bond' ? bondFamily : critterFam, sculpted:!!(critter && critter.sculpted), model:s && {state:s.state, url:s.url, triangles:s.triangles, bones:s.bones, error:s.error}, hashes:MODEL_HASH, traits:bond && {markings:bond.markings, tail:bond.tail}, marks:critter && critter.marks ? critter.marks.length : 0, position:critter && critter.root.getWorldPosition(new T.Vector3()).toArray(), local:critter && critter.root.position.toArray(), visible:!!(critter && critter.root.visible && critter.root.parent), screen:v ? [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight] : null}; },
  dbg:() => ({vis:aurora.visible, uA:auroraMat.uniforms.uA.value, pos:aurora.position.toArray().map(v=>+v.toFixed(1)), cam:camera.position.toArray().map(v=>+v.toFixed(1)), night, w:weatherNow(), sl:slowNow()}), preview:v => { $('preview').value = v; $('preview').dispatchEvent(new Event('change')); }, get weather() { return {real:weatherReal.day, slow:weatherReal.slow, now:weatherNow(), season:seasonNow(), journal:journal.size}; },
  setHour:h => { followNow = false; scrubHour = h; skyTimer = 0; }, cam,
  focusAt:(x, y, z) => { focusOverride = x == null ? null : new T.Vector3(x, y, z); },
  openLook:() => openLook(), closeLook:() => closeLook(), setLook:l => { look = Object.assign({}, DEFAULT_LOOK, l); player.setLook(look); }, get look() { return Object.assign({}, look); }, get sound() { return Object.assign({ctx:AC ? AC.state : 'none'}, snd); }, get voice() { return voices.snapshot(); },
  creatureVoiceTargets:()=>{const targets=[];critter.root.traverse(o=>{if(!o.isMesh||!o.visible||!o.userData.creature)return;const v=o.getWorldPosition(new T.Vector3()).project(camera);const x=(v.x*.5+.5)*innerWidth,y=(-v.y*.5+.5)*innerHeight;if(v.z>=-1&&v.z<=1&&document.elementFromPoint(x,y)===canvas&&pickTap(x,y)?.object.userData.creature)targets.push([x,y]);});return targets;}, toggleDock:() => $('dock-toggle').click(),
  begin:(sample = true) => begin(sample ? SAMPLE : readForm()), warm:() => warm(),
  egg:() => H && {phase:H.phase, t:+H.t.toFixed(3), taps:H.taps, bands:H.E.bands, colors:H.E.colors, spec:EGG_SPEC, open:H.E.open.map(k => +k.toFixed(3)), glow:+H.E.U.glow.value.toFixed(3), seams:H.E.U.seam.value.map(k => +k.toFixed(3)), visible:H.eggG.visible, tilt:+H.E.pivot.rotation.z.toFixed(4), height:H.E.H, timing:EGG_T, at:H.E.pivot.localToWorld(new T.Vector3(0, H.E.H * .5, 0)).toArray()},
  eggHold:t => { if (H) H.holdAt = t; }, meetGo:() => $('meet-go').click(), get pal() { return pal; },
  sync:() => shareSync(true).then(() => 'ok', e => String(e)),
  get lastTap() { return lastTap; },
  get share() { return {busy:share.busy, available:share.available, on:share.on, me:share.me, id:share.id, invite:saved && saved.share && saved.share.invite, buddy:buddy.root.visible, gifts:giftObjs.length}; },
  openGiftAt:i => giftObjs[i] && openGift(giftObjs[i].userData.giftId), walkToBuddy:() => { if (buddyState.pos) me.path = [new T.Vector3().fromArray(buddyState.pos.p)]; },
  get book() { return {found:found.size, total:pages.length, ids:[...found]}; },
  get state() { return {active, floorOf, items:items.length, threads:threads.length, near:nearby(), hatchPhase:H && H.phase, player:player.root.position.toArray().map(v => +v.toFixed(2))}; },
  mapState:mapSnapshot, mapRelocationProbe,
  residentState, residentPoseProbe,
  hillState:()=>({position:hill.position.toArray(),stand:hillStand.toArray(),bank:hillSite.bank.toArray(),index:hillSite.index,score:hillSite.score,head:bird.head.getWorldPosition(new T.Vector3()).toArray(),lens:hillTube.localToWorld(hillLens.clone()).toArray(),known:hillKnown}),
  hillTapProbe:(x,y)=>{const h=pickTap(x,y);return {hill:!!h?.object.userData.hill,birdsong:!!h?.object.userData.birdsong,canvas:document.elementFromPoint(x,y)===canvas};},
  orchardState:()=>({position:orchard.position.toArray(),index:orchardSite.index,known:orchardKnown,score:orchardSite.score,clearance:orchardSite.clearance,pathClear:orchardSite.pathClear,signPath:orchardSite.signPath,sign:orchardSign.localToWorld(new T.Vector3(0,1.31,0)).toArray(),trees:orchardTrees.map(tr=>({position:tr.position.toArray(),kind:tr.userData.kind,fruitVisible:tr.userData.crown.children.filter(m=>m.userData.treeRole==='fruit').every(m=>m.visible),fruitColor:tr.userData.crown.children.find(m=>m.userData.treeRole==='fruit').material.color.getHexString()}))}),
  folkcraftState:()=>({treeKinds:[...new Set(trees.map(t=>t.userData.kind))],fruitCount:orchardTrees.map(t=>t.userData.crown.children.filter(m=>m.userData.treeRole==='fruit').length),storedFruit:orchardStoredFruit.filter(m=>m.visible).length,foliage:orchardTrees.map(t=>t.userData.crown.children.filter(m=>m.userData.treeRole==='foliage'&&m.visible).length),faded:trees.filter(t=>t.userData.occlusion>0).length,fill:globeFill.intensity,plants:folkPlants.map(m=>m.count),season:seasonApplied}),
  orchardTapProbe:(x,y)=>{const h=pickTap(x,y);return {orchard:!!h?.object.userData.orchard,canvas:document.elementFromPoint(x,y)===canvas};},
  landscape:()=>{
    const p=player.root.position,seen=(v,checkTrees=false)=>{
      const ndc=v.clone().project(camera);if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1||ndc.z< -1||ndc.z>1)return false;
      const d=v.clone().sub(camera.position),t=Math.max(0,Math.min(1,-camera.position.dot(d)/d.lengthSq()));
      if(camera.position.clone().addScaledVector(d,t).length()<=PR-.015)return false;
      if(checkTrees){const r=new T.Raycaster(camera.position,d.clone().normalize(),0,d.length()-.03);
        if(r.intersectObjects(trees.filter(o=>o.visible),true).some(h=>!h.object.userData.isOutline&&h.object.visible&&!fadedFoliage(h.object)))return false;}
      return true;
    };
    return {player:p.toArray(),companion:critter.root.position.toArray(),theta:p.angleTo(UP)*180/Math.PI,moving:me.path.length>0,zoom:cam.dist,
      grass:grassPoints.length,trees:trees.length,localGrass:grassPoints.filter(q=>q.distanceToSquared(p)<9).length,localTrees:trees.filter(q=>q.position.distanceToSquared(p)<49).length,
      cottageVisible:seen(cottage.position.clone().setLength(PR+4.95)),lanternVisible:seen(dockLamp.getWorldPosition(new T.Vector3()),true),hillVisible:seen(hillTube.localToWorld(hillLens.clone()),true),
      cottageOccluded:(()=>{const d=cottage.position.clone().setLength(PR+4.95).sub(camera.position),u=Math.max(0,Math.min(1,-camera.position.dot(d)/d.lengthSq()));return camera.position.clone().addScaledVector(d,u).length()<PR-.015;})(),
      grassNorth:grassPoints.filter(q=>q.y>=0).length,grassSouth:grassPoints.filter(q=>q.y<0).length,
      treeNorth:trees.filter(q=>q.position.y>=0).length,treeSouth:trees.filter(q=>q.position.y<0).length,
      route:trail.map(q=>q.toArray()),dock:dockStand.toArray(),entrance:dockEntrance.toArray(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
  },
  landscapeCoverage:()=>{
    let minimum=Infinity,checked=0;
    for(let i=0;i<2000;i++){const p=globePoint(i,2000);if(p.distanceTo(cottage.position)<3.3||p.distanceTo(pond.position)<3.3)continue;
      minimum=Math.min(minimum,grassPoints.filter(q=>q.distanceToSquared(p)<4).length);checked++;}
    return {minimum,checked};
  },
  // Read-only hit check for selecting an unobstructed first walking tap.
  groundTapProbe:(x,y)=>{const hit=pickTap(x,y);return {canvas:document.elementFromPoint(x,y)===canvas,ground:!!hit&&hit.object===groundMesh,point:hit&&hit.object===groundMesh?world.worldToLocal(hit.point.clone()).toArray():null};},
  // Read-only projection for browser tests to issue genuine screen taps.
  screenPoint:p=>{const v=new T.Vector3().fromArray(p).project(camera);return [(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight];},
  aimAt:(p,offset=0)=>{const d=new T.Vector3().fromArray(p).sub(player.root.position),u=player.root.position.clone().normalize();d.addScaledVector(u,-d.dot(u)).applyQuaternion(camFrame.clone().invert());const az=Math.atan2(-d.x,-d.z)+offset;cam.tAz=cam.az+Math.atan2(Math.sin(az-cam.az),Math.cos(az-cam.az));},
  walkTo:(th, ph) => { me.path = [pushOut(surf(th, ph))]; },
  // Visual-capture helper: set the walker (and companion beside them) at a surface point.
  pose:(p,side=1.6)=>{if(active!=='out')return false;const v=pushOut(new T.Vector3().fromArray(p).setLength(PR));me.path=[];me.pending=null;player.root.position.copy(v);const up=v.clone().normalize(),e=new T.Vector3().crossVectors(Math.abs(up.y)>.9?new T.Vector3(1,0,0):UP,up).normalize();if(critter&&critter.root.parent===world){critter.root.position.copy(pushOut(v.clone().addScaledVector(e,side)));pal.path=[];pal.wait=30;}return v.toArray();},
  walkIn:(r, deg) => { me.path = routeIn(player.root.position, polarIn(r, deg)); },
  goToDock:() => visitDock(false),
  goToDoor:visitDoor,
  goToStairs:() => { me.path = routeIn(player.root.position, STAIRS_SPOT); me.pending = floorOf === 'A' ? 'up' : 'down'; },
  showFirstItem:() => showItem(items[0]),
  touchAll:() => { items.forEach(showItem); $('info').hidden = true; },
  faceCamera:() => {},
  // Read-only geometry budget for performance checks: triangles by category (whole planet).
  renderScale:()=>({scale:veilState.scale,pixelRatio:renderer.getPixelRatio(),frameMs:+veilState.ema.toFixed(1)}),
  folkBudget:()=>{const tri=g=>(g.index?g.index.count:g.attributes.position.count)/3,out={trees:0,grass:0,flora:0,ground:0,other:0,treeCount:trees.length,meshes:0};const inTree=new Set();trees.forEach(t=>t.traverse(o=>inTree.add(o)));
    world.traverse(o=>{if(!o.isMesh||o.userData.isOutline)return;out.meshes++;const n=tri(o.geometry)*(o.isInstancedMesh?o.count:1);if(inTree.has(o))out.trees+=n;else if(o===grassInstances)out.grass+=n;else if(o===groundMesh)out.ground+=n;else if(o.isInstancedMesh)out.flora+=n;else out.other+=n;});
    for(const k in out)out[k]=Math.round(out[k]);return out;}
};
})();
