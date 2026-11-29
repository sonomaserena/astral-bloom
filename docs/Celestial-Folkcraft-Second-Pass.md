# Celestial Folkcraft · Second-pass artistic refinement

**November 27, 2026 · blueprint §17.** Second pass after the owner's iPhone playtest found the first Folkcraft release (bf1dfd5, then c2b4558) too close to the earlier prototype. This pass rebuilt the outdoor world's lighting, botanical forms, ground and landmark surfaces inside the existing vendored Three.js r149 scene. Geography, interactions, saves, sharing, chart logic and the accepted HUD are unchanged. **Live since November 27, 2026:** release run [45996168797](https://github.com/sonomaserena/astral-bloom/actions/runs/45996168797) deployed commit e85d4c925084eec68511ae3199832b3ed235f364 after every lane and the release gate passed. The deploy job verified the live page, the places manifest and a shard byte-for-byte against the verified bundle, and confirmed the health endpoint. **Owner accepted, November 27, 2026.** Serena playtested the live build on iPhone Safari. She confirmed the landscape differences were clearly visible and that seasons, day and night all look good. Her screenshots covered the autumn whole planet, the cottage, the orchard approach and a night globe. Three small follow-ups she agreed to are listed below.

## What changed in the rendered world

**Light and shadow.** Shadows now keep 46% of the key light, so they fall as soft lavender pools rather than black shapes (one shader-chunk patch, applied before any material compiles). The key light follows the real sun or moon compass direction but is held at least 54° high by day and 58° at night, so tree shadows pool beneath crowns instead of streaking across paths. The sun and moon discs, phase and labels stay astronomically placed. A gentler six-step filtered ramp replaces the hard three-step toon bands. Night is moonlit indigo, with cool hemisphere fill, a soft cool rim on foliage, and small warm pools from the windows, the door lantern, the dock lantern and a new table lantern on the hill. The dock and door point lights are shorter and quadratic, so they glow locally instead of washing out the ground. At globe zoom, the key and sky fill swing toward the viewer, like a lamp over a tabletop diorama, and a thin Astral Horizon rim (§17) appears around the planet. A normal-offset shadow bias removes the self-shadow banding that streaked the curved globe.

**Botanical forms.** Every tree is rebuilt from original procedural geometry: a swept, tapering trunk with root flare and branches reaching into the crown, and a crown of lumpy felt masses covered in stitched felt leaf cards. Leaves carry the crown's soft volume normal on both faces, plus baked depth shading. The four species now differ in silhouette:

- **Orchard apple:** wide, low and cultivated.
- **Cloudblossom:** billowing, with blossom clusters.
- **Woodland:** tall and tiered.
- **Lantern willow:** a dome with hanging leaf curtains.

Geometry variants are shared between trees. Seasonal colour is repainted into vertex colour, so one foliage material serves the whole planet. Orchard apples are lathe-turned, with a stem and leaf. In spring they become blossom clusters, in summer small green fruit, in autumn red, and in winter the orchard is bare with a stored-fruit basket. Winter crowns elsewhere carry snow on their upward faces.

**Ground and flora.** The ground has painted meadow patches baked into its vertices, plus a triplanar felt-fibre texture, so there's no UV pinch at the cottage pole. A soft earthen path ribbon runs under rounded, irregular stepping stones. Grass tufts are curved, tapering blades, darker at the root and shorter overall. Low meadow grass surrounds the orchard and hill. Flowers are now three instanced folk kinds: daisies, bellflowers and lavender spikes. Each original flower spot is kept as an anchor, so ladybugs, seasonal rules and the Blooming weather still work. Flower colonies, moonleaf shrubs, mushroom clusters (with a faint glow after dark), clover beds, mossy stones and pond reeds fill the quiet stretches in composed groups. Two or three lantern willows lean over the far pond bank, and up to 46 extra woodland trees fill the sparse stretches of both hemispheres.

**Landmarks.**

- **Cottage:** scalloped shingle roof with a flared eave, plaster walls with set stones, a stone footing and door arch, painted plank door with brass bands, window mullions, a climbing vine with white flowers, lavender pots, a doormat, and a bracket lantern.
- **Dock and pond:** the pond is teal, deepening toward its centre, with drifting ripple light and faint night sparkle. A mossy stone bank, notched felt lily pads and pink lilies surround it. The dock lantern has a frame, and rope wraps the posts.
- **Stargazing Hill:** the telescope is now honey brass, with the same silhouette. The table gets a lantern, a throw on the chair, and a low wildflower ring that leaves the approach and sky open.
- **Orchard:** a woven basket with cloth, a rounded bench, two fence runs, and a hand-lettered sign.
- **Sky:** pearl-blue by day, peach and lavender at dusk, indigo at night, with a warm horizon band, soft painted clouds, and stars of varied size that breathe slowly. The twinkle is skipped with reduced motion.

**Foreground canopy.** Obstructing crowns now fade with an opaque stipple (screen-door) pattern rather than alpha transparency, so there's no translucent ghost disc and no sorting artefact. Faded foliage still lets taps through. The fade restores on wide view, on season change and on reload.

## Rendering decisions

The new builders live in `prototype/world/folkcraft.js`: original seeded noise, canvas-drawn tileable textures (felt leaf, felt, bark, wood grain, stone, meadow, plaster, shingles, weave, glow, clouds), the swept trunk, the species crowns and the instanced flora. `tools/build_site.py` inlines it and the workflow syntax-checks it. No new dependency, external asset or network fetch was added.

All decorative layout uses its own seeds and runs after the hill, orchard, pond and cottage sites are fixed. The original tree, flower and grass random streams are consumed exactly as before, so landmark positions, route, map markers and the orchard and hill site selection are unchanged. New decoration is never a tap target, and every new tree registers its collision obstacle.

New read-only diagnostics: `__world.pose()` places the walker for matched captures, and `__world.folkBudget()` reports triangles by category. The orchard test contract changes from "five foliage spheres per tree" to "one felt crown per tree, hidden in winter". Every other assertion is untouched.

**Responsiveness safeguards.** These were added after the first checked release run. That run's 1440×900 world regression timed out: the busier scene, software-rendered at full desktop size behind onboarding, left the page too slow to respond to clicks. The deploy was correctly blocked.

- Behind the near-opaque welcome veil, the garden now renders at half resolution, every other frame, with a still shadow map.
- The game also adapts its render resolution. If frames average slower than about 24 fps, it steps the resolution down toward half, and steps back up when frames are quick again.

A capable iPhone at 30–60 fps never triggers the adaptive step. An older or thermally throttled one degrades resolution before it degrades responsiveness. `__world.renderScale()` reports the current scale.

## Software Foundry consultation

The catalog search covered Three.js, FastNoiseLite, simplex-noise, Mote, Procedural Terrains and Postprocessing. Every relevant record is reference-only, with commercial reuse not cleared. The techniques they point to are seeded noise, atmosphere shells and avoiding a full-screen effect stack on mobile, and all three were written as small original code against the existing r149 build. Postprocessing (bloom) was deliberately not adopted: localised emissive surfaces and sprites give the warm glow without a full-screen pass on iPhone.

## Evidence (agent render inspection, not owner acceptance)

Matched captures of the same synthetic fixture (charts A/B, 390×844 touch viewport, Los Angeles time zone, same pose, hour, season and camera), from the baseline (c2b4558 plus the capture helper) and from this candidate:

- [Cottage, day and night](gameplay-evidence/folkcraft-second-pass/plate-cottage.jpg)
- [Whole planet, day and night](gameplay-evidence/folkcraft-second-pass/plate-globe.jpg)
- [Autumn orchard and dock at night](gameplay-evidence/folkcraft-second-pass/plate-places.jpg)
- [Woodland and hill](gameplay-evidence/folkcraft-second-pass/plate-wild.jpg)
- [Winter orchard and autumn planet](gameplay-evidence/folkcraft-second-pass/plate-seasons.jpg)

I also inspected dusk, morning, rain, mist, all four creature families, the far side, the orchard close-up, spring and summer, and the cottage interior. The interior's radial layout, threads and labels are unchanged.

**Measured in headless Chromium with software WebGL (SwiftShader).** This is not representative of iPhone frame rates.

| View | Draw calls before → after | Triangles before → after |
| --- | --- | --- |
| Cottage, day | 613 → 458 | 340k → 431k |
| Orchard, day | 548 → 449 | 346k → 399k |
| Woodland, day | 359 → 259 | 321k → 415k |
| Whole globe, night | 1,345 → 787 | 445k → 584k |

Draw calls fell 15–42%, mainly because flowers went from seven meshes each to six instanced batches, and each tree is now about four calls. Triangle counts include the shadow pass and rose by roughly 25–30%. Software-rendered frame time rose by a similar proportion, because SwiftShader is bound by triangle rasterisation. A real mobile GPU usually cares more about draw calls, but that is unmeasured on hardware. Whole-planet geometry is about 247k tree triangles, 94k grass and 132k other flora (`folkBudget`).

## Technical verification

Checked release: run 45996168797 passed every gate.

- Preflight.
- World regression, 390×844 and 1440×900.
- Landscape walk.
- Birthplace search and onboarding.
- Bundled hill, orchard, chart/two-client, globe map and touch.
- Pocket HUD, mobile and desktop.
- Release gate and deploy.

Two earlier attempts were correctly blocked, as described below.

### Local runs (this container)

All passed against the candidate:

- World regression, 390×844.
- Landscape acceptance walk: coverage, both hemispheres, cottage horizon, lantern sightline, frog clue.
- Bundled hill, orchard (seasons, sign touch, map, return home), and chart/two-client.
- Globe map (all viewports) and map touch.
- Pocket HUD (dev-small, bundle phone, landscape, desktop).
- Voices and hatching.

The 1440×900 world regression first timed out in birthplace onboarding while four software renderers shared four CPUs. Rerun alone, it passed: entry, hatching, all 22 bond-book pages, reload memory, start over, no errors. The second checked release (run 45988639524) failed the landscape walk at waypoint 3. On the first tap, the wandering companion stood on the target. Both of the test's fallback camera swings (±0.65 rad) then hit original trees, cloudblossom #6 and woodland #12. A probe confirmed that the baseline build hits the same two trees at the same swings, so this was a timing exposure the old test always had. The walk's retry now taps the same aim again once a wanderer moves, before swinging. The genuine-tap requirement and the arrival tolerance are unchanged.

`test-places` could not run here because the container cannot reach GeoNames, so it runs in the checked CI release.

## Reference Usage Protocol audit

The eight concept plates were studied as documentation only. The three UUID files were identified by the titles printed on each plate: CB8E74AD is CF-05A, The Lantern Dock; D2D0004B is CF-06B, The Four Seasons; E1C52C1E is CF-02, The Enchanted Woodland.

No runtime file references the reference folder, a concept filename, or any image. `folkcraft.js` loads nothing, and every texture is drawn by code at startup. The built `dist/index.html` contains no CF filename and no PNG data URI. The only image paths in the runtime are the pre-existing chart-export and paper-grain SVGs. Excluded depicted details were not built: waterfall, stream, arch, boat or boathouse, banners, door star emblem, new structures, wardrobe, oversized moon, and nebula or constellation overlays. Automated path checks supplement, and cannot replace, this source inspection.

## Remaining limitations and backlog

- **Physical iPhone Safari is untested.** Frame rate, thermals and the stipple fade's look at retina density need the owner's playtest.
- **Night now trades the old wide warm dock spill for small local pools.** The planet reads better, but some drama is lost. A slightly warmer cottage glow at globe zoom is an easy follow-up.
- **The concept plates are far denser than this.** Density was kept moderate for mobile and walking clearance. The charter's guidance applies: further cosmetic polish goes in the backlog rather than delaying the next gameplay milestone.
- **Low camera near the cottage.** A low camera right beside the cottage can sit against the roof. This is existing camera behaviour (the baseline frames it the same way); camera collision is outside this milestone.
- **Possible follow-ups, if the playtest asks for them:**
  - Per-tree colour variety beyond the four shared variants.
  - Distance-based leaf thinning for the whole-globe view.
  - Seasonal wildflower species.


### Deferred material-fidelity refinement — November 29, 2026

**Owner feedback:** the current felt system does not look recognizably like felt during actual gameplay. Preserve this as an open visual-quality issue; investigate after the current CharacterForge master-body feasibility milestone, at the next suitable art refinement checkpoint. This note does not reopen the accepted world release, reorder gameplay milestones, or authorize implementation, spending, or deployment.

**Proposed approach:** evaluate a reusable Celestial Folkcraft material library (working name: Material Workshop) in the existing game renderer before creating a separate system or repository. Prioritize needle-felted wool, knitted fabric and yarn hair on residents and hatchlings; later consider embroidery, plush, painted wood and leather. The desired result is readable soft fibers, restrained irregular color and surface variation, recognizable knit stitches and yarn direction, and soft lighting at normal phone gameplay distance, with additional close-up detail. Avoid smooth plastic-like surfaces and excessive geometry or shader noise.

- First audit the actual resident/hatchling shaders, material inputs, lighting and adaptive resolution; the cause of the owner's observation has not been established. Retain the existing felt shader as a baseline.
- Compare bounded original procedural shading and commercially cleared texture-map experiments. CharacterForge's [asset library](https://github.com/sonomaserena/character-forge/tree/main/library/assets) includes pinned CC0 Poly Haven knitted fleece and wool bouclé maps; check UV/tangent support and mobile costs before using them. Do not use concept pixels as runtime textures.
- Capture matched before/after gameplay at ordinary phone zoom and close-up in day/night, including moving characters. Check material stability through animation, color/palette identity, readability, frame time, draw calls, memory and thermal/resolution behavior on mobile. Require owner visual review and the existing checked release process. Choose the smallest effective improvement consistent with the North Star Charter.

## Owner playtest follow-ups (November 27)

From Serena's iPhone screenshots:

- **Stepping stones veiled.** The soft path ribbon drew over the stones, leaving faint pale arcs.
- **Trunks too dark.** They read near-black violet against the autumn crowns.
- **Night rim too hard.** The Astral Horizon read as a hard purple ring at globe zoom, stronger on a real phone screen than in testing.

Fixes in the follow-up release:

- **Stones:** the cause was not the ribbon. The pebble lathe profile ran top-to-bottom, which turned each stepping stone inside out, so its top was culled and only its rim showed. The profile now runs bottom-to-top. The ribbon also sits on its true height instead of being pulled forward by a polygon offset.
- **Trunks:** bark is now a warmer, lighter brown (#c79a74 from #a77a5e).
- **Night rim:** it now peaks just above the planet's surface and fades smoothly outward, at about 60% of its former strength.

All three were confirmed in local renders before release.

## Cottage interior material pass (November 27)

This was requested by the owner after acceptance. Blueprint §17 permits it as a material refinement of the existing room. No object, layout, label, thread, tap target or floor rule changed; the certificate, keepsakes, Dressing Nook and Orrery stay with their own milestones.

- **Floor:** honey floorboards with grain, knots and pegs.
- **Rug:** a braided folk rug with stitched coils, leaf sprigs and twelve pearl dots.
- **Walls:** plaster, with painted-timber pillars, caps and arches.
- **Nooks:** each wainscot is painted boards in its house colour, with a wooden rail; each nook floor is a felt mat in its house colour.
- **Windows:** wooden frames with mullions.
- **Hearth:** a ring of rounded pale stones around an ash bed, bark logs, and a soft glow that flickers with the firelight.
- **Hatchling bed:** felt, with a woven cushion.
- **Stairs:** grained wood.
- **Chart furniture:** a felt-fibre finish on matte surfaces. Colours, glowing parts and interactions are unchanged.

The interior light is slightly warmer, with the hearth a little brighter and reaching further. Rendered locally at night, at wide and close range; the same 20 furniture pieces were present with no errors.

## Follow-up releases accepted (November 28)

Release 36 (stepping stones, warmer trunks, softer night rim) and release 37 (cottage interior) are live. Serena playtested both on iPhone Safari and reported that everything works well. Her screenshots showed:

- the stepping-stone path restored by the cottage, in the egg-warming scene;
- the autumn whole planet with its softer rim;
- the new interior: floorboards, the braided rug, the stone hearth and the felt bed.
