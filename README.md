# Astral Bloom

*Two birth moments. One small new life.*

Astral Bloom is a cozy synastry game. Two people enter their birth moments, two stars meet and become an egg, and the egg hatches a small creature made from both charts. It lives in a round, twelve-room home that holds the whole synastry: each room is a house, both people's planets are the furniture, and the strongest aspects are threads strung between them. Each person has their own floor, and a chart view turns the home into the labelled wheel.

## Status

Prototype. The working build is [`prototype/world/`](prototype/world/README.md), with browser tests that run on every change; `prototype/hatch/` holds the first sketch and the shared chart engine. Charts use real planetary positions and whole-sign houses, calculated on the device.

## Sharing (optional)

Solo is the default: one person enters both birth moments and plays alone, whoever the other person is. If the other person is in on it, "Invite them" in the bond book creates a shared garden and an invite link. They open it on their own phone, choose their own look, and walk the same world: both characters appear when both are there, the bond book and field journal fill in together, and each can leave a berry, flower, shiny stone or short letter for the other to find. Either person can delete the shared garden.

The site and the shared-garden server deploy together as one Cloudflare Worker (`server/worker.js`, D1 database `astral-bloom-gardens`) through `.github/workflows/deploy.yml`. Nothing reaches the server unless someone invites; invite keys are stored only as hashes. On claude.ai the sharing controls stay hidden.

## Principles

- Low stimulation, warm and simple on the surface, with the full chart one tap away.
- Hard aspects become the creature's quirks, never a score or a verdict on a relationship.
- The creature never dies and never guilts anyone. Visits are a pleasure, not a chore.
- Birth details stay on the device by default.
- Astrology is presented as play and reflection, not prediction.

## History

The earlier illustrated-garden concept (the Crimson Labyrinth, its specifications and art) was retired on November 24, 2026 and lives in git history.

No open-source license is granted by this README. Vendored libraries keep their own MIT licenses.
