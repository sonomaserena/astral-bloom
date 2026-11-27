# Celestial Folkcraft · Reference Usage Protocol and image index

**Status:** Step 3 handoff; owner approved the concept direction, not every depicted object.  
**Applies to every implementing or reviewing agent, including ChatGPT and Claude.**

## Authority and strict reference-only boundary

Read the [approved blueprint](../../Astral-Bloom-Refinement-Blueprint.md) §17, [Visual Production Specification](../../Celestial-Folkcraft-Visual-Production-Specification.md) and [Visual Reference Library](../../Visual-Reference-Library.md). Current repository geometry and behavior govern what exists; blueprint and specification govern approved changes. The eight generated concept targets communicate an artistic aspiration. If an image conflicts with any of those sources, disregard the conflicting image detail. An image never authorizes scope expansion.

**These images are concept targets, not screenshots, game assets, textures, backgrounds, sprites, layout maps, geometry blueprints or production deliverables.** They must remain in this documentation-only directory (or the supplied reference attachment). Do not import, copy, embed, base64-inline, crop, trace, segment, project or otherwise repurpose the illustrations or their pixels in runtime code, the game canvas, texture atlases, skyboxes, billboards, UI, static assets, marketing screenshots or the published bundle. Do not replace the interactive spherical world with a picture, video, flattened scene or fixed-view simulation. No screenshot matching through compositing or overlaying the reference. Ordinary original procedural textures, meshes, shaders, materials and legitimate existing runtime art remain available; the reference pixels themselves must never enter production.

All eight owner-uploaded PNGs are now stored in this documentation-only folder, with original uploaded bytes preserved. Five were identified by exact Git blob hash matches to their original concept files and have canonical filenames. Three uploads have different binary hashes from the generated originals, so their original upload filenames are retained pending visual identification. They belong to the remaining target set CF-02, CF-05A and CF-06B, subject to opening and confirming the artwork. **Inspect the visible title on each plate before applying its row below; do not infer identity from the UUID filename or upload order.**

### Remaining three plates — open and identify by title

- [Open uploaded concept PNG CB8E74AD](CB8E74AD-E048-4AA3-B892-67A46D6C5461.png)
- [Open uploaded concept PNG D2D0004B](D2D0004B-9BAC-407E-B5DE-2172F6C55687.png)
- [Open uploaded concept PNG E1C52C1E](E1C52C1E-23A4-4A4A-8252-AA6A51F70F8A.png)

Expected titles for these three: The Enchanted Woodland (CF-02), The Lantern Dock (CF-05A), The Four Seasons (CF-06B). All eight images are concept targets; none is a gameplay screenshot or runtime asset.

## Image-specific translation rules

| File (documentation only) | Transfer into existing Three.js world | Ignore or defer |
| --- | --- | --- |
| [CF-01-Orchard-Approach.png](CF-01-Orchard-Approach.png) | Four cultivated tree crowns, readable stemmed apples, warm wood, modest basket/bench/fence, shorter clustered grass, open path, soft autumn contrast | Oversized fruit/props, low cinematic viewpoint, cottage relocation, elaborate wardrobe and new character meshes |
| CF-02-Enchanted-Woodland (see three uploaded plates above) | Differentiated rounded silhouettes, drooping willow and blossom forms, moss/stone and restrained botanical clusters, clear quiet walking space | Stream, waterfall, stone archway, new bridges, dense magical lamps/banners, enlarged forest geometry |
| [CF-03-Cottage-at-Twilight.png](CF-03-Cottage-at-Twilight.png) | Existing pink roof and warm windows, violet/amber contrast, modest shutters/vines/pots, clear doorstep, readable foreground | Changed cottage footprint/door, additional structures, new emblem/wardrobe/keepsakes, enlarged moon or artificial sky geometry |
| [CF-04-Little-Planet-at-Night.png](CF-04-Little-Planet-at-Night.png) | Readable curved terrain after dark, indigo sky, restrained warm focal accents, coherent foliage/materials, recognizable landmarks as actual geometry permits | Cliffs, waterfalls, rivers, bridges, altered topography, boathouse/boat, all landmarks forced into one view, permanent halo/nebula/constellation effects |
| CF-05A-Lantern-Dock (see three uploaded plates above) | Existing pond teal, lily pads, willow forms, warm timber and localized lantern accents, quiet angler scene | Boathouse, boat, waterfall, arch, nets/crates, enlarged pond, changed angler model or impossible sightlines to cottage/hill |
| [CF-05B-Stargazing-Hill.png](CF-05B-Stargazing-Hill.png) | Existing telescope silhouette, quiet open meadow, subtle brass/wood and low planting, readable resident under night light | New platform, furniture/buildings, changed resident identity, added props/features, fixed oversized celestial objects and blocked sky |
| [CF-06A-Material-Language.png](CF-06A-Material-Language.png) | Simplified matte painted wood, felt-like foliage, subdued textile/ceramic/brass/stone cues and local glow | Direct texture extraction, high-poly fiber/wood detail, literal objects not approved for this milestone, new instruments or wardrobe |
| CF-06B-Four-Seasons (see three uploaded plates above) | Consistent seasonal palette, spring blossoms, green summer, autumn warmth, winter frost/bare forms; preserve actual layout | Pumpkins/new crops, ripe fruit in all seasons, altered geometry/paths, identical cottage sightlines or a four-panel runtime backdrop |

All images are stylized and often much denser than acceptable mobile gameplay. Scale down detail and density; preserve negative space, existing camera angle, hit targets, chart-derived looks, locations and seasonal discovery rules. The spring/winter apples pictured in CF-06B do not override the blueprint/specification. Existing or future approved features retain their respective milestone boundaries.

## Mandatory translation and audit

Before touching a visual subsystem, identify the applicable CF reference(s), the abstract visual property to transfer, the original procedural implementation technique, and what depicted details are excluded. Keep this short in the development notes; it is not a new approval round. Example: CF-01 canopy silhouette -> wider/lower existing apple-tree mesh groups with stable placement and explicit fruit roles; do not copy pixels or add a new orchard.

Retain the current vendored Three.js architecture and original interactive scene. No new dependency or imported art is presumed necessary. Read and apply the production specification's material-cache, seed, seasonal-role, sky/fur, camera and mobile performance safeguards.

Before release, inspect changed runtime paths, imports and asset references; confirm no CF image, reference-folder path, copied pixel data, derivative raster extract or reference overlay is included in the runtime or shipped assets. The existing build script bundles the HTML and local scripts; keep the documentation directory outside that path and do not change the build to copy it. Record the audit result and any limitation. Automated path checks supplement source inspection; they cannot by themselves prove that no image was disguised or transformed.

Review actual rendered gameplay from the candidate rather than comparing two concept pictures. Preserve the reference label when viewing or sharing the concept art; never claim it represents the live build. If direct render inspection is unavailable, continue the bounded authorized work and full technical verification, disclose the gap, and use the owner's actual iPhone screenshots/playtest for visual feedback. No visual acceptance is inferred from a successful build.

See [Implementation Handoff](Implementation-Handoff.md) for the execution sequence and optional later independent review.
