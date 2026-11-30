# Where Stars Hatch — Preproduction & Fresh Foundation Plan

**Strategic development plan · November 30, 2026**

A practical roadmap for moving from a living research prototype to an independently conceived production game, informed by evidence, deliberate engineering and a clear creative vision.

**Current status (November 30, 2026): Phase 1 accepted and closed.** The [audit archive](../research/phase-1-audit/README.md) and [accepted closeout](../research/phase-1-audit/G-accepted-closeout.md) are the definitive retrospective record. Preserve the existing game. Next proposed action, when explicitly authorized: establish the separate production repository for Phase 2 research; engine and implementation choices remain open.

## Purpose

Where Stars Hatch is a mobile-first cozy life simulation about two birth moments, a unique companion and a handcrafted miniature universe. The goal of preproduction is to establish a foundation capable of delivering that experience with compelling gameplay, a distinctive Celestial Folkcraft aesthetic, maintainable systems and reliable device performance.

## Project roles

| Project | Role |
| --- | --- |
| Astral Bloom | Living research prototype; playable experiments, development history and retrospective evidence. |
| Where Stars Hatch | Future production project with its own design, architecture, terminology and milestones. |
| CharacterForge | Reusable character engineering knowledge, tools and assets, subject to suitability and rights review. |
| Software Foundry | Technical research, resource evaluation and reusable knowledge. |

**Status:** planning direction approved in discussion. This document records the plan; it does not establish a new repository, authorize spending, choose an engine, or automatically activate subsequent work.

*Repository copy of the November 30 Word document, originally adapted to Markdown; subsequently maintained as the current plan with owner-approved additions. The owner subsequently authorized recording the plan here for cross-chat continuity. The original document's statement that no repository or deployment changes were part of its delivery refers to the original Word export. This archival copy does not change game implementation or deployment.*

## 01 / Governing principle — Fresh Foundation Principle

The production project must feel like a new game being deliberately developed for the first time. Research informs its decisions; the research prototype’s history remains in its own environment.

### Knowledge transfer rules

- Write original, standalone production specifications organized around current player needs, creative intent and verified engineering decisions.
- Synthesize approved gameplay, characters, worldbuilding and art direction into a coherent new design corpus. Reevaluate each technical assumption, constraint and asset before adopting it.
- Keep retrospective findings, old milestone numbers, discarded experiments, historical approvals and obsolete implementation details in Astral Bloom or a separate research archive.
- Acknowledge Astral Bloom briefly as a research prototype in a project history or limited provenance register. Use source references when needed for verification, licensing, reproducibility or technical evidence.
- Never bulk-import the existing blueprint, backlog, agent instructions, source tree or decision history as the production project’s default foundation.

### Example of the intended writing standard

| Historical framing (research archive) | Standalone production specification |
| --- | --- |
| “Astral Bloom used toon shading; we are replacing that system.” | “The material architecture supports authored textures, procedural surfaces and specialized fabric shading, with scalable mobile rendering.” |
| “The old character pipeline had fused sleeves.” | “Garments are validated for clearance, deformation and intended motion before production acceptance.” |

### Transfer acceptance test

A developer unfamiliar with Astral Bloom must be able to understand the production specification, implement the relevant system and identify its acceptance criteria without reading the old project. Every imported component needs an explicit reason, provenance where applicable, compatibility evidence and appropriate approval.

The specific rendering and garment examples above illustrate documentation style; they do not establish a selected engine, shader or mandatory modeling technique.

## 02 / Delivery roadmap — Six phases of preproduction

Proceed through evidence and decisions. Research can overlap when useful; production construction follows sufficient feasibility evidence. Avoid creating infrastructure for its own sake.

| Phase | Work and deliverable | Decision / exit |
| --- | --- | --- |
| 1 · Retrospective | Full audit of Astral Bloom, related asset workflows, development environments and development experience. Evidence register, findings, successes, root-cause hypotheses and lessons. | Agree on the actual problems and priorities; separate measured facts from hypotheses. |
| 2 · Industry research | Investigate professional game production, cozy/mobile design, graphics, character art, testing, cloud development environments, tools and relevant production economics. | Produce actionable candidate methods and standards, with source and feasibility limits. |
| 3 · Technology feasibility | Compare existing/restructured Three.js, Godot, Unity and other justified alternatives using representative experiments, including development-environment feasibility. | Choose a foundation based on actual quality, usability, performance, costs and delivery evidence. |
| 4 · Production architecture | Create original system boundaries, data contracts, scene and asset workflows, development infrastructure, platform and release strategy. | Review coherent architecture and risks; keep scope lean and decisions traceable. |
| 5 · Production standards | Define art and asset benchmarks, engineering conventions, reproducible development environments, testing, privacy, accessibility, performance and approval processes. | Review actionable standards, flexible technical choices and practical acceptance criteria. |
| 6 · Foundational playable build | Deliver a small, integrated playable experience validating the chosen foundation and development workflow. | Assess actual gameplay, art, mobile performance and development workflow before committing to broader production. |

### Activation and sequencing

Phase 1 is accepted; subsequent phases are planned, not completed. The independent-review qualifications and research additions in the accepted closeout govern transfer from the audit. A separate production repository can be created once useful for the approved preproduction work; its initial contents should be freshly authored. A separate Cloudflare site is an option for a web implementation, while native distribution may require different infrastructure.

## 03 / Phase 1 assignment — Full retrospective & audit

Purpose: establish what works, what has not worked, why it may have happened, and what the production foundation must address. The audit is read-only unless the owner explicitly authorizes a documentation or implementation change.

### Evidence to inspect

- Astral Bloom: latest main, README, AGENTS.md, refinement blueprint, North Star Charter, approved visual specifications, resident bibles, concept references, workshop protocols and readiness reports.
- Actual source and tests: world.js, world HTML and supporting modules; chart calculations, save/share paths, server, build scripts, CI and deployment workflows. Trace dependencies and responsibilities rather than relying on file size alone.
- Development history: relevant commits, issues and branches, release runs, regressions, prior decisions, corrective experiments and verified owner playtests. Record which evidence is historical, current or unavailable.
- CharacterForge: master body, CF-08, hair and modular garment reports, asset formats, rig/weight/fit evidence, export and preview workflows. Software Foundry: applicable research and prior evaluations.
- Existing deferred plans: visual fidelity, character artistry, and funding/publishing readiness. Examine actual process costs, repeated work, tool constraints and manual intervention when documented.
- Development environments: inspect documented execution hosts, setup and dependency requirements, build/test tooling, CI and deployment boundaries, access available to ChatGPT/Claude/Codex, owner device constraints, and prior environment, preview or credential-related blockers. Separate missing evidence from confirmed limitations; do not inspect or disclose secret values.

### Audit method

Pin repository revisions and build identities; inventory what is live, approved but unbuilt, experimental, superseded or unknown. Examine representative workflows end to end. For each finding record the evidence, observed impact, reproducibility, severity, probable cause, alternative explanations and the next discriminating test. Distinguish actual defects from intentional prototype shortcuts and future risks. Capture successful practices with the same rigor as failures.

### Evidence handling

Use synthetic chart fixtures for screenshots and testing. Keep real player birth records, credentials and invitation tokens out of findings. Distinguish code inspection, automated browser results, software-rendered graphics and actual device testing. Do not invent measurements or attribute failures to a cause without evidence. No paid experiments, production mutations or deployment during the audit without separate approval.

## 04 / Phase 1 scope — Questions the audit must answer

| Domain | Investigation |
| --- | --- |
| Architecture & maintainability | Where are system responsibilities coupled? How difficult is changing a material, resident behavior or interaction without affecting unrelated features? Which interfaces are missing? |
| Rendering & environments | Inspect lighting, toon/outline paths, material overrides, authored textures, color handling, terrain, camera, culling and scaling. Determine which limits are demonstrated and which need experiments. |
| Character production | Evaluate primitive player meshes, authored/modular assets, hair and garments, surface maps, rigging, skin weights, attachments, clipping and motion. Trace concept-to-runtime quality loss. |
| Gameplay & experience | Map implemented vs planned loops, chart-linked meaning, onboarding, growth, discovery, resident activity, pacing and player attachment. Preserve successful interactions; identify usability and design gaps. |
| Data & services | Review chart accuracy, persistence, save migration, optional sharing, security, privacy, offline behavior and server coupling. Determine reusable contracts and risks. |
| Mobile & release | Review touch/HUD, load time, render budgets, device coverage, performance evidence, regression coverage and release integrity. Separate browser emulation from physical-device results. |
| Production process | Review recurring rework, unclear approvals, asset readiness, handoffs, dependency decisions, tool/compute costs, inconsistent execution environments, access and setup friction, documentation sprawl and strengths of existing practices. |
| Commercial readiness | Review target platforms, funding readiness, asset provenance, AI disclosure and release model. Identify issues for later research without changing the approved business model. |

Preliminary leads from the discussion: a concentrated world.js implementation, runtime material replacement, primitive player hair/clothes and CF-08’s texture-free export. These are leads to validate and contextualize, not a completed diagnosis or proof that the existing architecture must be abandoned.

## 05 / Audit output — From findings to production knowledge

### Phase 1 deliverables

- Evidence inventory: pinned revisions, relevant files, release and playtest records, current capabilities and missing evidence.
- Retrospective report: demonstrated successes, failures, bottlenecks, symptoms versus root causes, risk level and proposed follow-up tests.
- Decision and reuse matrix: retain, adapt, replace, research further or discard. Include reasons, dependencies, rights and validation needs for each candidate.
- Prioritized lessons and production requirements: convert evidence into practical outcomes; distinguish requirements from candidate solutions and optional methods.
- Phase 2 research brief: explicit unresolved questions, credible starting sources and candidate technologies or professional workflows to investigate.

### Finding record template

| Field | Required content |
| --- | --- |
| Finding ID / domain | Concise identifier, issue or strength, affected workflow. |
| Evidence | Exact revision, path, report, capture or test; observed / measured / reported / inferred / untested. |
| Impact & cause | Player or production impact, severity, demonstrated cause or hypotheses, counterevidence. |
| Lesson & next action | Production requirement or research question, proposed comparison, reuse decision and owner review where needed. |

### Completion criteria

Cover every audit domain; explain major tradeoffs and successful solutions; account for incomplete evidence; prioritize the issues by impact on gameplay, visual quality, delivery efficiency and player trust. The owner reviews the findings before advancing. Keep historical analysis in the research environment, then synthesize only relevant, validated knowledge into future production decisions.

A successful audit may conclude that some existing systems are excellent, others need reconstruction, and others require a different technology. Rebuilding is a possible outcome, not an assumed conclusion.

## 06 / Later phases — Research, architecture & standards

### Phase 2 · Professional industry research

Research production workflows for stylized cozy mobile games, art direction and visual benchmarks, modular characters, sculpted/card/strand/hybrid hair, garment fit and texture baking, interactive world systems, animation, lighting, audio and mobile optimization. Consult primary documentation, technical-art talks, postmortems, academic work, Research Architect and Software Foundry as appropriate. Check licensing, current versions, cost, platform fit and tool availability.

### Phase 3 · Feasibility comparisons

Compare existing and restructured web approaches against suitable native engines (including Godot and Unity where justified). Use the same small scene, appearance target, interactions and synthetic chart data. Evaluate visual fidelity, art and animation workflows, iteration effort, hardware/authoring requirements, AI-assisted development practicality, engine/export constraints, accessibility, mobile performance, distribution, ongoing costs and portability. Record negative results and unavailable test hardware. Choose the strongest practical foundation; engine migration is not presumed.

### Phase 4 · Architecture

Design standalone systems for gameplay, characters and wardrobe, world and resident behavior, chart calculations and personalization, interface/input/camera, audio, rendering/materials, persistence and optional networking. Establish clear data contracts, deterministic fixtures where useful, asset interchange and ownership of state. Prefer small cohesive modules and testable boundaries; introduce abstractions only when they solve a demonstrated need.

### Phase 5 · Standards

Define production art targets at normal play distance and close-up, asset fit and animation validation, material and import flexibility, device-specific performance budgets, accessible UI, save compatibility, data minimization, secure sharing, repeatable build/release and owner review. Keep existing approved gameplay principles, while allowing any technical method or prior restriction to be challenged by evidence. Review actual visual and playable output, not just implementation completion.

### Cross-phase workstream · Development environment & infrastructure

**Owner-approved planning addition.** Evaluate GitHub Codespaces as a preferred candidate for the new production repository's reproducible cloud development environment, alongside suitable local and remote alternatives. The goal is practical, consistent development and review from the owner's available devices, including an iPhone, and across authorized AI-assisted workflows. Codespaces is a candidate, not a mandatory dependency, and does not determine the engine or distribution strategy. Provision a production environment only after feasibility and architecture decisions establish its role and the owner authorizes any required spending or configuration.

| Phase | Development environment objective and evidence |
| --- | --- |
| 1 · Retrospective | Identify existing environment limitations, dependency/setup drift, inaccessible tools, device constraints, handoff problems, preview/deployment friction and successful workflows. Record evidence and unresolved questions in the retrospective. |
| 2 · Industry research | Research GitHub Codespaces, Dev Containers, local development, remote graphical/GPU workstations, managed build runners and other viable alternatives. Refresh official pricing, included usage, machine availability, idle timeout, storage retention, access/security and engine/tool requirements. |
| 3 · Technology feasibility | Compare a small representative build/test/preview workflow in suitable environments for each shortlisted engine. Measure setup and iteration time, reliability, editor/terminal usability, dependencies, storage/compute cost, asset workflow, preview access and actual AI-agent execution capabilities. Use graphical/GPU or macOS build options where necessary. Record missing hardware and untested capabilities. |
| 4 · Production architecture | Define the selected development topology, responsibility boundaries and access model: GitHub for versioned code/assets/docs, reproducible development workspaces, GitHub Actions or another justified CI/build service, and separate approved distribution infrastructure (Cloudflare for web if selected; appropriate native build/signing and distribution for mobile apps). Avoid making the live site or personal workspace the source of truth. |
| 5 · Production standards | Establish a lean, version-controlled development environment configuration (for Codespaces, a suitable .devcontainer/devcontainer.json and pinned compatible tooling), documented setup, dependency/cache strategy, commands for build/test/preview, secret/access controls, storage/asset policy, cost controls and fallback instructions. Require repeatable setup from a clean workspace and verified handoff across authorized hosts. |
| 6 · Foundational playable build | Use the selected environment(s) for the representative experience. Demonstrate a fresh checkout, setup, asset import, tests, build and controlled preview; exercise the actual development and review workflow from supported devices. Distinguish cloud/browser checks from physical mobile performance and native-device acceptance. |

**Practical limitations and decision criteria.** A Codespace is a persistent cloud workspace with a terminal and browser-based editor/port forwarding; it is not automatically a suitable interactive 3D workstation, GPU renderer or native iOS build host. Assess graphical DCC/editor and GPU needs separately; native iOS signing/builds ordinarily require an appropriate macOS/Xcode environment. A connected GitHub repository does not grant ChatGPT, Claude or Codex execution access to a Codespace: verify the actual authorized interface for each assistant, credential handling and least-privilege access. Test whether the owner can comfortably start, stop, inspect and preview work from an iPhone. Use private forwarded ports and sanitized test data by default; do not expose credentials, real player data, invite tokens or production services. Keep durable work in commits rather than relying on a running workspace; verify storage/retention and recovery behavior. Review current included usage and compute/storage billing before provisioning, set appropriate idle/cost limits where available, and obtain approval before incurring charges. A Codespace is for development, not permanent production hosting.

**Research starting points (refresh at activation):** [GitHub Codespaces documentation](https://docs.github.com/en/codespaces), [development container specification](https://containers.dev/), [GitHub Actions documentation](https://docs.github.com/en/actions), [Apple Xcode](https://developer.apple.com/xcode/), official engine editor/export requirements, and current Cloudflare deployment documentation if a web architecture is selected. These are research leads; no environment has been provisioned or compatibility benchmark run by recording this entry. Prefer the simplest practical configuration supported by evidence and keep alternatives available if Codespaces cannot meet the selected workflow.

### Decisions that remain open

Engine, renderer, programming language, native/web distribution, asset authoring methods, shader design, reuse strategy, development environment and hosting providers, budget and schedule remain to be determined. No numeric performance threshold, tool purchase or staffing commitment is approved by this plan.

## 07 / First build & continuity — Validate before expanding

### Phase 6 · Foundational playable experience

Construct one coherent, bounded experience: one expressive character, one hatchling, one miniature environment, one meaningful interaction and one functioning chart-driven personalization mechanic. Select the exact scenario during feasibility and architecture review. Include practical navigation, representative materials and lighting, and enough persistence to exercise the chosen foundation where relevant.

Acceptance should establish that the experience is inviting and understandable, that the visual target is attainable, that the workflow supports efficient development, and that actual target devices can run the experience reliably. Measure against the agreed baseline and budget; distinguish owner acceptance from automated verification. If a candidate fails, adjust or revisit the foundation while preserving the research prototype.

### Project boundaries and safeguards

- Keep Astral Bloom intact and playable. Changes there remain separate research or existing approved development work; never silently treat it as the production repository.
- Keep data stores, deployments and access controls isolated where appropriate. Do not share player data, secrets or production traffic by default. A future deployment requires its own approval and validation.
- Maintain the independent and funded development pathways; the deferred funding plan remains available. Avoid delaying useful gameplay solely to meet an assumed pitch-quality requirement.
- Use concise decision records and evidence registers. Keep production documentation current and standalone. Require meaningful gates for risk, rights, release and player experience; do not turn experimental methods into permanent constraints.

### Next session: Phase 2 handoff

> Read the accepted Phase 1 closeout and Phase 2 research brief in the Astral Bloom research archive. Establish a fresh, standalone production research agenda when explicitly authorized. Investigate professional game-production methods, comparable games and modern technologies before selecting a foundation. Treat the original audit as research evidence, not a production specification. Preserve Astral Bloom and keep its history here. Do not select an engine, provision paid infrastructure, or begin game implementation without the subsequent feasibility and approval steps.

Planning basis: the owner’s approved discussion of a separate research prototype, fresh production identity, retrospective-first approach, and six-phase preproduction sequence. This document organizes that discussion into an actionable plan and adds proposed audit records and review criteria for clarity.
