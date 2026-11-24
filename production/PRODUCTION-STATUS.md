# Astral Bloom — Production Status

**Checkpoint:** November 24, 2026  
**Canonical baseline:** Master Archive v1.5 (unchanged specifications)  
**Current handoff:** Master Archive v1.6  
**Phase:** G6 — Integration & Technical Acceptance

## Resume here

G6.1 — World Asset Integration: terrain and fountain builds passed; see [review 03](world-integration/REVIEW-03.md). Browser verification now configured for the authored map and independent modular proof. Two obscured physical paths and exact alignment remain unverified; preserve original art.

## Living garden prototype

`prototype/living-garden/` presents the approved Crimson Labyrinth art as an animated, interactive slice: Aster's welcome, a bloom reveal, water shimmer masked to the painted pools and falls, drifting petals and fireflies, glowing district sigils, a camera dive into each district scene, Aster's field notes, herbarium discoveries and an illustrative Veiling weather layer. All motion is optional (Calm motion toggle and prefers-reduced-motion), the map and district list stay in parity, and browser verification covers 320, 390 and 1440 px plus reduced motion. Original artwork is untouched; aspects remain illustrative. The Heart Orchard sigil sits just below the fountain so the landmark stays visible.

## Registry

All 15 creative groups have owner approval. None is technically integrated. The accepted map is revision 02, and the accepted Aster curious portrait is revision 02; rejected curious revision 01 remains history only.

| Order | Asset ID | Deliverable | Creative status |
|---:|---|---|---|
| 01 | AB-KPR-AST-001 | Aster welcoming portrait | Approved |
| 02 | AB-FND-WF-001 | Water–Fire terrain foundation | Approved |
| 03 | AB-ARC-RWF-001 | Rosewater Fountain | Approved |
| 04 | AB-MAP-CL-001 | Crimson Labyrinth composed map | Approved (v02) |
| 05 | AB-BOT-VE-001 | Veneria rose | Approved |
| 06 | AB-BOT-PL-001 | Plutaria black hellebore | Approved |
| 07 | AB-BOT-LU-001 | Lunaria silver lily | Approved |
| 08 | AB-BOT-ME-001 | Mercuria lavender | Approved |
| 09 | AB-DST-HO-001 | Heart Orchard | Approved |
| 10 | AB-DST-WG-001 | Wild Grove | Approved |
| 11 | AB-DST-MP-001 | Moon Pool | Approved |
| 12 | AB-DST-TM-001 | Thorn Maze | Approved |
| 13 | AB-KPR-AST-002 | Aster curious expression | Approved (v02) |
| 14 | AB-EMB-CL-001 | Crimson Labyrinth emblem | Approved |
| 15 | AB-SHR-REV-001 | Garden reveal template | Approved |

## Technical handoff

- Archive consolidation: complete locally; 74-file archive includes originals, 13 normalized master candidates, 24 optimized web derivatives, metadata and historical documents.
- Repository archive transfer: complete; all 74 archive files verified.
- Foundation v02: owner-approved and built at 2048 master, 1024/1536 web. Fountain: transparent overlay, contact shadow and 112 KB web derivative built and visually reviewed; exact physical scale and generalized occlusion unverified.
- Map: 320 px district distinction visually reviewed. New foundation southern entry continuous; authored map retains original gap. Four district interactions and keyboard focus under automated browser verification.
- Specimen and emblem alpha edge QA, emblem monochrome and 32 px check: pending.
- Portrait continuity/crop and UI tests, export budgets, share privacy and platform testing: pending.
- Application implementation and deployment: not begun.
- Remaining 106 planned asset groups: deferred.

See [Master Archive v1.6 index](../00-master-archive-index-v1.6.md) for the detailed technical acceptance blockers and [import instructions](ARCHIVE-IMPORT.md) for the transfer.

## Production rules

Preserve canonical IDs, approved references and original artwork. Rejected candidates do not replace approved work. Verify dimensions, alpha, composition, provenance, rights and checksums before technical acceptance. Do not change canonical specifications without explicit approval. No application implementation, deployment, accounts or paid services are authorized by this archive transfer.
