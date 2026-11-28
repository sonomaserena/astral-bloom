# CH-13 — procedural egg specification

Owner approved the exact parameters in spec.json on November 28, 2026: “Approved: CH-13 egg spec.” The source is the owner-uploaded 1536 × 1024 JPEG copy of the approved CH-13 concept sheet, registered in the repository as docs/visual-references/characters/CH-13-The-Egg.png. The original PNG could not be retrieved through the ChatGPT connector. These are visual design estimates from the illustrated views, not precise 3D measurements or a verified match of the JPEG bytes to the PNG.

## Readings and design decisions

| Parameter | Approved value | Reasoning |
| --- | --- | --- |
| aspect | 1.24 | Soft upright egg; gently taller than wide. |
| taper | 0.16 | Upper half narrows to a soft bud-like crown. |
| bands | 8 | Four apparent front-facing segments with counterparts around the rear; even alternating chart colours, one band per petal. |
| twist | 0.46 turns | Just under half a turn from base to tip; visual estimate from curved seam paths. |
| puff | 0.05 | Slightly raised, plush felt between seams. |
| cord width / height | 0.038 / 0.020 | Visible raised braided embroidery. |
| speckle count / size | 14 per band / 0.011 | Small pale seed stitches, evenly represented without a rigid grid. |
| hinge | 0.23 | Low fold leaves a small cup at the base. |
| open angle | 72 degrees | Broad lotus-like opening without intentionally flattening petals. |
| untwist | 0.82 | Most twist relaxes while some spiral character remains. |

Dimensions use the handoff's normalized convention (width-relative except hinge, which is height-relative). The top row suggests eight bands, while the open illustration seems to show nine or ten tips/slivers. Perspective, overlapping petals and central glow make the count uncertain. Eight is the approved implementation decision: four petals in each star colour, and the same continuous bands become the same eight petals. Do not add decorative extra petals simply to mimic the illustrated overlap.

## Implementation and review

- Use two chart colours alternating along continuous spiral bands. Maintain recognizable colours under garden lighting, including matching-colour chart pairs.
- Raised braided cord and pale seed stitches follow the shell as it folds. Use felt construction, not realistic shell fragments or flat painted stripes.
- Warm 1: gentle wobble and faint inner glow. Warm 2: stitched zigzag crack cue, visually following the spiral structure where practical. Warm 3: stronger light leakage before opening. Preserve the existing three-warming flow; the third warming leads to the soft opening rather than adding a fourth required interaction.
- At hatch, the eight hinged petals open smoothly and untwist, retaining a low cup. Tune the geometry/pivot interpretation of the approved 72-degree angle so petals read upright and lotus-like rather than intersecting the ground. Flag any material deviation from the approved values for owner review.
- Keep the egg family-neutral. No creature silhouettes, ears, tails or frills through the shell. No straw nest, basket, scales, realistic cracks or yolk.
- Respect reduced motion; avoid flying fragments. Preserve game state, chart personalization and current hatching location. Test the existing hatching flow and provide closed, warm 1, warm 2, warm 3 and fully open renders for owner visual approval before release.

No GLB, crops, rig, Meshy calls or credits are required. Specification approval is recorded separately from visual approval of the implementation. Registry remains planned until the integrator advances it according to the code-built egg workflow; this avoids inventing a new registry status.
