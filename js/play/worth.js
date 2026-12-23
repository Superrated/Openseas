// =====================================================================
//  WHAT THINGS ARE WORTH: fishing and trading pay about as well as carrying cargo, so you can live the way you like.
//   (the numbers are in core/tuning.js: fishPay and wantPay)
// =====================================================================
for (const f of FISH.list) BASEP[f.id] = Math.round(f.price * TUNE.fishPay);
BASEP['salted fish'] = 17;
BASEP['smoked fish'] = 23;
