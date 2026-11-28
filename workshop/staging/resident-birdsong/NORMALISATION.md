# Mrs. Birdsong (CH-02): humanoid rig normalisation (Claude Code, November 28, 2026)

Owner authorised this local correction on November 28, 2026. No Meshy calls, no credits.

## What changed

`fixes/humanoid_rest.py`, applied through `fixes/apply.py` and recorded under the asset's `local_edits`. Model sha256 `cea3f5c8c4250cdb…` became `ab7e5fdf44c8e8b6…`.

- Meshy's 0.01 `Armature` scale is folded into the bone positions.
- Every bone now rests unrotated at its exact former position; local axes are the model's own (+Y up, +Z forward, +X the character's own left).
- The inverse bind matrices are rebuilt to match, so each bone's world matrix times its inverse bind matrix is still the identity.
- Meshy's baked animation clip and the data only it used are removed.

## What did not change, verified

- Every vertex position, normal, tangent, UV and triangle index, and every skin weight and joint index: byte-identical.
- All 24 bone names, their order and their hierarchy.
- The rest pose: every vertex sits within 0.0000004 units of the original model's true rest position (float rounding).
- 12,518 triangles. The model now measures 1.70 units tall, standing on y = 0. The manifest passes every check, and the status is `validated`.

The renders (`renders/front|side|back|top.png`) now centre the figure, on a grid in true model coordinates.

## Articulation check (`fixes/humanoid_check.py`, limits: 25 torn edges, 25 crushed triangles)

`renders/humanoid-poses.png` shows every pose, front and side.

| Motion | Edges torn | Triangles crushed | Result |
| --- | --- | --- | --- |
| head turn | 6 | 0 | passes |
| head nod | 0 | 0 | passes |
| head tilt | 1 | 0 | passes |
| sideways glance | 0 | 0 | passes |
| arm raise (shoulder) | 309 | 0 | **tears** |
| arm forward (shoulder) | 87 | 1 | **tears** |
| arm to body (shoulder) | 1 | 2 | passes |
| elbow bend | 49 | 0 | **tears** |
| hip forward | 39 | 0 | **tears** |
| hip back | 14 | 0 | passes |
| hip out | 6 | 0 | passes |
| knee bend | 22 | 1 | passes |
| walk step | 23 | 1 | passes |
| wave | 347 | 0 | **tears** |
| lift rod (both hands) | 320 | 2 | **tears** |
| sit on bench | 488 | 27 | **tears** |
| seated, hands on knees | 525 | 28 | **tears** |

Transitions, edges torn at each step (`!` fails):

- rest -> walk step: 0, 7, 23
- rest -> wave: 54!, 226!, 347!
- rest -> sit on bench: 17, 172!, 333!, 488!
- sit on bench -> seated, hands on knees: 483!, 485!, 525!

## Clean working range of each joint

| Joint | Clean to |
| --- | --- |
| Elbow bend | 0.9 rad (52°): 25 torn |
| Hip swing forward | about 0.3 rad (17°); 0.35 tears 8, 0.5 tears 39 |
| Arm forward | 0.5 rad (29°): 18 torn |
| Arm raise | 0.35 rad (20°): 13 torn |
| Sitting (hips and knees together) | about 0.25 rad (14°); 0.35 tears 17, a full seat tears 488 |

Edges torn by angle (radians):

| Motion | Angle:edges torn |
| --- | --- |
| arm raise | 0.20:1 0.35:13 0.50:47 0.70:128 0.90:210 1.10:266 1.35:357 |
| arm forward | 0.20:1 0.35:4 0.50:18 0.70:48 0.90:97 1.10:173 1.35:266 |
| elbow bend | 0.20:0 0.35:1 0.50:2 0.70:13 0.90:25 1.10:38 1.35:71 |
| hip forward | 0.20:0 0.35:8 0.50:39 0.70:130 0.90:198 1.10:246 1.35:316 |
| sit (hips+knees) | 0.20:0 0.35:17 0.50:57 0.70:185 0.90:287 1.10:369 1.35:488 |

## Reading it

The head, the hips (within the ranges above), the knees and a full walking step are clean, and so is the elbow up to about 50°. Raising the arms, swinging them forward past about 30°, and a full seat tear. The tearing comes from Meshy's own skin weights, which this correction deliberately preserved. The short sleeves are weighted into the body, and the trousers and hem into the legs. A free local reweighting of the shoulder and hip blends, like the bear's leg fix, is the likely remedy. It would change the weights, so it needs Serena's go-ahead. Until then the model is sound for standing, walking, looking about and small hand gestures.
