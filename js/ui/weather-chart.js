// ---------- the weather chart: wind arrows, systems, and a forecast you can scrub ----------
const chartEl = $('chart'),
  cc = $('cc'),
  cx2 = cc.getContext('2d'),
  cv = { cx: 0, cz: 0, s: 0.18 };
let chartOpen = false,
  cDpr = 1,
  cFc = 0;
function chartToggle() {
  chartOpen = !chartOpen;
  chartEl.classList.toggle('open', chartOpen);
  if (chartOpen) {
    cv.cx = B.x;
    cv.cz = B.z;
    cv.s = 0.4;
    $('cfc').value = 0;
    cFc = 0;
    sizeChart();
    drawChart();
  }
}
$('bChart').onclick = () => {
  WC.show();
};
$('w_close').onclick = () => WC.hide();
$('w_wx').onclick = () => {
  WC.hide();
  chartToggle();
};
$('cX').onclick = chartToggle;
$('cWorld').onclick = () => {
  chartToggle();
  WC.show();
};
$('cBoat').onclick = () => {
  cv.cx = B.x;
  cv.cz = B.z;
  drawChart();
};
$('cfc').oninput = e => {
  cFc = +e.target.value;
  drawChart();
};
function sizeChart() {
  cDpr = Math.min(devicePixelRatio || 1, 2);
  const r = cc.getBoundingClientRect();
  if (r.width < 2) return;
  cc.width = Math.round(r.width * cDpr);
  cc.height = Math.round(r.height * cDpr);
}
addEventListener('resize', () => {
  if (chartOpen) {
    sizeChart();
    drawChart();
  }
});
function drawChart() {
  if (!chartOpen || cc.width < 4) return;
  const c = cx2,
    W = cc.width,
    H = cc.height,
    k = cv.s * cDpr,
    INK = '#3a2f24',
    P = (x, z) => [(x - cv.cx) * k + W / 2, (z - cv.cz) * k + H / 2];
  c.fillStyle = '#efe2c2';
  c.fillRect(0, 0, W, H);
  const x0 = cv.cx - W / 2 / k,
    x1 = cv.cx + W / 2 / k,
    z0 = cv.cz - H / 2 / k,
    z1 = cv.cz + H / 2 / k,
    step = cv.s < 0.1 ? 1000 : cv.s < 0.3 ? 500 : 100;
  c.strokeStyle = 'rgba(58,47,36,.12)';
  c.lineWidth = 1;
  for (let x = Math.ceil(x0 / step) * step; x < x1; x += step) {
    const sx = P(x, 0)[0];
    c.beginPath();
    c.moveTo(sx, 0);
    c.lineTo(sx, H);
    c.stroke();
  }
  for (let z = Math.ceil(z0 / step) * step; z < z1; z += step) {
    const sy = P(0, z)[1];
    c.beginPath();
    c.moveTo(0, sy);
    c.lineTo(W, sy);
    c.stroke();
  }
  drawFog(c, P, k, W, H);
  // weather systems, where they will be at the chosen time
  c.font = `bold ${15 * cDpr}px \'IM Fell English\',Georgia,serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const cl of WX.cells) {
    const X = cl.x + cl.vx * cFc,
      Z = cl.z + cl.vz * cFc,
      [sx, sy] = P(X, Z),
      R = cl.r * k,
      rg = rng(cl.id * 977);
    c.globalAlpha = 0.35 + 0.65 * cl.k;
    if (cFc === 0) {
      const [ex, ey] = P(cl.x + cl.vx * 600, cl.z + cl.vz * 600);
      c.strokeStyle = 'rgba(58,47,36,.45)';
      c.setLineDash([3 * cDpr, 5 * cDpr]);
      c.lineWidth = 1.2 * cDpr;
      c.beginPath();
      c.moveTo(sx, sy);
      c.lineTo(ex, ey);
      c.stroke();
      c.setLineDash([]);
    }
    if (cl.t === 'low' || cl.t === 'squall') {
      c.fillStyle = cl.t === 'low' ? 'rgba(70,84,110,.16)' : 'rgba(60,60,90,.3)';
      c.beginPath();
      c.arc(sx, sy, R, 0, TAU);
      c.fill();
      c.strokeStyle = 'rgba(50,62,92,.75)';
      c.lineWidth = 1.3 * cDpr;
      if (cl.t === 'low')
        for (const f of [0.3, 0.55, 0.8, 1.05]) {
          c.beginPath();
          c.arc(sx, sy, R * f, 0, TAU);
          c.stroke();
        }
      else {
        c.beginPath();
        for (let a = 0; a <= 24; a++) {
          const an = (a / 24) * TAU,
            rr = R * (1 + 0.08 * Math.sin(an * 8));
          c[a ? 'lineTo' : 'moveTo'](sx + Math.cos(an) * rr, sy + Math.sin(an) * rr);
        }
        c.stroke();
      }
      c.beginPath();
      for (let q = 0; q < (cl.t === 'low' ? 70 : 40); q++) {
        const a = rg() * TAU,
          rr = Math.sqrt(rg()) * R * 0.9,
          px = sx + Math.cos(a) * rr,
          py = sy + Math.sin(a) * rr;
        c.moveTo(px, py);
        c.lineTo(px - 4 * cDpr, py + 8 * cDpr);
      }
      c.stroke();
      c.fillStyle = '#2f3c5c';
      c.fillText(cl.t === 'low' ? 'L' : 'squall', sx, sy);
      if (cl.t === 'low' && D.wx.wild > 0.3) {
        const [qx, qz] = spoutPos(cl, cFc),
          [ux, uy] = P(qx, qz);
        c.strokeStyle = '#b5412f';
        c.lineWidth = 1.6 * cDpr;
        c.beginPath();
        for (let a2 = 0; a2 < 14; a2 += 0.4) {
          const rr = a2 * 0.75 * cDpr;
          c[a2 ? 'lineTo' : 'moveTo'](ux + Math.cos(a2) * rr, uy + Math.sin(a2) * rr);
        }
        c.stroke();
      }
    } else if (cl.t === 'high') {
      c.strokeStyle = 'rgba(176,96,48,.7)';
      c.lineWidth = 1.3 * cDpr;
      for (const f of [0.5, 1]) {
        c.beginPath();
        c.arc(sx, sy, R * f, 0, TAU);
        c.stroke();
      }
      c.fillStyle = '#a8562a';
      c.fillText('H', sx, sy);
    } else {
      c.strokeStyle = 'rgba(58,47,36,.5)';
      c.lineWidth = 1.2 * cDpr;
      c.setLineDash([8 * cDpr, 6 * cDpr]);
      for (let yy = -0.8; yy <= 0.8; yy += 0.2) {
        const hw = Math.sqrt(1 - yy * yy) * R;
        c.beginPath();
        c.moveTo(sx - hw, sy + yy * R);
        c.lineTo(sx + hw, sy + yy * R);
        c.stroke();
      }
      c.setLineDash([]);
      c.fillStyle = INK;
      c.fillText('fog', sx, sy);
    }
    c.globalAlpha = 1;
  }
  // islands, rocks, buoys
  c.imageSmoothingEnabled = false;
  c.font = `${12 * cDpr}px \'IM Fell English\',Georgia,serif`;
  const partNames = [];
  for (const e of ISL) {
    const o = e.o,
      [sx, sy] = P(o.x, o.z),
      sz = o.r * 1.35 * k;
    if (!LOG.seen[o.name]) continue;
    if (!LOG.visited[o.name] && !FOGS.has(Math.floor(o.x / FOGC) + ',' + Math.floor(o.z / FOGC))) {
      c.strokeStyle = 'rgba(58,47,36,.6)';
      c.setLineDash([4 * cDpr, 4 * cDpr]);
      c.beginPath();
      c.arc(sx, sy, o.r * k, 0, TAU);
      c.stroke();
      c.setLineDash([]);
    } else if (o.big) {
      // (parts of one island: a hair larger, so that no line of paper shows between them; their names on the land)
      c.drawImage(islThumb(e), sx - sz - 1.5, sy - sz - 1.5, sz * 2 + 3, sz * 2 + 3);
      chartIslandMark(c, e, sx, sy, k);
      partNames.push([o.place, sx, sy]);
      continue;
    } else c.drawImage(islThumb(e), sx - sz, sy - sz, sz * 2, sz * 2);
    c.fillStyle = INK;
    c.fillText(o.name || '', sx, sy + (o.form && e.lab && e.lab.form ? Math.max(...e.lab.form.coast.map(p => p[1])) + 8 : o.r) * k + 11 * cDpr);
    chartIslandMark(c, e, sx, sy, k);
  }
  for (const [t, x, y] of partNames) {
    c.lineWidth = 3 * cDpr;
    c.strokeStyle = 'rgba(238,225,192,.8)';
    c.strokeText(t, x, y);
    c.fillStyle = INK;
    c.fillText(t, x, y);
  }
  for (const e of ROCKS) {
    if (!FOGS.has(Math.floor(e.o.x / FOGC) + ',' + Math.floor(e.o.z / FOGC))) continue;
    const [sx, sy] = P(e.o.x, e.o.z);
    c.fillStyle = INK;
    c.beginPath();
    c.arc(sx, sy, 2.2 * cDpr, 0, TAU);
    c.fill();
  }
  for (const e of BUOYS) {
    const [sx, sy] = P(e.o.x, e.o.z);
    c.fillStyle = '#b5412f';
    c.beginPath();
    c.arc(sx, sy, (RUN.to === e ? 5 : 3.2) * cDpr, 0, TAU);
    c.fill();
    if (RUN.to === e) {
      c.strokeStyle = '#b5412f';
      c.lineWidth = 1.2 * cDpr;
      c.beginPath();
      c.arc(sx, sy, 9 * cDpr, 0, TAU);
      c.stroke();
    }
  }
  if (RACE.g.visible) RACE.gates.forEach((g, k) => {
    const [ax, ay] = P(g.x - g.px * g.W, g.z - g.pz * g.W),
      [bx, by] = P(g.x + g.px * g.W, g.z + g.pz * g.W),
      on = k === RACE.i && RACE.state !== 'done';
    c.strokeStyle = on ? '#e8792b' : 'rgba(58,47,36,.6)';
    c.lineWidth = (on ? 3.5 : 2) * cDpr;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(bx, by);
    c.stroke();
    c.fillStyle = c.strokeStyle;
    const [mx, my] = P(g.x, g.z);
    c.fillText(k === 0 ? 'start' : '' + k, mx, my - 9 * cDpr);
    if (k > 0) {
      const p0 = RACE.gates[k - 1],
        [qx, qy] = P(p0.x, p0.z);
      c.strokeStyle = 'rgba(232,121,43,.35)';
      c.lineWidth = 1.2 * cDpr;
      c.setLineDash([4 * cDpr, 5 * cDpr]);
      c.beginPath();
      c.moveTo(qx, qy);
      c.lineTo(mx, my);
      c.stroke();
      c.setLineDash([]);
    }
  });
  RACE.rivals.forEach(r => {
    const [sx, sy] = P(r.x, r.z);
    c.save();
    c.translate(sx, sy);
    c.rotate(-r.h);
    c.fillStyle = '#24415a';
    c.beginPath();
    c.moveTo(0, -8 * cDpr);
    c.lineTo(4.5 * cDpr, 6 * cDpr);
    c.lineTo(-4.5 * cDpr, 6 * cDpr);
    c.fill();
    c.restore();
  });
  // wind arrows: they point the way the wind blows; longer and redder means stronger
  const gs = 46 * cDpr,
    o = {};
  for (let py = gs * 0.6; py < H; py += gs)
    for (let px = gs * 0.6; px < W; px += gs) {
      const wx = (px - W / 2) / k + cv.cx,
        wz = (py - H / 2) / k + cv.cz;
      if (groundH(wx, wz) > 0) continue;
      windAt(wx, wz, o, cFc);
      const L = Math.min(1.7, o.ws) * gs * 0.42,
        a = Math.atan2(o.wz, o.wx);
      c.save();
      c.translate(px, py);
      c.rotate(a);
      c.strokeStyle = c.fillStyle =
        o.ws > 1.05 ? '#b5412f' : o.ws < 0.25 ? 'rgba(58,47,36,.35)' : 'rgba(58,47,36,.8)';
      c.lineWidth = (o.ws > 1.05 ? 1.8 : 1.2) * cDpr;
      c.beginPath();
      c.moveTo(-L, 0);
      c.lineTo(L, 0);
      c.stroke();
      c.beginPath();
      c.moveTo(L + 4 * cDpr, 0);
      c.lineTo(L - 4 * cDpr, -3.5 * cDpr);
      c.lineTo(L - 4 * cDpr, 3.5 * cDpr);
      c.fill();
      c.restore();
    }
  if (LOG.mark) {
    const [mx, my] = P(LOG.mark.x, LOG.mark.z),
      [bx, by] = P(B.x, B.z);
    c.strokeStyle = '#b5412f';
    c.lineWidth = 2 * cDpr;
    c.setLineDash([6 * cDpr, 5 * cDpr]);
    c.beginPath();
    c.moveTo(bx, by);
    c.lineTo(mx, my);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#b5412f';
    c.beginPath();
    c.arc(mx, my, 7 * cDpr, 0, TAU);
    c.fill();
  }
  // the boat (with a ring, so you find it at a glance)
  {
    const [sx, sy] = P(B.x, B.z);
    c.strokeStyle = 'rgba(181,65,47,.6)';
    c.lineWidth = 2.5 * cDpr;
    c.beginPath();
    c.arc(sx, sy, 20 * cDpr, 0, TAU);
    c.stroke();
  }
  {
    const [sx, sy] = P(B.x, B.z);
    c.save();
    c.translate(sx, sy);
    c.rotate(-B.h);
    c.fillStyle = '#b5412f';
    c.strokeStyle = '#fff';
    c.lineWidth = 1.5 * cDpr;
    c.beginPath();
    c.moveTo(0, -11 * cDpr);
    c.lineTo(6 * cDpr, 8 * cDpr);
    c.lineTo(-6 * cDpr, 8 * cDpr);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  // scale bar
  {
    const m = step,
      L = m * k;
    c.strokeStyle = INK;
    c.lineWidth = 2 * cDpr;
    c.beginPath();
    c.moveTo(14 * cDpr, H - 16 * cDpr);
    c.lineTo(14 * cDpr + L, H - 16 * cDpr);
    c.stroke();
    c.fillStyle = INK;
    c.textAlign = 'left';
    c.fillText(m + ' m', 14 * cDpr, H - 28 * cDpr);
    c.textAlign = 'center';
  }
  $('cfl').textContent = cFc === 0 ? 'now' : 'in ' + (cFc / 60).toFixed(cFc % 60 ? 1 : 0) + ' min';
  const L0 = WX.loc;
  $('cstat').textContent =
    todName() +
    '  ·  wind here: ' +
    BFT(L0.ws) +
    (L0.lee > 0.3 ? ' (in the lee)' : '') +
    (L0.rain > 0.3 ? ', rain' : '') +
    (L0.fog > 0.3 ? ', fog' : '') +
    '. Slide to see what is coming.';
}
{
  const pp = new Map();
  let dragD = 0,
    pin = 0;
  cc.addEventListener('pointerdown', e => {
    cc.setPointerCapture(e.pointerId);
    pp.set(e.pointerId, [e.clientX, e.clientY]);
    if (pp.size === 2) {
      const [a, b] = [...pp.values()];
      pin = Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
  });
  cc.addEventListener('pointermove', e => {
    if (!pp.has(e.pointerId)) return;
    const old = pp.get(e.pointerId);
    pp.set(e.pointerId, [e.clientX, e.clientY]);
    if (pp.size === 2) {
      const [a, b] = [...pp.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pin > 0) cv.s = clamp((cv.s * d) / pin, 0.03, 1.5);
      pin = d;
    } else {
      cv.cx -= (e.clientX - old[0]) / cv.s;
      cv.cz -= (e.clientY - old[1]) / cv.s;
    }
    drawChart();
  });
  const up = e => {
    pp.delete(e.pointerId);
    pin = 0;
  };
  cc.addEventListener('pointerup', up);
  cc.addEventListener('pointercancel', up);
  cc.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      cv.s = clamp(cv.s * (e.deltaY < 0 ? 1.15 : 0.87), 0.03, 1.5);
      drawChart();
    },
    { passive: false }
  );
}
