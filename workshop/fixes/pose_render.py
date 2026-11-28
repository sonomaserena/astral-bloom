#!/usr/bin/env python3
"""Render a staged model in test poses, front and side, for functional rig review. Read-only on the model.

python3 workshop/fixes/pose_render.py MODEL.glb OUT.png 'title|{"bone": ["x", 0.35], ...}' [...]
Angles are radians, local to each bone, the way the game turns bones.
"""
import json, os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import geometry as G, glbedit as E
from PIL import Image, ImageDraw

model, out = sys.argv[1:3]
tmp = tempfile.mkdtemp()
rows = []
for title, js in (a.split('|', 1) for a in sys.argv[3:]):
    _, q, _, _ = G.pose(model, {k: tuple(v) for k, v in json.loads(js).items()})
    g = E.Edit(model)
    g.write(g.attr('POSITION'), [list(p) for p in q])
    g.save(os.path.join(tmp, 'p.glb'))
    row = Image.new('RGB', (960, 480))
    for k, v in enumerate(('front', 'side')):
        G.render(os.path.join(tmp, 'p.glb'), os.path.join(tmp, 'p.png'), v, size=480)
        row.paste(Image.open(os.path.join(tmp, 'p.png')).convert('RGB'), (480 * k, 0))
    d = ImageDraw.Draw(row)
    d.rectangle([0, 0, 959, 18], fill='white')
    d.text((6, 4), title, fill=(0, 0, 0))
    rows.append(row)
o = Image.new('RGB', (960, 480 * len(rows)))
for k, r in enumerate(rows):
    o.paste(r, (0, 480 * k))
o.quantize(96).save(out, optimize=True)
