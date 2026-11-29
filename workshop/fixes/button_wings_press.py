#!/usr/bin/env python3
"""Press Button's fused sculpted wings into his body, in place, for the procedural-wing fallback.

Meshy sculpted each wing as a broad bulge fused into Button's side (up to about 0.15 units proud, with a
thin flap only along its lower rim), so a skinned wing can't open to flight without tearing the body
(fused baseline: 538 edges torn at 74 degrees). Serena approved the fallback on November 29, 2026: the
sculpted wings are pressed away here, and procedural felt wings hang on the attach-only wing joints.

How: seen from a centre inside his body, the outermost surface at each direction gives the body's radius
on a 6-degree grid. Over each wing's patch of directions (a soft ellipse around his side) that radius is
replaced by the body surface continued smoothly from all around the patch (a Laplace fill), and every
vertex in the patch is moved along its own direction onto it, fading to untouched at the patch's soft
edge. The flap and the crevice under it collapse onto that surface. Outside the patches no vertex moves:
the tuft, face, beak, breast, back, tail and feet keep their exact positions, and the plump outline is
unchanged except where the wings stood out. Triangles, UVs and indices are untouched; positions and normals
change inside the patches only.

python3 workshop/fixes/button_wings_press.py IN.glb OUT.glb     (normally through apply.py ... --base)
"""
import math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import glbedit as E  # noqa: E402

CENTRE = (0.0, -0.3, 0.1)          # inside his body, level with the wings (model space)
STEP = 6                           # degrees per grid cell
WING = {'azimuth': 90, 'elevation': -9, 'half_azimuth': 48, 'half_elevation': 28, 'core': 0.72}
FILL_ITERATIONS = 1500


def spherical(p):
    x, y, z = p[0] - CENTRE[0], p[1] - CENTRE[1], p[2] - CENTRE[2]
    r = math.sqrt(x * x + y * y + z * z) or 1e-9
    return math.degrees(math.atan2(x, z)), math.degrees(math.asin(max(-1.0, min(1.0, y / r)))), r


def patch(az, el):
    """1 over the core of either wing's patch, fading to 0 at its edge."""
    best = 0.0
    for side in (1, -1):
        da = (az - WING['azimuth'] * side + 180) % 360 - 180
        de = el - WING['elevation']
        e = (da / WING['half_azimuth']) ** 2 + (de / WING['half_elevation']) ** 2
        if e < 1:
            t = 1.0 if e <= WING['core'] else (1 - e) / (1 - WING['core'])
            best = max(best, t * t * (3 - 2 * t))
    return best


def body_radius_map(pos):
    nt, np_ = 360 // STEP, 180 // STEP
    R = [[0.0] * np_ for _ in range(nt)]
    for p in pos:
        az, el, r = spherical(p)
        i, j = int((az + 180) // STEP) % nt, min(np_ - 1, int((el + 90) // STEP))
        R[i][j] = max(R[i][j], r)
    centre = lambda i, j: (-180 + (i + 0.5) * STEP, -90 + (j + 0.5) * STEP)
    unknown = [(i, j) for i in range(nt) for j in range(np_) if R[i][j] == 0 or patch(*centre(i, j)) > 0]
    F = [row[:] for row in R]
    known = [R[i][j] for i in range(nt) for j in range(np_) if R[i][j]]
    for i, j in unknown:
        F[i][j] = sum(known) / len(known)
    for _ in range(FILL_ITERATIONS):
        for i, j in unknown:
            nb = [F[(i + di) % nt][j + dj] for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= j + dj < np_]
            F[i][j] = sum(nb) / len(nb)
    return F, nt, np_


def sample(F, nt, np_, az, el):
    u = (az + 180) / STEP - 0.5
    v = min(max((el + 90) / STEP - 0.5, 0), np_ - 1.0001)
    i0, j0 = math.floor(u), math.floor(v)
    fu, fv = u - i0, v - j0
    g = lambda i, j: F[i % nt][min(np_ - 1, j)]
    return (g(i0, j0) * (1 - fu) * (1 - fv) + g(i0 + 1, j0) * fu * (1 - fv)
            + g(i0, j0 + 1) * (1 - fu) * fv + g(i0 + 1, j0 + 1) * fu * fv)


def main(src, dst):
    g = E.Edit(src)
    if g.json.get('skins'):
        sys.exit('Press the unrigged base, not an articulated model (use apply.py --base).')
    pos = g.read(g.attr('POSITION'))
    F, nt, np_ = body_radius_map(pos)
    out, moved, deepest = [], 0, 0.0
    for p in pos:
        az, el, r = spherical(p)
        m = patch(az, el)
        if m <= 0:
            out.append(list(p))
            continue
        target = sample(F, nt, np_, az, el)
        nr = r + m * (target - r)
        k = nr / r
        q = [CENTRE[i] + (p[i] - CENTRE[i]) * k for i in range(3)]
        if abs(nr - r) > 1e-6:
            moved += 1
            deepest = max(deepest, r - nr)
        out.append(q)
    g.write(g.attr('POSITION'), out)
    if 'NORMAL' in g.prim['attributes']:
        idx = [k[0] for k in g.read(g.prim['indices'])] if 'indices' in g.prim else list(range(len(out)))
        tris = [tuple(idx[k:k + 3]) for k in range(0, len(idx) - 2, 3)]
        wid, n = E.weld(out)
        fn = E.face_normals_by_weld(out, tris, wid, n)
        old = g.read(g.attr('NORMAL'))
        g.write(g.attr('NORMAL'), [fn[wid[i]] if patch(*spherical(pos[i])[:2]) > 0 else old[i] for i in range(len(out))])
    g.save(dst)
    print(f'button wings pressed: {moved} vertices moved onto the body surface (deepest {deepest:.3f} units); '
          f'everything outside the two wing patches unchanged.')


if __name__ == '__main__':
    main(*sys.argv[1:3])
