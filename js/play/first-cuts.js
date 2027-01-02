// =====================================================================
//  THE FIRST CUTS (v2.314): three short pictures in the first half hour, where there were none between the quay of Zoutmond
//  and the regatta. Each is a few seconds, one or two lines, a tap goes on (ui/cutscene.js).
//    1  leaving with Bertel's crate: the boat from ahead, Zoutmond behind her, and where she is bound
//    2  the sheep's jump at the three posts: the empty posts; the sheep on deck, looking; over the side in slow motion
//    3  a sail astern: Admiral Vane coming up, seen from your own boat through a long lens (you cannot look behind you)
//  They belong to play/first-job.js and play/before-vane.js, and only run where those do.   Test: tests/first-cuts.js
// =====================================================================
const FCU = { j: null };
// is there room to sail straight on for the length of a shot?
const fcuRoom = m => {
  for (let d = 10; d <= m; d += 12) if (groundH(B.x - Math.sin(B.h) * d, B.z - Math.cos(B.h) * d) > -2) return false;
  return true;
};
// ---------- 1. leaving with the crate ----------
SEA_TICKS.push(() => {
  const q = LOG.q;
  if (!fjOn() || q.i !== 0 || q.cutL || LOG.firstOld || CUT.on || HBR.e || DOCK.on || DOCK.out || (B.speed || 0) < 2.5) return;
  const z = isleOf_('Zoutmond');
  if (!z || Math.hypot(B.x - z.o.x, B.z - z.o.z) < z.o.r + 70 || !fcuRoom(70) || storyMoment()) return;
  q.cutL = 1;
  saveLogSoon();
  cutPlay([
    { cut: 'fade', lens: [34, 28], shake: 0.12, hush: 0.4, sail: true, min: 4.2, from: cutBoat(4.5, 15, 1.7), to: cutBoat(3.2, 11, 2.0), look: cutBoat(0, 0, 1.6), lines: ['Three posts in open water, a kilometre to the south-east.'] }
  ]);
});
// ---------- 2. the sheep's jump (called by play/first-job.js when the crate reaches the posts) ----------
function fcuSheep() {
  const S = fjSheep(0.58),
    side = -(B.side || 1), // (the windward side: the sail is not in the way there, and he sits there)
    at = new THREE.Vector3(side * 0.5, 0.78, -0.25);
  if (!S) return false;
  S.g.position.copy(at);
  S.g.rotation.y = -side * 1.45; // (she stands across the boat and looks out over the windward side, a little forward: at the camera)
  S.g.visible = false;
  boat.add(S.g);
  FCU.j = { S, t: -1 };
  // the post nearest to you, and the way from it to you
  const po = RPE.L.filter(t => t.kind === 'post').sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z))[0] || { x: RPE.at[0], z: RPE.at[1] },
    pd = Math.hypot(B.x - po.x, B.z - po.z) || 1,
    pu = [(B.x - po.x) / pd, (B.z - po.z) / pd],
    P = (x, y, z) => cutOn(boat, x, y, z),
    out = () => {
      if (FCU.j) FCU.j.S.g.parent && FCU.j.S.g.parent.remove(FCU.j.S.g);
      FCU.j = null;
    };
  cutPlay(
    [
      // (one post, near: on a phone held upright the three never fit in one picture)
      { cut: 'fade', lens: [40, 34], shake: 0.12, hush: 0.5, min: 3, from: cutAt(po.x + pu[0] * 10, po.z + pu[1] * 10, 2.6), to: cutAt(po.x + pu[0] * 8, po.z + pu[1] * 8, 2.2), look: cutAt(po.x, po.z, 1.7), lines: ['Nobody at the posts.'] },
      {
        lens: [36, 30],
        shake: 0.08,
        hush: 0.7,
        min: 4.6,
        from: P(side * 4.4, 1.25, -2.7),
        to: P(side * 4.0, 1.15, -2.3),
        // (at her; and after her when she goes)
        look: () => {
          const J = FCU.j;
          if (J && J.t > 0 && J.S.g.visible) {
            const w = J.S.g.getWorldPosition(new THREE.Vector3());
            return [w.x, w.y + 0.55, w.z];
          }
          return P(side * 0.5, 1.3, -0.25)();
        },
        lines: ['The lid lifts.', ''],
        on: () => (S.g.visible = true),
        at: [[0.5, () => (FCU.j && (FCU.j.t = 0), thud(0.25))]],
        // she looks at him, then at the sea; then over the side, slowly
        tick: dt => {
          const J = FCU.j;
          if (!J) return;
          if (J.t < 0) {
            // (her head: round to him, then back to the sea and a little past it)
            S.h.rotation.y = -side * 1.0 * Math.min(1, CUT.t / 1.0) * (1 - Math.min(1, Math.max(0, CUT.t - 1.6) / 0.6) * 1.3);
            return;
          }
          if (J.sw) {
            const s1 = LOG.q && LOG.q.steps[1];
            if (s1) S.g.position.set(s1.x, seaY(s1.x, s1.z) - 0.72, s1.z);
            return;
          }
          J.t += dt / 0.95;
          const k = Math.min(1, J.t);
          S.g.position.set(at.x + side * 3.0 * k, at.y + 1.5 * Math.sin(Math.PI * Math.min(1, k * 0.9)) - 1.5 * k * k, at.z - 0.5 * k);
          S.g.rotation.z = -side * 0.5 * k;
          CUT.shots[CUT.i].slow = k < 1 ? 0.45 : 1; // (slow while she is in the air)
          if (k >= 1 && !J.wet) {
            J.wet = 1;
            const w = S.g.getWorldPosition(new THREE.Vector3());
            splash(w.x, w.z, 1.1);
            thud(0.5);
            // (from here she swims: the same sheep, as big as the one of the job, her back and her head above the water)
            boat.remove(S.g);
            scene.add(S.g);
            S.g.scale.setScalar(1);
            S.g.rotation.set(0, 0, 0);
            S.h.rotation.y = 0;
            J.sw = 1;
            // (from here she is the sheep in the water of the job, where she fell)
            const s = LOG.q && LOG.q.steps[1];
            if (s) (s.x = s.x0 = w.x), (s.z = s.z0 = w.z);
          }
        }
      },
      // and there she goes (she is in the water by now, where the job has her: play/first-job.js)
      {
        lens: [15, 11],
        shake: 0.16,
        hush: 0.4,
        min: 2.8,
        from: cutBoat(-side * 1.5, -3.2, 1.9),
        look: () => { const s = LOG.q && LOG.q.steps[1]; return s ? cutAt(s.x, s.z, 0.4) : cutBoat(0, 30, 1)(); },
        lines: ['A sheep. She swims as if she had somewhere to be.'],
        // she swims off: from where she fell to 22 m from the boat, whatever the boat does meanwhile
        tick: dt => {
          const s = LOG.q && LOG.q.steps[1],
            J = FCU.j;
          if (!s || !J) return;
          if (!J.u) {
            const dx = s.x - B.x,
              dz = s.z - B.z,
              d = Math.hypot(dx, dz) || 1;
            J.u = [dx / d, dz / d];
            J.d = Math.max(5, Math.min(12, d));
          }
          J.d = Math.min(22, J.d + 4.5 * dt);
          s.x = s.x0 = B.x + J.u[0] * J.d;
          s.z = s.z0 = B.z + J.u[1] * J.d;
          ERR.h = Math.atan2(-J.u[0], -J.u[1]);
          if (J.sw) {
            J.S.g.visible = true;
            J.S.g.position.set(s.x, seaY(s.x, s.z) - 0.72 + 0.06 * Math.sin(time * 3), s.z);
            J.S.g.rotation.y = ERR.h + 0.25 * Math.sin(time * 1.1);
          }
        }
      }
    ],
    out
  );
  return true;
}
// ---------- 3. a sail astern ----------
{
  const sp = SEV_KINDS.vanePass.spawn;
  SEV_KINDS.vanePass.spawn = function () {
    const S = sp.apply(this, arguments);
    if (S && !CUT.on && fcuRoom(60))
      setTimeout(() => {
        if (SEV.cur !== S || CUT.on) return;
        cutPlay([
          // (from just astern of your own boat, so nothing of her is in the way)
          { cut: 'none', lens: [11, 8], shake: 0.22, hush: 0.5, sail: true, min: 3.4, from: cutBoat(S.side * 1.5, -4.5, 2.2), look: () => [S.x, seaY(S.x, S.z) + 2.6, S.z], lines: ['A sail astern, coming up fast.'] }
        ]);
      }, 0);
    return S;
  };
}
// (she is not pulled out of the water in the middle of her own cut)
{
  const _eo = errandOK;
  errandOK = function (s) {
    return !(CUT.on && s && s.prop === 'fsheep') && _eo.apply(this, arguments);
  };
}
