"""Synthetic test meshes for the articulation pipeline. Standard library only.

make_bird() sculpts a round felt-bird stand-in as ONE closed surface, the way Meshy fuses a model: a
deformed sphere with the tuft, beak, tail, feet and (optionally) wings raised out of it. Wings that are
part of the same surface are the hard case: spreading them pulls the body skin with them.
wings=False gives the fallback sculpt, with the wings pressed flat into the body (they become separate
procedural pieces hung on attach-only wing joints).

Model space matches the workshop: +Y up, the face (beak) toward +Z, about 1.9 units tall, like Meshy's
normalised output. About 7,900 triangles, inside Button's 6,000-10,000 window.
"""
import json, math, struct

RADII = (0.72, 0.80, 0.66)


def _unit(v):
    ln = math.sqrt(sum(x * x for x in v))
    return [x / ln for x in v]


def _bumps(wings):
    b = [((0, 1, -0.1), 0.42, 0.13),          # tuft
         ((0, 0.28, 1), 0.16, 0.09),          # beak
         ((0, -0.45, -1), 0.30, 0.20),        # tail
         ((0.32, -1, 0.38), 0.12, 0.13),      # left foot
         ((-0.32, -1, 0.38), 0.12, 0.13)]     # right foot
    if wings:
        b += [((1, -0.12, 0), 0.16, 0.32), ((-1, -0.12, 0), 0.16, 0.32)]
    return [(_unit(d), a, s) for d, a, s in b]


def _radius(d, bumps):
    r = 1 / math.sqrt(sum((d[k] / RADII[k]) ** 2 for k in range(3)))
    for bd, amp, sigma in bumps:
        ang = math.acos(max(-1.0, min(1.0, sum(d[k] * bd[k] for k in range(3)))))
        r += amp * math.exp(-(ang / sigma) ** 2)
    return r


def make_bird(path, wings=True, nlat=46, nlon=88):
    bumps = _bumps(wings)
    dirs = [(0.0, 1.0, 0.0)]
    for i in range(1, nlat):
        th = math.pi * i / nlat
        for j in range(nlon):
            ph = 2 * math.pi * j / nlon
            dirs.append((math.sin(th) * math.sin(ph), math.cos(th), math.sin(th) * math.cos(ph)))
    dirs.append((0.0, -1.0, 0.0))
    pos = [[d[k] * _radius(d, bumps) for k in range(3)] for d in dirs]
    tris = []
    ring = lambda i, j: 1 + (i - 1) * nlon + (j % nlon)
    last = len(pos) - 1
    for j in range(nlon):
        tris.append((0, ring(1, j), ring(1, j + 1)))
        tris.append((last, ring(nlat - 1, j + 1), ring(nlat - 1, j)))
    for i in range(1, nlat - 1):
        for j in range(nlon):
            a, b, c, d = ring(i, j), ring(i, j + 1), ring(i + 1, j), ring(i + 1, j + 1)
            tris += [(a, c, b), (b, c, d)]
    write_glb(path, pos, tris)
    return path


def write_glb(path, pos, tris):
    """A minimal glTF 2.0 binary: one mesh with positions, normals and indices, no material."""
    nrm = [[0.0, 0.0, 0.0] for _ in pos]
    for t in tris:
        a, b, c = (pos[k] for k in t)
        u = [b[i] - a[i] for i in range(3)]
        v = [c[i] - a[i] for i in range(3)]
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        for k in t:
            for i in range(3):
                nrm[k][i] += n[i]
    nrm = [_unit(n) if any(n) else [0.0, 1.0, 0.0] for n in nrm]
    P = struct.pack('<%df' % (len(pos) * 3), *[x for p in pos for x in p])
    N = struct.pack('<%df' % (len(nrm) * 3), *[x for n in nrm for x in n])
    I = struct.pack('<%dI' % (len(tris) * 3), *[k for t in tris for k in t])
    binary = P + N + I
    js = {
        'asset': {'version': '2.0', 'generator': 'workshop/tests/birds.py'},
        'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': 'bird'}],
        'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1}, 'indices': 2}]}],
        'buffers': [{'byteLength': len(binary)}],
        'bufferViews': [{'buffer': 0, 'byteOffset': 0, 'byteLength': len(P)},
                        {'buffer': 0, 'byteOffset': len(P), 'byteLength': len(N)},
                        {'buffer': 0, 'byteOffset': len(P) + len(N), 'byteLength': len(I)}],
        'accessors': [
            {'bufferView': 0, 'componentType': 5126, 'count': len(pos), 'type': 'VEC3',
             'min': [min(p[k] for p in pos) for k in range(3)], 'max': [max(p[k] for p in pos) for k in range(3)]},
            {'bufferView': 1, 'componentType': 5126, 'count': len(nrm), 'type': 'VEC3'},
            {'bufferView': 2, 'componentType': 5125, 'count': len(tris) * 3, 'type': 'SCALAR'}],
    }
    j = json.dumps(js, separators=(',', ':')).encode()
    j += b' ' * (-len(j) % 4)
    total = 12 + 8 + len(j) + 8 + len(binary)
    with open(path, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total))
        f.write(struct.pack('<I4s', len(j), b'JSON') + j)
        f.write(struct.pack('<I4s', len(binary), b'BIN\x00') + binary)
    return path
