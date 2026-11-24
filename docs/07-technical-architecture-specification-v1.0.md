# Astral Bloom — Technical Architecture Specification

**Version:** 1.0 | **Date:** November 24, 2026

**Status:** Approved engineering contract; implementation and validation pending. **Authority:** Documents 01–06, v1.0. Canonical calculations, visual identity, asset IDs and UX remain unchanged.

*Every connection has a world of its own.*

## 01. Architecture decision and release boundaries

Build a local-first, mobile-first progressive web application (PWA) using TypeScript, React and Vite. Host static build artifacts on Cloudflare Workers Static Assets. Separate pure domain logic from UI, browser APIs and deployment infrastructure. The initial product needs no runtime astrology API, database service, user accounts, paid AI calls or payment system. All calculations, birthplace search, export and optional personal storage run on the device. This is a design target, not an implemented guarantee; hosting necessarily receives ordinary resource request metadata. No remote requests may encode birth information, search strings, chart results, aliases or identifiers.

| Stage | Scope and exit condition |
|---|---|
| A — Art slice | Authored Crimson Labyrinth, 15 groups, four districts, scripted Aster, local sanitized share export. Persistent Example garden label. |
| B — Engineering slice | Real normalized inputs, validated chart and synastry engine, manifests, evidence, neutral/text art fallback. No public personalization until validation. |
| C — Integration / public MVP | All eight districts, 12 archetypes, adequate original art coverage, 3 modes, one opt-in local save, free export. Pass release gates. |
| D — Commercial extensions | Accounts, multiple saves, D1, transits, AI guide, Stripe only with separate approved specs and cost controls. |

A and B can proceed independently. Never display the fixed example as someone's actual calculated garden. Do not generate the remaining 106 estimated asset groups automatically: measure coverage and revise the inventory after the slice. Avoid game engines, 3D scenes, real-time image generation, SSR frameworks and a fleet of microservices until a demonstrated requirement justifies them. A service worker for offline use is distinct from a Cloudflare Worker for hosting.

## 02. Technology stack and source organization

| Layer | Selected approach / candidate |
|---|---|
| UI | React, TypeScript strict mode, Vite, React Router; CSS tokens and semantic HTML. |
| Computation | Pure TypeScript domain modules, Astronomy Engine adapter; browser Web Worker. |
| Runtime contracts | Zod or equivalent runtime schema validation; static types plus JSON fixture validation. |
| Time & place | GeoNames derived local dataset; pinned IANA tzdb via transition tables derived from full Moment Timezone data. |
| Rendering | Responsive WebP/PNG layers, SVG for emblems and paths, HTML buttons for interactive markers. |
| Persistence | IndexedDB; transient React state; no localStorage for birth data. |
| Export | Dedicated Canvas 2D renderer; PNG Blob; native share when available. |
| Tooling | Node LTS, npm lockfile, ESLint, Vitest, Playwright, axe-core; CI on GitHub. |
| Infrastructure | Cloudflare Workers Static Assets, project-local cf CLI; D1 and R2 only when justified later. |

Exact package, Node, compiler, ephemeris, tzdb and CLI versions are selected and pinned after a compatibility spike. Commit package-lock.json and use npm ci; do not use floating CDN imports, remotely loaded fonts or unreviewed package updates. Maintain third-party notices and attribution. No account or deployment is created by this document. Recommend a private GitHub repository named astral-bloom, subject to availability and owner authorization; keep existing unrelated repositories untouched. Use one repository with clear module boundaries.

```text
astral-bloom/
  README.md, LICENSE-or-rights-notice, THIRD_PARTY_NOTICES.md
  docs/                       # 00–07 canonical Markdown + decisions
  assets/                     # approved registry masters, metadata
    landscapes/, districts/, herbarium/, architecture/
    keeper/, overlays/, emblems/, interface/, sharing/
  public/                     # generated web assets, icons, public data
  src/
    app/                      # routes, state, error boundaries
    ui/                       # accessible reusable UI and design tokens
    domain/                   # chart, synastry, symbolic rules, manifest
    adapters/                 # ephemeris, zones, storage, browser APIs
    workers/                  # browser computation and search
    renderer/                 # map composition, asset resolver
    content/                  # interpretations, Aster, canonical mappings
    export/                   # sanitized share-card pipeline
  data/                       # versioned source manifests / fixtures
  scripts/                    # data and art builds, integrity audits
  tests/                      # unit, reference, visual and browser tests
  .github/workflows/           # verification and approved release
```

The source masters and derivation scripts are distinct from deployable files. Never ship prompts, internal reference sheets, owner-only metadata, source ZIPs or personal data. Use versioned asset paths such as `/art/v1/AB-MAP-CL-001-r01-960.webp`; only approved revisions enter the generated public catalog. Store oversized masters separately or use approved Git LFS after verifying quotas; avoid accidental inclusion in the build. Use the Cloudflare cf CLI for the new project per current documentation; it is a beta product, so confirm deploy and rollback workflows before relying on it. No Wrangler configuration is proposed for this new project.

## 03. Data flow, contracts and calculation integrity

Data flow: local input > normalized birth intervals > ephemeris adapter > natal charts > 100 cross-chart pairs > certainty and prominence > district routing and archetype classifier > GardenManifest > art resolution and curated narrative. Document 04 is the sole authority for orbs, weights, predicates, bounds and certainty; do not reproduce alternative versions in UI code. Renderers may never compute new astrological facts. Use typed success/error unions, stable error codes and schema validation at every persistence or worker boundary.

| Contract | Minimum shape and responsibility |
|---|---|
| BirthDraft | date, precision, local time/window, place ID or manual zone, offset choice, optional alias. Session only by default. |
| NormalizedBirth | UTC interval set, tzdb version, zone, precision, display mapping; validated before ephemeris call. |
| NatalChart | body IDs, circular longitude intervals, confirmed signs/elements, error bounds, ephemeris version. |
| SynastryEvidence | Stable aspect ID, directed body refs, angle, error range, certainty, prominence, district. |
| GardenManifest | Full version tuple per 04, chart refs, aspects, elements, archetype, district features, interpretation keys, atmosphere, private seed. |
| ArtCatalog | Approved asset ID/revision, derivative paths, scope, compatible feature keys, anchors, bounds, z-order, alt text, hash. Public; no user data. |
| SavedGarden | Single local slot with normalized/raw record as necessary, manifest, aliases, discovery state, storage schema and timestamps. |
| ShareModel | Allowlisted archetype, approved image/neutral background, one supported theme or optional aspect, brand, example flag; aliases only by explicit opt-in. |

Worker protocol: `calculate(requestId, birthA, birthB, profile)` returns stage messages, typed result or typed error. Every request has a monotonically increasing local ID; ignore responses from cancelled or superseded jobs. Cancel terminates the computation worker when needed and restarts it cleanly. Never publish intermediate calculations as a final result. Keep CPU-intensive interval checks away from the UI thread; progressive status labels reflect actual stages. If Web Workers fail, offer retry and a clearly labeled example rather than silently switching to inaccurate calculations. Use deterministic canonical serialization, SHA-256 and specified PRNG from 04; include profile and versions. Keep display order independent from the seed, and never transmit the seed. Freeze saved manifests and approved asset revisions; new rules produce a preview migration with explicit user consent. Preserve readable old evidence if a historic revision is unavailable.

Astronomy Engine offers a browser-compatible MIT-licensed implementation. Use the geocentric adapter path specified in 04, including Moon comparison, never heliocentric EclipticLongitude for a geocentric chart. Independent reference candidate: JPL Horizons geocentric observer ecliptic longitude (quantity 31), with timescale, aberration and true-of-date conventions checked explicitly. Archive synthetic UTC fixture queries and reference responses, source dates, units and tolerance policy; never query external ephemerides with customer data. Proposed target for point-longitude circular deviation: at most 0.02 degrees across a representative validation set; this empirical gate is not a certified maximum error bound. Derive and justify conservative per-body speed and position-error bounds before confirming interval-dependent aspects. If no defensible bound exists, report possible/unavailable, including near sign and orb edges; never treat a passing sample as proof. Test all 15 approved synthetic fixtures plus a deterministic cross-browser corpus covering decades, retrogrades, wraparound, extreme dates, repeated/skipped times and all archetypes. Report measured worst errors before enabling public results.

## 04. Birthplace and civil-time data

Prepare a versioned GeoNames city/region dataset at build time under its attribution license, with place ID, names/aliases, country, administrative region and IANA zone. Filter to appropriate populated-place coverage and document omitted places; use a compressed global search index or prefetch a complete country dataset by explicit neutral selection before entering queries. Prefer a compact global index downloaded identically for every user so even country choice is not exposed by resource requests. If data size exceeds budget, redesign the packaging with a disclosed tradeoff, not a hidden remote autocomplete. Search locally by normalized Unicode, diacritics and alternate names; confirm duplicates with region and zone. Do not call geolocation APIs or request street addresses. Allow a manual validated IANA zone if no city is available, with an accuracy caveat. Modern place-zone mappings may not represent every historical boundary; verify selected zone history and show uncertainty rather than guessing.

Pin the full Moment Timezone data (or independently audited equivalent) and record its IANA release and supported date span. Generate UTC transitions into a small deterministic adapter; avoid relying on device Intl or Date parsing as the sole source of historical offsets. Use UTC instants and integer milliseconds internally, derive all wall-time candidates from actual transition segments, and intersect requested local windows with valid segments. Repeated hours need a chosen offset for exact times; approximate ranges include both unless specified. Skipped dates/time errors block generation. Preserve approved 1970-to-current-local-date support; no automatic noon, offset guessing or future extrapolation beyond verified dataset coverage. Test 23/25-hour days, half-hour DST, quarter-hour offsets, skipped civil dates and timezone aliases. Dataset upgrades require version bumps and fixture regression; never silently migrate stored gardens. Keep raw source downloads out of browser bundles; build and audit attribution and provenance files.

## 05. Garden renderer and asset integration

Use a declarative scene graph rather than an image generated for each chart. The public catalog maps feature families to explicitly supported imagery and records the asset's demo/dynamic scope. A render plan is derived from a manifest and compatible catalog: foundation, anchored overlays, district/landmark layers, atmosphere (baseline only), then semantic HTML hotspots. Use a common normalized coordinate space [0,1] from the top-left, consistent aspect-ratio fitting, z-order and optional occlusion masks. Marker locations transform with the rendered image bounds including letterboxing; avoid position offsets based on the viewport. Reserve real buttons with accessible names and 44 CSS px minimum targets; when markers collide, cluster accessibly or use list navigation. Focus, Back behavior and evidence work with no canvas pointer interaction.

Fixed art slice: use approved composed AB-MAP-CL-001 and four linked district images with authored synthetic evidence; demonstrate real modular placement separately by overlaying AB-ARC-RWF-001 on AB-FND-WF-001 using measured anchors and matching camera. No additional finished asset groups are required for this proof. The flat map is not a general-purpose procedural renderer. District art and specimens retain 06 IDs; all four example scenes must agree with the north-up master geography. Do not invent anchor coordinates before acceptance. Personal slice: resolve only compatible asset variants. When missing, present neutral scenery or a text fallback with actual feature evidence. Full MVP requires a coverage matrix across elements, archetypes, districts and aspect interactions; visually identify neutral states and ensure no unsupported baked scene implies a particular aspect. Expand art only after measuring the matrix. Permanent scene remains immutable between visits; future transit overlays separate.

Asset build: verify registry metadata, status, rights, checksums, master dimensions, sRGB and alpha. Derive responsive WebP sizes 480/960/1440 where appropriate and maintain PNG for export/fallback. Inspect alpha edges against light and dark surfaces, avoid generated text, retain original sources. Reject missing or unapproved IDs. Add alt text and evidence/decorative tags to catalog. Use srcset/sizes, intrinsic dimensions, lazy load and preload only the reveal art when needed. Enforce actual image file budgets from 03/05/06: map <500 KB, scene <350 KB, small alpha <150 KB, initial reveal art <1.5 MB. Do not download all scenes before opening the garden. All twelve archetypes are model IDs, not a promise of completed paintings.

## 06. Application state, storage, offline and export

Implement approved routes from 05, using an explicit example context separate from personal context. Proposed nested `/example/district/:id`, `/example/herbarium` and `/example/share` paths resolve the stable demo independently. The personal `/garden` family requires active or saved context. No private IDs in paths, query or fragment. Use React state/reducers for onboarding, request lifecycle and in-session garden; route history state contains only navigation UI, not birth records. Preserve form values on Back and cancellation, but disclose that hard refresh may lose unsaved work. Direct private routes without local context return to invitation with an explanation. Settings and error boundaries provide explicit recovery.

IndexedDB database `astral-bloom`, schema version 1, with one `gardens` record keyed `primary` and separate `preferences` store. Only persist a garden on explicit save after the device-storage disclosure. Write birth records, manifest and discovery state in one atomic transaction; replacing requires confirmation and preserves previous data if the transaction fails. Verify transaction completion before claiming success. Handle quota, blocked upgrades, private browsing, unavailable storage and cross-tab stale state; show unsaved status and allow export without storage. Deletion clears persisted record and matching active memory, cached previews and object URLs; broadcast invalidation to open tabs, recheck on focus, and prevent Back restoration of deleted data. Clear all additionally resets preferences and pending drafts. No account, backup or sync in MVP. Storage is not encrypted against device users and may be evicted by browsers. Deletion cannot retract exported or shared files. Private data never enters the service worker Cache API.

PWA: HTTPS, manifest, install icons and verified service worker. Art slice may ship as a normal responsive web site first; add installation/offline support only after browser tests. Cache versioned public shell, art, data and content; no private responses, route snapshots, canvas exports or user records. Use network-first navigation with public shell fallback and cache-first hashed assets, cap cache size, preserve a consistent release until update is accepted, clean obsolete caches after activation and recover from partial downloads. Offline feature claims require test of all necessary packages and datasets already cached. Provide textual evidence and retry on missing art. No push notifications, background sync or forced update interrupting onboarding.

Export: render a separate allowlisted ShareModel into 1080 × 1920 Canvas using approved same-origin images, bundled licensed fonts, measured line wrapping and safe region from 03. No DOM screenshot of private views. Check images decoded and fonts ready, handle tainted canvas and memory pressure, use toBlob PNG and strip/verify ancillary metadata. Preview exactly the sanitized model, label examples and exclude dates, times, places, hashes, IDs, aliases by default. Optional alias only with explicit preview and confirmation as required by 05. Precompute Blob before share button; on real click feature-detect `navigator.canShare({files})` and invoke native share on the main thread where supported. Fall back to explicit PNG download; revoke object URLs. Cancellation is not export success. Test iOS Safari, Android Chrome and desktop; verify social crops, output dimensions, content privacy and readable text. Never upload or auto-post.

## 07. Hosting, security, deployment and costs

Cloudflare Workers Static Assets serves versioned static files and SPA navigation fallback. No Worker runtime route required for core MVP; verify unknown file requests return appropriate errors rather than serving HTML as JS. Use project-local cf CLI and current documented SPA settings. Separate preview and production origins to isolate IndexedDB; preview builds carry visible nonproduction labels. Use private GitHub source, branch-based changes and explicit owner-approved release. CI: install from lock, lint, typecheck, unit and integration tests, validate catalog and licenses, build, inspect bundle and secrets, run browser/visual regression, publish immutable artifacts and verify preview. Production deploy only after acceptance; record commit, build hash, rules/asset/tzdb versions, release ID and known limitations. Retain prior compatible release; rehearse rollback. App rollback does not roll back local schema or user data, so use backward-readable storage migrations or block downgrade safely. No environment secrets in public bundles. Use least-privilege deployment credentials stored in CI secrets; do not connect accounts or buy a domain without authorization.

Security: strict same-origin content policy (self-host scripts, workers, fonts, images; allow only necessary blob/data use for previews); no eval or inline unsanitized HTML, escape aliases and any content, validate all inputs including saved data. Set CSP, Referrer-Policy no-referrer, nosniff, frame-ancestors none, and restrictive Permissions-Policy; verify actual production responses. No third-party tracking, session replay, remote fonts, personal telemetry, query logging or birth information in error messages. Static delivery still exposes ordinary HTTP metadata such as IP and user agent to the host; do not promise anonymity. Load the same public asset packages independent of personal chart outcome where feasible (shared atlases or common batches); for individualized lazy loads, paths can reveal which assets were requested, so avoid sensitive aspect/archetype-specific paths where correlated with individuals and audit this side channel before launch. No personal analytics until approved opt-in design. Content review checks every authored template for symbolic language, uncertainty, mode suitability and no claims of destiny or secret feelings.

| Cost item | Initial target / constraint |
|---|---|
| GitHub private repository | Free-tier target; confirm build minutes, storage and LFS limits. |
| Cloudflare static delivery | $0 target; current docs distinguish free static requests from metered runtime requests. |
| Astronomy, data, local computation | $0 per garden in service fees; licensing and data QA still required. |
| Database, AI, payments | Not provisioned; $0 runtime spending on these services. |
| Domain, art production, labor | Excluded; optional domain purchase and creator time are not free. |

The goal is $0/month incremental hosting spend while within applicable limits; this is not a guarantee of account costs or unlimited project capacity. Current static asset limits include 20,000 files on Free and 25 MiB per file; verify before deploy. If adding a Worker, database or AI, produce a separate capacity and cost model, quotas, request caps and spending stop condition; no automatic paid upgrade. For future premium: account/auth and D1 private records behind authenticated API; R2 only if cloud asset/storage requirements justify it; Stripe-hosted checkout and verified idempotent webhooks; server-only AI keys, metered quotas, structured evidence, opt-in data transfer and safety rules. Never send complete birth records to an AI provider by default. These are extension seams, not present features.

## 08. Quality gates and build sequence

| Gate | Required evidence before passing |
|---|---|
| T0 — Bootstrap | Private repo and pinned versions, clean build, documented scripts, no secrets; owner approves any deployment. |
| T1 — Art slice | 15 groups approved per 06; example labels, four districts, coherent overlay, safe export, no birth inputs required. |
| T2 — Calculation spike | Independent reference fixtures, tolerances and conservative interval bounds documented; all 04 fixtures pass. |
| T3 — Personal integration | Identical seed/manifest under swap/alias changes; certainty correct; all eight districts and 12 classifier outcomes testable; fallback honest. |
| T4 — Storage & privacy | Save only by opt-in, replace atomic, delete and clear across tabs, no private URLs/network/logs, sanitized export. |
| T5 — Experience | Keyboard, VoiceOver, TalkBack, reduced motion, 320/390/768/1440 widths, 200% zoom, map/list parity and error recovery. |
| T6 — Performance & launch | Cold/warm measured landing <=3s, reveal <=5s target on representative midrange mobile/4G; image budgets, coverage matrix, beta feedback, rollback rehearsal. |

Additional provisional budgets: initial compressed JS + CSS <=250 KB excluding on-demand calculation and data modules; profile the lazy engine and place index separately, report sizes and CPU/memory usage. Use representative Android and iOS physical devices; Playwright WebKit is useful but not a substitute for iOS Safari. Measure median and p95 reveal latency, no simulated percentages. Test request cancellation, worker timeout, stale response, unsupported art, offline cold start, quota failure, interrupted update, cross-tab deletion, corrupt manifest, repeated DST hour and sanitized PNG. Unit tests cover pure rules; integration tests exercise real adapters; browser tests verify interaction and network allowlist; visual snapshots catch composition drift; accessibility automation plus human checks. Run the 05 small consented usability study; report denominators and avoid claiming market validation. Do not launch public personalization if validation, privacy, rights or art coverage gates fail.

Current checkpoint: 07 v1.0 is approved. G1 of 06 has begun with Aster’s candidate reference sheet; owner review and the water–fire camera/style proof remain pending. In parallel or afterward, bootstrap the repository and build the independent engineering spike only when authorized. The 15 groups stay frozen until integration. Commercial/launch strategy, master roadmap and canon registry remain planned documents, not prerequisites for generating initial reference art.

## 09. Technical sources and open decisions

Documentation reviewed November 24, 2026. Links below support capability and licensing claims, not evidence of a tested implementation.

- Cloudflare Static Assets billing and limits: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- Cloudflare SPA routing: https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/
- Cloudflare CLI: https://developers.cloudflare.com/cf/agents/
- Astronomy Engine source, MIT license and JS documentation: https://github.com/cosinekitty/astronomy and https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md
- JPL Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- GeoNames download/attribution: https://www.geonames.org/export
- Moment Timezone data: https://momentjs.com/timezone/docs/
- Browser storage and eviction: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- Native share support: https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API

**Decision record:** React/Vite, TypeScript, browser computation workers, IndexedDB, local place data, full pinned civil-time data, static asset hosting, SVG/HTML map, Canvas export, private repository proposal, test strategy, numeric performance/accuracy targets and future service boundaries are approved architecture decisions as of November 24, 2026. The approved rules, art IDs, 15-group scope and UX remain intact. Exact versions, reference precision and conservative bounds, dataset coverage, asset compatibility, privacy side channels, costs and browser behavior are unresolved validation tasks. No code, repository, artwork, purchase, service configuration or deployment is included. Owner approval was recorded in conversation on November 24, 2026. Approval authorizes this architecture baseline; it does not certify it as implemented.
