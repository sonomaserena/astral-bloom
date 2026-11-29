# Button: procedural-wing baseline v1 (commit 3d3f131)

The first passing procedural-wing configuration, kept so later refinements can be compared against it or rolled back to it.

- `spec.json`: the spec at 3d3f131 (wing root at v = 0.85).
- `manifest.json`: the result, with every check passing.
- `wings-review.png`: the review sheet.

Hashes:

- base `6da39f957862e4f9…`
- model `14867b1c7ec05716…`
- wings `b6445ff68aaa6173…`

To restore it: copy `spec.json` back over `../spec.json` and run `workshop.py articulate resident-button`. The base is unchanged, and the build is deterministic.
