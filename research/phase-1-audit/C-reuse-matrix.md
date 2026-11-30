# C · Component and knowledge reuse matrix

Recommendations, not production decisions. Finding IDs refer to [B · Technical retrospective](B-technical-retrospective.md). "Retain" means carry the thing forward substantially as it is, after the checks named. Nothing here is cleared for copying into a production repository: under the Fresh Foundation Principle every imported element still needs an explicit reason, provenance, compatibility evidence and approval.

**Classifications.** *Retain*: proven, carry forward. *Adapt*: the idea is proven, the implementation needs reshaping. *Replace*: the need is real, this solution is not the one. *Research further*: evidence insufficient to decide. *Discard*: do not carry forward.

## Code and systems

| Item | Class | Evidence | Justification and conditions |
|---|---|---|---|
| Chart engine (`prototype/hatch/chart.js`) | **Adapt** | GP-3, DS-3; J2000.0 Sun check within 0.0002° | Accurate, small, deterministic. Re-specify as a standalone contract with golden fixtures from an independent ephemeris, explicit handling of unknown time and DST gaps, and a decision about obliquity of date. Port or keep depending on language. astronomy-engine is MIT; re-verify the version. |
| Chart-to-meaning mappings (planets to items, houses to rooms, aspects to quirks) | **Retain** as design content | GP-3; `chart.js:15–47` | These are approved game design. Move into versioned content data rather than code. |
| Synastry and creature derivation rules | **Adapt** | GP-3 | Keep the rules; write them down as a specification with tests so any engine can implement them identically. Save compatibility depends on it. |
| `world.js` runtime architecture | **Replace** | AR-1, AR-2, AR-3 | Single scope and loop; character data in code. Keep it running as the prototype. Do not restructure it as the production base by default; Phase 3 can still test "restructured web" as a candidate. |
| Deterministic landscape generation (equal-area sampling, seeded placement) | **Adapt** | RN-5; `world.js:115–127` | Sound technique for a spherical world; re-implement against the chosen engine. |
| Real sun/moon sky and transit-driven weather | **Adapt** | RN-5, GP-4 | A signature personalisation feature. Decide deliberately how the player's location is determined (currently a 17-zone table). |
| Mobile render safeguards (adaptive resolution, modal pause, veiled throttling, instancing, distance culling, load fallback) | **Adapt** | RN-4, RN-5 | Good instincts; rebuild against measured budgets. Thresholds are unvalidated on hardware. |
| Toon ramp, inverted-hull outlines, shader string injection, global chunk patch | **Discard** as implementation; **Research further** as a look | RN-1, RN-2, RN-3 | Fragile and engine-locked. Whether a stepped or outlined look belongs in Celestial Folkcraft is an art-direction experiment, not an inheritance. |
| Runtime material replacement and coordinate-mask colouring | **Discard** as architecture | AR-2, RN-2 | Keep as a documented technique for chart-driven tinting on top of authored materials, if it earns a place. |
| Procedural felt/weave/wood textures (`folkcraft.js`) | **Research further** | RN-2 | Possibly useful as tiling detail maps; compare against authored and baked textures in Phase 3. |
| `window.__world` test interface | **Adapt** | AR-4 | Keep a deliberate, documented, release-gated test API. Do not ship it in production. |
| Invented character voices (`voices.js`) | **Retain** as design; **Adapt** code | GP-1; owner-accepted | Small, original, generated in the browser. Re-verify behaviour in the chosen audio stack. |
| Generated soft music and sound | **Research further** | `world.js:2650–2763` | Accepted in play; quality and scalability not evaluated in this audit. |
| Our Chart view and image export | **Adapt** | GP-1; `test-chart.cjs` | A core reference feature with careful privacy behaviour. Rebuild UI; keep the export privacy rules. |
| Practical globe map from live landmark positions | **Adapt** | GP-1 | The rule "the map reads the real world, not a separate drawing" is worth keeping. |
| Pocket toolbar and HUD | **Research further** | GP-1; positive device feedback, itemised checklist missing | Keep the interaction principles; re-validate on devices. |

## Data and services

| Item | Class | Evidence | Justification and conditions |
|---|---|---|---|
| Local save format `astralbloom.world.v1` | **Replace** | DS-1 | Unversioned, no migration, no recovery. Define a versioned schema with migrations, export and recovery. Write an importer for existing saves only if continuity for current players is approved. |
| Appearance as palette indices | **Replace** | CH-5 | Use stable named IDs. |
| Shared-garden data model (gardens, people, found, gifts) | **Adapt** | DS-2 | The shape is sensible. Add schema versioning, retention, rate limits, a key transport outside the query string, and explicit consent and deletion semantics per §19. |
| Hashed bearer keys and strict input validation | **Retain** as pattern | DS-2 | Good practice in any stack. |
| 5-second polling sync | **Research further** | DS-2 | Fine at prototype scale. Compare push, longer intervals and event-based sync against cost and freshness needs. |
| Cloudflare Worker + D1 | **Research further** | DS-2, RL-4 | Works and is cheap at this scale. Whether it fits depends on web vs native distribution and on cloud saves (DS-1). |
| Birthplace pipeline (GeoNames build with hashes, bucketed static lookup) | **Retain** pattern; **Adapt** code | DS-4 | Privacy-preserving and reproducible. Keep CC BY attribution. Re-check data freshness and historical time-zone limits. |
| Resolved UTC instant stored with births | **Retain** | DS-2; `worker.js` `cleanBirth` | Prevents silent recalculation when time-zone databases change. A small rule with large consequences. |

## Assets

| Item | Class | Evidence | Justification and conditions |
|---|---|---|---|
| CF-08 Mrs. Birdsong (live, `117a916a…`) | **Research further** | CH-2, RN-2 | Strongest humanoid so far, but no UVs, flat at play distance, built by a one-off toolchain. Use as the control asset in Phase 3 visual experiments. Production reuse depends on the chosen surface pipeline. |
| CF-04/C3 master body and 24-joint skeleton | **Adapt** | CH-2 | The reusable-body idea is proven. Confirm proportions, topology for UVs, and skeleton conventions against the chosen engine and animation sources. |
| Meshy hatchling sculpts (four families) | **Research further** | CH-1, CH-7, RN-2 | Owner-accepted silhouettes. Quadrupeds articulate more simply than humanoids. Rig inconsistency, missing materials and generated provenance need resolving. Plausible as blockouts or sculpt references. |
| Meshy Angler and Button | **Replace** | CH-1 | Fused topology. Documented failing motions. |
| Felt egg (code-built) | **Adapt** | GP-1 | Accepted and simple. Rebuild as an authored asset or a documented procedural asset under the new pipeline. |
| Procedural player character | **Replace** | CH-5 | Below the art floor and representation scope. |
| Concept illustrations (27 character sheets, 8 Celestial Folkcraft targets, landmarks) | **Retain** as reference only | PR-4; reference-only protocol | Valuable art direction. Record generator, version and terms. Keep out of runtime. |
| CharacterForge CC0 donor library (48 artifacts, hash-pinned) | **Research further** | CharacterForge README | Licence evidence exists per artifact. Useful for skeletons, clips and knit materials; suitability to the art style untested. |
| Narrative bible (Volumes I–III) | **Retain** as design source; **Adapt** form | AR-3 | Rich and approved. It needs a content format and a scoping pass before production. Do not import wholesale. |

## Tools and pipelines

| Item | Class | Evidence | Justification and conditions |
|---|---|---|---|
| Asset Workshop spend guards (crop approval, resume, reserve, credit log) | **Retain** principle | CH-6 | Re-implement for whatever paid tools are used. |
| Workshop fix-as-script with before/after hashes | **Retain** principle | CH-6 | Reproducible, auditable transforms. Applies to any pipeline. |
| Workshop Meshy humanoid repair scripts | **Discard** | CH-1 | They exist to repair a method that should not be used for articulating characters. Keep the diagnostic knowledge in the archive. |
| CharacterForge deformation suites and hash-bound report v1 | **Adapt** | CH-2, CH-4 | Motion-suite thinking (every required pose and transition, both directions, gameplay scale) is the most valuable character-engineering knowledge produced. Make the report the single source of validation status. |
| CharacterForge native GLB tools (topology, weights, IK, correctives, retargeting) | **Research further** | CH-3 | Valuable for automated validation and batch transforms. Do not let them substitute for a DCC. Weigh maintenance cost against standard tools. |
| CharacterForge Studio previewer | **Research further** | CharacterForge README | Phone-accessible preview addresses a real gap (EN-1). Compare against engine-native preview. |
| Release pipeline principles (single build, exact-SHA bundle, live byte verification) | **Retain** | RL-3 | Stack-independent and proven. |
| Full-world SwiftShader browser regressions as the main test layer | **Replace** | RL-2 | Keep a thin layer of end-to-end tests. Move most logic coverage to fast tests that need no renderer. |
| `build_site.py` inlining | **Discard** | RL-5, AR-5 | Replace with the chosen stack's build, including minification and asset compression. |
| Software Foundry catalog and evaluation standard | **Adapt** | Foundry `AGENTS.md` | Useful discovery and rights gates. Coverage gaps for game production: no DCC, engine-native, texture-compression or character-art records. The Astral Bloom profile is stale (25 Nov). |

## Practices and knowledge

| Item | Class | Evidence | Justification |
|---|---|---|---|
| Evidence discipline (revision-bound claims, emulation vs device, negative results) | **Retain** | PR-5 | The project's best habit. |
| North Star priority order (attachment, gameplay, art) | **Retain** | Charter | Clear and useful. The numerical weights remain unapproved. |
| Fail-closed asset readiness before spending or integrating | **Adapt** | CH-1, PR-3 | Keep the principle; make it lighter and make the evidence gameplay-scale and in motion. |
| Reference-only rule for concept pixels | **Retain** | PR-4 | Legally prudent. Pair it with a sanctioned texture-authoring route. |
| Per-hash owner approval of intermediate candidates | **Adapt** | PR-2 | Keep for release. Use isolated experiment spaces and batched reviews for iteration. |
| Protocol stack (Charter, Anchored Progress, PRARP, Workshop, Verification, Autonomous) as written | **Adapt** | PR-1 | Distil into a short production handbook; leave history in the archive. |
| Writer-ownership rules by assistant | **Replace** | EN-1 | A workaround for unequal environments and a shared monolith. Production should give assistants consistent environments and modules with owners. |
| Three-way metered resource policies | **Research further** | EN-4 | Model costs in Phase 2 before designing workflows around them. |
