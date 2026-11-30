# E · Phase 2 research brief

> **Accepted-review note (November 30, 2026):** This is an original Phase 1 research deliverable, not a final production specification. Read [G · Accepted closeout and qualifications](G-accepted-closeout.md) before applying it. Where wording conflicts, the accepted closeout governs interpretation; proposed methods and thresholds require subsequent evidence and owner review.

Phase 2 is industry research; Phase 3 runs the comparative experiments. This brief lists what must be learned before an architecture can be chosen, in priority order, with the questions, the candidates worth examining, what Software Foundry and CharacterForge already hold, and where outside evidence is thin. Candidate technologies are research leads only. Prices, versions, licences and platform rules must be refreshed at activation; none were verified on the web during this audit.

## How to read the priorities

Priority follows the retrospective's foundation-shaping findings. R1 to R4 decide whether the art target and the player's trust are achievable at all and therefore shape the engine and platform decision. R5 to R8 shape the production pipeline. R9 and R10 inform standards and business planning.

---

## R1 · Character and asset production pipeline (highest)

**Why.** Generated single-surface meshes failed for articulated characters (CH-1). Modular construction worked but was built by bespoke code with no UVs or textures (CH-2, CH-3). The production game needs dozens of characters, growth stages, garments and hairstyles.

**Questions.**

1. How do professional stylised and cozy studios build modular characters (shared bodies, garment layers, hair) for mobile, and what does each asset cost in artist-hours?
2. Which hair representations (sculpted locks, cards, hybrid) give the best results for chunky yarn-like and tightly coiled styles on mobile, and what does each demand at runtime?
3. How are felt, knit and embroidery surfaces produced in shipped stylised games: baked high-to-low detail, tiling detail maps, painted textures, procedural shaders?
4. What can generative 3D tools do today that fits a modular pipeline (part-based generation, retopology-ready output, UVs, textures), and under what commercial terms?
5. What is the realistic staffing model: freelance character artist, outsourced studio, owner plus AI-assisted DCC, or a mix?

**Candidates to examine.** Blender (sculpt, retopology, UV, bake, geometry nodes, glTF export); Substance Painter/Designer or open alternatives such as ArmorPaint and Material Maker; Marvelous Designer or CLO for garment patterns; Meshy and other generators (re-check part-based and UV features and terms); engine-native character systems (Unity skinned mesh and cloth, Godot skeletons); Robust Skin Weights Transfer and bounded biharmonic weights (already researched in CharacterForge).

**Existing knowledge.** CharacterForge `docs/foundation/research.md` and `resources.md` (method comparisons, licences of studied artifacts); CharacterForge `library/acquisition-and-analysis.md` (48 CC0 donors measured); blueprint §17 "Deferred character artistry workstream" (hair and garment research leads: Epic groom cards, Blender baking, Unity cloth, glTF sheen, KTX2, Zhu et al. SIGGRAPH 2024). Software Foundry has **no** DCC, texture-authoring or character-art records: a gap to fill.

**Thin evidence.** Real per-asset costs and timelines for stylised mobile characters; postmortems from cozy mobile titles about character pipelines.

## R2 · Rendering and the visual target on mobile

**Why.** The visual gap has several plausible causes (RN-1, RN-2) and no measurement on hardware (RL-1).

**Questions.**

1. Which shading approaches do stylised mobile games use to convey soft tactile materials (stylised PBR with cloth sheen, custom lit shaders, baked lighting, matcaps), and what do they cost on mid-tier phones?
2. What lighting model supports day, dusk, night and interiors at mobile cost: baked lightmaps, light probes, a single dynamic sun with baked ambient occlusion, screen-space effects?
3. How do the candidate engines handle colour management, texture compression (ASTC, ETC2, Basis/KTX2), shadows and post-processing on iOS Safari, iOS native and Android?
4. Is outline rendering worth its cost for this art direction, and which technique (inverted hull, screen-space edge detection, baked line textures) holds up on mobile?

**Candidates.** Three.js current release (WebGL2 and WebGPU paths), Babylon.js, PlayCanvas, Godot 4 (Mobile and Compatibility renderers), Unity 6 URP, Unreal Engine mobile (likely heavy; include only if justified). The plan names Three.js, Godot and Unity explicitly.

**Existing knowledge.** Foundry records for three.js, babylon.js, playcanvas, pixijs, godot, pmndrs postprocessing, react-three-fiber and drei, gltf-transform. `docs/Celestial-Folkcraft-Visual-Production-Specification.md` and `docs/Celestial-Folkcraft-Second-Pass.md` (measurement method, SwiftShader draw-call and triangle data). Blueprint VF-01 to VF-06 (a ready experiment design).

**Thin evidence.** Published mobile frame budgets for stylised 3D titles; technical-art talks on felt or knit shading; Safari WebGL and WebGPU performance on current iPhones.

## R3 · Platform and distribution (decides save durability and the engine field)

**Why.** Save durability on iPhone Safari is threatened by platform storage policy (DS-1). Native distribution changes the engine field, the build environment (macOS for iOS), cost and review process.

**Questions.**

1. What are WebKit's current storage-eviction rules for Safari tabs, home-screen web apps and wrapped web apps? How reliable is each for multi-month persistence?
2. What do web, installed web app, native wrapper (Capacitor, Tauri mobile) and fully native engine builds each offer and cost: storage, performance, store presence, payments for the planned Observatory expansion, review timelines, update speed?
3. What are App Store and Google Play rules on AI-generated content disclosure, astrology apps, and in-app purchase for a one-time expansion?
4. Is a cloud save needed? If so, what is the lightest privacy-preserving design (device-held keys, end-to-end encrypted blobs)?

**Candidates.** Progressive web app; Capacitor; Tauri mobile; Godot and Unity native exports; Expo is catalogued but probably irrelevant to a 3D game.

**Existing knowledge.** Foundry records for capacitor, tauri, workbox, vite-plugin-pwa, dexie, expo. Funding plan §8 (AI disclosure, rights). Blueprint release plan and §19.

**Thin evidence.** Current WebKit policy text (refresh from primary WebKit sources); store policies change frequently.

## R4 · Development environment and the owner's devices

**Why.** No environment has a DCC or GPU (EN-2); environments are installed rather than defined (EN-3); the owner can only preview by releasing to production (RL-4); three assistants have different capabilities (EN-1). The plan names GitHub Codespaces as a preferred candidate.

**Questions.**

1. What can a Codespace actually do for this project: terminal, browser IDE, port-forwarded preview on iPhone Safari, headless tests, and with GPU machine types, rendering or DCC? What do machine time and storage cost, and how do idle timeouts and retention work?
2. Which assistants can actually execute inside a Codespace or dev container, and through which authorised interface? Codex cloud, Claude Code cloud sessions, ChatGPT with connectors. Verify by test, not documentation.
3. Where does Blender or engine-editor work happen: a local workstation, a remote GPU workstation with streaming (for example Parsec or cloud desktop services), or a managed DCC host? Can any of these be driven from an iPhone or iPad acceptably?
4. What build environment produces iOS builds (macOS runners, cloud Mac services, Xcode Cloud), and at what cost?
5. How should large binaries be stored (LFS quotas and pricing, object storage)?

**Candidates.** GitHub Codespaces and the dev container specification; GitHub Actions hosted and larger runners (including macOS and GPU); Gitpod or other CDEs; remote GPU workstation services; Xcode Cloud; Git LFS.

**Existing knowledge.** The plan's infrastructure workstream (detailed criteria and starting links); Foundry `docs/verification-release-efficiency.md` and the serial-timeout pattern; CharacterForge `docs/foundation/integration.md` (per-host capability thinking); Astral Bloom efficiency closeout (real CI timings and allowance).

**Thin evidence.** Real usability of these environments from an iPhone; actual AI-agent execution inside them.

## R5 · Game architecture for a data-driven cozy life simulation

**Questions.** How do cozy life sims structure residents, schedules, dialogue, relationships, time and seasons? Which patterns (ECS, scene-node composition, behaviour trees, utility AI, schedule tables, dialogue graphs) suit a small team with AI-assisted development? How do these games test systems without rendering?

**Candidates.** Engine-native patterns in Godot and Unity; dialogue tools such as Ink, Yarn Spinner and Dialogic (licences to check); headless test frameworks per engine.

**Existing knowledge.** Narrative Volumes I–III define the behaviour requirements in detail; blueprint §18 and Conversational Curiosity.

**Thin evidence.** Architecture postmortems from comparable small-team cozy titles.

## R6 · Testing and verification strategy

**Questions.** What is the right test pyramid for a 3D mobile game: headless logic, deterministic simulation, visual regression, on-device smoke tests? Which device-cloud or physical-device options give real GPU coverage at acceptable cost? How do studios do automated visual regression on stylised rendering?

**Candidates.** Engine headless test runners; Playwright for web shells; device farms (BrowserStack, AWS Device Farm, Firebase Test Lab; verify costs); image-diff tooling.

**Existing knowledge.** Foundry records for playwright, vitest, jest, cypress, lighthouse, sitespeed.io; the existing release-integrity design (RL-3).

## R7 · Save, sync and privacy architecture

**Questions.** Versioned save schemas and migration in shipped games; privacy-preserving asynchronous sharing for two players; retention and deletion norms; minimum operational limits for small backend services.

**Candidates.** Cloudflare Workers with D1, KV or Durable Objects; Supabase; engine-integrated cloud saves; end-to-end-encrypted blob storage.

**Existing knowledge.** `server/worker.js` and schema; blueprint §19; Foundry records for cloudflare workerd and workers-sdk, supabase, hono, zod, drizzle.

## R8 · Chart engine assurance

**Questions.** Which independent ephemeris should supply golden fixtures? What tolerances matter for whole-sign houses? How should historical time zones be handled (tzdb history, user confirmation)?

**Candidates.** Swiss Ephemeris (AGPL or commercial licence: licence decision required), Skyfield, astropy, astronomia, Kerykeion (wraps Swiss Ephemeris; licence follows). Use them for fixtures even if not shipped.

**Existing knowledge.** Foundry records for aloistr swisseph, skyfield, astropy, astronomia, kerykeion and cosinekitty astronomy (the engine in use).

## R9 · Provenance, AI disclosure and rights

**Questions.** Current platform and funder policies on AI-generated assets; copyright status of AI-assisted outputs in the owner's jurisdictions; Meshy's and the concept generator's commercial terms at the dates of generation; what a provenance register must contain.

**Existing knowledge.** Funding plan §8 (US Copyright Office AI study, EU AI Act pointers); Foundry `docs/licensing-and-security.md`.

**Thin evidence.** This needs qualified legal advice; research can only frame the questions.

## R10 · Production economics

**Questions.** Realistic budgets for a small cozy mobile 3D game (art outsourcing rates, tools, CI, devices, store fees); the cost of each candidate pipeline per character; metered-resource models for assistants, CI and generation (EN-4).

**Existing knowledge.** Funding plan §7; Meshy credit log (actual per-asset credit costs); efficiency closeout (actual CI minutes).

---

## Recommended Phase 3 experiment set (for planning, not authorised)

The plan's own Phase 3 design is sound: the same small scene, appearance target, interactions and synthetic chart data across candidates. This audit suggests making the scene deliberately hard in the places Astral Bloom struggled:

- one modular humanoid with a knit garment and coiled hair, in motion, at play distance, under dusk light;
- one hatchling with chart-driven tinting applied over authored materials;
- one resident doing a scheduled activity and a short data-driven conversation;
- a save written, migrated and restored;
- measured frame time on the owner's actual iPhone and one low-end Android device;
- a full edit, preview and approve cycle performed by the owner from the iPhone.

CF-08 Mrs. Birdsong should be the shared control asset. Each candidate should be judged on look, performance, authoring effort, AI-assistant practicality and running cost, with negative results recorded.
