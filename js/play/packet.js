// =====================================================================
//  THE PACKET BOAT: limited fast travel between the seas
//   At each sea's main harbour (once a second sea is open): a passage to the main harbour of any other sea
//   you've opened and been to. 40 coins for every sea in between, and the packet sails once a day.
//   You arrive tied up at the other harbour, your boat towed behind. A few hours go by.
// =====================================================================
saveDefaults({ packetDay: -1 });
const packetDay = () => (LOG.food && LOG.food.day) | 0;
function packetTo(e) {
  return ISL.filter(
    q => q.o.main && q !== e && q.o.reg !== e.o.reg && seaOpen(q.o.reg) && LOG.visited[q.o.name]
  );
}
const packetCost = (a, b) =>
  b.o.name === 'Zoutmond' && blStep() >= 4 ? 0 : // (the old light: she runs you home for nothing)
  40 * Math.max(1, Math.abs(SEA_ORDER.indexOf(a.o.reg) - SEA_ORDER.indexOf(b.o.reg)));
hbAddRows(26, e => {
  if (!e.o.main || LOG.open < 2) return null;
  const L = packetTo(e),
    sailed = LOG.packetDay === packetDay();
  return hbRow(
    '&#9972;',
    'The packet boat',
    sailed
      ? 'she has sailed today · back tomorrow'
      : L.length
        ? 'a passage to ' + L.length + ' other sea' + (L.length > 1 ? 's' : '') + ' · once a day'
        : 'to the other seas’ main harbours, once you have been there',
    () => packetPanel(e),
    sailed || !L.length
  );
});
function packetPanel(e) {
  const box = $('pnlB');
  box.innerHTML = '';
  box.append(hbBack(e));
  const h = document.createElement('div');
  h.innerHTML =
    '<h3>The packet boat</h3><p class="sub">She carries the mail and a few passengers, with your boat in tow. One passage a day. Purse ' +
    LOG.coins +
    'c.</p>';
  box.append(h);
  const list = document.createElement('div');
  list.className = 'hbList';
  for (const q of packetTo(e)) {
    const c = packetCost(e, q);
    list.append(
      hbRow('&#10148;', q.o.name + ' · ' + c + 'c', SEA_NAME[q.o.reg], () => packetGo(e, q, c), LOG.coins < c)
    );
  }
  box.append(list);
}
function packetGo(e, q, c) {
  if (c) coins(-c, 'the packet boat');
  LOG.packetDay = packetDay();
  saveLog();
  // fade out, move, a few hours pass, fade in tied up at the other harbour
  let f = $('packetFade');
  if (!f) {
    f = document.createElement('div');
    f.id = 'packetFade';
    f.style.cssText =
      "position:fixed;inset:0;z-index:70;background:#0e1a24;opacity:0;transition:opacity .7s;pointer-events:none;display:flex;align-items:center;justify-content:center;color:#efe6d0;font:20px 'IM Fell English',Georgia,serif;text-align:center;padding:30px";
    document.body.append(f);
  }
  f.textContent = 'The packet boat carries you to ' + q.o.name + '…';
  f.style.pointerEvents = 'auto';
  f.style.opacity = 1;
  setTimeout(() => {
    $('pnl').style.display = 'none';
    HBR.e = null;
    // just off its shore, on the side with the deepest water
    let best = null;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      for (let d = q.o.r + 20; d < q.o.r + 200; d += 10) {
        const x = q.o.x + Math.cos(a) * d,
          z = q.o.z + Math.sin(a) * d;
        if (groundH(x, z) < -4) {
          if (!best || d < best.d) best = { x, z, d, a };
          break;
        }
      }
    }
    if (best) {
      B.x = best.x;
      B.z = best.z;
      B.h = Math.atan2(-(q.o.x - B.x), -(q.o.z - B.z));
    }
    B.speed = 0;
    if (typeof WX !== 'undefined' && WX.tod !== undefined) WX.tod = (WX.tod + 0.15) % 1;
    if (typeof ENC !== 'undefined' && ENC.cur) encEnd(null);
    if (typeof SEV !== 'undefined' && SEV.cur) sevClear();
    setTimeout(() => {
      openHarbour(q);
      f.style.opacity = 0;
      f.style.pointerEvents = 'none';
      say('', 'You step off the packet at ' + q.o.name + '. Your boat is tied up alongside, none the worse.');
    }, 900);
  }, 1200);
}
