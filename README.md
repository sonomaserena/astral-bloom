# Astral Bloom

*Two birth moments. One small new life.*

Astral Bloom is a cozy synastry game. Two people enter their birth moments, two stars meet and become an egg, and the egg hatches a small creature made from both charts. It lives in a round, twelve-room home that holds the whole synastry: each room is a house, both people's planets are the furniture, and the strongest aspects are threads strung between them. Each person has their own floor, and a chart view turns the home into the labelled wheel.

## Status

Prototype. The working build is [`prototype/world/`](prototype/world/README.md), with browser tests that run on every change; `prototype/hatch/` holds the first sketch and the shared chart engine. Charts use real planetary positions and whole-sign houses, calculated on the device.

## Sharing (optional)

Solo is the default: one person enters both birth moments and plays alone, whoever the other person is. If the other person is in on it, "Invite them" in the bond book creates a shared garden and an invite link. They open it on their own phone, choose their own look, and walk the same world: both characters appear when both are there, the bond book and field journal fill in together, and each can leave a berry, flower, shiny stone or short letter for the other to find. Either person can delete the shared garden.

The site and the shared-garden server deploy together as one Cloudflare Worker (`server/worker.js`, D1 database `astral-bloom-gardens`) through `.github/workflows/deploy.yml`. Birth details reach the garden API only if someone invites; invite keys are stored only as hashes. The public birthplace index is served as static files; requests contain only a hashed two-character search bucket, never the names or birth date/time fields. On claude.ai the sharing controls stay hidden.

## Principles

- Low stimulation, warm and simple on the surface, with the full chart one tap away.
- Hard aspects become the creature's quirks, never a score or a verdict on a relationship.
- The creature never dies and never guilts anyone. Visits are a pleasure, not a chore.
- Birth details stay on the device by default. Birthplace lookups use adapted GeoNames CC BY 4.0 data served by the game; the selected coordinates, time zone and resolved UTC instant are kept with new saves. Numeric legacy city IDs retain their original meaning.
- Astrology is presented as play and reflection, not prediction.

## Developer handoff

[Play Astral Bloom](https://astral-bloom.neptune-archives.workers.dev/)

Start with the [design principles](#principles) when refining the game. For creature animations, give each hatchling small habits that reflect its chart. A sleepy stretch can welcome a returning player after any length of absence.

| Area | Where to work |
| --- | --- |
| Playable world, interactions, and animations | [`prototype/world/`](prototype/world/) |
| Birth chart calculations | [`prototype/hatch/chart.js`](prototype/hatch/chart.js) |
| Two-phone sharing | [`server/worker.js`](server/worker.js) handles shared garden requests using the `astral-bloom-gardens` D1 database. |

The [deployment workflow](.github/workflows/deploy.yml) runs on pushes to `main` that change `prototype/**`, `server/**`, `tools/build_site.py`, `wrangler.toml`, or the workflow itself. With the repository secrets configured, it builds the site, applies the D1 schema, then publishes the site and server together as one Worker. Both the build and schema steps must succeed before publishing.

## Birthplace index

The checked release builds `dist/places-data/` with `python3 prototype/world/build_places.py --output dist/places-data`. It downloads the official GeoNames cities500 extract, admin region and country tables, records their SHA-256 hashes, and generates public static search shards. The browser fetches only the bucket required for a query. To try the full search locally, run that command after `python3 tools/build_site.py` and serve the repository root. Offline limited matches and explicit exact-location entry remain available. Data attribution: [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)); adapted into search shards, no warranty. Browser time-zone records are incomplete for some historical dates (especially before 1970); the game does not claim professional historical atlas accuracy.

## History

The earlier illustrated-garden concept (the Crimson Labyrinth, its specifications and art) was retired on November 24, 2026 and lives in git history.

No open-source license is granted by this README. Vendored libraries keep their own MIT licenses.
