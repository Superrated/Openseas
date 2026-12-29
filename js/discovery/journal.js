// ---------- the finds journal ----------
function openJournal() {
  const box = $('pnlB');
  box.innerHTML = '';
  let n = 0,
    tot = 0;
  const d = document.createElement('div');
  d.innerHTML = '<h3>Finds</h3>';
  box.append(d);
  for (const e of isles()) {
    if (e.o.land === false) continue;
    const F = LOG.found[e.o.name];
    tot += 1;
    if (!F) continue;
    const ids = curiosFor(e);
    if (F[0] || F[1] || F[2]) n++;
    [0, 1, 2].forEach(i => {
      if (!F[i]) return;
      const c = CURIOS[ids[i]],
        p = document.createElement('p');
      p.className = 'fnd';
      p.innerHTML =
        findPic(ids[i], 52) +
        '<span><b>' +
        c[0] +
        '</b> <span class="sub">· ' +
        e.o.name +
        '</span><br><i>' +
        c[1] +
        '</i></span>';
      box.append(p);
    });
  }
  {
    const C = (LOG.fishing && LOG.fishing.caught) || {},
      ks = Object.keys(C);
    if (ks.length) {
      const h = document.createElement('div');
      h.innerHTML = '<h3>Catch</h3>';
      box.append(h);
      for (const k of ks) {
        const p = document.createElement('p');
        p.innerHTML =
          '<b>' +
          k +
          '</b> \u00d7' +
          C[k] +
          ' <span class="sub">\u00b7 biggest ' +
          (LOG.fishing.best[k] || 0) +
          ' kg</span>';
        box.append(p);
      }
    }
  }
  const s = document.createElement('p');
  s.className = 'sub';
  s.textContent = n + ' of ' + tot + ' island finds. Islands you have heard about are marked ? on the chart.';
  d.append(s);
  $('pnl').style.display = 'flex';
}
