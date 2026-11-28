# Asset Workshop · handoff to ChatGPT

Serena approved the Where Stars Hatch Asset Workshop on November 28, 2026. You, ChatGPT, own the visual preparation, shape reviews, asset notes and registry upkeep for every Meshy asset. Claude Code builds the game and integrates what you prepare. This page is everything you need. The shared rules are in [workshop/PROTOCOL.md](../workshop/PROTOCOL.md); read it once.

## What you do, and what you don't

You **do**:

- propose crop boxes from approved sheets;
- review the grey renders against the sheet;
- write each asset's `spec.json` (the measurements the game needs) and `NOTES.md`;
- record Serena's approvals in the registry;
- keep the registry tidy.

You **don't**:

- run Meshy (your connection has no key and can't start workflows);
- edit `prototype/`, `tools/`, `.github/` or the game docs;
- push to `main`;
- approve anything yourself. Only Serena approves.

Work on a branch named `workshop/<asset>`, for example `workshop/hatchling-fox`, and tell Serena when it's ready. Claude Code merges it.

## Files

| Path | What it is | Who writes it |
| --- | --- | --- |
| `workshop/registry.json` | One entry per asset: sheet, crop boxes, Meshy tasks, credits, model hash, approvals, status, history | You, for `crops`, `approvals`, `status` up to `crops-approved`, and `history` lines. `workshop.py` for the rest |
| `workshop/staging/<asset>/spec.json` | Your inputs: landmark rays and the proposed game settings | You |
| `workshop/staging/<asset>/NOTES.md` | Your shape review and anything Claude Code should know | You |
| `workshop/staging/<asset>/renders/{front,side,back,top}.png` | Grey, gridded pictures of the model with your landmark rays circled | `workshop.py` |
| `workshop/staging/<asset>/model.glb` | The rigged model, until Claude Code moves it into the game | `workshop.py` |
| `workshop/staging/<asset>/manifest.json` | Everything measured and checked | `workshop.py` |
| `workshop/staging/hatchling-axolotl/` | The finished axolotl: copy its `spec.json` as your template | n/a |
| `docs/visual-references/characters/CH-*.png` | The approved sheets. `CH-NN` is a canonical concept sheet. `CH-NN-P` is a production turnaround made only for Meshy; when an asset has one, its registry `sheet` points there and you crop from it (see the [protocol](../workshop/PROTOCOL.md#which-sheet-an-asset-crops-from)) | Nobody; read only |
| `docs/Meshy-Credit-Log.md` | Credits spent | `workshop.py` |

## The approval procedure

1. **Propose crops.** Open the sheet and find the turnaround of the stage being modelled (for the hatchlings, the Hatchling's front, side and back; the three-quarter view is not sent). In the asset's registry entry, set `crops.boxes` to `{"front": [left, top, right, bottom], "side": […], "back": […]}` in sheet pixels. Keep each box tight around one view, with the whole creature and a little paper. Never include labels, other stages or wings. Set `status` to `crops-proposed`, add a `history` line, and show Serena the three crops. If your sandbox can run it, `python3 workshop/workshop.py crop <asset>` cuts exactly what Meshy will receive.
2. **Record crop approval.** When Serena approves in her own words, add to the entry: `"approvals": {"crops": {"by": "Serena", "date": "YYYY-MM-DD", "note": "<her words, briefly>", "boxes": <exactly the boxes she approved>}}`. Set `status` to `crops-approved`. The production script refuses to spend credits if those boxes ever differ from `crops.boxes`.
3. **Production happens elsewhere.** Serena asks a Claude Code session (or anyone with the key) to run `python3 workshop/workshop.py produce <asset>`. It generates, remeshes to about 12,000 triangles, rigs, downloads `model.glb`, draws the renders, writes `manifest.json` and logs credits. It never pays twice for a step. Its results land on `main` or on your branch.
4. **Review the shape.** Compare the renders with the sheet's views. Look at:
   - **Silhouette and proportions:** big head, sitting pose, ears or frills, tail length and set.
   - **Facing:** the face must be toward +Z, which means it's visible in `front.png`.
   - **Flaws:** holes, melted feet, extra limbs, wings or anything drawn elsewhere on the sheet.

   Write what you see in `NOTES.md` and give Serena a short verdict. If the shape is wrong, say whether new crops or a deliberate retry (it costs credits) would fix it. Don't judge colour: the model is grey on purpose, and the game supplies all colour.
5. **Write the spec.** Copy `staging/hatchling-axolotl/spec.json` and change it for the new creature; the next section explains each part. Read landmark positions off the renders' grid.
6. **Record shape approval.** When Serena approves, add `"shape": {"by": "Serena", "date": "…", "note": "…", "model_sha256": "<manifest.file.sha256>"}` under `approvals` and set `status` to `shape-approved`. The release itself refuses a shipped model whose hash differs from this one.
7. **Hand off.** Tell Serena the asset is ready for Claude Code. Claude Code reruns `manifest`, copies your `game` block into `SCULPT_FAMILY` in `prototype/world/world.js`, moves the model into `prototype/world/models/`, tests and releases, then sets `status` to `integrated`.

## spec.json

```json
{
  "landmarks": {
    "eye":   {"view": "front", "at": [0.27, 0.2], "mirror": true},
    "cheek": {"view": "front", "at": [0.4, 0.04], "mirror": true}
  },
  "game": {
    "model": "models/hatchling-fox.glb",
    "fit": {"height": 1.32},
    "coat": {"base": "#…", "belly": "#…", "stitch": "#fff3ea", "blush": "#ff6f94", "freckle": "#…"},
    "tint": {"base": ["A", 0.3], "belly": ["A", 0.14]},
    "zones": [{"color": "belly", "amount": 0.8, "mask": [["z", 0.1, 0.3], ["y", -0.18, -0.36], ["ax", 0.3, 0.14]]}],
    "stitch": {"width": [0.007, 0.016], "freq": 16, "amount": 0.7, "face": [["z", 0.55, 0.55], ["y", -0.12, -0.12], ["-y", -0.42, -0.42]]},
    "face": {"eyes": [0.27, 0.2], "cheeks": [0.4, 0.04], "mouth": [0.032, 0.1], "freckles": [[0, 0.14]], "spots": [[0.12, 0.05, 1]]},
    "bones": {"head": "head", "chest": "chest", "tail": ["tail1", "…"], "nub": "tail2", "ridge": [1, 4],
              "sway": {"left": ["…"], "right": ["…"]}, "legs": [["frontUpr.L", 1], ["frontUpr.R", -1], ["rearLwr.L", -1], ["rearLwr.R", 1]]}
  }
}
```

- **Coordinates.** Every coordinate is in the model's own units, with +Y up and the face toward +Z.
- **`at`.** This is `[right, up]` on that view's render grid. In the front view that's (x, y). In the top view it's (x, z), with the face at the top of the picture. In the side view, right is −Z.
- **`mirror`.** This measures both sides.
- **`face`.** Gives the front-ray positions for the eyes, cheeks (blush) and mouth. The game raycasts these onto the surface, so they only need to land on the right spot.
- **`freckles` and `spots`.** These are chart markings. Freckles are `[dx, y]` around each cheek; spots are `[x, z, size]` seen from above.
- **`coat` and `tint`.** `coat` is the family's felt from the sheet's transfer table: fox apricot with a cream bib and white tail tip, bear honey with a cream snout and bib, bunny pearl with pink inner ears. `tint` says which egg colour (`A` or `B`) pulls each colour, and how far.
- **Known tint problem.** The axolotl's tint (30% sage into rose) came out too weak to read as the star colours; see the polish backlog in the Meshy pass doc. Propose stronger, deliberate values for the new families and say why in `NOTES.md`. Claude Code will check them in the game's light.
- **`zones`.** These colour regions are applied in order. A `mask` is a product of factors:
  - `[axis, e0, e1]` is a smooth ramp from e0 to e1, or a hard step when e0 equals e1.
  - The axis is `x`, `y`, `z`, `ax` (meaning |x|) or a negated axis such as `-y`.
  - `["ell", e0, e1, [cx, cy, cz], [rx, ry, rz]]` ramps on the distance inside an ellipsoid, where 1 is its surface.

  `noStitch: true` keeps the seam stitch off that zone.
- **`bones`.** Use the rig's real bone names; `manifest.json` lists them under `rig.bones`.
  - `sway` lists the ear or frill roots that twitch, left side and right side.
  - `legs` pairs each leg root with a phase of 1 or −1.
  - `nub` is the tail bone shortened for a nub tail, and `ridge` picks the tail bones that carry the spiky ridge.
- **Fill-ins.** `fit.span` and `fit.floor` are filled in from the model; don't write them.

## manifest.json, at a glance

`workshop.py manifest <asset>` writes this, and you read it.

- `asset`, `label`, `family`, `status`
- `source`: sheet path and hash, crop boxes, crop approval
- `meshy`: each step's task ID, status and credits, plus any `attempts`
- `credits_spent`
- `file`: path, sha256, bytes
- `geometry`: triangles, vertices, bounds, height, floor_y, facing
- `rig`: bones, bone_count, rotated_rest_bones, weights
- `clean`: materials, textures, images, vertex_colours
- `checks`: every check with pass or fail, and `ok` overall
- `landmarks`: each ray's measured surface point and normal, or `null` if it missed
- `game`: your spec's game block with `fit.span` and `fit.floor` filled in
- `approvals`

A missed landmark or a bone name not in the rig fails the checks. Fix the spec and ask for `manifest` to be rerun.

## The egg (CH-13): a spec, not crops

Serena chose on November 28, 2026 to build the egg in code, so it never goes to Meshy and has no crops, renders, manifest or credits. Your part is to read its proportions off [CH-13](visual-references/characters/CH-13-The-Egg.png) into `workshop/staging/egg/spec.json`, explain your readings in `workshop/staging/egg/NOTES.md`, and show Serena. She approves the spec before Claude Code builds, then approves the built egg's shape from Claude Code's pictures before it ships. Work on a branch `workshop/egg` started from `claude/egg-character-pass-step-2-nzmeql`, which has the egg's registry entry.

The closed egg is a spiral of felt bands in the two star colours, alternating, with a raised cord along every seam. Each band is also one petal: at the hatch the petals fold outward from a hinge low on the egg, their twist relaxes, and the spiral unwinds into the upright lotus of the hatch moment. Lengths are fractions of the egg's width, so the numbers don't depend on the sheet's pixels.

```json
{
  "egg": {
    "aspect": 1.2,
    "taper": 0.15,
    "bands": 8,
    "twist": 0.5,
    "puff": 0.04,
    "cord": {"width": 0.035, "height": 0.02},
    "speckle": {"per_band": 14, "size": 0.012},
    "hinge": 0.22,
    "open": {"angle": 70, "untwist": 1.0}
  }
}
```

- **`aspect`**: height divided by the widest width.
- **`taper`**: how much narrower the upper half is than the lower; 0 is a symmetric oval.
- **`bands`**: how many bands go all the way round, an even number so the two colours alternate. It is also the petal count, so weigh the closed eggs against the petals in the hatch moment and say in the notes how you settled it.
- **`twist`**: how many turns a band makes from base to tip, as seen in the top row.
- **`puff`**: how far a band bulges between its seams.
- **`cord`**: the braided cord along each seam, its width and how far it stands proud.
- **`speckle`**: the pale seed stitches, how many on each band and how big.
- **`hinge`**: where the petals bend, as a fraction of the egg's height from the base. Everything below stays as the cup.
- **`open`**: how far the petals fold out, in degrees from closed, and how much of the twist relaxes as they open (1 is fully upright).

Don't judge colour. The game supplies the two star colours and the felt.

## Button (CH-03): a skeleton built here, not by Meshy

Serena approved custom procedural animation for Button on November 28, 2026, and his registry entry has `rig: none`. Meshy's rigger only takes humanoids and four-legged animals. Production generates and remeshes him (about 25 credits) and downloads the unrigged model as `workshop/staging/resident-button/base.glb`. It never calls the rigger. The workshop then builds his skeleton locally. The full method is in the [protocol](../workshop/PROTOCOL.md#local-articulation-rig-none). Your part changes in three places:

1. **Shape review of the base.** Review `renders/front|side|back|top.png` of the unrigged base the usual way: silhouette, the strong upright tuft, the plump body, the beak facing +Z, no beret, no extra pieces. Note how the wings sit against the body. If they're fused into it, say so in `NOTES.md`, because it decides whether he can fly without tearing.
2. **The spec.** Copy [`workshop/templates/button-spec.json`](../workshop/templates/button-spec.json) to `workshop/staging/resident-button/spec.json`. Keep every joint name, the hierarchy, every motion and transition and their angles. Replace only the numbers that depend on his real shape, reading them off the render grids the same way you read landmarks:
   - each joint's `pivot`: the hip, the base of the neck blend, the base and middle of the tuft, each shoulder, the root of the tail, each ankle;
   - each `region`: the ellipsoid `centre` and `radii` around the part the joint moves, the `soft` edge, and the `gates` that stop it at the right place (`["y", from, to]` rises from 0 at `from` to 1 at `to`; `sx` measures outward on the joint's own side);
   - the two `sockets`: the beak tip, where the letter is held, and the front of the chest between the wings, where the pebble sits.

   Mirrored joints (`wing`, `foot`) are written once, for his left (+X), and the right side is made automatically. Add his `landmarks` and `game` block as for the hatchlings when Claude Code asks; the skeleton doesn't need them.
3. **Reading the results.** Ask the key holder, or any Claude Code session, to run `python3 workshop/workshop.py articulate resident-button`. It costs nothing and can be rerun as often as you like. Then read:
   - `renders/poses.png`: front and side of the model in every motion. Look for skin pulled into points, a wing dragging the body with it, a tuft that bends the skull.
   - `manifest.json`: under `checks`, one line each for joint ownership, all motions and all transitions. Under `motions`, the torn, crushed and dragged counts for every motion and every transition step.

   If a motion fails, first adjust that joint's region (a softer edge or a wider gate spreads the bend), then rerun. Keep the angles: they are what the game needs. If full flight still tears, the wings are fused too tightly to spread. Tell Serena with the numbers. The approved fallback keeps every joint name. A local fix presses the sculpted wings into the body, the wing joints become `"skin": false` (and lose their regions), and the game hangs procedural felt wings on them.

When `articulate` reports all checks passing, the status is `validated`. Show Serena the base renders, `poses.png` and the manifest summary. Record her shape approval with the articulated `model.glb`'s sha256 (from the manifest's `file`), exactly as for the hatchlings.

Button's beak stays solid for now: head movement, the puff and his voice carry his chirps and scolding. A separate `beak` joint is reserved for a later refinement; don't add one.
