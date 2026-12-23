// =====================================================================
//  ICONS: one set, drawn with the same pen. (They used to be letters and emoji, so every phone showed other ones.)
//   ik('anchor')     the picture, as big as the letters around it, in the colour of the text
//   inkText(html)    the old signs (&#10052; and so on) in a piece of text become these pictures
//  To add one: a 24 x 24 drawing in IK, and its old sign in IK_OLD if it had one.
// =====================================================================
const IK = {
  anchor: '<circle cx="12" cy="4.6" r="2.1"/><path d="M12 6.8V21M7.6 9.8h8.8M4 13.6c.5 4.3 3.6 7 8 7.4 4.4-.4 7.5-3.1 8-7.400M4 13.600l-1.3 2.500M4 13.600l2.5 1.200M20 13.600l1.3 2.500M20 13.600l-2.5 1.2"/>',
  hook: '<path d="M13.5 3v10.800a4.2 4.2 0 1 1-8.4 0v-2.300M5.1 11.500l-1.8 2.600M5.1 11.500l2.2 2"/><circle cx="13.5" cy="3.4" r="1.4"/><path d="M13.5 6.500c3.5.2 5.5 1.8 6.5 4-2.5.8-4.7.5-6.5-1"/>',
  spy: '<path d="M3 14.800l3.2 4.6 5-3.4-3.2-4.700zM8 11.300l3.2 4.7 5.2-3.6-2.7-4zM13.7 8.400l2.7 4 4.8-3.300L19 5.400z"/>',
  menu: '<path d="M4 6.500c3-.7 5 .6 8 0s5-.6 8 0M4 12c3-.7 5 .6 8 0s5-.6 8 0M4 17.500c3-.7 5 .6 8 0s5-.6 8 0"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  home: '<circle cx="12" cy="12" r="8"/><path d="M12 2.500v4M12 17.500v4M2.5 12h4M17.5 12h4"/>',
  list: '<path d="M8.5 6.500H20M8.5 12H20M8.5 17.500H20M4 6.500h.8M4 12h.8M4 17.500h.8"/>',
  star: '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',
  cloud: '<path d="M7 17.500h10.200a3.8 3.8 0 0 0 .5-7.600A5.8 5.8 0 0 0 6.5 9.4 4.1 4.1 0 0 0 7 17.500z"/>',
  snow: '<path d="M12 3v18M4.2 7.500l15.6 9M19.8 7.500l-15.6 9M9.8 4.600L12 6.800l2.2-2.200M9.8 19.400l2.2-2.2 2.2 2.2"/>',
  cross: '<path d="M5.5 5c4 4.5 8.5 9.5 13 14M18.5 5.500C14 9.5 9.5 14.5 5.5 19" stroke-width="2.6"/>',
  sail: '<path d="M11 3v14M11 4c4.5 3 7 7 7.5 11.500H11M9 7c-2.5 2.5-4 5.3-4.5 8.500H9M3 18.500h18c-1 1.6-2.3 2.5-4 2.500H7c-1.7 0-3-.9-4-2.500z"/>',
  talk: '<path d="M4 5h16v10.500h-8.500L7 20v-4.500H4zM8 9h8M8 12h5"/>',
  flower: '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.800c-2.5-3-1.5-6 0-6.8 1.5.8 2.5 3.8 0 6.800zM12 14.200c-2.5 3-1.5 6 0 6.8 1.5-.8 2.5-3.8 0-6.800zM9.8 12c-3-2.5-6-1.5-6.8 0 .8 1.5 3.8 2.5 6.8 0zM14.2 12c3-2.5 6-1.5 6.8 0-.8 1.5-3.8 2.5-6.8 0z"/>',
  candle: '<path d="M8.5 10.500h7V20h-7zM6 20h12M12 10.500V8.500M12 8.500c-2-1.7-1.2-4 0-5.5 1.2 1.5 2 3.8 0 5.500z"/>',
  book: '<path d="M12 6.500C9.5 4.7 6.5 4.5 3.5 5v13c3-.5 6-.3 8.5 1.5 2.5-1.8 5.5-2 8.5-1.500V5c-3-.5-6-.3-8.5 1.500zM12 6.500v13"/>',
  spout: '<path d="M4 4.500h16M6 8h11.500M8 11.500h7.500M9.5 15h4.500M11 18.500h2M12 21.500h.3"/>',
  kelp: '<path d="M12 21C10 17 14 14 12 10s1-5 0-7M12 16c-3 .3-4.5-1-5-3 2.5-.5 4.2.5 5 3zM12.5 11.500c3 .3 4.5-1 5-3-2.5-.5-4.2.5-5 3z"/>',
  bell: '<path d="M6 17c1.5-1.8 1.3-4 1.6-7 .3-2.8 1.9-4.5 4.4-4.500s4.1 1.7 4.4 4.500c.3 3 .1 5.2 1.6 7zM12 5.500V3M10.3 17.200c.2 2.6 3.2 2.6 3.4 0"/>',
  peak: '<path d="M3 20L10 7l1.5 1.500L13.5 7 21 20zM12 4.500c-1-1 .8-1.7 0-3"/>',
  moon: '<path d="M18.5 14.500A7.8 7.8 0 1 1 10 4.200a6.3 6.3 0 0 0 8.5 10.300z"/>',
  skull: '<path d="M12 3.500c-4.5 0-7.5 3-7.5 7 0 2.3 1 4 2.7 5.100V19h9.600v-3.400c1.7-1.1 2.7-2.8 2.7-5.1 0-4-3-7-7.5-7zM10.3 19v-2.300M13.7 19v-2.3"/><circle cx="9" cy="10.8" r="1.5"/><circle cx="15" cy="10.8" r="1.5"/>',
  scales: '<path d="M12 3.5V20M7.5 20h9M5 7.2c3-.2 5-.7 7-1.8 2 1.1 4 1.600 7 1.8M5 7.2L2.5 13.5a2.7 2.7 0 0 0 5 0zM19 7.2l-2.5 6.3a2.7 2.7 0 0 0 5 0z"/>',
  flag: '<path d="M6 21V3.5M6 4.5c3.5-1.8 6 1.8 12.5 0-1.2 2-1.2 4.5 0 6.5-6.5 1.8-9-1.8-12.5 0"/>',
  ship: '<path d="M3 15.5h18l-2.5 5h-13zM12 15.5V3M12 4.5c3.5.5 6 2.5 6.5 8.5H12M10 5.5C7.5 6.5 5.5 9 5.2 13H10"/>',
  house: '<path d="M4 11.5L12 4l8 7.5M6 10v10h12V10M10 20v-6h4v6"/>',
  find: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  board: '<path d="M5 4h14v13H5zM8 17v4M16 17v4M8 8h8M8 11h8M8 14h4"/>',
  tent: '<path d="M12 4L3 20h18zM12 4l1.5-1.5M12 11l-4 9M12 11l4 9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
  down: '<path d="M12 4v15M6 13.5l6 6 6-6"/>',
  tools: '<path d="M4 20l9.5-9.5M12 6.5L15.5 3l5.5 5.5-3.5 3.5zM5 4l4 4M19.5 20L14 14.5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.500V15M9 9h6M7.8 12.800c.4 2.4 2 3.6 4.2 3.8 2.2-.2 3.8-1.4 4.2-3.8"/>'
};
const ik = n => '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">' + (IK[n] || IK.star) + '</svg>';
const IK_OLD = {
  '9875': 'anchor', '127907': 'hook', '128301': 'spy', '9776': 'menu', '10022': 'star', '9729': 'cloud', '10052': 'snow', '10005': 'cross', '10148': 'sail', '10077': 'talk',
  '10044': 'flower', '10046': 'flower', '128367': 'candle', '128214': 'book', '127786': 'spout', '127807': 'kelp', '128276': 'bell', '9650': 'peak', '9790': 'moon', '9760': 'skull', '9878': 'scales', '9873': 'board', '9872': 'flag', '9972': 'ship', '9973': 'ship', '9971': 'ship', '9963': 'ship', '8962': 'house', '9978': 'tent', '9788': 'sun', '9660': 'down', '9874': 'tools', '9733': 'star', '9906': 'find', '8981': 'find'
};
const IK_CH = new Map(Object.entries(IK_OLD).map(([k, v]) => [String.fromCodePoint(+k), v]));
const IK_RE = new RegExp('&#(\\d+);\\uFE0F?|([' + [...IK_CH.keys()].join('') + '])\\uFE0F?', 'gu');
function inkText(h) {
  return typeof h !== 'string' ? h : h.replace(IK_RE, (m, d, c) => (d ? (IK_OLD[d] ? ik(IK_OLD[d]) : m) : ik(IK_CH.get(c))));
}
// the buttons that are in the page from the start
document.querySelectorAll('[data-ik]').forEach(b => (b.innerHTML = ik(b.dataset.ik)));
