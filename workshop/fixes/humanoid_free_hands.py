#!/usr/bin/env python3
"""Free a normalised Meshy humanoid's arms from its clothing below the armpit, in place.

Meshy fuses arms that hang close to the body into the garment: the inner sleeve, the hand and the hip share
skin, so raising or reaching tears the felt however the weights are set (see REWEIGHT-TRIALS.md). This
cuts that shared skin and closes it, keeping the real join at the top of the shoulder.

1. Each vertex is classed by its nearest bone segment. The arm is Shoulder, Arm, ForeArm and Hand, but only
   within the sleeve's own radius of the arm bones: read from the model as the distance where the count of
   arm-nearest vertices falls below a third of its peak (about 0.14 for the Angler, 0.19 for Mrs. Birdsong's
   oversized knit). Beyond it a vertex belongs to the body even if an arm bone is nearer, so the cut
   follows the real sleeve rather than slicing into the garment.
2. Every triangle mixing arm and body vertices, on that side and below armpit height (the arm joint's
   height less ARMPIT), is removed. Below the armpit the arm is then its own piece of skin.
3. Each opening is closed with caps, a fan from a centre wound to match its neighbours. Where Meshy wrapped
   arm and body in one sheet, the cut leaves a slit whose rim runs down the arm and back up the body; one
   fan would rebuild a web between them. So each opening's rim is split where it passes between arm and
   body, and each side's stretch is closed by its own cap. Cap vertices take the average UV, normal,
   tangent and weights of their own rim.
4. Weights: the freed upper arm, forearm and hand below the armpit keep only arm-chain influences (vertices
   classed as the shoulder or collar keep Meshy's weights, so the head and neck still blend as before). Body vertices within BODY_RINGS
   rings of a cut keep none from the arm. Everything else keeps Meshy's weights.
5. Each forearm and hand eases outward by up to EASE units at the hand (none at the armpit), so the two cut
   faces don't sit on each other at rest. No other vertex moves.

Bone names, the skeleton and inverse bind matrices are untouched. Triangles are added (caps) and removed (the
cut), so the mesh topology changes; the rest silhouette changes only by the small ease.

python3 workshop/fixes/humanoid_free_hands.py IN.glb OUT.glb     (normally through apply.py)
"""
import collections, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import geometry as G  # noqa: E402
import glbedit as E  # noqa: E402
from humanoid_rest import compact  # noqa: E402

ARMPIT = 0.03   # the cut stops this far below the arm (shoulder) joint's height
EASE = 0.015    # the hand eases this far outward from the body; the forearm proportionally less
BODY_RINGS = 2  # body vertices this many rings around a cut stop following the arm
SIDES = (('Left', 1), ('Right', -1))


def segments(g):
    nodes, joints = g.json['nodes'], g.json['skins'][0]['joints']
    W = g.node_matrices()
    P = {nodes[j]['name']: [W[j][r][3] for r in range(3)] for j in joints}
    out = []
    for j in joints:
        n = nodes[j]['name']
        if n in ('Head', 'head_end', 'headfront'):
            continue
        kids = [nodes[c]['name'] for c in nodes[j].get('children', []) if c in joints and nodes[c]['name'] not in ('head_end', 'headfront')]
        for c in kids:
            out.append((n, P[n], P[c]))
        if n.endswith('Hand'):
            f = P[n.replace('Hand', 'ForeArm')]
            out.append((n, P[n], [P[n][k] + 0.6 * (P[n][k] - f[k]) for k in range(3)]))
    out.append(('Head', P['neck'], P['head_end']))
    return out, P


def _dseg(p, a, b):
    ab = [b[k] - a[k] for k in range(3)]
    t = max(0.0, min(1.0, sum(ab[k] * (p[k] - a[k]) for k in range(3)) / (sum(x * x for x in ab) or 1e-12)))
    return math.dist(p, [a[k] + t * ab[k] for k in range(3)])


def sleeve_radius(pos, segs, P, side):
    arm = {side + x for x in ('Arm', 'ForeArm', 'Hand')}
    top = P[side + 'Arm'][1] - ARMPIT
    hist = collections.Counter()
    for p in pos:
        if p[1] >= top:
            continue
        best = min(segs, key=lambda s: _dseg(p, s[1], s[2]))
        if best[0] in arm:
            hist[round(_dseg(p, best[1], best[2]), 2)] += 1
    peak_at = max(hist, key=hist.get)
    for r in sorted(b for b in hist if b > peak_at):
        if hist[r] < hist[peak_at] / 3:
            return r
    return max(hist)


def classify(pos, segs, P):
    radius = {side: sleeve_radius(pos, segs, P, side) for side, _ in SIDES}
    out = []
    for p in pos:
        ranked = sorted(segs, key=lambda s: _dseg(p, s[1], s[2]))
        name = ranked[0][0]
        side = 'Left' if name.startswith('Left') else 'Right' if name.startswith('Right') else None
        if side and any(name == side + x for x in ('Arm', 'ForeArm', 'Hand')) and _dseg(p, ranked[0][1], ranked[0][2]) > radius[side]:
            name = next(s[0] for s in ranked if not any(s[0] == sd + x for sd, _ in SIDES for x in ('Arm', 'ForeArm', 'Hand')))
        out.append(name)
    return out


def main(src, dst):
    g0 = G.Glb(src)
    segs, P = segments(g0)
    g = E.Edit(src)
    prim = g.prim
    attrs = {k: g.read(v) for k, v in prim['attributes'].items()}
    pos = attrs['POSITION']
    idx = [k[0] for k in g.read(prim['indices'])]
    tris = [idx[k:k + 3] for k in range(0, len(idx), 3)]
    nodes, joints = g.json['nodes'], g.json['skins'][0]['joints']
    jname = [nodes[j]['name'] for j in joints]
    cls = classify(pos, segs, P)
    wid, nw = E.weld(pos)
    removed, caps_report = set(), {}
    arm_sets = {side: {side + x for x in ('Shoulder', 'Arm', 'ForeArm', 'Hand')} for side, _ in SIDES}
    for side, sx in SIDES:
        top = P[side + 'Arm'][1] - ARMPIT
        arm = arm_sets[side]
        cut = {i for i, t in enumerate(tris)
               if len({cls[k] in arm for k in t}) > 1 and min(sx * pos[k][0] for k in t) > -0.05 and min(pos[k][1] for k in t) < top}
        removed |= cut
        caps_report[side] = len(cut)
    keep = [t for i, t in enumerate(tris) if i not in removed]

    # --- boundary loops left by the cut, oriented as their kept triangles run
    def edges(t):
        return ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))
    count_all = collections.Counter(tuple(sorted((wid[a], wid[b]))) for t in tris for a, b in edges(t))
    count_keep = collections.Counter(tuple(sorted((wid[a], wid[b]))) for t in keep for a, b in edges(t))
    rim = {}  # welded a -> list of (welded b, original a, original b), the kept triangle's direction
    for t in keep:
        for a, b in edges(t):
            key = tuple(sorted((wid[a], wid[b])))
            if count_keep[key] == 1 and count_all[key] == 2:
                rim.setdefault(wid[a], []).append((wid[b], a, b))
    loops, used = [], set()
    for start in list(rim):
        for nb_, a0, b0 in rim[start]:
            if (start, nb_) in used:
                continue
            loop, cur, nxt, ca, cb = [], start, nb_, a0, b0
            while (cur, nxt) not in used:
                used.add((cur, nxt))
                loop.append((ca, cb))
                cands = [c for c in rim.get(nxt, []) if (nxt, c[0]) not in used]
                if not cands:
                    break
                cur, (nxt, ca, cb) = nxt, cands[0]
            if len(loop) >= 3:
                loops.append(loop)

    # --- weights: welded ids on the freed arms keep arm influences only; body near the cuts keeps none from the arms
    J, W = attrs['JOINTS_0'], attrs['WEIGHTS_0']
    nb = collections.defaultdict(set)
    for t in keep:
        a, b, c = (wid[k] for k in t)
        nb[a] |= {b, c}; nb[b] |= {a, c}; nb[c] |= {a, b}
    cut_verts = {wid[k] for i in removed for k in tris[i]}
    near_cut = set(cut_verts)
    for _ in range(BODY_RINGS):
        near_cut |= {u for v in near_cut for u in nb[v]}
    joint_index = {n: k for k, n in enumerate(jname)}

    def regroup(i, allowed):
        mix = {j: w for j, w in zip(J[i], W[i]) if w > 0 and jname[j] in allowed}
        if not mix:
            best = min((s for s in segs if s[0] in allowed), key=lambda s: _dseg(pos[i], s[1], s[2]))[0]
            mix = {joint_index[best]: 1.0}
        t = sum(mix.values())
        top = sorted(mix.items(), key=lambda kv: -kv[1])[:4]
        J[i] = [j for j, _ in top] + [0] * (4 - len(top))
        W[i] = [w / t for _, w in top] + [0.0] * (4 - len(top))
    all_arm = set().union(*arm_sets.values())
    freed = 0
    for side, sx in SIDES:
        top = P[side + 'Arm'][1] - ARMPIT
        for i, p in enumerate(pos):
            if cls[i] in arm_sets[side] and not cls[i].endswith('Shoulder') and p[1] < top:
                regroup(i, arm_sets[side])
                freed += 1
            elif cls[i] not in all_arm and wid[i] in near_cut and p[1] < top + 0.05:
                regroup(i, set(jname) - all_arm)

    # --- ease the freed forearms and hands outward, growing from 0 at the elbow's height above to EASE at the hand
    for side, sx in SIDES:
        top, hand = P[side + 'Arm'][1] - ARMPIT, P[side + 'Hand'][1]
        for i, p in enumerate(pos):
            if cls[i] in arm_sets[side] and not cls[i].endswith('Shoulder') and p[1] < top:
                f = max(0.0, min(1.0, (top - p[1]) / max(1e-6, top - hand)))
                p[0] += sx * EASE * f

    # --- caps
    new_tris = [list(t) for t in keep]
    extra = {k: [] for k in attrs}
    n0 = len(pos)
    all_arm_cls = set().union(*arm_sets.values())
    pieces = []
    for loop in loops:
        kinds = ['arm' if cls[a] in all_arm_cls else 'body' for a, _ in loop]
        if len(set(kinds)) == 1:
            pieces.append(loop)
            continue
        start = next(i for i in range(len(loop)) if kinds[i] != kinds[i - 1])
        order = loop[start:] + loop[:start]
        okinds = kinds[start:] + kinds[:start]
        runs, cur = [], [order[0]]
        for e, k, kprev in zip(order[1:], okinds[1:], okinds[:-1]):
            if k == kprev:
                cur.append(e)
            else:
                runs.append(cur)
                cur = [e]
        runs.append(cur)
        merged = []
        for r in runs:  # a stray vertex or two of the other kind joins its neighbour's stretch
            if merged and len(r) < 3:
                merged[-1] += r
            else:
                merged.append(r)
        if len(merged) > 1 and len(merged[0]) < 3:
            merged[1] = merged[0] + merged[1]
            merged = merged[1:]
        for r in merged:
            if len(r) >= 2:
                pieces.append(r + [(r[-1][1], r[0][0])])  # close the stretch straight across
    for loop in pieces:
        ring = [a for a, _ in loop]
        c = [sum(pos[k][i] for k in ring) / len(ring) for i in range(3)]
        vid = n0 + len(extra['POSITION'])
        for k, rows in attrs.items():
            if k == 'POSITION':
                extra[k].append(c)
            elif k in ('JOINTS_0', 'WEIGHTS_0'):
                continue
            else:
                avg = [sum(rows[r][i] for r in ring) / len(ring) for i in range(len(rows[0]))]
                if k == 'NORMAL':
                    ln = math.sqrt(sum(x * x for x in avg)) or 1.0
                    avg = [x / ln for x in avg]
                if k == 'TANGENT':
                    ln = math.sqrt(sum(x * x for x in avg[:3])) or 1.0
                    avg = [x / ln for x in avg[:3]] + [1.0 if avg[3] >= 0 else -1.0]
                extra[k].append(avg)
        mix = collections.Counter()
        for r in ring:
            for j, w in zip(J[r], W[r]):
                mix[j] += w / len(ring)
        top = mix.most_common(4)
        t = sum(w for _, w in top)
        extra['JOINTS_0'].append([j for j, _ in top] + [0] * (4 - len(top)))
        extra['WEIGHTS_0'].append([w / t for _, w in top] + [0.0] * (4 - len(top)))
        for a, b in loop:
            new_tris.append([b, a, vid])
    for k in attrs:
        if k == 'POSITION':
            attrs[k] = pos + extra[k]
        else:
            attrs[k] = attrs[k] + extra[k]
    attrs['JOINTS_0'] = J + extra['JOINTS_0']
    attrs['WEIGHTS_0'] = W + extra['WEIGHTS_0']
    old = prim['attributes']
    for k, rows in attrs.items():
        a = g.json['accessors'][old[k]]
        prim['attributes'][k] = g.append_accessor(rows, a['componentType'], a['type'])
        if k == 'POSITION':
            g.json['accessors'][prim['attributes'][k]]['min'] = [min(r[i] for r in rows) for i in range(3)]
            g.json['accessors'][prim['attributes'][k]]['max'] = [max(r[i] for r in rows) for i in range(3)]
    prim['indices'] = g.append_accessor([[k] for t in new_tris for k in t], 5125, 'SCALAR')
    compact(g)
    g.save(dst)
    print(f'hands freed: cut {sum(caps_report.values())} triangles ({caps_report}), closed {len(loops)} openings with {len(pieces)} caps, '
          f'{freed} arm vertices now follow the arm alone; {len(extra["POSITION"])} cap vertices added.')


if __name__ == '__main__':
    main(*sys.argv[1:3])
