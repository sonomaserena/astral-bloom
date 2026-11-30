/* ---------- CF-08 Mrs. Birdsong playtest layer (preview build only; never shipped to production) ---------- */
// Loads CharacterForge CF-08 (exact bytes, pinned hash) beside the live resident, using the game's felt
// material, outline, lighting and gameplay camera. Geometry is untouched: only materials are assigned.
// CF-08 keeps its own CF-06B face and clips, so no procedural face is added and no legacy corrective is called.
var CF08 = {active:null, cf08:null, live:null, liveState:'not loaded', hat:true, pose:'Rest', held:null, nextBlink:0, error:null};
const CF08_HAT = new T.Vector3(0, .45, -.03); // Head-local anchor: the hat's brim then rests on the CF-08 hair crown
const CF08_FACE = {eye:'#3c2219', stitch:'#522c1e'};
const CF08_FELT = new Set(['skin','knit','rib','felt-sage','felt-brown','hair-honey','hair-silver','hair-honey-light']);
const CF08_POSES = { // the pinned Workshop Birdsong suite (local x, then y, then z)
  'Rest':{},
  'Wave':{RightArm:{z:-1.1},RightForeArm:{z:-.9},Head:{z:-.1}},
  'Knitting':{LeftArm:{x:-.5,z:-.15},RightArm:{x:-.5,z:.15},LeftForeArm:{x:-1},RightForeArm:{x:-1},Head:{x:.2}},
  'Raising a teacup':{RightArm:{x:-.6},RightForeArm:{x:-1.3},Head:{x:-.05}},
  'Over her glasses':{Head:{x:.25},RightArm:{x:-.6},RightForeArm:{x:-1.5}},
  'Storytelling':{RightArm:{x:-.4,z:-.6},RightForeArm:{x:-1.2}},
  'Laughing':{LeftArm:{x:-.4},RightArm:{x:-.4},LeftForeArm:{x:-1.2},RightForeArm:{x:-1.2}},
  'Peering':{Spine02:{x:.25},Head:{x:.15},LeftArm:{x:-.8},RightArm:{x:-.8},LeftForeArm:{x:-.6},RightForeArm:{x:-.6}},
  'Walk step':{LeftUpLeg:{x:-.35},LeftLeg:{x:.25},RightUpLeg:{x:.3},LeftArm:{x:.3},RightArm:{x:-.3}},
  'Head turn':{Head:{y:.5}},
  'Sit (bench)':{LeftUpLeg:{x:-1.35},RightUpLeg:{x:-1.35},LeftLeg:{x:1.35},RightLeg:{x:1.35}},
};
const CF08_HELD = ['Neutral','Happy','Surprise','Curious','Sleepy'], CF08_ONCE = ['Blink','Wink','Expression study'];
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
  await null; // let the rest of the page's script finish before using its declarations
  const gltf = await residentGLTF('birdsong-cf08'), model = gltf.scene;
  let body = null; const meshes = [];
  model.traverse(o => { if (o.isMesh) meshes.push(o); if (o.isSkinnedMesh && o.name === 'master_body') body = o; });
  if (!body) throw Error('CF-08 body missing');
  for (const o of meshes) {
    const src = o.material, name = src.name, srgb = src.userData && src.userData.srgb;
    if (srgb && CF08_FELT.has(name)) o.material = cf08Felt(cf08Hex(srgb));
    else if (srgb) o.material = toon(cf08Hex(srgb));
    else if (name === 'glint') o.material = new T.MeshBasicMaterial({color:'#fff6e8'});
    else o.material = toon(CF08_FACE[name] || '#522c1e');
    src.dispose();
    o.castShadow = true; o.receiveShadow = false;
    if (o.isSkinnedMesh) { o.frustumCulled = false; if (name !== 'stitch') o.parent.add(skinnedOutline(o, o === body ? .007 : .006)); }
    else if (/^hair/.test(name) || name === 'nose') cf08Line(o, .005);
  }
  const bones = Object.fromEntries(body.skeleton.bones.map(b => [originalNodeName(b), b]));
  const r = {kind:'birdsong', cf08:true, model, body, bones, parts:{}, clips:gltf.animations, mixer:new T.AnimationMixer(model)};
  r.face = ['eyeLeft','eyeRight','glintLeft','glintRight'].map(n => model.getObjectByName(n)).filter(Boolean);
  setResidentPose(r, {});
  return r;
}
function cf08Installed(r) {
  r.aim = bird.head; r.hat.position.copy(CF08_HAT);
  CF08.cf08 = CF08.active = r;
  // The live comparison model loads only on request: loading it at startup on top of CF-08 raised peak
  // memory above the live game's, and on iPhone that starved the sculpted hatchling into its fallback.
  CF08.liveState = 'loads when you tap Live model';
  requestAnimationFrame(cf08Tick);
  setInterval(cf08Status, 2000);
  cf08Render();
}
function cf08ApplyPose(r, pose) {
  for (const b of Object.values(r.bones)) { b.quaternion.identity(); b.scale.setScalar(1); }
  for (const [name, v] of Object.entries(pose)) {
    const b = r.bones[name]; if (!b) continue;
    for (const [axis, vec] of [['x', new T.Vector3(1, 0, 0)], ['y', new T.Vector3(0, 1, 0)], ['z', new T.Vector3(0, 0, 1)]])
      if (v[axis]) b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(vec, v[axis]));
  }
  humanCorrectives(r); // live model: its own seat/stride morphs; CF-08: skipped
}
function cf08LoadLive() {
  if (!CF08.liveLoad) {
    CF08.liveState = 'loading'; cf08Render();
    CF08.liveLoad = makeResident('birdsong').then(l => {
      l.model.updateMatrixWorld(true);
      const head = l.bones.Head;
      l.aim = new T.Group(); l.aim.position.copy(head.worldToLocal(new T.Vector3(0, 1.27, .12))); head.add(l.aim);
      l.hatPos = head.worldToLocal(new T.Vector3(0, 1.47, 0));
      tagResident(l.model, 'birdsong');
      CF08.live = l; CF08.liveState = 'ready'; return l;
    }).catch(e => { CF08.liveState = 'failed: ' + (e && e.message || e); CF08.liveLoad = null; return null; });
  }
  return CF08.liveLoad;
}
async function cf08Use(which) {
  if (which === 'live' && !CF08.live) { await cf08LoadLive(); if (!CF08.live) return cf08Render(); }
  const nxt = which === 'cf08' ? CF08.cf08 : CF08.live, cur = CF08.active;
  if (!nxt || nxt === cur) return;
  bird.root.remove(cur.model); bird.root.add(nxt.model);
  const hat = cur.hat; nxt.bones.Head.add(hat); hat.position.copy(nxt.cf08 ? CF08_HAT : nxt.hatPos); nxt.hat = hat; cur.hat = null;
  Object.defineProperty(bird, 'head', {configurable:true, get:() => nxt.aim});
  residentModels.birdsong.rig = nxt; CF08.active = nxt;
  cf08ApplyPose(nxt, CF08_POSES[CF08.pose]);
  cf08Render();
}
function cf08SetHat(on) {
  CF08.hat = on;
  for (const m of [birdHat, birdCap, birdHatTrim]) m.visible = on;
  const stand = residentModels.button && residentModels.button.rig && residentModels.button.rig.model.parent;
  if (stand) stand.position.y = on ? .645 : .19; // Button keeps his perch: on the hat, or on her crown
  cf08Render();
}
function cf08Face(name) {
  const r = CF08.cf08; if (!r) return;
  const clip = r.clips.find(c => c.name === name); if (!clip) return;
  r.mixer.stopAllAction();
  const a = r.mixer.clipAction(clip).reset(); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = false; a.play();
  if (CF08_HELD.includes(name)) { a.time = clip.duration / 2; a.paused = true; CF08.held = name === 'Neutral' ? null : name; }
  else CF08.held = null;
  r.mixer.update(0); cf08Render();
}
let cf08Last = 0;
function cf08Tick(now) {
  const dt = cf08Last ? Math.min((now - cf08Last) / 1000, .1) : 0; cf08Last = now;
  const r = CF08.cf08;
  if (r) {
    r.mixer.update(dt);
    const busy = r.mixer._actions.some(a => a.isRunning() || a.paused);
    // Gentle idle blink while no expression is held (eyes and glints share the 'closed' target).
    if (!busy && !CF08.held && !reduce) {
      if (!CF08.nextBlink) CF08.nextBlink = now + 2500 + Math.random() * 3500;
      const t = (now - CF08.nextBlink) / 1000, w = t < 0 ? 0 : t < .09 ? t / .09 : t < .13 ? 1 : t < .27 ? 1 - (t - .13) / .14 : 0;
      for (const m of r.face) if (m.morphTargetInfluences) m.morphTargetInfluences[0] = w;
      if (t > .3) CF08.nextBlink = 0;
    }
  }
  requestAnimationFrame(cf08Tick);
}
function cf08GoHill() {
  const go = () => {
    hillKnown = true;
    __world.pose(hillStand.toArray(), -1.4);
    __world.aimAt(bird.root.getWorldPosition(new T.Vector3()).toArray());
    cf08Panel(false);
  };
  if (active !== 'out') { goOutside(); setTimeout(go, 1100); } else go();
}
function cf08Btn(label, on, pressed) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'cf08-btn'; b.textContent = label;
  if (pressed !== undefined) b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
  b.addEventListener('click', on); return b;
}
function cf08Panel(open) { $('cf08-panel').hidden = !open; $('cf08-toggle').setAttribute('aria-expanded', open ? 'true' : 'false'); }
function cf08Render() {
  const box = $('cf08-body'); if (!box) return;
  const isCF = CF08.active && CF08.active.cf08, sec = (title, kids) => { const d = document.createElement('div'); d.className = 'cf08-sec'; const h = document.createElement('h4'); h.textContent = title; d.append(h, ...kids); return d; };
  const row = kids => { const d = document.createElement('div'); d.className = 'cf08-row'; d.append(...kids); return d; };
  const hash = MODEL_HASH['models/resident-birdsong-cf08.glb'] || '';
  const status = document.createElement('p'); status.className = 'cf08-status';
  status.textContent = CF08.error ? 'CF-08 failed to load: ' + CF08.error : !CF08.cf08 ? 'Loading CF-08…' :
    (isCF ? 'Showing CF-08 reconstruction · ' + hash.slice(0, 8) : 'Showing the live Mrs. Birdsong') + ' · live model ' + CF08.liveState;
  const creature = document.createElement('p'); creature.className = 'cf08-status'; creature.id = 'cf08-creature';
  status.id = 'cf08-status';
  box.replaceChildren(status, creature,
    sec('Stargazing Hill', [row([cf08Btn('Go to the hill', cf08GoHill), cf08Btn('Walk & talk', () => { cf08Panel(false); if (active === 'out') visitHill(true); })])]),
    sec('Compare', [row([cf08Btn('CF-08', () => cf08Use('cf08'), isCF), cf08Btn('Live model', () => cf08Use('live'), !!CF08.active && !isCF)]),
                    row([cf08Btn(CF08.hat ? 'Seasonal hat: on' : 'Seasonal hat: off', () => cf08SetHat(!CF08.hat), CF08.hat)])]),
    sec('Face (CF-08)', [row([...CF08_HELD, ...CF08_ONCE].map(n => { const b = cf08Btn(n, () => cf08Face(n), CF08.held === n || (n === 'Neutral' && !CF08.held)); b.disabled = !isCF; return b; }))]),
    sec('Body pose', [row(Object.keys(CF08_POSES).map(n => cf08Btn(n, () => { CF08.pose = n; if (CF08.active) cf08ApplyPose(CF08.active, CF08_POSES[n]); cf08Render(); }, CF08.pose === n)))]));
  cf08Status();
}
function cf08Status() { // refresh text only, so buttons never move under a finger
  const el = $('cf08-creature'); if (!el) return;
  const k = __world.hatchling();
  el.textContent = 'Creature: ' + (k.sculpted ? 'sculpted model ✓' : k.model && k.model.state === 'failed' ? 'fallback (' + k.model.error + ')' : 'still loading the sculpted model…');
}
(function cf08UI() {
  const css = document.createElement('style');
  css.textContent = `#cf08-toggle{position:fixed;z-index:60;left:max(10px,env(safe-area-inset-left));top:calc(env(safe-area-inset-top) + 62px);min-height:40px;padding:0 14px;border-radius:20px;border:1px solid rgba(91,70,96,.35);background:#fff8ee;color:#4b3a4f;font:600 14px/1 system-ui,sans-serif;box-shadow:0 2px 8px rgba(60,40,60,.18)}
#cf08-panel{position:fixed;z-index:61;left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));max-height:62vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#fff8ee;color:#3f3144;border-radius:16px;padding:12px 12px 14px;box-shadow:0 6px 24px rgba(60,40,60,.28);font:14px/1.35 system-ui,sans-serif;max-width:560px;margin:0 auto}
#cf08-panel h3{margin:0 40px 6px 2px;font-size:16px}#cf08-panel h4{margin:10px 2px 6px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#7a667e}
.cf08-row{display:flex;flex-wrap:wrap;gap:6px}.cf08-btn{min-height:40px;padding:0 12px;border-radius:20px;border:1px solid #cdbccf;background:#fff;color:#3f3144;font:500 14px system-ui,sans-serif}
.cf08-btn[aria-pressed="true"]{background:#7d5f8c;border-color:#7d5f8c;color:#fff}.cf08-btn:disabled{opacity:.4}
.cf08-status{margin:0 2px;color:#6b5a6e;font-size:13px}#cf08-close{position:absolute;right:10px;top:8px;width:40px;height:40px;border:0;background:none;font-size:20px;color:#6b5a6e}
.cf08-note{margin:10px 2px 0;font-size:12px;color:#7a667e}`;
  document.head.append(css);
  const t = document.createElement('button'); t.id = 'cf08-toggle'; t.type = 'button'; t.textContent = 'CF-08 preview'; t.setAttribute('aria-expanded', 'false'); t.setAttribute('aria-controls', 'cf08-panel');
  const p = document.createElement('section'); p.id = 'cf08-panel'; p.hidden = true; p.setAttribute('aria-label', 'CF-08 preview controls');
  const h = document.createElement('h3'); h.textContent = 'Mrs. Birdsong · CF-08 playtest';
  const x = document.createElement('button'); x.id = 'cf08-close'; x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '✕';
  const b = document.createElement('div'); b.id = 'cf08-body';
  const n = document.createElement('p'); n.className = 'cf08-note'; n.textContent = 'Isolated preview: progress is stored only on this device under this preview, and shared gardens are off. Body poses are diagnostic and static.';
  p.append(x, h, b, n); document.body.append(t, p);
  t.addEventListener('click', () => cf08Panel($('cf08-panel').hidden));
  x.addEventListener('click', () => cf08Panel(false));
  cf08Render();
})();
__world.cf08 = () => ({active:CF08.active ? (CF08.active.cf08 ? 'cf08' : 'live') : null, liveState:CF08.liveState, hat:CF08.hat, pose:CF08.pose, held:CF08.held,
  clips:CF08.cf08 ? CF08.cf08.clips.map(c => c.name) : [], hash:MODEL_HASH['models/resident-birdsong-cf08.glb'],
  meshes:CF08.cf08 ? (() => { const out = []; CF08.cf08.model.traverse(o => { if (o.isMesh && !o.userData.isOutline) out.push({name:o.name, skinned:!!o.isSkinnedMesh, morphs:o.morphTargetInfluences ? Array.from(o.morphTargetInfluences) : null, material:o.material.type}); }); return out; })() : [],
  button:residentModels.button ? residentModels.button.state : null, near:nearby()});
__world.cf08Use = cf08Use; __world.cf08Face = cf08Face; __world.cf08GoHill = cf08GoHill; __world.cf08SetHat = cf08SetHat;
__world.cf08Pose = n => { CF08.pose = n; if (CF08.active) cf08ApplyPose(CF08.active, CF08_POSES[n]); cf08Render(); };
