# Button: fused-wing diagnostic baseline

The articulation as it stood before the procedural-wing fallback: ChatGPT's spec at commit 2f11a53, built on the unmodified Meshy base (sha256 `b734476d…`). Kept so the fallback can always be compared against, or undone to, this state.

- `spec.json`: the spec exactly as at 2f11a53, with the wings skinned to the fused sculpt.
- `manifest.json`, `poses.png`: the result. Model sha256 `9d5c4160cc43bed9…`.
- Every motion and transition passes except flight: `wing spread (flight)` tears 538 edges and `flight` 539 (limit 25). On the way to flight, `rest -> flight` and `perch grip -> flight` tear 184 at step 3/4, and `wing flutter -> flight` tears 251 at step 2/3.

To rebuild it: copy `spec.json` over `../spec.json`, point the registry's `base` at the original `b734476d…` file (kept in git history at commit d74fdbd), and run `workshop.py articulate resident-button`. The build is deterministic.
