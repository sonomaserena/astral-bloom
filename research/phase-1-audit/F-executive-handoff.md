# F · Executive handoff

**Where Stars Hatch preproduction · Phase 1 retrospective of Astral Bloom · 30 November 2026**

Audited at Astral Bloom `6ff6b5b`, CharacterForge `2c4d6d4` and Software Foundry `8102727` (each identical to `main`). Read-only: nothing in the game, its assets, tests or deployment was changed.

## The short version

Astral Bloom is seven days old. In that week it became a deployed, owner-accepted game: two birth charts hatch a creature, furnish a twelve-room home and shape a walkable little planet, with residents, seasons, a journal and optional two-phone sharing. That is a remarkable prototype, and the core loop it proves (arrive, discover, come back) is worth building a production game around.

Its architecture is the architecture of the first day's look test, grown in place. Nobody ever paused to re-found it, and the foundation questions now facing the production game all trace back to that: how characters are built, how surfaces get their detail, how saves survive, how systems are separated, where artists and assistants can actually work.

## Most consequential findings

**1. The creature can be lost.** All progress lives in one unversioned browser save with no export, backup or recovery. Safari's documented policy deletes such storage after seven days without a visit unless the game is installed to the home screen. For a game whose promise is "it welcomes you back after any absence," this is the most serious risk in the audit. (DS-1)

**2. Generated one-piece meshes cannot be made to move; modular characters can.** Meshy sculpts fuse sleeves, hands, props and wings into one surface, and no amount of weighting separates a shared surface. Days of repairs followed, and the replacement candidates still failed up to 11 of 24 motions. CharacterForge's modular Mrs. Birdsong (CF-08: shared body, separate garments and hair) passes all 24 motions and 7 transitions and is live. The method is proven. The way it was built is not yet a pipeline. (CH-1, CH-2, CH-3)

**3. The visual gap is built into the pipeline.** No shipped character has a single texture. CF-08 has no UV coordinates at all. Every imported material is replaced at load with toon or felt variants, and the renderer runs without sRGB output or tone mapping. Concept art full of felt and knit detail was paired with a production route that discards surface information at every step, and nothing was built to put it back. Which factor matters most is still an open question for matched A/B tests, but the answer cannot be "more polish on the current path." (RN-1, RN-2)

**4. Characters are described in code by coordinates.** Runtime code colours the Angler by vertex height, Button's wings by vertex order, and the hatchlings by hand-tuned 3D masks. The game file names specific characters 143 times. Every new or changed character is therefore a code change across the game, the Workshop and the release checks. (AR-2)

**5. Nobody had a real art workstation.** No assistant environment has Blender or a GPU. CharacterForge responded by writing about 10,000 lines of Python that sculpt, weight, retarget and validate meshes. That is impressive engineering, and it is no substitute for UV unwrapping, baking, painting or an artist's hand. (CH-3, EN-2)

**6. Nothing has been measured on a phone.** Every performance figure is software rendering in CI. Owner playtests are recorded as acceptance prose without device data. Budgets, art targets and engine choice cannot yet rest on evidence. (RL-1)

## What works and should be carried forward

- **The chart engine.** Small, deterministic and accurate. Its J2000.0 Sun longitude matches the Astronomical Almanac within 0.0002°. The chart-to-creature, home and weather mappings are the heart of the game. (GP-3)
- **Release integrity.** One build per release, exact-hash bundles, tests on the shipped bytes, live byte verification. Any production stack should copy the principle. (RL-3)
- **Evidence discipline.** Claims bound to revisions and hashes; emulation kept separate from device, mock from live; failures recorded honestly. The project's best habit. (PR-5)
- **Modular character construction and full motion suites.** The most valuable character-engineering knowledge produced. (CH-2, CH-4)
- **Spend guards and scripted, hashed asset transforms.** They kept credit costs low and every change reproducible. (CH-6)
- **Privacy design.** Local-first births, sharing only on invitation, hashed keys, bucketed birthplace lookup. (DS-2, DS-4)
- **Mobile instincts.** Adaptive resolution, modal pausing, instancing, culling, graceful fallbacks. (RN-5)

## Primary risks

1. Save loss on iPhone Safari before any recovery exists.
2. Carrying the one-file, coordinate-coded architecture into production by momentum.
3. Choosing an engine before the surface pipeline and the art workstation are solved, then rediscovering the visual gap in a new stack.
4. Approved scope (24 more characters, growth stages, resident schedules, conversations, wardrobe) far ahead of the systems needed to build it.
5. Process weight. 43% of commits touch only documents; the blueprint alone is 125 KB. A new collaborator must read hundreds of kilobytes of layered rules before acting safely.
6. Metered resources (CI minutes, assistant usage, generation credits) reshaping workflow at short notice; the CI allowance supports about 18 full releases a month.
7. Undocumented provenance for AI-generated concept art and meshes when funding, stores or copyright questions arrive.

## Highest-priority unresolved questions

1. How much of the visual gap each cause explains: colour pipeline, toon shading and outlines, missing textures, geometry.
2. What the scene and a CF-08-class character actually cost on the owner's iPhone and a low-end Android phone.
3. Which distribution route keeps saves safe for months on iPhone: installed web app, wrapper, native, or cloud save.
4. Where character art will really be made, by whom, with what tools, and at what cost per character.
5. Which assistants can actually execute in a Codespace or other defined environment, and whether the owner can run a review cycle from an iPhone.
6. What the first production slice includes from the approved cast and §18 systems.

## Recommendations for Phase 2

- **Research the character and surface pipeline first** (brief R1 and R2). It drives the engine decision more than any engine feature list does.
- **Settle platform and save durability early** (R3). It may decide web versus native on its own.
- **Probe environments by test, not by description** (R4), including Blender or an engine editor on a GPU host and an owner review cycle from the iPhone.
- **Design the Phase 3 experiment around the prototype's failures:** a modular knit-wearing character with coiled hair in motion at dusk, a tinted hatchling over authored materials, a scheduled resident with a data-driven conversation, a migrated and restored save, frame times on real phones, and an owner review from the iPhone. Use CF-08 as the shared control.
- **Before starting the new project, distil the protocol stack** into one short production handbook, and leave history here.
- **Ask for a decision from the owner** on whether existing players' saves and shared gardens must carry over to the production game. That determines whether the current save format and server need an importer or only an archive.

## Coverage and limitations

All eight domains are covered with pinned evidence. Measured here: code structure, shipped model contents, model hashes, the chart engine against an independent reference, and two browser regressions (both passed: hatch in 73 s, world at phone size in 503 s). Not available: any physical-device measurement, structured playtest records, Actions billing and logs, the live site, ChatGPT and Codex environment details, Meshy and concept-generator terms, and Blender execution. The blueprint and narrative volumes were read selectively by section and search rather than end to end. CharacterForge's 25 synthetic tests and the Workshop's Python tests were not re-run. Platform storage policy is cited from WebKit's published behaviour and was not tested on a device. See [A · Evidence inventory](A-evidence-inventory.md).

## For the next assistant

Start with [README.md](README.md), then this file, then [B](B-technical-retrospective.md). Every finding has an ID, an evidence label and file and line references at the pinned revisions. [00-investigation-log.md](00-investigation-log.md) holds the raw verified facts in the order they were gathered. To extend the audit, take the open items in the README; do not repeat the structural measurements unless the pinned revisions change.
