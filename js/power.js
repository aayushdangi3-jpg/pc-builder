/* Case, power supply and cables */
function buildPSU(root, C) {
  const P = psuPlace(C);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0)));
  const g = node(root, 'psu', C.psu.name, { at: P.at, quat: P.quat, ex: P.ex, pose: [0, .5, 0], view: [.35, .6, 1] });
  g.scale.set(...P.scale);
  const part = (id, nm, ex, make, o = {}) => { const n = node(o.in || g, id, nm, { ex, view: [.5, .6, 1], ...o }), b = new Batch(); make(b, n); b.done(n); return n; };
  const pw = C.psu, eff = (/gold|platinum|titanium|silver|bronze/i.exec(pw.eff) || ['STANDARD'])[0].toUpperCase(), tier = { GOLD: '#c9a227', PLATINUM: '#c3c7cc', TITANIUM: '#8d98a3', SILVER: '#aeb3b9', BRONZE: '#a9713f' }[eff] || '#d9dce0', lm = lineMark(pw.brand, pw.line), pi = pw.tone === 'w' ? '#2b2e33' : '#e4e6e9', pi2 = pw.tone === 'w' ? '#5d6168' : '#a6aab0';
  const badge80 = (c, x, y, h) => { c.fillStyle = tier; c.beginPath(); c.roundRect(x, y, h * 1.25, h, h * .12); c.fill(); txt(c, '80', x + h * .4, y + h * .36, h * .5, { f: 'Arial', w: 900, c: '#16181b' }); txt(c, 'PLUS', x + h * .93, y + h * .36, h * .2, { f: 'Arial', w: 900, c: '#16181b' }); c.fillStyle = '#16181b'; c.fillRect(x, y + h * .66, h * 1.25, h * .24); txt(c, eff, x + h * .625, y + h * .785, h * .17, { f: 'Arial', w: 800, c: tier }); };
  part('psu-cover', 'Top cover and grille', [0, 12, 0], (b, n) => {
    const s = rr(15, 16, .15); s.holes.push(hole(0, 0, 6.35)); b.ext(TH.case, s, .12, 0, 4.3, 0, H); for (const x of [-1, 1]) for (const y of [-1, 1]) b.screw(x * 6.9, 4.3, y * 7.4, .25, 'y');
    for (let r = 1.2; r < 6.6; r += .75) b.add(M.aluDark, new THREE.TorusGeometry(r, .055, 6, 56), 0, 4.24, 0, H); for (let i = 0; i < 4; i++) b.cyl(M.aluDark, .06, 12.9, 0, 4.18, 0, 'x', 6).add(M.aluDark, new THREE.CylinderGeometry(.06, .06, 12.9, 6), 0, 4.18, 0, H, 0, i * PI / 4);
    b.cyl(M.gloss, 1.5, .1, 0, 4.3, 0, 'y', 48).add(M.aluDark, new THREE.TorusGeometry(1.5, .06, 6, 56), 0, 4.34, 0, H); decal(n, 2.7, 2, (c, w, h) => brandMark(c, lm, w / 2, h / 2, w * .88, h * .7, '#d9dce0', { only: 1 }), [0, 4.36, 0], [-H, 0, 0], { s: 120, metal: .5 });
  });
  const fan = part('psu-fan', C.psu.f === 'SFX' ? '92 mm fan' : '135 mm fan', [0, 6.6, 0], b => {
    const s = rr(13.5, 13.5, .8); s.holes.push(hole(0, 0, 6.35)); b.ext(M.plastic, s, 2.2, 0, 4.05, 0, H, 0, 0, .06, 40); for (let i = 0; i < 4; i++) b.box(M.plastic, 5, .2, .4, Math.cos(i * H + .6) * 4, 2, Math.sin(i * H + .6) * 4, 0, 0, -(i * H + .6), 0);
  });
  const sp = new THREE.Group(), fb = new Batch(); fb.add(M.plastic2 || (M.plastic2 = new THREE.MeshPhysicalMaterial({ color: 0x17181b, roughness: .45, side: 2 })), bladeGeo(11, 1.9, 6.15, 1.5, { sweep: .6 }), 0, 0, 0, -H).cyl(M.plastic, 1.95, 1.6, 0, .05, 0, 'y', 40); fb.done(sp); sp.position.y = 3; fan.add(sp); PC.spin.push({ g: sp, v: 4, ax: 'y', n: g.userData.n });

  const bd = part('psu-board', 'Power circuit', [0, 0, 0], () => { }, { view: [.5, .7, 1] });
  part('psu-pcb', 'Main board', [0, -3, 0], b => { b.box(M.pcbGreen, 14, .16, 14, 0, -3.5, 0, 0); smdsY(b); }, { in: bd });
  part('psu-emi', 'EMI filter', [-3, 1, -6], b => {
    for (const x of [-4.6, -1.6]) { b.add(M.ferrite, new THREE.TorusGeometry(.95, .4, 12, 32), x, -2.05, -5.4); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = s * H - .75 + i * .19; b.add(M.coil, new THREE.TorusGeometry(.48, .075, 6, 16), x + Math.cos(a) * .95, -2.05 + Math.sin(a) * .95, -5.4, H, a, 0, 0); } }
    b.box(M.yellow, 1.9, 1.5, .8, 1.2, -2.6, -5.4, .06).box(M.yellow, 1.6, 1.3, .7, -3.2, -2.7, -3.7, .06); for (let i = 0; i < 3; i++) b.cyl(M.blue, .42, .22, 3.2 + i * 1.1, -2.7, -5.6, 'z', 20); b.box(M.black, .6, 1, 2, 6.2, -2.9, -5, .04);
  }, { in: bd });
  part('psu-pfc', 'PFC inductor and bridge', [-6, 2, 0], b => {
    b.add(M.ferrite, new THREE.TorusGeometry(1.35, .62, 14, 36), -4.9, -1.35, -1); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; b.add(M.coil, new THREE.TorusGeometry(.74, .1, 7, 18), -4.9 + Math.cos(a) * 1.35, -1.35 + Math.sin(a) * 1.35, -1, H, a, 0); }
    b.box(M.alu, .3, 4, 4.6, -2.3, -1.4, -.6, .03); for (let i = 0; i < 6; i++) b.box(M.alu, .9, 3.4, .12, -2.6, -1.5, -2.6 + i * .8, .02); for (let i = 0; i < 3; i++) b.box(M.chip, .4, 1.6, 1.2, -1.95, -1.8, -2 + i * 1.5, .03);
  }, { in: bd });
  part('psu-bulk', 'Bulk capacitors', [6, 3, -3], (b, n) => {
    for (const z of [-3.2, .3]) { b.cyl(M.heat, 1.6, 4.6, 4.9, -1.1, z, 'y', 40).cyl(M.alu, 1.5, .04, 4.9, 1.21, z, 'y', 40).box(M.black, 1.6, .02, .06, 4.9, 1.235, z, 0).box(M.black, .06, .02, 1.6, 4.9, 1.235, z, 0); decal(n, 2.2, 2.4, (c, w, h) => { txt(c, '420V', w / 2, h * .35, h * .2, { f: 'Arial', c: '#e9d9a4' }); txt(c, '680µF', w / 2, h * .6, h * .18, { f: 'Arial', c: '#e9d9a4', w: 500 }); }, [4.9, -.9, z + 1.62]); }
  }, { in: bd });
  part('psu-xfmr', 'LLC transformer', [0, 5, 1], b => {
    b.box(M.ferrite, 3.4, .8, 2.6, 1, .1, .8, .08).box(M.ferrite, 3.4, .8, 2.6, 1, -2.7, .8, .08).box(M.ferrite, .7, 2.6, 2.6, -.4, -1.3, .8, .05).box(M.ferrite, .7, 2.6, 2.6, 2.4, -1.3, .8, .05); b.box(M.yellow, 2, 1.95, 3.6, 1, -1.3, .8, .4); for (let i = 0; i < 5; i++) b.box(M.coil, 2.05, .18, 3.7, 1, -2 + i * .35, .8, .08);
    b.box(M.ferrite, 1.7, 1.7, 1.6, 1.2, -2.4, -2.8, .06).box(M.yellow, 1.1, 1.2, 2, 1.2, -2.4, -2.8, .15);
  }, { in: bd });
  part('psu-secondary', '12 V output stage', [0, 2.6, 6], b => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) b.cyl(j ? M.steel : M.heat, .42, j ? 1.1 : 1.9, -4.2 + i * 1.2, j ? -2.85 : -2.45, 4.1 + j * 1.05, 'y', 24).cyl(M.alu, .39, .03, -4.2 + i * 1.2, j ? -2.29 : -1.49, 4.1 + j * 1.05, 'y', 24);
    b.box(M.alu, 7, 3, .25, .6, -1.9, 3.1, .03); for (let i = 0; i < 9; i++) b.box(M.alu, .1, 2.6, .8, -2.5 + i * .78, -1.8, 3.4, 0); b.box(M.pcbGreen, .14, 3.2, 3.4, -5.4, -1.8, 3.6, 0).box(M.chip, .1, 1, 1, -5.28, -1.6, 3.6, .01).box(M.choke, 1.2, 1.2, 1.2, 5.4, -2.7, 4, .1);
  }, { in: bd });

  const face = (b, z, make) => { const s = rr(14.9, 8.4, .1); make(s); b.ext(TH.case, s, .12, 0, 0, z - .06); };
  const sock = [[-5.5, 1.9, 6], [-2.6, 1.9, 4], [0, 1.9, 4], [2.6, 1.9, 4], [5.4, 1.9, 4], [-4.6, -1.2, 10], [1.2, -1.2, 4], [4.4, -1.2, 6]];
  part('psu-modular', 'Modular output panel', [0, 0, 11], (b, n) => {
    b.box(M.pcbGreen, 14, 7, .16, 0, -.1, 7.1, 0); for (const [x, y, c] of sock) { b.box(M.plastic, c * .42 + .3, 1.2, 1, x, y, 7.75, .05); for (let i = 0; i < c; i++) for (const s of [-1, 1]) b.box(M.black, .33, .33, .03, x + (i - (c - 1) / 2) * .42, y + s * .22, 8.25, 0).box(M.gold, .1, .1, .04, x + (i - (c - 1) / 2) * .42, y + s * .22, 8.25, 0); }
  });
  part('psu-labels', 'Socket labels', [0, 0, 13], (b, n) => { const S = [['SATA / DRIVES', -5.4, 2.95], ['CPU / PCIe', 1.4, 2.95], ['MOTHERBOARD', -4.6, -.25], ['CPU / PCIe', 1.2, -.25], ['SATA / DRIVES', 4.6, -.25]]; decal(n, 14.6, 8.2, (c, w, h) => { for (const [t, x, y] of S) txt(c, t, w / 2 + x * 80, h / 2 - y * 80, 26, { f: 'Arial', w: 600, c: pi2 }); c.strokeStyle = pi2; c.lineWidth = 2; for (const [x, y, k] of sock) c.strokeRect(w / 2 + (x - k * .21 - .3) * 80, h / 2 - (y + .74) * 80, (k * .42 + .6) * 80, 1.48 * 80); brandMark(c, lm, w * .97, h * .93, w * .3, h * .07, pi2, { a: 'right' }); txt(c, 'USE ONLY THE CABLES SUPPLIED WITH THIS UNIT', w * .03, h * .93, 20, { a: 'left', f: 'Arial', w: 500, c: pi2 }); }, [0, 0, 8.01]); }, { info: say('psu-labels', 'Which cable goes where.', 'Printed next to each socket. Modular cables are not standard between brands, so a cable from another supply can destroy parts.') });
  part('psu-inlet', 'Mains inlet and switch', [0, 0, -7], (b, n) => {
    face(b, -7.94, s => { s.holes.push(slot(-4.6, -1.4, 4.7, 2.5, .3)); for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) { const X = -6.6 + x * .86 + (y % 2) * .43, Y = -3.6 + y * .87; if (X < -1.7 && Y < .6 || X > 6.9) continue; s.holes.push(hole(X, Y, .34)); } });
    b.box(M.plastic, 2.7, 2.3, 1.4, -5.5, -1.4, -7.5, .12).box(M.black, 2.2, 1.6, .1, -5.5, -1.4, -8.2, .02); for (const x of [-.6, 0, .6]) b.box(M.nickel, .14, .6, .5, -5.5 + x, -1.4 + (x ? 0 : .3), -8.15, 0); b.box(M.plastic, 1.5, 2.3, .8, -3.2, -1.4, -7.8, .08).box(M.black, 1.1, 1.7, .3, -3.2, -1.4, -8.2, .08, .14); decal(n, .9, 1.4, (c, w, h) => { txt(c, 'I', w / 2, h * .26, h * .3, { f: 'Arial' }); txt(c, 'O', w / 2, h * .76, h * .3, { f: 'Arial' }); }, [-3.2, -1.4, -8.38], [.14, PI, 0]); for (const [x, y] of [[-6.9, 3.6], [6.9, 3.6], [-6.9, -3.6], [6.9, -1]]) b.screw(x, y, -7.99, .24, 'z', -1); decal(n, 2.4, .5, (c, w, h) => txt(c, '100-240 V~  50/60 Hz', w / 2, h / 2, h * .42, { f: 'Arial', w: 600, c: pi2 }), [-5.4, .18, -8.015], [0, PI, 0]);
  }, { view: [-.4, .4, -1] });
  part('psu-shell', 'Steel housing', [0, -6.5, 0], (b, n) => {
    b.box(TH.case, 15, .12, 16, 0, -4.24, 0, .02); for (const s of [-1, 1]) b.box(TH.case, .12, 8.4, 16, s * 7.44, 0, 0, .02); face(b, 7.94, s => { for (const [x, y, c] of sock) s.holes.push(slot(x, y, c * .42 + .4, 1.3, .08)); });
    for (const sd of [1, -1]) decal(n, 13, 6, (c, w, h) => { const p = C.psu, i = pi, i2 = pi2; brandMark(c, lm, w * .045, h * .15, w * .5, h * .17, i2, { a: 'left' }); badge80(c, w * .8, h * .6, h * .3); fitTxt(c, p.line, w * .04, h * .42, h * .26, w * .9, { a: 'left', f: 'Arial', w: 900, c: i }); txt(c, p.w + ' W', w * .04, h * .7, h * .17, { a: 'left', f: 'Arial', w: 700, c: i }); txt(c, `${p.eff}   ${['CABLES ATTACHED', 'SEMI-MODULAR', 'FULLY MODULAR'][p.mod]}`.toUpperCase(), w * .045, h * .88, h * .07, { a: 'left', f: 'Arial', w: 600, c: i2 }); }, [sd * 7.51, 0, 0], [0, sd * H, P.flip ? PI : 0], {});
    decal(n, 13, 12, (c, w, h) => { c.fillStyle = pw.tone === 'w' ? '#f1f2f3' : '#16181b'; c.fillRect(0, 0, w, h); const i = pi, L = (y, x0 = .04, x1 = .96) => { c.fillStyle = pi2; c.fillRect(w * x0, h * y, w * (x1 - x0), 2); }; brandMark(c, lm, w * .04, h * .08, w * .5, h * .08, i, { a: 'left' }); fitTxt(c, pw.line, w * .04, h * .18, h * .06, w * .7, { a: 'left', f: 'Arial', w: 800, c: i }); badge80(c, w * .8, h * .04, h * .15); L(.24); txt(c, 'SWITCHING POWER SUPPLY', w * .04, h * .28, h * .03, { a: 'left', f: 'Arial', w: 600, c: pi2 }); L(.32);
      for (const [y, t, v] of [[.37, 'AC INPUT', '100-240 V~   50/60 Hz'], [.45, 'DC OUTPUT', '+3.3V   +5V   +12V   -12V   +5VSB'], [.53, '+12V, UP TO', '≈ ' + (pw.w / 12).toFixed(1) + ' A'], [.61, 'TOTAL POWER', pw.w + ' W']]) { txt(c, t, w * .04, h * y, h * .034, { a: 'left', f: 'Arial', w: 600, c: pi2 }); txt(c, v, w * .3, h * y, h * .04, { a: 'left', f: 'Arial', w: 700, c: i }); L(y + .04); }
      txt(c, '⚠  DO NOT OPEN. HIGH VOLTAGE INSIDE, EVEN WHEN UNPLUGGED.', w * .04, h * .72, h * .03, { a: 'left', f: 'Arial', w: 700, c: '#e0a52a' }); barcode(c, w * .04, h * .78, w * .4, h * .1, pw.w, i); txt(c, pw.mpn || pw.line, w * .04, h * .92, h * .03, { a: 'left', f: 'Arial', w: 500, c: pi2 }); cert(c, w * .52, h * .83, h * .06, pi2); qr(c, w * .84, h * .78, h * .12, 4, pw.tone === 'w' ? '#16181b' : '#e4e6e9', pw.tone === 'w' ? '#f1f2f3' : '#16181b'); }, [0, -4.31, 0], [H, 0, 0], { solid: true, s: 60 });
    for (const x of [-6.9, 6.9]) for (const z of [-7.2, 7.2]) b.screw(x, -4.3, z, .2, 'y', -1);
  }, { view: [1, .4, .5] });
}
function smdsY(b) { const R = rng(17); for (let i = 0; i < 160; i++) b.box(R() < .6 ? M.smd : M.smdDark, .12 + R() * .14, .07, .1, -6.6 + R() * 13.2, -3.39, -6.6 + R() * 13.2, 0); for (let i = 0; i < 260; i++) b.add(M.solder, new THREE.SphereGeometry(.07, 5, 3), -6.6 + R() * 13.2, -3.59, -6.6 + R() * 13.2); }

function cutWire(g, at) {
  const w = node(g, 'cable-wire', 'Inside one wire (enlarged)', { at, ex: [16, 6, 6], only: true, view: [.5, .4, 1] });
  const part = (k, nm, ex, make) => { const n = node(w, 'wire-' + k, nm, { ex: [ex, 0, 0], view: [.6, .4, 1] }), b = new Batch(); make(b); b.done(n); };
  part('copper', 'Copper strands', 8, b => { const at = [[0, 0]]; for (let i = 0; i < 6; i++) at.push([Math.cos(i * PI / 3) * .3, Math.sin(i * PI / 3) * .3]); for (let i = 0; i < 12; i++) at.push([Math.cos(i * PI / 6) * .58, Math.sin(i * PI / 6) * .58]); for (const [y, z] of at) { const p = [], r = Math.hypot(y, z), a = Math.atan2(z, y); for (let i = 0; i <= 14; i++) p.push([-5 + i * .92, r * Math.cos(a + i * .16), r * Math.sin(a + i * .16)]); b.tube(M.copper, p, .145, 40, 8); } });
  part('jacket', 'PVC insulation', 0, b => b.add(M.rubber, new THREE.CylinderGeometry(1, 1, 8.5, 40, 1, true), -1.2, 0, 0, 0, 0, H).ring(M.rubber, 1, .74, .1, 3.05, 0, 0, 'x', 40).ring(M.rubber, 1, .74, .1, -5.4, 0, 0, 'x', 40));
  part('sleeve', 'Woven PET sleeve', -8, b => { const c = new THREE.CylinderGeometry(1.14, 1.14, 5.5, 40, 1, true), u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 16, u.getY(i) * 13); b.add(M.sleeve, c, -2.7, 0, 0, 0, 0, H).ring(M.sleeve, 1.14, 1.02, .08, 0, 0, 0, 'x', 40).ring(M.sleeve, 1.14, 1.02, .08, -5.45, 0, 0, 'x', 40); });
}
