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
