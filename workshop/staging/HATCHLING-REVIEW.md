# Hatchling review bundle: fox, bear, bunny

Produced with `workshop/workshop.py produce` on 2026-11-28. Everything here is also committed on
`sonomaserena/astral-bloom`, branch `claude/where-stars-hatch-production-4o6hwo`, under
`workshop/staging/<asset>/`. All coordinates are model bind pose: +Y up, face toward +Z, model about 1.9 units tall.

## Contents of each folder

- `model.glb`: the rigged, untextured model
- `manifest.json`: the workshop's checks, Meshy tasks, credits and approvals
- `skeleton.json`: every joint's parent, children and bind-pose position, its share of all skin weight,
  and the region of the mesh it dominates (`dominant_region` min, max and centroid)
- `renders/front|side|back|top.png`: grey gridded review views
- `renders/skeleton-*.png`: the same views with joints (jNN) and bones drawn on top
- `renders/influence-front|side.png`: the mesh coloured by the joint with the largest skin weight

Joint names are Meshy's generic `joint_NN`. Anatomical labels are for the reviewer to assign.
Notes below are a first technical reading from positions and weights, not a shape review.

## hatchling-fox (CH-04)

- Status `rigged`, shape approved by Serena (sha256 matches). Fails only "at least 20 bones" (has 15).
  Rig kept as is pending functional validation; no re-rig.
- `model.glb` sha256 `9dfa2054433dd27fefa92ceb7bf864305ed26fdbd8e6f6db8246ace9cb8c232d`, 784,356 bytes, 12,521 triangles
- Credits: 30 (generate 20, remesh 5, rig 5)
- Skeleton reading: root j01 → hub j02; j03 below (no real influence); tail j06 → j05 → j04;
  spine/body j09 → j08 → head j07; snout j11 → j10; ear chains j13 → j12 (+X) and j15 → j14 (−X).
- No leg joints. The body joint j09 dominates the whole torso and all four paws (30% of weight).
- The ear root joints j13 and j15 dominate about 38% of skin weight, including the back of the skull
  (see `influence-side.png`). Bending an ear will drag the rear of the head.
- Snout j10/j11 carry almost no weight; the face moves with j07.

## hatchling-bear (CH-05)

- Status `rigged`. Fails only "at least 20 bones" (has 13). Same seated, legless skeleton family as the fox.
- `model.glb` sha256 `6fb4b496c7956fdef70e21ae450de8547a3a0487417c84a1884989fd4d81022e`, 863,160 bytes, 12,534 triangles
- Credits: 30 (generate 20, remesh 5, rig 5)
- Skeleton reading: root j01 (dominates haunches and all paws) → hub j02 → j03 (base); tail j06 → j05 → j04
  (clean, well spread); spine j09 → j08 (dominates most of the head and face) → j07 head top;
  ear chains j11 → j10 (−X) and j13 → j12 (+X).
- Ear weighting is lopsided. The −X ear chain j11/j10 carries almost nothing (14 vertices); that ear
  moves with j07. The +X ear root j13 dominates the ear plus the back of the head.
- No leg joints and no separate snout joint.

## hatchling-bunny (CH-06)

- Status `validated`: every workshop check passes. 30 joints.
- `model.glb` sha256 `286e884f73192f5ab4332dd01cd5ae37b48f94eb77347c9dd18f465f208abd90`, 783,488 bytes, 12,496 triangles
- Credits: 30 (generate 20, remesh 5, rig 5)
- Skeleton reading: root j01 → hub j02; tail j06 → j05; spine j08 → chest j07 → j24 → head j23;
  hind feet j10 → j09 (+X) and j12 → j11 (−X); front legs j17 → j16 → j15 → j14 (−X) and
  j22 → j21 → j20 → j19 (+X) from the chest; ear chains j27 → j26 → j25 (−X) and j30 → j29 → j28 (+X);
  j04 → j03 and the leg-tip joints j13 and j18 carry no weight.
- This is the only one of the three with real legs and three-joint ears.
- The +X ear root j30 also dominates a patch on the back of the head (smaller than the fox's).
- Flag for shape review: the green sprig behind the shoulder in the side crop. Check `side.png` and
  `skeleton-side.png` for a small raised appendage on the back above the tail; j08's dominant region
  (centroid about y −0.36, z −0.22) sits in that area.

## Totals

90 credits for the three (no retries, no failed tasks). Balance 980, reserve 100.
The model generation step's task IDs and every charge are in `manifest.json` and `docs/Meshy-Credit-Log.md`.
Nothing is integrated into the game.
