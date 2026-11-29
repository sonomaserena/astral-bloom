#!/usr/bin/env python3
"""Normalise a Meshy humanoid (biped) rig so the game can animate it from identity, in place.

Meshy's biped rig arrives the way Blender exports it: the bones sit under an "Armature" node scaled 0.01
(bone translations in centimetres), every bone rests with a rotation, and a baked animation clip rides
along. The skin itself is correct (each bone's world matrix times its inverse bind matrix is the identity
at rest), so the model renders at its true size, but the workshop's checks and the game expect what the
hatchlings have: unscaled, translation-only rest bones.

This rebuilds only the skeleton's rest transforms:

  - every node's scale and rotation folded away; each bone keeps its exact rest position in model space,
    expressed as a translation from its parent;
  - the Armature node becomes an identity transform (kept, with the mesh under it);
  - each inverse bind matrix rebuilt as a pure translation to that position, so every bone's world matrix
    times its inverse bind matrix is still the identity, and the bind pose does not move by a hair;
  - the animation clip, and the buffer data only it used, removed.

Unchanged: every vertex position, normal, tangent, UV and index; the skin weights and joint indices; the
joint order; all 24 bone names; the hierarchy. A bone's local axes become the model's axes (+Y up, +Z
forward, +X the character's own left), the same convention as the hatchlings and Button.

python3 workshop/fixes/humanoid_rest.py IN.glb OUT.glb
"""
import json, os, struct, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import geometry as G  # noqa: E402
import glbedit as E  # noqa: E402


def compact(g):
    """Drop accessors and buffer views nothing references any more; rewrite the binary chunk."""
    j = g.json
    used = set()
    for m in j.get('meshes', []):
        for p in m['primitives']:
            used |= set(p['attributes'].values())
            if 'indices' in p:
                used.add(p['indices'])
            for t in p.get('targets', []):
                used |= set(t.values())
    for s in j.get('skins', []):
        if 'inverseBindMatrices' in s:
            used.add(s['inverseBindMatrices'])
    amap = {old: new for new, old in enumerate(sorted(used))}
    views = set()
    for a in used:
        acc = j['accessors'][a]
        if 'bufferView' in acc:
            views.add(acc['bufferView'])
        if 'sparse' in acc:
            views |= {acc['sparse']['indices']['bufferView'], acc['sparse']['values']['bufferView']}
    views = sorted(views)
    blob, vmap, new_views = bytearray(), {}, []
    for old in views:
        v = dict(j['bufferViews'][old])
        while len(blob) % 4:
            blob.append(0)
        start = v.get('byteOffset', 0)
        chunk = g.bin[start:start + v['byteLength']]
        v['byteOffset'] = len(blob)
        blob += chunk
        vmap[old] = len(new_views)
        new_views.append(v)
    accessors = []
    for old in sorted(used):
        a = json.loads(json.dumps(j['accessors'][old]))
        if 'bufferView' in a:
            a['bufferView'] = vmap[a['bufferView']]
        if 'sparse' in a:
            a['sparse']['indices']['bufferView'] = vmap[a['sparse']['indices']['bufferView']]
            a['sparse']['values']['bufferView'] = vmap[a['sparse']['values']['bufferView']]
        accessors.append(a)
    j['accessors'], j['bufferViews'] = accessors, new_views
    for m in j.get('meshes', []):
        for p in m['primitives']:
            p['attributes'] = {k: amap[v] for k, v in p['attributes'].items()}
            if 'indices' in p:
                p['indices'] = amap[p['indices']]
            if 'targets' in p:
                p['targets'] = [{k: amap[v] for k, v in t.items()} for t in p['targets']]
    for s in j.get('skins', []):
        if 'inverseBindMatrices' in s:
            s['inverseBindMatrices'] = amap[s['inverseBindMatrices']]
    g.bin = blob


def main(src, dst):
    g0 = G.Glb(src)
    world = g0.node_matrices()
    g = E.Edit(src)
    j = g.json
    nodes, skin = j['nodes'], j['skins'][0]
    joints = skin['joints']
    if not any('rotation' in nodes[i] or 'scale' in nodes[i] for i in range(len(nodes))):
        sys.exit('This rig is already normalised.')
    # The skin must already be consistent, or "the bind pose does not move" would be a promise we can't keep.
    ibm = [[[f[c * 4 + r] for c in range(4)] for r in range(4)] for f in g0.accessor(skin['inverseBindMatrices'])]
    for k, ji in enumerate(joints):
        m = G._mul(world[ji], ibm[k])
        off = max(abs(m[r][c] - (1 if r == c else 0)) for r in range(3) for c in range(4))
        if off > 1e-4:
            sys.exit(f'{nodes[ji].get("name")}: world x inverse bind is not the identity ({off:.2e}); refusing.')
    pos = {i: [world[i][r][3] for r in range(3)] for i in range(len(nodes))}
    parent = {c: i for i, nd in enumerate(nodes) for c in nd.get('children', [])}
    mesh_node = next(i for i, nd in enumerate(nodes) if 'mesh' in nd)
    for i, nd in enumerate(nodes):
        for k in ('rotation', 'scale', 'matrix'):
            nd.pop(k, None)
        if i == mesh_node:
            nd.pop('translation', None)
            continue
        if i in joints:
            base = pos[parent[i]] if parent.get(i) in joints else [0.0, 0.0, 0.0]
            t = [pos[i][k] - base[k] for k in range(3)]
            nd['translation'] = [round(x, 7) for x in t]
        else:
            nd.pop('translation', None)  # the Armature and any other non-bone parent become identities
    # A non-bone parent of a joint is now an identity, so a root joint's translation is its model-space position.
    new_ibm = [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -pos[ji][0], -pos[ji][1], -pos[ji][2], 1] for ji in joints]
    skin['inverseBindMatrices'] = g.append_accessor(new_ibm, 5126, 'MAT4')
    j.pop('animations', None)
    compact(g)
    g.save(dst)
    print(f'humanoid rest: {len(joints)} bones unrotated, scale folded into positions, clip removed; mesh and weights unchanged.')


if __name__ == '__main__':
    main(*sys.argv[1:3])
