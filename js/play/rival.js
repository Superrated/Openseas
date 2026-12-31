// =====================================================================
//  PEOPLE YOU MEET AT SEA, with a face: Kaat, who races you wherever there are gates; Lieutenant Hale of the navy patrol; and
//  the woman in the boat without lights. Their portrait stands beside what they say (the same kind as in harbour: harbour-talk.js).
//   - Kaat (the red boat): beat her three times and she takes the racing sails off her own mast for you. Words: RIV.
//   - the navy and the smugglers introduce themselves once, and say plainly what the deal is. Words: MEET.
// =====================================================================
saveDefaults({ rival: { n: 0, won: 0, lost: 0, gift: 0 }, metSea: {} });
const SEA_FACES = {
  Kaat: { seed: 4211, she: true },
  'Lieutenant Hale': { seed: 1373, she: false },
  'A voice in the dark': { seed: 2904, she: true }
};
// the portrait in the slip
function seaFace(el, who) {
  const F = SEA_FACES[who];
  el.classList.toggle('faced', !!F);
  if (!F) return;
  const c = faceMake(F, FACE_BG[seaAt(B.x, B.z)] || FACE_BG.king);
  if (!c) return el.classList.remove('faced');
  c[0].className = 'sf';
  el.prepend(c[0]);
}
{
  const st = document.createElement('style');
  st.textContent =
    'html body #line.faced{min-height:74px;box-sizing:border-box;padding-left:76px!important}#line .sf{position:absolute;left:9px;top:9px;width:56px;height:56px;border:1.5px solid var(--ink);border-radius:5px}';
  document.head.append(st);
}
// ---------- Kaat ----------
const RIV = {
  start: [
    'You in the little boat! I’m Kaat. Every gate from here to the ice is mine. Try and keep up.',
    'You again. Good. The others only race me once.',
    'I’ve patched my sail and I’ve had breakfast. No excuses today. For either of us.',
    'Whoever loses buys the soup. You owe me for a lot of soup, or I owe you. I’ve lost count.'
  ],
  won: [
    'What? No. That was the wind. Again, some time. You’ll see.',
    'Twice! Who taught you that? Nobody sails like that any more. My mother did.',
    'Three times. All right. Three times is not the wind. Here, take my racing sails. I want to see what they do on a boat that deserves them.',
    'Beaten by my own sails. Serves me right for being generous.'
  ],
  lost: ['Ha! Watch the gusts, not me. They come over the water like a dark hand.', 'Closer than I liked. Don’t tell anyone.', 'You go wide round the marks. I’m only telling you because I’m winning.']
};
const rivPick = (L, i) => L[Math.min(i, L.length - 1)];
const rivalSkill = () => 0.93 + Math.min(0.05, 0.012 * LOG.rival.won) + Math.random() * 0.02;
function rivalStart() {
  sayNow('Kaat', rivPick(RIV.start, LOG.rival.n));
  LOG.rival.n++;
  const left = 3 - LOG.rival.won;
  if (left > 0) say('', RACE.gates.length - 1 + ' gates. ' + (left === 3 ? 'She’s in the red boat. Beat her three times and she’ll have to take you seriously.' : 'Beat the red boat ' + (left === 2 ? 'twice' : 'once') + ' more.'));
}
function rivalEnd(place, sheWasFirst) {
  const R = LOG.rival;
  if (sheWasFirst) {
    say('Kaat', RIV.lost[R.lost++ % RIV.lost.length]);
    if (place === 2) coins(8, 'a race');
    return;
  }
  coins(25, 'a race');
  if (++R.won === 3 && !R.gift) {
    R.gift = 1;
    const has = LOG.ship.sails.includes('racing');
    say('Kaat', RIV.won[2]);
    if (has) coins(120, 'a race');
    else {
      LOG.ship.sails.push('racing');
      LOG.ship.sail = 'racing';
      shipApply();
    }
    musicLift(1.6);
  } else say('Kaat', rivPick(RIV.won, R.won > 3 ? 3 : R.won - 1));
  saveLog();
}
// ---------- the navy, and the boat without lights: once, plainly ----------
const MEET = {
  patrol: {
    who: 'Lieutenant Hale',
    r: 150,
    say: ['Navy patrol, skipper. Nothing to fear. No pirate comes near while I’m about.', 'One rule. Barrels fished up from under a merchant’s nose, or bought in the dark: 25 coins each, when I catch you.']
  },
  smuggler: {
    who: 'A voice in the dark',
    r: 110,
    say: ['Shh. No lights, no names. I sell tea and spice at half price. Come alongside, slowly.', 'The white cutter fines 25 a barrel if she catches you with it. In a far harbour it still pays.']
  }
};
function meetOnce(k, S) {
  if (LOG.metSea[k] || !trfNear(S, MEET[k].r) || dirBusy() || storyMoment() || LQ.length) return;
  LOG.metSea[k] = 1;
  saveLogSoon();
  for (const t of MEET[k].say) say(MEET[k].who, t);
}
