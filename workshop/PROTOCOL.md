# Asset Workshop protocol

The Where Stars Hatch Asset Workshop turns an approved concept sheet into a checked, rigged `.glb` that the game can dress in its own felt. ChatGPT prepares and reviews. Whoever holds the Meshy key runs production. Claude Code integrates and releases. Serena approves twice: once before credits are spent, and once before a shape reaches the game.

The [Meshy Character Pass](../docs/Meshy-Character-Pass.md) still decides what gets made and in what order. The [character README](../docs/visual-references/characters/README.md) still governs what may be taken from a sheet.

## Which sheet an asset crops from

An asset's registry `sheet` is the image its crops are cut from. Usually that's the approved concept sheet. When the concept sheet's turnaround can't give Meshy a clean body (a prop held against it, overlapping views), Serena can supply a **production turnaround** with a `-P` suffix, such as CH-01-P. The registry's `sheet` then points at the production turnaround and `concept_sheet` keeps the canonical design for reference. Whoever changes an asset's `sheet` also clears its crop boxes and any crop approval, because boxes are measured in that sheet's pixels. Props a production turnaround leaves out (the Angler's rod, line and cork) stay separate pieces the game builds in code. See the [character README](../docs/visual-references/characters/README.md#concept-sheets-and-production-turnarounds).

## Who does what

| Step | Who | Writes |
| --- | --- | --- |
| Propose crop boxes for the stage's front, side and back views | ChatGPT | `registry.json`: the asset's `crops.boxes`, status `crops-proposed` |
| Approve the crops | Serena | ChatGPT records it in `registry.json` under `approvals.crops` |
| Produce: generate, remesh, rig, render, check | Key holder (normally a Claude Code session) | `registry.json`, `staging/<asset>/model.glb`, `renders/`, `manifest.json`, the credit log |
| Review the shape and write the spec | ChatGPT | `staging/<asset>/spec.json`, a short review in `staging/<asset>/NOTES.md` |
| Approve the shape | Serena | ChatGPT records it under `approvals.shape`, with the model's sha256 |
| Integrate, test, release | Claude Code | `prototype/`, the workflows, status `integrated` |

One writer per area keeps branches from colliding. ChatGPT never edits `prototype/`, `tools/` or `.github/`. Claude Code edits a `spec.json` or `NOTES.md` only when asked to.

## Stages

`planned` → `crops-proposed` → `crops-approved` → `generated` → `remeshed` → `rigged` → `validated` → `shape-approved` → `integrated`. An asset can also become `rejected`. `workshop.py` moves the production stages itself, and people move the rest.

## Credits

- Paid steps refuse to run without a crop approval that repeats the registry's exact boxes, or if the concept sheet changed.
- A step that already has a task is never paid for twice. An interrupted step resumes its existing task. A deliberate repeat needs `--retry "reason"` and is recorded as an attempt.
- Every paid step checks the balance first and stops if it would leave less than the registry's reserve (100 credits).
- The credits Meshy actually charged are written to the registry and appended to the [credit log](../docs/Meshy-Credit-Log.md) automatically.
- Ask Serena before buying credits.

## Local corrections and functional rig checks

A small fault in a generated model is fixed locally before paying Meshy again. Each fix is a script in `workshop/fixes/`, applied with `python3 workshop/fixes/apply.py ASSET SCRIPT "what it does"`, which records the script and both hashes under the asset's `local_edits`. A fix changes the model's hash, so it needs a fresh shape approval.

The manifest checks a rig by what the game does with it, not by counting bones. Each bone in `spec.json` `game.bones.sway` is turned 0.25 rad on Z and may move at most 30 vertices outside its own region (more means it drags the skull). The `legs` are swung ±0.35 rad on X in both walking phases and may stretch at most 25 triangle edges past twice their length (more means the skin tears). The head and chest bones must each carry part of the body. A registry `limits.bones_min` per asset guards against a rig being swapped. `fixes/skeleton_report.py` and `fixes/pose_render.py` make the skeleton and pose pictures for review.

## Rules that never bend

- Only the turnaround views of the stage being modelled go to Meshy. Mesh only, no texture. Crops are cut on demand and never committed.
- No colour, texture or pixel from a sheet reaches the game. A model with textures, images or vertex colours fails its checks.
- The game's release refuses any shipped model that is missing from this registry, differs from its registered file, or differs from the file Serena approved (`workshop.py check` runs in every release).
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
python3 workshop/workshop.py check                         # what the release runs
```
