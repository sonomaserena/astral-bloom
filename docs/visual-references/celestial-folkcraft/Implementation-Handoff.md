# Celestial Folkcraft · Implementation Handoff

**Prepared November 26, 2026 · Step 3**  
**Next:** ChatGPT leads implementation of the current §17 world refinement. Claude is an optional later independent reviewer/refiner, not a prerequisite. This handoff does not imply gameplay changes have begun, tests passed or release acceptance.

## Execution brief

Work in sonomaserena/astral-bloom, starting from current main. Read AGENTS.md, the approved blueprint §17, the [Visual Production Specification](../../Celestial-Folkcraft-Visual-Production-Specification.md), the [Reference Usage Protocol and eight-image index](README.md), the [Visual Reference Library](../../Visual-Reference-Library.md), actual world implementation, current tests/workflows and the active development handoff/ledger where relevant. Consult Software Foundry reference-only resources as needed. The attached concept archive, if separate from the repository, is documentation only; verify image access and inspect all available references. Do not mistake an inaccessible attachment for permission to invent its contents.

Implement the existing **Celestial Folkcraft World Refinement** milestone, within the approved scope. Keep the four established priorities in view:

1. Cultivated orchard: distinct wider/lower crowns, visible moderately sized stemmed fruit, two existing rows and sign, modest basket/bench/fence accents, seasonal states and clear walking space.
2. Lighting: softer storybook shading and shadow contrast, readable dusk/night ground, character and path visibility, warm local accents, consistent fur lighting, original astronomy and symbolic weather unchanged.
3. Camera: preserve manual orbit/pinch, default Wander view and practical globe/map; address actual foreground canopy obstruction with selective visual treatment and safe restoration. Preserve ray hits, input, visibility and reduced motion.
4. Botanical identity: distinguish cloudblossom, willow, orchard, woodland and shrub forms; coherent clustered undergrowth, open paths/clearings, both hemispheres, stable deterministic layout. Refine existing cottage/dock/hill materials and compositions within this same scope.

**Required:** construct original interactive 3D geometry/materials in the existing Three.js scene, using the concept targets solely to guide shape, palette, atmosphere and material quality. Follow the protocol's exclusions and no-reference-pixels rule. Never introduce a waterfall, river, arch, boat, new structure, geography change, new character design or later feature merely because it appears in a reference. The established four-tree orchard, pond/dock/hill/cottage coordinates, planet radius, path topology, actual collision/interaction access, map, chart-derived traits, existing seasonal rules, save compatibility, two-phone sharing, voices and accepted HUD must survive.

## Execute and verify

- Refresh current source/status and identify what is already done. Capture baseline coordinates, fixture, viewport, season/time, camera and current render evidence where tooling permits. Do not block the entire pass on an unavailable rendering tool. Record missing evidence accurately.
- Work through production specification §4.7's internal slices (baseline, orchard/botany, light/camera, cohesion, verification) as one milestone, using reviewable source changes. No new planning phase, model handoff between slices, serial owner approvals, paid dependency or separate creative reinterpretation.
- Pay particular attention to the existing orchard-site scoring and random placement sequence, seasonal crown/fruit geometry heuristics, shared material cache, companion fur shader uniforms and actual camera/raycast paths. Preserve spatial and behavioral invariants; add focused regressions for any changed contract.
- Build and run available local verification, capture matched actual gameplay where possible (specification §6, A01–A10), and address issues. Preserve the complete existing checked release workflow. If connector-only execution is necessary, use the repository's normal checked workflow rather than claim local execution. Do not skip, weaken or bypass required checks, deploy an unverified bundle, or misrepresent unavailable browser/device access.
- Audit runtime code and build outputs against the reference-only protocol. Report whether concept images, extracts, overlays or references entered production. No documentation art is allowed in runtime.
- Publish the candidate only through the normal authorized checked release process. Verify exact deployed bundle and health/places-data checks as required. Keep build/deployment status separate from visual acceptance. Record current commit, checks, release evidence, observed visuals and remaining limits.
- Request one concise owner iPhone playtest after verified deployment: orchard fruit and approach, obstructing canopy/orbit, dusk/night path and globe, woodland variety, dock, hill, cottage, and toolbar. Compare the owner's actual captures with baseline and concept direction. Record technical verification and owner visual acceptance separately. An unavailable independent renderer is a limitation, not a reason to wait for Claude; an unverified release or missing owner acceptance must not be called complete.

## Optional Claude refinement

Only if the owner wants another pass, provide Claude with the current implemented revision, blueprint/specification, this reference protocol and image set, before/after actual gameplay captures, test/deployment results and a specific list of visual or technical shortcomings. Ask for independent critique and targeted repairs of those shortcomings in the existing implementation. Do not ask for a fresh implementation or unrestricted design overhaul. Apply the same scope, reference-only boundary and complete release verification. Do not overwrite accepted improvements or start Living World Foundation. If the owner is satisfied with the ChatGPT implementation, Claude is unnecessary.

## Completion record

Report these fields when the implementation has been attempted:

| Item | Evidence/status |
| --- | --- |
| Source baseline and candidate revision | |
| Orchard and botanical refinement | |
| Day/night readability | |
| Foreground occlusion | |
| Preserved coordinates and gameplay invariants | |
| Reference-only runtime audit | |
| Actual before/after gameplay evidence and access limits | |
| Technical verification and checked deployment | |
| Physical iPhone playtest and owner acceptance | |
| Remaining issues or optional Claude refinement | |

Mark the milestone accepted only after actual evidence and the owner's confirmation. Then continue the existing blueprint build order. This document and the concept archive do not change the approved blueprint.
