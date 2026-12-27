# Story plan: four things to build

Chosen by the player on 27 December 2026, after the assessment at v2.271: **sail into islands, playable memories, the loop leaves marks, more Vane.** Not chosen: a passenger per sea, the sea's mood as Pip's mood.
**Part 1, sail into islands, is dropped (27 December): the gorge in Oudezand was "a bit bland" and a river tryout did not look good enough to be worth its cost. The gorge stays as a small side place; see `ROADMAP.md`.** Each part below is a first design; marked **[open]** where he should be asked first. *(Story spoilers.)*

Two rules from him that decide the rest:
- **Nobody walks.** "Do we need to go on land?" was answered with no, and he agreed. The land comes to the boat.
- **Less to read, not more.** The assessment's first problem is the amount of text. Every part here tells by playing or by showing; a line is the last resort.

Read with `docs/PLAY-PLAN.md` (the rope and her six things): the two plans share the keepsakes and the rope.

## 1. Sail into islands
The islands are the best-looking thing in the game and today they are menus. She goes in.
- **What it is:** water you can sail on inside an island: a sea cave, an arch through a headland, a canal between houses, a lagoon inside a ring of cliff, a river mouth as far as the first bridge. Sail down, no card: the camera comes low and close, the sound closes in, the wind drops to a breath, and something is there.
- **What is there:** one thing per place. A mark the loop left (part 3), a keepsake's memory (part 2), something for the rope to pull, a find, or only the view.
- **Where first:** places that already have the shape. The canals and arcades of the Drowned Spires (Aurelis Sunk, Low Belfry), the bay of Lantern Bight under the root, Porta Muta (you sail through it already), the quay vaults of Zoutmond, the ribs of Frostgard. One in the Kingdoms first, as the proof.
- **What it needs:** water inside the island's outline (`groundH` below zero there, and `K.solid` for what stands in it), the camera rule for close quarters (`camNear` exists), calm water in the lee, and room to turn or a way through. No dead ends a boat can't leave: every channel is a loop or wide enough to come about.
- **Cost:** an island changed means its far version and its list of what is seen baked again (`tools/far-bake`, `tools/seen`).
- **How the first one was made** (v2.273): the islands are drawn round their middle, so water inside one is a wedge cut in from the rim (`S.gorge`), not a lake. Its mouth is closed with a stone arch. A small island has no room for it: Oudezand was made a third bigger. The camera needed a rule of its own (`insideView`).
- **[open]** Does a harbour's quay stay the only place to dock, or can she tie up inside?

## 2. Playable memories
Each of Pip's six keepsakes already gets one close look (`lookScene`, `play/small-moments.js`). The look becomes thirty seconds you play. Six small ones lead up to the night under the Arch, which is the seventh and exists.
- **The rule:** one thing to do, with the controls you know, no failing, under a minute, and it ends on its own. The light is the gold of `grade: 'gold'`; she is aboard (`castFigure('pip')`), on the empty seat.
- **First sketch, one per keepsake** (the order is the order of the seas):

| keepsake | the memory | what you do |
|---|---|---|
| toy boat (Witch Waters) | the day she launched it | sail slowly beside it so your wake doesn't swamp it |
| wrist bell (Drowned Spires) | she rings it at every buoy | pass three buoys close: she rings, they answer |
| red mitten (Murk) | cold hands on the sheet | she hauls with you: trim in together, in time |
| slate (Ember Sea) | her first sums: seven and five | she steers, badly; you only work the sail |
| rag rabbit (Sleeping Sea) | she fell asleep aboard | bring her home without a single hard tack |
| yellow hat (Frozen Reach) | his hat on her head, too big | a gust takes it: turn back for it |

- **Why it works for the story:** the night ("Are we the fastest yet?") lands harder when you have sailed with her six times, and the empty seat means more each time she has just been on it.
- **After the Arch** the memories you have had can come back once each, changed: the same thirty seconds, and she is not there. **[open]** (dark, as he likes; ask before building)
- **What it needs:** her figure seated and doing one act per memory (`castAct`), a way in and out of a scene that keeps the boat where she is (the night does this: `nightWren`, `NT`), and nothing on screen but the sea.

## 3. The loop leaves marks
He has sailed this voyage many times and does not know. The world does.
- **Things, not lines.** A tally scratched under the bench of his boat, longer after the reset. A worn step on every quay where the same boots have landed. A mooring ring polished on one side. His own initials cut in a post, in several ages of weathering.
- **People half know him.** A harbourmaster hands back something he "left last time" (a mug like the one aboard; then you see a shelf of them). Islanders wave a beat too early. A child says his name before he gives it. One line each at most, and only once.
- **The world is a little wrong after the reset** (some of this exists: the news starts over, `emberReset`). More of it shown: the same gull on the same post, the same two boats crossing his bow at the same place, a market stall that already has his change counted out.
- **Where they are found:** inside islands (part 1), on his own boat (stage 9 gave her a mug and a new plank: both can carry marks), and at quays as he ties up, where the camera already comes close (`dockView`).
- **Kept until the Ember Sea:** the words "in your own hand", and anything that says outright what is going on. Before the Arch a mark is only odd.

## 4. More Vane
She is the mother, she knows, and she is absent for long stretches. She becomes somebody who was just here.
- **Letters at harbours.** One per sea, left with the harbourmaster, unsigned, about small things: reef early, the reef off Corran has moved, eat something. Each is plain before the Arch and means something else after it. They are kept in the logbook, where rereading them is the point.
  **Built (v2.276):** seven, in full in `HANDOFF.md`; words and the rule for them in `data/lines.txt` `[vane.letter.*]`, code `play/vane-letters.js`. Five are found before the Arch. The Sleeping Sea and the Frozen Reach come after it, so the last two are read knowing who she is, and turn on the ending. The morning after the Arch Bertel hands over the first one again, with one line more under it.
- **Her wake.** A grey sail that has just left when you arrive (it exists as a line: "A grey sail on the horizon ... Waiting"); now also a lamp still warm on a quay, a second cup at the harbourmaster's, her line still wet round a post.
- **One thing done together per sea,** without a word: she takes the windward side in a blow and gives you her lee; she marks a reef with a float before you get there; in the Murk she already comes alongside (`play/vane-fog.js`).
- **She may not say who she is** before the night (`[vf.*]` keeps that rule). The letters are where she almost does.
- ~~[open] Do the letters replace some of the harbourmasters' story lines?~~ Yes (27 December): one line per sea made way, 224 words became 188.

## Order of work
1. **One island you can sail into,** in the Kingdoms, with one mark of the loop in it. It proves parts 1 and 3 together, and it is small.
2. **One playable memory:** the toy boat. If thirty seconds with her aboard do not move him, the other five are not made.
3. **Vane's letters,** all seven written at once so they read as one hand. *(Built, v2.276.)*
4. Then the rest of each, sea by sea, with the rope of `PLAY-PLAN.md` where a place asks for it.

A fresh chat for each step. Show him pictures and ask for a number before the next.
