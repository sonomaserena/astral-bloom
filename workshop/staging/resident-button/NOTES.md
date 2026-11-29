# Button (CH-03) — base sculpt review and articulation proposal

Reviewed 2026-11-28 against the approved CH-03 turnaround and supplied four-view grey render montage from commit d74fdbd. Base SHA-256 in registry: `b734476d0f4057ecb45ef268dc94382fccd401763749fc4a1bd174d049eb0640`. 8,349 triangles reported by production; no rig or texture. Status remains remeshed; no owner shape approval yet.

## Visual review

- Strong, two-lobed upright tuft; plump pear/egg silhouette, compact feet, centered beak and two lateral wings. Front faces +Z (side view faces left because screen right is -Z). Rear tail and both feet are present. No beret or stray accessories visible.
- The sculpt reads as Button. Surface is more feathery/angular than the soft felt target, especially breast and back; defer material judgement to the game, but inspect smooth shading at intended phone scale so sculpted ridges do not become distracting. No paid retry recommended.
- Wings appear fused against the body. First test the fused sculpt at full template angles, including flight and sleep/clutch. If flight or other required poses fail after reasonable weight tuning, present motion counts and visual evidence to Serena for the documented separate-wing fallback. Fused geometry can also intersect despite passing numeric checks; inspect front/side and additional 3/4 poses where useful. Preserve wing silhouettes and original base hash until a deliberate local correction is authorized.
- Feet are small; verify ownership and contact in walking, landing, perching and tucking. Beak is solid as approved. Check tuft motion for skull dragging and head motion for face/beak coherence.

## Initial spec

`spec.json` retains the ten-joint template, 22 motions, seven transitions, angles and names. Pivots, ellipsoid regions and sockets are first-pass estimates from the uploaded 0.1-unit render grids (not direct mesh vertex sampling). Orientation remains 0; +Z forward. Root sits around y=-0.52, chest y=-0.23, head blend around y=0.02, tuft starts near y=0.51. Foot pivots lie near x=±0.19, y=-0.82, z=0.22. Beak socket near [0, 0.08, 0.84]; chest clutch socket near [0, -0.37, 0.70]. No game block or face landmarks yet, pending later integration requirements.

## Next step (free)

Run `python3 workshop/workshop.py articulate resident-button` on this branch and return the manifest (ownership, per-motion and transition counts, socket checks), pose sheet and four renders, even if checks fail. Adjust regions/pivots against actual measured geometry before changing any required motion angles. Show any failure clearly; do not mark shape approved, integrate, or initiate paid retries. If the base is modified for a fallback, record both hashes and preserve recoverability. Actual procedural wings must be tested with visible geometry before final in-game acceptance; attach-only bone tests do not prove wing clearance or object contact.
