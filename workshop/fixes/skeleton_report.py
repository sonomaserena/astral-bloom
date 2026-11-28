"""Skeleton report for a staged workshop asset: joint positions, hierarchy, influence, overlays.

python3 workshop/fixes/skeleton_report.py . <asset>   (a review aid; the model is only read)
Writes workshop/staging/<asset>/skeleton.json and renders/skeleton-{front,side,back,top}.png
and renders/influence-{front,side}.png. Read-only on the model.
"""
import json, math, os, sys
root, name = sys.argv[1], sys.argv[2]
sys.path.insert(0, os.path.join(root, 'workshop'))
import geometry as G
from PIL import Image, ImageDraw

d = os.path.join(root, 'workshop', 'staging', name)
g = G.Glb(os.path.join(d, 'model.glb'))
pos, tris, prim = g.mesh()
nodes = g.json['nodes']
skin = g.json['skins'][0]
joints = skin['joints']
W = g.node_matrices()
parent = {c: i for i, nd in enumerate(nodes) for c in nd.get('children', [])}
jname = [nodes[j].get('name', f'#{j}') for j in joints]
jpos = [tuple(W[j][r][3] for r in range(3)) for j in joints]

acc = g.json['accessors']
J = g.accessor(prim['attributes']['JOINTS_0'])
wa = prim['attributes']['WEIGHTS_0']
Wt = g.accessor(wa)
ct = acc[wa]['componentType']
norm = {5121: 255.0, 5123: 65535.0}.get(ct, 1.0)
Wt = [tuple(x / norm for x in w) for w in Wt]

n = len(joints)
dom = []
share = [0.0] * n
for js, ws in zip(J, Wt):
    k = max(range(4), key=lambda i: ws[i])
    dom.append(js[k])
    for a, b in zip(js, ws):
        share[a] += b
tot = sum(share) or 1
groups = {i: [] for i in range(n)}
for v, k in enumerate(dom):
    groups[k].append(pos[v])

def r3(p): return [round(x, 3) for x in p]
out = []
for i in range(n):
    vs = groups[i]
    p = parent.get(joints[i])
    rec = {'joint': jname[i], 'parent': nodes[p].get('name') if p is not None else None,
           'children': [nodes[c].get('name') for c in nodes[joints[i]].get('children', []) if c in joints],
           'position': r3(jpos[i]), 'weight_share_pct': round(100 * share[i] / tot, 2),
           'dominant_vertices': len(vs)}
    if vs:
        rec['dominant_region'] = {'min': r3([min(v[k] for v in vs) for k in range(3)]),
                                  'max': r3([max(v[k] for v in vs) for k in range(3)]),
                                  'centroid': r3([sum(v[k] for v in vs) / len(vs) for k in range(3)])}
    out.append(rec)
lo = [min(p[k] for p in pos) for k in range(3)]
hi = [max(p[k] for p in pos) for k in range(3)]
inside = [jname[i] for i in range(n) if all(lo[k] - 0.02 <= jpos[i][k] <= hi[k] + 0.02 for k in range(3))]
rep = {'asset': name, 'model_sha256': g.sha256, 'joint_count': n,
       'space': 'model bind pose: +Y up, face toward +Z (same as manifest and renders)',
       'mesh_bounds': {'min': r3(lo), 'max': r3(hi)},
       'joints_outside_mesh_bounds': [x for x in jname if x not in inside],
       'roots': [jname[i] for i in range(n) if parent.get(joints[i]) not in joints],
       'unused_joints': [jname[i] for i in range(n) if share[i] == 0],
       'joints': out,
       'note': 'dominant_vertices = vertices whose largest skin weight is this joint; weight_share_pct = share of all skin weight. Anatomical labels are for the reviewer to assign.'}
json.dump(rep, open(os.path.join(d, 'skeleton.json'), 'w'), indent=2)

PAL = [(230, 25, 75), (60, 180, 75), (0, 130, 200), (245, 130, 48), (145, 30, 180), (70, 200, 200), (240, 50, 230),
       (160, 190, 20), (250, 170, 170), (0, 128, 128), (170, 110, 40), (128, 0, 0), (100, 220, 140), (128, 128, 0),
       (0, 0, 128), (255, 215, 0), (120, 120, 255), (200, 80, 0), (90, 60, 160), (40, 100, 40)]
size = 640
span = max(max(abs(p[i]) for p in pos) for i in range(3)) * 1.12  # matches render() for front/side/back
for view in ('front', 'side', 'back', 'top'):
    dv, (ia, ib), (sa, sb) = G.VIEWS[view]
    sp = max(max(abs(p[ia]) for p in pos), max(abs(p[ib]) for p in pos)) * 1.12
    sc = size / (2 * sp)
    to = lambda p: (p[ia] * sa * sc + size / 2, size / 2 - p[ib] * sb * sc)
    base = os.path.join(d, 'renders', f'{view}.png')
    img = Image.open(base).convert('RGB')
    dr = ImageDraw.Draw(img)
    for i in range(n):
        p = parent.get(joints[i])
        if p in joints:
            dr.line([to(jpos[joints.index(p)]), to(jpos[i])], fill=(30, 90, 200), width=3)
    for i in range(n):
        x, y = to(jpos[i])
        dr.ellipse([x - 5, y - 5, x + 5, y + 5], fill=PAL[i % len(PAL)], outline=(20, 20, 20))
        dr.text((x + 7, y - 6), jname[i].replace('joint_', 'j'), fill=(20, 20, 20))
    img.save(os.path.join(d, 'renders', f'skeleton-{view}.png'), optimize=True)
    if view in ('front', 'side'):
        k = [i for i in range(3) if dv[i]][0]
        faces = []
        for t in tris:
            a, b, c = pos[t[0]], pos[t[1]], pos[t[2]]
            nz = [(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]), (b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),
                  (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])]
            if nz[k] * -dv[k] < 0:
                continue
            ln = math.sqrt(sum(x * x for x in nz)) or 1
            shade = 0.55 + 0.45 * abs(nz[k]) / ln
            col = PAL[dom[t[0]] % len(PAL)]
            faces.append((-dv[k] * (a[k] + b[k] + c[k]), [to(a), to(b), to(c)], tuple(int(x * shade) for x in col)))
        im2 = Image.new('RGB', (size, size), (236, 230, 220))
        d2 = ImageDraw.Draw(im2)
        for _, poly, col in sorted(faces, key=lambda f: f[0]):
            d2.polygon(poly, fill=col)
        for i in range(n):
            if groups[i]:
                x, y = to(rep['joints'][i]['dominant_region']['centroid'])
                d2.text((x - 8, y - 6), jname[i].replace('joint_', 'j'), fill=(255, 255, 255))
        d2.text((8, 6), f'{name} {view}: colour = joint with the largest skin weight', fill=(40, 30, 30))
        im2.quantize(64).save(os.path.join(d, 'renders', f'influence-{view}.png'), optimize=True)
print(name, n, 'joints;', 'outside bounds:', rep['joints_outside_mesh_bounds'], 'unused:', rep['unused_joints'])
