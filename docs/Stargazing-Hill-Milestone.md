# Where Stars Hatch — Stargazing Hill

**Status:** next scoped gameplay milestone; design handoff only. No new gameplay implementation or deployment in this documentation commit.

## Approved sources and boundaries

Refinement blueprint sections 1, 3, 11 and Synastry throughout the world govern this work. Existing game is live with HUD, map, cottage, dock, real sky, weather, both chart floors and optional sharing. The owner approved the sequence: close verification maintenance, then begin the outdoor loop with the stargazing hill. Orchard follows as a separate slice of the same loop. Keep the runtime and repository name Astral Bloom until the rebrand is separately scoped.

## First playable destination

- A recognizable telescope silhouette on the walk beyond the pond, with a quiet clearing and a walkable approach; keep existing cottage/dock coordinates and the tested horizon reveal. Use the existing sphere, trail and deterministic landscaping systems rather than create a new terrain architecture.
- Mrs. Birdsong is the first new resident. Oversized knits, round glasses, gardening boots and seasonal hat; a telescope she prepares before sunset, knitting, tea, and small environmental hints about Mr. Birdsong (second teacup, slippers, crossword). Warm conversational humor and occasional guidance, approximately 70/30 as specified. Keep dialogue readable with sound muted.
- A normal contextual talk action and genuine touch target. Ask **What did you notice about our charts?** for an observation tied to an actual cross-chart aspect. **Show me** opens Our Chart Wheel with the same contact selected. Reuse the chart's existing `syn`, `chartAspect` and `selectChart('aspect-'+index)` path; respect unknown birth times and label approximate degrees/orbs as the existing chart does. No relationship verdict, score or prediction. No new book progression or forced discovery.
- Add a live map marker sourced from the hill's real object position; preserve existing map behavior and discretion around unexplored places. A discovery persistence decision is still open; for the first slice avoid introducing a save migration merely for a marker.
- Button's full courier behavior, square yarn, wish jar, Orchard, Orrery, photo mode, growth, paid features and rebrand remain queued. If Button is included as a scenic perch, keep it cosmetic until the separate approved behavior is implemented; no gift or sharing changes.

## Implementation investigation and proposed placement

Current world.js uses PR=12, `surf(theta,phi)`, `place()`, `trail`, `trailSamples`, `clearings`, and `nearTrail`. The existing loop already passes the far hemisphere through (105°,154°), (122°,166°), (140°,183°), (158°,197°). Investigate a site offset from that existing trail, with a clear sightline, not on a tested waypoint. Those coordinates describe candidate route context, not an approved fixed hill location. Preserve every existing route index until tests demonstrate equivalent coverage; keep the telescope and furniture off the normal walking corridor and use the existing collision system where needed. Confirm tree/grass coverage and visibility from dock-side approach before committing a final placement.

Use the existing native Three.js art vocabulary and DOM card; no new dependencies or art pipeline. Inspect the actual render on a phone before declaring visual acceptance. Use existing walk/pending action machinery (`nearby`, `doAct`, `pickTap`, `me.path`) rather than add teleportation. Avoid unsafe HTML interpolation of player-supplied names; use textContent for chart-derived dialogue.

## Required acceptance and release

- Existing saved garden opens normally; old dock/angler/frog, global landscape, door/floors, chart, map, HUD, discovery and restart assertions remain unchanged.
- A real touch walk from the dock-side trail reveals the telescope over the curve, reaches the hill and can leave it. New geometry must not obstruct the original full-loop waypoint tests or degrade required ground coverage. Test at daylight and around sunset with sound off.
- Talk opens the correct resident card; ordinary dialogue and chart observation both work. Two distinct chart pairs produce an actual matching observation and highlighted aspect; unknown-time data follows existing approximation rules. Closing chart and card preserves space, floor, position, book and journal except existing ambient events.
- Map marker follows the actual world coordinates, projects correctly, and does not interfere with map rotation or existing labels. All tests run on exact source/bundle as required; add a focused hill regression and keep every current release gate. Record performance as part of the normal release, no extra benchmark-only run.
- Physical iPhone playtest: view the silhouette, walk to the resident, inspect the chart contact and return to the path. Check existing HUD acceptance gaps opportunistically. Do not mark the hill live until full checked deployment and report actual device feedback separately.

The visual placement and resident implementation are next; this handoff does not settle unapproved coordinates, new story beats or progression design.
