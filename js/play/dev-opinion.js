// =====================================================================
//  DEV: "Your opinion". Everything that was made without him and waits for his word, one tap each, with what it is,
//  what to do there and what he is asked. It sits at the top of the DEV menu.
//  The list is OPINION below: [title, what it is and what to judge, the question shown on screen after the jump ('' in a fight or
//  a memory, which speak for themselves), how to get there].
//  "How to get there" is the label of a DEV button that exists already (found by devRun), or a function.
//  Keep it in step with "Waiting for him" in HANDOFF.md: add a line when something new waits, take it out when he has answered.
// =====================================================================
function devRun(label) {
  for (const [, list] of DEV.sections) for (const [lab, fn] of list) if (lab === label && fn) return fn(), true;
  hint('dev: no button "' + label + '"');
  return false;
}
function devShut() {
  DEV.open = false;
  if ($('dev')) $('dev').classList.remove('open');
}
const OPINION = [
  [
    'Vane goes by',
    'v2.312, minutes 15 to 30 of a new game. Before you have raced her, Admiral Vane passes you once at sea: her blue cutter comes up from astern, goes by to windward, and eases her sheet a little way ahead. Hang on in her wake for 20 seconds and she looks round.\nYou start north of Zoutmond on a broad reach; she comes within a few seconds.\nYour word: do you want to beat her now? Is hanging on too easy, or too hard?',
    '',
    () => vpsDev()
  ],
  [
    'The first job: Bertel’s crate',
    'v2.311. What a new player does after the quay of Zoutmond. It was a list (dock at two islands, do two jobs). Now Old Bertel hands over a sealed crate for the three posts, a kilometre off. Sail there and see what is in it; then bring it home to Lantaarnduin. Five to eight minutes. After it the King’s cutter comes for her toll: pay, or outsail her.\nYou start off Zoutmond with the crate aboard. (A new game shows it as a new player gets it: on the first harbour card, with no jobs board and no spyglass yet.)\nYour word: did it make you smile? Is the way to the posts too long? Is she easy enough to catch?',
    '',
    () => fjDev()
  ],
  [
    'The feast of Walland (tryout)',
    'v2.309. What you did on the island now shows from the water: the mill turns, a ship lies off it, there is washing at the hut, a mast with a flag for every race. And once two of these are there, now and then it is a feast day.\nYou tie up at a raft in the bay and somebody comes aboard. Three people are waiting, each where a tall flag flies; who first is up to you, the wind and the tide. Lamps float round the island: pass one close by and it is lit. Five to eight minutes, and it cannot go wrong.\nEach time from here the wind blows from another side.\nYour word: was it sailing, or ferrying? Did you go out of your way for the lamps? And the last picture: did you know who that was?',
    '',
    () => wallandFeast('raft')
  ],
  [
    'A thing for Krijn, by night (tryout)',
    'v2.307. You tie up at the hut on the mud at nightfall; Krijn has something that must be somewhere before light. Your lantern is out. The lamp you lit for Ymke sweeps over the water, and a patrol boat goes round with a lantern: what it shines on, they see. Three to seven minutes.\nBehind a rock, close under a cliff, slowly or lying still they see you less; a fast boat leaves a bright wake. Seen is not lost: a big boat cannot go everywhere you can. By day, now and then, somebody waits behind a cape too (its own button is under "Shapes").\nYour word: tense, or a nuisance? Could you see enough on your phone by daylight? And did you find where it had to go?',
    '',
    () => wallandNight('hut')
  ],
  [
    'The towed boat',
    'v2.306. A sloop with a broken mast turns up ahead. Come alongside slowly, take her on the line, and bring her to the harbour: she stays on the line until you dock, and still lies there when you leave.\nYour word: does she look right now?',
    '',
    () => {
      devShut();
      if (SEV.cur) sevClear();
      for (let i = 0; i < 12 && !(SEV.cur && SEV.cur.k === 'tow'); i++) sevForce('tow');
      if (!SEV.cur) hint('not here: sail out to open water first');
    }
  ],
  [
    'The dock, four choices',
    'v2.306. Every harbour now has the same four rows: the market, jobs, your boat, and “Around the harbour” with the rest. The market has a page to sell and a page to buy, and Sell sells all of one thing.\nYour word: is this simple enough? Is there anything under “Around the harbour” that may go altogether?',
    '',
    () => {
      devShut();
      $('pnl').style.display = 'none';
      HBR.e = null;
      devToIsland('Zoutmond');
      setTimeout(() => openHarbour(ISL.find(q => q.o.name === 'Zoutmond')), 900);
    }
  ],
  [
    'The tide round Walland (tryout)',
    'v2.301. The water round the island falls and rises, seven minutes each way. You start off the mud flats with the water high and falling: sail straight over them now, look at the hut, the beaches and the boats, go round the island, and come back in five minutes.\nAt low water something stands dry on the edge of the flats. And somewhere round the island there is a thing nobody will tell you about.\nYour word: did you see, without being told, that the water had fallen? Is running aground harmless enough? Did you find what nobody mentions, and was it worth finding?',
    '',
    () => wallandTide('ebb')
  ],
  [
    'The lamp of Walland (tryout)',
    'v2.300. Two new landings on the large island, each with one person: Ymke at the lighthouse, Krijn on the mud. You start tied up in the village; take the glass that stands there and see where it leads (three to five minutes).\nAfterwards: look out with Ymke, and get to what she shows you before it sinks. Or have Krijn grease your keel, and sail over the mud.\nYour word: did you see from the water where you could lie at the cape? Do you want to go back to either of them? What was the dullest half minute?',
    '',
    () => wallandLand('job')
  ],
  [
    'The race round Walland (tryout)',
    'v2.298. The first of the things a large island can be for. To the lighthouse, round the buoy behind it, and back: about three minutes, against three others. The buoy with the light is the next one; how you get there is yours.\nThe green boat hugs the shore, the red one stays out at sea, the blue one weighs it up. Behind land the water lies pale and flat: no wind there. Dark water is wind: a strip of it runs beside the land when the wind blows along the coast. The light brown shallows halfway hold you; between the poles there is a way through.\nAgain is one tap; from the second time your own best round sails along as a pale boat. Each time you start from here the wind blows from another side. The whole lap has a button under Shapes (tryout).\nYour word: is sailing round one island fun? Did you choose a line, or just follow? Did you see where the wind was? Are the others too fast or too slow?',
    '',
    () => wallandRace('short')
  ],
  [
    'Walland again: still bland? (tryout)',
    'v2.303. You said: "Some areas look bland", with the basalt wall in the rain and the dunes. What is new, on the north side: the wall has peaks and a notch with a waterfall, steps of broken columns, a crane, a tower and birds; off the coast stand more rocks, one with a pine, and a great wreck lies off the west point; the dunes have crests, grass, bent pines and boats; the water has weed, banks and the dark of the cliff in it. And the thin lines along the edges of rock are now the same near and far, on every island in every sea (v2.304), and hills of grass and sand are smooth from afar as well as close by.\nThis puts you off the village. Sail round it once, wherever you like.\nYour word: where is it still bland? Is there anywhere too much?',
    () => shapesGo('Walland')
  ],
  [
    'Racing 1: the regatta against Vane',
    'New: three things that make a race more than sailing round marks, in both kinds of race.\n1. The start: a count under your speed (last three seconds tick), a dashed line on the water, a gun. Over the line just after it and moving: she leaps. Too soon: back behind the line first.\n2. Wind shadow: whoever sails to windward of you takes your wind. Your sail goes soft, the wind goes quiet, the water behind a sail lies pale and flat. It works on Vane too.\n3. Dark water is wind: patches come down the course, more of them on one side. Steer for them. (The shadows of clouds fade during a race, so dark is always wind.)\nThis takes you to Zoutmond with the regatta on; sail to the start line.\nYour word: is it more interesting? Does the count feel fair, or in the way? Do you notice losing your wind without reading it? Do you see the dark water in time?',
    '',
    'Regatta (Vane)'
  ],
  [
    'Racing 2: a small race with Kaat',
    'The same three things in the races that appear by themselves. This puts you in front of a start gate. Sail straight at it: the count starts only when you line up for it (in the lane, bow on, three to nine seconds away). Turn away and nothing is said. At sea the gates lie about, two orange-flagged buoys; the compass points to one when you have no other mark.\nYour word: does the count ever get in your way when you are only passing? Are the two others too slow for you?',
    '',
    () => {
      $('pnl').style.display = 'none';
      if (!raceDev()) hint('no room for a course here: sail out a little and tap again');
    }
  ],
  [
    'The toy boat (a memory you sail)',
    'v2.274. The one look at the toy boat is now thirty seconds you play: an evening off Zoutmond, and she is on the empty seat. She launches her boat; sail slowly beside it to the bell buoy. Too fast and you swamp it, and she sets it right.\nYour word: does it move you? (If not, the other five memories are not made.) Is her one line enough to know what to do?',
    '',
    'The toy boat (memory)'
  ],
  [
    'The rope (three posts, a barrel, a raft)',
    'v2.275, smoother since this morning. A place to play with the rope, east of Lantaarnduin. A round Rope button shows when something is in reach: tap it (or the thing), tap again to let go. Swing round a post and be slung out (throw from close by for a tight turn, from far for a wide one). When Let go turns gold, let go and you fly to the next post; tow the barrel and let it skip to the bell; tow the raft.\nYour word: is swinging fun with nothing to solve? (If not, no rope puzzles are made.) Is the swing, or the camera in it, too fast?',
    'Is swinging fun with nothing to solve? Too fast?',
    'The rope: three posts'
  ],
  [
    'Vane’s seven letters',
    'v2.276. One unsigned letter in each sea’s main harbour, each in the place of one harbourmaster’s line. This opens them in the logbook to read.\nYour word: do they read as one hand? May the second all but say who writes ("cup or no cup")? The last two are found after the Arch, so they turn on the ending: good? Is "It is still good advice." the right line after the Arch? At Aurelis Sunk her signed note still comes as well: keep both?',
    '',
    'Vane’s seven letters (read)'
  ],
  [
    'Lantern Witch (can be lost now)',
    'v2.277. Take three wisps; then her own flame hops out of the lantern. Follow it from ring to ring before her lantern burns down. Lose, and you are back in it in three seconds, a little easier.\nYour word: is losing to her fair, or a nuisance? Is the chase too fast or too slow for a thumb? Three wisps first, or the flame at once?',
    '',
    'Lantern Witch'
  ],
  [
    'Bell-Ringer (can be lost now)',
    'v2.278. Ring his four bells as before. Then each pull on his rope lifts the sea: reach the bell that calls while its arch stands clear of the water. The ring of light round it (new this morning) draws in, and turns gold when there is room. Sailing straight there is too early.\nYour word: do you see, without reading, that you must wait for the arch? May the first part go from four bells to two?',
    '',
    'Bell-Ringer'
  ],
  [
    'Black Galleon (can be lost now)',
    'v2.279. Find the bell in the fog by ear and put it between you and the ship: red light on the water is where it sees you, the gold lane beyond the bell (new this morning) is where you are safe. Twice. About a minute; it was four to eight.\nYour word: is it clear without explaining? When you are safe the camera swings round to show the ship run aground: good, or dizzy? Do you miss the bow gun?',
    '',
    'Black Galleon'
  ],
  [
    'Fire Under (can be lost now)',
    'v2.280, the ash itself made new this morning. Rows of vents lie across the run to the Arch: go through the white steam, keep off the red rings, stay ahead of the ash behind you.\nYour word: do you see the steam in time? Do you feel the ash behind you without looking at the bar? Is the one look back at the start good? May the bombs and the lava stay gone? Losing is three seconds of dark and a little way back: enough?',
    '',
    'Fire Under'
  ],
  [
    'Oudezand’s gorge (the small side place)',
    'v2.273. You kept it as a small side place. This puts you off its mouth, on the west side.\nYour word: does "no more islands to sail into, the game stays ocean" stand? You have not said it in so many words.',
    'Stays as a small side place. Does "the game stays ocean" stand?',
    () => {
      const e = ISL.find(q => q.o.name === 'Oudezand');
      if (!e) return hint('no island Oudezand');
      $('pnl').style.display = 'none';
      devTo(e.o.x - 125, e.o.z + 20);
      B.h = Math.atan2(-(e.o.x - B.x), -(e.o.z + 6 - B.z));
      B.speed = 3;
    }
  ]
];
DEV.sections.unshift([
  'Your opinion',
  OPINION.map(([title, about, ask, go], i) => [
    i + 1 + ' · ' + title,
    () => {
      devShut();
      devStop(); // (whatever was running: a fight, a memory)
      if (typeof go === 'function') go();
      else devRun(go);
      // (the question on screen only where nothing else speaks: not in a fight or a memory)
      if (ask) setTimeout(() => say('', 'Your word: ' + ask), 2500);
    },
    about
  ]),
  'Made in the night of 27 December and checked by robots only: nobody has played any of it. Tap one to go there. Tell Claude a number or a word for each; what you turn down is taken out or done again.'
]);
