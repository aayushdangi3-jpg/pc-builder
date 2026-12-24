/* RGB fans, 360 mm radiator, pump head and tubes */

/* back of a fan: round motor sticker, lead along a strut, lead tie */
function fanTail(b, g, brand, t, line) { say('fan-label', 'The back of the fan.', 'One lead carries power, a speed signal and a control signal. The sticker covers the bearing.');
  b.cyl(M.chip, 1.6, .03, 0, 0, -t - .005, 'z', 40).tube(M.black, [[.9, .9, -t + .02], [2.6, 2.1, -t + .1], [4.1, 3.6, -t + .1], [5.1, 4.6, -t + .15], [5.75, 5.0, -t + .5]], .1, 30, 6).box(M.plastic, .5, .25, .2, 4.1, 3.6, -t + .05, .03, 0, 0, .75);
  decal(g, 3.1, 3.1, (c, w) => { c.beginPath(); c.arc(w / 2, w / 2, w * .49, 0, 7); c.fillStyle = '#1c1e22'; c.fill(); c.strokeStyle = '#5a5e64'; c.lineWidth = w * .012; c.beginPath(); c.arc(w / 2, w / 2, w * .45, 0, 7); c.stroke(); if (brand) brandMark(c, brand, w / 2, w * .3, w * .56, w * .13, '#dfe2e6'); txt(c, line, w / 2, w * .5, w * .075, { f: 'Arial', w: 600, c: '#c4c8cd' }); txt(c, '4-PIN PWM', w / 2, w * .6, w * .065, { f: 'Arial', w: 500, c: '#9ca0a7' }); cert(c, w * .29, w * .74, w * .08, '#9ca0a7'); }, [0, 0, -t - .025], [0, PI, 0], { s: 90 });
}
/* 120 x 25 mm fan. Axis z, lit face towards +z. */
function buildFan(parent, id, name, o = {}) {
  if (TH.fs) return buildRealFan(parent, id, name, o);
  const f = node(parent, id, name, { info: 'fan', view: [.55, .35, 1], xview: [1, .35, .7], ...o });
  const part = (k, nm, ex, make) => { const g = node(f, `${id}-${k}`, nm, { info: 'fan-' + k, ex: [0, 0, ex * 1.3], view: [.5, .3, 1] }); g.add(proto('fan-' + k + TH.w + TH.fk, make)); return g; };

  part('pads', 'Rubber corner pads', 7.4, () => {
    const b = new Batch();
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1])
      b.ext(M.rubber, holes(rr(1.5, 1.5, .5, 0, 0), hole(0, 0, .24)), .1, x * 5.2, y * 5.2, z > 0 ? 1.2 : -1.3);
    return b.done();
  });
  const lit = TH.fk === 'rgb', BL = lit ? M.rgbBlade : TH.fk === 'noc' ? cm('nocB', 0x5d3a2b, 0, .5, { side: 2 }) : TH.w ? cm('bladeW', 0xd8dadd, 0, .45, { side: 2 }) : cm('bladeK', 0x1b1c1f, 0, .42, { side: 2 });
  if (lit) part('light', 'Light ring', 4.6, () => {
    const b = new Batch();
    b.ring(M.rgb, 5.93, 5.6, .16, 0, 0, 1.2, 'z', 64).ring(M.rgb, 5.93, 5.7, .12, 0, 0, -1.21, 'z', 64);
    b.ring(M.pcb, 5.9, 5.62, .06, 0, 0, 1.06, 'z', 64);
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; b.box(M.white, .22, .22, .08, Math.cos(a) * 5.76, Math.sin(a) * 5.76, 1.1, 0, 0, 0, a); }
    for (const s of [-1, 1]) b.box(M.rgb, .06, 7.4, .5, s * 5.99, 0, 0, .02);
    return b.done();
  });
  const rot = part('rotor', 'Blades and hub', 2, () => {
    const b = new Batch();
    b.add(BL, bladeGeo(lit ? 9 : 7, 1.95, 5.5, 1.75, { sweep: .55, frac: .98 }), 0, 0, -.05);
    b.cyl(TH.fk === 'plain' && !TH.w ? M.plastic : TH.fk === 'rgb' ? M.plastic : BL, 2, 1.7, 0, 0, .02, 'z', 48, 1.96).ring(M.grey, 2.01, 1.86, .05, 0, 0, .9).cyl(TH.fk === 'noc' ? cm('nocF', 0xcbb592, 0, .5) : M.gloss, 1.55, .04, 0, 0, .89, 'z', 48);
    b.ring(M.steel, 1.75, 1.62, 1.0, 0, 0, -.4).cyl(M.steel, .14, 1.2, 0, 0, -.6, 'z', 12);
    const g = b.done(), w = new THREE.Group(); w.add(g); return w;
  });
  PC.spin.push({ g: rot.children[0].children[0], v: 9, n: f.userData.n });
  part('frame', 'Frame', -7.5, () => {
    const b = new Batch(), sq = s => { const p = rr(s, s, .7); p.holes.push(hole(0, 0, 5.62)); return p; };
    const fl = sq(12); for (const x of [-1, 1]) for (const y of [-1, 1]) fl.holes.push(hole(x * 5.25, y * 5.25, .22));
    b.ext(TH.fan, fl, .38, 0, 0, .8, 0, 0, 0, .04, 40).ext(TH.fan, fl, .38, 0, 0, -1.18, 0, 0, 0, .04, 40);
    b.ring(TH.fan, 5.86, 5.62, 1.8, 0, 0, 0, 'z', 64);
    for (const s of [-1, 1]) { b.box(TH.fan, .3, 9, 1.7, s * 5.82, 0, 0, .04); b.box(TH.fan, 9, .3, 1.7, 0, s * 5.82, 0, .04); }
    for (let i = 0; i < 4; i++) { const a = i * H + .5; b.box(TH.fan, 3.9, .34, .3, Math.cos(a) * 3.8, Math.sin(a) * 3.8, -1.05, .04, .4, 0, a); }
    b.cyl(TH.fan, 2.05, .28, 0, 0, -1.1, 'z', 40);
    return b.done();
  });
  part('label', 'Cable and motor label', -9, () => { const g = new THREE.Group(), b = new Batch(); fanTail(b, g, '', 1.25, 'DC 12V  BRUSHLESS'); g.add(b.done()); return g; });
  part('motor', 'Motor and bearing', -2.8, () => {
    const b = new Batch();
    b.ring(M.pcbGreen, 1.55, .4, .08, 0, 0, -.88).ring(M.gold, .42, .18, 1.3, 0, 0, -.25, 'z', 24);
    for (let i = 0; i < 4; i++) {
      const a = i * H; const c = Math.cos(a), s = Math.sin(a);
      b.box(M.steel, .7, .3, .5, c * .75, s * .75, -.3, .02, 0, 0, a);
      for (let k = 0; k < 7; k++) b.box(M.coil, .07, .62, .78, c * (.5 + k * .08), s * (.5 + k * .08), -.3, .02, 0, 0, a);
      b.ext(M.steel, (() => { const q = new THREE.Shape(); q.absarc(0, 0, 1.45, -.6, .6); q.absarc(0, 0, 1.2, .6, -.6, true); return q; })(), .5, 0, 0, -.55, 0, 0, a);
    }
    b.box(M.chip, .5, .4, .1, 1.05, .6, -.8, .01, 0, 0, .5); smds(b, -1.1, -1.1, 1.1, 1.1, -.84, 30, 3, [[-.5, -.5, .5, .5]]);
    return b.done();
  });
  return f;
}

function buildAIO(root, C) {
  const W = C.cooler, CS = W.brand === 'Corsair', LL = /Galahad/i.test(W.line), core = /Kraken Core/i.test(W.line), look = CS ? 'square' : W.lcd ? 'lcd' : W.brand === 'ARCTIC' ? 'arctic' : /DeepCool|MSI|Thermalright|Fractal|ID-COOLING|Montech|Thermaltake/.test(W.brand) ? 'square' : 'round', BODY = W.tone === 'w' ? cm('fanW', 0xe4e6e9, 0, .45) : M.plastic, INK = W.tone === 'w' ? '#33363b' : '#d9dce0', LED = W.rgb ? M.rgb : M.grey;
  const a = node(root, 'aio', W.name, { ex: [0, 0, 40], view: [.5, .3, 1] });
  const p = node(a, 'pump', 'Pump head', { at: [MB[0] + C.mobo.cx, 30.45, 1.62], ex: [-6, 0, 3], view: [.75, .45, 1], xview: [1, .4, .55] });
  const part = (k, nm, ex, make) => { const n = node(p, 'pump-' + k, nm, { ex: [0, 0, ex], view: [.7, .5, 1], ...(k === 'trim' ? { info: say('pump-trim', 'The outside of the pump.', 'A thin lead brings power and the speed signal from the motherboard. Swivelling metal collars let the tubes turn without leaking.') } : {}) }), b = new Batch(); make(b, n); b.done(n); return n; };

  part('display', look === 'lcd' ? 'Cap with display' : 'Pump cap', 8, (b, n) => {
    if (look === 'arctic') { b.box(BODY, 7.8, 9.4, 1.5, 0, .5, 3.9, .5); b.ring(M.black, 2.2, 1.9, .2, 0, 2.6, 4.62, 'z', 40).add(cm('bladeK', 0x1b1c1f, 0, .42, { side: 2 }), bladeGeo(7, .6, 1.85, .5, { sweep: .5 }), 0, 2.6, 4.6).cyl(M.black, .65, .3, 0, 2.6, 4.7, 'z', 24); decal(n, 5, 1.1, (c, w, h) => brandMark(c, 'ARCTIC', w / 2, h / 2, w * .95, h * .7, INK), [0, -2.3, 4.66]); return; }
    if (LL) { const hx = r => poly([0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * PI / 3 + PI / 6) * r, Math.sin(i * PI / 3 + PI / 6) * r])); b.ext(BODY, hx(4.05), .55, 0, 0, 3.75, 0, 0, 0, .1).ext(M.lens, hx(3.55), .06, 0, 0, 4.28); for (let i = 0; i < 4; i++) { const h = hx(3.3 - i * .42), q = hx(3.22 - i * .42); h.holes.push(new THREE.Path(q.getPoints())); b.ext(W.rgb || i < 1 ? M.rgbDim : M.grey, h, .02, 0, 0, 4.345); } decal(n, 2.8, 1, (c, w, h) => brandMark(c, 'Lian Li', w / 2, h / 2, w * .95, h * .7, '#fff'), [0, 0, 4.37], [0, 0, 0], { glow: 1 }); return; }
    if (CS) { b.ext(BODY, rr(7.5, 7.5, 1.9), .5, 0, 0, 3.8, 0, 0, 0, .12).ring(M.gloss, 3.4, 3.2, .1, 0, 0, 4.3, 'z', 64).cyl(M.lens, 3.2, .08, 0, 0, 4.3, 'z', 64); if (W.lcd) { decal(n, 5.8, 5.8, (c, w) => { c.fillStyle = '#05070a'; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 2, 0, 7); c.fill(); const g = c.createLinearGradient(0, 0, w, w); g.addColorStop(0, '#22d3ee'); g.addColorStop(.5, '#a855f7'); g.addColorStop(1, '#f472b6'); c.strokeStyle = g; c.lineWidth = w * .05; c.beginPath(); c.arc(w / 2, w / 2, w * .43, 0, 7); c.stroke(); txt(c, '47°C', w / 2, w * .5, w * .24, { f: 'Arial', w: 600 }); txt(c, 'COOLANT', w / 2, w * .3, w * .07, { f: 'Arial', w: 600, c: '#aab' }); icon(c, 'corsair', w / 2, w * .72, w * .14, w * .12, '#fff'); }, [0, 0, 4.35], [0, 0, 0], { glow: 1.1, rough: .1, s: 100 }); return; } if (W.rgb) { for (let j = 0; j < 4; j++) for (let i = 0; i < 40; i++) { const t = (i + j * .5) / 40 * PI * 2, R = 3.02 - j * .3; b.box(M.rgbDim, .16 - j * .025, .16 - j * .025, .02, Math.cos(t) * R, Math.sin(t) * R, 4.345, 0, 0, 0, t); } } decal(n, 2.4, 2.4, (c, w) => icon(c, 'corsair', w / 2, w / 2, w * .9, w * .9, W.rgb ? '#fff' : '#a9adb3'), [0, 0, 4.352], [0, 0, 0], { glow: W.rgb ? 1.1 : 0 }); return; }
    if (core) { b.cyl(BODY, 3.55, .4, 0, 0, 4, 'z', 64, 3.4); decal(n, 4.6, 1.8, (c, w, h) => brandMark(c, 'NZXT', w / 2, h / 2, w * .92, h * .8, W.tone === 'w' ? '#b4b8be' : '#3d4045'), [0, 0, 4.205], [0, 0, 0], { metal: .3 }); return; }
    if (look === 'square') { b.box(BODY, 7.2, 7.2, .5, 0, 0, 4, .2).box(M.gloss, 6.4, 6.4, .1, 0, 0, 4.24, .04); decal(n, 5, 3.4, (c, w, h) => brandMark(c, dragonLine(W.brand, W.line) ? 'DRAGON' : W.brand, w / 2, h / 2, w * .86, h * .9, '#fff', { only: 1 }), [0, 0, 4.3], [0, 0, 0], { glow: W.rgb ? 1.1 : 0 }); for (const x of [-1, 1]) for (const y of [-1, 1]) b.box(W.rgb ? M.rgbDim : M.grey, 1.4, .06, .03, x * 2.35, y * 2.95, 4.3, 0).box(W.rgb ? M.rgbDim : M.grey, .06, 1.4, .03, x * 3, y * 2.3, 4.3, 0); return; }
    if (look === 'round') { b.ring(BODY, 3.55, 3.05, .3, 0, 0, 4.05, 'z', 64).cyl(M.lens, 3.08, .2, 0, 0, 4.05, 'z', 64); if (W.rgb) for (let i = 0; i < 3; i++) b.ring(M.rgbDim, 2.9 - i * .28, 2.84 - i * .28, .02, 0, 0, 4.16, 'z', 64); decal(n, 3.6, 3.2, (c, w, h) => brandMark(c, W.brand, w / 2, h / 2, w * .9, h * .72, '#fff', { only: 1 }), [0, 0, 4.18], [0, 0, 0], { glow: W.rgb ? 1 : 0 }); return; }
    b.ring(BODY, 3.55, 2.7, .3, 0, 0, 4.05, 'z', 64).cyl(M.lens, 2.75, .2, 0, 0, 4.05, 'z', 64);
    decal(n, 5.2, 5.2, (c, w) => {
      c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 2, 0, 7); c.fillStyle = '#05070a'; c.fill();
      c.lineWidth = w * .035; c.lineCap = 'round'; c.strokeStyle = '#23272e'; c.beginPath(); c.arc(w / 2, w / 2, w * .4, PI * .75, PI * 2.25); c.stroke();
      c.strokeStyle = '#ff9db0'; c.beginPath(); c.arc(w / 2, w / 2, w * .4, PI * .75, PI * 1.45); c.stroke();
      txt(c, '47°', w * .52, w * .5, w * .32, { w: 600, f: 'Arial' }); txt(c, 'CPU', w / 2, w * .28, w * .08, { w: 600, f: 'Arial', c: '#aab' }); txt(c, C.cpu.name.replace(/^(Ryzen \d|Core Ultra \d) /, ''), w / 2, w * .7, w * .075, { w: 600, f: 'Arial', c: '#aab' }); brandMark(c, W.brand, w / 2, w * .84, w * .24, w * .09, '#dfe2e6');
    }, [0, 0, 4.17], [0, 0, 0], { glow: 1.1, rough: .1, s: 100 });
  });
  part('ring', W.rgb ? 'LED ring' : 'Trim ring', 5.6, b => { if (CS) b.ext(LED, holes(rr(7.3, 7.3, 1.9), rr(6.8, 6.8, 1.7, 0, 0, THREE.Path)), .18, 0, 0, 3.55); else if (look === 'square') b.ext(LED, holes(rr(7.3, 7.3, .5), rr(6.8, 6.8, .4, 0, 0, THREE.Path)), .2, 0, 0, 3.55); else if (look !== 'arctic') b.ring(LED, 3.62, 3.35, .32, 0, 0, 3.7, 'z', 64); b.ring(M.pcb, 3.4, 2.4, .08, 0, 0, 3.6, 'z', 48); smds(b, -3, -3, 3, 3, 3.64, 60, 4, [[-2.4, -2.4, 2.4, 2.4]]); });
  part('trim', 'Housing details', 1.2, (b, n) => { // side slots, cable, small print
    const sq = look === 'square' || look === 'arctic', R0 = 3.62; for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; if (Math.abs(Math.sin(a)) < .45 && Math.cos(a) > 0) continue; if (sq) { if (i < 14) b.box(M.black, .1, .04, 1.1, -3.1 + i * .48, i % 2 ? 3.61 : -3.61, 2.3, 0).box(M.black, .04, .1, 1.1, -3.61, -3.1 + i * .48, 2.3, 0); } else b.box(M.black, .05, .12, 1, Math.cos(a) * R0, Math.sin(a) * R0, 2.2, 0, 0, 0, a); }
    b.box(M.plastic, 1.5, .5, .6, -1.2, sq ? 3.75 : 3.6, 1.5, .06); b.tube(M.black, [[-1.2, 3.9, 1.5], [-1.2, 4.6, 1.3], [-.4, 6, .3], [1.2, 7.4, -.6]], .16, 30, 8); for (const y of [-1.15, 1.15]) b.ring(M.nickel, .7, .56, .16, 3.95, y, 1.8, 'x', 28).ring(M.nickel, .7, .56, .16, 4.55, y, 1.8, 'x', 28);
    decal(n, 2.4, .7, (c, w, h) => { txt(c, 'PUMP  DC 12V', w / 2, h * .3, h * .3, { f: 'Arial', w: 600, c: INK }); cert(c, w * .24, h * .74, h * .3, INK); }, [.9, sq ? -3.63 : -3.66, 2.5], [H, 0, 0], { s: 110 });
  });
  part('motor', 'Motor and impeller', 3, b => {
    b.ring(M.steel, 1.7, 1.3, 1.1, 0, 0, 2.7, 'z', 40);
    for (let i = 0; i < 6; i++) { const t = i * PI / 3; for (let k = 0; k < 5; k++) b.box(M.coil, .08, .6, .85, Math.cos(t) * (.65 + k * .1), Math.sin(t) * (.65 + k * .1), 2.7, .02, 0, 0, t); }
    b.cyl(M.steel, .12, 1.7, 0, 0, 2.2, 'z', 12); b.cyl(M.white, 1.35, .12, 0, 0, 1.75, 'z', 40);
    for (let i = 0; i < 7; i++) { const t = i * PI * 2 / 7; b.box(M.white, 1.0, .1, .45, Math.cos(t) * .8, Math.sin(t) * .8, 1.5, .02, 0, 0, t + .5); }
  });
  part('housing', 'Pump housing', 0, b => {
    if (look === 'square' || look === 'arctic') b.ext(BODY, holes(rr(7.2, 7.2, CS ? 1.8 : .7), hole(0, 0, 3.2)), 2.4, 0, 0, .9, 0, 0, 0, .06); else b.ring(BODY, 3.6, 3.2, 2.8, 0, 0, 2.1, 'z', 64); b.ring(M.plastic, 3.45, 1.9, .2, 0, 0, 1.2, 'z', 48);
    b.ring(M.gloss, 3.63, 3.56, .3, 0, 0, 1.2, 'z', 64);
    for (const y of [-1.15, 1.15]) { b.cyl(M.nickel, .62, .9, 3.7, y, 1.8, 'x', 24); b.add(M.nickel, new THREE.SphereGeometry(.64, 20, 14), 4.15, y, 1.8); b.cyl(M.nickel, .58, .8, 4.4, y, 2.15, 'x', 20); }
  });
  part('bracket', C.mobo.sock + ' mounting bracket', -1.6, b => {
    for (const s of [-1, 1]) {
      b.ext(M.steel, holes(poly([[-1.2, 0], [1.2, 0], [4.9, .9], [4.9, 1.9], [3.9, 1.9], [1, 1], [-1, 1], [-3.9, 1.9], [-4.9, 1.9], [-4.9, .9]]), hole(4.4, 1.4, .25), hole(-4.4, 1.4, .25)), .2, s * 2.75, 0, .45, 0, 0, s * -H);
      for (const t of [-1, 1]) { const x = s * 4.15, y = t * 4.4; b.cyl(M.steel, .42, .8, x, y, 1.05, 'z', 24).cyl(M.black, .2, .04, x, y, 1.46, 'z', 6); for (let k = 0; k < 5; k++) b.ring(M.steel, .34, .27, .04, x, y, .4 - k * .13, 'z', 20); b.cyl(M.steel, .18, 1.6, x, y, -.2, 'z', 12); }
    }
  });
  part('plate', 'Copper cold plate', -4.4, b => {
    b.box(M.copper, 5.6, 5.6, .3, 0, 0, .17, .08); b.ring(M.rubber, 2.45, 2.3, .1, 0, 0, .34, 'z', 48);
    for (let i = 0; i < 62; i++) b.box(M.copper, .022, 2.9, .42, -1.45 + i * .0475, 0, .52, 0);
    for (const x of [-1, 1]) for (const y of [-1, 1]) b.screw(x * 2.5, y * 2.5, .3, .16);
  });
  const t = node(a, 'aio-tubes', 'Coolant tubes', { ex: [5, 0, 0], view: [.4, .3, 1] }), b = new Batch();
  for (const [y, z] of [[1.15, 8.5], [-1.15, 11.5]]) {
    const Y = 30.45 + y, q = C.mobo.cx + 1.7, e = C.radX + C.radL / 2 - .95, m = f => -3.9 + q + (e + 3.9 - q) * f;
    if (C.case.hang) { const [rx, ry] = hangRad(C), yp = ry + C.radL / 2 - .95, xp = rx - 2, z2 = 20 - z; b.tube(M.tubeSleeve, [[-7.5 + q, Y, 4], [-6.3 + q, Y, 5.5], [-3.9 + q, Y + .2, 7.6], [2.6, Y + 1.6, 9 + (z2 - 10) * .6], [8.4, Y + 6.4, z2], [xp - 7, yp - 1.6, z2], [xp - 2.6, yp, z2], [xp, yp, z2]], .56, 90, 16); b.cyl(M.nickel, .66, .9, xp - .4, yp, z2, 'x', 24).cyl(M.rubber, .66, 1.1, xp - 1.3, yp, z2, 'x', 24); b.add(M.nickel, new THREE.CylinderGeometry(.66, .66, .9, 24), -7.25 + q, Y, 4.3, 0, 0, -.72); continue; }
    b.tube(M.tubeSleeve, [[-7.5 + q, Y, 4], [-6.3 + q, Y, 5.5], [-3.9 + q, Y + .2, 7.6], [m(.32), Y + .4, 9 + (z - 10) * .5], [m(.7), Y + 1.8, z], [m(.94), Y + 5, z], [e, 39.2 - C.case.drop, z], [e, 41.2 - C.case.drop, z]], .56, 90, 16);
    b.cyl(M.nickel, .66, .9, e, 40.8 - C.case.drop, z, 'y', 24).cyl(M.rubber, .72, 1.1, e, 39.9 - C.case.drop, z, 'y', 24, .62); if (z < 10) b.box(M.plastic, .5, 1.7, 3.6, e, 39 - C.case.drop, 10, .15); b.add(M.nickel, new THREE.CylinderGeometry(.66, .66, .9, 24), -7.25 + q, Y, 4.3, 0, 0, -.72);
  }
  b.done(t);
}
