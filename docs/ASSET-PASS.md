# The asset pass: everything through Blender

Asked for by the player on 25 December 2026: **rebuild every asset** in Blender, within the budget, and better in style. No exceptions, also not for what scored 9 or 10.
**It starts when the work of the roadmap is done.** This is the preparation: what, in what order, how, and when it is good.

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

### Stage 0, before the first model
1. **One recording on the A56,** as in `GRAPHICS-BUDGET.md`. The budgets are estimates until then.
2. **The island shader split** (`GRAPHICS-RULES.md`, 3b), because it changes how everything catches light.
3. **A pack instead of loose files.** The test buoy is 190 kB as `.glb`. A hundred of those is too much to load on a phone. One packed file with rounded positions and colours is about 27 bytes a triangle: some 5 to 10 MB for everything, less when zipped [estimate].
4. **One way in.** `propBaked('name')` gives the Blender model when it is there and the old one when it isn't, so every asset can go back with one line. The Meshy slots stay for trying things out on the phone.
5. **The light of the game in Blender's preview,** so what is approved there also looks like that at sea.

## How one asset is made
1. Photograph the old one in the game: near, at its normal distance, at dusk (`tests/model.js`, or `tests/assets.js` for the studio).
2. Write in one line what it must say. Look at it as a shadow first.
3. Build it with `tools/blender/kit.py`, one script per asset, so it can always be made again and changed. The kit planes edges, tints facets, bakes shade and cuts away what is hidden.
4. The far version comes from the same script.
5. `python3 tools/blender/check.py thing.glb prop` must say OK.
6. The ten questions of `DESIGN-STYLE.md`.
7. In the game, beside the old one. What moves (sails, arms, faces, lamps) must still move, and what you can bump into must still be where it was.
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
