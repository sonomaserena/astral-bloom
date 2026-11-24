# Astral Bloom — Product Development Blueprint

**Version:** 1.0  
**Status:** Approved foundation  
**Date:** November 24, 2026  
**Tagline:** Every connection has a world of its own.

## 01. Product identity and positioning

Astral Bloom is an astrology relationship application that turns synastry into a living enchanted garden users can explore, interpret, revisit and share. The flagship experience is **The Synastry Garden**. The product combines personalized astrology, environmental storytelling, collectible botanical discoveries and social sharing. Existing relationship astrology apps include The Pattern, AstroMatrix and Overlay; the proposed differentiation is an explorable personalized environment. Market demand and commercial viability remain unvalidated.

The product has three layers: an immediate garden reveal (name, visual, core themes, strengths and tensions), deeper exploration of districts and their symbolic meanings, and an ongoing companion experience with transits, Garden Weather, Aster's notes and reflective prompts. Aim for a first result in under a minute, subject to performance testing.

### Naming shortlist

| Name | Brand personality | Subjective rating |
|---|---|---:|
| Astral Bloom | Enchanting, accessible, celestial | 9.5/10 |
| Venus Grove | Romantic, intimate, mystical | 9.4/10 |
| The Synastry Garden | Immersive, descriptive, distinctive | 9.2/10 |
| Fated Flora | Playful, mysterious, memorable | 9.0/10 |
| Celestial Conservatory | Elegant, sophisticated, expansive | 8.8/10 |
| Amor Astra | Romantic, luxurious, timeless | 8.7/10 |
| Starcrossed | Dramatic, youthful, romantic | 8.5/10 |
| Astral Eden | Mythological, otherworldly | 8.5/10 |
| Evervenus | Feminine, whimsical, brandable | 8.4/10 |
| The Garden Between | Poetic, intimate, literary | 8.3/10 |

Astral Bloom is the approved working brand; trademark, domain and social handle availability must still be checked. The Synastry Garden is a flagship experience rather than a restriction on future natal products.

## 02. Feature map and user experience

**Journey:** Landing page → enter two sets of birth details and select relationship type → garden reveal → explore districts, consult Aster or inspect chart details → share or save → My Conservatory (saved gardens, transits, memories).

### Garden districts

| District | Meaning | Astrological inputs |
|---|---|---|
| Heart Orchard | Affection, tenderness, romantic expression | Venus, Sun, Moon |
| Wild Grove | Attraction, passion, magnetism | Venus, Mars, Pluto |
| Moon Pool | Emotional connection, comfort, vulnerability | Moon and personal planets |
| Lantern Path | Communication and intellectual connection | Mercury |
| Thorn Maze | Friction and recurring tensions | Challenging Mars, Mercury, Saturn aspects |
| Hidden Gate | Trust, boundaries, intimacy | Saturn, Neptune, Pluto |
| Forgotten Ruins | Transformation, unresolved patterns, symbolic karmic themes | Pluto, Saturn, lunar nodes |
| Horizon Terrace | Aspirations, commitment, growth | Jupiter, Saturn |

### Signature mechanic: astrological botany

| Planet | Botanical signature |
|---|---|
| Sun | Sunflowers and golden trees |
| Moon | Moonflowers and water lilies |
| Mercury | Lavender and winding vines |
| Venus | Roses and peonies |
| Mars | Crimson poppies and thornbushes |
| Jupiter | Fruit trees and wisteria |
| Saturn | Ancient oaks and winter ivy |
| Uranus | Bioluminescent flora |
| Neptune | Dreamlike orchids and mist |
| Pluto | Black hellebores and deep roots |

Planets determine flora; aspects determine interactions; aspect strength influences prominence; elements influence terrain and atmosphere; transits introduce temporary environmental changes. The Garden Bible defines the creative system in detail.

### Expansion and engagement

The product can support lovers, crushes, friends, family and creative collaborators; future modes may include Lovers' Garden, Friendship Garden, Family Garden, Shadow Garden (breakup reflection), Inner Garden (natal only), and symbolic karmic exploration. Avoid claims of predestined partners or twin flames as facts. Optional guide styles (Botanist, Oracle, Matchmaker, Archivist, Witch) are future concepts, subordinate to Aster's canonical characterization.

Retention features include evolving gardens, Garden Weather, daily or weekly transit notes, journal prompts, saved memories, a timeline, garden comparisons, collectible flora, architecture and creatures, day/night changes and ambient audio. Social hooks include named garden archetypes, rare-feature discoveries, comparison cards and shareable portraits. Examples of intended organic content: comparing gardens with an ex and a crush, discovering a dramatic Venus–Pluto grove, or sharing unusual communication-zone symbolism. Social features must preserve privacy and avoid exploiting romantic anxiety.

## 03. MVP and commercial model

The first release should prioritize low financial risk and a complete core experience. The vertical slice is smaller than the initial public MVP: one demonstration archetype and four districts before expanding to the full set of eight.

| Feature | Initial public MVP | Later |
|---|---|---|
| Birth information entry | Yes | |
| Accurate planetary and aspect calculations | Yes | |
| Personalized garden and archetype name | Yes | |
| Eight explorable districts | Yes | |
| Personalized interpretations | Yes | |
| Shareable portrait | Yes | |
| Saved gardens on device | Yes | |
| AI Garden Keeper chat | | Yes |
| Live transit changes | | Yes |
| Premium subscriptions | | Yes |
| Ambient audio | | Yes |
| Native mobile apps | | Yes |

### Proposed technical architecture

| Component | Proposed technology |
|---|---|
| Hosting | Cloudflare Workers |
| Source code | GitHub |
| Application | Mobile-first progressive web app |
| Planetary calculations | Astronomy Engine, subject to validation |
| Interpretations | Curated rule-based library |
| Artwork | Reusable illustrated environmental assets |
| Initial storage | Browser local storage |
| Future database | Cloudflare D1 |
| Future payments | Stripe |
| Future AI guide | Metered language model API |

The initial infrastructure target is $0/month within free allowances, excluding optional purchases and labor. Reusable modular assets avoid per-user image generation. Astronomy Engine is a candidate library with an MIT license; astrology-specific calculations, time-zone handling and accuracy require validation. Swiss Ephemeris is an alternative subject to commercial licensing review. Free tiers, licensing and payment terms must be verified before implementation. No infrastructure has been purchased or deployed under this archive.

### Monetization hypothesis

| Explorer (free) | Conservatory ($6.99/month proposed) |
|---|---|
| One saved garden | Multiple saved gardens |
| Basic interpretations | Expanded readings |
| Garden exploration | Garden Keeper chat allowance |
| Shareable portrait | Live transit changes |

Possible one-off purchases: extended relationship readings, crush or ex reflection, year-ahead symbolic themes, composite-chart garden, premium art styles and print-quality artwork. Price and conversion assumptions are hypotheses. Do not introduce payments before validating the experience.

**Illustrative economics:** 10,000 active users × 3% paying conversion = 300 subscribers; at $6.99/month, gross recurring revenue is $2,097/month or $25,164 annualized. This is a scenario, not a forecast, and excludes churn, processing fees, taxes and operating costs. Test alternatives at $4.99 and $9.99 if appropriate.

## 04. Visual art direction

**Celestial Botanical Romanticism:** antique botanical encyclopedia, enchanted storybook, celestial observatory, art nouveau botanical ornament and richly illustrated secret gardens. The brand should feel lush, symbolic, storylike, slightly mysterious and emotionally nuanced. Use original art under a consistent visual contract.

| Palette name | Hex |
|---|---|
| Midnight Garden | #192D29 |
| Celestial Gold | #C5A66A |
| Antique Ivory | #F5ECDC |
| Dusty Rose | #C48C9A |
| Moonlit Lilac | #A49ABF |
| Botanical Sage | #8A9E84 |

Preliminary mark: a fine gold celestial circle with symmetrical botanical leaves, small stars and a refined serif wordmark. This is direction, not a finished logo.

The Keeper is an enigmatic celestial botanist: observant, warm, witty, occasionally mischievous. The Garden Bible establishes Aster as their identity. Initial archetypes include Rosebound Sanctuary, Crimson Labyrinth, Moonwept Eden, Glasshouse of Longing, Twinroot Grove and Starfallen Wilds; the Garden Bible expands these to twelve.

## 05. Brand pitch and landing page

**Headline:** What does your connection look like?

**Subheadline:** Somewhere between your stars and theirs, a garden is waiting to grow.

**Primary call to action:** Discover Your Garden

**Supporting line:** Two birth charts. One extraordinary world.

### Approved draft landing copy

*Every connection has a world of its own.*

Discover an enchanted garden shaped by the astrology of your relationship.

Enter two birth charts and watch your unique landscape unfold. Wander through flowering orchards, mysterious ruins, moonlit waters and hidden pathways, each revealing something about the connection you share.

Explore your chemistry. Discover your emotional rhythms. Uncover the places where you flourish together and the places that invite greater understanding.

Whether it's a lover, a crush, a best friend or someone you still think about, there is a garden waiting to be discovered.

**What will grow between you?**

## 06. Development roadmap

| Phase | Goal |
|---|---|
| 1. Product foundation | Finalize working identity, scope, audience and requirements. |
| 2. Astrological engine | Establish calculation, aspects, uncertainty handling and validation. |
| 3. Garden Bible | Define flora, terrain, archetypes, districts and symbolism. |
| 4. Interactive prototype | Build and test one complete garden experience. |
| 5. Public beta | Measure completion, sharing, repeat visits and feedback. |
| 6. Commercial launch | Introduce premium features, payments and sustainable AI usage. |

The Garden Bible has now been approved. The next documentation milestone is the Visual Development Bible, followed by the Astrological Engine Specification. This sequence establishes the production contract before individual art assets or application code are created. The Master Archive Index governs document dependencies.

### Product safeguards

Astrology is a symbolic reflection framework, not a scientifically established method of predicting compatibility or behavior. Never claim to know whether another person loves, betrays or is destined for the user. Handle unknown birth times transparently; protect other people's birth data; avoid numerical relationship-success scores and exploitative anxiety-driven monetization.

### Archival note

This version consolidates the approved conversational blueprint and its preceding feature proposals into a durable textual specification. Reference-image searches, interactive mockups and live calculators are represented through their descriptions and example values rather than embedded media. Earlier market, library and hosting claims remain preliminary and have not been independently reverified for this archive. No new commercial commitments are made.
