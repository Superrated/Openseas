// =====================================================================
//  FRESH KIT: the little textures the water, the wake and the spray are drawn with. Made once, at load.
//   FOAM_TEX   a tiling web of foam cells.  r = distance to the nearest cell edge, g = the same, finer, b = soft blotches
//   WAVE_TEX   wind chop that tiles (x along the crests, y down the wind). r, g = slope, b = height, a = torn foam
//   PUFF_TEX   a lumpy white puff of spray, pale blue on its shaded side
//   DROP_TEX   a round drop (points are square unless they get a picture)
//  Reading a texture costs a phone far less than working the same pattern out for every pixel.
// =====================================================================
const FOAM_TEX = (() => {
  const S = 256,
    data = new Uint8Array(S * S * 4);
  let sd = 77;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // cells on a jittered grid that wraps round, so the picture tiles
  const edge = n => {
    const px = [],
      out = new Float32Array(S * S);
    for (let i = 0; i < n * n; i++) px.push([rnd() * 0.86 + 0.07, rnd() * 0.86 + 0.07]);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const u = (x / S) * n,
          v = (y / S) * n,
          iu = Math.floor(u),
          iv = Math.floor(v);
        let a = 9,
          b = 9;
        for (let j = -1; j <= 1; j++)
          for (let i = -1; i <= 1; i++) {
            const c = px[((iv + j + n) % n) * n + ((iu + i + n) % n)],
              d = Math.hypot(iu + i + c[0] - u, iv + j + c[1] - v);
            if (d < a) {
              b = a;
              a = d;
            } else if (d < b) b = d;
          }
        out[y * S + x] = b - a;
      }
    return out;
  };
  const soft = n => {
    const g = [];
    for (let i = 0; i < n * n; i++) g.push(rnd());
    const s = t => t * t * (3 - 2 * t);
    return (x, y) => {
      const u = (x / S) * n,
        v = (y / S) * n,
        i = Math.floor(u),
        j = Math.floor(v),
        fu = s(u - i),
        fv = s(v - j),
        q = (a, b) => g[((j + b) % n) * n + ((i + a) % n)];
      return (q(0, 0) * (1 - fu) + q(1, 0) * fu) * (1 - fv) + (q(0, 1) * (1 - fu) + q(1, 1) * fu) * fv;
    };
  };
  const A = edge(7),
    F = edge(17),
    s1 = soft(5),
    s2 = soft(12);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      data[i * 4] = Math.min(255, A[i] * 255);
      data[i * 4 + 1] = Math.min(255, F[i] * 255);
      data[i * 4 + 2] = (0.65 * s1(x, y) + 0.35 * s2(x, y)) * 255;
      data[i * 4 + 3] = 255;
    }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
})();
const WAVE_TEX = (() => {
  const S = 256,
    H = new Float32Array(S * S),
    F = FOAM_TEX.image.data,
    data = new Uint8Array(S * S * 4);
  let sd = 4211;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // short-crested waves: mostly down the wind, a few askew; whole numbers of waves, so it tiles
  const W = [];
  for (const [ky, n] of [[2, 3], [3, 4], [5, 4], [8, 4], [13, 3]])
    for (let i = 0; i < n; i++) W.push([Math.round((rnd() * 2 - 1) * ky * 0.75), ky + Math.round(rnd() * 2 - 1) * (ky > 3 ? 1 : 0), rnd() * 6.2832, 1 / Math.pow(ky, 0.95)]);
  const sn = new Float32Array(S);
  for (let i = 0; i < S; i++) sn[i] = Math.sin((i / S) * 6.283185);
  let lo = 1e9,
    hi = -1e9;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let h = 0;
      for (const w of W) {
        const s = 0.5 + 0.5 * sn[(((w[0] * x + w[1] * y + (w[2] / 6.2832) * S) | 0) + S * 64) % S];
        h += w[3] * s * s; // (squared: narrow tops, wide hollows)
      }
      H[y * S + x] = h;
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
    }
  for (let i = 0; i < S * S; i++) H[i] = (H[i] - lo) / (hi - lo);
  const c = v => Math.max(0, Math.min(255, Math.round(v)));
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x,
        gx = H[y * S + ((x + 1) % S)] - H[y * S + ((x + S - 1) % S)],
        gy = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x];
      data[i * 4] = c(128 + gx * 1400);
      data[i * 4 + 1] = c(128 + gy * 1400);
      data[i * 4 + 2] = c(H[i] * 255);
      data[i * 4 + 3] = c(0.5 * F[i * 4 + 2] + 0.35 * (255 - F[i * 4]) + 0.25 * (255 - F[i * 4 + 1]) - 10);
    }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapNearestFilter; // (half the reading of the smoothest kind; on moving water nobody sees it)
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
})();
const PUFF_TEX = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const x = c.getContext('2d');
  // (a crown of water, cut in facets: tongues of every length leaping up and out, a shaded side, and drops that got away. It was a ball of cotton)
  const R = [15, 40, 22, 45, 26, 43, 19, 39, 21, 30, 17, 24, 15, 22, 16, 27];
  for (const [dx, dy, k, col] of [[3, 4, 1, '#b4d8e2'], [0, 0, 0.94, '#ffffff'], [2, 5, 0.52, '#d5eaf0']]) {
    x.fillStyle = col;
    x.beginPath();
    R.forEach((r, i) => {
      const a = Math.PI + 0.15 + (i / R.length) * 6.283;
      x[i ? 'lineTo' : 'moveTo'](48 + dx + Math.cos(a) * r * k, 56 + dy + Math.sin(a) * r * k * (Math.sin(a) > 0 ? 0.7 : 1.05));
    });
    x.closePath();
    x.fill();
  }
  x.fillStyle = '#ffffff';
  for (const [px, py, r] of [[12, 30, 4], [84, 26, 3.5], [70, 8, 3], [26, 9, 3.5], [90, 48, 2.5], [6, 52, 2.5]]) x.fillRect(px - r, py - r, r * 2, r * 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const DROP_TEX = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(16, 16, 0, 16, 16, 15);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.62, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();

// a beam of light runs out: bright at the lamp, nothing at the far end (dark vertices, the material adds light)
function beamFade(g, len) {
  const P = g.attributes.position,
    C = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const k = Math.pow(Math.max(0, 1 - P.getX(i) / len), 1.4);
    C.fill(k, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  return g;
}

// flakes and drops: one that drifts right past the lens stays a flake, it doesn't become a ball
function dotCap(m, k) {
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize=min(gl_PointSize,scale*' + (k || 0.011).toFixed(4) + ');\n  #include <logdepthbuf_vertex>');
  };
  m.customProgramCacheKey = () => 'dot' + (k || 0.011);
  return m;
}
