# Astral Bloom · Refinement blueprint

**Approved concepts · November 24, 2026**  
**Next playable milestone:** Walk from the cottage to the dock, meet the angler, and discover the existing frog at dusk.

[Play Astral Bloom](https://astral-bloom.neptune-archives.workers.dev/) · [Project README and developer handoff](https://github.com/sonomaserena/astral-bloom/blob/main/README.md) · [Playable world reference](https://github.com/sonomaserena/astral-bloom/blob/main/prototype/world/README.md)

## Where the game stands

Astral Bloom is a cozy synastry game. Two birth charts shape a hatchling and furnish its round, twelve-house home. Solo play is the default. An optional invite lets two people visit the same garden from their phones. Outdoors already has a pond, creatures, changing light, seasons, and symbolic weather. The bond book and field journal reward discovery. Indoors, players can already inspect planetary furniture and the threads connecting it.

Serena’s play observation drives this pass: after walking beyond the cottage, trees, and bugs, the world starts to feel empty. The house could also use objects that make it feel like *this particular hatchling* lives here. The approved direction gives players places to seek out, residents to recognize, and keepsakes worth revisiting. Keep the low-stimulation design, optional sharing, and creature that welcomes you back after any absence. Difficult chart aspects give the creature quirks. Relationship scores, predictions, guilt, and streak pressure would work against the game.

## Build order

| Priority | Deliverable | Why here |
| --- | --- | --- |
| First playable pass | Fishing dock, angler, and one dusk frog encounter | Test whether a short walk feels worthwhile before populating the whole planet. |
| Next | **Our Chart** and the **Go inside / Go outside** shortcut | Make the game’s main reference and navigation accessible on every visit. |
| Following refinements | Finish the outdoor loop, resident voices, behavior explanations, certificate, and cottage keepsakes | All are approved. Their internal order is flexible. |
| Opening polish | Design the logo early. Finish the animated title and return flow later. | The web game can use this before an App Store release. |

## First playable pass · An evening at the dock

From the cottage, a little light on the dock gives the player somewhere to walk. At the existing pond, an angler quietly fishes and untangles their line. When the player taps them at dusk, the angler pauses. Example dialogue: *“Hear that? Little fellow under the dock. He always starts before I’ve packed up.”* The player can investigate the frog and make the existing field-journal discovery. A small shift on the bench to make room for the hatchling gives the resident a life beyond delivering hints.

**Phone playtest:** Set the existing time control to dusk. Starting at the cottage, can a player spot the dock, walk to it, tap the angler, follow the clue, and find the frog? Try it again with sound muted. Check the encounter at another time of day so the angler’s line makes sense when the frog is absent. The design question for Serena is simple: would you walk back tomorrow to see what the angler is doing?

## Approved feature details

### 1. A garden you can navigate by sight

Complete a loop from **cottage → fishing dock → stargazing hill → orchard → cottage**. Give adjacent places glimpses of one another. The dock lantern catches the eye from home, the telescope’s silhouette draws the player uphill, and the orchard makes a recognizable route back. Leave quiet walking space between them. Start with two residents, the angler and the stargazer, each with somewhere to be and something to do.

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

## Continue in another chat

The repository is private. With GitHub access, open `sonomaserena/astral-bloom` on `main` and read the README first. The playable world is in `prototype/world/`, the shared chart calculations are in `prototype/hatch/chart.js`, and the optional two-phone garden uses `server/worker.js` with the `astral-bloom-gardens` D1 database. Changes to game or server files on `main` trigger the Cloudflare deployment workflow. Check the current code and recent changes before deciding what remains.

**Paste this with the blueprint attached:**

> I’m continuing Astral Bloom, my live cozy astrology game. This blueprint records the refinements I approved and the intended build order. Use it as our starting point. Check what’s already implemented and pick up at the first unfinished milestone. If we’re starting from the November 24 handoff, focus on the dock, angler, and dusk frog encounter. Keep the rest queued. If you can’t access the private repo, tell me which specific files you need for that milestone. Keep progress updates short and distinguish what I can play from what’s still planned.
