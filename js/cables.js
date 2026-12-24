/* Power cables: where they run, and what they look like. A route is a list of corners with a bend radius; every bend is a true arc, and the flat run only ever bends the way a real one can. */
const cabHole = C => { const k = C.case, side = C.lay.side || k.type === 'dual' && k.style !== 'angle' ? sideX(k) : 99; return Math.max(2.65, Math.min(4.9, (k.sf || k.type === 'dual' ? side : 99) - 8.05)); }; // the tall opening beside the board, kept clear of the side fans
const psuFace = C => { const p = psuPlace(C); return p.at[0] + 8 * p.scale[2]; };
const gpuCols = C => { const n = Math.max(1, plugs(C.plug)), f = psuFace(C), c = Math.max(-3.5, f + 2.9 + (n - 1) * .9); return Array.from({ length: n }, (_, i) => c + (i - (n - 1) / 2) * 1.8); };
/* cut-out in the power supply cover for the card's cable: straight below the edge of the card, as near the glass as it has to be */
function cabCut(C) { const k = C.case, x = gpuCols(C), t = C.gz + C.H / 2; return { x: (x[0] + x.at(-1)) / 2, w: Math.max(4.5, x.at(-1) - x[0] + 2.2), z: Math.min(k.Z - 1.65, Math.max(t + .55, k.Z - 2.5)) }; }
const dualCols = C => { const f = psuFace(C); return Array.from({ length: Math.max(1, plugs(C.plug)) }, (_, i) => f + 2.3 + i * 1.8); };
/* behind a tower's tray: one layer of cable, or two where the case is deep enough */
function cabCols(C) { const k = C.case, f = psuFace(C), two = k.zb <= -2.55, e = [f + 1.7, f + 3.4]; return { two, eps: e, main: two ? f + 3.9 : Math.min(cabHole(C) - 3.7, f + 2.2 + C.mobo.eps * 1.8 + 2.4), z: two ? -1.05 : Math.max(-1.05, k.zb + .6), ze: two ? -1.95 : Math.max(-1.05, k.zb + .6) }; }
const cageX = C => { const e = shroudEnd(C); return Math.max(Math.min(2.9, e - 5.15), Math.min(e - 5.9, cabCols(C).main + 8.3)); };

function route(pts, s0, s1, tw) {
  const V = a => new THREE.Vector3(a[0], a[1], a[2]), P = pts.map(V), out = [], ax = new THREE.Vector3(), add = (p, t) => out.push({ p, tan: t.clone() }); let prev = P[0];
  const line = (a, b) => { const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return; d.divideScalar(L); const n = Math.max(1, Math.ceil(L / 1.6)); for (let i = out.length ? 1 : 0; i <= n; i++) add(a.clone().addScaledVector(d, L * i / n), d); };
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i].clone().sub(P[i - 1]), c = P[i + 1].clone().sub(P[i]), la = a.length(), lc = c.length(); a.normalize(); c.normalize(); const th = a.angleTo(c); if (th < .02) continue;
    const k = Math.tan(th / 2), room = Math.min(i === 1 ? la : la / 2, i === P.length - 2 ? lc : lc / 2) * .98, r = Math.min(pts[i][3] || .7, room / k), s = P[i].clone().addScaledVector(a, -r * k); line(prev, s);
    ax.crossVectors(a, c).normalize(); const o = s.clone().add(ax.clone().cross(a).multiplyScalar(r)), n = Math.max(3, Math.ceil(th / .22)); for (let j = 1; j <= n; j++) { const q = th * j / n; add(s.clone().sub(o).applyAxisAngle(ax, q).add(o), a.clone().applyAxisAngle(ax, q)); } prev = out.at(-1).p;
  }
  line(prev, P.at(-1)); let sd = V(s0), len = 0; const q = new THREE.Quaternion();
  out.forEach((f, i) => { if (i) { q.setFromUnitVectors(out[i - 1].tan, f.tan); sd.applyQuaternion(q); len += f.p.distanceTo(out[i - 1].p); } sd.addScaledVector(f.tan, -sd.dot(f.tan)).normalize(); f.side = sd.clone(); f.len = len; });
  if (s1) { const e = out.at(-1), w = V(s1); w.addScaledVector(e.tan, -w.dot(e.tan)).normalize(); if (tw && tw[0] < 0) tw = tw.map(t => t + len); let a = Math.atan2(e.side.clone().cross(w).dot(e.tan), e.side.dot(w)); if (a > H) a -= PI; if (a < -H) a += PI; out.twist = a; if (Math.abs(a) > .001) for (const f of out) { const t = tw ? Math.min(1, Math.max(0, (f.len - tw[0]) / (tw[1] - tw[0]))) : f.len / len; f.side.applyAxisAngle(f.tan, a * t * t * (3 - 2 * t)); } }
  for (const f of out) f.up = f.tan.clone().cross(f.side); return out;
}
const atLen = (F, l) => { let i = 1; while (i < F.length - 1 && F[i].len < l) i++; const a = F[i - 1], b = F[i], t = Math.min(1, Math.max(0, (l - a.len) / (b.len - a.len || 1))), m = k => a[k].clone().lerp(b[k], t); return { p: m('p'), tan: m('tan').normalize(), side: m('side').normalize(), up: m('up').normalize(), len: l }; };
const cutRun = (F, a, b) => [atLen(F, a), ...F.filter(f => f.len > a + .05 && f.len < b - .05), atLen(F, b)];
const COLS = { k: 0x1b1c1f, w: 0xf2f2f0, r: 0xb5161b, b: 0x1c56c4, g: 0x1f9a45, s: 0x9a9da2 };
const slv = c => cm('slv' + c, COLS[c], 0, .75, { map: M.sleeve.map }), pvc = c => cm('pvc' + c, c === 'w' ? 0xdedfdd : 0x17181a, 0, .48);
const frameAt = (b, m, F, l, w, h, d, k = .06, off = 0) => { const f = atLen(F, l); b.addM(m, cbox(w, h, d, k), new THREE.Matrix4().makeBasis(f.side, f.up, f.tan).setPosition(f.p.clone().addScaledVector(f.up, off))); };
/* style: {k:'flat'|'bundle'|'sleeve'|'led', ...}; len: how far an extension reaches before the supply's own cable takes over */
function drawRun(b, F, cols, rows, pt, own, x, hid) { PC.grp = (PC.grp || 0) + 1;
  const L = F.at(-1).len, W = cols * pt, T = rows * pt * 1.05, plain = (A, B) => { const f = cutRun(F, A, B);
    if (own.k === 'bundle') { ribbon(b, pvc('k'), null, cols, rows, pt, pt * .4, { frames: f, rad: 6 }); const a = Math.min(A + 2.6, B - 1), z = B - 1.6; if (z > a + 1) ribbon(b, M.sleeveDark, null, 1, 1, 1, 1, { frames: cutRun(F, a, z), rad: 14, oval: [W / 2 * .93, T / 2 + .03] }); return; }
    ribbon(b, pvc(own.c), null, cols, rows, pt, pt * .515, { frames: f, rad: 7 }); };
  if (!x) { plain(0, L); return; }
  const E = Math.min(L - 3, x.len); plain(E, L); frameAt(b, M.plastic, F, E, W + .24, T + .16, 2.2, .08);
  if (x.k === 'sleeve') { const p = x.c; ribbon(b, (c, w) => slv(p.length < 2 ? p[0] : p[(c + w) % 2 ? 1 : 0]), null, cols, rows, pt, Math.min(.185, pt * .46), { frames: cutRun(F, 0, E), wob: 1, seed: cols }); for (let l = 2.2; l < Math.min(E - 2, 26); l += l < 3 ? 4.5 : 6) frameAt(b, x.cc ? slv(x.cc) : M.plastic, F, l, W + .2, T + .2, .28); return; }
  ribbon(b, pvc('k'), null, cols, rows, pt, pt * .515, { frames: cutRun(F, 0, E), rad: 6 }); const n = x.n, gw = Math.max(W, n * .36), up = 1, h = T / 2 + .2, E2 = Math.min(E - 1.4, F.find(f => f.len > 2 && hid(f.p))?.len ?? 1e3); // light guides lie on the side that faces out and stop where the cable goes out of sight
  const lift = cutRun(F, .5, E2).map(f => ({ ...f, p: f.p.clone().addScaledVector(f.up, up * h) })); ribbon(b, M.rgb, null, n, 1, gw / n, gw / n * .36, { frames: lift, rad: 8 }); ribbon(b, cm('frost', 0xeef0f4, 0, .5, { transparent: true, opacity: .34, depthWrite: false }), null, n, 1, gw / n, gw / n * .47, { frames: lift, rad: 8 });
  for (let l = 1.1; l < E2 - .3; l += 6) frameAt(b, M.plastic, F, l, gw + .3, T + .62, .5, .08, up * .16);
}
function buildCables2(root, C) {
  const k = C.case, dual = k.type === 'dual', hang = !!k.hang, small = !k.sh && !dual && !hang, P = psuPlace(C), [sx, sy] = P.scale, at = P.at, f = small ? at[1] - 8 * P.scale[2] : psuFace(C), white = C.psu.tone === 'w';
  const kit = C.w24, card = C.wg, own = { k: C.psu.mod ? 'flat' : 'bundle', c: white ? 'w' : 'k' }, eitherX = kit.k || card.k;
  const S = (lx, ly) => dual ? [f, at[1] - lx * sx, at[2] - ly * sy] : small ? [at[0] - ly * sy, f, at[2] + lx * sx] : [f, at[1] - ly * sy, at[2] + lx * sx], sSide = dual ? [0, 1, 0] : [0, 0, 1], G = [[-1, 0, 0], [0, 1, 0]][+small];
  const g = node(root, 'cables', kit.k === 'sleeve' ? 'Sleeved power cables' : 'Power cables', { ex: dual ? [0, 0, -16] : [4, 0, 10], view: [.7, .3, 1] });
  say('cables', kit.k || card.k ? `${[kit.k && kit.name, card.k && card.name].filter(Boolean).join(' and ')}.` : 'These cables come with the power supply.', kit.k || card.k ? 'These are extensions. They plug into the board and the card, and join the power supply’s own cables out of sight.' : C.psu.mod ? 'Thin, flat cables that bend easily behind the tray. Each plugs into its own socket on the supply.' : 'They are fixed to the supply. The wires are gathered in one mesh sleeve.', [['Wire', '16 to 18 AWG'], ['Conductor', 'Stranded copper'], ['Made for', C.psu.name]]);
  const run = (id, nm, ex, info, make) => { const n = node(g, id, nm, { ex, view: [.8, .3, 1], info }), b = new Batch(); PC.cab = id; make(b, n); b.done(n); };
  const plugIn = (b, s, w) => b.box(white ? cm('plugW', 0xd9dadb, 0, .5) : M.plastic, small ? 1.15 : 1.1, dual ? w : small ? 1.1 : 1.15, dual ? 1.15 : w, s[0] - G[0] * .8, s[1] - G[1] * .8, s[2] - G[2] * .8, .06), into = s => [s[0] - G[0] * 1.3, s[1] - G[1] * 1.3, s[2] - G[2] * 1.3];
  const x24 = MB[0] - 12.2 + C.mobo.w - .9, hx = cabHole(C), Q = cabCols(C), Y = 28.2, xc = at[0] - 4.3 * sy - .8;
  run('cable-24', '24-pin ATX cable', [5, 0, 6], 'cable-24', b => {
    b.box(M.plastic, 1.05, 5.3, 1.3, x24, Y, 2.4, .06); const s = S(-4.6, -1.2), e = into(s), a = [[x24, Y, 3], [x24, Y, 3.9, .55]];
    if (small) a.push([hx + .6, Y, 3.9, 2], [hx + 3.4, Y, .75, 2], [at[0] + 1.6, Y, .75, 3], [at[0] + 1.6, f - 4.4, .75, .7], [at[0] + 1.6, f - 4.4, s[2], .7], [s[0], f - 2.6, s[2], .7]);
    else if (dual) { const c = Math.min(hx - 4.1, Math.max(f + 4.4, -1)); a.push([hx, Y, 3.9, .8], [hx, Y, -1.9, .9], [c, Y, -1.9, 3.1], [c, s[1], s[2], 3]); }
    else if (hang) a.push([hx, Y, 3.9, .8], [hx, Y, Q.z, .8], [f + 5.4, Y, Q.z, 3], [f + 5.4, s[1], Q.z, .75], [f + 5.4, s[1], s[2], 2.6]);
    else { const y = Math.min(s[1], C.mobo.h > 25 ? 38.5 - C.mobo.h - .8 : 99); a.push([hx, Y, 3.9, .8], [hx, Y, Q.z, .8], [Q.main, Y, Q.z, 3], [Q.main, y, Q.z, .75], [Q.main, y, s[2], 2.6]); }
    a.push(e); drawRun(b, route(a, [0, 1, 0], sSide, small && [-6.5, -1.2]), 12, 2, .42, own, kit.k ? kit : null, p => p.z < 1.3); plugIn(b, s, 4.6);
  });
  run('cable-eps', C.mobo.eps > 1 ? 'CPU 8-pin (EPS) cables' : 'CPU 8-pin (EPS) cable', [-5, 5, 4], 'cable-eps', b => {
    [-17.9, -15.6].slice(0, C.mobo.eps).forEach((x, i) => { b.box(M.plastic, 1.85, 1.05, 1.2, x, 37.6, 2.4, .06); const s = S(i * 2.6, 1.9), z = dual ? -1.6 : small ? Math.max(-1, k.zb + .6) : Q.ze, a = [[x, 37.6, 2.85], [x, 37.6, 3.42, .4], [x, 39.05, 3.42, .5], [x, 39.05, z, .5]];
      if (small) { const o = C.mobo.eps - 1 - i, y = Math.max(15.2, k.y0 + 1) + 1 - o * 1.8, c = 2 - o * 1.85; a.push([x, 35.2 - o * .8, z, 2], [c, 28.4 - o * .8, z, 2], [c, y, z, 1.2], [hx, y, z, .6], [hx, y, .75, .6], [s[0], y, .75, .6], [s[0], y, s[2], .6]); }
      else if (dual) { const c = f + 2.7 + i * 1.8, q = i || C.mobo.eps < 2 ? 0 : .85; a.push([x, 36 - q, z, 2], [c, 24.5 - q, s[2], 2.5], [c, s[1], s[2], 1.3]); }
      else if (hang) { const y = s[1] + (C.mobo.eps < 2 ? 0 : i ? -1 : 1); a.push([x, y, z, .8], [f + 1.85, y, z, .8], [f + 1.85, y, s[2], .5]); }
      else a.push([x, 36 - (i ? 0 : .85), z, 2], [Q.eps[i], 24 - (i ? 0 : .85), z, 3], [Q.eps[i], s[1], z, .7], [Q.eps[i], s[1], s[2], 1.05]);
      a.push(into(s)); drawRun(b, route(a, [1, 0, 0], sSide, small && [-6, -1.2]), 4, 2, .42, own, kit.k === 'sleeve' ? { ...kit, len: 45 } : null); plugIn(b, s, 1.9); });
  });
  const w = C.pwr || [0, 6.9, -.8], gp = [C.gx0 + C.L / 2 + w[0], C.gy - w[2], C.gz + w[1]], twelve = C.plug === '12v', sets = plugs(C.plug), top = C.gz + C.H / 2, cut = cabCut(C);
  if (sets) say('cable-gpu', 'Power for the graphics card.', twelve ? 'One cable carries everything. Push it in until it clicks, and avoid a sharp bend right at the plug.' : `This card uses ${plugText(C.plug)}.`, [['Type', plugText(C.plug)], ['Card draws', 'About ' + C.gpu.tdp + ' W']]);
  if (sets) run('cable-gpu', twelve ? '12V-2x6 graphics cable' : 'Graphics card power cable', [6, -5, 14], 'cable-gpu', b => {
    const zo = small || hang ? Math.min(k.Z - .95, top + .55) : dual ? Math.min(k.Z - .95, top + .55) : cut.z, tx = small ? null : dual ? dualCols(C) : gpuCols(C);
    for (let i = 0; i < sets; i++) {
      const x = gp[0] + (hang ? sets - 1 - i : i) * 2.1, y = gp[1], z = gp[2], c = twelve ? 6 : i >= C.plug % 10 ? 3 : 4, pt = twelve ? .31 : .42;
      const s = small ? S(...[[1.2, -1.2], [4.4, -1.2], [-1.4, 1.9]][sets > 1 ? (sets - i) % sets : 0]) : dual ? S(...(sets > 1 ? [[4.4, -1.2], [1.2, -1.2], [5.4, 1.9]][i] : [1.2, -1.2])) : S(...(sets > 1 ? [[4.4, -1.2], [1.2, -1.2], [5.4, 1.9]][i] : [1.2, -1.2]));
      b.box(M.plastic, twelve ? 2 : 1.85, twelve ? .85 : 1.05, 1.1, x, y, z + .35, .06); const a = [[x, y, z + .85], [x, y, zo, .55]];
      if (small) { const u = Math.min(y - 2.1, f - 2.4 - (sets - 1) * 1.8) - (sets - 1 - i) * 1.8; a.push([x, u, zo, .95], [s[0], u, zo, .95], [s[0], u, s[2], .9]); }
      else if (hang) { const c = f + 8.85 + (sets > 1 && i !== 1 ? 1.75 : 0), zr = sets > 2 && i < 2 ? -3.15 : -2.05, bot = 22.7 - C.T, yl = Math.min(13.8, bot - 1.3) - i * 1.75; a.push([x, yl + Math.max(1.6, Math.abs(hx - x) * .35), zo, 1.2], [hx, yl, zo, 1], [hx, yl, zr, .9], [c, yl, zr, .9], [c, s[1], zr, .75], [c, s[1], s[2], .9]); }
      else { const u = tx[i], low = dual ? k.floor + 6.75 : k.sh + 1, o = (tx[0] < gp[0] ? i : sets - 1 - i) * 1.15, ya = y - 1.3 - o, yb = Math.max(low + .9 + (sets - 1) * 1.15 - o, ya - Math.max(1.5, Math.abs(tx[0] - gp[0]) * .8)); a.push([x, ya, zo, 1.2], [u, yb, zo, 1.2]);
        if (dual) { const l = k.floor + 4.25; a.push([u, low, zo, .9], [u, low, 2.05, .85], [u, l, 2.05, .85], [u, l, s[2], .95], [u, s[1], s[2], 1]); } else a.push([u, s[1], zo, .7], [u, s[1], s[2], 1]); }
      a.push(into(s)); const kg = kit.k === 'sleeve' && (kit.g === '12v') === twelve && (twelve || i < kit.g) ? { ...kit, len: 45 } : null; drawRun(b, route(a, [1, 0, 0], sSide), c, 2, pt, own, card.k ? { ...card, n: twelve ? card.n : card.n / sets } : kg, p => small ? p.z < zo - 1 : dual || hang ? p.z < 2.6 : p.y < k.sh + .5); plugIn(b, s, c * pt + .3);
    }
  });
  if (C.dr.length) run('cable-sata', 'SATA data cables', [8, 0, 2], say('cable-sata', 'Thin data cables for the drives.', 'Each links one drive to the motherboard. The drive also takes a power plug from the supply.', [['Speed', '6 Gb/s']]), b => {
    const pl = drivePlaces(C); C.dr.forEach((d, i) => { const [x, y, z, flat] = pl[i], hdd = d.k === 'hdd', e = [MB[0] - 12.2 + C.mobo.w, 38.5 - Math.min(C.mobo.h, 24) + 4.2 - i * 1.2, 1.4], low = Math.max(15.2, (dual ? k.floor + 2.9 : k.y0) + 3), s = flat ? hdd ? [x - 1.6, y - 1, z + 7.6] : [x - 5.2, y, z] : hdd ? [x - 1.6, y - 7.6, z - 1] : [x - 5.2, y, z], zz = Math.max(k.zb + .85, flat ? -2.1 : -3), a = [s];
      if (small && hdd) { const c = x - 5.6 - i * .45; a.push([s[0], s[1], s[2] + .8, .4], [c, s[1], s[2] + .8, .4], [c, k.floor + 3.4 - i * .5, s[2] + .8, .4], [c, k.floor + 3.4 - i * .5, .75, .5], [e[0] + 1, k.floor + 3.4 - i * .5, .75, .5], [e[0] + 1, e[1], .75, .4]); }
      else if (small) a.push([s[0] - .7, s[1], s[2], .4], [s[0] - .7, 21.75 - i * .4, s[2], .3], [s[0] - .7, 21.75 - i * .4, -.36, .3], [hx, 21.75 - i * .4, -.36, .5], [hx, 25.6 + i * .5, -.36, .4], [hx, 25.6 + i * .5, 1.6, .5]);
      else if (hang) { const yy = hdd ? s[1] - .8 : y - 4.4, xs = hdd ? s[0] : s[0] - .7; a.push([xs, hdd ? yy : s[1], s[2], .4], ...(hdd ? [] : [[xs, yy, s[2], .4]]), [hx, yy, s[2], .5], [hx, low + 1 - i * .5, s[2], .5], [hx, low + 1 - i * .5, 1.6, .5]); }
      else if (flat) { const c = cageX(C) - 5.75 - i * .45; a.push(hdd ? [s[0], s[1], s[2] + .8, .4] : [c, s[1], s[2], .4]); if (hdd) a.push([c, s[1], s[2] + .8, .4]); a.push([c, s[1], zz, .5], [c, low - i * .5, zz, 1], [hx, low - i * .5, zz, .5], [hx, low - i * .5, 1.6, .5]); }
      else a.push(hdd ? [s[0], s[1] - .8, s[2], .4] : [s[0] - .8, s[1], s[2], .4], [2.3 - i * .4, hdd ? s[1] - .8 : s[1], s[2], .5], [2.3 - i * .4, low - i * .5, zz, 1], [hx, low - i * .5, zz, .5], [hx, low - i * .5, 1.6, .5]);
      a.push([e[0] + 1, e[1], 1.6, .5], e); ribbon(b, M.red, null, 2, 1, .24, .17, { frames: route(a, [0, 1, 0]), rad: 7 }); b.box(M.plastic, .9, .5, .5, ...e, .04); });
  });
  cutWire(g, small ? [-6, 34, 8] : [4, 30, 8], kit.k === 'sleeve');
}
