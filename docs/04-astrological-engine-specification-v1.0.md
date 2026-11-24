# Astral Bloom — Astrological Engine Specification

**Version:** 1.0 | **Date:** November 24, 2026

**Status:** Approved computational contract; implementation and validation pending. **Authority:** 01 Product Development Blueprint v1.0; 02 Garden Bible v1.0; 03 Visual Development Bible v1.0.

*Every connection has a world of its own.*

## 01. Scope and computational architecture

The engine converts two birth records into a reproducible symbolic garden. The astronomy layer calculates positions; the astrology layer applies declared conventions; the garden layer applies original Astrarium rules. These layers must be independently testable. Astrology is a reflective symbolic practice, not a scientifically validated method of predicting relationship outcomes.

| Layer | Responsibility |
|---|---|
| Birth normalization | Validate date, local time, birthplace, time zone and uncertainty. |
| Ephemeris adapter | Obtain geocentric tropical ecliptic longitudes for ten bodies. |
| Natal model | Assign signs, elements and certainty intervals. |
| Synastry | Compare 100 directed cross-chart body pairs; classify five aspects. |
| Symbolic model | Calculate environmental prominence, district routing and archetypes. |
| Garden manifest | Resolve stable identifiers, asset slots, evidence and variation seed. |
| Interpretation | Render curated language from the evidence; optional AI later. |

Launch calculation profile `tropical-major-v1`: Western tropical zodiac; geocentric positions referred to true ecliptic/equinox of date; Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune and Pluto. No Earth, houses, Ascendant, Midheaven, nodes, asteroids, composite chart, minor aspects or applying/separating labels in the first implementation. These extensions require their own rules and tests. The launch feature set uses all eight districts, while the fixed vertical slice demonstrates four. The 15 approved prototype assets do not cover every dynamically generated garden. A data-only/text fallback will support development without falsely promising full art coverage.

Candidate ephemeris: Astronomy Engine JavaScript. Use `Ecliptic(GeoVector(body, time, true)).elon` for Sun and planets; evaluate the same path for Moon against `EclipticGeoMoon(time).lon`. Verify aberration/light-time conventions and agreement with a reference before selecting the Moon path. Do not use `EclipticLongitude` for geocentric planet positions: its planetary longitude is heliocentric. Pin the exact library and configuration in the build. No library has been installed or validated by this specification.

## 02. Birth data and uncertainty

Input fields: date (YYYY-MM-DD); optional time (HH:mm); precision (reported exact, approximate, unknown); optional approximate time window; birthplace label and resolved IANA zone; optional coordinates for place resolution and later chart-angle features; optional local alias. A place must resolve unambiguously to a historical civil-time zone. Never infer birth time from a person's sign, present location or current offset. A user-entered exact minute is reported precision, not proof of accuracy.

Proposed supported dates: 1970-01-01 through the user's current date in the birth zone. Earlier dates require a later historical-time verification pathway, since pre-1970 zone records can be incomplete. Validate Gregorian dates and reject future births. Resolve local time using pinned IANA tzdb data (not a fixed present-day offset). Display the normalized UTC instant and offset for review.

- Reported exact: a recorded minute maps to the corresponding UTC minute interval. A repeated local hour at a fall-back transition requires offset selection; an impossible spring-forward time requires correction. Never silently shift it.
- Approximate: user selects an explicit local window (e.g., 08:00–10:00). Convert all valid portions, including both occurrences of ambiguous times unless an offset is confirmed. Allow a window crossing midnight only with explicit start/end dates.
- Unknown: the complete local birth date, from local midnight inclusive to the next local midnight exclusive; actual duration may differ from 24 hours. Handle skipped civil dates and unresolved zones as errors, not noon placeholders.

Store each body's possible longitude as circular intervals, with an error margin; signs and elements are confirmed only when every possible longitude maps to the same sign or element. An aspect is confirmed only when its complete possible separation range lies within its orb. Possible aspects intersect the allowed orb but also include out-of-orb values. Exclude possible aspects from permanent feature selection; display them in an optional uncertainty section. Absent aspects have no overlap. Never label a midpoint chart as exact.

Implementation candidate: subdivide each UTC interval, initially at no more than 15-minute steps; bound longitude changes between samples using independently verified body-specific angular speed bounds and ephemeris error bounds, then refine near decision boundaries. Unwrap across 0° before bounding. Conservative interval arithmetic across both people's independent time ranges must include all possible separations. A mere set of sampled instants is insufficient to establish certainty. If bounds cannot be validated, downgrade affected placements/aspects to possible or unavailable. Retain an accuracy margin near boundaries even for reported exact times.

## 03. Zodiac, aspects and prominence

Normalize longitude to [0°, 360°). Sign index = floor(longitude / 30). Aries starts at 0°, Taurus 30°, Gemini 60°, Cancer 90°, Leo 120°, Virgo 150°, Libra 180°, Scorpio 210°, Sagittarius 240°, Capricorn 270°, Aquarius 300°, Pisces 330°. Elements repeat Fire, Earth, Air, Water. Boundary classification uses unrounded values; display rounding must not change classification.

For each body in A and each body in B, compute `d = abs(norm(a - b + 180) - 180)`. For each allowed aspect, `error = abs(d - angle)`. Include when error <= maximum orb (inclusive). Allowed windows do not overlap. Never compare natal aspects within one person's chart as if they were synastry. A.Venus–B.Mars and A.Mars–B.Venus remain distinct when both exist; swapping people preserves the unordered garden result.

| Aspect / angle | Maximum orb | Garden interaction |
|---|---|---|
| Conjunction / 0° | 8° | Intertwined growth |
| Sextile / 60° | 4° | Connected growth |
| Square / 90° | 6° | Competing roots and friction |
| Trine / 120° | 6° | Complementary flourishing |
| Opposition / 180° | 8° | Facing formations |

Use the Garden Bible's provisional orb values unchanged. Define `closeness = max(0, 1 - error/orb)`; for uncertain confirmed aspects, use maximum possible error for prominence. Keep edge aspects at minimum visibility. Proposed body weights: Sun, Moon, Mercury, Venus, Mars = 1.0; Jupiter, Saturn = 0.8; Uranus, Neptune, Pluto = 0.6. Pair weight = mean of the two weights. `prominence = pairWeight * (0.20 + 0.80 * closeness)`. Outer–outer pairs retain evidence but receive an additional 0.35 multiplier to reduce cohort effects. Quantize prominence to six decimal places before sorting. Internal scores rank environmental features only; never display a compatibility percentage.

Prominence bands: specimen (below 0.40), cluster (0.40 to below 0.70), focal feature (0.70 and above). Rank descending, then canonical aspect ID ascending. Candidate coefficients are creative design hypotheses, not empirical relationship measurements; tune only with logged changes and beta feedback.

## 04. Elemental foundations and district routing

Element weights per person: Sun and Moon 3 each; Mercury, Venus and Mars 2 each; Jupiter and Saturn 1 each; Uranus, Neptune and Pluto 0.5 each. Sum confirmed elements, normalize by confirmed total within each chart, then average both charts equally. If either chart has no confirmed elements, use the other with a partial-data notice; if neither has confirmed elements use neutral terrain. Sort by descending weight, then Fire, Earth, Air, Water. Highest element is primary. Add secondary if its share is at least 25% and at least half the primary share; otherwise one foundation. If top shares tie, include the first two, retain all shares in evidence. Report uncertain contributions separately. No inference of personality from missing data.

| District | Ordered routing predicate (unordered body pair) |
|---|---|
| Wild Grove | Venus–Mars, Venus–Pluto, Mars–Pluto (any aspect) |
| Thorn Maze | Square/opposition with Mars or Mercury, unless matched above |
| Heart Orchard | Venus with Sun, Moon or Venus |
| Moon Pool | Moon–Neptune or any remaining Moon pair |
| Lantern Path | Any remaining Mercury pair |
| Hidden Gate | Venus–Saturn, Venus–Neptune, or remaining Saturn square/opposition |
| Forgotten Ruins | Remaining Pluto or Neptune pair |
| Horizon Terrace | Remaining pairs involving Jupiter, Saturn, Uranus or Sun; default for all others |

First match wins; every confirmed aspect has exactly one primary district. A cross-reference may be displayed elsewhere but cannot inflate ranking. Relationship mode alters wording, not placement. A district with no matched aspects is a neutral explorable location, explicitly marked as having no major confirmed aspect in this model. Do not treat absence as lack of affection or other traits.

For each district choose the top two confirmed aspects by prominence for authored landmarks, and up to three additional specimen markers. Retain every calculated aspect in an evidence list. A focal landmark uses both planetary families from 02 and the aspect interaction; named features override generic templates when applicable. The Rosewater Fountain is Venus–Moon trine; the Evernight Rose is Venus–Pluto conjunction. Use the approved botanical family names. If a supported artwork variant is unavailable, show a neutral environment and textual evidence instead of attaching a misleading illustration.

## 05. Archetype classifier

Compute 11 theme scores from confirmed aspects. Each row's qualifying aspects contribute their prominence once to that row (they may contribute to more than one row). Where specified, harmony = conjunction, sextile or trine; for all rows, friction = square or opposition. Conjunction denotes closeness of symbolic themes; it is not automatically favorable. Scores are the sum of the three highest matching prominence values per row, limiting high aspect-count bias.

| Archetype | Qualifying aspect predicates |
|---|---|
| Rosebound Sanctuary | Harmony: Venus with Sun, Moon or Venus |
| Crimson Labyrinth | Any Venus–Mars, Venus–Pluto or Mars–Pluto |
| Moonwept Eden | Harmony: Moon with Moon, Neptune or Sun |
| Glasshouse of Longing | Friction: Venus with Saturn, Neptune or Moon |
| Twinroot Grove | Conjunction, sextile or trine: Saturn with Sun, Moon, Venus or Saturn |
| Starfallen Wilds | Uranus with any of Sun, Moon, Mercury, Venus, Mars |
| Twin Lantern Estate | Mercury with Mercury, Sun, Moon or Jupiter, any aspect |
| Evernight Conservatory | Pluto with Sun, Moon, Mercury, Saturn or Pluto, any aspect |
| Golden Orchard | Jupiter with Sun, Moon, Venus, Mars or Jupiter, any aspect |
| Thorn-Crowned Sanctuary | Friction involving Mars, Mercury or Saturn, except Venus–Saturn |
| Veilwater Gardens | Neptune with Sun, Mercury, Venus or Mars, except friction with Venus |

The Garden of Many Seasons is a fallback for sparse, mixed or ambiguous themes. If highest score is below 0.40 or the highest minus second highest is below 0.10, select Many Seasons; otherwise highest score wins. Compare six-decimal scores, sort equal scores by canonical archetype slug for stable secondary themes. Show up to two secondary themes with score >= 0.40, without percentages. If insufficient time data or all scores are zero, explicitly say that the fallback reflects available evidence. Do not claim that an archetype indicates destiny, rarity or relative relationship quality. Rarity requires a real measured distribution and consent-compatible analytics.

The weights, predicates, thresholds and tie handling are proposed product logic. Validate all twelve outcomes against synthetic fixture charts before declaring them production-ready. In particular, check that generational aspects do not dominate and that small input changes near thresholds are explained rather than hidden.

## 06. Manifest, reproducibility and narrative

Use canonical serialization of normalized records and versions. Order chart inputs by canonical normalized representation (lexicographic UTF-8); preserve a separate display mapping for person labels. Generate a private seed using SHA-256 of canonical normalized chart pair plus calculation/rules version. Use a specified seeded PRNG (e.g., documented xorshift32 with nonzero initial state) for decorative offsets only. Never expose seeds, birth data or linkable hashes on public share cards. Seeds are not anonymization. Changing aliases or swapping display order must not change the garden. Corrections to birth data may change the garden; preview changes and save only with user consent.

| Manifest field | Contents |
|---|---|
| schemaVersion, engineVersion, rulesVersion | Stable identifiers for reproducibility |
| ephemerisVersion, tzdbVersion, assetVersion | Pinned dependencies |
| privateChartRefs | Local references, precision, normalized time intervals |
| aspects[] | Canonical ID, chart/body refs, angle, error range, certainty, prominence, district |
| elements | Confirmed shares, missingness, primary and secondary |
| archetype | Primary ID, secondary IDs, private theme evidence |
| districts[] | Feature IDs, evidence IDs, botanical families, interaction, landmark and asset slots |
| interpretationKeys[] | Authored template IDs, mode, certainty qualifiers |
| atmosphere | Baseline; future separate timestamped transit overlay |

For each meaningful feature, a tap must reveal the chart bodies, aspect, orb (or range), applicable certainty and explanation. Aster receives structured facts and selected templates only. Keep fixed descriptive examples clearly marked as examples. Text templates must be reviewed for all unordered body combinations (55 including same-body) × five aspects = 275 combinations, with direction-specific context if necessary. Compose shared base meanings and mode-specific phrasing rather than writing 275 unrelated predictions. Romantic, friendship and family modes avoid inappropriate sexual language; breakup reflection can be added without claiming an ex's intentions. If AI chat is introduced, it must never invent aspects or claim hidden feelings, infidelity, soulmate status or inevitable outcomes. It cannot alter the manifest.

Privacy: default local-only storage; explicit opt-in to save a garden, delete individual gardens and clear all data; no raw birth records or chat transcripts in analytics. Explain use of another person's information and obtain permission where appropriate. Use an offline birthplace dataset or disclose any third-party place lookup before sending a query. Share outputs contain only selected garden imagery, archetype and optional aspect labels; no dates, times, places, aliases or private seeds by default. Document storage risks on shared devices.

## 07. Living Seasons — deferred extension

The permanent garden manifest is separate from temporary weather. A future transit module compares current geocentric longitudes with each natal chart, not the current sky alone. Proposed moving bodies: Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto; natal targets Sun, Moon, Mercury, Venus and Mars. Initial transit orbs: conjunction/opposition/square/trine 2°, sextile 1.5°. Use same interval certainty rules. Rank confirmed transits by closeness and deterministic ID; retain up to two overlays, with one dominant atmosphere. No alert based on a possible or uncertain transit.

| Triggering transiting body | Overlay |
|---|---|
| Venus | The Blooming; flowering accent |
| Neptune | The Veiling; silver mist |
| Saturn | The Stillness; frost or winter ivy |
| Uranus | The Awakening; luminous flora |
| Mars, Jupiter, Pluto | Future overlay definitions; do not assign unsupported canon names |

Use a declared snapshot timestamp (e.g., UTC noon daily) and display it in user-local time. Events between snapshots may be missed; a future exact-event solver would calculate ingress/egress and stations. Avoid forecasts of actual events or pressure to check daily. A transit overlay never destroys a permanent landmark, changes the archetype, or claims the relationship is improving or deteriorating. Ordinary lunar phase scenery may use real astronomical phase independent of the personalized transit layer. No composite transits or predictive relationship scoring in the initial engine.

## 08. Verification and release gates

These are expected results for synthetic unit fixtures; none constitute a measured result from a real chart or a completed engine run. Test numeric boundaries with unrounded internal values and an explicit floating point policy; do not silently widen orbs to hide errors.

| Fixture | Expected result |
|---|---|
| A.Venus 359°, B.Pluto 1° | 2° separation, conjunction, prominence 0.640000, Wild Grove; Evernight Rose candidate |
| A.Venus 12°, B.Moon 132° | Exact trine, prominence 1.000000, Heart Orchard; Rosewater Fountain |
| A.Mars 10°, B.Mercury 106° | Square at 6° orb edge, prominence 0.200000, Thorn Maze |
| A.Mars 10°, B.Mercury 106.01° | No major aspect |
| A.Moon range 28°–42°, B.Venus 30° | Possible conjunction; no permanent feature from it |
| A.Moon range 358°–2°, B.Venus 0° | Confirmed conjunction; worst error 2° |
| 29.999° / 30.000° | Aries / Taurus respectively |
| America/New_York 2024-03-10 02:30 | Invalid wall time; ask for correction |
| America/New_York 2024-11-03 01:30 | Ambiguous; resolve 05:30Z or 06:30Z |
| Unknown time, New York 2024-03-10 | 23-hour UTC interval |
| Unknown time, New York 2024-11-03 | 25-hour UTC interval |
| Empty confirmed aspects | Many Seasons, neutral district features, no fate claims |
| Venus–Pluto conjunction only, exact | Crimson Labyrinth score 0.80; other themes zero |
| Equal top themes | Many Seasons; deterministic secondary ordering |
| Swap A/B; change aliases | Identical permanent visual result, labels correctly mapped |

Reference fixture plan: sample at least 100 UTC dates across the supported range, including sign boundaries, retrogrades and Moon wraparound. Compare all ten longitudes against a pinned independent ephemeris (Swiss Ephemeris offline evaluation with matched geocentric tropical settings and license review). Proposed maximum circular longitude discrepancy 0.05° per body; investigate every failure; use validated error bounds in certainty classification. Record source/version, configuration, input, expected values, actual values and discrepancies. Include DST, timezone history, international date line, missing birth times, identical birth charts, full 100-pair enumeration, all aspect boundaries, all 12 archetypes, no missing evidence links, and repeatability across browser and server runtimes. Independent reference tests and real performance measurements remain mandatory; the tolerance is a proposed release target, not a demonstrated accuracy claim.

The fixed Crimson Labyrinth art slice uses the Garden Bible's hypothetical Venus trine Moon, Venus conjunct Pluto, Mars square Mercury and Moon trine Neptune. These four aspects are an authored illustrative manifest, not a complete calculated pair. Its label and geography remain fixed. A generated manifest can select a different archetype according to the classifier; never force it to match the demo. Engineering slice separately demonstrates real input normalization, positions, aspect list, classification, evidence and deterministic layout slots. Full personalized art launch requires supporting art variants and acceptance tests from 03 and 06.

## 09. Approval, dependencies and next step

This specification introduces the launch calculation profile, 1970 lower date bound, uncertainty bounds, element and prominence weights, routing predicates, archetype rules, schema, proposed transit thresholds and test gates. The product owner approved these engineering/design decisions in conversation on November 24, 2026; empirical validation and implementation remain pending. The approved Garden Bible's names, five aspects, orb values, botanical families and symbolic ethics are preserved. Houses, nodes, Ascendant and live transits are deferred explicitly. No astronomical library, code, repository, payment or live deployment has been created; the synthetic cases are expected results only. No scientific validation of astrology is implied.

Next: 05 User Experience & Interface Specification, followed by 06 Art Asset Production Registry. Implement an ephemeris spike and golden fixture suite before committing to the fully personalized renderer. The archive index records the approval; retain previous releases.

Technical references (consulted November 24, 2026): Astronomy Engine JavaScript API, https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md ; IANA time-zone database theory, https://data.iana.org/time-zones/theory.html ; Swiss Ephemeris programming interface, https://www.astro.com/swisseph/swephprg.htm ; Swiss Ephemeris coordinate defaults, https://github.com/astrorigin/pyswisseph/blob/master/docs/programmers_manual/planetary_positions/options_chosen_by_flag_bits/the_use_of_flag_bits.rst . These support coordinate and civil-time choices; they do not establish the creative classification rules.
