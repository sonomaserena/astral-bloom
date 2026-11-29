"""Local articulation: give an unrigged Meshy mesh a skeleton and skin weights, then test it in motion.

Used for assets whose registry `rig` is "none" (Button first): Meshy generates and remeshes them, and the
workshop builds the skeleton itself instead of paying Meshy's rigger, which only takes humanoids and
four-legged animals. Everything here is read from the asset's spec.json:

  "articulation": {
    "orient_y": 0,                       optional: degrees to turn the mesh about +Y so the face looks +Z
    "joints": [                          parents before children; the first joint is the root
      {"name": "body", "pivot": [0, -0.5, 0]},
      {"name": "chest", "parent": "body", "pivot": [0, -0.1, 0],
       "region": {"centre": [0, 0.2, 0], "radii": [0.7, 0.7, 0.7], "soft": 0.4, "gates": [["y", -0.3, -0.1]]}},
      {"name": "wing", "mirror": true, "parent": "chest", "pivot": [0.45, 0, 0], "region": {...}},
      {"name": "wing", "mirror": true, ..., "skin": false}      attach-only: owns no skin (procedural wings)
    ]
  },
  "sockets": {"beak": {"joint": "head", "at": [0, 0.3, 0.6]}},   where the game hangs carried objects
  "motions": [{"name": "head tilt", "pose": {"head": {"z": 0.35}}, "leak": false}],
  "transitions": [{"from": "rest", "to": "sleep", "steps": 4}]

A mirrored joint named "wing" becomes "wing.L" at the given pivot (+X is the creature's own left) and
"wing.R" mirrored to -X; a mirrored joint's mirrored parent resolves to the same side. Regions mirror too,
and the gate axis "sx" means "x, measured outward on this joint's side".

Weights flow down the hierarchy. Every vertex starts wholly on the root. Each joint then takes, from its
parent's share, the fraction its region gives the vertex (an ellipsoid with a soft edge, times any gates).
Siblings that overlap share their parent's weight in proportion. Each vertex keeps its four largest
influences, renormalised. Joints rest unrotated, so the game animates every bone from identity.

Standard library only, except render_poses() (Pillow).
"""
import hashlib, json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'fixes')]
import geometry as G  # noqa: E402
import glbedit as E  # noqa: E402

TEAR_MAX, CRUSH_MAX, LEAK_MAX = 25, 25, 30  # per pose; the same tearing and leaking limits the hatchlings meet
OWN_MIN = 20  # every skinned joint must be the strongest influence on at least this many vertices
# Rigid procedural parts (Button's wings) hung on attach-only joints, checked in every pose and transition step:
ROOT_MAX = 0.06     # a part's root may drift at most this far from the body's surface (it stays attached)
CLIP_DEPTH = 0.03   # a part's point counts as clipping when it sits deeper than this inside the body
CLIP_MAX = 25       # at most this many clipping points per part per pose, the same count as the tearing limit
CONTACT_MAX = 0.03  # a held prop must come within this of whatever holds it (the beak, each wing)


def prop_mesh(prop):
    """Proxy geometry for a held prop, centred on its socket plus offset, in the socket joint's rest frame."""
    c = prop.get('offset', [0, 0, 0])
    pos, tris = [], []
    if prop['shape'] == 'box':
        sx, sy, sz = (x / 2 for x in prop['size'])
        n = 6
        for face in range(6):
            axis, sign = face // 2, 1 if face % 2 == 0 else -1
            base = len(pos)
            for i in range(n + 1):
                for j in range(n + 1):
                    u, v = -1 + 2 * i / n, -1 + 2 * j / n
                    q = [0.0, 0.0, 0.0]
                    q[axis] = sign
                    q[(axis + 1) % 3], q[(axis + 2) % 3] = u, v
                    pos.append([c[0] + q[0] * sx, c[1] + q[1] * sy, c[2] + q[2] * sz])
            for i in range(n):
                for j in range(n):
                    a, b = base + i * (n + 1) + j, base + (i + 1) * (n + 1) + j
                    t1, t2 = (a, b, a + 1), (b, b + 1, a + 1)
                    tris += [t1, t2] if sign > 0 else [(t1[0], t1[2], t1[1]), (t2[0], t2[2], t2[1])]
    else:  # ellipsoid
        rx, ry, rz = prop['radii']
        nl, nm = 10, 16
        for i in range(nl + 1):
            th = math.pi * i / nl
            for j in range(nm):
                ph = 2 * math.pi * j / nm
                pos.append([c[0] + rx * math.sin(th) * math.cos(ph), c[1] + ry * math.cos(th), c[2] + rz * math.sin(th) * math.sin(ph)])
        for i in range(nl):
            for j in range(nm):
                a, b = i * nm + j, i * nm + (j + 1) % nm
                tris += [(a, a + nm, b), (b, a + nm, b + nm)]
    return pos, tris


def _held(spec, pose_name):
    for m in spec.get('motions', []):
        if m['name'] == pose_name:
            return m.get('holds', [])
    return []


def _smooth(a, b, x):
    if a == b:
        return 1.0 if x >= b else 0.0
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def expand_joints(art):
    """The spec's joints with mirrored ones split into .L/.R, in parent-first order."""
    out, mirrored = [], {j['name'] for j in art['joints'] if j.get('mirror')}
    for j in art['joints']:
        sides = [('.L', 1), ('.R', -1)] if j.get('mirror') else [('', 1)]
        for suffix, s in sides:
            parent = j.get('parent')
            if parent in mirrored:
                parent += suffix or '.L'
            reg = j.get('region')
            if reg and s < 0:
                c = reg['centre']
                reg = dict(reg, centre=[-c[0], c[1], c[2]])
            p = j['pivot']
            out.append({'name': j['name'] + suffix, 'parent': parent, 'side': s,
                        'pivot': [p[0] * s, p[1], p[2]], 'region': reg, 'skin': j.get('skin', True)})
    names = [j['name'] for j in out]
    if len(set(names)) != len(names):
        raise ValueError('joint names repeat: ' + ', '.join(sorted({n for n in names if names.count(n) > 1})))
    seen = set()
    for k, j in enumerate(out):
        if k == 0:
            if j['parent']:
                raise ValueError('the first joint is the root and has no parent')
        elif j['parent'] not in seen:
            raise ValueError(f'joint {j["name"]}: parent {j["parent"]} must come before it')
        if k and j['skin'] and not j['region']:
            raise ValueError(f'joint {j["name"]} needs a region (or "skin": false for an attach-only joint)')
        seen.add(j['name'])
    return out


def membership(p, joint):
    reg = joint['region']
    c, r = reg['centre'], reg['radii']
    e = sum(((p[k] - c[k]) / r[k]) ** 2 for k in range(3))
    soft = reg.get('soft', 0.4)
    m = 1.0 - _smooth(1.0 - soft, 1.0, e)
    s = joint['side']
    for axis, a, b in reg.get('gates', []):
        v = {'x': p[0], 'y': p[1], 'z': p[2], '-x': -p[0], '-y': -p[1], '-z': -p[2], 'sx': s * p[0]}[axis]
        m *= _smooth(a, b, v)
    return m


def weights(pos, joints):
    """Per vertex: the four (joint index, weight) pairs, summing to one."""
    kids = {}
    for k, j in enumerate(joints[1:], 1):
        kids.setdefault(j['parent'], []).append(k)
    out = []
    for p in pos:
        w = {0: 1.0}
        for k, j in enumerate(joints):  # parents come first, so a parent's share is final before its children take
            ch = [c for c in kids.get(j['name'], []) if joints[c]['skin']]
            if not ch or w.get(k, 0) <= 0:
                continue
            ms = [membership(p, joints[c]) for c in ch]
            tot = sum(ms)
            if tot <= 1e-6:
                continue
            scale = 1.0 / tot if tot > 1 else 1.0
            base = w[k]
            for c, m in zip(ch, ms):
                if m > 0:
                    w[c] = w.get(c, 0) + base * m * scale
            w[k] = base * (1 - min(1.0, tot))
        top = sorted(((j, v) for j, v in w.items() if v > 1e-4), key=lambda kv: -kv[1])[:4]
        tot = sum(v for _, v in top)
        top = [(j, v / tot) for j, v in top] + [(0, 0.0)] * (4 - len(top))
        out.append(top)
    return out


def _bake_matrix(src_path, orient_y):
    g = G.Glb(src_path)
    nodes = g.json.get('nodes', [])
    mi = next(i for i, nd in enumerate(nodes) if 'mesh' in nd)
    m = g.node_matrices()[mi]
    if orient_y:
        a = math.radians(orient_y)
        m = G._mul(G._axis_rot('y', a), m)
    return m


def strip(src, dst):
    """A copy of a rigged GLB with its skeleton removed: just the mesh, as Meshy's remesh step returns it.

    The tests use this to articulate real Meshy geometry (an existing hatchling). Mesh data is unchanged.
    """
    g = E.Edit(src)
    mesh_node = dict(g.json['nodes'][g.mesh_node])
    mesh_node.pop('skin', None)
    mesh_node.pop('children', None)
    world = G.Glb(src).node_matrices()[g.mesh_node]
    if any(abs(world[r][c] - (1 if r == c else 0)) > 1e-9 for r in range(4) for c in range(4)):
        raise ValueError('strip expects the mesh node at the scene root with no transform')
    for k in ('JOINTS_0', 'WEIGHTS_0'):
        g.prim['attributes'].pop(k, None)
    g.json['nodes'] = [mesh_node]
    g.json['scenes'] = [{'name': 'Scene', 'nodes': [0]}]
    g.json['scene'] = 0
    for k in ('skins', 'animations'):
        g.json.pop(k, None)
    g.save(dst)


def build(src, spec, dst):
    """Write dst: src's mesh (baked into model space) with the spec's skeleton and skin weights."""
    art = spec['articulation']
    joints = expand_joints(art)
    g = E.Edit(src)
    if g.json.get('skins') or 'JOINTS_0' in g.prim['attributes']:
        raise ValueError('the base model already has a skin; articulate builds from an unrigged mesh')
    m = _bake_matrix(src, art.get('orient_y', 0))
    pos = [list(G._apply(m, p)) for p in g.read(g.attr('POSITION'))]
    g.write(g.attr('POSITION'), pos)
    if 'NORMAL' in g.prim['attributes']:
        r3 = [row[:3] for row in m[:3]]
        ns = []
        for n in g.read(g.attr('NORMAL')):
            v = [sum(r3[i][k] * n[k] for k in range(3)) for i in range(3)]
            ln = math.sqrt(sum(x * x for x in v)) or 1.0
            ns.append([x / ln for x in v])
        g.write(g.attr('NORMAL'), ns)

    mesh_node = {k: v for k, v in g.json['nodes'][g.mesh_node].items() if k in ('mesh', 'name', 'extras')}
    mesh_node['skin'] = 0
    nodes = [mesh_node]
    index = {}
    for j in joints:
        nd = {'name': j['name']}
        t = j['pivot']
        if j['parent']:
            pp = joints[[x['name'] for x in joints].index(j['parent'])]['pivot']
            t = [t[k] - pp[k] for k in range(3)]
        if any(abs(x) > 0 for x in t):
            nd['translation'] = [round(x, 6) for x in t]
        nodes.append(nd)
        index[j['name']] = len(nodes) - 1
        if j['parent']:
            nodes[index[j['parent']]].setdefault('children', []).append(index[j['name']])
    g.json['nodes'] = nodes
    g.json['scenes'] = [{'name': 'Scene', 'nodes': [0, index[joints[0]['name']]]}]
    g.json['scene'] = 0
    g.json.pop('animations', None)

    ibm = [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -j['pivot'][0], -j['pivot'][1], -j['pivot'][2], 1] for j in joints]
    W = weights(pos, joints)
    J = [[j for j, _ in w] for w in W]
    Wt = [[v for _, v in w] for w in W]
    g.json['skins'] = [{'name': 'articulation', 'joints': [index[j['name']] for j in joints],
                        'skeleton': index[joints[0]['name']],
                        'inverseBindMatrices': g.append_accessor(ibm, 5126, 'MAT4')}]
    g.prim['attributes']['JOINTS_0'] = g.append_accessor(J, 5121, 'VEC4')
    g.prim['attributes']['WEIGHTS_0'] = g.append_accessor(Wt, 5126, 'VEC4')
    g.json.setdefault('asset', {}).setdefault('extras', {})['articulation'] = {
        'by': 'workshop/articulation.py', 'joints': [j['name'] for j in joints]}
    g.save(dst)
    return {'joints': [j['name'] for j in joints], 'vertices': len(pos)}


# ---------- motion validation ----------
def _pose_of(spec, name):
    if name == 'rest':
        return {}
    for m in spec.get('motions', []):
        if m['name'] == name:
            return m['pose']
    raise ValueError(f'unknown motion {name!r} in a transition')


def _norm(pose):
    """{bone: {'x','y','z','s'}} from either the dict or the (axis, angle) form."""
    out = {}
    for b, v in pose.items():
        out[b] = dict(v) if isinstance(v, dict) else {v[0]: v[1]}
    return out


def blend(a, b, t):
    a, b = _norm(a), _norm(b)
    out = {}
    for bone in set(a) | set(b):
        va, vb = a.get(bone, {}), b.get(bone, {})
        d = {}
        for k in set(va) | set(vb):
            rest = 1.0 if k == 's' else 0.0
            d[k] = va.get(k, rest) + (vb.get(k, rest) - va.get(k, rest)) * t
        out[bone] = d
    return out


def load_attachments(spec, attach_dir):
    """The rigid procedural parts a spec hangs on its attach-only joints, as built in attach_dir, or []."""
    w = spec.get('procedural_wings')
    path = os.path.join(attach_dir or '', 'wings.glb')
    if not w or not attach_dir or not os.path.exists(path):
        return []
    import procedural_wings
    parts = procedural_wings.load_parts(path)
    pivots = {j['name']: j['pivot'] for j in expand_joints(spec['articulation'])}
    return [{'name': n, 'joint': n, 'verts': v, 'tris': t, 'targets': tg, 'root_vertex': rv, 'root': pivots[n],
             'centre': w['centre']} for n, (v, t, tg, rv) in sorted(parts.items())]


def part_shape(a, pose):
    """A part's rest-space vertices for the pose's "wrap" (0 to 1), blended between neighbouring wrap stages."""
    turn = pose.get(a['joint'], {})
    w = min(1.0, max(0.0, turn.get('wrap', 0) if isinstance(turn, dict) else 0))
    stages = [a['verts']] + [a['targets'][k] for k in sorted((k for k in a.get('targets', {}) if k.startswith('wrap_')),
                                                            key=lambda k: int(k.split('_')[1]))]
    if w <= 0 or len(stages) == 1:
        return a['verts']
    s = w * (len(stages) - 1)
    i = min(int(s), len(stages) - 2)
    f = s - i
    return [tuple(p[k] + f * (q[k] - p[k]) for k in range(3)) for p, q in zip(stages[i], stages[i + 1])]


def _vertex_normals(pos, tris):
    acc = [[0.0, 0.0, 0.0] for _ in pos]
    for t in tris:
        a, b, c = (pos[k] for k in t)
        u = [b[i] - a[i] for i in range(3)]
        v = [c[i] - a[i] for i in range(3)]
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        for k in t:
            for i in range(3):
                acc[k][i] += n[i]
    out = []
    for n in acc:
        ln = math.sqrt(sum(x * x for x in n)) or 1.0
        out.append([x / ln for x in n])
    return out


class _Nearest:
    def __init__(self, pts, cell=0.06):
        self.pts, self.cell, self.grid = pts, cell, {}
        for i, p in enumerate(pts):
            self.grid.setdefault(tuple(int(math.floor(x / cell)) for x in p), []).append(i)

    def __call__(self, q):
        c = tuple(int(math.floor(x / self.cell)) for x in q)
        for reach in (1, 2, 4, 8):
            best, bi = None, None
            for dx in range(-reach, reach + 1):
                for dy in range(-reach, reach + 1):
                    for dz in range(-reach, reach + 1):
                        for i in self.grid.get((c[0] + dx, c[1] + dy, c[2] + dz), ()):
                            d = math.dist(q, self.pts[i])
                            if best is None or d < best:
                                best, bi = d, i
            if bi is not None and best <= reach * self.cell:
                return bi, best
        return bi, best


def attachment_report(model, pose, posed, atts, sockets=None):
    """Where each rigid part lands in a pose: root drift from the body, clipping into it, reach to sockets.

    Clipping uses the posed body's outline seen from the parts' centre inside it (the outermost surface in
    each direction, as procedural_wings measures it), which suits a round body like Button's: a part's
    point clips when it lies more than CLIP_DEPTH inside that outline.
    """
    import procedural_wings
    skin = G.skin_matrices(model, _norm(pose))
    near = _Nearest(posed)
    out = {}
    for a in atts:
        C = a['centre']
        outline = procedural_wings.body_radius(posed, C)
        M = skin[a['joint']]
        pv = [G._apply(M, v) for v in part_shape(a, _norm(pose))]
        root = pv[a['root_vertex']] if a.get('root_vertex') is not None else G._apply(M, a['root'])
        _, gap = near(root)
        clip, deepest = 0, 0.0
        for p in pv:
            x, y, z = p[0] - C[0], p[1] - C[1], p[2] - C[2]
            r = math.sqrt(x * x + y * y + z * z) or 1e-9
            az, el = math.degrees(math.atan2(x, z)), math.degrees(math.asin(max(-1.0, min(1.0, y / r))))
            depth = outline(az, el) - r
            if depth > CLIP_DEPTH:
                clip += 1
            deepest = max(deepest, depth)
        rep = {'root_gap': round(gap, 4), 'clipping': clip, 'deepest': round(deepest, 4)}
        for k, s in (sockets or {}).items():
            sp = G._apply(skin[s['joint']], s['at'])
            rep[f'reach_{k}'] = round(min(math.dist(sp, p) for p in pv), 4)
        out[a['name']] = rep
    return out


def prop_report(model, pose, posed, props, atts, sockets):
    """Each held prop in a pose: how close it comes to its holders, and how deep things sink into each other."""
    import procedural_wings
    skin = G.skin_matrices(model, _norm(pose))
    near = _Nearest(posed)
    wings = {a['name']: [G._apply(skin[a['joint']], v) for v in part_shape(a, _norm(pose))] for a in (atts or [])}
    out = {}
    for name, prop in props.items():
        sock = sockets[prop['socket']]
        M = skin[sock['joint']]
        local, _ = prop_mesh(prop)
        pv = [G._apply(M, [sock['at'][k] + p[k] for k in range(3)]) for p in local]
        rep = {'touch_body': round(min(near(p)[1] for p in pv), 4)}
        C = prop.get('centre_for_clipping') or (atts[0]['centre'] if atts else None)
        if C:
            outline = procedural_wings.body_radius(posed, C)
            deep = 0
            for p in pv:
                x, y, z = p[0] - C[0], p[1] - C[1], p[2] - C[2]
                r = math.sqrt(x * x + y * y + z * z) or 1e-9
                az, el = math.degrees(math.atan2(x, z)), math.degrees(math.asin(max(-1.0, min(1.0, y / r))))
                if outline(az, el) - r > CLIP_DEPTH:
                    deep += 1
            rep['into_body'] = deep
        if prop['shape'] == 'ellipsoid':
            centre = G._apply(M, [sock['at'][k] + prop.get('offset', [0, 0, 0])[k] for k in range(3)])
            inv = [[M[c][r] for c in range(3)] for r in range(3)]  # rest bones are unrotated: M's 3x3 is a rotation (and scale)
            for wn, wv in wings.items():
                touch, inside = 1e9, 0
                for p in wv:
                    d = [p[k] - centre[k] for k in range(3)]
                    q = [sum(inv[i][k] * d[k] for k in range(3)) for i in range(3)]
                    e = math.sqrt(sum((q[k] / prop['radii'][k]) ** 2 for k in range(3)))
                    gap = (e - 1) * min(prop['radii'])
                    touch = min(touch, max(gap, 0.0))
                    if gap < -CLIP_DEPTH:
                        inside += 1
                rep[f'touch_{wn}'] = round(touch, 4)
                rep[f'{wn}_into_prop'] = inside
        out[name] = rep
    return out


def check_pose(model, pose, leak=False, atts=None, sockets=None, props=None, holds=(), spec_sockets=None):
    r = G.deform(model, _norm(pose))
    fails = []
    if r['stretched'] > TEAR_MAX:
        fails.append(f'{r["stretched"]} edges torn (max {TEAR_MAX})')
    if r['crushed'] > CRUSH_MAX:
        fails.append(f'{r["crushed"]} triangles crushed (max {CRUSH_MAX})')
    if leak and r['leaked'] > LEAK_MAX:
        fails.append(f'{r["leaked"]} vertices dragged outside the turned bones (max {LEAK_MAX})')
    out = {'stretched': r['stretched'], 'crushed': r['crushed'], 'leaked': r['leaked'] if leak else None,
           'pass': not fails, 'fails': fails}
    if atts:
        rep = attachment_report(model, pose, r['posed'], atts, sockets)
        af = [f'{n}: root {v["root_gap"]:.3f} from the body (max {ROOT_MAX})' for n, v in rep.items() if v['root_gap'] > ROOT_MAX]
        af += [f'{n}: {v["clipping"]} points deeper than {CLIP_DEPTH} inside the body (max {CLIP_MAX})' for n, v in rep.items() if v['clipping'] > CLIP_MAX]
        out.update(attachments=rep, attach_pass=not af, attach_fails=af)
    held = {k: props[k] for k in holds if props and k in props}
    if held:
        rep = prop_report(model, pose, r['posed'], held, atts, spec_sockets)
        pf = []
        for k, v in rep.items():
            holders = ['body'] if props[k]['shape'] != 'ellipsoid' else [x for x in v if x.startswith('touch_wing')]
            for h in holders:
                gap = v['touch_body'] if h == 'body' else v[h]
                if gap > CONTACT_MAX:
                    pf.append(f'{k}: {gap:.3f} from {h.replace("touch_", "")} (max {CONTACT_MAX})')
            for x, n in v.items():
                if (x == 'into_body' or x.endswith('_into_prop')) and n > CLIP_MAX:
                    pf.append(f'{k}: {n} points of {x.replace("_into_prop", " inside it").replace("into_body", "it inside the body")} deeper than {CLIP_DEPTH} (max {CLIP_MAX})')
        out.update(props=rep, props_pass=not pf, props_fails=pf)
    return out


def validate(model, spec, attach_dir=None):
    """Every motion, every transition step, joint ownership and sockets, as manifest checks plus detail.

    With attach_dir holding a spec's built procedural parts (wings.glb), every pose and transition step also
    checks that each part stays attached and clear of the body, and measures its reach to the sockets.
    """
    checks, detail = [], {'motions': {}, 'transitions': {}}
    atts = load_attachments(spec, attach_dir)
    socks_for_parts = spec.get('sockets') if atts else None
    art = spec.get('articulation')
    names = G.Glb(model).json['nodes']
    bones = {nd.get('name') for nd in names}
    if art:
        joints = expand_joints(art)
        missing = [j['name'] for j in joints if j['name'] not in bones]
        checks.append(G._check('every articulation joint exists in the model', not missing, missing or None))
        own = G.dominant(model) if not missing else {}
        thin = {j['name']: own.get(j['name'], 0) for j in joints[1:] if j['skin'] and own.get(j['name'], 0) < OWN_MIN}
        extra = {j['name']: own.get(j['name'], 0) for j in joints if not j['skin'] and own.get(j['name'], 0)}
        checks.append(G._check(f'every skinned joint leads at least {OWN_MIN} vertices', not thin, thin or None))
        checks.append(G._check('attach-only joints own no skin', not extra, extra or None))
        detail['ownership'] = own
    used = {b for m in spec.get('motions', []) for b in m['pose']}
    unknown = sorted(used - bones)
    checks.append(G._check('every bone a motion turns exists in the model', not unknown, unknown or None))
    if unknown:
        return checks, detail
    props = spec.get('props') or {}
    if atts:
        detail['rest'] = check_pose(model, {}, False, atts, socks_for_parts)
    for m in spec.get('motions', []):
        detail['motions'][m['name']] = check_pose(model, m['pose'], m.get('leak', False), atts, socks_for_parts,
                                                  props, m.get('holds', ()), spec.get('sockets'))
    bad = {k: v['fails'] for k, v in detail['motions'].items() if not v['pass']}
    if spec.get('motions'):
        checks.append(G._check(f'all {len(spec["motions"])} motions keep the skin whole', not bad, bad or None))
    for tr in spec.get('transitions', []):
        a, b, n = _pose_of(spec, tr['from']), _pose_of(spec, tr['to']), tr.get('steps', 4)
        held = _held(spec, tr['to']) if props else []
        steps = [check_pose(model, blend(a, b, k / n), False, atts, socks_for_parts,
                            props, held if k == n else (), spec.get('sockets')) for k in range(1, n + 1)]
        detail['transitions'][f'{tr["from"]} -> {tr["to"]}'] = steps
    tbad = {k: [f'step {i + 1}/{len(v)}: ' + '; '.join(s['fails']) for i, s in enumerate(v) if not s['pass']]
            for k, v in detail['transitions'].items()}
    tbad = {k: v for k, v in tbad.items() if v}
    if spec.get('transitions'):
        checks.append(G._check(f'all {len(spec["transitions"])} transitions stay whole at every step', not tbad, tbad or None))
    if atts:
        poses = [('rest', detail['rest'])] + list(detail['motions'].items()) + \
            [(f'{k} step {i + 1}/{len(v)}', s) for k, v in detail['transitions'].items() for i, s in enumerate(v)]
        drift = {k: [f for f in s['attach_fails'] if 'root' in f] for k, s in poses}
        drift = {k: v for k, v in drift.items() if v}
        clip = {k: [f for f in s['attach_fails'] if 'deeper' in f] for k, s in poses}
        clip = {k: v for k, v in clip.items() if v}
        names = ', '.join(a['name'] for a in atts)
        checks.append(G._check(f'procedural parts ({names}) stay attached within {ROOT_MAX} in all {len(poses)} poses and steps',
                               not drift, drift or None))
        checks.append(G._check(f'procedural parts stay clear of the body (at most {CLIP_MAX} points deeper than {CLIP_DEPTH}) in all {len(poses)} poses and steps',
                               not clip, clip or None))
    if props:
        held_poses = [(k, s) for k, s in list(detail['motions'].items()) +
                      [(f'{t} step {i + 1}/{len(v)}', s) for t, v in detail['transitions'].items() for i, s in enumerate(v)]
                      if 'props' in s]
        pbad = {k: s['props_fails'] for k, s in held_poses if s['props_fails']}
        checks.append(G._check(f'held props ({", ".join(props)}) touch their holders within {CONTACT_MAX} and nothing sinks past {CLIP_DEPTH} '
                               f'in all {len(held_poses)} poses and steps that hold them', not pbad and held_poses, pbad or None))
    socks = spec.get('sockets', {})
    if socks:
        pos = G.Glb(model).mesh()[0]
        far = {}
        for k, s in socks.items():
            d = min(math.dist(s['at'], p) for p in pos)
            if s['joint'] not in bones or d > 0.2:
                far[k] = f'joint {s["joint"]}, {d:.3f} from the surface'
        checks.append(G._check('every socket sits on a real joint, within 0.2 of the surface', not far, far or None))
    return checks, detail


def posed_with_parts(model, pose, atts, out_glb, props=None, sockets=None):
    """One mesh of the posed body plus its posed rigid parts (and any held props), for pictures."""
    _, q, tris, _ = G.pose(model, _norm(pose))
    pos, all_tris = list(q), list(tris)
    skin = G.skin_matrices(model, _norm(pose)) if (atts or props) else {}
    for prop in (props or {}).values():
        sock = sockets[prop['socket']]
        local, t = prop_mesh(prop)
        o = len(pos)
        pos += [G._apply(skin[sock['joint']], [sock['at'][k] + p[k] for k in range(3)]) for p in local]
        all_tris += [(x + o, y + o, z + o) for x, y, z in t]
    for a in atts:
        o = len(pos)
        pos += [G._apply(skin[a['joint']], v) for v in part_shape(a, _norm(pose))]
        all_tris += [(x + o, y + o, z + o) for x, y, z in a['tris']]
    E.write_meshes(out_glb, [('posed', pos, all_tris)])
    return out_glb


def render_poses(model, spec, out_png, size=300, attach_dir=None, views=('front', 'side')):
    """Views of the model in each motion that asks to be drawn (all, by default), with any procedural parts."""
    import tempfile
    from PIL import Image, ImageDraw
    atts = load_attachments(spec, attach_dir)
    rows = [('rest', {}, ())] + [(m['name'], m['pose'], m.get('holds', ())) for m in spec.get('motions', []) if m.get('render', True)]
    props = spec.get('props') or {}
    tmp = tempfile.mkdtemp()
    sheet = Image.new('RGB', (size * 3, size * ((len(rows) + 1) // 2)), (255, 255, 255))
    for k, (title, pose, holds) in enumerate(rows):
        p = os.path.join(tmp, 'p.glb')
        held = {h: props[h] for h in holds if h in props}
        if atts or held:
            posed_with_parts(model, pose, atts, p, held, spec.get('sockets'))
        else:
            _, q, _, _ = G.pose(model, _norm(pose))
            g = E.Edit(model)
            g.write(g.attr('POSITION'), [list(x) for x in q])
            g.save(p)
        cell = Image.new('RGB', (int(size * 1.5), size), (255, 255, 255))
        for i, v in enumerate(views):
            G.render(p, os.path.join(tmp, 'v.png'), v, size=size)
            im = Image.open(os.path.join(tmp, 'v.png')).convert('RGB').resize((int(size * 0.75), int(size * 0.75)))
            cell.paste(im, (int(size * 0.75) * i, int(size * 0.2)))
        d = ImageDraw.Draw(cell)
        d.text((6, 6), title, fill=(30, 20, 30))
        sheet.paste(cell, ((k % 2) * int(size * 1.5), (k // 2) * size))
    sheet.quantize(96).save(out_png, optimize=True)
    return out_png


def sha(path):
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def spec_hash(spec):
    return hashlib.sha256(json.dumps(spec, sort_keys=True).encode()).hexdigest()
