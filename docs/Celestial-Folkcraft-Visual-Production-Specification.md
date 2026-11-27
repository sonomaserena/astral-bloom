# Where Stars Hatch · Celestial Folkcraft Visual Production Specification

**Production companion · 26 November 2026 · Step 1**  
**Milestone:** Celestial Folkcraft World Refinement, blueprint §17.  
**Status:** Prepared for implementation handoff; no rendering changes, release or visual acceptance implied.

> Every connection creates a different little universe.

## 0. Authority, scope and completion boundary

The [approved Refinement Blueprint](Astral-Bloom-Refinement-Blueprint.md) controls scope, creative decisions and sequencing. The [Visual Reference Library](Visual-Reference-Library.md) controls the assigned roles of external inspirations. This document translates the settled direction into production targets; numeric proportions and rendering techniques below are suggested starting values, not new canonical features or inflexible pixel requirements. Resolve conflicts in favor of the current blueprint. Read the current repository before editing: the inspected blueprint records Global Birthplace Search as live and owner accepted, with this visual milestone next.

This pass must make the **existing playable world** visibly more cohesive at ordinary mobile gameplay scale. Its four primary deliverables are cultivated orchard identity and readable fruit, day/night lighting and contrast, camera/foreground occlusion, and differentiated botanical forms. Ground cover, existing cottage surfaces, pond/hill compositions and existing camera behavior are complementary parts of that pass. Keep the recognizable spherical world and original handmade storybook identity. A beautiful screenshot from a special camera angle alone is insufficient.

| Scope | Included now | Retained at its existing later milestone |
| --- | --- | --- |
| Environment | Four established neighborhoods, their materials, vegetation, paths, ground and light; whole globe | New §18 destinations, full resident schedules and additional wildlife |
| Character visibility | Preserve current avatar/companion designs and improve how they read against their surroundings | Expanded wardrobe, new expression library, Budling/Bloom geometry and chart-linked wing patterns |
| Cottage | Existing architecture, warm windows, readable surfaces and current twelve-house interior | New certificate, emblem, keepsakes, Dressing Nook and Orrery as their milestones land |
| Camera | Refine existing orbit, zoom and selective foreground obstruction treatment | Dedicated Little Universe & Photo Mode, capture UI and export language |
| Identity | Establish reusable material and palette vocabulary for the current scene | Our Song, animated title/rebrand, signature experiences requiring new mechanics, Observatory |

No new destination, garden currency, progress gate, account requirement, paid dependency, external art asset or chart behavior is introduced. No name or live URL migration. Preserve solo completeness, optional sharing, quiet ambience, muted/reduced-motion play and the accepted mobile HUD. This document is not an extra approval gate or a request to redesign the blueprint.

## 1. Current visual audit

### 1.1 Sources inspected and limits

- Latest main blueprint, blob `2a70c4e6de78125d1d8ec3bad8993b87633b255c`; §17, current status and build order.
- [World JS](../prototype/world/world.js), blob `2b9fee3ff672ba580005ab745c342860b8838d5a`; targeted inspection of renderer, materials, planet, trees, orchard, local sky, camera, season logic and related symbols.
- [World HTML](../prototype/world/index.html), blob `206098500257a3d03797afba322bef7f9b582893`; script imports and existing architecture; [world README](../prototype/world/README.md), root README and checked workflows.
- [Visual Reference Library](Visual-Reference-Library.md), blob `a5ceff5b42a8e66df4f5c6820d1d69cf7642fd86`; assigned reference roles inspected from written descriptions. External gallery images were not freshly inspected for this document.
- Owner-supplied evaluation archive `Where-Stars-Hatch-Evaluation-Lite.zip`, containing 22 real gameplay images under `docs/gameplay-screenshots/`. All images visually reviewed as contact sheets. This archive is separate from main and predates latest accepted changes; do not infer current birthplace/gift-control status from it. Source filenames below are relative to that archive's screenshot folder. Some images contain personal chart information; use synthetic fixtures for any new repository captures.
- Independent commercial/creative assessment, 26 November 2026, pp. 10–12 (visual audit, three signature compositions) and pp. 15–17 (engagement context). The assessment corroborates problems of hard shadows, repetitive canopy silhouettes, obscured figures, dark twilight globe and material discontinuity.
- [Software Foundry client profile](https://github.com/sonomaserena/software-foundry/blob/main/project-profiles/astral-bloom.md), catalog index and relevant graphics records (see §4.8). The profile's historical status is superseded by current main.

No live interactive session, pixel-calibrated display comparison, runtime profile or physical iPhone test was performed in preparing this document. Current production measurements are to be captured by the implementing agent. Older screenshots are useful directional evidence; the same-state baseline below is necessary to judge actual improvement.

### 1.2 Evidence-to-action matrix

| Existing evidence | What works | Visible limitation | Action |
| --- | --- | --- | --- |
| `03-outdoor-world/daytime/01-path-avatar-and-companion.jpg` and `02-companion-flower-gift.jpg` | Curved paths, warm character scale, rounded textured companion | Large dark angular crown shadows and tall repeated grass compete with figures | Light balance, canopy variation, path margins and controlled botanical clusters |
| `03-outdoor-world/daytime/03-orchard-close-view.jpg` | Sign communicates destination | Yellow crown fills foreground; companion and avatar obscured; fruit hard to distinguish | Cultivated broad crowns, distinct stemmed apples, selective camera occlusion handling |
| `03-outdoor-world/daytime/04-planet-wide-view.jpg` and `05-path-and-orchard-elevated-view.jpg` | Recognizable curvature and destination route | Repeated round trees and broad green surfaces flatten neighborhood identity | Differentiated silhouettes, localized color patches, stronger composition and quiet clearings |
| `03-outdoor-world/twilight/01-path-and-house-with-companion.jpg`, `02-planet-wide-view-a.jpg`, `03-planet-wide-view-b.jpg` | Warm windows and pleasant violet sky | Much of ground/vegetation darkens together, especially wide view; faces and route become hard to read | Ambient floor, cool bounce, selective warm lights; preserve darkness as atmosphere |
| `02-hatching/04-hatchling-reveal.jpg` | Existing narrative warmth, recognizable creature | Dark body and busy environment compete with reveal | Lighting/framing regression check now; deeper cinematic polish later |
| `04-house-interior/01-your-floor-overview.jpg`, `02-woodstove-astrology-detail.jpg` | Radial dollhouse and meaningful furniture are distinctive | Busy threads/labels, large flat surfaces | Preserve readable layout and chart interaction; material coherence without adding objects or redesigning chart |
| `05-journals-and-chart/01-bond-book-hidden-pages.jpg`, `02-our-chart-wheel.jpg` | Cream/lavender visual vocabulary | Mostly interface-panel look | Preserve; illustrated book refinement belongs to its approved later work |
| Onboarding and remaining hatching captures | Accessible controls and clear personalized premise once revealed | Form precedes emotional reveal | Separate §7 milestone; do not reopen onboarding in this pass |

## 2. Art direction standards

### 2.1 Visual grammar

A handcrafted miniature terrarium under a celestial sky. At walking scale, show a few decisive forms and textures; at globe scale, recognizable landmarks and clusters; at close range, small irregularities and workmanship. Use rounded, slightly asymmetric geometry, softened edges, quiet material contrast and repeated curved folk motifs. Avoid uniform candy-pastel coloring, hard flat black shadows, plastic gloss, photorealistic foliage, noisy high-frequency detail and dense decorative filler.

| Scale | Dominant visual information | Pass condition |
| --- | --- | --- |
| Globe | Silhouette, four neighborhoods, open route, cottage roof and sky | The sphere remains a recognizable inhabited world; don't force far-side sites into impossible sightlines |
| Wander | Player and hatchling, path, nearest landmark, grouped plants | Character/route/interaction read before background detail |
| Close | Stem, wood grain, basket weave suggestion, leaf edges, stitching where relevant | Detail reads as handmade without obscuring interaction or causing shimmer |

**Composition rule:** give each neighborhood a lead silhouette, supporting plant clusters and open ground. Retain a deliberate quiet space between focal points. Keep the player and companion visible in the foreground/midground; decoration remains secondary to people, route and interactable objects.

### 2.2 Palette and values

The approved §17 swatches are design anchors, not universal material values. Derive local variants using warm/cool hue shifts and modest saturation. Evaluate rendered colors in context under the existing shader and lights; source hex alone does not determine final appearance.

| Token | Approved anchor | Application |
| --- | --- | --- |
| Parchment cream | #FFF3DF | Signs, pale painted wood, readable UI continuity |
| Mulberry ink | #4A3F5C | Warm outline and text family; avoid pure black |
| Dusty lavender | #A99BC9 | Willow, shadow accents, celestial fabric |
| Apple rose | #C96872 | Cottage roof/fruit accents, distinct from foliage |
| Moss sage | #91AA78 | Ground, understory, muted foliage |
| Honey amber | #E8BD77 | Warm lights, harvest and sunlit accents |
| Pond teal | #87BDBD | Water and cool reflections |
| Twilight indigo | #34365F | Sky and darker environmental accents |
| Moon pearl | #E8E4F5 | Moonlit accents, frost and soft highlights |

Use enough value separation to identify fruit against leaves, faces against clothing and path against ground in every season. Never make night a flat desaturated overlay or day a white wash. Maintain the actual chart-derived player and hatchling colors.

### 2.3 Material specification

| Family | Visual treatment | Practical construction |
| --- | --- | --- |
| Painted wood | Warm matte, softened edges, faint directional grain, slight tonal variance | Existing toon materials; low-frequency procedural markings or reusable small texture; bevel/simplified contours on focal props |
| Felt/wool | Soft matte diffuse appearance, broad tonal planes, slight hand-cut irregularity | Existing shell fur for companion preserved; plants suggest felt through shape/texture, no new per-leaf fur shells |
| Foliage | Layered lobes or drooping clusters, subdued color variation, rounded tips | Shared lightweight geometry by type and LOD; subtle variation from stable seeds |
| Stone | Rounded uneven shape, low-contrast mottling | Retain walkable route/stone coordinates; shared materials and variation |
| Ceramic | Smooth, muted color, narrow gentle highlight | Keep existing furniture and shapes; avoid metallic glare |
| Brass | Honey/muted aged gold, small restrained highlight | Instruments and existing accents; no reflective environment-map requirement |
| Water | Readable teal body and soft sky-related accents | Existing pond geometry and ripple behavior; modest stylized highlight, no real-time reflection requirement |
| Celestial light | Small warm window/lantern glows, soft cool sky | Local emissive meshes or compatible shader cues; avoid full-screen bloom by default |

The existing paper-grain/outline identity is a feature. Keep fine outlines on focal props; reduce visual weight on distant foliage only if needed. Avoid a separate new rendering style for each object.

## 3. Environment production requirements

### 3.1 Orchard — highest-priority local composition (VR01, VR02, VR06)

The orchard should read as a tended miniature garden immediately from either trail approach. Keep the four trees, two rows, sign, orchard route and map coordinates. Preserve actual fruit interactions and journal behavior. Start by capturing the accepted orchard positions and obstacle clearances before modifying any geometry.

| Component | Production target | Suggested tuning / visual evidence |
| --- | --- | --- |
| Crown | Lower, wider, cultivated apple-tree silhouettes; not identical woodland round crowns | Start with width:height around 1.3–1.6 within the crown; visible trunk/branch separation; vary individual crowns modestly via deterministic seed |
| Fruit | Distinct apple shape with short stem and occasional leaf, placed near visible outer/lower crown | Current radius .12 before .9 tree scale. Try radius .16–.19 before scaling; keep moderate relative to avatar and foliage. A few distributed silhouettes should read clearly in walking view, not oversized foreground spheres |
| Rows | Both rows frame path rather than close it off | Preserve existing sites; keep walking/tapping clearance and visible sign, no canopy crossing that blocks ordinary view |
| Basket | Woven-looking harvest basket, grounded and off-route | Simple rim and bands, a few readable fruit shapes, low-cost material; reserve future cake ingredient use but do not introduce crafting |
| Bench and fence | Modest bench, short decorative fence segments | Rounded painted timber, low and intermittent; no new wall blocking movement. Preserve usable clearance and future music-box site |
| Understory | Short clover and composed grass around trunks/edges, open path | Lower and sparser than nearby woods, clusters with visible negative space |
| Season | Spring blossom; summer developing fruit; autumn red/gold fruit and leaves; winter bare/frosted form and stored-fruit basket | Distinct state changes with clear silhouettes; preserve existing apple/journal rules. Future year-round cake source remains reserved, not implemented early |

No arbitrary change to fruit interaction triggers, orchard discovery, tree shaking, map markers or existing save data. Keep fruit accessible even when foliage fades. At typical camera distance a viewer should recognize the location as an orchard without reading its sign.

### 3.2 Cottage neighborhood (VR01, VR02, VR08)

Preserve pink conical roof, round cottage footprint, front door and window positions, entry trigger, collision radius and existing chart interior. Refine roof to a warm painted apple-rose surface with soft edge contrast; use painted shutters, modest doorstep detail, lantern, pot/vine/flower accents where consistent with existing space. Keep front approach open and door unmistakable. Do not populate the doorway with tall foreground plants. Place details using the established cottage local frame. Window glow should remain visible at dusk and rain without washing out the wall. Paired-star emblem/certificate and new domestic objects follow their approved milestones; leave space and visual language ready, without inventing alternate motifs or a new save schema.

Interior: preserve two floors, twelve house nooks, radial composition, cutaway wall behavior, labels, planetary furniture and aspect threads. Only selective material/contrast improvements in this pass. Check interior light independently of outdoor tuning.

### 3.3 Dock and pond (VR01, VR03, VR06)

Keep pond, dock, lily pads, pink lily, frog, angler and bench as one established encounter frame beyond the cottage horizon. Distinguish it with drooping lantern willows, restrained reed groups at safe edges, pond teal and weathered warm boards. Keep the approach, dock planks, lily target and resident readable in dusk/rain. Do not add blocking vegetation on walkable dock surfaces, relocate the pond or force a reflection pipeline. Maintain existing ripples and warm lantern focal cue. Night reflection can be a stylized highlight within existing geometry.

### 3.4 Stargazing hill (VR03, VR06, VR08)

Retain telescope silhouette, location, Mrs. Birdsong, map and route. Keep the open sky visible. Favor lower meadow grass, localized flower clusters and modest warm wood/brass accents, with some unobstructed open ground. No large new canopy over telescope or path. At night, the hill should be identifiable by shape and readable foreground while remaining quieter than the cottage or dock. Preserve chart-linked dialogue and existing interactions.

### 3.5 Woodland, botanical families and transitions (VR01, VR02, VR06)

| Botanical identity from §17 | Distinctive morphology | Intended placement |
| --- | --- | --- |
| Cloudblossom | Billowing broad pink/cream lobes, gentle rounded clusters | Cottage approaches and selected grove accents |
| Lantern willow | Downward rounded lobes/leaf curtains with pale lavender accents | Pond banks, away from dock approach and camera corridor |
| Orchard apple | Cultivated wide low crown with identifiable fruit/stems | Four existing orchard trees; distinguish incidental fruit trees from cultivated rows |
| Woodland tree | Taller richer-green form, tapered or tiered rounded crown, visible trunk | Between destinations, far side and mixed woodland |
| Moonleaf shrub | Low rounded clusters with pale underside accent | Selected edges and sheltered clearings |
| Understory | Fern, clover, fungi, small flowers, moss stone motifs | Local compositions rather than evenly sprinkled clutter |

Preserve the existing deterministic globe and route skeleton; use stable local variation for shapes, colors and decoration without rerolling geography. Favor distinct species silhouettes over simply recoloring one blob geometry. Existing interaction-bearing tree kinds and discoverable plants retain their semantics even if their visual styles change. Group low plants around natural anchors, keep short grass next to paths, leave visible patches of ground and quiet clearings. Continue ground cover through both hemispheres; don't create bare bands, dense impassable clutter or a new terrain topology.

### 3.6 Day, dusk, night and weather

| Condition | Appearance | Readability requirement |
| --- | --- | --- |
| Morning | Pearl-blue air, soft gold light, cool shadow | Silhouettes and path immediately clear |
| Midday | Warm clear light, broad tonal shading, modest shadows | No large black angular patches consuming walking view; fruit, faces and foliage remain separated |
| Dusk | Peach/lavender sky, warmly lit windows/lanterns, cool ground bounce | Companion face, sign, path and interaction targets remain visible |
| Night | Indigo sky, moon pearl and cool ambient light, selective warm pools | Globe surface remains legible even when sun/moon geometry leaves portions dark; night still reads as night |
| Rain/mist | Cool softened light and selective wet accents | No dense veil hiding navigation or frog encounter |
| Winter/frost | Pearl and lavender shadows with warm domestic contrast | Avoid white-on-white paths/fruit/controls; bare crowns and stored basket visually intentional |

Keep astronomical positions, phase, clock, seasons and symbolic weather calculations intact. Rendered fill may be art-directed for legibility; never represent that as new astronomical precision. Favor a gentle transition across time scrub with no sudden visual jumps. Preserve dark/light contrast and low stimulation.

## 4. Technical rendering standards and code map

### 4.1 Baseline architecture

The current project uses vendored global Three.js r149, Astronomy Engine 2.1.19, plain JavaScript/CSS/DOM/SVG, procedural geometry, local state and optional Worker/D1 sharing. `prototype/world/index.html` loads `world.js`; rendering is in the latter. No framework migration, package upgrade or new dependency is needed for the initial pass. References below are actual symbols in the inspected world.js snapshot; re-locate against current main rather than treating line numbers as fixed.

| Area | Current implementation anchor | Change boundary |
| --- | --- | --- |
| Renderer/materials | Renderer, `ramp`, `toonCache`, `toon`, `OUTLINE`, `outline`, `mk` (around L23–45) | Shape/material quality; retain shading identity, avoid global cache corruption |
| Globe | `PR=12`, `surf`, `place`, `groundMesh`, `landscapeRandom`, `globePoint`, `region` (L53–81) | Preserve sphere radius, tangent-space placement, seeds and spatial data |
| Trees | `makeTree` (L123), `addLandscapeTree`, `canPlantTree`, `distantTreeGeos` (L225–243) | Different visual morphologies; keep interaction and geometry-sharing contract |
| Grass | `grassUniform`, `windUniform`, `grassMat` (L259+) | Vary height/coverage; preserve lightweight instancing/wind |
| Orchard | `orchardSites`, `orchardSite`, `orchardTrees`, `orchardSign`, `updateOrchard` (L601–659) | Preserve selected site and collision; dedicated visual apple variant |
| Light | `hemi`, `sunLight`, `placeLocalSky`, `updateSky`, `SUN_DIR`, `FUR_LIGHT`, `FUR_AMB` (L47–51, L745–787) | Artistic values only; synchronize companion lighting, retain real sky calculations |
| Camera | `cam`, `updateCamera`, `updateWalls`, ray/touch handlers (L1094–1140) | Selective occlusion, existing camera and input behavior |
| Interactions | `tapAt`, `shakeTree` (L1266+, L1296+) | Preserve hit targets and fruit/discovery behavior |
| Season | `SEASON_TREES`, `groundBase`, `applySeason` (L1545–1561) | Explicit canopy/fruit/branch role handling |
| Render | Existing render path around L2135 | No scene duplication or unconditional expensive effect stack |

### 4.2 Geometry and deterministic placement

Retain established landmark coordinates, path samples, collision/interaction logic and save identity. The orchard site is selected at runtime by scoring candidate rows against existing tree locations and path clearance; changing the shared tree-position stream, clearances or tree order can silently relocate it. Capture baseline coordinates from the running fixture and compare after visual changes. If needed, isolate decorative seed streams and explicitly separate layout generation from cosmetic variation; do not perturb the existing seeded random sequence for position generation. New purely decorative geometry must not become an interactive target or introduce unexpected route obstacles.

Use stable object role tags for crown lobes, trunk, branch, leaves, blossoms, fruit, stem, outline and decorative pieces. The current season code distinguishes crown lobes by sphere radius >= .6 and treats other children as seasonal fruit/blossom. Geometry changes can invalidate this heuristic. Replace the relevant fragile visual classification with explicit roles as needed, preserving existing fruit/tree interaction contracts. Verify the tree-shake and seasonal paths after changing hierarchy. Cache/instance reusable geometry by actual shape and resolution; avoid sharing custom geometry under a key that ignores deformation. Use surface normal alignment for every outdoor detail, including orchard props.

### 4.3 Material, outlines and light

Existing ramp has three discrete samples (120/190/255) with nearest filtering; `MeshToonMaterial` cache and shared outline create visual consistency but also repeated hard tonal steps. Trial a gentler compatible ramp or more closely spaced levels, preserving recognizable stepped storybook shading; assess actual comparison before adopting. Keep broad material values legible with low-frequency grain rather than realistic noise.

Current outdoor key uses a 2048 PCFSoft shadow map with a localized orthographic camera; sky update changes intensity/colors according to sun/moon and drives fur uniforms separately. Compare actual shadow edge contrast and near/far coverage before changing resolution. Prefer filling hard shadows and moderating key-to-fill ratio to increasing shadow map size. Example experiment: raise dusk/night hemi fill modestly from its existing .26 night floor toward .32–.42 and lift ground bounce color, tune daytime directional intensity/ramp together, and keep night moon/lantern cues. These are starting ranges only, not asserted final values. Verify fur appearance (shader uniforms), outline tint, interior isolation, dusk transition and globe view. Retain separate ambient and key contrast; avoid globally emissive foliage or uniformly bright night.

If adding small material variation, reuse bounded materials/textures; never mutate a shared cached material to alter one object. Maintain transparency sorting/depth, preserve color management behavior, use a documented fallback if a shader variant fails.

### 4.4 Occlusion and camera

Existing camera smoothly follows player surface normal and interpolates toward world center at wide zoom; it uses perspective and separate interior framing. Keep existing orbit, pinch/scroll, tap-to-walk, zoom limits and camera-relative controls. Test primarily at ordinary default distance (current `cam.dist=15`), with close and full globe comparisons.

1. First improve canopy shape and off-path clearance.
2. If obstruction persists, detect near-camera foliage intersecting the camera-to-player/companion line of sight (bounded ray/segment tests or simple volumes). Fade only offending canopy/outline portions; leave trunks, actual fruit targets and other interaction-bearing geometry usable. Use per-object material variants or controlled shader parameters rather than changing global cached materials. Avoid visible popping, fade oscillation, transparent sorting artifacts and accidental raycast interception by decorative geometry.
3. Apply small, optional camera adjustment only where necessary, preserving player control. No forced spin, viewpoint teleport or auto zoom. Reduced-motion mode avoids interpolated jumps and excessive changes.
4. Restore opacity when the obstruction clears, when scene changes or after reload; wide view should show complete trees. Validate actual pointer hit testing through visible/faded foliage and indoor cutaway behavior.

### 4.5 Mobile performance, accessibility and safety

Measure baseline and candidate using the same device/browser or identical emulated viewport, world fixture, zoom and time. Existing renderer caps device pixel ratio at 2; preserve sensible quality scaling. Record frame time distribution (median and slow tail), renderer.info draw calls/triangles, texture/material counts, load/bundle size and any console/WebGL errors where observable. Use a representative 30-second walking/orbit sequence and repeated scene switches; report conditions and hardware, not a universal FPS claim. Aim for baseline-equivalent responsiveness; any sustained regression greater than roughly 15% in comparable frame time or visible stutter warrants investigation, not an automatic waiver or arbitrary universal launch gate. Prefer reducing duplicated geometry/materials and unnecessary transparency over degrading character legibility. No unsupported assumption that Chromium performance predicts iPhone Safari.

Retain reduced-motion and audio controls, no flashing or unsolicited sound, touch safe areas, accepted toolbar and readable labels. Check dark skin tones, light skin tones, different hair/clothing colors and all four creature families under representative day/dusk conditions. Avoid camera or lighting changes that obscure features or reduce contrast. Never expose private chart data or invite tokens in captures.

### 4.6 Integration boundaries

No chart engine, birth search, saved place ID, shared API, privacy, progression, gifting or resident behavior changes required for the visual pass. If a visual helper needs state, make it ephemeral or derive from existing stable state rather than changing save schema. Keep map markers sourced from live unchanged landmark positions. Preserve legacy and current saves and both shared roles. No changes to deployment safety gates.

### 4.7 Implementation sequence within the milestone

Use one coherent visual pass with reviewable internal changes, not a new roadmap or serial owner approval process.

| Internal slice | Work | Evidence |
| --- | --- | --- |
| A · Baseline | Record geometry positions, route, captures, lighting, performance and test status | Same-fixture baseline capture set and baseline metrics |
| B · Orchard and botanical silhouettes | Cultivated crowns/fruit/props; species forms, grass composition; season roles | Before/after orchard and path, seasonal orchard grid, invariant geometry |
| C · Lighting and camera | Tone ramp/fill, night globe, selective occlusion | Matched day/dusk/night, obstructed and cleared views |
| D · Cohesion | Existing cottage/pond/hill surfaces and small details, consistency across hemispheres | Four neighborhood comparisons and quiet/far-side walk |
| E · Verification | Visual evidence, regression checks, exact release and physical acceptance | Candidate capture pack and closeout |

B and C can iterate together. Preserve milestone order after E; do not start Living World Foundation as a side effect.

### 4.8 Software Foundry consultation

The Foundry [client profile](https://github.com/sonomaserena/software-foundry/blob/main/project-profiles/astral-bloom.md) is historical; use the refreshed client facts above. Reviewed records are reference-only. Their root-license observations do not clear their dependencies/assets or commercial project reuse.

| Record | Purpose | Decision for this pass |
| --- | --- | --- |
| [Three.js](https://github.com/sonomaserena/software-foundry/blob/main/catalogs/resources/mrdoob__three.js.json) | Geometry/material/light/camera patterns | Use existing vendored r149; consult compatible documentation only |
| [simplex-noise.js](https://github.com/sonomaserena/software-foundry/blob/main/catalogs/resources/jwagner__simplex-noise.js.json) | Seeded variation | Existing region/seed helpers sufficient initially; no install |
| [postprocessing](https://github.com/sonomaserena/software-foundry/blob/main/catalogs/resources/pmndrs__postprocessing.json) | Potential atmospheric effects | Defer new effect stack; prefer existing local emissive/shader cues; evaluate compatibility/performance only if demonstrably needed |
| [glTF Transform](https://github.com/sonomaserena/software-foundry/blob/main/catalogs/resources/donmccurdy__gltf-transform.json) | Offline asset optimization | No imported model pipeline in this procedural pass |
| Foundry catalog references for spherical gravity, Howler, Web Audio and Rive | Later navigation/audio/animation research | Existing navigation and audio are retained; no new integration required |

If a new technique genuinely needs a dependency, document alternatives, version compatibility, commercial rights, security, mobile cost and tests before introducing it. Do not copy external art or source snippets just because they appear in the catalog.

## 5. Visual reference targets — production brief for Step 2

These are composition specifications, not generated pictures or claims about implemented art. Produce a compact visual reference set next; each should use the current game screenshot and geometry as the anchor, retaining character/world proportions and location relationships. Mark each generated mockup **concept target, not gameplay**. Use the approved visual reference IDs and original designs, not another game's copied assets.

| ID | Reference composition | Baseline capture / angle | Essential visual outcome |
| --- | --- | --- | --- |
| CF-01 | Orchard approach — daylight | Daytime orchard close view and path/elevated view; actual phone Wander angle | Two cultivated rows, visible stemmed fruit, sign, lower grass, open center, basket/bench/fence accents; avatar and hatchling readable |
| CF-02 | Woodland trail and plant morphology | Daytime path-avatar screenshot and wide planet view | Distinct cloudblossom, lantern willow, woodland, orchard and shrub silhouettes; grouped understory; quiet walkable space |
| CF-03 | Cottage at twilight | Twilight path/house/companion view and existing hatch scene | Warm rose roof/window focal point, readable cool path and figures, original spherical cottage composition |
| CF-04 | Whole planet dusk/night | Twilight wide view a or b, plus daylight globe baseline | Same round geography and landmark positions, indigo atmosphere, readable ground and route; no misleading additional landmarks |
| CF-05 | Dock and hill atmosphere | Fresh matched actual captures from accepted game; historical supplied screenshots do not adequately document these views | Dock lantern/pink lily and walkable planks; hill telescope against open sky; two distinct compositions without relocating either |
| CF-06 | Material and seasonal detail sheet | Current orchard close view and four fresh seasonal states | Original felt-like leaves, warm timber, stone, ceramic, fruit/stem detail and coherent spring/summer/autumn/winter orchard states |

CF-01 through CF-04 are highest-priority references; CF-05 contains two neighborhood views and CF-06 is a supporting material sheet. No requirement for a photoreal render or a literal 2D illustration in the actual game. Future Little Universe Portrait, Birth of Wings and Inhabitable Chart use this material language; only existing camera/interior behavior is required now. Do not depict later wings, full resident cast or paid Observatory as features of the current milestone.

When generating references, include a short note naming the visual principles, required preserved geometry, exclusions, approximate camera and intended implementation relevance. The resulting image is a visual target; the approved blueprint and this production specification govern executable requirements if the image introduces unintended details. Avoid displaying personally identifying source data in reference materials; crop HUD details or use synthetic captures where needed.

## 6. Visual and technical acceptance

### 6.1 Matched capture protocol

Capture baseline before changes and candidate after changes with the same synthetic chart pair, fixed fixture, look, season/weather preview, time, location, camera azimuth/elevation/distance, viewport and UI state. Save fixture/camera/time metadata alongside images. Use actual built game output, not an edited image. Prefer actual phone view; emulated 390×844 is an additional reproducible comparison, not physical Safari. On physical device use practical repeatable landmarks/angles and document variation. Include before and after at the same scale; don't hide HUD unless comparing an equivalent existing view.

| Capture ID | Required comparison | Visual acceptance |
| --- | --- | --- |
| A01 | Orchard approach both directions, midday, ordinary walking zoom | Distinct rows, fruit and sign, clear figures/route |
| A02 | Orchard close + obstruction recovery | Fruit recognizable; no persistent canopy block; restore full tree after leaving |
| A03 | Orchard four seasons | Distinct crown/fruit/ground state, preserved discovery behavior |
| A04 | Same cottage path at daylight/dusk/night | Figure, companion and path legible; warm window, distinct night |
| A05 | Whole globe daylight/dusk/night, same angle | Readable landscape, no giant dark patches, no missing vegetation bands |
| A06 | Pond/dock dusk and rain | Reach and interact with angler/lily/frog, readable lantern and planks |
| A07 | Hill in day/night | Visible telescope/Birdsong, unobstructed route and chart interaction |
| A08 | Mixed woodland and far side off-path | Distinct plant silhouettes, grouped understory, quiet gaps and both hemispheres covered |
| A09 | Interior both floors, existing chart/toolbar panels | Radial layout, objects/threads/labels and input unaffected |
| A10 | Hatch reveal, shared avatars, representative creature families and avatar skin tones | Same existing traits/looks, readable character faces, preserved interactions |

Use a concise set of paired frames and a short walkthrough rather than requiring a huge gallery. The implementing agent can combine related views into a labeled comparison plate, provided original captures and evidence remain available. Use current test screenshot environment variables where possible. No screenshot with private real-world chart records, access tokens or names in a public artifact.

### 6.2 Functional invariants and release gates

- Confirm original planet size, four orchard tree positions/site, cottage/dock/hill coordinates, path topology, collision/interaction access and actual map markers match baseline. Walk the full loop and both hemispheres.
- Verify existing tree-shake/apple, frog dusk/rain, hill chart dialogue, companion habits, hatching, chart wheel/list, book discoveries, voices, both floors/door shortcut, touch orbit/pinch/walk, gift and share behaviors, reload and existing save fixtures. Unknown birth time and global birthplace search continue to work. No new save schema required.
- Check day/night/weather transitions, material/geometry state restoration, no global opacity leak, raycasting through faded canopy, interior isolation, responsive toolbar, reduced motion and silent play.
- Run the full current checked workflows. At inspected revision these include syntax/preflight, `tools/build_site.py`, world regression in 390×844 and desktop view, `test-landscape.cjs`, `test-places.cjs`, `test-hill.cjs`, `test-orchard.cjs`, `test-chart.cjs`, `test-map.cjs`, `test-map-touch.cjs`, `test-hud.cjs`, and other current required lanes. Check current workflow for complete list; retain all release gates, exact candidate bundle and places manifest hash verification, D1 schema and deployed HTML/health probes. Add a focused visual regression for new behavior rather than replacing existing tests.
- Inspect actual captures against the criteria and the next-step reference compositions. A passing build without visibly improved art is still incomplete. Record unsupported cases honestly.
- On owner iPhone Safari, confirm walking orchard approach, orbit/pinch around a foreground tree, dusk/night at walking and globe scale, dock frog approach, hill and cottage door, readable HUD. Distinguish emulated coverage, deployed technical verification and physical acceptance. Do not mark owner acceptance without actual confirmation.

### 6.3 Completion decision

The milestone succeeds when all four primary visual priorities are visibly improved, the world has a coherent original Celestial Folkcraft material language, the accepted geography and interactions survive, performance remains practical on mobile, and the owner approves actual gameplay after the normal checked release. Closeout must identify any residual limitations and avoid claiming later visual milestones have landed. Rework only failing aspects rather than reopening settled art direction.

## 7. Handoff contract

The implementation agent reads current blueprint §17, this specification, Visual Reference Library, current world source, and the approved Step 2 visual targets. It treats reference art as a constrained target and uses actual current screenshot baselines. It may select compatible implementation techniques but must preserve all protected behavior and report any deviation with evidence. No new scope, dependency purchases or separate product decisions are implicit.

For the later handoff, supply: current source revision, brief baseline audit, reference-target index, bounded implementation scope, existing release gate and a concise before/after acceptance table. Update development status only after actual verification and owner acceptance under the existing process.

**Handoff status (November 26):** Eight concept targets (CF-01 through CF-06, with CF-05 and CF-06 split into A/B) have been generated. Follow the [mandatory Reference Usage Protocol and index](visual-references/celestial-folkcraft/README.md) and [ChatGPT-first Implementation Handoff](visual-references/celestial-folkcraft/Implementation-Handoff.md). Concept images may be supplied separately as a documentation archive; verify availability before claiming inspection. Steps 1–3 prepare the implementation; actual visual refinement, checked release and owner acceptance remain pending.
