# A · Evidence inventory

Phase 1 retrospective of Astral Bloom, the research prototype for Where Stars Hatch. Audit date 30 November 2026. Read-only: no game code, asset, test, workflow or configuration was changed.

## Pinned revisions

| Repository | Revision inspected | Relation to `main` | History available |
|---|---|---|---|
| `sonomaserena/astral-bloom` | `6ff6b5bacf962342ea804b0b74c3bd558e197b91` | identical to `origin/main` | 283 commits, 24–30 Nov 2026 (clone was shallow at start; unshallowed during the audit) |
| `sonomaserena/character-forge` | `2c4d6d4` | identical to `origin/main` | 46 commits, 29–30 Nov 2026 |
| `sonomaserena/software-foundry` | `8102727` | identical to `origin/main` | 203 commits from 25 Nov 2026 |

Every path and line number in these records refers to those revisions unless another revision is named. CharacterForge's own research cites Astral Bloom `c49456d4` (an earlier `main`) and the experiment branch `4ef6a309`; those citations are theirs and were not re-derived here.

## Evidence classes used

Each finding in the retrospective carries one of these labels.

- **Verified (measured here).** Reproduced or measured during this audit: code read at a pinned line, a GLB parsed, a test run, a calculation repeated.
- **Documented.** Stated in a repository record (closeout, report, log, release run link) and not re-run here. Release-run links point to GitHub Actions results the audit did not reopen.
- **Inference.** A technical conclusion drawn from verified code or documented behaviour, with the reasoning given.
- **Hypothesis.** A plausible cause that needs a discriminating test.
- **Missing.** Evidence that does not exist or could not be reached.

## Source and configuration inspected (Astral Bloom)

| Area | Files | Notes |
|---|---|---|
| Runtime | `prototype/world/world.js` (3,742 lines, 344,697 bytes), `folkcraft.js` (394), `places.js` (158), `voices.js` (92), `index.html` (375) | `world.js` read by section; structural measures in the investigation log |
| Chart engine | `prototype/hatch/chart.js` (215), `prototype/hatch/app.js` (500) | Independent numeric check run against astronomy-engine |
| Vendored libraries | `prototype/hatch/vendor/three-0.149.0.min.js`, `GLTFLoader-0.149.0.js`, `astronomy-engine-2.1.19.min.js` | Versions taken from filenames and build script |
| Server | `server/worker.js` (163), `server/schema.sql` (38), `wrangler.toml` | Read in full |
| Build and release | `tools/build_site.py`, `.github/workflows/world.yml`, `deploy.yml`, `hatch.yml` | Read in full or by step |
| Tests | 13 `prototype/world/test-*.cjs` files plus `prototype/hatch/test-hatch.cjs`; `workshop/tests/` | Assertion style surveyed; two suites run locally |
| Asset Workshop | `workshop/PROTOCOL.md`, `PRODUCTION-READINESS.md`, `registry.json`, `workshop.py`, `readiness.py`, `geometry.py`, `articulation.py`, `procedural_wings.py`, `fixes/` (11 scripts) | Registry parsed; protocol read |
| Shipped models | 8 files in `prototype/world/models/` | Parsed for meshes, materials, textures, UVs, tangents, skins, animations, size; SHA-256 recomputed |

## Documents inspected

Governing: `AGENTS.md`, `README.md`, `docs/Where-Stars-Hatch-Preproduction-and-Fresh-Foundation-Plan.md` (in full), `docs/Astral-Bloom-Refinement-Blueprint.md` (124,740 bytes; status, build order, §9, §17 deferred visual and character-artistry roadmap, §18, §19 read; other sections skimmed by heading), `docs/North-Star-Charter.md`, `docs/Anchored-Progress-Protocol.md` (both in full).

Supporting: `docs/Verification-Release-Efficiency.md`, `docs/Founding-Resident-Integration.md`, `docs/Meshy-Character-Pass.md` and `docs/Meshy-Credit-Log.md` (searched and tail read), `docs/Celestial-Folkcraft-Second-Pass.md` and `docs/Celestial-Folkcraft-Visual-Production-Specification.md` (searched for measurement and method content), `docs/Funding-and-Publishing-Readiness-Plan.md` (structure and §8), `docs/Visual-Reference-Library.md` and the character and folkcraft reference READMEs (provenance statements), `docs/narrative/` (sized, not read).

## CharacterForge evidence

`README.md`, `AGENTS.md`, `docs/foundation/research.md` (evidence and diagnosis sections in full), `docs/skill-runtime.md` and `docs/foundation/integration.md` (capability statements), `library/birdsong/README.md` (CF-08 construction and validation), full commit history. The Python tooling (about 10,400 lines including tests) was sized and its documented test claims noted; its 25 synthetic tests were not re-run.

## Software Foundry evidence

`AGENTS.md`, `catalogs/index.json` (100 curated records, all reference-only, plus 15 candidate directories), `project-profiles/astral-bloom.md`, `implementation-patterns/verification-serial-case-timeout.md`, directory listings of `evaluations/` and `verified-solutions/`.

## Measurements and runs performed during this audit

| Check | Result |
|---|---|
| Chart engine against an independent reference: apparent geocentric Sun longitude at J2000.0 (2000-01-01 12:00 UTC) | Engine 280.3687°, Astronomical Almanac 280.3689°. Agrees within 0.0002°. |
| Ascendant obliquity | Engine uses constant 23.4392911°; true obliquity at J2000.0 is 23.4377°. Difference about 0.0016°, negligible for whole-sign houses. |
| Nonexistent local time (2021-03-14 02:30 America/New_York) | `localCandidates` returns an empty list, so the gap is detected rather than silently shifted. |
| Shipped GLB structure | Table in the retrospective, finding R-3. |
| `prototype/hatch/test-hatch.cjs`, local headless Chromium (Playwright 1.63.0 preinstalled; CI pins 1.51.1) | Passed at 390, 1440 and 390-calm, 73 s. |
| `prototype/world/test-world.cjs` at 390×844, same setup | Passed (hatching, 22/22 pages, reload persistence, residents verified, no page errors), 503 s. CI recorded 13m11s for the same case. |

## Missing or inaccessible evidence

- **Physical device performance.** No frame-time, thermal, memory or load-time measurement from any phone exists in the repositories. Every performance number is SwiftShader software rendering in CI or a local Chromium.
- **Owner playtests.** Documented only as prose and release-run citations in the blueprint and closeouts. Screenshots referenced there were not inspected. No structured playtest record (device model, iOS version, session length, issues found) exists.
- **GitHub Actions run logs and billing.** Release runs are cited by ID. The audit did not reopen them, and actual billed minutes are not recorded anywhere (the efficiency closeout says so).
- **Live site.** Not fetched. Deployment state is taken from documented release verification.
- **Cloudflare account, D1 data volume, Worker analytics.** Not accessible and not needed for a read-only audit. No production data was read.
- **ChatGPT and Codex sessions.** Their execution environments, tool access and transcripts are not in any repository. Their capabilities are known only from protocol statements written about them.
- **Meshy terms and account.** The commercial-use terms in force when assets were generated are not recorded in the repository.
- **Concept image provenance.** Records state the sheets are "generated"; the generating tool, model, version and terms are not recorded alongside them.
- **CharacterForge Blender path.** Adapter code exists; its own ledger says Blender execution is unverified. No Blender or GPU exists in this audit container either.
- **Real-world sharing load.** The two-phone feature is tested against a mocked two-client setup in CI; no live D1 integration test exists.
