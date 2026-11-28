# Bunny — round 2 workshop review

Corrected 30-joint model 808dada7949b8eac23003624af6620f1961ae4ff03f9904df5c481b691fd39da. Shape recommended for owner approval, not yet approved. Side, back and top renders show the unwanted sprig no longer protrudes; small residual folds are acceptable at gameplay scale. Round 2 manifest passes landmark hits and all functional checks (middle ear leakage 0 and 21 vertices; walking phases 2 and 6 stretched edges). Keep the existing bone map. Check combined poses and surface details in the game. New model hash requires owner approval before integration.

## Technical checks

- Round 2 GLB SHA-256 independently verified against archive manifest and current registry.
- Front/side/top landmark rays listed in spec were independently intersected against GLB triangles, including mirrored positions. A ray hit establishes surface correspondence, not final rendered appearance.
- Isolated joint Z-rotation tests use bind-pose vertices and descendant skin weights; not a browser animation or complete pose validation. Head-band thresholds are diagnostic, not release criteria.
- Coat palettes and region masks are proposed, not final art sign-off. Base receives chart A at 50–55%, bib/inner zones receive chart B at 40–55%; keep light tail tips and small nose areas stable. Check both day/night and spotlight across multiple chart pairs, and adjust if family colors or either star color are obscured. Check masks and stitched seams against actual shape; shader expressions intentionally use ascending smoothstep thresholds with negative axes.
- Baked facial relief may show beneath procedural eyes/mouth: verify close-up alignment. Test chart markings, tail variants, expression poses and reduced-motion behavior. Height 1.32 is provisional, matching current axolotl convention; fit.span/floor are filled by manifest.
- This workshop revision changes only the specification and review notes; no registry approval, game code, model, credit log or release-gate changes. No paid work authorized.
