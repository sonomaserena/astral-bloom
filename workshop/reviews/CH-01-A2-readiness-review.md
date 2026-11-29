# CH-01-A2 — Angler fishing equipment: readiness review

Review: Claude, November 29, 2026. Reference registration and assessment only. Not owner production approval; nothing built. The "Approved" badge on the plate is decorative.

## Evidence

- Reference: `docs/visual-references/characters/CH-01-A2-The-Angler-Fishing-Equipment.png`, SHA-256 `3962e9151b03f309886eaabe7c3d1425d78ed1d58a833085d2cebe90852aa2e3`, 1536 × 1024 PNG, 2,517,277 bytes. Supplied by the owner November 29, 2026.
- Canon: CH-01 — "a reed rod with a cork float, as a separate accessory the game builds and animates itself"; the tackle tin is listed under *ignore or defer* as a new interactable prop (characters README, Wave 1).
- Existing procedural equipment (`prototype/world/world.js` ~1025–1056): tapered cylinder pole (1.45 long, attached at the hand), coral sphere cork on the pond, two-point line from rod tip to cork, and the existing periodic snag-tug lift. The bench is LM-09 and out of scope here.
- Scale: the plate's scale vignette uses a pale, differently-haired head that is not CH-01. It is disregarded; canonical CH-01 proportions and the existing rod length govern.

## Profiles: common + prop, per component

| Component | Plan | Status |
| --- | --- | --- |
| Reed rod | Reuse the existing tapered pole; add a few raised node rings (modest geometry) and a cane material. Grip at the butt, attached to the hand bone as now. "Flexible tip" is deferred polish; the existing rigid lift stays. | Satisfied by reuse |
| Cork float | Reuse existing float and its bob; reshape sphere → short rounded cylinder, pitted cork as material. Its current coral colour vs. natural cork is an owner colour call. | Satisfied by reuse, minor reshape |
| Fishing line | Reuse existing two-point line; recolour to cream thread. | Satisfied by reuse |
| Coiled line | Static dressing only, if wanted. No routine attached. | Optional — owner scope call |
| Tangled line | Would only appear as a visual state during the existing snag-tug. Showing it is not a new routine, but it is a new visual state; default is not to build it. | Deferred unless owner asks |
| Tackle tin | Canon defers it as an interactable. At most a closed, static dock prop with no lid behaviour; the "open" view is documentation only. No dimensions supplied. | Blocked: scope decision and size |

| Check | Result | Evidence |
| --- | --- | --- |
| common.canonical_scope | Pass for rod, cork, line; tin outside current scope | See table. |
| common.views_crop_ready | Pass (procedural) | Assembly, taper side view, float, line and tin closed/open views. Not a Meshy input. |
| common.parts_not_fused | Pass | Every item independent of the body mesh, as before. |
| common.plan_resolved | Pass for rod/cork/line; open for tin, coil, tangle | Reuse existing code; no new interactions or routines. |
| common.profile_checks_no_blockers | Blocked | Tin size and scope; hand-grip fit needs the replacement rig. |
| prop.views_scale | Pass except tin | Rod/cork/line scale already set by existing code; tin has no size. |
| prop.interaction_surfaces | Pending | Butt grip against the replacement LeftHand bone; rod-tip to cork line endpoint unchanged. |
| prop.movable_parts | Pass | Rod lift and cork bob are existing animations. Tin lid stays closed and static. |

## Decision

Reference accepted. Rod, cork and line can be satisfied by small changes to existing procedural equipment. Readiness: **not passed** until the replacement rig exists for grip validation, the owner decides on the tin (static or deferred, plus size) and the optional coil/tangle, and the owner approves this exact reference and plan.

## Owner decisions — November 29, 2026

The tackle tin is left out. Serena delegated the cork colour, and it stays the existing coral: it reads on the water at phone scale and matches the shipped palette. Only the grip check against the new rig remains.
