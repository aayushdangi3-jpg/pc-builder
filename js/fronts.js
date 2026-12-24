/* Fronts and side panels that only one model has, each drawn from photos of it. e holds the case sizes: F front, Z glass side, zb back, lo..T height, D width. */
const beam = (b, m, p, q, w, d, k = .2) => { const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), y = B.clone().sub(A), l = y.length(); y.normalize(); let x = new THREE.Vector3(1, 0, 0); x.addScaledVector(y, -x.dot(y)); if (x.length() < .1) x = new THREE.Vector3(0, 0, 1).addScaledVector(y, -y.z); x.normalize(); b.addM(m, cbox(d, l, w, k), new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)).setPosition(A.add(B).multiplyScalar(.5))); };
const chamfer = (w, h, c, x, y, P) => { const s = new (P || THREE.Shape)(), a = w / 2, e = h / 2; [[-a + c, -e], [a - c, -e], [a, -e + c], [a, e - c], [a - c, e], [-a + c, e], [-a, e - c], [-a, -e + c]].forEach(([u, v], i) => s[i ? 'lineTo' : 'moveTo'](x + u, y + v)); s.closePath(); return s; };
const brushed = pale => cm(pale ? 'bruW' : 'bruK', pale ? 0xc6c9ce : 0x5c5f66, .8, .4, { roughnessMap: M.alu.roughnessMap });
const dust = () => cm(TH.w ? 'dustW' : 'dust', TH.w ? 0x9a9ea4 : 0x08090a, 0, .9, { transparent: true, opacity: .72, depthWrite: false, side: 2 }); // filter cloth behind the holes
const greyAlu = pale => cm(pale ? 'grW' : 'grK2', pale ? 0xe3e5e8 : 0x5a5e65, .55, .4);
const plate = (n, e, z, y, w = 3.6, h = 1.7) => decal(n, w, h, (c, W, H2) => { const g = c.createLinearGradient(0, 0, W, H2); g.addColorStop(0, '#e6e8eb'); g.addColorStop(1, '#b4b8be'); c.fillStyle = g; c.fillRect(0, 0, W, H2); fdMark(c, H2, '#22242a'); txt(c, 'Fractal', W * .66, H2 * .53, H2 * .42, { f: 'Arial', w: 700, c: '#22242a' }); }, [e.F + 1.02, y, z], [0, H, 0], { solid: true, metal: .5, s: 90 });
const FACES = {
  /* Fractal Torrent: open ribs that split into a Y at the top */
  ribs(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e, W = D - 2.2, N = 6, p = W / 2 / (N + .5), m = TH.case, yc = lo + hy * .84, s = 1.12, seg = (u0, v0, u1, v1) => beam(b, m, [F + .2, v0, cz + u0], [F + .2, v1, cz + u1], .34, 1.3, .08);
    b.ext(m, holes(chamfer(D, hy + .2, 2.2, -cz, cy), chamfer(D - 2, hy - 1.8, 1.7, -cz, cy, THREE.Path)), 1.3, F - .5, 0, 0, 0, H, 0, .12); netPlane(b, W + .4, hy - 2, F - 1.1, cy, cz, 0, H);
    for (const q of [-1, 1]) for (let i = 0; i <= N; i++) { if (!i && q > 0) continue; const u = i * p, y = yc - u * s; seg(q * u, lo + 1, q * u, y); if (i) { const v = Math.min(T - 1, y + (W / 2 - u) * s); seg(q * u, y, q * (u + (v - y) / s), v); } }
    for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const y = yc + i * p * s, v = Math.min(T - 1, y + W / 2 * s); if (y < T - 1.4) seg(0, y, q * (v - y) / s, v); }
    plate(n, e, e.Z - 3.6, lo + 4.6);
  },
  /* Fractal Focus G: two drive bays over a fine mesh, with large cells showing through */
  focus(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e, W = D - 2, bay = 4.3, yb = T - 1.2 - 2 * bay; b.ext(TH.case, holes(rr(D, hy + .2, .5, -cz, cy), slot(-cz, cy, W, hy - 2.2, .4)), 1, F - .5, 0, 0, 0, H, 0, .12);
    for (let i = 0; i < 2; i++) { const y = T - 1.1 - bay * (i + .5); b.ext(TH.case, holes(rr(W - .2, bay - .2, .15, -cz, y), slot(-cz, y, W - 1.4, bay - 1.3, .1)), .3, F + .1, 0, 0, 0, H).plane(TH.net, W - 1.2, bay - 1.1, F + .2, y, cz, 0, H, 0, 2.2).box(M.black, .05, bay - .6, W - .8, F - .1, y, cz, 0); }
    b.plane(TH.net, W + .1, yb - lo - 1, F + .15, (yb + lo + 1) / 2, cz, 0, H, 0, 2.2); b.plane(patNet('hex', TH.net), W, yb - lo - 1, F - .25, (yb + lo + 1) / 2, cz, 0, H, 0, .26); b.box(greyAlu(0), 1.2, .5, D - 1, F + .5, lo + .5, cz, .1, 0, 0, .5);
    decal(n, 2.4, .6, (c, w, h) => txt(c, 'Fractal', w / 2, h / 2, h * .7, { f: 'Arial', w: 600, c: e.LG }), [F + .62, lo + 1.35, cz], [0, H, 0]);
  },
  /* Cooler Master Q300L: a magnetic filter printed with small tiles that thin out towards the bottom */
  filter(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e; b.box(TH.case, .9, hy - 1.6, D - .2, F, cy + .7, cz, .15).box(TH.case, 1.4, 1.9, D, F + .1, lo + .5, cz, .3);
    decal(n, D - 1, hy - 2.6, (c, w, h) => { const R = rng(9), a = w / 15, q = a * .866; for (let j = 0; j * q < h + a; j++) for (let i = 0; i < 17; i++) { const x = (i - .5) * a + (j % 2) * a / 2, y = j * q, t = y / h, dark = R() > t * 1.15 - .1; for (let k = 0; k < 3; k++) { const r = k * PI * 2 / 3 - H, u = [r, r + PI / 3, r + PI * 2 / 3], z = a * .53; c.beginPath(); c.moveTo(x, y); for (const v of u) c.lineTo(x + Math.cos(v) * z, y + Math.sin(v) * z); c.closePath(); if (dark && R() < .62) { c.fillStyle = 'rgba(4,4,5,.92)'; c.fill(); } else { c.strokeStyle = 'rgba(6,6,7,.75)'; c.lineWidth = a * .06; c.stroke(); } } } }, [F + .46, cy + .8, cz], [0, H, 0], { rough: .8, s: 60 });
  },
  /* ASUS AP201: a plain strip with the ports over fine mesh from edge to edge */
  strip(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e, h = hy - 4.4; b.box(TH.case, .9, 4, D, F - .05, T - 2, cz, .25).box(TH.case, .9, .6, D, F - .05, lo + .3, cz, .15); for (const s of [-1, 1]) b.box(TH.case, .8, hy - .4, .5, F - .1, cy, cz + s * (D / 2 - .25), .12);
    b.plane(TH.net, D - .8, h, F + .2, lo + .5 + h / 2, cz, 0, H, 0, 1.9).plane(dust(), D - .8, h, F - .3, lo + .5 + h / 2, cz, 0, H); b.box(M.black, .03, .07, D, F + .41, T - 4, cz, 0);
  },
  /* Lian Li A3: upright bars over the whole front, ports along the bottom */
  bars(b, n, e) {
    const { F, T, lo, hy, cy, cz, D, X } = e, st = 2.7, N = X.wood ? 12 : 13, p = (D - .9) / N, m = X.wood ? cm('a3wood', 0x5e5450, 0, .7, { map: woodMat(0).map }) : TH.case, h = hy - st - .7; b.box(TH.case, .9, st, D, F - .05, lo + st / 2, cz, .2).box(TH.case, .9, .7, D, F - .05, T - .35, cz, .2); for (const s of [-1, 1]) b.box(TH.case, .9, hy - .6, .5, F - .05, cy, cz + s * (D / 2 - .25), .14);
    netPlane(b, D - .8, h, F - .6, lo + st + h / 2, cz, 0, H); for (let i = 0; i < N; i++) b.box(m, .9, h + .1, p * .6, F + .05, lo + st + h / 2, cz - (D - .9) / 2 + p * (i + .5), .1);
  },
  /* SilverStone FLP03: a tower from the early nineties */
  retro(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e, m = TH.case, dk = cm('flpD', 0x4a4538, 0, .8), fr = cm('flpG', 0xb9b2a0, 0, .6), Y = f => T - hy * f, W = D - 3.4; b.box(m, 1.4, hy, D, F, cy, cz, .55); const X1 = F + .7;
    const slats = (y0, y1, N) => { for (let i = 0; i < N; i++) b.box(dk, .06, y1 - y0, W / N * .5, X1, (y0 + y1) / 2, cz - W / 2 + W / N * (i + .5), 0); }; slats(Y(.125), Y(.035), 22); slats(Y(.235), Y(.145), 22);
    for (const f of [.028, .135, .245, .33]) b.box(dk, .05, .1, D - 1.6, X1, Y(f), cz, 0); b.box(m, .5, .5, W * .8, X1 + .1, Y(.288), cz, .1).box(dk, .06, .34, W * .7, X1 + .36, Y(.288), cz, 0).box(m, .7, 1.7, 1.2, X1 + .2, Y(.288), cz - 1.5, .1).box(M.green || M.red, .06, .2, .4, X1 + .02, Y(.312), cz + W * .34, 0);
    b.box(fr, .2, hy * .078, W + 1, X1, Y(.38), cz, .06); b.box(M.black, .3, 2.5, 1.8, X1 + .1, Y(.38), cz + W * .42, .06).box(M.red, .5, 1.9, 1.2, X1 + .16, Y(.38), cz + W * .42, .1).cyl(M.steel, .65, .4, X1 + .2, Y(.38), cz + W * .22, 'x', 28).box(M.black, .06, .7, .14, X1 + .42, Y(.38), cz + W * .22, 0); for (const u of [.05, -.1]) b.cyl(m, .6, .5, X1 + .2, Y(.38), cz + W * u, 'x', 28); b.box(M.gloss, .2, 2, 3, X1 + .12, Y(.38), cz - W * .36, .05);
    decal(n, 2.6, 1.6, (c, w, h) => txt(c, '66', w / 2, h / 2, h * .95, { f: '"Courier New", monospace', c: '#ff4a2a' }), [X1 + .24, Y(.38), cz - W * .36], [0, H, 0], { glow: 1.4 });
    for (const [a, c] of [[.45, .575], [.59, .715], [.73, .965]]) slats(Y(c), Y(a), 22); decal(n, 2.2, 2.4, (c, w, h) => { c.fillStyle = '#e8e6dd'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a5fa8'; c.fillRect(0, h * .62, w, h * .38); c.strokeStyle = '#2a5fa8'; c.lineWidth = w * .05; for (let i = 0; i < 3; i++) { const a = i * PI / 3; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * w * .24, h * .32 + Math.sin(a) * w * .24); c.lineTo(w / 2 - Math.cos(a) * w * .24, h * .32 - Math.sin(a) * w * .24); c.stroke(); } txt(c, 'SilverStone', w / 2, h * .81, h * .14, { f: 'Arial', w: 700, c: '#fff' }); }, [X1 + .06, Y(.875), cz], [0, H, 0], { solid: true });
  },
  /* SilverStone SETA H2: mesh front that carries on over a bevelled corner */
  bevel(b, n, e) {
    const { F, Z, zb, T, lo, hy, cy, D, cut } = e, m = TH.case, w = D - cut, zc = zb + w / 2, y0 = lo + 4.2, y1 = T - 3.4, h = y1 - y0, y = (y0 + y1) / 2, l = cut * 1.414, k = H / 2; b.box(M.black, .1, h, w - .4, F - .5, y, zc, 0);
    for (const [a, c] of [[lo, y0], [y1, T]]) b.box(m, .7, c - a, w, F - .1, (a + c) / 2, zc, .06).box(m, l, c - a, .7, F - cut / 2 - .1, (a + c) / 2, Z - cut / 2 - .1, .06, 0, k); for (const z of [zb + .4, Z - cut]) b.box(m, .7, hy, .5, F - .1, cy, z, .06); b.box(m, .5, hy, .5, F - cut + .1, cy, Z - .2, .06);
    b.plane(TH.net, w, h, F + .1, y, zc, 0, H, 0, 1.5).plane(TH.net, l, h, F - cut / 2, y, Z - cut / 2, 0, k, 0, 1.5).box(M.black, l, h, .05, F - cut / 2 - .5, y, Z - cut / 2 - .5, 0, 0, k); e.logo(n, e.lm, [F + .27, lo + 2, zc], [0, H, 0], 1);
  },
  /* Thermaltake V100: drive bay covers, a closed lower door and a sloping port strip */
  bays(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e, m = TH.case; b.box(m, 1, hy - 2.4, D - .8, F, cy - 1.2, cz, .2); b.box(m, 2.4, 2.6, D, F - .5, T - 1.4, cz, .5, 0, 0, -.5); for (const s of [-1, 1]) b.box(m, 1.3, hy - 1.4, 1, F + .05, cy - .6, cz + s * (D / 2 - .5), .3);
    for (const f of [3, 7.3, 11.6]) b.box(M.black, .05, .14, D - 2, F + .5, T - f, cz, 0); b.box(brushed(0), .06, hy - 13, D - 2.3, F + .5, lo + (hy - 13) / 2 + .8, cz, 0); for (let i = 0; i < 4; i++) b.box(i < 2 ? M.blue : M.black, .1, .5, 1.3, F + .35, T - 1.2, cz + 5 - i * 1.8, .02, 0, 0, -.5); e.logo(n, e.lm, [F + .55, lo + 2.4, cz], [0, H, 0], .7);
  },
  /* Thermaltake Versa H17: one brushed door */
  door(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e; b.box(TH.case, 1.2, hy, D, F - .4, cy, cz, .2).box(brushed(0), .7, hy - .5, D - 1.6, F + .35, cy, cz, .15); for (const s of [-1, 1]) b.box(M.black, .5, hy - 1, .35, F + .1, cy, cz + s * (D / 2 - .55), 0); b.ring(M.alu, .95, .82, .1, F + .74, lo + 3, e.zb + 3, 'x', 40); decal(n, 1.3, 1, (c, w, h) => txt(c, 'Tt', w / 2, h / 2, h * .9, { f: 'Arial', w: 800, c: '#c9ccd1' }), [F + .74, lo + 3, e.zb + 3], [0, H, 0]);
  },
  /* Thermaltake Versa H18: perforated front, blue light line on the far edge */
  h18(b, n, e) {
    const { F, T, lo, hy, cy, cz, D, zb } = e, w = D - 2.4; b.ext(TH.case, holes(rr(D, hy + .2, .4, -cz, cy), slot(-(cz + .9), cy, w - .4, hy - 1, .2)), 1, F - .5, 0, 0, 0, H, 0, .1).plane(patNet('dash', TH.net), w, hy - .8, F + .3, cy, cz + .9, 0, H, 0, .9).box(M.black, .05, hy - 1, w, F - .2, cy, cz + .9, 0).box(M.rgb, .2, hy - 1.4, .2, F + .5, cy, zb + .35, .04); for (let i = 0; i < 4; i++) b.box(M.zinc, .1, i ? 1.3 : .8, .6, F + .5, T - 4 - i * 2, zb + 1.2, .04).box(M.black, .12, i ? 1.1 : .5, .44, F + .5, T - 4 - i * 2, zb + 1.2, .02);
  },
  /* Phanteks XT M3: fine mesh, with ribs and the ports down the far edge */
  side(b, n, e) {
    const { F, T, lo, hy, cy, cz, D, zb, Z } = e, w = 4.6, zc = (zb + w + Z) / 2, W = D - w; b.box(TH.case, .9, hy, w, F - .1, cy, zb + w / 2, .15); for (let i = 0; i < 6; i++) b.box(M.black, .06, hy - .8, .3, F + .36, cy, zb + .7 + i * .62, 0); for (const y of [lo + .4, T - .4]) b.box(TH.case, .9, .8, D, F - .1, y, cz, .12); b.box(TH.case, .9, hy, .5, F - .1, cy, Z - .25, .12);
    b.plane(TH.net, W, hy - 1.4, F + .2, cy, zc, 0, H, 0, 2).plane(dust(), W, hy - 1.4, F - .1, cy, zc, 0, H);
  },
  /* Cooler Master N200, after the drawings on its box: two drive bays over mesh, smooth strip with the ports on one side */
  bay2(b, n, e) {
    const { F, T, lo, hy, cy, cz, D, zb, Z } = e, w = 3.4, W = D - w - 1, zc = Z - .5 - W / 2; b.ext(TH.case, holes(rr(D, hy + .2, .9, -cz, cy), slot(-zc, cy, W, hy - 1.6, .4)), 1.1, F - .5, 0, 0, 0, H, 0, .16); b.plane(TH.net, W + .1, hy - 1.5, F + .2, cy, zc, 0, H, 0, 2).plane(dust(), W, hy - 1.5, F - .2, cy, zc, 0, H);
    for (const f of [5.2, 9.7]) b.box(TH.case, .3, .25, W, F + .3, T - f + 2.2, zc, .05).box(TH.case, .3, .25, W, F + .3, T - f - 2.2, zc, .05); const z = zb + w / 2 + .3; b.cyl(M.alu, .7, .16, F + .66, T - 5, z, 'x', 32).cyl(TH.caseIn, .4, .16, F + .66, T - 7, z, 'x', 24); for (const y of [10, 12]) b.box(M.zinc, .1, .6, 1.45, F + .62, T - y, z, .02).box(M.blue, .12, .4, 1.2, F + .62, T - y, z, 0); for (const y of [14, 15.2]) b.ring(M.zinc, .32, .2, .1, F + .63, T - y, z, 'x', 20); e.logo(n, e.lm, [F + .62, lo + 3, z], [0, H, 0], .4);
  },
  /* Phanteks Enthoo Pro 2: wide brushed frame round a long mesh with a cut-gem pattern */
  gem(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e, w = D - 7.6, y0 = lo + 4.6, y1 = T - 6, h = y1 - y0, y = (y0 + y1) / 2, m = brushed(0); b.ext(m, holes(rr(D - .2, hy, .8, -cz, cy), chamfer(w, h, 1.2, -cz, y, THREE.Path)), 1.2, F - .6, 0, 0, 0, H, 0, .2); b.box(M.black, .05, .14, D - .6, F + .61, T - 4.4, cz, 0); b.plane(TH.net, w, h, F + .1, y, cz, 0, H, 0, 2.2).box(M.black, .05, h, w, F - .4, y, cz, 0);
    const N = 6, q = h / N; for (let i = 0; i < N; i++) for (const s of [-1, 1]) for (const v of [-1, 1]) { const y2 = y0 + q * (i + .5); beam(b, m, [F + .16, y2 + v * q / 2, cz], [F + .16, y2, cz + s * w / 2 * .8], .16, .16, .02); beam(b, m, [F + .16, y2 + v * q * .28, cz], [F + .16, y2, cz + s * w * .22], .12, .14, .02); } e.logo(n, e.lm, [F + .62, lo + 2.2, cz], [0, H, 0], .7);
  },
  /* Montech XR Wood: mesh front with a wooden wedge at the top and the bottom */
  wedge(b, n, e) {
    const { F, T, lo, hy, cy, cz, D } = e, W = D - 1.4, q = woodMat(e.pale), a = 2.9; b.ext(TH.case, holes(rr(D, hy + .2, .7, -cz, cy), slot(-cz, cy, W, hy - 1.2, .5)), 1, F - .5, 0, 0, 0, H, 0, .14); netPlane(b, W + .2, hy - 1, F + .1, cy, cz, 0, H);
    for (const v of [-1, 1]) { const y = cy + v * (hy / 2 - .5), p = [[-cz - W / 2, y], [-cz + W / 2, y], [-cz + W / 2 - a, y - v * 2.6], [-cz - W / 2 + a, y - v * 2.6]], o = p.map(([x, u], i) => [x + (i % 3 ? .5 : -.5) * (i > 1 ? .6 : 1), u - (i > 1 ? v * .5 : 0)]); b.ext(TH.case, poly(v > 0 ? o.reverse() : o), .7, F - .1, 0, 0, 0, H); b.ext(q, poly(v > 0 ? p.reverse() : p), .5, F + .3, 0, 0, 0, H, 0, .08); }
  },
  /* ASUS ROG Hyperion: two mesh triangles held by thick aluminium arms that run on into the handles */
  xarms(b, n, e) {
    const { F, T, lo, hy, cy, cz, D, pale } = e, m = greyAlu(pale), hz = D / 2, X0 = -23.2; for (const s of [-1, 1]) b.box(TH.case, .7, hy - 2, 3, F - 1.2, cy, cz + s * (hz - 1.5), .2);
    for (const v of [-1, 1]) { const y = cy + v * (hy / 2 - .6), t = [[-cz - hz + 2.6, y], [-cz + hz - 2.6, y], [-cz, cy + v * 3.4]]; if (v > 0) t.reverse(); b.ext(TH.case, poly(t), .5, F - .5, 0, 0, 0, H); const u = [[-cz - hz + 5, y - v * 1.6], [-cz + hz - 5, y - v * 1.6], [-cz, cy + v * 7]]; if (v > 0) u.reverse(); b.ext(M.black, poly(u), .06, F + .02, 0, 0, 0, H).ext(patNet('dash', TH.net), poly(u.map(([a, c]) => [a * 1, c])), .03, F + .1, 0, 0, 0, H);
      for (const s of [-1, 1]) { const w = [F + .3, cy + v * (hy / 2 + (v > 0 ? 1.6 : -.4)), cz + s * (hz - .9)], c = [F + .9, cy + v * 1.2, cz + s * 1.7]; beam(b, m, w, c, 2.6, 2.4, .5); beam(b, M.rgb, [F + .35, y - v * 2.8, cz + s * (hz - 5.4)], [F + .35, cy + v * 8.6, cz + s * 1.5], .22, .2, .02);
        if (v > 0) { beam(b, m, w, [F - 17, T + 4.4, w[2]], 1.9, 2, .5); beam(b, m, [F - 17, T + 4.4, w[2]], [F - 22, T + .4, w[2]], 1.9, 2, .5); } else beam(b, m, w, [F - 12, lo - .9, w[2]], 1.9, 1.6, .4); } } b.box(m, 1.8, 3.4, 4.6, F + .8, cy, cz, .8);
    litDecal(n, 5, 2.8, (c, w, h) => icon(c, 'rog', w / 2, h / 2, w * .96, h * .96, '#fff'), [F + .3, T - 5, cz], [0, H, 0], { s: 60 });
  }
};
/* Left side panels that are not plain glass. closed: nothing shows through, so the case is first shown with the panel off. */
const SIDES = {
  steel(b, n, e, o = {}) { const { X0, l, T, lo, hy, cy, Z } = e; b.box(TH.case, l, hy, .3, X0 + .15 + l / 2, cy, Z, .08).box(M.black, .5, 6, .03, X0 + 1.2, cy, Z + .16, 0); if (o.raised) { const w = l - 5, h = hy - 6, x = X0 + 2.8 + w / 2; b.ext(TH.case, holes(rr(w, h, 2, x, cy), slot(x, cy, w - 1, h - 1, 1.6)), .28, 0, 0, Z + .1, 0, 0, 0, .12).ext(TH.case, rr(w - 2.6, h - 2.6, 1.4, x, cy), .2, 0, 0, Z + .1, 0, 0, 0, .08); } },
  raised(b, n, e) { SIDES.steel(b, n, e, { raised: 1 }); },
  perf(b, n, e) { const { X0, l, T, hy, cy, Z, lo } = e, w = l * .36, x = X0 + l - w / 2 - .6, h = hy - 7.6, y = cy + .4; b.ext(TH.case, holes(rr(l, hy, .1, X0 + .15 + l / 2, cy), slot(x, y, w, h, .2)), .3, 0, 0, Z - .15).plane(TH.net, w + .1, h + .1, x, y, Z + .1, 0, 0, 0, 1.5).box(M.black, w, h, .03, x, y, Z - .1, 0); },
  mesh(b, n, e) { const { X0, l, hy, cy, Z } = e, x = X0 + .15 + l / 2; b.ext(TH.case, holes(rr(l, hy, .4, x, cy), slot(x, cy, l - 2.2, hy - 2.2, .5)), .3, 0, 0, Z - .15, 0, 0, 0, .05).plane(TH.net, l - 2, hy - 2, x, cy, Z + .08, 0, 0, 0, 1.9); },
  window(b, n, e) { const { X0, l, lo, T, hy, cy, Z, X } = e, x0 = X0 + 2, x1 = X0 + l * (X.wx || .9), y0 = lo + (X.wy || 3), y1 = T - 3, x = (x0 + x1) / 2, y = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0; b.ext(TH.case, holes(rr(l, hy, .1, X0 + .15 + l / 2, cy), chamfer(w, h, 1.4, x, y, THREE.Path)), .3, 0, 0, Z - .15).ext(M.glass, chamfer(w + 1, h + 1, 1.6, x, y), .3, 0, 0, Z - .5); for (const u of [-1, 1]) for (const v of [-1, 1]) b.cyl(M.black, .3, .1, x + u * (w / 2 + .5), y + v * (h / 2 - 1.8), Z + .18, 'z', 14); }
};
const caseX = line => CASEX.find(q => q[0].test(line))?.[1] || {}, closedSide = k => ['steel', 'raised', 'perf', 'mesh'].includes(caseX(k.line).side);