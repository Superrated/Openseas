# Handoff

Where Open Seas stands, how to work on it, and what is still open. Written 27 December 2026 at **v2.275**.
Update this file when something here stops being true. *(Contains story spoilers.)*

## In one minute
- A browser sailing game (three.js r160 in `lib/three/`, plain JavaScript, no build step). `main` is the live state.
- It is played mostly on a phone, held upright (tested on a Samsung A56).
- The same files are also a private claude.ai artifact called **Open Seas**: that is where it gets played.
- **The newest assessment** (27 December, v2.271; weak points and annoyances, ranked, with a suggested order of work): https://claude.ai/artifact/1x8EwqzkAGpEUHtmPucwZE. His answer: "Yes. Use your own judgement. Zero annoyances." The quick round is v2.272 (below). Three things in the first version of the assessment were wrong and are corrected in it: hints were already limited to three times each, the market line on every harbour page was the test standing still, and the amount of text was overstated.
- **What he chose for the story** (27 December): sail into islands, playable memories, the loop leaves marks, more Vane. First designs and the order of work: `docs/STORY-PLAN.md`. Nobody walks on land (asked and agreed).
- **The roadmap is under way** (`docs/ROADMAP.md`; he said "Roadmap open seas go", 27 December). **Stage 1 is done and its test failed.** The gorge in Oudezand (v2.273, below): "It's a bit bland, isn't it?" He then asked what would make good gameplay ("Sailing up a river?") and said "Try out 1": a new island, Krommekil, with a river of 500 m to sail up (stream, bends, sandbar, narrows, fallen tree, a pool under a waterfall). It sailed well for a robot, but he saw the pictures and said "What I see doesn't look particularly good", "The banks look bad" (they were a bare grid of facets, not Blender work). Asked whether it would add a lot or to keep it ocean, I advised ocean: a river is a corridor game with faked wind, costs a big hand-made island per sea, and does not fix that there is little to do. **So: sailing into islands is dropped as a part of the plan. Oudezand's gorge stays as "a small side place" (his words). The river is not in the game and not on `main`: branch `river-tryout` (v2.274 there), kept in case.** **Stage 2, the toy boat's memory, is built (v2.274, below) and waits for his number. Stage 3, the rope playground, is built too (v2.275, below) and waits as well. Next: stage 4, Vane's seven letters.**
- **The plan** is the roadmap (ten steps, https://claude.ai/artifact/RR4NVwobdNzm6AnKFjxyzq), made from the complete review (https://claude.ai/artifact/9w6is3LzZ779uspwPkwdRe). Steps 1 (clean-up, v2.221), 2 (the right events, v2.222), 3 (one calm screen, v2.223), 4 (something at stake, v2.224), 5 (water, ice and light, v2.225) and 6 (the Witch Waters, v2.226) are done. Step 7, the other five seas, is done too: the Drowned Spires (v2.227), the Murk (v2.228), the Ember Sea (v2.229), the Frozen Reach (v2.230) and the Sleeping Sea (v2.231). Step 8 (the story lands, v2.232) is done as far as it can be without a player: its real test is a second new player who gets to the end. Step 9 (sound, v2.233): my half is done, the rest waits for Wim's answers from the listening round. Each round of changes follows what he names. Step 10 (ready for strangers, v2.235): the version for strangers, the gamepad and the four things by hand are done here; other phones, a real gamepad, thumbs on the trim line and the last recording need people. The player said (25 December) he will play it himself once it is no longer annoying: don't ask him to test in between.
- **All seven seas have now had their turn, to the standard of the first stretch.** The player calls the road from the first buoy to the quay of Zoutmond good (24 December, v2.216: it went 6, 7.5, "now it's good").
  That is the yardstick; leave it as it is. The recipe is just below, for whoever adds a place.

## Working through the night (27 to 28 December)
He said: "Continue on the roadmap fully automatically. Use your best judgement. Continue through the night." Nobody is there to ask or to rate. So:
- **One stage at a time, in roadmap order** (`docs/ROADMAP.md`: 2, 3, 4, then the seas). A stage is finished when it is tested, pushed to `main` with a new version, in his artifact, and written up here. Finish one before starting the next: he must find a game that works in the morning.
- **You are the judge, and be a hard one.** Twice on 27 December he turned down work that ran fine: the gorge was "a bit bland" (a place you only look at), the river's "banks look bad" (bare facets next to Blender work). So: it must give him **something to do**, and everything he sees must be made of the game's own Blender parts (`js/baked/*`), with thin edges. Look at every picture before you call it done. If it is bland or crude by your own eye, cut it down to what is good or leave it out, and say so. Small and good beats big and rough.
- **Do not touch what he approved:** the first stretch (first buoy to the quay of Zoutmond), the look of the islands, boat and people, the sailing model. Less to read, not more. Nothing big mid-screen while sailing. Nobody walks on land. A dark tone is good.
- **Never break a save.** Everything new can be reached in an existing save, and is off the path of the first half hour unless the stage is about that.
- **Write down what he has to decide** in "Waiting for him" below, with what you chose meanwhile. Do not stop for it.
- There is no Blender on this machine (the models were made elsewhere): build from the parts that exist.

### Waiting for him
- Stage 3 (v2.275): **is swinging on the rope fun with nothing to solve?** DEV, Go to, "The rope: three posts"; or sail there, east of Lantaarnduin ("Three posts" on the chart). If not, the puzzles of `PLAY-PLAN.md` are not made. Also: does the camera that hangs back in a swing feel good or dizzy, and is a swing too fast (once round in two and a half to three and a half seconds)?
- Stage 2 (v2.274): **does the toy boat's memory move him?** DEV, Story & bosses, "The toy boat (memory)"; or keep sailing with the toy boat aboard, it comes by itself on quiet water. If not, the other five are not made. Also: is the one spoken line enough to know what to do, and may she be called nothing yet (she has no name in it, and does not say Papa: kept for the Arch)?
- Stage 1: does "sailing into islands is dropped, the game stays ocean" stand? (He did not say it in so many words.)

## The recipe for the other seas
One sea at a time, in story order: ~~Witch Waters~~ (done, v2.226), ~~Drowned Spires~~ (done, v2.227), ~~Murk~~ (done, v2.228), ~~Ember Sea~~ (done, v2.229), ~~Frozen Reach~~ (done, v2.230), ~~Sleeping Sea~~ (done, v2.231). All six are examples. Show the player pictures after each one and ask for a number.
What already holds everywhere: camera, wake, bow wave, reflection, cloud shadows, long waves, sail, captain, one slip of text, a small fleet round inhabited islands (`bay-life.js`).
1. **Look first.** Photograph six ordinary moments (arrival, open water, main harbour, dusk, night, its guardian), full size, without buttons. List what is ugly before changing anything.
2. **Light.** Each sea its own few colours and one strong light, with a warm and a cool side. `fresh-look.js` has the Kingdoms' day (weighed by `king`); the others still run on `SEA_TINT` in `wind.js`.
3. **One picture to remember** per sea, at its main harbour, as Zoutmond is for the Kingdoms: a silhouette you know at once, fronts with real detail (`zHouse`, the embankment), its own reflection (`uTwn` only knows Zoutmond's colours).
4. **Its own life.** Two or three small things that belong there and nowhere else, and that ask nothing (`little-things.js`, `bay-life.js`).
5. **Keep it level.** Compare cost with the version before (`tests/water-cost.js`, `near.js`), one full bot voyage, `intro.js`, then push and update the artifact.
Lessons paid for: foam from cell patterns reads as pebbles, use strokes from `WAVE_TEX`; look at every picture before sending it (a passing sail once filled the screen: `bayAside`); changed an island, rebake (`tools/far-bake/bake.sh`).

## Read these first
| file | for |
|---|---|
| `js/README.md` | what every file does, how to add a feature, how saves work |
| `js/core/tuning.js` | the numbers that decide how it feels |
| `data/lines.txt` | nearly everything anyone says |
| `tests/README.md` | the test scripts |
| `docs/GRAPHICS-RULES.md` | **read before you make a model, a place, an event or a shader**: what each may cost, and how to check it |
| `docs/DESIGN-STYLE.md` | what the game looks, moves and speaks like, sea by sea, with ten questions for anything new |
| `docs/ASSET-PASS.md`, `docs/ASSET-LIST.md` | the Blender pass, prepared: **every asset is rebuilt, also what scored 9 or 10** (the player, 25 December; for models this goes before "off limits" in the roadmap). **Under way: stage 1 got an 8; stage 2 (the small things at sea) got a 6, was reworked in v2.238 and is approved. Stage 3 (boats and ships) got a 6.5 and then a 7 ("too generic, they need to be charming and cute"), got faces in v2.241 ("boats aren't characters, a bit too much, stay in the game's style") and was made in the game's own style in v2.242 and is approved ("good enough", 26 December). Stage 4 is approved, all of it ("it's all gold", 26 December). Stage 5, creatures, is approved ("good enough", 26 December). Stage 6, people, was sent back ("redo the characters, look up low poly chibi style references", 26 December), was made again as chibi (v2.256 to v2.260), after which he asked for stage 7. Stage 7, island parts: the first half is approved ("good", 26 December, v2.262); the second half, what is left, is in `ASSET-PASS.md`.** |
| `docs/PLAY-PLAN.md` | **the plan for puzzles on the water** (26 December, the player likes it; step 1, the rope by itself, is built in v2.275 and not rated): the rope and what Pip's six things can do |
| `docs/ROADMAP.md` | **the roadmap from v2.272** (27 December): fifteen stages in six phases, what he decided, and the scores to reach. **Start here for what to do next.** Stage 1 is built (v2.273) and waits for his number |
| `docs/STORY-PLAN.md` | **what he chose for the story** (27 December): sail into islands, playable memories, the loop leaves marks, more Vane. Built: the first island and its mark (v2.273) |
| `docs/GRAPHICS-BUDGET.md` | triangles, commands and pixels we can afford on the A56 at High. **For the full graphics pass, which waits until the current work is done** (the player, 25 December); new models wait for it too |
| `tools/blender/README.md` | making models in Blender (a test so far: one buoy, not in the game yet) |
| `tools/cast-viewer.html` | every character on a turntable (serve the repo, open it) |

## How to make a change
1. Edit. A new file goes in `FILES` in `index.html`, after what it needs while loading. All files share one global
   scope, so a top-level name may exist only once.
2. Anything saved: `saveDefaults({...})` next to the code. Never break an old save.
3. Raise the version in `index.html` by **0.001** (`#ver`).
4. `bash tests/prep.sh`, then at least `live.js` and whatever touches your change.
5. Commit and push to `main`.
6. Update the artifact: send **only the changed files**, keep the same paths. (`tests/` and `tools/` don't go there.)

## Agreed on, so don't undo
**The camera looks about** (v2.250, the player's idea, 26 December; `render/camera-director.js`, test `smart.js`)
- Built: the broadside (guns aboard and pirates abeam: both ships in the picture) and "his eyes" (he looks, the camera follows, 25 degrees at the most). A thumb always wins, never near rocks, in races, lessons, harbours or guardians. Settings, Camera.
- The skull flag is the pirates' (`jollyRoger`, `ships.js`): never on his own boat, also not on the pirate sloop he can buy (26 December).
- **The pirate sloop he can buy is "super piratey"** (v2.251, "great", 26 December; `boat/pirate-gear.js`, test `pirate.js`): bulwark with ports, four guns that kick, gilt stern, kraken's arm round the bowsprit, crow's nest, red flag, chest, parrot, black shot-through sails with the anchor from his cap over two cutlasses. Made again in Blender in v2.269 (`pirate.py`). **Aboard her he wears a three-cornered hat and an eyepatch** (v2.253, asked for): his coat stays, and in the night with the wave and the evening with Vane he has his own cap on.
- Suggested, **not built, ask first**: looking back when chased, pulling back for guardians and the kraken, an island's first sight, side by side with dolphins and rivals, the rope's swing, and very rarely a look at something he doesn't look at (Pip).

**Look**
- Low-poly, chunky, flat facets, in the style of the captain (blocky, navy anchor cap, grey beard, yellow coat).
- No outlines and no contour lines on islands. No web of light on the water. No round clouds. No stripes or dots for
  gusts: a gust is a dark ragged patch.
- **v2.208, the looks** (`render/wonders.js` and the shaders of sea, sky and `render/lowpoly.js`): foam breaks into flakes with clean edges, never lines or a
  web; the sky fades without rings; the world is round (`CURVE` in `renderer.js`, also in the sea's own shader: a new shader that places things
  itself needs it too); the kraken is a shadow with two eyes under the boat before it strikes, and the arm that will strike reaches out first.
  No full-screen passes: they are what a phone can't afford.
- **v2.209, beauty and charm**: the big clouds are faceted models that hide sky (cheaper than painting them); the sky only draws thin ice clouds.
  Near a shore you see the bottom (sand, weed, stones: `sea.js`), wind runs over the grass and water light plays on the rocks (`lowpoly.js`).
- **v2.210, the islands**: the land has shape (`relief` in `lab-islands.js`: rims that rise and dip, stepped hills, a ribbed volcano; `macro`: buttresses
  and shelves on the cliffs; `crag`). Rock has its own mesh and material (`MATR`). Shadows are baked for four times of day (`shade.js`).
  The path, the cottage and the hero's yard are planned before the land gets its shape (`planPath`, `level`): the ground lies level for them.
  The waterfall feels its way down the real rock (`face`), ledge by ledge. Zoutmond keeps its flat ground (`RLF`). Changed the land? Rebake the far islands (`tools/far-bake/bake.sh`).
- **v2.214, the road from a 6 to a 10** (the player's own mark). One stretch brought to the end first: from the first buoy to the quay of Zoutmond. What came out of it holds everywhere:
  *Camera*: lower, closer, and a little to windward of dead astern (`CAMA.q`, `wonders.js`), so the sail shows its shape; it swings over by itself through a tack. *Wake* (`WK`, `boat-model.js`): one strip
  that lies on the waves by itself (the vertex shader works out the same waves as the sea), brush-stroke foam, a milky churn, small slanting waves to either side. No rows of white chips. *Her reflection* is worked out in `sea.js` (`uRfl`).
  *Light*: by day things have a warm and a cool side too (`uDa`), a deep sky with a pale warm horizon, thin clouds in fields with clear sky between; the clock lingers in the golden hours (`dayPace`, `weather.js`) and waits while a new sailor does the course.
  *Screen* (phones, `hud-tidy.js`): one slip of paper next to the compass for everything that is said, one at a time, a lesson steps aside for it; after 7 s without a tap the buttons fade (`seaQuiet`).
  *Little things* (`life/little-things.js`): the pilot gull on the practice buoys, a puffin on the bow, ducklings, a seal, otters, a turtle, paper boats, kites, the harbour cat. They give nothing on purpose.
  Still to do in the same way: a picture to remember in each of the other six seas; the big ships and the plain houses.
- **v2.215, the first stretch once more**: foam is torn strokes from `WAVE_TEX`, never cells (cells read as pebbles). Shallows (`sea.js`): sand with ripples, weed meadows with crisp edges, strokes of sky on top.
  Zoutmond: `zHouse` has real fronts (bars, shutters, sills, doors, side windows, timber gables), a curved embankment with vaults, ivy and a promenade hides the bare cliff, windows glow in the golden hour, and the
  town lies mirrored in the bay (`uTwn`). Sky: fields of small clouds (`uMack`), a tower of cloud behind the capital on the first morning (`cloudFirst`).
  Pinch or mouse wheel zooms the camera (`core/input.js`, `cam.zw`, kept in `SET.zoom`); steering with one thumb and looking with the other is not a pinch. Test: `tests/pinch.js`.
- **v2.216, after a 7.5** (asked for: boat and captain, water, islands, stronger light, more going on). *Light*: shadows of clouds go over sea, land and boat as one pattern (the same formula in `sea.js`, `lowpoly.js` and `CLSH` in
  `wonders.js`: change it in all three), deeper shade, warmer sun. *Water*: the 50 and 88 m waves are there in fair weather too, with dark hollows and light backs; near islands the sea is less flat (`calmAt`, 0.66). *Boat*: a sail sewn from cloths,
  a bow wave of torn water (`B.bowMat`) that lies on the sea, a bow that nods (`B.nod`). The captain sits higher, hauls the sheet with his free hand, leans, and waves (`heroWave`).
  *The bay* (`life/bay-life.js`): a fleet round every inhabited island, the sailing school, the mapmaker's balloon, strollers on the promenade. Also during the first course: it is scenery and keeps out of the way.
- **v2.217, the loop under the sailing** (`js/play/good-run.js`; it says nothing, bar one hint):
  good moves (gust, tack, singing sail, surf, carve, close shave, leap off a crest, a line of glass floats) fill a gold ring round the compass. Each next one within 16 s is a note higher and worth more (the ×n on the compass); the chain pays up to 12 coins. A full ring brings up the gold sail button (key G): `grunGo`, a leap and 4.6 s of flying.
  Off in lessons, guardians, the ending, harbours. Gusts are now aimed at where you will be (`sailing.js`), so one can be steered for. The helm answers quicker (13 and 6, were 9 and 4.5).
  The regatta: Admiral Vane sails upwind and on the reach like a good sailor (`regVaneSpeed`), chases when you lead, surges once on the last leg; until you have won, each defeat eases her (`REG_PACE`). Twelve robots: perfect trim wins at once by 50 to 240 m, hands off the sail takes about four tries.
  The dream of Pip could stall for good without oars, with land in the way (an old fault): after a while the humming now moves to open water ahead (`dreamTick`).
  Not touched: the first guardians, a hull at 0%, coins left at the end.
- **v2.218, calmer water** (Wim, second time: "a bit too busy"): the small chop hardly cuts the tones any more, tones lie closer together, the sky lies in it as a sheen rather than patches, the boat's reflection and the green of her wake are fainter (`sea.js`, `sea-look.js`, `boat-model.js`). Don't put small pattern back.
  Five other seas were sketched and shown (clear lagoon, cut glass, painted, deep ocean, woodprint); he has not picked one, he asked for this instead.
- **v2.219, the first stretch tidied** (Wim: "What a mess"):
  *Lesson*: a new voyage starts 320 to 440 m off Zoutmond (`crsSpot` picks the emptiest water; the last buoy points home). Until the first docking nothing else is at sea (`firstSail`): no fleet, school, balloon, beasts, pilot gull, and no tips or cards but the lesson's own (`crsHint`). Don't put things back there.
  *Words*: everything speaks from the one slip beside the compass, the lesson too (no "?" tab; it returns after 45 s). Floating words (`seaPop`) go there on a phone. "Bump!" is gone. A story page or a docking hides the rest of the screen. Edit sits beside DEV. `tests/first-stretch.js` sails it all and lists any texts that lie over each other.
  *Docking* (`play/dock.js`): one curve in, sail half down, alongside the jetty on its free side, two lines, then the talk; a tap hurries it. Casting off is the reverse, and the helm is yours half way. No way round to the jetty: bow in, at anchor. `tests/dock-ring.js` checks the curves at eight harbours.
  *Talk*: letter by letter with a small voice for each speaker (`hbtType`, `hbtBlip`). *Camera*: comes closer when a tower or quay is where it wants to hang (`camNear`). *Water*: no coloured stripes under the town, one soft glow.
- **v2.275** (roadmap stage 3: the rope, and three posts to try it on; `js/play/rope.js`, test `rope.js`). **Not rated by him yet.**
  - **What it is:** three old mooring posts in open water east of Lantaarnduin (`RPE.at`, 1000 m from Zoutmond), a barrel with a flag, a raft with somebody's armchair and a gull in it, and a bell buoy. Nothing to solve, nothing counted on screen.
  - **How you throw it:** a round button "Rope", only there when something is in reach (a soft light hangs over what he would take), or a tap on the thing itself. Tap again: "Let go". Or keep the thumb on it and lift it (the gesture of the night). Key C; A on a gamepad. One hint, "throw the rope · tap again to let go".
  - **What it does:** *a post*: he takes in the slack, she is kept off the post, then swings round it, faster and faster, and leaves the way her bow points, with a hop and 2.3 s in which no wind can stop her. *Barrel*: towed at 7 m; let go and it skips over the water past her, to whatever it was more or less thrown at. It can ring the bell from 35 m. *Raft*: heavier, glides on 10 to 14 m.
  - **The numbers of its feel** all stand in `RPE` at the top of the file. The ones that matter: `min` 5.2 m (how close to the post), `haul` 9, `acc` 2.6, `top` (at most 15.5 m/s in the swing), `fly` 2.3 s, `turns` 2, `post` 30 m and `tow` 19 m (reach), `throw` 1.8. Two small helps: a post ahead when she flies off draws her course a little (`rpeAhead`), and so does a target of a thrown barrel (`T.to`).
  - **Measured by a robot:** hard over with the helm she needs 3.0 s for half a turn and has 5 to 7 m/s left; on the rope 1.7 to 2.2 s, and 11 to 13 m/s. The steady circle is 10.5 m across at 14 m/s (with the helm 10 to 15 m, at less than half that speed). **The size of the turn is about the same; what is new is that she gains speed in it instead of losing it.** From post to post without sailing in between: 7 to 8 slings a minute.
  - **She always comes free:** after two times round, when nothing moves, when she is far off or lies still, after 60 s of towing, and whenever something else begins (`rpeOff`). Nine ways to get stuck were tried.
  - **The camera** (`rpeCam`, asked by `main-loop.js`): in a swing it hangs back and turns only a third as much as she does, so the world stands still and you see where her bow points; it is behind her again 0.7 s after she lets go. Towing: further back, so that what she tows is in the picture. A thumb that looks round ends it.
  - **Around it:** near the posts no events, pirates, races or story looks start (`DIR.quiet`, `SMO.quiet`, `clearCourse`); a page of the story still can. Away 460 m, everything is back in its place. A good sling counts in the gold ring (`sling`). His rope lies coiled on her stern, starboard (`HER.coil`). A line in the Kingdoms, once, after his third harbour (`[rope.word]`). A new sailor sees none of it before his first docking (`rpeHas`).
  - **Not known:** how it feels under a thumb; the sound (a groan, a thud, a rush of air that existed already; nobody has listened); the frame rate on the phone (about ten small things more to draw there).
  - **Found on the way:** the version for strangers gave an error on `toy-day.js` (it has no DEV): fixed, but that artifact is not updated. `inside.js` holds back events with clocks that no longer do anything (`ENC.cool`, `SEV.cd`): the deck listens to `DIR.quiet` only. Not changed there.
- **v2.274** (roadmap stage 2: the first memory you sail, the toy boat; `js/play/toy-day.js`, test `toy-day.js`). **Not rated by him yet.**
  - **What it is:** the one look at the toy boat (`[look.witch]`) now opens into a golden evening off Zoutmond. Somebody small is on the empty seat. She puts the boat in the water, it sails 60 m to a bell buoy with a gull on it, and you sail beside it. In all about 45 seconds, 25 to 30 of them yours; never more than 40.
  - **The one rule:** go gently. Over 3.3 m/s beside it (`TOY.fast`), or bumping it, lays it flat; she leans over the side and sets it up, laughing, while he lets the sheet out for her. Two gusts (the usual dark patches) come down on you: that is when you ease. Gently, it rings the bell and she throws up her arms. Swamped three times, it rides on in her lap. Nothing fails, nothing is counted on screen.
  - **The last second:** they sit side by side, he looks down at her; then the same picture, tonight, with the toy boat where she sat. "You are still going slowly." The only other line is hers: "Not so fast! Let it out. She's only little." (the opposite of "Faster, Papa!" in the night; that is on purpose). Words: `[toy.*]`.
  - **How it works:** `MEMORY` in `small-moments.js` says which keepsake opens one. `toyPlay` keeps where he was and `toyBack` puts back place, hour, wind, sheet, reef, zoom and seat; `GD.on = 'toy'` keeps events, pirates and saving his place away. The weather and the wind are its own (`windAt`, `raceWind`); the sheet stays where you put it, and a flapping sail slows her at once. He has his old sloop there, whatever he bought (`shipNow`). New acts for people on a bench in `people/cast.js`: lap, watch, cheer, lean. All models existed.
  - **Older saves:** who had his look before gets the memory once, without the line of the look (`LOG.story.mem`). Put the phone away halfway and it comes again.
  - **Checked:** a robot, gentle (never swamped, bell), rough (three times, in her lap), hands off (once, bell), tapping through, started by the story, in an older save, and aboard the pirate sloop at night: it always ended by itself, everything was back, she sailed on, no errors. `live.js`, `lands.js look`. **Not known:** how it feels under a thumb, whether he knows at once how to slow down, the sound (nobody has listened to it), the frame rate on the A56 (the gold tint stays on while you sail, as in cut scenes).
  - **For the next memory:** copy the way in and out from here; if a third one is made, take that part out into a file of its own.
- **v2.273** (roadmap stage 1: one island you sail into, with one mark of the loop in it; `js/play/inside.js`, tests `inside.js`, `inside-stone.js`). **Rated "a bit bland"; kept as a small side place.**
  - **Where:** Oudezand, the wild island south-west of Zoutmond (600 m). A gorge is cut into its west side, the side away from Zoutmond; the jetty is on the south side, as it was.
  - **What it is:** a stone arch across the mouth (`stone gate1`, stretched; her mast clears it by 3 m), behind it 20 m of still water between the basalt, 28 m wide at the arch and 8 at the end. At the end, on a ledge, a standing stone with a spiral and under it **a count scratched in fives**: 58 strokes, the oldest dark, the last three white. Beside it a mooring post with a cap the yellow of his coat. Nothing says whose count it is (kept for the Ember Sea, `STORY-PLAN` part 3).
  - **What holds in there** (`INSIDE.k`, 0 at sea to 1 inside): the wind swings across the gorge before she is at the arch and drops to a breath under it, so she reaches in and reaches out and never lies in irons; she slows to 3 knots; the camera has its own rule (`insideView`: it hangs where there is water to hang over, swings round when there is none behind her, and looks down on her when it has to come close; `camNear` stands aside); no Dock button and no card; no pirates, kraken or events start; drips; he looks at the stone; **one line, once** (`[inside.oudezand]` in `data/lines.txt`). `LOG.inside` keeps where he has been in.
  - **How it is cut** (`lab-islands.js`, `S.gorge` from `INSIDE.gorge`): the outline `rA` gets a steep-sided notch, so the cliffs, the top and the collisions follow by themselves. An island is drawn round its middle, so the water is a wedge that narrows inwards, not a lake: the arch is what closes it. The small landmarks keep out of it (`K.gorge` in `landmark-parts.js`).
  - **Oudezand is a third bigger** (size 40 → 52), or there was 15 m of water. It weighs 136,000 triangles drawn and 53 commands (was 119,000 and 51); the whole picture there is 266,000 and 112, within the budget. Its far version and its list of what is seen are baked again. The far bake also changed the other Kingdoms and Witch Waters islands by a few bytes each (it had not been run since their last change).
  - **Checked:** a robot went in, to the stone, round and out with the wind from four sides: 0 bumps, never stuck inside, camera never over rock, Dock never shown inside. `live.js`, `seen.js`, `budget.js king`, `dock-ring.js Oudezand`, and a robot's 8 minutes in the Kingdoms. **Not known:** how it feels under a thumb, and the frame rate on the phone.
  - **For the next place** (roadmap stages 5 to 11): add it to `INSIDE.gorge`, give `insideOn` its own end (a mark, a memory, something for the rope), bake that island, run `inside.js <name>`. A place with a shape of its own (the canals of Aurelis Sunk, Porta Muta) needs only `e.lab.inside` and the rules, not the notch.
- **v2.272** (the quick round against the annoyances; "Use your own judgement. Zero annoyances", 27 December).
  - **A calm never lasts** (`render/sea-character.js`, `SEACH.calm`): after 25 s without wind a light air comes back in every sea, and leaves when the real wind returns. The robot lay becalmed 7.6 minutes of a voyage before. Scenes that ask for a calm (the Dream) come after it and still get theirs.
  - **Bumps wear the hull less** (`BAL.bump` 1 → 0.6): two thirds of all wear came from bumps.
  - **"The hull is tired / worn"** is said twice a voyage at most (`LOG.told.hull60/40`); it was said six times.
  - **The lesson's cards are two lines** (`CRS_TXT` in `play/course.js`), the Kingdoms' first card lost its sentence about Vane, the word "flying" under the speed is gone (it stood there nearly always), and the next-step box in a harbour is smaller and no longer says the arrow points the way.
  - **The old light's page** has one dark button (the next quarter), the others are light, and long labels wrap instead of being cut.
  - **The destination pin** steps back with the buttons while just sailing (`body.seaQuiet #markPin`).
- **v2.271** ("Docking goes at hyperspeed. A bit", the player, 27 December; `play/dock.js`, test `dock-speed.js`). She comes in at about the speed she sails: from 59 m it took 6 s with a top of 35 knots, now 11 s with a top of 14. The time grows with the distance (`T` in `dockStart`, 13 s at most), the curve is walked at an even pace (`dockEven`: it used to creep round bends and shoot down straights; casting off uses it too, in the same time as before), and a tap hurries her 1.6 times, not 2.6. Short approaches are as they were.
- **v2.270** The player on v2.269: "Boat good. Captain: original beard better." The captain has the beard, moustache and mouth he always had, on the new head; versions B and C and their switch are gone. Approved ("good enough", 27 December). **With this the asset pass is finished.** The version for strangers is on v2.270 too.
- **v2.269** (the asset pass, stage 9: his boat and the captain). Both come from Blender, on the same bones and in the same places. The captain was there in three versions. His hands hold tiller and sheet now. New hull with lapped planks, one new plank not painted yet, laid rope, a cushion, a tin mug; the pirate sloop, hat and patch made again; the rag rabbit sits on the crate and the slate moved a hand's breadth. Fewer drawing commands, a little more triangles.  See `docs/ASSET-PASS.md`, stage 9.
- **v2.268** (stage 8, third part). The player on v2.267: "Redo the skeleton, hands and frozen ship. I find them a bit stiff. Then smaller islands." The King's Hand is one skin now, every finger falling open at its own moment; the Giant's Ribs lie curled up asleep, with arms and a tail; the Frozen Ship is caught under a breaker that froze as it came over her. The ribs of Frostgard sweep back too. And the one big thing of 28 smaller islands (`giants.py`, `giants2.py`, `giants3.py`, about fifty models). A robot sailed the whole story without an error and without getting stuck; the seven main harbours are within budget; the changed islands are baked again (`seen.js` says LOOK at Last Kettle, 23 pixels in a million, and at Frostgard as before). The frozen ship is turned to whoever comes from Frostgard: from behind you see only the back of the wave. Not known: how it runs on the phone. Approved ("good", 27 December). Next: stage 9, the brief is in `docs/ASSET-PASS.md`.
- **v2.267** (the asset pass, stage 8, second half: wonders and capitals). The seven wonders, the big pieces of all six other capitals (the bed of Hush, the Forge-Father, the whale and the ice tower, the root with its lantern, basilica and campanile, the horn), the great oven, hammocks and hanging houses, and every tower, arcade and sea wall of the Drowned Spires come from Blender (`wonders.py`, `capitals.py`, `capitals2.py`; `js/islands/great-parts.js`). New test: `wonders.js`. Checked: a robot sailed the whole story without an error (it stalled twice and got through), every sea within budget (dearest: Zoutmond 376k triangles, Lantern Bight 317k), islands and far islands baked again. Not yet known: how it runs on the phone. Followed by v2.268. What is still old: `docs/ASSET-PASS.md`, stage 8.
- **v2.266** (the asset pass, stage 8, first half: the showpieces). Lighthouse, chapel, crooked house, windmill, whale bones, giant tree and stone circle come from Blender (`heroes.py`, `js/islands/hero-parts.js`), on 15 islands. Also: a mill's sails no longer turn pale where they pass low (they were taken for wet sand), and the altar of Toad Haven stands on its hill, not in it. Approved ("good enough", 27 December). Next: stage 8, second half, see `docs/ASSET-PASS.md`.
- **v2.265** (the asset pass, stage 7, the last of it: cliffs and small landmarks). The cliffs of all islands are Blender stones bent along the rim (`js/islands/cliff-parts.js`), and the 42 small landmarks, which stood nowhere, now stand on every island (`js/islands/landmark-parts.js`, test `marks.js`). Trees and buildings have the soft light edges of the things at sea (`edgesOf`, `geo-kit.js`; test `lines.js`). Approved ("good", 27 December). Next: stage 8, the heroes. Not yet known: how smoothly Zoutmond (238k triangles) and Lantern Bight (186k) run on the phone.
- **v2.264** (the asset pass, stage 7, second half: the other six seas, and Zoutmond's great buildings). Houses, trees and small things of the six other seas come from Blender, and so do Zoutmond's castle, town wall, gatehouse, guild hall, clock tower, fountain, grand stair and quay. New: `js/islands/sea-parts.js`, `js/baked/sea-homes.js`, `js/baked/town.js`. 
- **v2.263** (four things the player named, 26 December: "clouds disappear weirdly", "islands' lighting doesn't follow the weather, sun, night", "jobs on an island: not clear you finished them", "simplify the menu when docking, give better guidance what to do next in the main quest").
  *Clouds* (`clouds.js`): they keep their place in the sky and go round slowly; none is ever sailed up to, so none has to vanish. Test: `clouds.js`.
  *Light*: at night, at dusk and under a grey sky there is less colour to see (`moodLight` in `land.js`, `uMood`): one number for land, boat and all that floats; the shallows no longer shine at night or in a storm (`sea-look.js`); the pennant has the light of the hour. Test: `isle-light.js`.
  *Jobs* (`play/next-step.js`): `jobDone` and `jobStep` say what is finished, for whom and what it paid; on a card at sea, on top of the menu in harbour, and kept on the jobs board (`LOG.qlog`). Use them for every new job.
  *What to do next* (`nextStep`, same file): one answer for the whole story, in the gold frame on the harbour card, on the slip at sea, in the logbook, and a gold arrow. The old goal line showed side goals first: don't bring that back. A new step in the story goes into `nextStep` too. Test: `next.js`.
  *Harbour menu* (`hbTidy`): market, jobs board, harbourmaster, your job; the rest behind "More here". A new row lands there by itself unless its order is in the list.
- **v2.262** ("The edge lines!", the player on v2.261). Edges on island parts are as thin as on the rocks at sea (they were twice as wide), also on walls and jetties, which were stretched; Zoutmond's stepped gables have one; the pale line between a cottage wall and its gable is gone. Test: `edges.js`. Islands baked again. Approved ("good", 26 December).
- **v2.261** (the asset pass, stage 7, first half: what islands are made of). Trees, bushes, grass, flowers, boulders, crags, sea stacks, cottages, every house in Zoutmond, jetties, stairs, fences, boats, wells, washing, stalls and goods, all from Blender. Every island is laid out exactly as it was (checked: people, animals, quests and finds stand where they stood). `js/islands/isle-parts.js`; islands and far islands baked again.
  **"Shading and edge lines consistent with sea objects"** (the player, 26 December): they have the light of the things at sea now (`made` in `render/land.js`) and the same planed edges; test `same-light.js`. Approved with v2.262. Still old: the other seas' own houses, the 42 small landmarks, cliffs, castle and quay wall.
- **v2.260** (stage 6, faces). He chose face A: the shape of v2.257 with smooth skin, no facets. Story people, islanders, crews and the captain. Approved with v2.262.
- **v2.259** The faces of v2.257 are back. v2.258 gave every head a hard chin, jaw and cheekbones; the player: "wow no, those look worse". What still stands is "face too geometrically round": shapes are being chosen.
- **v2.257** (stage 6 refined). The player on v2.256: "mostly ok. Pip not good. Refine each model". Pip is drawn anew (two plaits sticking out, fringe, cowlick, a gap in her teeth); every other story person went over one by one: clean locks of hair, beards, caps, scarves, boots and mittens, and eyes with a colour. The islanders, the crews and the captain got the same eyes, the islanders new hair, scarves, hoods and elbows. Waiting for a number.
- **v2.256** (stage 6 again: **chibi**). The player sent v2.255 back: "redo the characters, look up low poly chibi style references". Everybody is two to two and a half heads tall now, with big eyes, button noses, mittens and round boots: the story people, the islanders, the crews, and the captain's head and eyes. Same bones, habits and dice.
- **v2.255** (the asset pass, stage 6: people; sent back). The fourteen people of the story, every islander and the crews, all from Blender: hands with fingers, clothes with weight, flowing hair, the same faces, bones and habits; Vane keeps a hand on her sword, the mother wears Pip's red kerchief in her hair and flour on her hands. No two islanders alike in one view, half of them at work. One drawing command each. See `docs/ASSET-PASS.md`.
- **v2.254** (the asset pass, stage 5: creatures; approved, "good enough", 26 December). All of them, also the nine visitors of the last three seas that were not in the list. Every animal is one flowing skin cut into facets (`tools/blender/models/skin.py`), and every creature of several parts is one drawing command (`bakedRig`; the turtle was 5, the man moving house 7).
  *New little things:* the otters are wrapped in kelp so they don't drift, the turtle has moss and barnacles, the king of the toads looks out from under his crown, the smith wears a headscarf, the whale has three scars, the man in the tub has his own duck, the hat has two patches. Habits, words and sizes are as they were. Old and new: DEV > New models > Creatures.
- **v2.252** (the asset pass, stage 4, the end: what was left in open water; `tools/blender/models/far_seas.py`). Sixteen models; approved ("it's all gold", 26 December).
  *Ember Sea*: black glass where somebody shaves, a volcano just hot enough for a kettle, a fire on a pillar with its ladder and wood, a fire on three legs with fish over the smoke, the bronze hand with a nest in the crook of its thumb, his helmet with somebody living in it, pumice with a flag on it.
  *Sleeping Sea*: three pillows and a night-cap, the stone gate with flags, a tree with a man who was going to catch something, a stone moon with a quilt, the boat that stayed, lily leaves of which one has been slept on, stacked stones with the ladder still there.
  *Frozen Reach*: the post (raven, scarf), the black rock with a slide and a sledge.
  What gives light by itself is `'<name> glow'`: `bakedSea` hangs it on by itself. Fire, lamps and birds: `SEA_PLACES`. Nothing in open water is old any more.
- **v2.249** ("wrong on the lighthouse tower, it is actually round"). Approved ("yes good", 26 December). **Round things get no edges down their sides**, only on their rims, and 16 sides: lighthouse, old light, the leaning tower, the dome's drum, lamp room roofs. `round` in `kit.py`; `turned` does it by itself.
- **v2.248** (the island shader split, needed before stage 7 of the asset pass). The land costs less than half per picture, with the same picture (0.2% of its pixels differ, by a hair).
  *Two shaders* (`render/land.js`): close by and on the horizon. Light, shade and tint of a facet per corner; cracks, blocks, surf, wind over the grass per pixel. three.js does not light it: `landLight()` hands over sun and soft light just before each picture. A lamp that stands near land goes in `LAND.lamps`. `render/lowpoly.js` is only for loose things now.
  *What is never seen is not drawn* (`islands/seen.js`, lists in `seen-baked.js`, made by `tools/seen`): 13% of the triangles are gone, and backs nobody can see are skipped. **After any change to an island, or to a ship that lies at a quay: `node tests/seen.js`, and bake the ones it names.** A slightly thinner edge is no reason: the list holds as long as the pieces are the same and stand within half a metre of where they stood.
  Tests: `land.js` (two builds side by side), `seen.js`, `shaders.js`. A release needs nothing extra.
- **v2.247** ("not consistent with the lines on rocks and ice"). **Rock and ice are the measure for edges**: every main corner and rim has the same thin, soft, slightly lighter shaved edge. The towers had none on most corners. `EDGE` in `buildings.py`; `crisp` in `kit.py` shaves only where a shape really turns.
- **v2.246** ("Edge lines?"). The rule also holds for **trim**: pale ribs, ledges and window frames on the Drowned Spires read as drawn lines. They are the stone's own colour now and thinner, the dome's ribs are copper, the wreck's seams are closed, the bell arch has narrower edges.
- **v2.245** (the asset pass, stage 4, second half: what stands in open water). The lighthouse (a waist, washing on the line, a boat on the ledge); **the old light in 25 pieces**, each quarter you pay for is there to see (gulls gone, stones cleared, a ring higher, scaffolding with the mason, stairs, the panes in straw, walls, roof, bell, oil, garden, the wren); the floating market with seven trades (fish, fruit, cloth, bread, pans, birds and flowers, lamps), one mesh, foam round each boat; the raft with a witch in a hat too big; the bell arch with a sleeping face; eight spires; the Murk's columns (one with a chair on it), lamps, bells on a rope, wrecks, a signpost with one board that points down; a mirage with itself upside down; three islands as Pip draws them. All 1 command each. Places of bells, birds and lamps: `SEA_PLACES` in `boat/baked.js`.
- **v2.244** ("make sure all assets in the game follow this rule"): **edges thin and soft, everywhere.** In `tools/blender/kit.py` (all models of stages 1 to 3 built again), in `block` of `boat/boat-build.js` (everything built in code: the Wren, people, landmarks), in the cut stone of the cliffs (`lab-islands.js`, by hand: `b` and the 1.07 a few lines below it, to put back after a new export) and the worn edge along cracks (`POLY_ROCK`). Far islands baked again.
- **v2.243** (the asset pass, stage 4, first half: rock and ice; approved, "really good"). Five loose rocks (`rockNew`), all of a kind in one command, some with a nest, a basket on a pole, a ring, a seal or a mended oar. Ice in seven shapes: table with a snowman, tooth, arch, ruin, saddle with a seal, one that is split, one with a boat in it. The calving berg really breaks: one half leans out and slides under (`SEV_KINDS.calve`). Five floes for sheets, pack ice and the chase. Edges thin and soft after "edge lines too thick". What is left: `docs/ASSET-PASS.md`.
- **v2.242** (stage 3, the faces off again: **"boats aren't characters. It's a bit too much. Stay in the game's style"**). No eyes, no teeth, no curled noses, no menagerie. The measure is his own boat (`boat-build.js`) and `DESIGN-STYLE.md`: planks that lap, ribs inside, a square stem with a cap, one colour with a cream strake, fenders, a brass lamp aft, a new plank in the side (`lived`); sails sewn from strips with reef bands and patches (`sew`, and `rivalCloth` for the moving ones) and one painted sign, smaller. Hulls stay fuller than the old ones. One living thing at most, where it belongs (cat on the cargo, gull at the fish, hens in the castle).
- **v2.241** (stage 3 a third time, after a 7: "look up references, they all seem too generic, they need to be charmful and cute"). **Every boat is somebody now.** The reference: the luzzu of Malta, real fishing boats with eyes painted on the bow for luck, a high nose and bright bands. So: short, tubby hulls with a nose that curls up and a collar of rope; eyes on the bow, each with its own mood (`eyes`: lid, tilt, look); painted bands; fat masts, sails like pillows; people who are half head, with button noses and pink cheeks; and a beast or a joke aboard (cat, dog, gull, parrot, hens, a goat on the stones, an arm from under the smuggler's tarpaulin, a plaster on the boat to tow). The pirate and the Galleon have a mouth full of teeth (`grin`). The live sails of racers, pirates and the trading cog are scaled to the short hulls in `mkRival`.
- **v2.240** (stage 3 reworked after a 6.5, "do better"). The hulls are fatter, with a heavy rail and two ribs of timber along the side that draw her curve; everybody aboard is a quarter bigger; every sail has a rope round its edge and **one big sign you read from far away** (sun, fish, crown, patches; star, diamond, chevrons or heart on a racer; skull; scales), and each boat has one thing aboard too big to miss (a tower of goods, a fish as long as a man, brass guns). The moving sails (`mkRival`) are now a picture on the cloth (`rivalCloth`, `RSIGN` in `js/play/races.js`) that moves with it; `BAKE.off` doesn't bring the old ones back. Flagship: lighter grey, red heads to the sails, bigger guns, a sail aft with a gold crown. Galleon: a black sail aft with a skull, a torn jib, broader strips, fire in the ports in front of the planks (it was hidden behind them). Phantom: a hooded helmsman, the bird big on her bow.
- **v2.239** (the asset pass, stage 3: boats and ships). One hull, one sail and one sailor in Blender (`tools/blender/models/ships.py`), a ship of her own from each: sloop, smack with a small sail aft, royal cutter, fat cog with castles, smuggler's lugger, racer, pirate (ram, skull, broken boards, three men), trading cog with an awning, fisherman, sloop to tow, ghost ferry, barge, wreck, phantom ship, sailing school, paper boats, Vane's flagship and the Black Galleon (sky through her sides, fire in her ports).
  *One model, many colours:* `bakedShip(name, [hull, sail, stripe, pennant], metres)`; painted '@1' to '@4' in Blender. Sails of racers, pirates and the trading cog still move in code (`sailSet`). What Vane's masts do in the eye is still the old code (`userData.wreck`). The Wren herself and Vane's race boat (`wrenShip`, `cutterShip`) come with stage 9.
- **v2.238** (stage 2 again, after a 6: "a bit sloppy and not easy to read"). Nearly all 45 rebuilt with fewer, bigger shapes and one calm colour per surface; about a fifth fewer triangles. New: the race post is a chequered drum, your mark a big red cross, the bell piece a cracked bell, the reef a row of teeth, the crates light boards in a dark frame. The vent's fire lies between its stones now. "A look at her things" picks a side without sail or mast in between (`lookScene`).
- **v2.237** (the asset pass, stage 2: everything small at sea, 45 models). Buoys as one family, each with its own top (lamp cage, crown, two cones, a cross); the things the seas ask for (the bell piece is a piece of a bell now, not a chest); cargo, bottle, jug, driftwood, kelp, glass floats, paper lanterns; sandbar with an open chest and a spade, reef, lamp post, the remembered quay; Pip's keepsakes, seen close.
  *Many of a kind* are one drawing command (`bakedCrowd` in `boat/baked.js`), and light falls right on things that are instanced (`BLIGHT.mat(.., crowd)`; it turned along with them before). Kelp behind you is not drawn. The bell buoy has a far version that holds together.
  *Faults on the way:* drifting trunks stood upright in the water; in "a look at her things" the boom hid the toy boat and the jib the bell (`LOOK_AT`). Old ones: DEV > New models. How, and what stage 3 needs: `docs/ASSET-PASS.md`. Test: `small-things.js`.
- **v2.236** (stage 1 again, after "better, not great"). Foam and a wet line round everything from Blender that stands in the sea (`SKIRT`, one command); lighter edges, violet shade, wet feet; wrecks with an outline that holds, one with a tree in it, one with embers; the rocks are now a drowned king, a sleeping giant and a hooded figure with a lantern; calmer suckers on the arm. Approved with an 8, "good enough for filler"; stage 2 is next, how to begin is in `docs/ASSET-PASS.md`.
- **v2.235** (roadmap step 10, ready for strangers: the half that needs no hands).
  *The version for strangers* (`node tools/release/build.js [folder]`, `--loose` for the robot): the game without editor, DEV, Event Lab, recorder, listening round and model panel; `tools/release/stand-ins.js` answers for them. The scripts travel in five packs (14 files in all), each script still runs by itself and in order.
  Never edit the result; change the game and build again. It lives in its own artifact, **Open Seas (for strangers)**. A new workshop file goes in `OUT` there. `window.OPEN_SEA_RELEASE` also makes it ignore edited lines, tuning and world data kept in the browser. Test: `release.js`, `start.js`.
  *The gamepad* (`ui/pad.js`): it could not answer a question, leave a page or hold on in the night. Now it can do everything; it runs from `frame()` itself, also while the world waits. A new screen with buttons: add its id to `PAD.cards`. Test: `pad.js` (a pretend pad; no real one tried).
  *Trade* (`mktWants`, `play/trade.js`): no trip ever paid, anywhere: every island asked for lamp oil and sold it too. Now each is short of one thing its neighbours make and one from the chandler or the cog; it does not sell what it is short of, and the market tells you "short in ..." for places you have been. Best trips 11 to 21 coins a piece at first, less with every one you sell.
  *Hail* had no place on the screen and lay on top of the menu button. *Spyglass*: it swung back by itself after four seconds, a drag was three times too coarse, pins lay over the glass. *Coins*: in the version for strangers they opened nothing.
  *Sound* (`audio/wake.js`): made within the tap (an iPhone wants that), woken by every tap, asleep while the page is out of sight. No WebGL 2 or a piece that does not arrive: the boot screen says so.
  Fishing, trading, hailing and the spyglass with a real touch on the screen: `hand.js`.
  *Twenty robot voyages* on v2.235 (seeds 21 to 40, 44 hours of sailing): all twenty reach the end, no errors, every guardian at the first try, 114 to 157 minutes (133 on average). 18 times a robot made no headway for a while, always the same few upwind approaches (Aurelis Sunk, Inis Ceo, Frostgard), and always got through. The hull loses more to bumps than at the review (217 points a voyage, was 112; already so in v2.232): worth a look when players say they pay too much for repairs.
- **v2.234** (the asset pass, stage 1). From Blender: the red bell buoy, the wrecks in the Maelstrom (her own boats, in three ages and burnt; they lie a little higher and straighter now, so you see them), the arm of the kraken (one skin on bones, 13 commands to 1) and three guardian rocks with a face in them, half turned to you. Loader: `boat/baked.js`. Old ones: DEV > New models.
- **v2.233** (roadmap step 9, sound: the half that needs no ears).
  *Three ways into the mix* (`audio/soundscape.js`): `C.destination` is the sea and everything at sea (slider "Sea and wind", `SET.sea`), `C.__mus` the score, `C.__front` what is close to you (heartbeat, Pip's song, the whistle, voices). A hush in a cut scene used to turn all of it down: her song in the eye came out at -54 dB. Now it goes quiet round her.
  *Silence* (`audio/silence.js`): the eye of the Maelstrom until you let go is really zero for sea and score; `END.let` lifts it, and the first thing you hear is the wind. The eye used to play on at -25 dB.
  *Small voices* (`audio/small-voices.js`): a recipe per animal (`VOX`), who says it and how near (`SVO_LIL`). Made from what these calls look like in a spectrum, never heard by me.
  *The listening round* (`audio/listen.js`; Settings or DEV): 24 sounds, one question each, and a text to copy for Claude. Not in RELEASE. `MU.only` makes the score play one sea or mood.
  Test: `node sound.js out/game out/snd [voices,round,eye,letgo]` records the game's own output.
- **v2.232** (roadmap step 8, the story lands). Words for all of it at the end of `data/lines.txt`.
  *The empty seat* (`play/small-moments.js`, minute 8 to 20): he moves over on the bench to make room; from then on he sits a little to one side, and the toy boat gets that place. *Her things*: one close look at each keepsake, once, when it is quiet; one you sail past comes to you the next time (`KEEPS.miss`) (`lookScene`, `LOOK_AT` is where the eye is).
  *The whistle*: he wonders aloud once where it would do something (dark, bell aboard, no wind), and then it does that (`WHI.nudge`).
  *The first echo* (`echoWake`, `LOG.story.echo1`): kept for the crossing to the Drowned Spires, or there if you came another way; always the full scene. The wake is one painted sheet that lies on the waves; sail over it and it lifts you.
  *Vane in the fog* (`play/vane-fog.js`): in the Murk she really comes alongside, a question with three answers, a loaf of bread. She may not give away who she is: `[vf.*]`.
  *The last old chart* (`play/last-chart.js`): a screen of its own, off a harbour in the Frozen Reach. Both hands are drawn stroke by stroke (`LCH_PEN`), because a phone may have no written font.
  *The reset* says once that it is meant (`emberReset`, and "Where you are bound"). *The lesson* in plain words (`CRS_TXT`). *The chase*: everything but `chaseSay` is dropped while `END.ph` is 'chase'.
  *The war* (`play/war-water.js`): grey ships at anchor off the big harbours (one to three, by stage), the fleet across your bow once, an empty stall at the market (never something you were asked for).
  *Your room* (`play/home.js`, new): no shop; it fills with what happened, tap a thing for its line (before the Arch, after it, after the end). What was paid for furniture is given back once.
  *After the end* (`play/long-way-round.js`): six harbours to tell, each pays its part of the old light, so it always burns in the end; then one last scene at the light. Until then a lantern hangs there. Test: `lands.js`.
- **v2.231** (roadmap step 7, the last of five: the Sleeping Sea). It was a blue sky over a blue sea, black cliffs, palm trees.
  *Light* (`render/sleep-light.js`, `ZLT`): always just after sunrise: lilac over shell pink, a sun that stays low (0.3 rad, `sea-character.js`), water like the inside of a shell, hardly any chop (`SEACH_WAVES`); by night violet, with the stars in the water. No northern lights here any more; her own lantern is dimmer on the water at night (it made a brown pool).
  *Islands* (`islands/sleep-isles.js`, called through `S.doze`; ground per island in `SLEEP_SET`, palette `Doze`), after the chart: Hush (a four-poster bed as big as a hill, somebody asleep under a quilt of fields, her plait down to the quay, her face only from the far side; a moon for a lamp), The Long Breath (a clock with one hand, IN and OUT, turned by a float), Lull (a round pudding with one tree, and the boats that stayed), Pillow Rocks (with the dent), Stillwater Light (the keeper lets a lamp down), Drowse (hammocks as big as houses, with houses in them), Slumber (a magnifying glass over the water, high chairs).
  The parts are in `DROWSY` (puff, pillow, bloom, house, sheets, hammock, sleeper, sloop, moon, star). All seven are far under the limits: 30,000 to 62,000 triangles, at most 21 commands.
  *What moves* (`life/sleep-life.js`): the clock follows the slow breath the sea already had (`seaBreath`, the same wave as in `main-loop.js`); something answers the keeper's lamp from below. `K.anim.clock`, `float`, `answer` are their places. The beam of Stillwater Light comes out of its own lamp room (`navigation.js`).
  *Open sea* (`DROWSY.sea`): pillows, round gates you sail through, an island for one tree, a stone moon with a lamp, grown-over boats, water lilies, stacked stones; the slow rings are still there. *Small lives*: a man asleep in a bed going by, sheep that jump a fence on a raft, a heron on a pillow.
  **A real fault, fixed:** the Dream of Pip could never end if you drifted slowly up to the Wren: the last scene started again every frame (`DRM.over` now stops that). That was the robot that hung there. The dream also carries you a little faster when a stretch takes long.
  A robot (steady:5) did the whole story, no errors, the dream in one try; it twice made no headway for a while on the way to a harbour (The Long Breath, Frostgard) and then got there with the script's help. Not judged by the player yet. Test: `sleep.js`.
- **v2.230** (roadmap step 7, the fourth of five: the Frozen Reach). It was a blue sky over a blue sea, with grey towers and green trees.
  *Light* (`render/frost-light.js`, `FLT`): deep clear blue over an apricot horizon, the sun never off the water (`sea-character.js`), snow gold on one side and blue on the other; by night indigo under the northern lights, no brown any more. The crumbs of ice (`uSeaK.x` in `sea.js`) lie in drifts, and not right under the camera.
  *Islands* (`islands/frost-isles.js`, called through `S.rime`; ground per island in `FROST_SET`, two palettes, `Rime` and `RimeIce`), after the chart: Frostgard (a town in the ribs of a frozen whale, skull and tail still there, the tower of ice blocks with a fire behind it, and a tree of planks made by people who never saw one), Grimholm (black walls with ships' bows against the ice), Ravnsey (a rock that is a raven, posts that point the way), Jotun's Brow (a forehead, eyes shut, fingers over the edge, a rack for your lamp), Isvik (a ship that froze in), Rimehold (one enormous stove, with grass round it), Whitewater (an ice quarry, a crane, a slide), Last Kettle (a kettle as big as a house, and socks).
  The parts are in `FROSTY` (slab, peak, heap, house, raven, seal, socks, waypost, ship). *What moves* (`life/frost-life.js`): the giant breathes out every eleven seconds, ravens circle. The flames are those of `ember-life.js`, for both seas.
  *Open sea* (`FROSTY.sea`): tables, arches you can sail through, peaks, a rolled-over blue one, a boat in the ice, posts, black rocks with seals. The drifting bergs of `frost-run.js` use the same shapes; reefs here are ice, not coral. *Small lives*: a man fishing on ice that broke off, a penguin with a suitcase and a map, a bear on a piece that was bigger this morning.
  **A bug found on the way, in every sea:** `labSwap` in `core/models.js` lost its last argument, so islands were merged twice and in many of them every triangle was drawn up to 12 times. That was the riddle of the heavy small islands. Fixed there, and `labFreezeGen` refuses a second time.
  All 52 measured again: 3 over a limit instead of 17 (Zoutmond, Kraaienhoek, Drieschouw, all by a little). Jotun's Brow 188,000 to 32,000 triangles, Toadstool Key 164,000 to 47,000, Cinder Quay to 47,000.
  A robot (steady:5) did the whole story, no errors. Not judged by the player yet. Test: `frost.js`.
- **v2.229** (roadmap step 7, the third of five: the Ember Sea). It was a blue sky over a brown sea, and volcanoes standing on pies.
  *Light* (`render/ember-light.js`, `ELT`): a plum-coloured lid of smoke, a coal-orange horizon, a low copper sun, ink-black water; near a shore clear teal over black sand (`uSnd`, `SHAL.ember`, darker at night). The brown tint in the sea's shader (`uSeaK.y`) is nearly off by day.
  *Islands* (`islands/ember-isles.js`, called through `S.ember`; ground per island in `EMBER_SET`), after the chart: Kaminos (the mountain is the Forge-Father's head: hair on fire, his mouth the furnace, his beard down to the quay; an anvil as big as a ship, a stream of fire into the harbour), Pyrgos (towers of black glass, blades and bells on top), Thera Minor (banded cliffs round a warm lake, a white village on the rim; lived in now), Ashfall (a village up to its roofs in ash, fig trees behind half rings of stone), Kalderos (raw and cracked, poles that say how high it was each year), Cinder Quay (ovens like hills, a loaf on a shovel), Sulphur Rest (white and yellow steps with bathers in them).
  The parts are in `EMBERY` (mount, lava, cracks, cube, glassTower, shard, oven, fire, bowl, anvil, fig, crag, pole). What burns goes in `K.LG`; the bake keeps it lit, as in the Murk. `K.anim.fire` / `hammer` / `fount` are places for what moves.
  *What moves* (`life/ember-life.js`): every flame of the sea is one drawing command (`EML.fl`, 40 at most), smoke over both mountains that you can steer by, the great hammer (a blow every 7.5 s, heard later the further off you are), Kalderos coughs sparks.
  *Open sea* (`EMBERY.sea`): splinters of glass, small smoking rocks, bowls of fire, the hand and the helmet of a bronze giant, rafts of pumice you can sail through. Hot vents look better and work as before. *Small lives*: a man in a bathtub with a newspaper, a smith on a raft who is not satisfied, a lizard on a floating stone.
  Cost against v2.228: open water 102k triangles (was 101k), Kaminos 176k (was 182k), four to ten commands more.
  Against the island limits (`tests/islands.js`): Ashfall, Kalderos and Cinder Quay went from 177,000 to 189,000 triangles down to 74,000 to 100,000; Pyrgos (118,000) and Sulphur Rest (105,000) are now a little over, and four islands are over the 10 MB. For the asset pass.
  Not judged by the player yet; the hammer has been measured, not heard. Test: `ember.js`.
- **v2.228** (roadmap step 7, the second of five: the Murk). Fog with lamps in it. It was grey on grey, with clear weather and white clouds at sea.
  *Light* (`render/murk-light.js`, `MLT`): cool pearl fog, gold round a pale sun, peat-dark water, lamps that burn at noon (`WINGLOW` laid over the fog instead of added to it, far windows too). The fog lies on the water (`uMrk` in `lowpoly.js`: the foot of things is gone, the top is clear) and climbs into the sky (`uFgUp` in `sky.js`); no cloud towers.
  How far you see: `sea-character.js`, 185 to 400 m, at least 380 in a guardian fight; when the horn of Inis Ceo blows it opens for six seconds (`MLT.blow`, at most every 38 s).
  *Islands* (`islands/murk-isles.js`, called through `S.murk`; ground per island in `MURK_SET`), after the chart: Inis Ceo (a brass foghorn as big as a ship with fire in its throat, low thatched houses, lamp posts with ropes into the harbour), Dubh Sgeir (a crown of black columns, wrecks people live in), the Wandering Holm (a turtle; somebody tried to chain it), Cailleach's Rest (the old woman asleep, a cottage without a door in her lap), Sruthan (blades of rock, streams, six wheels that turn), Lantern Hold (a heap of houses, a lamp in every window), Corran (nets for fog, three great ears).
  The parts are in `MURKY` (columns, low, tall, horn, net, ear, bow, post, chain, signpost). Lamps go in `K.LG`; for this sea the bake keeps them as lit windows.
  *Open sea* (`MURKY.sea`, `sea-ambience.js`): columns, lamps on posts, wrecks, signposts that disagree. *Small lives* (`life/murk-life.js`): a rower with a cloth over his eyes, an islet with a sheep that is nearer every time you look, the lamplighter. The eye of the Holm is open until you come within 165 m.
  *All seas*: midnight in a fog bank or in a place with its own mood was as bright as noon (`wind.js`): fixed.
  Cost against v2.227: open water 77k triangles (was 97k), Inis Ceo 144k (was 162k), fewer commands. A robot (steady:5) did the whole story, no errors. Not judged by the player yet; the horn has not been heard with the fog opening.
  Test: `murk.js` (every island from the landing side, day and night).
- **v2.227** (roadmap step 7, the first of five: the Drowned Spires). A drowned city instead of pink cliffs with trees.
  *Islands* (`islands/sunk-isles.js`, called through `S.sunk`; settings per island in `settingsFor`): built wholly from one box of parts, `SUNKY` (tower, arcade, roof, pane, archWall, bell, house, saint). `at()` gives tools that work in the place of one building, turned and out of true.
  All seven follow the chart: Aurelis Sunk (ring of towers, copper dome, leaning campanile, loggia round the bay, entry to the east), Low Belfry (a town on balconies), The Hundred Bells, Porta Muta, Basilica Shoal, Campanile Reef, Saltgate (a hill that is a roof). The land stands on city walls, no cliffs (`macro` is off).
  `occupied.push([0,0,1e3])` keeps the ordinary fields, groves and flocks out. Low Belfry and Saltgate are lived in now.
  *Porta Muta*: `lab.gate` is the arch; sail through and the sound goes for six seconds (`drlHush`, `life/drown-life.js`).
  *Open sea*: eight kinds of spire (`SUNKY.sea`), aqueducts you can sail through (`it.line`), cormorants. *Light* (`render/drown-light.js`): slate-green lid, low gold sun; `uSnd` is the colour of the bottom near a shore (green here).
  *Small lives*: somebody moving house with grandmother in her armchair, a diver with a teapot, lit streets under water at night. Campanile Reef tolls at low water, The Hundred Bells peal in a high swell.
  *All seas*: the white surf line on stone stops half a metre under water (it showed as white feet in wave troughs).
  Tests: `bare.js` (islands by themselves in seconds: use it while building), `drown.js` (spires, street, gate), `sheetj.py`.
- **v2.226** (roadmap step 6, the Witch Waters; the example for the other five).
  *What made the difference*: read what the chart says about each island (`ui/world-chart.js`, the lore) and build exactly that. None of it was in the game.
  *Light* (`render/witch-light.js`): violet sky down to amber, a sun that stays low (at most 0.5 rad), water from ink to bottle glass, `uGo` by day so everything has a violet and an amber side. One block that wraps `applyMood`, weighed by how fair and light it is.
  *Islands* (`islands/witch-isles.js`, called from `lab-islands.js` through `S.witch`; settings per island at the end of `settingsFor`): own palette and trees everywhere; Lantern Bight a bay that opens east (`aim`), the great root with the lantern over the way in, hat houses on stilts, mangroves;
  Crook-Root, Hagstone, Old Mag's Kettle (lived in now), Toadstool Key. `K.LG` is a mesh that is always lit. Anything standing in the water needs `K.solid`. After any change: rebake.
  *The great lantern* lies in the water as a broken road of light: `uTwn` with `uTwC` (its colour; w = 1 for one lamp, 0 for the town).
  *Small lives* (`life/witch-life.js`): a cat in a floating hat, a witch going home on her broom, five toads and their king. `own: 1` in `LILV` makes a sea's own visitors come first.
  *The stolen flames* (`play/flame-chase.js`): a flame with eyes that leaps away and leaves rings of light; a ring carries you along, each a note higher; after 5, 6, 7 rings it sits down and waits; the second and third leap over your mast. A robot needs 20 to 40 s a flame (it was minutes). Whether it is fun is for the player to say.
  *Fog banks* (all seas): no hard edge on the water any more. *Wisps* are small flames now.
  Tests: `look.js` (the same moments of any sea), `isle.js` (an island from all sides), `small.js` (the small visitors), `witch.js` (chase, cauldron, wisps, guardian), `dock-ring.js "name;name"`.
- **v2.225** (roadmap step 5, water, ice and light; the sea costs the same or a little less, same number of drawing commands).
  *Ice*: `world/pack-ice.js`: floes with thickness come in round a boat that lies still in the Frozen Reach, push each other and slide off the hull (one instanced mesh). Drifting ice is a broken sheet (`propFloes`), the crumbs on the water have corners.
  *Whirlpool*: one torn spiral that rides the same waves, opens and closes. *Splashes*: a crown of torn foam that rises, breaks into fingers and falls (`splashCrown`), a few small drops, foam left behind (`play/encounters.js`). `PUFF_TEX` is only for the sea's haze now.
  *Rings*: never `RingGeometry` or `CircleGeometry` on the water any more: `softRing(r0, r1, o)` in `render/soft-rings.js`.
  *Water*: the sail's reflection is a breath, no half-faded foam right under the camera, less glitter there in shallows. *Light*: warmer sun and cooler clouds at noon; `POLY_KNEE` bends the bright end so sunlit rock keeps its facets; rocks and lighthouses at sea have their own material (`BLIGHT.mat(false, true)`, `stoned()`), the boat's is untouched.
  *Tide*: `POLYU.uLow`, `POLY_WET`: at low water a dark wet foot with weed and a pale line stands high on rocks and quays. *Camera*: `camSail` in `core/main-loop.js` leans aside when the mark, gate or errand is behind the sail (not with Movement off).
  `tests/spots.js` photographs all these spots from the same place; `tests/sheet5.py` puts before above after.
- **v2.224** (roadmap step 4, something at stake). *Hull*: a knock costs more the faster you go, too much sail costs a little all the time (`strain`), an empty hull lies deep and crawls at 45% until a cog offers a tow for a fifth of your purse (`towTick` in `boat/hull.js`). The sail shakes and she lies over seconds before any words.
  *Bosses*: the Witch goes on two wisps back instead of from the start, 7 wisps, hers trails sparks (with the sound off you could not tell them apart: that was the 23 tries). The Bell-Ringer has a second round (`bellsAgain`: go to the bell that calls). The Galleon tears loose once and charges once (`GAL.stage`, `GAL.chg`). The Wren: eight cracks, one at a time.
  *Money*: the old light in quarters (`BL_PIECES`, `blPart`), a fifth or half of everything earned goes there if you want (`LOG.light.fifth`; Bertel writes when your purse is heavy), four versions of it in the ending (`blHome`, `[light.home.*]`). The Moonraker sail. Cargo has its own pay (`cargoK`): far seas pay less extra and warehouses fill up.
  *People*: `play/rival.js`: Kaat races you at every gate (three wins: her racing sails), the navy and the boat without lights introduce themselves once, all with a face in the slip (`seaFace`). Bounties have a name and a reason (`bountyWho`). Eleven goals.
  *Islands*: one find per island with its picture (`discovery/find-pics.js`), a notice board in every lived-in harbour with tide, Floating Market and small notices, and Wait for low tide (`discovery/notices.js`); every errand has a twist (`ERR_MORE` in `play/errands.js`). Story pages opened behind the harbour card: fixed.
  `tests/step4.js` checks it all; `tests/sum4.js` sums the tries, the wear and the money of a voyage.
- **v2.223** (roadmap step 3, one calm screen): `ui/one-screen.js` has the last pieces. A question at sea (`seaChoice`) and the great wave use the same slip at the top, only possible answers are shown.
  Nothing is said twice: no opening card if a line was just spoken, the closing line goes on the result card (`lineFold`), coins get a line only if nothing else counts them, hints three times at most, lines about something that is over are dropped (`lineStale` in `ui/text.js`).
  Plain sailing words (the button is called Less sail). Logbook opens on Story, all six tabs in sight, fish as shadows with a hint; market in pages (`trdPages`), Sell all, cheap/dear/wanted in words; How to play in six pictures; settings: Voices, Movement, Steer with. Chart without plus, minus and finds on a phone.
  `tests/screen3.js` photographs all of it; the robot counts the texts really shown (`V.shown`).
- **v2.222** (roadmap step 2, the right events): one deck for everything that turns up at sea, `sea/event-deck.js`: the director says when, the deck says what. Every sea's own
  event comes once for sure, news events while they are news, what you met lately waits (`LOG.deck`). Weights in `DECK_W`; `deckHeld()` tells why nothing comes. The old clocks (`ENC.cool`, `SEV.cd`, `SIGHT.cd`) stand still.
  Shoals and lone fishers are scenes (a line, no card, no label), dolphins too, and the first ones take you to the sea's stream. The treasure bottle is a brown jug (`propJug`): green glass is Pip's.
  The kraken asks its question after the eyes. Lights on the water end round the chest. A buoy run starts only if you shave past a buoy at speed. Something you sail away from lets go sooner.
  Slow touches at a quay cost no hull any more (a robot lost 70% pinned at Low Belfry). `python3 deck-sum.py <voyages>` counts what was met.
- **v2.221** (roadmap step 1, clean-up): the pause menu names the sea you are in; G is only the spyglass, E lets her run, and the editor is Shift+E with
  developer buttons on (E used to open it for everybody); pin labels stay inside the screen (`pinClampX` in `hud-tidy.js`) and news events have names; Finds keeps the logbook's tabs;
  one button at the foot of a card: Cast off, Back to the harbour, or Close (`dock.js`; the Cast off row is gone); harbour rows that can't do anything yet are left out;
  a phone held sideways has the spyglass and whistle in the corner; no world data in the chart's legend; curly quotes. `tests/clean.js` keeps it that way.
- **v2.220** (Wim: a wreck took the arrow in a regatta; micro stutters; text boxes don't match):
  *A race is a race*: `regOffer` clears the sea (`seaClear`, director.js), the event pin is off in a race and in the lesson (`evTarget`), the red arrow is always the next mark (kept in `regTick`), and only the race speaks in the pill. Your own mark comes back afterwards.
  *One slip*: on a phone every announcement (line, tip, card, danger, result, lesson, pill, place name, guardian bar) has one look, set in one rule in `hud-tidy.js` (`ALL`). New texts: use one of those, don't style them. `tests/slips.js` photographs all of them.
  *Stutters*, found with `tests/hitch.js` (every frame: script, kB sent, shaders, saves, layout reads): an island up close was sent to the graphics chip in one frame (6 to 12 MB) and is now sent in slices of half a MB beforehand (`upStart`/`upTick`, lab-streaming.js); the stand-in shows until it is all there. Nothing measures the page at sea any more. Saving waits for an idle moment (`saveLog` → `saveNow`).
- The mast has no stays (ropes clipped through the sail). The lantern hangs at the stern, clear of the front sail.
- Admiral Vane is a woman, silver braid.
- Interface: old chart paper, ink, one icon set (`ui/icons.js`, `ui/house-style.js`). **Nothing big in the middle of the
  screen while sailing**: lessons are a small strip at the top.

**House style for models** (the captain and his boat set it; `boat/prop-kit.js` has the parts)
1. Built from big flat facets with planed edges (thin and soft, never a line), everything a little too thick. No plain boxes, no smooth balls, no single planes for sails.
2. Colours from `PROP_C` only; each facet is a hair lighter or darker by itself. Wet dark foot, pale shoulders on stone and ice.
3. One mesh per thing, `BLIGHT.mat()` for the light. Only what moves by itself is apart.
4. One small detail that tells a story: a patch, a net, a lamp, somebody on deck.
5. Over about 1,000 triangles, or seen from far: give it a plain far version with `propLOD(near, far, metres)`.
Look at the lot with `node tests/assets.js` before and after.

**Play**
- At sea only: islands are menus, no walking on land.
- Storms should be frightening (the wall of water never sinks you, though).
- Capsizing costs half the goods. Coins: a tenth, at most 80.
- Every sea has a guardian that opens the next one. The first is the Admiral's Regatta: fair, free retries.
- About 3–4 hours to the credits.

**Story, very short**
You are the captain of the *Wren*, on yet another loop of the same voyage, and don't remember it. Your daughter Pip was
lost overboard (he went in after her), became the sea, and keeps sending you back to protect you. Admiral Vane is her mother. The Ember Arch
tells you; then one reset; in the end you become the wind, and Pip sails home with Vane.
The words "in your own hand" are kept until the Ember Sea on purpose. Don't bring them forward.

## What changed last (v2.19 – v2.207)
- **v2.207, things you do with Pip instead of reading about her.**
  *The tin whistle* (`play/whistle.js`): found aboard after the first harbour, one small button bottom left. First nothing, then she hums the next bit; after that she always answers and sometimes plays
  a trick (`WH_TRICKS`). Silence after the reset until the Sleeping Sea. It also does something in the dream, the chase (Vane falters), the eye and after the end. Her last note is wrong on purpose, everywhere, until the very end.
  *The night* (`play/the-night.js`): the memory under the Arch is played: sail fast because Pip asks, Vane says reef, press Reef and his hand shakes it out; then hold on to her with your thumb (`thumbHold`). She is taken.
  *Letting go* (`letGo`, same file): the last thing in the game is the same gesture; nobody tells you to lift your thumb, it waits. It runs on its own clock on purpose. *Her things* (`boat/her-things.js`): each keepsake gets a
  place on the boat. *A quiet night with Vane* (`play/vane-night.js`): once, after the dream and before the ice. The keepsake in the Sleeping Sea is now a rag rabbit (the whistle comes first).
  DEV menu has each of them. Test: `tests/pip.js` (pictures in `tests/out/pip_*.png`). Don't add hints that tell the player to let go.
- **v2.206, the story's holes closed, and a world with news.** *The Crown* is named from the first quay (Bertel), and is what you sail for: "whoever wears it, the sea does as he says";
  the ending turns that round. Guardians now hint that a child asked them to turn you back; the Arch says you went in after her and the sea puts you back on the quay every
  morning; Pip grows up in one line on the way home; "That was my father" is over Pip's face. "Ask the harbourmaster" tells the next story line. The Story tab opens with "Where you are bound" (`storyBound`).
  *News* (`play/world-news.js`, words in `data/lines.txt` under NEWS): one story per sea (bad harvest and a feud in the Kingdoms, a quarrel over a wind, a fever, false lights, a smiths' strike,
  a man with a bell, an icebound grain ship) and a war that comes closer with every sea. They move by themselves, change prices (`newsK`), what people say, the notice board in every inhabited harbour, and who you meet
  (`SEV_KINDS.leaving, hatch, wedding, halcyon`; warships through `trfSpawn`). Each can end well (bring what is asked) or badly. **After the reset they start over**: you can help before it is
  asked, and warn the *Halcyon*, whose loss started the war. Test: `tests/news.js`. The second island called Lull is now Slumber (visits are kept by name).
- **v2.205, islands from afar are the real islands.** Until now anything beyond 380 m (phone) was a different, procedural island that swapped for the real one
  as you came near. `js/islands/far-baked.js` now holds all 52, simplified to what shows from the sea (1,500 triangles, harbours 3,000; one mesh plus the lit windows), made by
  `tools/far-bake` (README there). **Run it again after any change to `lab-islands.js` or the chart's islands.** `farBuild` in `far-islands.js` loads them; an island whose
  `FAR_SIG` doesn't match gets the old stand-in. Real landmarks and sea stacks are known from the start too. The swap is now at 280 m on phones (480 m elsewhere).
  Measured in software: the world builds in about 0.1 s instead of 0.75 s; open water with islands in view 17-20% cheaper to draw, up to half the draw calls.
  Also rebuilt: the shapes in the lightning (`propDark`), the old boats in the ending, burning boats, dream islands, ice in the chase, reefs, light posts, island gulls.
  `tests/story-scenes.js` runs every scene of the DEV story menu.
- **v2.204, the islands in the same style.** The downloaded, realistic villagers are gone (3.7 MB, `assets/people`); the islanders are now blocky cousins of
  the captain (`folkMake`, `folkInto` in `boat/prop-kit.js`): coats, aprons, oilskins, beards, hats, baskets, fish, crates. All of an island's people are one mesh cut
  in squares, seen within 120 m; the graphics chip moves them (`folkMat`: breathing, looking round, waving). After the reset half are gone and the rest turn
  to watch you, in the same shader (`FOLK_U`, `play/echoes.js`). Walls and cliffs are laid in blocks, fields in patches, with a dark wet foot at the sea (`POLY_CUT` in
  `render/lowpoly.js`, gone by 260 m). Warm timber in all seven palettes. Also rebuilt: gulls, crows, flying fish, drowned spires (with a far version), ice floes,
  drifting lanterns, finds, the low-tide chest, the bonfire, quest props. Drawing an island that fills the screen: about +3% in software (measured roughly).
- **v2.203, all sea models redone in one style** (`boat/prop-kit.js`): trading ships, fishing boats, smugglers, the royal cutter, rivals, pirates,
  the cog, wreck, sloop to tow, ferry, barge, fisher, cargo, bottle, buoys, rocks, ice, driftwood, kraken, keeper's lighthouse, floating
  market, the old light (all six stages), bell arches, the sea tasks' things, the keepsakes, the eight wonders. Far versions by themselves
  (`propLOD`). About the same triangles as the boxes they replace, and fewer drawing commands (a pirate: 24 → 7).
- **v2.202:** the water a little calmer (Wim: "a bit too busy"): half the small chop, about half the foam.
- **v2.201, the first voyage:** you start at the quay with the bow to the first buoy and the wind from the side (she used to face the quay
  and got stuck there). The practice course is a loop that ends in front of Zoutmond; then the guide has you dock (`crsHome` in
  `play/course.js`). About a minute and a half for a robot. No race gates and no story page until you've tied up once. Casting off never puts the camera in the
  lighthouse any more (`castOff` in `play/dock.js`).
- **v2.201, the water:** redrawn (`render/sea.js`). The chop, the foam's torn edges and the glints come from one small texture made at
  load (`WAVE_TEX` in `render/fresh-kit.js`) instead of sums of sines; tones are cut into brush strokes, light glows through the wave
  tops, the sky lies on slopes that lean away, a wide road of glints under the sun, whitecaps with the wind. Same cost as before
  (0 to +3% in software, where textures are at their dearest). Clouds have a bright rim toward the sun; kelp rides the waves.
  The pattern hangs on `uTd`, a direction that never turns: tied to the wind of the moment it would slide across the sea.
- **v2.197:** one set of buoys at a time: no race start gate before or during the practice course, the regatta and other story
  moments (`raceWaiting` in `play/races.js`, `lessonAhead` in `play/course.js`); the compass follows your own mark before a waiting
  race; no mark buoy on top of a practice buoy. v2.198: the lesson text no longer shows twice.
- **Sail trim:** hold the marker on the gold line and she "sings", about 20–50% faster (`boat/sweet-trim.js`).
- **First 15 minutes:** story pages spread out, planned events, fishing from the first harbour (`play/opening.js`).
- **Crossings:** a ship going home, and six keepsakes (`play/sea-company.js`).
- **A task of its own for each sea** before its guardian (`play/sea-tasks.js`).
- **Money:** fish and trade pay more; the old light at Zoutmond, 6,550 coins in five steps (`play/big-light.js`).
- **Jobs:** glass, passengers, barges (`sea/cargo-kinds.js`); island errands that move or want a certain way of sailing
  (`play/errands.js`).
- **v2.195:** new dolphins and whales (`life/sea-beasts.js`: `dolphinMake`, `whaleMake`, `beastSwim`); no more pillars of light
  on the mark, race gates and buoy runs (buoys with flags that stand taller from afar, plus the pin on the screen).
- **Performance:** see below.

## v2.213 in short
- **Talking in harbour** (`play/harbour-talk.js`): portrait, name, words that type themselves out; one thing at a time, then the menu. Anything that
  makes a `.hmSay` in `HB_AFTER`, or calls `say()` while the harbour card is being built, lands on the pile by itself.
- **Medium's sharpness rule** (`dynRes`): each step down is tested for 12 seconds and undone if it doesn't help. A56 at 1% battery: 57.6 fps at sharpness 1.
- Zoutmond's anchored ships keep clear of the breakwaters and the jetty, and are solid. Perf reports show the battery.

## v2.212 in short
- **Speed switches** (`uFine`), lighter meshes: islanders 500 → 218 facets, crates 512 → 146, sailors 648 → 226, trees and walls about a third off
  (`crowned()` in lab-islands.js cuts what is hidden inside other balls). The kraken's head is the octopus of its shadow, and rises off the bow.
- **A new score** (`audio/music.js`, `audio/music-tones.js`): pads, plucks and hand drums are made once in small slices and played back.
  Parts drift → glow → sway → bloom, about a minute each; two chord walks per sea; percussion follows your speed. `node tests/music.js` records it.
- **The whole-story bot**: `tests/voyage.js` + `voyage-bot.js`, sums with `voyage-sum.py`. 13 minutes of real time a voyage, two at a time.
- **Faults it found, fixed:** the Ember Arch could be reached with no eruption (stuck for good); the lava and the ash lay *along* the run instead of
  across; Vane's chase could start with her between you and the Maelstrom; a lost fight left you with a worn boat; the kraken joined other bosses.
- Wind never falls under 0.3 outside the Sleeping Sea; half (not a fifth) is left behind islands. `again(key, full)` in dialogue.js: said in full
  twice, then in other words (`[again.*]` in lines.txt). The old light can be paid for from every main harbour. 60 finds, the first on each island unique.

## Performance
**A56, v2.211, 87 s in the Kingdoms: 57.1 fps, 5.5% missed, but at sharpness 1** (Medium had given up its sharpness; on v2.195 it held 1.5 with 6.5%).
Game code is fine (5.7 ms), building islands too (5 misses in 117 frames): what is short is the graphics chip. v2.212: the fine work in the water
and on the land has a switch (`uFine`, off on Low), and *Find the slow part* measures clouds, fine water and fine land, at sharpness 1.5.

Measured on the A56, v2.192, quality High: **49 fps on average, a quarter of the frames missed**; most of the time went
to handing drawing commands to the graphics chip (6.5 ms of about 10.5 ms per frame). Since then:
- layout questions per frame (while a mark is on screen) from about 3 to 0.6: `pinClampY`, `markPinClear` in `ui/hud-tidy.js`
- hidden objects are skipped (`render/skip-hidden.js`), far smoke and lamps not drawn: 160 → 120 commands at Zoutmond
- the two boat shadow pictures take turns (`SHALT` in `boat/captain.js`)
- the sky is drawn last, its cloud noise comes from a small texture; parts of the sea moved from pixels to vertices
- High now gives up sharpness (2 → 1.5) when frames keep being missed (`dynRes` in `core/main-loop.js`)

The A56 on v2.194 (High): **56 fps, 9% missed**, and two thirds of the missed frames had hardly any game code in them: the
graphics chip or the browser. So v2.195 went on there:
- near an island up to 350,000 triangles were drawn; islands are now cut in squares (`meshCells` in `render/merge-static.js`):
  what is behind you is skipped, tiny triangles are left off from afar (`cellFar`), villagers only show within 120 m
- the sea works out its swells per corner instead of per pixel; the storm sky does less high up
- the picture is opaque (no mixing with the page); changing sharpness no longer rebuilds the buffers twice
- High starts at the sharpness this phone held last time (`openseas.sharp.high`), and may go down to 1.5 (`HI_LO`)
- **DEV → Performance → Find the slow part**: switches the sea, sky, islands, boat, buttons, sharpness and sound off in turn and
  reports what each one wins. Reports now also show the graphics chip's own time, where the browser tells it.

**Find the slow part, A56, v2.199 (everything twice):** with everything on 1–6% slow (about 3.5%). The only thing that wins or loses in
both rounds is sharpness: 2 → 11/9%, 1.5 → 3/3%, 1 → 0/0%. Sea, sky, islands, boat, buttons and sound: no clear win. No clear link with
the screen running at 120 Hz either. So v2.200: High starts at 1.5 on phones, tries 1.75 after a minute without misses, and steps back at 6%.
Good enough: leave performance alone unless play says otherwise.

**Before that, v2.198:** no single part is to blame. With everything on, 1% to 18% of the frames was slow from one
moment to the next, and hiding things often scored worse: slow spells of about 20 s that come and go by themselves. Sharpness
2 / 1.5 / 1: 8 / 5 / 1% slow. In the spells the gaps are 25 and 33 ms, which only happens while the screen runs at 120 Hz.
Idea to prove or drop: the misses go with the screen switching to 120 Hz (a finger on the glass?). v2.199: *Record* now splits the
misses by 120 Hz yes/no and finger yes/no, *Find the slow part* measures everything twice, and High never goes below 1.5.

The A56 on v2.195 (2 minutes, sharpness 2 → 1.75 → 1.5): **57.8 fps, 6.5% missed**, 378 of the 453 missed frames with little game
code in them. One bad patch of 10 s, cause unknown.

If it still stutters, that report says where to look. Other ideas: DEV → Performance → Smooth edges off (try it), the boat's
~30 commands merged, garbage (about 80 KB per frame, most of it in `sailUpdate`), an even smaller stand-in for towns.

Keep in mind: never ask the page for sizes (`getBoundingClientRect`, `getComputedStyle`) every frame, and write to the
HUD only when a value really changes.

## Open points
- **Balance, for Wim to decide:** the first guardians (easy), a hull at 0% (only slows you), coins left at the end.
- **The new score** has been measured, not heard: does it feel warm, is the percussion light enough?
- [ ] v2.201: does the new water stay smooth on the A56 (Record 2 min)? Does a real first-time player find the way round the course?
- [ ] Is the gold trim line easy to hold with a thumb?
- [ ] Witch Waters: are the runaway flames fun or annoying? A robot needed over 10 minutes for these and for the fog
      bells; both were made easier after that and not timed again.
- [ ] Check the story lines softened in v2.19 (Bertel's first line, the early hints).
- [ ] Never judged by a real player: how hard the bosses are, whether the twist is guessed too early, the pace of the
      later seas.
- [ ] Idea for later: replace the code-built models with Meshy models (`assets/meshy/README.md`).

## Good to know
- **DEV** (bottom left): start any event, jump to any sea, set the time, finish a sea's task, build the old light.
- `?test&seed=5` in the address: time stands still until a script moves it.
- On the practice course no other events happen; it lets go after 480 m or 4 minutes.
- **`js/islands/lab-islands.js` changed by hand in v2.204**, to put back after a new export: `person()` calls `folkInto`, `FOLKG` beside `PGEO` and `folkMesh(FOLKG)`, `MAT.userData.cut`, the seven `wood` colours, `MAT` in what LAB returns, and the gulls (`propBird`, `birdFlap`).
- `js/islands/lab-islands.js` is generated from the Island Lab artifact. Don't edit it by hand (one exception, to put back after a
  new export: the villagers `PGEO` go through `meshCells`).
- Boats point to −z, people face +z. 1 chart unit = 3 m of sea.
