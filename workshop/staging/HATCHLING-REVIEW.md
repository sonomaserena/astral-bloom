# Hatchling review: fox, bear, bunny (round 2, after local corrections)

All three were produced by `workshop/workshop.py produce` (30 credits each, 90 total, no retries; balance 980).
Round 2 applied ChatGPT's recommendations locally, with no Meshy spending. Coordinates are model bind pose:
+Y up, face toward +Z, about 1.9 units tall. L is the creature's own left (+X).

Each `staging/<asset>/` folder holds `model.glb`, `manifest.json`, `spec.json` and `NOTES.md` (ChatGPT's),
`skeleton.json` (each joint's parent, position, weight share and dominant region), and `renders/`:
grey views, `skeleton-*` overlays, `influence-front|side` (colour = dominant joint) and `poses.png`
(the model actually bent by its rig).

## Functional rig checks (new, in every manifest)

These replace the universal 20-bone minimum (see `workshop/PROTOCOL.md`). Bones are turned the way the game turns them:

- **Sway bones** (ears, tips) turned 0.25 rad on Z may move at most 30 vertices outside their own region.
  For comparison, ear roots leak heavily: fox j13 744, bunny j30 474, bear j13 607.
- **Legs** swung ±0.35 rad on X in both walking phases may stretch at most 25 edges past twice their length.
- **Head and chest** bones must each carry part of the body.
- Per-asset `limits.bones_min` in the registry equals each reviewed rig's joint count, so a swapped rig fails.

## hatchling-fox (CH-04): unchanged

- `model.glb` sha256 `9dfa2054433dd27fefa92ceb7bf864305ed26fdbd8e6f6db8246ace9cb8c232d` (the approved shape; approval still matches)
- Status `validated`. Spec sway on j14/j12: 0 vertices leaked each. No legs in the spec.
- `poses.png`: the spec's tip sway (subtle, as ChatGPT expected) against an ear-root sway that visibly pushes the skull out.

## hatchling-bear (CH-05): hind legs added locally

- New `model.glb` sha256 `d8904835cb6f5a3454692834a8988732f3533f4f80b49f2b3be87bca77421277`. Mesh unchanged; rig and weights changed.
- Script `workshop/fixes/bear_paws.py`. Four new joints, all resting unrotated:
  - `hindThigh.L` at (0.40, -0.56, -0.02), `hindThigh.R` at (-0.40, -0.56, -0.02), children of joint_01: the round haunches.
  - `hindFoot.L` at (0.24, -0.80, 0.38), `hindFoot.R` at (-0.24, -0.80, 0.38), children of their thighs: the forward foot pads.
- Measured: feet swung ±0.35 in the two walking phases stretch 8 and 7 edges and leak 5–6 vertices (clean).
  Thighs at the full ±0.35 swing tear (292 over-stretched edges) because the foot is driven through the floor.
  A -0.15 lift of both thighs stretches 26 edges, right at the limit: usable for a brief stretch, not for stepping.
- **Spec suggestion for ChatGPT:** `legs: [["hindFoot.L", 1], ["hindFoot.R", -1]]` for stepping. Use the thighs only
  for small lifts (at most about -0.15 rad, negative = forward/up) in a stretch. No game code reads thighs yet.
- Ears: no change; the spec's empty sway (still ears) stands. The −X ear chain remains nearly unweighted.
- Status `validated` (the current spec has no legs, so the leg check has nothing to test until the spec adds them).
- Needs Serena's first shape approval.

## hatchling-bunny (CH-06): sprig removed locally

- New `model.glb` sha256 `808dada7949b8eac23003624af6620f1961ae4ff03f9904df5c481b691fd39da`
- Script `workshop/fixes/bunny_sprig.py`. 118 vertices of the leaf were pressed into the back and relaxed flat;
  triangles, UVs, joints and skin weights are unchanged. The leftover folds nearby are original geometry
  (the torso overhanging the haunch), present before the edit. Check `side.png`, `back.png` and `top.png`.
- Every landmark ray still hits. Spec checks: middle ears j26 0 and j29 21 vertices leaked; legs stretch 2 and 6 edges
  in the two walking phases.
- Needs Serena's first shape approval.

Nothing is integrated into the game.
