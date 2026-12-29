// =====================================================================
//  THE FIRST CROSSING INTO A NEW SEA
//   When the mapmaker hands over the next page, the nearest island of the new sea goes on your chart as a
//   mark (some of these crossings are several kilometres of open water), and until you reach it the wind
//   goes round fair: broad on the quarter, the fastest way a boat sails. Pip's doing, maybe.
//   It ends when you dock anywhere in the new sea, turn off towards elsewhere for long, or after 25 minutes.
// =====================================================================
saveDefaults({ cross: null, passage: null });
function crossStart(sea, from) {
  const L = isles().filter(q => q.o.reg === sea && q.o.land !== false);
  if (!L.length) return;
  const fx = from ? from.o.x : B.x,
    fz = from ? from.o.z : B.z;
  // the nearest island you can sail straight to: not one behind a sea that's still shut (its weather
  // turns you back, and a fair wind blowing you at that wall would only confuse)
  const clear = q => {
    const n = Math.ceil(Math.hypot(q.o.x - fx, q.o.z - fz) / 100);
    for (let k = 1; k < n; k++) if (gateDepth(fx + ((q.o.x - fx) * k) / n, fz + ((q.o.z - fz) * k) / n) > -40) return false;
    return true;
  };
  const byD = L.slice().sort((a, b) => Math.hypot(a.o.x - fx, a.o.z - fz) - Math.hypot(b.o.x - fx, b.o.z - fz));
  const e = byD.find(clear);
  // no straight way: a sea still shut lies between (the Murk to the Ember Isles, across the Sleeping Sea).
  // Rather than a long sail back round, a collier in this harbour offers a passage, once, free.
  if (!e) {
    const to = L.find(q => q.o.main) || byD[0];
    const shut = SEA_ORDER.find(s => !seaOpen(s) && s !== 'mael') || '';
    LOG.passage = { from: from ? from.o.name : null, to: to.o.name, sea };
    saveLogSoon();
    setTimeout(
      () =>
        say(
          '',
          SEA_NAME[sea] +
            ' is on the far side of ' +
            (SEA_NAME[shut] || 'the weather') +
            ', and its weather won’t let you through. A collier in ' +
            (from ? from.o.name : 'the harbour') +
            ' sails for ' +
            to.o.name +
            ' tonight; her master says he’ll take you and your boat, no charge. Ask at the harbour.'
        ),
      7500
    );
    return;
  }
  const d = Math.hypot(e.o.x - fx, e.o.z - fz);
  LOG.passage = null;
  LOG.cross = { sea, name: e.o.name, x: e.o.x, z: e.o.z, t: 0 };
  saveLogSoon();
  if (typeof markSet === 'function') markSet(e.o.x, e.o.z, e.o.name + ' · ' + SEA_NAME[sea]);
  setTimeout(
    () =>
      say(
        '',
        'The nearest of ' +
          SEA_NAME[sea] +
          ' is ' +
          e.o.name +
          ', ' +
          (d > 1500 ? (d / 1000).toFixed(1) + ' km' : Math.round(d / 50) * 50 + ' m') +
          ' off. It’s on your chart. ' +
          (d > 2000 ? 'A long crossing, but the wind has gone round fair for it.' : 'The wind is fair for it.')
      ),
    7500
  );
}
// the mapmaker's page: start the crossing to the sea it opens
{
  const _sp = seaProgress;
  seaProgress = function (e) {
    const o0 = LOG.open;
    const r = _sp.apply(this, arguments);
    if (LOG.open > o0 && LOG.open <= SEA_ORDER.length && !(typeof storyMoment === 'function' && storyMoment())) crossStart(SEA_ORDER[LOG.open - 1], e);
    return r;
  };
}
// a fair wind while you cross: on the quarter for the mark, with the usual shifts and gusts on top
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    const C = LOG.cross;
    if (!C || (typeof storyMoment === 'function' && storyMoment())) return;
    const d = Math.hypot(C.x - B.x, C.z - B.z);
    if (d < 350) return; // (close in, the island's own wind)
    const to = Math.atan2(-(C.x - B.x), -(C.z - B.z)),
      sh = typeof WSH !== 'undefined' ? WSH.cur || 0 : 0;
    // the wind comes from behind, a little to one side (which side: whichever the wind was already on)
    const side = Math.sign(wrapA(WIND.wf - to)) || 1;
    WIND.wf = to + Math.PI - side * 0.75 + sh * 0.5;
    WIND.ws = clamp(WIND.ws, 0.62, 0.95);
  };
}
SEA_TICKS.push(dt => {
  const C = LOG.cross;
  if (!C) return;
  C.t += dt;
  const arrived = ISL.some(q => q.o.reg === C.sea && LOG.visited[q.o.name]);
  // gone the other way for a long while, or simply long enough: the sea's own weather again
  if (arrived || C.t > 1500) {
    LOG.cross = null;
    if (LOG.mark && LOG.mark.name && LOG.mark.name.indexOf(C.name) === 0 && typeof markClear === 'function') markClear();
    saveLogSoon();
  }
});

// after the reset at the Ember Arch you wake at Zoutmond, a long way from the Sleeping Sea: the same help
SEA_TICKS.push(() => {
  if ((LOG.story.act | 0) < 1 || LOG.crossSleep || LOG.cross) return;
  if ((typeof storyMoment === 'function' && storyMoment()) || (typeof CUT !== 'undefined' && CUT.on)) return;
  if ((typeof HBR !== 'undefined' && HBR.e) || !seaOpen('sleep')) return;
  LOG.crossSleep = 1;
  if (ISL.some(q => q.o.reg === 'sleep' && LOG.visited[q.o.name])) return; // (already been)
  crossStart('sleep', ISL.find(q => q.o.name === 'Zoutmond'));
});

// the collier's passage: a row at the harbour it sails from, once
hbAddRows(25, e => {
  const P = LOG.passage;
  if (!P || e.o.name !== P.from) return null;
  const q = ISL.find(i => i.o.name === P.to);
  if (!q) return null;
  return hbRow('&#9972;', 'A passage to ' + SEA_NAME[P.sea], 'a collier, sailing tonight · free, once', () => {
    LOG.passage = null;
    const day = LOG.packetDay,
      _c = coins;
    coins = () => {}; // (no fare)
    try {
      packetGo(e, q, 0);
    } finally {
      coins = _c;
      LOG.packetDay = day; // (and it doesn't use up the day's packet boat)
    }
  });
});
SEA_TICKS.push(() => {
  const P = LOG.passage;
  if (P && ISL.some(q => q.o.reg === P.sea && LOG.visited[q.o.name])) LOG.passage = null; // (got there another way)
});
