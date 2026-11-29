"""Fail-closed production readiness gate (workshop/PRODUCTION-READINESS.md, section 5).

One shared check used by every paid Meshy step (including dry runs and retries), local articulation of
new geometry, the read-only `readiness` report and the release check. It establishes completeness,
provenance and recorded owner approval only; people still inspect the views, clearance and plans.

A registry entry's `production_readiness` record:

  profiles      e.g. ["humanoid"]; keys of PROFILES
  method        "meshy" | "procedural" | "manual"
  canonical     {"path", "sha256", "approval"}   approved canon sheet and where it was approved
  reference     {"path", "sha256"}               exact production reference; for Meshy, the registered sheet
  checks        {"common.<key>" / "<profile>.<key>": {"result": "pass", "evidence": "..."}}
  plan          {"rig", "actions": [...], "components": [{"name", "attachment", "method"}], "scale", "collision"}
  reviewer, date
  blockers      [] when none are open
  approval      {"by", "date", "digest"}  written by `workshop.py approve ASSET production`

The approval digest covers the whole record (minus the approval itself) plus the asset's registered sheet
and rig, so any later edit to the review, reference or plan invalidates it.
"""
import hashlib, json, os

COMMON = ('canonical_scope', 'views_crop_ready', 'parts_not_fused', 'plan_resolved', 'profile_checks_no_blockers')
PROFILES = {
    'humanoid': ('a_pose', 'legs_separated', 'cuffs_hems_clearance', 'accessories_documented', 'pose_tests_identified'),
    'creature': ('neutral_views', 'appendage_strategy', 'motion_references', 'attachment_scale'),
    'wearable': ('construction_fit', 'compatibility', 'motion_clearance'),
    'prop': ('views_scale', 'interaction_surfaces', 'movable_parts'),
    'building': ('plan_section', 'scale_boundaries', 'navigation_clearance', 'placement_scope'),
}
METHODS = ('meshy', 'procedural', 'manual')
UNRESOLVED = (None, '', 'undecided', 'unresolved', 'tbd', 'unknown')


def digest(a):
    rec = {k: v for k, v in a.get('production_readiness', {}).items() if k != 'approval'}
    blob = json.dumps({'record': rec, 'sheet': a.get('sheet'), 'rig': a.get('rig')}, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(blob.encode()).hexdigest()


def _sha(path):
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def problems(a, root, method=None):
    """Every missing, failed or stale item, as plain sentences. Empty means the gate is open."""
    r = a.get('production_readiness')
    if not isinstance(r, dict):
        return ['no production_readiness record']
    out = []
    if r.get('method') not in METHODS:
        out.append(f'method must be one of {", ".join(METHODS)}')
    elif method and r['method'] != method:
        out.append(f'method is {r["method"]}, not {method}')
    profiles = r.get('profiles') or []
    if not profiles or any(p not in PROFILES for p in profiles):
        out.append(f'profiles must name at least one of {", ".join(PROFILES)}')
    for key in ('canonical', 'reference'):
        ref = r.get(key) or {}
        if not ref.get('path') or not ref.get('sha256'):
            out.append(f'{key} path/sha256 missing')
            continue
        full = os.path.join(root, ref['path'])
        if not os.path.exists(full):
            out.append(f'{key} file missing: {ref["path"]}')
        elif _sha(full) != ref['sha256']:
            out.append(f'{key} file bytes differ from the recorded sha256 (stale): {ref["path"]}')
    if not (r.get('canonical') or {}).get('approval'):
        out.append('canonical approval reference missing')
    if (r.get('method') == 'meshy' or method == 'meshy') and (r.get('reference') or {}) != {
            'path': (a.get('sheet') or {}).get('path'), 'sha256': (a.get('sheet') or {}).get('sha256')}:
        out.append('Meshy reference must be exactly the registered sheet (path and sha256)')
    checks = r.get('checks') or {}
    for key in [f'common.{c}' for c in COMMON] + [f'{p}.{c}' for p in profiles if p in PROFILES for c in PROFILES[p]]:
        c = checks.get(key)
        if not isinstance(c, dict):
            out.append(f'required check missing: {key}')
        elif c.get('result') != 'pass':
            out.append(f'required check not passed: {key} ({c.get("result")})')
        elif not c.get('evidence'):
            out.append(f'required check has no evidence: {key}')
    plan = r.get('plan') or {}
    if plan.get('rig') in UNRESOLVED:
        out.append('plan: rig/articulation strategy unresolved')
    elif r.get('method') == 'meshy' and plan['rig'] != a.get('rig'):
        out.append(f'plan: rig {plan["rig"]!r} differs from the registered rig {a.get("rig")!r}')
    if not plan.get('actions'):
        out.append('plan: intended actions missing')
    for k in ('scale', 'collision'):
        if not plan.get(k):
            out.append(f'plan: {k} missing')
    comps = plan.get('components')
    if not isinstance(comps, list):
        out.append('plan: components list missing (use [] only when the asset has no separate parts)')
    else:
        for c in comps:
            if not isinstance(c, dict) or not c.get('name') or not c.get('attachment') or c.get('method') in UNRESOLVED:
                out.append(f'plan: component unresolved: {c.get("name") if isinstance(c, dict) else c!r}')
    if not r.get('reviewer') or not r.get('date'):
        out.append('reviewer/date missing')
    if r.get('blockers'):
        out.append(f'open blockers: {"; ".join(map(str, r["blockers"]))}')
    ap = r.get('approval') or {}
    if not ap.get('by') or not ap.get('digest'):
        out.append('no owner production approval')
    elif ap['digest'] != digest(a):
        out.append('owner production approval does not match the current record, reference and plan (stale)')
    return out
