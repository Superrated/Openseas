// =====================================================================
//  TUNING: the numbers that decide how the game feels, all in one place. Change one, reload, play.
//  Times are in seconds. [a,b] means "somewhere between a and b, at random".
// =====================================================================
const TUNE = {
  fishPay: 1.7, // what a fish fetches, × its price in play/fishing.js
  wantPay: 1.35, // what a market pays for the goods it is short of, × the island's own price
  sweetTrim: 0.22, // how much faster she goes with the sail set just right and held there (0.22 = 22%)
  encounterEvery: [110, 180], // pirates, cargo, whirlpool, kraken, bottle: the wait between one and the next
  krakenWarn: 2.4, // how long a kraken ring shows before the arm comes down
  sightEvery: [45, 80], // shoals and lone fishers out at sea
  cogEvery: [90, 170], // trading cogs (Kingdoms; less often elsewhere)
  wispEvery: [110, 190], // wisp trails after dark in the Witch Waters
  waveEvery: [170, 330], // the great wave, in a heavy storm only
  spoilDays: 3, // fresh fish keeps this many days
  heartVol: 1, // the heartbeat: 0 = off, 1 = normal
  negFlash: 0.55, // chance a lightning flash shows the inverted picture (0 = never)
  revealChance: 0.12 // chance lightning shows a shape out at sea (in a fair storm; more when it's bad)
};
const tuneR = a => (Array.isArray(a) ? a[0] + Math.random() * (a[1] - a[0]) : a);
// ---------- BALANCE: the numbers the Event Lab's sliders change (kept on this phone; "Reset" goes back to these) ----------
const BAL0 = {
  income: 1, // all coins you earn ×
  costs: 1, // all coins you pay ×
  sevEvery: 1, // time between sea events ×
  pirSpeed: 1, // pirate ship speed ×
  pirTime: 1, // how long pirates chase before giving up ×
  pirReward: 1, // coins for escaping pirates ×
  board: 0.15, // share of your purse pirates take when they board
  krakenHits: 3, // kraken hits before it takes its toll
  cargo: 1, // value of drifting cargo ×
  dive: 0.6, // chance the wreck dive goes well
  bump: 0.6, // hull wear from bumps × (it was 1: two thirds of all wear came from bumps, v2.272)
  stream: 1, // strength of each sea's stream ×
  convoy: 45 // coins for driving pirates off a convoy
};
const BAL = Object.assign({}, BAL0);
try {
  if (!window.OPEN_SEA_RELEASE) Object.assign(BAL, JSON.parse(localStorage.getItem('openSeaBal') || '{}'));
} catch (e) {}
const balSave = () => {
  try {
    localStorage.setItem('openSeaBal', JSON.stringify(BAL));
  } catch (e) {}
};
