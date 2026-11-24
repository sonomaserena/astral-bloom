# Astral Bloom — Master Archive v1.6

2026-11-24 · Creative approval milestone / G6 initial handoff

The original v1.5 documents are preserved unmodified in baseline-v1.5. This index supplements their historical production status; it does not revise their approved requirements. All 15 groups have owner creative approval. None is declared INTEGRATED. No application was built or deployed.

## Asset inventory

| ID | Asset | Creative status | Technical preparation |
|---|---|---|---|
| AB-KPR-AST-001 | Aster welcoming portrait | Approved | Normalized candidate and exports |
| AB-FND-WF-001 | Water–fire terrain foundation | Approved | Reference only |
| AB-ARC-RWF-001 | Rosewater Fountain | Approved | Reference only |
| AB-MAP-CL-001 | Crimson Labyrinth map | Approved | Normalized candidate and exports |
| AB-BOT-VE-001 | Veneria | Approved | Normalized candidate and exports |
| AB-BOT-PL-001 | Plutaria | Approved | Normalized candidate and exports |
| AB-BOT-LU-001 | Lunaria | Approved | Normalized candidate and exports |
| AB-BOT-ME-001 | Mercuria | Approved | Normalized candidate and exports |
| AB-DST-HO-001 | Heart Orchard | Approved | Normalized candidate and exports |
| AB-DST-WG-001 | Wild Grove | Approved | Normalized candidate and exports |
| AB-DST-MP-001 | Moon Pool | Approved | Normalized candidate and exports |
| AB-DST-TM-001 | Thorn Maze | Approved | Normalized candidate and exports |
| AB-KPR-AST-002 | Aster curious portrait | Approved | Normalized candidate and exports |
| AB-EMB-CL-001 | Crimson Labyrinth emblem | Approved | Normalized candidate and exports |
| AB-SHR-REV-001 | Garden Reveal template | Approved | Normalized candidate and exports |

## Technical acceptance blockers

- Foundation: clean square neutral layer absent; no pixel-aligned composition or measured anchors. Fountain: approved design is opaque; isolation and contact/occlusion tests pending. Preserve existing illustrations as sources.
- Map: flat composed example only; layers, continuous entrance path, district reachability, 320 px and UI marker tests remain pending.
- Specimens and emblem: alpha channels verified to exist, edge quality not certified. Emblem monochrome and 32 px check outstanding.
- Portraits: center-cropped to target aspect ratio; side-by-side and UI cutout/avatar tests remain pending. Rejected curious v01 retained for history only.
- All normalized candidates require visual QA. Upscaling does not create new source detail. Untagged source color interpreted as sRGB; no original files modified.
- Web derivatives sized as specified where possible; actual file sizes recorded in manifest. Initial reveal aggregate, runtime navigation, performance, accessibility, share privacy and platform tests remain pending.
- Exact generation prompts, reference lineage and commercial usage verification are incomplete; null values are intentional.

## Next checkpoint

G6: resolve foundation and fountain layering proof first, then validate composed map and navigation; complete the other export and integration tests without reopening approved creative direction. The remaining 106 planned art groups are deferred.
