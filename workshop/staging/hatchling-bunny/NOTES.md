# bunny — provisional workshop review

Shape approval withheld: side/back/top show an unintended pointed sprig on rear back above tail, consistent with source crop artifact. Remove locally if feasible while retaining skin and topology quality; if model hash changes, regenerate manifest/renders and get fresh shape approval. No paid generation authorized. j24 head carries face, j07 chest, j06→j05 tail, j17/j22 forelegs, j12/j10 hind roots. Prefer mid-ear j26/j29 instead of j27/j30; at 0.25 rad Z, j30 moved 727 head-band vertices >0.02 model units, j26 only 6 and j29 zero. Verify full motion and ear skin repair if needed. Landmarks refer to original GLB; rerun after shape edit.

## Technical checks

- Actual GLB SHA-256 matches archive manifest and registered production hash.
- Front/side/top landmark rays listed in spec were independently intersected against GLB triangles, including mirrored positions. A ray hit establishes surface correspondence, not final rendered appearance.
- Isolated joint Z-rotation tests use bind-pose vertices and descendant skin weights; not a browser animation or complete pose validation. Head-band thresholds are diagnostic, not release criteria.
- Coat palettes and region masks are proposed, not final art sign-off. Base receives chart A at 50–55%, bib/inner zones receive chart B at 40–55%; keep light tail tips and small nose areas stable. Check both day/night and spotlight across multiple chart pairs, and adjust if family colors or either star color are obscured. Check masks and stitched seams against actual shape; shader expressions intentionally use ascending smoothstep thresholds with negative axes.
- Baked facial relief may show beneath procedural eyes/mouth: verify close-up alignment. Test chart markings, tail variants, expression poses and reduced-motion behavior. Height 1.32 is provisional, matching current axolotl convention; fit.span/floor are filled by manifest.
- No changes to original model, registry status, game code, credit log or release gates. No new approval or paid work inferred.
