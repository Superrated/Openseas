# The asset pass: everything through Blender

Asked for by the player on 25 December 2026: **rebuild every asset** in Blender, within the budget, and better in style. No exceptions, also not for what scored 9 or 10.
**Under way since 26 December (v2.234; stage 1 reworked in v2.236 after "better, not great").** **Stage 1 is approved with an 8 (26 December): "good enough for these filler items". Stage 2 got a 6 ("you can do better, a bit sloppy and not easy to read"), was reworked in v2.238 and is approved ("looks fine now", 26 December). Stage 3 got a 6.5 ("do better"), then a 7 ("too generic; charming and cute"), got faces in v2.241 ("a bit too much, stay in the game's style"), was made again in v2.242 and is approved ("good enough", 26 December). Stage 4 is approved, all of it ("it's all gold", 26 December). Stage 5, creatures, is approved ("good enough", 26 December). Stage 6, people, was sent back ("redo the characters, look up low poly chibi style references", 26 December), was made again as chibi (v2.256 to v2.260); he then asked for stage 7. Stage 7, island parts, is approved ("good", 27 December). Stage 8, landmarks, wonders and the big pieces of all islands, is approved ("good", 27 December, v2.268). **Stage 9, your boat and the captain, is made (v2.269): he still has to choose a captain (A, B or C) and give a number.** This page says what, in what order, how, and when it is good.

- What happens to each asset: `ASSET-LIST.md` (86 lines, all rebuilt).
- What it must look like: `DESIGN-STYLE.md`. What it may cost: `GRAPHICS-RULES.md`.
- Sea, sky, clouds, weather and the screen are not models, so they are not in here.

## What "better" means
The game already has one hand. The pass makes it steadier; it does not change it. For every asset, in this order:
1. **Outline:** stronger, known from its shadow.
2. **Big shapes:** pushed, a little too thick, one thing crooked.
3. **Edges:** planed, thin and soft, so the sun finds them. Never a line.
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
4. **Done (v2.248): the island shader split** (`GRAPHICS-RULES.md`, 3b). For stage 7: everything on an island is `LAB.MAT` (land) or its rock; triangles with their own corners and normals; finish with `bash tools/seen/bake.sh` and `tools/far-bake/bake.sh`. While ships that lie at a quay are being changed: bake those islands again too (`node tests/seen.js` names them).
5. **Still wanted: one recording on the A56,** as in `GRAPHICS-BUDGET.md`. The budgets are estimates until then.

### Stage 9, where it stands (v2.269): made, waiting for his choice of captain and a number
**Made:** the captain in three versions (`captain.py`), the boat (`wren.py`: hull, mast, boom, oars, tiller, rolled sail), everything of the pirate sloop, his hat and patch too (`pirate.py`), a pennant with a swallow tail that ripples.
- **Three captains, one switch:** DEV > New models > The captain (kept in `localStorage.captainLook`), or `?captain=b`. A: the man he was, rounder. B: an old sea dog, beard to his second button, long coat. C: close beard, hood thrown back, navy scarf. A is what everybody sees. **When he has chosen: take the other two out of `MODELS` (130 kB each), and `captainNext` and its DEV button with them; look at him once more, then build the version for strangers** (its artifact is still on v2.268).
- He is one skin on the bones he had (`skinBaked` in `boat/baked.js`, shared with the story people); his cap, brows, lids and mouth are joints. Never `.visible` on them: `castShow`.
- **Hands that hold** (`heroHands`, `play/hero-life.js`): the right one is on the tiller and follows it, with a hinged stick where he can't reach; the left one has the sheet, hauls and waves. `heroReach(H, side, place on the boat, how much)` brings a hand anywhere.
- **All ropes, the stick and the sheet are one drawing command** (`B.lines`, `ropeSet(i, a, b)` in `sail-cloth.js`; `B.ropes` is that one mesh). The bow wave and the four ribbons on the sail too. Aboard: from 26 meshes to 16. Aim was 12: what is left moves by itself.
- Her measures are still `station` in `boat-model.js`, copied in `wren.py` (`st`). Change both.
- Her paint: `'@1'` hull, `'@2'` stripe, `'@3'` bottom; `B.paint` asks `bakedDye` for the colours of the ship he sails.
- Cost: hull 9,600 triangles, mast 2,300, captain 4,500. Bay of Zoutmond: from 129 to 117 commands, from 373,000 to 395,000 triangles.
- `check.py`: for class `hero` "too small to see" is measured from close by.
- To look: `node wren.js <game> <tag> [views] [time] [hero=b] [seat=1] [h=3.2]`, `bash him.sh out/x.jpg "a b c"` (old beside new), `node acts.js <game> <tag> [helm,haul,wave,write,duck,wren...]`, `node pirate.js`.
- Checked: a robot sailed the whole story without an error; the night, the evening with Vane, the camera test, every keepsake. **Not known: how it runs on the phone.**

### The brief for stage 9, as it was
The last stage of the pass. A fresh chat.
1. `git pull`; `pip install bpy --break-system-packages`. Read this page (the top, "Stiff" just below, and stage 6 for faces), the stage 9 table in `ASSET-LIST.md`, `DESIGN-STYLE.md`.
2. **These two are looked at all the time and are loved: both had a 9.** An 8 is not the bar. The new one has to beat the old one side by side in the game, or it does not go in.
3. What stays: his yellow coat, grey beard and anchor cap; her lines, her colours, how sail and rigging work, and every look somebody paid for.
4. Where it lives now: the captain in `js/boat/captain.js` (bones `H.*`: every animation moves them, so new shapes on the same bones); the boat in `boat-build.js`, `boat-model.js`, `hull.js`, `sail-cloth.js`, `oars.js`, `her-things.js`; the looks you can buy in `pirate-gear.js` and `B.paint`. Both throw shadows through `BLIGHT` and `CAPT`: look at that before you change a mesh.
5. Faces: smooth and round, never bony (stage 6). Show him two or three captains side by side before you finish one.
6. Look at him and the boat from behind first: that is where the player sits.
7. The things at sea were all measured against this boat. If her edges or colours change, look at a buoy and a ship beside her again.

### Stage 8 (v2.268): approved, all of it ("good enough" for the first half, "good" for the wonders, capitals and smaller islands, 27 December)
**"Stiff" (the player, 27 December) was: upright, symmetric, evenly spaced, the same from both sides.** What cured it, and holds for everything big:
- One line of movement through the whole thing first (a backbone as a curve, a wave with a direction), then the parts along it. Every part a little later, longer or more turned than the last.
- What was alive is one skin (`Skin`, `digit`): palm, heel of the hand, knuckles; no stacked drums. What was built has sagged or slipped, and leans.
- Catch a moment: just let go, just asleep, just about to break. Not a thing on a stand.
**The smaller islands** (`giants.py` Spires and Murk, `giants2.py` Sleeping Sea and Witch Waters, `giants3.py` Ember and Frost; placed by the `*-isles.js` with `greatSet`):
- The old code runs on, on nothing: `hush(true)` ... `hush()` round it, or `at(greatNul(K), ...)`. So dice, landmarks, smoke, flames and people stay where they were (`isle-dice.js`: only three small landmarks moved, on Isvik, Corran and Slumber).
- What follows the ground (walls, rings of cliff, the root, the turtle, fingers over an edge) is shaped on `tools/blender/isles.json`. Moved an island? `node tests/measure.js`, build again.
- Old beside new in seconds: `bash two.sh out/old267 out/a.jpg "Lull;Isvik" 45 18 18 .3` (from `tests/`; an older game goes in `out/old...`). **But judge colour in the running game** (`node isle.js`): `bare.js` is far too warm, and a raven made blue enough for it came out navy.
- `build.py` writes its file at the very end: one model that fails, and none of the others are written either.
**The seven wonders** (`tools/blender/models/wonders.py`, `js/sea/sea-wonders.js`: `wonBaked`): one mesh each, a far version of its own from 420 m, and `'<name> glow'` for what gives light by itself. What `lines.txt` says you find there can be seen (`wonder.<sea>`).
- Hand: spiral and boat in the palm, a coin in every crease, a ladder. Spire: a hat with a lantern on its tip, a stair that stops. Saint Brine: the roof half gone, the bell (`won saintbell`) swings by itself. Galleon: made from the parts of `ships.py`, cut in two (`_take`, `_join`). Arch: the fire is a tube inside, seen only between the stones. Ribs. Frozen Ship: clear ice over her stern is a see-through mesh of its own.
- **The story needs a flat stone on the left foot of the Arch** (`guardians2.js` throws a ray at 5, 9, -14 and paints the names on it). Look at the reveal after any change to `arch_`.
- To look: `node wonders.js out/game x king,witch 75 .5,2.6 .42` (`OLD=1`: the old ones).

**The capitals, the great oven, what hangs in the Sleeping Sea** (`capitals.py`, `capitals2.py`, `js/islands/great-parts.js`): `greatSet(K, 'great bed', x, y, z, ry)` puts a thing as big as a hill down at its real size. The old code still says where; it runs on `greatNul(K)` when something else needs its places (strings of lamps, flames, smoke).
- **Too heavy means: not written.** `build.py` leaves out a model that is over its limit, and then the island shows the OLD one without a word. Read the build's last lines (NOT YET).
- The root of Lantern Bight, the plait of Hush and the mountain of Kaminos follow places measured on the island. Move the island, measure again.
- Towers, arcades and sea walls of the Drowned Spires are parts now (`sunk tfloor4a`, `tbelfry`, `ttop dome` ...), so all seven islands there changed; the black columns (`murk column`) on all islands of the Murk that have them.
- Stone from Blender goes brown in the shade: the Spires' stone is `#dad4c8`, much paler than it looks.

**Still old, all small:** the frame of the float at The Long Breath, the nets of Corran, the causeway and signs of the Murk's skerry (Dubh Sgeir), the buried village of Ashfall, the standing stones round the Hagstone. And five showpieces no island has: ruined tower, boat house, observatory, stranded galleon, sleeping giant. Offered on 27 December (stranded galleon on Mosselbank, sleeping giant on Toad Haven, ruined tower on Nettlewick, in place of what stands there); he did not answer that, so the islands stay as they are until he says so.

**The seven showpieces that stand on an island** are in `tools/blender/models/heroes.py`, set down by `js/islands/hero-parts.js` (`ISLE.hero`). `buildHero0` in `lab-islands.js` still runs, on nothing (`NUL`): it throws the island's dice and gives the people, the smoke and the beam of the light. `?oldmodels` shows the old ones.
- What moves stays a mesh of its own: `sails`, `crown`. The altar too (`mid`): on a round hilltop the middle lies higher than the ring.
- Windows go to `WG` through `heroGlow`, after the hero has its place and size.
- The mill's sails face the harbour now, not the open sea.
- Look at them: `tests/heroes.js`, old beside new.

### Stage 7, where it stands (v2.265): done and approved ("good", 27 December), cliffs, small landmarks and edge lines too
**Made, first half:** trees, bushes, grass and flowers (`plants.py`), boulders, outcrops, crags and sea stacks (`stones.py`), four cottages and a ruin, and Zoutmond's houses (`homes.py`), and yards, fences, stairs, jetties, boats, stalls and what lies on them (`yard.py`). They are used on every island of all seven seas that used the old ones.
**Made, second half (v2.264):**
- The houses, trees and small things of the six other seas: `sea_homes.py`, put in place by `js/islands/sea-parts.js`. `seaNew(WITCHY, 'stilt', (K, o, ...) => ...)` wraps a helper of `*-isles.js`: the old one runs once on land that keeps nothing (`o.r` what it gave back, `o.rg` the dice it threw), then the new model is set down with `seaSet`.
- Zoutmond: castle, town wall with towers and gatehouse, guild hall, harbourmaster's clock tower, fountain, grand stair with its lamps, and the quay wall's vaults, buttresses, ivy and tubs: `town.py`, with `ISLE.castle`, `.great`, `.quay` and so on at the end of `sea-parts.js`. The quay wall itself bends with the bay, so it is still put together in code, but in the new light (`isleMade`).
- Small leftovers in `buildGen`: fallen logs with their toadstools, stones round the hot spring, lamps along the quay.

**Made, the cliffs and the 42 small landmarks (v2.265):**
- **The cliffs:** `cliffs.py` and `js/islands/cliff-parts.js`. A cliff follows the rim, so its stones are bent along it: `cliffTile(G, name, cols, put)` asks `put(along, up, out)` for the place of every corner of a tile, and `put` goes through `W(angle, height, out)` of `lab-islands.js`. `cliffKeep` stretches only the middle of a stone, never its edges. The five styles still decide in `lab-islands.js` what goes where; their old code runs on `NUL` (inside a branch `G` is `NUL` and `G_` is the land). The turf along the rim is a tile too (`cliffTurf`). *Layered strata* stands on no island today, but it is made.
- **The small landmarks:** `landmarks.py` and `js/islands/landmark-parts.js`. `MARKS` says for each one in which seas and where (`shore`, `flat`, `high`, `foot` of the cliff, `off` in the shallows), `MARKS_WISH` gives an island what it should have first. `marksOn` runs when the island is finished, looks for what is still free, and uses none of the island's dice. Two or three on a small island, up to six on a large one, one in Zoutmond. They are in `lms` with an id `mark-...`, so treasure maps and lights find them. The waterfall (the 42nd) the islands had already. `node tests/marks.js out/game out/x.jpg` says who has what and photographs each.
- The fallen logs, spring stones and quay lamps of v2.264 were never on: the switch (`SMALL`) was read before `sea-parts.js` was loaded. Ask for such things while an island is being built, not when the file is read.

- **"Edge lines! And trees. And buildings" (the player, 27 December): everything on an island gets the thin, soft light edge of the things at sea.** Trees and most walls had none. They are not planed in Blender (a tree would be five times as heavy) but drawn by the light: `edgesOf` in `geo-kit.js` looks up once for each model which edges turn far enough outward and how wide they are (about one hundredth of the thing), every corner carries its distance to them (`aE`), and `render/land.js` lights that strip. No triangles, one small number per corner. Stone keeps its edges from Blender. Widths, and from which turn on: `isleGeo` in `isle-parts.js`; how bright: `render/land.js`. On trees finer and only where it really turns, or they look like netting. Look with `node tests/lines.js`.

**Still old:** the great oven of Kaminos, the houses that hang in the air in the Sleeping Sea, and the heroes: stage 8. `landmarks.js` itself is still needed for `limb`, `mul3` and the old `buildIsland`.

**How it works.** `lab-islands.js` still says what stands where. `js/islands/isle-parts.js` answers for each helper that has a namesake in `ISLE` (`ISLE.bush`, `ISLE.house` ...). The old helper is run once on `NUL`, a piece of land that keeps nothing, so it throws the island's dice exactly as often as before and nothing else moves. A new part picks its shape and turn with `isleDie(x, z, k)`, never with the island's own dice.
- Colours: paint `'@1'` to `'@5'` in Blender; the island hands over its own (`isleSet(G, name, [colours], x, y, z, ry, sx, sy, sz)`). `isleSpan` lays something of a metre long from one place to the next: rails, walls, ropes, bays of a jetty.
- `'<name> d'`: what only shows close by (it goes into `DGEO`). `'<name> glow'`: the panes, for the lights at night.
- A new one: the model, a function in `ISLE`, and `x = neu('x', x)` in `lab-islands.js`. Pieces written out inside `buildGen` (the jetty) get `NUL` by hand: see `JG`.

**"Shading and edge lines consistent with sea objects" (the player, 26 December, while this was being made). It holds for everything on an island:**
- What is made in Blender gets the light of the things at sea on land too (`made` in `render/land.js`): smooth light, deeper colour in the shade, no tint per facet, no blocks painted over it. It is marked by `GEO_MADE` (`geo-kit.js`) and goes by itself with `isleSet`, `isleSpan` and `bakedLand`. Change `CAPT.head` or `BLIGHT`? Change it in `land.js` too, and run `node same-light.js out/game out/x.jpg`: a rock at sea and a stone from the land side by side, at four hours.
- **"The edge lines!" (the player, on v2.261; put right in v2.262).** They were twice as wide on land as at sea. An edge is about one hundredth of the thing: `plane` is .046 times its half size (`THIN` in `stones.py`), .03 on boards and crates. Three faults to watch for: (1) a wide edge chosen for another reason (`plane > .1` also switched `rocks.block` to fewer facets); (2) a part that the game stretches: its edges are stretched too, so walls and jetty bays are made at their real length (`isleSpan(..., 2.4)`); (3) an edge where nothing turns, as between a wall and the gable above it: there it is a drawn line. **Before showing anything: `node edges.js out/game out/x.jpg`**, sea things above, island parts below, at the same size.
- Every main corner has a planed edge, also on what there are hundreds of: stones, boards, crates, walls, roofs, stepped gables. Stone has the three tones of `rocks.py` (top 1.5, side 1.1, under .86).
- What is still old on land (heroes) keeps the old light with its blocks until it is made again.

**Checks:** `node spot.js <old>,<new> out/x.jpg "Hollewiek|jetty|.7|15|6"` (a place close by, old beside new, in seconds), `bare.js` for a whole island, `node isle-dice.js <old> <new>` (people, animals, quests and finds still in the same place? Only `smoke` may differ), then `far-bake` and `seen`.

**Weight (v2.261).** Zoutmond draws 184,000 triangles at most (v2.262) (150,000 is the aim, it was 135,000), the whole picture there 302,000 of 500,000; the other islands of the Kingdoms went up by a tenth to a quarter and are within or just over 100,000. To win back in the second half: the town's old quay wall and castle, crags (250 each). `seen.js` says LOOK at Zoutmond: only because the uncut island is too big to be merged (`nv > 65000 * 8` in `merge-static.js`) and then has no surf; the real one is right. Keep it under that.

**Learnt, second half:**
- The light on what Blender made is warm and has no blue in the shade. Rock looked like mud until its colour brought the blue along (`cool` in `lab-islands.js`).
- Two pictures that are exactly the same are not a success but a switch that is off.
- A lone face (a pane, a cloth) has no inside, so Blender guesses which side is the front: some windows of the guild hall were empty. `M._add(b, col, asis=True)` keeps it as drawn. A wall above an arch is not one flat shape but a strip per stone (`overarch`): one shape with a bay in it gets torn.
- What stands a hundred times end to end (the town wall) is one skin without ends: 74 triangles instead of 166.
- Blender's stone goes brown in the shade: give it a much paler wall than the old one had (the town was mud before that).
- `node parts.js out/game out/x.jpg "town hall,witch house"` shows parts on their own, with their lights, in the light of the game. Look there first.

**Learnt:**
- A crown is one skin (`crown`: balls that flow together, cut to 120 to 150 facets). Loose blocks with planed edges cost three times as much and read as stones.
- Hundreds of a kind: break a stone once on its way up, not twice. That took boulders from 260 triangles to 130, with their edges.
- What is under the ground is cut off in `fin`.
- Trim on a dark wall must not be cream: it reads as drawn lines. Mix the wall into it.
- A house in storeys (ground floor, floors, roof) gives hundreds of fronts from fourteen models.

### Start of stage 4, rock, ice and buildings at sea (stage 3 is approved: start here)
1. `git pull`; `pip install bpy --break-system-packages`. Read this page, the stage 4 table in `ASSET-LIST.md`, and "Learnt" below. A new script `tools/blender/models/rocks.py`, its data in `js/baked/` and in `FILES` in `index.html`.
2. Loose rocks, floes and ice: many of a kind, so `bakedCrowd` (it saves 14 to 20 commands). Rocks are solid: keep the sizes the code bumps into. `stoned()` gives stone its tide mark; try without, the kit bakes a wet foot.
3. The old light has six stages the player pays for: each must show what the last one paid for.
4. `node close.js out/game x.png 3 ...` is the pattern for the sheet: add a list for stage 4. Turn things the way you meet them, not from behind.
5. Done: `tests/assets.js` shows "old light 1" and "life puffin" again (the test forgot what was paid, and asked for the wrong part of the bird); there is no "wonder 7".

### Stage 4, where it stands (v2.245)
**Approved (26 December, "really good"):** loose rocks, ice, floes (`tools/blender/models/rocks.py`). **Approved too ("it's all gold", 26 December; v2.245):** lighthouse, the old light, floating market, cauldron raft (`buildings.py`); bell arch and bell, eight spires, seven things of the Murk, mirage, three dream isles (`sunken.py`).
**And, made in v2.252:** the Ember Sea, the Sleeping Sea, the post and skerry of the Frozen Reach (`far_seas.py`, sixteen models). Nothing old is left in open water.
- **Rock and ice are the measure for edges.** No edge at all is as wrong as a thick one. A loft or a turned thing has none by itself: give it `plane=EDGE` (as wide as on ice, for things of that size) and `crisp=.5`, so that flat joints stay unshaved. Put `rock_a` and `tooth` in every picture you judge.
- **The edges of v2.249 are approved ("yes good", 26 December).**
- **A round thing has no corners** (the player, 26 December): towers, drums and cones that stand for something round get 16 sides and a soft edge on their rims only, never down their sides. Square towers, hewn stone, columns of basalt: every corner.
- **Trim is an edge line too:** frames, ribs, ledges and rings of stones take the colour of the wall round them (also where the sea has darkened it: `FR`, `FRL`), and stay thin. Leave no gap between planks: the sky shines through as a white line. Check close up, not on the sheet.
- Towers, arches, windows, houses and tiled roofs are parts now (`shaft`, `archwall`, `window`, `house`, `roof2`, `jetty` in `buildings.py`): stage 7 can use them.
- Places on a leaning model: `ry` moves the top by z·ry to the right, `rx` by z·rx towards the front (the game's +z).
- Never thin out columns, ribs or strakes: every model here with a far version builds its own (`FARS`, most with `far=True`).
- `TURN=2.6 node close.js ...` turns the things, `T=night` shows them at night, `SZ=440 C=4 node assets.js ...` makes big studio pictures.
- **"Edge lines too thick" (the player, 26 December).** Planed edges in a light colour draw a net over things. **It holds for every asset**, so it is in the tools now: `M.edge` (.42 of the asked width) and `M.wear` (1.2) in `kit.py`, `block` in `boat-build.js`. Leave them alone; everything of stages 1 to 3 was built again with it (v2.244).
- A tall face runs slowly from one colour to the next: `finish(grad=[(z, colour, how much), ...])`. This is what makes the ice.
- `bakedSea(name, seed, far, {r, sit, line, lamps})` for what stands in the open sea: turned and sized by a dice, its places come back turned.
- What sits on a rock is a crowd of its own (`on nest`, `on mark` ...), or it would grow with the rock.
- The old light: 25 small pieces, put together by `blPieces(step, part)` in `big-light.js` into one mesh. Every quarter that is paid for is there to see.
- The last pillar (`wonPillar`) is never built in the game: the Maelstrom has no islands, so `wonBuild` skips it.
- `bash m.sh out/x.jpg "berg ,rock a"` builds nothing but shows models big in seconds; `T=old,day C=4 node close.js out/game out/x.png 4 table ghost` puts them at sea in their own waters.

### Stage 5 (v2.254): approved ("good enough", 26 December)
- **An animal is one skin.** `tools/blender/models/skin.py`: `Skin` takes balls and limbs that flow into each other (`k`: how softly), `put(M, n, colour, paint)` cuts it down to n big facets, the same left and right, and cuts the skin along each colour line, so markings end clean. Eyes: `eye`, `pupil`. This is what made the difference; use it for faces, hands and clothes in stage 6.
- Scripts: `small_lives.py` (birds, seal, otters, turtle, cat, ducks, toads), `beasts.py` (whale, dolphin, kraken's head, birds on the wing, flying fish, dark shapes), `visitors.py` (Witch Waters, Spires, Murk), `far_visitors.py` (Ember, Frozen, Sleeping, the balloon, island animals).
- **What moves in parts is one command now:** `bakedRig([[model, 'joint', [x, y, z], 'on which joint', colours], ...])` in `boat/baked.js`. The joints are ordinary objects, so the code that moved the old parts still does. Not there = `rigShow(joint, false)`.
- Whale and dolphin have the boat's own light now (`BLIGHT.mat(.., beast)`), the bend is as it was. Birds: `bakedDye('bird', [body, back, tips])`, wings bent in `birdFlap`.
- Sheep, hens and seals on islands go in through `bakedLand`; the dice are thrown as often as before, so nothing else on the island moves. Changed one? Bake those islands again (`node tests/seen.js` names them).
- To look: `bash life.sh out/x.jpg "life seal,life cat"` (studio), `node life.js out/game out/x.jpg seal,tub,kraken` (at sea, in action). DEV > New models > Creatures: old and new.
- Bright stone burns out: planed edges on it turn into lines. Make the stone darker, not the edge thinner.
- Known, and older than this stage: `seen.js` says LOOK at Frostgard, Nettlewick and The Long Breath (one view each; the same before stage 6).

### Stage 6 (v2.256, refined in v2.257, soft faces in v2.260): people, chibi; waiting for a number
**The rules, from the references the player asked for** (Sketchfab's chibi tag, CGTrader's rigged chibi base, Clip Studio's guides). They hold for everybody, the captain too:
- Two to two and a half heads tall. The head is wider than the shoulders; the body a small bell; short thick arms and legs, big round boots.
- Eyes big, tall and round-cornered, **low on the face and wide apart**, one light and one small gleam. Shut or laughing eyes: a bow. Brows short and loose above them.
- The nose is a button or nothing, the mouth small and close under the eyes, a blush on the cheeks. No fingers: mittens with a thumb.
- Hair in big clumps and more of it than there is room for; hats, bows, beards and glasses too big. Few, large facets.
- Proportions are numbers: `CAST` in `cast.py` **and** `CAST_DEF` in `js/people/cast.js` (keep them the same; `CAST_OLD` is only for `?oldmodels`), `FOLK_Y` and `hk` in `js/boat/folk.js`, the end of `captainBuild` for the captain (head 1.34).

**What the refining taught (v2.257; the player: "mostly ok, Pip not good, refine each model"):**
- **Hair, beards, caps, boots, hands and scarves are not made of melted balls** (`Skin`): cut down to few triangles they get crumpled facets. Rings (`tubes`, `lathe`, `F.loft`), round things (`ball`) and **locks** (`clump`: thick, tapered, a point at the end) stay clean. In `folk.py` the same: `cap_` and `lock`. `Skin` is for animals.
- Eyes have a colour (`iris`), a dark middle, a lighter bow below and two lights; everybody their own colour. Faces (part 6) take only 30 percent of the baked shade, so they stay bright under a hat.
- **A face has no facets.** The player on v2.257: "face too geometrically round"; v2.258 gave every head a hard chin, jaw and cheekbones: "wow no, those look worse". Of three softer ones side by side he chose **A: the same round shape, with smooth skin** (v2.260). So: hair, hats and clothes low-poly, skin of the face smooth, never bony. In Blender `M.soft = 1` round what is a face (kit.py); the game (`bakedUnpack`, `b.sm`) gives its corners one light and one colour, normals 2 long, so that BLIGHT, which finds each facet itself, believes them. Islanders carry it in `D.soft` (folk.js, `folkInto`, `folkMesh`), the captain by `nrm` in captain.js. Show him a few shapes side by side before changing everybody.
- One person, one clear idea at small size: Pip has two plaits that stick out with red ribbons, a cowlick and a gap in her teeth; Maud a big headscarf; Ottilie a bun full of pencils; Nell a striped nightcap.
- To look closely: `bash closeup.sh out/x.jpg pip,maud 560` from `tests/` (front, three quarters, behind). Always look from behind too.

How they are made:
- **The story people** (`tools/blender/models/cast.py`, drawn with `Fig` in `figure.py`): one skin each on the bones they had, so every pose and habit in `people/cast.js` still works. What moves by itself (brow, lid, mouth, cat, dog, book, chart) is a joint of its own (`with F.joint(...)`); from 4 to 7 drawing commands to 1 (Bertel and the Witch 4: smoke and light). `castBaked` hangs them on the bones, `castShow` shows or hides a joint. Never set `.visible` on a joint: use `castShow`.
- `Fig` draws for the captain's body (x right, y front, z up, 1.25 high) and moves each point to the body of who it is. `F.on(rule)` says which bones a part follows. Faces are the old ones, point for point (`face`). What is held is drawn `'free'`, from the hand.
- What can never be seen is cut away (`hide=may`), but not on arms and shins: they move out from under a coat.
- Thin stripes on a skin get lost (the facets are bigger than the stripe): knit them ring by ring (`arms(stripe=...)`).
- **The islanders** (`folk.py`, `js/boat/folk.js`): 69 parts, put together and coloured in code: 3 builds, 4 kinds of legs, 7 tops, 9 poses, 3 faces, 7 heads of hair, 7 hats, 3 beards, 16 jobs. About 500 triangles each (the list said 350; Zoutmond went from 245k to 251k). Whoever stands next to you has another hat, job and top (`last`). **They throw the island's dice exactly as often as the old ones** (`folkDice`; test: `node folk-dice.js out/game`), so no island moved and no list of `seen.js` had to be made again.
- **Crews**: `sailor` in `ships.py` got hands with a thumb, cuffs, a collar, a belt, buttons, ears and brows; who sits in a boat made in code (`pSailor`) is put together from the islanders' parts (`folkSit`).
- To look: `ACT=idle bash life.sh out/x.jpg "cast vane,cast islanders" .4 700 3` (`ACT` any act, `AT` the moment, `CYAW` the side), `node folk-faces.js out/game Zoutmond` (all portraits, and islanders at home). DEV > New models > People.
- An old man with a white beard gets no red cap: Santa again.

### The brief for stage 5, as it was
1. `git pull`; `pip install bpy --break-system-packages`. Read this page, the stage 5 table in `ASSET-LIST.md`, `DESIGN-STYLE.md`.
2. They move: bones and bends stay in code (`krakenArmNew` is the example). Look first how each one is moved, and keep its size and its parts.
3. These are looked at for long and loved: an 8 is not the bar here.
4. The raven (`raven` in `far_seas.py`), the seals and gull (`rocks.py`, `ships.py`) are already in the new hand.

### Learnt at the end of stage 4
- One sign that somebody uses it does more than another ten stones: a kettle, a ladder, a towel, a sledge. One for each thing.
- A red cap with a white rim is Santa's, whatever you meant.
- Near and far must be the same stones in the same places (`pumice`), or they jump when you come closer.
- `node close.js ... 4 a_pillar a_cradle` shows things as the game puts them there, with flame, lamp and bird.
- Another chat may be working on the game: `git fetch` before you push, and compare the artifact's files.

### Learnt in stage 3
- **Charm, but the game's own: things are things, not characters.** Eyes and mouths on boats were "a bit too much". "Charming and cute" means here: made by hand and used. Put every model beside the captain's boat and speak its language: warm wood, lapped planks, ribs, rope, brass, stitches, a patch, a mended plank, one painted sign, one small life that belongs there. **Read `DESIGN-STYLE.md` before you draw, not after**: 70/25/5 colours, no big yellow, no white, planed edges, one crooked thing.
- References from outside are for shapes and proportions; the style comes from the game.
- Shade is averaged over faces in nearly the same plane now (`finish` in `kit.py`): that ended the rows of teeth in light bands. The models of stage 1 and 2 get this when they are built again.
- Mind real flags: a yellow star on a red sail is one.
- **Neat isn't good.** The first round was tidy and got a 6.5: small boats that looked much like the old ones. What helped: put her beside the player's own boat in every picture, and ask of each one "who is she?" from across the bay. One big sign on the cloth, heavy timber, people a size too big, one thing aboard too big to miss.
- A sign on a folded sail must be cut along the folds (`sign`), or it sinks into the cloth. Square sails are only seen from the front: a ship also needs a fore-and-aft sail to say who she is from the side.
- One good hull (`Hull` in `ships.py`), lofted as one skin, and everything else is character: what she carries, who is aboard, one odd thing in the outline.
- Little ledges between planks throw saw teeth of shade: keep a painted side flush. Sails from few big cloths; more facets only make blocks of light and dark.
- "Black" must stay black (the first new Galleon went brown): dark planes, and only the worn edges lighter.
- Who is aboard says more than the cargo: one task, one direction to look in.

### Learnt in stage 2
- **What made it a 6, and holds for every stage:** (1) colours that alternate from facet to facet read as a checkerboard: one colour for a surface, a slow change from foot to top, the light does the rest. (2) Strings, stitches, drips, chains and tufts of weed are noise from a boat: nothing thinner than about a tenth of the thing. (3) A clever idea nobody can name is worse than a plain one that everybody can: say aloud what you see, at 400 pixels, before going on. (4) A light part in a dark frame reads better than more parts.
- Judge every model big, one by one, before making the sheet. The sheet hides sloppiness.
- **`build.py ... --quick`** skips the Cycles picture; `node assets.js out/game out/x.jpg baked:keep,buoy 2.9` shows models in the game's own light, from any side, in seconds. Then `close.js` at sea, then `small-things.js` for the places where they really turn up.
- **A thing thinned out by itself falls to pieces** as soon as it has poles, cages or boards (the bell buoy of stage 1 did, unseen). Give it a far version of its own: `FARS` in the script, 120 to 220 triangles.
- **Many of a kind:** `bakedCrowd(name, colour)` gives a bare object you move like a mesh; all of a kind are one command, also with foam. It has no geometry of its own: whoever throws it away must not call `m.geometry.dispose()` (a robot found that one).
- **Another colour for a part:** `M.dye = 1` while you build it, grey, then `bakedDye` or `bakedCrowd(name, colour)`.
- **What glows** is a mesh of its own without light (`vent glow`), or the night makes it dark.
- **Letters and stitches on a round thing:** `M.touch(point, direction)` puts them on the skin. Letters on a sail: turned round for the other side.
- A cross on a button eye makes a toy look dead: two holes. Checks on knitting read as a flag. Straps from one middle read as a palm leaf.
- Things that lie flat on the sea need to stand 0.1 m higher than looks right, or the drawn waves close over them.
- An instanced mesh that is never culled is drawn when it is behind you too: two kelp fields were 60,000 triangles for nobody.

### Learnt in stage 1
- **Nothing may just stick out of the water.** The build measures the outline at a few heights (`LEVELS`; `OVER` for a belly that hangs over) and `SKIRT` in `js/boat/baked.js` lays a wet line and torn foam round it, in one command for everything near you. `bakedMesh` does it by itself; for a mesh of your own: `skirtOn(mesh, name, wildness)`.
- Edges are a hair lighter than faces (`wear`; it was too much until v2.244), shade goes to violet and not to black, the foot is dark and wet, the top catches light. The kit does this (`finish`).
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
