# CH-02-A1 — Mrs. Birdsong seasonal hats: readiness review

Review: Claude, November 29, 2026. Reference and assessment only; nothing built and no owner approval implied.

**Reference:** `docs/visual-references/characters/CH-02-A1-Mrs-Birdsong-Seasonal-Hats.png`, 1774 × 887 RGB PNG, 2,851,360 bytes, SHA-256 `dea9504f3921b1775e6cd9f3d85bd4744261162b425d7dc83ab87577a5e4b013`. Supplied by the owner November 29, 2026. Each hat gets three views: isolated three-quarter, worn (front, with glasses and buns), and underside.

**Canon:** CH-02. Spring is rose felt with a flower, summer is honey straw with a green bow, autumn is a mulberry knit beret (authoritative over CH-03's beret), and winter is a slate-blue knit with a pompom. All four match.

**Existing game:** one procedural cylinder-and-dome hat, recoloured by season (`prototype/world/world.js` ~1108–1110, 1137). On the Meshy model it is mounted at the seasonal hat anchors, and Button's perch stand is parented to the hat (~964–993). Four distinct shapes are canon, not new scope.

| Check | Result | Evidence |
| --- | --- | --- |
| common.canonical_scope | Pass | All four hats are named in CH-02. |
| common.views_crop_ready | Pass (procedural) | Not a Meshy input. Views cover crown, brim and interior. |
| common.parts_not_fused | Pass | Separate from the body; one hat is shown at a time. |
| common.plan_resolved | Pass (proposed) | Procedural, all parented to the head bone. Spring: cloche crown with a short brim and a felt flower. Summer: wide tilted straw brim, band and bow. Autumn: a slouched beret disc tilted toward her right. Winter: ribbed beanie with a turned cuff and pompom. Weave and knit go in the material, not the geometry. Swapping hats by season is existing behaviour. |
| common.profile_checks_no_blockers | Blocked | Fit and Button's perch can't be checked yet. |
| wearable.construction_fit | Conditional | Fit is shown on her own head, but from the front only. Side and back fit get validated against the replacement mesh, as with the Angler hat. |
| wearable.compatibility | Pending | Each hat must sit between the two buns without cutting into them. The summer brim and the autumn beret overlap the bun tops in the drawing, so they need a tilt or scale adjustment at fit time. Glasses must stay visible under every brim. |
| wearable.motion_clearance | Pending | Check peering, laughing and looking over her glasses at mobile scale. **Button's perch must transfer to all four shapes**: a defined stand point on each hat, including the beret's slope and next to the winter pompom. This preserves existing behaviour; it adds none. |

**Decision:** reference accepted. **Not ready** until the replacement mesh exists for fit, a perch point is set on each hat, and the owner approves this exact reference and plan.
