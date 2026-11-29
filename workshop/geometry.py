"""Read, check, measure and picture a rigged .glb without a browser or GPU.

Standard library only, except render(), which needs Pillow. That keeps every check runnable in
Claude Code, in ChatGPT's Python sandbox and in GitHub Actions alike.

All coordinates are the model's bind pose ("model space"), the same space the game's
SCULPT_FAMILY table in prototype/world/world.js uses: +Y up, the face looking toward +Z.
"""
import hashlib, json, math, struct

COMPONENT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class Glb:
    def __init__(self, path):
        with open(path, 'rb') as f:
            data = f.read()
        self.path, self.bytes, self.sha256 = path, len(data), hashlib.sha256(data).hexdigest()
        magic, version, _ = struct.unpack_from('<4sII', data, 0)
        if magic != b'glTF' or version != 2:
            raise ValueError('not a glTF 2.0 binary')
        n = struct.unpack_from('<I', data, 12)[0]
        self.json = json.loads(data[20:20 + n])
        self.bin = data[20 + n + 8:] if len(data) > 20 + n else b''

    def accessor(self, i):
        a = self.json['accessors'][i]
        fmt, width = COMPONENT[a['componentType']], WIDTH[a['type']]
        size = struct.calcsize('<' + fmt) * width
        if 'bufferView' in a:
            v = self.json['bufferViews'][a['bufferView']]
            stride = v.get('byteStride') or size
            base = v.get('byteOffset', 0) + a.get('byteOffset', 0)
            rows = [struct.unpack_from('<' + fmt * width, self.bin, base + k * stride) for k in range(a['count'])]
        else:
            rows = [(0,) * width for _ in range(a['count'])]
        sp = a.get('sparse')
        if sp:  # a sparse accessor (as the corrective morph targets use) overwrites a few rows
            iv, vv = self.json['bufferViews'][sp['indices']['bufferView']], self.json['bufferViews'][sp['values']['bufferView']]
            ifmt = COMPONENT[sp['indices']['componentType']]
            ib = iv.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)
            vb = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)
            isz = struct.calcsize('<' + ifmt)
            for k in range(sp['count']):
                idx = struct.unpack_from('<' + ifmt, self.bin, ib + k * isz)[0]
                rows[idx] = struct.unpack_from('<' + fmt * width, self.bin, vb + k * size)
        return rows

    def node_matrices(self):
        """World matrix of every node, as row-major 4x4 lists."""
        nodes, parent = self.json.get('nodes', []), {}
        for i, nd in enumerate(nodes):
            for c in nd.get('children', []):
                parent[c] = i
        local = [_local(nd) for nd in nodes]
        out = {}

        def world(i):
            if i not in out:
                out[i] = local[i] if i not in parent else _mul(world(parent[i]), local[i])
            return out[i]
        for i in range(len(nodes)):
            world(i)
        return out

    def mesh(self):
        """Model-space positions and triangle indices of the first mesh."""
        nodes = self.json.get('nodes', [])
        ni = next(i for i, nd in enumerate(nodes) if 'mesh' in nd)
        mat = self.node_matrices()[ni]
        prim = self.json['meshes'][nodes[ni]['mesh']]['primitives'][0]
        pos = [_apply(mat, p) for p in self.accessor(prim['attributes']['POSITION'])]
        idx = [k[0] for k in self.accessor(prim['indices'])] if 'indices' in prim else list(range(len(pos)))
        tris = [tuple(idx[k:k + 3]) for k in range(0, len(idx) - 2, 3)]
        return pos, tris, prim


def _local(nd):
    if 'matrix' in nd:
        m = nd['matrix']
        return [[m[c * 4 + r] for c in range(4)] for r in range(4)]
    tx, ty, tz = nd.get('translation', (0, 0, 0))
    x, y, z, w = nd.get('rotation', (0, 0, 0, 1))
    sx, sy, sz = nd.get('scale', (1, 1, 1))
    r = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
         [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
         [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    s = (sx, sy, sz)
    return [[r[i][0] * s[0], r[i][1] * s[1], r[i][2] * s[2], (tx, ty, tz)[i]] for i in range(3)] + [[0, 0, 0, 1]]


def _mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def _apply(m, p):
    return tuple(m[i][0] * p[0] + m[i][1] * p[1] + m[i][2] * p[2] + m[i][3] for i in range(3))


def inspect(path, limits=None):
    """Everything the game and the approval steps need to know about a model, plus pass/fail checks."""
    limits = dict({'tri_min': 8000, 'tri_max': 15000, 'bones_min': 20, 'bytes_max': 2_500_000}, **(limits or {}))
    g = Glb(path)
    pos, tris, prim = g.mesh()
    lo = [min(p[k] for p in pos) for k in range(3)]
    hi = [max(p[k] for p in pos) for k in range(3)]
    nodes = g.json.get('nodes', [])
    skins = g.json.get('skins', [])
    bones = [nodes[j].get('name', f'#{j}') for j in skins[0]['joints']] if skins else []
    rotated = [nodes[j].get('name') for j in (skins[0]['joints'] if skins else [])
               if any(abs(a - b) > 1e-6 for a, b in zip(nodes[j].get('rotation', (0, 0, 0, 1)), (0, 0, 0, 1)))]
    attrs = sorted(prim['attributes'])
    # Facing: the far +Z end of a sitting creature is its face, which sits higher than a tail tip.
    zs = sorted(pos, key=lambda p: p[2])
    front, back = zs[-40:], zs[:40]
    face_hint = 'probably +Z' if sum(p[1] for p in front) / 40 > sum(p[1] for p in back) / 40 else 'check: the +Z end sits lower than the -Z end'
    j = g.json
    info = {
        'file': {'path': path, 'sha256': g.sha256, 'bytes': g.bytes},
        'geometry': {'triangles': len(tris), 'vertices': len(pos), 'bounds_min': _r(lo), 'bounds_max': _r(hi),
                     'height': round(hi[1] - lo[1], 4), 'floor_y': round(lo[1], 4), 'facing': face_hint},
        'rig': {'skinned': bool(skins), 'bones': bones, 'bone_count': len(bones), 'rotated_rest_bones': rotated,
                'weights': 'JOINTS_0' in attrs and 'WEIGHTS_0' in attrs},
        'clean': {'materials': len(j.get('materials', [])), 'textures': len(j.get('textures', [])),
                  'images': len(j.get('images', [])), 'vertex_colours': 'COLOR_0' in attrs,
                  'animations': len(j.get('animations', [])), 'attributes': attrs},
    }
    c = info['geometry'], info['rig'], info['clean']
    info['checks'] = [
        _check('triangles within %d-%d' % (limits['tri_min'], limits['tri_max']), limits['tri_min'] <= c[0]['triangles'] <= limits['tri_max'], c[0]['triangles']),
        _check('rigged with skin weights', c[1]['skinned'] and c[1]['weights']),
        _check('at least %d bones' % limits['bones_min'], c[1]['bone_count'] >= limits['bones_min'], c[1]['bone_count']),
        _check('bones rest unrotated (the game animates from identity)', not c[1]['rotated_rest_bones'], c[1]['rotated_rest_bones'][:6]),
        _check('no textures or images (the game supplies all colour)', c[2]['textures'] == 0 and c[2]['images'] == 0),
        _check('no vertex colours', not c[2]['vertex_colours']),
        _check('file under %d bytes' % limits['bytes_max'], g.bytes <= limits['bytes_max'], g.bytes),
        _check('face appears to point +Z (confirm on the renders)', face_hint.startswith('probably'), face_hint, warn=True),
    ]
    info['ok'] = all(k['pass'] or k.get('warn') for k in info['checks'])
    return info


def _check(name, ok, detail=None, warn=False):
    out = {'check': name, 'pass': bool(ok)}
    if detail is not None:
        out['detail'] = detail
    if warn:
        out['warn'] = True
    return out


def _r(v):
    return [round(x, 4) for x in v]


VIEWS = {  # ray direction into the model, and which model axes map to (right, up) on screen
    'front': ((0, 0, -1), (0, 1), (1, 1)),   # from +Z: right = +X, up = +Y
    'back': ((0, 0, 1), (0, 1), (-1, 1)),    # from -Z: right = -X
    'side': ((-1, 0, 0), (2, 1), (-1, 1)),   # from +X: right = -Z
    'top': ((0, -1, 0), (0, 2), (1, 1)),     # from +Y: right = +X, up = +Z (the face is at the top)
}


def ray_point(view, a, b):
    """The model-space ray start for screen coordinates (a, b) of a view, from 10 units out."""
    d, (ia, ib), (sa, sb) = VIEWS[view]
    o = [0.0, 0.0, 0.0]
    o[ia], o[ib] = a * sa, b * sb
    k = [i for i in range(3) if d[i]][0]
    o[k] = -10.0 * d[k]
    return o, d


def surface(pos, tris, origin, direction):
    """Nearest hit of a ray on the mesh: point and face normal (Möller–Trumbore), or None."""
    best = None
    ox, oy, oz = origin
    dx, dy, dz = direction
    for t in tris:
        (ax, ay, az), (bx, by, bz), (cx, cy, cz) = pos[t[0]], pos[t[1]], pos[t[2]]
        e1x, e1y, e1z = bx - ax, by - ay, bz - az
        e2x, e2y, e2z = cx - ax, cy - ay, cz - az
        px, py, pz = dy * e2z - dz * e2y, dz * e2x - dx * e2z, dx * e2y - dy * e2x
        det = e1x * px + e1y * py + e1z * pz
        if abs(det) < 1e-12:
            continue
        inv = 1 / det
        sx, sy, sz = ox - ax, oy - ay, oz - az
        u = (sx * px + sy * py + sz * pz) * inv
        if u < 0 or u > 1:
            continue
        qx, qy, qz = sy * e1z - sz * e1y, sz * e1x - sx * e1z, sx * e1y - sy * e1x
        v = (dx * qx + dy * qy + dz * qz) * inv
        if v < 0 or u + v > 1:
            continue
        d = (e2x * qx + e2y * qy + e2z * qz) * inv
        if d > 1e-6 and (best is None or d < best[0]):
            n = (e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x)
            best = (d, n)
    if not best:
        return None
    d, n = best
    ln = math.sqrt(sum(x * x for x in n)) or 1
    return {'point': _r([origin[i] + direction[i] * d for i in range(3)]), 'normal': _r([x / ln for x in n])}


def _axis_rot(axis, angle):
    c, s = math.cos(angle), math.sin(angle)
    return {'x': [[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1]],
            'y': [[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1]],
            'z': [[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]}[axis]


def _turn_matrix(v):
    """One bone's turn: (axis, radians) as before, or {'x': r, 'y': r, 'z': r, 's': scale}.

    The dict form applies x, then y, then z (each local to the bone), then a uniform scale. The game
    must compose a bone's turn in the same order.
    """
    if not isinstance(v, dict):
        a, r = v
        return _axis_rot(a, r)
    m = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
    for a in 'xyz':
        if v.get(a):
            m = _mul(m, _axis_rot(a, v[a]))
    s = v.get('s', 1)
    if s != 1:
        m = _mul(m, [[s, 0, 0, 0], [0, s, 0, 0], [0, 0, s, 0], [0, 0, 0, 1]])
    return m


def skin_matrices(path, turns):
    """{joint name: posed world matrix x inverse bind matrix}: what carries a rigid part hung on that joint."""
    g = Glb(path)
    nodes, skin = g.json['nodes'], g.json['skins'][0]
    parent = {c: i for i, nd in enumerate(nodes) for c in nd.get('children', [])}
    names = {nd.get('name'): i for i, nd in enumerate(nodes)}
    turn = {names[n]: _turn_matrix(v) for n, v in turns.items()}
    posed = {}

    def world(i):
        if i not in posed:
            m = _local(nodes[i])
            if i in turn:
                m = _mul(m, turn[i])
            posed[i] = m if i not in parent else _mul(world(parent[i]), m)
        return posed[i]
    ibm = [[[f[c * 4 + r] for c in range(4)] for r in range(4)] for f in g.accessor(skin['inverseBindMatrices'])]
    return {nodes[j].get('name'): _mul(world(j), ibm[k]) for k, j in enumerate(skin['joints'])}


def corrective_weights(rules, turns):
    """{morph target name: weight} for a pose, from a model's corrective rules (mesh extras "correctives").

    rules = {"flexion": {joint: {"axis": "x", "full": -1.35}}, "sets": [{"name", "drive", "targets"}]}.
    A joint's flexion is its turn about the axis divided by "full", clamped to 0..1. A set's drive is
    ["min", a, b] (both joints bent together: the smaller flexion) or ["excess", a, b] (a bent beyond b).
    A set's weight w picks its stage pair: with N targets, w*N falls between target floor(w*N) and the next
    (target 0 is no change), blended linearly, as procedural_wings' wrap stages are.
    """
    flex = {}
    for j, f in rules.get('flexion', {}).items():
        v = turns.get(j, {})
        ang = v.get(f['axis'], 0) if isinstance(v, dict) else (v[1] if v and v[0] == f['axis'] else 0)
        flex[j] = max(0.0, min(1.0, ang / f['full']))
    out = {}
    for st in rules.get('sets', []):
        kind, a, b = st['drive']
        w = min(flex.get(a, 0), flex.get(b, 0)) if kind == 'min' else max(0.0, flex.get(a, 0) - min(flex.get(a, 0), flex.get(b, 0)))
        n = len(st['targets'])
        if w <= 0 or not n:
            continue
        x = w * n
        i = min(int(x), n - 1) if x < n else n - 1
        frac = x - i if x < n else 1.0
        if x >= n:
            out[st['targets'][-1]] = 1.0
            continue
        if i > 0:
            out[st['targets'][i - 1]] = out.get(st['targets'][i - 1], 0) + (1 - frac)
        out[st['targets'][i]] = out.get(st['targets'][i], 0) + frac
    return out


def pose(path, turns):
    """Model-space positions after linear-blend skinning with some joints turned.

    turns: {bone name: (axis 'x'|'y'|'z', radians) or {'x', 'y', 'z', 's'}}, each a local rotation (and
    optional scale) on top of the rest pose, the way the game turns bones. Returns (rest positions,
    posed positions, triangles, the Glb).
    """
    g = Glb(path)
    pos, tris, prim = g.mesh()
    src = pos
    mesh_json = next(g.json['meshes'][nd['mesh']] for nd in g.json['nodes'] if 'mesh' in nd)
    rules = mesh_json.get('extras', {}).get('correctives')
    if rules and prim.get('targets'):
        weights = corrective_weights(rules, turns)
        if weights:
            names_t = mesh_json['extras'].get('targetNames', [])
            src = [list(p) for p in pos]
            for tname, wgt in weights.items():
                delta = g.accessor(prim['targets'][names_t.index(tname)]['POSITION'])
                for p, d in zip(src, delta):
                    for k in range(3):
                        p[k] += wgt * d[k]
    nodes, skin = g.json['nodes'], g.json['skins'][0]
    joints = skin['joints']
    parent = {c: i for i, nd in enumerate(nodes) for c in nd.get('children', [])}
    names = {nd.get('name'): i for i, nd in enumerate(nodes)}
    turn = {names[n]: _turn_matrix(v) for n, v in turns.items()}
    posed = {}

    def world(i):
        if i not in posed:
            m = _local(nodes[i])
            if i in turn:
                m = _mul(m, turn[i])
            posed[i] = m if i not in parent else _mul(world(parent[i]), m)
        return posed[i]
    ibm = [[[f[c * 4 + r] for c in range(4)] for r in range(4)] for f in g.accessor(skin['inverseBindMatrices'])]
    skinm = [_mul(world(j), ibm[k]) for k, j in enumerate(joints)]
    J, W = g.accessor(prim['attributes']['JOINTS_0']), g.accessor(prim['attributes']['WEIGHTS_0'])
    out = []
    for p, js, ws in zip(src, J, W):
        q = [0.0, 0.0, 0.0]
        for j, w in zip(js, ws):
            if w:
                t = _apply(skinm[j], p)
                q = [q[k] + w * t[k] for k in range(3)]
        out.append(tuple(q))
    return pos, out, tris, g


def leak(path, bone, axis='z', angle=0.25, threshold=0.02):
    """Vertices outside a bone's own region that move more than threshold when only that bone turns.

    A bone's own region is the vertices whose largest skin weight belongs to it or to one of its
    descendants. Turning an ear or tip should move the ear, not the skull: a big count means the bone
    would drag the head with it.
    """
    pos, moved, _, g = pose(path, {bone: (axis, angle)})
    nodes, joints = g.json['nodes'], g.json['skins'][0]['joints']
    b = next(i for i, nd in enumerate(nodes) if nd.get('name') == bone)
    sub, todo = set(), [b]
    while todo:
        i = todo.pop()
        sub.add(i)
        todo += nodes[i].get('children', [])
    own = {k for k, j in enumerate(joints) if j in sub}
    prim = g.mesh()[2]
    J, W = g.accessor(prim['attributes']['JOINTS_0']), g.accessor(prim['attributes']['WEIGHTS_0'])
    count = 0
    for p, q, js, ws in zip(pos, moved, J, W):
        if js[max(range(4), key=lambda k: ws[k])] not in own and math.dist(p, q) > threshold:
            count += 1
    return count


def stretch(path, turns, factor=2.0):
    """Triangle edges that stretch past factor times their rest length in a pose: where the skin would tear."""
    pos, moved, tris, _ = pose(path, turns)
    seen, over = set(), 0
    for t in tris:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if (b, a) in seen:
                continue
            seen.add((a, b))
            r = math.dist(pos[a], pos[b])
            if r > 1e-5 and math.dist(moved[a], moved[b]) > factor * r:
                over += 1
    return over


def deform(path, turns, factor=2.0, crush=0.1, leak_threshold=0.02):
    """How a pose treats the skin, from one skinning pass.

    stretched: triangle edges longer than factor x their rest length (the skin would tear).
    crushed:   triangles whose area falls below crush x their rest area (the skin folds into itself).
    leaked:    vertices owned by no turned bone (nor any of their descendants) that still move more than
               leak_threshold: a small bone such as a tuft dragging the head with it.
    """
    pos, moved, tris, g = pose(path, turns)
    seen, stretched = set(), 0
    for t in tris:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if (b, a) in seen:
                continue
            seen.add((a, b))
            r = math.dist(pos[a], pos[b])
            if r > 1e-5 and math.dist(moved[a], moved[b]) > factor * r:
                stretched += 1

    def area(p, t):
        a, b, c = p[t[0]], p[t[1]], p[t[2]]
        u = [b[i] - a[i] for i in range(3)]
        v = [c[i] - a[i] for i in range(3)]
        return math.sqrt((u[1] * v[2] - u[2] * v[1]) ** 2 + (u[2] * v[0] - u[0] * v[2]) ** 2 + (u[0] * v[1] - u[1] * v[0]) ** 2)
    crushed = 0
    for t in tris:
        r = area(pos, t)
        if r > 1e-9 and area(moved, t) < crush * r:
            crushed += 1
    nodes, joints = g.json['nodes'], g.json['skins'][0]['joints']
    names = {nd.get('name'): i for i, nd in enumerate(nodes)}
    sub, todo = set(), [names[n] for n in turns]
    while todo:
        i = todo.pop()
        sub.add(i)
        todo += nodes[i].get('children', [])
    own = {k for k, j in enumerate(joints) if j in sub}
    prim = g.mesh()[2]
    J, W = g.accessor(prim['attributes']['JOINTS_0']), g.accessor(prim['attributes']['WEIGHTS_0'])
    leaked = sum(1 for p, q, js, ws in zip(pos, moved, J, W)
                 if js[max(range(4), key=lambda k: ws[k])] not in own and math.dist(p, q) > leak_threshold)
    return {'stretched': stretched, 'crushed': crushed, 'leaked': leaked, 'posed': moved}


def dominant(path):
    """{bone name: vertices whose largest skin weight is that bone itself} (not counting descendants)."""
    g = Glb(path)
    prim = g.mesh()[2]
    nodes, joints = g.json['nodes'], g.json['skins'][0]['joints']
    J, W = g.accessor(prim['attributes']['JOINTS_0']), g.accessor(prim['attributes']['WEIGHTS_0'])
    out = {nodes[j].get('name'): 0 for j in joints}
    for js, ws in zip(J, W):
        out[nodes[joints[js[max(range(4), key=lambda k: ws[k])]]].get('name')] += 1
    return out


def owned(path):
    """{bone name: vertices whose largest skin weight belongs to that bone or one of its descendants}."""
    g = Glb(path)
    prim = g.mesh()[2]
    nodes, joints = g.json['nodes'], g.json['skins'][0]['joints']
    J, W = g.accessor(prim['attributes']['JOINTS_0']), g.accessor(prim['attributes']['WEIGHTS_0'])
    direct = [0] * len(joints)
    for js, ws in zip(J, W):
        direct[js[max(range(4), key=lambda k: ws[k])]] += 1
    slot = {j: k for k, j in enumerate(joints)}

    def total(i):
        return (direct[slot[i]] if i in slot else 0) + sum(total(c) for c in nodes[i].get('children', []))
    return {nodes[j].get('name'): total(j) for j in joints}


def measure(path, landmarks):
    """landmarks: {name: {'view': 'front'|'top'|..., 'at': [a, b], 'mirror': bool}} -> measured points."""
    pos, tris, _ = Glb(path).mesh()
    out = {}
    for name, spec in landmarks.items():
        a, b = spec['at']
        sides = [('', a)] if not spec.get('mirror') else [('.L', a), ('.R', -a)]
        for suffix, x in sides:
            o, d = ray_point(spec['view'], x, b)
            hit = surface(pos, tris, o, d)
            out[name + suffix] = {'view': spec['view'], 'at': [x, b], 'hit': hit}
    return out


def render(path, out_png, view='front', size=640, title=None, marks=None):
    """A grey, gridded orthographic picture for shape review. Grid every 0.1 model units."""
    from PIL import Image, ImageDraw
    pos, tris, _ = Glb(path).mesh()
    d, (ia, ib), (sa, sb) = VIEWS[view]
    k = [i for i in range(3) if d[i]][0]
    # A model centred on the origin (the hatchlings, Button) is drawn around the origin, exactly as before.
    # One standing on y = 0 (the humanoids) is drawn around its own middle, so it fills the frame; the grid
    # and labels still read true model coordinates.
    us, vs = [p[ia] * sa for p in pos], [p[ib] * sb for p in pos]
    cu, cv = (min(us) + max(us)) / 2, (min(vs) + max(vs)) / 2
    reach = max(max(abs(u) for u in us), max(abs(v) for v in vs))
    if max(abs(cu), abs(cv)) <= 0.1 * reach:
        cu = cv = 0.0
    span = max(max(abs(u - cu) for u in us), max(abs(v - cv) for v in vs)) * 1.12
    sc, ss = size / (2 * span), 2
    S = size * ss
    to = lambda p: (((p[ia] * sa - cu) * sc + size / 2) * ss, (size / 2 - (p[ib] * sb - cv) * sc) * ss)
    lx, ly, lz = -d[0] * 0.75 + 0.3, -d[1] * 0.75 + 0.55, -d[2] * 0.75  # a headlight from the viewer, a little above and right
    ln0 = math.sqrt(lx * lx + ly * ly + lz * lz)
    light = (lx / ln0, ly / ln0, lz / ln0)
    faces = []
    for t in tris:
        a, b, c = pos[t[0]], pos[t[1]], pos[t[2]]
        n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
             (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
             (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]
        ln = math.sqrt(sum(x * x for x in n)) or 1
        n = [x / ln for x in n]
        if n[k] * -d[k] < 0:  # facing away from the viewer
            continue
        depth = -d[k] * (a[k] + b[k] + c[k])
        shade = 0.45 + 0.55 * max(0.0, sum(n[i] * light[i] for i in range(3)))
        faces.append((depth, [to(a), to(b), to(c)], int(70 + 150 * shade)))
    img = Image.new('RGB', (S, S), (236, 230, 220))
    dr = ImageDraw.Draw(img)
    step = 0.1
    gx = math.ceil((cu - span) / step) * step
    gy = math.ceil((cv - span) / step) * step
    while gx <= cu + span + 1e-9 or gy <= cv + span + 1e-9:
        if gx <= cu + span + 1e-9:
            x = ((gx - cu) * sc + size / 2) * ss
            dr.line([(x, 0), (x, S)], fill=(205, 120, 120) if abs(gx) < 1e-9 else (214, 206, 196), width=1 if abs(gx) > 1e-9 else 2)
        if gy <= cv + span + 1e-9:
            y = (size / 2 - (gy - cv) * sc) * ss
            dr.line([(0, y), (S, y)], fill=(205, 120, 120) if abs(gy) < 1e-9 else (214, 206, 196), width=1 if abs(gy) > 1e-9 else 2)
        gx += step
        gy += step
    for _, poly, v in sorted(faces, key=lambda f: f[0]):
        dr.polygon(poly, fill=(v, v, v - 6))
    for m in marks or []:
        x, y = ((m[0] - cu) * sc + size / 2) * ss, (size / 2 - (m[1] - cv) * sc) * ss
        dr.ellipse([x - 8, y - 8, x + 8, y + 8], outline=(200, 40, 90), width=4)
    img = img.resize((size, size), Image.LANCZOS)
    dr = ImageDraw.Draw(img)
    axes = {'front': 'right = +X, up = +Y', 'back': 'right = -X, up = +Y', 'side': 'right = -Z, up = +Y', 'top': 'right = +X, up = +Z'}[view]
    gx = math.ceil((cu - span) / 0.2) * 0.2
    gy = math.ceil((cv - span) / 0.2) * 0.2
    while gx <= cu + span + 1e-9 or gy <= cv + span + 1e-9:
        if gx <= cu + span + 1e-9:
            dr.text(((gx - cu) * sc + size / 2 + 2, size - 14), f'{gx:+.1f}', fill=(120, 100, 90))
        if gy <= cv + span + 1e-9:
            dr.text((2, size / 2 - (gy - cv) * sc + 1), f'{gy:+.1f}', fill=(120, 100, 90))
        gx += 0.2
        gy += 0.2
    dr.text((8, 6), f"{title or ''} {view} ({axes}; grid 0.1 model units)".strip(), fill=(70, 50, 60))
    img.quantize(96).save(out_png, optimize=True)  # small enough to commit
    return out_png
