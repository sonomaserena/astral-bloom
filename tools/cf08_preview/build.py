"""Build the isolated CF-08 Mrs. Birdsong playtest into dist-cf08/ (never dist/).

    python tools/cf08_preview/build.py --cf08 PATH/TO/birdsong.glb

Bundles the current world exactly as tools/build_site.py does, then applies a small set of checked
preview patches to the copy (production sources are not modified):

  * storage keys are namespaced (cf08preview.*) and a hatched sample couple is seeded on first visit;
  * shared gardens are off: no /api/health probe, every api() call refuses;
  * the CF-08 resident is loaded beside the live one, with the game's felt material and outline,
    its own face and clips (no procedural face added), and no legacy seat/stride corrective calls;
  * tools/cf08_preview/preview.js adds the model switch, Stargazing Hill shortcut and diagnostics.

The CF-08 GLB is copied byte for byte and must match the pinned SHA-256.
"""
import argparse, hashlib, os, shutil

CF08_SHA256 = '117a916ad15b5612799b42d81742ac490630066e664c68e6a295f07c956f91e9'
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(os.path.dirname(here))
proto = os.path.join(root, 'prototype')
dist = os.path.join(root, 'dist-cf08')


def sha(b):
    return hashlib.sha256(b).hexdigest()


def patch(code, old, new, label):
    assert code.count(old) == 1, 'patch anchor not unique or missing: ' + label
    return code.replace(old, new)


SEED = """<script>
// CF-08 preview: isolated storage; first visit starts with the game's sample couple already hatched.
try { if (!localStorage.getItem('cf08preview.world.v1')) localStorage.setItem('cf08preview.world.v1', JSON.stringify({a:{name:'You',date:'1994-04-21',time:'08:15',city:0},b:{name:'Them',date:'1992-11-03',time:'22:40',city:1},hatched:true,journal:[],found:[],tapped:[]})); } catch (e) {}
</script>
"""

WORLD_PATCHES = [
    ("const STORE = 'astralbloom.world.v1';", "const STORE = 'cf08preview.world.v1'; // CF-08 preview: isolated storage", 'store'),
    ("const SND_KEY = 'astralbloom.sound.v1';", "const SND_KEY = 'cf08preview.sound.v1';", 'sound'),
    ("async function api(method, path, data) {", "async function api(method, path, data) { throw new Error('Shared gardens are disabled in the CF-08 preview');", 'api'),
    ("try { const r = await fetch('/api/health', {cache:'no-store'}); share.available = r.ok && (await r.json()).ok === true; } catch (e) { share.available = false; }",
     "share.available = false; // CF-08 preview: no production shared-garden connection", 'health'),
    ("function humanCorrectives(r) {", "function humanCorrectives(r) {\n  if(r.cf08)return; // CF-08 carries no legacy seat/stride corrective morphs", 'correctives'),
    ("  makeResident('birdsong').then(r=>{\n    installHuman(r,bird);", "  cf08Birdsong().then(r=>{\n    installHuman(r,bird);cf08Installed(r);", 'loader'),
]


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--cf08', required=True)
    a = ap.parse_args()
    raw = open(a.cf08, 'rb').read()
    assert sha(raw) == CF08_SHA256, 'CF-08 model hash mismatch'
    page = open(os.path.join(proto, 'world', 'index.html'), encoding='utf-8').read()
    models_src = os.path.join(proto, 'world', 'models')
    models = {f: open(os.path.join(models_src, f), 'rb').read() for f in sorted(os.listdir(models_src)) if f.endswith('.glb')}
    models['resident-birdsong-cf08.glb'] = raw
    hashes = {f'models/{f}': sha(b) for f, b in models.items()}
    for src, path in [('../hatch/vendor/three-0.149.0.min.js', 'hatch/vendor/three-0.149.0.min.js'),
                      ('../hatch/vendor/GLTFLoader-0.149.0.js', 'hatch/vendor/GLTFLoader-0.149.0.js'),
                      ('../hatch/vendor/astronomy-engine-2.1.19.min.js', 'hatch/vendor/astronomy-engine-2.1.19.min.js'),
                      ('../hatch/chart.js', 'hatch/chart.js'), ('places.js', 'world/places.js'), ('voices.js', 'world/voices.js'),
                      ('folkcraft.js', 'world/folkcraft.js'), ('world.js', 'world/world.js')]:
        tag = f'<script src="{src}"></script>'
        assert tag in page, src
        code = open(os.path.join(proto, path), encoding='utf-8').read()
        if path == 'world/world.js':
            code = patch(code, 'const MODEL_HASH = {};', 'const MODEL_HASH = {' + ', '.join(f"'{k}':'{v}'" for k, v in hashes.items()) + '};', 'hash')
            for old, new, label in WORLD_PATCHES:
                code = patch(code, old, new, label)
            end = code.rstrip().rfind('})();')  # world.js is one closure: the preview layer joins its scope
            assert end > 0 and code.rstrip().endswith('})();'), 'closure end'
            code = code[:end] + open(os.path.join(here, 'preview.js'), encoding='utf-8').read() + '\n' + code[end:]
        code = code.replace('</script', '<\\/script')
        page = page.replace(tag, '<script>\n' + code + '\n</script>')
    page = patch(page, '<head>', '<head>\n<meta name="robots" content="noindex">\n' + SEED, 'head')
    page = page.replace('<title>', '<title>CF-08 preview · ', 1)
    shutil.rmtree(dist, ignore_errors=True)
    os.makedirs(os.path.join(dist, 'models'))
    open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(page)
    for f, b in models.items():
        open(os.path.join(dist, 'models', f), 'wb').write(b)
    print(f'dist-cf08/index.html: {len(page) // 1000} KB')
    for k, v in hashes.items():
        print(f'dist-cf08/{k}: {len(models[k[7:]]) // 1000} KB sha256 {v}')


if __name__ == '__main__':
    main()
