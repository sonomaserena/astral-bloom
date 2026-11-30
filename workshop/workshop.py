#!/usr/bin/env python3
"""Where Stars Hatch Asset Workshop: crops, Meshy production, checks and manifests.

Run from the repository root:  python3 workshop/workshop.py <command> [asset] [options]

  status                     every asset, its stage and what it's waiting for
  crop ASSET                 cut the approved sheet's turnaround views into staging/ASSET/crops/
  approve ASSET crops|shape|production --by NAME --note TEXT
                             record an owner approval (production: binds the readiness record's digest) (or edit approvals in the registry by hand;
                             a crop approval must repeat the exact boxes it approves)
  produce ASSET              generate -> remesh -> rig, resuming where it left off   [needs MESHY_API_KEY]
                             (rig "none": generate -> remesh only, then download the unrigged base model)
  articulate ASSET           rig "none" only: build the skeleton and skin weights locally from spec.json,
                             then render, draw the test poses and write the manifest (free, no Meshy)
  generate|remesh|rig ASSET  one Meshy step                                          [needs MESHY_API_KEY]
     --retry "reason"        deliberately repeat a step that already has a task (costs credits again)
     --dry-run               show what would be sent and the budget check, spend nothing
  inspect ASSET|FILE         geometry and rig checks as JSON
  render ASSET               grey gridded pictures in staging/ASSET/renders/ (needs Pillow)
  manifest ASSET             write staging/ASSET/manifest.json from the registry, checks and spec.json
  readiness ASSET            read-only production readiness report; never contacts Meshy
  check                      CI check: every shipped model is registered, unchanged and passes

Standard library only, except crop and render (Pillow). The Meshy key is read from the
MESHY_API_KEY environment variable and never written anywhere. Paid steps refuse to run without
a passing, owner-approved production_readiness record (readiness.py) and owner-approved crops, refuse to repeat a step that already has a task unless --retry is given, keep
a credit reserve, record every task in the registry the moment Meshy accepts it, and append the
actual credits Meshy charged to docs/Meshy-Credit-Log.md.
"""
import argparse, base64, datetime, hashlib, io, json, math, os, re, sys, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geometry  # noqa: E402
import articulation  # noqa: E402
import procedural_wings  # noqa: E402
import readiness  # noqa: E402

# The WORKSHOP_* overrides exist for the automated tests, which run against a scratch registry, staging
# folder and credit log. Real work never sets them.
REGISTRY = os.environ.get('WORKSHOP_REGISTRY') or os.path.join(ROOT, 'workshop', 'registry.json')
STAGING = os.environ.get('WORKSHOP_STAGING') or os.path.join(ROOT, 'workshop', 'staging')
CREDIT_LOG = os.environ.get('WORKSHOP_CREDIT_LOG') or os.path.join(ROOT, 'docs', 'Meshy-Credit-Log.md')
API = os.environ.get('MESHY_API_BASE', 'https://api.meshy.ai/openapi/v1')
ESTIMATE = {'generate': 20, 'remesh': 5, 'rig': 5}
LEAK_MAX, TEAR_MAX = 30, 25  # functional rig checks; see cmd_manifest
ENDPOINT = {'generate': 'multi-image-to-3d', 'remesh': 'remesh', 'rig': 'rigging'}
STAGES = ['planned', 'crops-proposed', 'crops-approved', 'generated', 'remeshed', 'rigged', 'articulated',
          'validated', 'shape-approved', 'integrated', 'rejected']
MESHY_RIGS = ('biped', 'quadruped')  # what Meshy's rigger accepts; "none" means the workshop articulates locally


def rig_of(a):
    return a.get('rig', 'quadruped')


def steps_for(a):
    """The paid Meshy steps this asset takes, or exit before anything is sent if its rig isn't settled."""
    r = rig_of(a)
    if r in MESHY_RIGS:
        return ('generate', 'remesh', 'rig')
    if r == 'none':
        return ('generate', 'remesh')
    sys.exit(f'This asset has rig "{r}". Settle it as biped, quadruped or none (local articulation) first. Nothing was sent.')


def today():
    return datetime.date.today().isoformat()


def rel(p):
    return os.path.relpath(p, ROOT)


def load():
    return json.load(open(REGISTRY, encoding='utf-8'))


def save(reg):
    tmp = REGISTRY + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(reg, f, indent=2, ensure_ascii=False)
        f.write('\n')
    os.replace(tmp, REGISTRY)


def asset(reg, name):
    if name not in reg['assets']:
        sys.exit(f'Unknown asset {name!r}. Known: {", ".join(reg["assets"])}')
    return reg['assets'][name]


def note(a, text):
    a.setdefault('history', []).append(f'{today()} {text}')


def gate(a, name, method=None):
    """The shared fail-closed production preflight; exits before any Meshy request or local build."""
    bad = readiness.problems(a, ROOT, method)
    if bad:
        sys.exit(f'{name} is not cleared for production (workshop/PRODUCTION-READINESS.md). Nothing was sent.\n  - '
                 + '\n  - '.join(bad))


def legacy_pinned(reg, path, h):
    return (reg.get('legacy_release_baseline') or {}).get('files', {}).get(path) == h


def sha_file(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


# ---------- crops ----------
def cut_crops(a):
    """Cut each turnaround box from the sheet onto a square of the sheet's own paper colour."""
    from PIL import Image
    sheet = os.path.join(ROOT, a['sheet']['path'])
    if sha_file(sheet) != a['sheet']['sha256']:
        sys.exit('The concept sheet changed since it was registered; re-register it before cropping.')
    if not a['crops'].get('boxes'):
        sys.exit('No crop boxes yet. Add front, side and back boxes [left, top, right, bottom] to the registry first.')
    im = Image.open(sheet).convert('RGB')
    paper, size, out = im.getpixel((5, 5)), a['crops'].get('size', 768), {}
    for view in ('front', 'side', 'back'):
        c = im.crop(tuple(a['crops']['boxes'][view]))
        s = max(c.size)
        bg = Image.new('RGB', (s, s), paper)
        bg.paste(c, ((s - c.size[0]) // 2, (s - c.size[1]) // 2))
        out[view] = bg.resize((size, size), Image.LANCZOS)
    return out


def crop_hashes(images):
    return {v: hashlib.sha256(im.tobytes()).hexdigest() for v, im in images.items()}


def cmd_crop(reg, name, args):
    a = asset(reg, name)
    images = cut_crops(a)
    d = os.path.join(STAGING, name, 'crops')
    os.makedirs(d, exist_ok=True)
    for v, im in images.items():
        im.save(os.path.join(d, f'{v}.png'))
    hashes = crop_hashes(images)
    approved = a.get('approvals', {}).get('crops', {}).get('pixel_sha256')
    if approved and approved != hashes:
        print('Note: these crops differ from the approved ones; generation will refuse until they are approved again.')
    if a['status'] in ('planned',):
        a['status'] = 'crops-proposed'
        note(a, 'crops proposed')
        save(reg)
    print(json.dumps({'crops': rel(d), 'pixel_sha256': hashes}, indent=2))


def cmd_approve(reg, name, args):
    a = asset(reg, name)
    if not args.by:
        sys.exit('Say who approved it: --by "Serena"')
    rec = {'by': args.by, 'date': today(), 'note': args.note or ''}
    if args.what == 'production':
        bad = [x for x in readiness.problems(a, ROOT) if 'production approval' not in x]
        if bad:
            sys.exit('The readiness record does not pass review yet; nothing approved:\n  - ' + '\n  - '.join(bad))
        a['production_readiness']['approval'] = dict(rec, digest=readiness.digest(a))
        note(a, f'production reference and plan approved by {args.by}')
        save(reg)
        return print(f'Recorded production approval for {name}.')
    if args.what == 'crops':
        rec['pixel_sha256'] = crop_hashes(cut_crops(a))
        rec['boxes'] = a['crops']['boxes']
        if a['status'] in ('planned', 'crops-proposed'):
            a['status'] = 'crops-approved'
    else:
        m = a.get('model', {}).get('path')
        if not m or not os.path.exists(os.path.join(ROOT, m)):
            sys.exit('No model to approve yet.')
        rec['model_sha256'] = sha_file(os.path.join(ROOT, m))
        if a['status'] in ('rigged', 'articulated', 'validated'):
            a['status'] = 'shape-approved'
    a.setdefault('approvals', {})[args.what] = rec
    note(a, f'{args.what} approved by {args.by}')
    save(reg)
    print(f'Recorded {args.what} approval for {name}.')


# ---------- Meshy ----------
def meshy(method, path, body=None):
    key = os.environ.get('MESHY_API_KEY')
    if not key:
        sys.exit('MESHY_API_KEY is not set in this environment.')
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f'Meshy {method} {path} failed: {e.code} {e.read()[:300]!r}')


def balance():
    return meshy('GET', '/balance')['balance']


def wait(step, task, every=10, limit=1800):
    t0 = time.time()
    while True:
        t = meshy('GET', f'/{ENDPOINT[step]}/{task}')
        if t['status'] in ('SUCCEEDED', 'FAILED', 'CANCELED'):
            return t
        if time.time() - t0 > limit:
            sys.exit(f'{step} task {task} still {t["status"]} after {limit}s; run the same command again later to resume.')
        print(f'  {step}: {t["status"]} {t.get("progress", 0)}%', flush=True)
        time.sleep(every)


def log_credits(name, step, task, credits, left, notes):
    s = open(CREDIT_LOG, encoding='utf-8').read()
    head = '| --- | --- | --- | --- | --- | --- |\n'
    i = s.index(head) + len(head)
    while s[i:i + 1] == '|':
        i = s.index('\n', i) + 1
    what = {'generate': 'Multi-image to 3D, mesh only', 'remesh': 'Remesh', 'rig': 'Rig'}[step]
    row = f'| {today()} | {name} | {what} | {credits} | {left:,} | Task {task[:8]}. {(notes + " ") if notes else ""}(workshop) |\n'
    s = s[:i] + row + s[i:]
    s = re.sub(r'Credits left: [\d,]+', f'Credits left: {left:,}', s, count=1)
    open(CREDIT_LOG, 'w', encoding='utf-8').write(s)


def step_body(a, step, images=None):
    m = a['meshy']
    if step == 'generate':
        return {'image_urls': images, 'ai_model': 'latest', 'should_texture': False, 'should_remesh': False, 'target_formats': ['glb']}
    if step == 'remesh':
        return {'input_task_id': m['generate']['task'], 'target_formats': ['glb'], 'topology': 'triangle',
                'target_polycount': a.get('target_triangles', 12000)}
    return {'input_task_id': m['remesh']['task'], 'animation_type': a.get('rig', 'quadruped')}


def run_step(reg, name, step, args):
    a = asset(reg, name)
    m = a.setdefault('meshy', {})
    prev = m.get(step)
    if prev and prev.get('status') not in ('FAILED', 'CANCELED') and not args.retry:
        if prev.get('status') == 'submitted':
            print(f'{step} task {prev["task"]} was submitted earlier; resuming it instead of paying again.')
            return finish_step(reg, name, step, prev['task'], args)
        print(f'{step} already done for {name} (task {prev["task"][:8]}). Use --retry "reason" to pay for it again.')
        return True
    if step not in steps_for(a):
        sys.exit(f'{name} has rig "{rig_of(a)}", so it is never sent to Meshy\'s rigger; its skeleton is built with '
                 f'`workshop.py articulate {name}`. Nothing was sent.')
    gate(a, name, 'meshy')  # before any dry run, balance request or new/retry submission
    need = {'generate': None, 'remesh': 'generate', 'rig': 'remesh'}[step]
    if need and (m.get(need, {}).get('status') != 'SUCCEEDED'):
        sys.exit(f'{step} needs a successful {need} first.')
    if need and m[need].get('readiness_digest') != readiness.digest(a):
        sys.exit(f'The {need} task was not made under the current approved reference and plan. Nothing was sent.')
    images = None
    if step == 'generate':
        ap = a.get('approvals', {}).get('crops')
        if not ap:
            sys.exit('The crops have no owner approval yet. Nothing was sent.')
        crops = cut_crops(a)  # also refuses if the sheet changed since it was registered
        if ap.get('boxes') != a['crops']['boxes'] or ('pixel_sha256' in ap and crop_hashes(crops) != ap['pixel_sha256']):
            sys.exit('The crops no longer match the approved ones. Nothing was sent.')
        images = []
        for v in ('front', 'side', 'back'):  # Meshy takes the first image as the front view
            buf = io.BytesIO()
            crops[v].save(buf, 'PNG')
            images.append('data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode())
    body = step_body(a, step, images)
    reserve = reg.get('budget', {}).get('reserve_credits', 100)
    if args.dry_run:
        shown = dict(body, image_urls=[f'<{v} crop>' for v in ('front', 'side', 'back')]) if images else body
        print(json.dumps({'step': step, 'endpoint': ENDPOINT[step], 'body': shown, 'estimate': ESTIMATE[step], 'reserve': reserve}, indent=2))
        return False
    left = balance()
    if left - ESTIMATE[step] < reserve:
        sys.exit(f'Only {left} credits left; {step} (about {ESTIMATE[step]}) would dip below the {reserve}-credit reserve. Ask Serena.')
    if prev:
        m.setdefault('attempts', []).append(dict(prev, step=step, superseded=today(), reason=args.retry or prev.get('status')))
    task = meshy('POST', '/' + ENDPOINT[step], body)['result']
    m[step] = {'task': task, 'status': 'submitted', 'date': today(), 'readiness_digest': readiness.digest(a)}
    note(a, f'{step} submitted ({task[:8]})' + (f' retry: {args.retry}' if args.retry else ''))
    save(reg)  # recorded before waiting, so a crash can never lead to paying twice
    return finish_step(reg, name, step, task, args)


def finish_step(reg, name, step, task, args):
    a = asset(reg, name)
    t = wait(step, task)
    rec = a['meshy'][step]
    rec.update(status=t['status'], credits=t.get('consumed_credits', 0), error=(t.get('task_error') or {}).get('message'))
    left = balance()
    if t['status'] == 'SUCCEEDED':
        if step == 'rig':
            url = t['result']['rigged_character_glb_url']
            out = os.path.join(STAGING, name, 'model.glb')
            os.makedirs(os.path.dirname(out), exist_ok=True)
            with urllib.request.urlopen(url, timeout=120) as r:
                open(out, 'wb').write(r.read())
            a['model'] = {'path': rel(out), 'sha256': sha_file(out), 'bytes': os.path.getsize(out)}
        if step == 'remesh' and rig_of(a) == 'none':
            # No Meshy rig follows, so keep the remeshed model now: Meshy deletes API models after three days.
            url = (t.get('model_urls') or t.get('result', {}).get('model_urls') or {}).get('glb')
            if not url:
                sys.exit('The remesh succeeded but returned no GLB URL. Run `workshop.py remesh ' + name + '` again to resume; nothing is paid twice.')
            out = os.path.join(STAGING, name, 'base.glb')
            os.makedirs(os.path.dirname(out), exist_ok=True)
            with urllib.request.urlopen(url, timeout=120) as r:
                open(out, 'wb').write(r.read())
            rec_file = {'path': rel(out), 'sha256': sha_file(out), 'bytes': os.path.getsize(out)}
            a['base'] = dict(rec_file, note='unrigged remeshed model from Meshy; articulate builds model.glb from it')
            a['model'] = dict(rec_file)
        a['status'] = {'generate': 'generated', 'remesh': 'remeshed', 'rig': 'rigged'}[step]
    note(a, f'{step} {t["status"].lower()}, {rec["credits"]} credits')
    save(reg)
    if rec['credits']:
        log_credits(a.get('label', name), step, task, rec['credits'], left, 'Retry: ' + args.retry + '.' if args.retry else '')
    print(f'{step}: {t["status"]}, {rec["credits"]} credits, {left} left.')
    if t['status'] != 'SUCCEEDED':
        sys.exit(f'{step} did not succeed: {rec.get("error") or t["status"]}. Meshy refunds failed tasks; rerunning is allowed.')
    return True


def cmd_produce(reg, name, args):
    steps = steps_for(asset(reg, name))  # refuses an unsettled rig before anything is paid
    if steps == ('generate', 'remesh') and asset(reg, name).get('status') == 'remeshed' and asset(reg, name).get('base'):
        print(f'{name} is already generated and remeshed; nothing to pay for. Next: `workshop.py articulate {name}`.')
        return
    for step in steps:
        if run_step(load(), name, step, args) is False:
            return
        args.retry = None
    cmd_render(load(), name, args)
    if 'rig' in steps:
        cmd_manifest(load(), name, args)
    else:
        print(f'Unrigged base model ready in staging/{name}/base.glb. Next: ChatGPT reviews the renders and writes the '
              f'articulation, motions and sockets in staging/{name}/spec.json; then run `workshop.py articulate {name}`.')


def cmd_articulate(reg, name, args):
    """Build model.glb from the unrigged base and spec.json, then render, draw poses and write the manifest."""
    a = asset(reg, name)
    if rig_of(a) != 'none':
        sys.exit(f'{name} has rig "{rig_of(a)}"; articulate is only for assets whose rig is "none".')
    if a['status'] in ('shape-approved', 'integrated'):
        sys.exit(f'{name} is {a["status"]}; rebuilding would change the approved model. Ask Serena first.')
    gate(a, name)  # new geometry, including procedural parts, needs a cleared readiness record
    base = a.get('base')
    if not base:
        sys.exit(f'{name} has no unrigged base model yet (produce stops after remesh and downloads it).')
    bpath = os.path.join(ROOT, base['path'])
    if sha_file(bpath) != base['sha256']:
        sys.exit('The base model differs from the registered one; refusing to articulate it.')
    spec = read_spec(name)
    if not spec.get('articulation'):
        sys.exit(f'staging/{name}/spec.json has no "articulation" block yet.')
    out = os.path.join(STAGING, name, 'model.glb')
    info = articulation.build(bpath, spec, out)
    if spec.get('procedural_wings'):
        wpath = os.path.join(STAGING, name, 'wings.glb')
        winfo = procedural_wings.build(bpath, spec['procedural_wings'], wpath)
        a['procedural'] = {'wings': {'path': rel(wpath), 'sha256': sha_file(wpath), 'bytes': os.path.getsize(wpath),
                                     'generator': 'workshop/procedural_wings.py', 'built_from_base': base['sha256'],
                                     'params_sha256': articulation.spec_hash(spec['procedural_wings']),
                                     'parts': winfo['parts'], 'roots': winfo['roots']}}
        pivots = {j['name']: j['pivot'] for j in articulation.expand_joints(spec['articulation'])}
        off = {n: round(math.dist(r, pivots.get(n, r)), 4) for n, r in winfo['roots'].items()}
        print(f'procedural wings built: {winfo["parts"]}; root to joint pivot: {off}')
    h = sha_file(out)
    a['model'] = {'path': rel(out), 'sha256': h, 'bytes': os.path.getsize(out)}
    a['articulation'] = {'date': today(), 'base_sha256': base['sha256'], 'spec_sha256': articulation.spec_hash(spec),
                         'model_sha256': h, 'joints': info['joints']}
    if a['status'] in ('remeshed', 'articulated', 'validated'):
        a['status'] = 'articulated'
    note(a, f'articulated locally: {len(info["joints"])} joints, model sha256 {h[:12]}')
    save(reg)
    print(f'{name}: {len(info["joints"])} joints ({", ".join(info["joints"])}), model sha256 {h[:12]}')
    cmd_render(load(), name, args)
    try:
        articulation.render_poses(out, spec, os.path.join(STAGING, name, 'renders', 'poses.png'),
                                  attach_dir=os.path.join(STAGING, name))
        print(f'Test poses drawn in staging/{name}/renders/poses.png.')
    except ImportError:
        print('Pillow is missing, so the pose sheet was not drawn.')
    cmd_manifest(load(), name, args)


# ---------- checks and manifest ----------
def model_path(a, name):
    p = a.get('model', {}).get('path')
    if not p:
        sys.exit(f'{name} has no model yet.')
    return os.path.join(ROOT, p)


def cmd_inspect(reg, name, args):
    path = name if name.endswith('.glb') else model_path(asset(reg, name), name)
    print(json.dumps(geometry.inspect(path), indent=2))


def cmd_render(reg, name, args):
    a = asset(reg, name)
    path = model_path(a, name)
    d = os.path.join(STAGING, name, 'renders')
    os.makedirs(d, exist_ok=True)
    spec = read_spec(name)
    marks = {}
    for lname, l in (spec.get('landmarks') or {}).items():
        for s in ([1, -1] if l.get('mirror') else [1]):
            marks.setdefault(l['view'], []).append((l['at'][0] * s, l['at'][1]))
    for v in ('front', 'side', 'back', 'top'):
        geometry.render(path, os.path.join(d, f'{v}.png'), v, title=a.get('label', name), marks=marks.get(v))
    print(f'Renders in {rel(d)}/ (front, side, back, top). Landmark rays are circled.')


def read_spec(name):
    p = os.path.join(STAGING, name, 'spec.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}


def cmd_manifest(reg, name, args):
    a = asset(reg, name)
    path = model_path(a, name)
    spec = read_spec(name)
    info = geometry.inspect(path, a.get('limits'))
    bones = set(info['rig']['bones'])
    game = spec.get('game', {})
    gb = game.get('bones', {})
    named = [gb.get('head'), gb.get('chest'), gb.get('nub')] + gb.get('tail', []) + \
        gb.get('sway', {}).get('left', []) + gb.get('sway', {}).get('right', []) + [l[0] for l in gb.get('legs', [])]
    missing = sorted({n for n in named if n and n not in bones})
    info['checks'].append(geometry._check('every bone named in spec.json game.bones exists in the rig', not missing, missing or None))
    if gb and not missing:
        # Functional rig checks, turning bones the way the game does. Ears and tips sway on Z: count vertices
        # outside the bone's own region that move more than 0.02 units (dragging the skull). Legs swing on X
        # by +-0.35 in both walking phases: count triangle edges stretched past twice their length (tearing).
        sway = gb.get('sway', {}).get('left', []) + gb.get('sway', {}).get('right', [])
        leaks = {n: geometry.leak(path, n, 'z', 0.25) for n in sway}
        bad = {k: v for k, v in leaks.items() if v > LEAK_MAX}
        info['checks'].append(geometry._check(f'swaying bones move at most {LEAK_MAX} vertices outside their own region',
                                              not bad, bad or leaks or None))
        legs = gb.get('legs', [])
        if legs:
            tears = {ph: geometry.stretch(path, {n: ('x', 0.35 * s * ph) for n, s in legs}) for ph in (1, -1)}
            info['checks'].append(geometry._check(f'stepping legs stretch at most {TEAR_MAX} edges past twice their length',
                                                  max(tears.values()) <= TEAR_MAX, tears))
        own = geometry.owned(path)
        thin = {r: own.get(gb.get(r), 0) for r in ('head', 'chest') if gb.get(r) and own.get(gb.get(r), 0) < 50}
        info['checks'].append(geometry._check('head and chest bones each carry part of the body', not thin, thin or None))
    motion_detail = None
    if spec.get('articulation') or spec.get('motions'):
        motion_checks, motion_detail = articulation.validate(path, spec, os.path.join(STAGING, name))
        info['checks'] += motion_checks
    measured = geometry.measure(path, spec.get('landmarks', {}))
    missed = sorted(k for k, v in measured.items() if not v['hit'])
    info['checks'].append(geometry._check('every landmark ray hits the surface', not missed, missed or None))
    if a.get('approvals', {}).get('shape') and a['approvals']['shape'].get('model_sha256') != info['file']['sha256']:
        info['checks'].append(geometry._check('model is the one whose shape was approved', False))
    info['ok'] = all(k['pass'] or k.get('warn') for k in info['checks'])
    if info['ok'] and a['status'] in ('rigged', 'articulated'):
        a['status'] = 'validated'
        note(a, 'validated')
        save(reg)
    man = {
        'asset': name, 'label': a.get('label'), 'kind': a.get('kind'), 'family': a.get('family'), 'status': a['status'],
        'source': {'sheet': a['sheet'], 'crop_boxes': a['crops']['boxes'], 'crop_size': a['crops'].get('size', 768),
                   'crops_approved': a.get('approvals', {}).get('crops')},
        'meshy': {k: v for k, v in a.get('meshy', {}).items()},
        'credits_spent': sum(v.get('credits', 0) for k, v in a.get('meshy', {}).items() if isinstance(v, dict) and 'credits' in v)
        + sum(x.get('credits', 0) for x in a.get('meshy', {}).get('attempts', [])),
        'file': info['file'], 'geometry': info['geometry'], 'rig': info['rig'], 'clean': info['clean'],
        'checks': info['checks'], 'ok': info['ok'],
        'landmarks': measured,
        'articulation': a.get('articulation'),
        'procedural': a.get('procedural'),
        'motions': motion_detail,
        'sockets': spec.get('sockets'),
        'game': dict(game, fit=dict(game.get('fit', {}), span=info['geometry']['height'], floor=info['geometry']['floor_y'])) if game else None,
        'approvals': a.get('approvals', {}),
        'generated': today(),
    }
    out = os.path.join(STAGING, name, 'manifest.json')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump(man, open(out, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
    print(f'{rel(out)}: {"all checks pass" if info["ok"] else "CHECKS FAILED"}')
    for c in info['checks']:
        print(('  ok   ' if c['pass'] else ('  warn ' if c.get('warn') else '  FAIL ')) + c['check'] + (f'  ({c["detail"]})' if 'detail' in c and not c['pass'] else ''))
    if not info['ok']:
        sys.exit(1)


def check_cf08_birdsong(full, a, reviewed):
    """Hash-bound equivalent checks for the approved modular CF-08 only.

    The legacy inspector measures a single primitive. For CF-08 the pinned
    evaluation GLB combines all visible parts, preserving the replay surface.
    No other asset can enter this path, and the legacy pins are untouched.
    """
    import math
    expected = {
        'repository': 'sonomaserena/character-forge', 'commit': '3d2faca',
        'assembled_sha256': '117a916ad15b5612799b42d81742ac490630066e664c68e6a295f07c956f91e9',
        'evaluation_sha256': '7c2f750f27daef2a92bbd411f1785b303da3e559b5405d14fe713669d0b21a0f',
        'report_id': '000b4968b5e1c3465fc03f72f722b4c44b5ceb949ba32aac7f92d98919d1417b',
        'manifest_sha256': 'f58d5c4c79c4737f4f1b12e1abfdd662be8c8a0e8171d12ec81fad1d339d33a6',
        'review_sha256': 'b48d27300a2c95da33dc967382d587faf54fb078541b1db470a59cd51f02ab29',
        'replay_sha256': '9d80b39238443b93c4d1ad51e9b1f053c413fe6d74960dc88f931cb209d78107',
        'directory': 'workshop/staging/resident-birdsong/cf08',
    }
    def require(condition, message):
        if not condition:
            raise ValueError(message)
    require(a.get('characterforge') == expected and reviewed.get('characterforge') == expected,
            'CF-08 evidence record differs from the reviewed pins')
    require(sha_file(full) == expected['assembled_sha256'] and os.path.getsize(full) == 763688,
            'CF-08 assembled bytes differ from owner approval')
    d = os.path.join(ROOT, expected['directory'])
    def read_pinned(name, key):
        path = os.path.join(d, name)
        require(sha_file(path) == expected[key], 'CF-08 evidence bytes differ: ' + name)
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    manifest = read_pinned('manifest.json', 'manifest_sha256')
    review = read_pinned('review.json', 'review_sha256')
    replay = read_pinned('replay.json', 'replay_sha256')
    evaluation = os.path.join(d, 'birdsong-eval.glb')
    require(sha_file(evaluation) == expected['evaluation_sha256'], 'CF-08 evaluation mesh differs')
    require(manifest['assembled']['sha256'] == expected['assembled_sha256']
            and manifest['evaluation']['sha256'] == expected['evaluation_sha256']
            and review['candidate']['assembled'] == manifest['assembled']
            and manifest['base']['facial_clips'] == 8
            and all(review['reproducible_rebuild'].values())
            and review['structure']['all_weights_valid']
            and review['structure']['eight_clips_identical']
            and review['structure']['skeleton_nodes_inverse_binds_identical']
            and review['budget']['within_target'], 'CF-08 manifest/review incomplete or inconsistent')
    require(replay['candidate_sha256'] == expected['evaluation_sha256']
            and replay['report_id'] == expected['report_id']
            and review['replay']['report_id'] == expected['report_id']
            and replay['status'] == review['replay']['status'] == 'pass'
            and review['replay']['exit_code'] == 0, 'CF-08 replay identity or status failed')
    summary = replay['measurements']['summary']
    detail = replay['measurements']['replay']['detail']
    motions, transitions = detail['motions'], detail['transitions']
    require(summary['ok'] and summary['motions'] == len(motions) == 24
            and summary['transitions'] == len(transitions) == 7 and summary['steps'] == 23
            and not summary['failed_motions'] and not summary['failed_transitions']
            and set(motions) == set(review['replay']['motions'])
            and set(transitions) == set(review['replay']['transitions'])
            and all(m['pass'] is True for m in motions.values())
            and all(steps and all(s['pass'] is True for s in steps) for steps in transitions.values())
            and sum(map(len, transitions.values())) == 23
            and all(c['pass'] is True for c in replay['measurements']['replay']['checks']),
            'CF-08 full motion/transition evidence did not pass')
    g = geometry.Glb(full)
    j = g.json
    nodes = j['nodes']
    mesh_nodes = [n for n in nodes if 'mesh' in n]
    skins = j['skins']
    require(len(skins) == 1 and len(skins[0]['joints']) == 24, 'CF-08 skeleton differs')
    require(all(nodes[i].get('rotation', [0, 0, 0, 1]) == [0, 0, 0, 1] for i in skins[0]['joints']),
            'CF-08 rest rotation differs')
    require({n.get('name') for n in mesh_nodes if 'skin' in n} == {'master_body', 'sweater', 'trousers', 'boots'},
            'CF-08 skinned component set differs')
    head = next(n for n in nodes if n.get('name') == 'Head')
    require({'hair', 'glasses', 'faceAccents', 'eyeLeft', 'eyeRight', 'glintLeft', 'glintRight',
             'browLeft', 'browRight', 'mouth'} <= {nodes[i].get('name') for i in head['children']},
            'CF-08 head attachments differ')
    require({x.get('name') for x in j['animations']} == {'Expression study', 'Blink', 'Wink', 'Neutral',
            'Happy', 'Surprise', 'Curious', 'Sleepy'} and len(j['animations']) == 8,
            'CF-08 facial clips differ')
    require(not j.get('textures') and not j.get('images'), 'CF-08 unexpected texture/image')
    triangles = 0
    for n in mesh_nodes:
        for prim in j['meshes'][n['mesh']]['primitives']:
            attrs = prim['attributes']
            require('COLOR_0' not in attrs and prim.get('mode', 4) == 4, 'CF-08 unexpected vertex colour or primitive mode')
            require('material' in prim, 'CF-08 material missing')
            count = j['accessors'][prim['indices']]['count']
            require(count % 3 == 0, 'CF-08 invalid triangle indices')
            triangles += count // 3
            if 'skin' in n:
                require('JOINTS_0' in attrs and 'WEIGHTS_0' in attrs, 'CF-08 missing skin attributes')
                weights, joints = g.accessor(attrs['WEIGHTS_0']), g.accessor(attrs['JOINTS_0'])
                require(len(weights) == len(joints) and all(
                    all(math.isfinite(v) and v >= 0 for v in row) and abs(sum(row) - 1) < 1e-4
                    and all(0 <= joint < 24 for joint in js) for row, js in zip(weights, joints)),
                    'CF-08 invalid skin weights or joint indices')
    require(triangles == manifest['assembled']['triangles'] == 14659,
            'CF-08 assembled triangle total differs')
    info = geometry.inspect(evaluation, a.get('limits'))
    require(info['ok'] and info['geometry']['triangles'] == triangles,
            'CF-08 full evaluation surface failed standard geometry checks')
    return info


def cmd_check(reg, name, args):
    """Release preflight: exact approved body and procedural assets, registered and passing."""
    problems = []
    shipped = os.path.join(ROOT, 'prototype', 'world', 'models')
    files = sorted(f for f in os.listdir(shipped) if f.endswith('.glb')) if os.path.isdir(shipped) else []
    by_path = {a.get('model', {}).get('path'): (n, a) for n, a in reg['assets'].items()}
    parts = {p['path']: (n, a, k, p) for n, a in reg['assets'].items()
             for k, p in a.get('procedural', {}).items() if isinstance(p, dict) and p.get('path')}
    present = {f'prototype/world/models/{f}' for f in files}
    for n, a in reg['assets'].items():
        if a.get('kind') == 'resident' and a.get('status') == 'integrated':
            expected = [a.get('model', {}).get('path')] + [p['path'] for p in a.get('procedural', {}).values() if isinstance(p, dict) and p.get('path')]
            for path in expected:
                if path not in present:
                    problems.append(f'{n}: approved integrated file is missing: {path}')
    for f in files:
        p = f'prototype/world/models/{f}'
        full = os.path.join(ROOT, p)
        h = sha_file(full)
        owner = parts.get(p) or by_path.get(p)
        if owner and not legacy_pinned(reg, p, h):  # legacy files are pinned by exact hash, never by a general bypass
            problems += [f'{p}: not a pinned legacy file and production readiness fails ({owner[0]}): {x}'
                         for x in readiness.problems(owner[1], ROOT)]
        if p in parts:
            n, a, k, part = parts[p]
            approval = a.get('approvals', {}).get('shape', {}).get('procedural', {}).get(k, {})
            if h != part['sha256'] or h != approval.get('sha256'):
                problems.append(f'{p}: differs from the approved procedural asset ({n})')
                continue
            if k != 'wings':
                problems.append(f'{p}: unknown procedural part kind {k}')
                continue
            g = geometry.Glb(full)
            j = g.json
            if j.get('images') or j.get('textures') or j.get('skins') or j.get('materials') or any('COLOR_0' in prim['attributes'] for mesh in j['meshes'] for prim in mesh['primitives']):
                problems.append(f'{p}: unexpected rig, texture, material or vertex colour')
            actual = procedural_wings.load_parts(full)
            if set(actual) != set(part['parts']) or any(
                len(v[0]) != part['parts'][k2]['vertices'] or len(v[1]) != part['parts'][k2]['triangles'] or set(v[2]) != {f'wrap_{i}' for i in range(1, 7)}
                for k2, v in actual.items() if k2 in part['parts']):
                problems.append(f'{p}: procedural topology or wrap stages differ from approval')
            print(f'{p}: {n}, approved procedural wing pair and wrap stages')
            continue
        if p not in by_path:
            problems.append(f'{p} is not in workshop/registry.json')
            continue
        n, a = by_path[p]
        approval = a.get('approvals', {}).get('shape', {})
        if h != a['model']['sha256']:
            problems.append(f'{p} differs from the registered model ({n})')
        if approval.get('model_sha256') not in (None, h):
            problems.append(f'{p} is not the model whose shape was approved ({n})')
        if a.get('kind') == 'resident':
            if approval.get('model_sha256') != h:
                problems.append(f'{p}: resident requires explicit shape approval')
            with open(os.path.join(STAGING, n, 'manifest.json'), encoding='utf-8') as mf:
                reviewed = json.load(mf)
            if not reviewed.get('ok') or reviewed['file']['sha256'] != h:
                problems.append(f'{p}: reviewed manifest does not match the approved model')
            if n == 'resident-birdsong' and h == '117a916ad15b5612799b42d81742ac490630066e664c68e6a295f07c956f91e9':
                try:
                    info = check_cf08_birdsong(full, a, reviewed)
                except (OSError, ValueError, KeyError, TypeError, StopIteration) as e:
                    problems.append(f'{p}: modular CharacterForge review failed: {e}')
                    continue
                print(f'{p}: {n}, {info["geometry"]["triangles"]} triangles, {info["rig"]["bone_count"]} bones, approved modular replay')
                continue
            if a.get('rig') == 'none':
                if articulation.spec_hash(read_spec(n)) != approval.get('spec_sha256'):
                    problems.append(f'{p}: articulation spec differs from approval')
            else:
                j = geometry.Glb(full).json
                expected_targets = {f'{group}_{i}' for group in ('seat', 'strideL', 'strideR') for i in range(1, 5)}
                targets = {k for m in j['meshes'] for k in m.get('extras', {}).get('targetNames', [])}
                if not expected_targets <= targets:
                    problems.append(f'{p}: missing approved humanoid corrective morphs')
        info = geometry.inspect(full, a.get('limits'))
        problems += [f'{p}: {c["check"]}' for c in info['checks'] if not c['pass'] and not c.get('warn')]
        print(f'{p}: {n}, {info["geometry"]["triangles"]} triangles, {info["rig"]["bone_count"]} bones')
    if problems:
        print('\n'.join('FAIL ' + x for x in problems))
        sys.exit(1)
    print(f'workshop check: {len(files)} shipped model/part file(s) registered, unchanged and passing.')


def cmd_readiness(reg, name, args):
    """Read-only: list exactly what blocks production. Never contacts Meshy."""
    bad = readiness.problems(asset(reg, name), ROOT)
    print(json.dumps({'asset': name, 'cleared': not bad, 'problems': bad}, indent=2))
    if bad:
        sys.exit(1)


def cmd_status(reg, name, args):
    for n, a in reg['assets'].items():
        spent = sum(v.get('credits', 0) for v in a.get('meshy', {}).values() if isinstance(v, dict))
        print(f'{n:24} {a["status"]:15} {spent:3} credits  {a.get("label", "")}')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('command', choices=['status', 'crop', 'approve', 'produce', 'generate', 'remesh', 'rig', 'articulate', 'inspect', 'render', 'manifest', 'check', 'readiness'])
    p.add_argument('asset', nargs='?')
    p.add_argument('what', nargs='?', choices=['crops', 'shape', 'production'])
    p.add_argument('--by')
    p.add_argument('--note')
    p.add_argument('--retry', help='reason for deliberately repeating a paid step')
    p.add_argument('--dry-run', action='store_true')
    args = p.parse_args()
    if args.command not in ('status', 'check') and not args.asset:
        p.error('this command needs an asset name')
    reg = load()
    if args.command in ('generate', 'remesh', 'rig'):
        run_step(reg, args.asset, args.command, args)
        if args.command == 'rig' and not args.dry_run:
            cmd_render(load(), args.asset, args)
            cmd_manifest(load(), args.asset, args)
        return
    {'status': cmd_status, 'crop': cmd_crop, 'approve': cmd_approve, 'produce': cmd_produce, 'articulate': cmd_articulate, 'inspect': cmd_inspect,
     'render': cmd_render, 'manifest': cmd_manifest, 'check': cmd_check, 'readiness': cmd_readiness}[args.command](reg, args.asset, args)


if __name__ == '__main__':
    main()
