// =====================================================================
//  THE PURSE: where your coins come from, and what they are for.
//  Every coin earned is filed under what earned it (market, jobs, finds at sea, encounters, races,
//  photos, seamanship). The logbook's first page shows it, together with your seamanship level
//  and a "saving for" line: the next useful thing to buy, with how far you are.
//  Early on (before the shipwright opens with the second sea) the path is: fish and sell at the
//  market, take jobs from the board, fit out your room in Zoutmond; then ships, sails and upgrades.
// =====================================================================
saveDefaults({ ledger: {} });
const LEDGER_CATS = [
  ['market', 'Market'],
  ['jobs', 'Jobs and goals'],
  ['sea', 'Finds at sea'],
  ['enc', 'Encounters'],
  ['race', 'Races'],
  ['photo', 'Photos'],
  ['seam', 'Seamanship'],
  ['other', 'Other']
];
function ledgerCat(why) {
  const w = (why || '').toLowerCase();
  if (!w) return 'market';
  if (/bount|cargo|goal|harbour master|harbourmaster|job|help|quest|first into|set complete|rank/.test(w)) return 'jobs';
  if (/wreck|salvage|treasure|find|pearl|barrel|bottle|jug|chest|buoy|chart|search|crate/.test(w)) return 'sea';
  if (/pirate|kraken|whirl|slingshot|escap|cargo adrift|the whole cargo/.test(w)) return 'enc';
  if (/race|cup|buoy run/.test(w)) return 'race';
  if (/photo|picture|album/.test(w)) return 'photo';
  if (/seaman|sailing/.test(w)) return 'seam';
  return 'other';
}
{
  const _c = coins;
  coins = function (n, why) {
    const r = _c.apply(this, arguments);
    try {
      if (n > 0) {
        const k = ledgerCat(why);
        LOG.ledger[k] = (LOG.ledger[k] || 0) + n;
      }
    } catch (e) {}
    return r;
  };
}
// the next useful thing to save for
function savingFor() {
  const c = [];
  if (LOG.open >= 2) {
    for (const S of SHIPS)
      if (!LOG.ship.owned.includes(S.id) && S.price > 0 && (LOG.rank || 0) >= (S.rank || 0))
        c.push([S.name, S.price, 'at a big harbour’s shipwright']);
    for (const S of SAILS)
      if (!S.earned && !LOG.ship.sails.includes(S.id) && S.price > 0)
        c.push([S.name, S.price, 'at a shipwright']);
    for (const u of UPG) {
      const l = u.have();
      if (l < u.max) c.push([u.name.replace(/ \(.*\)$/, ''), u.cost(l), 'at a shipwright']);
    }
  }
  if (typeof FURNITURE !== 'undefined')
    for (const [id, name, price] of FURNITURE)
      if (!LOG.home.have.includes(id)) c.push([name + ' for your room', price, 'from the Zoutmond market']);
  c.sort((a, b) => a[1] - b[1]);
  return c[0] || null;
}
LOGBOOK_SECTIONS.push({ tab: 'goals', draw: () => purseSection() });
function purseSection() {
  const box = $('pnlB');
  if (!box) return;
  const close = $('pnlX');
  const add = html => {
    const d = document.createElement('div');
    d.innerHTML = html;
    box.append(d);
  };
  // what your hands remember (one more with each new sea on your chart)
  const l = seamLevel();
  add(
    '<div class="th">What your hands remember</div>' +
      (l
        ? SEAM_LV.slice(0, l)
            .map(L => '<p class="sub">· ' + L[2].charAt(0).toUpperCase() + L[2].slice(1) + '.</p>')
            .join('')
        : '<p class="sub">Nothing yet. It comes back, a sea at a time.</p>')
  );
  // the purse
  const tot = LEDGER_CATS.reduce((s, [k]) => s + (LOG.ledger[k] || 0), 0);
  let h = '<div class="th">Your purse<span class="cn">' + LOG.coins + ' coins</span></div>';
  if (tot) {
    h +=
      '<div class="ledger">' +
      LEDGER_CATS.filter(([k]) => LOG.ledger[k])
        .map(
          ([k, n]) =>
            '<div class="lr"><span>' +
            n +
            '</span><i style="width:' +
            Math.max(4, Math.round((100 * LOG.ledger[k]) / tot)) +
            '%"></i><b>' +
            LOG.ledger[k] +
            '</b></div>'
        )
        .join('') +
      '</div>';
  } else
    h +=
      '<p class="sub">Nothing earned yet. Fish and sell at a market, or take a job from a harbour’s jobs board.</p>';
  const sv = savingFor();
  if (sv) {
    const k = Math.min(1, LOG.coins / sv[1]);
    h +=
      '<p class="sub" style="margin-top:8px">Saving for: <b>' +
      sv[0] +
      '</b> · ' +
      sv[1] +
      'c ' +
      sv[2] +
      '</p><div class="cbar"><i style="width:' +
      Math.round(k * 100) +
      '%"></i></div>';
  }
  if (LOG.open < 2)
    h +=
      '<p class="sub">The shipwright opens once the Witch Waters are on your chart. Until then: fish, sell, take jobs, fit out your room.</p>';
  add(h);
}
