// =====================================================================
//  THE FIRST JOB: BERTEL'S CRATE. What a new sailor does after the quay of Zoutmond (v2.311).
//  It used to be a list: dock at two islands, do two jobs, then race Vane. Now the first of each is one small story,
//  handed over in the gold frame of the first harbour card:
//    1  take a sealed crate to the three posts (1 km; on the way something in it knocks). The posts are the place
//       of the rope (play/rope.js), so the rope is found on the way
//    2  nobody is there, the lid lifts, and a sheep jumps into the sea: come alongside gently and pull her out
//       (she paddles in small circles; each time you come past too fast she is a little easier to catch)
//    3  she stands on the deck; bring her home to Lantaarnduin, 400 m off. Paid there.
//  It is an island job like any other (LOG.q, play/quests.js), under the name FJ.key instead of an island's, and it
//  counts as one job and one island for Vane. After it the old list goes on, with one of each left.
//  Around it, for a new sailor only (LOG.firstOld: a save that had docked somewhere before this existed keeps everything):
//    - at Zoutmond the Jobs row waits until the crate is delivered (two sealed crates at once was one too many)
//    - nobody gossips on the first quay: Bertel talks
//    - nothing else turns up at sea while the crate is aboard (for ten minutes at most), not the planned moments of play/opening.js either
//    - the spyglass and the camera come when the job is done, or when you found work your own way
//    - the King's toll cutter is the first thing after it: you have coins now, and she wants her cut
//  LOG.first: 0 not yet · 1 aboard · 2 done.   DEV, Your opinion, "The first job".   Test: tests/first-job.js
// =====================================================================
const FJ_WAS_OLD = LOG.first === undefined && Object.keys(LOG.visited || {}).length > 0;
saveDefaults({ first: 0, firstSpy: 0 });
if (FJ_WAS_OLD) (LOG.firstOld = 1), (LOG.firstSpy = 1);
const FJ = {
  key: 'the three posts',
  title: 'Bertel’s crate',
  pay: 110,
  ask: 'A crate for the three posts',
  how: 'Old Bertel: “The shepherd of Lantaarnduin rows out there for it. Don’t shake it.”',
  steps: ['Take the crate to the three posts', 'Come alongside gently and pull her out by the wool', 'Bring her home to Lantaarnduin'],
  mute: 0,
  ab: null
};
const fjOn = () => !!(LOG.q && LOG.q.isl === FJ.key);
const fjFresh = () => LOG.open === 1 && !LOG.vane.won && regMissions() === 0;
// may Bertel ask? (only somebody who has done no work yet, in the first sea, with his hands free)
const fjCan0 = () => LOG.first === 0 && LOG.course !== 0 && !CRS.on && fjFresh() && !LOG.q && !LOG.cargo;
const fjCan = () => fjCan0() && Object.keys(LOG.visited || {}).length > 0; // (not before the first quay: the first stretch stays as it is)
// a new sailor for whom the first job still lies ahead, or is aboard: one thing at a time
const fjNew = () => !LOG.firstOld && SET.hints !== false && (LOG.first === 1 || (LOG.first === 0 && fjFresh()));
function fjTake() {
  const L = isleOf_('Lantaarnduin'),
    P = { x: RPE.at[0], z: RPE.at[1] };
  if (!L) return;
  if (LOG.q && !fjOn()) LOG.firstKeep = LOG.q; // (DEV: the job you had comes back afterwards)
  LOG.first = 1;
  LOG.firstT = LOG.clock || 0;
  LOG.q = {
    isl: FJ.key,
    title: FJ.title,
    giver: 'Old Bertel',
    gift: '',
    reward: FJ.pay,
    i: 0,
    cov: 0,
    d0: Math.hypot(P.x - B.x, P.z - B.z),
    steps: [
      { kind: 'sea', x: P.x, z: P.z, r: 62, text: FJ.steps[0] },
      { kind: 'sea', x: P.x, z: P.z, r: 12, slow: 3.2, move: 'swim', v: 1.3, prop: 'fsheep', text: FJ.steps[1] },
      { kind: 'dock', isl: L.o.name, x: L.o.x, z: L.o.z, r: L.o.r + 45, text: FJ.steps[2] }
    ]
  };
  saveLog();
  ping(660);
}
function fjDone() {
  const q = LOG.q,
    c0 = LOG.coins;
  qpropClear();
  if (!LOG.qdone.includes(FJ.key)) LOG.qdone.push(FJ.key);
  LOG.q = LOG.firstKeep || null;
  delete LOG.firstKeep;
  LOG.first = 2;
  LOG.firstT = LOG.clock || 0;
  coins(q.reward);
  LOG.qlog[FJ.key] = { t: q.title, c: LOG.coins - c0, g: '' };
  jobDone({ title: q.title, isl: 'Lantaarnduin', who: 'The shepherd', say: 'She does that.', pay: LOG.coins - c0 });
  musicLift(1.2);
  ping(880);
  setTimeout(() => ping(1175), 180);
  saveLog();
}
// ---------- the steps ----------
{
  const _js = jobShow;
  jobShow = function () {
    if (FJ.mute) return; // (no "step 1 of 3 done" card: what happens says it)
    return _js.apply(this, arguments);
  };
  const _qd = questStepDone;
  questStepDone = function () {
    const q = LOG.q;
    if (!q || q.isl !== FJ.key) return _qd.apply(this, arguments);
    const i = q.i;
    if (i >= 2) return fjDone();
    FJ.mute = 1;
    try {
      _qd.apply(this, arguments);
    } finally {
      FJ.mute = 0;
    }
    if (i === 0) {
      // she goes over the side a little way off, across the wind, where there is water
      const s = q.steps[1];
      let best = null;
      for (const a of [1.2, -1.2, 1.9, -1.9, 0.5, -0.5, 2.6, 3.14])
        for (const d of [36, 28, 46]) {
          const x = B.x + Math.sin(WIND.wf + a) * d,
            z = B.z + Math.cos(WIND.wf + a) * d;
          if (!best && groundH(x, z) < -3 && Math.hypot(x - RPE.at[0], z - RPE.at[1]) > 24) best = { x, z };
        }
      if (best) (s.x = best.x), (s.z = best.z);
      else (s.x = B.x + 30), (s.z = B.z);
      delete s.x0;
      // (a short cut, play/first-cuts.js; without it, the line)
      if (!(typeof fcuSheep === 'function' && fcuSheep())) {
        sayNow('', 'Nobody at the posts. The lid lifts. A sheep looks at you, then at the sea, and jumps.');
        thud(0.5);
      }
    } else say('', 'Aboard. She drips, and looks at you as if you had pushed her.');
    saveLog();
  };
}
// tied up at Lantaarnduin with her aboard: that is the job done (no row to tap)
HB_ARRIVE.push(e => {
  if (fjOn() && LOG.q.i === 2 && e.o.name === LOG.q.steps[2].isl) questStepDone();
});
// ---------- the sheep: in the water, and on the deck ----------
function fjSheep(k) {
  const b = bakedMesh('wool'),
    h = bakedMesh('sheephead');
  if (!b || !h) return null;
  const g = new THREE.Group();
  h.position.set(0, 1.12, -0.52);
  g.add(b, h);
  g.scale.setScalar(k);
  return { g, h };
}
{
  const _qm = qpropMake;
  qpropMake = function (s) {
    const S = s.prop === 'fsheep' ? fjSheep(1) : null;
    if (s.prop === 'fsheep' && !S) s.prop = 'sheep'; // (without the baked models: the old head above the water)
    if (!S) return _qm.apply(this, arguments);
    qpropClear();
    const g = new THREE.Group(),
      w = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    S.g.position.y = -0.62; // (her back and her head above the water)
    w.add(S.g);
    g.add(w);
    QP.kind = s.prop;
    QP.s = s;
    QP.swim = w;
    scene.add(g);
    QP.m = g;
  };
}
function fjAboard() {
  const want = fjOn() && LOG.q.i === 2;
  if (!want && FJ.ab) {
    FJ.ab.g.parent && FJ.ab.g.parent.remove(FJ.ab.g);
    FJ.ab = null;
  }
  if (want && (!FJ.ab || FJ.ab.hull !== B.body)) {
    if (FJ.ab) FJ.ab.g.parent && FJ.ab.g.parent.remove(FJ.ab.g);
    const S = fjSheep(0.58);
    if (!S) return;
    // amidships on the port side, on whatever is under her there: where you see her from behind, and not on the empty seat
    const ray = new THREE.Raycaster(),
      inv = new THREE.Matrix4(),
      x = -0.42,
      z = 0.05;
    boat.updateMatrixWorld(true);
    inv.copy(boat.matrixWorld).invert();
    const a = new THREE.Vector3(x, 3, z).applyMatrix4(boat.matrixWorld),
      b = new THREE.Vector3(x, 0, z).applyMatrix4(boat.matrixWorld);
    ray.set(a, b.sub(a).normalize());
    const hit = B.body ? ray.intersectObject(B.body, true)[0] : null;
    S.g.position.set(x, hit ? hit.point.applyMatrix4(inv).y : 0.7, z);
    S.g.rotation.y = 2.6; // (she stands across the boat and looks back at him)
    boat.add(S.g);
    FJ.ab = Object.assign(S, { hull: B.body });
  }
  if (FJ.ab) FJ.ab.h.rotation.y = 0.45 * Math.sin(time * 0.4) + 0.12 * Math.sin(time * 1.7);
}
// ---------- while it runs ----------
SEA_TICKS.push(() => {
  fjAboard();
  document.body.classList.toggle('fjNoSpy', fjNew() && !LOG.firstSpy);
  // the spyglass and the camera: once the crate is delivered (or you found work your own way), out at sea
  if (!LOG.firstSpy && !LOG.firstOld && !fjNew() && Object.keys(LOG.visited || {}).length && !HBR.e && !DOCK.on && B.speed > 2 && !storyMoment()) {
    LOG.firstSpy = 1;
    saveLogSoon();
    setTimeout(() => {
      obPulse(['#bSpy', '#bSnap']);
      hint('new: the spyglass · tap it and look at anything far off');
    }, 2500);
  }
  if (!fjOn()) return;
  const q = LOG.q,
    s = q.steps[q.i];
  // the squall of the practice course has done its work: it goes, and does not lie across the way to the posts
  // (weather/weather.js makes no storms in the first quarter of an hour; this one was laid there by hand)
  if (!LOG.firstOld && wxEarly()) for (const c of WX.cells) if (c.t === 'squall' || c.t === 'low') c.dead = 1;
  // halfway to the posts
  if (q.i === 0 && !q.knock && Math.hypot(s.x - B.x, s.z - B.z) < 0.55 * (q.d0 || 900) && !HBR.e) {
    q.knock = 1;
    say('', 'Something in the crate knocks. Twice.');
    thud(0.3);
    setTimeout(() => thud(0.3), 380);
  }
  // past her too fast: she is a little easier to catch the next time
  if (q.i === 1 && ERR.cd > (FJ.cd || 0) + 1 && s.slow < 6) s.slow = Math.min(6, s.slow + 0.7);
  FJ.cd = ERR.cd;
});
{
  const st = document.createElement('style');
  st.textContent = 'body.fjNoSpy #bSpy,body.fjNoSpy #bSnap{display:none!important}';
  document.head.append(st);
}
// ---------- what to do next, and the first harbour card ----------
{
  const _ns = nextStep;
  nextStep = function () {
    if (fjCan()) {
      const z = isleOf_('Zoutmond');
      if (z) return nextAt(FJ.ask, FJ.how, z);
    }
    if (fjOn()) {
      const s = LOG.q.steps[LOG.q.i];
      return { t: s.text, s: '', x: s.x, z: s.z, at: '', r: s.r || 40 };
    }
    return _ns.apply(this, arguments);
  };
  const _ht = hbTidy;
  hbTidy = function (e, box, rows) {
    // (the jobs board of Zoutmond waits for the crate)
    if (e.o.name === 'Zoutmond' && fjNew())
      rows = rows.filter(({ b, order }) => {
        if (order !== 25 || !/^.{0,3}Jobs/.test(b.textContent)) return true;
        b.remove();
        return false;
      });
    return _ht.call(this, e, box, rows);
  };
  const _g = gossipOnLand;
  gossipOnLand = function (e) {
    if (e && e.o.name === 'Zoutmond' && fjCan0() && !LOG.firstOld) {
      HBR.first = !LOG.visited[e.o.name];
      LOG.visited[e.o.name] = 1;
      saveLog();
      return;
    }
    return _g.apply(this, arguments);
  };
}
hbAddRows(22, e => {
  if (e.o.name !== 'Zoutmond' || !fjCan()) return null;
  const b = hbRow('&#9873;', 'Take the crate', FJ.pay + ' coins', () => {
    fjTake();
    openHarbour(e);
  });
  b.classList.add('gold');
  return b;
});
// ---------- the sea around it ----------
// is the King's cutter due? For eight minutes after the crate: after that, or with an empty purse, the sea goes its own way again
const fjToll = () => LOG.first >= 2 && !LOG.firstOld && !LOG.deck.own.king && LOG.open === 1 && !LOG.vane.won && LOG.coins >= 40 && (LOG.clock || 0) - (LOG.firstT || 0) < 480;
// the planned moments of the first quarter of an hour (play/opening.js) wait for the crate and for the cutter
const fjWait = () => !LOG.firstOld && ((fjOn() && (LOG.clock || 0) - (LOG.firstT || 0) < 600) || fjToll());
{
  const _dh = deckHeld;
  deckHeld = function () {
    // nothing else turns up while the crate is aboard
    if (fjWait() && !fjToll()) return 'first';
    const r = _dh.apply(this, arguments);
    return r === 'quiet' && fjToll() && DIR.quiet > 35 ? '' : r; // (the cutter does not wait long)
  };
  // the toll cutter: not before the crate is delivered, and the first thing after it (fjToll, above)
  const _ok = SEV_KINDS.toll.ok;
  SEV_KINDS.toll.ok = () => _ok() && !fjNew();
  const _hd = deckHand;
  deckHand = function () {
    const H = _hd.apply(this, arguments);
    return fjToll() ? H.filter(c => c.k === 'toll') : H; // (close under the land she does not come: then nothing does, for a moment)
  };
}
// ---------- DEV: the first job, from the quay (play/dev-opinion.js) ----------
function fjDev() {
  devShut();
  $('pnl').style.display = 'none';
  HBR.e = null;
  if (fjOn()) LOG.q = LOG.firstKeep || null;
  LOG.first = 0;
  devToIsland('Zoutmond');
  setTimeout(() => {
    fjTake();
    hint('Bertel’s crate is aboard · follow the arrow to the three posts');
  }, 900);
}
