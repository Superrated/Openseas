// ---------- the chart fills in where you have been ----------
const FOGC = 100,
  FOGS = new Set(LOG.fogc);
function fogReveal(x, z, r) {
  const n = Math.ceil(r / FOGC);
  const i0 = Math.floor(x / FOGC),
    j0 = Math.floor(z / FOGC);
  let add = false;
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const cx = (i0 + i + 0.5) * FOGC,
        cz = (j0 + j + 0.5) * FOGC;
      if (Math.hypot(cx - x, cz - z) > r) continue;
      const key = i0 + i + ',' + (j0 + j);
      if (!FOGS.has(key)) {
        FOGS.add(key);
        add = true;
        if (FOGM.ready) fogPunch(key);
      }
    }
  if (add) {
    LOG.fogc = [...FOGS];
  }
  for (const e of ISL) {
    if (!LOG.seen[e.o.name] && Math.hypot(e.o.x - x, e.o.z - z) < r + e.o.r * 0.5) {
      LOG.seen[e.o.name] = 1;
      add = true;
      musicLift(0.7);
    }
  }
  if (add) saveLogSoon();
}
let _slT = 0;
function saveLogSoon() {
  _slT = 2;
}
function fogTick(dt) {
  fogReveal(B.x, B.z, 430);
  if (_slT > 0) {
    _slT -= dt;
    if (_slT <= 0) saveLog();
  }
}
// the fog is kept as a small picture of the whole sea (20 m a pixel): explored places are punched out of it as you sail,
// so drawing the chart costs the same however much you have explored
const FOGM = { x0: -8600, z0: -10800, mpp: 20, w: 860, h: 640, cv: null, ready: false };
function fogMaskInit() {
  const m = (FOGM.cv = document.createElement('canvas'));
  m.width = FOGM.w;
  m.height = FOGM.h;
  const x = m.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, m.width, m.height);
  for (const key of FOGS) fogPunch(key);
  FOGM.ready = true;
}
function fogPunch(key) {
  const x = FOGM.cv.getContext('2d'),
    [i, j] = key.split(',').map(Number),
    px = ((i + 0.5) * FOGC - FOGM.x0) / FOGM.mpp,
    pz = ((j + 0.5) * FOGC - FOGM.z0) / FOGM.mpp,
    rr = (FOGC * 1.45) / FOGM.mpp;
  x.globalCompositeOperation = 'destination-out';
  const g = x.createRadialGradient(px, pz, rr * 0.45, px, pz, rr);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(px - rr, pz - rr, rr * 2, rr * 2);
  x.globalCompositeOperation = 'source-over';
}
function drawFog(c, P, k, W, H) {
  if (!FOGM.ready) fogMaskInit();
  const m = drawFog.cv || (drawFog.cv = document.createElement('canvas'));
  if (m.width !== W || m.height !== H) {
    m.width = W;
    m.height = H;
  }
  const x = m.getContext('2d');
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = '#d6c49c';
  x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(120,96,60,.18)';
  x.lineWidth = 1;
  x.beginPath();
  for (let q = -H; q < W; q += 7 * cDpr) {
    x.moveTo(q, 0);
    x.lineTo(q + H, H);
  }
  x.stroke();
  const [sx, sy] = P(FOGM.x0, FOGM.z0);
  x.globalCompositeOperation = 'destination-in';
  x.imageSmoothingEnabled = true;
  x.drawImage(FOGM.cv, sx, sy, FOGM.w * FOGM.mpp * k, FOGM.h * FOGM.mpp * k);
  x.globalCompositeOperation = 'source-over';
  c.drawImage(m, 0, 0);
}
function chartIslandMark(c, e, sx, sy, k) {
  const o = e.o,
    F = LOG.found[o.name] || [0, 0, 0, 0],
    n = F[0] + F[1] + F[2];
  c.font = `${10 * cDpr}px \'IM Fell English\',Georgia,serif`;
  c.fillStyle = '#6a4a2a';
  let t = n ? n + '/3 found' : '';
  if (F[3]) t += (t ? ' · ' : '') + 'chest';
  if (LOG.qdone && LOG.qdone.includes(o.name)) t += (t ? ' · ' : '') + '✓';
  if (t) c.fillText(t, sx, sy + o.r * k + 23 * cDpr);
  if (o.main) {
    c.fillStyle = '#b5412f';
    c.font = `bold ${14 * cDpr}px \'IM Fell English\',Georgia,serif`;
    c.fillText('\u2605', sx - o.r * k * 0.8, sy - o.r * k * 0.8);
  }
  if (LOG.rumor[o.name] && !LOG.visited[o.name]) {
    c.fillStyle = '#b5412f';
    c.font = `bold ${16 * cDpr}px \'IM Fell English\',Georgia,serif`;
    c.fillText('?', sx + o.r * k * 0.8, sy - o.r * k * 0.8);
  }
  c.font = `${12 * cDpr}px \'IM Fell English\',Georgia,serif`;
}
