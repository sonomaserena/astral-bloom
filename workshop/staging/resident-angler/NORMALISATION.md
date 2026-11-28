# The Angler (CH-01): humanoid rig normalisation (Claude Code, November 28, 2026)

Owner authorised this local correction on November 28, 2026. No Meshy calls, no credits.

## What changed

`fixes/humanoid_rest.py`, applied through `fixes/apply.py` and recorded under the asset's `local_edits`. Model sha256 `98d06e85ccd52347…` became `3c49a89320055eaa…`.

- Meshy's 0.01 `Armature` scale is folded into the bone positions.
- Every bone now rests unrotated at its exact former position; local axes are the model's own (+Y up, +Z forward, +X the character's own left).
- The inverse bind matrices are rebuilt to match, so each bone's world matrix times its inverse bind matrix is still the identity.
- Meshy's baked animation clip and the data only it used are removed.

## What did not change, verified

- Every vertex position, normal, tangent, UV and triangle index, and every skin weight and joint index: byte-identical.
- All 24 bone names, their order and their hierarchy.
- The rest pose: every vertex sits within 0.0000004 units of the original model's true rest position (float rounding).
- 12,457 triangles. The model now measures 1.70 units tall, standing on y = 0. The manifest passes every check, and the status is `validated`.

The renders (`renders/front|side|back|top.png`) now centre the figure, on a grid in true model coordinates.

## Articulation check (`fixes/humanoid_check.py`, limits: 25 torn edges, 25 crushed triangles)

`renders/humanoid-poses.png` shows every pose, front and side.

| Motion | Edges torn | Triangles crushed | Result |
| --- | --- | --- | --- |
| head turn | 5 | 0 | passes |
| head nod | 0 | 0 | passes |
| head tilt | 0 | 0 | passes |
| sideways glance | 0 | 0 | passes |
| arm raise (shoulder) | 340 | 0 | **tears** |
| arm forward (shoulder) | 106 | 0 | **tears** |
| arm to body (shoulder) | 4 | 6 | passes |
| elbow bend | 58 | 0 | **tears** |
| hip forward | 4 | 1 | passes |
| hip back | 3 | 0 | passes |
| hip out | 8 | 0 | passes |
| knee bend | 3 | 0 | passes |
| walk step | 20 | 1 | passes |
| wave | 259 | 0 | **tears** |
| lift rod (both hands) | 269 | 0 | **tears** |
| sit on bench | 80 | 30 | **tears** |
| seated, hands on knees | 160 | 31 | **tears** |

Transitions, edges torn at each step (`!` fails):

- rest -> walk step: 0, 6, 20
- rest -> wave: 74!, 211!, 259!
- rest -> sit on bench: 0, 0, 16, 80!
- sit on bench -> seated, hands on knees: 77!, 95!, 160!

## Clean working range of each joint

| Joint | Clean to |
| --- | --- |
| Elbow bend | 0.9 rad (52°): 29 torn |
| Hip swing forward | 0.9 rad (52°): 23 torn |
| Arm forward | 0.5 rad (29°): 23 torn |
| Arm raise | about 0.3 rad (17°); 0.35 tears 29 |
| Sitting (hips and knees together) | 0.9 rad (52°): 6 torn, 9 crushed; a full 1.35 rad seat tears 80 and crushes 30 |

Edges torn by angle (radians):

| Motion | Angle:edges torn |
| --- | --- |
| arm raise | 0.20:4 0.35:29 0.50:75 0.70:145 0.90:198 1.10:226 1.35:253 |
| arm forward | 0.20:4 0.35:10 0.50:23 0.70:51 0.90:93 1.10:133 1.35:185 |
| elbow bend | 0.20:0 0.35:4 0.50:8 0.70:18 0.90:29 1.10:43 1.35:58 |
| hip forward | 0.20:0 0.35:2 0.50:4 0.70:17 0.90:23 1.10:41 1.35:65 |
| sit (hips+knees) | 0.20:0 0.35:0 0.50:0 0.70:0 0.90:6 1.10:31 1.35:80 |

## Reading it

The head, the hips (within the ranges above), the knees and a full walking step are clean, and so is the elbow up to about 50°. Raising the arms, swinging them forward past about 30°, and a full seat tear. The tearing comes from Meshy's own skin weights, which this correction deliberately preserved. The short sleeves are weighted into the body, and the trousers and hem into the legs. A free local reweighting of the shoulder and hip blends, like the bear's leg fix, is the likely remedy. It would change the weights, so it needs Serena's go-ahead. Until then the model is sound for standing, walking, looking about and small hand gestures.
