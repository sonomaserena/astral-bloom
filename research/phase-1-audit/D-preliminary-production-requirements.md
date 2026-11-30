# D · Preliminary production requirements

> **Accepted-review note (November 30, 2026):** This is an original Phase 1 research deliverable, not a final production specification. Read [G · Accepted closeout and qualifications](G-accepted-closeout.md) before applying it. Where wording conflicts, the accepted closeout governs interpretation; proposed methods and thresholds require subsequent evidence and owner review.

These requirements are written to stand on their own, following the plan's transfer acceptance test: a developer who has never seen the research prototype should understand each one and know when it is met. The "Basis" column is the only link back to the retrospective, for verification. Each requirement states an **outcome**; where a method is mentioned it is a **candidate**, not a choice. No engine, framework or tool is selected here.

Levels: **Must** (a production foundation that fails this is not acceptable), **Should** (strong default; deviation needs a recorded reason), **Investigate** (the requirement depends on Phase 2–3 evidence).

## 1 · Player trust and data

| ID | Level | Requirement | Acceptance | Candidate methods | Basis |
|---|---|---|---|---|---|
| D-01 | Must | A player's companion, home and history survive app restarts, updates, a long absence and platform storage policies on every supported platform. | Documented tests show a save written by every released version loads in the current version; an absence longer than the strictest supported platform's eviction window is survived on a physical device. | Native app storage; installed web app; optional cloud save; player-held export file. | DS-1 |
| D-02 | Must | Saves carry an explicit schema version, and every schema change ships with a tested migration. | Golden save fixtures for each prior version pass migration tests in CI. | Versioned schema with migration chain. | DS-1 |
| D-03 | Must | Players can export and restore their own universe without an account. Exports exclude raw birth details and private labels unless the player explicitly includes them. | Round-trip test; privacy review of export contents. | Encrypted or plain file export; recovery code. | DS-1; approved recovery scope |
| D-04 | Must | Appearance, items, discoveries and every other persisted choice use stable, named identifiers independent of display order. | Reordering or adding options in content data leaves existing saves unchanged. | String IDs with content registry. | CH-5 |
| D-05 | Must | Birth data stays on the device unless the player chooses to share. Shared data has a defined retention period and deletion that both participants can understand. | Data-flow diagram reviewed; deletion tested end to end. | — | DS-2 |
| D-06 | Must | Any network service has abuse limits (creation rate, storage per player, payload size) and a schema migration mechanism. | Load and abuse tests; migration dry run. | Rate limiting at edge; per-device quotas. | DS-2 |
| D-07 | Should | Invitation secrets never appear in server-visible URL components or logs. | Inspection of request logs during an invite flow. | Fragment-carried keys; short-lived exchange codes. | DS-2 |
| D-08 | Must | A record of every shipped asset's origin, tools and versions used, licence, and the extent of AI involvement exists from the first asset onward. | Register complete for the first playable build; reviewed before any submission or pitch. | Machine-readable provenance manifest per asset. | PR-4 |

## 2 · Personalisation core

| ID | Level | Requirement | Acceptance | Candidate methods | Basis |
|---|---|---|---|---|---|
| D-10 | Must | Chart calculations are deterministic and match an independent professional ephemeris within stated tolerances for planetary longitudes, ascendant and house assignment. | Golden fixtures across eras, latitudes (including high latitudes), DST transitions, nonexistent and repeated local times, and unknown birth time. | Existing engine re-specified; alternative ephemeris libraries (licence-checked). | GP-3, DS-3 |
| D-11 | Must | The mapping from two charts to creature, home and encounters is a written specification, independent of any engine, with test vectors. | A second implementation reproduces the test vectors exactly. | — | GP-3 |
| D-12 | Must | Saved universes never silently recalculate when time-zone or ephemeris data changes. | Resolved instants are stored and used; regression test with an altered time-zone database. | — | DS-2 |
| D-13 | Should | The sky and seasons reflect the player's location as accurately as the game's privacy stance permits, by a deliberate decision. | Decision recorded; behaviour tested for several regions. | Coarse time-zone mapping; opt-in location. | GP-4 |

## 3 · Architecture

| ID | Level | Requirement | Acceptance | Candidate methods | Basis |
|---|---|---|---|---|---|
| D-20 | Must | Game systems have explicit boundaries and owned state. A change to one system's internals does not require edits in unrelated systems. | Architecture review; a representative change (one material, one resident behaviour, one interaction) is made touching only the owning module. | Engine scenes/nodes; ECS; module-per-system. | AR-1 |
| D-21 | Must | Systems update in a defined, documented order; pausing, modal states and time scaling are system-level concepts, not branches in a single loop. | Tests of pause and modal behaviour without rendering. | — | AR-1 |
| D-22 | Must | Runtime code is generic over characters. Each character asset supplies its own material regions, sockets, attachment points, expressions and animation set through a validated asset contract. | Adding a new character requires data and assets only; zero character-name references in system code outside content definitions. | glTF extras; engine prefabs; manifest files. | AR-2 |
| D-23 | Must | Authored content (dialogue, item meanings, schedules, encounter rules) lives in validated data with stable IDs and can be changed without code changes. | Schema validation in CI; a writer can add a line of dialogue without touching code. | JSON/YAML with schema; engine resources; dialogue tooling. | AR-3, GP-2 |
| D-24 | Must | Resident behaviour, interactions, conversations and time-based events are generic, data-driven systems that can be tested without a renderer. | Headless tests cover a day of resident schedules and a conversation flow. | Behaviour trees; utility AI; schedule tables. | GP-2 |
| D-25 | Must | Renderer and material customisation uses the engine's supported extension points. No patching of engine internals by text substitution. | Upgrading the engine's minor version passes visual regression with no shader edits. | Node-based materials; custom shader resources. | RN-3, AR-5 |
| D-26 | Should | All third-party dependencies are declared with exact versions in a manifest, with a documented update procedure. | Clean checkout builds identically from the manifest. | Lockfiles; engine version pin. | AR-5, EN-3 |
| D-27 | Should | A deliberate test interface exposes game state for automated tests and is excluded from release builds. | Release build inspected; tests use only the documented interface. | — | AR-4 |

## 4 · Visual quality and rendering

| ID | Level | Requirement | Acceptance | Candidate methods | Basis |
|---|---|---|---|---|---|
| D-30 | Must | Colour management is defined end to end (working space, texture encodings, lighting space, output transform, tone mapping) before art is tuned. | A reference scene renders authored test textures and swatches as authored, verified on the target device. | Linear workflow with sRGB output and a chosen tone mapper. | RN-1 |
| D-31 | Must | The asset pipeline supports authored surface detail: UVs, material slots, and colour, normal and roughness maps (or an equivalent proven surface method), with chart-driven personalisation applied on top of authored materials. | A felt, a knit and a wood benchmark read as those materials at normal play distance on the target phone. | Authored textures; baked maps from high-detail sources; tiling detail maps; masks for tint. | RN-2 |
| D-32 | Must | The art target is judged at normal gameplay distance, in motion, on the target device, in day, dusk, night and interior light. | Matched captures and owner review on device for every visual milestone. | — | RN-2, PR-3 |
| D-33 | Should | The visual look (stepped shading, outlines or neither) is chosen by comparative experiment against the art direction, not inherited. | Recorded A/B results. | — | RN-1, RN-2 |
| D-34 | Must | Device performance budgets (frame time distribution, draw calls, triangles, texture memory, load time, thermal behaviour) are set from measurements on named physical devices, with quality tiers and graceful fallback. | Budget document with device list; automated budget checks in CI; periodic on-device measurement. | Quality profiles; LOD; instancing; texture compression. | RN-4, RL-1 |
| D-35 | Should | Delivered assets are compressed for the target platform, and load time is measured on representative networks. | Size and load-time report per release. | Mesh and texture compression; streaming. | RL-5 |

## 5 · Characters and assets

| ID | Level | Requirement | Acceptance | Candidate methods | Basis |
|---|---|---|---|---|---|
| D-40 | Must | Any part that must move independently (limbs, garment layers, hair, held props, wings) is separable geometry before rigging. | Topology check finds no shared surface across intended articulation gaps. | Modular construction; DCC retopology; part-based generation. | CH-1, CH-2 |
| D-41 | Must | Each character class has a skeleton standard (joint names, axes, rest pose) shared by its bodies, garments, animations and growth stages. | Skeleton conformance check at asset intake. | — | CH-7, CH-2 |
| D-42 | Must | Every articulated asset passes a full required motion suite (all poses, transitions, both directions, held props, runtime poses) in a single hash-bound validation report before review. A partial report cannot produce a pass. | Report bound to exact asset bytes; CI rejects mismatched or partial reports. | Existing motion-suite knowledge, re-implemented. | CH-4 |
| D-43 | Must | At least one production environment supports full digital content creation (sculpting, retopology, UV unwrapping, baking, weight painting, preview with GPU), usable by the people and tools who make assets. | A benchmark character is authored end to end in that environment. | Local workstation; remote GPU workstation; managed DCC host. | CH-3, EN-2 |
| D-44 | Should | Code-based asset tooling validates, measures and applies reproducible transforms. It does not replace authoring. Every transform is scripted and records input and output hashes. | Tool inventory review. | — | CH-3, CH-6 |
| D-45 | Should | Garments, hair and accessories declare their compatibility (body variants, layers, sockets) as data. | Compatibility matrix validated automatically. | — | CH-2 |
| D-46 | Must | Character customisation honours the approved representation scope, including tightly coiled hair, Afro puffs, braids, locs and a full skin-tone range, at the art target. | Owner review of each approved style on device under all lighting states. | — | CH-5 |
| D-47 | Must | Paid generation or external services run behind spend guards: approval before spend, no double charging, reserve limits, a ledger. | Guard tests. | — | CH-6 |

## 6 · Verification and release

| ID | Level | Requirement | Acceptance | Candidate methods | Basis |
|---|---|---|---|---|---|
| D-50 | Must | Most game logic is covered by fast tests that need no renderer; the edit-to-feedback loop for logic is measured in seconds to a few minutes. | Median logic test run under an agreed limit. | Headless engine tests; pure-logic modules. | RL-2 |
| D-51 | Must | A thin end-to-end layer exercises critical player journeys on the built product, including at least one real GPU path. | Journey list; device-farm or physical runs on a defined cadence. | — | RL-2, RL-1 |
| D-52 | Must | The bytes tested are the bytes shipped: single build per release, artifact digests verified before tests and before deployment, live output verified after deployment. | Pipeline audit. | — | RL-3 |
| D-53 | Must | Changes can be previewed and playtested on the owner's devices without touching production. | Preview link or test build reachable from the owner's phone for every candidate. | Preview deployments; TestFlight or equivalent. | RL-4, EN-1 |
| D-54 | Must | Rollback to the previous release is possible without a full rebuild and retest. | Timed rollback drill. | Versioned deployments; release channels. | RL-4 |
| D-55 | Must | Physical-device acceptance is recorded in a structured form: device, OS, build, duration, checklist results and issues. | Template in use for every milestone. | — | RL-1 |
| D-56 | Should | CI cost per release and per month is known in advance and fits the included allowance with a stated margin. | Cost model reviewed before the pipeline is adopted. | — | RL-2, EN-4 |

## 7 · Development environment

| ID | Level | Requirement | Acceptance | Candidate methods | Basis |
|---|---|---|---|---|---|
| D-60 | Must | The development environment is defined in version control and reproducible from a clean checkout by every authorised assistant and human. | Fresh-environment setup test, timed, on each host. | Dev containers; pinned toolchains. | EN-3 |
| D-61 | Must | Each authorised assistant's actual capabilities (shell, build, test, preview, GPU, DCC, credentials) are probed and recorded, and work is assigned by system ownership rather than by which host happens to have a tool. | Capability matrix verified by test, not by description. | — | EN-1 |
| D-62 | Must | The owner can start, review, play and approve work from the devices they actually use, including an iPhone. | Owner walkthrough of a full review cycle on iPhone. | Preview builds; browser IDE; remote sessions. | EN-1 |
| D-63 | Should | Large binary assets are stored outside ordinary git history, with hashes recorded in the repository. | Repository clone size within an agreed bound. | Git LFS; object storage with manifests. | EN-5 |
| D-64 | Must | Secrets live only in managed secret stores scoped to the jobs that need them. | Secret scan in CI; access review. | — | Existing practice |

## 8 · Process

| ID | Level | Requirement | Acceptance | Candidate methods | Basis |
|---|---|---|---|---|---|
| D-70 | Should | Each system has one current, authoritative specification, written for a reader new to the project. Decisions are short, dated records; history stays in the archive. | A newcomer completes a representative task using only the current specs. | ADRs; per-system spec pages. | PR-1 |
| D-71 | Should | Owner approval happens at release and at batched review points with in-motion, on-device evidence. Exploratory candidates iterate in isolated spaces without per-hash approval. | Approval log shows batched reviews. | — | PR-2 |
| D-72 | Must | Every claim in a status report states whether it was measured, emulated, mocked, observed or inferred, and against which build. | Report template. | — | PR-5 |
| D-73 | Should | Scope is sliced so systems are proven on one example before content multiplies: one character, one hatchling, one place, one interaction, one personalisation mechanic. | First playable build meets this before content expansion. | — | GP-1, plan Phase 6 |
