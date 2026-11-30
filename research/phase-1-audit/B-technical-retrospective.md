# B · Comprehensive technical retrospective

Revisions, evidence classes and missing evidence are defined in [A · Evidence inventory](A-evidence-inventory.md). Every finding carries an evidence label: **Verified**, **Documented**, **Inference**, **Hypothesis** or **Missing**. Paths are relative to the named repository; `world.js` means `prototype/world/world.js` in Astral Bloom at `6ff6b5b`.

## The fact that frames everything else

Astral Bloom is seven days old. The first commit is 24 November 2026; the hatchling direction replaced the earlier illustrated-garden concept that same afternoon (`69ccebc`, `9028a0b`), and `world.js` began as a "look test" a few commits later (`ed70123`). By 30 November the project had 283 commits, a deployed game with chart-driven hatching, a walkable planet, three sculpted residents, optional two-phone sharing and a checked release pipeline, plus two supporting repositories. **Verified** from git history.

That changes how almost every finding below should be read. The architecture is not the product of bad decisions made over a long project. It is the architecture of a look test that kept succeeding and was never given a moment to be re-founded. The same velocity that produced it also produced 364 KB of governing documents and 405 KB of narrative bible in the same week. Most problems here are what happens when a prototype is promoted by momentum. Most successes are disciplines that would serve any production team.

## Priority scale

- **P1 · foundation-shaping.** The production foundation must answer it explicitly, or it will recur.
- **P2 · significant.** Material cost to quality, speed or trust. Address in production standards.
- **P3 · contextual.** Worth knowing; low leverage on the foundation decision.

## Priority order across all domains

1. **DS-1** Saves have no version, migration, export or recovery, on a platform that can delete them.
2. **CH-1 / CH-2** Fused generated meshes cannot be made to move; separable modular construction can.
3. **RN-1 / RN-2** The surface pipeline has no channel for authored detail, and the colour pipeline is not set up to receive it.
4. **AR-2** Character knowledge lives in runtime code keyed to vertex coordinates and vertex order.
5. **EN-2 / CH-3** No agent has a DCC, GPU or graphical environment, so artistry tooling was hand-written in Python.
6. **AR-1** One 3,742-line file holds every system, sharing module state and one frame loop.
7. **RL-1** No physical-device measurement exists for any performance claim.
8. **GP-2** The systems the next approved scope needs (resident schedules, dialogue, content data) do not exist.
9. **RL-2 / EN-4** Verification is slow and metered, and resource constraints reshaped process three times in four days.
10. **PR-1 / PR-2** Governance volume and approval granularity have outgrown the code they govern.

---

## 1 · Architecture and maintainability

### AR-1 · One file, one scope, one loop [P1]

**Observed.** The runtime is a single IIFE in `world.js`: 3,742 lines, 344,697 bytes, 213 top-level functions, 271 top-level constants, 31 mutable top-level `let` bindings. Ninety-two lines exceed 300 characters; the longest is 1,423. Three.js, Astronomy Engine, the chart engine and the Folkcraft texture helpers arrive as `window` globals (`world.js:7`). There is no module system and no build step beyond inlining (`tools/build_site.py`). One function, `tick()` (`world.js:3116–3204`), advances sky, weather, sharing, player, companion, residents, hill, orchard, trees, butterflies, fireflies, indoor furniture, speech bubbles, the Look Closer link, toasts, camera, culling, shadows and adaptive resolution, branching on a string `active` state. Scene objects are made interactive by setting tag flags on `userData` (`userData.hill`, `.angler`, `.doorIn`…). The file performs 198 direct DOM lookups interleaved with 3D logic. **Verified.**

**Cause.** The file was the look test, and every milestone extended it in place. The no-build, single-page delivery made adding to the file the cheapest move every time. **Documented** by history (`ed70123` onward; 43 commits touch `world.js`).

**Impact.** A change to one system has no boundary to stop at. The CF-08 Birdsong swap (`2ce8d63`) required 70 changed lines in `world.js` alongside the model. Several AI sessions working in parallel all edit the same file, and the protocols compensate with writer-ownership rules ("ChatGPT never edits `prototype/`", `workshop/PROTOCOL.md`). File length is not itself the problem. The problem is that shared mutable scope and a single frame function make every system an implicit dependency of every other. **Inference** from code structure.

**Uncertain.** No defect has been traced specifically to cross-system coupling in this audit. The cost is visible as change size and process workarounds, not as a measured bug rate.

**Disposition.** Replace the structure. Retain the deterministic world generation and the habit of exposing state for tests (AR-4).

**Lesson.** Establish system boundaries, an explicit update order and a module system before the second system exists, even in a prototype that may become production.

### AR-2 · Character knowledge is encoded as coordinates in runtime code [P1]

**Observed.** The runtime decides what each character looks like by geometry position rather than by data carried in the asset:

- Angler, Birdsong (legacy) and Button colours are assigned per vertex by hand-written height and depth thresholds (`residentTint`, `world.js:828–874`). For example, the Angler's boots are `y < .12`, his trousers `y < .43`.
- Button's wing colour is assigned by **vertex index ranges** that match the Workshop generator's emission order (`world.js:864–869`). Regenerating the wing with a different vertex order would silently recolour it.
- Hatchling coat zones are analytic masks in bind-pose coordinates (axis smoothsteps and ellipsoids) declared in `SCULPT_FAMILY` (`world.js:505–560`). Two commits on 27 November exist only to change mask axes for bear and bunny (`2f4df53`, `4e13f58`).
- Resident faces are placed by ray-casting at hard-coded coordinates (`addResidentFace`, `world.js:914–936`).
- The file holds 143 references to specific character names. **Verified.**

**Cause.** Meshy was run "mesh only" to save credits and keep a consistent felt look; the game then had to invent colour regions without textures or material slots. Coordinate masks were the fastest path that needed no DCC tool. **Documented** (`docs/Meshy-Character-Pass.md`, `world.js:505–507` comments) and **Inference**.

**Impact.** Every re-export, re-proportion or regeneration of a character risks silent visual breakage, and every new character adds bespoke runtime code. This is the main reason a "small" asset change becomes a cross-repository change. It also prevents artists or tools from authoring colour where colour belongs.

**Disposition.** Discard as an architecture. Keep the techniques as a documented fallback for tinting.

**Lesson.** An asset must carry its own material regions, sockets, attachment points and expression data. Runtime code should be generic over characters.

### AR-3 · Content lives inside code [P2]

**Observed.** Resident dialogue is a string array inside the function that speaks it (`talkToBirdsong`, `world.js:1946–1960`). Planet meanings, room names and aspect phrasing are object literals in `chart.js:15–47`. The narrative bible (`docs/narrative/`, 405 KB across three volumes, some 27 characters) has no route into the runtime. **Verified.**

**Impact.** Writing and gameplay iteration require code edits and a full release. Conversational Curiosity (§18) and the wider cast cannot scale this way. **Inference.**

**Lesson.** Separate authored content (dialogue, item meanings, schedules) into validated data with stable IDs, loaded by generic systems.

### AR-4 · A test seam through a debug API [P2, mixed]

**Observed.** `window.__world` (`world.js:3672` onward) exposes state readers and actions; tests call 45 distinct hooks. The assignment appears unconditional, so the hooks ship in production. **Verified.**

**Assessment.** A genuine strength: deterministic, state-level assertions on a WebGL game are hard, and this made them possible. The cost is that tests are bound to internal names, and the production bundle carries test affordances. **Inference.**

**Disposition.** Adapt: keep a deliberate, documented test interface, compiled out or gated in release builds.

### AR-5 · Dependencies pinned by vendoring and locked by patches [P3]

**Observed.** Three.js r149 (a late-2022 release), its GLTFLoader and astronomy-engine 2.1.19 are vendored as files with no package manifest or lockfile. `world.js:31` patches `THREE.ShaderChunk.lights_fragment_begin` by exact string replacement, and the file uses 14 `onBeforeCompile` injections into Three's internal shader source. **Verified.**

**Impact.** Any Three upgrade risks silent shader breakage, which makes the pinned version effectively permanent. Vendoring did give reproducibility and an offline-capable bundle. **Inference.**

**Lesson.** Choose a renderer whose extension points are supported interfaces, and record dependency versions in a manifest with an upgrade path.

---

## 2 · Rendering, materials and visual quality

### RN-1 · The colour pipeline is not set up for authored surfaces [P1]

**Observed.** The main `WebGLRenderer` (`world.js:25–27`) never sets `outputEncoding` or `toneMapping`. In r149 that means linear output with no tone mapping and legacy colour management. The only `outputEncoding` reference copies the main renderer's value into the Look Closer renderer (`world.js:3068`). All colours are hand-picked hex values. **Verified.**

**Inference.** Lighting is computed on values that are effectively sRGB-encoded, so light falloff, shadow terminators and the mixing of hemisphere, ambient and directional light behave non-physically. The art direction compensated by hand-tuning: six-step ramps, a shadow floor of 0.46 patched into Three's lighting chunk, a rim term and night lift. That produces a coherent flat-painted look, and it also means any sRGB texture, normal map or PBR material introduced later will not respond the way its author intended until the colour pipeline is rebuilt.

**Uncertain.** How much of the owner-observed "flat" look comes from this rather than from geometry or the absence of textures. That needs the matched A/B test the blueprint already specifies as VF-01.

**Lesson.** Define colour management (working space, texture encodings, output transform, tone mapping) before any art is tuned, because tuning bakes in whatever pipeline exists.

### RN-2 · No channel for authored surface detail [P1]

**Observed.** Parsed from the shipped GLBs: no texture in any model; Meshy-derived characters carry zero materials but do carry UVs; CF-08 Birdsong has 16 named colour materials, no textures and **no UV coordinates**; Button's wings have no UVs. **Verified.**

| Model | KB | Triangles | Materials | Textures | UVs | Tangents | Animations |
|---|---:|---:|---:|---:|---|---|---:|
| hatchling-axolotl | 886 | 12,471 | 0 | 0 | yes | no | 0 |
| hatchling-bear | 844 | 12,534 | 0 | 0 | yes | no | 0 |
| hatchling-bunny | 765 | 12,496 | 0 | 0 | yes | no | 0 |
| hatchling-fox | 765 | 12,521 | 0 | 0 | yes | no | 0 |
| resident-angler | 1,760 | 12,451 | 0 | 0 | yes | yes | 0 |
| resident-birdsong (CF-08) | 745 | 14,659 | 16 | 0 | **no** | no | 8 |
| resident-button | 746 | 8,349 | 0 | 0 | yes | no | 0 |
| resident-button-wings | 325 | 5,472 | 0 | 0 | no | no | 0 |

At runtime, CF-08's materials are discarded except for their colour value and replaced by toon or felt variants (`cf08Birdsong`, `world.js:947–972`). Felt "nap" everywhere is a procedural triplanar texture in object space. The player is assembled from spheres, capsules and tori (`makePlayer`, `world.js:759–810`). **Verified.**

**Causes (competing, not mutually exclusive).**

1. *No surface-detail channel.* Knit, felt and yarn are fine-scale relief and colour variation. Without textures or normal maps, only geometry or procedural noise can express them. **Inference**, strong.
2. *Toon ramp and outlines flatten volume.* A six-step ramp plus inverted-hull outlines communicate a cartoon read, not soft felt. **Hypothesis**; testable by A/B.
3. *Colour pipeline* (RN-1). **Hypothesis**; testable.
4. *Geometry.* The player character is primitive; vegetation is low-polygon by design. **Verified** for the player; the effect on the overall gap is a hypothesis.
5. *Device limits.* Not demonstrated. No measurement shows the target is unaffordable on a phone. **Missing** evidence.

**Root-cause reading.** The visual gap was built into the pipeline rather than caused by any one defect. The concept targets are AI-generated 2D illustrations full of material detail (finding PR-4). The production route deliberately discarded all surface information (mesh-only generation, reference pixels forbidden at runtime, materials replaced at load), and nothing was ever built to supply it again: no UV policy, no texture authoring, no baking, no colour management. **Inference.**

**Lesson.** Decide the surface-detail strategy (authored textures, baked maps, procedural, hybrid) as a first-class pipeline decision, with UVs and material slots required at asset intake.

### RN-3 · Shader customisation by string surgery [P2]

**Observed.** Fourteen `onBeforeCompile` injections and one global chunk patch rewrite Three's internal GLSL by exact string match (`world.js:31`, `44–49`, `96–104`, `876–885`, `957–960` and others). **Verified.**

**Impact.** Correct today. Each injection silently fails or breaks on a Three revision that changes the matched text. This, more than anything else, explains why r149 cannot move. **Inference.**

**Disposition.** Discard the method; keep the documented intent of each effect (soft lavender shadows, rim light, triplanar nap) as art-direction notes.

### RN-4 · Scene cost is managed by heuristics, not budgets [P2]

**Observed.** Every outlined mesh adds a second draw of the same geometry (`outline`, `world.js:54–61`). Whole-planet flora is about 247k tree, 94k grass and 132k other flora triangles (`docs/Celestial-Folkcraft-Second-Pass.md:70`, from `__world.folkBudget()`). Distance culling hides trees, flowers, hill and orchard beyond 18–22 units (`world.js:3177–3183`). Shadow maps are 2048² PCF soft. Pixel ratio is capped at 2 and adapts between 0.5 and 1.0 of that from an exponentially smoothed frame time (`world.js:3189–3201`). **Verified** in code, **Documented** for triangle counts.

**Impact.** The scene has never been measured on a phone (RL-1), so there is no way to say whether the adaptive scale is rescuing a scene that is too heavy or idling on a capable one. The second-pass closeout says it directly: draw calls fell 15–42% while triangles rose 25–30%, and the effect on a real mobile GPU is "unmeasured on hardware." **Documented.**

### RN-5 · Rendering strengths worth carrying forward [P3]

**Verified** in code: a real sun and moon positioned for the player's approximate location and time; deterministic equal-area landscape sampling with no polar seam (`globePoint`, `world.js:120`); 17 instanced batches; reduced-resolution, half-rate rendering behind the welcome veil (`world.js:3186–3191`); a modal pause for the map and Look Closer so only one scene draws at a time (`world.js:3120–3123`); and graceful fallback to procedural creatures if a model fails to load (`world.js:506–508`). These are sound mobile instincts and translate to any engine.

---

## 3 · Character engineering and asset production

### CH-1 · Generated single-surface meshes cannot be made to move cleanly [P1]

**Observed.** Meshy produces watertight single-surface characters in which sleeves, torso, hands, held props and wings share triangles. Skin weights move a shared vertex to one place, so two surfaces that share it cannot separate. The Workshop accumulated a sequence of local repairs: armature normalisation (`fixes/humanoid_rest.py`), cutting fused arms free (`humanoid_free_hands.py`), seated corrective morph targets (`humanoid_seat_correctives.py`), bear paws, bunny sprig and Button wing pressing. CharacterForge records the outcomes: on the original Birdsong, cutting reduced arm-raise tears from 309 to 14; the replacement candidate still failed 11 of 24 motions; Button's tuned fused wings stretched 538 edges at full spread; the Angler's rod hand was 14–17 cm off its target. **Documented** (`character-forge/docs/foundation/research.md`, "What changed the diagnosis").

**Cause.** A generation method that produces fused topology, used for characters whose gameplay requires independent limbs, garments and props. The owner's November 28 playtest surfaced "conspicuous deformation problems" after integration (`docs/Anchored-Progress-Protocol.md` §5). **Documented.**

**Impact.** Days of engineering went to repairing outputs that could not be repaired in principle, followed by a new readiness protocol (PRARP) to stop it recurring. **Documented.**

**Disposition.** Replace generated single-surface meshes for anything that articulates. Generated meshes remain plausible for rigid props, silhouettes, blockouts or sculpt starting points.

### CH-2 · Separable modular construction works [P1, success]

**Observed.** CharacterForge's CF-04 master body and CF-08 Mrs. Birdsong build a character from a reusable body with separate hair, glasses, face accents, sweater, trousers and boots, each skinned to a shared 24-joint skeleton or rigidly attached to the head. CF-08 passes all 24 motions and 7 transitions of the unchanged Birdsong suite, worst sample 4 torn edges against a limit of 25; 14,659 triangles; 763,688 bytes; 20 draw calls (`character-forge/library/birdsong/README.md`). It is live: the shipped file's SHA-256 `117a916a…` matches the approved hash. **Documented** for motion results, **Verified** for the live hash.

**Limits.** No UVs, no textures, owner-observed flat appearance at play distance (blueprint §17 deferred roadmap), and documented garment intersections in particular poses. Built without a DCC tool (CH-3). Proven so far on one adult humanoid.

**Disposition.** Retain the method and the knowledge: shared skeleton, separate skinned garments with region-restricted weight sources, rigid head attachments, fit by measurement with clearance. Re-evaluate the tooling that produced it.

### CH-3 · Character artistry was rebuilt in Python because no agent had a DCC [P1]

**Observed.** CharacterForge contains about 10,400 lines of Python, including dependency-free GLB reading and writing, topology analysis and face patches, constrained weight transfer and inpainting, template binding, sparse corrective targets, two-bone IK, rotation retargeting and a browser previewer, all written in about two days (29–30 November). Its Blender adapter is present but "Blender runtime not verified" (`character-forge/docs/skill-runtime.md`). This audit container has no Blender and no GPU. **Verified** for this environment, **Documented** for CharacterForge.

**Assessment.** As engineering, impressive and well evidenced. As production strategy, it replaces mature tools (sculpting, retopology, UV unwrapping, baking, weight painting) with bespoke code that one project must maintain, and it cannot do the parts of character art that need an artist's hand or eye. The absence of UVs on CF-08 is a direct consequence: nothing in the toolchain unwraps. **Inference.**

**Lesson.** The production pipeline needs at least one environment with a real DCC and GPU, human or automated, and code-based tooling should validate and transform rather than replace authoring.

### CH-4 · A passing status can omit a failing suite [P2]

**Observed.** A compacted Birdsong replacement manifest reported `validated` while its character-specific motion log had 11 failed rows of 24, and the saved log did not embed the compacted asset's digest (`character-forge/docs/foundation/research.md`, "A status can omit a whole test suite"). **Documented.**

**Lesson.** Validation must be one hash-bound report covering structure, the full motion suite, transitions and runtime checks. A partial report must not be able to produce a passing status.

### CH-5 · The player character and its appearance data [P2]

**Observed.** The player is primitive geometry with five hairstyles built from spheres and capsules (`world.js:759–810`). Appearance is stored as **indices into palette arrays** (`LOOK`, `world.js:751–758`). The server's `cleanLook` repeats those array bounds (`server/worker.js`, `cleanLook`). **Verified.**

**Impact.** The visual ceiling is low, and the saved and shared data model breaks if a palette entry is inserted or reordered. Representation (Afro, coils, braids, locs) is approved scope that the current geometry cannot honour (blueprint §17 character-artistry workstream). **Inference.**

**Lesson.** Appearance options need stable, named IDs independent of presentation order, with explicit migration.

### CH-6 · Workshop safeguards that worked [P2, success]

**Observed and documented.** Paid steps refuse to run without exact crop approval and a credit reserve; interrupted tasks resume rather than re-charge; every local fix is a script recorded with before and after hashes (`workshop/PROTOCOL.md`, `fixes/apply.py`); CI preflight refuses any shipped model not in the registry with an approved hash (`world.yml`, `workshop.py check`). The four hatchlings cost 30 credits each with no retries; the whole resident set cost 85 credits (`docs/Meshy-Credit-Log.md`). **Documented.**

**Disposition.** Retain the principles: reproducible transforms, hash-bound approvals, spend guards. Adapt the mechanism to whatever pipeline is chosen.

### CH-7 · Rig inconsistency across generated creatures [P3]

**Observed.** Meshy rigged the axolotl with 49 bones, the seated fox with 15 and no legs, and the bear with 13 before a local fix added hind feet (`prototype/world/README.md:48`; Meshy pass doc). **Documented.** Each creature therefore needs its own animation code path (`SCULPT_FAMILY.bones`). Growth stages and wings multiply this. **Inference.**

**Lesson.** Define a skeleton standard per creature class before generating or authoring.

---

## 4 · Gameplay and interactive systems

### GP-1 · What exists, and what is approved but unbuilt [P1]

**Implemented and live (Verified in code, Documented as owner-accepted):** two-chart entry with worldwide birthplace search and exact-location fallback; the felt egg and hatching; four creature families with chart-derived colouring, markings and quirks; the round twelve-house home with both people's planets as furniture and aspect threads; a walkable globe with landscaping, pond and dock, stargazing hill, orchard and practical map; seasons and weather derived from real transits; field journal and bond book; Our Chart with image export; invented character voices; three residents (Angler, Mrs. Birdsong, Button) with fixed poses and rotating lines; Look Closer; optional two-phone sharing with gifts.

**Approved but unbuilt (Verified by absence in code):** growth to Budling and Bloom (only silhouettes in Look Closer, `world.js:3019–3047`); Living World Foundation with resident schedules and independent activity; Conversational Curiosity; expanded destinations and cast (24 more approved character sheets); Garden Orrery; certificate; Dressing Nook and wardrobe; photo mode and scrapbook; progressive onboarding; Garden Preservation & Recovery; the rebrand; the paid Observatory.

**Reading.** The implemented game is a strong, complete core loop of *arrive, discover, return*. The approved scope beyond it is several times larger and depends on systems that do not yet exist (GP-2).

### GP-2 · No systems for the scope that comes next [P1]

**Observed.** Residents are bespoke code per character: placement, pose, dialogue and interaction live in their own functions (`world.js:812–1348`). There is no scheduler, no activity model, no dialogue or conversation system, no generic interaction model beyond `userData` tags, and no event system beyond the frame loop and a few `setInterval` timers (`world.js:2668`, `2881`, `3670`). **Verified.**

**Impact.** Every approved §18 feature (independent activity, Conversational Curiosity, ambient encounters, expanded cast) would be built as more bespoke code inside AR-1's single scope. **Inference.**

**Lesson.** Resident behaviour, interactions, dialogue and time-based events are core production systems, not features. They need data-driven definitions and tests that do not need a rendered world.

### GP-3 · Chart-driven personalisation is the most transferable success [P1, success]

**Observed.** The chart engine (`prototype/hatch/chart.js`, 215 lines) is small, pure apart from the astronomy library, and deterministic: real geocentric planetary longitudes, ascendant, whole-sign houses (solar houses without a birth time), synastry aspects with orbs and weights, element balance, and the mapping from chart to creature, furniture and quirk. Independent check: apparent Sun longitude at J2000.0 agrees with the Astronomical Almanac within 0.0002°. Nonexistent local times are detected. **Verified.**

**Uncertain.** Ascendant and house accuracy against a professional ephemeris across many dates and latitudes; historical time-zone accuracy before 1970, which the README already flags.

**Disposition.** Adapt: keep the computation and the mapping rules as a specified, golden-tested contract (DS-3).

### GP-4 · Time, sky and seasons [P3]

**Observed.** The sky follows real sun and moon positions for a location inferred from the browser time zone through a 17-entry table that defaults to San Francisco (`world.js:13–21`). Weather comes from transits. **Verified.** For most of the world's time zones the sky is San Francisco's. As play that is acceptable. As a personalised-universe promise it is a small inaccuracy worth deciding deliberately. **Inference.**

---

## 5 · Data architecture and services

### DS-1 · Saves are unversioned, unrecoverable and exposed to platform deletion [P1]

**Observed.** All local state is one JSON blob under `astralbloom.world.v1` (`world.js:2051–2054`). There is no version field inside it, no migration code, and no export, backup or import path. It is written from 15 call sites. Fields: `a`, `b`, `critter`, `hatched`, `hatchedOn`, `look`, `found`, `journal`, `tapped`, `seenOpened`, `share`, `lastOtherSeen`. Write failures are swallowed by design. **Verified.**

**Platform context.** WebKit's tracking-prevention policy deletes all script-writable storage, `localStorage` included, for a site the user has not interacted with in seven days of Safari use, unless it runs as a home-screen web app. The primary target is iPhone Safari. **Documented platform policy; not tested in this audit.**

**Impact.** The game's central emotional promise ("a creature that welcomes you back after any absence") collides directly with a platform behaviour that can erase the creature after a week away. The solo player has no recovery. Approved §19 recognises this, but it is unbuilt. **Inference**, high confidence.

**Lesson.** Durable, versioned, migratable saves with player-controlled export and recovery are a launch-blocking foundation requirement for any game about attachment.

### DS-2 · The sharing server: careful, small, and missing operational limits [P2]

**Strengths (Verified, `server/worker.js`).** Strict input validation for births, looks and positions; 16 KB body cap; 24-byte random keys stored only as SHA-256 hashes; a 30-unopened-gift cap; `no-store` and `nosniff` headers; the source device's resolved UTC instant is preserved so the server's time-zone database can never recalculate a garden. Birth data reaches the server only when someone invites.

**Gaps (Verified in code; impact is Inference).**

- `POST /api/gardens` is unauthenticated with no rate limiting, so anyone can create gardens and fill D1.
- No retention or expiry: births and positions persist until a participant deletes the garden.
- Invite keys travel in the query string (`?g=…&k=…`) and are stripped with `history.replaceState` after load (`world.js:2788`). Query strings can reach edge logs and history before stripping; a URL fragment would not reach the server at all.
- Clients poll every 5 seconds (`world.js:2881`). Each poll runs an upsert and three selects.
- `schema.sql` is `CREATE TABLE IF NOT EXISTS`, applied on every deploy. There is no migration mechanism.
- Either participant can delete the shared garden. That is a documented product decision, recorded here for the consent design of §19.

### DS-3 · The chart engine is accurate but tested only against itself [P2]

**Observed.** `test-chart.cjs` recomputes the chart in the page and compares the UI to it (`test-chart.cjs:25–26`). No golden fixture compares engine output against an independent ephemeris. **Verified.** The audit's own J2000.0 check passed, but nothing in CI would catch a regression in astronomy-engine usage or ascendant maths.

**Lesson.** Freeze a small set of independently sourced reference charts (dates, latitudes, DST edges, unknown time) as golden tests.

### DS-4 · Birthplace data pipeline [P3, success]

**Observed.** `build_places.py` downloads GeoNames extracts, records their SHA-256 hashes and builds public static search shards. The browser fetches only a hashed two-character bucket, so birth details never reach the server for solo play (README "Birthplace index"). The world test mocks the shards. **Verified** in code, **Documented** for privacy design. A clean pattern for privacy-preserving lookup.

---

## 6 · Mobile performance, testing and release engineering

### RL-1 · No physical-device measurement exists [P1]

**Observed.** Every performance figure in the repositories comes from SwiftShader in CI or a local Chromium. Owner iPhone Safari playtests are recorded as prose acceptance in closeouts and the blueprint, without device model, OS, session length, frame data or a structured issue list. The documents are scrupulous about saying so. **Documented / Missing.**

**Impact.** Rendering, asset budgets and the feasibility of the visual target cannot be decided on evidence. The 8–15k triangle character guidance and the adaptive-resolution thresholds are unvalidated choices. **Inference.**

### RL-2 · Verification is slow, metered and drives process [P1]

**Observed.** A full release takes 23–36 minutes elapsed and 95–112 summed runner minutes; individual browser jobs take 9–22 minutes. On 26 November the account had used 1,807 of 2,000 included monthly Actions minutes (`docs/Verification-Release-Efficiency.md`). At the measured figure that is about 18 full releases a month. Tests drive the whole rendered world in software GL in real time, with waits of up to 180 seconds for a walk to finish (`test-chart.cjs:51`). There are no fast unit tests of game logic separate from the rendered world, apart from the Workshop's Python tests. **Documented** and **Verified**.

In this audit, `test-hatch.cjs` took 73 seconds locally and passed. `test-world.cjs` for one viewport passed in 503 seconds (CI recorded 13m11s for the same case). Both passed on a single run here; the time goes into playing the game in real time under software rendering. **Verified.**

**Cause.** Logic and rendering are not separable (AR-1), so every logic test is a rendering test. **Inference.**

**Impact.** Feedback loops measured in tens of minutes, a real monthly cap on releases, and repeated policy changes about when to run tests (EN-4).

### RL-3 · Release integrity is exemplary [P2, success]

**Observed.** One build per run, recorded by commit and attempt. The exact bundle is SHA-256 verified before every bundled test and before deployment. Every committed model must ship byte for byte. Deployment re-downloads the live page, models and data and compares bytes, then checks API health (`world.yml` preflight, `deploy.yml:49–97`). **Verified.**

**Disposition.** Retain the principle in any stack: test the bytes you ship, ship the bytes you tested, verify what is live.

### RL-4 · Production is the only environment [P2]

**Observed.** Pushing game files to `main` deploys to the public site and the live D1 database (`deploy.yml` triggers). There is no staging or preview deployment. Rollback means reverting and running the full 23–36-minute pipeline. **Verified.**

**Impact.** The owner, working from an iPhone, can only see a change by releasing it. Experiments compete with production safety. **Inference.**

### RL-5 · Delivery size and loading [P3]

**Observed.** The page inlines all JavaScript unminified (Three r149 alone is 608 KB minified upstream; `world.js` 345 KB) into one HTML file. Eight models total about 6.8 MB with no mesh or texture compression. Models load by `fetch` with hash-versioned URLs. **Verified.** Load time on mobile networks is **Missing**.

### RL-6 · Accessibility basics present [P3, success]

**Observed.** Reduced-motion preference respected in CSS and simulation (`world.js:9`, `index.html:168–174`); `aria-live` regions for announcements; 78 ARIA or role attributes across `index.html` and `world.js`. **Verified.** No screen-reader or switch-control test exists. **Missing.**

---

## 7 · Development environments and infrastructure

### EN-1 · Three assistants, three capability sets, protocols to cover the gaps [P1]

**Observed.** The protocols divide work by what each host can do rather than by system: ChatGPT proposes crops, reviews and writes specs but "never edits `prototype/`, `tools/` or `.github/`"; "whoever holds the Meshy key" (normally a Claude Code session) runs paid production; Claude Code integrates and releases (`workshop/PROTOCOL.md`, "Who does what"; `AGENTS.md`, Meshy section). CharacterForge's integration plan spends a full document on how each host reaches tools (`character-forge/docs/foundation/integration.md`). **Documented.**

**Inference.** The owner works from devices that cannot run the stack, so every preview is a production deploy (RL-4) or an agent's screenshot. Each assistant's environment is ephemeral and differently equipped, so knowledge is carried in documents, which partly explains the documentation volume (PR-1).

**Missing.** No record of ChatGPT's or Codex's actual execution environment, setup time or failure history.

### EN-2 · No graphical, DCC or GPU environment anywhere [P1]

**Observed.** This cloud container has no Blender and no GPU. CharacterForge's Blender route is unverified. All rendering verification uses SwiftShader. **Verified.** See CH-3 for the consequence.

### EN-3 · Environments are not defined, only installed [P2]

**Observed.** There is no `package.json` or lockfile. CI installs `playwright@1.51.1` ad hoc in each job. This audit's container has Playwright 1.63.0 preinstalled, so local and CI runs already differ. CharacterForge Studio has its own `package-lock.json`. No dev-container or environment definition exists in any repository. **Verified.**

### EN-4 · Resource constraints rewrote process three times in four days [P2]

**Observed.** Latency-first CI parallelism was accepted (efficiency closeout); on 26 November the owner adopted a resource-first policy because of Actions minutes; the same day's later instruction withdrew the resource-conservation default (`AGENTS.md`, "Verification and release"); on 28 November asset work switched to conserving Claude weekly usage ahead of Meshy credits (`AGENTS.md`, "Mandatory asset production readiness"). Three separately metered budgets (Actions minutes, assistant usage, Meshy credits) each shaped workflow. **Documented.**

**Lesson.** Know the cost model of every metered resource before designing the workflow around it, and design the workflow so the most frequent loop (edit, preview, test) uses none of them.

### EN-5 · Repository weight [P3]

**Observed.** `.git` is 321 MB: 118 MB of concept images and 53 MB of staged model binaries are committed directly, with no LFS. The audit's starting clone was shallow and hid six of seven days of history until unshallowed. **Verified.**

---

## 8 · Production process and commercial readiness

### PR-1 · Governance volume has outgrown the code it governs [P1]

**Observed.** Of 283 commits, 122 touch only documentation (43%), 87 the Workshop, 74 game code or CI. The blueprint is 124,740 bytes, much of it in single paragraphs of several hundred words. In one week the project adopted a North Star Charter, an Anchored Progress Protocol, a Production Reference & Asset Readiness Protocol, a Workshop protocol, a reference-only image protocol, a Verification & Release Efficiency protocol, an opt-in autonomous development protocol, and this preproduction plan. Each layers status notes, exceptions and supersessions onto earlier ones. **Verified** counts; protocol list **Documented**.

**Assessment.** Several of these safeguards demonstrably improved outcomes: PRARP after the resident failures; exact-hash releases; the reference-only protocol's legal caution; the Charter's explicit permission to defer polish. The cost is that the authoritative statement of any rule now lives in several places with dated amendments. A new collaborator, human or AI, must read hundreds of kilobytes before acting safely. **Inference.**

**Lesson.** One short, current, authoritative specification per system; decisions in brief dated records; history kept out of the instructions.

### PR-2 · Approval granularity makes iteration expensive [P2]

**Observed.** The owner approves crops, shapes (by hash), specs, playtests and production references. Any byte change needs fresh approval. Technical passes repeatedly differed from visual acceptance: residents integrated with passing checks showed deformation in the owner's playtest; CF-08 passed its full suite yet looks flat at play distance. **Documented.**

**Assessment.** Hash-bound approval is sound for releases. Applied to every intermediate candidate, it puts the owner in the inner loop of asset iteration. Approval often happens on static renders or software-rendered screenshots, which are the wrong evidence for "does this look and move right on my phone." **Inference.**

### PR-3 · Late discovery at gameplay scale [P2]

**Observed.** Founding residents were integrated, released and playtested before full motion and gameplay-scale review exposed their defects (Founding-Resident-Integration.md; Anchored Progress §5 example). The response, PRARP and full motion suites, was effective. **Documented.**

**Lesson.** Review candidates in motion, in context, at gameplay scale, on the target device, before integration, and make that cheap.

### PR-4 · Provenance and AI disclosure are planned, not recorded [P2]

**Observed.** All 27 character concept sheets and the Celestial Folkcraft concepts are recorded as "generated" (`docs/Visual-Reference-Library.md:46`; `docs/visual-references/characters/README.md:3`), without the generating tool, version or terms. Meshy outputs ship as the creature and resident meshes. Code is largely AI-written (140 of 283 commits authored as Claude). The funding plan specifies a provenance and AI-disclosure register (`docs/Funding-and-Publishing-Readiness-Plan.md` §8); none exists. Vendored libraries' MIT licences and GeoNames CC BY attribution are handled. **Verified / Documented.**

**Impact.** Platform submission, funding diligence and copyright registration all need this register, and it is cheapest to build as assets are made. **Inference.**

### PR-5 · Evidence discipline is the project's best habit [P1, success]

**Observed across all three repositories:** claims bound to revisions and hashes; explicit separation of emulation from device, mock from live, measured from inferred; negative results recorded (CF-07B repair trials, the rejected Birdsong smoothing pass); a fail-closed readiness gate; candid closeouts that refuse to overclaim. **Verified** by reading.

**Disposition.** Retain as a core production value, expressed more compactly (PR-1).

### PR-6 · Velocity as evidence [P3]

**Observed.** A deployed, owner-accepted, chart-driven 3D game with sharing, in seven days. **Verified** by history. AI-assisted development is demonstrably effective for exploration and integration. Its weak points here were structural decisions nobody stopped to make, and work that needs a graphical tool or a human eye.

---

## Where existing safeguards may obstruct stronger solutions

The plan asks this directly. Four candidates, each an inference to test rather than a verdict.

1. **Reference-only concept protocol, combined with no texture path.** Forbidding concept pixels at runtime is legally prudent. Combined with mesh-only generation and runtime material replacement, it leaves no sanctioned route for authored surface detail at all. The protocol should stay; the missing route is the problem.
2. **Legacy release pins and per-hash approvals.** They protect the live game well. They also make each experimental candidate an approval event, which discourages the broad A/B exploration the visual-fidelity roadmap calls for. Isolated experiments outside the release path would remove the tension.
3. **"Prefer existing code and minimal changes"** (`AGENTS.md`, Foundry section). Right for a live prototype. Applied to a foundation question, it biases every decision toward extending `world.js`. The blueprint's research-freedom clause already recognises this for rendering.
4. **Pinned Three r149 with patched internals.** Stability became lock-in. Any renderer comparison in Phase 3 should treat "current stack, upgraded and restructured" as its own candidate.

## Unresolved questions

1. How much of the visual gap does each factor explain: colour pipeline, toon ramp and outlines, missing surface detail, geometry? Needs VF-01-style matched A/B captures.
2. What does the current scene cost on the owner's actual iPhone and on a low-end Android device?
3. Can the modular CF-08 method produce a hatchling, a growth stage and the player at comparable quality and cost?
4. What authoring environment can the owner and the assistants actually share, including a DCC and GPU, and what does it cost?
5. How often does Safari storage eviction actually hit players of this game? Is a home-screen install, native wrapper or server-side save necessary?
6. Which of the 27 approved characters and the §18 systems belong in the first production slice?
