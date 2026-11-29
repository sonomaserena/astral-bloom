#!/usr/bin/env python3
"""Bend a normalised Meshy humanoid through head, shoulder, elbow, hip and knee motions and report the skin.

Read-only on the model. Uses the same tearing and crushing limits as the workshop's motion checks
(articulation.py). Joint axes are the model's own after humanoid_rest.py: +Y up, +Z forward, +X the
character's own left. Angles are radians, local to each bone, x then y then z.

python3 workshop/fixes/humanoid_check.py MODEL.glb [POSES.png] [--character angler|birdsong]
    prints a table; JSON results on the last line. --character adds that resident's own movements, from the
    CH-01 and CH-02 gesture rows and the owner's November 29, 2026 list, to the shared joint tests.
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


ARMS_FWD = lambda x, fx: {'LeftArm': {'x': x}, 'RightArm': {'x': x}, 'LeftForeArm': {'x': fx}, 'RightForeArm': {'x': fx}}
CHARACTER = {
    'angler': {
        'motions': [
            {'name': 'fishing (seated, rod held out)', 'pose': dict(SIT, Head={'x': 0.15}, **ARMS_FWD(-0.6, -0.5))},
            {'name': 'casting (overhead swing)', 'pose': {'RightArm': {'x': -1.4}, 'RightForeArm': {'x': -0.6},
                                                          'LeftArm': {'x': -0.5}, 'Head': {'x': -0.1}}},
            {'name': 'two-handed rod handling', 'pose': ARMS_FWD(-0.9, -0.5)},
            {'name': 'untangling line', 'pose': dict(Head={'x': 0.25}, **ARMS_FWD(-0.6, -0.8))},
            {'name': 'waving hello', 'pose': {'RightArm': {'z': -1.1}, 'RightForeArm': {'z': -0.9}, 'Head': {'z': -0.1}}},
            {'name': 'shifting along the bench', 'pose': dict(SIT, LeftUpLeg={'x': -1.35, 'z': 0.15}, LeftArm={'z': 0.2})},
        ],
        'transitions': [{'from': 'rest', 'to': 'fishing (seated, rod held out)', 'steps': 4},
                        {'from': 'two-handed rod handling', 'to': 'casting (overhead swing)', 'steps': 3}],
    },
    'birdsong': {
        'motions': [
            {'name': 'knitting', 'pose': {'LeftArm': {'x': -0.5, 'z': -0.15}, 'RightArm': {'x': -0.5, 'z': 0.15},
                                          'LeftForeArm': {'x': -1.0}, 'RightForeArm': {'x': -1.0}, 'Head': {'x': 0.2}}},
            {'name': 'raising a teacup', 'pose': {'RightArm': {'x': -0.6}, 'RightForeArm': {'x': -1.3}, 'Head': {'x': -0.05}}},
            {'name': 'peering through the telescope', 'pose': dict(Spine02={'x': 0.25}, Head={'x': 0.15}, **ARMS_FWD(-0.8, -0.6))},
            {'name': 'storytelling, finger raised', 'pose': {'RightArm': {'x': -0.4, 'z': -0.6}, 'RightForeArm': {'x': -1.2}}},
            {'name': 'laughing, hands to chest', 'pose': ARMS_FWD(-0.4, -1.2)},
            {'name': 'looking over her glasses', 'pose': {'Head': {'x': 0.25}, 'RightArm': {'x': -0.6}, 'RightForeArm': {'x': -1.5}}},
            {'name': 'sitting at her chair', 'pose': SIT},
        ],
        'transitions': [{'from': 'rest', 'to': 'knitting', 'steps': 3},
                        {'from': 'rest', 'to': 'raising a teacup', 'steps': 3},
                        {'from': 'rest', 'to': 'sitting at her chair', 'steps': 4}],
    },
}


def spec_for(character=None):
    spec = {'motions': list(SPEC['motions']), 'transitions': list(SPEC['transitions'])}
    if character:
        spec['motions'] += CHARACTER[character]['motions']
        spec['transitions'] += CHARACTER[character]['transitions']
    return spec


def main(model, png=None, character=None):
    spec = spec_for(character)
    checks, detail = A.validate(model, spec)
    print(f'{"motion":26} {"torn":>5} {"crushed":>7}')
    for k, v in detail['motions'].items():
        print(f'{k:26} {v["stretched"]:5} {v["crushed"]:7}  {"ok" if v["pass"] else "FAIL"}')
    for k, steps in detail['transitions'].items():
        print(f'{k:34}', ' | '.join(f'{s["stretched"]}/{s["crushed"]}' + ('' if s['pass'] else '!') for s in steps))
    for c in checks:
        print(('ok   ' if c['pass'] else 'FAIL ') + c['check'])
    if png:
        A.render_poses(model, spec, png)
    print(json.dumps({'motions': {k: [v['stretched'], v['crushed'], v['pass']] for k, v in detail['motions'].items()},
                      'transitions': {k: [[s['stretched'], s['crushed'], s['pass']] for s in v] for k, v in detail['transitions'].items()},
                      'ok': all(c['pass'] for c in checks)}))


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    ch = sys.argv[sys.argv.index('--character') + 1] if '--character' in sys.argv else None
    if ch:
        args = [a for a in args if a != ch]
    main(args[0], args[1] if len(args) > 1 else None, ch)
