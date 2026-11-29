# Felt doll master body · Meshy source pair

Owner-supplied Where Stars Hatch assets for CharacterForge's hybrid master-body comparison. Imported from Astral Bloom commit `62dcf38c5d1d015c189e9d0c108bb2c2d09a6170`. Both GLBs are the original exports. Status: reviewed at rest, unrigged engineering inputs.

| Source | Original upload | Bytes | SHA-256 |
|---|---|---:|---|
| [Untextured](felt-doll-master-untextured.glb) | Felt_Doll_Master_Body.glb | 3,249,680 | `86c802741d18e18514d82b2d30479b694388254aee892f0bea02c304552f39a0` |
| [Textured](felt-doll-master-textured.glb) | Felt_Doll_Master_Body 2.glb | 24,858,876 | `bae4560be005db18602807b64c15c0bdaaaf225041cd31c2965f841b5f660ca0` |

![Untextured top and textured bottom, viewed from front, three-quarter, side and back](renders/source-comparison.jpg)

The review render uses the source positions and normals, neutral lighting and the textured export's base color. The normal map and metallic/roughness response need a separate material check under game lighting.

**Geometry.** Both exports have exactly the same 67,684 distinct vertex positions and 135,364 triangles after matching triangles by their corner positions independent of order. Each forms one connected surface with zero boundary edges and zero edges shared by more than two triangles after exact-position welding. Neither file contains a skin or animation. The textured export has 75,826 vertex records, UVs, a 4096² base-color map, a 2048² metallic/roughness map and a 4096² normal map.

**At rest.** The rounded head and belly, short nose, mitten thumbs and separate feet follow the supplied views closely. Both hands clear the hips in front view. The peach color, cheeks and small smile carry well around the head. The silhouette reads more strongly than the fine felt nap at phone scale. The bare shape retains shallow eye, brow and mouth detail, which matters for reusable faces.

**Disposition.** Use the bare mesh as a surface-fitting reference and the textured mesh as the appearance reference. The bare body alone exceeds the 15,000-triangle ceiling for an assembled resident by about nine times. Preserve these exports for comparison while testing a lower-density candidate on the existing Workshop rig. Deformation, expression controls and on-device material fidelity are untested.
