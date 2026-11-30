# Phase 1 audit · Astral Bloom retrospective

Where Stars Hatch preproduction, Phase 1, governed by the [Preproduction & Fresh Foundation Plan](../../docs/Where-Stars-Hatch-Preproduction-and-Fresh-Foundation-Plan.md). Research archive for the prototype; not a production specification. The production project should take only validated, standalone knowledge from here (deliverable D is written for that purpose).

**Status: accepted by the owner with independent-review qualifications, 30 November 2026. Phase 1 closed.** Read the [accepted closeout and qualifications](G-accepted-closeout.md) first; it governs how the original findings, preliminary requirements and research leads may be used. All six original deliverables cover all eight audit domains. Original audit snapshot: [`dc1dedf`](https://github.com/sonomaserena/astral-bloom/tree/dc1dedf01349448adf3a408e4b459d05e2674f47/research/phase-1-audit). The audit and closeout are documentation only.

| | Deliverable | Contents |
|---|---|---|
| A | [Evidence inventory](A-evidence-inventory.md) | Pinned revisions, files inspected, measurements run, evidence classes, missing evidence |
| B | [Technical retrospective](B-technical-retrospective.md) | 42 findings across eight domains with IDs, evidence labels, causes, impacts, uncertainty and lessons; overall priority order |
| C | [Reuse matrix](C-reuse-matrix.md) | Retain / adapt / replace / research further / discard for code, data, assets, tools and practices |
| D | [Preliminary production requirements](D-preliminary-production-requirements.md) | Standalone outcome requirements, acceptance tests and candidate methods, traced to findings |
| E | [Phase 2 research brief](E-phase-2-research-brief.md) | Ten prioritised research areas with questions, candidates, existing Foundry and CharacterForge knowledge, evidence gaps, and a suggested Phase 3 experiment |
| F | [Executive handoff](F-executive-handoff.md) | Owner-facing summary, risks, questions, recommendations, coverage |
| — | [Investigation log](00-investigation-log.md) | Raw verified facts in collection order; the checkpoint used during the audit |
| G | [Accepted closeout and qualifications](G-accepted-closeout.md) | Owner acceptance, independent checks, binding interpretation of preliminary recommendations, and Phase 2 handoff |

## Pinned revisions

Astral Bloom `6ff6b5bacf962342ea804b0b74c3bd558e197b91`, CharacterForge `2c4d6d4`, Software Foundry `8102727`, each identical to its `main` on 30 November 2026.

## Outstanding investigations

These were out of reach for this session or deliberately left for later phases. None blocks the accepted Phase 1 closeout or entry into Phase 2; the closeout assigns them to subsequent work.

1. Physical-device performance capture on the owner's iPhone (frame time, thermal behaviour, load time) using the existing `__world.renderScale()` and `folkBudget()` diagnostics. Needs the owner's device.
2. Matched visual A/B captures (VF-01 design in blueprint §17) to rank the causes of the visual gap. Needs an authorised experiment.
3. A structured record of past owner playtests, reconstructed from screenshots and messages if the owner can supply them.
4. Actual GitHub Actions billed minutes and the post-reset allowance; Cloudflare D1 usage. Needs account access.
5. Meshy and concept-generator terms in force at the generation dates, for the provenance register.
6. ChatGPT and Codex execution environments: what each can run, measured by a probe task.
7. Re-running CharacterForge's 25 synthetic tests and the Workshop Python tests, and verifying its Blender adapter on a host that has Blender.
8. A full read of the narrative volumes and the remaining blueprint sections, to scope the first production slice (a design task rather than a technical audit).
9. A legal review of AI-generated asset ownership and disclosure (brief R9).

## Reproducing the measurements

Python structure checks, the GLB parse and the chart check are described in the investigation log. The browser regressions were run with `python3 -m http.server 8765 --bind 127.0.0.1` from the repository root, then `node prototype/hatch/test-hatch.cjs` and `SIZES=390x844 node prototype/world/test-world.cjs`. That used the container's preinstalled Playwright 1.63.0; CI pins 1.51.1.
