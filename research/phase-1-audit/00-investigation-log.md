# Phase 1 audit — investigation log (checkpoint)

Resume point for any assistant. Append findings as they are verified.

## Pinned revisions (2026-11-30)
- astral-bloom 6ff6b5b (= origin/main)
- character-forge 2c4d6d4 (= origin/main)
- software-foundry 8102727 (= origin/main)

## Verified so far
- world.js 3,742 lines / 344,697 bytes, single IIFE, globals from window (THREE r149, Astronomy, AstroBloom, Folkcraft). 92 lines >300 chars; longest 1,423.
- Renderer: WebGLRenderer antialias, PCFSoftShadowMap 2048, pixelRatio<=2. No outputEncoding / toneMapping set on main renderer (r149 default LinearEncoding, NoToneMapping). world.js:23-37.
- Global patch of THREE.ShaderChunk.lights_fragment_begin by string replace (world.js:~31) -> shadows floor at 0.46; fragile on any Three upgrade.
- Materials: MeshToonMaterial + 6-step ramp, inverted-hull outlines per mesh (outline()), 14 onBeforeCompile shader injections.
- Main loop tick() world.js:3112-3204 is a single function driving every system, dispatched on `active` string state.
- Adaptive resolution EMA-based, 0.5-1.0 scale (world.js:3190-3200).
- Hatchling coloring: SCULPT_FAMILY (world.js:505-560) — Meshy textures discarded; color by hand-tuned analytic masks in bind-pose coordinates (axis smoothsteps, ellipsoids) in shader.
- Resident coloring: residentTint (world.js:828-874) assigns colors per vertex by hard-coded y/z/|x| thresholds per character; Button wing colored by VERTEX INDEX ranges matching workshop generation order. Faces raycast-placed at hard-coded coordinates (addResidentFace).
- CF-08 loader (world.js:950-985) discards imported materials, keeps only material.userData.srgb color, rebuilds as toon/felt.
- Player makePlayer (world.js:759-810): primitives; LOOK stored as palette indices (skin 8, hair 6, sweater 6, 5 styles); server cleanLook mirrors these array bounds (server/worker.js cleanLook).
- Save: single localStorage key astralbloom.world.v1, no version field, no migration code, 15 save() call sites; fields a,b,critter,hatched,hatchedOn,look,found,journal,tapped,seenOpened,share,lastOtherSeen.
- Chart: astronomy-engine 2.1.19 GeoVector+Ecliptic (true ecliptic of date). Local check: J2000.0 Sun 280.3687 vs Almanac 280.3689 (VERIFIED). Asc uses constant J2000 obliquity 23.4392911 (true 23.4377 at J2000; negligible for whole-sign). Nonexistent DST times return [] candidates.
- test-chart.cjs is self-referential (UI vs same engine); no independent ephemeris fixture in tests.
- Server worker.js 163 lines: validated inputs, 16KB cap, hashed 24-byte keys, 30 open-gift cap. No rate limit on unauthenticated POST /api/gardens; no retention/expiry; keys in query string (?g&k) then replaceState (world.js:2788); 5 s polling (world.js:2881). schema.sql CREATE IF NOT EXISTS, no migration versioning; applied each deploy.
- Build: tools/build_site.py inlines all JS (unminified) into dist/index.html; models as hashed static files. Deploy on push to main straight to production; exact-byte live verification + health (deploy.yml:76-97). No staging env.
- CI cost: Verification-Release-Efficiency.md — release ~23-36 min elapsed, ~95-112 summed runner-min; account at 1,807/2,000 included minutes on 2026-11-26. SwiftShader Chromium; per-job 9-22 min.
- History (after unshallow): astral-bloom 283 commits 2026-11-24..30 (7 days). Concept pivot to hatchling direction 2026-11-24 (69ccebc, 9028a0b); world.js born as "look test" ed70123 same day. Commits by area: 122 docs-only, 87 workshop, 74 touching code/CI. Authors: Claude 140, owner 139, bot 4. character-forge 46 commits 11-29..30; software-foundry 203 commits from 11-25.
- Shipped GLBs (verified by parsing): Meshy hatchlings/residents have 0 materials, 0 textures, UVs present, no tangents (angler has tangents); CF-08 birdsong 14 meshes, 16 materials, 0 textures, NO UVs, 8 anims, 14,659 tris; button wings no UVs. No Draco/meshopt/KTX2. Total models ~6.8 MB, Angler 1.76 MB.
- Live birdsong hash 117a916a... matches CF-08 approval; registry legacy_release_baseline still lists superseded a0693e... (stale but covered by production_readiness).
- Representative change trace: CF-08 swap (2ce8d63) touched world.js 70 lines, workshop.py +113, registry 138, ~5.1k lines evidence JSON. world.js has 143 character-name references.
- Gameplay map: unbuilt per grep — growth stages (only Look Closer silhouettes, world.js:3019), Conversational Curiosity, Orrery, certificate, dressing nook, photo, scrapbook, onboarding, save export/recovery. Resident dialogue = inline string arrays (talkToBirdsong world.js:1946).
- 31 top-level lets, 271 consts, 213 functions, 198 DOM lookups in world.js; interaction via userData tag flags; tests drive window.__world (45 hooks used across tests, world.js:3672).
- Perf: only SwiftShader measurements; folkBudget whole planet ~247k tree + 94k grass + 132k flora tris (Second-Pass.md:70). No physical-device frame measurements found.
- Repo: .git 321 MB; docs/visual-references 118 MB; workshop/staging 53 MB; no LFS. Narrative volumes 405 KB.
- Concept sheets: AI-generated (Visual-Reference-Library.md:46, characters/README.md:3), 27 character sheets; reference-only protocol forbids runtime use of pixels.
- Env: no Blender, no GPU in Claude cloud container; CF Blender adapter unverified (character-forge docs/skill-runtime.md). Meshy key only in env of key-holder session.
- Foundry: 100 reference-only records, web-centric; no Blender/Unity/texture-compression records; client profile pinned to 678898 (2026-11-25) — stale.
- Local test runs (this audit, Playwright 1.63 preinstalled vs CI-pinned 1.51.1): test-hatch PASS both viewports, 73 s. test-world 390x844: started, >10 min (see final entry).
- FINAL local run: test-world.cjs SIZES=390x844 PASS ("entry, hatched, 22/22 pages found, remembered after reload, start over, no errors"; residents CF-08/Angler/Button verified), 503 s wall clock, exit 0. CI documented 13m11s for same case (run 45776181397).

## Status at close of session
Deliverables A–F written in this directory. See README.md for completion status and outstanding investigations.
