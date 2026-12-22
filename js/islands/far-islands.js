// ---------- procedural island generator ----------
const SHAPES = ['round', 'crescent', 'atoll', 'ridge', 'twin', 'volcano'],
  FEATS = ['none', 'lighthouse', 'village', 'windmill', 'ruin', 'hut', 'jetty', 'hut+jetty', 'stones'];
const PALS = {
  green: {
    sand: hex('#d9c79a'),
    low: hex('#72a04c'),
    mid: hex('#4f8246'),
    rock: hex('#7d756a'),
    top: hex('#928c7e'),
    tree: hex('#2d5c39'),
    tree2: hex('#3a7244')
  },
  sand: {
    sand: hex('#ecdcae'),
    low: hex('#e2cc90'),
    mid: hex('#c8b47a'),
    rock: hex('#a9916a'),
    top: hex('#dac694'),
    tree: hex('#4f8540'),
    tree2: hex('#6a9a48')
  },
  rock: {
    sand: hex('#b8ac97'),
    low: hex('#8b8575'),
    mid: hex('#706b61'),
    rock: hex('#59554f'),
    top: hex('#a8a49b'),
    tree: hex('#3c5540'),
    tree2: hex('#4a6348')
  },
  snow: {
    sand: hex('#c9c8c0'),
    low: hex('#a3b3ab'),
    mid: hex('#e0e8eb'),
    rock: hex('#6e7881'),
    top: hex('#ffffff'),
    tree: hex('#335646'),
    tree2: hex('#42695a')
  },
  dark: {
    sand: hex('#4c4842'),
    low: hex('#3b4539'),
    mid: hex('#2d362f'),
    rock: hex('#26262b'),
    top: hex('#1c1c21'),
    tree: hex('#17241b'),
    tree2: hex('#1e2e23')
  }
};
// the height of an island at a point (local coordinates, island centre = 0,0). Below 0 is seabed.
function islandFn(o) {
  const R = o.r,
    H = o.h,
    sd = o.seed | 0,
    th = rng(sd)() * TAU,
    rough = o.rough,
    cliff = o.cliff || 0,
    c = Math.cos(th),
    s = Math.sin(th);
  const base0 = (x, z) => {
    const lx = x * c + z * s,
      lz = -x * s + z * c,
      wob = 1 + 0.32 * rough * fbm((lx / R) * 1.6 + 3.1, (lz / R) * 1.6 - 1.7, sd + 5);
    const blob = (px, pz, rr) => 1 - Math.hypot(lx - px, lz - pz) / (rr * wob);
    switch (o.shape) {
      case 'crescent':
        return Math.min(blob(0, 0, R), (Math.hypot(lx - R * 0.42, lz) / (R * 0.6 * wob) - 1) * 1.6);
      case 'atoll': {
        const d = Math.hypot(lx, lz) / (R * wob);
        let b = 1 - Math.abs(d - 0.72) / 0.28;
        b -= 1.6 * smooth(0.5, 0, Math.abs(Math.atan2(lz, lx)));
        return b > 0 ? b * 0.6 : b;
      }
      case 'ridge':
        return 1 - Math.hypot(lx / (R * wob), lz / (R * 0.38 * wob));
      case 'twin':
        return Math.max(
          blob(-R * 0.42, 0, R * 0.6),
          blob(R * 0.45, R * 0.1, R * 0.5),
          0.16 - Math.abs(lz) / (R * 0.35) - Math.max(0, Math.abs(lx) - R * 0.4) / (R * 0.3)
        );
      default:
        return blob(0, 0, R);
    }
  };
  // a cove bitten out of the coast
  const dr = rng(sd + 555),
    bth = dr() * TAU,
    bay = o.bay || 0,
    bx = Math.cos(bth) * R * 0.8,
    bz = Math.sin(bth) * R * 0.8 * (o.shape === 'ridge' ? 0.45 : 1);
  const base = (x, z) => {
    let b = base0(x, z);
    if (bay > 0) b -= bay * 1.5 * smooth(R * (0.3 + 0.35 * bay), 0, Math.hypot(x - bx, z - bz));
    return b;
  };
  // extra hills
  const PK = [];
  {
    const pr = rng(sd + 777);
    for (let i = 0; i < (o.peaks | 0); i++)
      for (let t = 0; t < 24; t++) {
        const px = (pr() * 2 - 1) * R * 0.6,
          pz = (pr() * 2 - 1) * R * 0.6;
        if (base(px, pz) > 0.3) {
          PK.push([px, pz, H * (0.3 + 0.45 * pr()), R * (0.12 + 0.1 * pr())]);
          break;
        }
      }
  }
  const raw = (x, z) => {
    const b = base(x, z);
    if (b <= 0) return Math.max(-12, b * 14);
    const n = fbm((x / R) * 3.2 + 9, (z / R) * 3.2 + 4, sd + 11);
    let y =
      0.9 * smooth(0, 0.14, b) +
      H * Math.pow(Math.max(0, b - 0.06), 1.35) * (0.75 + 0.6 * rough * n) +
      rough * 0.8 * n * smooth(0.05, 0.3, b);
    for (const p of PK) {
      y += p[2] * Math.exp(-((x - p[0]) ** 2 + (z - p[1]) ** 2) / (p[3] * p[3])) * smooth(0, 0.2, b);
    }
    if (o.shape === 'volcano') {
      y =
        0.9 * smooth(0, 0.14, b) +
        H * Math.pow(Math.max(0, b - 0.05), 1.12) * (0.88 + 0.25 * rough * n) -
        H * 0.4 * smooth(0.8, 0.93, b);
    }
    if (cliff > 0) {
      const st = Math.max(2, H * 0.22),
        t = y / st,
        fl = Math.floor(t);
      y = lerp(y, (fl + smooth(0.35, 0.65, t - fl)) * st, cliff * smooth(1.2, 3, y));
    }
    return y;
  };
  // a lake held up in a hollow of the hills
  let LK = null;
  const lk = o.lake || 0;
  if (lk > 0 && o.shape !== 'atoll' && o.shape !== 'volcano') {
    const lr = rng(sd + 999);
    for (let t = 0; t < 6 && !LK; t++) {
      const la = lr() * TAU,
        ld = R * 0.32 * lr(),
        lx = Math.cos(la) * ld,
        lz = Math.sin(la) * ld,
        rl = R * (0.1 + 0.12 * lk);
      let L = 1e9;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        L = Math.min(L, raw(lx + Math.cos(a) * rl * 1.15, lz + Math.sin(a) * rl * 1.15));
      }
      L -= 0.35;
      if (L > 2.2 && raw(lx, lz) > 1.2) LK = { x: lx, z: lz, r: rl, L };
    }
  }
  const fn = LK
    ? (x, z) => {
        const y = raw(x, z),
          d = Math.hypot(x - LK.x, z - LK.z);
        if (d > LK.r * 1.15) return y;
        const k = smooth(LK.r * 1.15, LK.r * 0.6, d);
        return y * (1 - k) + (LK.L - 2.4) * k;
      }
    : raw;
  fn.lake = LK;
  return fn;
}
