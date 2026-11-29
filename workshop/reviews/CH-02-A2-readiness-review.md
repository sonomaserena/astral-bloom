# CH-02-A2 — Mrs. Birdsong personal accessories: readiness review

Review: Claude, November 29, 2026. Reference and assessment only; nothing built and no owner approval implied.

**Reference:** `docs/visual-references/characters/CH-02-A2-Mrs-Birdsong-Personal-Accessories.png`, 1774 × 887 RGB PNG, 2,278,499 bytes, SHA-256 `d58bb4f43f19a1f4affdeae8b891c2656b4586101f3cfa4ded400611043cae0e`. Supplied by the owner November 29, 2026. Each item gets an isolated view and an in-use vignette.

**Canon:** CH-02 transfer details. The characters README defers two items: the handheld telescope (the hill's tripod telescope stays the landmark) and the teacup as a new collectible.

| Item | Scope | Plan | Status |
| --- | --- | --- | --- |
| Round brass glasses | In canon and required by the CH-02-P plan | Reuse the existing procedural rims and bridge (`world.js` ~1104–1107). Recolour to brass, thin the rims, add temples that tuck into the hair. Fixed to the head bone, never fused to the base. | Ready pending fit on the replacement mesh |
| Knitting kit | In canon: "pink yarn and needles at her chair" | Reuse the existing static yarn ball and needles at the chair (~1129–1130). Add ball ends to the needles and an optional trailing strand. The held-knitting vignette with a swatch would be a new animation state, so it stays deferred. | Satisfied by reuse |
| Handheld telescope | **Deferred by canon** | Not built. Peering keeps using the existing hill telescope. | Needs an explicit owner scope decision to change |
| Teacup | **Deferred by canon** as a collectible. "Raising a teacup" is only a gesture target, and the game has no cup and no cup behaviour. | Not built. A static cup at her table would be the most it could be, and that needs owner approval. | Needs an owner scope decision |

| Check | Result | Evidence |
| --- | --- | --- |
| common.canonical_scope | Pass for glasses and knitting kit; telescope and teacup outside current scope | See the table above. |
| common.views_crop_ready | Pass (procedural) | Isolated views define each object's shape. The labels on the plate don't matter for procedural work. |
| common.parts_not_fused | Pass | Every item is independent of the body mesh. |
| common.plan_resolved | Pass for glasses and kit; open for telescope and teacup | Reuse existing code; no new interactions or routines. |
| common.profile_checks_no_blockers | Blocked | Glasses fit needs the mesh; scope decisions are open. |
| prop.views_scale | Pass | Scale comes from the in-use vignettes on her own head and hands, plus the existing chair props. |
| prop.interaction_surfaces | Pending | Glasses: nose bridge and temples clear the hair at the replacement head. Grip points for telescope and cup are documented only. |
| prop.movable_parts | Pass | Nothing moves in the current scope. |

**Decision:** reference accepted. **Not ready** until glasses fit is checked on the replacement mesh, the owner decides on the telescope and teacup (default: stay deferred), and the owner approves this exact reference and plan.
