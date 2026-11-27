# Celestial Genome · Integration plan

**November 27, 2026 · Recommendations provisionally adopted by the owner as working defaults; she will confirm them on a considered reading.** Agents may plan and prepare against them. Treat any slice's implementation, and every item in §7, as still subject to her review and acceptance in the normal way. This plan reconciles the owner-approved [Genome and Commerce Direction Addendum](Genome-and-Commerce-Direction-Addendum.md) with the repository at `1242bab` (the same commit the addendum's author reviewed), the [Refinement Blueprint](Astral-Bloom-Refinement-Blueprint.md), the [North Star Charter](North-Star-Charter.md) and the [Celestial Folkcraft specification](Celestial-Folkcraft-Visual-Production-Specification.md). The creative direction is approved. What this document proposes, and what still needs Serena's review, is the order of work, the architecture, and a short list of decisions. It changes no code, starts no milestone and reorders nothing in the blueprint's build order. The Celestial Folkcraft second pass remains the active milestone, awaiting the owner's iPhone playtest.

## 1. What the game's creature actually is today

The live creature is much simpler than the docs around it suggest, and that turns out to be good news.

`AB.creature()` in `prototype/hatch/chart.js` computes a family from the two charts' combined elements, a name from a seeded syllable generator, two egg colours (one from each person's dominant element), a body and belly palette, ears from Venus, markings from the Moon, a tail from the Mars contact, three quirks and a favourite contact. The world (`buildCreature(fam, tintA, tintB)` in `prototype/world/world.js`) draws only three of those things: the family, a 22% tint of the coat toward the first egg colour and a 15% tint of the fur tips toward the second, and the name. Ears, markings, tail and the body palette are calculated and thrown away. The retired hatch sketch in `prototype/hatch/app.js` did draw them, but `tools/build_site.py` bundles only the world, so no live player has ever seen their creature's ears, markings or tail.

The save (`astralbloom.world.v1` in localStorage) holds the two birth records, the look, the found pages, the field journal, the hatched flag and the share state. It does not hold the creature. Every time the page loads, the creature is regenerated from the births. The shared-garden server stores the births too, and an invited guest's phone regenerates the creature independently. No growth stage, certificate or cushion exists yet.

So the addendum lands on ground where every current hatchling is still a hatchling, nothing has grown, and most of the genetic vocabulary has never been shown. The genome can define almost everything fresh, provided it leaves alone the three things players have actually seen.

## 2. Six findings from the code

I ran the real chart engine over 4,000 random chart pairs (1950–2005 births, mixed latitudes and time zones, one in five with an unknown time) to test the addendum's assumptions against the generator as it stands. The script lives outside the repository; the numbers below are its output.

**There is no saved creature, so any edit to `creature()` silently changes every creature.** This is the single most important fact. It also makes the addendum's requirement ("no silent regeneration… use a legacy phenotype adapter or saved snapshot") a precondition for every other genetics change, not a late migration task. There's a second, subtler reason to snapshot. Older saves without a pinned UTC instant are converted with the browser's own time-zone database, and astronomy runs on `Math.sin` and friends, which aren't guaranteed bit-identical between Chrome's and Safari's engines. The name seed is `Math.round(A.lon.moon * 1000 + B.lon.venus * 7919)`, so a rounding boundary or a time-zone database update could, rarely, give the owner and an invited guest different names for the same creature. Determinism is a property we test. The snapshot is the creature's identity.

**Swapping the two people changes the creature.** In the sample, swapping A and B changed the name in effectively every pair (3,993 of 4,000), the unrendered body palette in three quarters, and the unrendered ears in about a third. The family never changes, because it sums both charts. The rendered tint swaps roles, so the coat leans toward the other person's colour. The addendum's order-independence rule therefore applies cleanly to new creatures only. Existing names and tints must be frozen as they are.

**Venus ears don't fit the family bodies.** The current rule assigns ears by Venus element (`horns`, `bear`, `bunny`, `fins`), regardless of family. About 60% of creatures would get another family's ears: a bunny with fins, a fox with bear ears. The blueprint already asked for this audit (§17). Because these ears were never rendered, they can be reinterpreted without any visible change (see §3).

**Family ties quietly favour the fox.** About 0.8% of pairs tie exactly on combined elemental weight, and the sort resolves ties in object-key order: fire, then earth, then air, then water. Legacy creatures must keep this. New creatures need the transparent tie-breaker the addendum asks for. A wider point: 17% of pairs (672 of 4,000) have their family decided by less than one weight point, and a known birth time adds two points through the Ascendant. Correcting a birth time later can flip a creature's family. §16 already requires corrections to be explicit and previewed, and the genome makes the question of what happens to the creature unavoidable (decision 7 below).

**The outer planets make subspecies depend on birth decade.** The addendum computes subspecies from modality within the winning element. Done naively, with the existing weights, the twelve subspecies ranged from 6.4% to 10.4% of creatures against an even 8.3%. Uranus, Neptune and Pluto spend years in one sign, so everyone born in the mid-eighties carries a fixed-sign Pluto in Scorpio. Leaving those three out of the modality tally narrowed the range to 7.0%–9.4%. The chart engine already excludes outer-to-outer contacts from synastry for the same generational reason. The same reasoning applies to the genes the addendum gives those planets: keyed to sign, a group of friends born a year apart would share all three. Keying them to aspects between the outer planet and each person's personal planets makes them individual again.

**Hatchlings can't rely on ears to show their subspecies.** The addendum puts the subspecies silhouette at the hatchling reveal. Blueprint §9 has the ears "come in fully" at the Budling, when the bunny's stubby ears flop all the way down. Both can hold, but each subspecies needs a hatchling-stage cue beyond its adult ears: the Twinbunny's paired head tufts, the Cloudbunny's wispy coat, the Sunfox's rounder face, the Twilight Axolotl's pointed tail. The silhouette prototype (slice G4) has to prove these read at phone size before anything else is modelled.

## 3. The architecture

The addendum's five layers (chart, genome, expression, rendering, growth and discovery) fit the codebase as separate pure modules beside the existing ones, with the world consuming their output rather than computing traits itself.

**The refinement principle.** Design every v1 gene as a refinement of the v0 category it replaces. The Moon still decides freckles, blush or spots, and v1 decides which kind of freckles. Mars still decides nub, curl or spiky, and v1 decides the shape of the curl. Venus still decides an ear category by element, and v1 turns that element into one of four ear styles within the creature's own family, so a water Venus gives a fox its own frill-like ear tufts rather than an axolotl's fins. A legacy creature and a new one then obey the same rules, the blueprint's "keep the existing trait assignments" holds literally, and the Starprint never has to explain why an old creature follows different laws.

**What's frozen for legacy creatures.** Only what players have seen: name, family (including the fox-first tie rule), the two egg colours and their tint roles. Everything else is derived under v1 from stable inputs. A `legacy-v0` snapshot records the frozen fields with `rules: "v0"`, written on first load after the update and never recomputed.

**Subspecies for existing creatures.** Every live creature is a hatchling, and growth hasn't shipped. Rather than changing an existing hatchling's silhouette overnight, let it grow into its subspecies at the Budling, the moment §9 already sets aside for "chart-made individuality." New creatures show their subspecies cue at hatching. Nothing anyone has seen changes without a growth moment to carry it. This is the transparent handling of optional new traits that the addendum asks the owner to approve (decision 1).

**Canonical pairs and attribution.** For new creatures, each chart yields a stable contribution, derived from placements rather than raw birth records. The pair is ordered by comparing the two contributions, so swapping the inputs produces the same genome with the personal attributions swapped. The test is exact: `genome(A, B)` equals `genome(B, A)` with A and B exchanged in every trait record. The two-person colour contributions keep belonging to the right person. Contribution fingerprints are re-identification material and stay on the device. They never appear in a Starprint, a share image or analytics.

**The trait record.** Each record holds both candidate variants, the source person and placement (or the interacting contact), the rule ID and version, the resolved expression, an uncertainty flag, the stage or condition, and a written rationale whenever a tie or fallback decided it. The Starprint's text is generated from these records, so it can't explain a trait with anything other than the rule that made it.

**Uncertainty.** Without a birth time, the Ascendant doesn't exist and the Moon may have changed sign during the birth day. Rising-sign facial genes then use a labelled symbolic stand-in, the Sun's sign, matching the solar-house convention the game already uses. Moon genes are flagged uncertain when the Moon changes sign during that local day, and the Starprint says so in plain language. A symbolic trait is a complete trait, not a lesser one.

**Shared gardens.** Today the guest regenerates the creature. Under the genome, the owner's device creates the snapshot and the shared garden stores it with the rules version, in an additive D1 column. Both phones then show the same creature, whatever their engines or cached bundles.

**Rendering.** `buildCreature` becomes four family rigs with named sockets (ears, tail, cheeks, crown, wings, frills) and continuous parameters (proportion, fluff, gloss, glow). A subspecies is a set of silhouette parameters plus socket choices. Markings and pigment belong in vertex colour or a small generated texture on the existing body, not in new meshes. Shell fur is the expensive element: each furry part draws about a dozen shells, so new furry parts need a draw-call budget measured on a real iPhone.

**Breeding later.** Because each record keeps both candidate variants and each chart's contribution is stored separately, a future descendant can combine contributions from two creatures and let a carried variant resurface. Nothing more needs building for breeding now.

## 4. Where the player-facing systems live

**The Starprint** belongs to the creature, so it should open from the creature: a Starprint action when you tap the hatchling, and a Starprint page inside the Bond Book, which is already the creature's book and already sits in the Pocket Toolbar. A fifth permanent toolbar slot would crowd the portrait HUD that took a full milestone to settle, and Controls is where actions go when they're secondary. The helix icon still marks it wherever it appears. This is decision 4.

**The Codex** is the one genuinely new book, and it earns its place because it spans gardens, while the Bond Book and Field Journal belong to one garden. The Lineage Atlas and the basic Laboratory become views inside it, which keeps the blueprint's rule against redundant journals. The Codex opens from the garden shelf or title screen, since it's about all your universes.

The Codex has an ethical problem that needs solving at design time. One garden is free. If the Codex counts only creatures you own, "1 of 12 subspecies" becomes a progress bar that only purchases can fill, and a collection grind aimed at garden slots, which is exactly the pressure the addendum forbids. The fix is to make the Codex a naturalist's notebook of observations rather than a register of ownership. Running a free pair preview in the Lab draws a pencil sketch on that subspecies' page. Visiting an invited garden lets you sketch from life. Your own creatures get the full illustrated plate. Progress counts understanding (rules observed, interactions traced), and every page can be reached free (decision 5).

**The Laboratory's free pair preview** can drift into partner-shopping ("which friend makes the cutest creature?"). The safeguards are the ones the blueprint already holds: no ranking, no "best match," no sort by anything evaluative, and the same warmth for every result. Hypothetical births stay on the device and are never uploaded.

**The Observatory** keeps its approved design, memory constellations made from encounters and contacts, and contains no genetics. All deep genetic tools live in the Advanced Laboratory. Then no tool is sold twice, and each purchase is easy to describe (decision 6).

## 5. Development sequence

**Revised emphasis (adopted November 27).** The heart of this direction is Serena's: a real celestial genome and twelve recognizable subspecies whose traits players can trace back to the two charts. That core is the priority, and it reaches players through growth. The Starprint is its first player-facing form, and also the cheapest test of the owner's hypothesis that astrology-minded cozy players will be drawn in by decoding their creature. The larger research layer (Codex, Lineage Atlas, free and Advanced Laboratories) stays approved in spirit but waits behind a playtest gate after G6, so it is built in response to evidence rather than ahead of it. The aim is a creature players can't stop looking at, never a compulsion loop (North Star Charter §3).

Two tracks run side by side. The world track continues exactly as the blueprint orders it: Folkcraft acceptance, then the Living World Foundation, then destinations and residents. The creature track takes the slot growth already holds as interleaved work. Its first four slices are pure logic, tests and an internal tool, so they touch neither the world scene nor anything the Folkcraft pass is changing. The charter supports this: growth is the feature that most strengthens attachment.

| Slice | What it delivers | Depends on | Acceptance |
| --- | --- | --- | --- |
| **G0 · Freeze today's creature** | The current `creature()` logic preserved as a frozen `legacy-v0` function, with golden fixtures for about 200 pairs: the sample couple, unknown times, exact elemental ties, swaps | Nothing | Fixtures match current `main` exactly. A Node-only test in the preflight lane fails if v0 output ever changes. No visible change. |
| **G1 · Rule specification v1** | Exact rules for every row of the addendum's chart-to-gene table, tie-breakers, uncertainty behaviour, the refinement mapping from each v0 field, and a first curated trait library sized for testing, not for the 1.19-billion illustration | G0; owner decisions below | Owner approves the spec. Every rule names its inputs, outputs and fallback. |
| **G2 · Genome engine** | `prototype/hatch/genome.js`: canonical pair, contributions, trait records, expression statuses, stage gates, the v0 adapter. No DOM, no Three.js | G1 | Repeatable output. Exact A/B swap invariance. v0 refinement holds on every fixture. Uncertain inputs flagged. A distribution report shows every subspecies inside the band G1 sets. |
| **G3 · Creature Genetics Lab (internal)** | A developer page: hundreds of deterministic samples, per-trait provenance, distribution charts, incompatibility flags, a rendered lineup | G2 | Never ships in `dist/` (a build check enforces it). Flags every combination the library marks incompatible. |
| **G4 · Four rigs, twelve silhouettes** | Socketed family rigs with greybox morphotypes at hatchling, Budling and Bloom proportions | G2, G3 | Legacy creatures render identically to today. The three subspecies in each family read as different in solid-black silhouette at the creature's real on-screen size at walking zoom. Per-creature draw-call and triangle budget recorded. Physical iPhone check. **Owner visual review before any asset multiplication.** |
| **G5 · Save contract v2** | One migration for the genome snapshot, growth state, observation history, a garden ID, and a container shaped for the garden shelf and §19 export. Shared gardens store the snapshot | G2 | Fixtures from every historical save shape (legacy numeric city, pinned UTC, shared owner, shared guest, unhatched). The v1 save is left untouched until v2 is verified, so rollback is possible. Reload renders identically. Owner and guest see one snapshot. Malformed saves are handled. |
| **G6 · Budling with Starprint** | Blueprint §9's Budling, now expressed from the genome: markings, tail, ears, eyes, Mercury movement and voice, wing buds, legacy creatures growing into their subspecies. Starprint v1 | G4, G5 | §9's trigger is unchanged, and gardens that already meet it grow on reopening. Starprint shows expressed, developing, dormant, conditional and unidentified, with text equivalents, and each trait links to its contact in Our Chart. No raw birth data in any Starprint output. Muted and reduced-motion play work. |
| **G7 · Conditional expression and observation history** | Moonlit freckles and other conditional traits, driven by the world's existing night, weather, season and real full-moon systems. Dated discoveries recorded in the Starprint | G6 | Each condition triggers only under its rule. The status never implies a dormant variant is guaranteed. History survives reload and sharing. |
| **G8 · Bloom Day and the Bloom** | §9's cake, party and Bloom, with family wings individualized from the genome's contact-derived patterns | G6, hill and orchard (live) | All existing §9 rules: year-round ingredients, the two-candle and solo rules, symbolic alternatives for uncertain charts. Each family's Bloom identity is preserved, and its pattern reads even with glow reduced. |
| **Gate · After G6** | A small consented playtest with astrology-minded cozy players, solo players and at least one pair | G6 | Look for players tracing a trait to the chart without being prompted, remembering traits by name, wondering what's still developing, and sharing a Starprint. If those signals appear, G9 and C3 move up. If they don't, refine the Starprint before adding more layers. |
| **G9 · Codex and basic Laboratory (free)** | Cross-garden notebook, free pair previews, basic resemblance across creatures that share a chart | G5, G8 | Totals come from the shipped library. No page requires a purchase. Hypotheticals are visibly distinct and local-only. Nothing ranks a pair. |

After G9 the creature track rejoins the blueprint's launch path. **§19 Preservation & Recovery** is designed inside G5 and completed before launch, since it shares the save contract. Then come the rebrand and First Impression polish, and the complete free game launches. The North Star validation applies at G6 and again at G8. Watch unfamiliar players, including systems-minded ones: do they remember a trait, can they say why it exists, and do they come back curious about what's developing? Feature count is not the measure.

## 6. Commerce sequence

Nothing is sold until the free game is complete, launched and showing voluntary return and sharing, as the blueprint already requires. Then the order follows cost and player value.

**C0 · Entitlements and purchase recovery.** This is the hard part, and it comes first because §19 requires purchase recovery before checkout. Solo players have no accounts, and the addendum forbids requiring one. The workable shape is a purchase tied to an emailed receipt, with the entitlement held on the device and restorable from the receipt or from the garden's §19 export. That needs a payment processor, an entitlements table and a way to send email, and each is a paid service the owner hasn't authorized. One decision belongs here too: a direct processor such as Stripe, or a merchant of record that handles VAT and sales tax on digital goods across countries in exchange for a larger cut. Fees also shape the catalogue. On typical US card rates of about 3% plus 30 cents, a $1.99 accessory loses roughly 18% to fees and a $12.99 laboratory about 5%. Small accessories work better in small sets, or a basket that checks out once.

**C1 · Observatory**, $5.99 once per garden and shared with the invited player, as already designed. It needs only C0 and the Orrery.

**C2 · Garden shelf**, $3.99 / $9.99 / $14.99 / $24.99 working prices. It needs G5's container, lightweight globe thumbnails, and §19's free archive and restore.

These three (Observatory, garden shelf, and a supporter bundle once its contents exist) are the launch commerce set. Everything below them is conditional on evidence of demand and sustainable upkeep.

**C3 · Advanced Genetics Laboratory**, $12.99 account-wide target, if the post-G6 gate shows players want deeper experimentation. It needs G9, and enough depth to justify the price: sandbox, custom hypotheticals, multi-creature comparison, interactive lineage, interaction experiments, saved specimens. "Account-wide" without accounts means "everywhere your receipt is restored."

**C4 · Cosmetic collections and creature accessories.** These depend on systems that are free first and not yet built: the Dressing Nook (§12), the Expanded Wardrobe (§17) and deeper decoration (held for later). A substantial free catalogue has to exist before anything paid sits beside it.

**C5 · Founder Supporter Edition**, after its contents exist, so it sells delivered benefits. The Observatory comes as a voucher the buyer assigns to any garden at any time, and anything already owned is deducted.

**Later, not launch blockers:** Celestial Society membership, personalized physical goods (print-on-demand first, with print files generated on the device and consent for any personal detail), standard subspecies merchandise, and generational breeding.

## 7. Decisions that need Serena

Each has a recommendation. On November 27 Serena adopted all ten as provisional working defaults. They should be confirmed on her considered review before the slice that depends on each one is accepted. None of them is guessed silently into the code.

| # | Decision | Recommendation |
| --- | --- | --- |
| 1 | How existing creatures receive subspecies and the new genes | They keep name, family and colours forever, and grow into their subspecies and new traits at the Budling. |
| 2 | Venus ears versus family anatomy | Keep Venus's element as the ear category, rendered as one of four ear styles within the creature's own family. |
| 3 | Outer planets in subspecies and genes | Leave Uranus, Neptune and Pluto out of the modality tally, and key their genes to aspects with each person's personal planets rather than to sign. |
| 4 | Where the Starprint opens | From tapping the creature, and as a page in the Bond Book. No fifth toolbar slot. |
| 5 | Codex progress | Count observations, not ownership. Every page reachable free. |
| 6 | Observatory versus Laboratory | The Observatory stays genetics-free. All deep genetics belong to the Laboratory. |
| 7 | When a birth-data correction would change the creature | The creature keeps its snapshot. The chart updates. Starprint provenance records that the creature hatched under the earlier chart. A new creature only by explicit choice. |
| 8 | Track structure | Run creature slices G0–G5 alongside Folkcraft acceptance and the Living World Foundation. |
| 9 | G1's distribution band | Set a band for the share of creatures in each subspecies, informed by G2's report. |
| 10 | Commerce infrastructure (at C0, not now) | Processor or merchant of record, email receipts, refund policy, and care for younger players' purchases. |

Prices, the shipped trait library, exact UI placement, and the overlap between bundles stay working targets until each slice reaches them. The addendum already marks them that way.

## 8. Limits of this assessment

No code was changed, built, deployed or playtested to prepare this plan. The distribution and swap figures come from one synthetic sample of 4,000 pairs run in Node against the vendored engine. They describe the generator's behaviour, not real players' charts. Mobile rendering costs are estimates from reading `buildCreature` and the shell-fur builder; G4 measures them on hardware. The Software Foundry profile for this project dates from `6788986` (November 25) and predates the Folkcraft passes, so it should be refreshed before G4's rendering work. Nothing here starts a milestone or grants autonomous scope.
