# Open Sea – how the code is laid out

`index.html` holds the page (buttons, panels) and a small loader. The loader imports three.js once
(as `THREE`) and then loads every file in `FILES`, in order, as plain scripts that share one global scope.
A file can use anything defined by files before it at load time, and anything at all once the game is running.

## Folders
| folder | what lives there |
|---|---|
| `core/` | helpers, the save game, game data and the editor's world data, input, the main loop |
| `world/` | The Wide Water in the game: islands from the chart, which sea you are in, the weather walls, world meshes |
| `render/` | renderer and scene, the sea shader, the sky, the low-poly look |
| `islands/` | the far (light) island models, landmarks, the storybook islands (`lab-islands.js`, generated from Island Lab) and their streaming near the boat |
| `people/` | the people of the story |
| `boat/` | the boat model, the main character, sailing physics, capsizing |
| `weather/` | wind, gusts, weather systems, rain, storms |
| `audio/` | wind and water sound, the soundtrack |
| `play/` | encounters, trade and the economy, quests, races, fishing, fear, sights, the dev menu |
| `discovery/` | finds and the low-tide chest, the chart that fills in, gossip, moments, the finds journal |
| `life/` | dolphins, whale, birds, flotsam, rainbow |
| `editor/` | the in-game editor |
| `ui/` | the world chart (The Wide Water), the weather chart, text on screen |

## Every file, in loading order
| file | what it does |
|---|---|
| `ui/world-chart.js` | the big chart of The Wide Water: tap to set a mark, "You are here"; also gives the game the world data |
| `core/intro.js`, `core/helpers.js` | the title card; small maths helpers |
| `core/save.js` | the save game (`LOG`), its defaults and its upgrade steps |
| `core/data.js` | the editor's world data |
| `core/tuning.js` | **the feel numbers in one place**: how often encounters, sights, cogs, wisps and great waves come, fish spoil days, heartbeat volume |
| `world/world-data.js` | the islands from the chart (1 chart unit = 3 m of sea), the seas, defaults for sail, look and weather |
| `render/renderer.js`, `render/sea.js`, `render/sky.js` | renderer and materials, the sea shader, the sky |
| `weather/terror.js` | **the great storm**: the light goes out, the wall of water (`terSurge`), the lantern that dies (`terLampOut`), the look behind (`terLook`) |
| `boat/sweet-trim.js` | **the sweet spot**: what you hear and feel while the sail is set just right (`B.sweet`, worth `TUNE.sweetTrim`) |
| `play/opening.js` | the planned moments of the first quarter of an hour |
| `play/sea-company.js` | on the long crossings: a ship going the other way, a keepsake in the water; `onceLine()` gives a mystery line only once |
| `play/sea-tasks.js` | **every sea asks something else** before its guardian will have you (flames, tide, fog bells, fire, dreams, signal fires) |
| `render/soft-rings.js`, `world/pack-ice.js` | every ring and patch on the water; the floes that close in round the boat |
| `islands/witch-isles.js`, `render/witch-light.js`, `life/witch-life.js` | **the Witch Waters**: its islands, its light and the great lantern, its small lives |
| `islands/sunk-isles.js`, `render/drown-light.js`, `life/drown-life.js` | **the Drowned Spires**: its islands and the spires out at sea, its light, its small lives and what the Silent Gate does |
| `islands/frost-isles.js`, `render/frost-light.js`, `life/frost-life.js` | **the Frozen Reach**: its islands and the ice in its open water, its light, the giant's breath, the ravens, its small lives |
| `islands/sleep-isles.js`, `render/sleep-light.js`, `life/sleep-life.js` | **the Sleeping Sea**: its islands and what stands in its open water, its light, the breath clock, the answer from below, its small lives |
| `islands/ember-isles.js`, `render/ember-light.js`, `life/ember-life.js` | **the Ember Sea**: its islands and what stands in the open water, its light, every flame, the smoke, the great hammer, its small lives |
| `islands/murk-isles.js`, `render/murk-light.js`, `life/murk-life.js` | **the Murk**: its islands and what stands in the fog at sea, the fog and its lamps, its small lives, the wheels and the eye |
| `play/bell-tide.js` | the Bell-Ringer's last part: answer the bell that calls while its arch stands clear; can be lost (numbers in `BTD`) |
| `play/black-shoal.js` | the Black Galleon's hunt: get the bell on the shallows between you and its red eyes; can be lost (numbers in `BSH`) |
| `play/ash-run.js` | the Fire Under's run to the Arch: through the steam, clear of the red rings, ahead of the ash; can be lost (numbers in `ASH`) |
| `play/witch-flame.js` | the Lantern Witch's last part: her own flame, a chase that can be lost (numbers in `WFL`) |
| `play/flame-chase.js` | the stolen flames: a chase from ring to ring |
| `play/rival.js` | Kaat (gate races), the navy and the smuggler: people at sea with a face |
| `discovery/find-pics.js`, `discovery/notices.js` | the pictures of the finds; small notices, tide and sandbars |
| `play/big-light.js` | **the old light at Zoutmond**: five steps to save up for |
| `sea/cargo-kinds.js` | glass, passengers and barges: cargo with a rule instead of a clock |
| `play/errands.js` | island jobs that move, or want you to arrive slowly, fast or in time |
| `play/worth.js` | what fish are worth |
| `render/skip-hidden.js` | hidden objects are not worked out before a picture (thousands of them: this was part of the stutter) |
| `ui/cutscene.js` | **the cinema**: `cutPlay(shots)` with lenses, slow motion, tilt, hand-held shake, colour, silence and sound (`cineSfx`); helpers to frame faces (`cutFace`) and ships (`cutOn`) |
| `ui/icons.js`, `ui/house-style.js` | **the look of the interface**: one hand-drawn icon set, and one set of colours, type and shapes (the last block in house-style.js wins over everything) |
| `render/fresh-kit.js`, `render/fresh-look.js` | the foam, puff and drop textures; **colour and light on top of the moods** (golden hour, storm gloom, sunlight colour) |
| `render/lowpoly.js` | **the low-poly look**: flat facets, each its own shade, no ink outlines, for every material |
| `islands/*` | far island models, landmarks, the storybook islands from Island Lab (`lab-islands.js`, generated) and building them near the boat |
| `world/world-meshes.js` | puts islands, rocks and buoys in the scene; the ground height for collisions |
| `boat/boat.js`, `boat/boat-model.js` | sail shapes; the boat |
| `boat/captain.js` | **the main character**: the blocky captain with the yellow coat and the anchor cap, rigged (made after a reference picture); `CAPT` is his own light: a live shader with real shadows on himself |
| `boat/boat-build.js` | **the boat itself**, built from chunky facets in the captain's style, and `BLIGHT`: the live light and real shadows for boat, sail, captain and sea |
| `boat/baked.js`, `baked/*.js` | models from Blender: `bakedMesh`, `bakedLOD`, `bakedGeo`, `bakedCrowd` (many of a kind, one command), `bakedShip` (a ship in her own colours), `bakedDye`, `bakedInto`; `bakedRig` (a creature of several moving parts in one command), `bakedLand` (into an island); `skirtOn`: foam and a wet line where a thing stands in the sea; the data (`baked/far-seas.js`: Ember, Sleeping, Frozen; `small-lives.js`, `beasts.js`, `visitors.js`, `far-visitors.js`: the creatures) is made by `tools/blender/build.py` |
| `boat/prop-kit.js` | **every model you meet at sea** (boats and crews, wrecks, buoys, rocks, ice, lighthouses, the market, the kraken), the parts they are made of, and `propLOD` for a plain version far off |
| `play/good-run.js` | **the loop under the sailing**: good moves fill the gold ring round the compass, chains, the leap (`grunGo`), carves, close shaves, glass floats |
| `boat/sail-cloth.js` | **the sails**: real cloth pushed by the wind (belly, gusts, flogging, tacks, reefing), the boom's swing and the sheets; numbers to play with in `CLOTH` |
| `boat/ship-build.js` | **the big ships of the story**: the Wren (also the one in the ice), Vane's flagship (and her wreck), Vane's race boat, the Black Galleon (`galleonShip`); `shipHull` lofts any hull |
| `people/cast.js` | **everybody else in the story**, in the captain's style: Pip (as a child, made of the sea, grown up), her mother, Admiral Vane, the Lantern Witch, the seven harbourmasters and the mapmaker; what they wear, what they do (`castAct`), their habits |
| `people/residents.js` | **who lives where, and what an island is**: every harbourmaster, stallholder, quest giver and local by island, with sex and trade; `isleLife`, `isleLives`, `isleMarket`, `isleBar` also for islands that are not built yet. Whoever names somebody or asks if somebody lives there asks here |
| `boat/hero.js` | the older lanky sailor, still used for the rival racers; `heroSit`, the seat pose |
| `weather/*` | wind, gusts, weather systems, rain, lightning, the waterspout |
| `core/input.js`, `audio/*` | touch and keys; sound and the soundtrack |
| `ui/text.js` | lines on screen: `say()` waits its turn, `sayNow()` is for danger |
| `boat/sailing.js`, `boat/capsize.js` | how she sails, collisions, capsizing |
| `play/walland-landings.js` | **the landings of Walland** (a tryout, fetched with the large islands): the lighthouse with a calm side and a rough one, the hut on the mud, what each of the two does for you, the job of the lamp. State in `LND.s`, places in `LND.at`, every line in `LND_SAY` |
| `play/walland-race.js` | **the race round Walland** (a tryout, only fetched with the large islands): the wind as the land bends it, the flats, the quickest ways and the three who sail them, the ghost, the card. Every number in `WRC` |
| `play/walland-tide.js` | **the tide round Walland** (a tryout, fetched with the large islands): how far the water is down, the bottom round the island and what is drawn of it, mud that holds a keel. The sea stays at 0, the land is lifted |
| `play/walland-coast.js` | what one sees along that coast (a tryout): falls, the basalt steps, a tower, a crane, dune grass, boats and buoys, birds, and the paint of the water (`uWn`) |
| `play/walland-cove.js` | what that tide shows (a tryout): the nook in the high cliff, the dark sail, the wreck, boats on their side, gulls on the mud |
| `play/walland-night.js` | **the night run round Walland and the chase** (a tryout): the cradle, what the beam of the lighthouse lights (the same table draws it and decides it), the patrol with her lantern, what she can see, how she hunts and gives up, the signal in the cliff, and by day now and then a black sail behind a cape |
| `play/walland-feast.js` | **what has changed on Walland because of him, and the feast** (a tryout): the mill, the ship, the washing, the mast with its flags; the raft in the bay, the four he sails about, the lamps on the water, the small boats that sail with him, the tune, the three pictures at the end. Flags, lanterns, glows and boats are one order each for the whole island |
| `play/race-craft.js` | **what both kinds of race have in common**: the wind shadow of a sail, puffs laid on the course, the timed start, and what the others make of it (`rcfHelm`). Every number in `RCF`; acts only while a race is on |
| `play/buoy-runs.js`, `play/races.js` | buoy runs and races (rival boats); when the count at a start gate begins: `raceLineUp` |
| `life/sea-beasts.js` | the dolphin and whale models, and how they swim |
| `life/sea-life.js` | dolphins, the whale, birds, floating things |
| `play/encounters.js` | pirates, cargo, whirlpool, the kraken, a bottle with a map |
| `play/trade.js`, `play/economy.js` | markets; prices that react, fish that spoils, salting and smoking, the shipwright |
| `audio/music.js`, `audio/music-tones.js` | the score: what is played when, and the instruments it is played on |
| `play/harbour-talk.js` | what people say in harbour: portraits, typed words, one at a time |
| `render/wonders.js` | the big pictures: towns glowing at night, lamp flares, the acting camera, signs on the sail, rings of light, the star sea, the whale and the kraken under the boat, first light on an island |
| `islands/shade.js` | shade under trees and eaves, and the sun's real shadows on an island, worked out once while it is built |
| `render/clouds.js`, `render/cloud-shapes.js` | the cloud towers: one mesh, lit by the real sun. Shapes come from `tools/clouds/bake.py` |
| `render/charm.js` | paper lanterns over a harbour in the evening, butterflies near the shore |
| `life/bay-life.js` | what goes on round a harbour: the fleet, the sailing school, the balloon over Zoutmond, strollers on the promenade |
| `life/little-things.js` | small lives next to yours: the pilot gull on the practice buoys, a puffin on the bow, ducklings, a seal, otters, a turtle, paper boats, kites, the harbour cat |
| `ui/pad.js` | the gamepad: sailing, and the ring that goes from button to button on every card |
| `audio/wake.js` | the sound starts and wakes within a tap (iPhones), and sleeps out of sight |
| `render/land.js` | **the land**: the two shaders for everything on an island (close by, and on the horizon); worked out per corner |
| `islands/cliff-parts.js`, `baked/cliffs.js` | the stones of the cliffs, bent along the rim of an island |
| `islands/landmark-parts.js`, `baked/landmarks.js` | the small landmarks: which there are, where they belong, and finding them a free spot |
| `islands/hero-parts.js`, `baked/heroes.js` | the showpiece on the hill: lighthouse, chapel, crooked house, windmill, whale bones, giant tree, stone circle |
| `islands/great-parts.js`, `baked/capitals.js`, `baked/capitals2.js` | what is as big as a hill: the bed of Hush, the Forge-Father, the whale, the root, the basilica, the horn; and the towers, arcades and sea walls of the Drowned Spires |
| `baked/giants.js`, `giants2.js`, `giants3.js` | the one big thing of each smaller island: domes and gates, the old woman, the turtle, clock, tree and pillows, root and kettle, volcano, raven, giant, stove |
| `baked/wonders.js` (used by `sea/sea-wonders.js`) | the seven wonders out at sea |
| `islands/sea-parts.js`, `baked/sea-homes.js`, `town.js` | the same for the houses, trees and small things of the six other seas (`seaNew` round the helpers of `*-isles.js`), and for Zoutmond's castle, walls, guild hall, clock tower, fountain, grand stair and quay |
| `islands/isle-parts.js`, `baked/plants.js`, `stones.js`, `homes.js`, `yard.js` | what islands are made of, from Blender: it answers for the helpers of `lab-islands.js` (trees, stones, houses, fences, jetties ...) without touching the island's dice |
| `islands/seen.js`, `islands/seen-baked.js` | what of every island is ever seen; the rest is not drawn (made by `tools/seen/bake.sh`) |
| `audio/silence.js`, `audio/small-voices.js`, `audio/listen.js` | real silence and the sea slider; what the animals say; the listening round |
| `boat/pirate-gear.js` | the pirate sloop he can buy: everything laid over his own boat, her guns' kick, her cloth |
| `render/camera-director.js` | **the camera that looks about**: swings round in a fight with guns, follows his eyes, gives way to your thumb; Settings, Camera |
| `play/small-moments.js` | the empty seat, one look at each of her things, what he wonders about the whistle; `smallOk()`: is it quiet enough for something small; `askOver()`: a question over a picture |
| `play/toy-day.js` | **a memory you sail**: the day she launched the toy boat, half a minute with her on the empty seat (`toyPlay`, `toyBack`). It opens out of the look at the toy boat (`MEMORY` in `small-moments.js`); the pattern for the other five |
| `play/rope.js` | **the rope, and three posts to try it on**: throw, swing, let go, tow (`RPE`: every number that decides how it feels); the rope you see (`rpeDraw`), the camera in a swing (`rpeCam`), the button, the things that float there |
| `play/inside.js` | **water inside an island**: where a gorge is cut (`INSIDE.gorge`, read by `lab-islands.js`), what stands in it (`insideOn`), and what holds in there: a breath of wind across it, the camera over the water, no docking, no sea events, the one line |
| `play/vane-letters.js` | **Vane's seven letters, unsigned**: one per sea, handed over by the harbourmaster of its main harbour in the place of one of his story lines (`vlDue`, `VL.at`), a sheet of paper on the harbour's pile; kept in the logbook on a page of their own (`vlPage`); the first one again after the Arch, with one line more; older saves (`vlOld`). Words and the rule for them: `data/lines.txt` `[vane.letter.*]` |
| `play/dev-opinion.js` | DEV > **Your opinion**: everything made without him that waits for his word, one tap each, with what it is and what he is asked (`OPINION`). Keep it in step with "Waiting for him" in `HANDOFF.md` |
| `play/vane-fog.js`, `play/last-chart.js` | Vane alongside in the Murk; the last of the old charts |
| `play/war-water.js` | the war seen from the water: grey ships, the fleet, the empty stall |
| `play/long-way-round.js` | after the end: six harbours to tell, and the old light |
| `play/home.js` | your room: what is in it and what it says |
| `play/whistle.js`, `play/the-night.js`, `play/vane-night.js`, `boat/her-things.js` | what you do with Pip and Vane: the whistle, the memory you sail, letting go, one quiet night, her things aboard |
| `play/world-news.js` | the news: harvests, feuds, a war; prices, notice board, meetings at sea |
| `play/quests.js`, `play/dialogue.js` | island quests; what islanders say (from `data/lines.txt`) |
| `world/seas-and-gates.js`, `world/sea-ambience.js` | which sea you are in, the weather walls; how each sea looks |
| `world/sea-specials.js` | **one special thing per sea** (cogs, wisps, salvage, foghorn, vents, dreamfish, ice, the Maelstrom's pull) |
| `discovery/*` | finds, the low-tide chest, the chart that fills in, gossip, moments, the journal |
| `play/fishing.js` | the rod, bites, food once a day |
| `play/waymark.js` | your mark: the red buoy and the on-screen pin |
| `play/dread.js` | **fear**: lightning reveals, the heartbeat, the drone, the great wave, spray, camera shake and slow motion |
| `play/sea-sights.js` | **between the islands**: shoals, lone fishers, drifting crates |
| `play/dev.js` | **the DEV menu**: start any event, go anywhere, set the time, cheats, save backup, the rating gallery |
| `play/hero-life.js` | **what the main character does**: looks, leans, hunches, writes, stargazes, his few words |
| `editor/editor.js`, `ui/weather-chart.js` | the in-game editor; the weather chart |
| `core/main-loop.js` | every frame: calls everything above |

`data/lines.txt` holds every line anyone says; edit it, or use the editor's Lines tab.

## Better models later (`core/models.js`, `assets/`)
The islanders are put together from parts made in Blender (`boat/folk.js`, `baked/folk.js`; the old ones: `folkMake` in `boat/prop-kit.js`), the people of the story are baked too (`baked/cast.js`, hung on their bones by `castBaked`), the captain in `boat/captain.js`. To replace them with real 3D models: put a rigged `.glb` in `assets/`, then fill in `MODELS.hero` or add to `MODELS.people` in `js/core/models.js` (file, height, clip names). Nothing else changes; if a file fails to load the built-in figures stay.

## Adding a feature
1. Write `js/<folder>/<name>.js`.
2. Add it to `FILES` in `index.html`, after anything it needs while loading.
3. If it needs to run every frame, call its update from `core/main-loop.js`.
4. If it saves anything, declare it next to the code: `saveDefaults({myFeature:{...}})`.

## The save game (`core/save.js`)
- One record, `LOG`, stored as `opensea.save`, with a version number.
- `saveDefaults({...})` fills in missing fields only; it never overwrites saved values, and fields that no code declares any more are kept untouched.
- When the *shape* of saved data has to change, add `saveMigration(n, fn)` with the next number and raise `SAVE.v`. Old saves run every newer step once, in order; a backup is kept as `opensea.save.bak` first.
- The world you edit in the editor is stored separately (`opensea.v1`) with its own version (`dv`) and upgrade steps in `core/data.js` / `world/world-data.js`.

## Storybook islands
`islands/lab-islands.js` is generated from the Island Lab artifact by a build script; change islands in Island Lab, then regenerate.
