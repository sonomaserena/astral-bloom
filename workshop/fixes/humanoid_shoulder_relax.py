#!/usr/bin/env python3
"""TRIAL, NOT ADOPTED (Mrs. Birdsong CH-02-P, November 29, 2026): see workshop/reviews/CH-02-P-correction-pass.md.
It cleared the outward motions but made the inward gestures worse; the candidate model does not include it.

Relax the skin where a bulky upper garment meets the arms and the collar, in place.

For a sculpt with deep knit relief, hand-freeing (humanoid_free_hands.py) can leave a hard skin-weight step
where the upper sleeve rests against the torso, between the armpit cut and the shoulder, and at the collar.
Arm-only vertices sit beside body vertices carrying a little arm influence, so a raised arm or a turned head
stretches the edges between them far past twice their length, and the knit ridges there splay into spikes.

1. Find the problem from the model itself: pose it in the motions that tear (arm raise, wave, reach to the
   face, head turn) and collect the vertices of every torn edge above the garment hem.
2. Grow that set by RINGS rings over the welded surface (UV seams joined) to make the working region.
   Vertices carrying any corrective morph delta, and the head and hands, are never part of it, so the seat
   and stride shapes stay exact and the face and hands keep Meshy's weights.
3. Weights: inside the region, each vertex's weights become the average of its neighbours' (WEIGHT_ITERS
   Jacobi steps, everything outside the region held fixed), then keep the four largest and renormalise. The
   hard step becomes a gradient across the region.
4. Shape: Taubin smoothing (lambda/mu, so volume is kept) of the same region, fading at its rim, each move
   capped at MAX_MOVE, so the knit ridges soften while the sweater's volume and silhouette hold. Normals are rebuilt there.

Unchanged: triangles, UVs, joints and bones, inverse bind matrices, every morph target, and every vertex
outside the region.

python3 workshop/fixes/humanoid_shoulder_relax.py IN.glb OUT.glb [--character birdsong]
    --character adds that resident's own upper-body motions (from humanoid_check.py) to the probe poses.
"""
import math, os, struct, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import geometry as G  # noqa: E402
import glbedit as E  # noqa: E402

RINGS = 3
WEIGHT_ITERS = 40
SHAPE_ITERS = 12
LAMBDA, MU = 0.5, -0.53
MAX_MOVE = 0.015     # knit relief stands 1-2 cm proud; a larger pull would reshape structure, not relief
HEM_ABOVE = 0.08      # only above the hips joint by this much: the lap belongs to the seat correctives
PROBES = [
    {'LeftArm': ('z', 0.8), 'RightArm': ('z', -0.8)},
    {'LeftArm': ('x', -0.7), 'RightArm': ('x', -0.7)},
    {'LeftArm': ('z', 1.3), 'LeftForeArm': ('z', 0.6)},
    {'RightArm': ('z', -1.3), 'RightForeArm': ('z', -0.6)},
    {'LeftArm': ('x', -1.1), 'LeftForeArm': ('y', 1.2), 'RightArm': ('x', -1.1), 'RightForeArm': ('y', -1.2)},
    {'Head': ('y', 0.5)},
    {'Head': ('x', 0.3)},
]


def morph_vertices(g):
    out = set()
    for t in g.prim.get('targets', []):
        for i in t.values():
            a = g.json['accessors'][i]
            sp = a.get('sparse')
            if sp:
                v = g.json['bufferViews'][sp['indices']['bufferView']]
                out.update(struct.unpack_from('<%dI' % sp['count'], g.bin, v.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)))
            elif 'bufferView' in a:
                rows = g.read(i)
                out.update(k for k, r in enumerate(rows) if any(abs(x) > 1e-9 for x in r))
    return out


def main(src, dst, character=None):
    probes = list(PROBES)
    if character:  # the resident's own checked motions, so the relaxed joins are the ones her gestures use
        import humanoid_check as H
        probes += [{k: (tuple(v) if isinstance(v, (list, tuple)) else v) for k, v in m['pose'].items()}
                   for m in H.spec_for(character)['motions'] if not any('UpLeg' in b or b.endswith('Leg') for b in m['pose'])]
    g = E.Edit(src)
    J = g.json
    names = [J['nodes'][j]['name'] for j in J['skins'][0]['joints']]
    ibm = g.read(J['skins'][0]['inverseBindMatrices'])
    hips_y = -ibm[names.index('Hips')][13]
    pos = g.read(g.attr('POSITION'))
    jt = g.read(g.attr('JOINTS_0'))
    wt = g.read(g.attr('WEIGHTS_0'))
    _, _, tris, _ = G.pose(src, {})
    wid, _ = E.weld(pos)

    # welded adjacency
    nb = defaultdict(set)
    for t in tris:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            nb[wid[a]].add(wid[b]); nb[wid[b]].add(wid[a])
    members = defaultdict(list)
    for v, w in enumerate(wid):
        members[w].append(v)

    locked_bones = {n for n in names if n == 'Head' or n.startswith('head') or 'Hand' in n}
    def dominant(v):
        return names[int(jt[v][max(range(4), key=lambda k: wt[v][k])])]
    frozen = {wid[v] for v in morph_vertices(g)}
    frozen |= {wid[v] for v in range(len(pos)) if dominant(v) in locked_bones or pos[v][1] < hips_y + HEM_ABOVE}

    seeds = set()
    for turns in probes:
        p0, mv, _, _ = G.pose(src, turns)
        for t in tris:
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                r = math.dist(p0[a], p0[b])
                if r > 1e-5 and math.dist(mv[a], mv[b]) > 1.6 * r:   # catch the near-tears too
                    seeds.update((wid[a], wid[b]))
    seeds -= frozen
    region, ring = set(seeds), set(seeds)
    depth = {w: 0 for w in seeds}
    for d in range(1, RINGS + 1):
        ring = {n for w in ring for n in nb[w]} - region - frozen
        region |= ring
        for w in ring:
            depth[w] = d

    # weights: dense per-welded-vertex vectors, Jacobi diffusion inside the region
    nj = len(names)
    W = {}
    for w, vs in members.items():
        vec = [0.0] * nj
        for k in range(4):
            vec[int(jt[vs[0]][k])] += wt[vs[0]][k]
        W[w] = vec
    for _ in range(WEIGHT_ITERS):
        new = {}
        for w in region:
            ns = nb[w]
            acc = [0.0] * nj
            for n in ns:
                for j, x in enumerate(W[n]):
                    if x:
                        acc[j] += x
            new[w] = [x / len(ns) for x in acc]
        W.update(new)
    for w in region:
        top = sorted(range(nj), key=lambda j: -W[w][j])[:4]
        s = sum(W[w][j] for j in top) or 1.0
        for v in members[w]:
            jt[v] = [float(j) for j in top]
            wt[v] = [W[w][j] / s for j in top]

    # shape: Taubin smoothing, fading at the rim
    P = {w: list(pos[members[w][0]]) for w in members}
    fade = {w: 1.0 if depth[w] < RINGS else 0.5 for w in region}
    for _ in range(SHAPE_ITERS):
        for f in (LAMBDA, MU):
            upd = {}
            for w in region:
                ns = nb[w]
                c = [sum(P[n][i] for n in ns) / len(ns) for i in range(3)]
                upd[w] = [P[w][i] + f * fade[w] * (c[i] - P[w][i]) for i in range(3)]
            P.update(upd)
    moved = 0.0
    for w in region:
        o = pos[members[w][0]]
        d = math.dist(o, P[w])
        if d > MAX_MOVE:
            P[w] = [o[i] + (P[w][i] - o[i]) * MAX_MOVE / d for i in range(3)]
        for v in members[w]:
            moved = max(moved, math.dist(pos[v], P[w]))
            pos[v] = list(P[w])

    # normals for the region and its rim
    touch = region | {n for w in region for n in nb[w]}
    acc = defaultdict(lambda: [0.0, 0.0, 0.0])
    for t in tris:
        ws = [wid[i] for i in t]
        if not any(w in touch for w in ws):
            continue
        a, b, c = (pos[i] for i in t)
        u = [b[i] - a[i] for i in range(3)]; v = [c[i] - a[i] for i in range(3)]
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        for w in ws:
            for i in range(3):
                acc[w][i] += n[i]
    nrm = g.read(g.attr('NORMAL'))
    for w in touch:
        n = acc[w]; L = math.sqrt(sum(x * x for x in n)) or 1.0
        for v in members[w]:
            nrm[v] = [x / L for x in n]

    g.write(g.attr('POSITION'), pos)
    g.write(g.attr('NORMAL'), nrm)
    jacc = J['accessors'][g.attr('JOINTS_0')]
    if jacc['componentType'] in (5121, 5123):
        jt = [[int(x) for x in r] for r in jt]
    g.write(g.attr('JOINTS_0'), jt)
    g.write(g.attr('WEIGHTS_0'), wt)
    g.save(dst)
    nverts = sum(len(members[w]) for w in region)
    print(f'shoulder relax: {len(seeds)} seed points from {len(probes)} probe poses, region {len(region)} welded points '
          f'({nverts} vertices) after {RINGS} rings; {len(frozen)} frozen (morph, head, hands, below hem); '
          f'weights diffused {WEIGHT_ITERS} steps; shape smoothed {SHAPE_ITERS} Taubin steps, largest move {moved:.4f}')


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    ch = sys.argv[sys.argv.index('--character') + 1] if '--character' in sys.argv else None
    main(args[0], args[1], ch if ch not in args[:2] else None)
