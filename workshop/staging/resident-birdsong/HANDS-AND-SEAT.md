# Mrs. Birdsong (CH-02): hands freed and seated correctives (Claude Code, November 29, 2026)

Serena authorised local geometry corrections on November 29, 2026. No Meshy calls, no credits. The limits are unchanged: 25 edges torn and 25 triangles crushed per pose and transition step.

## Model hashes

| Step | sha256 |
| --- | --- |
| Normalised model, kept as `model-normalised.glb` | `ab7e5fdf44c8e8b6…` |
| Hands freed (`fixes/humanoid_free_hands.py`) | `28bebbd06d79a39f…` |
| Seated correctives added (`fixes/humanoid_seat_correctives.py`): the current `model.glb` | `a0693e6011a4a23d…` |

The file is 2,493,276 bytes, under the 2.5 MB limit. All 24 bone names, the normalised skeleton and the inverse bind matrices are unchanged. The manifest passes every check (status `validated`).

## What was done

1. **The arms are freed.** Meshy had fused each hanging arm into the garment from hand to armpit. The skin they shared below armpit height is cut. The arm is told apart by its nearest bone, within the sleeve's radius measured from this model. Each opening is closed with separate arm and body caps, so no web of skin is left between them. The freed arm follows only the arm bones. The forearm and hand ease out by up to 0.015 units at the hand, so the cut faces don't meet at rest; no other vertex moves.
2. **Seated corrective shapes.** Twelve sparse morph targets: `seat_1`–`seat_4` (both hips and knees into the full seat), `strideL_1`–`strideL_4` and `strideR_1`–`strideR_4` (one hip forward alone). Each relaxes the felt that tears or crushes at its stage, over the smallest region that settles it, and stores the difference in rest space. At rest every weight is 0, so the rest pose is unchanged.

## Measurements (edges torn/triangles crushed)

`renders/character-poses.png` shows every motion, with the shapes applied.

| Motion | Meshy weights | Hands freed | With correctives | Result |
| --- | --- | --- | --- | --- |
| head turn | 6/0 | 21/0 | 21/0 | passes |
| head nod | 0/0 | 12/0 | 12/0 | passes |
| head tilt | 1/0 | 3/0 | 3/0 | passes |
| sideways glance | 0/0 | 13/0 | 13/0 | passes |
| arm raise (shoulder) | 309/0 | 14/0 | 14/0 | passes |
| arm forward (shoulder) | 87/1 | 10/0 | 10/0 | passes |
| arm to body (shoulder) | 1/2 | 0/0 | 0/0 | passes |
| elbow bend | 49/0 | 1/0 | 1/0 | passes |
| hip forward | 39/0 | 39/1 | 3/15 | passes |
| hip back | 14/0 | 16/0 | 16/0 | passes |
| hip out | 6/0 | 5/0 | 5/0 | passes |
| knee bend | 22/1 | 22/1 | 22/1 | passes |
| walk step | 23/1 | 26/3 | 9/0 | passes |
| wave | 347/0 | 20/0 | 20/0 | passes |
| lift rod (both hands) | 320/2 | 21/0 | 21/0 | passes |
| sit on bench | 488/27 | 385/25 | 0/1 | passes |
| seated, hands on knees | 525/28 | 388/24 | 16/2 | passes |
| knitting | 190/6 | 10/2 | 10/2 | passes |
| raising a teacup | 155/1 | 8/0 | 8/0 | passes |
| peering through the telescope | 222/1 | 17/0 | 17/0 | passes |
| storytelling, finger raised | 210/1 | 9/2 | 9/2 | passes |
| laughing, hands to chest | 208/3 | 7/1 | 7/1 | passes |
| looking over her glasses | 177/6 | 14/7 | 14/7 | passes |
| sitting at her chair | 488/27 | 385/25 | 0/1 | passes |

Failing motions: 15 with Meshy's weights → 5 with the hands freed → **0** with the correctives.

Transitions, edges torn at each step (Meshy weights → hands freed → with correctives; `!` fails):

- rest -> walk step: 0, 7, 23 → 0, 6, 26 → 0, 2, 9
- rest -> wave: 54, 226, 347 → 1, 10, 20 → 1, 10, 20
- rest -> sit on bench: 17, 172, 333, 488 → 19, 110, 268, 385 → 2, 9, 0, 0
- sit on bench -> seated, hands on knees: 483, 485, 525 → 383, 384, 388 → 5, 7, 16
- rest -> knitting: 6, 85, 190 → 1, 5, 10 → 1, 5, 10
- rest -> raising a teacup: 9, 76, 155 → 1, 4, 8 → 1, 4, 8
- rest -> sitting at her chair: 17, 172, 333, 488 → 19, 110, 268, 385 → 2, 9, 0, 0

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
