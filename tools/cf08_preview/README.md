# CF-08 Mrs. Birdsong playtest preview

Isolated, self-contained preview at https://birdsong-cf08-playtest.neptune-archives.workers.dev (Worker `birdsong-cf08-playtest`, separate from production `astral-bloom`). Not a release.

- Bundles the current world exactly as `tools/build_site.py` does, into `dist-cf08/` (never `dist/`). Production sources are not edited; `build.py` applies checked patches to the copy.
- CharacterForge CF-08 (`3d2faca`, `library/birdsong/birdsong.glb`, SHA-256 `117a916a…`) ships byte for byte as `models/resident-birdsong-cf08.glb`. Only materials are assigned at load time: the game's felt shader and outline, colours from each material's CH-02-P swatch. Its own CF-06B face and eight clips are used, so no procedural face is added; legacy seat/stride corrective calls are skipped for it.
- The live resident loads alongside for comparison. Button keeps his perch on the seasonal hat (or her crown when the hat is off). Talking to her and the other resident interactions are unchanged.
- Storage keys are `cf08preview.*`, and a hatched sample couple is seeded on first visit. Shared gardens are off: no `/api/health` probe, `api()` refuses, and the Worker answers `/api/*` with 404. There is no D1 binding.
- The **CF-08 preview** button provides the Stargazing Hill shortcut, CF-08/live comparison, hat toggle, facial clips and the Workshop suite's body poses (static, diagnostic).

```sh
git -C ../character-forge show 3d2faca:library/birdsong/birdsong.glb > /tmp/birdsong.glb
python tools/cf08_preview/build.py --cf08 /tmp/birdsong.glb
(cd dist-cf08 && python3 -m http.server 8790) & node tools/cf08_preview/test_preview.cjs http://127.0.0.1:8790/
(cd tools/cf08_preview && npx wrangler@3.114.0 deploy)   # needs a Workers-scoped CLOUDFLARE_API_TOKEN
```

Verified 2026-11-30 on the deployed URL with Playwright Chromium (SwiftShader), iPhone 13 emulation:
- all residents loaded; CF-08 served byte-identical; eight clips drive the face
- hill shortcut, comparison, poses and talk all work; no `/api` requests; no page errors; no horizontal scroll

Physical iPhone Safari is the owner's playtest.
