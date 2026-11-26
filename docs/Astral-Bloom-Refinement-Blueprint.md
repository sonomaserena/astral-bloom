# Where Stars Hatch · Refinement blueprint

**Approved concepts · November 25, 2026**\
**Next recommended playable milestone:** Original character voices (§2), with independent Voices mute. The orchard and outdoor loop are accepted by the owner as of November 26, 2026; see [orchard closeout](Orchard-Milestone.md). The remaining refinements are approved in flexible order; voice implementation is staged on a non-triggering branch; browser verification, deployment and physical-device acceptance remain pending. See [Original Character Voices](Original-Character-Voices-Milestone.md). Resource-first release staging applies. Stargazing Hill passed full checked deployment and received owner iPhone acceptance on November 26, 2026; see [autonomous development handoff](Autonomous-Development-Handoff.md). Serena has playtested the landscaped planet, Our Chart and the door shortcut on her iPhone, confirmed the practical globe map works, and reported that the deployed HUD works beautifully. The HUD passed checked release and received positive device feedback; the complete itemized physical acceptance walkthrough has not been independently documented. Verification & Release Efficiency is provisionally accepted; see [maintenance closeout](Verification-Release-Efficiency.md).

[Play Astral Bloom](https://astral-bloom.neptune-archives.workers.dev/) · [Project README and developer handoff](https://github.com/sonomaserena/astral-bloom/blob/main/README.md) · [Playable world reference](https://github.com/sonomaserena/astral-bloom/blob/main/prototype/world/README.md)

**Title.** The game will be called **Where Stars Hatch**, approved by Serena on November 25, 2026. Astral Bloom was the working title, and another cozy game already uses it. Before the rebrand, check the new name against the App Store, Google Play, Steam, itch.io, domains, social handles and trademark databases. Until the rebrand is scoped, the build, the live site address, the repository and the links below keep the Astral Bloom name, so saved gardens and invite links keep working. Don’t keep “Astral Bloom” as an in-world term either. The growth stage names stand on their own.

## Where the game stands

Where Stars Hatch is a cozy synastry game. Two birth charts shape a hatchling and furnish its round, twelve-house home. Solo play is the default. An optional invite lets two people visit the same garden from their phones. Outdoors already has a pond, creatures, changing light, seasons, and symbolic weather. The bond book and field journal reward discovery. Indoors, players can already inspect planetary furniture and the threads connecting it.

Serena’s play observation drives this pass: once you walk past the last grass and trees, the character can keep walking across a bare sphere. The first dock pass added a working encounter within sight of the cottage and left that stretch of the planet empty. The house could also use objects that make it feel like *this particular hatchling* lives here. The approved direction gives players places to seek out, residents to recognize, and keepsakes worth revisiting. Keep the low-stimulation design, optional sharing, and creature that welcomes you back after any absence. Difficult chart aspects give the creature quirks. Relationship scores, predictions, guilt, and streak pressure would work against the game.

## Whole-planet landscape requirement

The cottage garden is one neighborhood on a walkable globe. Ground cover, trees, and other landscape features should extend through both hemispheres, including the far side and the stretches between destinations. Vary their density. A quiet clearing can have low grass underfoot and trees at its edges. A player who wanders off the path should still feel that someone designed the ground ahead.

Move the existing pond, dock, angler, lily pads, and frog together. The walk should take the player over the curve of the planet and out of sight of home before the dock lantern comes into view. From the bench, the player should feel they have arrived somewhere distinct. Preserve the working daytime clue, dusk and rain encounters, and field-journal discovery.

### Acceptance walk on a phone

1. Leave the cottage at normal walking zoom. Watch where the front door disappears and where the pond first comes into view. At the dock, turn back toward home and check that the cottage is beyond the horizon.
2. Continue past the pond, cross the equator, reach the far side, and circle back to the cottage. Leave the marked route and try a second heading. If the grass and trees end in a hard band followed by an expanse of bare sphere, the landscape milestone is still open.
3. Check the route in daylight so the ground is easy to inspect. Return at dusk with sound muted and follow the angler’s clue to the frog. This checks that the encounter still works in its new home.

## Build order

| Priority | Deliverable | Why here |
| --- | --- | --- |
| Live | Fishing dock, angler, and dusk frog encounter | The later landscape pass moved the encounter beyond the cottage horizon. |
| Live, playtested by Serena | Landscape the globe and move the pond encounter over the horizon | Complete the whole-planet acceptance walk above. |
| Live, playtested by Serena | **Our Chart** and the **Go inside / Go outside** shortcut | Make the game’s main reference and navigation accessible on every visit. |
| Live, confirmed by Serena | Add the practical globe map | Use live landmark positions so the map follows changes to the garden. |
| Live, positive device feedback | **Mobile Interface & HUD Harmonization** · Integrated Pocket Toolbar | Checked release and responsive regressions passed; detailed physical checklist remains a separate follow-up. |
| Verified, provisionally accepted | Verification & Release Efficiency | All gates passed; faster elapsed release, runner usage tradeoff documented. |
| Live, playtested by Serena | **Stargazing Hill** | Telescope landmark, Mrs. Birdsong, chart-linked dialogue and map marker passed checked release and owner device acceptance. |
| Live, accepted by Serena | **Orchard — complete the outdoor loop** | All automated gates passed; iPhone screenshots confirm orchard, path and map. Owner agreed to close the milestone. |
| Staged; verification pending | **Original character voices (§2)** | Give the existing cast distinct optional invented sounds; preserve readable silent dialogue and separate mute. Stage on a non-triggering branch. |
| Following refinements | Behavior explanations, certificate, cottage keepsakes, synastry encounters, Garden Orrery, book endings, the hatchling’s growth stages (section 9), the small reasons to come back (section 10), the first residents (section 11), cottage comforts (section 12), and the prototypes in section 14 | All are approved. Their internal order is flexible, except that the Bloom Day cake needs the stargazing hill and orchard from the outdoor loop. |
| Opening polish | Check that Where Stars Hatch is available, then design its logo. Finish the animated title and return flow later. | The web game can use the logo before an App Store release. |
| Before launch | Rebrand from Astral Bloom to Where Stars Hatch | Scope it across the game, site, store listing, shareable images and documents. Keep saved gardens, invite links and deployment working. |
| Later paid expansion | The Observatory · $5.99 once per garden | Ship the complete free game first and assess voluntary return and sharing before building the expansion. |
| Later paid unlock | More gardens · price to be decided | One complete garden stays free. See the release plan. |

## First playable pass · An evening at the dock

As the player crests the rise on the approach to the pond, a little light on the dock draws them to the water. At the existing pond, an angler quietly fishes and untangles their line. When the player taps them at dusk, the angler pauses. Example dialogue: *“Hear that? Little fellow under the dock. He always starts before I’ve packed up.”* The player can investigate the frog and make the existing field-journal discovery. A small shift on the bench to make room for the hatchling gives the resident a life beyond delivering hints.

**Phone playtest:** Set the existing time control to dusk. After leaving the cottage behind, can a player discover the dock, tap the angler, follow the clue, and find the frog? Try it again with sound muted. Check the encounter at another time of day so the angler’s line makes sense when the frog is absent. The design question for Serena is simple: would you walk back tomorrow to see what the angler is doing?

## Approved feature details

### 1. A garden you can navigate by sight

Complete a loop from **cottage → fishing dock → stargazing hill → orchard → cottage**. Spread these destinations around the globe. Reveal each one along the way: the dock lantern appears as the player approaches the pond, the telescope’s silhouette draws them uphill, and the orchard makes a recognizable route back. Leave quiet walking space between them. Start with two residents, the angler and the stargazer, each with somewhere to be and something to do. The stargazer is Mrs. Birdsong (section 11).

Mrs. Birdsong sets up her telescope before sunset. **“What did you notice about our charts?”** prompts one observation grounded in the players’ actual synastry. **Show me** opens the wheel with the two placements highlighted. Let her notice patterns and hatchling habits. Players decide what those patterns mean to them.

### 2. Original character voices

Pair brief, invented squeaky phrases with readable dialogue when tapping residents, other player characters, or the hatchling. The touchstone is the conversational rhythm of Animal Crossing. Give the game its own sounds: low, bubbly notes for the angler, rising whistles for Mrs. Birdsong, a scolding chirp for Button, a sleepy trill or interrupted-puddle squeak for the hatchling. A separate **Voices** mute lets players keep music and garden sounds. All dialogue and clues should work silently. The staged first pass covers the angler, Mrs. Birdsong and the hatchling; Button remains deferred. Existing shared-player avatars have no dialogue/tap encounter in the current world, so no new interaction is introduced here.

### 3. Our Chart, always within reach

Keep **Our Chart** one tap away indoors and outdoors. **Wheel** is for exploring. Tap a planet for its placement or an aspect line to highlight both ends. **List** is for reading the complete synastry, including each person’s planets, signs and degrees, houses where known, and aspects with their orbs. Identify which person owns each placement. Use the same chart calculation for both views and identify details that depend on an unknown birth time.

Make the full chart available from the beginning. The bond book keeps its own discovery pacing. Offer **Save chart image** and **Share** with a preview and a choice of which names and birth details appear. Someone should be able to share a wheel without disclosing either person’s birth information or granting access to the shared garden.

### 4. A Certificate of Hatching and a lived-in cottage

Give each hatchling a **Certificate of Hatching** with its name, hatch date, portrait, two star marks in the players’ colors, and a tiny footprint signature. Keep it in the bond book, offer a downloadable copy, and frame it near the cottage door. The two star marks are the pair’s celestial emblem, made from the two charts’ elements and aspect types and never from degrees, so nobody can work backward from it to a birthday. The same emblem hangs on the cottage door. Use the actual hatch date when available. For older gardens, omit an unknown date rather than substituting the day the player reopens the game.

Keep planetary furniture and aspect threads readable as chart features. Add personal objects around them: a favorite cushion for the hatchling, a shelf for keepsakes, and a vase where the first flower someone leaves you can be displayed. The cottage should feel personal in solo play, too. The certificate and cushion give it that character from the start.

### 5. “Why did my hatchling do that?”

After an observable chart-linked behavior, tapping the hatchling can reveal one warm line, such as *“There’s that Mars streak again.”* **See the connection** opens the actual aspect behind the behavior in Our Chart. Use the same information that caused the behavior. Ordinary idle actions can have ordinary responses. Discovering this link should work for a first-time astrology player and stand up to inspection by someone who reads charts.

### 6. An easy way through the door

Put one button in a consistent screen position. Outside it reads **Go inside**. Inside it reads **Go outside**. Keep walking to the cottage or tapping its door as another way through. Check both floors, solo play, and an invited player’s phone.

### 7. A title screen that welcomes returning players

Create a recognizable Where Stars Hatch logo once the name has cleared its checks. For the finished opening, let two stars trace the mark in a short, skippable animation. **Play** starts the first visit. **Return to garden** resumes a saved one. The first tap can start the existing lullaby if sound is enabled. For the web release, put **Return to title** in the menu and preserve the garden when the player uses it. A dedicated Exit button or a long opening video is unnecessary for this version.

### 8. Mobile Interface & HUD Harmonization

**Approved direction · Integrated Pocket Toolbar.** Serena’s November 25 iPhone Safari playtest confirmed that Our Chart and the cottage shortcuts work and that the chart looks good. The portrait world interface needs a dedicated polish pass: floating action pills crowd the time/weather and location cards, the door shortcut intersects a discovery notification, and overlapping text appears across an open Bond Book page. The chart screen also has excess space above the wheel and a clipped house-frame selector label. Preserve the working features and the chart’s visual design.

Build this milestone immediately after the practical globe map so all four core actions can be accommodated together. Replace the scattered world action pills with a compact, bottom-centered **Integrated Pocket Toolbar**, styled as an enchanted pocket inventory. Use rounded ivory surfaces, lavender outlines, original illustrated icons, readable short labels, and restrained motion. The toolbar contains Our Chart, the context-sensitive Go inside / Go outside action, Bond Book with its current discovery counter, and Globe Map once implemented. Keep the door action in the same slot in every world scene, and preserve one-tap access to Our Chart, the door, and Bond Book when movement controls are collapsed. Make the map available where appropriate to its navigation design. Do not require opening a secondary menu for these core actions.

Coordinate the toolbar, movement controls, compact time/weather and location cards, notification region, and contextual panels through a shared responsive layout. Reduce redundant movement instructions and excess HUD padding. Reserve a separate notification region so discoveries remain readable without covering actionable controls. When a book, chart, or modal contextual panel is open, suppress unrelated world overlays where necessary and prevent world labels or notifications from painting through the panel. Investigate and fix the Bond Book text overlap rather than assuming its cause. Restore the world interface when closing a panel without changing the player’s position, floor, or discovery state. Retain existing discovery pacing, physical navigation and controls. Keep these core interface improvements free.

In Our Chart, tighten the vertical spacing so the wheel appears sooner and ensure the selected house-frame name is readable at phone widths. Preserve both rings, all chart information, the Wheel and List views, ownership labels, aspect interactions, and existing export/privacy behavior.

**Phone acceptance:**

- Test portrait iPhone Safari with browser chrome both expanded and collapsed; respect safe-area insets and maintain comfortable tap targets. Check compact phone widths, larger phones, landscape, and desktop for responsive regressions.
- Walk outdoors, visit the far side and dock, and test both cottage floors with controls expanded and collapsed. Open Chart, Book, Map (where applicable), and the door shortcut. Confirm that the toolbar and HUD do not intersect or obscure each other, movement controls, important gameplay text, or interactive panels.
- Trigger discovery notifications while walking and near the cottage. Open a planetary object panel, Bond Book and Field Journal, Our Chart Wheel and List, and the map. Scroll the books and chart; confirm no overlapping world text, clipped labels, inaccessible close buttons, or toolbar bleed-through. Check that the toolbar returns correctly on close.
- Verify the chart remains one tap away with controls collapsed, the door shortcut remains consistent, the Bond Book counter is accurate, the map follows the live landmarks, and existing interaction and save-state tests still pass. Validate the checked build and deployment, then repeat the portrait walkthrough on a physical iPhone; report emulated coverage separately.

Exact icon artwork, responsive breakpoints, and pixel dimensions are implementation decisions to settle during the polish pass. Maintain the quiet garden aesthetic and use the smallest amount of screen space consistent with legibility and easy touch access.

### 9. Growing up · Hatchling, Budling, Bloom

**Approved direction.** The creature’s life runs egg, hatchling, budling, bloom. It first grows, then it blooms into a small fairy hybrid of its own family. Every stage is free and earned through play. Growth is never paid, timed, or lost, and the creature never shrinks back. The stage names follow a flower’s own life, so they don’t depend on the game’s title.

**The silhouettes.** From the first visit, a pencil mark on the cottage doorframe shows the hatchling’s height, next to where the Certificate of Hatching hangs. Above it, two faint dotted lines show how tall it will get. At the top is a soft shadow of its future shape, with its own family’s ears and tail and, unmistakably, wings. The silhouettes are there to make players curious, and play is all it takes to reach them. Each stage adds a dated pencil mark. Use the real date, and for older gardens omit a date that isn’t known.

**Budling.** The hatchling grows once the players have found the bond book pages for all of its quirks (three in nearly every garden). Understanding it lets it grow into itself. Pages found by either player in a shared garden count. The growth happens off-screen. The hatchling falls asleep on its cushion, and on the next visit it wakes with its sleepy stretch and it’s bigger. Its ears come in fully, so the bunny’s stubby ears flop all the way down and the bear’s round out. Its tail fills in and its markings come through. This is where the hatchling’s chart-made individuality shows. The chart engine already works out markings from the Moon and a tail from Mars, and the world doesn’t draw either yet. Draw them at this stage, then add the traits nothing sets yet: its eyes, the way it moves, and its own small sound. Keep the existing trait assignments rather than reassigning them. Two soft wing buds appear on its back, one in each player’s star color, and they twitch when it’s happy. Nothing explains them. The Budling can now carry things, which opens the next part. Gardens that already meet the trigger grow on reopening.

**The Bloom Day cake.** After the Budling’s first morning, the round cellar hatch with the glowing seam finally opens. Inside is a recipe card written in both players’ star colors. Every ingredient comes from the two charts and from somewhere on the planet:

- **One for each person’s Moon**, by the element of its sign. A fire Moon means honey from a hive on the stargazing hill. An earth Moon means an apple from the orchard, an air Moon means dandelion sugar from the clearings, and a water Moon means dew off the pink lily at the dock.
- **Petals for the two Venuses**, picked from the flower patches in the colors of each person’s Venus element (peach, sage, butter, or lavender).
- **A secret ingredient from the strongest contact**, the same contact behind the hatchling’s favorite spot. The type of contact decides how players get it. For a trine or a sextile, it lies on the trail where the hatchling stops. For a conjunction, the hatchling has had it under its cushion all along. For a square, it’s tangled in the angler’s line, and the player and hatchling work it loose together. For an opposition, it’s split into two halves on exact opposite sides of the planet. The player walks to one, and the Budling carries the other home.

Hard aspects make the fetching fussier, never the cake worse. Every ingredient needs a source in every season, so nobody waits for the right month, though a seasonal version can be prettier. The recipe uses signs and aspects, not houses, so it works when a birth time is unknown. Save each found ingredient so players can leave and return at their own pace. **See the connection** on the secret ingredient opens the contact in Our Chart.

**The party.** Players bake the cake in the cottage woodstove while the kettle goes. The angler and the stargazer come up the path. Two candles stand on top, one per person, in their star colors. When the hatchling blows them out, the two flames rise and circle it the way the two stars fell together to make the egg, so the opening plays back. Petals close around it like a bud and open on the Bloom. In a shared garden each person lights their own candle, and the hatchling waits until both are lit, even if they’re lit a day apart. A solo player lights both.

**The Bloom.** Each family blooms its own way. The fox gets dusky ember-moth wings, and the tip of its tail glows like a lit wick. The bear’s wings look like pressed leaves, and it wears a small crown of clover. The bunny’s wings are dandelion fluff that sheds a seed when it lands. The axolotl’s frills stretch into see-through veils, so it drifts more than it flies. One wing carries each person’s color, and the strongest contact paints the pattern. For a conjunction, each wing holds half a spot, and the halves become one whole spot when it folds them. Patterns for the other contact types are implementation decisions in the same spirit. After dark the Bloom glows softly, lighting the player’s walks to the far side. Its wings also open a new layer of the field journal: high nests and branches it can now reach, and shooting stars it can follow.

### 10. Small reasons to come back

**Approved direction.** These give players something new on a return without asking anything of them. Missing one costs nothing, nothing wilts, and nothing counts days in a row.

- **Retrograde days and real-sky holidays.** The game already reads the real sky on the device, so the calendar can schedule small events. During Mercury retrograde, the hatchling sometimes walks backward, the letters with the nodding quill end up in the wrong nook, and the radio picks up yesterday’s song. A full moon sits in the pond. The real meteor showers, such as the Perseids in August and the Geminids in December, fill the falling-star page. Label these as today’s sky, separate from the pair’s synastry, and present them as play rather than prediction.
- **The Moon garden.** A small bed by the cottage. Whatever a player plants blooms in the color of the sign the Moon was in that day. The Moon passes through all twelve signs in about four weeks, so ordinary visits slowly fill a zodiac bed that doubles as a record of the days the players came. On the day the Moon crosses either person’s birth Moon, which happens about once a month, the planting gives a rare double bloom. Growth takes a little real time, and nothing dies.
- **Squares become sweaters.** Indoors, square aspects are already a tangle of yarn. Let players untangle it a loop at a time with a short drag and wind it into yarn in the two planets’ colors. The yarn becomes scarves and tiny hats for the hatchling, so a pair with lots of squares ends up with the best-dressed creature. Mrs. Birdsong does the knitting, and the finished pieces hang in the Dressing Nook (section 12). **See the connection** opens the square in Our Chart. Accessories stay on through every growth stage.
- **What it did while you were gone.** Every return opens on a small scene chosen from the sky that passed while the player was away. Footprints in the snow lead to the pond, a half-eaten apple sits on the stairs, or the hatchling is asleep in the fishbowl nook after a misty Neptune morning. It pairs with the sleepy stretch. The creature never missed anyone. It was busy, and finding out what it got up to is the pull. Scenes fit any length of absence and never suggest neglect. The hatchling can leave short diary lines in its own voice, such as *“Today I tried to catch the Moon in the pond. It would not fit in my pocket.”* Once there are residents, they can mention what it got up to. Nothing is lost and nobody is cross.

### 11. Mrs. Birdsong, Button and a small cast

**Approved direction.** These sections come from Serena’s creative expansion proposal, reviewed November 25, 2026. Mrs. Birdsong is the stargazer from section 1. She is grandmotherly, eccentric and observant, in oversized knits, round glasses, gardening boots and a hat that changes with the season. She lives on the stargazing hill with her telescope, her knitting and firm opinions about tea. Aim for roughly 70 percent everyday stories and humor and 30 percent guidance, so her wisdom lands when nobody expects it. She does the knitting that turns square yarn into sweaters, so there is no separate tailor.

Mr. Birdsong is always “just around.” Leave a second teacup, enormous slippers and an unfinished crossword by her chair. Never confirm whether he is magical, absent-minded or simply elsewhere. *“He went to fetch the Moon. I told him we already had one.”*

**Button** is her bird. He perches on her hat, interrupts conversations and steals shiny things lying around the world. In a shared garden he carries the berries, flowers, shiny stones and letters between the two players, so there is no separate postmaster. He never takes a gift one player left for the other.

The first cast is the angler, Mrs. Birdsong and Button. Add residents only after these land: the Gardener with the Moon garden, the Cartographer delivering the illustrated map, and the Mothkeeper after that. Residents can read the same contact from their own lives, with Mrs. Birdsong talking about time and the angler about patience, and never as a verdict on the relationship.

**Writing note.** Her family lines work because the second sentence turns to something ordinary. *“My granddaughter brought her girlfriend over for tea last spring. Lovely girl. Terrible at baking, though.”* Keep that move in all her dialogue.

### 12. Cottage comforts · The Dressing Nook and quiet affection

Put the **Dressing Nook** in the hatchling’s corner, beside its cushion and keepsake shelf: a mirror, tiny hangers and a knitted rug. It is not a thirteenth room, and the twelve house nooks stay as they are. Any clothing fits any creature. Start with four reactions: the hatchling looks up trying to see its hat, snuggles into a scarf, disappears inside an oversized sweater, and greets its own reflection.

Affection is a pleasure, never upkeep. Start with petting, where each family reacts its own way, brushing, and sitting together, which outdoors becomes lying in the grass watching clouds. Tucking in and reading belong to the bedtime ritual in the book endings. Add no hunger, hygiene or happiness meters, nothing that drops while the player is away, and no points for each touch. A creature that would rather chase a butterfly than be brushed is showing personality. Baths, tea and toys can come later.

### 13. Quiet belonging

Queer people exist in this world, are loved, have families and lead ordinary lives without explaining themselves. That belonging is part of the world, never an unlock or a campaign, and subtlety must not make anyone invisible. Much of it is already true in the game: chart math never asks for gender, solo play is complete, sharing is private by default, and the look picker has no gender in it. Add optional pronouns for the creature, an optional label for the bond (friends, partners, family or anything else), and free, reversible renaming. Never infer gender or sexuality from charts, names or looks.

Let it show in the world the way it shows in life: dawns in pale blue, pink and white, wildflowers and butterflies in pride colors, resident couples and families of different shapes, and Mrs. Birdsong mentioning that her grandson chose his own name. Exports, invitations and shared images must not reveal personal details or relationships, with particular care for younger players.

### 14. Prototype next

- **The name in stars.** At hatching, a constellation spells the creature’s name. Renaming is free and reversible, and shared gardens need a clear way to agree on a name. Keep the current name generator so no existing hatchling is renamed.
- **Our Song.** Each chart gets a short musical phrase. The two phrases braid together over the egg, and the full piece plays at the Bloom Day party. Difficult aspects sound different, never worse.
- **Photo mode,** after the toolbar pass. Hide the interface, offer a few simple frames, and save photos to the book. Photos and exports never show birth details unless the player chooses to include them.
- **A wish jar on the hill.** A shooting star can prompt an optional private wish, folded into a paper star in a jar in the cottage. Wishes are never granted or predicted.
- **A message in a bottle at the dock.** One player writes a note and sets it on the pond, and the other finds it. In solo play the bottle washes back up on a later visit.
- **A second layer of the field journal,** built from what the world already has: a rainbow snail in the rain, a mirror pond at the real full moon, the whispering tree on breezy weather days, and a music box in the orchard once it exists.

**Writing note for the whispering tree.** The tree talks about its own life, mostly weather, squirrels and birds, and the meaning arrives sideways. *“Some trees grow sideways toward the light. They are still growing.”* Lines addressed straight to the player tip into poster territory, so keep them rare. *“You may change your name. The sky will learn it”* is the model for the rare direct one.

## Synastry throughout the world

**Design direction from Serena.** Give players short things to do on a visit and a longer project they can return to. Let encounters take their details from the two charts. From a meaningful discovery, Our Chart should open at the relevant contact or house overlay, with the owners, placements and orb where applicable. Ordinary wildlife can still be wildlife. Today's transit weather and the pair's enduring synastry should be labeled separately. Birth-time-dependent tasks need an aspect-based alternative when either time is unknown.

### Short encounters in the free game

- **On the trail · Follow a habit.** Hatchling habits are the main discovery on ordinary walks. Follow the hatchling to an object, see what it does, and tap **See the connection** to open the contact that actually triggered the habit. Each behavior offers one playful interpretation and leaves room for players to recognize their own bond.
- **At the dock · Tune the floats.** The angler lends you two painted floats. Turn one around a circular tackle tin to match the angle of a contact between your charts. A square sits a quarter-turn apart. A visible snap invites you to inspect the actual angle and orb in Our Chart, even with sound muted.
- **At home · Deliver a Mercury letter.** Carry one person’s Mercury letter to the room for the house it occupies in the other chart. Turn the letter over to reveal where the other person’s Mercury lands in the first chart. Offer this encounter when both readings have the required birth data. Otherwise use an aspect-based encounter.
- **On the hill.** Keep the stargazer’s chart observations and direct link to Our Chart. The standalone telescope quiz is cut. Players can inspect exact orbs in Our Chart.

### Across visits · The Garden Orrery

Build a working tabletop model in the cottage. Choose a real contact you care about, find its two planet pieces through encounters, and place them on separate rings. Turn the rings to recreate the contact and replay the garden memory attached to it. The first pair makes a working keepsake. Further pairs add memories. Save each stage so players can leave and return at their own pace. Solo players can finish everything, and invited players can contribute asynchronously.

### Free book endings

- **Field Journal.** Completing it earns a naturalist’s wall plate. Choose favorite discoveries to display in the cottage.
- **Bond Book.** Completing it lets the player bind an illustrated edition, choose its cover contact, and write a personal dedication.
- **Both books.** At bedtime, choose one field discovery and one chart contact to weave into a story for the hatchling. Replay the ritual with other combinations. Give already-complete gardens their rewards on reopening and keep the books browsable afterward.

**Map timing.** Use the world's actual landmark positions as the source. Once Our Chart and navigation are in place, add a simple player-facing globe locator with the player, cottage, and discovered destinations. An undiscovered place can remain a silhouette. Finish the illustrated map when the hill, orchard, and paths settle. The map should inherit landmark moves. Follow the practical map with the approved Mobile Interface & HUD Harmonization milestone in section 8; the map action joins the Integrated Pocket Toolbar.

**First design test.** Try two different chart pairs at the same location. The action, clue, or outcome should change in an observable way, and opening Our Chart should explain why. For an initial slice, use the dock with one pair whose selected aspect is a square and one whose selected aspect is a trine.

## Held for later · From the creative expansion proposal

These ideas are approved in spirit and wait until the core game and the first cast have landed. Add more residents only after Mrs. Birdsong, Button and the angler work, then knocks at the cottage door and residents chatting with one another. Keep keepsakes to one scrapbook rather than three new books: it absorbs the Book of Little Things, the garden time capsule and the anniversary retrospective on the real hatch date. Hold the other shared activities, such as the picnic, two-part melody, friendship bracelet, treasure trail, paper lanterns, flower arranging and shared storybook. Also hold the living ecosystem, planet decorating (which must keep the chart-generated furniture layout), the traveling visitor (with no premium random rewards), resident traditions and the Lantern Festival, Mrs. Birdsong’s Lost and Found (filled with whatever Button has stolen), and companion widgets for a native app. Rare chart-pattern markings can come later too, with one rule: every pair gets one signature mark, so no creature is the plain one.

**Left out:** public garden showcases, because of moderation work and privacy risk for younger players; a wishing well, which would be a second wish mechanic; a tailor, postmaster and traveling stargazer as separate characters, since Mrs. Birdsong and Button cover them; a curated name pool that would rename existing hatchlings; and “Astral Bloom” as an in-world term.

## Release plan and paid Observatory expansion

**Version one is a complete free game.** Ship full chart access, basic chart saving and sharing, the two-phone garden, the Garden Orrery, both book endings, the joint bedtime ritual, and all of the hatchling’s growth stages with their silhouettes. Checkout comes later. Before building the expansion, look for players voluntarily returning to place a second planet pair or showing their first keepsake to someone.

**Growth stays free.** Don’t charge for the Budling, the Bloom, or the last stage alone. The creature’s growth is the heart of the game, and paying for it would leave every free player’s hatchling small and wingless, which breaks the rule that the creature never guilts anyone. A paywall after the Bloom Day cake would feel like holding the creature hostage, and silhouettes that turn out to be paywalled read as bait. The Bloom is also the moment players are most likely to share, and voluntary return and sharing are the signals this plan waits for before building the Observatory. Paid content adds to the game and never finishes something the free game started.

**The Observatory costs $5.99 once per garden.** One purchase unlocks the space for the owner and their invited person. In the Observatory, choose a discovered encounter and a real chart contact, arrange the stars into a constellation, and attach its story. Keep it in the garden’s night sky, revisit it together or asynchronously, and export an illustrated keepsake. For example, a player can draw the dusk frog in stars and pair it with their Mercury letter. Preserve the chart data behind each creation. Once the creature has bloomed, it flies up into the Observatory’s night sky and perches among the constellations the players have made. Before then, it watches from the window and joins them once it has wings.

**More gardens · a later paid unlock.** The game currently keeps one garden per device. Astrology players rarely stop at one pairing, so let a player keep several gardens on one shelf, each with its own pair, hatchling, and optional invite: a partner, a best friend, a celebrity crush. One garden with the complete game stays free. Set the price later, and make sure that switching gardens never mixes birth data or shared-garden access between them.

**Introduce the expansion after the first Orrery pair.** Let the player place the pair and enjoy its memory uninterrupted. Once the expansion is available, offer an optional Observatory preview the next time they inspect the model. Use their own completed pair in the preview so they can see what the purchase adds.

## Continue in another chat

The repository is private. With GitHub access, open `sonomaserena/astral-bloom` on `main` and read the README first. The playable world is in `prototype/world/`, the shared chart calculations are in `prototype/hatch/chart.js`, and the optional two-phone garden uses `server/worker.js` with the `astral-bloom-gardens` D1 database. Changes to game or server files on `main` trigger the Cloudflare deployment workflow. Check the current code and recent changes before deciding what remains.

**Paste this with the blueprint attached:**

> I’m continuing Where Stars Hatch (the repository and live site still use the working name Astral Bloom), my live cozy astrology game. This blueprint records the refinements I approved and the intended build order. Use it as our starting point. Check what’s already implemented and pick up at the first unfinished milestone. Keep the rest queued. If you can’t access the private repo, tell me which specific files you need for that milestone. Keep progress updates short and distinguish what I can play from what’s still planned.
