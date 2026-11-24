# G6.1 — World Asset Integration | technical review 01

Authority: approved Art Asset Production Registry 06 v1.0, section 03; Master Archive v1.6. All original artworks and creative approvals remain intact.

## Results

| Requirement | Evidence | Status |
|---|---|---|
| Neutral foundation, 2048 square, empty overlay slot | Existing 1536 × 1024 illustration has labels, decorated border, aspect-specific planting and different geometry from accepted map | BLOCKED |
| Fountain transparent 1024 square | Local deterministic matte isolation from approved JPEG; 0–255 alpha, light/dark preview visually reviewed | CANDIDATE |
| Fountain 512 lossless export | Local test 287,742 bytes vs 150,000-byte small-alpha budget | OVER BUDGET |
| Fountain contact position | Observed baked basin contact approximately (0.26375, 0.32875); see geometry JSON | MEASURED APPROXIMATION |
| Same camera and scale, contact shadow, footprint, occlusion | Standalone source shows deeper frontal basin than map; actual world scale and mask unavailable | BLOCKED |
| Composed map | Existing master 2048 × 2048, opaque; four distinct districts visible in locally rendered 320px thumbnail | CANDIDATE |
| Continuous southern entry | Visible water gap from stair landing to central bridge; alternative traversable path not verified | BLOCKED |
| Remaining path adjacency | NW and NE visually plausible; SW and SE continuity unresolved | PENDING |
| Marker sizing | Local QA page has four live 44 CSS px buttons and approved district previews; positions measured from artwork | BROWSER TEST PENDING |
| Symbolic attribution | Geometry JSON records the four synthetic example aspects and decorative junction/entry | RECORDED |

## Files

- geometry.json — observed normalized positions, candidate fountain fit, and route review. No invented physical scale or accepted adjacency.
- prepare_world.py — reproducible candidate isolation and proofs from immutable originals; generated fountain-qa.json reports actual checksums and bytes.
- marker-proof.html — local standalone interaction proof; open in a browser from the checked-out repository. It does not implement the application or imply walkability.
- Generated proofs: fountain-alpha-proof.jpg, fountain-anchor-proof.jpg (neutral diagnostic field only), map-320.png.

## Technical decision required before G6.1 closure

A clean neutral layer and the final map cannot be derived by simply cropping the existing wide reference. The current composed map is a fixed authored illustration; it does not have pixel-aligned layer sources. Preserve both approved originals. Next production candidate must establish a genuinely neutral square base using the approved map's geometry as the alignment reference, resolve the entrance with a believable continuous stone connection, then recompose and inspect fountain fit/occlusion. Any visible change to the accepted world composition requires owner review. Do not claim the original map is modular or promote any of these candidates to INTEGRATED until the actual geometry is verified.

No application implementation, deployment, new asset group, or canon changes.
