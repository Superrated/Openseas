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

/* ================= THE LAST COAT: every screen by the same rules =================
   type     IM Fell everywhere; what matters is set in small capitals, never in fake bold
   colour   paper, ink, one red for danger and prices, one gold for the story, one green for good news
   shape    round buttons, 6px paper, one thin inner frame, one shadow                              */
:root{ --ok:#3f6f45; --gild:#a8752a; --card:#f7eedb; }
.ik{width:1.25em;height:1.25em;vertical-align:-.26em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
html body .rb .ik{width:25px;height:25px;vertical-align:middle} html body #bMenu .ik{width:21px;height:21px} html body .dockStar .ik{width:15px;height:15px;fill:currentColor}
html body #coin .ik{width:17px;height:17px;vertical-align:-3.5px} html body #coin b{font-weight:400} html body #coin .hold{color:var(--ink);opacity:.6;font-size:12.5px}
html body #wc .ui button .ik,html body #ctop .ik,html body #w_cx .ik{width:20px;height:20px;vertical-align:middle}
html body #pnl,html body #menu,html body #obCard,html body #evCard,html body #reel,html body #spg,html body #tmap,html body #threat,html body #markPin,html body #waveWarn,html body .seaPop{font-family:var(--fe)}
html body #pnl b,html body #menu .card b,html body #evCard b,html body #evPin b{font-family:var(--fsc);font-weight:400;letter-spacing:.02em}
html body #pnl .pc{font-size:16px;line-height:1.4}
html body #pnl .sub,html body #pnl small,html body #menu .slotRow .sl{color:var(--ink);opacity:.72;font-size:14.5px}
html body #pnl .tr{padding:6px 0} html body #pnl .tr i{font-size:15px;white-space:nowrap}
/* buttons: one height, one shape */
html body #pnl button,html body #menu .card button,html body #tmap button{min-height:36px;border-radius:18px}
html body #pnl button.big{min-height:44px;border-radius:22px;font:17px var(--fsc);letter-spacing:.03em}
html body #pnl button.big:not(.sec),html body #pnlB .hmOn{background:var(--ink);color:var(--paper);border:1.5px solid var(--ink);border-radius:22px;padding:10px 16px;font:17px var(--fsc);letter-spacing:.04em;font-variant:normal}
/* the way out of a card is always in the same place, however long the list */
html body #pnl .pc{display:flex;flex-direction:column;overflow:hidden;max-height:min(82vh,82dvh)}
html body #pnlB{flex:1 1 auto;min-height:0;overflow-y:auto;margin:0 -8px;padding:0 8px;scrollbar-width:thin;scrollbar-color:var(--ink2) transparent;-webkit-overflow-scrolling:touch}
html body #pnlX{flex:none;margin:10px auto 0;font-family:var(--fsc);letter-spacing:.04em}
/* the harbour's rows */
html body #pnl button.hb{min-height:54px;border-radius:10px} html body #pnl .hb .hi{display:flex;align-items:center;justify-content:center} html body #pnl .hb .hi .ik{width:20px;height:20px}
/* what people say */
html body .hmSay{border-left:3px solid var(--red);background:var(--card);border-radius:0 6px 6px 0;color:var(--ink)} html body .hmSay b{font:400 14px var(--fsc);font-variant:normal;color:var(--red);letter-spacing:.04em}
html body .hmSay.story{border-left-color:var(--gild);background:#fbf1d6} html body .hmSay.story b{color:var(--gild)} html body .hmSay.story b::after{color:var(--gild);font-family:var(--fe)}
html body #pnl .cbar{background:var(--ink3)} html body #pnl .chip{color:var(--ink);font-size:14px} html body .book{background:var(--card);border:1px solid var(--ink3);border-radius:6px;font-size:16px;color:var(--ink)}
html body .bkRow{border-bottom:1px solid var(--ink3)} html body .pipGrid .no{border:1px dashed var(--ink2);border-radius:6px} html body #pnl .album div{background:var(--card);border:1px solid var(--ink3);border-radius:6px}
/* sliders and switches, drawn like the rest */
html body #menu input[type=range],html body #cbar input[type=range]{-webkit-appearance:none;appearance:none;height:28px;background:transparent;margin:0}
html body input[type=range]::-webkit-slider-runnable-track{height:3px;border-radius:2px;background:var(--ink2)} html body input[type=range]::-moz-range-track{height:3px;border-radius:2px;background:var(--ink2)}
html body #menu input[type=range]::-webkit-slider-thumb,html body #cbar input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:-8.5px;border-radius:50%;background:var(--ink);border:3px solid var(--card);box-shadow:0 0 0 1.5px var(--ink)}
html body #menu input[type=range]::-moz-range-thumb,html body #cbar input[type=range]::-moz-range-thumb{width:15px;height:15px;border-radius:50%;background:var(--ink);border:3px solid var(--card);box-shadow:0 0 0 1.5px var(--ink)}
html body #menu .card .seg{display:inline-flex;border:1.5px solid var(--ink);border-radius:17px;overflow:hidden;background:var(--card)}
html body #menu .card .seg button{border:0;border-radius:0;margin:0;min-height:31px;padding:3px 12px;background:transparent;font:14.5px var(--fsc)} html body #menu .card .seg button+button{border-left:1px solid var(--ink3)} html body #menu .card .seg button.on{background:var(--ink);color:var(--paper)}
html body #menu .card .r{border-bottom:1px solid var(--ink3);font-size:16px;min-height:38px;padding:4px 0} html body #menu .card p{font-size:16px} html body #menu .card p b{color:var(--red)}
html body #menu .slotRow{background:var(--card);border:1px solid var(--ink2);border-radius:8px} html body #menu .slotRow.cur{border:1.5px solid var(--ink)} html body #menu .slotRow b{font-size:17px}
/* the title and the pause menu: quiet buttons you can still read over a bright town */
html body #menu .bs button{min-height:46px;padding:9px 22px} html body #menu .bs button.sec{background:rgba(30,22,14,.42);border-color:rgba(239,226,194,.75);color:var(--light);text-shadow:0 1px 3px rgba(0,0,0,.5)} html body #menu .bs button.sec:active{background:rgba(30,22,14,.65)}
/* under a menu or a card nothing else talks */
body:has(#menu.on) :is(#line,#place,#hint,#qhud,#enc,#seaPill,#cargoHud,#evCard,#gdHud,#obCard,#evPin,#markPin,.seaPop),body:has(#pnl[style*="flex"]) :is(#line,#place,#hint,#evCard,#gdHud,#obCard,.seaPop){opacity:0!important}
body.spyOn :is(#markPin,#evPin,#coin,#bRow,#bShore,#bReef,#trim,#wind,#gdHud,#evCard){opacity:0!important;pointer-events:none!important}
/* events and guardians: the same paper as everything else; the title carries the colour */
html body #evCard{top:calc(env(safe-area-inset-top,0px) + 118px);background:var(--paper);color:var(--ink);border:1.5px solid var(--ink);border-radius:6px;box-shadow:var(--lift),var(--frame);font:16px/1.38 var(--fe);padding:13px 20px 14px;min-width:210px;max-width:min(80vw,380px)}
html body #evCard b{font-size:20px;font-variant:normal;letter-spacing:.05em;margin:0 0 4px;padding-bottom:4px;border-bottom:1px solid var(--ink3);color:var(--ink)}
html body #evCard.danger b,html body #evCard.lose b{color:var(--red)} html body #evCard.find b,html body #evCard.tale b{color:var(--gild)} html body #evCard.calm b,html body #evCard.win b{color:var(--ok)}
html body #evCard .dl{font:16px var(--fsc);margin-top:7px} html body #evCard .p{color:var(--ok)} html body #evCard .m{color:var(--red)}
html body #gdHud{top:calc(env(safe-area-inset-top,0px) + 62px);background:rgba(239,226,194,.93);color:var(--ink);border:1.5px solid var(--ink);border-radius:17px;box-shadow:var(--lift);padding:5px 16px 8px;font:14.5px var(--fsc);letter-spacing:.02em;text-shadow:none;white-space:nowrap}
html body #gdHud div{height:5px;margin:4px auto 0;background:var(--ink3);box-shadow:none;border-radius:3px} html body #gdHud i{filter:saturate(.8) brightness(.72)}
html body #place{letter-spacing:.2em;text-transform:none}
html body #line small{font:13px var(--fsc);letter-spacing:.1em;text-transform:none;opacity:.85}
html body #storyScene{font-family:var(--fe)} html body #storyScene span,html body #spg .go{font:14px var(--fsc);letter-spacing:.12em;text-transform:none;opacity:.6}
html body #spg .pg{background:var(--paper);color:var(--ink);border:1.5px solid var(--ink);box-shadow:var(--deep),var(--frame);padding:26px 24px 20px} html body #spg .pg i{font-family:var(--fe)} html body #spg .pg b{font-size:14px;text-transform:none;color:var(--red);opacity:1}
/* the instruments: paper and ink, like the buttons */
html body #wind{opacity:1;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.28)}
html body #trim{width:13px;background:rgba(239,226,194,.92);border:1.5px solid var(--ink);box-shadow:var(--lift)} html body #trim i{background:#7fa35c;border-radius:3px} html body #trim b{background:var(--ink);box-shadow:0 0 0 1px rgba(247,238,219,.9)} html body #trim.ok b{background:var(--ink);box-shadow:0 0 0 1px #ffe2a0,0 0 9px #ffd98a}
html body #trim span{left:22px;font:13px var(--fsc);letter-spacing:.05em;color:var(--light);opacity:.92;text-shadow:var(--worldText)}
html body #markPin{font-family:var(--fe)} html body #markPin .t{background:rgba(239,226,194,.93);color:var(--red);border:1.5px solid var(--red);text-shadow:none;font-size:13.5px} html body #markPin .a{color:var(--red)}
html body #enc .ik,html body #seaPill .ik{color:var(--red);margin-right:2px}
html body #joy{border-color:rgba(239,226,194,.6)} html body #joy i{background:rgba(239,226,194,.8);border:1.5px solid var(--ink);box-sizing:border-box}
html body #waveWarn .ww-lab b{font-family:var(--fsc);font-weight:400}
/* the chart's buttons */
html body #wc .ui button{background:rgba(239,226,194,.94);border:1.5px solid var(--ink);box-shadow:var(--lift);color:var(--ink);display:flex;align-items:center;justify-content:center}
html body #wc #w_card,html body #wc #w_legend{border:1.5px solid var(--ink);background:var(--paper);box-shadow:var(--deep),var(--frame);border-radius:6px}
html body #wc #w_card button:not(.x),html body #wc #w_legend button{background:var(--card)!important;border:1.5px solid var(--ink)!important;color:var(--ink);font-family:var(--fsc)!important}
/* the workshop (DEV): the same paper, set small */
html body #dev{background:rgba(239,226,194,.97);color:var(--ink);font-family:var(--fe);border-right:1.5px solid var(--ink)} html body #dev h4{color:var(--red);font:400 16px var(--fsc);letter-spacing:.05em;text-transform:none;border-bottom:1px solid var(--ink3)}
html body #dev button{background:var(--card);color:var(--ink);border:1px solid var(--ink2);font:14px var(--fe);border-radius:14px;padding:6px 10px} html body #dev .gal{border-color:var(--ink3)} html body #dev .gal input{background:var(--card);color:var(--ink);border-color:var(--ink2);font-family:var(--fe)} html body #dev .gal .st button{color:var(--ink2);border:0;background:none} html body #dev .gal .st button.on{color:var(--gild)}
html body #pnl .pc,html body #pnl :is(p,div,span,small,i,.sub,.tr){font-family:var(--fe)} html body #pnl :is(b,h3,.th,.hmOn,#pnlX,button.big){font-family:var(--fsc)}
/* the way back stays in sight in a long menu card */
html body #menu .card>p:last-child{position:sticky;bottom:-18px;margin:8px -20px -18px;padding:8px 20px 14px;background:linear-gradient(transparent,var(--paper) 22%)}
@media (max-width:600px){ html body #line{left:44px!important;right:92px!important} }
`;
  document.head.append(st);
}
