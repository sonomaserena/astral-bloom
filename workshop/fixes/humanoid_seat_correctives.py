#!/usr/bin/env python3
"""Add seated corrective shapes to a normalised humanoid, as glTF morph targets, in place.

At a seat, the front of a garment that covers the thighs has to fold, and linear blend skinning can't fold
felt: the hem tears away from the belly or the thighs push through it, whatever the weights. The standard
remedy is a corrective shape. Pose the model, let the torn and crushed felt relax back toward its natural
edge lengths while everything else holds still, and store the difference in rest space as a morph target,
so it applies before skinning, as glTF morph targets do.

Three sets, each of STAGES targets solved at evenly spaced points along its movement:

  seat_1 ... seat_N        both hips and knees bending together into the full seat (hips -1.35, knees +1.35);
                           weight = the smaller of the two hips' flexion
  strideL_1 ... strideL_N  the left hip bending forward alone (to -1.35), knee straight;
                           weight = how far the left hip is bent beyond the right
  strideR_1 ... strideR_N  the same for the right hip

A hip's flexion is its x turn divided by -1.35, clamped to 0..1 (backward swings give 0). A set's weight
w blends its stage pair: w*N falls between target floor(w*N) and the next (target 0 is no change). The rules
are written into the mesh's extras ("correctives"), and geometry.corrective_weights reads them. The game must
compute the same weights each frame and set the morph weights before skinning.

Unchanged: every vertex, triangle, UV, weight, bone and inverse bind matrix. At rest every weight is 0, so
the rest pose is exactly the model's own.

python3 workshop/fixes/humanoid_seat_correctives.py IN.glb OUT.glb     (normally through apply.py)
"""
import collections, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import geometry as G  # noqa: E402
import glbedit as E  # noqa: E402

FULL = 1.35       # radians: the full seat at the hips (and knees), as the character tests use
STAGES = 4
RINGS = (3, 4, 6, 8, 10)  # how far around the torn felt the relaxing spreads: the smallest that settles the stage
ITERS = 600             # how long it relaxes
SETTLED = 10            # a stage is settled when its pose tears and crushes at most this many (the limit is 25)
MIN_OFFSET = 0.0005     # offsets smaller than this (0.5 mm on a 1.7-unit figure) are not stored

RULES = {
    'flexion': {'LeftUpLeg': {'axis': 'x', 'full': -FULL}, 'RightUpLeg': {'axis': 'x', 'full': -FULL}},
    'sets': [
        {'name': 'seat', 'drive': ['min', 'LeftUpLeg', 'RightUpLeg'], 'targets': [f'seat_{k}' for k in range(1, STAGES + 1)]},
        {'name': 'strideL', 'drive': ['excess', 'LeftUpLeg', 'RightUpLeg'], 'targets': [f'strideL_{k}' for k in range(1, STAGES + 1)]},
        {'name': 'strideR', 'drive': ['excess', 'RightUpLeg', 'LeftUpLeg'], 'targets': [f'strideR_{k}' for k in range(1, STAGES + 1)]},
    ],
}


def stage_pose(name, f):
    a = FULL * f
    if name == 'seat':
        return {'LeftUpLeg': {'x': -a}, 'RightUpLeg': {'x': -a}, 'LeftLeg': {'x': a}, 'RightLeg': {'x': a}}
    return {('LeftUpLeg' if name == 'strideL' else 'RightUpLeg'): {'x': -a}}


def _inv3(m):
    a, b, c = m[0][:3]
    d, e, f = m[1][:3]
    g, h, i = m[2][:3]
    det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)
    return [[(e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det],
            [(f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det],
            [(d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det]]


def solve(model, turns, rings):
    """Rest-space position offsets that relax the torn and crushed felt of one pose."""
    g = G.Glb(model)
    pos, tris, prim = g.mesh()
    nodes, joints = g.json['nodes'], g.json['skins'][0]['joints']
    sk = G.skin_matrices(model, turns)
    Ms = [sk[nodes[j]['name']] for j in joints]
    J, W = g.accessor(prim['attributes']['JOINTS_0']), g.accessor(prim['attributes']['WEIGHTS_0'])
    M = []
    for js, ws in zip(J, W):
        m = [[0.0] * 4 for _ in range(3)]
        for j, w in zip(js, ws):
            if w:
                for r in range(3):
                    for c in range(4):
                        m[r][c] += w * Ms[j][r][c]
        M.append(m)
    posed = [[sum(M[i][r][c] * pos[i][c] for c in range(3)) + M[i][r][3] for r in range(3)] for i in range(len(pos))]
    wid, _ = E.weld(pos)
    rep = {}
    for i in range(len(pos)):
        rep.setdefault(wid[i], i)
    rest = {w: pos[i] for w, i in rep.items()}
    P = {w: list(posed[i]) for w, i in rep.items()}
    edges, nb = set(), collections.defaultdict(set)
    for t in tris:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if wid[a] != wid[b]:
                e = tuple(sorted((wid[a], wid[b])))
                edges.add(e)
                nb[e[0]].add(e[1])
                nb[e[1]].add(e[0])

    def area(p, t):
        u = [p[t[1]][k] - p[t[0]][k] for k in range(3)]
        v = [p[t[2]][k] - p[t[0]][k] for k in range(3)]
        return math.sqrt((u[1] * v[2] - u[2] * v[1]) ** 2 + (u[2] * v[0] - u[0] * v[2]) ** 2 + (u[0] * v[1] - u[1] * v[0]) ** 2)
    bad = {v for a, b in edges if math.dist(P[a], P[b]) > 2 * math.dist(rest[a], rest[b]) for v in (a, b)}
    for t in tris:
        tw = tuple(wid[k] for k in t)
        if len(set(tw)) == 3 and area(P, tw) < 0.1 * area(rest, tw):
            bad |= set(tw)
    zone = set(bad)
    for _ in range(rings):
        zone |= {u for v in zone for u in nb[v]}
    zedges = [(a, b, math.dist(rest[a], rest[b])) for a, b in edges if a in zone or b in zone]
    for _ in range(ITERS):
        for a, b, L0 in zedges:
            pa, pb = P[a], P[b]
            d = [pb[k] - pa[k] for k in range(3)]
            L = math.sqrt(sum(x * x for x in d)) or 1e-9
            c = (L - L0) / L * 0.5
            if a in zone and b in zone:
                for k in range(3):
                    pa[k] += c * d[k]
                    pb[k] -= c * d[k]
            elif a in zone:
                for k in range(3):
                    pa[k] += 2 * c * d[k]
            else:
                for k in range(3):
                    pb[k] -= 2 * c * d[k]
    delta = [[0.0, 0.0, 0.0] for _ in pos]
    for i in range(len(pos)):
        if wid[i] in zone:
            Mi = _inv3(M[i])
            dp = [P[wid[i]][k] - posed[i][k] for k in range(3)]
            delta[i] = [sum(Mi[r][c] * dp[c] for c in range(3)) for r in range(3)]
    torn = sum(1 for a, b in edges if math.dist(P[a], P[b]) > 2 * math.dist(rest[a], rest[b]))
    crushed = sum(1 for t in tris if len({wid[k] for k in t}) == 3 and area(P, tuple(wid[k] for k in t)) < 0.1 * area(rest, tuple(wid[k] for k in t)))
    return delta, len(bad), len(zone), torn, crushed


def main(src, dst):
    g = E.Edit(src)
    if g.prim.get('targets'):
        sys.exit('This model already has morph targets.')
    names, report = [], []
    for st in RULES['sets']:
        for k, tname in enumerate(st['targets'], 1):
            for rings in RINGS:
                delta, nbad, nzone, torn, crushed = solve(src, stage_pose(st['name'], k / STAGES), rings)
                if torn <= SETTLED and crushed <= SETTLED:
                    break
            delta = [d if max(abs(x) for x in d) >= MIN_OFFSET else [0.0, 0.0, 0.0] for d in delta]
            acc = g.append_sparse_accessor(delta, 5126, 'VEC3')  # only the relaxed vertices are stored
            g.prim.setdefault('targets', []).append({'POSITION': acc})
            names.append(tname)
            report.append(f'{tname}: {nbad} vertices torn or crushed, {nzone} relaxed over {rings} rings, then {torn} torn/{crushed} crushed')
    mesh = g.json['meshes'][g.json['nodes'][g.mesh_node]['mesh']]
    mesh['weights'] = [0.0] * len(names)
    mesh.setdefault('extras', {})['targetNames'] = names
    mesh['extras']['correctives'] = RULES
    g.save(dst)
    print('seated correctives: ' + '; '.join(report))


if __name__ == '__main__':
    main(*sys.argv[1:3])
