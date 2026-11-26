# Original Character Voices — staged milestone

**Status:** implementation staged for review and a future complete checked release; not live, browser-verified, or owner accepted. November 26, 2026. Branch `development/original-character-voices`, based on main `c568eef5bc9d2457a609044ef70afee4f3695b4f`. The commit containing this document is the candidate revision.

## Design and scope

- The Angler: slow low triangle-wave bubbles with alternating pitch glides.
- Mrs. Birdsong: rising sine whistles, rotating contours, question inflections and a small pause on longer lines. Greeting and chart observation use the same voice.
- Hatchling: gentle short squeaks; sleepy waking trill and rain/splash inflection for the chart-linked axolotl, with pitch variations for fox, bear, bunny and axolotl. Existing family preview, dialogue, habits, clues, chart calculations and discoveries are unchanged. No unattended vocalizations, no new player-avatar encounter, no Button.
- Original finite oscillator phrases with no external service, asset or dependency. Shared Web Audio context and master; independent dry voice gain, no reverb tail. One active phrase, rapid/duplicate requests dropped, distinct dialogue replaces previous phrase, cancellation on card close/replacement, scene transition, chart/map/book/look opening, family preview changes, restart, mute and document hide. A gesture-resume request expires after 700 ms and cannot replay after cancellation.
- Controls adds Voices with aria-pressed. Existing local sound key retained; missing Voices defaults to on unless old Sounds was muted, preserving quiet gardens. Explicit preference survives reload and is independent from music/Sounds. No garden or shared-server schema change.

## Changed files

`prototype/world/voices.js`, `world.js`, `index.html`, `test-voices.cjs`, `test-world.cjs`, `test-hill.cjs`; `tools/build_site.py`; blueprint and this milestone record. The source and bundle include the same module. Existing CI case inventory, workflows and gates are unchanged. Unit checks are invoked by the existing source world browser suite; focused real creature and angler assertions in that suite and real resident/chart-observation touch assertions in the existing bundled Hill suite. Existing HUD tests remain required.

## Verification evidence and limits

- Non-metered connector JS runtime: all changed JS/CJS parsed using Function; executed the dependency-free voice regression with a mock Web Audio context, including profile bounds, family/mood, legacy/default/explicit preference, overlap cancellation, mute, delayed resume, expiry and absent audio context. Passed. Follow-up checks also covered a hidden pending resume and variation across actual scheduling calls. This is not actual audio rendering or browser execution.
- Static source/bundle script registration checked. No Python build, full local browser suite, WebKit engine, listening evaluation, live shared service, deployment or physical iPhone check performed in this environment. Full checked release still required; new browser assertions are unexecuted and may require fixture/interaction adjustments if evidence warrants.
- On main, deploy and hatch pushes are main-only; world workflow is call/manual only. No PR, dispatch, merge or deployment. Maintenance branch `maintenance/resource-first-verification` is 2 commits ahead and 1 behind main at inspection, only changes `.github/workflows/world.yml`. Keep feature based on accepted main. After allowance reset **and current budget confirmation**, reconcile both branches on one non-triggering integration branch, verify full suite inventory including new voice assertions, then perform one authorized checked release using the exact bundle and all existing gates. Do not bypass CI or assume the reset establishes capacity.

## Physical iPhone acceptance (pending)

1. Return to an existing garden in Safari; confirm saved hatchling, look, book/journal and settings survive. Check controls in portrait and landscape; all chips remain readable and reachable.
2. Tap Angler in daytime and at dusk/rain; listen for a gentle low bubbly phrase, read the existing clue, find frog. Tap Mrs. Birdsong and ask about the charts; compare whistle character and verify Show me opens the correct aspect. Tap hatchling awake/asleep and in rain where applicable; check family differences without changing chart-linked behavior.
3. Rapidly repeat taps and switch speakers, close dialogue, enter cottage, background/return to Safari. No piling up, late replay, loud bursts or intrusive autonomous sound. Check first gesture, silent switch/headphones and audio interruption/resume.
4. Turn Voices off while music and Sounds remain on; all dialogue, clues and discoveries work silently, including at dusk. Toggle Sounds and Music independently; reload and check saved preference, no replay on re-enable. Test with all sound off.
5. Check navigation, chart, map, orchard, HUD and optional sharing remain intact; owner explicitly accepts character charm, audibility and comfort before marking milestone accepted.

Rollback before release: discard candidate branch; after release use a new fully checked revert of feature paths; no garden schema migration. No later milestone advanced.

## Owner-directed release update — November 26, 2026

The owner explicitly rejected holding development until December 1 and indicated willingness to pay for Actions minutes if necessary. Proceed with a single normal gated release now, batching the maintenance workflow candidate with the voice milestone. No separate benchmark, no billing setting changes or paid capacity purchases. Current account-wide balance could not be read through the GitHub connector; the last reported allowance is historical, so actual incremental billing is unknown. Release and physical acceptance remain pending until evidence exists.
