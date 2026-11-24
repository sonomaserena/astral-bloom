# Astral Bloom — Visual Development Bible

**Version:** 1.0 | **Date:** November 24, 2026

**Status:** Approved artistic production contract. **Authority:** Product Development Blueprint v1.0 and Garden Bible v1.0.

*Every connection has a world of its own.*

## 01. Signature aesthetic and brand

**Celestial Botanical Romanticism.** A mature illustrated fantasy world blending the precise observation of botanical field guides, atmospheric Romantic landscapes, the organic ornament of Art Nouveau and the narrative intimacy of storybook illustration. Original work only; reference imagery establishes direction and never serves as a production asset. The artwork should reward close observation, with believable botany and architecture inside a gently magical world.

- Medium: digitally painted gouache and watercolor-like washes, fine ink accents, restrained paper grain. Matte surfaces; fine detail concentrated at focal points.
- Form: organic curves, imperfect hand-built masonry, slender botanical ornament, readable silhouettes. Use believable plant anatomy and proportions before introducing magical traits.
- Value: subdued middle values, dark foliage framing luminous focal points; readable foreground, middle ground and distance. Keep text off busy imagery unless it has a contrast-safe backing.
- Avoid photorealism, plastic 3D rendering, anime styling, chibi proportions, uniform neon glow, overwhelming glitter, heavy sepia filters and generic horoscope clip art.

| Token | Hex | Use |
|---|---|---|
| Midnight Garden | #192D29 | Primary dark surface |
| Celestial Gold | #C5A66A | Ornament, selected controls |
| Antique Ivory | #F5ECDC | Primary light surface and text |
| Dusty Rose | #C48C9A | Venusian accents |
| Moonlit Lilac | #A49ABF | Moon and atmospheric accents |
| Botanical Sage | #8A9E84 | Foliage and secondary accents |
| Crimson Bloom | #873B4D | Environmental accent |
| Silverwater | #7895A6 | Environmental accent |
| Evernight | #30283B | Environmental shadow |

Approved typography candidates: Cormorant Garamond for display titles and Source Sans 3 for body/interface text; verify licensing and mobile rendering before bundling. Use a readable system sans fallback and Georgia serif fallback. The preliminary mark is a fine celestial circle with symmetrical leaves, restrained stars and a serif wordmark. Finished logo production remains pending.

## 02. World cameras, scale and light

**Cartographer's View:** Elevated orthographic-like three-quarter view, approximately 35–45 degrees down, north at top, minimal perspective convergence. Use one fixed camera per map family. Trails, water and landmarks must be identifiable at mobile width. Keep the central play area within the middle 80% of the image and avoid essential objects in the outer 8%.

**Wanderer's View:** Eye-level, approximately 1.5–1.7 m, 35 mm-equivalent natural field of view, no fisheye. Foreground framing, midground landmark and a visible route into the background. Match district geography, relative positions and palette to the map; a landmark visible from two districts must retain recognizable silhouette and orientation.

| Scale reference | Design target |
|---|---|
| Human-scale gate | Roughly 2.2–3 m tall |
| Garden path | Roughly 1.5–2.5 m wide |
| Fountain | Roughly 2–4 m diameter |
| Trees | Roughly 6–15 m, depending on species |
| Herbaceous plants | Natural scale unless explicitly magical |

Default prototype lighting: soft late-afternoon twilight; warm light from upper left, cool ambient shadows, reflected light near water. Every asset intended for compositing must match this orientation and perspective. Local lanterns can add amber accents without replacing the shared light direction. Shadows are soft and grounded; avoid hard black outlines and multiple contradictory suns.

Map landmark locations use normalized coordinates (0–1) independent of display resolution. Record path topology, entrances, occlusion boundaries and anchors. For the prototype, keep north, water edge, walls, and paths fixed across district views. Camera and scale targets are design conventions, subject to reference-sheet review.

## 03. Geography and districts

| Foundation | Shape and materials | Palette direction |
|---|---|---|
| Ignis / Fire | Terraced hills, warm volcanic stone, hardy growth | Ochre, terracotta, crimson |
| Terra / Earth | Forest soil, old stone, moss, broad-rooted trees | Olive, umber, sage |
| Aether / Air | Open meadows, airy pavilions, light bridges | Ivory, pale gold, cool green |
| Unda / Water | Lakes, streams, willows, reflective surfaces | Silverwater, lilac, deep teal |

Blend terrain by ecological transition rather than abrupt color blocks. The water–fire prototype pairs a cool central lake and stream with warm terraced stone and red flowering beds. Water remains reflective and physically below elevated terraces. Base terrain art contains only neutral vegetation, paths and terrain; symbolic features must have identifiable overlays or explicitly recorded baked-in provenance.

| District | Landmark and composition brief |
|---|---|
| Heart Orchard | Rounded flowering beds; Rosewater Fountain as focus; open seating and warm light |
| Wild Grove | Dense canopy; intertwined roses and hellebores; Evernight Rose as focus |
| Moon Pool | Crescent shoreline, reflective water, Dreamwater Lilies; soft silver light |
| Lantern Path | Branching but connected paths, slender amber lanterns, lavender and vines |
| Thorn Maze | Tangled Passage, narrow yet traversable hedges and competing roots |
| Hidden Gate | Ivy-framed threshold, visible route beyond, quiet enclosure |
| Forgotten Ruins | Weathered arches, plant growth through masonry, remnants of older paths |
| Horizon Terrace | Open vista, rising stairs, observatory or pavilion, expansive light |

Prototype map proposal: Heart Orchard northwest, Wild Grove northeast, Moon Pool southwest, Thorn Maze southeast, linked by a central path junction. Four other districts are future scope; do not add fake locked content or imply they are implemented. Build a map legend, accessible district labels and a corresponding list view. Actual production anchors must be measured against the accepted map.

## 04. Botanical and architectural grammar

The Garden Bible establishes the ten fictional plant families. Their silhouettes and growth habits must distinguish them independently of color.

| Family | Visual identifier |
|---|---|
| Solaria | Large radial flowers; upright golden foliage |
| Lunaria | Round floating leaves, open pale cups, hanging willow branches |
| Mercuria | Narrow lavender spikes, fine curling vines |
| Veneria | Layered rose petals, soft peony forms, toothed foliage |
| Martialis | Bright poppy cups, thorned angular growth |
| Jovaria | Abundant clustered fruit and cascading wisteria |
| Saturnia | Heavy bark, broad oak silhouettes, persistent ivy |
| Uranica | Asymmetric fronds and limited bioluminescent tips |
| Nepthelia | Translucent orchid petals and soft mistlike edges |
| Plutaria | Dark hellebore cups and conspicuous deep roots |

Specimen art: full bloom and leaves with stem visible, true transparent background, no baked-in labels or drop shadows. Herbarium cards place name, planet and description in live UI text. Map plants are reduced-detail clusters; district plants use larger view-specific assets. A specimen cannot simply be scaled onto a map if its camera or light direction conflicts.

| Aspect | Visual operator |
|---|---|
| Conjunction | Interlaced stems and shared root shapes |
| Sextile | Small connecting vines, stepping stones or pollinators |
| Square | Crossed growth directions or competing roots |
| Trine | Complementary clusters with continuous flowing space |
| Opposition | Balanced opposing clusters separated by path or water |

Apply intensity through cluster footprint, prominence and composition; never use ugliness as a proxy for relationship difficulty. Bridges, gates, glasshouses, ruins, observatories and fountains retain their approved symbolic meanings. Each uses consistent stonework, engraved botanical motifs and softly aged brass. Decorative filler is distinguished from astrologically meaningful landmarks in metadata.

## 05. Twelve archetypes and living atmosphere

Each archetype shares the same artistic medium, camera rules and brand palette. The visual motif is a template for composition and emblem design; classification is deferred to the engine specification.

| Archetype | Dominant silhouette and focal motif |
|---|---|
| Rosebound Sanctuary | Rounded rose bower and fountain, rose-gold light |
| Crimson Labyrinth | Winding hedge pattern, red roses and hellebores |
| Moonwept Eden | Crescent lake, silver lilies and willow branches |
| Glasshouse of Longing | Tall glass conservatory, fine mist and delicate flowers |
| Twinroot Grove | Two ancient trees, intertwined roots |
| Starfallen Wilds | Irregular luminous flora and open celestial sky |
| Twin Lantern Estate | Two converging paths, paired lanterns |
| Evernight Conservatory | Dark woodland, deep root network, black blooms |
| Golden Orchard | Repeating fruit trees, broad sunlit canopy |
| Thorn-Crowned Sanctuary | Protective thorn arch framing blossoms |
| Veilwater Gardens | Hidden stream, mist and pale blue flowers |
| Garden of Many Seasons | Interwoven seasonal planting beds, balanced composition |

Archetype emblems use a single recognizable botanical silhouette inside a thin gold circular frame, no embedded words, scalable down to 32 px. Avoid ranking by visual richness. Every archetype gets equivalent artistic care.

| Living Season | Overlay treatment (future) |
|---|---|
| The Blooming | Sparse petals, new blossoms, warmer highlights |
| The Veiling | Low-opacity silver fog and softened reflections |
| The Stillness | Frost on selected surfaces, muted sky, winter ivy |
| The Awakening | Sparse aurora, luminous tips and falling-star accents |

Atmosphere is a reversible layer; preserve terrain, geometry, natal landmarks and readable controls. Ordinary weather and moon-phase art are distinguished from calculated personal transits. Motion is slow, optional and nonessential. A reduced-motion mode removes drifting particles, parallax and reveal animation; all content remains available.

## 06. Aster: character design contract

Aster (they/them) is the celestial botanist of the Astrarium and resident of the Grand Conservatory. Canon identity, occupation, personality and enchanted field journal are preserved. The following appearance is a proposal awaiting approval and a reference portrait.

**Silhouette:** Graceful androgynous adult celestial being, approximately 7–7.5 heads tall in full-body art, relaxed posture. Shoulder-length wavy dark auburn hair, warm medium-brown skin, softly pointed ears, amber-hazel eyes, fine round brass spectacles. Humanlike face, natural hands, gentle expressive brows. Subtle star-like freckles near temples are their only permanent celestial marking.

**Wardrobe:** Forest-green tailored long coat, cream high-collared shirt, antique-gold leaf embroidery at cuffs, dark olive trousers, worn brown boots. A small brass botanical clasp and leather-bound field journal with a gold leaf emblem. No giant wizard hat, exaggerated ears, crown or large wings. The silhouette should be legible at avatar size.

**Character art:** Soft gouache with careful facial linework; reference bust at three-quarter view, waist-up including book and hands where feasible. Eyes and face remain the primary focus. Light from upper left; neutral background for the reference and clean transparent variants for UI.

| Expression | Function |
|---|---|
| Welcoming | Opening reveal and first guidance; gentle smile |
| Curious | Discovery of a noteworthy aspect; raised brow |
| Thoughtful | Complex themes, quiet reflection |
| Amused | Lighthearted observations without mockery |
| Reassuring | Uncertainty and sensitive topics |
| Delighted | New herbarium discovery |

First slice needs welcoming portrait and curious variant only. Generate a reference sheet first, obtain approval, then derive alternate expressions using the same face, hair, skin tone, outfit, proportions, spectacles and lighting. Reference sheet views (front, three-quarter, profile) are internal QA deliverables, not additional shipped assets in the 15-asset count. Changes to permanent features require approval; do not regenerate Aster independently each time.

## 07. Interface and sharing direction

The garden map is the main navigation surface; interface chrome should support discovery without obscuring the environment. Mobile first, portrait default. Desktop uses map plus contextual side panel. Use live HTML text and controls, not text painted into art.

| Surface | Visual behavior |
|---|---|
| Landing | Ivory and midnight-green surfaces, cinematic art, one prominent CTA |
| Birth entry | Plain labeled fields, short steps, clear unknown-time option |
| Garden reveal | Archetype name, art, concise themes, explore and share actions |
| Map | Four active markers in slice; gold outline and label for selected marker |
| District | Scene, named landmark, brief explanation, aspect detail on demand |
| Aster notes | Small portrait, concise field note, expandable depth |
| Herbarium | Specimen, family, planet and provenance; discovery cards later |
| Conservatory | Saved garden thumbnails; future expansion beyond one garden |

Design at 390 px viewport width; verify 320, 390, 768 and 1440 px. Body type 16–18 px, 1.5 line-height; touch targets at least 44 × 44 CSS px. Keyboard focus visible, labels screen-reader accessible, contrast target WCAG AA (4.5:1 ordinary text, 3:1 large text and relevant UI components). Gold on ivory is decorative only until contrast verified. Avoid auto-playing audio, timed reading and compulsory animation. No inaccessible map-only interactions. Progressive disclosure keeps short summaries easy to scan.

Share art: 1080 × 1920 vertical primary, optional 1080 × 1350 portrait crop and 1080 × 1080 square. Keep critical content within central 80% width and 70% height; test real platform UI overlays before launch. Reveal template contains brand, archetype, one aspect or theme and CTA. Later cards support specimens, comparisons and Aster notes. Labels rendered by software; names opt-in, no birth dates, times, places or hidden chart data by default. Never compare people using numerical relationship rankings.

## 08. Technical asset contract and prototype inventory

Use sRGB throughout. Keep editable layered masters (PNG layers or native source); export optimized WebP for opaque scenes and lossless WebP or PNG for alpha assets. SVG for hand-authored emblems/icons and share layout where appropriate. Dimensions below are master targets, not guaranteed generator-native output sizes. Crop or upscale after review; preserve anatomy and avoid blurred edges.

| Asset class | Master pixels / aspect | Proposed web delivery |
|---|---|---|
| Map and foundation | 2048 × 2048 / 1:1 | 1024 and 1536 WebP |
| District environment | 1920 × 1080 / 16:9 | 960 and 1440 WebP |
| Botanical specimen | 1024 × 1024 / 1:1 alpha | 256 and 512 WebP |
| Landmark overlay | 1024 × 1024 / 1:1 alpha | 512 WebP/PNG |
| Aster portrait/variant | 1024 × 1280 / 4:5 | 256 and 512 WebP |
| Emblem | Vector or 512 × 512 | SVG or 128/256 PNG |
| Reveal template | 1080 × 1920 / 9:16 | SVG/CSS + rendered PNG |

Prototype budget targets: each scene under 350 KB at mobile size, map under 500 KB, each small transparent asset under 150 KB, initial reveal art payload under 1.5 MB. Measure perceptual quality and actual transfer sizes; lazy-load district scenes and use responsive variants. No automatic remote generation during ordinary browsing.

| Asset ID | Deliverable |
|---|---|
| AB-MAP-CL-001 | Crimson Labyrinth composed master map |
| AB-FND-WF-001 | Water–fire neutral terrain base, same map camera |
| AB-DST-HO-001 | Heart Orchard environment |
| AB-DST-WG-001 | Wild Grove environment |
| AB-DST-MP-001 | Moon Pool environment |
| AB-DST-TM-001 | Thorn Maze environment |
| AB-BOT-VE-001 | Veneria rose specimen |
| AB-BOT-PL-001 | Plutaria black hellebore specimen |
| AB-BOT-LU-001 | Lunaria silver lily specimen |
| AB-BOT-ME-001 | Mercuria lavender specimen |
| AB-ARC-RWF-001 | Rosewater Fountain, map-view architectural overlay |
| AB-KPR-AST-001 | Aster welcoming reference portrait |
| AB-KPR-AST-002 | Aster curious expression variant |
| AB-EMB-CL-001 | Crimson Labyrinth emblem |
| AB-SHR-REV-001 | Garden reveal share template |

The Rosewater Fountain fulfills the approved architectural landmark slot. The Evernight Rose remains an authored feature in Wild Grove. Four independent specimens cover the initial collection; thornbush and translucent lilies can appear in fixed district art with documented aspect provenance. Additional independent overlays are deferred. Total remains 15 shipped deliverable groups, not 15 individual files.

## 09. Production workflow, quality gates and decisions

**Production order:** (1) approve this Bible; (2) establish Aster reference and visual style test, plus map camera and palette swatch; (3) approve neutral terrain and composed map alignment; (4) produce the fountain, specimens and four scene illustrations; (5) derive expression, emblem and sharing layout; (6) composite and test the vertical slice. Internal reference sheets, masks and web exports are derivative/support files, not additional shipped asset groups. No full 121-asset production before the slice is validated.

File naming: `ab_<category>_<slug>_<view>_v01.ext`, lowercase ASCII, stable asset IDs. For each asset record ID, canon dependency, prompt and reference lineage, author/tool, generation date, version, license/provenance, view, dimensions, alpha, lighting, placement anchors, source aspect or decorative flag, and approval status. Keep originals separate from exports. Never use a third-party reference as shipped art without appropriate rights.

Acceptance gate for each asset: correct camera, crop, dimensions, color profile, consistent medium and lighting, clean alpha if applicable, no text/watermark artifacts, no anatomy or plant morphology defects, canonical design preserved, visible at target size. Map test: paths connect, clickable zones match illustrated locations, no overlap with labels, landmark overlay aligns to terrain. Character test: approved face and wardrobe preserved. Accessibility test: readable contrast, keyboard and touch navigation, reduced motion and no color-only meaning. Sharing test: no private birth details, readable cropped output.

**Engine boundary:** The fixed Crimson Labyrinth slice demonstrates one hypothetical chart pair and four locations; do not represent baked symbolic details as dynamically calculated or claim generalized personalization. The neutral foundation and fountain overlay test composition separately. The next specification defines data-driven placement, weighting, archetype classification, birth-time uncertainty and chart provenance. Generalized map assembly requires additional view-specific assets and tests; a fixed district illustration is not a universal renderer.

**Approval record:** The product owner approved the visual medium, camera targets, three added colors, typeface candidates, Aster appearance, map arrangement, asset dimensions and file budgets in conversation on November 24, 2026. Existing names, symbolism, privacy and product scope remain governed by the approved archive. No trademark, license, contrast, performance or engine validation has yet been completed; no production imagery has been generated. The Aster reference, exact botanical morphology, map coordinates and final emblems remain visually untested.

**Next checkpoint:** Develop 04 — Astrological Engine Specification before committing to full art production. Maintain separate art and engineering acceptance gates.
