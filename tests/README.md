# Test scripts

The game needs none of this; they are for checking a change. They open the game in a headless Chrome with `?test`,
where time only moves when the script says so (`TEST.step(seconds)`, see `js/core/test-hook.js`).

Once: `cd tests && npm install && npm install -g playwright && npx playwright install chromium`
Before a test: `bash prep.sh` (copies the game to `out/game` and `out/robot`). Run everything from this folder.

| command | what it checks |
|---|---|
| `node live.js out/game out noon` | starts the game the normal way, 50 s or more; page errors |
| `node ui.js out/game out hud,jobs,settings` | the screens (leave the list out for all; add `wide` for a computer) |
| `node isl.js out/game out` | the main harbour of every sea |
| `node first-stretch.js 5` | the lesson, docking, talking, casting off with everything on screen; lists overlapping texts (`out/fs_*.png`) |
| `node slips.js` | every kind of announcement side by side (`out/slips.png`), and a race entered with a wreck in sight |
| `node hitch.js out/robot sail\|reg\|isle 60` | micro stutters: each frame's cost and what it sent to the graphics chip |
| `node dock-ring.js` | docking curves at eight harbours from nine sides (or at the ones you name: `"name;name"`) |
| `node intro.js 5 pics` | a robot plays a new voyage: hands off, round the course, to the quay (`out/intro_*.png`) |
| `node assets.js out/game out/assets.jpg wreck,kraken` | a photo of every model, with its cost (leave the list out for all) |
| `node close.js out/game <out.png> [name ...]` | the new models close by, next to her boat, by day and by low sun, on one sheet |
| `node close.js out/game <out.png> 2 [name ...]` | stage 2: old by day, new by day, new by low sun; at most ten names a run |
| `node close.js out/game <out.png> 3 [name ...]` | the same for stage 3, boats and ships |
| `node close.js out/game <out.png> 4 [name ...]` | the same for stage 4, each thing in its own sea; `T=old,day,low,night` picks the lights, `C=4` the columns, `TURN=2.6` turns the things; `e_`, `d_`: Ember and Sleeping Sea; `a_pillar`, `a_cradle` ...: with flame, lamp and bird |
| `node life.js out/game <out.jpg> seal,tub,kraken` | the creatures where they live, close by and in action (`OLD=1`: the old ones) |
| `bash life.sh <out.jpg> "life seal,isle fox"` | the same in the studio, big, in seconds |
| `bash m.sh <out.jpg> "rock a,berg " [side]` | models straight from Blender, big, in seconds |
| `node small-things.js out/game <out.png> [cargo,floats,kelp,lanterns,bar,reef,adrift,look]` | the small things where they belong in the game, and a look at each of her things |
| `node pair.js out/game [pairs] [kraken] [whirl]` | old and new models side by side at sea, an arm that strikes, the wrecks of the Maelstrom, with their cost |
| `node model.js out/game buoy file.glb` | a .glb in its slot next to the game's own model, at sea (`out/model_*.png`) |
| `node encounters.js out/game pirates,kraken` | encounters in the running game |
| `node water.js out/game new noon,storm` | the sea in 14 lights and seas, without the screen's buttons (`out/new_*.png`) |
| `node water-cost.js <old> <new>` | the old and the new sea shader in the same picture, turn about: what each costs |
| `node cuts.js out/game out noon ember,cred,reg` | cutscenes: ice ember eye dive wind cred gal ground witch vane wake book reg dream |
| `node terr.js out/game out storm` | the great storm (use `storm`: with `noon` the sky stays fair) |
| `node same.js <old> <new>` | the same scenes in two builds, to compare |
| `node play.js out/robot loop 13` | a robot sails the first sea for 13 minutes and lists what happens |
| `node play.js out/robot cross 9` | a long crossing |
| `node play.js out/robot tasks 5 5 witch,murk` | the task of a sea, played to the end (slow: minutes each) |
| `node play.js out/robot err 5 5 "Post run;The big one"` | island errands |
| `node play.js out/robot reg 5 5 good` | the regatta (`auto` = hands off) |
| `node play.js out/robot pay` | prices, cargo pay, cargo rules, the old light |
| `node voyage.js out/robot out/v steady:1,hands:2 28` | a robot sails the whole story by the game’s own buttons (13 minutes of real time each); styles in `voyage-bot.js` |
| `python3 voyage-sum.py out/v` | sums up a folder of voyages: length per sea, stuck spots, money, events, repeated lines |
| `python3 deck-sum.py out/v` | what a folder of voyages met at sea, how often, and what kept the event deck waiting |
| `node music.js out/game out/king.wav king 120 sail` | records the score of a sea to a file (`tour` = all seas) |
| `node drawlist.js out/game [island] [metres off]` | every drawing command of the dearest view there, and whose it is |
| `node islands.js out/game [sea,sea]` | what each island weighs close by and far off, against `docs/GRAPHICS-RULES.md` (all 52: about 13 minutes) |
| `node shaders.js out/game [island] [metres off]` | what each shader costs per pixel against the plainest material, and the order things are drawn in; against `docs/GRAPHICS-RULES.md` |
| `node budget.js out/game [king,ember] [bay]` | commands and triangles in every sea on High, against `docs/GRAPHICS-BUDGET.md` |
| `node calls.js out/game` | drawing commands, and the processor time per picture |
| `node deep.js out/game near` | where the time of a frame goes, by function |
| `node heap.js out/game near` | garbage made per frame |
| `node px.js out/game` | what sea and sky cost to draw |
| `node edge-seas.js <game> <dir> "Ninefold:100;Hush:60:.95:.7:fresh"` | any island from any distance, hour and weather, phone upright, without buttons; `MARK=1`: sharp edges of rock without a line in red; `FILM=9`: sailing in |
| `node near.js <old> <new>` | an island from the harbour, 60 m and 200 m: cost and pictures in two builds |
| `node clean.js` | the small faults of the big review stay fixed: labels, buttons, harbour card, sideways phone |
| `A=1.45 node look.js <game> <tag> <sea> [names\|isles\|fars]` | the ordinary moments of a sea without buttons: far, arrive, bay, quay, open, gold, dusk, night; `A` is the side the main harbour is seen from |
| `node isle.js <game> <tag> "Hagstone;Ninefold" 0,1.2 95` | islands from several sides (angles from the landing) |
| `node pirate.js out/game [tod]` | the pirate sloop he can buy: close by from all sides, a shot, and nothing left behind on the other boats |
| `node smart.js out/game [fight\|often]` | the camera that looks about: a fight on both sides, glances, a thumb, the off switch; `fight`: three real fights, and what they cost to draw; `often`: how often it looks at something by itself |
| `node small.js <game> <tag> hatboat,broom,toads` | the small visitors, close by |
| `node guards.js out/robot <tag> witch right:4,wrong:4,hands:1,mid:20` | **the guardians that can be lost** (`witch`, `drown`, `murk`, `ember`): robots that sail well, do the wrong thing, do nothing, or are so-so; tries, seconds per try, seconds from losing to being back in it, bumps, errors. Kinds and pictures: top of the file |
| `node walland-landings.js look\|js\|job\|odd\|finds ...` | **the landings of Walland**: pictures from any place, wind and hour; a robot that does the job of the lamp in each wind (`PICS=1`: a picture at every step), everything in the wrong order, and what Ymke shows. The robot is in `walland-landings-robot.js` |
| `node walland-race.js map\|sail\|pics short\|lap [winds] [line-hand,..] [seeds]` | **the race round Walland**: a map of its wind and its three ways; robots that hug the shore, stay out or weigh it up, with a good or a middling hand (times, places, how near the others are, who goes ashore or sticks); phone pictures at moments you name |
| `node walland-landings.js mud\|cove\|shut\|anchor\|quay\|wreck ...` | **the tide of Walland** (`walland-tide.js`): aground anywhere on the flats, into the nook and out again after a whole flood, at anchor through an ebb, the quay and every beach at each height. `TIDE=0..1` also sets the water for `look`, `job`, `walland-race.js` and `big-budget.js` |
| `node walland-landings.js night\|day\|dark\|film ...` | **the night run** (`walland-night.js`): robots of six habits carry the cradle in any wind and at any tide (seconds, how often lit, seen, shaken off, caught, the longest stretch in which nothing happens; `PICS=out/x`: a picture every 14 s and at every change); `day` the black sail; `dark` a picture from any place with the beam or the patrol just there; `film` caught, the cradle afloat, the signal, the night after. `NIGHT=1 node big-budget.js`: what it costs with her in view |
| `node walland-landings.js feast [winds] [orders] [tides]` | **the feast** (`walland-feast.js`): a robot fetches everybody, in any order, wind and tide (seconds per leg, lamps lit, the longest stretch in which nothing happens, bumps; `PICS=out/x`: pictures all the way through the end). `feastodd`: the changes and the feast coming by themselves, the wrong order, half the guests, far away, a race, without Walland. `feastlook`, `feastcam`: pictures from his boat or from a free camera, any hour. `FEAST=1 node big-budget.js`: what it costs. `node feast-tune.js <game> <out.wav>`: the tune, a part at a time, and how loud it is |
| `node racing.js out/robot <tag> reg\|gates good:12,mid:20,good+dirty:12 [seed]` | **both kinds of race**: robots that sail well, middling or hands off the sheet, and that start sharp, early or late, hunt the dark water or not, sit in a shadow or keep out of it (`good+hunt+late`); wins, metres ahead, lead at each mark. `KEEP=1`: the regatta again until it is won (tries). `EV=1`, `SAID=1`: each race. Works on older builds too. `pics`: phone pictures of the start, the shadow, a puff, a finish |
| `node witch.js out/robot <tag> [chase,cauldron,wisp,guard]` | the Witch Waters’ own moments, and how long a chase takes |
| `node toy-day.js out/robot <tag> [gentle,rough,none,skip,look,late,pirate] [nopics]` | the memory of the toy boat: a robot plays it gently, roughly, hands off, tapping through; started from the story, in an older save, and aboard the pirate sloop at night. It must end by itself, put everything back, and the game must go on (`out/<tag>_*.png`) |
| `node letters.js out/robot <tag> [pics\|nopics]` | Vane's seven letters: a robot save ties up at the main harbour of every sea in story order; each letter handed over once, in the place of the line that went, as paper with no face; in the logbook; the seven old lines nowhere; no word she may not use before the Arch; no more words than before; an older save; the first one again after the Arch; the logbook page on a phone without scrolling (`out/<tag>_hand.png`, `_again.png`, `_story.png`, `_book.png`) |
| `node rope.js out/robot <tag> [turn,swing,slow,close,astern,barrel,raft,stuck,chain,wind,touch,gate,film] [nopics]` | the rope and its three posts: the turning circle with the helm and on the rope, the speed that comes out, towing, nine ways to get stuck, twelve winds, a real touch on the button and the post, an older save; `film`: a swing in twenty pictures, to judge the camera (`out/<tag>_*.png`) |
| `node inside.js out/robot <tag> Oudezand [pics] [0,90,180,270]` | the island you sail into: a robot goes in under the arch, to the stone, round and out, with the wind from four sides; lists speed, bumps, a camera over rock, a Dock button inside, what was said (`out/<tag>_*.png`) |
| `node opinion.js [game] [tag] [pics]` | DEV > "Your opinion": taps every entry in turn; page errors, where each put the boat, pictures of the menu and of each place (5 minutes) |
| `node tow.js [game]` | **a tow from start to quay**: she stays on the line, comes back after a reload, is handed over when you dock; and the Less sail button is there when a squall is announced |
| `node glass.js <game> <tag>` | pictures through the spyglass at four islands, near model or far, and its cost; run it on two builds |
| `node first-cuts.js [game]` | **the three short cuts of the first half hour**: leaving with the crate, the sheep's jump (posts, looks, jumps, swims), a sail astern; that each ends by itself, that a few taps go through, that nothing is left on deck (`out/fc-*.png`) |
| `node before-vane.js [game]` | **minutes 15 to 30 of a new voyage**: one line for what is left, copper at the carpenter of Drieschouw, Admiral Vane going by (astern, alongside, eased, gone), hanging on and falling behind, an older save, his one tap under DEV (`out/bv-*.png`) |
| `node first-job.js [game]` | **the first job, from the quay of Zoutmond to Lantaarnduin**: the gold frame, the crate, the knock, the sheep in the water and on the deck, the pay, the spyglass after it, the toll cutter next, the copper bottom, and an older save that keeps everything (`out/fj-*.png`) |
| `node lod-look.js <game> <tag> mid\|near [island]` | a large island from the water in its middle model, or in full: do landmarks, trees and houses hold? |
| `node simple.js [game] [tag] [start,mid,late,end] [nopics]` | **how much is there to read and to tap**: opens every working screen in four saves, a picture of each, and counts words, rows and buttons; run it on two builds |
| `node flows.js [game] [tag]` | the common things in a harbour, counted in taps: selling, smoking, a job, a cargo, the chest at low tide, sailing to an island from the chart |
| `node agree.js [game] [all\|sea,sea\|island;island] [dump]` | **do two things the game says disagree?** Ties up at all 52 islands in 72 states (the news and its endings, before and after the Arch, night, guardian waiting or beaten, first visit, hold, hull, a week of boards, a job or cargo in hand), hands over every job and bounty to see what is really paid, writes down every word on every screen (`out/agree.json`; `dump`: `out/agree.txt`, to read) and checks it with 47 rules: goods, people, place and time, story, numbers, names. Two minutes. **Must say 0 breaches; run it after any change to a line, a job, a price or a person.** `node agree.js rules`: only the rules again. Works on older builds too |
| `node need.js [game] [tag]` | an island that is short of something: sets the bad harvest at Veerhaven and checks that its market sells no food, says they want it, that the harbourmaster says so first, and that the soup kitchen's row is in front of "More here" |
| `node inside-stone.js [game] [tag]` | the stone at the end of the gorge and the arch, close by, in seconds (`out/stone_*.jpg`) |
| `node bare.js <game> <tag> "Saltgate;Low Belfry" 0.15,2.6 110` | islands by themselves on a flat sea, in seconds: for judging a shape while you build it |
| `node drown.js <game> <tag> [spires,street,gate,cost]` | the Drowned Spires’ own things: eight spires, the lit street, sailing through the Silent Gate |
| `node murk.js <game> <tag> ["Corran;Sruthan"] [tod] [distance] [angle]` | the islands of the Murk as you come in to them, by day (.42) or night (.97) |
| `node ember.js <game> <tag> ["Pyrgos;Ashfall"\|sea] [tod] [distance] [angle]` | the islands of the Ember Sea as you come in to them; `sea`: what stands in its open water, side by side |
| `node frost.js <game> <tag> ["Isvik;Rimehold"\|sea] [tod] [distance] [angle]` | the same for the Frozen Reach |
| `node sleep.js <game> <tag> ["Hush;Drowse"\|sea] [tod] [distance] [angle]` | the same for the Sleeping Sea |
| `python3 sheetj.py out.jpg <columns> <width> <files>` | any pictures side by side |
| `node spots.js <game> <tag> [names]` | the spots the review called ugly, always from the same place; `python3 sheet5.py out.png old,new ice,whirl` shows two builds above each other |
| `node step4.js` | the empty hull, the old light, goals, bounties, finds, notice boards, errands, Kaat, the navy, the Moonraker (pictures in `out/step4`) |
| `node sum4.js out/<folder>/*.json` | a voyage in short: tries per boss, wear, tows, coins left |
| `node screen3.js` | questions at sea, the great wave, logbook, market, settings, how to play: pictures and overlaps (`out/s3.jpg`) |
| `node crawl.js` (or `node crawl.js harbour`) | opens every menu and tab and presses every button once (`out/ui_sheet*.png`) |
| `node gallery.js` | a phone picture of every event at sea (`out/ev_*.png`) |
| `node allisles.js 0-7` | one picture of each island from the water, a few at a time (`out/ai_*.jpg`) |
| `node faces.js faceMake` | every portrait side by side (`out/faces.png`) |
| `node wide.js` | phone sideways and computer window: lists anything that overlaps |
| `python3 sheet.py <folder> out.jpg 6` | puts pictures side by side (needs Pillow) |

Without a graphics chip the milliseconds mean nothing by themselves; only compare two builds on the same machine.
- `node tests/isles.js <game> <tag> [seas]`: photographs harbour islands from four sides, with calls and triangles.
- `node story-scenes.js out/game [filter]` (in `tests/`): starts every story scene and boss from the DEV menu, runs each for a while, prints errors and takes a picture.
- `node news.js out/game` (in `tests/`): the news of the Wide Water: all texts there, no price loophole, endings, meetings at sea, the reset.
- `node sound.js out/game out/snd [voices,round,eye,letgo]` (in `tests/`): records what the game puts out, in real time, as .wav with peak and loudness.
- `node lands.js out/game [seat,look,fog,chart,war,stall,chase,round,room,wake,wonder]` (in `tests/`): the moments of step 8, started by themselves where that is possible; pictures in `out/ln_*.png`.
- `node pip.js out/game [things|night|vane|go]` (in `tests/`): the whistle, her things, the night, the evening with Vane and letting go, with a real press of the thumb. Run the tests one at a time: they share a browser.
- `node pinch.js out/game` (in `tests/`): real two-finger touches: zooming, remembering it, and that steering plus looking round is no pinch.
- `node release.js` (in `tests/`): builds the version for strangers into `out/release` and looks for anything of the workshop in it.
- `node start.js [out/release]`: opens it as a stranger does: real time, real taps; the sound, a phone without WebGL 2, a piece that does not arrive.
- `node pad.js [game]`: a pretend gamepad plays every kind of screen. `node hand.js [game] [fish,trade,hail,spy]`: those four with a real touch, and which trade trips pay.
- `node land.js <old> <new> [names] [near,bay,mid,far,gold,night,storm]` (in `tests/`): the land in two builds, same place, moment and light: pictures and how far they differ.
- `node seen.js out/game [names] [views]` (in `tests/`): has every island still its list of what is seen (**run this after changing an island**), what does it save, and does nothing go missing.
- `node spot.js <game>[,<game>] out/x.jpg "Hollewiek|jetty|.7|15|6" ...` (in `tests/`): a place on an island close by (landmark, angle, distance, height), one or two builds side by side, in seconds.
- `node isle-dice.js <old> <new>` (in `tests/`): do people, animals, quests, finds and stacks stand where they stood on every island? Run it after changing a part of an island; only `smoke` may differ.
- `node same-light.js <game> out/x.jpg [.42,.3,.74,.95]` (in `tests/`): things from the sea in front, parts of islands behind, in the same light: they must look alike.
- `node edges.js <game> out/x.jpg [sea things] [island parts]` (in `tests/`): the edges close up, sea above, land below, at the same size on the screen. They must be equally thin. **Look at this before showing a model.**
- `node lines.js <game> out/x.jpg "Zoutmond|.7|18|30|22|10" ...` (in `tests/`): the real game, zoomed in on a part of an island: are its edges as thin and soft as at sea?
- `node marks.js <game> [out/x.jpg] [columns] [only]` (in `tests/`): which island has which small landmarks, is there one that stands nowhere, and a picture of each on its spot.
- `COLS=2 node heroes.js <game>[,<game>] out/x.jpg "<island>|hero|<angle>|<distance>|<height>|<look at>" ...`: the showpiece of an island, old beside new.
- `node parts.js <game> out/x.jpg "witch house,town hall" [columns] [size] [side]` (in `tests/`): parts of islands on their own, big, with their lights on, in the light of the game.
- `node isle-light.js <game> out/x.jpg [island] [metres] [noon,gold,dusk,night,fog,cloud,rain,storm]` (in `tests/`): one island in eight lights: does it follow the sun and the weather?
- `node next.js out/game out/x.jpg` (in `tests/`): the next step at every point of the story in words, the harbour menu, a finished job at sea, in harbour and on the board.
- `node clouds.js out/game` (in `tests/`): fifteen minutes of sailing: no cloud may jump, shrink or come close.
- `node wonders.js <game> <tag> [king,witch,...] [metres] [angles] [time of day] [height]` (in `tests/`): the seven wonders at sea, each in its own water, with their cost (`OLD=1`: the old ones).
- `bash two.sh <old game> <out.jpg> "name;name" [distance] [camera height] [look height] [angles]`: islands by themselves, old beside new.
- `node measure.js <game>`: the ground of every island, for the models that follow it (writes `tools/blender/isles.json`).
- `node wren.js <game> <tag> [views|all] [time of day] [boat=pirate] [seat=1] [h=3.2] [old=1]` (in `tests/`): his boat and the captain close by, from the sides you see them.
- `bash him.sh out/x.jpg [views] [time]` (in `tests/`): the captain, old beside new. `node acts.js <game> <tag> [helm,left,haul,wave,write,stars,hunch,duck,smile,blink,wren]`: everything he does, from in front and behind.
- `node dock-speed.js <game> ["name;name"]` (in `tests/`): how fast she comes in to dock and casts off: metres, seconds, average and top speed, and the same with a tap.
- Islands of another shape and large ones (DEV, "Shapes (tryout)"): `same-islands.js <before> <after>` (the 52 islands of the game are bit for bit the same), `tryout.js <before> <after>` (a normal start has nothing of them, a visit leaves nothing in the save), `clear-land.js <game> Walland DeBoog Zandrug` (no event, ship or meeting on land), `big-budget.js <game> <island> [step]` (triangles and orders all round), `big-hitch.js <game> <island> [seconds]` (longest frame while sailing along), `big-robot.js` / `shapes-robot.js` (sails round), `big.js` / `shapes.js` (pictures), `beauty.js <game> <out> <island> [views] [light]` (fixed viewpoints in `beauty-views.json`, always the same light; `STRIP=12`, `FAR=mid`), `big-map.js <game> <out.png> <island>` (heights, parts and paths from above).

**Blandness and edge lines (v2.302)**
- `round.js`: once round Walland as he sails it (412 x 735, his zoom, the sailing camera), a picture every 60 m of coast, at a distance, a light and a tide of your choice. `HIS=1` his own two places, `PLAIN=Zoutmond,..` ordinary islands to compare with, `AT=[[..]]` any place.
- `edge-lines.js`: which rock has its edge lines, model by model and island by island, near and far. `edge-look.js`: pictures of them from 30 to 140 m.
- `label.js`: a label at sea never lies under a round button.
