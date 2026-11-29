# Mrs. Birdsong (CH-02-P): bounded correction pass, and arm-angle verification for both residents

Claude Code, November 29, 2026. One owner-approved local pass, no Meshy credits. Validation limits unchanged (25 torn edges, 25 crushed triangles, per motion and per transition step). Live residents, Button and legacy pins unchanged.

## Diagnosis refined

At the checkpoint I placed her tears at the shoulder tops. Measured against her skeleton (shoulder joint at y 1.02), they actually sit between y 0.81 and 0.99. That is where her upper sleeve rests against her side above the visible gap, plus the turtleneck at 0.98–1.05. Every torn arm-raise edge joins an arm-only vertex to a body vertex carrying partial arm weight: a hard weight step across a contact band about 18 cm tall, made worse by deep knit relief.

## The pass (`fixes/humanoid_shoulder_relax.py`, trial)

The script finds the vertices that tear in probe poses and grows them three rings over the welded surface. It diffuses the skin weights across that patch, Taubin-smooths the knit relief with each move capped at 1.5 cm, and rebuilds the normals. Head, hands and anything below the hem are frozen.

1. It was first run on the checkpoint model. The seat correctives' morph region covers the same flank band, so freezing morph vertices left only 9 seed points. It was then run on the hands-freed model from before the seat shapes, so they could be re-solved afterwards.
2. Unbounded smoothing moved one turtleneck hub 11.8 cm, which would cave in the collar. The 1.5 cm cap was added; knit relief stands 1–2 cm proud.
3. Probing with outward poses only improved them (arm raise 47 → 23, head turn 28 → 10) but worsened inward gestures. The final configuration adds her own checked upper-body motions as probes.

Final configuration (torn/crushed, upper-body motions; seat shapes not yet re-solved):

| Motion | Checkpoint | Pass | |
| --- | --- | --- | --- |
| head turn | 28/1 | 12/2 | now passes |
| arm raise | 47/0 | 23/0 | now passes |
| storytelling, finger raised | 28/0 | 22/0 | now passes |
| arm forward | 23/0 | 13/0 | passes |
| wave | 70/0 | 39/0 | fails |
| lift rod | 48/0 | 41/0 | fails |
| peering through the telescope | 52/0 | 54/0 | fails |
| looking over her glasses | 49/2 | 52/2 | fails |
| raising a teacup | 30/0 | 29/0 | fails |
| laughing, hands to chest | 38/1 | **59/1** | fails, worse |
| knitting | 35/0 | **71/0** | fails, worse |

At review and phone scale (`renders/relax-attempt-vs-checkpoint.png`), the armpit in the arm raise is cleaner. The web under her waving arm remains. In the inward gestures, the sleeve drags a diagonal sheet of sweater across her chest.

**Result: fails. Not applied.** Spreading weights over the contact band trades outward tears for inward ones, which shows the defect is in the geometry: the sleeve and torso are fused across that band, and weights can't separate surfaces that share skin. The candidate model stays at its checkpoint skinning. Per the brief, no further cycles.

## File budget (applied)

`fixes/strip_unused_attributes.py` drops `TEXCOORD_0` and `TANGENT`, which `residentFelt` never reads (it shades from bind-space position, normals and vertex colours), and compacts the buffer. 2,878,220 → **2,299,028 bytes**, under 2.5 MB. Positions, normals, skin and all twelve morph targets are byte-identical in effect (arm raise 47/0 and full seat 2/2 before and after). The manifest's size check now passes. Model `e51a5125…` → `71e595fe…`.

## Arm angles: verified, with a correction to the checkpoint

The checkpoint said the old arms hung close and the new ones sit about 35° out. The bones say otherwise. The live skeletons were already angled; the new ones are only a little wider.

| Model | Upper arm from vertical (left, right) |
| --- | --- |
| Live Angler | 36.2°, 34.5° |
| New Angler | 42.5°, 43.4° |
| Live Mrs. Birdsong | 39.8°, 42.4° |
| New Mrs. Birdsong | 45.3°, 46.8° |

Only one arm animation ships: the Angler's seated `fishingPose` (`prototype/world/world.js` ~974–980), which hangs the rod on his left hand bone. In that pose, with lift 0 and 1, the new Angler's hands land 14–17 cm from the live Angler's. A pure shoulder offset (LeftArm z −0.110, RightArm z +0.155 rad) closes that only to 8–12 cm, because his arm length and shoulder width differ too. **A shoulder offset alone is not sufficient.** At integration, fit his `fishingPose` arm angles per model to hand targets: data only, no new routine. The rod stays in his hand either way, since it follows the bone. Mrs. Birdsong has no arm animation in the game (head aim and hat only), so she needs no offset until gestures are animated.

## Angler: retained as passing; cardigan notes before integration

His geometry and skinning are unchanged and pass every motion and transition. Visible items to resolve or accept before integration:

1. **Seated, including the shipped fishing pose:** small shards where the cardigan opens over the knit at the chest, and a flap at the back of the hem in side view. This is the most conspicuous item, because fishing is how players see him.
2. **Raised arm (casting, waving):** a thin web under the arm, and a fin at the back of the hem in side view.

Each is smaller than the live Angler's equivalent, but they are still real defects. The closures that hand-freeing creates, and the seat solve's lap folds, are where to look.

## Recommendation for Mrs. Birdsong

The shortest reliable path is **a smoother production reference, then one regeneration** (about 30 credits: generate 20, remesh 5, rig 5). The established automated fixes then run as they did for the Angler, at low Claude usage. The redraw changes two things and keeps everything else:

- **More armpit clearance:** arms at about 40–45° with visible background under the sleeve right up to the armpit, not only from mid-sleeve down. This removes the fused contact band, the actual cause.
- **Calmer knit:** cables drawn as shallow surface pattern rather than deep sculpted ridges, and a slightly less bulky upper sleeve. The material pass supplies the knit look, as the production rules already intend.

The alternatives are worse:

- **Regenerating from the same sheet** would likely reproduce the same contact band.
- **Selective modular construction** (procedural sleeves on a sleeveless body) would work but means new construction and fitting, so more Claude usage and more risk.
- **Accepting her at the checkpoint** isn't open: ten motions fail, and the owner has ruled out accepting on resemblance to the live model.
