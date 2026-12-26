// =====================================================================
//  THE LONG RUN: the Frozen Reach is a long, narrow strip of sea, and crossing it is meant to be wild
//   - the wind out there blows harder (a third more), away from the islands
//   - WILLIWAWS: every half minute or so a violent gust comes down off the ice. A few seconds' warning
//     (dark, racing water), then nearly double the wind: reef or ease, or over she goes
//   - drifting ICEBERGS, from floes to big bergs, to steer round (ice sheathing softens the knocks)
//   - the NORTHERN LIGHTS at night
//   - THE LONG RUN challenge: from one end island to the other in one go. Your best time is kept.
// =====================================================================
saveDefaults({ frostRun: { best: 0, runs: 0 } });
const FR = { k: 1, gust: 0, gT: 30, warn: 0, bergs: [], run: null, ends: null };
const inFrost = () => typeof seaAt === 'function' && seaAt(B.x, B.z) === 'frost';
// the wind: harder in open water out here, and the williwaws on top
{
  const _sq = squallK;
  squallK = function () {
    return _sq.apply(this, arguments) * FR.k;
  };
}
// ---------- the ends of the Reach ----------
function frEnds() {
  if (FR.ends) return FR.ends;
  const L = ISL.filter(e => e.o.reg === 'frost' && e.o.land !== false);
  if (L.length < 2) return null;
  L.sort((a, b) => a.o.x - b.o.x);
  return (FR.ends = [L[0], L[L.length - 1]]);
}
// ---------- icebergs ----------
function bergMake() {
  const g = new THREE.Group(),
    k = ['peaks', 'table', 'blue', 'peaks'][(Math.random() * 4) | 0],
    nw = bakedCrowd('berg ' + ['tooth', 'ruin', 'saddle', 'half a'][(Math.random() * 4) | 0]);
  if (nw) {
    // (one of a crowd, brought back to one metre)
    const top = new THREE.Group(),
      b = bakedGeo(nw._name).boundingBox || (bakedGeo(nw._name).computeBoundingBox(), bakedGeo(nw._name).boundingBox),
      w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
    nw.scale.setScalar(1.15 / w);
    nw.position.set((-(b.max.x + b.min.x) / 2) * (1.15 / w), 0, (-(b.max.z + b.min.z) / 2) * (1.15 / w));
    top.add(nw);
    g.add(top);
    g.userData.top = top;
    scene.add(g);
    return g;
  }
  const top = FROSTY.sea(k, 1 + ((Math.random() * 1000) | 0)).mesh; // (the ice of islands/frost-isles.js, brought back to one metre)
  {
    const q = top.geometry;
    q.computeBoundingBox();
    const b = q.boundingBox,
      w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
    q.translate(-(b.max.x + b.min.x) / 2, 0, -(b.max.z + b.min.z) / 2);
    q.scale(1.1 / w, (k === 'peaks' ? 1.5 : 1.1) / w, 1.1 / w);
    q.computeVertexNormals();
    q.computeBoundingBox();
    q.computeBoundingSphere();
  }
  g.add(top);
  g.userData.top = top;
  scene.add(g);
  return g;
}
function bergPlace(b, ahead) {
  const a = B.h + Math.PI + (Math.random() - 0.5) * (ahead ? 1.3 : TAU),
    d = ahead ? 250 + Math.random() * 500 : 120 + Math.random() * 600;
  b.x = B.x + Math.sin(a) * d;
  b.z = B.z + Math.cos(a) * d;
  b.r = Math.random() < 0.25 ? 9 + Math.random() * 7 : 2.5 + Math.random() * 4; // mostly floes, now and then a big berg
  b.ok =
    seaAt(b.x, b.z) === 'frost' &&
    groundH(b.x, b.z) < -10 &&
    !ISL.some(e => Math.hypot(e.o.x - b.x, e.o.z - b.z) < e.o.r + 60);
  b.m.visible = b.ok;
  b.m.scale.set(b.r, b.r * (0.5 + Math.random() * 0.5), b.r * (0.7 + Math.random() * 0.4));
  b.m.userData.top.rotation.set(Math.random() * 0.2, Math.random() * TAU, Math.random() * 0.2);
  b.hitT = 0;
}
// ---------- the northern lights ----------
const AURORA = (() => {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uA: { value: 0 } },
    vertexShader:
      'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:
      'uniform float uT,uA; varying vec2 vU; void main(){ float w=sin(vU.x*18.0+uT*0.4)*0.5+sin(vU.x*7.0-uT*0.25)*0.5; float band=smoothstep(0.0,0.35,vU.y)*smoothstep(1.0,0.45,vU.y+w*0.12); float cur=0.6+0.4*sin(vU.x*40.0+uT*1.3+w*3.0); vec3 c=mix(vec3(0.2,1.0,0.55),vec3(0.55,0.35,1.0),vU.y); gl_FragColor=vec4(c*band*cur*uA,1.0); }'
  });
  const g = new THREE.Mesh(new THREE.CylinderGeometry(1800, 1800, 420, 48, 1, true, 0, Math.PI), mat);
  g.visible = false;
  g.renderOrder = -1;
  scene.add(g);
  return { g, mat };
})();
// ---------- every frame ----------
SEA_TICKS.push(dt => {
  const fr = inFrost();
  // wind: a third more in open water, away from the islands (where the ice and the hills break it)
  const open = fr && !ISL.some(e => Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r + 280);
  let want = open ? 1.35 : 1;
  // williwaws: a warning, then the gust
  if (open && !(typeof HBR !== 'undefined' && HBR.e)) {
    FR.gT -= dt;
    if (FR.gT < 0 && FR.warn <= 0 && FR.gust <= 0) {
      FR.warn = 3;
      FR.gT = 24 + Math.random() * 30;
      if (!LOG.frostRun.toldGust) {
        LOG.frostRun.toldGust = 1;
        hint('a williwaw · a sudden gust off the ice · less sail, now');
      }
    }
  }
  if (FR.warn > 0) {
    FR.warn -= dt;
    if (!(typeof SEV !== 'undefined' && SEV.cur))
      seaPill(
        '&#10052; <b>Williwaw!</b> · a gust off the ice in ' + Math.ceil(FR.warn) + ' · less sail'
      );
    SHAKE = Math.max(SHAKE, 0.05);
    if (FR.warn <= 0) {
      FR.gust = 4;
      thunder(0.35, 0.3);
      if (typeof sxWash === 'function' && SX.C) sxWash(0.3, 0, true);
    }
  }
  if (FR.gust > 0) {
    FR.gust -= dt;
    want *= 1.75;
    SHAKE = Math.max(SHAKE, 0.25);
  }
  FR.k += (want - FR.k) * Math.min(1, dt * (FR.gust > 0 ? 2.5 : 0.6));
  // icebergs: a dozen about you while you're out on the Reach
  if (fr) {
    while (FR.bergs.length < 14) {
      const b = { m: bergMake() };
      bergPlace(b, false);
      FR.bergs.push(b);
    }
  }
  for (const b of FR.bergs) {
    if (!fr) {
      b.m.visible = false;
      continue;
    }
    const d = Math.hypot(b.x - B.x, b.z - B.z);
    if (d > 900 || !b.ok) bergPlace(b, true);
    if (!b.ok) continue;
    // drifting slowly downwind
    b.x += WX.loc.wx * 0.15 * dt;
    b.z += WX.loc.wz * 0.15 * dt;
    b.m.position.set(b.x, seaY(b.x, b.z) - b.r * 0.15, b.z);
    b.m.rotation.y += dt * 0.02;
    b.hitT -= dt;
    // solid: she bounces off, and it costs some hull (ice sheathing takes most of it)
    const R = b.r * 1.05 + 2.2;
    if (d < R && CAP.t <= 0) {
      const ux = (B.x - b.x) / (d || 1),
        uz = (B.z - b.z) / (d || 1);
      B.x = b.x + ux * R;
      B.z = b.z + uz * R;
      if (b.hitT <= 0 && B.speed > 1.5) {
        b.hitT = 3;
        hullWear(b.r > 8 ? 6 : 2.5, 'ice');
        B.speed *= 0.4;
        thud(0.7);
        SHAKE = Math.max(SHAKE, 0.5);
        if (navigator.vibrate)
          try {
            navigator.vibrate(80);
          } catch (e) {}
      }
    }
  }
  // the northern lights: in the Reach, at night
  const night = fr ? Math.max(0, (DARK - 0.35) / 0.4) : 0;
  AURORA.g.visible = night > 0.02;
  if (AURORA.g.visible) {
    AURORA.mat.uniforms.uT.value = time;
    AURORA.mat.uniforms.uA.value = Math.min(1, night) * 0.55;
    AURORA.g.position.set(camera.position.x, 520, camera.position.z);
    AURORA.g.rotation.y = 0.4;
  }
  frRunTick(dt, fr);
});
// ---------- the Long Run ----------
function frRunTick(dt, fr) {
  const E = frEnds();
  if (!E) return;
  const near = E.map(e => Math.hypot(e.o.x - B.x, e.o.z - B.z) - e.o.r);
  // leaving one end, out into the Reach: the run starts
  if (!FR.run && fr) {
    for (let i = 0; i < 2; i++)
      if (near[i] > 250 && near[i] < 420 && FR.lastAt === i) {
        FR.run = { from: i, t: 0 };
        if (typeof evShow === 'function')
          evShow(
            'find',
            '<b>The Long Run</b>' +
              fmtM(Math.hypot(E[1].o.x - E[0].o.x, E[1].o.z - E[0].o.z)) +
              ' of wild water to ' +
              E[1 - i].o.name +
              '. Ride the wind, dodge the ice, watch for the williwaws.' +
              (LOG.frostRun.best ? '<br><i>Your best: ' + frFmt(LOG.frostRun.best) + '</i>' : ''),
            7
          );
        if (typeof musicCue === 'function') musicCue('danger');
      }
    for (let i = 0; i < 2; i++) if (near[i] < 120) FR.lastAt = i;
  }
  if (FR.run) {
    FR.run.t += dt;
    const to = 1 - FR.run.from;
    if (!(typeof SEV !== 'undefined' && SEV.cur) && !(typeof ENC !== 'undefined' && ENC.cur) && FR.warn <= 0)
      seaPill(
        '&#10052; <b>The Long Run</b> · ' +
          frFmt(FR.run.t) +
          ' · ' +
          fmtM(Math.max(0, near[to])) +
          ' to ' +
          E[to].o.name
      );
    // there: the reward, and the record
    if (near[to] < 200) {
      const t = FR.run.t,
        rec = !LOG.frostRun.best || t < LOG.frostRun.best;
      FR.run = null;
      FR.lastAt = to;
      LOG.frostRun.runs++;
      if (rec) LOG.frostRun.best = t;
      coins(rec ? 80 : 50, 'the Long Run');
      saveLog();
      if (typeof evShow === 'function')
        evShow(
          'win',
          '<b>The Long Run · done</b>' +
            frFmt(t) +
            (rec ? ' · <b>a new best!</b>' : ' · your best ' + frFmt(LOG.frostRun.best)),
          7
        );
      if (typeof musicCue === 'function') musicCue('win');
    }
    // turned back, or left the Reach: the run is off
    if (!fr || near[FR.run ? FR.run.from : 0] < 150) FR.run = null;
  }
}
const frFmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
// the logbook: your best Long Run
if (typeof LOGBOOK_SECTIONS !== 'undefined')
  LOGBOOK_SECTIONS.push({
    tab: 'goals',
    draw: () => {
      if (!LOG.frostRun.runs) return;
      const d = document.createElement('div');
      d.className = 'sub';
      d.style.margin = '8px 0';
      d.innerHTML =
        '&#10052; <b>The Long Run</b> · best ' +
        frFmt(LOG.frostRun.best) +
        ' · ' +
        LOG.frostRun.runs +
        ' run' +
        (LOG.frostRun.runs > 1 ? 's' : '');
      $('pnlB').append(d);
    }
  });
