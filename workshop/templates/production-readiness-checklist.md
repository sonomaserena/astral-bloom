# Production readiness review — <asset ID / name>

Use [PRARP](../PRODUCTION-READINESS.md). Duplicate for each candidate or named component of a shared kit. Do not mark a check as passed until the actual reference has been inspected. Missing, unclear or failing required items mean **BLOCKED**.

## Identity and provenance

- Asset ID / candidate revision:
- Applicable profile(s):
- Canonical concept sheet path / SHA-256:
- Canonical approval reference:
- Production reference path / SHA-256:
- Production method (Meshy / procedural / manual):
- Reference preparation (single plate or front-first matched views; if separate views, exact registered combined plate):
- Rig / articulation strategy:
- Intended dimensions and mobile scale:
- Required motions / interactions:
- Separate moving, wearable, held or modular parts and attachment points (especially hats, glasses, ribbons and tools; note reusable/procedural pieces):
- Geometry versus original runtime material detail; triangle budget, scale/origin or attachment pivot:
- Collision / clearance plan:
- Reviewer / date:

## Common checks (all required)

- [ ] Canonical design and scope match.
- [ ] Views are consistent, sufficient and crop-ready for the chosen method (front, true side, back for Meshy); clear silhouette, margins, neutral background and even lighting; no overlapping objects or text in crops.
- [ ] No required independent parts are visually fused or obscured.
- [ ] Scale, production method, rig, components and required motions/interactions are resolved.
- [ ] Relevant profile checks below are passed; no open blockers.
- [ ] Owner has approved the exact reference and plan; record the approval separately after review.

## Profile checks (copy every applicable section)

**Humanoid:** [ ] A-pose with open arm/torso gap; [ ] separated legs and boots; [ ] clear cuffs, hands, garment hems and movement clearance; [ ] fixed vs separate accessories documented; [ ] essential pose tests identified.

**Creature:** [ ] neutral views and appendage boundaries; [ ] rig and appendage strategy; [ ] required folded/open/flight motion references where relevant; [ ] attachment points and stage scale.

**Wearable:** [ ] isolated construction and on-body fit; [ ] body/stage compatibility; [ ] motion clearance and removable attachments.

**Prop/furniture/tool:** [ ] isolated views and scale; [ ] contact/pivot/interaction surfaces; [ ] movable parts and required clearance.

**Building/environment:** [ ] exterior/plan/section or modular detail as relevant; [ ] scale and component boundaries; [ ] navigation/collision/animation clearance; [ ] approved placement and scope.

Record evidence per check (short observation or reference location). If an optional supplementary view or test is inapplicable, explain why; never mark an applicable required check N/A to clear the gate.

## Decision

- Review result: BLOCKED / PASS (awaiting owner approval) / APPROVED FOR PRODUCTION
- Blockers and smallest correction:
- Evidence:
- Owner approval (who, date, exact reference/plan digest or approval reference):
- Crop approval (if applicable, separate existing step):
- Production expenditure authorized? (Separate decision; no automatic paid retry.)
- Next step:

Before final shape approval, verify independent limb movement, no major unwanted geometry, required action poses, scale/origin, GLB compatibility and materials at mobile scale using the existing workshop checks and review. These are downstream model checks, not claims about ungenerated geometry.

A completed Markdown checklist alone does not bypass the registry/tooling gate. Production approval is not final model or release approval.
