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
