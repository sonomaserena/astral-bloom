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


def check_pose(model, pose, leak=False):
    r = G.deform(model, _norm(pose))
    fails = []
    if r['stretched'] > TEAR_MAX:
        fails.append(f'{r["stretched"]} edges torn (max {TEAR_MAX})')
    if r['crushed'] > CRUSH_MAX:
        fails.append(f'{r["crushed"]} triangles crushed (max {CRUSH_MAX})')
    if leak and r['leaked'] > LEAK_MAX:
        fails.append(f'{r["leaked"]} vertices dragged outside the turned bones (max {LEAK_MAX})')
    return {'stretched': r['stretched'], 'crushed': r['crushed'], 'leaked': r['leaked'] if leak else None,
            'pass': not fails, 'fails': fails}


def validate(model, spec):
    """Every motion, every transition step, joint ownership and sockets, as manifest checks plus detail."""
    checks, detail = [], {'motions': {}, 'transitions': {}}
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
    for m in spec.get('motions', []):
        detail['motions'][m['name']] = check_pose(model, m['pose'], m.get('leak', False))
    bad = {k: v['fails'] for k, v in detail['motions'].items() if not v['pass']}
    if spec.get('motions'):
        checks.append(G._check(f'all {len(spec["motions"])} motions keep the skin whole', not bad, bad or None))
    for tr in spec.get('transitions', []):
        a, b, n = _pose_of(spec, tr['from']), _pose_of(spec, tr['to']), tr.get('steps', 4)
        steps = [check_pose(model, blend(a, b, k / n)) for k in range(1, n + 1)]
        detail['transitions'][f'{tr["from"]} -> {tr["to"]}'] = steps
    tbad = {k: [f'step {i + 1}/{len(v)}: ' + '; '.join(s['fails']) for i, s in enumerate(v) if not s['pass']]
            for k, v in detail['transitions'].items()}
    tbad = {k: v for k, v in tbad.items() if v}
    if spec.get('transitions'):
        checks.append(G._check(f'all {len(spec["transitions"])} transitions stay whole at every step', not tbad, tbad or None))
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


def render_poses(model, spec, out_png, size=300):
    """Front and side of the model in each motion that asks to be drawn (all, by default)."""
    import tempfile
    from PIL import Image, ImageDraw
    rows = [('rest', {})] + [(m['name'], m['pose']) for m in spec.get('motions', []) if m.get('render', True)]
    tmp = tempfile.mkdtemp()
    sheet = Image.new('RGB', (size * 3, size * ((len(rows) + 1) // 2)), (255, 255, 255))
    for k, (title, pose) in enumerate(rows):
        _, q, _, _ = G.pose(model, _norm(pose))
        g = E.Edit(model)
        g.write(g.attr('POSITION'), [list(p) for p in q])
        p = os.path.join(tmp, 'p.glb')
        g.save(p)
        cell = Image.new('RGB', (int(size * 1.5), size), (255, 255, 255))
        for i, v in enumerate(('front', 'side')):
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
