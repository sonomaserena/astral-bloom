# The Angler (CH-01): skin-weight correction trials (Claude Code, November 29, 2026)

Serena authorised local skin-weight corrections on November 29, 2026. No Meshy calls, no credits.

**Outcome: the model's weights are unchanged.** No weight-only correction clears the existing limits (25 edges torn, 25 triangles crushed) for the priority movements, and the variants that help the arms make sitting worse. The model stays the normalised `3c49a893…`. Details and the evidence follow.

## Movements tested

`fixes/humanoid_check.py --character angler` runs the shared head, shoulder, elbow, hip and knee tests plus The Angler's own movements. `renders/character-poses.png` shows every pose.

| Motion | Edges torn (Meshy weights) | Triangles crushed | Result | Edges torn, best smoothing trial |
| --- | --- | --- | --- | --- |
| head turn | 5 | 0 | passes | 1 |
| head nod | 0 | 0 | passes | 1 |
| head tilt | 0 | 0 | passes | 0 |
| sideways glance | 0 | 0 | passes | 0 |
| arm raise (shoulder) | 340 | 0 | **tears** | 54 |
| arm forward (shoulder) | 106 | 0 | **tears** | 21 |
| arm to body (shoulder) | 4 | 6 | passes | 1 |
| elbow bend | 58 | 0 | **tears** | 13 |
| hip forward | 4 | 1 | passes | 19 |
| hip back | 3 | 0 | passes | 11 |
| hip out | 8 | 0 | passes | 10 |
| knee bend | 3 | 0 | passes | 8 |
| walk step | 20 | 1 | passes | 21 |
| wave | 259 | 0 | **tears** | 92 |
| lift rod (both hands) | 269 | 0 | **tears** | 86 |
| sit on bench | 80 | 30 | **tears** | 161 |
| seated, hands on knees | 160 | 31 | **tears** | 172 |
| fishing (seated, rod held out) | 219 | 31 | **tears** | 185 |
| casting (overhead swing) | 241 | 0 | **tears** | 70 |
| two-handed rod handling | 269 | 0 | **tears** | 86 |
| untangling line | 216 | 0 | **tears** | 57 |
| waving hello | 259 | 0 | **tears** | 92 |
| shifting along the bench | 81 | 27 | **tears** | 162 |

13 of 23 motions tear with Meshy's weights; 11 with the best smoothing trial.

Transitions, edges torn at each step with Meshy's weights (`!` fails):

- rest -> walk step: 0, 6, 20
- rest -> wave: 74!, 211!, 259!
- rest -> sit on bench: 0, 0, 16, 80!
- sit on bench -> seated, hands on knees: 77!, 95!, 160!
- rest -> fishing (seated, rod held out): 0, 20, 80!, 219!
- two-handed rod handling -> casting (overhead swing): 260!, 252!, 241!

## Why weights can't fix these

The model is one joined surface. Meshy fused {'angler': 'his hands rest against the cardigan hem and thighs', 'birdsong': 'her hands rest against the sweater at her hips'}, so hand and hip share real skin there, not just touching surfaces. The arm tears all sit in that contact, at hip height. It is not at the shoulder.

- **Smoothing the weights** spreads the stretch over a wider band. That helps the arms, but the hand and hem then drag each other, and sitting gets worse.
- **Splitting the weights sharply** tears the seam itself.
- **Holding the leg weights fixed** pulls arm weight into the thighs, so every arm swing drags them.

His cardigan hem and the trousers meeting between his legs fold at a full seat: clean to about 0.9 rad (52°) at the hips and knees, 80 edges torn at the full 1.35 rad (77°) seat. Linear blend skinning, the method the game uses, can't fold felt, whatever the weights.

Trials (scored on the hardest poses, then on all motions):

| Variant | Effect |
| --- | --- |
| Smooth every contact band, 2 to 10 rings | Arms improve (the Angler's arm raise 340 → 28–62); sitting worsens (80 → 131–225) |
| Smooth only where the arms meet the body | Same trade-off |
| Split each arm's weights from the legs' | Worse everywhere (walking 20 → 112–190) |
| Smooth sleeves only, thighs frozen | Arms barely improve; sitting still worsens |
| Smooth, leg weights held fixed | Every arm swing drags the thighs (up to about 1,900 edges) |
| Smooth hem only (body ↔ thigh), arms untouched | Sitting unchanged or slightly worse |

The table's last column is the best balanced trial: 4 rings, 30 passes, every contact band.

## What would fix them (each needs Serena's go-ahead)

1. **Free the hands (local geometry, free).** Cut the joined skin between each hand and lower sleeve and the hip or hem, close the openings, and ease the hands a hair away from the body. The rest pose changes only by a small gap at the hip. This is what unlocks the arm movements.
2. **A seated corrective shape (local geometry, free).** A sculpted "seated" morph for the garment front, blended in as the hips bend, so the hem folds over the thighs. This is the standard technique for garments under skinning.
3. **Or limit the seat.** For the Angler, a perching seat at about 50° at the hips and knees is already clean.
4. **Or regenerate from a production turnaround with the arms held away from the body** (about 30 credits each; not authorised).
