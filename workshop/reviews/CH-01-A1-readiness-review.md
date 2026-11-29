# CH-01-A1 — Angler straw hat and ribbon: readiness review

Review: Claude, November 29, 2026. Reference registration and assessment only. Not owner production approval; nothing built. The "Approved / Ready for production" badge drawn on the plate is decorative and carries no gate weight.

## Evidence

- Reference: `docs/visual-references/characters/CH-01-A1-The-Angler-Straw-Hat.png`, SHA-256 `5473aee5bdf0cc07b95ff16c038d57b1802b13233f067de8710b61915fa9756f`, 1536 × 1024 PNG, 3,015,079 bytes. Supplied by the owner November 29, 2026 as part of the Angler replacement package.
- Canon: CH-01 (`ff1902de…f4075`), "a cream woven straw hat with a teal band"; ribbon tails may be dropped if they cost phone-scale readability.
- Body it fits: CH-01-P2 replacement base (`a1ab2b9c…d75d9c`), hatless. No replacement body mesh exists yet.
- Existing implementation: three stacked procedural cylinders on the legacy head (`prototype/world/world.js` ~1022–1024); the integrated Meshy model carries a fused hat region (world.js ~846–848). Both stay untouched.

## Profiles: common + wearable

| Check | Result | Evidence |
| --- | --- | --- |
| common.canonical_scope | Pass, with note | Rounded crown, wide gently curved brim, teal band, rear bow with two tails — all within CH-01. The plate's straw reads honey-gold; canon says cream. Canon wins: the game authors its own cream felt/straw material, as today (`#e5c997`). |
| common.views_crop_ready | Pass (procedural) | Front, side, back and underside views plus ribbon, bow and brim details. Not a Meshy input; no crops needed. |
| common.parts_not_fused | Pass | Hat is fully separate from the body; band and bow are surface parts of the hat. |
| common.plan_resolved | Pass (proposed) | Procedural: lathe crown and brim with a recessed open interior, band as a thin ring, bow from two loops, a knot and two tails. Weave as material/normal detail, not geometry. Parented to the replacement rig's Head bone at the crown; static, no tail animation. |
| common.profile_checks_no_blockers | Blocked | Fit cannot be checked until the replacement body mesh exists. |
| wearable.construction_fit | Conditional | Construction is fully defined. The plate does not show the hat on the CH-01-P2 body (the A2 scale vignette uses a non-canonical head). Owner instruction substitutes final fit validation against the replacement mesh. |
| wearable.compatibility | Pass | Angler only. Must sit over the curl mass without the crown floating or curls poking through the brim; the recess depth is set at fit time. |
| wearable.motion_clearance | Pending | Verify brim and tails clear the shoulders and collar through stand, walk, sit, rod lift and the bench shuffle at mobile scale. Tails may be shortened or dropped per canon if they clip or blur. |

## Decision

Reference accepted for its purpose. Readiness: **not passed**. Open items: replacement body mesh and fit validation; owner approval of this exact reference and plan. No construction until both.
