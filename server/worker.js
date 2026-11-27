/* Astral Bloom garden server (Cloudflare Worker + D1).
   Birth details are sent to the garden API only when someone explicitly invites; solo place search loads public static data.
   Each garden has two keys, one for the person who entered the births (A) and one for the
   person they invited (B). Keys travel in the invite link and are stored here only as hashes. */

const MAX_BODY = 16 * 1024;
const GIFT_KINDS = new Set(['berry', 'flower', 'stone', 'letter']);
const SPACES = new Set(['out', 'A', 'B']);
const KINDS = new Set(['page', 'jot']);

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff'}
});
const fail = (status, message) => json({error: message}, status);

function token(bytes = 24) {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function hash(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function body(req) {
  const text = await req.text();
  if (text.length > MAX_BODY) throw new Error('too large');
  return text ? JSON.parse(text) : {};
}

// ---------- validation: only what the world needs, nothing free-form beyond short names and notes ----------
const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
function cleanBirth(p) {
  if (!p || typeof p !== 'object') return null;
  const date = str(p.date, 10), time = str(p.time, 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (time && !/^\d{2}:\d{2}$/.test(time))) return null;
  const name=str(p.name,18).trim()||'Someone';
  // Old numeric indices remain intact: existing gardens must not be recalculated.
  if(Number.isInteger(p.city)&&p.city>=0&&p.city<1000)return {name,date,time,city:p.city};
  const c=p.city;
  if(!c||typeof c!=='object'||Array.isArray(c)||typeof c.name!=='string'||!c.name.trim()||c.name.length>300||
    typeof c.lat!=='number'||!Number.isFinite(c.lat)||Math.abs(c.lat)>90||
    typeof c.lon!=='number'||!Number.isFinite(c.lon)||Math.abs(c.lon)>180||
    typeof c.tz!=='string'||c.tz.length>100||!/^(?:UTC|[A-Za-z_+\-0-9]+(?:\/[A-Za-z_+\-0-9]+)+)$/.test(c.tz))return null;
  try{new Intl.DateTimeFormat('en-US',{timeZone:c.tz}).format(0);}catch(_){return null;}
  const utc=p.utc;
  if(typeof utc!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(utc))return null;
  const instant=Date.parse(utc),wall=Date.parse(date+'T'+(time||'12:00')+':00.000Z');
  if(!Number.isFinite(instant)||!Number.isFinite(wall)||new Date(instant).toISOString()!==utc||Math.abs(instant-wall)>26*3600000)return null;
  // The source device resolved the actual occurrence. Retain its exact
  // instant rather than reinterpreting it with the server's tzdb revision.
  const city={name:c.name,lat:c.lat,lon:c.lon,tz:c.tz};
  if(['geonames','manual','legacy'].includes(c.source))city.source=c.source;
  if(typeof c.id==='string'&&/^\d{1,12}$/.test(c.id))city.id=c.id;
  return {name,date,time,city,utc};
}
function cleanLook(l) {
  if (!l || typeof l !== 'object') return null;
  const n = (v, max) => Number.isInteger(v) && v >= 0 && v < max ? v : 0;
  const styles = ['buns', 'afro', 'curls', 'crop', 'long'];
  return {skin: n(l.skin, 8), hair: n(l.hair, 6), sweater: n(l.sweater, 6), style: styles.includes(l.style) ? l.style : 'buns'};
}
function cleanPos(p) {
  if (!p || typeof p !== 'object' || !SPACES.has(p.space) || !Array.isArray(p.p) || p.p.length !== 3) return null;
  const v = p.p.map(Number); if (!v.every(x => Number.isFinite(x) && Math.abs(x) < 100)) return null;
  return {space: p.space, p: v.map(x => Math.round(x * 100) / 100)};
}

// ---------- who is asking ----------
async function who(env, id, key) {
  if (!id || !key) return null;
  const g = await env.DB.prepare('SELECT id, owner_hash, guest_hash, births, created_at FROM gardens WHERE id = ?').bind(id).first();
  if (!g) return null;
  const h = await hash(key);
  if (h === g.owner_hash) return {g, me: 'A'};
  if (g.guest_hash && h === g.guest_hash) return {g, me: 'B'};
  return null;
}

async function state(env, g, me) {
  const [people, found, gifts] = await Promise.all([
    env.DB.prepare('SELECT who, look, pos, seen_at FROM people WHERE garden_id = ?').bind(g.id).all(),
    env.DB.prepare('SELECT kind, item, who, at FROM found WHERE garden_id = ?').bind(g.id).all(),
    env.DB.prepare('SELECT id, from_who, kind, note, space, pos, created_at, opened_at FROM gifts WHERE garden_id = ? ORDER BY created_at DESC LIMIT 60').bind(g.id).all()
  ]);
  const ppl = {};
  for (const r of people.results) ppl[r.who] = {look: r.look ? JSON.parse(r.look) : null, pos: r.pos ? JSON.parse(r.pos) : null, seenAt: r.seen_at};
  return {
    id: g.id, me, births: JSON.parse(g.births), invited: !!g.guest_hash, createdAt: g.created_at, now: Date.now(), people: ppl,
    found: found.results.map(r => ({kind: r.kind, item: r.item, who: r.who, at: r.at})),
    gifts: gifts.results.map(r => ({id: r.id, from: r.from_who, kind: r.kind, note: r.note || '', space: r.space, pos: JSON.parse(r.pos), createdAt: r.created_at, openedAt: r.opened_at}))
  };
}

async function api(req, env, url) {
  const parts = url.pathname.split('/').filter(Boolean); // api, gardens, :id, action
  const key = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (parts[1] !== 'gardens') return fail(404, 'not found');

  // create a garden (only when inviting)
  if (parts.length === 2 && req.method === 'POST') {
    const b = await body(req), a = cleanBirth(b.births && b.births.a), bb = cleanBirth(b.births && b.births.b);
    if (!a || !bb) return fail(400, 'both births are needed');
    const id = token(9), ownerKey = token(), guestKey = token(), now = Date.now();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO gardens (id, owner_hash, guest_hash, births, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, await hash(ownerKey), await hash(guestKey), JSON.stringify({a, b: bb}), now, now),
      env.DB.prepare('INSERT INTO people (garden_id, who, look, seen_at) VALUES (?, ?, ?, ?)').bind(id, 'A', JSON.stringify(cleanLook(b.look) || null), now)
    ]);
    const finds = Array.isArray(b.found) ? b.found.slice(0, 200) : [];
    if (finds.length) await env.DB.batch(finds.filter(f => f && KINDS.has(f.kind) && typeof f.item === 'string').map(f => env.DB.prepare('INSERT OR IGNORE INTO found (garden_id, kind, item, who, at) VALUES (?, ?, ?, ?, ?)').bind(id, f.kind, f.item.slice(0, 64), 'A', now)));
    return json({id, ownerKey, guestKey});
  }

  const id = parts[2], auth = await who(env, id, key);
  if (!auth) return fail(404, 'garden not found');
  const {g, me} = auth, now = Date.now();

  if (parts.length === 3 && req.method === 'GET') {
    await env.DB.prepare('INSERT INTO people (garden_id, who, seen_at) VALUES (?, ?, ?) ON CONFLICT (garden_id, who) DO UPDATE SET seen_at = excluded.seen_at').bind(g.id, me, now).run();
    return json(await state(env, g, me));
  }

  if (parts.length === 3 && req.method === 'PATCH') {
    const b = await body(req), stmts = [];
    const look = b.look !== undefined ? cleanLook(b.look) : undefined, pos = b.pos !== undefined ? cleanPos(b.pos) : undefined;
    stmts.push(env.DB.prepare(`INSERT INTO people (garden_id, who, look, pos, seen_at) VALUES (?1, ?2, ?3, ?4, ?5)
      ON CONFLICT (garden_id, who) DO UPDATE SET look = COALESCE(?3, look), pos = COALESCE(?4, pos), seen_at = ?5`)
      .bind(g.id, me, look ? JSON.stringify(look) : null, pos ? JSON.stringify(pos) : null, now));
    for (const f of (Array.isArray(b.found) ? b.found.slice(0, 60) : [])) {
      if (f && KINDS.has(f.kind) && typeof f.item === 'string') stmts.push(env.DB.prepare('INSERT OR IGNORE INTO found (garden_id, kind, item, who, at) VALUES (?, ?, ?, ?, ?)').bind(g.id, f.kind, f.item.slice(0, 64), me, now));
    }
    if (b.gift) {
      const p = cleanPos(b.gift.pos);
      if (!GIFT_KINDS.has(b.gift.kind) || !p) return fail(400, 'that gift cannot be left there');
      const open = await env.DB.prepare('SELECT COUNT(*) AS n FROM gifts WHERE garden_id = ? AND opened_at IS NULL').bind(g.id).first();
      if (open.n >= 30) return fail(429, 'the garden is full of gifts already');
      stmts.push(env.DB.prepare('INSERT INTO gifts (id, garden_id, from_who, kind, note, space, pos, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(token(9), g.id, me, b.gift.kind, b.gift.kind === 'letter' ? str(b.gift.note, 140).trim() : '', p.space, JSON.stringify(p), now));
    }
    if (typeof b.openGift === 'string') stmts.push(env.DB.prepare('UPDATE gifts SET opened_at = ? WHERE id = ? AND garden_id = ? AND from_who != ? AND opened_at IS NULL').bind(now, b.openGift.slice(0, 32), g.id, me));
    stmts.push(env.DB.prepare('UPDATE gardens SET updated_at = ? WHERE id = ?').bind(now, g.id));
    await env.DB.batch(stmts);
    return json(await state(env, g, me));
  }

  if (parts.length === 3 && req.method === 'DELETE') {
    await env.DB.batch(['gifts', 'found', 'people'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE garden_id = ?`).bind(g.id))
      .concat(env.DB.prepare('DELETE FROM gardens WHERE id = ?').bind(g.id)));
    return json({deleted: true});
  }
  return fail(405, 'not allowed');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/health') return json({ok: true});
    if (url.pathname.startsWith('/api/')) {
      try { return await api(req, env, url); }
      catch (e) { return fail(e.message === 'too large' || e instanceof SyntaxError ? 400 : 500, e instanceof SyntaxError ? 'bad request' : e.message === 'too large' ? 'too large' : 'something went wrong'); }
    }
    return env.ASSETS ? env.ASSETS.fetch(req) : fail(404, 'not found');
  }
};
