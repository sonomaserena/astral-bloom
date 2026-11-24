# Astral Bloom

*Every connection has a world of its own.*

Astral Bloom is a local-first astrology application that translates the synastry of two birth charts into an explorable enchanted garden. Its flagship experience, **The Synastry Garden**, combines celestial botanical illustrations, symbolic landscapes, and curated interpretations guided by Aster, Keeper of the Astrarium.

## Project status

Pre-production is approved. Prototype art production is underway; application implementation and deployment have not begun. The initial art vertical slice is an explicitly illustrative Crimson Labyrinth with four districts and fifteen asset groups. A separate engineering slice will validate real chart calculations before public personalization.

## Documentation

The canonical source is Master Archive v1.5, imported as Markdown. Read the [archive index](docs/00-master-archive-index-v1.5.md) for document dependencies and the [production checkpoint](production/PRODUCTION-STATUS.md) for the current task and approval status.

## Development principles

- Preserve approved canon and permanent asset identifiers; record substantive changes before implementing them.
- Keep calculations deterministic, explainable and independently validated. Astrology is symbolic reflection, not a scientifically established measure of relationship outcomes.
- Protect birth information by default; no private data in shared artwork, URLs or analytics.
- Keep the initial build within the approved scope and free-tier infrastructure target; no paid services without authorization.
- Use approved art references and never substitute failed outputs for accepted designs.

## Repository layout

- `docs/` — canonical project specifications.
- `assets/approved/` — accepted production artwork after import and verification.
- `assets/references/` — accepted visual reference material after import.
- `production/` — live production checkpoint.

The application framework, runtime services and deployment will be initialized in later authorized steps. No open-source license is granted by this README.
