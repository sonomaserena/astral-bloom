# Astral Bloom — User Experience & Interface Specification

**Version:** 1.0 | **Date:** November 24, 2026

**Status:** Approved experience design contract. **Authority:** 01 Product Development Blueprint v1.0; 02 Garden Bible v1.0; 03 Visual Development Bible v1.0; 04 Astrological Engine Specification v1.0.

*Every connection has a world of its own.*

## 01. Experience principles and release scope

Astral Bloom translates two birth charts into a persistent, inspectable symbolic landscape. The emotional sequence is intrigue, wonder, anticipation, recognition, discovery and attachment. The map is the primary exploration surface; concise explanations are always available without requiring map interaction. Beauty, clarity, traceability and voluntary engagement are core functions. Astrology is presented as a symbolic practice, not evidence of another person's feelings or a forecast of relationship outcomes.

Design for three common intentions: the curious visitor arriving from a shared card, the astrology enthusiast seeking specific aspect detail, and the returning explorer revisiting a saved garden. All can use the same core interface. Use gender-neutral labels and relationship modes; no assumption of heterosexuality, monogamy or mutual romantic interest. Keep the visitor's curiosity distinct from the existence of a real reciprocal relationship.

| Release | Experience contract |
|---|---|
| Art vertical slice | Clearly labeled authored Crimson Labyrinth example, four districts, four specimens, Aster scripted notes, share preview. No birth input required; no personal calculation claims. |
| Engineering vertical slice | Real normalized birth data, validated positions and aspects, manifest and evidence; neutral/text fallback where assets are missing. May be private until validation. |
| Public MVP | Real personalized gardens, all eight districts, archetype reveal, curated explanations, one opt-in locally saved garden, free export. No login or payments. Art coverage and engine accuracy must pass gates. |
| Later | Multiple saves, premium features, live Garden Weather, AI Keeper chat, comparison cards, accounts and cloud sync. Do not display inactive controls as if they work. |

The two slices may be implemented separately. Demonstration users never see a false personalized result. If a computed feature lacks matching art, render a neutral scene and state that its illustration is unavailable; do not substitute unrelated aspect art. The 15-asset prototype inventory is unchanged. Public MVP coverage must be expanded after the slice.

## 02. Journey and information architecture

The primary flow is Discovery > Invitation > Planting the Seeds > Great Bloom > Wandering > Keepsake. A share recipient lands on the same public invitation with a sample entry; no personal birth record is transferred. The journey is resumable in the active session without login. The user may leave at any stage. Back navigation restores the preceding step and inputs; a hard refresh before save may lose the session and must not be represented as persistent.

| Route (proposed) | Screen and purpose |
|---|---|
| / | INV-01: invitation, one primary CTA, example garden, privacy and symbolic-use links. |
| /create | SEED-01–04: mode, person A, person B, review. Local draft state; no birth data in URL. |
| /example | GDN-01 demo route: stable authored example, persistent Example garden label. |
| /garden | GDN-01 personal reveal/map; private local context only, no shareable chart identifier. |
| /garden/district/:id | DST-01: scene, feature, concise explanation, evidence; allow list navigation. |
| /garden/herbarium | HER-01: available specimens and provenance. |
| /garden/share | SHR-01: preview, privacy controls, export. |
| /conservatory | CON-01: one saved garden, revisit, rename, replace, delete. |
| /privacy | SET-01: storage explanation, clear data and preferences. |

Route names are implementation proposals. A direct private route without an active or saved manifest redirects to the invitation with a clear message. Browser Back from a district returns to the same map position and focus. Never place dates, names, seeds or chart hashes in path, query, fragment or referrer. An accessible list view mirrors every active map hotspot. In the slice, only the four illustrated districts appear as explorable destinations.

## 03. The Invitation and Planting the Seeds

INV-01 uses cinematic gate imagery, the headline “What grows between you?”, a short description, primary button “Discover your garden”, secondary “Explore an example garden”, and visible privacy/symbolic-use links. No autoplay, account wall, artificial urgency or paid teaser. A shared example link remains usable on mobile and desktop. If the image fails, title and CTAs remain available.

Use four short steps. Step labels are explicit, with progress text (e.g., Step 2 of 4). The user can return to previous steps without losing entries. No request for email, gender, relationship status beyond selected mode, or exact street address. Local aliases are optional. Default person labels are You and Other person, with an editable display mapping; “Person A/B” is available for third-party comparisons.

| Screen | Inputs and primary action |
|---|---|
| SEED-01 — Connection | Romantic, friendship, family; optional neutral alias labels. Default no selection; choose mode then Continue. Breakup reflection and solo natal mode deferred. |
| SEED-02 — First birth record | Date, city/region/country and resolved zone, time precision, exact time or explicit window where applicable. Continue after validation. |
| SEED-03 — Second birth record | Same fields, independent uncertainty. Explain permission and privacy; no unnecessary personal data. Continue. |
| SEED-04 — Review | Show both dates, city/zone, reported time or window, UTC instant or interval and offset details. Edit links; “Reveal our garden”. |

Time precision choices: I know the time; I know approximately; I don't know. Unknown time hides time entry and uses the entire local date under 04. Approximate requires an explicit window, including start/end dates if crossing midnight. Do not assign noon or guess. City search results show region/country and zone; confirm the choice, including duplicate city names. Offline lookup preferred; disclose external lookup before sending a city query. Never use current device location as birthplace. Allow manual validated IANA zone selection with clear historical accuracy limits when a city cannot be found.

Validation is inline on blur or Continue, with a linked error summary and focus on the first invalid field. Preserve values. Use calendar/date text entry with accessible month/day/year labels; do not force decades of calendar scrolling. Accepted range begins 1970 per 04 and ends at current local date; an older date shows a specific unsupported message rather than an inaccurate garden. Invalid date, future date, skipped civil day, unresolved zone and invalid DST wall time block calculation. Repeated hour requires an offset choice. If no calculation can establish certainty, allow confirmed-only result where supported and explain omissions.

Microcopy: “No birth time? You can still explore. Some placements, especially the Moon, may remain uncertain.” “Use birth information you have permission to use. Your entries stay on this device in the initial product; any external city lookup will be disclosed.” Avoid claiming offline availability until verified. The review screen shows “Astrology offers symbolic themes for reflection. Your garden cannot determine how another person feels or what will happen.”

## 04. The Great Bloom — reveal and map

GDN-00 calculation state shows honest stage labels: Checking birth details, Calculating placements, Preparing your garden. Show real progress only where measurable; do not simulate timed percentages. Provide Cancel (return to review, preserving inputs), retry on recoverable failure, and error code without private data. Never keep a stale prior result visible as a new result. No compulsory countdown. If computation is fast, transition directly; allow skip/reduced motion at all times. The optional reveal animation is a short fade/bloom (proposed maximum 1.2 seconds), never an artificial waiting period.

GDN-01 order: brand and example/uncertainty indicator where applicable; archetype title; short introduction; map illustration; two or three supported theme chips; primary Explore garden action; secondary Share and Save actions. The same screen transitions to map exploration, avoiding a redundant page. Aster's scripted welcome is dismissible and never blocks the view. A first-visit tip explains tapping named landmarks and opens the district list. Do not require tutorials or audio. Every theme chip opens its evidence, not a compatibility score. Secondary themes are shown only when eligible under 04.

The Cartographer's View uses normalized asset anchors, visible text labels, a selected marker and optional fit/reset. At 390 px, portrait map spans available width; below it list accessible district buttons. Zoom is optional and must have buttons plus reset if implemented. No drag-only navigation. At desktop widths (proposed 1024 px and above), use map plus contextual side panel; narrow screens use full-width district pages or a nonmodal expandable region with normal scrolling. Preserve selection and focus on resize, Back and closing details. Do not overlay vital controls on busy artwork without an opaque contrast surface.

| Map district | Symbolic subject and slice status |
|---|---|
| Heart Orchard | Affection; active in example |
| Wild Grove | Magnetism; active in example |
| Moon Pool | Emotional depth; active in example |
| Thorn Maze | Friction; active in example |
| Lantern Path | Communication; public MVP |
| Hidden Gate | Boundaries; public MVP |
| Forgotten Ruins | Transformation; public MVP |
| Horizon Terrace | Growth; public MVP |

The sample is the approved four-district Crimson Labyrinth, with NW Heart Orchard, NE Wild Grove, SW Moon Pool, SE Thorn Maze. Use the geography from 03; central junction is neutral navigation. A permanent Example garden label and explanation identify the illustrative four-aspect manifest from 04. Do not display a sample birth date or pretend the authored aspects are a complete chart. Neutral districts in the public MVP remain explorable; lack of confirmed aspect is not lack of love or another trait.

## 05. Wandering, Aster and the Herbarium

DST-01 district screen (Wanderer's View): Back to garden, district name, scenic image, named focal feature, 1–2 sentence thematic summary, Aster field note, “Why is this here?” disclosure, additional feature/specimen list, next district or return action. Use one main action at each moment. Show a short explanation first (target 35–70 words), with expandable detail rather than a wall of text. Aster is a fictional guide; initial notes are authored or assembled from reviewed templates, not a live chat. No chat input or fake typing state in MVP.

The evidence disclosure presents each originating aspect with direction (e.g., your Venus / their Pluto), aspect type, orb or range, certainty, relevant planetary meanings and the garden translation. Include a link to all confirmed aspects in the chart details view, accessible from the map. Possible aspects appear separately, labeled “May be present; birth-time uncertainty”, with no permanent feature attached. Missing art or evidence must never be invented. Multiple features can reference the same aspect; avoid implying additional aspects. In a neutral district: “No confirmed major aspect is assigned to this district in this calculation. You can still explore it.”

Sample: Wild Grove > The Evernight Rose > Venus conjunct Pluto. Text: “Crimson roses and black hellebores share a root system. In this symbolic reading, Venus and Pluto bring themes of attraction and transformation.” Aster: “Good heavens. Those roots go rather deep, don't they?” The demo evidence panel says “Illustrative aspect; no real birth records used.” In a personal garden, show actual calculated orb and direction instead. Never write that the other person is obsessed, dangerous or secretly in love.

HER-01 is a field guide of available specimens, not a completion grind. In the slice, list Veneria rose, Plutaria black hellebore, Lunaria silver lily and Mercuria lavender. Each entry shows illustration, family, planet, canonical symbolism, related aspect/feature and return link. If not illustrated, use textual entry with neutral placeholder. Only record discoveries locally with the saved manifest when storage is opted in. No scarcity claims, locked streak rewards or mandatory completion. Aster's expression selection follows 03; use welcoming and curious portraits only in slice. The initial Keeper is contextual, accessible within each scene; standalone chat and richer collection tracking are deferred.

## 06. The Keepsake, Conservatory and engagement

SHR-01 share preview defaults to brand, garden archetype, illustration, one supported theme (or optional aspect label) and “What grows between you?” Use 1080 × 1920 primary export with central safe region from 03. No names, dates, locations, exact times, seeds, private IDs, metadata containing birth details, or chart tables in exported content by default. Personal aliases may be added only via explicit opt-in, with preview; if aliases contain sensitive information warn before export. Re-render from sanitized share model, not a screenshot of private UI. Strip image metadata. Example export includes Example garden. Offer native file share when supported, download PNG otherwise, and separate copy of generic public invitation link. Never share automatically or post on user's behalf. Show clear error/retry if export fails and retain the preview. Test crop/safe area on real social clients before launch.

CON-01 is My Conservatory: one free opt-in saved garden, thumbnail, archetype, optional alias, revisit, rename, delete. No login or automatic cloud backup. Save action explains that anyone with device access may see local data, browser clearing can erase it, and this is not encrypted storage. If already occupied, offer Keep existing or Replace with preview and explicit confirmation; unsaved current garden remains available in session. Corrections to birth inputs generate a new manifest preview; original saved version survives until replacement confirmed. Delete removes stored birth records, manifest, discovery state and aliases associated with that garden, plus any private caches under app control. Clear all removes app-held private data and preferences after confirmation, leaving only generic cached assets if appropriate. No private persistence through analytics or network logs. Device data clearing cannot retract already exported images.

Retention should be voluntary: revisit a garden, explore an overlooked district, or return to Aster's field notes. Later Garden Weather overlays may provide a reason to revisit, but no relationship alarms, countdowns or compulsory notifications. No subscriptions, premium paywalls, AI chat, recurring billing or fake locked controls in MVP. A future Conservatory plan will be separately validated; the free core remains meaningful. No promotional CTA interrupting the reveal or evidence panel.

## 07. Interface system and accessibility

Carry forward 03: Midnight Garden #192D29, Celestial Gold #C5A66A, Antique Ivory #F5ECDC, Dusty Rose #C48C9A, Moonlit Lilac #A49ABF, Botanical Sage #8A9E84, plus Crimson Bloom, Silverwater and Evernight. Use a bookish serif for headings and readable sans serif for body. Text color must be tested per actual pair; do not rely on gold text on ivory. Provisional type scale: body 16–18 px, secondary 14–16 px, h1 28–36 px, h2 22–26 px, line height 1.5 for prose. Use responsive units, 4 px spacing grid, 16 px mobile content inset, 24–32 px desktop inset, and at least 44 × 44 CSS px targets. Preserve approved illustration system and do not paint interface text into artwork.

| Component | Required states and behavior |
|---|---|
| Primary button | Default, pressed, focus, disabled with reason, busy; one main CTA per step. |
| Form field | Persistent label, helper, filled, invalid, focus; errors tied to field programmatically. |
| District marker | Available, selected, focus; label and list equivalent; no misleading locks. |
| Evidence panel | Collapsed/expanded, confirmed/possible/neutral; keyboard operable. |
| Dialog | Only for destructive confirmation or required choice; focus trapped and restored; Escape/Cancel. |
| Status notice | Polite live region for calculation and export; urgent errors announced once. |
| Image | Meaningful alternative text or decorative empty alt; skeleton/fallback without shifting layout. |

Navigation: top brand/Home and context Back; map view offers Garden, Herbarium, Conservatory through a compact nav only where useful; settings link in menu/footer. No inactive Keeper tab in slice. Responsive desktop side panel shares same content and tab order. Test at 320, 390, 768, 1440 px, 200% zoom, large system text, screen rotation, virtual keyboard and safe-area insets. No horizontal scrolling of text, clipped labels or content obscured by sticky controls. Respect prefers-reduced-motion; no flash, autoplay or timed reading. All functionality works with keyboard, VoiceOver and TalkBack; visible focus; semantic headings; no color-only state. Target WCAG AA under 03, including 4.5:1 ordinary text and 3:1 large text and relevant UI contrast; manual checks required. Provide plain-language evidence and a textual garden description for users who cannot see the art.

## 08. Quality gates, metrics and delivery sequence

Performance budgets inherited from 03: mobile scene <350 KB, map <500 KB, small transparent asset <150 KB, initial reveal art <1.5 MB. Proposed UX target: initial landing interactive within 3 seconds on representative midrange mobile/4G test; calculate and display first result within 5 seconds after valid review on target hardware, measured with cold and warm cache. If not met, profile, communicate actual progress and revise targets openly. Avoid loading all district assets at landing. Offline behavior is limited to verified cached content; on missing assets or network errors keep textual navigation and evidence. Never imply reliable offline calculations until tested.

| Acceptance scenario | Required outcome |
|---|---|
| Visitor without birth records | Example reachable with no login; example label remains visible. |
| Unknown time for either person | No guessed time; confirmed-only features, uncertainty explanation. |
| Ambiguous city or DST hour | Explicit selection; invalid local time blocked; inputs preserved. |
| Cancel / retry / double submit | No duplicate calculation or stale result; review state intact. |
| Correct saved birth details | Preview changes; previous saved garden remains until confirmed. |
| Swap records or rename aliases | Same permanent visual garden; direction labels updated. |
| No confirmed aspect in district | Neutral readable district; no relationship-quality inference. |
| Missing image / slow connection | Evidence and list navigation remain usable; retry available. |
| Keyboard / screen reader / reduced motion | Full flow works with no mandatory gesture, animation or audio. |
| Share example or personal garden | Sanitized export; no private data or hidden metadata; demo label present. |
| Export failure / no native share | Retry and PNG download fallback; no false success message. |
| Save second garden | Explicit replace or keep; no silent overwrite. |
| Delete / clear / direct private route | App-held private data removed; no recovered stale manifest. |
| Different relationship modes | Appropriate neutral language; same chart-derived visual manifest. |
| Personal manifest with unsupported art | Transparent neutral fallback; no fabricated illustrated feature. |

Proposed validation measures: with 5–8 consented usability testers, observe task completion and comprehension; target at least 80% unassisted completion of a valid create-to-reveal task and all testers recognizing example vs personal result. Treat tiny samples as directional, not market proof. Record time-to-reveal, district exploration, share export completion and optional feedback; distinguish exporting from actual posting. If beta analytics are introduced, opt-in, disclose purpose/retention, and collect only event names and coarse elapsed duration/release version with no birth data, location, aliases, seeds, chart aspects, persistent cross-site identifiers or session replay. Define denominators: reveal completion = successful reveals / started creation sessions; exploration = sessions opening at least one district / reveal sessions; export = successful export sessions / reveal sessions. Report sample sizes and consent bias. Do not optimize for compulsive revisits or distress. No analytics integration is authorized yet.

Delivery order: approve this specification; 06 Art Asset Production Registry assigns the existing 15 deliverables to example surfaces; create the example map-to-district flow and export; conduct engineering spike and golden fixture validation; connect real manifests to neutral fallbacks; expand artwork for all eight districts and archetypes; run usability, privacy, accessibility and performance tests; then release public MVP. Technical architecture must resolve routing, time-zone dataset, storage, offline strategy and image-export implementation. Payments remain a later decision.

**Approval record (November 24, 2026):** The product owner approved this specification. Four-step onboarding, three initial relationship modes, guest-first flow, one local saved garden, route and component names, 1.2-second optional reveal, navigation structure, performance and beta targets, and phased screen release. These UX decisions are approved, subject to testing. No production UI, artwork, accounts, analytics, code or deployment is created by this specification. The wireframe concepts in conversation are illustrative. Engine approval is product authorization, not proof of calculation accuracy. No change to the approved botanical, cosmological or visual canon is intended.
