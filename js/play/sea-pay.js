// =====================================================================
//  FURTHER OUT, BETTER PAID: rewards earned in a later sea are worth more (the seas are further apart and
//  harder there, and refits and repairs cost the same everywhere). Cargo runs, bounties, salvage, events,
//  finds: all of it. Not market buying and selling (or trading between seas would print money), and not
//  rank rewards. Kingdoms ×1 … Frozen Reach ×3.
// =====================================================================
const SEA_PAY = { king: 1, witch: 1.6, drown: 1.9, murk: 2.2, ember: 2.4, sleep: 2.7, frost: 3, mael: 3.3 };
{
  const _c = coins;
  coins = function (n, why) {
    if (
      typeof n === 'number' &&
      n > 0 &&
      why &&
      !/ now$|refund|sold|market|dice|wager/i.test(why) &&
      typeof seaAt === 'function'
    ) {
      const k = SEA_PAY[seaAt(B.x, B.z)] || 1;
      if (k !== 1) n = Math.round(n * k);
    }
    return _c.call(this, n, why);
  };
}
