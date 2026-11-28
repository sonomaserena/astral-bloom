#!/usr/bin/env python3
"""Give the seated bear hatchling articulated hind legs, in place.

Meshy rigged the bear as one block below the chest (13 joints, no legs). This adds four joints and
reweights only the legs; the mesh itself does not move:

  hindThigh.L / .R   at each hip, child of joint_01: the round haunch on each side
  hindFoot.L  / .R   at each ankle, child of its thigh: the forward foot pad

L is the bear's own left (+X; the face looks toward +Z). New joints rest unrotated, like Meshy's. Weights
fade in over a soft band so the fur stretches instead of tearing, and every vertex keeps at most four
influences that sum to one.

python3 workshop/fixes/bear_paws.py IN.glb OUT.glb
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import glbedit as E

PARENT = 'joint_01'
# name, parent, pivot (model space), ellipsoid centre, radii, gate (axis, from, to): weight rises along axis
THIGH = lambda s: (('hindThigh.L' if s > 0 else 'hindThigh.R'), PARENT, (s * 0.40, -0.56, -0.02),
                   (s * 0.47, -0.60, 0.12), (0.30, 0.36, 0.50), ('sx', 0.26, 0.38))
FOOT = lambda s: (('hindFoot.L' if s > 0 else 'hindFoot.R'), ('hindThigh.L' if s > 0 else 'hindThigh.R'),
                  (s * 0.24, -0.80, 0.38), (s * 0.25, -0.84, 0.53), (0.24, 0.16, 0.21), ('z', 0.34, 0.44))


def smooth(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def weight(p, s, centre, radii, gate):
    e = sum(((p[k] - centre[k]) / radii[k]) ** 2 for k in range(3))
    axis, a, b = gate
    g = smooth(a, b, s * p[0] if axis == 'sx' else p[2])
    return (1 - smooth(0.6, 1.0, e)) * g


def main(src, dst):
    g = E.Edit(src)
    nodes, skin = g.json['nodes'], g.json['skins'][0]
    joints = skin['joints']
    by_name = {nodes[j]['name']: j for j in joints}
    if 'hindThigh.L' in by_name:
        sys.exit('This bear already has leg joints.')
    world = {}

    def wpos(i):  # rest bones are translation-only (the workshop checks this), so world = sum of translations
        if i not in world:
            par = next((k for k, nd in enumerate(nodes) if i in nd.get('children', [])), None)
            assert not nodes[i].get('rotation') and not nodes[i].get('scale') and 'matrix' not in nodes[i]
            t = nodes[i].get('translation', [0, 0, 0])
            base = wpos(par) if par is not None else (0, 0, 0)
            world[i] = tuple(base[k] + t[k] for k in range(3))
        return world[i]

    specs = [THIGH(1), THIGH(-1), FOOT(1), FOOT(-1)]
    new_index = {}
    for name, parent, pivot, *_ in specs:
        pi = by_name.get(parent, new_index.get(parent))
        pw = wpos(pi)
        nodes.append({'name': name, 'translation': [pivot[k] - pw[k] for k in range(3)]})
        ni = len(nodes) - 1
        nodes[pi].setdefault('children', []).append(ni)
        world[ni] = tuple(pivot)
        joints.append(ni)
        new_index[name] = ni
    slot = {name: joints.index(new_index[name]) for name in new_index}
    ibm = g.read(skin['inverseBindMatrices'])
    for name, _, pivot, *_ in specs:
        ibm.append([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -pivot[0], -pivot[1], -pivot[2], 1])
    skin['inverseBindMatrices'] = g.append_accessor(ibm, 5126, 'MAT4')

    pos = g.read(g.attr('POSITION'))
    J, W = g.read(g.attr('JOINTS_0')), g.read(g.attr('WEIGHTS_0'))
    changed = 0
    for i, p in enumerate(pos):
        add = {}
        for s in (1, -1):
            tn, fn = THIGH(s), FOOT(s)
            wf = weight(p, s, *fn[3:])
            wt = max(weight(p, s, *tn[3:]), wf) - wf  # the whole foot belongs to the leg: foot share + thigh share
            if wf > 1e-3:
                add[slot[fn[0]]] = wf
            if wt > 1e-3:
                add[slot[tn[0]]] = wt
        if not add:
            continue
        keep = 1 - sum(add.values())
        mix = dict(add)
        for j, w in zip(J[i], W[i]):
            if w > 0:
                mix[j] = mix.get(j, 0) + w * keep
        top = sorted(mix.items(), key=lambda kv: -kv[1])[:4]
        tot = sum(w for _, w in top)
        top += [(0, 0.0)] * (4 - len(top))
        J[i] = [j for j, _ in top]
        W[i] = [w / tot for _, w in top]
        changed += 1
    g.write(g.attr('JOINTS_0'), J)
    g.write(g.attr('WEIGHTS_0'), W)
    g.save(dst)
    print(f'bear legs: {len(specs)} joints added ({", ".join(new_index)}); {changed} vertices reweighted; mesh unchanged.')


if __name__ == '__main__':
    main(*sys.argv[1:3])
