# Astral Bloom — Master Archive Index

**Version:** 1.5  
**Date:** November 24, 2026  
**Status:** Technical architecture approved; prototype art production begun  
**Working brand:** Astral Bloom  
**Flagship:** The Synastry Garden

*Every connection has a world of its own.*

## Purpose and authority

This archive preserves the approved product and creative foundations for Astral Bloom. Markdown is the canonical editable source for future version control and AI-assisted development. Word documents are readable reference editions of the same content. The ZIP is a portable snapshot, not a live repository.

The product owner approved the blueprint, Garden Bible, Visual Development Bible, Astrological Engine Specification, UX & Interface Specification, Art Asset Production Registry and Technical Architecture Specification in conversation. Their respective version 1.0 texts are the current baseline. Approval does not imply that provisional pricing, library choices, aspect orbs, art inventory or market hypotheses have been independently validated. This index establishes proposed governance and structure for future work.

## Document registry

| ID | Document | Status | Dependency |
|---|---|---|---|
| 00 | Master Archive Index v1.5 | Established | 01–07 |
| 01 | Product Development Blueprint v1.0 | Approved | Product concept |
| 02 | The Garden Bible v1.0 | Approved | 01 |
| 03 | Visual Development Bible v1.0 | Approved | 01, 02 |
| 04 | Astrological Engine Specification v1.0 | Approved | 01–03 |
| 05 | User Experience & Interface Specification v1.0 | Approved | 01–04 |
| 06 | Art Asset Production Registry v1.0 | Approved | 02–05 |
| 07 | Technical Architecture Specification v1.0 | Approved | 01–06 |
| 08 | Commercial & Launch Strategy | Planned | 01, 05, 07; beta evidence |
| 09 | Master Development Roadmap | Planned | All relevant specifications |
| 10 | Canon & Decision Registry | Planned | All approved documents |

IDs 08–10 are reserved. Documents 01–07 are approved canonical baselines; implementation validation remains pending. No empty placeholder documents are included in this release.

## Included files

| Canonical Markdown | Word reference edition |
|---|---|
| 00-master-archive-index-v1.5.md | 00-master-archive-index-v1.5.docx |
| 01-product-development-blueprint-v1.0.md | 01-product-development-blueprint-v1.0.docx |
| 02-garden-bible-v1.0.md | 02-garden-bible-v1.0.docx |
| 03-visual-development-bible-v1.0.md | 03-visual-development-bible-v1.0.docx |
| 04-astrological-engine-specification-v1.0.md | 04-astrological-engine-specification-v1.0.docx |
| 05-user-experience-interface-specification-v1.0.md | 05-user-experience-interface-specification-v1.0.docx |
| 06-art-asset-production-registry-v1.0.md | 06-art-asset-production-registry-v1.0.docx |
| 07-technical-architecture-specification-v1.0.md | 07-technical-architecture-specification-v1.0.docx |

## Proposed repository structure

```text
astral-bloom/
  README.md
  docs/
    00-master-archive-index-v1.5.md
    01-product-development-blueprint-v1.0.md
    02-garden-bible-v1.0.md
    03-visual-development-bible-v1.0.md
    04-astrological-engine-specification-v1.0.md
    05-user-experience-interface-specification-v1.0.md
    06-art-asset-production-registry-v1.0.md
    07-technical-architecture-specification-v1.0.md
  assets/
    landscapes/
    districts/
    herbarium/
    architecture/
    keeper/
    overlays/
    emblems/
    interface/
    sharing/
  src/
  tests/
```

Future specifications belong under `docs/`; production assets and source code are separate. Word reference editions can be maintained outside the source tree or in a dedicated reference directory. This structure is proposed; no GitHub repository has been created as part of this archive.

## Governance and version control

- An approved document becomes the canonical baseline for its scope. Later work must reference its relevant document and version.
- Record substantive changes, rationale, affected dependencies and approval before replacing canonical decisions. Maintain earlier snapshots.
- Use v1.1 for approved incremental revisions and v2.0 for major redesigns. Drafts can use a draft suffix and must remain distinct from approved releases.
- Preserve uncertainty labels for unvalidated technical or commercial assumptions. Approval of a concept does not establish scientific or engineering correctness.
- Resolve conflicting requirements explicitly before implementing changes. Escalate unresolved cross-document decisions to the product owner.
- Before generating assets, establish a visual contract, identifiers and acceptance criteria. Before deploying software, validate the calculation engine, privacy and core user flow.

## Current decisions and open questions

| Established baseline | Still open or provisional |
|---|---|
| Astral Bloom working identity | Name, trademark, domain and handle clearance |
| Astrarium and eight districts | Production artwork and visual performance validation |
| Aster, they/them, celestial botanist | Production portrait and visual continuity verification |
| Twelve archetypes and ten botanical families | Approved classifier; validation pending |
| Five major aspects and environmental translations | Approved orbs and time rules; engine validation pending |
| One garden/four-district vertical slice | Approved architecture; implementation and acceptance tests pending |
| Free core experience; future paid depth | Market validation, pricing and payments |
| Privacy, symbolic interpretations, no fate claims | Approved storage and deletion design; implementation and privacy testing pending |

## Next development checkpoint

1. Preserve the approved documents (completed by this archive).
2. Establish the canonical project structure (proposed here; repository pending).
3. Visual Development Bible approved and archived.
4. Astrological Engine Specification approved and archived. UX/interface specification approved and archived. Asset registry approved and archived. Technical architecture approved and archived. G1 style/identity proofs have begun: Aster’s candidate character reference sheet awaits owner approval; the water–fire camera/style proof remains pending. No shipped asset groups have been approved.
5. Build a first functional garden prototype with the 15-asset production target and four interactive districts.

Do not generate the full 121-asset library before the vertical slice is tested. No requirement to complete every planned document before building something tangible; develop specifications when their dependencies become relevant.

## Release record

| Release | Change |
|---|---|
| v1.5 — 2026-11-24 | Promoted Technical Architecture Specification to approved v1.0; recorded start of G1 and pending Aster reference review. All prior canonical specifications preserved. |
| v1.4 — 2026-11-24 | Promoted Art Asset Production Registry to approved v1.0; included Technical Architecture Specification v1.0 for review. |
| v1.3 — 2026-11-24 | Promoted UX/interface specification to approved v1.0; included asset registry v0.1 draft for review. |
| v1.2 — 2026-11-24 | Promoted Astrological Engine Specification to approved v1.0; included UX/interface draft v0.1 for review; updated registry. |
| v1.1 — 2026-11-24 | Promoted Visual Development Bible to approved v1.0; included Engine Specification v0.1 draft for review; updated registry. |
| v1.0 — 2026-11-24 | Established archive; preserved approved Blueprint and Garden Bible as canonical Markdown and matching Word editions; defined registry and proposed dependency governance. |

The current archive is a textual consolidation of the approved conversation. Interactive UI, image-search references and live widgets are not embedded. External claims and earlier citations were not independently reverified for archival conversion. This documentation-only snapshot excludes the separately generated Aster candidate reference sheet, which remains pending approval. No code, account, deployment or purchase is included.
