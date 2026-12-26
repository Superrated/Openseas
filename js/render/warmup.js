// ---------- no hitch the first time something shows up ----------
// A phone has to build a shader the first time a new kind of material is drawn, and that can freeze a frame
// for a tenth of a second. So shortly after the game starts, everything already made but still hidden (the
// pools of splashes, the trading cog, warnings, veils ...) is shown to the GPU once, out of sight, and the
// shaders are built in the background. Things that are made later (an island) compile before they appear.
const WARM = { done: 0 };
// three's own compileAsync trips over a material that is thrown away while it compiles (an island swapped out,
// a pool rebuilt): this one compiles the same way, but skips anything no longer there
function compileSafe(obj, cam, target) {
  let mats;
  try {
    mats = renderer.compile(obj, cam, target || null);
  } catch (e) {
    return Promise.resolve();
  }
  if (!mats || !mats.size) return Promise.resolve();
  return new Promise(ok => {
    let n = 0;
    const check = () => {
      for (const m of [...mats]) {
        const P = renderer.properties.get(m),
          prog = P && P.currentProgram;
        if (!prog || !prog.isReady || prog.isReady()) mats.delete(m);
      }
      if (!mats.size || ++n > 300) return ok();
      setTimeout(check, 16);
    };
    setTimeout(check, 16);
  });
}
function shaderWarm() {
  if (!renderer.compileAsync) return;
  // things that are only built the first time they're needed: build them now, hidden
  try {
    if (typeof COG !== 'undefined' && !COG.g && typeof mkRival === 'function') {
      const r = mkRival(0x6a3a24, 0xe9dcc0, 'cog');
      COG.g = r.g;
      COG.rig = r.rig;
      COG.g.scale.setScalar(1.9);
      COG.g.visible = false;
    }
  } catch (e) {
    console.warn('warm: cog', e);
  }
  try {
    if (typeof krakenArm === 'function' && !KRA.length && !BAKE.off) krakenArmOff(krakenArm(0, -9999, 0));
  } catch (e) {
    console.warn('warm: arm', e);
  }
  const hidden = [];
  scene.traverse(o => {
    if (!o.visible) {
      hidden.push(o);
      o.visible = true;
    }
  });
  const t0 = performance.now();
  try {
    compileSafe(scene, camera);
  } catch (e) {
    console.warn('warm', e);
  }
  for (const o of hidden) o.visible = false;
  WARM.ms = Math.round(performance.now() - t0);
  WARM.done++;
}
// once the first islands are in; again whenever you tie up (a moment nobody notices), if anything new was made since
SEA_TICKS.push(dt => {
  WARM.t = (WARM.t || 0) + dt;
  if (WARM.done === 0 && WARM.t > 2) shaderWarm();
});
HB_ARRIVE.push(() => {
  if (WARM.done && renderer.info.programs.length !== WARM.np) setTimeout(shaderWarm, 300);
  WARM.np = renderer.info.programs.length;
});
