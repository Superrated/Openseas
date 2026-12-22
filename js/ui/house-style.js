// =====================================================================
//  HOUSE STYLE: one look for the whole game, taken from the world chart.
//  Old chart paper, dark ink lines with a thin inner frame, round paper buttons, IM Fell type.
//   - buttons over the sea:   round paper pills, dark ink border; "on" = inked in
//   - info bars:              small paper pills (goal, encounter, sea events, cargo, purse)
//   - cards:                  paper with an inked double frame (market, logbook, harbour, menus, guide, reel)
//   - words over the world:   IM Fell, light paper colour with a soft shadow
//  Colours live in the variables below: change one and it changes everywhere.
//  Loaded last, so it wins over the older per-file styles.
// =====================================================================
{
  const st = document.createElement('style');
  st.id = 'houseStyle';
  st.textContent = `
:root{ --paper:#efe2c2; --paper2:#f7eedb; --paper3:#e2d1aa; --ink:#3b2c1e; --ink2:rgba(59,44,30,.45); --ink3:rgba(59,44,30,.18); --red:#9a2e1f; --gold:#e7c27a;
  --light:#f6efe0; --fe:'IM Fell English',Georgia,serif; --fsc:'IM Fell English SC',Georgia,serif;
  --frame:inset 0 0 0 4px var(--paper),inset 0 0 0 5px var(--ink2); --lift:0 3px 10px rgba(0,0,0,.32); --deep:0 8px 28px rgba(0,0,0,.42); --worldText:0 1px 4px rgba(0,0,0,.75),0 0 12px rgba(0,0,0,.35); }

/* ---- buttons over the sea ---- */
html body .rb{background:rgba(239,226,194,.9);color:var(--ink);border:1.5px solid var(--ink);box-shadow:var(--lift);font:15px var(--fsc);letter-spacing:.04em;text-shadow:none;opacity:1}
html body .rb.on{background:var(--ink);color:var(--paper);border-color:var(--paper)}
html body .rb:active{background:var(--paper3)}
html body .rb:disabled{opacity:.5}
html body #bChart,html body #bLog,html body #bEdit,html body #bDev{font-size:13px;opacity:.95}
html body #bMenu{opacity:.95;font-size:17px}
html body .rb.strike,html body #bFire{background:var(--red);color:var(--paper);border-color:var(--paper)}
html body #bSnap{background:var(--paper);color:var(--ink)}
html body #bShore{font-size:16px}

/* ---- info bars ---- */
html body #qhud,html body #enc,html body #seaPill,html body #cargoHud{background:rgba(239,226,194,.93);color:var(--ink);border:1.5px solid var(--ink);border-radius:15px;box-shadow:var(--lift);font:13.5px var(--fe);text-shadow:none;padding:4px 13px}
html body #qhud b,html body #enc b,html body #seaPill b,html body #cargoHud b{color:var(--red);font-weight:400;font-family:var(--fsc)}
html body #cargoHud.hurry{background:#f4d9a0} html body #cargoHud.late{background:#e6bfb4}
html body #coin{background:rgba(239,226,194,.93);color:var(--ink);border:1.5px solid var(--ink);border-radius:13px;box-shadow:var(--lift);font:14px var(--fe);text-shadow:none;padding:2px 10px}
html body #rankB{font:12px var(--fe);color:var(--light);text-shadow:var(--worldText)} html body #rankB b{font-family:var(--fsc);font-weight:400}

/* ---- cards ---- */
html body #pnl .pc,html body #menu .card,html body #obCard,html body #reel{background:var(--paper);color:var(--ink);border:1.5px solid var(--ink);border-radius:6px;box-shadow:var(--deep),var(--frame)}
html body #pnl .pc{padding:18px 18px 14px} html body #menu .card{padding:18px 20px}
html body #pnl h3,html body #menu .card h3{font:400 23px var(--fsc);letter-spacing:.05em;margin:0 0 6px;padding-bottom:5px;border-bottom:1px solid var(--ink2);color:var(--ink)}
html body #pnl .th{font:400 15px var(--fsc);letter-spacing:.05em;color:var(--ink);border-bottom:1px solid var(--ink3);padding:10px 0 3px;margin-bottom:4px}
html body #pnl .sub{font-style:italic;opacity:.75}
html body #pnl,html body #tmap,html body #menu.pause{background:rgba(30,22,14,.55)}
/* buttons on paper */
html body #pnl button,html body #menu .card button,html body #obCard button:not(.obSkip),html body #tmap button,html body #chart button{background:var(--paper2);color:var(--ink);border:1.5px solid var(--ink);border-radius:18px;font:15px var(--fe);padding:6px 14px;box-shadow:none;text-shadow:none}
html body #pnl button:disabled{opacity:.45}
html body #pnl button:not(:disabled):active,html body #menu .card button:active{background:var(--paper3)}
html body #pnl .tabs button.on,html body #menu .card .seg button.on{background:var(--ink);color:var(--paper)}
html body #pnl .tabs button{font-size:14px;padding:5px 12px}
html body #pnlX{display:block;margin:12px auto 0;min-width:120px}
html body #pnl .tr{border-bottom:1px solid var(--ink3)} html body #pnl .tr i{color:var(--red);font-style:normal}
/* harbour card rows */
html body #pnl button.hb{border-radius:8px;border:1.5px solid var(--ink);background:var(--paper2);padding:9px 12px}
html body #pnl .hb .hi{background:var(--ink);color:var(--paper)}
html body #pnl .hbBack{border:none;background:none;color:var(--red);padding:0 0 6px}
/* logbook bits */
html body #pnl .cbar i{background:var(--red)} html body #pnl .chip{background:var(--paper2);border:1px solid var(--ink2)} html body #pnl .chip.no{border:1px dashed var(--ink2);background:transparent}
html body #pnl .goal{border-left-color:var(--red)}
/* the guide card and the reel */
html body #obCard{font:15px/1.35 var(--fe)} html body #obCard b{color:var(--red);font-family:var(--fsc);font-weight:400} html body #obCard .obSkip{color:var(--ink);opacity:.55}
html body #obCard.ok{background:#dfe8c8}
html body #reel .bar{background:var(--paper3);border:1.5px solid var(--ink)} html body #reel .mark{background:var(--ink)} html body #reel .prog i{background:var(--red)} html body #reel .rt{font-family:var(--fsc)}
/* title and pause menu */
html body #menu .bs button{background:var(--paper);color:var(--ink);border:1.5px solid var(--ink);border-radius:24px;box-shadow:var(--deep);font:18px var(--fsc);letter-spacing:.05em}
html body #menu .bs button.sec{background:rgba(239,226,194,.16);color:var(--light);border-color:rgba(246,239,224,.7);box-shadow:none}

/* ---- words over the world ---- */
html body #line{font-family:var(--fe);color:var(--light);text-shadow:var(--worldText)}
html body #line .who,html body #line b{font-family:var(--fsc)}
html body #place{font-family:var(--fsc);color:var(--light);text-shadow:var(--worldText)}
html body #hint{font:italic 13.5px var(--fe);letter-spacing:.03em;color:var(--light);text-shadow:var(--worldText)}
html body #spd,html body #tideL{font-family:var(--fe);text-shadow:var(--worldText)} html body #spd b{font-family:var(--fe)}
html body #ver{font-family:var(--fsc);letter-spacing:.12em}
html body .seaPop{font-family:var(--fsc);text-shadow:var(--worldText)} html body .seaPop.gold{color:#ffdc94}
html body #seam,html body #trim{border-color:rgba(246,239,224,.7)} html body #seam span,html body #trim span{font-family:var(--fsc);letter-spacing:.08em;font-size:10px}

/* ---- the weather chart: the same paper as the world chart ---- */
html body #chart{background:var(--paper);color:var(--ink);font-family:var(--fe)}
html body #ctop{font:14px var(--fsc);letter-spacing:.14em;color:var(--ink)}
html body #ctop button,html body #cbar button{min-height:38px;border-radius:19px;background:rgba(239,226,194,.94);box-shadow:var(--lift)}
html body #cbar{background:var(--paper3);border-top:1.5px solid var(--ink);font:13px var(--fe)}
html body #tmap .tm button{font-family:var(--fsc)}
`;
  document.head.append(st);
}
