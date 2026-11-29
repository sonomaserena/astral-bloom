#!/usr/bin/env python3
"""Tests for the workshop's local articulation path (rig "none") and its compatibility with everything else.

python3 workshop/tests/test_articulation.py        (standard library + Pillow; about a minute; no network)

Nothing here talks to Meshy or spends credits. The produce tests run the real command line against a
scratch registry, staging folder and credit log (the WORKSHOP_* overrides) and a fake Meshy API served on
127.0.0.1, so they also prove which Meshy endpoints a rig-"none" asset can and cannot reach.
"""
import copy, hashlib, http.server, json, os, shutil, subprocess, sys, tempfile, threading, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
WS = os.path.dirname(HERE)
ROOT = os.path.dirname(WS)
sys.path[:0] = [WS, os.path.join(WS, 'fixes'), HERE]
import articulation as A  # noqa: E402
import birds  # noqa: E402
import geometry as G  # noqa: E402

TEMPLATE = os.path.join(WS, 'templates', 'button-spec.json')
BUNNY = os.path.join(ROOT, 'prototype', 'world', 'models', 'hatchling-bunny.glb')
BUNNY_SPEC = os.path.join(HERE, 'fixtures', 'bunny-articulation.json')
FLIGHT = {'wing spread (flight)', 'flight'}


def sha(p):
    with open(p, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def load(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def dump(obj, p):
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(obj, f, indent=2)


def read(p, mode='r'):
    with open(p, mode) as f:
        return f.read()


def fallback(spec):
    """The procedural-wing fallback: wing joints stay (the game hangs its wings on them) but own no skin."""
    spec = copy.deepcopy(spec)
    w = next(j for j in spec['articulation']['joints'] if j['name'] == 'wing')
    w['skin'] = False
    w.pop('region', None)
    return spec


class Scratch(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix='workshop-test-')

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def path(self, *p):
        return os.path.join(self.tmp, *p)


# ---------------------------------------------------------------- the skeleton itself
class SkeletonTests(Scratch):
    def test_template_has_the_approved_ten_joints(self):
        joints = A.expand_joints(load(TEMPLATE)['articulation'])
        self.assertEqual([j['name'] for j in joints],
                         ['body', 'chest', 'head', 'tuft.1', 'tuft.2', 'wing.L', 'wing.R', 'tail', 'foot.L', 'foot.R'])
        parent = {j['name']: j['parent'] for j in joints}
        self.assertEqual(parent, {'body': None, 'chest': 'body', 'head': 'chest', 'tuft.1': 'head', 'tuft.2': 'tuft.1',
                                  'wing.L': 'chest', 'wing.R': 'chest', 'tail': 'body', 'foot.L': 'body', 'foot.R': 'body'})
        wl, wr = (next(j for j in joints if j['name'] == n) for n in ('wing.L', 'wing.R'))
        self.assertEqual(wl['pivot'][0], -wr['pivot'][0])
        self.assertGreater(wl['pivot'][0], 0, '+X is the creature\'s own left')

    def test_bad_specs_are_refused(self):
        good = load(TEMPLATE)['articulation']
        dup = copy.deepcopy(good)
        dup['joints'].append({'name': 'head', 'parent': 'chest', 'pivot': [0, 0, 0], 'region': good['joints'][2]['region']})
        order = copy.deepcopy(good)
        order['joints'].insert(1, order['joints'].pop(3))  # tuft.1 before its parent head
        noregion = copy.deepcopy(good)
        noregion['joints'][7].pop('region')  # tail
        for bad in (dup, order, noregion):
            with self.assertRaises(ValueError):
                A.expand_joints(bad)

    def test_turn_forms_agree(self):
        """The old (axis, angle) form and the new dict form pose a model identically."""
        birds.make_bird(self.path('b.glb'), wings=False)
        A.build(self.path('b.glb'), fallback(load(TEMPLATE)), self.path('m.glb'))
        _, a, _, _ = G.pose(self.path('m.glb'), {'head': ('z', 0.3)})
        _, b, _, _ = G.pose(self.path('m.glb'), {'head': {'z': 0.3}})
        self.assertEqual(a, b)


# ---------------------------------------------------------------- on a real Meshy mesh
class HatchlingTests(Scratch):
    """The bunny hatchling's shipped Meshy mesh, its Meshy rig stripped, rebuilt by the workshop."""

    def setUp(self):
        super().setUp()
        self.spec = load(BUNNY_SPEC)
        A.strip(BUNNY, self.path('base.glb'))
        A.build(self.path('base.glb'), self.spec, self.path('model.glb'))

    def test_strip_leaves_only_the_mesh(self):
        info = G.inspect(self.path('base.glb'))
        self.assertFalse(info['rig']['skinned'])
        self.assertEqual(info['geometry']['triangles'], G.inspect(BUNNY)['geometry']['triangles'])

    def test_model_passes_every_structural_check(self):
        info = G.inspect(self.path('model.glb'), {'bones_min': 10})
        failed = [c for c in info['checks'] if not c['pass'] and not c.get('warn')]
        self.assertEqual(failed, [])
        self.assertEqual(info['rig']['bone_count'], 10)
        self.assertEqual(info['rig']['rotated_rest_bones'], [])

    def test_rest_pose_is_the_sculpt(self):
        rest, posed, _, _ = G.pose(self.path('model.glb'), {})
        base = G.Glb(self.path('base.glb')).mesh()[0]
        self.assertLess(max(max(abs(a - b) for a, b in zip(p, q)) for p, q in zip(posed, base)), 1e-5)

    def test_weights_are_normalised(self):
        g = G.Glb(self.path('model.glb'))
        prim = g.mesh()[2]
        for w in g.accessor(prim['attributes']['WEIGHTS_0']):
            self.assertAlmostEqual(sum(w), 1.0, places=5)

    def test_every_motion_and_transition_keeps_the_skin_whole(self):
        checks, detail = A.validate(self.path('model.glb'), self.spec)
        self.assertEqual([c for c in checks if not c['pass']], [])
        self.assertEqual(len(detail['motions']), len(self.spec['motions']))

    def test_rebuild_is_byte_identical(self):
        A.build(self.path('base.glb'), self.spec, self.path('again.glb'))
        self.assertEqual(sha(self.path('model.glb')), sha(self.path('again.glb')))


# ---------------------------------------------------------------- Button's motions on a synthetic bird
class BirdTests(Scratch):
    def setUp(self):
        super().setUp()
        self.spec = load(TEMPLATE)

    def test_fused_wings_take_every_gesture_but_flight(self):
        """A fused sculpt: head, tuft, puff, tail, feet, flutter, sleep wrap and clutch all hold; full flight tears.
        This is the measurement that triggers the procedural-wing fallback."""
        birds.make_bird(self.path('base.glb'), wings=True)
        A.build(self.path('base.glb'), self.spec, self.path('m.glb'))
        checks, detail = A.validate(self.path('m.glb'), self.spec)
        failed = {k for k, v in detail['motions'].items() if not v['pass']}
        self.assertEqual(failed, FLIGHT)
        motion_check = next(c for c in checks if 'motions keep the skin whole' in c['check'])
        self.assertFalse(motion_check['pass'], 'the manifest must refuse a model that cannot fly')
        for name in ('sleep', 'wing wrap (sleep)', 'wing clutch', 'guilty pebble', 'scold', 'wing flutter'):
            self.assertTrue(detail['motions'][name]['pass'], name)

    def test_procedural_wing_fallback_passes_everything(self):
        spec = fallback(self.spec)
        birds.make_bird(self.path('base.glb'), wings=False)
        A.build(self.path('base.glb'), spec, self.path('m.glb'))
        info = G.inspect(self.path('m.glb'), {'tri_min': 6000, 'tri_max': 10000, 'bones_min': 10})
        self.assertEqual([c for c in info['checks'] if not c['pass'] and not c.get('warn')], [])
        checks, detail = A.validate(self.path('m.glb'), spec)
        self.assertEqual([c for c in checks if not c['pass']], [])
        own = G.dominant(self.path('m.glb'))
        self.assertEqual((own['wing.L'], own['wing.R']), (0, 0), 'attach-only wings own no skin')
        self.assertEqual(len(detail['transitions']), 7)

    def test_triangle_window(self):
        birds.make_bird(self.path('base.glb'))
        n = G.inspect(self.path('base.glb'))['geometry']['triangles']
        self.assertTrue(6000 <= n <= 10000, n)


# ---------------------------------------------------------------- procedural wings on attach-only joints
WINGS = {"centre": [0, -0.1, 0], "azimuth": 90, "elevation": -10, "half_azimuth": 34, "half_elevation": 22, "tilt": 30,
         "taper": 0.6, "scallops": 3, "scallop_depth": 0.25, "scallop_arc": [255, 345], "thickness": 0.1, "gap": 0.004,
         "flare": 0.1, "root": [-0.3, 0.95], "rings": 8, "segments": 48, "wrap_azimuth": 36, "wrap_elevation": -14,
         "wrap_steps": 6}


class ProceduralWingTests(Scratch):
    """The pressed-wing bird wearing procedural wings, the way Button does."""

    def setUp(self):
        super().setUp()
        import procedural_wings as P
        birds.make_bird(self.path('base.glb'), wings=False)
        info = P.build(self.path('base.glb'), WINGS, self.path('wings.glb'))
        spec = fallback(load(TEMPLATE))
        w = next(j for j in spec['articulation']['joints'] if j['name'] == 'wing')
        w['pivot'] = info['roots']['wing.L']
        spec['procedural_wings'] = WINGS
        for m in spec['motions']:
            if m['name'] in ('wing wrap (sleep)', 'sleep'):
                m['pose'].update({'wing.L': {'wrap': 0.85}, 'wing.R': {'wrap': 0.85}})
            if m['name'] in ('wing clutch', 'guilty pebble'):
                m['pose'].update({'wing.L': {'wrap': 1.0}, 'wing.R': {'wrap': 1.0}})
        self.spec, self.info = spec, info
        A.build(self.path('base.glb'), spec, self.path('model.glb'))

    def test_wings_round_trip_with_their_wrap_stages(self):
        import procedural_wings as P
        parts = P.load_parts(self.path('wings.glb'))
        self.assertEqual(set(parts), {'wing.L', 'wing.R'})
        verts, tris, targets, root = parts['wing.L']
        self.assertEqual(sorted(targets), [f'wrap_{i}' for i in range(1, 7)])
        self.assertTrue(all(len(t) == len(verts) for t in targets.values()))
        self.assertIsNotNone(root)
        mirrored = parts['wing.R'][0]
        self.assertAlmostEqual(verts[0][0], -mirrored[0][0], places=1)

    def test_every_pose_and_step_keeps_the_wings_attached_and_clear(self):
        checks, detail = A.validate(self.path('model.glb'), self.spec, self.tmp)
        self.assertEqual([c for c in checks if not c['pass']], [])
        self.assertIn('procedural parts (wing.L, wing.R) stay attached', ' '.join(c['check'] for c in checks))
        flight = detail['motions']['flight']['attachments']['wing.L']
        self.assertLessEqual(flight['clipping'], A.CLIP_MAX)

    def test_wrap_closes_on_the_clutch_socket(self):
        _, rest, _, _ = G.pose(self.path('model.glb'), {})
        atts = A.load_attachments(self.spec, self.tmp)
        reach = [A.attachment_report(self.path('model.glb'), {'wing.L': {'wrap': w}, 'wing.R': {'wrap': w}}, rest, atts,
                                     self.spec['sockets'])['wing.L']['reach_clutch'] for w in (0, 0.5, 1)]
        self.assertGreater(reach[0], reach[1])
        self.assertGreater(reach[1], reach[2])

    def test_held_props_are_checked_only_where_held_and_a_loose_pebble_is_caught(self):
        spec = copy.deepcopy(self.spec)
        spec['props'] = {'pebble': {'socket': 'clutch', 'shape': 'ellipsoid', 'radii': [0.08, 0.07, 0.07], 'offset': [0, 0, 0.45]}}
        for m in spec['motions']:
            if m['name'] == 'guilty pebble':
                m['holds'] = ['pebble']
        checks, detail = A.validate(self.path('model.glb'), spec, self.tmp)
        held = next(c for c in checks if c['check'].startswith('held props'))
        self.assertFalse(held['pass'], 'a pebble floating far in front of the chest touches nothing')
        self.assertIn('props', detail['motions']['guilty pebble'])
        self.assertNotIn('props', detail['motions']['flight'])
        pos, tris = A.prop_mesh({'shape': 'box', 'size': [0.2, 0.1, 0.02]})
        self.assertTrue(len(tris) > 0 and all(abs(p[0]) <= 0.1 + 1e-9 for p in pos))

    def test_a_sunken_wing_is_caught(self):
        import procedural_wings as P
        P.build(self.path('base.glb'), dict(WINGS, gap=-0.12), self.path('wings.glb'))
        checks, _ = A.validate(self.path('model.glb'), self.spec, self.tmp)
        clear = next(c for c in checks if 'stay clear of the body' in c['check'])
        self.assertFalse(clear['pass'])


# ---------------------------------------------------------------- corrective morph targets
class CorrectiveTests(Scratch):
    RULES = {'flexion': {'LeftUpLeg': {'axis': 'x', 'full': -1.35}, 'RightUpLeg': {'axis': 'x', 'full': -1.35}},
             'sets': [{'name': 'seat', 'drive': ['min', 'LeftUpLeg', 'RightUpLeg'], 'targets': ['seat_1', 'seat_2', 'seat_3', 'seat_4']},
                      {'name': 'strideL', 'drive': ['excess', 'LeftUpLeg', 'RightUpLeg'], 'targets': ['strideL_1', 'strideL_2']}]}

    def test_weights_follow_the_hips(self):
        w = G.corrective_weights
        self.assertEqual(w(self.RULES, {}), {})
        self.assertEqual(w(self.RULES, {'LeftUpLeg': {'x': -1.35}, 'RightUpLeg': {'x': -1.35}}), {'seat_4': 1.0})
        half = w(self.RULES, {'LeftUpLeg': {'x': -0.675}, 'RightUpLeg': {'x': -0.675}})
        self.assertAlmostEqual(half['seat_2'], 1.0)
        mid = w(self.RULES, {'LeftUpLeg': {'x': -0.84375}, 'RightUpLeg': {'x': -0.84375}})  # 62.5%: between stages 2 and 3
        self.assertAlmostEqual(mid['seat_2'], 0.5)
        self.assertAlmostEqual(mid['seat_3'], 0.5)
        one = w(self.RULES, {'LeftUpLeg': {'x': -0.3375}})  # left hip alone, 25%: halfway to the first stride stage
        self.assertAlmostEqual(one['strideL_1'], 0.5)
        self.assertNotIn('seat_1', one)
        self.assertEqual(w(self.RULES, {'LeftUpLeg': {'x': 0.4}}), {}, 'a backward swing drives nothing')

    def test_sparse_targets_round_trip_and_posing_applies_them(self):
        import glbedit as E
        birds.make_bird(self.path('b.glb'), wings=False)
        A.build(self.path('b.glb'), fallback(load(TEMPLATE)), self.path('m.glb'))
        g = E.Edit(self.path('m.glb'))
        n = len(g.read(g.attr('POSITION')))
        delta = [[0.0, 0.0, 0.0] for _ in range(n)]
        delta[5], delta[77] = [0.0, 0.1, 0.0], [0.02, 0.0, -0.03]
        acc = g.append_sparse_accessor(delta, 5126, 'VEC3')
        g.prim['targets'] = [{'POSITION': acc}]
        mesh = g.json['meshes'][g.json['nodes'][g.mesh_node]['mesh']]
        mesh['extras'] = {'targetNames': ['seat_1'], 'correctives': {  # the bird has feet, not hips: drive by them
            'flexion': {'foot.L': {'axis': 'x', 'full': -0.5}, 'foot.R': {'axis': 'x', 'full': -0.5}},
            'sets': [{'name': 'seat', 'drive': ['min', 'foot.L', 'foot.R'], 'targets': ['seat_1']}]}}
        g.save(self.path('c.glb'))
        gl = G.Glb(self.path('c.glb'))
        back = gl.accessor(acc)
        self.assertEqual(gl.json['accessors'][acc]['sparse']['count'], 2)
        self.assertAlmostEqual(back[5][1], 0.1, places=6)
        self.assertEqual(back[6], (0.0, 0.0, 0.0))
        rest, at_rest, _, _ = G.pose(self.path('c.glb'), {})
        self.assertLess(max(abs(a - b) for p, q in zip(rest, at_rest) for a, b in zip(p, q)), 1e-6, 'weight 0 leaves the rest pose alone')
        # bent so the seat weight is 1: the target is added before skinning; a body-only vertex shows it directly
        _, plain, _, _ = G.pose(self.path('m.glb'), {'foot.L': {'x': -0.5}, 'foot.R': {'x': -0.5}})
        _, fixed, _, _ = G.pose(self.path('c.glb'), {'foot.L': {'x': -0.5}, 'foot.R': {'x': -0.5}})
        moved = [k for k in range(n) if max(abs(a - b) for a, b in zip(plain[k], fixed[k])) > 1e-6]
        self.assertEqual(sorted(moved), [5, 77])


# ---------------------------------------------------------------- the command line, with a fake Meshy
class FakeMeshy(http.server.BaseHTTPRequestHandler):
    calls, files, spent = [], {}, [0]
    CREDITS = {'multi-image-to-3d': 20, 'remesh': 5, 'rigging': 5}

    def log_message(self, *a):
        pass

    def reply(self, obj, raw=None):
        body = raw if raw is not None else json.dumps(obj).encode()
        self.send_response(200)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        self.rfile.read(n)
        kind = self.path.strip('/').split('/')[0]
        FakeMeshy.calls.append(('POST', kind))
        self.reply({'result': f'{kind}-task-0000000000'})

    def do_GET(self):
        parts = self.path.strip('/').split('/')
        FakeMeshy.calls.append(('GET', parts[0]))
        if parts[0] == 'balance':
            return self.reply({'balance': 980 - FakeMeshy.spent[0]})
        if parts[0] == 'files':
            return self.reply(None, raw=read(FakeMeshy.files[parts[1]], 'rb'))
        kind = parts[0]
        FakeMeshy.spent[0] += 0 if any(c == ('GET', kind) for c in FakeMeshy.calls[:-1]) else FakeMeshy.CREDITS[kind]
        t = {'status': 'SUCCEEDED', 'consumed_credits': FakeMeshy.CREDITS[kind]}
        base = f'http://127.0.0.1:{self.server.server_port}/files/'
        if kind == 'remesh':
            t['model_urls'] = {'glb': base + 'remeshed'}
        if kind == 'rigging':
            t['result'] = {'rigged_character_glb_url': base + 'rigged'}
        self.reply(t)


class CommandLineTests(Scratch):
    @classmethod
    def setUpClass(cls):
        cls.server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), FakeMeshy)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        super().setUp()
        FakeMeshy.calls.clear()
        FakeMeshy.spent[0] = 0
        from PIL import Image, ImageDraw
        sheet = self.path('sheet.png')
        im = Image.new('RGB', (900, 300), (252, 236, 218))
        d = ImageDraw.Draw(im)
        for x in (150, 450, 750):
            d.ellipse([x - 80, 60, x + 80, 260], fill=(160, 80, 60))
        im.save(sheet)
        birds.make_bird(self.path('remeshed.glb'), wings=False)
        A.build(self.path('remeshed.glb'), fallback(load(TEMPLATE)), self.path('rigged.glb'))
        FakeMeshy.files = {'remeshed': self.path('remeshed.glb'), 'rigged': self.path('rigged.glb')}
        boxes = {'front': [60, 40, 240, 280], 'side': [360, 40, 540, 280], 'back': [660, 40, 840, 280]}
        entry = lambda rig, **kw: dict({'label': f'Test ({rig})', 'kind': 'resident', 'status': 'planned', 'rig': rig,
                                        'sheet': {'path': sheet, 'sha256': sha(sheet)},
                                        'crops': {'size': 256, 'boxes': boxes}, 'target_triangles': 8000,
                                        'limits': {'tri_min': 6000, 'tri_max': 10000, 'bones_min': 10}, 'history': []}, **kw)
        reg = {'about': 'scratch registry for workshop tests', 'version': 1, 'budget': {'reserve_credits': 100},
               'assets': {'test-bird': entry('none'), 'test-biped': entry('biped'), 'test-undecided': entry('undecided')}}
        dump(reg, self.path('registry.json'))
        shutil.copy(os.path.join(ROOT, 'docs', 'Meshy-Credit-Log.md'), self.path('credits.md'))
        os.makedirs(self.path('staging'))
        self.env = dict(os.environ, WORKSHOP_REGISTRY=self.path('registry.json'), WORKSHOP_STAGING=self.path('staging'),
                        WORKSHOP_CREDIT_LOG=self.path('credits.md'), MESHY_API_KEY='test-not-a-real-key',
                        MESHY_API_BASE=f'http://127.0.0.1:{self.server.server_port}',
                        NO_PROXY='127.0.0.1,localhost', no_proxy='127.0.0.1,localhost')
        for n in ('test-bird', 'test-biped', 'test-undecided'):
            self.run_ws('approve', n, 'crops', '--by', 'Test')

    def run_ws(self, *args, ok=True, script=None):
        cmd = [sys.executable, script or os.path.join(WS, 'workshop.py'), *args]
        r = subprocess.run(cmd, env=self.env, cwd=ROOT, capture_output=True, text=True)
        if ok and r.returncode:
            self.fail(f'{args} failed:\n{r.stdout}\n{r.stderr}')
        if not ok:
            self.assertNotEqual(r.returncode, 0, f'{args} should have been refused:\n{r.stdout}')
        return r.stdout + r.stderr

    def reg(self, name):
        return load(self.path('registry.json'))['assets'][name]

    def posts(self):
        return [k for m, k in FakeMeshy.calls if m == 'POST']

    def test_rig_none_generates_and_remeshes_but_never_rigs(self):
        out = self.run_ws('rig', 'test-bird', ok=False)
        self.assertIn('never sent to Meshy', out)
        self.assertEqual(FakeMeshy.calls, [])
        self.run_ws('produce', 'test-bird')
        self.assertEqual(self.posts(), ['multi-image-to-3d', 'remesh'])
        self.assertNotIn('rigging', [k for _, k in FakeMeshy.calls])
        a = self.reg('test-bird')
        self.assertEqual(a['status'], 'remeshed')
        self.assertEqual(a['base']['sha256'], sha(self.path('remeshed.glb')))
        self.assertEqual(a['model']['sha256'], a['base']['sha256'])
        log = read(self.path('credits.md'))
        self.assertEqual(log.count('Test (none)'), 2)
        self.assertTrue(os.path.exists(self.path('staging', 'test-bird', 'renders', 'front.png')))
        # Running produce again pays for nothing.
        FakeMeshy.calls.clear()
        self.assertIn('nothing to pay for', self.run_ws('produce', 'test-bird'))
        self.assertEqual(self.posts(), [])

    def test_articulate_builds_validates_and_guards(self):
        self.run_ws('produce', 'test-bird')
        self.assertIn('no "articulation" block', self.run_ws('articulate', 'test-bird', ok=False))
        shutil.copy(TEMPLATE, self.path('staging', 'test-bird', 'spec.json'))
        spec = fallback(load(TEMPLATE))
        dump(spec, self.path('staging', 'test-bird', 'spec.json'))
        out = self.run_ws('articulate', 'test-bird')
        self.assertIn('all checks pass', out)
        a = self.reg('test-bird')
        self.assertEqual(a['status'], 'validated')
        self.assertEqual(a['articulation']['base_sha256'], a['base']['sha256'])
        self.assertEqual(a['articulation']['model_sha256'], a['model']['sha256'])
        self.assertEqual(len(a['articulation']['joints']), 10)
        man = load(self.path('staging', 'test-bird', 'manifest.json'))
        self.assertTrue(man['ok'])
        self.assertEqual(set(man['sockets']), {'beak', 'clutch'})
        self.assertEqual(len(man['motions']['motions']), 22)
        self.assertTrue(os.path.exists(self.path('staging', 'test-bird', 'renders', 'poses.png')))
        # A local fix to the sculpt goes on the base and survives re-articulation.
        fix = self.path('nudge.py')
        with open(fix, 'w') as f:
            f.write('import sys, json\nsys.path.insert(0, %r)\nimport glbedit as E\n'
                    'g = E.Edit(sys.argv[1]); g.json["asset"]["extras"] = {"nudged": True}; g.save(sys.argv[2])\n'
                    % os.path.join(WS, 'fixes'))
        self.run_ws('test-bird', fix, 'test fix on the base', '--base', script=os.path.join(WS, 'fixes', 'apply.py'))
        a = self.reg('test-bird')
        self.assertEqual(a['local_edits'][-1]['target'], 'base')
        self.assertNotEqual(a['base']['sha256'], a['articulation']['base_sha256'])
        self.run_ws('articulate', 'test-bird')
        self.assertEqual(self.reg('test-bird')['articulation']['base_sha256'], self.reg('test-bird')['base']['sha256'])
        # A base that no longer matches the registry is refused.
        with open(self.path('staging', 'test-bird', 'base.glb'), 'ab') as f:
            f.write(b'\0\0\0\0')
        self.assertIn('differs from the registered one', self.run_ws('articulate', 'test-bird', ok=False))
        # A fused model that can't fly fails the manifest and is not validated.
        birds.make_bird(self.path('fused.glb'), wings=True)
        shutil.copy(self.path('fused.glb'), self.path('staging', 'test-bird', 'base.glb'))
        reg = load(self.path('registry.json'))
        reg['assets']['test-bird']['base']['sha256'] = sha(self.path('fused.glb'))
        reg['assets']['test-bird']['status'] = 'remeshed'
        dump(reg, self.path('registry.json'))
        shutil.copy(TEMPLATE, self.path('staging', 'test-bird', 'spec.json'))
        out = self.run_ws('articulate', 'test-bird', ok=False)
        self.assertIn('FAIL all 22 motions keep the skin whole', out)
        self.assertEqual(self.reg('test-bird')['status'], 'articulated')

    def test_articulated_shape_approval_and_lock(self):
        self.run_ws('produce', 'test-bird')
        dump(fallback(load(TEMPLATE)), self.path('staging', 'test-bird', 'spec.json'))
        self.run_ws('articulate', 'test-bird')
        self.run_ws('approve', 'test-bird', 'shape', '--by', 'Test')
        a = self.reg('test-bird')
        self.assertEqual(a['status'], 'shape-approved')
        self.assertEqual(a['approvals']['shape']['model_sha256'], a['model']['sha256'])
        self.assertIn('Ask Serena first', self.run_ws('articulate', 'test-bird', ok=False))

    def test_biped_path_is_unchanged(self):
        self.run_ws('produce', 'test-biped')
        self.assertEqual(self.posts(), ['multi-image-to-3d', 'remesh', 'rigging'])
        a = self.reg('test-biped')
        self.assertEqual(a['status'], 'validated')
        self.assertNotIn('base', a)
        self.assertEqual(a['model']['sha256'], sha(self.path('rigged.glb')))
        self.assertIn('rig "biped"', self.run_ws('articulate', 'test-biped', ok=False))

    def test_unsettled_rig_is_refused_before_any_spending(self):
        out = self.run_ws('produce', 'test-undecided', ok=False)
        self.assertIn('Nothing was sent', out)
        self.assertEqual(FakeMeshy.calls, [])


# ---------------------------------------------------------------- nothing already shipped changes
class CompatibilityTests(Scratch):
    def test_release_check_still_passes(self):
        r = subprocess.run([sys.executable, os.path.join(WS, 'workshop.py'), 'check'], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn('4 shipped model(s) registered, unchanged and passing', r.stdout)

    def test_hatchling_manifests_recompute_identically(self):
        """Every check in each integrated hatchling's committed manifest recomputes identically.

        The axolotl's manifest predates the functional rig checks (the hatchling-axolotl entry was integrated
        before they existed), so a fresh run adds those checks; the checks it does record still match. The
        same holds with the code before local articulation was added, verified when this test was written.
        """
        reg = load(os.path.join(WS, 'registry.json'))
        names = [n for n, a in reg['assets'].items() if a.get('kind') == 'hatchling' and a['status'] == 'integrated']
        self.assertEqual(len(names), 4)
        shutil.copy(os.path.join(WS, 'registry.json'), self.path('registry.json'))
        for n in names:
            os.makedirs(self.path('staging', n))
            shutil.copy(os.path.join(WS, 'staging', n, 'spec.json'), self.path('staging', n, 'spec.json'))
        env = dict(os.environ, WORKSHOP_REGISTRY=self.path('registry.json'), WORKSHOP_STAGING=self.path('staging'),
                   WORKSHOP_CREDIT_LOG=self.path('nope.md'))
        for n in names:
            r = subprocess.run([sys.executable, os.path.join(WS, 'workshop.py'), 'manifest', n], env=env, cwd=ROOT,
                               capture_output=True, text=True)
            old = load(os.path.join(WS, 'staging', n, 'manifest.json'))
            new = load(self.path('staging', n, 'manifest.json'))
            recomputed = {c['check']: c for c in new['checks']}
            for c in old['checks']:
                self.assertEqual(recomputed.get(c['check']), c, n)
            if n != 'hatchling-axolotl':
                self.assertEqual(new['checks'], old['checks'], n)
                self.assertEqual(r.returncode, 0, n)
            self.assertEqual(new['game'], old['game'], n)
            self.assertIsNone(new['motions'], n)
        self.assertEqual(load(self.path('registry.json')), reg, 'statuses and approvals untouched')


if __name__ == '__main__':
    unittest.main(verbosity=2)
