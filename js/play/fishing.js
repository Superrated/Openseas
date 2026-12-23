// =====================================================================
//  FISHING AND FOOD
//  Tap the rod to put a line out (only while going slowly). After a while the float bobs under:
//  tap "Strike!" in time and the fish goes in your hold. Fish are trade goods like any other,
//  and you eat one food a day (a fish if you have one). Run out and you go hungry: you sail slower.
//
//  To add more later:
//   - a new fish:      FISH.add({id:'sunfish', seas:['ember'], w:2, price:22, when:'day'})
//   - a new food:      FOODS.push('smoked eel')      (and give it a price in BASEP)
//   - better gear:     LOG.fishing.gear (rod level) is saved; FISH.gear() reads it (faster bites, longer strike window)
// =====================================================================
saveDefaults({ fishing: { caught: {}, best: {}, gear: 0 }, food: { day: 0, hungry: 0 } });

const FISH = {
  list: [],
  add(f) {
    this.list.push(Object.assign({ seas: '*', w: 5, price: 6, when: 'any', deep: 0 }, f));
    if (!BASEP[f.id]) BASEP[f.id] = f.price;
  },
  gear() {
    return LOG.fishing.gear | 0;
  }
};
// seas: '*' or a list; w: how common; when: 'any' | 'day' | 'night' | 'storm'; deep: 1 = only far from land, -1 = only near land
FISH.add({ id: 'mackerel', w: 10, price: 5 });
FISH.add({ id: 'herring', w: 8, price: 4, seas: ['king', 'sleep', 'frost'] });
FISH.add({ id: 'cod', w: 6, price: 8, seas: ['king', 'frost', 'murk'], deep: 1 });
FISH.add({ id: 'sea bream', w: 5, price: 9, seas: ['king', 'ember', 'drown'], deep: -1 });
FISH.add({ id: 'eel', w: 6, price: 9, seas: ['witch', 'drown'], deep: -1 });
FISH.add({ id: 'lanternfish', w: 4, price: 14, seas: ['murk', 'witch'], when: 'night' });
FISH.add({ id: 'firefin', w: 4, price: 16, seas: ['ember'] });
FISH.add({ id: 'ice char', w: 5, price: 12, seas: ['frost'] });
FISH.add({ id: 'dreamfish', w: 2, price: 20, seas: ['sleep'] });
FISH.add({ id: 'stormjack', w: 3, price: 15, when: 'storm' });
FISH.add({ id: 'golden bream', w: 0.6, price: 40 });
const FOODS = ['fish', 'cheese', 'apples', 'eggs', 'honey', 'flour'];
const isFish = g => g === 'fish' || FISH.list.some(f => f.id === g);

// ---------- the rod, the line and the float ----------
const FSH = {
  state: 'off',
  t: 0,
  bite: 0,
  win: 0,
  x: 0,
  z: 0,
  el: null,
  float: (() => {
    const g = new THREE.Group();
    const a = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 6, 0, TAU, 0, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xd8402a })
    );
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 6, 0, TAU, Math.PI / 2, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xf6efe0 })
    );
    g.add(a, b);
    g.visible = false;
    scene.add(g);
    return g;
  })(),
  line: (() => {
    const l = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
      new THREE.LineBasicMaterial({ color: 0x2a2a2a, transparent: true, opacity: 0.7 })
    );
    l.visible = false;
    l.frustumCulled = false;
    scene.add(l);
    return l;
  })()
};
{
  const b = document.createElement('button');
  b.className = 'rb';
  b.id = 'bFish';
  b.innerHTML = ik('hook');
  document.body.append(b);
  FSH.el = b;
  b.onclick = () => fishTap();
}
function fishWhere() {
  return {
    sea: typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king',
    deep: groundH(B.x, B.z) < -12 && !ISL.some(e => Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r * 1.6),
    night: DARK > 0.45,
    storm: (WX.loc.storm || 0) > 0.45
  };
}
function fishPick() {
  const w = fishWhere();
  const ok = FISH.list.filter(
    f =>
      (f.seas === '*' || f.seas.includes(w.sea)) &&
      (f.when === 'any' ||
        (f.when === 'night' && w.night) ||
        (f.when === 'day' && !w.night) ||
        (f.when === 'storm' && w.storm)) &&
      (f.deep === 0 || f.deep > 0 === w.deep)
  );
  let t = ok.reduce((a, f) => a + f.w, 0) * Math.random();
  for (const f of ok) {
    t -= f.w;
    if (t <= 0) return f;
  }
  return ok[0] || FISH.list[0];
}
// other features join in here instead of patching fishTap:
//  FISH_CAST:  fn()   when the line goes out (they can change FSH.bite: how long until a bite)
//  FISH_CATCH: fn(f)  when a fish comes aboard
const FISH_CAST = [],
  FISH_CATCH = [];
function fishHook(L, a) {
  for (const f of L)
    try {
      f(a);
    } catch (err) {
      console.error(err);
    }
}
function fishTap() {
  if (CAP.t > 0) return;
  if (FSH.state === 'off') {
    if (B.speed > 3.2) {
      hint('slow down to fish · under 6 knots');
      return;
    }
    const a = B.h;
    FSH.x = B.x + Math.sin(a) * 9;
    FSH.z = B.z + Math.cos(a) * 9;
    FSH.state = 'wait';
    FSH.t = 0;
    FSH.bite = (5 + Math.random() * 12) * (1 - 0.12 * FISH.gear()) * (fishBirds() ? 0.5 : 1);
    fishHook(FISH_CAST);
    ping(520);
    return;
  }
  if (FSH.state === 'bite') {
    const f = fishPick();
    fishReel();
    if (holdN() >= HOLD_MAX) {
      say('', 'A ' + f.id + '! But your hold is full, so you let it go.');
      return;
    }
    const size = +(0.3 + Math.random() * (f.price > 14 ? 1.2 : 0.8)).toFixed(2);
    holdAdd(f.id, 1);
    fishHook(FISH_CATCH, f);
    LOG.fishing.caught[f.id] = (LOG.fishing.caught[f.id] || 0) + 1;
    const best = LOG.fishing.best[f.id] || 0,
      rec = size > best;
    if (rec) LOG.fishing.best[f.id] = size;
    saveLog();
    placeEl.textContent = 'A ' + f.id;
    placeEl.style.opacity = 1;
    placeT = 2.5;
    ping(880);
    setTimeout(() => ping(1175), 120);
    if (typeof musicLift === 'function') musicLift(f.price >= 15 ? 1 : 0.4);
    say(
      '',
      (f.id === 'golden bream' ? 'A golden bream. People will talk about this one. ' : '') +
        size +
        ' kg' +
        (rec && best ? ' · your biggest ' + f.id + ' yet' : '') +
        '.'
    );
    return;
  }
  fishReel();
}
function fishReel() {
  FSH.state = 'off';
  FSH.float.visible = false;
  FSH.line.visible = false;
}
// gulls diving nearby (the quest prop or a flock) mean fish: bites come twice as fast
function fishBirds() {
  return (
    typeof QP !== 'undefined' &&
    QP.kind === 'gulls' &&
    QP.m &&
    Math.hypot(QP.m.position.x - B.x, QP.m.position.z - B.z) < 60
  );
}
function fishUpdate(dt) {
  const b = FSH.el,
    can = CAP.t <= 0;
  b.style.display = can ? 'flex' : 'none';
  if (!can) {
    if (FSH.state !== 'off') fishReel();
    return;
  }
  if (FSH.state === 'off') {
    if (!b.querySelector('.ik')) b.innerHTML = ik('hook'); // (only when it changes)
    b.classList.remove('strike');
    return;
  }
  if (B.speed > 4.2) {
    fishReel();
    hint('you are going too fast: the line came in');
    return;
  }
  // the line trails behind the boat
  FSH.x += (B.x + Math.sin(B.h + Math.PI) * 9 - FSH.x) * Math.min(1, dt * 0.6);
  FSH.z += (B.z + Math.cos(B.h + Math.PI) * 9 - FSH.z) * Math.min(1, dt * 0.6);
  FSH.t += dt;
  let dip = 0;
  if (FSH.state === 'wait') {
    b.innerHTML = '&#183;&#183;&#183;';
    if (FSH.t > FSH.bite) {
      FSH.state = 'bite';
      FSH.t = 0;
      FSH.win = 1.3 + 0.25 * FISH.gear();
      if (navigator.vibrate)
        try {
          navigator.vibrate([40, 40, 60]);
        } catch (e) {}
      ping(660);
      if (typeof splash === 'function') splash(FSH.x, FSH.z, 0.6);
      thud(0.25);
      hint('a bite! tap Strike!');
    } else if (Math.random() < dt * 0.4) dip = 0.08;
  }
  if (FSH.state === 'bite') {
    b.innerHTML = 'Strike!';
    b.classList.add('strike');
    dip = 0.25 + 0.1 * Math.sin(FSH.t * 30);
    if (FSH.t > FSH.win) {
      say('', 'It got away.');
      fishReel();
      FSH.state = 'wait';
      FSH.t = 0;
      FSH.bite = 4 + Math.random() * 10;
      FSH.float.visible = true;
      FSH.line.visible = true;
      b.classList.remove('strike');
    }
  }
  FSH.float.visible = true;
  FSH.line.visible = true;
  FSH.float.position.set(FSH.x, seaY(FSH.x, FSH.z) - dip, FSH.z);
  const P = FSH.line.geometry.attributes.position;
  P.setXYZ(0, B.x + Math.sin(B.h + Math.PI) * 2.4, B.y + 1.6, B.z + Math.cos(B.h + Math.PI) * 2.4);
  P.setXYZ(1, FSH.x, FSH.float.position.y + 0.1, FSH.z);
  P.needsUpdate = true;
}

// ---------- food: one a day, at dawn ----------
let _fodPrev = null;
function foodTick() {
  const t = WX.tod;
  if (_fodPrev !== null && _fodPrev < 0.25 && t >= 0.25) eatOne();
  _fodPrev = t;
}
function eatOne() {
  LOG.food.day++;
  // (food and hunger are off unless switched on in Settings: one less thing to keep track of)
  if (SET.hunger !== true) {
    LOG.food.hungry = 0;
    return;
  }
  const goods = Object.keys(LOG.hold).filter(g => LOG.hold[g] > 0 && (isFish(g) || FOODS.includes(g)));
  // the cheapest food goes first, so you don't eat your golden bream
  goods.sort((a, b) => (BASEP[a] || 5) - (BASEP[b] || 5));
  const g = goods.find(q => (BASEP[q] || 5) < 30) || null;
  if (g) {
    holdAdd(g, -1);
    if (LOG.food.hungry) say('', lineFrom('fish.ate') || 'You eat at last.');
    else hint('day ' + LOG.food.day + ' · you eat one ' + g);
    LOG.food.hungry = 0;
  } else {
    LOG.food.hungry++;
    say(
      '',
      LOG.food.hungry > 1
        ? 'Another day without food. Your hands are slow on the sheets.'
        : lineFrom('fish.hungry') || 'Nothing left to eat.'
    );
  }
  saveLog();
}
// how hunger slows you: 15% on the first day, up to 30%
function hungerFactor() {
  if (SET.hunger !== true) return 1;
  return 1 - Math.min(0.3, 0.15 * (LOG.food.hungry | 0));
}
