# Astral Bloom · Refinement blueprint

**Approved concepts · November 25, 2026**  
**Next playable milestone:** Practical globe map, followed by Mobile Interface & HUD Harmonization. Serena has playtested the landscaped planet, Our Chart and the door shortcut on her iPhone.

[Play Astral Bloom](https://astral-bloom.neptune-archives.workers.dev/) · [Project README and developer handoff](https://github.com/sonomaserena/astral-bloom/blob/main/README.md) · [Playable world reference](https://github.com/sonomaserena/astral-bloom/blob/main/prototype/world/README.md)

## Where the game stands

Astral Bloom is a cozy synastry game. Two birth charts shape a hatchling and furnish its round, twelve-house home. Solo play is the default. An optional invite lets two people visit the same garden from their phones. Outdoors already has a pond, creatures, changing light, seasons, and symbolic weather. The bond book and field journal reward discovery. Indoors, players can already inspect planetary furniture and the threads connecting it.

Serena’s play observation drives this pass: once you walk past the last grass and trees, the character can keep walking across a bare sphere. The first dock pass added a working encounter within sight of the cottage and left that stretch of the planet empty. The house could also use objects that make it feel like *this particular hatchling* lives here. The approved direction gives players places to seek out, residents to recognize, and keepsakes worth revisiting. Keep the low-stimulation design, optional sharing, and creature that welcomes you back after any absence. Difficult chart aspects give the creature quirks. Relationship scores, predictions, guilt, and streak pressure would work against the game.

## Whole-planet landscape requirement

The cottage garden is one neighborhood on a walkable globe. Ground cover, trees, and other landscape features should extend through both hemispheres, including the far side and the stretches between destinations. Vary their density. A quiet clearing can have low grass underfoot and trees at its edges. A player who wanders off the path should still feel that someone designed the ground ahead.

Move the existing pond, dock, angler, lily pads, and frog together. The walk should take the player over the curve of the planet and out of sight of home before the dock lantern comes into view. From the bench, the player should feel they have arrived somewhere distinct. Preserve the working daytime clue, dusk and rain encounters, and field-journal discovery.

**Acceptance walk on a phone**

1. Leave the cottage at normal walking zoom. Watch where the front door disappears and where the pond first comes into view. At the dock, turn back toward home and check that the cottage is beyond the horizon.
2. Continue past the pond, cross the equator, reach the far side, and circle back to the cottage. Leave the marked route and try a second heading. If the grass and trees end in a hard band followed by an expanse of bare sphere, the landscape milestone is still open.
3. Check the route in daylight so the ground is easy to inspect. Return at dusk with sound muted and follow the angler’s clue to the frog. This checks that the encounter still works in its new home.

## Build order

| Priority | Deliverable | Why here |
| --- | --- | --- |
| Live | Fishing dock, angler, and dusk frog encounter | The later landscape pass moved the encounter beyond the cottage horizon. |
| Live, playtested by Serena | Landscape the globe and move the pond encounter over the horizon | Complete the whole-planet acceptance walk above. |
| Live, playtested by Serena | **Our Chart** and the **Go inside / Go outside** shortcut | Make the game’s main reference and navigation accessible on every visit. |
| Next | Add the practical globe map | Use live landmark positions so the map follows changes to the garden. |
| After the practical globe map | **Mobile Interface & HUD Harmonization** · Integrated Pocket Toolbar | Accommodate the map and existing actions together; resolve real-device crowding and overlay defects before adding more interface features. |
| Following refinements | Finish the outdoor loop, resident voices, behavior explanations, certificate, cottage keepsakes, synastry encounters, Garden Orrery, and book endings | All are approved. Their internal order is flexible. |
| Opening polish | Design the logo early. Finish the animated title and return flow later. | The web game can use this before an App Store release. |
| Later paid expansion | The Observatory · $5.99 once per garden | Ship the complete free game first and assess voluntary return and sharing before building the expansion. |

## First playable pass · An evening at the dock

As the player crests the rise on the approach to the pond, a little light on the dock draws them to the water. At the existing pond, an angler quietly fishes and untangles their line. When the player taps them at dusk, the angler pauses. Example dialogue: *“Hear that? Little fellow under the dock. He always starts before I’ve packed up.”* The player can investigate the frog and make the existing field-journal discovery. A small shift on the bench to make room for the hatchling gives the resident a life beyond delivering hints.

**Phone playtest:** Set the existing time control to dusk. After leaving the cottage behind, can a player discover the dock, tap the angler, follow the clue, and find the frog? Try it again with sound muted. Check the encounter at another time of day so the angler’s line makes sense when the frog is absent. The design question for Serena is simple: would you walk back tomorrow to see what the angler is doing?

## Approved feature details

### 1. A garden you can navigate by sight

Complete a loop from **cottage → fishing dock → stargazing hill → orchard → cottage**. Spread these destinations around the globe. Reveal each one along the way: the dock lantern appears as the player approaches the pond, the telescope’s silhouette draws them uphill, and the orchard makes a recognizable route back. Leave quiet walking space between them. Start with two residents, the angler and the stargazer, each with somewhere to be and something to do.

The stargazer sets up before sunset. **“What did you notice about our charts?”** prompts one observation grounded in the players’ actual synastry. **Show me** opens the wheel with the two placements highlighted. Let the stargazer notice patterns and hatchling habits. Players decide what those patterns mean to them.

### 2. Original character voices

Pair brief, invented squeaky phrases with readable dialogue when tapping residents, other player characters, or the hatchling. The touchstone is the conversational rhythm of Animal Crossing. Give Astral Bloom its own sounds: low, bubbly notes for the angler, rising whistles for the stargazer, a sleepy trill or interrupted-puddle squeak for the hatchling. A separate **Voices** mute lets players keep music and garden sounds. All dialogue and clues should work silently.

### 3. Our Chart, always within reach

Keep **Our Chart** one tap away indoors and outdoors. **Wheel** is for exploring. Tap a planet for its placement or an aspect line to highlight both ends. **List** is for reading the complete synastry, including each person’s planets, signs and degrees, houses where known, and aspects with their orbs. Identify which person owns each placement. Use the same chart calculation for both views and identify details that depend on an unknown birth time.

Make the full chart available from the beginning. The bond book keeps its own discovery pacing. Offer **Save chart image** and **Share** with a preview and a choice of which names and birth details appear. Someone should be able to share a wheel without disclosing either person’s birth information or granting access to the shared garden.

### 4. A Certificate of Hatching and a lived-in cottage

Give each hatchling a **Certificate of Hatching** with its name, hatch date, portrait, two star marks in the players’ colors, and a tiny footprint signature. Keep it in the bond book, offer a downloadable copy, and frame it near the cottage door. Use the actual hatch date when available. For older gardens, omit an unknown date rather than substituting the day the player reopens the game.

Keep planetary furniture and aspect threads readable as chart features. Add personal objects around them: a favorite cushion for the hatchling, a shelf for keepsakes, and a vase where the first flower someone leaves you can be displayed. The cottage should feel personal in solo play, too. The certificate and cushion give it that character from the start.

### 5. “Why did my hatchling do that?”

After an observable chart-linked behavior, tapping the hatchling can reveal one warm line, such as *“There’s that Mars streak again.”* **See the connection** opens the actual aspect behind the behavior in Our Chart. Use the same information that caused the behavior. Ordinary idle actions can have ordinary responses. Discovering this link should work for a first-time astrology player and stand up to inspection by someone who reads charts.

### 6. An easy way through the door

Put one button in a consistent screen position. Outside it reads **Go inside**. Inside it reads **Go outside**. Keep walking to the cottage or tapping its door as another way through. Check both floors, solo play, and an invited player’s phone.

### 7. A title screen that welcomes returning players

Create a recognizable Astral Bloom logo. For the finished opening, let two stars trace the mark in a short, skippable animation. **Play** starts the first visit. **Return to garden** resumes a saved one. The first tap can start the existing lullaby if sound is enabled. For the web release, put **Return to title** in the menu and preserve the garden when the player uses it. A dedicated Exit button or a long opening video is unnecessary for this version.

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

## Release plan and paid Observatory expansion

**Version one is a complete free game.** Ship full chart access, basic chart saving and sharing, the two-phone garden, the Garden Orrery, both book endings, and the joint bedtime ritual. Checkout comes later. Before building the expansion, look for players voluntarily returning to place a second planet pair or showing their first keepsake to someone.

**The Observatory costs $5.99 once per garden.** One purchase unlocks the space for the owner and their invited person. In the Observatory, choose a discovered encounter and a real chart contact, arrange the stars into a constellation, and attach its story. Keep it in the garden’s night sky, revisit it together or asynchronously, and export an illustrated keepsake. For example, a player can draw the dusk frog in stars and pair it with their Mercury letter. Preserve the chart data behind each creation.

**Introduce the expansion after the first Orrery pair.** Let the player place the pair and enjoy its memory uninterrupted. Once the expansion is available, offer an optional Observatory preview the next time they inspect the model. Use their own completed pair in the preview so they can see what the purchase adds.

## Continue in another chat

The repository is private. With GitHub access, open `sonomaserena/astral-bloom` on `main` and read the README first. The playable world is in `prototype/world/`, the shared chart calculations are in `prototype/hatch/chart.js`, and the optional two-phone garden uses `server/worker.js` with the `astral-bloom-gardens` D1 database. Changes to game or server files on `main` trigger the Cloudflare deployment workflow. Check the current code and recent changes before deciding what remains.

**Paste this with the blueprint attached:**

> I’m continuing Astral Bloom, my live cozy astrology game. This blueprint records the refinements I approved and the intended build order. Use it as our starting point. Check what’s already implemented and pick up at the first unfinished milestone. Keep the rest queued. If you can’t access the private repo, tell me which specific files you need for that milestone. Keep progress updates short and distinguish what I can play from what’s still planned.
