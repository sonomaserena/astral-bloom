# Verification & Release Efficiency — maintenance closeout

**Status:** verified and provisionally accepted for continued development after the owner approved the recommended closeout. Full checked deployment passed; runner usage tradeoff remains open for measurement during normal releases. No gameplay milestone advanced by this maintenance.

## Sources and baseline

- Software Foundry protocol at [fed297b](https://github.com/sonomaserena/software-foundry/blob/fed297b6c89f7ceede80fbf1f4c57157e34d16a2/docs/verification-release-efficiency.md); client parent 8ce22cd43a17b5c0cb2a21248b9b08b23dd54ef2 (approved blueprint-only change after live release).
- Last complete release [45768791718](https://github.com/sonomaserena/astral-bloom/actions/runs/45768791718), d19a62fc5120bec79f498634d77719d7710d209e, attempt 1: 36m36s elapsed, about 94m50s summed job elapsed (not invoice/billed minutes). Browser 35m57s (phone ~12m43s, desktop ~22m42s); landscape+chart 23m32s (walk ~15m, chart ~7m41s); HUD 21m59s (3m26s, 3m56s, 4m57s, 8m40s); globe-map+touch 12m48s; deploy 34s. Setup typically under one minute; build under one second in deploy. Queue ~2–3s. Live HTML digest 26b41c21bf9faaad10254e922cd4f1492f38d47c2a76c71a6df31d0f1516b796, health passed.
- [45760216892](https://github.com/sonomaserena/astral-bloom/actions/runs/45760216892): browser 29m08s, landscape 32m25s, map 9m43s, HUD cancelled after 35m17s (first three cases passed, desktop incomplete). [45750066982](https://github.com/sonomaserena/astral-bloom/actions/runs/45750066982): HUD 29m43s all four passed, browser 31m41s, landscape failed early. [45745252840](https://github.com/sonomaserena/astral-bloom/actions/runs/45745252840): browser 28m23s, landscape 31m44s, HUD journal assertion failure, map passed. [45718760473](https://github.com/sonomaserena/astral-bloom/actions/runs/45718760473): pre-HUD release 41m59s, landscape 41m29s. Only one successful full comparable HUD release; no percentile or guaranteed savings.
- Existing suite jobs were already parallel. Browser's independent phone and desktop contexts are the observed critical path in the latest release. HUD serial cases and landscape+chart are other variable-duration chains. Setup/build duplication is small; bundle reuse mainly protects exact identity. Actual billed minutes, quota, branch protection settings and runner capacity not available.

## Candidate changes and coverage

- Cheap syntax and build preflight; immutable same-run bundle named by commit and attempt, commit marker and SHA-256 verified before installation. All bundled tests and deploy consume the same bytes. Source-mode tests remain source-mode. Local test entrypoints still build by default.
- Browser matrix: exact original 390x844 and 1440x900 contexts. HUD matrix: mobile (dev-small, bundle-phone, bundle-landscape) and desktop (bundle-desktop), same fixtures, interactions, screenshots and assertions. Two shards each, fail-fast disabled for independent siblings, no continue-on-error.
- Separate landscape acceptance walk and chart suite (including isolated two-client invitation), preserve their ordered internal sequences. Map and touch remain together. Distinct screenshot artifacts retain all original cases. Keep HUD 60-minute provisional limit.
- Required all-success gate covers preflight, both browser cases, landscape, chart, map/touch, both HUD shards. Deployment still requires verification, credentials, validated build, D1 schema, Worker deployment, exact live-byte comparison and healthy API. Credentials scoped to secret check and Wrangler operations. No gameplay, save format, UI, blueprint, paid capacity, new dependencies or hatch workflow changes.
- No dependency caching yet: no package lockfile; current setup is a small share of total elapsed. Avoid cache overhead and unverified cache inputs. No reused successful checks from older commits. A full rerun is needed for a fresh attempt bundle.
- Candidate uses existing standard Ubuntu/Node/Playwright and GitHub artifact actions. GitHub matrix and artifact docs: https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax and https://docs.github.com/en/actions/tutorials/store-and-share-data.

## Acceptance and rollback

Measure actual jobs and case durations, queue, build/artifact and deploy steps, elapsed critical path and sum of job elapsed minutes versus baseline. Modest additional setup/runner overhead is possible; do not equate elapsed time with cost. No paid resources authorized. Prefer actual faster critical path without material runner-minute increase; compare more equivalent successful runs before declaring durable efficiency improvement. If not improved, classify as experimental and reassess. Require every expected case to pass for the exact SHA, matching artifact digest, non-skipped deploy and live health. Emulated Chromium is not a physical iPhone test; mock two-client sharing is not a live D1 integration test.

Rollback: revert the maintenance commit (or restore only changed CI/test-harness paths from 8ce22cd43a17b5c0cb2a21248b9b08b23dd54ef2) through a fresh checked release; preserve concurrent approved documentation. No game or player-data migration required. Do not proceed to the next gameplay milestone until this maintenance candidate is verified and accepted.

## Verified outcome and acceptance decision

The optimized release [45776181397](https://github.com/sonomaserena/astral-bloom/actions/runs/45776181397), commit 87fa304f48a907055623e4ae19e6bcc425bc7e74, attempt 1, completed all ten jobs successfully and deployed. The exact preflight artifact, chart/map/HUD test inputs and live HTML matched SHA-256 `26b41c21bf9faaad10254e922cd4f1492f38d47c2a76c71a6df31d0f1516b796`, identical to the previous successful HUD release. D1 schema and health gates passed. No game, interface, saved-data format or blueprint change was made by the optimization.

| Job | Elapsed | Result |
| --- | ---: | --- |
| Preflight | 0m09s | Passed |
| Browser 390x844 | 13m11s | Passed |
| Browser 1440x900 | 17m42s | Passed |
| Landscape | 21m39s | Passed |
| Chart and mocked two-client invitation | 9m04s | Passed |
| Globe map and touch | 9m46s | Passed |
| Pocket HUD mobile | 22m12s | Passed |
| Pocket HUD desktop | 17m24s | Passed |
| Release gate | 0m04s | Passed |
| Deploy | 0m31s | Passed |

Release elapsed: 36m36s → 23m06s (13m30s / 36.9% reduction). Summed job elapsed: 94m50s → 111m42s (16m52s / 17.8% increase). Builds: five → one. Critical path shifted from browser to mobile HUD. New mobile case timings: 6m06s small portrait, 6m51s bundle portrait, 8m41s landscape; desktop 16m46s. These measurements are from a single complete comparable pair; runner variability, actual billed minutes, remaining quota and branch protection settings are not established. No claim of actual cost savings or durable percentile improvement.

**Decision:** retain the verified pipeline provisionally; owner approved proceeding on the recommendation to close technical maintenance and continue the outdoor loop. Do not spend additional CI minutes on a dedicated benchmark rerun solely for this closeout. Record elapsed and summed job time on subsequent normal releases, review after at least three further complete comparable runs if available, and check GitHub billing/usage before approving more parallel capacity. If runner usage remains elevated or the quota becomes constrained, revisit the shard allocation (especially mobile HUD vs desktop) while preserving all cases and deployment gates. No paid capacity authorized. This is a practical closeout with a documented cost tradeoff, not proof that every efficiency target was achieved.

Evidence: [bundle](https://github.com/sonomaserena/astral-bloom/actions/runs/45776181397/artifacts/15096276809), [landscape](https://github.com/sonomaserena/astral-bloom/actions/runs/45776181397/artifacts/15097162792), [chart](https://github.com/sonomaserena/astral-bloom/actions/runs/45776181397/artifacts/15095469736), [map](https://github.com/sonomaserena/astral-bloom/actions/runs/45776181397/artifacts/15096208517), [HUD mobile](https://github.com/sonomaserena/astral-bloom/actions/runs/45776181397/artifacts/15097261800), [HUD desktop](https://github.com/sonomaserena/astral-bloom/actions/runs/45776181397/artifacts/15097106841). Screenshot capture confirmed by CI logs, not individually inspected in the closeout. Emulation and mocked invitation tests remain distinct from physical Safari and live shared-garden testing. Monitor disabled after terminal success.

## Resource-first decision — 2026-11-26

Owner explicitly prefers slower releases to additional runner-minute consumption and approved adopting this priority across projects. The earlier latency-first tradeoff is superseded. Canonical policy: [Foundry Verification & Release Efficiency v2](https://github.com/sonomaserena/software-foundry/blob/8102727c0f4fc5bf4c50e037527a28a3d1952d9a/docs/verification-release-efficiency.md). Preserve every test case, assertion, exact bundle and deployment gate; prefer shared setup, batching and non-metered checks.

The account-wide usage notice at 11:27 PST reported 1,807 of 2,000 included minutes used (193 remaining at notice; not a current balance), reset December 1, 2026. No spending or additional paid capacity authorized. Verify the current balance and zero-spend limit before any further metered release. Until reset and capacity confirmation, stage work on non-triggering branches; no dedicated benchmark or full-release run for this maintenance change.

Latest normal release: [orchard run 45879977984](https://github.com/sonomaserena/astral-bloom/actions/runs/45879977984), SHA `306f1db2d4f6eb53609ddf00f70d0e0b9e6d673d`, all ten jobs succeeded including deploy; elapsed 30m09s, summed job seconds 7063 (runner elapsed, not billed usage). Owner physical acceptance remains separate.

Candidate branch `maintenance/resource-first-verification`: consolidate seven test-runner jobs into three independent lanes (source browser both sizes plus landscape; bundle hill/orchard/chart/map/touch; HUD both original shards) with one checkout, Node/Playwright installation and server per lane. Keep the preflight single build, exact SHA/digest checks on bundle lanes, source-mode coverage, isolated test processes, screenshot artifacts, all-success aggregate gate, deployment workflow and live verification. Preserve separate case-specific step names and original case filters. A lane stops after a failed required step; the other independent lanes may finish, and missing/skipped cases prevent release. Allow 120-minute lane ceilings with headroom for accumulated serial work; this is not a target duration. No new dependencies, product changes or cache. Consolidation eliminates four repeated browser runner setups and two bundle downloads, but actual savings depend on runner variance and are unverified. In the orchard run, individual test-runner setup steps took roughly 22–51 seconds each, so eliminating four sets of setup alone is likely only a few minutes of savings; no claim that consolidation recovers the entire historic overhead. The larger savings opportunity is avoiding unnecessary complete releases (the latest consumed 117m43s summed runner time). Do not merge or dispatch until budget allows a normal complete verification. Compare with the current baseline, preserve logs and artifacts, and confirm exact live digest and non-skipped deploy. Rollback: discard the branch before merge, or restore the previous workflow through a new fully verified release after merge. No manual bypass.

### Project-specific release decision — November 26, 2026

Owner rejected a calendar-based hold for Original Character Voices and indicated willingness to pay for Actions minutes if necessary. This authorizes proceeding with one normal gated release of the combined voice and maintenance candidate without waiting for the reset; do not change billing settings or purchase capacity. Account-wide balance was inaccessible. Preserve every existing release check and assess actual usage on completion. This is a project-specific release decision, not a change to the Foundry-wide default policy.

### Current policy — owner correction, November 26, 2026

The owner explicitly withdrew the resource-conservation default entirely and clarified that sharing the Actions allowance was informational. The preceding resource-first restrictions are historical and no longer govern this project. Do not impose resource-related development delays, batching requirements or workflow restructuring unless explicitly requested. Retain all ordinary verification and deployment safeguards. The combined workflow and voices release [45891800737](https://github.com/sonomaserena/astral-bloom/actions/runs/45891800737) completed all six jobs, including actual deployment and exact live-byte and health verification; the owner accepted the voices. No workflow changes are made by this documentation closeout.
