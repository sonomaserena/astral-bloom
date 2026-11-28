# fox — provisional workshop review

Owner already approved this exact shape. 15-joint seated rig: no independent paws. Head j08 is parent of facial j07 and both ear chains; face attachments follow j08. Ear roots j13/j15 are unsafe: isolated 0.25 rad Z rotation moves 1297/1342 vertices in the defined head band by >0.02 model units. Only very small tip motion via j14/j12 is proposed (same test: zero head-band vertices over threshold); these tips have little weight, so subtle motion may be barely visible. Tail j06→j05→j04 is supported. Whole-body hopping can remain; articulated pounce/step cannot be claimed. Test head tilt/chest breathing/tail variants and local skin-weight correction before deciding on final rig. No paid rerig recommended.

## Technical checks

- Actual GLB SHA-256 matches archive manifest and registered production hash.
- Front/side/top landmark rays listed in spec were independently intersected against GLB triangles, including mirrored positions. A ray hit establishes surface correspondence, not final rendered appearance.
- Isolated joint Z-rotation tests use bind-pose vertices and descendant skin weights; not a browser animation or complete pose validation. Head-band thresholds are diagnostic, not release criteria.
- Coat palettes and region masks are proposed, not final art sign-off. Base receives chart A at 50–55%, bib/inner zones receive chart B at 40–55%; keep light tail tips and small nose areas stable. Check both day/night and spotlight across multiple chart pairs, and adjust if family colors or either star color are obscured. Check masks and stitched seams against actual shape; shader expressions intentionally use ascending smoothstep thresholds with negative axes.
- Baked facial relief may show beneath procedural eyes/mouth: verify close-up alignment. Test chart markings, tail variants, expression poses and reduced-motion behavior. Height 1.32 is provisional, matching current axolotl convention; fit.span/floor are filled by manifest.
- No changes to original model, registry status, game code, credit log or release gates. No new approval or paid work inferred.
