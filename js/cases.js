/* Real cases, drawn from their listed size and a front style. Layout numbers come from caseBox() in catalog.js. */
const CASEHUE = { w: [0xe3e5e8, 0xd3d6da], s: [0xa2a7ad, 0x2a2c30], p: [0xe9b3c3, 0xdda3b4], r: [0x8e1c22, 0x24262a], u: [0x2f5f9e, 0x24262a], g: [0x4d6b57, 0x24262a], n: [0x2b2826, 0x24262a], v: [0x7b62b5, 0x3a3352], d: [0xc4a264, 0x24262a] };
function themeCase(k) {
  const h = CASEHUE[k.tone]; theme(k.white); if (h) { TH.case = cm('case' + k.tone, h[0], .15, .42); TH.caseIn = cm('caseIn' + k.tone, h[1], .15, .5); }
  TH.net = k.tone === 'w' ? tintNet('w', 0xe6e8eb) : h && !['s'].includes(k.tone) ? tintNet(k.tone, h[0]) : M.mesh; TH.led = k.led ? 'rgb' : 'plain';
}
function tintNet(t, c) { if (!M['net' + t]) { const m = M.mesh.clone(); m.color.set(c); m.metalness = .2; M['net' + t] = m; } return M['net' + t]; }
function woodMat(light) {
  const k = light ? 'oak' : 'walnut'; if (M[k]) return M[k]; const t = canvas(256, 1024, (c, w, h) => { const R = rng(light ? 4 : 8); c.fillStyle = light ? '#c9a375' : '#6b442a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 170; i++) { const x = R() * w, a = 2 + R() * 9; c.strokeStyle = light ? `rgba(${120 + R() * 40},${80 + R() * 30},45,${.1 + R() * .25})` : `rgba(${20 + R() * 30},${10 + R() * 12},6,${.15 + R() * .35})`; c.lineWidth = .6 + R() * 2; c.beginPath(); for (let y = 0; y <= h; y += 32) c.lineTo(x + Math.sin(y * .006 + i) * a, y); c.stroke(); } }, { repeat: true }); t.repeat.set(.12, .03);
  return M[k] = new THREE.MeshPhysicalMaterial({ map: t, roughness: .5, metalness: 0, clearcoat: .15 });
}
function netPlane(b, w, h, x, y, z, rx, ry, uv = 2.3) { b.plane(TH.net, w, h, x, y, z, rx, ry, 0, uv); }

function buildCase(root, C) {
  const k = C.case, dual = k.type === 'dual', { F, Z, zb, y0, T } = k, X0 = -23.2, L = F - X0, cx = (F + X0) / 2, st = k.style, D = Z - zb, cz = (Z + zb) / 2;
  const lo = dual ? k.floor + 2.9 : y0, hy = T - lo, cy = (T + lo) / 2, cut = !dual ? 0 : st === 'corner' ? 7 : st === 'angle' ? 9 : st === 'curve' ? 6 : 0;
  const g = node(root, 'case', `${k.brand} ${k.line}`, { view: [.62, .25, 1] });
  const part = (id, nm, ex, make, o = {}) => { const n = node(g, 'case-' + id, nm, { ex, view: [.6, .4, 1], ...o }), b = new Batch(); make(b, n); b.done(n); };
  const pane = (b, w, h, t, x, y, z, ry) => { b.box(M.glass, w, h, t, x, y, z, 0, 0, ry); for (const s of [-1, 1]) { b.box(M.glassEdge, w, .05, t, x, y + s * h / 2, z, 0, 0, ry); const c = Math.cos(ry), q = Math.sin(ry); b.box(M.glassEdge, .05, h, t, x + s * c * w / 2, y, z - s * q * w / 2, 0, 0, ry); } };
  const plan = (i = 0) => { const a = X0 + i, f = F - i, z0 = zb + i, z1 = Z - i; if (!cut) return rr(f - a, z1 - z0, .5, (a + f) / 2, (z0 + z1) / 2); const s = new THREE.Shape(); s.moveTo(a, z0); s.lineTo(f, z0); s.lineTo(f, z1 - cut); if (st === 'curve') s.quadraticCurveTo(f, z1, f - cut, z1); else s.lineTo(f - cut, z1); s.lineTo(a, z1); s.closePath(); return s; };
  const logo = (n, s, at, rot, h = .9) => decal(n, 9, h * 1.5, (c, w, hh) => txt(c, s, w / 2, hh / 2, hh * .5, { f: 'Arial', w: 700, ls: 4, c: k.white || k.tone === 'p' ? '#5a5e64' : '#a9adb3' }), at, rot, { metal: .3 });

  /* ---- glass ---- */
  part('glass', st === 'curve' ? 'Curved glass' : 'Side glass', [0, 0, 48], b => {
    const l = L - .3 - cut; pane(b, l, hy - .4, .4, X0 + .15 + l / 2, cy, Z, 0);
    if (dual) for (const y of [lo + .4, T - .8]) b.box(TH.case, l, .9, .12, X0 + l / 2, y, Z - .3, 0);
    if (cut && st === 'corner') pane(b, cut * 1.414 - .2, hy - .4, .4, F - cut / 2, cy, Z - cut / 2, PI / 4);
    if (st === 'curve') { const p = []; for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, u = 1 - t, x = u * u * F + 2 * u * t * F + t * t * (F - cut), z = u * u * (Z - cut) + 2 * u * t * Z + t * t * Z, dx = 2 * t * -cut, dz = 2 * u * cut; p.push([x, z, Math.atan2(-dz, dx), Math.hypot(dx, dz) / 9]); } for (const [x, z, a, w] of p) b.box(M.glass, w + .02, hy - .4, .3, x, cy, z, 0, 0, a); }
  });
  /* ---- front ---- */
  const net = TH.net, inset = 1.4;
  const frame = (b, r = .6, m = 1.5) => { const s = rr(D, hy + .3, r, -cz, cy); s.holes.push(slot(-cz, cy, D - m * 2, hy - m * 2, Math.max(.2, r * .8))); b.ext(TH.case, s, .7, F - .35, 0, 0, 0, H, 0, .1); };
  if (dual) part('front', st === 'angle' ? 'Front glass and mesh corner' : 'Front glass', [32, 0, 0], b => {
    const w = Z - cut - .2; pane(b, w, hy - .4, .4, F, cy, w / 2, H); for (const y of [lo + .4, T - .8]) b.box(TH.case, .12, .9, w, F - .3, y, w / 2, 0);
    if (st === 'angle') { const a = PI / 4, l = cut * 1.414, x = F - cut / 2, z = Z - cut / 2; netPlane(b, l - .6, hy - 1, x, cy, z, 0, a); for (const s of [-1, 1]) b.box(TH.case, .7, hy, .5, x + s * Math.cos(a) * l / 2, cy, z - s * Math.sin(a) * l / 2, .06, 0, a); b.box(TH.case, l, .8, .5, x, lo + .4, z, .06, 0, a).box(TH.case, l, .8, .5, x, T - .4, z, .06, 0, a); }
  });
  else {
    const glassy = /^glass/.test(st), nm = glassy ? 'Front glass' : { wood: 'Wood slat front', woodmesh: 'Mesh front with wood trim', solid: 'Solid front door', facet: 'Folded mesh front', bars: 'Ribbed front', round: 'Rounded mesh front' }[st] || 'Mesh front panel';
    part('front', nm, [30, 0, 0], (b, n) => {
      if (glassy) { pane(b, D - .6, hy - 1.6, .4, F, cy + .5, cz, H); b.box(TH.case, .6, 1.4, D, F - .1, lo + .5, cz, .1); if (st === 'glassled') for (const z of [Z - 1, zb + 1]) b.box(M.rgb, .16, hy - 3, .16, F - .5, cy, z, .03); }
      else if (st === 'solid') { b.box(TH.case, 1.1, hy + .2, D - 1.6, F + .1, cy, cz, .25); for (const s of [-1, 1]) { b.box(TH.caseIn, .7, hy, .7, F - .5, cy, cz + s * (D / 2 - .4), .1); for (let i = 0; i < 34; i++) b.box(M.black, .9, .5, .12, F - .5, lo + 3 + i * (hy - 6) / 33, cz + s * (D / 2 + .01), 0); } }
      else if (st === 'wood') { frame(b, .5, 1.1); const m = woodMat(k.white), nS = Math.round((D - 2.6) / 1.62), p = (D - 2.6) / nS; for (let i = 0; i < nS; i++) b.box(m, 1.05, hy - 2.4, p * .62, F + .05, cy, cz - (D - 2.6) / 2 + p * (i + .5), .14); netPlane(b, D - 2.4, hy - 2.4, F - .7, cy, cz, 0, H); }
      else if (st === 'facet') {
        frame(b, .3, .7); const nu = 4, nv = 7, R = rng(k.line.length * 7), P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const e = i % nu === 0 || j % nv === 0; P.push([e ? .05 : .15 + R() * 1.15, lo + .7 + (hy - 1.4) * Math.min(1, Math.max(0, (j + (e ? 0 : R() * .7 - .35)) / nv)), cz + (D - 1.4) * ((i + (e ? 0 : R() * .7 - .35)) / nu - .5)]); }
        const pos = [], uv = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, q = [a, a + 1, a + nu + 1, a + nu + 2], tr = (i + j) % 2 ? [q[0], q[2], q[1], q[1], q[2], q[3]] : [q[0], q[2], q[3], q[0], q[3], q[1]]; for (const t of tr) { pos.push(...P[t]); uv.push(P[t][2] * 2.3, P[t][1] * 2.3); } }
        const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.computeVertexNormals(); b.add(net, G, F - .1, 0, 0);
      } else {
        const r = st === 'round' ? 3.4 : .6; frame(b, r, st === 'round' ? 1.8 : 1.4); const uv = { perf: 1.05, hex: .7, tri: 1.4, bars: 2.6 }[st] || 2.3; b.plane(net, D - 2.6, hy - 2.6, F, cy, cz, 0, H, 0, uv); if (uv < 2) b.plane(M.mesh, D - 2.6, hy - 2.6, F - .5, cy, cz, 0, H, 0, 3);
        if (st === 'mesh2') b.box(TH.case, .5, hy - 2, 1.1, F + .1, cy, cz, .08); if (st === 'bars') for (let i = 0; i < 9; i++) b.box(k.tone === 'n' ? woodMat(0) : TH.case, .8, hy - 2.6, .5, F + .2, cy, cz - D / 2 + 2.2 + i * (D - 4.4) / 8, .1);
        if (st === 'tri') for (let i = 0; i < 2; i++) b.box(TH.case, .25, hy * .62, .3, F + .08, cy + (i ? -1 : 1) * hy * .16, cz + (i ? 1 : -1) * D * .3, .04, (i ? 1 : -1) * .12);
        if (st === 'meshled') for (const z of [Z - .75, zb + .75]) b.box(M.rgb, .2, hy - 3, .22, F + .32, cy, z, .04); if (st === 'woodmesh') b.box(woodMat(0), .9, 2.8, D - 1, F + .15, T - 2.4, cz, .15);
      }
      if (!glassy && st !== 'wood' && st !== 'facet') logo(n, k.brand.toUpperCase(), [F + (st === 'solid' ? .67 : .37), lo + .85, cz], [0, H, 0], .55);
    }, { info: say('case-mesh', glassy ? 'A glass front that shows off the build.' : st === 'solid' ? 'A closed door that keeps noise in.' : 'A panel made to let air through.', glassy ? 'Air comes in from the side, the bottom or gaps around the panel instead.' : st === 'solid' ? 'Air enters through slots along the sides. It is quieter but a little warmer than a mesh front.' : 'An open front lets the fans breathe freely. It usually runs cooler than a glass front.', []) });
  }
  /* ---- top ---- */
  part('top', 'Ventilated top panel', [0, 34, 0], b => {
    const s = plan(0), fl = dual ? .6 : 1.4, w = L - 6 - (cut ? cut * .6 : 0), x = X0 + 2.6 + w / 2; if (dual) s.holes.push(slot(x, 9.6, w, 13, .4), slot(x, (zb - 1) / 2, w, -zb - 3, .4)); else s.holes.push(slot(x, cz + .4, w, D - 4, .4));
    b.ext(TH.case, s, .35, 0, T + .35, 0, H, 0, 0, .06); if (dual) { netPlane(b, w + .2, 13.2, x, T + .15, 9.6, -H, 0, 2.6); netPlane(b, w + .2, -zb - 2.8, x, T + .15, (zb - 1) / 2, -H, 0, 2.6); } else netPlane(b, w + .2, D - 3.8, x, T + .15, cz + .4, -H, 0, 2.5);
    if (st === 'wood') b.box(woodMat(k.white), 1.3, .4, 4.2, F - 1.2, T + .55, zb + 3.4, .1);
  });
  const PX = F + .27;
  if (dual) part('strip', 'Front panel and ports', [18, 0, -8], (b, n) => {
    const w = -zb - .5, z = (zb - .5) / 2 + .1; b.box(TH.case, .5, hy, w, F - .05, cy, z, .1); b.cyl(M.alu, .85, .16, PX - .05, T - 3.4, z, 'x', 40).ring(k.led ? M.rgb : M.grey, 1.02, .9, .08, PX - .05, T - 3.4, z, 'x', 48);
    for (const y of [T - 6.6, T - 8.6]) b.box(M.zinc, .08, .6, 1.45, PX - .05, y, z, .02).box(M.black, .1, .48, 1.3, PX - .05, y, z, 0).box(M.blue, .12, .18, 1.1, PX - .05, y + .1, z, 0); b.box(M.zinc, .08, .4, 1, PX - .05, T - 10.4, z, .03).box(M.black, .1, .2, .8, PX - .05, T - 10.4, z, 0);
    logo(n, k.brand.toUpperCase(), [F + .22, lo + 7, z], [0, H, H], .8);
  }, { view: [1, .3, -.2] });
  else part('strip', 'Front ports', [6, 24, 0], b => { const y = T + .42; b.cyl(M.alu, .6, .14, F - 1.6, y, Z - 3, 'y', 32).ring(k.led ? M.rgb : M.grey, .74, .64, .06, F - 1.6, y, Z - 3, 'y', 40); for (const z of [Z - 6, Z - 8.4]) b.box(M.zinc, .6, .08, 1.45, F - 1.6, y, z, .02).box(M.black, .48, .1, 1.3, F - 1.6, y, z, 0).box(M.blue, .18, .12, 1.1, F - 1.5, y, z, 0); b.box(M.zinc, .36, .08, .95, F - 1.6, y, Z - 10.4, .02).box(M.black, .2, .1, .75, F - 1.6, y, Z - 10.4, 0); });
  /* ---- structure ---- */
  part('tray', 'Motherboard tray', [0, 0, -6], b => {
    const s = rr(L - .5, hy - .2, .2, cx, cy), G = F > 9 ? [[4.9, 28.2, 1.9, 7], [4.9, Math.max(15.2, lo + 3), 1.9, 4]] : []; for (const q of G) s.holes.push(slot(...q, .6)); s.holes.push(slot(-16.8, 40.3, 5.4, 1.9, .5), slot(-12, 30.5, 9.5, 9.5, .6));
    if (dual && st !== 'angle') for (const y of [0, 1, 2]) s.holes.push(hole(F - 8.9, sideY(k) + (y - 1) * 12.02, 5.6)); b.ext(k.white || ['p'].includes(k.tone) ? TH.caseIn : cm('tray', 0x4a4e55, .25, .6), s, .12, 0, 0, -.12);
    for (const [x, y, w, h] of G) { const q = rr(w + .5, h + .5, .8, x, y); q.holes.push(slot(x, y, w - .3, h - .3, .5)); b.ext(M.rubber, q, .3, 0, 0, -.2, 0, 0, 0, .05); }
    for (const [x, y] of boardHoles(C.mobo)) b.cyl(M.gold, .3, .6, x + MB[0], y + MB[1], .3, 'z', 6); if (dual) b.box(TH.caseIn, L - .5, .8, .8, cx, T - .7, -.5, .05).box(TH.caseIn, .8, hy - .4, .8, F - .8, cy, -.5, .05);
  }, { view: [.3, .2, 1] });
  const slots = Math.max(2, Math.min(7, Math.floor((22.9 - (k.sh || lo + .4)) / 2.03)));
  part('rear', 'Rear panel', [-22, 0, 0], b => {
    const P = psuPlace(C).at, s = rr(D, hy, .2, cz, cy); s.holes.push(slot(2.75, 30.8, 4.6, 14.9, .1), hole(10.7, 32, 5.6), slot(6.6, 22.9 - slots * 1.015, 11.4, slots * 2.03 - .1, .1)); if (dual) s.holes.push(slot(P[2], P[1], Math.min(8, -zb - 1.4) , 14.4, .2)); else if (k.sh) s.holes.push(slot(P[2], P[1], 14.4, 8, .2));
    b.ext(TH.case, s, .12, X0 + .1, 0, 0, 0, -H, 0); netPlane(b, 11.6, 11.6, X0 + .04, 32, 10.7, 0, -H, 1.8); const used = Math.ceil(C.T / 2.03);
    for (let i = 0; i < slots; i++) { const y = 21.9 - i * 2.03; if (i >= used) { const c = rr(11.6, 1.8, .1); for (let q = 0; q < 14; q++) c.holes.push(slot(-4.9 + q * .75, 0, .32, 1.1, .14)); b.ext(TH.case, c, .1, X0 + .08, y - .25, 6.6, 0, -H, 0); } b.box(TH.case, .14, .12, 11.6, X0 + .05, y - 1.27, 6.6, 0); b.screw(X0, y - .2, 12.9, .28, 'x', -1); }
  }, { view: [-1, .3, .5] });
  part('right', 'Back side panel', [0, 0, -24], b => { const s = rr(L - .3, hy, .4, cx, cy); if (dual) { s.holes.push(slot(F - 9.5, cy, 12.4, hy - 9, .5), slot(-13, k.floor + 11.5, 14, 13, .5)); netPlane(b, 12.8, hy - 8.6, F - 9.5, cy, zb + .06, 0, PI, 2.6); netPlane(b, 14.4, 13.4, -13, k.floor + 11.5, zb + .06, 0, PI, 2.6); } b.ext(TH.case, s, .14, 0, 0, zb - .05, 0, 0, 0, .03); }, { view: [.5, .3, -1], info: say('case-back', 'Covers the cable space.', dual ? 'The power supply, drives and spare cable live in this second room.' : 'About 2 cm behind the motherboard is enough to hide the cables.', [['Material', 'Steel']]) });
  if (k.sh) part('shroud', 'Power supply cover', [0, -3, 22], (b, n) => {
    const e = k.front && F - 3 - k.gx < 12 ? Math.min(F - 3.4, k.gx - .1) : F - 3.4, z0 = k.sh > 38.5 - C.mobo.h - .4 ? 2.6 : .1, z1 = Z - .7, s = rr(e - X0 - .3, z1 - z0, .2, (e + X0) / 2, (z0 + z1) / 2); s.holes.push(slot(-3.5, Z - 3.4, 4.5, 1.6, .4)); b.ext(TH.caseIn, s, .14, 0, k.sh, 0, H);
    const f = rr(e - X0 - .3, k.sh - y0 - .7, .2, (e + X0) / 2, (k.sh + y0) / 2 + .3); f.holes.push(slot(-15, (k.sh + y0) / 2 + .3, 13, k.sh - y0 - 3.4, .4)); b.ext(TH.caseIn, f, .12, 0, 0, Z - .75); logo(n, k.brand.toUpperCase(), [Math.min(e - 5.5, 8), (k.sh + y0) / 2 + .3, Z - .61], [0, 0, 0], 1);
  }, { info: say('case-shroud', 'A cover that hides the power supply and drives.', 'It keeps heat and cables from the supply away from the main chamber. A cut-out feeds the graphics card cable.') });
  part('base', 'Base, feet and filters', [0, -1, 0], b => {
    const s = plan(0), P = psuPlace(C).at; if (dual) {
      const w = L - 10 - cut * .6, x = X0 + 4 + w / 2, f = k.floor; s.holes.push(slot(x, 9.8, w, 12, .4)); b.ext(TH.case, s, .7, 0, f + 2.75, 0, H, 0, 0, .08); netPlane(b, w + .3, 12.3, x, f + 2.1, 9.8, -H, 0, 2.6);
      for (const z of [zb + 3, Z - 3]) { b.box(TH.w ? TH.case : M.aluDark, L - 3 - cut, 1, 2.2, X0 + 1.5 + (L - 3 - cut) / 2, f + 1.4, z, .2); for (const x2 of [X0 + 5, F - 5 - cut]) b.box(M.rubber, 5, .8, 1.8, x2, f + .45, z, .1); } if (k.led) b.box(M.rgb, L - 3 - cut, .14, .14, X0 + 1 + (L - 3 - cut) / 2, f + 1.9, Z - .8, .03); return;
    }
    if (k.sh) s.holes.push(slot(-15, P[2], 13, 13, .4)); b.ext(TH.case, s, .4, 0, y0 + .2, 0, H, 0, 0, .06); if (k.sh) b.plane(M.mesh, 13.3, 13.3, -15, y0 - .1, P[2], -H, 0, 0, 2.6); for (const x of [X0 + 4, F - 4]) for (const z of [zb + 3, Z - 3]) b.cyl(TH.w ? M.alu : M.aluDark, 1.3, 1.4, x, y0 - .9, z, 'y', 28, 1.1).cyl(M.rubber, 1.1, .4, x, y0 - 1.8, z, 'y', 28);
  });
  part('frame', 'Frame', [0, 0, 0], b => { const V = dual ? [[X0 + .3, Z - .5], [X0 + .3, zb + .4]] : [[X0 + .3, Z - .5], [F - .7, Z - .5], [F - .7, zb + .4]]; for (const [x, z] of V) b.box(TH.caseIn, .6, hy - .4, .6, x, cy, z, .05); for (const z of [Z - .5, zb + .4]) b.box(TH.caseIn, L - 1 - cut, .6, .6, cx - cut / 2, T - .35, z, .05); }, { info: say('case-frame', 'The steel skeleton.', 'Every panel clips or screws onto it.') });
}
const sideY = k => (k.floor + 2.9 + k.T) / 2;
