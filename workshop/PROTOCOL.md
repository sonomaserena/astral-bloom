# Asset Workshop protocol

The Where Stars Hatch Asset Workshop turns an approved concept sheet into a checked, rigged `.glb` that the game can dress in its own felt. ChatGPT prepares and reviews. Whoever holds the Meshy key runs production. Claude Code integrates and releases. Serena approves twice: once before credits are spent, and once before a shape reaches the game.

The [Meshy Character Pass](../docs/Meshy-Character-Pass.md) still decides what gets made and in what order. The [character README](../docs/visual-references/characters/README.md) still governs what may be taken from a sheet.

## Mandatory production readiness gate

[Production Reference & Asset Readiness Protocol (PRARP)](PRODUCTION-READINESS.md) is effective for all future assets and replacement meshes, including procedural/manual work. Review the exact production reference against its asset-type requirements and obtain separate owner production-reference approval **before production or paid submissions**. Canonical concept approval does not clear this gate. If any required item is missing or fails, stop. Use the [readiness checklist](templates/production-readiness-checklist.md). The automated gate is active; individual assets remain blocked until their exact readiness approval passes. The protocol defines legacy release protections and the Claude-usage-first repair/regeneration policy.

## Which sheet an asset crops from

An asset's registry `sheet` is the image its crops are cut from. For new production it must be the reference that passed the readiness gate; the approved concept sheet may serve this purpose only when it independently qualifies. When the concept sheet's turnaround can't give Meshy a clean body (a prop held against it, overlapping views), Serena can supply a **production turnaround** with a `-P` suffix, such as CH-01-P. The registry's `sheet` then points at the production turnaround and `concept_sheet` keeps the canonical design for reference. Whoever changes an asset's `sheet` also clears its crop boxes and any crop approval, because boxes are measured in that sheet's pixels. Props a production turnaround leaves out (the Angler's rod, line and cork) stay separate pieces the game builds in code. See the [character README](../docs/visual-references/characters/README.md#concept-sheets-and-production-turnarounds).

For difficult humanoids, use the [front-first reference preparation guidance and founding resident candidate plans](PRODUCTION-READINESS.md#preparing-cleaner-production-references). Individual high-resolution views may be assembled into a single registered production plate without stretching; the existing crop/hash workflow still applies. Keep removable or thin accessories separate where they would interfere with geometry, reusing original procedural attachments where suitable. Allocate fine fabric details to original runtime materials as described in PRARP; Meshy still supplies shape only.

## Who does what

| Step | Who | Writes |
| --- | --- | --- |
| Propose crop boxes for the stage's front, side and back views | ChatGPT | `registry.json`: the asset's `crops.boxes`, status `crops-proposed` |
| Approve the crops | Serena | ChatGPT records it in `registry.json` under `approvals.crops` |
| Produce: generate, remesh, rig, render, check | Key holder (normally a Claude Code session) | `registry.json`, `staging/<asset>/model.glb`, `renders/`, `manifest.json`, the credit log. For rig `none`: generate and remesh only, into `staging/<asset>/base.glb` |
| Review the shape and write the spec | ChatGPT | `staging/<asset>/spec.json`, a short review in `staging/<asset>/NOTES.md`. For rig `none`, the spec also holds the skeleton, motions and sockets |
| Articulate (rig `none` only): build the skeleton locally, draw the poses, check | Anyone; free, no Meshy key | `registry.json`, `staging/<asset>/model.glb`, `renders/poses.png`, `manifest.json` |
| Approve the shape | Serena | ChatGPT records it under `approvals.shape`, with the model's sha256 |
| Integrate, test, release | Claude Code | `prototype/`, the workflows, status `integrated` |

One writer per area keeps branches from colliding. ChatGPT never edits `prototype/`, `tools/` or `.github/`. Claude Code edits a `spec.json` or `NOTES.md` only when asked to.

## Stages

`planned` → `crops-proposed` → `crops-approved` → `generated` → `remeshed` → `rigged` → `validated` → `shape-approved` → `integrated`. An asset whose rig is `none` goes `remeshed` → `articulated` → `validated` instead. An asset can also become `rejected`. `workshop.py` moves the production stages itself, and people move the rest.

## Credits

- Paid steps refuse to run without a crop approval that repeats the registry's exact boxes, or if the concept sheet changed.
- A step that already has a task is never paid for twice. An interrupted step resumes its existing task. A deliberate repeat needs `--retry "reason"` and is recorded as an attempt.
- Every paid step checks the balance first and stops if it would leave less than the registry's reserve (100 credits).
- The credits Meshy actually charged are written to the registry and appended to the [credit log](../docs/Meshy-Credit-Log.md) automatically.
- Ask Serena before buying credits.

## Local corrections and functional rig checks

A small, predictable fault in a generated model may be fixed locally. Under the [readiness protocol](PRODUCTION-READINESS.md#4-resource-and-visual-acceptance-policy), conserving Claude usage takes precedence over conserving Meshy credits; recommend regeneration early for costly reconstruction, subject to owner authorization and the credit reserve. Each fix is a script in `workshop/fixes/`, applied with `python3 workshop/fixes/apply.py ASSET SCRIPT "what it does"`, which records the script and both hashes under the asset's `local_edits`. A fix changes the model's hash, so it needs a fresh shape approval. For an asset articulated locally, a fix to the sculpt itself takes `--base`: it edits the unrigged `base.glb`, so the fix survives every rebuild of the skeleton. Run `articulate` again afterwards.

**Meshy humanoid (biped) rigs** arrive the way Blender exports them: bones under an `Armature` node scaled 0.01, every bone resting with a rotation, and a baked animation clip. `fixes/humanoid_rest.py` normalises that, through `apply.py` like any fix. It folds the scale into the bone positions, rests every bone unrotated at its exact position, rebuilds the inverse bind matrices to match and removes the clip. Every vertex, normal, UV, index, weight and bone name is unchanged, and the bind pose doesn't move. `fixes/humanoid_check.py MODEL [POSES.png]` then bends the head, shoulders, elbows, hips and knees, singly and in walking, waving, rod-lifting and sitting poses, against the same tearing limits as the motion checks.

**Freeing a humanoid's arms** (`fixes/humanoid_free_hands.py`, through `apply.py`). Meshy fuses arms that hang close to the body into the garment, so arm movements tear the felt however the weights are set. The fix:

- Cut the skin the arm shares with the garment below armpit height. The arm is told apart by its nearest bone, within the sleeve radius measured from the model itself.
- Close each opening with separate arm and body caps, so no web of skin rebuilds between them.
- Let the freed arm follow only the arm bones.
- Ease the forearm and hand out by up to 0.015, so the cut faces don't meet at rest.

Bone names, the skeleton and the inverse bind matrices are unchanged. Keep the normalised model as `model-normalised.glb` first.

**Seated corrective shapes** (`fixes/humanoid_seat_correctives.py`, through `apply.py`). A garment that covers the thighs has to fold at a seat, and skinning can't fold felt. The fix stores corrective shapes as sparse glTF morph targets, which apply in rest space before skinning. For each stage of a movement, the model is posed, the torn and crushed felt relaxes back toward its natural edge lengths while everything else holds still, and the difference is stored. Three sets of four stages:

- `seat`: both hips and knees bending into the full seat, weighted by the smaller of the two hips' flexion.
- `strideL`: one hip bending forward alone, weighted by how far it is bent beyond the other.
- `strideR`: the same for the other hip.

A hip's flexion is its x turn divided by −1.35, clamped to 0..1. A set's weight blends its neighbouring pair of stages, as the wing wrap does. The rules live in the mesh's extras under `correctives`. `geometry.pose` applies them automatically, so every check, pose sheet and transition sees what the game will.

At integration, the game must compute the same weights each frame from the two `UpLeg` turns and set the morph weights before skinning. Offsets under 0.5 mm aren't stored, which keeps the files inside the size limit.

The manifest checks a rig by what the game does with it, not by counting bones. Each bone in `spec.json` `game.bones.sway` is turned 0.25 rad on Z and may move at most 30 vertices outside its own region (more means it drags the skull). The `legs` are swung ±0.35 rad on X in both walking phases and may stretch at most 25 triangle edges past twice their length (more means the skin tears). The head and chest bones must each carry part of the body. A registry `limits.bones_min` per asset guards against a rig being swapped. `fixes/skeleton_report.py` and `fixes/pose_render.py` make the skeleton and pose pictures for review.

## Local articulation (rig `none`)

Meshy's rigger takes only humanoids (`biped`) and four-legged animals (`quadruped`). Anything else, Button first, has rig `none`: Meshy generates and remeshes it, and the workshop builds its skeleton itself.

1. **Produce** sends only the generate and remesh steps, about 25 credits, and never calls the rigger. It downloads the remeshed model straight away into `staging/<asset>/base.glb`, because Meshy deletes API models after three days. It draws the grey renders and stops at `remeshed`. Running it again pays for nothing. An asset whose rig is anything but `biped`, `quadruped` or `none` is refused before a single credit is spent.
2. **ChatGPT reviews the base renders** as for any shape, then writes `spec.json` from the asset's template (Button's is [`templates/button-spec.json`](templates/button-spec.json)). It keeps every joint name, motion and angle, and replaces the pivots, regions and socket points with positions read off the renders.
3. **Articulate** (`workshop.py articulate ASSET`, free) builds `model.glb` from the base and the spec, records both hashes under the asset's `articulation`, draws `renders/poses.png` and writes the manifest. If every check passes, the asset is `validated`. Changing the spec and running it again is the normal way to tune. Once the shape is approved it refuses to rebuild, because that would change the approved file.
4. **Serena approves the articulated model** with `approvals.shape`, as for any asset. The hash is the articulated `model.glb`, so the approval covers the skeleton and the weights too.

**How the skeleton is made.** Each joint has a pivot and, except the root, a region: an ellipsoid with a soft edge, cut by optional gates along an axis. Every vertex starts wholly on the root, and each joint takes the share of its parent's weight that its region gives the vertex, so blends follow the hierarchy. A joint with `"mirror": true` becomes `.L` (+X, the creature's own left) and `.R`. A joint with `"skin": false` owns no skin. It is an attachment point for a separately built procedural piece. Joints rest unrotated, as the game requires. [`articulation.py`](articulation.py) documents the format.

**What the manifest checks.** Every articulation joint exists. Every skinned joint is the strongest influence on at least 20 vertices. Attach-only joints own none. Every motion in the spec, single or combined, is posed and may tear (stretch past twice its length) at most 25 triangle edges and crush (shrink below a tenth of its area) at most 25 triangles. A motion marked `"leak": true` (sways of small parts like the tuft) may also drag at most 30 vertices outside the bones it turns. Every transition is checked at each intermediate step, not only at its ends. Sockets must sit on a real joint, near the surface. Angles are radians, local to the joint, applied x, then y, then z, then `s` for a uniform scale. The game composes turns the same way.

**Button's skeleton: ten joints.**

| Joint | Parent | What it does |
| --- | --- | --- |
| `body` | (root) | At the hips; owns the lower body. The game moves and scales it for hops, perching, landing squash and walking. |
| `chest` | `body` | Breast and upper body: the scolding puff (scale), leaning forward to hop. Parent of the head and wings. |
| `head` | `chest` | Quick tilts, nods, looking about, the guilty sideways look, tucking down to sleep. Carries the beak socket. |
| `tuft.1` | `head` | Base of the tuft: sways, bristles when he scolds, droops forward in sleep. |
| `tuft.2` | `tuft.1` | Tip of the tuft, so it bends and flops instead of tipping over stiffly. |
| `wing.L`, `wing.R` | `chest` | Folding, fluttering, flight, scolding flares, wrapping over the chest to sleep, clutching the pebble. |
| `tail` | `body` | Flicks, balance on landing, lifting in flight. |
| `foot.L`, `foot.R` | `body` | Little steps, tucking up on a hop or in flight, gripping a perch. |

Two sockets hang carried objects: `beak` on the head (the sealed letter) and `clutch` on the chest (the pebble between his wings). His template tests 22 motions, 7 of them combined poses (scold, sleep, flight, carrying the letter, the guilty pebble, perching, the hop crouch), and 7 transitions between them.

**Full wing articulation is a requirement.** If the fused sculpt can't fly without tearing (the synthetic test bird can't: flight tears about 65 edges while every other gesture passes), the fallback keeps the same skeleton. The sculpted wings are pressed into the body with a local fix on the base. The wing joints become `"skin": false`, and the game hangs procedural felt wings on them, the way the hatchlings' wings are built. Serena chooses the fallback from the measurements, and the bone names the game drives don't change.

**Procedural parts on attach-only joints.** When a spec has a `procedural_wings` block, `articulate` builds `wings.glb` with [`procedural_wings.py`](procedural_wings.py): one felt-pillow wing per side, laid over the patch where the sculpted wing stood, hinged at its root. The wing joint's pivot sits on that root. Each wing carries `wrap_1` … `wrap_N` morph targets: the same wing slid forward around the body in even stages. A pose's `"wrap"` (0 to 1) blends between neighbouring stages, which lets the wings hug the belly to clutch or sleep without cutting through it. The joint's turn applies on top. In every motion and every transition step, the manifest then checks two things about each wing:

- Its root stays within 0.06 of the body.
- At most 25 of its points lie deeper than 0.03 inside the body's outline, as seen from the wings' `centre`.

It also records how close each wing comes to every socket. `renders/poses.png` draws the wings in place. The game builds the same wings from the same file: one mesh per wing hung on its joint, with the wrap stages as morph targets.

**Held props.** A spec's `props` names proxy objects, each a `box` or `ellipsoid`, hung on a socket at an offset. A motion's `holds` lists the props it holds; a transition holds what its target motion holds, at its last step. Wherever a prop is held, the manifest checks two things:

- It comes within 0.03 of its holders: the body (Button's beak, for the letter), or each procedural wing (for the pebble).
- No more than 25 points sink deeper than 0.03, whether the prop into the body or a wing into the prop.

Pose sheets draw the props in place. The proxies prove the sockets, the reach and the clearance; the game supplies the real objects. `procedural_wings` also takes `shape` (`teardrop`), `pad` (a padded thickness profile) and `scallop_round` (rounded feather lobes). Their defaults leave earlier wings unchanged.

**A beak for later.** Button's first beak is solid: his chirps and scolding come from head movement, the puff and his voice. An opening beak can come later as an eleventh joint, `beak`, a child of `head` with a region over the beak. Opening it cleanly may also need the lower beak separated from the head on the base. Adding it changes the model's hash, so it needs a fresh shape approval. It renames nothing, so game code written for the ten joints keeps working. The name `beak` is reserved for it.

**Tests.** `python3 workshop/tests/test_articulation.py` (about a minute, no network, no credits) covers it end to end:

- the real bunny hatchling mesh, its Meshy rig stripped and rebuilt with a ten-joint skeleton;
- a synthetic bird with fused wings (every gesture but flight passes, and the manifest refuses it);
- the same bird with the procedural-wing fallback (everything passes);
- the command line against a fake Meshy server, proving rig `none` never reaches the rigger, the biped path is unchanged, and an unsettled rig spends nothing;
- every committed hatchling manifest recomputing identically.

## Rules that never bend

- Only the turnaround views of the stage being modelled go to Meshy. Mesh only, no texture. Crops are cut on demand and never committed.
- No colour, texture or pixel from a sheet reaches the game. A model with textures, images or vertex colours fails its checks.
- The game's release refuses any shipped model that is missing from this registry, differs from its registered file, or differs from the file Serena approved (`workshop.py check` runs in every release).
- Every paid Meshy step (produce, generate, remesh, rig, dry runs and retries) and every local `articulate` first passes the shared readiness gate (`workshop/readiness.py`): a complete `production_readiness` record whose reference bytes still match and whose owner approval (`approve ASSET production`) matches the current record and plan. A refusal sends nothing to Meshy. Resuming an already-submitted task needs no gate. The release refuses any shipped file, separate parts included, that is neither pinned by exact hash in `legacy_release_baseline` nor backed by a passing readiness record.
- The Meshy key lives only in `MESHY_API_KEY`. It is never written to the repo, a log, a manifest or a chat.

## Commands

Run from the repository root. Everything is the standard library plus Pillow, so it runs in Claude Code, in ChatGPT's Python sandbox and in GitHub Actions alike.

```
python3 workshop/workshop.py status
python3 workshop/workshop.py crop hatchling-fox            # cuts crops into staging/…/crops (not committed)
python3 workshop/workshop.py produce hatchling-fox --dry-run
python3 workshop/workshop.py produce hatchling-fox         # needs MESHY_API_KEY; resumable
python3 workshop/workshop.py render hatchling-fox
python3 workshop/workshop.py manifest hatchling-fox
python3 workshop/workshop.py readiness hatchling-fox       # read-only: what blocks production (never contacts Meshy)
python3 workshop/workshop.py approve hatchling-fox production --by Serena   # binds the reviewed record's digest
python3 workshop/workshop.py check                         # what the release runs
python3 workshop/workshop.py articulate resident-button    # rig "none": skeleton, poses, manifest (free)
python3 workshop/tests/test_articulation.py                # the workshop's own tests (no network, no credits)
python3 workshop/tests/test_readiness.py                   # readiness gate tests (no network, no credits)
```
