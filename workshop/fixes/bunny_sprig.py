#!/usr/bin/env python3
"""Remove the unintended sprig (a thin leaf) from the bunny hatchling's back, in place.

Only vertex positions and normals inside the leaf change. Triangles, UVs, joints and skin weights are
untouched, so the rig behaves exactly as before. The leaf is found as the thin flap inside its box
(the mesh behind each vertex is under 0.06 units thick), grown three rings into its base, then each
leaf vertex is pressed onto the nearest untouched point of the back and the leaf is relaxed flat, held at
its rim by the untouched surface. Leaf normals are taken from the surrounding back.

python3 workshop/fixes/bunny_sprig.py IN.glb OUT.glb
"""
import math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import glbedit as E

BOX = ((0.0, 0.32), (-0.52, -0.28), (-0.6, -0.32))   # model-space x, y, z around the leaf, from the review renders
THIN, GROW, RELAX, K = 0.06, 3, 60, 8


def ray(o, d, tris, pos):
    best = None
    for t in tris:
        a, b, c = (pos[k] for k in t)
        e1 = [b[i] - a[i] for i in range(3)]
        e2 = [c[i] - a[i] for i in range(3)]
        h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]]
        det = sum(e1[i] * h[i] for i in range(3))
        if abs(det) < 1e-12:
            continue
        s = [o[i] - a[i] for i in range(3)]
        u = sum(s[i] * h[i] for i in range(3)) / det
        if u < 0 or u > 1:
            continue
        q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]]
        v = sum(d[i] * q[i] for i in range(3)) / det
        if v < 0 or u + v > 1:
            continue
        tt = sum(e2[i] * q[i] for i in range(3)) / det
        if tt > 1e-4 and (best is None or tt < best):
            best = tt
    return best


def main(src, dst):
    g = E.Edit(src)
    pos = [tuple(p) for p in g.read(g.attr('POSITION'))]
    idx = [r[0] for r in g.read(g.prim['indices'])]
    tris = [tuple(idx[k:k + 3]) for k in range(0, len(idx), 3)]
    wid, n = E.weld(pos)
    wpos = [None] * n
    for i, p in enumerate(pos):
        wpos[wid[i]] = p
    nrm = E.face_normals_by_weld(pos, tris, wid, n)
    adj = [set() for _ in range(n)]
    for t in tris:
        a, b, c = (wid[k] for k in t)
        adj[a] |= {b, c}; adj[b] |= {a, c}; adj[c] |= {a, b}
    inbox = lambda p, m=0.0: all(BOX[k][0] - m < p[k] < BOX[k][1] + m for k in range(3))
    near = [t for t in tris if any(inbox(pos[k], 0.15) for k in t)]
    leaf = set()
    for w in range(n):
        if inbox(wpos[w]):
            d = [-x for x in nrm[w]]
            th = ray([wpos[w][k] + d[k] * 1e-4 for k in range(3)], d, near, pos)
            if th is not None and th < THIN:
                leaf.add(w)
    for _ in range(GROW):
        leaf |= {m for w in leaf for m in adj[w] if inbox(wpos[m], 0.02)}
    # Press each leaf vertex onto the nearest untouched point of the back, then let the leaf relax as a
    # membrane held by the untouched surface around it, which irons the folded flap flat into the crease.
    ring = {m for w in leaf for m in adj[w]} - leaf
    pool = [w for w in range(n) if inbox(wpos[w], 0.12) and w not in leaf]
    new = list(wpos)
    for w in leaf:
        p = wpos[w]
        t = min((m for m in pool if m not in ring), key=lambda m: sum((wpos[m][k] - p[k]) ** 2 for k in range(3)))
        new[w] = wpos[t]
    for _ in range(RELAX):
        nxt = list(new)
        for w in leaf:
            avg = [sum(new[m][k] for m in adj[w]) / len(adj[w]) for k in range(3)]
            nxt[w] = tuple(0.3 * new[w][k] + 0.7 * avg[k] for k in range(3))
        new = nxt
    # Normals for the leaf and its rim come from the surrounding back, weighted by distance.
    normal_of = {}
    for w in leaf | ring:
        near_n = sorted((m for m in pool if m not in ring), key=lambda m: math.dist(wpos[m], new[w]))[:K]
        ws = [1.0 / (1e-4 + math.dist(wpos[m], new[w])) ** 2 for m in near_n]
        nv = [sum(wt * nrm[m][k] for wt, m in zip(ws, near_n)) for k in range(3)]
        ln = math.sqrt(sum(x * x for x in nv)) or 1.0
        normal_of[w] = [x / ln for x in nv]
    out_pos = [list(new[wid[i]]) for i in range(len(pos))]
    g.write(g.attr('POSITION'), out_pos)
    normals = g.read(g.attr('NORMAL'))
    for i in range(len(pos)):
        if wid[i] in normal_of:
            normals[i] = list(normal_of[wid[i]])
    g.write(g.attr('NORMAL'), normals)
    g.save(dst)
    moved = max(math.dist(wpos[w], new[w]) for w in leaf)
    print(f'sprig: {len(leaf)} welded vertices pressed into the back (largest move {moved:.3f}); '
          f'{len(normal_of)} normals set from the surrounding back; triangles, UVs and skin weights unchanged.')


if __name__ == '__main__':
    main(*sys.argv[1:3])
