# Button: procedural-wing fallback (Claude Code, November 29, 2026)

Serena approved the procedural-wing fallback on November 29, 2026. No Meshy calls, no credits.

## Model hashes

| File | sha256 | Note |
| --- | --- | --- |
| `base-meshy.glb` | `b734476d0f4057ec…` | Meshy's remesh, untouched |
| `base.glb` | `6da39f957862e4f9…` | Wings pressed by `fixes/button_wings_press.py` (from `b734476d0f40…`) |
| `model.glb` | `14867b1c7ec05716…` | Ten joints, wing joints attach-only (fused baseline was `9d5c4160cc43…`) |
| `wings.glb` | `b6445ff68aaa6173…` | Procedural wings, 2,736 triangles each, six wrap stages |

## What changed

- **The sculpted wings are pressed into the body.** Inside two soft patches on his sides, 3,334 vertices move onto the body surface continued from around each patch (deepest move 0.133). Everything else stays exactly where it was: tuft, face, beak, breast, back, tail and feet. Triangles, UVs and indices are unchanged. Through the wing band he's narrower by the wings' thickness, for example 1.49 to 1.20 units at y −0.5; above and below it, nothing changes.
- **The wing joints are attach-only.** They keep the names `wing.L` and `wing.R` and the parent `chest`; they own no skin, and their pivots move to each wing's root on the shoulder, at [0.60443, -0.21569, 0.33993] and its mirror (fused pivot [0.58, −0.1, 0.15]). All ten joints, both sockets, all 22 motions and all 7 transitions are kept.
- **Procedural felt wings.** Each is a closed pillow, a teardrop that narrows to the shoulder and ends in three rounded feather scallops at the lower back tip, hugging the patch where the sculpted wing stood and flaring a little away from the body toward the tip. Its parameters are in `spec.json` under `procedural_wings`, for tuning against CH-03.
- **Wrap.** A rigid wing hinged at its root can't reach his chest: the best rigid clutch stays about 0.47 from the pebble socket, because the wing would have to pass through him. So each wing also has a staged wrap shape that slides it forward around his body. The four wrapping motions now use it in place of the fused-wing yaw angles:
  - `wing wrap (sleep)` and `sleep`: `{"y": ∓0.6}` became `{"wrap": 0.85}`.
  - `wing clutch` and `guilty pebble`: `{"y": ∓0.5, "z": ∓0.1}` became `{"wrap": 1.0}`.
  - Flight, flutter, scold and carrying the letter keep their angles.
  - Every other part of these poses (head, tuft, feet) is unchanged.

## Result: every check passes

Ownership (vertices each joint leads): body 1,842, chest 6,176, head 3,096, tuft.1 461, tuft.2 335, wing.L 0, wing.R 0, tail 837, foot.L 481, foot.R 452. The wing joints own none, by design.

Limits: skin 25 edges torn and 25 triangles crushed (unchanged); wings: root within 0.06 of the body, at most 25 points deeper than 0.03 inside it.

| Motion | Torn: fused baseline → now | Crushed | Wing root gap L/R | Wing points clipping L/R (deepest) | Reach to pebble |
| --- | --- | --- | --- | --- | --- |
| rest | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| head tilt left | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| head tilt right | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| head nod down | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| head look up | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| head turn | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| tuft sway | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| tuft droop | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| puff | 0 → 0 | 0 | 0.025 / 0.029 | 0 / 0 (0.000) | 0.647 |
| wing flutter | 0 → 0 | 0 | 0.022 / 0.026 | 0 / 0 (0.024) | 0.690 |
| wing spread (flight) | 538 → 0 | 0 | 0.022 / 0.026 | 19 / 18 (0.056) | 0.688 |
| wing wrap (sleep) | 0 → 0 | 0 | 0.005 / 0.023 | 0 / 0 (0.019) | 0.158 |
| wing clutch | 0 → 0 | 0 | 0.015 / 0.032 | 0 / 0 (0.000) | 0.084 |
| tail flick | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| foot step | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| foot tuck | 1 → 1 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| scold | 0 → 0 | 0 | 0.024 / 0.028 | 0 / 0 (0.023) | 0.744 |
| sleep | 0 → 0 | 0 | 0.006 / 0.024 | 0 / 0 (0.019) | 0.158 |
| flight | 539 → 1 | 0 | 0.022 / 0.026 | 19 / 18 (0.056) | 0.688 |
| carry letter | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.004) | 0.620 |
| guilty pebble | 0 → 0 | 0 | 0.013 / 0.032 | 0 / 0 (0.007) | 0.084 |
| perch grip | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |
| hop crouch | 0 → 0 | 0 | 0.022 / 0.025 | 0 / 0 (0.000) | 0.578 |

Transitions, at each step: edges torn, then the most clipping wing points (limit 25 each).

- rest -> sleep: 0/0, 0/5, 0/1, 0/0
- rest -> flight: 0/0, 0/4, 0/10, 1/19
- wing flutter -> flight: 0/8, 0/12, 1/19
- rest -> guilty pebble: 0/0, 0/0, 0/0
- scold -> rest: 0/0, 0/0, 0/0
- perch grip -> flight: 0/0, 0/4, 0/10, 1/19
- hop crouch -> carry letter: 0/0, 0/0, 0/0

Full 74° flight: raising the wings tears no body edges (the full flight pose tears 1, from its tail and foot movement, against a limit of 25), both wing roots stay attached, and 18 to 19 points on each shoulder edge sink past 0.03, under the 25 limit.

## Evidence

- `renders/wings-review.png`: folded, flutter, flight, sleep, guilty pebble (clutch), scold and carrying the letter, from front, side and back. Compare with CH-03.
- `renders/poses.png`: all 22 motions with the wings in place.
- `renders/front|side|back|top.png`: the pressed body at rest, without wings.
- `baseline-fused/`: the fused-wing configuration this replaces.

## For review

- **The pressed patch is smooth.** Meshy's feather facets are gone there. The folded wing covers it, but it shows on his sides in flight. The game's felt shading should soften the contrast.
- **The wing outline is a first proposal.** It's tuned by eye from the sculpt's bulge map and CH-03. Its top edge is flatter than CH-03's teardrop. `taper`, `tilt`, `scallop_*`, `thickness` and `flare` are the levers.
- **Moving `root` to the wing's very top edge** (v about 0.95) reduces flight clipping further; it did so on the synthetic bird, from 27 to 12.
- **The game must build the same wings:** one mesh per wing hung on its joint, blending the `wrap_1` … `wrap_6` targets in neighbouring pairs, exactly as `articulation.part_shape` does. That belongs to integration, which isn't authorized.
