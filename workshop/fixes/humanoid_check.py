#!/usr/bin/env python3
"""Bend a normalised Meshy humanoid through head, shoulder, elbow, hip and knee motions and report the skin.

Read-only on the model. Uses the same tearing and crushing limits as the workshop's motion checks
(articulation.py). Joint axes are the model's own after humanoid_rest.py: +Y up, +Z forward, +X the
character's own left. Angles are radians, local to each bone, x then y then z.

python3 workshop/fixes/humanoid_check.py MODEL.glb [POSES.png]   prints a table; JSON results on the last line
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import articulation as A  # noqa: E402

SIT = {'LeftUpLeg': {'x': -1.35}, 'RightUpLeg': {'x': -1.35}, 'LeftLeg': {'x': 1.35}, 'RightLeg': {'x': 1.35}}
SPEC = {
    'motions': [
        {'name': 'head turn', 'pose': {'Head': {'y': 0.5}}},
        {'name': 'head nod', 'pose': {'Head': {'x': 0.3}}},
        {'name': 'head tilt', 'pose': {'Head': {'z': 0.25}}},
        {'name': 'sideways glance', 'pose': {'Head': {'y': -0.35, 'x': 0.1}}},
        {'name': 'arm raise (shoulder)', 'pose': {'LeftArm': {'z': 0.8}, 'RightArm': {'z': -0.8}}},
        {'name': 'arm forward (shoulder)', 'pose': {'LeftArm': {'x': -0.7}, 'RightArm': {'x': -0.7}}},
        {'name': 'arm to body (shoulder)', 'pose': {'LeftArm': {'z': -0.3}, 'RightArm': {'z': 0.3}}},
        {'name': 'elbow bend', 'pose': {'LeftForeArm': {'x': -0.9}, 'RightForeArm': {'x': -0.9}}},
        {'name': 'hip forward', 'pose': {'LeftUpLeg': {'x': -0.5}}},
        {'name': 'hip back', 'pose': {'LeftUpLeg': {'x': 0.35}}},
        {'name': 'hip out', 'pose': {'LeftUpLeg': {'z': 0.3}}},
        {'name': 'knee bend', 'pose': {'LeftLeg': {'x': 0.8}}},
        {'name': 'walk step', 'pose': {'LeftUpLeg': {'x': -0.35}, 'LeftLeg': {'x': 0.25}, 'RightUpLeg': {'x': 0.3},
                                        'LeftArm': {'x': 0.3}, 'RightArm': {'x': -0.3}}},
        {'name': 'wave', 'pose': {'RightArm': {'z': -1.1}, 'RightForeArm': {'z': -0.9}, 'Head': {'z': -0.1}}},
        {'name': 'lift rod (both hands)', 'pose': {'LeftArm': {'x': -0.9}, 'RightArm': {'x': -0.9},
                                                    'LeftForeArm': {'x': -0.5}, 'RightForeArm': {'x': -0.5}}},
        {'name': 'sit on bench', 'pose': SIT},
        {'name': 'seated, hands on knees', 'pose': dict(SIT, LeftArm={'x': -0.5}, RightArm={'x': -0.5},
                                                         LeftForeArm={'x': -0.4}, RightForeArm={'x': -0.4})},
    ],
    'transitions': [
        {'from': 'rest', 'to': 'walk step', 'steps': 3},
        {'from': 'rest', 'to': 'wave', 'steps': 3},
        {'from': 'rest', 'to': 'sit on bench', 'steps': 4},
        {'from': 'sit on bench', 'to': 'seated, hands on knees', 'steps': 3},
    ],
}


def main(model, png=None):
    checks, detail = A.validate(model, SPEC)
    print(f'{"motion":26} {"torn":>5} {"crushed":>7}')
    for k, v in detail['motions'].items():
        print(f'{k:26} {v["stretched"]:5} {v["crushed"]:7}  {"ok" if v["pass"] else "FAIL"}')
    for k, steps in detail['transitions'].items():
        print(f'{k:34}', ' | '.join(f'{s["stretched"]}/{s["crushed"]}' + ('' if s['pass'] else '!') for s in steps))
    for c in checks:
        print(('ok   ' if c['pass'] else 'FAIL ') + c['check'])
    if png:
        A.render_poses(model, SPEC, png)
    print(json.dumps({'motions': {k: [v['stretched'], v['crushed'], v['pass']] for k, v in detail['motions'].items()},
                      'transitions': {k: [[s['stretched'], s['crushed'], s['pass']] for s in v] for k, v in detail['transitions'].items()},
                      'ok': all(c['pass'] for c in checks)}))


if __name__ == '__main__':
    main(*sys.argv[1:3])
