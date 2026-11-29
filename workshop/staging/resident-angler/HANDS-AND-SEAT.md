# The Angler (CH-01): hands freed and seated correctives (Claude Code, November 29, 2026)

Serena authorised local geometry corrections on November 29, 2026. No Meshy calls, no credits. The limits are unchanged: 25 edges torn and 25 triangles crushed per pose and transition step.

## Model hashes

| Step | sha256 |
| --- | --- |
| Normalised model, kept as `model-normalised.glb` | `3c49a89320055eaa…` |
| Hands freed (`fixes/humanoid_free_hands.py`) | `5c96bd67f85b8ae8…` |
| Seated correctives added (`fixes/humanoid_seat_correctives.py`): the current `model.glb` | `9377f6f61c15fcfa…` |

The file is 1,803,060 bytes, under the 2.5 MB limit. All 24 bone names, the normalised skeleton and the inverse bind matrices are unchanged. The manifest passes every check (status `validated`).

## What was done

1. **The arms are freed.** Meshy had fused each hanging arm into the garment from hand to armpit. The skin they shared below armpit height is cut. The arm is told apart by its nearest bone, within the sleeve's radius measured from this model. Each opening is closed with separate arm and body caps, so no web of skin is left between them. The freed arm follows only the arm bones. The forearm and hand ease out by up to 0.015 units at the hand, so the cut faces don't meet at rest; no other vertex moves.
2. **Seated corrective shapes.** Twelve sparse morph targets: `seat_1`–`seat_4` (both hips and knees into the full seat), `strideL_1`–`strideL_4` and `strideR_1`–`strideR_4` (one hip forward alone). Each relaxes the felt that tears or crushes at its stage, over the smallest region that settles it, and stores the difference in rest space. At rest every weight is 0, so the rest pose is unchanged.

## Measurements (edges torn/triangles crushed)

`renders/character-poses.png` shows every motion, with the shapes applied.

| Motion | Meshy weights | Hands freed | With correctives | Result |
| --- | --- | --- | --- | --- |
| head turn | 5/0 | 5/0 | 5/0 | passes |
| head nod | 0/0 | 0/0 | 0/0 | passes |
| head tilt | 0/0 | 0/0 | 0/0 | passes |
| sideways glance | 0/0 | 0/0 | 0/0 | passes |
| arm raise (shoulder) | 340/0 | 2/0 | 2/0 | passes |
| arm forward (shoulder) | 106/0 | 1/0 | 1/0 | passes |
| arm to body (shoulder) | 4/6 | 0/0 | 0/0 | passes |
| elbow bend | 58/0 | 0/0 | 0/0 | passes |
| hip forward | 4/1 | 6/1 | 0/0 | passes |
| hip back | 3/0 | 3/0 | 3/0 | passes |
| hip out | 8/0 | 4/0 | 4/0 | passes |
| knee bend | 3/0 | 3/0 | 3/0 | passes |
| walk step | 20/1 | 9/1 | 9/1 | passes |
| wave | 259/0 | 4/0 | 4/0 | passes |
| lift rod (both hands) | 269/0 | 2/0 | 2/0 | passes |
| sit on bench | 80/30 | 79/28 | 7/2 | passes |
| seated, hands on knees | 160/31 | 80/28 | 11/3 | passes |
| fishing (seated, rod held out) | 219/31 | 81/28 | 12/2 | passes |
| casting (overhead swing) | 241/0 | 2/0 | 2/0 | passes |
| two-handed rod handling | 269/0 | 2/0 | 2/0 | passes |
| untangling line | 216/0 | 1/1 | 1/1 | passes |
| waving hello | 259/0 | 4/0 | 4/0 | passes |
| shifting along the bench | 81/27 | 76/26 | 7/1 | passes |

Failing motions: 13 with Meshy's weights → 4 with the hands freed → **0** with the correctives.

Transitions, edges torn at each step (Meshy weights → hands freed → with correctives; `!` fails):

- rest -> walk step: 0, 6, 20 → 0, 2, 9 → 0, 2, 9
- rest -> wave: 74, 211, 259 → 0, 0, 4 → 0, 0, 4
- rest -> sit on bench: 0, 0, 16, 80 → 0, 2, 20, 79 → 0, 0, 8, 7
- sit on bench -> seated, hands on knees: 77, 95, 160 → 80, 80, 80 → 7, 8, 11
- rest -> fishing (seated, rod held out): 0, 20, 80, 219 → 0, 3, 19, 81 → 0, 0, 10, 12
- two-handed rod handling -> casting (overhead swing): 260, 252, 241 → 2, 3, 2 → 2, 3, 2

## How the game drives the correctives

The rules are stored in the mesh's extras under `correctives`, and `geometry.corrective_weights` implements them. Each frame:

1. Each hip's flexion is f = clamp(UpLeg x-turn ÷ −1.35, 0, 1). A backward swing gives 0.
2. The weights are seat = min(f_left, f_right); strideL = f_left − seat; strideR = f_right − seat.
3. For each set with weight w and four targets, w × 4 falls between stage floor(w × 4) and the next (stage 0 is no change). Set those two morph weights to blend linearly, and every other target in that set to 0.
4. Apply morph targets before skinning, as glTF specifies (three.js does this by default).

Both the transitions above and every pose sheet were computed this way.

## For review: what the numbers don't show

- **Flat closures show when an arm lifts.** Each opening left by freeing the arm is closed with a flat fan of triangles. At rest they're hidden against the body. When the arm lifts they show as flat, pleated patches on the inner sleeve and the torso side; see the raised-arm rows of `renders/character-poses.png`.
- **Curved closures were tried and not adopted.** That version rebuilt each closure as a curved surface around the torso or arm axis, and it looks much cleaner (Mrs. Birdsong's sleeves especially). But its new surfaces have no real felt behind them, so they stretch as the arm moves, and it fails the unchanged tearing limits: 8 of the Angler's motions and 15 of Mrs. Birdsong's. The committed version passes every motion, so it stays. Rebuilding the missing inner sleeve and torso side as real, properly weighted felt is the remaining refinement.
- **The seat folds rather than tears.** At a full seat the corrective relaxes the felt back to its natural lengths, so nothing tears, but the lap bunches into small irregular folds when seen from the front. Whether that reads acceptably on the phone is a visual call.
