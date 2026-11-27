"""Bundle the little world into one self-contained page at dist/index.html."""
import os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
proto = os.path.join(root, 'prototype')
page = open(os.path.join(proto, 'world', 'index.html'), encoding='utf-8').read()
for src, path in [('../hatch/vendor/three-0.149.0.min.js', 'hatch/vendor/three-0.149.0.min.js'),
                  ('../hatch/vendor/astronomy-engine-2.1.19.min.js', 'hatch/vendor/astronomy-engine-2.1.19.min.js'),
                  ('../hatch/chart.js', 'hatch/chart.js'), ('places.js', 'world/places.js'), ('voices.js', 'world/voices.js'), ('folkcraft.js', 'world/folkcraft.js'), ('world.js', 'world/world.js')]:
    tag = f'<script src="{src}"></script>'
    assert tag in page, src
    code = open(os.path.join(proto, path), encoding='utf-8').read().replace('</script', '<\\/script')
    page = page.replace(tag, '<script>\n' + code + '\n</script>')
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
open(os.path.join(root, 'dist', 'index.html'), 'w', encoding='utf-8').write(page)
print(f'dist/index.html: {len(page) // 1000} KB')
