# bear — provisional workshop review

Shape recommended for owner approval, not yet approved. 13 joints, no independent paw motion. j08 carries the face; j09 chest; j06→j05→j04 tail. Omit asymmetric ear sway: j13 at 0.25 rad Z moves 1060 head-band vertices >0.02 units; opposite chain weakly weighted. Bear deliberate stepping and big stretch need functional articulation, not a blanket reduction in minimum bone count. Prefer a local rig/skin-weight repair feasibility assessment, preserving shape and saving Meshy credits. Provisional spec intentionally has no leg joints; do not treat it as sufficient for full movement acceptance.

## Technical checks

- Actual GLB SHA-256 matches archive manifest and registered production hash.
- Front/side/top landmark rays listed in spec were independently intersected against GLB triangles, including mirrored positions. A ray hit establishes surface correspondence, not final rendered appearance.
- Isolated joint Z-rotation tests use bind-pose vertices and descendant skin weights; not a browser animation or complete pose validation. Head-band thresholds are diagnostic, not release criteria.
- Coat palettes and region masks are proposed, not final art sign-off. Base receives chart A at 50–55%, bib/inner zones receive chart B at 40–55%; keep light tail tips and small nose areas stable. Check both day/night and spotlight across multiple chart pairs, and adjust if family colors or either star color are obscured. Check masks and stitched seams against actual shape; shader expressions intentionally use ascending smoothstep thresholds with negative axes.
- Baked facial relief may show beneath procedural eyes/mouth: verify close-up alignment. Test chart markings, tail variants, expression poses and reduced-motion behavior. Height 1.32 is provisional, matching current axolotl convention; fit.span/floor are filled by manifest.
- No changes to original model, registry status, game code, credit log or release gates. No new approval or paid work inferred.
