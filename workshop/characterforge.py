"""Hash-bound release path for modular CharacterForge residents (first: CF-08 Mrs. Birdsong).

A registry entry opts in with a `characterforge` record naming the exact model SHA-256. Only that exact file
takes this path; every other asset keeps the existing checks unchanged. The path:

  * inspects the whole modular character (every mesh and primitive, all materials), not just the first mesh;
  * replaces the legacy seat/stride corrective-morph requirement with the CharacterForge evidence it stands in
    for: the unchanged pinned 24-motion / 7-transition Workshop replay on the evaluation mesh of every visible
    triangle, plus CharacterForge's component manifest, both copied here and pinned by SHA-256;
  * requires the CF-06B face meshes and eight named facial clips the game uses.
"""
import json, os

import geometry

FACE_MESHES = ('eyeLeft', 'eyeRight', 'glintLeft', 'glintRight', 'browLeft', 'browRight', 'mouth')
CLIPS = ('Expression study', 'Blink', 'Wink', 'Neutral', 'Happy', 'Surprise', 'Curious', 'Sleepy')


def applies(a, h):
    cf = a.get('characterforge')
    return isinstance(cf, dict) and cf.get('model_sha256') == h


def _sha(path):
    import hashlib
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def inspect(path, limits=None, components=()):
    """The geometry.inspect checks, measured across every mesh primitive of the modular character."""
    limits = dict({'tri_min': 8000, 'tri_max': 15000, 'bones_min': 20, 'bytes_max': 2_500_000}, **(limits or {}))
    g = geometry.Glb(path); j = g.json
    nodes = j.get('nodes', []); skins = j.get('skins', [])
    bones = [nodes[k].get('name', f'#{k}') for k in skins[0]['joints']] if skins else []
    rotated = [nodes[k].get('name') for k in (skins[0]['joints'] if skins else [])
               if any(abs(x - y) > 1e-6 for x, y in zip(nodes[k].get('rotation', (0, 0, 0, 1)), (0, 0, 0, 1)))]
    tris = verts = 0; colours = False; skinned_meshes = []; per_mesh = {}
    for nd in nodes:
        if 'mesh' not in nd:
            continue
        m = j['meshes'][nd['mesh']]; n = 0
        for prim in m['primitives']:
            count = j['accessors'][prim['indices']]['count'] if 'indices' in prim else j['accessors'][prim['attributes']['POSITION']]['count']
            n += count // 3; verts += j['accessors'][prim['attributes']['POSITION']]['count']
            colours |= 'COLOR_0' in prim['attributes']
        tris += n; per_mesh[nd.get('name', m.get('name'))] = n
        if 'skin' in nd:
            skinned_meshes.append(nd.get('name'))
    body = next(nd for nd in nodes if nd.get('name') == 'master_body')
    bprim = j['meshes'][body['mesh']]['primitives'][0]
    pos = g.accessor(bprim['attributes']['POSITION'])
    lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
    names = set(per_mesh)
    missing = sorted(set(components) - names)
    clips = [x.get('name') for x in j.get('animations', [])]
    info = {
        'file': {'path': path, 'sha256': g.sha256, 'bytes': g.bytes},
        'geometry': {'triangles': tris, 'vertices': verts, 'per_mesh_triangles': per_mesh, 'height': round(hi[1] - lo[1], 4),
                     'floor_y': round(lo[1], 4), 'bounds_min': [round(x, 4) for x in lo], 'bounds_max': [round(x, 4) for x in hi],
                     'measured': 'all mesh primitives of the modular character (visible body faces, CF-06B face, components)'},
        'rig': {'skinned': bool(skins), 'bones': bones, 'bone_count': len(bones), 'rotated_rest_bones': rotated,
                'skinned_meshes': skinned_meshes, 'weights': 'JOINTS_0' in bprim['attributes'] and 'WEIGHTS_0' in bprim['attributes']},
        'clean': {'materials': len(j.get('materials', [])), 'textures': len(j.get('textures', [])), 'images': len(j.get('images', [])),
                  'vertex_colours': colours, 'animations': len(clips), 'clips': clips},
    }
    c = info['geometry'], info['rig'], info['clean']
    info['checks'] = [
        geometry._check('triangles within %d-%d across the whole modular character' % (limits['tri_min'], limits['tri_max']),
                        limits['tri_min'] <= tris <= limits['tri_max'], tris),
        geometry._check('rigged with skin weights', c[1]['skinned'] and c[1]['weights']),
        geometry._check('at least %d bones' % limits['bones_min'], c[1]['bone_count'] >= limits['bones_min'], c[1]['bone_count']),
        geometry._check('bones rest unrotated (the game animates from identity)', not rotated, rotated[:6]),
        geometry._check('no textures or images (the game supplies all finish)', not c[2]['textures'] and not c[2]['images']),
        geometry._check('no vertex colours', not colours),
        geometry._check('file under %d bytes' % limits['bytes_max'], g.bytes <= limits['bytes_max'], g.bytes),
        geometry._check('every registered component mesh is present', not missing, missing or None),
        geometry._check('CF-06B face meshes present', set(FACE_MESHES) <= names, sorted(set(FACE_MESHES) - names) or None),
        geometry._check('eight named facial clips present', clips == list(CLIPS), clips),
    ]
    info['ok'] = all(k['pass'] or k.get('warn') for k in info['checks'])
    return info


def problems(a, root, h):
    """Evidence that replaces the legacy corrective requirement for this exact model."""
    cf = a.get('characterforge') or {}
    out = []
    if cf.get('model_sha256') != h:
        return [f'characterforge record does not name this model ({h[:12]})']
    ev = cf.get('evidence') or {}
    docs = {}
    for key in ('replay', 'manifest'):
        e = ev.get(key) or {}
        full = os.path.join(root, e.get('path', ''))
        if not e.get('path') or not os.path.exists(full):
            out.append(f'characterforge {key} evidence missing')
        elif _sha(full) != e.get('sha256'):
            out.append(f'characterforge {key} evidence differs from its pinned sha256')
        else:
            docs[key] = json.load(open(full, encoding='utf-8'))
    rep = docs.get('replay')
    if rep:
        s = rep.get('measurements', {}).get('summary', {})
        if rep.get('report_id') != cf.get('replay_report'):
            out.append('replay report id differs from the record')
        if rep.get('candidate_sha256') != cf.get('evaluation_sha256'):
            out.append('replay was not run on the recorded evaluation mesh')
        if rep.get('status') != 'pass' or not s.get('ok') or s.get('motions') != 24 or s.get('transitions') != 7 \
                or s.get('failed_motions') or s.get('failed_transitions'):
            out.append('replay does not pass all 24 motions and 7 transitions')
        if rep.get('revision') != cf.get('client_revision'):
            out.append('replay ran against a different pinned Workshop revision')
    man = docs.get('manifest')
    if man:
        if man.get('assembled', {}).get('sha256') != h:
            out.append('CharacterForge manifest describes a different assembled model')
        if man.get('evaluation', {}).get('sha256') != cf.get('evaluation_sha256'):
            out.append('CharacterForge manifest names a different evaluation mesh')
    return out


def manifest(a, name, path, root):
    """Reviewed staging manifest for a modular CharacterForge resident (written by `workshop.py manifest`)."""
    info = inspect(path, a.get('limits'), a['characterforge'].get('components', ()))
    bad = problems(a, root, info['file']['sha256'])
    info['checks'].append(geometry._check('CharacterForge replay and component evidence verified for this exact model', not bad, bad or None))
    if a.get('approvals', {}).get('shape', {}).get('model_sha256') != info['file']['sha256']:
        info['checks'].append(geometry._check('model is the one whose shape was approved', False))
    info['ok'] = all(k['pass'] or k.get('warn') for k in info['checks'])
    rep = json.load(open(os.path.join(root, a['characterforge']['evidence']['replay']['path']), encoding='utf-8'))
    det = rep['measurements']['replay']['detail']
    return {'asset': name, 'label': a.get('label'), 'kind': a.get('kind'), 'status': a.get('status'),
            'source': {'characterforge': {k: v for k, v in a['characterforge'].items() if k != 'evidence'}, 'evidence': a['characterforge']['evidence']},
            'file': info['file'], 'geometry': info['geometry'], 'rig': info['rig'], 'clean': info['clean'],
            'checks': info['checks'], 'ok': info['ok'],
            'motions': {'source': 'CharacterForge pinned replay on the evaluation mesh of every visible triangle', 'report_id': rep['report_id'],
                        'summary': rep['measurements']['summary'], 'detail': det},
            'approvals': a.get('approvals', {})}
