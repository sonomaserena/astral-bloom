# Character concept targets · index and translation rules

**Status:** all sixteen sheets (CH-01 to CH-16) generated and owner approved; CH-16 was approved November 28, 2026. These sixteen complete the first planned collection. On November 28, 2026 the [brief](Character-Concept-Brief.md) was expanded to specify the remaining cast as CH-17 to CH-27 (waves 4 to 6, below); those eleven sheets are generated and owner approved (see below). These are concept targets, not gameplay.

The [Character Concept Brief](Character-Concept-Brief.md) sets the ground rules. The [Reference Usage Protocol](../celestial-folkcraft/README.md) applies in full:

- These sheets are documentation only.
- No pixels, crops, traces, textures or overlays enter the game, its bundle or its marketing screenshots.
- They guide original 3D geometry, materials and animation.
- The approved blueprint governs whenever a sheet introduces or contradicts a detail.

## Exception · Meshy shapes (owner approved, November 27, 2026)

Code built from basic shapes can't reach the silhouettes these sheets show, so one use of the sheets is now allowed. The front, side and back views of an approved sheet may be sent to Meshy to make a 3D shape for that character, one model at a time. The [Meshy Character Pass](../../Meshy-Character-Pass.md) says how.

What the exception covers:

- Only the turnaround views of the stage being modelled go to Meshy, never a whole sheet, so details drawn elsewhere on the sheet don't slip in unapproved.
- Meshy makes the shape only. The game dresses it in its own felt material and shading, so no colour or texture from a sheet reaches the game.
- Wings, chart markings and anything else the charts decide stay as separate pieces drawn or coloured by the game's code.

Everything else above still holds. No sheet pixels, crops, backdrops, overlays or flat pictures go into the game, and the concept art is never shown as the live game.

## Concept sheets and production turnarounds

There are two kinds of sheet here.

- **Concept sheets** (CH-01, CH-02 and so on) are the canonical character designs. They settle how a character looks, what they wear and how they move. They are never replaced.
- **Production turnarounds** carry a `-P` suffix (CH-01-P). Each is drawn from its concept sheet for one job only: giving Meshy clean front, side and back views of the body, with nothing held, overlapping or drawn alongside. A production turnaround changes no design decision. If it ever disagrees with its concept sheet, the concept sheet wins, and the turnaround is redrawn rather than the design changed.

For new production and replacement models, [PRARP](../../../workshop/PRODUCTION-READINESS.md) requires a passing asset-type readiness review and separate owner approval of the exact production reference and plan. Concept approval alone does not clear this gate. In particular, humanoids require a rigging-friendly neutral A-pose with clear arm, hand and leg separation. CH-01-P2 is now registered (with accessory references CH-01-A1 and CH-01-A2) and CH-02-P is registered with accessory references CH-02-A1 and CH-02-A2; no generation is authorized by this note. Drawn "Approved" badges on reference plates are decorative and never count as readiness approval. Existing canonical designs remain unchanged.

When a character has a production turnaround, the Asset Workshop crops from it instead of the concept sheet. Every rule in the exception above applies to it just the same.

| Production turnaround | Concept sheet | Why it exists | Approved |
| --- | --- | --- | --- |
| [CH-01-P · The Angler](CH-01-P-The-Angler-Production-Turnaround.png) | [CH-01](CH-01-The-Angler.png) | The Angler holds his rod in all four CH-01 turnaround views, which would fuse it into the body mesh. CH-01-P shows the same character empty-handed in front, side and back views. | Supplied by Serena November 28, 2026 for Meshy geometry |
| [CH-01-P2 · The Angler](CH-01-P2-The-Angler-Production-Turnaround.png) | [CH-01](CH-01-The-Angler.png) | Replacement candidate: hatless, empty-handed A-pose with open gaps at sleeves, hands and legs, for a rig-friendly regeneration. Registered as isolated candidate `resident-angler-p2`; CH-01-P and the integrated model stay live. | Supplied by Serena November 29, 2026. Visual review passed; owner production approval pending |
| [CH-01-A1 · Straw hat and ribbon](CH-01-A1-The-Angler-Straw-Hat.png) | [CH-01](CH-01-The-Angler.png) | Accessory construction reference for a procedural, Head-bone-mounted hat. Canon's cream straw governs over the plate's honey tone. | Supplied by Serena November 29, 2026. Readiness pending fit on replacement mesh and owner approval |
| [CH-01-A2 · Fishing equipment](CH-01-A2-The-Angler-Fishing-Equipment.png) | [CH-01](CH-01-The-Angler.png) | Reed rod, cork float, line and tackle tin. Rod, cork and line reuse existing procedural equipment; the tin stays deferred unless the owner scopes it as a static prop. Its scale vignette is not canonical. | Supplied by Serena November 29, 2026. Readiness pending owner scope decisions and approval |
| [CH-02-P · Mrs. Birdsong](CH-02-P-Mrs-Birdsong-Production-Turnaround.png) | [CH-02](CH-02-Mrs-Birdsong.png) | Replacement candidate: hatless, glasses-free A-pose with clear sleeve and leg gaps, so the new mesh needs no hand-freeing repair. Registered as isolated candidate `resident-birdsong-p`; the integrated model stays live. | Supplied by Serena November 29, 2026 (third revision). Visual review passed; owner production approval pending |
| [CH-02-A1 · Seasonal hats](CH-02-A1-Mrs-Birdsong-Seasonal-Hats.png) | [CH-02](CH-02-Mrs-Birdsong.png) | Construction and on-head fit for the four canon seasonal hats, built procedurally. Button's perch must carry over to each. | Supplied by Serena November 29, 2026. Readiness pending fit and owner approval |
| [CH-02-A2 · Personal accessories](CH-02-A2-Mrs-Birdsong-Personal-Accessories.png) | [CH-02](CH-02-Mrs-Birdsong.png) | Glasses and knitting kit refine existing procedural pieces. The handheld telescope and teacup shown here stay deferred, as canon says, unless the owner scopes them. | Supplied by Serena November 29, 2026. Readiness pending fit, scope decisions and owner approval |

## Wave 1 · The first cast, for Living World Foundation (§18)

| Sheet (documentation only) | Transfer into the game | Ignore or defer |
| --- | --- | --- |
| [CH-01 · The Angler](CH-01-The-Angler.png) | See [CH-01 transfer details](#ch-01-transfer-details) below. | Hat ribbon tails if they cost readability at phone size. The tackle tin and swatch objects as new interactable props. The fishing line's exact path, which stays driven by the existing rod/cork animation. |
| [CH-02 · Mrs. Birdsong](CH-02-Mrs-Birdsong.png) | See [CH-02 transfer details](#ch-02-transfer-details) below. | The small handheld brass telescope as a replacement: the hill's large tripod telescope is a landmark and keeps its silhouette, location and brass finish. The teacup motif as a new collectible. Any implied second figure: Mr. Birdsong is never shown. |
| [CH-03 · Button](CH-03-Button.png) | See [CH-03 transfer details](#ch-03-transfer-details) below. | The beret drawn on this sheet: CH-02's autumn beret is authoritative. Mail and theft behaviour beyond what §11 approves. |

### CH-01 transfer details

- Medium-deep skin and a warm-brown curly crop.
- A sage knit sweater under a darker felt cardigan with wooden buttons and stitched pockets.
- Brown felt trousers, replacing the current plum, and honey felt shoes.
- A cream woven straw hat with a teal band.
- A reed rod with a cork float, as a separate accessory the game builds and animates itself. The rod, line and cork are never part of the body mesh.
- The low wooden bench and its seated pose.
- The four gesture poses as animation targets: untangling line, lifting the rod, a knowing sideways glance, shifting along the bench to make room.
- **Meshy geometry comes from [CH-01-P](CH-01-P-The-Angler-Production-Turnaround.png),** the empty-handed production turnaround, not from CH-01. CH-01 stays the design reference for everything else on this list.

### CH-02 transfer details

- Light skin and honey hair going silver, in two yarn buns.
- Round brass-rimmed glasses.
- An oversized lavender cable knit with pale ribbing.
- Sage felt trousers with stitched seams, and brown felt boots.
- The four seasonal hats as the game's spring, summer, autumn and winter states: rose felt with a flower, honey straw with a green bow, a mulberry knit beret, and a slate-blue knit hat with a pompom.
- The gesture row as animation and expression targets: peering, storytelling with a raised finger, laughing, knitting, raising a teacup, looking over her glasses.
- Pink yarn and needles at her chair.

### CH-03 transfer details

- A plump russet-and-cream felt body.
- A strong upright tuft that carries his silhouette.
- A small painted-wood beak.
- Lavender blanket-stitch on the wing edges.
- His scale on the hat: small enough to perch comfortably.
- The pose row as animation targets: a quick head tilt, a puffed scolding chirp, carrying a sealed letter, clutching a pebble with a guilty look, flight, and sleep with a drooping tuft.

## Wave 2 · Hatchlings, for the growth milestone (§9) and the hatchling material pass

These sheets apply to every family.

- **Material.** Plush felt with a short, even nap and visible pale seam stitching replaces the spiky shell fur.
- **Kept from the current game.** Round chubby proportions with a big head, dark oval eyes with a highlight, and soft blush.
- **Growth.** Each family grows Hatchling, then Budling with fuller ears and tail, a faint crescent marking and two felt wing buds, then Bloom.
- **Wings.** One wing in each player's star colour, and a soft glow after dark.

| Sheet (documentation only) | Transfer into the game | Ignore or defer |
| --- | --- | --- |
| [CH-04 · Fox family](CH-04-Fox-Family.png) | Apricot felt with a cream bib and a white tail tip. Bloom ember-moth wings with stitched moon and star motifs, and a tail tip that glows like a lit wick. Poses: curious head tilt, pounce, sweeping tail. | Nothing. |
| [CH-05 · Bear family](CH-05-Bear-Family.png) | Honey felt with stitched round ears and a cream snout and bib. Bloom pressed-leaf wings with stitched veins, and a clover crown. Poses: broad soft paws, slow deliberate step, big stretch. | The puffy tail is drawn larger than a bear's; keep it small, as CH-09's "short tail" shows. |
| [CH-06 · Bunny family](CH-06-Bunny-Family.png) | Pearl felt with pink inner ears. Upright ears as a Hatchling that flop fully as a Budling and Bloom. Dandelion-fluff wings, with seeds drifting at night. Poses: ear twitch, gentle hop, settling down. | Nothing. |
| [CH-07 · Axolotl family](CH-07-Axolotl-Family.png) | Rose felt with three leafy frills on each side and a tapered tail. Bloom frills stretched into translucent gauzy veils; it drifts more than it flies. Poses: happy wiggle, splash, frills fanned out. | Nothing. |
| [CH-08 · Hatchling expressions](CH-08-Hatchling-Expressions.png) | The eight states, carried by eyes, brows, ears or frills and blush, plus each family's sleepy stretch, which is the welcome-back moment. | "Determined" brows read close to cross; soften them toward resolve when animating. The game never shows a hatchling upset with the player. |
| [CH-09 · What the charts change](CH-09-What-the-Charts-Change.png) | See [CH-09 transfer details](#ch-09-transfer-details) below. | Wing colours on the trine, sextile, square and opposition examples: in the game, each wing is always one player's colour (blueprint §9), and the contact sets only the *pattern*. |

### CH-09 transfer details

- Coat tinting from the two egg colours. The sheet shows stronger tints, including blue-grey and sage bears, than the game's current light 22% tint. That is the approved direction, but the family stays recognisable.
- Markings: crescent patch, freckle spots, forehead mark, belly star.
- Tails: short, curled, long sweep.
- Wing patterns by contact type:
  - conjunction: half spots that join into one whole spot when folded;
  - trine: flowing vines;
  - sextile: stitched moons and stars;
  - square: knotted floral, crossed but lovely;
  - opposition: mirrored moons.

## CH-13 · The egg, for the hatching scene and opening polish (§7)

| Sheet (documentation only) | Transfer into the game | Ignore or defer |
| --- | --- | --- |
| [CH-13 · The Egg and the Meeting of Two Stars](CH-13-The-Egg.png) | See [CH-13 transfer details](#ch-13-transfer-details) below. | The small cottage in the vignette is scenery: the real hatching happens at the existing spot by the door. |

### CH-13 transfer details

- A plush felt egg whose two chart colours spiral together, with stitched seams and pale speckle stitching.
- Three warmings: glow and wobble, a stitched crack, then light through the seams.
- The **petal opening** at the hatch, owner approved, replacing the current burst into pieces.
- Two stars, one in each player's colour, spiralling down with braided trails.
- The egg never hints at which family is inside.

## Wave 3 · The player character, for Expanded Character Wardrobe

| Sheet (documentation only) | Transfer into the game | Ignore or defer |
| --- | --- | --- |
| [CH-10 · Player base and skin tones](CH-10-Player-Base-and-Skin-Tones.png) | The base doll turnaround: big round head, short soft body, mitten hands, felt shoes. Eight skin tones from very light to deep, matching the game's existing eight steps, with blush tuned per tone. Face options: freckles, beauty mark, three brow shapes, optional stubble and beard, round glasses. | The brief asked for five brow shapes and the sheet shows three. Add the rest when building, in the same style. |
| [CH-11 · Hair](CH-11-Hair.png) | Sixteen styles with real texture and structure: full Afro, Afro puffs, locs, box braids, twists, cornrows, short coily crop, loose curls, bob, soft waves, high ponytail, fade, undercut, shaved head, long straight, two buns. Seven colours, including the game's lilac and rose. The game's existing five styles are all covered. | Straight and short masculine-presenting styles are thin here. CH-14 fills that gap. |
| [CH-12 · Clothing and accessories](CH-12-Clothing-and-Accessories.png) | Eight outfits in mixed presentations: knit sweater, cardigan with skirt, overalls, waistcoat, sundress, striped tee with shorts, quilted raincoat, winter coat and scarf. Accessories: scarf, bow, beret, sunhat, beanie, the gold star clip (the clip the player already wears), flower clip, round and oval glasses. | No cape is shown, though blueprint §17 lists capes; see [open items](#open-items-for-the-owner). |
| [CH-14 · Hair, second sheet](CH-14-Hair-Second-Sheet.png) (version B) | See [CH-14 transfer details](#ch-14-transfer-details) below. | See [CH-14 transfer details](#ch-14-transfer-details) below. |
| [CH-15 · Clothing, second sheet](CH-15-Clothing-Second-Sheet.png) (version B) | See [CH-15 transfer details](#ch-15-transfer-details) below. | See [CH-15 transfer details](#ch-15-transfer-details) below. |
| [CH-16 · Capes](CH-16-Capes.png) | Six capes for anyone: a felt capelet with a ribbon tie, a hooded wool cloak, a midnight-blue cape embroidered with stars and a crescent, a fringed knitted shawl-cape, a quilted rain cape and a petal-edged spring cape. Fastenings: wooden toggle, brass star clasp, ribbon bow, button loop. The back view and mid-twirl are motion targets for how a cape swings. | The rain cape is drawn close to a buttoned coat; keep it reading as a cape, open at the sides. |

### CH-14 transfer details

**Transfer:**

- Twenty styles, labelled by name only: buzz cut, crew cut, short side part, textured crop with fringe, straight pixie, swept-back short, quiff, middle part with curtain bangs, chin-length bob with blunt fringe, shoulder-length straight, long straight with fringe, wavy shag, wolf cut, low ponytail, top knot, half-up half-down, high-top fade, 360 waves, bantu knots, two-strand twist-out.
- Five facial-hair options: moustache, goatee, short boxed beard, full beard, sideburns.
- The yarn-strand treatment for straight hair.

**Owner-noted inaccuracies to disregard:**

- **Colours.** The platinum swatch is missing and the silver-grey swatch is drawn as pale blonde. Keep all ten colours the brief specifies: natural black, soft black-brown, ash brown, chestnut, copper red, golden blonde, platinum, silver-grey, lilac, rose.
- **Two-strand twist-out.** It is drawn as intact twists. The model shows the defined curl pattern of unravelled two-strand twists.

**Further sheet-versus-brief differences, found in the audit:**

- **Straight styles drawn textured.** Several styles the brief specifies as straight or wavy are drawn with tight curls: buzz cut, crew cut, swept-back short, quiff and wolf cut, and to a lesser degree the curtain-bangs middle part. The brief governs the inventory (owner constraint, November 27), so the models offer these as straight or wavy styles.
- **Skin tones.** The heads cluster in the medium-brown range.

**Implementation:**

- Preserve the full eight-step skin tone range.
- Every hairstyle, hair colour and facial-hair option is independently selectable, with no gating by gender or by any other option.

### CH-15 transfer details

**Transfer:**

- Ten outfits in mixed, unlabelled presentations: hoodie with joggers; flannel shirt with jeans; button-up with sweater vest and pleated trousers; turtleneck with corduroy trousers; jumpsuit; pinafore over a striped top; puffer vest over a long-sleeve tee with cargo shorts; track jacket and trousers; pyjamas with slippers; gardening smock with sunhat.
- Shoes: sneakers, ankle boots, sandals, Mary Janes, wellies, loafers.
- Accessories: bucket hat, baseball cap, headband, scrunchie, small hoop earrings, pendant necklace, backpack, crossbody satchel, bow tie, suspenders.

**Disregard (owner noted):**

- The typographical artifact in the "Small hoop earrings" label.
- The gardening smock's resemblance to a pinafore. The model keeps a distinct smock silhouette: a loose, sleeved, front-buttoned or pull-over work garment with pockets, clearly unlike the pinafore.

**Implementation:** maintain the full range of skin tones, hairstyles and presentation combinations from the brief, regardless of how the sheet distributes them. No clothing, shoe or accessory is gendered.

## Waves 4 to 6 · The rest of the cast (all eleven sheets generated and owner approved, November 28, 2026)

Specifications, the Established/Proposed split and prompts are in the [brief](Character-Concept-Brief.md#character-specifications--ch-17-to-ch-27). The handoff is [here](Character-Design-Studio-Handoff-Residents.md). Every sheet keeps the turnaround band clean for the Asset Workshop's crops. The Meshy exception above applies unchanged: only the turnaround views of the stage being modelled go to Meshy, and the game supplies all colour and texture. Components drawn on a sheet are separate pieces.

| Sheet (documentation only) | Milestone · priority | Transfer into the game | Ignore or defer |
| --- | --- | --- | --- |
| [CH-17 · The Gardener](CH-17-The-Gardener.png) | Moon garden (§10) · P1 | Knotted indigo head wrap with cream dots and silver-streaked coils; rust knit under a marigold scalloped apron with a moon-phase hem; clay trousers and sage clogs. Separate: head wrap, trowel, copper watering can, seed tray. Six poses and four expressions as animation targets. | The face reads younger than the specified fifties; carry age through the silver coils and posture. |
| [CH-18 · The Cartographer](CH-18-The-Cartographer.png) | Illustrated map folio (§17) · P1 | Blue-black side braid with pencils; cream shirt, teal pocketed vest, indigo trousers; embroidered meridian scarf. Separate: map tube, folio, compass, pencils, scarf tails. Poses and expressions. | Nothing. |
| [CH-19 · The Mothkeeper](CH-19-The-Mothkeeper.png) | Lanternwood (§18) · P1 | Locs with a plum ribbon and beads; wide-sleeved indigo felt coat with a moth-embroidered lining, plum knit, grey trousers. Separate: lantern and pole, notebook, ribbon and beads. The arms-raised pose as the moth-landing target. | The front view's coat is lighter grey-gold; the indigo of the other views governs. The overlapping lantern label. The lantern glow tint study: the game renders the glow. |
| [CH-20 · Juniper](CH-20-Juniper.png) | Orchard residents (§18) · P1 | Copper curls with pencil, leaf and stem; apple-rose patched overalls over a honey-striped knit; odd sage and tan wellies. Separate: harvest basket, apple, stem, pencil. Poses and expressions. | Nothing. |
| [CH-21 · Bramble](CH-21-Bramble.png) | Bramble's Workshop (§18) · P2 | Walnut flat cap, white hair and soft silver beard; plum-and-forest flannel, tan tool-loop apron, crossed suspenders. Separate: cap, tool roll, chisel, hammer, knife and sheath, pencil. Bright brass tools for Button's thefts. | The caption sits bottom right; the standard position is bottom centre. |
| [CH-22 · Mallow](CH-22-Mallow.png) | Little Bakery (§18) · P2 | Honey-brown wavy bob; scalloped pink bandana cap; cream pinafore, butter-yellow knit, dusty-pink trousers. Separate: cap, mitts, pastry tray, recipe book, rolling pin. | The window vignette's frame and the bowl and table in the poses: scenery, not components. |
| [CH-23 · Clover](CH-23-Clover.png) | Expanded Destinations & Residents (§18) · P2 | Two Afro puffs with twig and leaf; tan explorer's vest over a striped knit; corduroy shorts; apple-rose wellies. Separate: satchel, magnifier, notebook and pencil, pressed leaves, twig, leaf. | The "Gentle tendernss" label typo. The small creature held in the tenderness expression: never a collectable. |
| [CH-24 · Peregrine](CH-24-Peregrine.png) | Wandering Path, orchard music (§18) · P2 | Dark waves greying at the temples with the bell braid; patchwork felt coat in mustard, brick, teal and plum; long cream scarf. Separate: lute, scarf tail, bell braid, paper strips and pencil. | The stone wall under the seated pose. The second expression's grey shading. The smudged "Lute" label. The coat is drawn closed and long; keep it open at the front with a split hem for the rig. |
| [CH-25 · Fern](CH-25-Fern.png) | Mushroom Hollow (§18) · P2 | Red-brown toadstool hat with cream spots and gills; ochre scalloped poncho; moss trousers and green wellies. Separate: hat, basket, hand lens, brush. | The components row is drawn twice; use either. |
| [CH-26 · Nettle](CH-26-Nettle.png) | Secluded garden gate (§18) · P3 | Bristly silver-brown hair; nettle-green coat with a stitched thorn hem and the secret lavender star lining; mulberry gloves; rose earmuffs. Separate: earmuffs, gate latch, teapot and cosy, gift parcel. | The grey shading on two expression panels. The coat's open collar: the spec's buttoned-to-the-chin look governs. The stone step in the tea pose. |
| [CH-27 · Wisp](CH-27-Wisp.png) | Far-side mysteries (§18) · P3 | Floating teardrop with a curling tuft, stacked scalloped periwinkle layers, pearl face and frayed fringe; fixed amber glow, never chart-coloured. Separate: tuft, fringe, gauze layers. Dimmed, resting and brightened glow states. | The tan sleeping creature in the last pose: a stand-in for a hatchling, never a design. The glow studies: the game renders the glow. Rigging of a floating figure is an Asset Workshop decision. |

Mr. Birdsong has no sheet by design (§11).

## Notes for implementation

All the sheets share the game's established face language: dark oval eyes with a highlight, soft blush and simple mouths. They also share its rounded doll proportions, so the rebuild is a material and silhouette upgrade, not a redesign.

Wave 3 (CH-10 to CH-12), CH-14, CH-15 and CH-16 cover the player character.

Implementation picks each wave up with its milestone:

- The Hatchling stages (wave 2) first, then the egg (CH-13).
- Wave 1 with Living World Foundation.
- The Budling and Bloom stages (wave 2) with §9 growth.
- Wave 3, CH-14, CH-15 and CH-16 with Expanded Character Wardrobe.

The [Meshy Character Pass](../../Meshy-Character-Pass.md) sets this order.



**Governing constraints (owner, November 27, 2026):**

- The sheets are approved visual references only.
- The approved blueprint and the Character Concept Brief stay authoritative for feature scope and customization inventories.
- No clothing, hairstyle, facial hair or accessory is gender-gated.
- The Celestial Folkcraft identity and the player character's proportions are preserved.
- Materials and textures are always the game's own: no sheet pixels reach the game. 3D shapes may come from Meshy under the exception above, which the owner confirmed on November 27, 2026.

## Open items for the owner

These came out of the continuity audit on November 27, 2026. They are recorded here, not resolved, because each needs an owner decision.

1. **Runtime geometry and the Meshy exception.** *Resolved November 27, 2026:* the owner confirmed Meshy is used. The constraint about independent construction applies to materials and textures, not to Meshy shapes made under the exception.
2. **Milestone order.** *Resolved November 27, 2026:* the owner approved the reordered Meshy pass. The order is: Hatchling stages, the egg, the residents with Living World Foundation, Budling and Bloom with §9 growth, landmarks, then the player character. The blueprint's build order is updated to match.
3. **The player character in the Meshy pass.** *Resolved November 27, 2026:* the player character gets a Meshy base body with Expanded Character Wardrobe. The approach for hair and clothing is decided when that work starts.
4. **Capes.** *Resolved:* the owner added CH-16 to the brief on November 27 and approved the sheet on November 28, 2026.
