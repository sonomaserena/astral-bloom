#!/usr/bin/env python3
"""Where Stars Hatch Asset Workshop: crops, Meshy production, checks and manifests.

Run from the repository root:  python3 workshop/workshop.py <command> [asset] [options]

  status                     every asset, its stage and what it's waiting for
  crop ASSET                 cut the approved sheet's turnaround views into staging/ASSET/crops/
  approve ASSET crops|shape --by NAME --note TEXT
                             record an owner approval (or edit approvals in the registry by hand;
                             a crop approval must repeat the exact boxes it approves)
  produce ASSET              generate -> remesh -> rig, resuming where it left off   [needs MESHY_API_KEY]
  generate|remesh|rig ASSET  one Meshy step                                          [needs MESHY_API_KEY]
     --retry "reason"        deliberately repeat a step that already has a task (costs credits again)
     --dry-run               show what would be sent and the budget check, spend nothing
  inspect ASSET|FILE         geometry and rig checks as JSON
  render ASSET               grey gridded pictures in staging/ASSET/renders/ (needs Pillow)
  manifest ASSET             write staging/ASSET/manifest.json from the registry, checks and spec.json
  check                      CI check: every shipped model is registered, unchanged and passes

Standard library only, except crop and render (Pillow). The Meshy key is read from the
MESHY_API_KEY environment variable and never written anywhere. Paid steps refuse to run without
owner-approved crops, refuse to repeat a step that already has a task unless --retry is given, keep
a credit reserve, record every task in the registry the moment Meshy accepts it, and append the
actual credits Meshy charged to docs/Meshy-Credit-Log.md.
"""
import argparse, base64, datetime, hashlib, io, json, os, re, sys, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geometry  # noqa: E402

REGISTRY = os.path.join(ROOT, 'workshop', 'registry.json')
STAGING = os.path.join(ROOT, 'workshop', 'staging')
CREDIT_LOG = os.path.join(ROOT, 'docs', 'Meshy-Credit-Log.md')
API = os.environ.get('MESHY_API_BASE', 'https://api.meshy.ai/openapi/v1')
ESTIMATE = {'generate': 20, 'remesh': 5, 'rig': 5}
LEAK_MAX, TEAR_MAX = 30, 25  # functional rig checks; see cmd_manifest
ENDPOINT = {'generate': 'multi-image-to-3d', 'remesh': 'remesh', 'rig': 'rigging'}
STAGES = ['planned', 'crops-proposed', 'crops-approved', 'generated', 'remeshed', 'rigged',
          'validated', 'shape-approved', 'integrated', 'rejected']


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
        if a['status'] in ('rigged', 'validated'):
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
    if step == 'rig' and a.get('rig', 'quadruped') not in ('biped', 'quadruped'):
        sys.exit(f'{name} has rig "{a.get("rig")}". Meshy rigs only biped or quadruped bodies; settle the rig first. Nothing was sent.')
    need = {'generate': None, 'remesh': 'generate', 'rig': 'remesh'}[step]
    if need and (m.get(need, {}).get('status') != 'SUCCEEDED'):
        sys.exit(f'{step} needs a successful {need} first.')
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
    m[step] = {'task': task, 'status': 'submitted', 'date': today()}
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
    for step in ('generate', 'remesh', 'rig'):
        if run_step(load(), name, step, args) is False:
            return
        args.retry = None
    cmd_render(load(), name, args)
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
    measured = geometry.measure(path, spec.get('landmarks', {}))
    missed = sorted(k for k, v in measured.items() if not v['hit'])
    info['checks'].append(geometry._check('every landmark ray hits the surface', not missed, missed or None))
    if a.get('approvals', {}).get('shape') and a['approvals']['shape'].get('model_sha256') != info['file']['sha256']:
        info['checks'].append(geometry._check('model is the one whose shape was approved', False))
    info['ok'] = all(k['pass'] or k.get('warn') for k in info['checks'])
    if info['ok'] and a['status'] == 'rigged':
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


def cmd_check(reg, name, args):
    """Release preflight: shipped models are registered, unchanged since approval, and pass the checks."""
    problems = []
    shipped = os.path.join(ROOT, 'prototype', 'world', 'models')
    files = sorted(f for f in os.listdir(shipped) if f.endswith('.glb')) if os.path.isdir(shipped) else []
    by_path = {a.get('model', {}).get('path'): (n, a) for n, a in reg['assets'].items()}
    for f in files:
        p = f'prototype/world/models/{f}'
        if p not in by_path:
            problems.append(f'{p} is not in workshop/registry.json')
            continue
        n, a = by_path[p]
        h = sha_file(os.path.join(ROOT, p))
        if h != a['model']['sha256']:
            problems.append(f'{p} differs from the registered model ({n})')
        if a.get('approvals', {}).get('shape', {}).get('model_sha256') not in (None, h):
            problems.append(f'{p} is not the model whose shape was approved ({n})')
        info = geometry.inspect(os.path.join(ROOT, p), a.get('limits'))
        problems += [f'{p}: {c["check"]}' for c in info['checks'] if not c['pass'] and not c.get('warn')]
        print(f'{p}: {n}, {info["geometry"]["triangles"]} triangles, {info["rig"]["bone_count"]} bones')
    if problems:
        print('\n'.join('FAIL ' + x for x in problems))
        sys.exit(1)
    print(f'workshop check: {len(files)} shipped model(s) registered, unchanged and passing.')


def cmd_status(reg, name, args):
    for n, a in reg['assets'].items():
        spent = sum(v.get('credits', 0) for v in a.get('meshy', {}).values() if isinstance(v, dict))
        print(f'{n:24} {a["status"]:15} {spent:3} credits  {a.get("label", "")}')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('command', choices=['status', 'crop', 'approve', 'produce', 'generate', 'remesh', 'rig', 'inspect', 'render', 'manifest', 'check'])
    p.add_argument('asset', nargs='?')
    p.add_argument('what', nargs='?', choices=['crops', 'shape'])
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
    {'status': cmd_status, 'crop': cmd_crop, 'approve': cmd_approve, 'produce': cmd_produce, 'inspect': cmd_inspect,
     'render': cmd_render, 'manifest': cmd_manifest, 'check': cmd_check}[args.command](reg, args.asset, args)


if __name__ == '__main__':
    main()
