// =====================================================================
//  A SMALL GUIDE: one short line at the top, out of the way of the boat.
//  Tap it away; it comes back after a while if the thing isn't done. Hidden in a race, a boss or a cut scene.
// =====================================================================
{
  const st = document.createElement('style');
  st.textContent =
    'html body #obCard{top:calc(env(safe-area-inset-top,0px) + 64px);width:auto;left:86px!important;right:12px!important;margin:0 auto!important;width:fit-content!important;max-width:300px;box-sizing:border-box;padding:6px 10px;font:14px/1.3 var(--fe,Georgia),serif;border-radius:8px}' +
    'html body #obCard .obSkip{display:none!important}' +
    'html body #obCard.fold{opacity:0!important;pointer-events:none}' +
    'body.obHide #obCard{opacity:0!important;pointer-events:none!important}';
  document.head.append(st);
}
SEA_TICKS.push(() => {
  const el = $('obCard');
  if (!el) return;
  if (!el.dataset.small) {
    el.dataset.small = 1;
    el.addEventListener('click', () => {
      el.classList.add('fold');
      el._open = undefined;
      el._fold = time;
    });
  }
  const busy =
    (typeof REG !== 'undefined' && REG.on) ||
    (typeof GD !== 'undefined' && !!GD.on) ||
    (typeof CUT !== 'undefined' && CUT.on) ||
    (typeof EVUI !== 'undefined' && EVUI.t > 0);
  document.body.classList.toggle('obHide', !!busy);
  // read it, and it folds itself away; tap the tab to see it again
  if (el._open !== undefined && time - el._open > 14) {
    el._open = undefined;
    el.classList.add('fold');
    el._fold = time;
  }
  // (and says it again after a while, if it still isn't done and nobody else is talking)
  if (el.classList.contains('fold') && time - (el._fold || time) > 45 && !SLOT.on && !HBR.e) {
    el._fold = undefined;
    el._open = time;
    el.classList.remove('fold');
  }
  // (a title in front goes above the words, as on every other slip)
  const ob = el.querySelector('.obT');
  if (ob && ob._t !== ob.innerHTML.length) {
    ob._t = ob.innerHTML.length;
    ob.classList.toggle('ttl', /^\s*<b>/.test(ob.innerHTML));
  }
  // a new step opens it again
  if (el.dataset.step !== String(LOG.ob)) {
    el.dataset.step = String(LOG.ob);
    el.classList.remove('fold');
    el._open = time;
  }
});
