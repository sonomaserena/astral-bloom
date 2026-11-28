#!/usr/bin/env python3
"""Apply a local correction script to a staged asset and record it in the registry.

python3 workshop/fixes/apply.py ASSET SCRIPT "what it does"          edits staging/ASSET/model.glb
python3 workshop/fixes/apply.py ASSET SCRIPT "what it does" --base   edits staging/ASSET/base.glb

Runs SCRIPT on the model, replaces it, and records the edit (with both hashes) under the asset's
local_edits. Any shape approval no longer matches the new hash, so the release and manifest checks will
require a fresh one.

--base is for assets articulated locally (rig "none"): a fix to the sculpt itself, such as pressing fused
wings into the body, goes on the unrigged base so that `workshop.py articulate` keeps it whenever the
skeleton is rebuilt. Re-run articulate afterwards.
"""
import os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import workshop as W

args = [x for x in sys.argv[1:] if x != '--base']
on_base = '--base' in sys.argv[1:]
name, script, what = args[:3]
reg = W.load()
a = W.asset(reg, name)
target = 'base' if on_base else 'model'
if on_base and not a.get('base'):
    sys.exit(f'{name} has no unrigged base model.')
rec = a[target]
src = os.path.join(W.ROOT, rec['path'])
before = W.sha_file(src)
if before != rec['sha256']:
    sys.exit(f'The staged {target} differs from the registered one; refusing to edit it.')
fd, tmp = tempfile.mkstemp(suffix='.glb'); os.close(fd)
script_path = script if os.path.isabs(script) else os.path.join(HERE, script)
subprocess.run([sys.executable, script_path, src, tmp], check=True)
os.replace(tmp, src)
after = W.sha_file(src)
rec.update(sha256=after, bytes=os.path.getsize(src))
if on_base and a.get('model', {}).get('path') == rec['path']:
    a['model'].update(sha256=after, bytes=os.path.getsize(src))
a.setdefault('local_edits', []).append({'date': W.today(), 'script': script if os.path.isabs(script) else f'workshop/fixes/{script}', 'what': what,
                                        'target': target, 'from_sha256': before, 'to_sha256': after})
W.note(a, f'local edit ({script}) on {target}: {what}; new sha256 {after[:12]}'
       + ('; re-run articulate' if on_base and a.get('articulation') else ''))
W.save(reg)
print(f'{name} {target}: {before[:12]} -> {after[:12]}')
