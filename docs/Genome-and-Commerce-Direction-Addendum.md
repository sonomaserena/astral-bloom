# Where Stars Hatch

## Owner-approved creative and commercial direction

*Recorded from the owner-supplied handoff document (Where Stars Hatch Brainstorm Handoff, .docx) on November 27, 2026, converted to Markdown without editorial change. It is a brainstorm handoff, not a final specification. On review, Serena kept its core ideas (the Celestial Genome, the twelve subspecies and traceable genetics) and adopted the integration plan's recommendations on scope and order as provisional working defaults, to be confirmed on a considered reading. Where this addendum and the plan differ, follow the plan. For the reconciliation with the repository and the proposed sequence, see the [Celestial Genome integration plan](Celestial-Genome-Integration-Plan.md).*

**November 27, 2026 \| Development handoff for ChatGPT, Claude and future collaborators**

**Owner:** Serena Sonoma  
**Project:** Where Stars Hatch (repository and live build still use Astral Bloom)  
**Status:** Direction approved by Serena in a temporary ChatGPT brainstorm. Implementation, testing, detailed pricing and release sequencing remain to be planned in the active development workspace.

### Instruction to receiving models

I am approving all the recommendations from this brainstorm: the expanded creature taxonomy, celestial genetics, player-facing genetic research, experimentation, and the diversified ethical monetization model. Treat this document as my approved creative direction and an addendum to the existing refinement blueprint, not as a replacement for it. Please reconcile it with the current repository, identify dependencies and propose an integrated implementation sequence. Preserve the game’s existing commitments, accepted work and save compatibility. Do not immediately implement every feature, reorder active milestones without review, introduce paid services or deploy simply because this handoff exists. Distinguish my approval of the direction from the technical feasibility and final acceptance of individual implementations.

## 1. The creative thesis

**Give players a world they can miss when they’re away from it.** — Existing North Star Charter

Where Stars Hatch should become a cozy celestial life and genetics simulator: a little universe created from two birth charts, inhabited by an individually recognizable creature that embodies a meaningful human connection. Players can nurture that creature, cultivate its world, discover the logic of its existence, and experiment with the possibilities of celestial life.

The four loops reinforce each other: **Nurture** (attachment), **Cultivate** (worldbuilding), **Discover** (genetic and environmental curiosity), and **Experiment** (creative systems mastery). The intended fantasy is not merely owning an adorable pet, but also feeling like a celestial geneticist or an engineer of magical life.

- Astrology gives players a reason to hatch; genetics gives them a reason to explore; affection gives them a reason to return.
- The emotional connection is primary, compelling gameplay is its delivery mechanism, and artistic excellence amplifies both. Celestial Folkcraft remains the artistic direction.
- Make the creature feel particular to the relationship rather than one of a few predetermined pets. Create opportunities for genuine family resemblance, fan art, comparison, community research and original creature IP.
- The game is about tenderness, curiosity, joy and belonging, not predicting relationship outcomes or judging the people whose charts generated a creature. All genetics are fictional gameplay rules, not claims about human biology or the scientific validity of astrology.

## 2. Four families, twelve subspecies

Keep the four established elemental creature families. Add three distinct zodiac-inspired morphotypes (working term: subspecies) within each. The element determines the base anatomy and contributes to the palette; modality determines the recognizable subspecies silhouette; further genetic traits individualize the creature. Use four modular family rigs rather than twelve completely independent animation systems where feasible.

| **Element / family** | **Cardinal**                                              | **Fixed**                                                 | **Mutable**                                         |
|----------------------|-----------------------------------------------------------|-----------------------------------------------------------|-----------------------------------------------------|
| Fire / Fox           | Aries — Emberfox: flame tuft, pointed ears                | Leo — Sunfox: fluffy mane, rounded golden features        | Sagittarius — Cometfox: swept ears, feathered tail  |
| Earth / Bear         | Capricorn — Mountain Bear: woolly cheeks, horn-like tufts | Taurus — Mossbear: round plush body, botanical details    | Virgo — Blossom Bear: delicate ears, petal features |
| Air / Bunny          | Libra — Silkbunny: drooping ears, silky fur               | Aquarius — Cloudbunny: wispy fur, unusual upright ears    | Gemini — Twinbunny: paired tufts, asymmetrical ears |
| Water / Axolotl      | Cancer — Pearl Axolotl: rounded pearly frills             | Scorpio — Twilight Axolotl: dramatic frills, pointed tail | Pisces — Dream Axolotl: flowing translucent fins    |

Names and visual descriptions are approved starting concepts, not immutable final asset specifications. The zodiac association is the element × modality taxonomy, not a simple Sun-sign assignment. Compute the combined elemental winner using existing weights, then evaluate weighted cardinal/fixed/mutable placements within that element across both charts. Specify transparent tie-breakers and treatment of missing/uncertain birth times. Do not make one modality or family superior to another.

Five layers of identity:

| **Layer**             | **What it determines**                              | **Origin**                        |
|-----------------------|-----------------------------------------------------|-----------------------------------|
| Family                | Fundamental anatomy                                 | Combined element                  |
| Subspecies            | Recognizable silhouette                             | Modality within family            |
| Individual appearance | Colors, eyes, marks, ears, tail, proportions, wings | Inherited genes and interactions  |
| Personality           | Habits, expressions, preferences                    | Synastry and inherited tendencies |
| Lived identity        | Accessories, memories, experiences, environment     | Player choices and play           |

Every pair receives a signature mark and something special. No common/rare/legendary hierarchy, superior genes or inferior relationship outcomes. Unusual is not better. All silhouettes must remain identifiable across the growth stages and genuinely distinct at mobile scale.

## 3. The Celestial Genome engine

Establish a fictional genome from the two birth charts at hatching. Each chart contributes stable individual celestial genes; the paired genome records both contributions and their expression rules. Expand rather than discard the existing chart-derived characteristics. Retain the existing Sun/Moon/Venus/Mars/synastry behavior where already approved; the additional mappings below are extensions that require a detailed rule specification.

| **Chart input**                         | **Genetic influence**                                                 |
|-----------------------------------------|-----------------------------------------------------------------------|
| Combined elemental dominance / modality | Family / subspecies                                                   |
| Each person’s dominant element          | Existing body and accent palette contributions                        |
| Sun                                     | Body proportions and additional primary coloration variation          |
| Moon                                    | Markings, coat patterns                                               |
| Mercury                                 | Vocalization and movement                                             |
| Venus                                   | Ears, frills and decorative features                                  |
| Mars                                    | Tail and physical mannerisms                                          |
| Jupiter                                 | Fluffiness and feature size                                           |
| Saturn                                  | Texture and structural traits                                         |
| Uranus                                  | Unusual morphology                                                    |
| Neptune                                 | Luminescence and translucency                                         |
| Pluto                                   | Pigment depth and distinctive markings                                |
| Rising sign (only if supported)         | Facial characteristics                                                |
| Synastry contacts                       | Trait interaction, personality, wing patterns and meaningful behavior |

### Inheritance and expression mechanisms

- Dominant: one contributed variant is expressed. Recessive-like: a carried variant may be hidden or expressed by a defined rule. Codominant: both contributions appear distinctly. Blended: combine compatible variants, such as colors.
- Conditional: a feature expresses in an environment, such as freckles glowing under moonlight. Developmental: a feature appears at a later growth milestone. Interaction: two genes produce a distinct effect that neither would express alone.
- Preserve a chart-specific signature that can be recognized across different pairings, such as crescent marks, eye tones, vocal qualities or ear mannerisms. Each pairing also has unique features. These are actual traceable rules, not randomly assigned explanations.
- Maintain curated combinations and family-specific anatomy; treat palettes, proportions and effects as constrained components. Avoid ugly, unreadable or anatomically incompatible outcomes. Each individual should look intentionally designed.

An illustrative trait library: 4 families × 3 subspecies × 24 coat colors × 24 accents × 8 eye styles × 6 ear/frill styles × 6 tails × 12 markings × 5 proportions × 10 wing patterns gives 1,194,393,600 theoretical combinations if independently compatible. This is not a promised asset count or diversity claim; correlations, anatomical rules and astrological mappings will reduce actual reachable outcomes. Begin with a smaller curated library and expand after testing.

## 4. Genetics across the creature’s life

Keep the existing Egg → Hatchling → Budling → Bloom sequence. All growth is free, earned through play, never timed, paid, lost or reversed. The genome is stable from creation; discoveries and expression change as the creature grows. Do not alter the established bond-book and Bloom Day cake triggers merely to introduce genetics.

| **Stage**  | **Genetic experience**                                                                 |
|------------|----------------------------------------------------------------------------------------|
| Egg        | Both people’s celestial colors; subtle shell pattern hints                             |
| Hatchling  | Family, subspecies silhouette, basic colors and face; immediate recognizable reveal    |
| Budling    | Full ears/frills, markings, tail, movement, eyes and voice; wing buds                  |
| Bloom      | Family-specific fairy form; individualized wings, signature marks, glow and patterning |
| Post-Bloom | Situational expression, new observations, behaviors and discoveries                    |

Preserve the blueprint’s family Bloom identities: fox ember-moth wings and lit tail, bear pressed-leaf wings and clover crown, bunny dandelion-fluff wings, axolotl translucent frill veils. Add individualized variation within them. Provide evidence of developing traits without spoiling every surprise. A discovered night glow or an emerging wing pattern should be a moment of wonder recorded in the creature’s history, not a monetized reward.

Keep the two-person candle ritual, solo alternative, uncertain-chart alternatives, year-round ingredients, recovery, and shared consent protections described in the blueprint. Do not add real-time waiting, guilt, artificial urgency, absence penalties, or paid rerolls. Use growth and exploration to reveal the creature’s identity rather than forcing grinding.

## 5. The player-facing genetics experience

**The Starprint** — a free, interactive genetic profile accessible from the existing Pocket Toolbar or collapsible Controls via a clearly labeled helix icon. It should feel like an enchanted scientific instrument, a chart and a naturalist’s field journal. Show the creature in the center with its genetic architecture; allow rotation and selection of its physical features, with accessible text equivalents and a link back to the actual chart contact in Our Chart.

| **Example trait**   | **Expression**                     | **Traceable origin**              |
|---------------------|------------------------------------|-----------------------------------|
| Family / subspecies | Fox / Sunfox                       | Fire / fixed modality             |
| Coat / accents      | Lavender / honey gold              | Contributions from the two charts |
| Markings / ears     | Crescent freckles / feathered ears | Moon / Venus rules                |
| Tail                | Spiral plume                       | Mars interaction                  |
| Wing morphology     | Not yet revealed                   | Developmental rule                |
| Luminescence        | Conditional or developing          | Neptune interaction               |

These examples illustrate the interface; the actual feature descriptions must match the implemented genome and distinguish calculated, symbolic and uncertain inputs. The interface should let players inspect inherited variants, trace origin and interaction, and follow expression over time.

| **Status**   | **Meaning**                                                          |
|--------------|----------------------------------------------------------------------|
| Expressed    | Visible now                                                          |
| Developing   | Beginning to manifest                                                |
| Dormant      | Carried but not currently expressed; may appear later under its rule |
| Conditional  | Expresses under specified circumstances                              |
| Unidentified | Not yet observed                                                     |

Provide a dated history of observed expression and discoveries, without exposing raw private chart details in public outputs. The status system must not imply that a hidden variant is guaranteed to express if its rule does not allow it.

**Celestial Codex** — a free persistent discovery journal across eligible gardens. Use illustrated naturalist pages, anatomical sketches, celestial symbols and readable observations. Track discovered families, subspecies, patterns, eyes, marks, wings, interactions and environmental expression. Progress totals (e.g., 5/12 subspecies) should be derived from the actual shipped library, not inflated or time-limited. One journal may contain these views rather than proliferating redundant books; integrate with existing keepsakes and field/bond books.

**Lineage Atlas** — trace relationships among creatures generated with a shared chart, compare inherited signatures, see their distinct gardens and histories. Basic resemblance and trait origins should be free; advanced multi-creature comparison and interactive lineage analysis can belong to the paid lab. Do not imply actual biological family relationships between chart owners.

**Celestial Laboratory** — free basic hypothetical inheritance simulations and chart-pair previews; advanced optional genetic sandbox for deeper experimentation. Let players inspect inherited genes, test dominance and interactions, preview morphology, compare genomes, explore what-if combinations, and save experimental specimens. The player fantasy is creative engineering and discovery. Sandbox changes never overwrite or improve the canonical creature, affect its progression, or make it purchasable as a superior pet. Keep hypothetical specimens clearly distinct from real chart-derived creatures.

**Observatory** — preserve its existing memory-constellation gameplay, chart contact and shareable keepsake. Consider advanced illustrated Starprint exploration here, while the Advanced Genetics Laboratory owns the deep experimental tools. Avoid selling the same tool twice or obscuring which purchase unlocks it.

Actual creature-to-creature breeding, multigenerational pedigrees, hybrid offspring and hidden traits resurfacing in descendants are approved as a possible later direction only. Keep the architecture extensible, but do not build breeding into the initial celestial inheritance milestone or turn the game into an optimization/collection grind.

## 6. Engineering and compatibility requirements

Separate chart calculation, genome generation, phenotype expression, rendering and growth/discovery state. The chart engine continues to calculate placements and synastry; genome rules encode contributions and inheritance; expression resolves visible traits; the renderer constructs a compatible family form; growth reveals traits and records observations. Keep all UI explanations derived from recorded rule provenance.

Recommended contract for implementation planning (field names are illustrative, not an existing schema):

- A versioned stable creature ID, generator/rules version, pair identity and canonical seed; per-chart stable contributions with privacy-safe identifiers; family, modality and inherited variants; expressed phenotype and derivation trace; expression conditions and stages; observation history; separate lived/customization state.
- Each trait record should identify both candidate variants, actual source chart/placement or interaction, rule ID/version, resolved expression, uncertainty flag, stage/condition and compatibility decision. Record the rationale when a tie or fallback occurs.
- Determinism: repeat the same pairing and rule version and get the same genome. For new creatures, use an order-independent canonical pair and deterministic ties; swapping A/B must not change creature identity. Preserve correct personal attribution and intentional two-person color contributions. Seed from stable canonical inputs, not display names, current time or input order.
- Preserve all existing creatures and gardens exactly. No silent regeneration, growth reset or migration-induced appearance change. Use a legacy phenotype adapter or saved snapshot; define explicit versioned migration and rollback behavior. Store enough resolved state to survive future rule updates. Optional new traits for legacy creatures must be handled transparently and approved.
- Respect unknown birth times, chart uncertainty, local-first solo play, optional sharing, withdrawal and recovery. Do not infer a rising sign as known when it is not; use clearly labeled symbolic fallbacks. Keep raw birth records out of analytics, public Starprints and share images. Preserve permissions and don’t expose private invite tokens.
- Use the existing original 3D component approach, accessible mobile UI, muted/reduced-motion play, and Celestial Folkcraft reference-only protocol. No new service, dependency or external asset is authorized by this handoff alone.

Build an internal **Creature Genetics Lab** for developers: generate hundreds of deterministic sample combinations, inspect provenance, review silhouettes and rendering, visualize distributions, and flag incompatibility before release. Include golden fixtures, A/B-swap invariance, repeat generation, family coverage, uncertain charts, old saves, conditional expression, stage triggers, sharing/privacy, lab isolation and mobile performance. Use established browser regressions and release gates; physical iPhone Safari acceptance remains separate from automated coverage.

## 7. Commercial philosophy and free baseline

**Never monetize the player’s love for their creature by withholding something it needs. Monetize the beautiful possibilities that exist because they love it.**

Ship the complete free game first and earn trust. Give players a beautiful, meaningful first garden, every family/subspecies, the full canonical genome and all naturally occurring traits, all growth stages, Starprint, tracking, Codex, basic genetic experiments and pair previews, exploration, relationships, cottage decoration, invited multiplayer, chart access, basic photo/keepsake export, preservation and recovery. Maintain a substantial free cosmetic catalog. No paid trait can be necessary for the creature to be complete.

Later monetization is additive: transparent real-currency prices, permanent entitlements for one-time purchases, previews on the actual creature/world, direct checkout, an evergreen catalog where practical, no incessant store pop-ups. A free player should never have an inferior creature or feel guilty. Provide reliable purchase recovery before checkout.

Never use paid growth or superior genes, paid rerolls/random eggs/loot boxes, paid compatibility scores, artificial energy limits, payment to prevent suffering, paid recovery, data sales, absence punishment, forced ads, obscured premium currencies or manufactured scarcity. Do not monetize raw birth or relationship data. Preserve the existing requirement for the owner and invited partner to access a purchased per-garden Observatory together.

## 8. Approved commercial direction and working prices

Prices are USD working targets approved as part of the brainstorm, not final checkout commitments. Validate willingness to pay, costs, entitlement design and actual purchase behavior before launch; preserve the existing \$5.99 Observatory decision unless the owner changes it.

| **Product**                    | **Proposed price / scope**                               |
|--------------------------------|----------------------------------------------------------|
| Creature accessories           | \$1.99–\$4.99                                            |
| Furniture collections          | \$3.99–\$8.99                                            |
| Planet aesthetic collections   | \$7.99–\$14.99                                           |
| Additional garden slots        | \$3.99 one; \$9.99 three; \$14.99 five; \$24.99 ten      |
| Observatory                    | \$5.99 once per garden; shared with invited player       |
| Advanced Genetics Laboratory   | \$12.99 once, account-wide target (\$9.99–\$14.99 range) |
| Major world expansions         | \$9.99–\$19.99                                           |
| Personalized digital keepsakes | \$2.99–\$9.99; basic exports free                        |
| Founder Supporter Edition      | \$39.99 target (\$29.99–\$49.99 range)                   |
| Physical merchandise           | Product-dependent; see below                             |

Garden shelf: one permanent complete garden free. Additional paid capacity is permanent and reusable; free archiving/restoration of existing gardens, not a payment to rescue a saved creature. Free hypothetical previews before purchasing. Keep garden birth data, memories, entitlements and shared permissions separated. Use lightweight globe thumbnails; no simultaneous 3D worlds. Define how archived gardens reoccupy slots and avoid deleting an existing garden to open one. A shared garden can be a gift. Account-wide paid unlocks must not impose a mandatory account on free solo players; design optional, recoverable entitlement ownership.

Advanced lab: include free Starprint, provenance, developmental tracking, Codex and basic simulations; sell advanced sandbox, custom hypothetical creatures, multi-creature comparisons, interactive lineage visualization, gene interaction experiments, saved experimental specimens and advanced instruments. Do not sell access to the player’s own innate genetic identity. The advanced experience should be substantial enough to justify its price.

### Evergreen cosmetic collection concepts

| **Collection**       | **Contents / target price**                              |
|----------------------|----------------------------------------------------------|
| Moonlit Apothecary   | Botanical shelves, potion bottles, lanterns — \$7.99     |
| Lavender Dream       | Lavender gardens, twilight styling, textiles — \$8.99    |
| Celestial Royalty    | Ornate furniture, crowns, embroidery — \$9.99            |
| Autumn Enchantment   | Pumpkins, mushroom lamps, autumn decor — \$6.99          |
| Ocean of Stars       | Aquatic decor, pearl furniture, water effects — \$9.99   |
| Fairy Renaissance    | Floral architecture, fairy accessories — \$12.99         |
| Cosmic Victorian     | Astronomical instruments, velvet, gothic decor — \$12.99 |
| Enchanted Naturalist | Lab furniture, botanical art, displays — \$8.99          |

All visual collections are optional. No mechanical advantage; preserve readability and performance. Keep previous collections purchasable rather than relying on FOMO; preview how an item will look before purchase.

## 9. Additional revenue streams and launch economics

**Personalized gifting and merchandise.** A player’s unique chart-derived creature is an emotional keepsake and potential anniversary or friendship gift. Begin with low-complexity digital/print-on-demand products before investing in manufacturing. Standard merch can build recognition around the twelve subspecies. Obtain consent for any use of personalized information; keep ordinary in-game keepsakes free.

| **Product**                              | **Illustrative retail price** |
|------------------------------------------|-------------------------------|
| Premium illustrated hatching certificate | \$4.99–\$9.99                 |
| Printed Starprint poster                 | \$24.99–\$39.99               |
| Personalized celestial family tree       | \$29.99–\$49.99               |
| Framed constellation art                 | \$39.99–\$79.99               |
| Hatchling stickers                       | \$9.99–\$14.99                |
| Personalized storybook                   | \$29.99–\$49.99               |
| Creature figurine                        | \$39.99–\$89.99               |
| Standard subspecies plush                | \$24.99–\$39.99               |
| Custom hatchling plush                   | \$79.99–\$149.99+             |

**Founder Supporter Edition (\$39.99 target):** permanent supporter emblem, Observatory, Advanced Genetics Laboratory, three additional slots, decorative cottage collection, digital Celestial Folkcraft art book and optional supporter credit. Specify which garden receives the Observatory and avoid duplicate charges for existing purchases. No exclusive species or genetic advantage. Sell delivered benefits or clearly disclose preorder obligations. The founder story is a genuine creative context, not a pressure tactic.

**Celestial Society (later, optional):** \$4.99 monthly or \$39.99 annually once recurring content is sustainable. Cosmetic collections, decorative instruments, supporter emblems, development journals/illustrations, extra photo tools and merchandise discounts. Collections also available separately; acquired items remain after cancellation. Never require membership to access or maintain a creature or use basic genetics.

### Illustrative gross digital revenue (first 1–2 years after monetized launch)

| **Cumulative players** | **Modest: 3% × \$15** | **Strong: 8% × \$25** | **Exceptional: 15% × \$40** |
|------------------------|-----------------------|-----------------------|-----------------------------|
| 10,000                 | \$4,500               | \$20,000              | \$60,000                    |
| 50,000                 | \$22,500              | \$100,000             | \$300,000                   |
| 100,000                | \$45,000              | \$200,000             | \$600,000                   |
| 250,000                | \$112,500             | \$500,000             | \$1,500,000                 |
| 500,000                | \$225,000             | \$1,000,000           | \$3,000,000                 |
| 1,000,000              | \$450,000             | \$2,000,000           | \$6,000,000                 |

Formula: cumulative players × proportion paying × average total spend per payer. These are sensitivity scenarios, not forecasts, benchmarks, annual recurring revenue or profits. Exclude fees, refunds, tax, acquisition, hosting, labor and other expenses; physical goods require separate unit economics. A niche of tens of thousands is a reasonable ambition, not a guarantee; hundreds of thousands are an upside outcome and one million is not a financial planning baseline. Diversification should increase voluntary spending without extracting more from each free player. Track actual costs and purchasing before expanding.

## 10. Discovery, differentiation and validation

The key distinction is not simply astrology, miniature planets or creature collecting: a personal universe embodies a specific connection, and an inspectable simulation makes that connection’s creature feel unique. Do not compete with larger studios on volume, visual fidelity or sheer world size. Prioritize intimacy and the depth of the creature’s identity.

Build shareable moments into the product: personalized hatch reveal, certificate, creature portrait/Starprint, relationship planet, celestial emblem, Bloom Day, photo mode, personal music and constellations. Encourage players to compare different creatures and shared-chart resemblances, create fan art and share discoveries. Public outputs should omit private details and invite tokens. Browser play without compulsory install or account helps reduce discovery friction. Communicate the premise before requesting two birth records.

The founder’s public background in journalism and media can support narrative craft, community communication and authentic editorial outreach. Where Stars Hatch can be a joyful work by a Black trans creator without requiring the game itself to explicitly center identity or using identity as a marketing obligation. Let the work and respectful treatment of players be the basis of the brand.

Design references for further study (not evidence of our future success): Animal Crossing, Stardew Valley, Tamagotchi, Finch, Neko Atsume, Co–Star, The Pattern, Petit Planet, Niche, Flight Rising, Spore, Pokémon, The Sims, WorldBox. Study their relevant strengths without copying assets or mechanics wholesale. Use the existing blueprint’s differentiation comparisons.

Primary risks: novelty without voluntary return; overextended scope; insufficient meaningful visual variation; high mobile cost; friction before hatching; confusing genetics; loss of saved worlds; unreliable entitlement recovery; weak discovery; visual perfectionism; and overmonetization or an unsustainable business. Validate with unfamiliar cozy players, astrology enthusiasts, solo users, pairs and systems-minded players. Observe unassisted hatching, naming, remembered traits, understanding why traits exist, curiosity about growth, spontaneous sharing, voluntary revisits, and meaningful experimentation. Use privacy-safe aggregates only where appropriate, no arbitrary retention threshold or research gate. Keep the existing Wandering Playtest and owner device acceptance.

## 11. Repository baseline and integration request

Snapshot reviewed: `astral-bloom-main.zip`, archive commit `1242bab080372857ead4e84ac8c5bba00615416d` (Nov 27, 2026). Current main may differ. Relevant inspected sources:

- `AGENTS.md`; `docs/North-Star-Charter.md`: governing priority order and existing development/release guidance. The charter’s numerical weights remain provisional; do not treat the brainstorm’s qualitative scoring as new mandatory thresholds.
- `docs/Astral-Bloom-Refinement-Blueprint.md`: build order, §9 growth, §16 birth data uncertainty, §17 Celestial Folkcraft, §18 living world, §19 preservation, and release/paid Observatory plan. The approved public title is already Where Stars Hatch; preserve the existing rebrand and name-clearance process.
- `prototype/hatch/chart.js`: `chart`, `synastry`, `creature`, `seeded`; elemental weights, ordered body/accent contributions, Venus ears, Moon markings, Mars tail, synastry quirks/favorite, egg colors. Current seed depends on A’s Moon and B’s Venus; it is not pair-order independent. Do not modify legacy generation invisibly.
- `prototype/world/world.js`: `FAMILY_OF`, `buildCreature(fam, tintA, tintB)` and modular family geometry. Current world does not yet render the planned Moon marks and Mars tail variants, as §9 notes. The renderer is a starting point, not proof the full genome architecture is implemented or performant.

### Requested work in the active development workspace

1.  Read the current repository, latest accepted milestone, blueprint, charter, visual specification, relevant tests and active handoff/ledger. Reconcile this approved direction with current implementation; report what exists, what is new, and any conflicts. Do not assume the snapshot is live or deployable.
2.  Finish or preserve the active Celestial Folkcraft refinement and existing accepted milestone work. Plan the genetics architecture early so growth, saves, creature rendering and sharing do not need expensive rewrites. Integrate into the creature-growth milestone sequence rather than diverting the current world pass.
3.  Define the rule/data contract and test fixtures; implement a small internal prototype and evaluate the four rigs/three morphotypes each. Resolve uncertainty, family compatibility, pair order, and legacy preservation. Test mobile-scale silhouettes and rendering before multiplying assets.
4.  Build the canonical genome and free Starprint in bounded slices; connect growth expression, Codex, basic experiments, shared chart resemblance, keepsakes and recovery. Respect the existing living world and growth dependencies. Validate genuine attachment and curiosity, not just feature count.
5.  Complete and verify the free game and preservation/recovery before checkout. After evidence of voluntary return and sharing, sequence Observatory, garden shelf, advanced lab, cosmetic collections and supporter bundle according to cost and player value. Membership, physical products and generational breeding are later directions, not launch blockers.
6.  Update the refinement blueprint and agent guidance through the normal approval process; record design choices and unresolved issues, with concrete acceptance criteria for each slice. Do not treat this document as an autonomous grant. Follow existing regression, checked deployment and owner playtest boundaries. Identify remaining decisions (exact genetics rules, asset library, UI placement, entitlement overlap, pricing validation, and migration) instead of silently guessing.

**Source and limitations:** This handoff consolidates Serena’s explicit approval of the temporary-chat brainstorm and the reviewed repository snapshot. Examples, product names, price ranges, trait counts and suggested field names are design targets; exact implementation and commercial results are not established. No code was changed, deployed or tested in preparing this document, and no live gameplay or purchase behavior was measured. The current project models should independently verify the latest state before implementation.
