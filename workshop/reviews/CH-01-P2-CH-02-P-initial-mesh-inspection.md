# Initial mesh inspection: Angler (CH-01-P2) and Mrs. Birdsong (CH-02-P)

Claude Code, November 29, 2026. One owner-authorized mesh-only generation per character. No remesh, rig, retry, accessory construction or integration. The live residents, their approvals and the legacy pins are unchanged (`workshop.py check` passes).

## Gates and spend

Both candidates passed readiness before submission (`cleared: true`, no problems). The re-cut crops matched the owner-approved pixel hashes exactly. Submitted through `workshop.py generate` with `should_texture: false`.

| Candidate | Task | Credits | Balance after | Raw mesh SHA-256 | Triangles | Size |
| --- | --- | --- | --- | --- | --- | --- |
| resident-angler-p2 | `01a226f2-3dcf-7205-b863-81107c593319` | 20 | 875 | `f3cf17d5d208a22b…288af` | 991,756 | 23.8 MB |
| resident-birdsong-p | `01a226f2-c209-7121-9ec9-ada63b8ec87e` | 20 | 855 | `86abdcd6394a8d11…fd0e2` | 2,728,890 | 65.5 MB |

Total spent: 40 credits. Remaining: 855, against a 100-credit reserve.

Both meshes have one material, no textures, images or vertex colours, and a height of 1.903 units. They exceed the 15,000-triangle and 2.5 MB budgets and have no rig yet, as every raw generation does. The 12,000-triangle remesh and the normalisation bring them back within budget. The raw GLBs are kept locally and out of git because of their size. Meshy keeps API models for about three days, so remesh within that window or regenerate.

Renders: `workshop/staging/<candidate>/renders/{front,side,back,top}.png`.

## Measurements

Horizontal sections of the raw meshes, in model units (height 1.903). Each figure is the gap between the sleeve and the torso on each side, and between the legs.

| | Angler | Mrs. Birdsong |
| --- | --- | --- |
| Sleeves leave the torso | about y −0.05 | about y −0.12 |
| Sleeve-to-torso gap | 0.036 at −0.05, 0.08 at −0.20, 0.17 at the hands | 0.04 at −0.12, 0.08 at −0.18, 0.19 at the hands |
| Crotch (last surface on the centreline) | y −0.51 | y −0.51 |
| Leg gap below the crotch | 0.04 at the thighs, 0.06–0.15 knee to boot | under 0.03 from −0.52 to −0.66 (open, never touching), then 0.05–0.10 to the boots |
| Boots | separate | separate |

## Findings

**Arms, torso and hands.** Both pass. The old Meshy models fused each hanging arm into the garment from hand to armpit, which `humanoid_free_hands.py` had to cut apart (arm raise tore 340 edges before the repair). Both new meshes have measured daylight under the sleeves from just below the armpit, and the hands and cuffs are distinct. Mrs. Birdsong's narrow clearance is open from y −0.12 down. Between the armpit and −0.12 the upper sleeve lies against the side of the sweater. That is normal armpit contact and the rig's shoulder weighting should handle it, but it is the first place to inspect after rigging.

**Legs and boots.** Both pass. The legs are independent from the crotch down, and both pairs of boots stand apart. Mrs. Birdsong's inner thighs run close for about 0.14 units, which is a minor weight-bleed risk in walk and sit.

**Shoulders, elbows, hips, knees.** Smooth, simple tubes with no folds baked across the joints. Sleeves are straight with a slight A-angle. Knees sit inside plain trouser legs.

**Garments.** The Angler's cardigan hem flares out from the trousers at about y −0.32 to −0.41, covering the hips and the top of the seat, and stands off at the back. Mrs. Birdsong's thick ribbed sweater hem sits at about the same height. Both still cover the hip joint, so the seated pose needs corrective shapes, as the live models did. The cardigan opening, pockets, buttons, turtleneck and cuffs are clean surfaces with no holes.

**Head, hair and face.** High fidelity. The Angler has a full round curl mass, a hairline and ears. Mrs. Birdsong has two yarn buns, silver sweeps, a nose and ear tendrils. The sculpted eyes are faint on both, which doesn't matter because the game pins its own eyes, cheeks and mouth onto the face surface. Mrs. Birdsong's ear tendrils are thin loops and may break up or vanish at 12,000 triangles. That is acceptable for fixed hair and is a polish item if it happens. Fine knit ridges and curl detail will soften at remesh, as planned; the material pass carries them.

**Holes, fusion, missing geometry.** None found in the renders or sections.

## Remaining articulation risks

1. Seat: the cardigan and sweater hems over the hips. Reuse `humanoid_seat_correctives.py` after rigging; expect a smaller problem than before.
2. Mrs. Birdsong's armpit-to-−0.12 contact and close inner thighs: check weight bleed in arm raise and walk.
3. Hat, glasses and rod fit (CH-01-A1, CH-02-A1, CH-02-A2) against the new heads and hands after rigging.
4. Scale: the raw meshes are 1.903 units tall. Normalise to the live residents' size and ground origin at rigging, as before.

## Recommendation

Both meshes pass initial inspection, and the improved references fixed the problem they were drawn to fix. Proceed with remesh (about 5 credits each) and biped rig (about 5 each), about 20 credits in total, leaving about 835. That needs owner authorization, and should happen within about three days so Meshy still holds the generation tasks.
