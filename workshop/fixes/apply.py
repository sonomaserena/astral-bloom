#!/usr/bin/env python3
"""Apply a local correction script to a staged asset and record it in the registry.

python3 workshop/fixes/apply.py ASSET SCRIPT "what it does"
Runs SCRIPT on staging/ASSET/model.glb, replaces the model, and records the edit (with both hashes)
under the asset's local_edits. Any shape approval no longer matches the new hash, so the release
and manifest checks will require a fresh one.
"""
import os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import workshop as W

name, script, what = sys.argv[1:4]
reg = W.load()
a = W.asset(reg, name)
src = os.path.join(W.ROOT, a['model']['path'])
before = W.sha_file(src)
if before != a['model']['sha256']:
    sys.exit('The staged model differs from the registered one; refusing to edit it.')
fd, tmp = tempfile.mkstemp(suffix='.glb'); os.close(fd)
subprocess.run([sys.executable, os.path.join(HERE, script), src, tmp], check=True)
os.replace(tmp, src)
after = W.sha_file(src)
a['model'].update(sha256=after, bytes=os.path.getsize(src))
a.setdefault('local_edits', []).append({'date': W.today(), 'script': f'workshop/fixes/{script}', 'what': what,
                                        'from_sha256': before, 'to_sha256': after})
W.note(a, f'local edit ({script}): {what}; new model sha256 {after[:12]}')
W.save(reg)
print(f'{name}: {before[:12]} -> {after[:12]}')
