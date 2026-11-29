#!/usr/bin/env python3
"""Drop vertex attributes a resident's runtime material never reads, and compact the file, in place.

The game dresses residents in residentFelt (prototype/world/world.js): vertex colours it writes itself, a
nap sampled from bind-space positions and the rim from normals. It reads no UVs and no tangents (there is
no normal map), so Meshy's TEXCOORD_0 and TANGENT are dead weight on a mobile budget.

Removed: TEXCOORD_0 and TANGENT from the primitive, and every buffer view nothing references any more.
Unchanged: positions, normals, joints, weights, indices, every morph target, skin, bones and extras.

python3 workshop/fixes/strip_unused_attributes.py IN.glb OUT.glb
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import glbedit as E  # noqa: E402

DROP = ('TEXCOORD_0', 'TANGENT')


def main(src, dst):
    g = E.Edit(src)
    J = g.json
    for name in DROP:
        g.prim['attributes'].pop(name, None)
    # every accessor still referenced
    used_acc = set(g.prim['attributes'].values()) | {g.prim['indices']}
    for t in g.prim.get('targets', []):
        used_acc |= set(t.values())
    for s in J.get('skins', []):
        used_acc.add(s['inverseBindMatrices'])
    for an in J.get('animations', []):
        for smp in an['samplers']:
            used_acc |= {smp['input'], smp['output']}
    # keep accessor indices stable: unreferenced accessors stay but lose their data
    used_views = set()
    for i, a in enumerate(J['accessors']):
        if i not in used_acc:
            a.pop('bufferView', None); a.pop('byteOffset', None); a.pop('sparse', None)
            a['count'] = a.get('count', 0)
            continue
        if 'bufferView' in a:
            used_views.add(a['bufferView'])
        if 'sparse' in a:
            used_views |= {a['sparse']['indices']['bufferView'], a['sparse']['values']['bufferView']}
    for im in J.get('images', []):
        if 'bufferView' in im:
            used_views.add(im['bufferView'])
    # rebuild the binary chunk with only the used views, preserving indices by remapping
    new_bin, remap, views = bytearray(), {}, []
    for k, v in enumerate(J['bufferViews']):
        if k not in used_views:
            continue
        while len(new_bin) % 4:
            new_bin.append(0)
        start = v.get('byteOffset', 0)
        chunk = g.bin[start:start + v['byteLength']]
        nv = dict(v, byteOffset=len(new_bin))
        new_bin += chunk
        remap[k] = len(views)
        views.append(nv)
    J['bufferViews'] = views
    for a in J['accessors']:
        if 'bufferView' in a:
            a['bufferView'] = remap[a['bufferView']]
        if 'sparse' in a:
            a['sparse']['indices']['bufferView'] = remap[a['sparse']['indices']['bufferView']]
            a['sparse']['values']['bufferView'] = remap[a['sparse']['values']['bufferView']]
    for im in J.get('images', []):
        if 'bufferView' in im:
            im['bufferView'] = remap[im['bufferView']]
    g.bin = new_bin
    before = os.path.getsize(src)
    g.save(dst)
    print(f'stripped {", ".join(DROP)}: {before} -> {os.path.getsize(dst)} bytes')


if __name__ == '__main__':
    main(*sys.argv[1:3])
