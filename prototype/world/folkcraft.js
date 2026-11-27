/* Where Stars Hatch — Celestial Folkcraft builders.
   Original procedural geometry, canvas textures and seeded variation for the little world.
   Everything here is generated at load time from code: no image files, no reference artwork,
   no external fetches and no new dependencies (uses the vendored Three.js r149 global). */
(() => {
'use strict';
const T = window.THREE;

/* ---------- Seeded randomness and noise ---------- */
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function hash3(x, y, z) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const fade = t => t * t * (3 - 2 * t);
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
  const l = (a, b, t) => a + (b - a) * t, h = (i, j, k) => hash3(xi + i, yi + j, zi + k);
  return l(l(l(h(0,0,0), h(1,0,0), xf), l(h(0,1,0), h(1,1,0), xf), yf), l(l(h(0,0,1), h(1,0,1), xf), l(h(0,1,1), h(1,1,1), xf), yf), zf);
}
function fbm3(x, y, z, oct = 3) { let a = 0, w = .5, f = 1; for (let i = 0; i < oct; i++) { a += w * noise3(x * f, y * f, z * f); f *= 2.03; w *= .5; } return a / (1 - Math.pow(.5, oct)); }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- Canvas textures (tileable, drawn from code) ---------- */
const texCache = {};
function canvasTex(key, size, draw, repeat = true) {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size);
  const t = new T.CanvasTexture(c); if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 2; texCache[key] = t; return t;
}
// Tileable fibre noise: periodic value noise sampled on a torus so edges meet.
function tileNoise(u, v, period, seed) { const a = u * Math.PI * 2, b = v * Math.PI * 2, r = period / (Math.PI * 2); return fbm3(Math.cos(a) * r + seed, Math.sin(a) * r + Math.cos(b) * r, Math.sin(b) * r - seed, 3); }
function grain(x, s, base, amp, period, seed, stretch = 1) {
  const im = x.createImageData(s, s);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    const n = tileNoise(i / s, j / s * stretch % 1, period, seed), m = tileNoise(i / s, j / s, period * 4, seed + 7);
    const v = Math.max(0, Math.min(255, base + (n - .5) * amp + (m - .5) * amp * .45)), k = (j * s + i) * 4;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
}
// Felt leaf: soft fibre everywhere, an embroidered midrib and side veins only in the leaf band.
const feltLeaf = () => canvasTex('feltLeaf', 128, (x, s) => {
  grain(x, s, 236, 34, 9, 3.1);
  x.strokeStyle = 'rgba(255,250,235,.55)'; x.lineWidth = 2.2; x.setLineDash([5, 4]);
  x.beginPath(); x.moveTo(s * .5, s * .97); x.lineTo(s * .5, s * .08); x.stroke();
  x.lineWidth = 1.6; x.setLineDash([3, 3]);
  for (let k = 0; k < 4; k++) { const y = s * (.78 - k * .17); for (const d of [-1, 1]) { x.beginPath(); x.moveTo(s * .5, y); x.quadraticCurveTo(s * (.5 + d * .13), y - s * .05, s * (.5 + d * .24), y - s * .13); x.stroke(); } }
  x.setLineDash([]);
});
const felt = () => canvasTex('felt', 128, (x, s) => grain(x, s, 238, 30, 10, 5.7));
const bark = () => canvasTex('bark', 128, (x, s) => {
  const im = x.createImageData(s, s);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    const n = tileNoise(i / s, j / s, 5, 1.3), f = tileNoise(i / s * 1, j / s, 18, 9.1), ridge = Math.abs(Math.sin((i / s + n * .35) * Math.PI * 12));
    const v = 200 + ridge * 40 + (f - .5) * 30, k = (j * s + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = Math.min(255, v); im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
});
const woodGrain = () => canvasTex('woodGrain', 128, (x, s) => {
  const im = x.createImageData(s, s);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    const n = tileNoise(i / s, j / s, 4, 2.2), g = Math.sin((j / s + n * .22) * Math.PI * 14), f = tileNoise(i / s, j / s, 20, 4.4);
    const v = 226 + g * 14 + (f - .5) * 22, k = (j * s + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = Math.min(255, v); im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
});
const stone = () => canvasTex('stone', 128, (x, s) => grain(x, s, 228, 46, 6, 8.8));
const meadow = () => canvasTex('meadow', 256, (x, s) => {
  const im = x.createImageData(s, s);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    const a = tileNoise(i / s, j / s, 7, 2.5), b = tileNoise(i / s, j / s, 26, 6.1), c = tileNoise(i / s, j / s, 64, 1.9);
    const v = 222 + (a - .5) * 50 + (b - .5) * 30 + (c - .5) * 26, k = (j * s + i) * 4;
    im.data[k] = Math.min(255, v + (b - .5) * 14); im.data[k + 1] = Math.min(255, v); im.data[k + 2] = Math.min(255, v - (a - .5) * 10); im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
});
// Cottage plaster with a few soft set stones; shingles in staggered scalloped rows.
const plaster = () => canvasTex('plaster', 256, (x, s) => {
  grain(x, s, 242, 22, 8, 3.3);
  const r = rng(77);
  for (let k = 0; k < 15; k++) {
    const cx = r() * s, cy = r() * s, w = 18 + r() * 22, h = 11 + r() * 9, v = 226 + r() * 18;
    x.fillStyle = `rgb(${v},${v - 5},${v - 8})`; x.strokeStyle = 'rgba(150,120,128,.28)'; x.lineWidth = 2;
    for (const ox of [0, -s, s]) for (const oy of [0, -s, s]) { x.beginPath(); x.ellipse(cx + ox, cy + oy, w / 2, h / 2, 0, 0, Math.PI * 2); x.fill(); x.stroke(); }
  }
});
const shingles = () => canvasTex('shingles', 256, (x, s) => {
  x.fillStyle = '#8a5a68'; x.fillRect(0, 0, s, s);
  const rows = 8, cols = 8, rh = s / rows, cw = s / cols, r = rng(41);
  for (let j = rows; j >= -1; j--) for (let i = -1; i <= cols; i++) {
    const ox = (j % 2) * cw * .5, cx = i * cw + ox + cw / 2, top = j * rh - rh * .35, v = .86 + r() * .2;
    x.fillStyle = `rgb(${Math.min(255, 250 * v)},${Math.min(255, 214 * v)},${Math.min(255, 222 * v)})`;
    x.strokeStyle = 'rgba(96,48,70,.8)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(cx - cw * .5, top); x.lineTo(cx - cw * .5, top + rh * .95); x.quadraticCurveTo(cx - cw * .5, top + rh * 1.32, cx, top + rh * 1.32); x.quadraticCurveTo(cx + cw * .5, top + rh * 1.32, cx + cw * .5, top + rh * .95); x.lineTo(cx + cw * .5, top); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx - cw * .3, top + rh * 1.05); x.quadraticCurveTo(cx, top + rh * 1.2, cx + cw * .3, top + rh * 1.05); x.stroke();
  }
});
const weave = () => canvasTex('weave', 64, (x, s) => {
  x.fillStyle = '#c9c9c9'; x.fillRect(0, 0, s, s);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const g = (i + j) % 2 ? 250 : 205; x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.ellipse(i * 16 + 8, j * 16 + 8, 7.5, 5.5, (i + j) % 2 ? 0 : Math.PI / 2, 0, Math.PI * 2); x.fill(); }
});
const glow = () => canvasTex('glow', 64, (x, s) => { const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }, false);
const cloud = seed => canvasTex('cloud' + seed, 256, (x, s) => {
  const r = rng(seed); x.clearRect(0, 0, s, s);
  for (let k = 0; k < 15; k++) {
    const cx = s * (.18 + r() * .64), cy = s * (.5 + (r() - .5) * .18) - Math.sin((cx / s) * Math.PI) * s * .08, rad = s * (.1 + r() * .13);
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.65, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rad, 0, Math.PI * 2); x.fill();
  }
}, false);

/* ---------- Geometry merging with paint attributes ---------- */
const _v = new T.Vector3(), _n = new T.Vector3(), _m3 = new T.Matrix3();
function Merge() {
  const P = [], N = [], U = [], C = [], tone = [], shade = [], up = [];
  return {
    add(geo, m, o = {}) {
      const g = geo.index ? geo.toNonIndexed() : geo, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
      _m3.getNormalMatrix(m || new T.Matrix4());
      for (let i = 0; i < pos.count; i++) {
        _v.fromBufferAttribute(pos, i); if (m) _v.applyMatrix4(m);
        if (nor) _n.fromBufferAttribute(nor, i).applyMatrix3(_m3).normalize(); else _n.set(0, 1, 0);
        if (o.normal) o.normal(_v, _n);
        P.push(_v.x, _v.y, _v.z); N.push(_n.x, _n.y, _n.z);
        if (o.uv) { const q = o.uv(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0, _v); U.push(q[0], q[1]); } else U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
        const c = typeof o.color === 'function' ? o.color(_v, _n, i) : (o.color || [1, 1, 1]); C.push(c[0], c[1], c[2]);
        const p = o.paint ? o.paint(_v, _n, i) : null; tone.push(p ? p[0] : 0); shade.push(p ? p[1] : 1); up.push(p ? p[2] : _n.y);
      }
      return this;
    },
    build() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
      g.userData.paint = {tone:new Float32Array(tone), shade:new Float32Array(shade), up:new Float32Array(up)};
      g.computeBoundingSphere(); return g;
    }
  };
}
const rgb = c => { const k = new T.Color(c); return [k.r, k.g, k.b]; };
const basis = (x, y, z, p, s) => new T.Matrix4().makeBasis(x, y, z).scale(new T.Vector3(s, s, s)).setPosition(p);

/* A felt leaf card, base at origin pointing +y, slightly cupped along its midrib. */
const LEAF = (() => {
  const o = [[0, 0], [.22, .2], [.29, .5], [.17, .82], [0, 1], [-.17, .82], [-.29, .5], [-.22, .2]];
  const p = [], uv = [], mid = [0, .45, .07];
  for (let i = 0; i < o.length; i++) {
    const a = o[i], b = o[(i + 1) % o.length];
    p.push(mid[0], mid[1], mid[2], a[0], a[1], -Math.abs(a[0]) * .18, b[0], b[1], -Math.abs(b[0]) * .18);
    uv.push(.5, .45, a[0] / .62 + .5, a[1], b[0] / .62 + .5, b[1]);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
})();
// A lumpy felted ball: icosphere displaced by stable noise (shared vertices move together).
function lump(r, seed, detail = 1) {
  const g = new T.IcosahedronGeometry(r, detail), pos = g.attributes.position;
  const nor = g.attributes.normal;
  for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i); _n.copy(_v).normalize(); nor.setXYZ(i, _n.x, _n.y, _n.z); const k = 1 + (fbm3(_v.x * 2.1 / r + seed, _v.y * 2.1 / r, _v.z * 2.1 / r - seed, 2) - .5) * .28; _v.multiplyScalar(k); pos.setXYZ(i, _v.x, _v.y, _v.z); }
  return g; // radial (smooth) normals: a soft felted volume, not facets
}

/* Swept tapering tube along points with per-point radius (trunks, branches, roots, vines). */
function sweep(points, radii, radial = 8, uvScale = 1) {
  const curve = new T.CatmullRomCurve3(points), n = Math.max(2, points.length * 2), frames = curve.computeFrenetFrames(n, false);
  const P = [], UV = [], I = [], rad = u => { const f = u * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(f)); return radii[i] + (radii[i + 1] - radii[i]) * (f - i); };
  let len = 0, prev = curve.getPointAt(0);
  for (let i = 0; i <= n; i++) {
    const u = i / n, c = curve.getPointAt(u); len += c.distanceTo(prev); prev = c; const r = rad(u);
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2, wob = 1 + (noise3(Math.cos(a) * 2, u * 6, Math.sin(a) * 2) - .5) * .18;
      const d = frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
      P.push(c.x + d.x * r * wob, c.y + d.y * r * wob, c.z + d.z * r * wob); UV.push(j / radial, len * uvScale);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/* ---------- Trees: species silhouettes ---------- */
// Lumps are [x, y, z, r, sy] in crown space; generated per variant from a seed.
function crownPlan(kind, r, cultivated) {
  const L = [];
  if (kind === 'apple') {
    const w = cultivated ? 1.08 : .92;
    L.push([0, .46, 0, .86, .74]);
    for (let k = 0; k < 6; k++) { const a = k * 1.047 + r() * .4; L.push([Math.cos(a) * w, .16 + r() * .22, Math.sin(a) * w * .9, .56 + r() * .14, .78]); }
    L.push([(r() - .5) * .4, .9, (r() - .5) * .4, .55, .72]);
  } else if (kind === 'blossom') {
    L.push([0, .6, 0, .92, .9]);
    for (let k = 0; k < 5; k++) { const a = k * 1.257 + r() * .5; L.push([Math.cos(a) * .86, .28 + r() * .38, Math.sin(a) * .86, .58 + r() * .16, .9]); }
    for (let k = 0; k < 2; k++) { const a = r() * 6.28; L.push([Math.cos(a) * .35, 1.12 + r() * .18, Math.sin(a) * .35, .56, .88]); }
  } else if (kind === 'round') {
    L.push([0, .32, 0, .98, .7]);
    for (let k = 0; k < 4; k++) { const a = k * 1.571 + r() * .6; L.push([Math.cos(a) * .62, .42 + r() * .2, Math.sin(a) * .62, .6, .78]); }
    L.push([(r() - .5) * .2, 1.05, (r() - .5) * .2, .78, .8]); L.push([(r() - .5) * .25, 1.62, (r() - .5) * .25, .52, .95]);
  } else { // lantern willow: a low dome, curtains hang from its rim
    L.push([0, .52, 0, .86, .62]);
    for (let k = 0; k < 4; k++) { const a = k * 1.571 + r() * .5; L.push([Math.cos(a) * .58, .38 + r() * .12, Math.sin(a) * .58, .56, .62]); }
  }
  return L;
}
const SPEC = {
  apple:{h:1.48, lean:.12, leaves:26, leaf:.4, branches:4},
  blossom:{h:1.62, lean:.22, leaves:28, leaf:.38, branches:4},
  round:{h:1.95, lean:.08, leaves:26, leaf:.4, branches:3},
  lilac:{h:1.78, lean:.18, leaves:22, leaf:.36, branches:5}
};
const variantCache = new Map();
function treeVariant(kind, variant, cultivated) {
  const key = kind + variant + (cultivated ? 'c' : '');
  if (variantCache.has(key)) return variantCache.get(key);
  const r = rng(9001 + variant * 131 + kind.length * 17 + (cultivated ? 7 : 0)), sp = SPEC[kind], h = cultivated ? 1.4 : sp.h;
  const plan = crownPlan(kind, r, cultivated), crownC = new T.Vector3(0, plan.reduce((a, l) => a + l[1], 0) / plan.length, 0);
  let crownR = 0; plan.forEach(l => { crownR = Math.max(crownR, Math.hypot(l[0], l[1] - crownC.y, l[2]) + l[3]); });
  const fol = Merge(), core = Merge(), up = new T.Vector3(0, 1, 0);
  const softN = (lc, w) => (p, n) => { const a = p.clone().sub(lc).normalize(), b = p.clone().sub(crownC).normalize(); n.copy(a.multiplyScalar(w).add(b.multiplyScalar(1 - w))).normalize(); };
  const ao = p => { const d = p.clone().sub(crownC), t = Math.min(1, d.length() / crownR); return .58 + .34 * t + .16 * smooth(-.6, .9, d.normalize().y); };
  plan.forEach((l, li) => {
    const [x, y, z, rr, sy] = l, lc = new T.Vector3(x, y, z), toneL = r(), g = lump(rr, li * 3.7 + variant, 1);
    const m = new T.Matrix4().makeScale(1, sy, 1).setPosition(lc);
    const paint = p => [Math.min(1, Math.max(0, toneL + (r() - .5) * .3)), ao(p) * .92, 0];
    fol.add(g, m, {normal:softN(lc, .55), uv:() => [.08, .1], paint:(p, n) => { const q = paint(p); q[2] = n.y; return q; }});
    core.add(g, m);
    const count = Math.round(sp.leaves * (rr / .7) * (rr / .7) * (cultivated ? 1.1 : 1));
    for (let i = 0; i < count; i++) {
      const yv = 1 - 2 * (i + .5) / count, rad = Math.sqrt(1 - yv * yv), th = i * 2.39996 + r() * .6, n = new T.Vector3(Math.cos(th) * rad, yv, Math.sin(th) * rad);
      if (n.y < -.45 && r() < .75) continue;
      const s = lc.clone().add(new T.Vector3(n.x * rr, n.y * rr * sy, n.z * rr).multiplyScalar(.9));
      const tan = new T.Vector3().crossVectors(n, new T.Vector3(r() - .5, r() - .5, r() - .5)).normalize();
      const dir = tan.multiplyScalar(.75).addScaledVector(n, .55).addScaledVector(up, -.18).normalize();
      const side = new T.Vector3().crossVectors(dir, n).normalize(), face = new T.Vector3().crossVectors(side, dir).normalize();
      const size = sp.leaf * (.8 + r() * .45), tone = Math.min(1, Math.max(0, toneL + (r() - .5) * .55)), bright = .92 + r() * .16;
      fol.add(LEAF, basis(side, dir, face, s.addScaledVector(dir, -size * .2), size), {normal:softN(lc, .45), paint:(p, nn) => [tone, ao(p) * bright, nn.y]});
    }
  });
  if (kind === 'lilac') { // hanging curtains of leaves
    const strands = 22;
    for (let k = 0; k < strands; k++) {
      const a = k / strands * Math.PI * 2 + r() * .2, rr = .82 + r() * .32, start = new T.Vector3(Math.cos(a) * rr, .28 + r() * .14, Math.sin(a) * rr);
      const out = new T.Vector3(Math.cos(a), 0, Math.sin(a)), len = 5 + Math.floor(r() * 4), tone = r();
      for (let i = 0; i < len; i++) {
        const p = start.clone().addScaledVector(up, -i * .17).addScaledVector(out, Math.sin(i * .5) * .08), down = new T.Vector3(0, -1, 0).addScaledVector(out, .12).normalize();
        const side = new T.Vector3().crossVectors(down, out).normalize(), face = new T.Vector3().crossVectors(side, down).normalize(), size = .24 * (1 - i / len * .35);
        fol.add(LEAF, basis(side.clone().multiplyScalar(i % 2 ? 1 : -1), down, face.clone().multiplyScalar(i % 2 ? 1 : -1), p, size), {normal:(pp, n) => n.copy(out).addScaledVector(up, -.2).normalize(), paint:() => [tone, .74 + .12 * (1 - i / len), .1]});
      }
    }
  }
  // Trunk, root flare and branches reaching into the crown.
  const tr = Merge(), lean = new T.Vector3((r() - .5) * sp.lean, 0, (r() - .5) * sp.lean), top = new T.Vector3(lean.x, h + .12, lean.z);
  const base = cultivated ? .2 : .24, trunk = sweep([new T.Vector3(0, -.08, 0), new T.Vector3(lean.x * .2, h * .35, lean.z * .2), new T.Vector3(lean.x * .7, h * .72, lean.z * .7), top], [base * 1.55, base, base * .78, base * .55], 7, .9);
  tr.add(trunk, null);
  for (let k = 0; k < 4; k++) { const a = k * 1.571 + r() * .6, d = new T.Vector3(Math.cos(a), 0, Math.sin(a)); tr.add(sweep([new T.Vector3(0, .25, 0), d.clone().multiplyScalar(.26).setY(.06), d.clone().multiplyScalar(.5).setY(-.06)], [base * .6, base * .4, .03], 4, .9), null); }
  const bn = kind === 'apple' && cultivated ? 5 : sp.branches;
  for (let k = 0; k < bn; k++) {
    const l = plan[1 + (k % (plan.length - 1))], target = new T.Vector3(l[0] * .8, h + .08 + l[1] * .8, l[2] * .8), from = new T.Vector3(lean.x * .7, h * (.62 + r() * .2), lean.z * .7);
    const mid = from.clone().lerp(target, .5).add(new T.Vector3(0, .15, 0));
    tr.add(sweep([from, mid, target], [base * .55, base * .34, .035], 5, .9), null);
  }
  const out = {foliage:fol.build(), core:core.build(), trunk:tr.build(), height:h, crownC:crownC.clone(), crownR, plan};
  variantCache.set(key, out); return out;
}
// Write seasonal colour into a foliage geometry from its paint attributes.
function paintFoliage(geo, a, b, snow) {
  const pa = geo.userData.paint, col = geo.attributes.color, A = new T.Color(a), B = new T.Color(b), S = new T.Color('#f4f2ff'), c = new T.Color();
  for (let i = 0; i < col.count; i++) {
    c.copy(A).lerp(B, pa.tone[i]).multiplyScalar(pa.shade[i]);
    if (snow) c.lerp(S, smooth(.25, .75, pa.up[i]) * .9);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
}

/* ---------- Fruit, blossoms and small botanicals ---------- */
const APPLE = (() => { // lathe profile with a dimpled crown
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = -Math.PI / 2 + t * Math.PI; pts.push(new T.Vector2(Math.max(.001, Math.cos(a) * (1 + .1 * Math.sin(t * Math.PI))) * (t > .88 ? .7 + (1 - t) * 2.5 : 1), Math.sin(a) * .9 + (t > .9 ? -.12 * (t - .9) * 10 : 0))); }
  const g = new T.LatheGeometry(pts, 14); g.computeVertexNormals(); return g;
})();
const STEM_LEAF = (() => {
  const m = Merge(); m.add(new T.CylinderGeometry(.08, .11, .6, 5), new T.Matrix4().makeRotationZ(.25).setPosition(.04, 1.05, 0), {color:rgb('#7a5a3e'), uv:() => [.08, .1]});
  const side = new T.Vector3(0, 0, 1), dir = new T.Vector3(1, .55, 0).normalize(), face = new T.Vector3().crossVectors(side, dir);
  m.add(LEAF, basis(side, dir, face, new T.Vector3(.1, 1.15, 0), .9), {color:rgb('#7fa35b')}); return m.build();
})();
function flowerHead(petals, len, wid, cup, seed) { // flat folk flower: rounded petals around a button
  const m = Merge(), r = rng(seed);
  for (let i = 0; i < petals; i++) { const a = i / petals * Math.PI * 2 + r() * .2, d = new T.Vector3(Math.cos(a), 0, Math.sin(a)), up = new T.Vector3(0, 1, 0), side = new T.Vector3().crossVectors(up, d);
    const dir = d.clone().multiplyScalar(1).addScaledVector(up, cup).normalize(), face = new T.Vector3().crossVectors(side, dir).normalize();
    m.add(LEAF, new T.Matrix4().makeBasis(side.multiplyScalar(wid / .6), dir.multiplyScalar(len), face.multiplyScalar(1)).setPosition(0, 0, 0), {normal:(p, n) => n.set(0, 1, 0).addScaledVector(d, .3).normalize(), uv:() => [.08, .1]}); }
  return m.build();
}
const BLOSSOM_CLUSTER = (() => { const m = Merge(), h = flowerHead(5, .5, .42, .25, 3); for (const [x, y, z, s] of [[0, 0, 0, 1], [.5, -.12, .2, .8], [-.42, -.1, .3, .85], [.1, -.15, -.48, .75]]) m.add(h, new T.Matrix4().makeScale(s, s, s).setPosition(x, y, z)); return m.build(); })();

/* Ground flora: each returns {petal, rest} geometries (petal is tinted per instance). */
function daisy() {
  const petal = Merge().add(flowerHead(7, .19, .09, .15, 11), new T.Matrix4().setPosition(0, .42, 0)).build();
  const rest = Merge();
  rest.add(new T.CylinderGeometry(.012, .018, .42, 4), new T.Matrix4().setPosition(0, .21, 0), {color:rgb('#6f9a5c'), uv:() => [.08, .1]});
  rest.add(new T.SphereGeometry(.045, 6, 3), new T.Matrix4().makeScale(1, .6, 1).setPosition(0, .44, 0), {color:rgb('#f2c25c'), uv:() => [.08, .1]});
  for (const a of [0, 2.3]) { const d = new T.Vector3(Math.cos(a), .4, Math.sin(a)).normalize(), side = new T.Vector3(-Math.sin(a), 0, Math.cos(a)); rest.add(LEAF, basis(side, d, new T.Vector3().crossVectors(side, d), new T.Vector3(0, .05, 0), .2), {color:rgb('#7ea862')}); }
  return {petal, rest:rest.build()};
}
function bell() { // drooping bellflowers on an arched stem
  const petal = Merge(), rest = Merge();
  rest.add(sweep([new T.Vector3(0, 0, 0), new T.Vector3(0, .38, 0), new T.Vector3(.12, .52, 0), new T.Vector3(.24, .5, 0)], [.016, .014, .012, .01], 4), null, {color:rgb('#6d965a'), uv:() => [.08, .1]});
  for (const [x, y, s] of [[.24, .46, 1], [.1, .5, .85]]) {
    const g = new T.CylinderGeometry(.03 * s, .085 * s, .13 * s, 8, 1, true); petal.add(g, new T.Matrix4().setPosition(x, y - .06 * s, 0), {uv:() => [.08, .1]});
    petal.add(new T.OctahedronGeometry(.035 * s), new T.Matrix4().setPosition(x, y, 0), {uv:() => [.08, .1]});
  }
  for (const a of [0, 3.1]) { const d = new T.Vector3(Math.cos(a), .5, Math.sin(a)).normalize(), side = new T.Vector3(-Math.sin(a), 0, Math.cos(a)); rest.add(LEAF, basis(side, d, new T.Vector3().crossVectors(side, d), new T.Vector3(0, .03, 0), .24), {color:rgb('#7ea862')}); }
  return {petal:petal.build(), rest:rest.build()};
}
function spike() { // lavender-style spike of little florets
  const petal = Merge(), rest = Merge(), r = rng(5);
  rest.add(new T.CylinderGeometry(.01, .015, .56, 4), new T.Matrix4().setPosition(0, .28, 0), {color:rgb('#7a9a63'), uv:() => [.08, .1]});
  for (let i = 0; i < 7; i++) { const y = .3 + i * .045, a = i * 2.4, rr = .035 * (1 - i / 10); petal.add(new T.OctahedronGeometry(.036 * (1 - i / 12)), new T.Matrix4().setPosition(Math.cos(a) * rr, y, Math.sin(a) * rr), {uv:() => [.08, .1]}); }
  for (const a of [0, 2.1, 4.2]) { const d = new T.Vector3(Math.cos(a), .9, Math.sin(a)).normalize(), side = new T.Vector3(-Math.sin(a), 0, Math.cos(a)); rest.add(LEAF, basis(side, d, new T.Vector3().crossVectors(side, d), new T.Vector3(0, .02, 0), .22 + r() * .05), {color:rgb('#88a46c')}); }
  return {petal:petal.build(), rest:rest.build()};
}
function mushroom() {
  const cap = Merge(), stem = Merge();
  const capG = new T.SphereGeometry(.16, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2); cap.add(capG, new T.Matrix4().makeScale(1, .7, 1).setPosition(0, .2, 0), {uv:() => [.08, .1]});
  cap.add(new T.CircleGeometry(.16, 10), new T.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, .2, 0), {color:rgb('#f4e6d2'), uv:() => [.08, .1]});
  stem.add(new T.CylinderGeometry(.045, .06, .22, 8), new T.Matrix4().setPosition(0, .1, 0), {color:rgb('#f7ecdc'), uv:() => [.08, .1]});
  return {cap:cap.build(), stem:stem.build()};
}
function clover() {
  const m = Merge();
  for (let k = 0; k < 3; k++) { const a = k * 2.094, d = new T.Vector3(Math.cos(a), .18, Math.sin(a)).normalize(), side = new T.Vector3(-Math.sin(a), 0, Math.cos(a)); for (const s of [-1, 1]) m.add(LEAF, basis(side, d.clone().add(side.clone().multiplyScalar(s * .25)).normalize(), new T.Vector3(0, 1, 0), new T.Vector3(0, .1, 0), .14), {normal:(p, n) => n.set(0, 1, 0)}); }
  m.add(new T.CylinderGeometry(.008, .01, .1, 3), new T.Matrix4().setPosition(0, .05, 0), {uv:() => [.08, .1]});
  return m.build();
}
function shrub(seed) { // moonleaf shrub: low felt mound with pale-backed leaves
  const r = rng(seed), m = Merge(), c = new T.Vector3(0, .3, 0);
  const lumps = [[0, .3, 0, .42], [.3, .22, .12, .3], [-.28, .2, -.1, .32]];
  for (const [x, y, z, rr] of lumps) {
    const lc = new T.Vector3(x, y, z), g = lump(rr, seed + x * 9, 1);
    m.add(g, new T.Matrix4().makeScale(1, .8, 1).setPosition(lc), {uv:() => [.08, .1], color:() => [.82, .85, .8]});
    for (let i = 0; i < 9; i++) {
      const yv = 1 - 2 * (i + .5) / 9; if (yv < -.3) continue; const rad = Math.sqrt(1 - yv * yv), th = i * 2.4 + r(), n = new T.Vector3(Math.cos(th) * rad, yv, Math.sin(th) * rad);
      const s = lc.clone().addScaledVector(n, rr * .85), dir = new T.Vector3().crossVectors(n, new T.Vector3(r() - .5, 1, r() - .5)).normalize().addScaledVector(n, .6).normalize(), side = new T.Vector3().crossVectors(dir, n).normalize();
      const pale = n.y < .1 ? 1.12 : .9 + r() * .15;
      m.add(LEAF, basis(side, dir, new T.Vector3().crossVectors(side, dir), s, .25 + r() * .07), {normal:(p, nn) => nn.copy(p).sub(c).normalize(), color:[pale, pale, pale * 1.02]});
    }
  }
  return m.build();
}
function grassTuft() { // curved tapering blades, darker at the root
  const P = [], C = [], N = [], r = rng(31);
  for (let b = 0; b < 5; b++) {
    const a = b / 5 * Math.PI * 2 + r() * .6, d = new T.Vector3(Math.cos(a), 0, Math.sin(a)), side = new T.Vector3(-d.z, 0, d.x), h = .32 + r() * .26, lean = .12 + r() * .14, w = .035 + r() * .012;
    const off = d.clone().multiplyScalar(.04 + r() * .05), seg = 2, pt = k => { const t = k / seg; return off.clone().addScaledVector(d, lean * t * t).setY(h * t); };
    for (let k = 0; k < seg; k++) {
      const p0 = pt(k), p1 = pt(k + 1), w0 = w * (1 - k / seg), w1 = w * (1 - (k + 1) / seg), c0 = .55 + .45 * k / seg, c1 = .55 + .45 * (k + 1) / seg;
      const q = [p0.clone().addScaledVector(side, -w0), p0.clone().addScaledVector(side, w0), p1.clone().addScaledVector(side, w1), p1.clone().addScaledVector(side, -w1)];
      for (const [i, cc] of [[0, c0], [1, c0], [2, c1], [0, c0], [2, c1], [3, c1]]) { P.push(q[i].x, q[i].y, q[i].z); C.push(cc, cc, cc); N.push(d.x * .35, .94, d.z * .35); }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
}
function pebble(seed) { // rounded, slightly irregular stepping stone
  const pts = [new T.Vector2(.001, .085), new T.Vector2(.25, .08), new T.Vector2(.4, .06), new T.Vector2(.47, .02), new T.Vector2(.48, -.03), new T.Vector2(.44, -.06), new T.Vector2(.001, -.06)];
  pts.reverse(); // lathe profiles run bottom to top so faces point outward
  const g = new T.LatheGeometry(pts, 14), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i); const a = Math.atan2(_v.z, _v.x), k = 1 + (noise3(Math.cos(a) * 1.6 + seed, Math.sin(a) * 1.6, seed) - .5) * .22; pos.setXYZ(i, _v.x * k, _v.y, _v.z * k); }
  g.computeVertexNormals(); return g;
}
function mossStone(seed) { // boulder with a felted moss cap
  const r = rng(seed), st = lump(.5, seed, 1), pos = st.attributes.position;
  for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i); pos.setY(i, _v.y * .62); }
  st.computeVertexNormals();
  const m = Merge(); m.add(st, null, {color:p => { const moss = smooth(.05, .22, p.y + (noise3(p.x * 4 + seed, p.z * 4, r()) - .5) * .12); return [.78 - moss * .2 + .02, .76 - moss * .02, .8 - moss * .32]; }, uv:(u, v, p) => [p.x * 1.4 + .5, p.z * 1.4 + .5]});
  return m.build();
}
function reed() {
  const m = Merge(), r = rng(19);
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(), x = Math.cos(a) * .06, z = Math.sin(a) * .06, h = .7 + r() * .4;
    m.add(sweep([new T.Vector3(x, 0, z), new T.Vector3(x * 1.5, h * .5, z * 1.5), new T.Vector3(x * 2.2, h, z * 2.2)], [.02, .016, .006], 3), null, {color:rgb('#7f9e5f'), uv:() => [.08, .1]});
    if (i % 2 === 0) m.add(new T.CapsuleGeometry(.035, .14, 3, 6), new T.Matrix4().setPosition(x * 2.1, h * .86, z * 2.1), {color:rgb('#9b6b4b'), uv:() => [.08, .1]}); }
  return m.build();
}
function lilyFlower() { const h = flowerHead(8, .2, .1, .55, 23), m = Merge(); m.add(h, new T.Matrix4().makeScale(1, 1, 1)); m.add(flowerHead(6, .13, .08, .9, 29), new T.Matrix4().makeRotationY(.3).setPosition(0, .02, 0)); return m.build(); }

/* Lantern: painted frame, glowing pane, ring handle (pane material passed in for night glow). */
function lantern(frameMat, paneMat) {
  const g = new T.Group(), add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = false; g.add(m); return m; };
  add(new T.BoxGeometry(.24, .26, .24), paneMat, 0, 0, 0);
  for (const [x, z] of [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]]) add(new T.BoxGeometry(.035, .3, .035), frameMat, x, 0, z);
  add(new T.CylinderGeometry(.04, .19, .1, 4, 1).rotateY(Math.PI / 4), frameMat, 0, .18, 0);
  add(new T.CylinderGeometry(.16, .14, .05, 4).rotateY(Math.PI / 4), frameMat, 0, -.15, 0);
  add(new T.TorusGeometry(.05, .012, 4, 10), frameMat, 0, .26, 0);
  return g;
}

window.Folkcraft = {rng, noise3, fbm3, smooth, Merge, LEAF, lump, sweep, treeVariant, paintFoliage, APPLE, STEM_LEAF, BLOSSOM_CLUSTER, flowerHead,
  daisy, bell, spike, mushroom, clover, shrub, grassTuft, pebble, mossStone, reed, lilyFlower, lantern,
  tex:{feltLeaf, felt, bark, woodGrain, stone, meadow, plaster, shingles, weave, glow, cloud}};
})();
