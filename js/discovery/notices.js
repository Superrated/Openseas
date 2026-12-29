// =====================================================================
//  WHAT ELSE IS ON THE NOTICE BOARD (play/world-news.js puts the big news above it), and the tide made easy to find:
//   - every lived-in harbour has a board; under the news hang the small notices: the tide and its sandbar, where the Floating
//     Market lies today, where to camp, and something of the island's own
//   - "Wait for low tide" on the harbour card of any island with an unopened chest on its sandbar
//   - sailing over a sandbar at high water, you see something square down there (once an island)
// =====================================================================
saveDefaults({ barSeen: {} });
const NOTE_OWN = [
  ['Lost', 'One grey cat, answers to nothing. If she’s on your boat, she lives there now.'],
  ['Found', 'One wooden leg, left. Ask at the bakery. No questions.'],
  ['For sale', 'Rowing boat, hardly sunk.'],
  ['Choir', 'Thursdays, whatever the weather. We are short of a bass and of patience.'],
  ['Wanted', 'Somebody who can read tide tables to somebody who can’t. Pays in eggs.'],
  ['To whoever takes the apples', 'We know. Take the lower ones, the ladder is broken.'],
  ['Lessons', 'Knots, whistling, and how to look at clouds. End of the jetty.'],
  ['Thank you', 'To the stranger who mended the gate. It squeaks again, but that’s our fault.'],
  ['Notice', 'The bell will be rung at noon. If it rings at any other time, that’s the wind.'],
  ['Swap', 'Two geese for one quiet goose.'],
  ['Dance', 'On the quay, first warm evening. Bring your own chair and somebody else’s aunt.'],
  ['Please', 'Stop feeding the big gull. He has started coming in.']
];
// the moment the water is low enough, the next time round (it stays low for about a minute and a half)
const tideLowAt = () => {
  let t = 300 * (Math.floor(time / 300) + 0.59);
  if (t <= time + 5) t += 300;
  return t;
};
const tideIsLow = () => TIDE.v < 0.28;
function noticeLocal(e) {
  const L = [];
  if (e.bar && !foundOf(e)[3]) L.push(['Low water', 'The sandbar off ' + e.o.name + ' falls dry ' + (tideIsLow() ? 'right now' : 'in about ' + Math.max(1, Math.round((tideLowAt() - time) / 60)) + ' minutes, for a minute or two') + '. There’s a chest on it. Nobody’s, as far as we know.']);
  else L.push(['Tides', tideIsLow() ? 'Low water now. Sandbars and sea caves lie open.' : 'High and low in turn, every few minutes. At low water the sandbars fall dry, and people do forget things on them.']);
  const F = LOG.fm;
  if (F && F.reg === e.o.reg && F.day === ((LOG.food && LOG.food.day) || 1))
    L.push([
      'The Floating Market',
      'Lies ' + (F.near === e.o.name ? 'just off this island' : 'off ' + F.near) + ' today, and somewhere else tomorrow. Things you won’t find on any quay.',
      () => {
        F.heard = F.day;
      }
    ]);
  const day = (LOG.food && LOG.food.day) || 1,
    h = hashS(e.o.name) >>> 0;
  if ((h + day) % 3 === 0) L.push(['For those with time', 'Put her nose on the beach of an empty island and make camp. You can wait there for low water, for the dark, or for morning.']);
  L.push(NOTE_OWN[(h + day * 5) % NOTE_OWN.length]);
  return L;
}
hbAddRows(52, e => {
  if (!e.bar || foundOf(e)[3]) return null;
  const low = tideIsLow();
  return hbRow('&#9660;', low ? 'Sail to the chest' : 'Wait for low tide', low ? 'the sandbar is dry now' : 'a sandbar falls dry then, with a chest on it', () => {
    if (!low) {
      time = tideLowAt();
      TIDE.v = 0.5 + 0.5 * Math.sin((time * TAU) / 300);
    }
    BARGO.e = e;
    castOff(); // (it does not stay dry for long: straight out, with a pin on it. There was a grey row that told him to do this himself)
    say('', low ? 'The sandbar lies dry, and the chest on it. It won’t stay that way for long.' : 'You wait while the sea draws back. The sandbar shows, and the chest. It won’t stay dry for long.');
  });
});
const BARGO = { e: null };
{
  const _et = evTarget;
  evTarget = function () {
    const T = _et.apply(this, arguments),
      e = BARGO.e;
    if (T || !e || HBR.e) return T;
    if (!e.bar || foundOf(e)[3] || !tideIsLow() || Math.hypot(e.bar.x - B.x, e.bar.z - B.z) > 500) return (BARGO.e = null);
    return { x: e.bar.x, z: e.bar.z, name: 'The chest' };
  };
}
let _ntT = 0;
SEA_TICKS.push(dt => {
  if ((_ntT -= dt) > 0) return;
  _ntT = 1;
  if (TIDE.v < 0.35 || B.anchor || storyMoment()) return;
  for (const e of ISL)
    if (e.bar && !LOG.barSeen[e.o.name] && Math.hypot(e.bar.x - B.x, e.bar.z - B.z) < 34 && murmurOk()) {
      LOG.barSeen[e.o.name] = 1;
      saveLogSoon();
      murmur('Pale sand under the keel, and something square on it. At low tide that would stand dry.');
      return;
    }
});
