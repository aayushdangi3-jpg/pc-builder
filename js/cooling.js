/* RGB fans, 360 mm radiator, pump head and tubes */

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
  const W = C.cooler, look = W.lcd ? 'lcd' : W.brand === 'ARCTIC' ? 'arctic' : /DeepCool|MSI|Thermalright|Fractal|ID-COOLING|Montech|Thermaltake/.test(W.brand) ? 'square' : 'round', BODY = W.tone === 'w' ? cm('fanW', 0xe4e6e9, 0, .45) : M.plastic, INK = W.tone === 'w' ? '#33363b' : '#d9dce0', LED = W.rgb ? M.rgb : M.grey;
  const a = node(root, 'aio', W.name, { ex: [0, 3, 40], view: [.5, .3, 1] });
  const p = node(a, 'pump', 'Pump head', { at: [MB[0] + C.mobo.cx, 30.45, 1.62], ex: [-6, 0, 3], view: [.75, .45, 1], xview: [1, .4, .55] });
  const part = (k, nm, ex, make) => { const n = node(p, 'pump-' + k, nm, { ex: [0, 0, ex], view: [.7, .5, 1] }), b = new Batch(); make(b, n); b.done(n); return n; };

  part('display', look === 'lcd' ? 'Cap with display' : 'Pump cap', 8, (b, n) => {
    if (look === 'arctic') { b.box(BODY, 7.8, 9.4, 1.5, 0, .5, 3.9, .5); b.ring(M.black, 2.2, 1.9, .2, 0, 2.6, 4.62, 'z', 40).add(cm('bladeK', 0x1b1c1f, 0, .42, { side: 2 }), bladeGeo(7, .6, 1.85, .5, { sweep: .5 }), 0, 2.6, 4.6).cyl(M.black, .65, .3, 0, 2.6, 4.7, 'z', 24); decal(n, 5, 1.1, (c, w, h) => txt(c, 'ARCTIC', w / 2, h / 2, h * .7, { f: 'Arial', w: 700, ls: 6, c: INK }), [0, -2.3, 4.66]); return; }
    if (look === 'square') { b.box(BODY, 7.2, 7.2, .5, 0, 0, 4, .2).box(M.gloss, 6.4, 6.4, .1, 0, 0, 4.24, .04); decal(n, 6, 2, (c, w, h) => fitTxt(c, W.brand.toUpperCase(), w / 2, h / 2, h * .42, w * .9, { f: 'Arial', w: 800 }), [0, 0, 4.3], [0, 0, 0], { glow: W.rgb ? 1.1 : 0 }); return; }
    if (look === 'round') { b.ring(BODY, 3.55, 3.05, .3, 0, 0, 4.05, 'z', 64).cyl(M.lens, 3.08, .2, 0, 0, 4.05, 'z', 64); if (W.rgb) for (let i = 0; i < 3; i++) b.ring(M.rgbDim, 2.9 - i * .28, 2.84 - i * .28, .02, 0, 0, 4.16, 'z', 64); decal(n, 4, 1.2, (c, w, h) => fitTxt(c, W.brand.toUpperCase(), w / 2, h / 2, h * .6, w * .92, { f: 'Arial', w: 800, ls: 3 }), [0, 0, 4.18], [0, 0, 0], { glow: W.rgb ? 1 : 0 }); return; }
    b.ring(BODY, 3.55, 2.7, .3, 0, 0, 4.05, 'z', 64).cyl(M.lens, 2.75, .2, 0, 0, 4.05, 'z', 64);
    decal(n, 5.2, 5.2, (c, w) => {
      c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 2, 0, 7); c.fillStyle = '#05070a'; c.fill();
      c.lineWidth = w * .035; c.lineCap = 'round'; c.strokeStyle = '#23272e'; c.beginPath(); c.arc(w / 2, w / 2, w * .4, PI * .75, PI * 2.25); c.stroke();
      c.strokeStyle = '#ff9db0'; c.beginPath(); c.arc(w / 2, w / 2, w * .4, PI * .75, PI * 1.45); c.stroke();
      txt(c, '47°', w * .52, w * .5, w * .32, { w: 600, f: 'Arial' }); txt(c, 'CPU', w / 2, w * .28, w * .08, { w: 600, f: 'Arial', c: '#aab' }); txt(c, C.cpu.name.replace(/^(Ryzen \d|Core Ultra \d) /, ''), w / 2, w * .74, w * .075, { w: 600, f: 'Arial', c: '#aab' });
    }, [0, 0, 4.17], [0, 0, 0], { glow: 1.1, rough: .1, s: 100 });
  });
  part('ring', W.rgb ? 'LED ring' : 'Trim ring', 5.6, b => { if (look === 'square') b.ext(LED, holes(rr(7.3, 7.3, .5), rr(6.8, 6.8, .4, 0, 0, THREE.Path)), .2, 0, 0, 3.55); else if (look !== 'arctic') b.ring(LED, 3.62, 3.35, .32, 0, 0, 3.7, 'z', 64); b.ring(M.pcb, 3.4, 2.4, .08, 0, 0, 3.6, 'z', 48); smds(b, -3, -3, 3, 3, 3.64, 60, 4, [[-2.4, -2.4, 2.4, 2.4]]); });
  part('motor', 'Motor and impeller', 3, b => {
    b.ring(M.steel, 1.7, 1.3, 1.1, 0, 0, 2.7, 'z', 40);
    for (let i = 0; i < 6; i++) { const t = i * PI / 3; for (let k = 0; k < 5; k++) b.box(M.coil, .08, .6, .85, Math.cos(t) * (.65 + k * .1), Math.sin(t) * (.65 + k * .1), 2.7, .02, 0, 0, t); }
    b.cyl(M.steel, .12, 1.7, 0, 0, 2.2, 'z', 12); b.cyl(M.white, 1.35, .12, 0, 0, 1.75, 'z', 40);
    for (let i = 0; i < 7; i++) { const t = i * PI * 2 / 7; b.box(M.white, 1.0, .1, .45, Math.cos(t) * .8, Math.sin(t) * .8, 1.5, .02, 0, 0, t + .5); }
  });
  part('housing', 'Pump housing', 0, b => {
    if (look === 'square' || look === 'arctic') b.ext(BODY, holes(rr(7.2, 7.2, .7), hole(0, 0, 3.2)), 2.4, 0, 0, .9, 0, 0, 0, .06); else b.ring(BODY, 3.6, 3.2, 2.8, 0, 0, 2.1, 'z', 64); b.ring(M.plastic, 3.45, 1.9, .2, 0, 0, 1.2, 'z', 48);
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
    b.tube(M.tubeSleeve, [[-7.5 + q, Y, 4], [-6.3 + q, Y, 5.5], [-3.9 + q, Y + .2, 7.6], [m(.32), Y + .4, 9 + (z - 10) * .5], [m(.7), Y + 1.8, z], [m(.94), Y + 5, z], [e, 39.2 - C.case.drop, z], [e, 41.2 - C.case.drop, z]], .56, 90, 16);
    b.cyl(M.nickel, .66, .9, e, 40.8 - C.case.drop, z, 'y', 24); b.add(M.nickel, new THREE.CylinderGeometry(.66, .66, .9, 24), -7.25 + q, Y, 4.3, 0, 0, -.72);
  }
  b.done(t);
}
