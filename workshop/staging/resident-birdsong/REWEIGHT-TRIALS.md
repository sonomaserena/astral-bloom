# Mrs. Birdsong (CH-02): skin-weight correction trials (Claude Code, November 29, 2026)

Serena authorised local skin-weight corrections on November 29, 2026. No Meshy calls, no credits.

**Outcome: the model's weights are unchanged.** No weight-only correction clears the existing limits (25 edges torn, 25 triangles crushed) for the priority movements, and the variants that help the arms make sitting worse. The model stays the normalised `ab7e5fdf…`. Details and the evidence follow.

## Movements tested

`fixes/humanoid_check.py --character birdsong` runs the shared head, shoulder, elbow, hip and knee tests plus Mrs. Birdsong's own movements. `renders/character-poses.png` shows every pose.

| Motion | Edges torn (Meshy weights) | Triangles crushed | Result | Edges torn, best smoothing trial |
| --- | --- | --- | --- | --- |
| head turn | 6 | 0 | passes | 6 |
| head nod | 0 | 0 | passes | 0 |
| head tilt | 1 | 0 | passes | 0 |
| sideways glance | 0 | 0 | passes | 2 |
| arm raise (shoulder) | 309 | 0 | **tears** | 141 |
| arm forward (shoulder) | 87 | 1 | **tears** | 57 |
| arm to body (shoulder) | 1 | 2 | passes | 0 |
| elbow bend | 49 | 0 | **tears** | 18 |
| hip forward | 39 | 0 | **tears** | 40 |
| hip back | 14 | 0 | passes | 14 |
| hip out | 6 | 0 | passes | 7 |
| knee bend | 22 | 1 | passes | 8 |
| walk step | 23 | 1 | passes | 26 |
| wave | 347 | 0 | **tears** | 246 |
| lift rod (both hands) | 320 | 2 | **tears** | 236 |
| sit on bench | 488 | 27 | **tears** | 478 |
| seated, hands on knees | 525 | 28 | **tears** | 506 |
| knitting | 190 | 6 | **tears** | 143 |
| raising a teacup | 155 | 1 | **tears** | 114 |
| peering through the telescope | 222 | 1 | **tears** | 162 |
| storytelling, finger raised | 210 | 1 | **tears** | 117 |
| laughing, hands to chest | 208 | 3 | **tears** | 150 |
| looking over her glasses | 177 | 6 | **tears** | 130 |
| sitting at her chair | 488 | 27 | **tears** | 478 |

15 of 24 motions tear with Meshy's weights; 15 with the best smoothing trial.

Transitions, edges torn at each step with Meshy's weights (`!` fails):

- rest -> walk step: 0, 7, 23
- rest -> wave: 54!, 226!, 347!
- rest -> sit on bench: 17, 172!, 333!, 488!
- sit on bench -> seated, hands on knees: 483!, 485!, 525!
- rest -> knitting: 6, 85!, 190!
- rest -> raising a teacup: 9, 76!, 155!
- rest -> sitting at her chair: 17, 172!, 333!, 488!

## Why weights can't fix these

The model is one joined surface. Meshy fused {'angler': 'his hands rest against the cardigan hem and thighs', 'birdsong': 'her hands rest against the sweater at her hips'}, so hand and hip share real skin there, not just touching surfaces. The arm tears all sit in that contact, at hip height. It is not at the shoulder.

- **Smoothing the weights** spreads the stretch over a wider band. That helps the arms, but the hand and hem then drag each other, and sitting gets worse.
- **Splitting the weights sharply** tears the seam itself.
- **Holding the leg weights fixed** pulls arm weight into the thighs, so every arm swing drags them.

Her long sweater covers her thighs, and its front has to fold at a seat. That holds only to about 0.25 rad (14°); a full seat tears 488 edges, 160 of them inside the hem itself. Linear blend skinning, the method the game uses, can't fold felt, whatever the weights.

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
