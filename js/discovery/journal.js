// ---------- the finds journal ----------
function openJournal() {
  const box = $('pnlB');
  box.innerHTML = '';
  let n = 0,
    tot = 0;
  const d = document.createElement('div');
  d.innerHTML = '<h3>Finds</h3>';
  box.append(d);
  for (const e of ISL) {
    if (e.o.land === false) continue;
    const F = LOG.found[e.o.name];
    tot += 3;
    if (!F) continue;
    const ids = curiosFor(e);
    [0, 1, 2, 3].forEach(i => {
      if (!F[i]) return;
      if (i < 3) n++;
      const c = CURIOS[ids[i]],
        p = document.createElement('p');
      p.innerHTML =
        '<b>' +
        c[0] +
        '</b> <span class="sub">· ' +
        e.o.name +
        (i === 3 ? ', the sandbar' : '') +
        '</span><br><i>' +
        c[1] +
        '</i>';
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
  if (LOG.food) {
    const p = document.createElement('p');
    p.className = 'sub';
    p.textContent =
      'Day ' +
      LOG.food.day +
      (LOG.food.hungry
        ? ' \u00b7 hungry for ' + LOG.food.hungry + ' day' + (LOG.food.hungry > 1 ? 's' : '')
        : '');
    box.append(p);
  }
  const s = document.createElement('p');
  s.className = 'sub';
  s.textContent = n + ' of ' + tot + ' island finds. Islands you have heard about are marked ? on the chart.';
  d.append(s);
  $('pnl').style.display = 'flex';
}
