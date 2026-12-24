// =====================================================================
//  THE STORY (docs/story.md): the father who has sailed this voyage a hundred times, and Pip, who is the sea.
//  This file holds the parts that run all through the voyage:
//   - the harbourmasters: one named keeper per main harbour, each with a piece of the story (data/lines.txt)
//   - the harbourmaster's book: your name already in it, in your own hand
//   - Pip's drawings: one bottle per sea, a child's map of the way to the eye (the Story tab keeps them)
//   - the teller: an old sea-tale card the first time you enter each sea
//   - Admiral Vane: once a sea, briefly (the regatta, a sail at dusk, a note, a horn in the fog ...)
//   - islanders who slip: "Same as last time?", more often the deeper you go
//   - Pip's small signs: a gust from nowhere when you've been becalmed too long
//  The guardians (the bosses of seas 2-7) are in play/guardians.js; the ending in play/ending.js.
// =====================================================================
saveDefaults({ story: { draw: {}, vane: {}, tale: {}, note: {}, act: 0, gust: 0 } });
const STORY = { inSea: 0, sea: null, bottle: null, calm: 0, gust: 0, ship: null, horn: 0 };
// the harbourmaster of each main harbour: a name and one habit
const STORY_HM = {
  king: ['Old Bertel', 'pipe'],
  witch: ['Maud', 'cat'],
  drown: ['Ottilie', 'squint'],
  murk: ['Fergus', 'stick'],
  ember: ['Yiannis', 'burnt hands'],
  sleep: ['Old Nell', 'humming'],
  frost: ['Sigrun', 'dog']
};
const storyIdx = s => Math.max(0, SEA_ORDER.indexOf(s));
const storyAfter = () => (LOG.story.act | 0) >= 1; // after the reset at the Ember Arch
{
  const _n = hmName;
  hmName = function (e) {
    const H = e && e.o && e.o.main && STORY_HM[e.o.reg];
    return H ? 'Harbourmaster ' + H[0] : _n.apply(this, arguments);
  };
}
// ---------- the book ----------
const STORY_HAND = "font-family:'Segoe Script','Bradley Hand','Comic Sans MS',cursive;color:#2b3550";
function storyBook(e) {
  const box = $('pnlB');
  box.innerHTML = '';
  box.append(hbBack(e));
  const day = (LOG.food && LOG.food.day) || 1;
  const others = ['the Gull, cod, out', 'Saint Brine, cargo, in', 'the Molly, two crew, out', 'the Heron, barley, in'];
  const n = e.o.name === 'Zoutmond' ? (storyAfter() ? 99 : 0) : 0;
  let rows = '';
  for (let i = 0; i < 4; i++)
    rows +=
      '<div class="bkRow"><i>day ' + Math.max(1, day - 3 + i) + '</i><span>' + others[(i + e.o.name.length) % 4] + '</span></div>';
  rows +=
    '<div class="bkRow me"><i>day ' +
    day +
    '</i><span style="' +
    STORY_HAND +
    '">a small boat, one aboard, out &mdash; <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></span></div>';
  const d = document.createElement('div');
  d.innerHTML =
    '<h3>The harbourmaster’s book</h3><p class="sub">' +
    e.o.name +
    ' · every boat that ties up</p><div class="book">' +
    rows +
    '</div><p class="sub" style="margin-top:10px">' +
    (e.o.name === 'Zoutmond'
      ? n
        ? 'You turn the pages back. And back. The same hand, the same line, day one, ' +
          n +
          ' times. The name is always smudged, as if someone wiped it with a wet thumb.'
        : 'Today’s date, and a line already written under it. The name is smudged. Bertel swears he didn’t do it.'
      : 'Your line is already there. Nobody here remembers writing it for you.') +
    '</p>';
  box.append(d);
  $('pnl').style.display = 'flex';
}
// (the harbourmaster's book is no longer its own row in the harbour: the ending still opens it once)
// ---------- the teller: an old sea-tale card the first time you enter a sea ----------
function storyTale(key, secs) {
  if (LOG.story.end && key !== 'wind') return; // (the teller has finished her tale)
  const t = lineFrom('tale.' + key, {}, 0);
  if (!t) return;
  evShow('tale', '<i>' + t + '</i>', secs || 7.5);
}
// ---------- Pip's drawings ----------
// a child's crayon drawings: each sea, with its guardian circled; together her map to the eye
const PIP_ART = {
  king: '<path d="M8 70 Q30 64 60 70 T112 68" stroke="#3a7bd5"/><path d="M40 60 L80 60 L74 68 L46 68 Z" stroke="#8a5a2b" fill="#c98b4a"/><path d="M60 60 L60 28 L78 56 Z" stroke="#555" fill="#fff"/><path d="M50 63 q3 -4 6 0" stroke="#e05a2b"/><circle cx="20" cy="22" r="9" stroke="#f2b01e" fill="#ffd84a"/><path d="M90 40 L100 30 L110 40 Z M92 40 L92 54 L108 54 L108 40" stroke="#b44"/>',
  witch:
    '<rect x="0" y="0" width="120" height="90" fill="#2a2f55" opacity=".35"/><path d="M8 72 Q34 66 60 72 T112 70" stroke="#3a7bd5"/><path d="M70 28 L66 64 L80 64 L76 28 Z" stroke="#777" fill="#999"/><circle cx="73" cy="24" r="5" stroke="#3bbf5a" fill="#7fe08c"/><ellipse cx="73" cy="46" rx="24" ry="30" stroke="#e03b3b"/><circle cx="22" cy="40" r="3" stroke="#7fe08c"/><circle cx="34" cy="30" r="3" stroke="#7fe08c"/><circle cx="46" cy="42" r="3" stroke="#7fe08c"/>',
  drown:
    '<path d="M6 60 Q30 54 60 60 T114 58" stroke="#3a7bd5"/><path d="M6 70 Q30 64 60 70 T114 68" stroke="#3a7bd5"/><path d="M20 58 L28 20 L36 58" stroke="#777"/><path d="M84 58 L92 16 L100 58" stroke="#777"/><path d="M48 40 q6 -10 12 0 l2 6 h-16 z" stroke="#c9962c" fill="#f0c75a"/><path d="M66 44 q6 -10 12 0 l2 6 h-16 z" stroke="#c9962c" fill="#f0c75a"/><path d="M30 26 q6 -10 12 0 l2 6 h-16 z" stroke="#c9962c" fill="#f0c75a"/><path d="M96 24 q6 -10 12 0 l2 6 h-16 z" stroke="#c9962c" fill="#f0c75a"/><ellipse cx="66" cy="34" rx="50" ry="20" stroke="#e03b3b"/>',
  murk: '<rect x="0" y="0" width="120" height="90" fill="#9aa3a8" opacity=".35"/><path d="M8 70 Q34 64 60 70 T112 68" stroke="#3a7bd5"/><path d="M30 52 L92 52 L84 66 L38 66 Z" stroke="#111" fill="#333"/><path d="M50 52 L50 18 M70 52 L70 14" stroke="#111"/><path d="M52 22 L66 24 L66 46 L52 44 Z M72 18 L86 22 L86 44 L72 42 Z" stroke="#222" fill="#555"/><circle cx="40" cy="58" r="2" fill="#e03b3b" stroke="#e03b3b"/><circle cx="48" cy="58" r="2" fill="#e03b3b" stroke="#e03b3b"/><path d="M36 54 l6 2 M52 54 l-6 2" stroke="#e03b3b"/><ellipse cx="62" cy="42" rx="40" ry="32" stroke="#e03b3b"/>',
  ember:
    '<path d="M8 74 Q34 68 60 74 T112 72" stroke="#3a7bd5"/><path d="M14 70 L44 20 L74 70" stroke="#5a3a2a" fill="#7a5a4a"/><path d="M38 22 q6 -14 4 -18 M46 20 q4 -12 10 -14 M42 26 l-8 16 M48 26 l6 18" stroke="#ff5a1f"/><path d="M80 70 L80 40 Q94 26 108 40 L108 70 L100 70 L100 46 Q94 38 88 46 L88 70 Z" stroke="#333" fill="#555"/><ellipse cx="94" cy="52" rx="20" ry="26" stroke="#e03b3b"/>',
  sleep:
    '<rect x="0" y="0" width="120" height="90" fill="#1d2a4a" opacity=".3"/><path d="M8 70 L112 70" stroke="#3a7bd5"/><path d="M30 60 L90 60 L84 68 L36 68 Z" stroke="#8a5a2b" fill="#c98b4a"/><circle cx="50" cy="54" r="5" stroke="#a0643a" fill="#f3c9a0"/><circle cx="66" cy="55" r="3.5" stroke="#a0643a" fill="#f3c9a0"/><path d="M44 58 L72 58" stroke="#3a6bd5"/><text x="74" y="30" font-size="12" fill="#ffd84a" font-family="Comic Sans MS,cursive">z z z</text><circle cx="100" cy="14" r="6" stroke="#ffd84a" fill="#fff6c0"/><ellipse cx="58" cy="58" rx="22" ry="14" stroke="#e03b3b"/>',
  frost:
    '<path d="M8 74 Q34 70 60 74 T112 72" stroke="#3a7bd5"/><circle cx="44" cy="30" r="8" stroke="#a0643a" fill="#f3c9a0"/><path d="M44 38 L44 60 M44 60 L36 74 M44 60 L52 74 M44 44 L58 52" stroke="#2b3550"/><circle cx="72" cy="40" r="6" stroke="#a0643a" fill="#f3c9a0"/><path d="M72 46 L72 62 M72 62 L66 74 M72 62 L78 74 M72 50 L58 52" stroke="#e05a8a"/><path d="M66 50 L78 50 L80 62 L64 62 Z" stroke="#e05a8a" fill="#f7b3cf"/><path d="M38 24 L50 24 L48 18 L40 18 Z" stroke="#2b3550" fill="#2b3550"/><path d="M90 20 q4 -6 8 0 q4 -6 8 0 q0 6 -8 12 q-8 -6 -8 -12" stroke="#e03b3b" fill="#f26a6a"/>'
};
const PIP_WORDS = {
  king: '“me and Papa” · a boat with a bird on it',
  witch: 'a tall lady with a green light · circled: “she is nice”',
  drown: 'four bells and wavy water · circled: “ring them ALL”',
  murk: 'a black ship with angry eyes · circled: “go round the rocks”',
  ember: 'a mountain on fire, a stone arch · circled: “our names”',
  sleep: 'Papa and me asleep on deck · circled: “dont wake up yet”',
  frost: 'the two of us, holding hands. Under it, very neatly: “for Papa, at sea”'
};
function pipArt(s, w) {
  return (
    '<svg viewBox="0 0 120 90" width="' +
    (w || 120) +
    '" style="background:#fbf6e8;border-radius:4px;box-shadow:0 1px 4px rgba(0,0,0,.25)">' +
    '<defs><filter id="crayon' +
    s +
    '"><feTurbulence baseFrequency=".9" numOctaves="1" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs>' +
    '<g fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#crayon' +
    s +
    ')">' +
    PIP_ART[s] +
    '</g></svg>'
  );
}
function bottleMake() {
  const m = propBottle(0.62);
  const glint = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.5, depthWrite: false })
  );
  glint.position.y = 0.8;
  m.add(glint);
  m.userData.glint = glint;
  m.rotation.order = 'YXZ';
  scene.add(m);
  return m;
}
function storyBottleTick(dt) {
  const s = STORY.sea;
  if (STORY.bottle) {
    const b = STORY.bottle,
      m = b.m;
    m.position.set(b.x, seaY(b.x, b.z) - 0.05, b.z);
    m.rotation.set(1.2 + 0.15 * Math.sin(time * 1.7), time * 0.3, 0.2 * Math.sin(time * 1.1));
    m.userData.glint.lookAt(camera.position);
    m.userData.glint.material.opacity = 0.25 + 0.3 * Math.max(0, Math.sin(time * 3));
    const d = Math.hypot(B.x - b.x, B.z - b.z);
    // (missed it? Then it comes to you. It was always going to)
    if (STORY.missed && STORY.missed[b.s] > 0 && d > 5 && d < 500) {
      const v = Math.min(d, B.speed + 2.5) * dt;
      b.x += ((B.x - b.x) / d) * v;
      b.z += ((B.z - b.z) / d) * v;
    }
    if (d < 7) {
      scene.remove(m);
      STORY.bottle = null;
      LOG.story.draw[b.s] = (LOG.food && LOG.food.day) || 1;
      saveLog();
      ping(740);
      setTimeout(() => ping(990), 160);
      storyPage(
        '<b>A bottle · a drawing</b>' +
          pipArt(b.s, 150) +
          '<div style="margin-top:4px">' +
          PIP_WORDS[b.s] +
          '</div><div class="sub" style="font-size:12px;opacity:.7">Kept in the logbook, Story tab · ' +
          Object.keys(LOG.story.draw).length +
          ' of 7</div>'
      );
      if (Object.keys(LOG.story.draw).length === 1)
        setTimeout(() => storyTale('drawing', 7), 7600);
    } else if (d > 900 || (b.s !== s && !b.cross)) {
      (STORY.missed = STORY.missed || {})[b.s] = (STORY.missed[b.s] || 0) + 1;
      scene.remove(m);
      STORY.bottle = null;
    }
    return;
  }
  if (!s || s === 'mael' || LOG.story.draw[s] || !seaOpen(s) || STORY.inSea < (s === 'king' ? 330 : 150)) return;
  if (typeof SPG !== 'undefined' && SPG.last !== undefined && time - SPG.last < 100) return; // (not right after another page)
  if ((typeof ENC !== 'undefined' && ENC.cur) || (typeof REG !== 'undefined' && REG.on) || storyBusy()) return;
  // drift it in ahead of the bow, a little to one side, on open water
  for (let k = 0; k < 6; k++) {
    const a = B.h + (Math.random() - 0.5) * (k < 3 ? 0.9 : 5),
      r = 55 + Math.random() * 25,
      x = B.x - Math.sin(a) * r,
      z = B.z - Math.cos(a) * r;
    if (groundH(x, z) < -2.5) {
      STORY.bottle = { s, x, z, m: bottleMake() };
      say('', onceLine('glint', ['Something glints on the water ahead. Glass.', 'Another bottle, green, right in your way. As if it had been waiting.']) || (STORY.missed && STORY.missed[s] ? again('chasing', 'The green bottle again, in your wake. It is keeping up.') : again('green', 'A bottle, ahead.')));
      return;
    }
  }
}
// something bigger is going on: guardians, the chase, the ending (they set STORY.busy)
const storyBusy = () => !!STORY.busy || (typeof DOCK !== 'undefined' && DOCK.on) || (typeof CUT !== 'undefined' && CUT.on);
// ---------- Admiral Vane, once a sea ----------
function storyFlagship() {
  const g = flagShip(); // boat/ship-build.js
  scene.add(g);
  if (typeof meshyTrack === 'function') meshyTrack('flagship', g);
  return g;
}
function storyVaneTick(dt) {
  const s = STORY.sea,
    V = LOG.story.vane;
  // the Witch Waters: her sail at dusk, watching, then the dark takes her
  if (s === 'witch' && !V.witch && !STORY.ship && DARK > 0.3 && STORY.inSea > 40 && !storyBusy()) {
    V.witch = 1;
    saveLogSoon();
    const a = B.h + Math.PI / 2;
    STORY.ship = { m: storyFlagship(), x: B.x - Math.sin(a) * 420, z: B.z - Math.cos(a) * 420, h: B.h, t: 0 };
    say(
      '',
      'A grey flagship on the horizon, sails black against the dusk, keeping pace with you. Admiral Vane. She does not hail. She only watches.'
    );
  }
  if (STORY.ship) {
    const S = STORY.ship;
    S.t += dt;
    S.h += wrapA(B.h - S.h) * Math.min(1, dt * 0.3);
    const v = S.t < 40 ? Math.max(2, B.speed || 0) : 4;
    S.x -= Math.sin(S.h) * v * dt;
    S.z -= Math.cos(S.h) * v * dt;
    const sink = Math.max(0, S.t - 40) * 0.35;
    S.m.position.set(S.x, seaY(S.x, S.z) - 0.3 - sink, S.z);
    S.m.rotation.set(0.03 * Math.sin(time), S.h, 0.06);
    if (S.t > 40 && !S.told) {
      S.told = 1;
      say('', 'You look away for a moment. When you look back, the horizon is empty.');
    }
    if (S.t > 60) {
      scene.remove(S.m);
      STORY.ship = null;
    }
  }
  // the Murk: her horn in the fog, close, then gone
  if (s === 'murk' && !V.murk && STORY.inSea > 50 && !storyBusy()) {
    STORY.horn += dt;
    if (STORY.horn > 0 && STORY.horn < 1) {
      STORY.horn = 1;
      if (typeof foghorn === 'function') foghorn(0.7, 0.35);
      say('', 'A horn in the fog. Close. Too close. A grey hull slides past, near enough to touch. On her deck, a woman in a grey coat. She looks straight at you.');
    }
    if (STORY.horn > 6 && STORY.horn < 7) {
      STORY.horn = 7;
      if (typeof foghorn === 'function') foghorn(-0.7, 0.2);
    }
    if (STORY.horn > 14) {
      V.murk = 1;
      saveLogSoon();
      say('Admiral Vane', '“Go home.” And the fog closes over her.');
    }
  }
}
// the Drowned Spires: a note under a stone at the harbour
HB_AFTER.push((e, box) => {
  if (e.o.name !== MAIN.drown) return;
  const V = LOG.story.vane;
  if (!V.drown) {
    V.drown = 1;
    saveLogSoon();
  }
  const d = document.createElement('div');
  d.className = 'hmSay story';
  d.innerHTML =
    '<b>A note, under a stone on the quay</b><span style="font-style:italic">In a sharp, neat hand: “Go home. Whatever you think is in the middle of that water, it is not for you. — V.”</span>';
  const h = box.querySelector('h3');
  (h && h.nextElementSibling ? h.nextElementSibling : h || box.firstChild).after(d);
});
// ---------- islanders who slip ----------
{
  const _g = gossipLine;
  gossipLine = function (e) {
    const i = e && e.o ? storyIdx(e.o.reg) : 0,
      p = i < 2 && !storyAfter() ? 0 : 0.04 + 0.05 * i + (storyAfter() ? 0.2 : 0); // (nobody slips in the first two seas: too soon)
    if (STORY.slipOK && Math.random() < p) {
      const t = lineFrom(i >= 4 || storyAfter() ? 'slip.deep' : 'slip.early', linesVars(e));
      if (t) return t;
    }
    return _g.apply(this, arguments);
  };
}
// (only islanders slip, not the harbourmasters)
{
  const _ol = gossipOnLand;
  gossipOnLand = function () {
    STORY.slipOK = true;
    try {
      return _ol.apply(this, arguments);
    } finally {
      STORY.slipOK = false;
    }
  };
}
// ---------- Pip's small signs: a gust from nowhere after a long calm ----------
{
  const _rw = typeof raceWind === 'function' ? raceWind : null;
  raceWind = function (dt) {
    if (_rw) _rw.apply(this, arguments);
    if (STORY.gust > 0 && !(typeof REG !== 'undefined' && REG.on)) {
      const k = Math.min(1, STORY.gust / 2, (9 - STORY.gust) / 1.5);
      WIND.ws = Math.max(WIND.ws, 0.62 * k);
      if (k > 0.2) WIND.wf = B.h + Math.PI * 0.78;
    }
  };
}
function storyGustTick(dt) {
  if (STORY.gust > 0) {
    STORY.gust -= dt;
    return;
  }
  const calm = WIND.ws < 0.22 && (B.speed || 0) < 0.7 && !storyBusy() && STORY.sea !== 'sleep';
  STORY.calm = calm ? STORY.calm + dt : Math.max(0, STORY.calm - dt * 2);
  if (STORY.calm > 45 && time - (LOG.story.gust || 0) > 0 && (STORY.lastGust || -1e9) < time - 600) {
    STORY.lastGust = time;
    STORY.calm = 0;
    STORY.gust = 9;
    say('', 'A small warm gust, from nowhere, fills the sail. As if someone blew.');
  }
}
// ---------- every frame ----------
SEA_TICKS.push(dt => {
  const s = seaAt(B.x, B.z);
  if (s !== STORY.sea) {
    STORY.sea = s;
    STORY.inSea = 0;
    STORY.horn = 0;
  }
  STORY.inSea += dt;
  // the teller: the first time in each sea (the Kingdoms start with nothing but the sea)
  // (only a sea that's open: brushing the edge of one still shut doesn't tell its tale early)
  if (s !== 'king' && !LOG.story.tale[s] && STORY.inSea > 4 && !storyBusy() && seaOpen(s)) {
    LOG.story.tale[s] = 1;
    saveLogSoon();
    storyTale(s);
  }
  if (s === 'king' && !LOG.story.tale.king && STORY.inSea > 40 && !storyBusy()) {
    LOG.story.tale.king = 1;
    saveLogSoon();
    storyTale('king');
  }
  storyBottleTick(dt);
  storyVaneTick(dt);
  storyGustTick(dt);
});
// ---------- the Story tab ----------
// what you are sailing for, as far as you know it now
function storyBound() {
  if (LOG.story.end) return 'Home, and anywhere else you like.';
  if (LOG.story.wren) return 'The eye of the Maelstrom. She is there. She was always there.';
  if (storyAfter()) return 'The middle of the Wide Water. Not for the Crown, now. For Pip.';
  if ((LOG.open || 1) >= 4) return 'The Crown, in the middle of the Wide Water. You have stopped being sure that it is the Crown you want there.';
  return 'The Crown. It lies in the middle of the Wide Water, under the turning sea, and whoever wears it has the sea at his call. Everyone wants it. You can’t remember when you started to.';
}
LOGBOOK_TABS.push({
  id: 'story',
  name: 'Story',
  draw: box => {
    const add = html => {
      const d = document.createElement('div');
      d.innerHTML = html;
      box.append(d);
    };
    const nd = Object.keys(LOG.story.draw).length;
    add('<p><b>Where you are bound</b><br><span class="sub">' + storyBound() + '</span></p>');
    add(
      '<div class="th">Pip’s drawings<span class="cn">' +
        nd +
        ' / 7</span></div><div class="pipGrid">' +
        SEA_ORDER.filter(s => s !== 'mael')
          .map(s =>
            LOG.story.draw[s]
              ? '<div>' + pipArt(s, 96) + '<span>' + SEA_NAME[s] + '</span></div>'
              : '<div class="no"><span>' + (seaOpen(s) ? 'a bottle, somewhere in ' + SEA_NAME[s] : '?') + '</span></div>'
          )
          .join('') +
        '</div>' +
        (nd ? '<p class="sub">Put side by side, they almost make a chart. A child’s chart of the way to the middle.</p>' : '')
    );
    add('<div class="th">What the harbourmasters told you</div>');
    let any = 0;
    for (const s of SEA_ORDER) {
      const L = LINES.sec['harbour.story.' + s] || [],
        n = Math.min(L.length, (LOG.hm && LOG.hm[s]) | 0);
      if (!n) continue;
      any = 1;
      add(
        '<p><b>' +
          (STORY_HM[s] ? STORY_HM[s][0] : 'Harbourmaster') +
          ', ' +
          (MAIN[s] || SEA_NAME[s]) +
          '</b><br>' +
          L.slice(0, n)
            .map(t => '<span class="sub">“' + t.replace(/^[“"]|[”"]$/g, '') + '”</span>')
            .join('<br>') +
          '</p>'
      );
    }
    if (!any) add('<p class="sub">Nothing yet. Tie up at a harbour; the harbourmasters talk.</p>');
    const V = LOG.story.vane,
      vs = [];
    if (LOG.vane && LOG.vane.met) vs.push('The regatta at Zoutmond. She looked at you a beat too long.');
    if (V.witch) vs.push('A grey sail at dusk in the Witch Waters, watching.');
    if (V.drown) vs.push('A note on the quay at Aurelis Sunk: “Go home.”');
    if (V.murk) vs.push('Her horn in the fog of the Murk. She said it to your face this time.');
    if (V.night) vs.push('A night at anchor, side by side. She left you a reefing line.');
    for (const k of ['ember', 'sleep', 'frost']) if (V[k]) vs.push(lineFrom('vane.log.' + k, {}, 0) || '');
    if (vs.length) add('<div class="th">Admiral Vane</div><p class="sub">' + vs.filter(Boolean).join('<br>') + '</p>');
  }
});
// ---------- looks ----------
{
  const st = document.createElement('style');
  st.textContent =
    "#evCard.tale{border-top-color:#8a6a3a;background:rgba(246,238,220,.96);font-size:16px;max-width:min(86vw,420px)}#evCard.tale i{display:block;line-height:1.45}" +
    '#evCard svg{display:block;margin:6px auto 0}' +
    ".book{background:#f6efdc;border:1px solid #d8c9a4;border-radius:4px;padding:8px 10px;font:15px/1.6 'IM Fell English',Georgia,serif;color:#3b2c1e}" +
    '.bkRow{display:flex;gap:12px;border-bottom:1px dotted #cdbd98}.bkRow i{opacity:.6;min-width:52px}.bkRow.me{background:rgba(255,230,160,.35)}' +
    '.pipGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px;margin:6px 0}' +
    '.pipGrid div{text-align:center;font-size:12px}.pipGrid span{display:block;opacity:.7;margin-top:2px}' +
    '.pipGrid .no{min-height:76px;border:1px dashed #c8b894;border-radius:4px;display:flex;align-items:center;justify-content:center;padding:4px}';
  document.head.append(st);
}
// ---------- new Meshy slots for the story's models ----------
if (typeof MESHY !== 'undefined')
  for (const s of [
    { id: 'flagship', label: 'Vane’s flagship', hull: true, note: 'the grey warship · about 14 m long' },
    { id: 'wren', label: 'The Wren', hull: true, note: 'the old boat in the ice, then yours · about 9 m long' },
    { id: 'galleon', label: 'The Black Galleon', hull: true, note: 'the ghost ship in the Murk · about 18 m long' },
    { id: 'witch', label: 'The Lantern Witch', note: 'veiled figure on a reed raft · about 2.6 m tall' },
    { id: 'pip', label: 'Pip', size: 1.25, note: 'a girl of eight, barefoot · 1.25 m · rigged keeps animations' }
  ])
    if (!MESHY.slots.find(q => q.id === s.id)) MESHY.slots.push(s);
