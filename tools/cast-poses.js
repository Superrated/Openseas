// a few ready poses for the captain in tools/cast-viewer.html (the game has its own: js/boat/captain.js)
function chibiPose(H, name, t) {
  const S = Math.sin,
    A = H.arms,
    E = H.elbows,
    L = H.legs,
    K = H.knees,
    each = (l, f) => l.forEach((b, i) => f(b, i, i ? 1 : -1)),
    br = S(t * 1.9);
  for (const b of [H.body, H.hips, H.torso, H.neck, H.head, ...A, ...E, ...H.hands, ...L, ...K]) b.rotation.set(0, 0, 0);
  H.body.position.set(0, 0, 0);
  H.hips.position.y = H.hipY || 0.3;
  H.torso.scale.set(1 + 0.012 * br, 1, 1 + 0.018 * br);
  H.smile.visible = false;
  let frown = 0.12;
  each(A, (b, i, k) => b.rotation.set(0.12, 0, k * (0.2 + 0.02 * br)));
  each(E, (b, i, k) => b.rotation.set(0.35, 0, 0));
  H.head.rotation.y = 0.18 * S(t * 0.6);
  if (name === 'walk') {
    const w = t * 6.5;
    each(L, (b, i, k) => (b.rotation.x = 0.62 * k * S(w)));
    each(K, (b, i, k) => (b.rotation.x = -0.75 * Math.max(0, S(w * 1 + (i ? -1.2 : -1.2 + Math.PI)))));
    each(A, (b, i, k) => b.rotation.set(-0.6 * k * S(w), 0, k * 0.3));
    each(E, b => (b.rotation.x = 0.7));
    H.body.position.y = 0.022 * Math.abs(S(w));
    H.body.rotation.z = 0.07 * S(w);
    H.torso.rotation.x = -0.08;
    H.head.rotation.set(0.05, 0, -0.05 * S(w));
  } else if (name === 'wave') {
    A[1].rotation.set(0.35, 0, (H.burly ? 1.7 : H.mouth ? 1.42 : 1.75) + 0.08 * S(t * 7));
    E[1].rotation.set(0, 0, (H.mouth ? 0.7 : 0.95) + 0.4 * S(t * 7));
    H.head.rotation.z = -0.08;
    H.smile.visible = true;
    frown = -0.1;
  } else if (name === 'tough') {
    // fists on his hips, weight back, a slow look round
    each(A, (b, i, k) => b.rotation.set(-0.12, 0, k * (0.95 + 0.02 * br)));
    each(E, (b, i, k) => b.rotation.set(0.25, 0, -k * 1.75));
    H.torso.rotation.x = 0.08;
    H.head.rotation.x = -0.06;
    frown = 0.3;
  } else if (name === 'haul') {
    const h = t * 2.6,
      p = 0.5 + 0.5 * S(h);
    each(A, (b, i, k) => b.rotation.set(1.55 - 0.5 * (i ? p : 1 - p), 0, -k * 0.16));
    each(E, (b, i) => (b.rotation.x = 0.15 + 1.15 * (i ? p : 1 - p)));
    H.torso.rotation.set(0.24 + 0.1 * S(h * 2), 0.28 * S(h), 0);
    H.hips.position.y = (H.hipY || 0.3) - 0.03;
    each(L, (b, i) => (b.rotation.x = i ? 0.5 : -0.3));
    each(K, (b, i) => (b.rotation.x = i ? -0.55 : -0.25));
    H.head.rotation.set(-0.1, -0.2 * S(h), 0);
    frown = 0.4;
  } else if (name === 'cheer') {
    const j = Math.abs(S(t * 5));
    H.body.position.y = 0.09 * j;
    each(A, (b, i, k) => b.rotation.set(0.1, 0, k * (1.95 + 0.15 * S(t * 10))));
    each(E, (b, i, k) => b.rotation.set(0, 0, k * 0.75));
    each(L, (b, i, k) => (b.rotation.z = k * 0.12 * j));
    H.head.rotation.set(0.18, 0, 0);
    H.smile.visible = true;
    frown = -0.15;
  } else if (name === 'sit') {
    H.hips.position.y = 0;
    each(L, (b, i, k) => b.rotation.set(1.45, 0, k * 0.1));
    each(K, b => (b.rotation.x = -1.5));
    A[1].rotation.set(-0.7, 0, 0.35 + 0.08 * S(t * 0.9));
    E[1].rotation.x = 0.25;
    A[0].rotation.set(0.45, 0, -0.1);
    E[0].rotation.x = 0.5;
  }
  each(H.brows, (b, i, k) => {
    b.rotation.z = k * (H.mouth ? frown * 0.6 : frown);
    b.position.y = b.userData.y0 - 0.014 * Math.max(0, frown) + 0.05 * Math.max(0, -frown);
  });
  const bl = t % 3.7;
  each(H.lids, l => {
    l.scale.y = bl < 0.14 ? 1 : l.userData.shut ? 0.05 : 0.22;
    if (l.userData.shut) l.visible = bl < 0.14; // (the second sailor's lids are only there while they are shut)
  });
  if (H.mouth) H.mouth.visible = !H.smile.visible;
  each(H.scarf, (b, i) => b.rotation.set(0.1 + 0.12 * S(t * 3 - i * 0.7), 0, 0.12 * S(t * 2.3 - i * 0.6)));
}
