# Button: first articulation run (Claude Code, November 28, 2026)

Run: `python3 workshop/workshop.py articulate resident-button` on ChatGPT's spec (commit 4d4901d), base sha256 `b734476d…`. No Meshy calls.

Model built: `model.glb`, sha256 `8003a88a1cd2d0d7…`, 8,349 triangles, ten joints. Status `articulated`, not `validated`, because two checks fail.

Evidence:

- `renders/poses.png`: all 22 motions.
- `renders/wing-evidence.png`: the failing poses at full size, committed spec against best tuning, front, side and top.
- `manifest.json`: every count.

## Result with the committed spec

Structural checks, ownership and sockets all pass. Vertices each joint leads: body 2,450, chest 2,886, head 3,715, tuft.1 461, tuft.2 335, wing.L 1,055, wing.R 1,008, tail 837, foot.L 481, foot.R 452.

Six motions tear (limit 25 edges):

| Motion | Edges torn | Triangles crushed |
| --- | --- | --- |
| head turn | 61 | 0 |
| wing spread (flight) | 837 | 8 |
| flight | 838 | 6 |
| sleep | 95 | 7 |
| wing wrap (sleep) | 71 | 5 |
| guilty pebble | 56 | 6 |

Wing clutch tears 14 and passes. Everything else tears nothing: every tilt and nod, the tuft sway and droop (0 vertices dragged), the puff, flutter, scold, carrying the letter, perch grip, hop crouch, tail flick, foot step and foot tuck.

Transitions, edges torn at each step (`!` marks a failing step):

- rest → sleep: 0, 0, 10, 95!
- rest → flight: 0, 56!, 500!, 838!
- wing flutter → flight: 220!, 576!, 838!
- rest → guilty pebble: 0, 0, 56!
- scold → rest: 0, 0, 0
- perch grip → flight: 0, 56!, 500!, 838!
- hop crouch → carry letter: 0, 0, 0

## What region tuning fixes, and what it can't

I tried this on a scratch copy only. The committed spec is unchanged and remains ChatGPT's to edit.

- **Head turn.** Widening the head's blend gate to `["y", -0.35, 0.40]` takes it from 61 torn to 0.
- **Sleep, sleep wrap, clutch, guilty pebble.** A wider, softer wing blend takes them to 0, 0, 0 and 3 torn. Settings that worked: pivot `[0.58, -0.1, 0.15]`, region `{"centre": [0.58, -0.35, 0.14], "radii": [0.42, 0.52, 0.66], "soft": 0.9, "gates": [["sx", 0.2, 0.65], ["-y", -0.2, 0.25]]}`.
- With both changes, every motion and transition passes **except flight**, which still tears 538 edges at the full 1.3 rad.

How far the fused wings open with the best tuning (both wings, about Z):

| Angle | Edges torn |
| --- | --- |
| 0.5 rad (29°) | 0 |
| 0.6 rad (34°) | 0 |
| 0.7 rad (40°) | 0 |
| 0.8 rad (46°) | 13 |
| 0.9 rad (52°) | 110 |
| 1.0 rad (57°) | 212 |
| 1.1 rad (63°) | 333 |
| 1.3 rad (74°) | 538 |

The sculpted wings handle every ground gesture and a flutter up to about 46°. Full flight needs 74° and pulls the body's felt into a stretched sheet under each wing; see the side view in the flight rows of `wing-evidence.png`. Region tuning can't fix that, because the wings are sculpted into the body. This is the measured case for the approved procedural-wing fallback, which awaits Serena's decision.
