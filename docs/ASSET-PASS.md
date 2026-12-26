# The asset pass: everything through Blender

Asked for by the player on 25 December 2026: **rebuild every asset** in Blender, within the budget, and better in style. No exceptions, also not for what scored 9 or 10.
**Under way since 26 December (v2.234; stage 1 reworked in v2.236 after "better, not great").** **Stage 1 is approved with an 8 (26 December): "good enough for these filler items". Next: stage 2.** This page says what, in what order, how, and when it is good.

- What happens to each asset: `ASSET-LIST.md` (85 lines, all rebuilt).
- What it must look like: `DESIGN-STYLE.md`. What it may cost: `GRAPHICS-RULES.md`.
- Sea, sky, clouds, weather and the screen are not models, so they are not in here.

## What "better" means
The game already has one hand. The pass makes it steadier; it does not change it. For every asset, in this order:
1. **Outline:** stronger, known from its shadow.
2. **Big shapes:** pushed, a little too thick, one thing crooked.
3. **Edges:** planed, so the sun draws them.
4. **Colour in three tones,** with soft shade baked in. This gives the most for the least: it costs nothing per pixel.
5. **One detail that tells a story,** where you look first.
6. **Then** take away: whatever is hidden, whatever is too small to see.

## What is loved is rebuilt too
- The list says what **stays**: the thing people know it by. The captain keeps his yellow coat, Zoutmond its outline.
- A new shape, not a new character. Somebody who was away for a month must know everything again at once.
- The new one has to be better than the old one, side by side in the game. If it is not, it is made again, not left out.
- Until its stage is approved, the old one is one line away (`propBaked`, stage 0).

## How good is good enough
The player, 26 December: an 8 is enough for filler, the things you sail past. Reached: stop polishing and go on. That was said of filler only: what you look at for long, or love (your boat, the captain, people, creatures, landmarks), has to earn more, so don't take 8 as the bar there.

## Stages
A fresh chat for each stage. Pictures of old and new, and your number, before the next one begins.

| Stage | What | Lines | Why here |
|---|---|---|---|
| 0 | Tools, and the light: see below | | Models are judged in the final light |
| 1 | Proof: red bell buoy, hulk, kraken arm, guardian rock | 4 | Three with the clearest faults, and the test buoy. Is this the style? |
| 2 | Small things at sea | 17 | Quick, and they set the tone |
| 3 | Boats and ships | 14 | Always in view |
| 4 | Rock, ice and buildings at sea | 12 | Fewest commands for most picture |
| 5 | Creatures | 12 | They move: bones and bends stay in code |
| 6 | People | 6 | The islanders and the mother |
| 7 | Island parts | 10 | The biggest win in cost: 17 islands are too heavy |
| 8 | Landmarks and wonders | 7 | The pictures people remember |
| 9 | Your boat and the captain | 3 | Last, when the hand is sure |

After stage 1 the style is fixed. If it is not right, only four things were made.

### Stage 0: where it stands
1. **Done: a pack.** `build.py` writes `js/baked/<script>.js` (a model of 2,000 triangles is about 45 kB before zipping). `js/boat/baked.js` unpacks it at first use: `bakedMesh('name')`, `bakedLOD('name', metres)`, `bakedGeo('name')`. They give null when there is no new model, and the caller then builds the old one.
2. **Done: old beside new.** DEV > New models: both on the water off the bow, and a switch back to the old ones. `?oldmodels` in the address does the same.
3. **Done: rocks, hide and far versions** in `kit.py` (`hull`, `chunk`, `hide`, `far`), `check.py` asked for every model by `build.py`.
4. **Before stage 7: the island shader split** (`GRAPHICS-RULES.md`, 3b). Things at sea have their own light, so it doesn't hold up stages 1 to 6.
5. **Still wanted: one recording on the A56,** as in `GRAPHICS-BUDGET.md`. The budgets are estimates until then.

### Start of stage 2 (a fresh chat)
1. `git pull`; `pip install bpy --break-system-packages` if Blender is not there. Read this page, `DESIGN-STYLE.md`, the stage 2 table in `ASSET-LIST.md` and `tools/blender/README.md`. Look at `tools/blender/models/first_four.py` as the example.
2. A new script `tools/blender/models/small_things.py`, its data in `js/baked/small-things.js` (add it to `FILES` in `index.html`). All 17 are filler, but Pip's keepsakes and her hat are seen close: give those the most time.
3. In groups: buoys and task things; drifting things; places (sandbar, jetty, lamp post, reef); Pip's things. After each group one sheet with `tests/close.js`.
4. What stands or floats in the water gets its foam by itself. `SKIRT` serves the nearest ten; crates that are instanced need their own answer.
5. `tests/assets.js` fails on a few old models ("float things" is one): look at that first, it makes the old pictures.
6. Show the player one sheet, old beside new, and ask one number for the stage.

### Learnt in stage 1
- **Nothing may just stick out of the water.** The build measures the outline at a few heights (`LEVELS`; `OVER` for a belly that hangs over) and `SKIRT` in `js/boat/baked.js` lays a wet line and torn foam round it, in one command for everything near you. `bakedMesh` does it by itself; for a mesh of your own: `skirtOn(mesh, name, wildness)`.
- Edges are lighter than faces (`wear`), shade goes to violet and not to black, the foot is dark and wet, the top catches light. The kit does this (`finish`).
- An outline must hold: broken things keep one unbroken line (the top strake), and break inside it.
- A figure in rock needs one thing you name at once: a crown, a staff with a lantern, a belly.
- Look at it from her boat, near and by low sun: `node tests/close.js`. Far from the boat the drawn sea is coarser than the waves and things on the water sink into it.
- A rock with a face needs few, large shapes and a deep shadow under the brow. Judge it with the sea round it (`WATER` in the script): half of it is under water.
- What bends goes on bones as one skin (`krakenArmNew`), from 13 commands to 1. It needs its own material (`BLIGHT.mat(false, false, true)`).
- Rings of points that lie half a step round from each other (`hide`) don't show as rings.
- The wrecks carry her own colours: cream strake, red line, red top. That says more than any detail.

## How one asset is made
1. Photograph the old one in the game: near, at its normal distance, at dusk (`tests/model.js`, or `tests/assets.js` for the studio).
2. Write in one line what it must say. Look at it as a shadow first.
3. Build it with `tools/blender/kit.py`, one script for each group in `tools/blender/models/`, so it can always be made again and changed: `python3 tools/blender/build.py first_four "kraken arm"`. The kit planes edges, tints facets, bakes shade and cuts away what is hidden.
4. The far version comes from the same script.
5. `build.py` must say OK for every model.
6. The ten questions of `DESIGN-STYLE.md`.
7. In the game, beside the old one (`node tests/pair.js`, DEV > New models). What moves (sails, arms, faces, lamps) must still move, and what you can bump into must still be where it was.
8. `node tests/budget.js out/game king bay`, and `live.js` for errors.

At the end of a stage also: one robot voyage through the whole story, islands baked again if they changed (`tools/far-bake/bake.sh`), version up, GitHub and the artifact.

## Done when
- Every line of `ASSET-LIST.md` is replaced.
- No model scores under 7, and the average goes from 8 to 9.
- Calm views stay within 120 drawing commands, and no view goes above 180 or 500,000 triangles.
- High at sharpness 2 misses fewer than 2 in 100 frames on the A56.

## Known traps
- Zoutmond, Lantern Bight, Aurelis Sunk and Inis Ceo come out of the same new parts as the rest, so they change together. Photograph them from the water before stage 7.
- The boat's sail, rigging, wear and her things hang on named parts (`B.main`, `B.till`, `B.lamp` and so on). Keep the names.
- People share the captain's bones. New shapes, the same bones.
- Far islands are baked from the near ones. Changed parts mean baking all 52 again.
- The seas that are still to be done in the roadmap (Ember, Sleeping, Frozen) may change the list. Run `tools/blender/assets.py` again after them.
- `?` in the list is not counted yet: island parts are made inside `lab-islands.js` and need a small script to stand alone (stage 7 starts with that).
- `tests/assets.js` can't show "old light 1", "wonder 7", "float things" and "life puffin" (the first gives an error: "Invalid array length"). Find out why before stage 4.
