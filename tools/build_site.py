"""Bundle the little world into one self-contained page at dist/index.html.

Sculpted character models are the one exception to "self-contained": they ship as static
files in dist/models/ beside the page, the way the birthplace index does, and the page is
told each model's sha256 so a changed model gets a fresh URL and the release can check it.
"""
import hashlib, os, shutil
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
proto = os.path.join(root, 'prototype')
dist = os.path.join(root, 'dist')
page = open(os.path.join(proto, 'world', 'index.html'), encoding='utf-8').read()

models_src = os.path.join(proto, 'world', 'models')
models = sorted(f for f in os.listdir(models_src) if f.endswith('.glb')) if os.path.isdir(models_src) else []
hashes = {f'models/{f}': hashlib.sha256(open(os.path.join(models_src, f), 'rb').read()).hexdigest() for f in models}
marker = 'const MODEL_HASH = {};'

for src, path in [('../hatch/vendor/three-0.149.0.min.js', 'hatch/vendor/three-0.149.0.min.js'),
                  ('../hatch/vendor/GLTFLoader-0.149.0.js', 'hatch/vendor/GLTFLoader-0.149.0.js'),
                  ('../hatch/vendor/astronomy-engine-2.1.19.min.js', 'hatch/vendor/astronomy-engine-2.1.19.min.js'),
                  ('../hatch/chart.js', 'hatch/chart.js'), ('places.js', 'world/places.js'), ('voices.js', 'world/voices.js'), ('folkcraft.js', 'world/folkcraft.js'), ('world.js', 'world/world.js')]:
    tag = f'<script src="{src}"></script>'
    assert tag in page, src
    code = open(os.path.join(proto, path), encoding='utf-8').read()
    if path == 'world/world.js':
        assert code.count(marker) == 1, 'MODEL_HASH marker'
        entries = ', '.join(f"'{k}':'{v}'" for k, v in hashes.items())
        code = code.replace(marker, 'const MODEL_HASH = {' + entries + '};')
    code = code.replace('</script', '<\\/script')
    page = page.replace(tag, '<script>\n' + code + '\n</script>')

os.makedirs(dist, exist_ok=True)
open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(page)
shutil.rmtree(os.path.join(dist, 'models'), ignore_errors=True)
if models:
    os.makedirs(os.path.join(dist, 'models'))
    for f in models:
        shutil.copyfile(os.path.join(models_src, f), os.path.join(dist, 'models', f))
print(f'dist/index.html: {len(page) // 1000} KB')
for k, v in hashes.items():
    print(f'dist/{k}: {os.path.getsize(os.path.join(dist, k)) // 1000} KB sha256 {v}')
