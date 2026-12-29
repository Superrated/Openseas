// =====================================================================
//  CARGO RUNS: harbour masters pay for fast deliveries.
//  On a harbour card with a market: "Cargo run". You load crates for another harbour and a clock
//  starts. Dock there in time: full pay, and extra for every second you have left. Late: a third.
//  Some cargo will not wait: fresh catch on ice and the doctor's medicine are worth nothing late.
//  The compass's red dot points the way while you carry it. One run at a time.
// =====================================================================
saveDefaults({ cargo: null, cargoStats: { done: 0, late: 0, best: 0 } });
const CARGO_KINDS = [
  {
    id: 'sealed cargo',
    w: 5,
    n: [2, 3],
    pay: 1.0,
    perish: false,
    say: 'Sealed crates for {to}. Nobody tells you what is in them.'
  },
  {
    id: 'fresh catch',
    w: 3,
    n: [2, 2],
    pay: 1.4,
    perish: true,
    say: 'Fresh catch on ice for {to}. Ice does not last: be quick.'
  },
  {
    id: 'medicine',
    w: 2,
    n: [1, 1],
    pay: 2.0,
    perish: true,
    say: 'The doctor on {to} needs this. Every minute counts.'
  }
];
for (const k of CARGO_KINDS) delete BASEP[k.id]; // cargo is not for sale at markets
{
  const d = document.createElement('div');
  d.id = 'cargoHud';
  document.body.append(d);
}
function cargoOffer(e) {
  const r = rng(((e.o.x * 13) ^ (e.o.z * 7) ^ Math.floor(time / 240)) >>> 0); // a new offer every few minutes
  const to = isles().filter(
    q =>
      q !== e &&
      !(e.o.big && q.o.big) &&
      q.o.land !== false &&
      (typeof seaOpen !== 'function' || seaOpen(q.o.reg)) &&
      isleLives(q) // (there is no doctor on an empty rock)
  )
    .map(q => ({ q, d: Math.hypot(q.o.x - e.o.x, q.o.z - e.o.z) }))
    .filter(q => q.d > 450 && q.d < 2000);
  // close to home first: this sea within 1.5 km, then any sea within 1.5 km, only then further
  const near = to.filter(q => q.d < 1500 && q.q.o.reg === e.o.reg),
    nearAny = to.filter(q => q.d < 1500);
  if (near.length) to.splice(0, to.length, ...near);
  else if (nearAny.length) to.splice(0, to.length, ...nearAny);
  if (!to.length) return null;
  const T = to[Math.floor(r() * to.length)];
  let x = r() * CARGO_KINDS.reduce((s, k) => s + k.w, 0),
    K = CARGO_KINDS[0];
  for (const k of CARGO_KINDS) {
    x -= k.w;
    if (x <= 0) {
      K = k;
      break;
    }
  }
  const n = K.n[0] + Math.floor(r() * (K.n[1] - K.n[0] + 1)),
    limit = Math.round(T.d / 4.0 + 45 + (K.perish ? 0 : 40)),
    pay = Math.round((T.d / 12) * K.pay * (0.7 + 0.3 * n));
  return { from: e.o.name, to: T.q.o.name, kind: K.id, n, limit, pay, perish: K.perish, line: K.say };
}
function cargoTake(o) {
  if (holdN() + o.n > HOLD_MAX) {
    say('', 'Not enough room in the hold: you need ' + o.n + ' free.');
    return false;
  }
  holdAdd(o.kind, o.n);
  LOG.cargo = Object.assign({}, o, { t0: time });
  saveLog();
  say(ISL.some(q => q.o.name === o.from) ? hmName(ISL.find(q => q.o.name === o.from)) : 'The harbourmaster', o.line.replace('{to}', o.to));
  ping(660);
  return true;
}
// what the harbour at the far end really pays (further seas pay more: play/sea-pay.js)
// what a run brings in: a far sea pays more, but not three times as much, and after a few runs in the same sea its warehouses fill up
//  (one robot ran cargo round the Frozen Reach until it had 12,000 coins and nothing left to want)
saveDefaults({ cargoIn: {} });
const cargoFull = reg => (LOG.cargoIn[reg] | 0) > 3;
const cargoK = reg => (1 + 0.4 * ((SEA_PAY[reg] || 1) - 1)) * Math.max(0.35, 1 - 0.13 * Math.max(0, (LOG.cargoIn[reg] | 0) - 3));
const cargoPays = o => { const e = ISL.find(q => q.o.name === o.to); return Math.round(o.pay * (e ? cargoK(e.o.reg) : 1)); };
function cargoLeft() {
  const C = LOG.cargo;
  return C ? C.limit - (time - C.t0) : 0;
}
function cargoDeliver(e) {
  const C = LOG.cargo;
  if (!C || C.to !== e.o.name) return false;
  const have = Math.min(C.n, LOG.hold[C.kind] || 0),
    left = cargoLeft();
  let pay = 0,
    line;
  if (have <= 0) line = 'You tie up with nothing left to deliver. The harbourmaster shrugs.';
  else if (left >= 0) {
    pay = Math.round(C.pay * (have / C.n) * (C.rule ? 1 : 1 + (0.5 * left) / C.limit)); // (early pays more; a job with a rule instead of a clock pays what it says)
    line =
      (C.rule ? 'Delivered, and paid.' : 'Delivered with ' + Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0') + ' to spare.') + (have < C.n ? ' (One crate is missing.)' : '');
    LOG.cargoStats.done++;
    LOG.cargoStats.best = Math.max(LOG.cargoStats.best, pay);
  } else if (C.perish) {
    line = 'Too late: the ' + C.kind + ' is no good any more. Nobody pays for that.';
    LOG.cargoStats.late++;
  } else {
    pay = Math.round((C.pay * (have / C.n)) / 3);
    line = 'Late. They pay a third, and make sure you hear about it.';
    LOG.cargoStats.late++;
  }
  if (have > 0) holdAdd(C.kind, -have);
  LOG.cargo = null;
  saveLog();
  // (coins() puts the sea's own pay on top of everything earned there: play/sea-pay.js. Cargo has its own)
  const c0 = LOG.coins;
  if (pay) coins(Math.max(1, Math.round((pay * cargoK(e.o.reg)) / (SEA_PAY[seaAt(B.x, B.z)] || 1))));
  if (pay) jobDone({ title: C.n + ' ' + cargoNoun(C.kind) + ' to ' + e.o.name, isl: '', say: line, plain: 1, pay: LOG.coins - c0 });
  else say(e.o.name, line);
  LOG.cargoIn[e.o.reg] = (LOG.cargoIn[e.o.reg] | 0) + 1;
  return true;
}
function cargoDrop() {
  const C = LOG.cargo;
  if (!C) return;
  const have = LOG.hold[C.kind] || 0;
  if (have) holdAdd(C.kind, -have);
  LOG.cargo = null;
  saveLog();
  say('', 'You hand the cargo over. Someone else will take it.');
}
// on the harbour card
// docking where the cargo is going delivers it (taking a cargo run is on the jobs board)
HB_ARRIVE.push(e => {
  const C = LOG.cargo;
  if (C && C.to === e.o.name) cargoDeliver(e);
});
SEA_TICKS.push(dt => {
  const C = LOG.cargo,
    el = $('cargoHud');
  if (!C) {
    el.style.opacity = 0;
    if (ENC.tgt && ENC.tgt.cargo) ENC.tgt = null;
    return;
  }
  const e = ISL.find(q => q.o.name === C.to);
  if (!e) {
    LOG.cargo = null;
    return;
  }
  if (HBR.e && HBR.e.o.name === C.from && !C.off) C.t0 = time; // (the clock starts when you cast off)
  else C.off = 1;
  const left = cargoLeft(),
    d = Math.hypot(e.o.x - B.x, e.o.z - B.z),
    mm = Math.floor(Math.abs(left) / 60),
    ss = Math.floor(Math.abs(left) % 60);
  el.innerHTML =
    '&#9744; ' +
    C.n +
    ' ' +
    C.kind +
    ' to <b>' +
    C.to +
    '</b> · ' +
    (left >= 0 ? '' : 'late ') +
    mm +
    ':' +
    String(ss).padStart(2, '0') +
    ' · ' +
    fmtM(d) +
    ' ' +
    dirWord(e.o.x, e.o.z);
  el.style.opacity = 1;
  el.classList.toggle('late', left < 0);
  el.classList.toggle('hurry', left >= 0 && left < 45);
  if (!ENC.cur && !LOG.tmap) ENC.tgt = { x: e.o.x, z: e.o.z, cargo: 1 };
});
