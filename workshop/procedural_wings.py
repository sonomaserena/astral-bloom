"""Procedural felt wings for a creature whose sculpted wings were pressed into its body (Button first).

Each wing is a closed felt pillow: a teardrop outline that narrows toward the shoulder and ends in rounded
feather scallops, laid over the patch of the body where the sculpted wing stood, with a lens-shaped
thickness that rounds off at the rim. The inner face follows the body's surface at rest, so the folded wing
sits where the sculpt's wing sat. The left wing (+X, the creature's own left) is built from the parameters
and the right is its mirror. Each wing hangs rigidly on its attach-only joint (wing.L, wing.R) and turns
about the joint's pivot, which build() places at the wing's root on the body.

Parameters (spec.json "procedural_wings"), angles in degrees, seen from `centre` inside the body:
  azimuth, elevation          the outline's centre: azimuth 0 is straight ahead (+Z), 90 is the left side
  half_azimuth, half_elevation  the outline's half-size
  tilt                        turns the outline so the tip points down and back
  taper                       how much narrower the top (shoulder) end is
  scallops, scallop_depth, scallop_arc   rounded feather tips along part of the rim
  thickness, gap, flare       the pillow's thickness, its gap above the body, extra outward lift toward the tip
  root                        [u, v] in the outline's own units: where the wing hinges on the body
  wrap_azimuth, wrap_elevation  where the outline's centre slides to in the "wrap" shape: the same wing
                              rebuilt further forward around the body, hugging the belly, for clutching and
                              sleeping (a rigid wing hinged at its root can't reach the chest without
                              passing through it). Stored as wrap_steps morph targets (wrap_1 ... wrap_N),
                              evenly spaced around the body, so blending between neighbours follows the body's
                              curve instead of cutting through it. A pose's "wrap" (0 to 1) picks the pair:
                              wrap w sits between target floor(wN) and the next (target 0 is the folded wing).
                              The joint's turn applies on top.
  shape                       "ellipse" (default) or "teardrop": the outline narrows steadily from its rounded
                              bottom to a rounded top at the shoulder, by `taper`
  pad                         thickness profile exponent: 2 (default) is a lens; 4 or more is a padded pillow,
                              full across the middle and rounding off near the rim
  scallop_round               feather scallop profile exponent: 2 (default) gives pointed notches; about 0.6
                              gives rounded lobes like stitched felt feathers
  rings, segments             mesh density

Standard library only. build() writes a GLB with one mesh per wing, in model space at rest.
"""
import math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'fixes')]
import geometry as G  # noqa: E402
import glbedit as E  # noqa: E402

STEP = 3


def _dir(az, el):
    a, e = math.radians(az), math.radians(el)
    return (math.cos(e) * math.sin(a), math.sin(e), math.cos(e) * math.cos(a))


def body_radius(pos, centre):
    """Outermost body radius by direction from centre, on a STEP-degree grid, gaps filled from neighbours."""
    nt, np_ = 360 // STEP, 180 // STEP
    R = [[0.0] * np_ for _ in range(nt)]
    for p in pos:
        x, y, z = p[0] - centre[0], p[1] - centre[1], p[2] - centre[2]
        r = math.sqrt(x * x + y * y + z * z) or 1e-9
        az, el = math.degrees(math.atan2(x, z)), math.degrees(math.asin(max(-1.0, min(1.0, y / r))))
        i, j = int((az + 180) // STEP) % nt, min(np_ - 1, int((el + 90) // STEP))
        R[i][j] = max(R[i][j], r)
    holes = [(i, j) for i in range(nt) for j in range(np_) if R[i][j] == 0]
    for _ in range(200):
        for i, j in holes:
            nb = [R[(i + di) % nt][j + dj] for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= j + dj < np_ and R[(i + di) % nt][j + dj]]
            if nb:
                R[i][j] = sum(nb) / len(nb)

    def sample(az, el):
        u = (az + 180) / STEP - 0.5
        v = min(max((el + 90) / STEP - 0.5, 0), np_ - 1.0001)
        i0, j0 = math.floor(u), math.floor(v)
        fu, fv = u - i0, v - j0
        g = lambda i, j: R[i % nt][min(np_ - 1, j)]
        return (g(i0, j0) * (1 - fu) * (1 - fv) + g(i0 + 1, j0) * fu * (1 - fv)
                + g(i0, j0 + 1) * (1 - fu) * fv + g(i0 + 1, j0 + 1) * fu * fv)
    return sample


def _outline(alpha, w):
    """Outline radius (1 = the plain ellipse) at polar angle alpha in degrees: scallops along scallop_arc."""
    a0, a1 = w['scallop_arc']
    s = ((alpha - a0) % 360) / ((a1 - a0) % 360 or 360)
    if 0 <= s <= 1:
        window = math.sin(math.pi * s) ** 0.5
        return 1 + w['scallop_depth'] * window * abs(math.sin(math.pi * w['scallops'] * s)) ** w.get('scallop_round', 2)
    return 1.0


def _local_to_angles(u, v, w):
    """Outline coordinates (u across, v up) to azimuth/elevation for the left wing."""
    if w.get('shape', 'ellipse') == 'teardrop':
        u = u * (1 - w['taper'] * (v + 1) / 2)
    else:
        u = u * (1 - w['taper'] * max(0.0, v))
    t = math.radians(w['tilt'])
    ur, vr = u * math.cos(t) - v * math.sin(t), u * math.sin(t) + v * math.cos(t)
    return w['azimuth'] + ur * w['half_azimuth'], w['elevation'] + vr * w['half_elevation']


def build(base_glb, w, out_glb):
    pos = G.Glb(base_glb).mesh()[0]
    C = w['centre']
    Rb = body_radius(pos, C)
    K, M = w['rings'], w['segments']

    def point(u, v, d, side, outer, shift=(0.0, 0.0)):
        az, el = _local_to_angles(u, v, w)
        az, el = az + shift[0], el + shift[1]
        r = Rb(side * az, el) + w['gap'] + w['flare'] * max(0.0, -v) * d  # each side hugs its own half of the body
        if outer:
            r += w['thickness'] * math.sqrt(max(0.0, 1 - d ** w.get('pad', 2)))
        x, y, z = _dir(az, el)
        return [C[0] + side * r * x, C[1] + r * y, C[2] + r * z]

    shift = (w.get('wrap_azimuth', w['azimuth']) - w['azimuth'], w.get('wrap_elevation', w['elevation']) - w['elevation'])
    parts, roots = [], {}
    for name, side in (('wing.L', 1), ('wing.R', -1)):
        N = w.get('wrap_steps', 6)
        verts, staged, index = [], [[] for _ in range(N)], {}

        def vid(key, args):
            if key not in index:
                index[key] = len(verts)
                verts.append(point(*args))
                for s in range(N):
                    f = (s + 1) / N
                    staged[s].append(point(*args, shift=(shift[0] * f, shift[1] * f)))
            return index[key]
        for face in ('outer', 'inner'):
            vid((face, 0, 0), (0, 0, 0, side, face == 'outer'))
            for k in range(1, K + 1):
                d = k / K
                for m in range(M):
                    a = 360 * m / M
                    rho = d * _outline(a, w)
                    key = ('rim', k, m) if k == K else (face, k, m)
                    vid(key, (rho * math.cos(math.radians(a)), rho * math.sin(math.radians(a)), d, side, face == 'outer'))
        tris = []
        for face in ('outer', 'inner'):
            ring = lambda k, m: index[('rim', k, m % M)] if k == K else index[(face, k, m % M)]
            for m in range(M):
                tris.append((index[(face, 0, 0)], ring(1, m), ring(1, m + 1)))
            for k in range(1, K):
                for m in range(M):
                    a, b, c, d = ring(k, m), ring(k, m + 1), ring(k + 1, m), ring(k + 1, m + 1)
                    tris += [(a, c, b), (b, c, d)]
            # wind each face outward: the outer face away from the body, the inner face toward it
            start = len(tris) - (M + 2 * M * (K - 1))
            for n in range(start, len(tris)):
                t = tris[n]
                A, B, Cc = (verts[q] for q in t)
                nv = [(B[1] - A[1]) * (Cc[2] - A[2]) - (B[2] - A[2]) * (Cc[1] - A[1]),
                      (B[2] - A[2]) * (Cc[0] - A[0]) - (B[0] - A[0]) * (Cc[2] - A[2]),
                      (B[0] - A[0]) * (Cc[1] - A[1]) - (B[1] - A[1]) * (Cc[0] - A[0])]
                mid = [sum(verts[q][i] for q in t) / 3 - C[i] for i in range(3)]
                facing = sum(nv[i] * mid[i] for i in range(3))
                if (facing < 0) == (face == 'outer'):
                    tris[n] = (t[0], t[2], t[1])
        rp = point(w['root'][0], w['root'][1], 0.0, side, False)
        root_vertex = min(range(len(verts)), key=lambda i: math.dist(verts[i], rp))
        parts.append((name, verts, tris, {f'wrap_{s + 1}': staged[s] for s in range(N)},
                      {'root_vertex': root_vertex, 'wrap_steps': N}))
        roots[name] = [round(x, 5) for x in rp]
    E.write_meshes(out_glb, parts, generator='workshop/procedural_wings.py')
    return {'parts': {p[0]: {'vertices': len(p[1]), 'triangles': len(p[2])} for p in parts}, 'roots': roots}


def load_parts(path):
    """{mesh name: (positions, triangles, {target: positions}, root vertex)} from a GLB written by build()."""
    g = G.Glb(path)
    out = {}
    for ni, nd in enumerate(g.json['nodes']):
        if 'mesh' not in nd:
            continue
        mesh = g.json['meshes'][nd['mesh']]
        prim = mesh['primitives'][0]
        pos = [tuple(p) for p in g.accessor(prim['attributes']['POSITION'])]
        idx = [k[0] for k in g.accessor(prim['indices'])]
        names = mesh.get('extras', {}).get('targetNames', [])
        targets = {}
        for tname, t in zip(names, prim.get('targets', [])):
            delta = g.accessor(t['POSITION'])
            targets[tname] = [tuple(p[k] + d[k] for k in range(3)) for p, d in zip(pos, delta)]
        out[nd['name']] = (pos, [tuple(idx[k:k + 3]) for k in range(0, len(idx), 3)], targets,
                           mesh.get('extras', {}).get('root_vertex'))
    return out
