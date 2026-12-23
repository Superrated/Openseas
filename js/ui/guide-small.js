// =====================================================================
//  A SMALL GUIDE: one short line at the top, out of the way of the boat.
//  Tap it to fold it to a small tab (tap the tab to open it again). Hidden in a race, a boss or a cut scene.
// =====================================================================
{
  const st = document.createElement('style');
  st.textContent =
    'html body #obCard{top:calc(env(safe-area-inset-top,0px) + 58px);width:auto;max-width:min(300px,62vw);padding:6px 10px;font:14px/1.3 var(--fe,Georgia),serif;border-radius:8px}' +
    'html body #obCard .obSkip{display:none!important}' +
    'html body #obCard.fold{max-width:34px;padding:4px 8px;cursor:pointer}html body #obCard.fold .obT{display:none}html body #obCard.fold::after{content:"?";font:16px Georgia,serif}' +
    'body.obHide #obCard{opacity:0!important;pointer-events:none!important}';
  document.head.append(st);
}
SEA_TICKS.push(() => {
  const el = $('obCard');
  if (!el) return;
  if (!el.dataset.small) {
    el.dataset.small = 1;
    el.addEventListener('click', () => el.classList.toggle('fold'));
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
  }
  // a new step opens it again
  if (el.dataset.step !== String(LOG.ob)) {
    el.dataset.step = String(LOG.ob);
    el.classList.remove('fold');
    el._open = time;
  }
});
