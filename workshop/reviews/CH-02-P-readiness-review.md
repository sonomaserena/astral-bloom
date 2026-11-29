# CH-02-P — Mrs. Birdsong production turnaround: readiness review

Review: Claude, November 29, 2026. Formal PRARP review of the body-only base. Accessories (glasses, seasonal hats, telescope, knitting kit, cup) are out of scope here and will be reviewed on their own sheet. Not owner approval; nothing generated.

## Evidence

- Candidate: `CH-02-P-Mrs-Birdsong-Production-Turnaround.png`, supplied by the owner November 29, 2026. 3072 × 1536 RGB PNG, 5,118,438 bytes, SHA-256 `0d501e0c8cb330faa21bd7f1df3289c5d65c2b901b0da5eb3eaf51ca65c58159`. Not yet in the repository.
- Layout: three panels, 1024 px each (front, side facing right, back). Figure spans roughly y 52–1368 with side margins of about 90 px. Panel boundaries still need to be confirmed before proposing crop boxes.
- Canon: CH-02 (`9e590a51…ff7f`). Plan of record: PRARP §3 founding residents, CH-02-P.
- Live asset: `resident-birdsong` is integrated. Its Meshy model needed `humanoid_free_hands.py` because the sleeves were fused to the torso, plus seated correctives. Avoiding that repair is the main reason this sheet exists.
- Measurements: background-difference mask, row by row, on the front and back panels at full resolution.

## Checks

| Check | Result | Evidence |
| --- | --- | --- |
| common.canonical_scope | Pass | Honey hair going silver, two yarn buns, pale skin, oversized lavender cable knit with lilac ribbing and turtleneck, sage felt trousers with stitched seams, brown felt boots. Hatless and glasses-free, as the CH-02-P plan requires. No added items. |
| common.views_crop_ready | Pass with minor notes | Distinct front, true profile and back views at matching pose and scale, plain background, even light, no labels or props. Minor issues: soft cast shadows on the floor that merge with the soles. In the profile, the near bun sits further back on the crown than the front view implies. Neither one blocks the review. |
| common.parts_not_fused | **Fail** | In both front and back views, the inner sleeve sits against the sweater body from the armpit down to the cuff. Negative space first appears only at the cuffs, about 10–30 px at full resolution, roughly 1–2% of figure height. Above that, sleeve and torso form a single silhouette. This is the condition that fused the live model. |
| common.plan_resolved | Pass (proposed) | Meshy mesh-only base, biped rig. Hair and buns are fixed on the base, and the small ear tendrils can merge or drop. Glasses and the four seasonal hats are separate and fitted to the head bone. Telescope, knitting kit and cup stay independent. The existing hat anchors and Button's perch must transfer to the new head. Match current scale and ground origin. |
| common.profile_checks_no_blockers | **Fail** | Blocked by the A-pose and fusion results. |
| humanoid.a_pose | **Fail** | Arms are about 30° from vertical, below the 35–45° target. Elbows and hands are relaxed and consistent, but the sleeves do not read as separate from the torso. |
| humanoid.legs_separated | Pass | The gap between the trouser legs is continuous from the crotch (about y 1010) to the boots. It is narrow at the top (7–12 px) and widens to 35–45 px at the boots. The boots are separate down to the floor shadow. |
| humanoid.cuffs_hems_clearance | Pass for reference | Rolled cuffs, hands, hem rib and trouser hems are all distinct. The bulky sweater covers her hips. Seated folding remains a corrective risk, just as on the live model. |
| humanoid.accessories_documented | Pass | This plate is deliberately body-only. The accessory sheet will cover the rest. |
| humanoid.pose_tests_identified | Pass | Stand, walk, sit, arm raise and reach. Then the CH-02 gesture targets that stay in existing behavior: peering, storytelling with a raised finger, laughing, looking over her glasses. Also check hat-swap fit, glasses fit, and the existing hill telescope stance at mobile scale. No new routines. |

## Decision

**Not ready. One targeted revision.** Everything except the arms is ready. Redraw the front and back views with:

- arms at about 40° from vertical;
- a clear background gap under each sleeve from the armpit to the cuff;
- identity, sweater volume and proportions unchanged.

Ideally, also drop the floor shadow and keep the profile's bun placement consistent with the front view. Keep the side view unless the redraw changes it.

Then add the revised plate to the repository with a verified hash, register it as an isolated candidate next to the live `resident-birdsong`, and send it for owner approval of the exact reference, plan and crops. The integrated model, its approvals and the legacy pins are untouched.

## Revision 2 — November 29, 2026

Candidate: 3072 × 1536 RGB PNG, 5,075,864 bytes, SHA-256 `5724a6b53a07de0aa8a4037c3d54ef1c4c667d86974362e2a1752cae1f3ae18a`. Not yet in the repository. Same measurement method as above.

| Check | Result | Evidence |
| --- | --- | --- |
| common.parts_not_fused | Pass | The sleeves now stand fully clear of the torso in the front and back views. Background shows under each arm from armpit to cuff. |
| humanoid.a_pose | **Fail (overcorrected)** | The hands (about y 520–620) now sit above the shoulder seam (about y 620–680): roughly 105–120° from vertical, past a T-pose, against a 35–45° target. Measured shoulder to hand, the arms also read shorter than in revision 1, which points to foreshortening toward the camera. |
| common.views_crop_ready | **Fail (views disagree)** | In profile, the near arm is bent at the elbow, with the hand raised and held about 150 px in front of the chest, separated from it by background. The front and back show straight arms out to the sides. These are two different poses, a forward reach and a lateral raise. Meshy would receive conflicting depth. |
| humanoid.legs_separated | Pass | Unchanged: continuous gap from crotch to boots. |
| Floor shadow | Improved | The shadow no longer merges the soles in the front view. |
| Profile bun placement | Unchanged | Still a minor note, not a blocker. |

All other checks stand as in the original review.

**Decision: not ready; second targeted revision.**

- **Front and back:** lower the arms to about 40° from vertical, straight out to the sides with no forward reach, and keep the clear gap now achieved under each sleeve.
- **Side:** show the same pose. In profile, an A-pose arm hangs down the side of the body with the hand at roughly hip level. The side view from the first candidate already did this and can be reused.
- **Unchanged:** face, hair, sweater volume and legs.

## Revision 3 — November 29, 2026 (registered candidate)

Candidate: `docs/visual-references/characters/CH-02-P-Mrs-Birdsong-Production-Turnaround.png`, 3072 × 1536 RGB PNG, 3,943,120 bytes, SHA-256 `cc7cc5c947894b4679bcb9bd5c1e225ca0e340f64cf06120c241d837c096a638`. Added to the repository; the bytes match this hash.

| Check | Result | Evidence |
| --- | --- | --- |
| humanoid.a_pose | Pass | Arms are about 35° from vertical, measured from shoulder to hand centre, in the plane of the body. That is the low end of the 35–45° target. Elbows and wrists are relaxed and consistent. |
| common.parts_not_fused | Pass | Background shows under each sleeve from just below the armpit (about y 750) all the way down, widening from about 5–18 px to 30 px by mid-sleeve, 45 px at the cuff and about 95 px at the hands. Back view matches. The gap is narrow just under the armpit; watch that join in the first mesh. |
| common.views_crop_ready | Pass | Profile now faces left and shows the near arm hanging at her side with the hand over the hip: the same pose as front and back. Floor shadows are gone. Silver streaks and bun placement now agree across all three views. Each figure sits inside its own 1024-px third with at least 113 px side margins and no overlap between panels. |
| humanoid.legs_separated | Pass | Continuous gap from crotch (about y 990, 3 px) widening to 50 px at the boots; boots fully separate. |
| common.canonical_scope, common.plan_resolved, humanoid.cuffs_hems_clearance, humanoid.accessories_documented, humanoid.pose_tests_identified | Pass | As in the original review. Accessories are covered by CH-02-A1 and CH-02-A2. |
| common.profile_checks_no_blockers | Pending | Owner approvals only. |

Proposed crop boxes are the three exact thirds: front [0, 0, 1024, 1536], side [1024, 0, 2048, 1536], back [2048, 0, 3072, 1536]. Pixel SHA-256 of each box, in that order: `3abe3f45…087f6`, `ec1ab8f8…ffb3f`, `2ffd0f56…f7782`.

**Decision: visual readiness passed.** Registered as the isolated candidate `resident-birdsong-p`; the integrated model, its approvals and the legacy pins are unchanged. Remaining: owner approval of this exact reference and plan, crop approval, and a separately authorized Meshy generation.

## Owner decisions — November 29, 2026

- Serena approved the CH-02-P sheet, its production plan and the three crop boxes. The approvals were recorded with `workshop.py approve` and bound to the readiness digest and to the hashes of the workshop-cut crops. The raw-third hashes listed above were taken before cropping and are superseded.
- Meshy generation is authorized and runs only when Serena decides. Credit-log, reserve and no-automatic-retry rules apply.
- The handheld telescope and teacup stay deferred (CH-02-A2).
- `resident-birdsong-p` now clears the readiness gate. CH-02-A1 and CH-02-A2 still wait on fit validation against the generated mesh.
