/* Motherboard looks by product line, noted from product photos: colours, cover art, armour plates.
   Everything is painted in board centimetres: x -12.2 to 12.2, y 15.25 (top) down. */
function boardPen(c, X0, Y1, k) {
  const X = x => (x - X0) * k, Y = y => (Y1 - y) * k, q = {
    path: (p, close) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); if (close) c.closePath(); },
    fill: (p, col) => { q.path(p, 1); c.fillStyle = col; c.fill(); }, line: (p, col, w = .05) => { q.path(p); c.strokeStyle = col; c.lineWidth = w * k; c.stroke(); },
    grad: (p, a, b, ...s) => { const g = c.createLinearGradient(X(a[0]), Y(a[1]), X(b[0]), Y(b[1])); s.forEach((o, i) => g.addColorStop(i / (s.length - 1), o)); q.fill(p, g); },
    circ: (x, y, r, col, w = .05) => { c.beginPath(); c.arc(X(x), Y(y), r * k, 0, 7); c.strokeStyle = col; c.lineWidth = w * k; c.stroke(); },
    at: (x, y, r, f) => { c.save(); c.translate(X(x), Y(y)); c.rotate(r); f(); c.restore(); },
    text: (t, x, y, h, col, r = 0, o = {}) => q.at(x, y, r, () => txt(c, t, 0, 0, h * k, { f: 'Arial Black, Arial', w: 900, c: col, ...o })),
    out: (t, x, y, h, col, r = 0) => q.at(x, y, r, () => { c.font = `900 ${h * k}px Arial Black, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = col; c.lineWidth = .035 * k; c.strokeText(t, 0, 0); }),
    rog: (x, y, w, col, r = 0) => q.at(x, y, r, () => icon(c, 'rog', 0, 0, w * k, w * k, col)), mark: (n, x, y, w, col, r = 0) => q.at(x, y, r, () => GMARK[n](c, 0, 0, w * k, col)), brand: (n, x, y, w, h, col, r = 0) => q.at(x, y, r, () => brandMark(c, n, 0, 0, w * k, h * k, col)),
    /* turn what is painted into small squares, like the dotted lights on these covers */
    pixel: (s = .22) => { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (let x = 0; x < c.canvas.width; x += s * k) c.fillRect(x, 0, .05 * k, c.canvas.height); for (let y = 0; y < c.canvas.height; y += s * k) c.fillRect(0, y, c.canvas.width, .05 * k); c.globalCompositeOperation = 'source-over'; }
  }; return q;
}
const IOP = [[-12.1, 1.1], [-9.6, 1.1], [-8.7, 2.3], [-8.7, 14], [-9.3, 15], [-12.1, 15]], M2P = [[-8.4, -8.6], [2.1, -8.6], [2.9, -7.8], [2.9, -2.5], [-7.5, -2.5], [-8.4, -3.4]], PCHP = [[3.4, -10.9], [9.4, -10.9], [10.4, -9.9], [10.4, -3.4], [9.7, -2.7], [4.4, -2.7], [3.4, -3.7]];
const hatch = (q, x0, x1, y0, y1, step, col, w = .04, s = .5) => { for (let x = x0; x < x1; x += step) q.line([[x, y0], [x + (y1 - y0) * s, y1]], col, w); };
const BSKIN = [
  [/STRIX.*-A\b/i, { sink: ['bsA', 0xc9ced4, .55, .36], pcb: 1, ink: '#5b6169', acc: 0x9aa1a9,
    io: q => { q.text('FOR', -10.5, 13.3, .85, '#6a7079', .9, { f: 'Arial', w: 700 }); q.text('THOSE', -10.4, 11.9, .7, '#6a7079', .9, { f: 'Arial', w: 700 }); q.text('WHO', -10.5, 5.6, .7, '#6a7079', .9, { f: 'Arial', w: 700 }); q.text('DARE', -10.5, 4.3, .8, '#6a7079', -.35, { f: 'Arial', w: 700 }); for (let i = 0; i < 5; i++) q.line([[-11.7 + i * .5, 2], [-11.4 + i * .5, 2.3], [-11.7 + i * .5, 2.6]], '#8c929a', .1); },
    lit: q => { q.rog(-10.4, 8.8, 3.1, '#fff'); q.pixel(.26); },
    low: q => { q.fill([[-4.6, -2.5], [-1.4, -2.5], [7.6, -10.9], [4.2, -10.9]], '#4b4f56'); q.text('S T R I X', 1.4, -6.6, 1.75, '#d9dde2', .752); q.rog(-5.6, -5.8, 3, '#b0b6bd'); hatch(q, -8.4, -2, -8.6, -4, .3, 'rgba(90,96,104,.35)', .04); q.line([[4, -3.2], [6, -5.2], [10.4, -5.2]], '#7a8088'); q.line([[6.4, -3.2], [8, -4.6], [10.4, -4.6]], '#7a8088'); q.circ(8.2, -6.8, .5, '#7a8088'); q.rog(8.9, -9.4, 1.6, '#4b4f56'); } }],
  [/MAXIMUS|CROSSHAIR/i, { sink: ['bsH', 0x1a1b1e, .6, .4], ink: '#c9ccd1', acc: 0xb01428,
    io: q => { q.out('MAXIMUS', -11.5, 8, 1, '#777c84', H); q.line([[-10.7, 1.6], [-10.7, 13.4], [-9.6, 14.7]], '#c4142b', .09); q.line([[-8.95, 2.6], [-8.95, 6]], '#c4142b', .12); },
    lit: q => { q.text('ROG', -9.75, 8, 1.75, '#fff', H); }, m2: q => q.text('HERO', -1.5, 1.32, 1.5, '#4a4d54'),
    low: q => { q.grad([[-8.4, -2.4], [3, -2.4], [-2, -11], [-8.4, -11]], [-8, -3], [1, -9], '#26282c', '#111214'); q.rog(5.2, -5.6, 8.4, '#b9bec5'); q.rog(-3.4, -6.6, 5, '#33363c'); q.line([[-8.2, -8.2], [10, -8.2]], '#4a4d54', .06); } }],
  [/ROG|STRIX/i, { sink: ['bsS', 0x202125, .55, .42], ink: '#c9ccd1', acc: 0x7d828a,
    io: q => { q.fill([[-11.9, 14.7], [-9.4, 14.7], [-8.8, 13.8], [-8.8, 5.4], [-11.9, 9.2]], '#0c0c0f'); q.fill([[-11.8, 7.7], [-8.8, 4], [-8.8, 2.6], [-11.8, 6.1]], '#3b3e44'); q.text('ROG STRIX', -10.6, 2.9, .5, '#b9bdc3', .8, { f: 'Arial', w: 700 }); },
    lit: q => { q.fill([[-11.8, 14.6], [-9.4, 14.6], [-8.9, 13.6], [-8.9, 5.8], [-11.8, 9.4]], 'rgba(255,255,255,.42)'); q.rog(-10.4, 11.2, 3, '#fff'); q.pixel(.26); }, m2: q => { hatch(q, -5, 2.6, .2, 2.4, .5, '#3a3d43', .1); q.text('STRIX', 1, 2.1, .4, '#c9ccd1'); },
    low: q => { q.fill([[-8.4, -5.4], [-1.6, -5.4], [2, -8.8], [-8.4, -8.8]], '#2b2d31'); q.line([[-8.4, -5.4], [-1.6, -5.4], [3.4, -10.4]], '#5b6068', .07); q.fill([[-1, -2.4], [1, -2.4], [8.4, -10], [6.4, -10.4]], '#34363b'); q.text('STRIX', 2.7, -5.9, .95, '#6d727a', .79); q.text('FOR THOSE WHO DARE', 7.8, -4.4, .42, '#9ba0a7', 0, { f: 'Arial', w: 700 }); hatch(q, 5.4, 10.4, -7.4, -5, .22, '#4a4d54', .04, .8); q.rog(-6.6, -7.2, 1.7, '#8c9199'); } }],
  [/TUF/i, { sink: ['bsT', 0x232427, .4, .5], min: 1, ink: '#e0e3e6', acc: 0x8b9097,
    io: q => { q.mark('TUF', -10.3, 13, 2.5, '#e0e3e6'); q.text('TUF GAMING', -10.2, 7, 1.12, '#d5d8dc', -H); for (let i = 0; i < 4; i++) q.line([[-9.1 + i * .1, 3], [-9.1 + i * .1, 11]], '#0b0b0d', .04); },
    m2: q => { q.text('M.2', 1.6, 1.3, .5, '#c4c8cd', 0, { f: 'Arial' }); q.line([[-4.4, 1.3], [.6, 1.3]], '#7d828a', .06); },
    pch: q => { q.line([[3.8, -3.2], [10, -3.2], [10, -10.4], [3.8, -10.4], [3.8, -3.2]], '#c4c8cd', .07); q.fill([[4.2, -3.7], [9.6, -3.7], [9.6, -8.7], [4.2, -8.7]], '#0f1012'); q.mark('TUF', 6.9, -6.1, 3.4, '#e6e8eb'); q.text('TUF GAMING', 6.9, -9.55, .66, '#e6e8eb', 0, { f: 'Arial', w: 800 }); },
    low: q => { q.text('GET TUF. GAME TOUGH.', -3.9, -8, .42, '#d5d8dc', 0, { f: 'Arial', w: 800 }); for (let i = 0; i < 6; i++) q.fill([[.1 + i * .42, -8.35], [.34 + i * .42, -8.35], [.6 + i * .42, -7.7], [.36 + i * .42, -7.7]], '#d5d8dc'); } }],
  [/PRIME/i, { sink: ['bsP', 0xc6cacf, .7, .34], min: 1, ink: '#5b6169', acc: 0x8b9097, slash: 1,
    io: q => { q.brand('ASUS', -10.4, 11.4, 2.9, .95, '#767c84'); q.line([[-11.8, 14], [-11, 14]], '#7d838b', .1); for (const [x, a, b] of [[-11.4, 4, 9.4], [-10.2, 2.6, 7.2], [-9.3, 6.4, 9.8]]) { q.line([[x, a], [x, b]], '#8c929a', .06); q.circ(x, a, .22, '#8c929a'); q.circ(x, b, .22, '#8c929a'); } }, m2: q => { q.text('M.2', 1.8, 1.3, .5, '#5b6169', 0, { f: 'Arial' }); },
    pch: q => { q.brand('ASUS', 7.6, -5.2, 3, .9, '#767c84', -.78); hatch(q, 4, 7.4, -10.2, -7.4, .9, '#8c929a', .06, 1); }, low: q => q.text('M.2', .6, -7.9, .5, '#5b6169', 0, { f: 'Arial' }) }],
  [/PROART/i, { sink: ['bsR', 0x19191b, .35, .5], ink: '#c9a36a', acc: 0xb48c55,
    io: q => { q.text('ProArt', -9.8, 5, 1.05, '#c9a36a', -H, { f: 'Arial', w: 500 }); q.line([[-10.9, 1.2], [-10.9, 14.9]], '#c9a36a', .04); q.text('Think the Unconventional', -9.9, 10.6, .36, '#a98a5c', -H, { f: 'Arial', w: 500 }); }, m2: q => q.line([[-6, 2.3], [2, 2.3], [2.7, 1.6], [2.7, .3]], '#c9a36a', .05),
    low: q => { const G = '#c9a36a', D = '#6d6250'; q.line([[-8.1, -2.8], [10.1, -2.8], [10.1, -10.5], [-8.1, -10.5], [-8.1, -2.8]], G, .06); for (const x of [-4.6, -.9, 2.8, 6.5]) q.line([[x, -2.8], [x, -10.5]], D, .04); for (const y of [-6.65]) q.line([[-8.1, y], [10.1, y]], D, .04); q.circ(-2.7, -6.6, 3.7, D, .04); q.circ(4.7, -4.7, 1.85, D, .04); q.circ(8.3, -6.6, 3.6, D, .04); q.line([[-8.1, -10.5], [-.9, -2.8]], D, .04); q.line([[2.8, -10.5], [10.1, -2.8]], D, .04); } }],
  [/AERO/i, { sink: ['bsE', 0xc2c5c6, .6, .36], pcb: 1, ink: '#7c7568', acc: 0xc8a673, wood: 1,
    io: (q, m) => { q.text('AERO', -10.2, 9.4, 1.25, /DARK/i.test(m.line) ? '#d9c3a0' : '#8c6f45', H, { f: 'Arial', w: 500 }); }, low: q => { for (let y = -10.6; y < -2.4; y += .3) q.line([[-8.4, y], [.6, y]], 'rgba(110,112,112,.35)', .04); q.brand('GIGABYTE', 7.6, -4.6, 3.6, .7, '#7a7a78'); q.line([[3.2, -2.5], [3.2, -10.9]], '#9a9c9c', .05); } }],
  [/AORUS/i, { sink: ['bsG', 0x34363b, .6, .4], ink: '#d5d8dc', acc: 0x6d5a86, ice: 1,
    io: (q, m) => { const w = m.white; q.fill([[-11.9, 14.8], [-9.6, 14.8], [-8.8, 13.6], [-8.8, 7.4], [-11.9, 3.4]], w ? '#dfe2e6' : '#141518'); hatch(q, -14, -8.6, 3.4, 14.8, .28, w ? 'rgba(130,138,148,.5)' : 'rgba(120,96,160,.55)', .05, .3); q.line([[-11.9, 3], [-8.8, 7]], w ? '#aab0b7' : '#80868e', .09); q.text(/MASTER/i.test(m.line) ? 'MASTER' : /PRO/i.test(m.line) ? 'PRO' : 'ELITE', -10.9, 2.2, .5, w ? '#7d838b' : '#a4a8ae', 0, { f: 'Arial', w: 700 }); }, lit: q => q.brand('AORUS', -10.3, 9.6, 6.4, 1.7, '#fff', H),
    low: (q, m) => { const w = m.white, a = w ? '#b4bac1' : '#565a62', b = w ? '#c9ced4' : '#212327'; q.fill([[-8.4, -2.4], [-3.4, -2.4], [2.4, -8.8], [-8.4, -8.8]], b); q.line([[-3.4, -2.4], [2.9, -9.2]], a, .09); hatch(q, -8.6, -2.4, -8.6, -5, .5, a, .05, .8); q.mark('EAGLE', .4, -5.2, 4.4, w ? '#8c939c' : '#8b9098'); q.line([[3.4, -8.3], [10.4, -8.3]], a, .06); hatch(q, 3, 10.4, -10.9, -8.5, .3, a, .05, .5); q.text('AORUS', 7.4, -9.6, .7, w ? '#7d838b' : '#c4c8cd', 0, { f: 'Arial', w: 800 }); } }],
  [/EAGLE/i, { sink: ['bsL', 0x2b2d31, .5, .45], ink: '#c4c8cd', acc: 0x2fa6a8, ice: 1,
    io: q => { hatch(q, -13, -8.6, 6, 14.8, .35, 'rgba(120,126,134,.35)', .05, .25); q.line([[-11.9, 5.4], [-8.8, 8.6]], '#6d727a', .08); q.text('EAGLE', -10.4, 5.4, .95, '#2fa6a8', H, { f: 'Arial', w: 800 }); },
    pch: q => { q.brand('GIGABYTE', 7, -4, 4, .6, '#c4c8cd'); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) q.circ(4.2 + i * .55, -5.4 - j * .6, .06, '#5b6068', .06); q.fill([[9.7, -8.2], [10.4, -7.6], [10.4, -9.9], [9.7, -10.6]], '#2fa6a8'); }, low: q => { q.line([[-8.2, -5.5], [2.8, -5.5]], '#4b4f56', .06); hatch(q, -6, 1.6, -8.4, -5.8, .4, '#3d4046', .06, .6); q.mark('EAGLE', -6.8, -4, 1.6, '#8b9098'); } }]
];
function boardSkin(m) {
  if (!/AM5|1851/.test(m.sock)) return null; const S = BSKIN.find(q => q[0].test(m.line))?.[1]; if (!S || m.white && !S.ice && !S.pcb && !/PRIME/i.test(m.line)) return null;
  return { ...S, mat: m.white && S.ice ? TH.sink : cm(S.sink[0], ...S.sink.slice(1)) };
}
/* paint board art onto a plate with this outline, z cm above the board */
function boardArt(n, P, z, m, draw, lit) {
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = 52;
  (lit ? litDecal : decal)(n, x1 - x0, y1 - y0, c => { const q = boardPen(c, x0, y1, k); q.path(P, 1); c.clip(); draw(q, m); }, [(x0 + x1) / 2, (y0 + y1) / 2, z], [0, 0, 0], lit ? { s: k } : { s: k, metal: .35, rough: .42 });
}
