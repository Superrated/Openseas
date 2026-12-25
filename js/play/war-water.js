// =====================================================================
//  THE WAR, SEEN FROM THE WATER (the words about it are in play/world-news.js). Nobody explains it; it is simply there.
//   - from the second notice on, grey ships lie at anchor off the big harbours: one, then two, then three
//   - once, when it has really begun, the King's fleet crosses your bow in a line and takes no notice of you
//   - at the market somebody has bought what you came for: an empty stall, and a board
//   The Halcyon saved, or the end: they up anchor and are gone.
// =====================================================================
saveDefaults({ news: { fleet: 0 } });
const WWR = { g: new THREE.Group(), key: '', at: [], fl: null, w: 0 };
scene.add(WWR.g);
// how many grey ships now: 0 none
const warGrey = () => {
  const s = newsOf('war');
  if (!s || LOG.story.end || s.end === 'peace' || s.end === 'wind') return 0;
  return s.end === 'bad' ? 3 : Math.max(0, s.st | 0);
};
const greyShip = () => {
  const m = propBoat('lugger', '#4d5763', 0x98a1a9, { pen: '#33456b' });
  m.scale.setScalar(2);
  return m;
};
// where they lie: open water off the harbour, never between it and the sea you come from
function greySpots(e, n) {
  const out = [],
    j = (e.lms || []).find(q => q.id === 'jetty') || { x: 1, z: 0 },
    a0 = Math.atan2(j.x, j.z);
  for (let k = 0; k < 80 && out.length < n; k++) {
    const a = a0 + (k % 2 ? 1 : -1) * (0.75 + 0.13 * ((k % 40) >> 1)),
      r = e.o.r + 105 + (k % 3) * 34 + (k > 39 ? 90 : 0),
      x = e.o.x + Math.sin(a) * r,
      z = e.o.z + Math.cos(a) * r;
    if (groundH(x, z) > -5 || groundH(x + 16, z) > -4 || groundH(x - 16, z) > -4 || groundH(x, z + 16) > -4 || groundH(x, z - 16) > -4 || gateDepth(x, z) > -60) continue;
    if (blHit(x, z, 30) || out.some(q => Math.hypot(q.x - x, q.z - z) < 38)) continue;
    out.push({ x, z, h: a + 1.2 + 0.3 * out.length });
  }
  return out;
}
SEA_TICKS.push(dt => {
  if ((WWR.w -= dt) < 0) {
    WWR.w = 2;
    const n = warGrey(),
      e = n ? ISL.find(q => q.o.main && dist2(q.o.x, q.o.z) < q.o.r + 950) : null,
      key = e && !REG.on ? e.o.name + n : '';
    if (key !== WWR.key) {
      WWR.key = key;
      WWR.g.clear();
      WWR.at = key ? greySpots(e, n) : [];
      for (const q of WWR.at) WWR.g.add((q.m = greyShip()));
    }
  }
  for (const q of WWR.at) {
    q.m.position.set(q.x, seaY(q.x, q.z) - 0.25, q.z);
    q.m.rotation.set(0.03 * Math.sin(time * 0.9 + q.x), q.h + 0.12 * Math.sin(time * 0.05 + q.x), 0.05 * Math.sin(time * 0.7 + q.z));
    const d = dist2(q.x, q.z);
    if (d < 8.5) {
      pushBoat(((B.x - q.x) / (d || 1)) * (8.5 - d), ((B.z - q.z) / (d || 1)) * (8.5 - d));
      bump();
    }
  }
  kingFleetTick(dt);
});
// ---------- the fleet, once ----------
function kingFleetGo() {
  for (const side of [1, -1])
    for (const f of [150, 185, 125]) {
      const h = B.h + (side * Math.PI) / 2,
        cx = B.x - Math.sin(B.h) * f,
        cz = B.z - Math.cos(B.h) * f;
      let ok = true;
      for (let q = -210; q <= 300 && ok; q += 30) ok = groundH(cx - Math.sin(h) * q, cz - Math.cos(h) * q) < -5;
      if (!ok) continue;
      WWR.fl = { x: cx + Math.sin(h) * 60, z: cz + Math.cos(h) * 60, h, t: 0, L: [0, 1, 2, 3, 4].map(() => greyShip()) };
      for (const m of WWR.fl.L) scene.add(m);
      LOG.news.fleet = 1;
      saveLogSoon();
      say('', lineFrom('war.fleet') || '');
      return true;
    }
  return false;
}
function kingFleetTick(dt) {
  const F = WWR.fl;
  if (F) {
    F.t += dt;
    F.x -= Math.sin(F.h) * 5.4 * dt;
    F.z -= Math.cos(F.h) * 5.4 * dt;
    F.L.forEach((m, i) => {
      const b = i * 33,
        x = F.x + Math.sin(F.h) * b,
        z = F.z + Math.cos(F.h) * b;
      m.position.set(x, seaY(x, z) - 0.25, z);
      m.rotation.set(0.04 * Math.sin(time * 0.9 + i), F.h, 0.06 + 0.04 * Math.sin(time * 0.7 + i * 2));
      const d = dist2(x, z);
      if (d < 8.5) {
        pushBoat(((B.x - x) / (d || 1)) * (8.5 - d), ((B.z - z) / (d || 1)) * (8.5 - d));
        bump();
      }
    });
    if (F.t > 30 && !F.bell) {
      F.bell = 1;
      foghorn(0.4, 0.2);
    }
    if (dist2(F.x + Math.sin(F.h) * 66, F.z + Math.cos(F.h) * 66) > 620 || F.t > 170 || groundH(F.x - Math.sin(F.h) * 24, F.z - Math.cos(F.h) * 24) > -3) {
      for (const m of F.L) scene.remove(m);
      WWR.fl = null;
    }
    return;
  }
  if (LOG.news.fleet || warGrey() < 2 || !smallOk() || STORY.sea === 'sleep') return void (WWR.q = 0);
  if ((WWR.q = (WWR.q || 0) + dt) > 14) {
    WWR.q = 8;
    kingFleetGo();
  }
}
// ---------- the empty stall ----------
// one thing this market sells is gone, and never something that somebody has asked you for
function warGone(e, sells) {
  if (warGrey() < 2 || !newsLives(e)) return null;
  const need = JSON.stringify([LOG.q || '', LOG.cargo || '']),
    asked = new Set(NEWS.flatMap(A => (newsOf(A.id) && !newsOf(A.id).end ? A.ask.map(Q => Q.good) : [])));
  const L = sells.map(q => q[0]).filter(g => !['lamp oil', 'rope', 'timber', 'apples', 'wool'].includes(g) && !need.includes(g) && ![...asked].some(f => f(g) && sells.filter(q => f(q[0])).length < 2));
  return L.length ? L[Math.abs(e.o.seed | 0) % L.length] : null;
}
const WWR_STALL = (x, full) => {
  let s = '<g transform="translate(' + x + ' 0)"><path d="M6 24V62M82 24V62" stroke="#5a3a24" stroke-width="4"/><rect x="4" y="46" width="80" height="16" fill="' + (full ? '#99663b' : '#6b4830') + '"/>';
  if (full) for (const [q, c, r] of [[18, '#c0432f', 6], [30, '#d99a3a', 5], [44, '#74883f', 7], [58, '#efe7da', 6], [70, '#c0432f', 5]]) s += '<path d="M' + (q - r) + ' 46l' + r * 0.5 + ' -' + r * 1.4 + 'h' + r + 'l' + r * 0.5 + ' ' + r * 1.4 + 'z" fill="' + c + '"/>';
  else s += '<rect x="18" y="30" width="52" height="15" fill="#efe2c2" stroke="#3b2c1e" transform="rotate(-3 44 38)"/><text x="44" y="41" font-size="9.500" text-anchor="middle" fill="#9a2e1f" transform="rotate(-3 44 38)" style="font-family:\'IM Fell English SC\',serif">For the King</text>';
  for (let k = 0; k < 6; k++) s += '<path d="M' + (k * 14.6) + ' 10h14.600l0 13q-7.300 6 -14.600 0z" fill="' + (full ? (k % 2 ? '#efe7da' : '#c0432f') : k % 2 ? '#b9b0a0' : '#7d6a62') + '"/>';
  return s + '</g>';
};
{
  const _pl = priceList;
  priceList = function (e) {
    const L = _pl.apply(this, arguments),
      g = warGone(e, L.sells);
    if (g) {
      L.sells = L.sells.filter(q => q[0] !== g);
      L.gone = g;
    }
    return L;
  };
  const _ot = openTrade;
  openTrade = function (e) {
    const r = _ot.apply(this, arguments),
      g = priceList(e).gone,
      t = $('pnlB').querySelector('.th');
    if (!g || !t) return r;
    const n = 1 + (Math.abs(e.o.seed | 0) % 2),
      d = document.createElement('div');
    d.className = 'warStall';
    d.innerHTML = '<svg viewBox="0 0 300 66" width="100%">' + [0, 1, 2].map(i => WWR_STALL(6 + i * 100, i !== n && !(warGrey() > 2 && i === (n + 1) % 3))).join('') + '</svg><p class="sub">' + (lineFrom('war.stall', { good: g }, e.o.seed | 0) || g + ': gone to the King’s ships') + '</p>';
    t.append(d); // (inside the heading: so it goes and comes with its page)
    return r;
  };
}
{
  const st = document.createElement('style');
  st.textContent = '#pnlB .warStall{margin:8px 0 2px;letter-spacing:0;text-transform:none;font-variant:normal}#pnlB .warStall svg{display:block;max-width:360px}#pnlB .warStall .sub{margin:4px 0 0}';
  document.head.append(st);
}
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(['The King’s fleet', () => kingFleetGo() || hint('no room for a fleet here')]);
