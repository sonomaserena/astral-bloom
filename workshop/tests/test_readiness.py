#!/usr/bin/env python3
"""Offline tests for the production readiness gate (workshop/PRODUCTION-READINESS.md, section 5).

python3 workshop/tests/test_readiness.py        (no network beyond a fake Meshy on 127.0.0.1, no credits)

Reuses the scratch registry and fake Meshy from test_articulation. Every refused paid command must make
zero fake-Meshy requests, dry runs included.
"""
import json, os, subprocess, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import test_articulation as T  # noqa: E402


class ReadinessGateTests(T.CommandLineTests):
    def mutate(self, name, fn):
        reg = T.load(self.path('registry.json'))
        fn(reg['assets'][name])
        T.dump(reg, self.path('registry.json'))

    def refused(self, why, *cmd):
        T.FakeMeshy.calls.clear()
        out = self.run_ws(*cmd, ok=False)
        self.assertIn('Nothing was sent', out)
        self.assertIn(why, out)
        self.assertEqual(T.FakeMeshy.calls, [], f'{cmd} contacted Meshy')
        return out

    def every_paid_entry(self, why, name='test-biped'):
        for cmd in (('produce', name), ('generate', name), ('generate', name, '--dry-run'),
                    ('generate', name, '--retry', 'again')):
            self.refused(why, *cmd)
        self.assertNotIn('Nothing was sent', self.run_ws('readiness', name, ok=False))  # read-only report
        self.assertEqual(T.FakeMeshy.calls, [])

    def test_missing_record(self):
        self.mutate('test-biped', lambda a: a.pop('production_readiness'))
        self.every_paid_entry('no production_readiness record')

    def test_missing_required_check(self):
        self.mutate('test-biped', lambda a: a['production_readiness']['checks'].pop('humanoid.a_pose'))
        self.every_paid_entry('required check missing: humanoid.a_pose')

    def test_failed_check(self):
        self.mutate('test-biped', lambda a: a['production_readiness']['checks']['common.parts_not_fused'].update(result='fail'))
        self.every_paid_entry('required check not passed: common.parts_not_fused')

    def test_unresolved_rig_and_parts(self):
        self.mutate('test-biped', lambda a: a['production_readiness']['plan']['components'][0].update(method='unresolved'))
        self.every_paid_entry("component unresolved: 'hat'")
        self.mutate('test-biped', lambda a: a['production_readiness']['plan'].update(rig='quadruped'))
        self.refused('differs from the registered rig', 'produce', 'test-biped')

    def test_stale_reference_bytes(self):
        with open(self.path('sheet.png'), 'ab') as f:
            f.write(b'changed')
        self.every_paid_entry('stale')

    def test_mismatched_approval(self):
        self.mutate('test-biped', lambda a: a['production_readiness']['approval'].update(digest='0' * 64))
        self.every_paid_entry('approval does not match')
        self.mutate('test-biped', lambda a: a['production_readiness'].pop('approval'))
        self.every_paid_entry('no owner production approval')

    def test_changed_plan_invalidates_approval(self):
        self.mutate('test-biped', lambda a: a['production_readiness']['plan']['actions'].append('sit'))
        self.every_paid_entry('approval does not match')
        # an approval cannot be recorded over a failing review either
        self.mutate('test-biped', lambda a: a['production_readiness'].update(blockers=['hands touch coat']))
        self.assertIn('open blockers', self.run_ws('approve', 'test-biped', 'production', '--by', 'Test', ok=False))

    def test_valid_gate(self):
        out = self.run_ws('readiness', 'test-biped')
        self.assertTrue(json.loads(out)['cleared'])
        self.run_ws('generate', 'test-biped', '--dry-run')
        self.assertEqual(T.FakeMeshy.calls, [])  # dry run passes the gate and still spends nothing

    def test_later_paid_steps_need_consistent_provenance(self):
        self.run_ws('generate', 'test-biped')
        self.mutate('test-biped', lambda a: a['production_readiness']['plan'].update(scale='1.7 m'))
        self.run_ws('approve', 'test-biped', 'production', '--by', 'Test')  # re-approved, but generate predates it
        self.refused('not made under the current approved reference and plan', 'remesh', 'test-biped')

    def test_submitted_task_resumes_without_new_spending(self):
        self.run_ws('generate', 'test-biped')

        def interrupted(a):
            a['meshy']['generate']['status'] = 'submitted'
            a.pop('production_readiness')
        self.mutate('test-biped', interrupted)
        T.FakeMeshy.calls.clear()
        self.assertIn('resuming', self.run_ws('generate', 'test-biped'))
        self.assertEqual(self.posts(), [])
        self.refused('no production_readiness record', 'remesh', 'test-biped')

    def test_articulate_needs_readiness(self):
        self.run_ws('produce', 'test-bird')
        self.mutate('test-bird', lambda a: a.pop('production_readiness'))
        self.assertIn('not cleared for production', self.run_ws('articulate', 'test-bird', ok=False))


for _n in [n for n in dir(T.CommandLineTests) if n.startswith('test_')]:
    if _n not in ReadinessGateTests.__dict__:
        setattr(ReadinessGateTests, _n, None)  # run in test_articulation already


class ReleaseTests(T.Scratch):
    def check(self, reg):
        T.dump(reg, self.path('registry.json'))
        env = dict(os.environ, WORKSHOP_REGISTRY=self.path('registry.json'))
        return subprocess.run([sys.executable, os.path.join(T.WS, 'workshop.py'), 'check'], env=env, cwd=T.ROOT,
                              capture_output=True, text=True)

    def test_unpinned_shipped_files_need_readiness(self):
        reg = T.load(os.path.join(T.WS, 'registry.json'))
        self.assertEqual(self.check(reg).returncode, 0)  # legacy files pass by exact pinned hash
        files = reg['legacy_release_baseline']['files']
        files.pop('prototype/world/models/resident-button-wings.glb')  # a separate model part
        files['prototype/world/models/hatchling-fox.glb'] = '0' * 64  # pin no longer matches the bytes
        r = self.check(reg)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn('resident-button-wings.glb: not a pinned legacy file', r.stdout)
        self.assertIn('hatchling-fox.glb: not a pinned legacy file', r.stdout)
        self.assertNotIn('hatchling-bear.glb: not a pinned', r.stdout)


if __name__ == '__main__':
    unittest.main(verbosity=2)
