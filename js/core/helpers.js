// ---------- small helpers ----------
const TAU = Math.PI * 2,
  MOBILE = matchMedia('(pointer:coarse)').matches;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const $ = id => document.getElementById(id);
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(ix, iz, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, z, seed) {
  const ix = Math.floor(x),
    iz = Math.floor(z),
    fx = x - ix,
    fz = z - iz,
    u = fx * fx * (3 - 2 * fx),
    v = fz * fz * (3 - 2 * fz);
  return (
    lerp(
      lerp(hash2(ix, iz, seed), hash2(ix + 1, iz, seed), u),
      lerp(hash2(ix, iz + 1, seed), hash2(ix + 1, iz + 1, seed), u),
      v
    ) *
      2 -
    1
  );
}
function fbm(x, z, seed) {
  return (
    vnoise(x, z, seed) * 0.55 +
    vnoise(x * 2.1, z * 2.1, seed + 17) * 0.28 +
    vnoise(x * 4.3, z * 4.3, seed + 31) * 0.17
  );
}
