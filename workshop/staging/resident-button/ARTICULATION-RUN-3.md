# Button: wing refinement and held props (Claude Code, November 29, 2026)

Authorised by Serena on November 29, 2026. No Meshy calls, no credits.

The first passing configuration (commit 3d3f131) is preserved in `baseline-v1/`, with its spec, manifest and review sheet. The base is unchanged (`6da39f957862e4f9…`). Model `7b48588e240f5243…`; wings `6b6c1558ee1be5b5…`.

## What changed

- **Wing silhouette, towards CH-03.** A padded teardrop: `shape: teardrop` narrows steadily to a rounded top at the shoulder, and `pad: 3` gives a full pillow that rounds off at the rim. Three rounded feather lobes at the tip (`scallop_round: 0.6`, `scallop_depth: 0.3`) replace the pointed notches.
- **Wing root at the top edge.** `root` moved from v = 0.85 to 0.95. The `wing.L` and `wing.R` pivots moved with it, to [0.58239, -0.12589, 0.37911] and its mirror; names and hierarchy are unchanged.
- **Proportions.** The wings are slightly larger, measured against CH-03's front and flight views, where a folded wing covers about 42% of his height and the flight span is about twice his body width.

| Measure | Baseline v1 | Now |
| --- | --- | --- |
| Wing length (share of body height) | 0.88 (46%) | 0.94 (49%) |
| Folded height | 0.56 | 0.68 |
| Flight span | 2.20 (1.73× body width) | 2.42 (1.91× body width) |

- **Letter and pebble proxies.** Each is held at its socket and named in `props`; motions that hold one list it under `holds`.
  - The letter is a 0.24 × 0.17 × 0.025 envelope hanging from the beak.
  - The pebble is a 0.17 × 0.14 × 0.15 stone held against the chest between the wrapped wings.
  - Wherever a prop is held, the manifest checks that it comes within 0.03 of its holders (the beak, or each wing) and that nothing sinks more than 0.03 into anything else.
- **Unchanged:** the four wrap motions, all 22 motions, the 7 transitions and every threshold.

## Result: every check passes

Body skin passes everywhere. Wings stay attached and clear in all 47 poses and steps. Both props touch their holders, with nothing sinking in, in all 5 poses and steps that hold them.

| Motion | Torn (v1 → now) | Wing clipping, worst side (v1 → now) | Reach to pebble (v1 → now) |
| --- | --- | --- | --- |
| rest | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| head tilt left | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| head tilt right | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| head nod down | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| head look up | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| head turn | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| tuft sway | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| tuft droop | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| puff | 0 → 0 | 0 → 0 | 0.647 → 0.708 |
| wing flutter | 0 → 0 | 0 → 0 | 0.690 → 0.701 |
| wing spread (flight) | 0 → 0 | 19 → 6 | 0.688 → 0.704 |
| wing wrap (sleep) | 0 → 0 | 0 → 0 | 0.158 → 0.161 |
| wing clutch | 0 → 0 | 0 → 0 | 0.084 → 0.081 |
| tail flick | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| foot step | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| foot tuck | 1 → 1 | 0 → 0 | 0.578 → 0.632 |
| scold | 0 → 0 | 0 → 0 | 0.744 → 0.763 |
| sleep | 0 → 0 | 0 → 0 | 0.158 → 0.161 |
| flight | 1 → 1 | 19 → 6 | 0.688 → 0.704 |
| carry letter | 0 → 0 | 0 → 0 | 0.620 → 0.662 |
| guilty pebble | 0 → 0 | 0 → 0 | 0.084 → 0.081 |
| perch grip | 0 → 0 | 0 → 0 | 0.578 → 0.632 |
| hop crouch | 0 → 0 | 0 → 0 | 0.578 → 0.632 |

Transitions, worst wing clipping at each step (v1 → now):

- rest -> sleep: 0→0, 5→7, 1→2, 0→0
- rest -> flight: 0→0, 4→0, 10→4, 19→6
- wing flutter -> flight: 8→0, 12→4, 19→6
- rest -> guilty pebble: 0→0, 0→0, 0→0
- scold -> rest: 0→0, 0→0, 0→0
- perch grip -> flight: 0→0, 4→0, 10→4, 19→6
- hop crouch -> carry letter: 0→0, 0→0, 0→0

Held props, measured in their poses:

| Motion | Prop | Measurements |
| --- | --- | --- |
| carry letter | letter | touch_body 0.0112, into_body 0 |
| wing clutch | pebble | touch_body 0.0105, into_body 8, touch_wing.L 0.0, wing.L_into_prop 0, touch_wing.R 0.0019, wing.R_into_prop 0 |
| guilty pebble | pebble | touch_body 0.0105, into_body 7, touch_wing.L 0.0, wing.L_into_prop 0, touch_wing.R 0.0019, wing.R_into_prop 0 |

`touch_*` is the gap from the prop to its holder (limit 0.03). `into_body` and `*_into_prop` count points sunk deeper than 0.03 (limit 25).

## Evidence

- `renders/wings-review.png`: folded, flutter, flight, sleep, the guilty pebble with the pebble, the scold and carrying the letter, from front, side and back.
- `renders/poses.png`: all 22 motions, with props where held.
- `baseline-v1/wings-review.png`: the previous wings, for comparison.

## For review

- **Proxies, not final props.** The pebble and letter are simple shapes that stand in for the game's own. They prove the sockets, the reach and the clearance, not the props' final look.
- **The smooth pressed patch is still on his sides,** visible in flight.
