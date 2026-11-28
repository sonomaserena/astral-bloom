# Meshy Character Pass

**Owner approved, November 27, 2026.** This pass covers the hatchlings, the egg, the residents and a short list of landmarks. They get real sculpted silhouettes from Meshy and keep the game's own felt look. It covers the hatchling material pass, the CH-13 egg, the residents, the §9 growth stages, landmarks and the player character, using the approved character sheets. Claude leads. ChatGPT can take over at any point by reading this doc and the [credit log](Meshy-Credit-Log.md).

## Progress

- **Step 1, first Hatchling: the axolotl (CH-07), November 28, 2026.** The owner confirmed her garden hatches an axolotl. One generation from the front, side and back crops (mesh only), one remesh to 12,471 triangles, one quadruped rig with 49 bones: 30 credits, no retries. It ships with the felt material, chart tint, chart markings and tail, code animation, the built fallback, the spotlight stage and the hatchling's Look Closer page; see the [world README](../prototype/world/README.md#sculpted-hatchlings-and-look-closer). Live November 28, 2026 after the checked release ([run 46098299780](https://github.com/sonomaserena/astral-bloom/actions/runs/46098299780)); the deploy confirmed the live page, birthplace probe, hatchling model and health endpoint. An earlier attempt (run 46096601479) was stopped by the new test before deploying: the "Look closer" link drifted with the wandering hatchling, so it now stays where it appears. **Owner accepted on iPhone Safari, November 28, 2026,** with screenshots of the garden at night, the Look Closer stage from front, back and both sides, the notebook page and a rename with pronouns. That is the go-ahead for fox, bear and bunny, which can share a release. Polish backlog, not blocking, no full artistic revision needed:
  - On the stage, the centre seam stitch reads a little bright.
  - In the garden at night, the face is softer than on the stage.
  - The spotlight lighting is slightly overexposed and hides some of the felt texture.
  - The notes describe a sage and lavender coat, but Misa reads cream and pink. Diagnosis from the code: mostly the tint. `buildSculptedCreature` mixes only 30% of the first egg colour into the rose body, where rose and sage nearly cancel into a neutral cream, and gives the second colour only to the frills, also at 30%. The bright stage light then lifts both further. Settle how strongly and where each star colour shows so both read clearly and the family stays recognisable, then recheck under the stage and garden light. **Addressed in step 2:** the axolotl now takes the first star colour at 70% in the body and the second at 70% in the frills and 45% in the belly (rose sits opposite most star colours, so it needs more than the other families' 55%), and the stage light is softer and less golden.
- **Step 2, the fox (CH-04), bear (CH-05) and bunny (CH-06) Hatchlings, November 28, 2026.** Produced through the [Asset Workshop](../workshop/PROTOCOL.md) from owner-approved crops: 30 credits each, 90 in all, no retries (balance 980). Meshy rigged the seated fox and bear without legs (15 and 13 joints). ChatGPT reviewed all three and wrote their specs. Fixes were made locally, with no further credits: the bear got hind thigh and foot joints, and an unintended sprig was removed from the bunny's back. The workshop now validates rigs by function: ear and tip bones may not drag the skull, legs may not tear the skin. Owner approved all three shapes. In the game, each family wears its own felt, colour zones and the stronger chart tint from the spec. The fox sways only its ear tips and doesn't step. The bear steps with its feet and keeps its ears still. The bunny sways its middle ear joints. Integrated together with the axolotl tint correction. Live November 28, 2026 after the checked release ([run 46117823753](https://github.com/sonomaserena/astral-bloom/actions/runs/46117823753)); the deploy confirmed all four live models byte for byte. An earlier attempt (run 46114208933) was stopped before deploying when the wandering hatchling walked out from under a held finger on slow CI rendering; the test now lets it pause first. **Owner accepted on iPhone Safari, November 28, 2026,** with screenshots of Look Closer for all four families from the front and back: Misa now reads sage with lavender frills, and each family's coat matches its two star colours. Polish backlog, not blocking:
  - The "Growing up" silhouettes in the field notes are the axolotl's for every family. `silhouette()` in `world.js` was written for the first release and draws only a frilled shape; it should draw each family's own Hatchling, Budling and Bloom outline. A natural fit for the Budling and Bloom pass, when those shapes exist.
- **Step 3, the egg (CH-13): assessed November 28, 2026. The owner approved the recommendations the same day, so the egg is built in code for 0 credits.** Registered in the workshop as `egg`, status `planned`, with no crop boxes. Nothing has been spent. The spec ChatGPT writes is described in the [handoff](Asset-Workshop-ChatGPT-Handoff.md#the-egg-ch-13-a-spec-not-crops). What the assessment found:
  - CH-13 has no turnaround. The four eggs in the top row are the same front view in four colourways. If the egg goes to Meshy, it goes as one front view (the top-left egg), never a warming, the hatch moment or a swatch.
  - The petal opening needs separate petals, each hinged at the base. The egg needs no rig.
  - Today's egg is a plain sphere with a painted gradient and scribbled cracks, and it hatches by flinging twelve shell chunks, even with reduced motion on. The world test waits for the `egg` and `burst` phases and three taps on Warm.
  - Recommended: build the egg in code, for 0 credits. Its spiral bands, raised cording, puffed felt and petals are regular shapes that code makes exactly, and the bands have to line up with the two star colours and with the petal cuts, which a Meshy mesh can't promise. The alternative is a Meshy front view with no rig, about 25 credits, which then has to be cut into petals in code.
  - **Built in code, November 28, 2026,** from the eight-band, eight-petal spec ChatGPT wrote and the owner approved. Renders of the closed egg, the three warmings and the open lotus are in `workshop/staging/egg/renders/`, ChatGPT reviewed them and asked for rounder, more upright petals in a deeper cup with a softer centre light; that refinement was made the same day. **Owner approved the full visual pass, November 28, 2026: closed, warm 1, warm 2, warm 3 and open.** Live November 28, 2026 after the checked release ([run 46131925322](https://github.com/sonomaserena/astral-bloom/actions/runs/46131925322)): every lane passed, including the new egg test, and the deploy confirmed the live page, birthplace probe, hatchling models and health endpoint. **Owner accepted on iPhone Safari, November 28, 2026:** "I've done a play test and can confirm the egg scene works perfectly!" This completes step 2 of the ordered list; the residents are next when the owner says so.
  - Earlier plan: ChatGPT reads proportions off the sheet into `workshop/staging/egg/spec.json` (height to width, number of bands, how far they twist, cord thickness, speckle density, petal count, hinge height, how wide the petals open) and the owner approves it. Claude Code builds the egg, and the owner approves its shape from renders before it ships.
- **Step 4, the residents: registered November 28, 2026,** at the owner's request, before any routine work. The Angler (`resident-angler`, CH-01), Mrs. Birdsong (`resident-birdsong`, CH-02) and Button (`resident-button`, CH-03) are in the workshop registry as `planned`, with no crop boxes and no credits spent. ChatGPT proposes crops next. Each sheet's top row has front, three-quarter, side and back views. Questions to settle before production:
  - **The Angler's rod.** He holds it in all four views, close to his body. The game animates the line from its own rod, so decide whether the rod goes to Meshy with the body or is left out of the crops.
  - **Button's rig.** Meshy rigs only `biped` (humanoid) and `quadruped` bodies, and Button is a bird. Either try one of them, or leave him unrigged and move his head, wings and tuft in code. `workshop.py` now refuses to rig any asset whose `rig` isn't one of the two.
  - The Angler and Mrs. Birdsong are set to `biped`, about 12,000 triangles each. Button is set to about 8,000.

## Why

Every hatchling today is built in `world.js` from spheres and cones wrapped in shell fur. However the spheres are tuned, the creatures read as round. The sheets show sculpted silhouettes: a lop ear with real weight, a pear-shaped sit, cheeks that puff into the muzzle. Those come from sculpting, not from assembling parts. Meshy sculpts the shape and the game supplies everything else.

## The work, in order

There are no dates. Work moves as fast as the owner does.

The order follows what players actually see. Every garden has a hatchling and an egg today, but nothing grows yet, so the Budling and Bloom wait for the growth system (§9). Owner approved, November 27, 2026.

1. **The Hatchling stage of all four families:** fox (CH-04), bear (CH-05), bunny (CH-06) and axolotl (CH-07). The first one goes all the way to live on its own, because it proves the whole pipeline: loading, felt, chart tint, animation, tests and release. Start with the family the owner's own garden hatches, so she sees it on her iPhone straight away. Her check is the go-ahead for the other three, which can share a release. This first release also brings the **spotlight stage** and the hatchling's **Look Closer** page (blueprint §17), so the sculpted creature can be seen from every angle on her phone.
2. **The egg (CH-13),** which every new player meets first, with the approved petal opening.
3. **The residents, timed to Living World Foundation (§18):** the Angler (CH-01), Mrs. Birdsong (CH-02) and Button (CH-03), each with a Look Closer portrait page.
4. **The Budling and Bloom of all four families, with their wing sets,** alongside the §9 growth work, when the game can show them.
5. **The landmarks:** the hill telescope, the dock, the Angler's bench, the lanterns and the lantern willows by the pond. Each keeps its current place, size and silhouette role.
6. **The player character (CH-10 to CH-16),** with Expanded Character Wardrobe and the full **Dressing Table** (blueprint §17), so the player matches the sculpted cast. The base body comes from Meshy. Whether hair and clothing are separate Meshy pieces or built in code is decided when that work starts; hair, colours, facial hair and clothing stay independently selectable and never gender-gated.

These stay in code and are out of scope: grass, flowers, ground cover, the woodland and orchard trees, the globe's terrain and the cottage. The owner accepted the second Folkcraft landscape pass on November 27, the trees change with the seasons in code, and the cottage's rooms come from the chart.

## How each model is made

Since November 28, 2026 every step below runs through the [Asset Workshop](../workshop/PROTOCOL.md), which enforces it: approved crops only, no double payment, automatic credit logging and checks.

1. Send only the front, side and back views of the stage being modelled to Meshy's multi-image to 3D, with **mesh only and no texture**. Never send a whole sheet.
2. Remesh to a light model that runs on an iPhone. Aim for roughly 8,000 to 15,000 triangles for a hatchling and less for small props. Profile on real hardware before raising that.
3. Rig creatures and residents with Meshy. Props don't need rigs.
4. Use Meshy's free retries before paying for a new task. Log every task that costs credits in the [credit log](Meshy-Credit-Log.md).

## How the game uses it

- **Loading.** Add the glTF loader that ships with Three.js r149 to `prototype/hatch/vendor/`, matching the existing vendored copy. Models live in `prototype/world/models/` as `.glb` files. They're served as static files beside the bundle, the way the birthplace index is, not inlined into the HTML. Update `tools/build_site.py` and the deploy workflow so the files ship and are checked like the rest of the bundle.
- **Fallback.** Keep the current sphere-built creature in code. If a model fails to load, the player sees the old hatchling, never an empty cushion.
- **Look.** Throw away Meshy's materials. Apply the game's own felt material with a short, even nap, visible pale seam stitching and the existing soft toon shading, lavender shadows and night glow. The coat tint still comes from the two egg colours, using the stronger CH-09 tints.
- **Chart pieces stay in code.** Each wing is a separate mesh, one per player's star colour, with the CH-09 pattern for the pair's contact type. The marking (crescent, freckles, forehead mark, belly star) and the tail shape are still set by the chart engine. Keep the existing trait assignments.
- **Motion.** Animate the rigged body in code: the ear twitch, the hop, settling down, the sleepy stretch and the CH-08 expressions. That way each hatchling's habits still come from its chart. Respect reduced motion.
- **Growth.** The off-screen growth from blueprint §9 swaps the Hatchling model for the Budling, and the Budling for the Bloom. Gardens that already meet the trigger grow on reopening.

## Release

Every family goes through the normal checked release with all existing tests, plus new checks that each model loads, that the fallback appears when it doesn't, and that the shipped `.glb` files match what was verified. If any step fails, nothing deploys and the owner hears about it first. Automated render checks never count as the owner's phone playtest.

## Credits

The plan is Meshy Pro, billed monthly: 1,000 credits a month that don't roll over, four free retries per task, and no charge for failed generations. A creature runs about 30 credits (20 for the shape, 5 to remesh, 5 to rig), and the animations cost nothing because they're done in code. The whole pass is estimated at about 775 credits, which fits in one month. If credits run short, stop and ask the owner whether to buy permanent credits or wait for the reset.

## Ownership note

AI-generated shapes may carry weaker copyright protection than hand-made work. The felt material, the chart-driven pieces and the animation are original work in code. Before the creatures are used as the brand's face in marketing, the owner may want to check with a lawyer.
