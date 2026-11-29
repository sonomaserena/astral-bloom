# Articulation checkpoint: Angler (CH-01-P2) and Mrs. Birdsong (CH-02-P)

Claude Code, November 29, 2026. Remesh and biped rig authorized by Serena (about 20 credits). No accessories, integration or deployment. The live residents, Button and the legacy pins are unchanged (`workshop.py check` passes).

## Spend

| Step | Angler task | Mrs. Birdsong task | Credits |
| --- | --- | --- | --- |
| Remesh to 12,000 triangles | `01a226fa…` | `01a226fb…` | 5 + 5 |
| Biped rig | `01a226fc…` | `01a226fd…` | 5 + 5 |

20 credits spent, as authorized. Balance 835 (reserve 100). Across the pass (generate, remesh, rig): 60 credits.

## Remesh inspection (before rigging)

The Angler came out at 12,477 triangles and 0.63 MB; Mrs. Birdsong at 12,156 and 0.84 MB. Triangle-plane sections confirm the clearances survived. The sleeves leave the torso from y −0.10 (Angler) and −0.05 (Mrs. Birdsong), widening to 0.14 and 0.20 units at the hands. Both pairs of legs are separate from the crotch down. Silhouettes, buns, curls and Mrs. Birdsong's ear tendrils all held. Kept as `remeshed.glb`.

## Rig and normalisation

Meshy's biped rig was normalised with `humanoid_rest.py`. Both models stand 1.70 units tall on y = 0, exactly like the live residents. The 24 bone names, their order and their hierarchy are **identical** to the live residents, so the existing animation code addresses them unchanged. Meshy's rigged file is kept as `model-rigged-meshy.glb`.

## Corrections, re-derived from each new mesh

1. `humanoid_free_hands.py`. The sleeve radius, cut and weights are computed from each model. Angler: 130 triangles cut near the armpit, 1,454 arm vertices made arm-only. Mrs. Birdsong: 347 triangles cut, 6,011 vertices made arm-only.
2. `humanoid_seat_correctives.py`. Twelve morph targets solved fresh for each mesh; every stage settles at 7 torn edges or fewer.

## Results (torn edges / crushed triangles; limit 25 / 25)

| Motion | Angler: Meshy weights → final | Live Angler final | Mrs. Birdsong: Meshy weights → final | Live Birdsong final |
| --- | --- | --- | --- | --- |
| head turn | 14 → 15 | 5 | 7 → **28** | 21 |
| arm raise | 100 → 3 | 2 | 129 → **47** | 14 |
| arm forward | 36 → 1 | 1 | 21 → 23 | 10 |
| elbow bend | 12 → 0 | 0 | 6 → 4 | 1 |
| hip forward | 0 → 0 | 0 | 77 → 0 | 3 |
| walk step | 0 → 0 | — | 20 → 4 | 9 |
| wave | 101 → 5 | — | 220 → **70** | 20 |
| sit on bench | 195 → 6 | — | 1126 → 2 | 0 |
| seated, hands on knees | 285 → 8 | — | 1357 → **35** | 16 |
| Angler: fishing / casting / rod / untangling / bench shuffle | 302 → 10, 84 → 2, 107 → 2, 89 → 2, 183 → 6 | | | |
| Mrs. Birdsong: knitting / teacup / peering / storytelling / laughing / over glasses | | | 158 → **35**, 111 → **30**, 173 → **52**, 116 → **28**, 160 → **38**, 134 → **49** | 10, 8, 17, 9, 7, 14 |

**Angler: passes all 23 motions and all 6 transitions.** The manifest reads `validated`.

**Mrs. Birdsong: the lower body passes.** Seat, walk and hips are solved, and the sit-on-bench and sitting-at-her-chair transitions pass at every step. **Ten upper-body motions fail at 28–70.** Her manifest stays at `rigged`.

Logs: `workshop/staging/<candidate>/check-{meshy-weights,hands-freed,final}.txt`. Pose sheets: `renders/character-poses.png`. Phone-scale and live-versus-new comparisons: `renders/key-poses-review-and-phone.png` and `renders/live-vs-new-key-poses.png`.

## Visual review, including phone scale

- **Angler.** At the same poses he is on a par with the live model, and mostly cleaner. The web under the raised arm (casting, waving) is smaller than the live Angler's. In side view a fin appears at the back of the cardigan hem. The seated lap shows small shards where the cardigan opens, where the live model shows a large flat sheet. At phone scale these read as minor.
- **Mrs. Birdsong.** Her tears sit at the shoulder tops (y 0.8–0.9) and the turtleneck collar (y 1.0). The deep cable-knit ridges that Meshy sculpted into the sweater stretch into thin spikes when the shoulder turns, and she shows a web under the arm in the wave. The live Birdsong has a web of similar size and flat shards in the same poses. At phone scale the new frizz is roughly as visible as the old shards, so this is a counted regression without being an obvious visual one.

## Risks to resolve before integration

1. **Arm rest angle (affects both).** The new A-pose holds the arms about 35° out, where the old models' arms hung close. The game's gesture and fishing rotations were tuned for the old rest pose, so the same angles now leave hands wide of the face, rod and chest. Integration needs a fixed per-model shoulder offset in the animation data. This is a small, data-only change, but it must be validated before shipping.
2. **Mrs. Birdsong's file size.** 2.88 MB against the 2.5 MB budget, because her seat shapes are larger. Likely fix: drop vertex attributes the game doesn't use, or use three corrective stages instead of four. Bounded.
3. **Mrs. Birdsong's shoulder and collar tears.** See the recommendation.
4. Accessory fit (hats, glasses, rod) still waits for after this checkpoint.

## Recommendation

- **Angler:** ready for accessory fitting and integration preparation, once the arm-offset adjustment is in.
- **Mrs. Birdsong:** one bounded local attempt, no credits. Smooth the sculpted knit relief on the sweater's shoulders and collar, then re-solve the arm weights. The production rules already say knit ridges belong to the material, not the geometry, and the material pass restores the look. If one attempt doesn't bring all ten motions under 25, stop. Then choose between accepting her at the live model's visual level (owner decision) and a clean regeneration with a smoother-knit reference (about 30 credits).
