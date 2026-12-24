/* GeForce RTX 5090 Founders Edition: 304 x 137 x 40 mm, two slots, fans towards +z, slot edge towards -y */
function buildGPU(root, C, at) {
  const W = 30.4, HH = 13.7, CX = 8.3, R = 6.05;
  const g = node(root, 'gpu', C.gpu.name, { at, rot: [H, 0, 0], ex: [2, -5, 30], pose: [-.12, -.25, 0], view: [.3, .3, 1], xview: [1, .42, .75] });
  const part = (id, nm, z, make, o = {}) => { const n = node(o.in || g, id, nm, { ex: [0, 0, z * 1.7], view: [.45, .4, 1], ...o }), b = new Batch(); make(b, n); b.done(n); return n; };
  const bow = () => { // the hourglass centre piece that sits between the two fan openings
    const s = new THREE.Shape(), t = HH / 2 - .3; s.moveTo(-CX, t); s.lineTo(CX, t); s.lineTo(CX, R); s.absarc(CX, 0, R, H, PI * 1.5, false); s.lineTo(CX, -t); s.lineTo(-CX, -t); s.lineTo(-CX, -R); s.absarc(-CX, 0, R, -H, H, false); return s;
  };
  const band = () => holes(rr(W, HH, 1), rr(W - .6, HH - .6, .8, 0, 0, THREE.Path));
  const trim = (b, z) => { for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 24; i++) { const a = H + PI * i / 24; p.push([s * (CX + Math.cos(a) * R), Math.sin(a) * R, z]); } b.tube(M.sinkHi, p, .055, 60, 6); } };

  part('gpu-shroud', 'Front frame', 10, (b, n) => {
    b.ext(M.gun, band(), 1.98, 0, 0, .02, 0, 0, 0, .1).ext(M.gun, bow(), .22, 0, 0, 1.76, 0, 0, 0, .04, 48); trim(b, 1.97); for (const s of [-1, 1]) for (const y of [-1, 1]) b.cyl(M.sinkHi, .14, .03, s * 2.2, y * 5.7, 1.99, 'z', 20).cyl(M.black, .06, .04, s * 2.2, y * 5.7, 1.99, 'z', 6); for (let i = 0; i < 9; i++) b.box(M.black, .5, .03, .16, -13 + i * .8, HH / 2 + .002, .55, 0); b.box(M.rgbDim, 3.4, .03, .05, 4.6, HH / 2 + .003, 1.5, 0);
    decal(n, 7, .8, (c, w, h) => cardEdge(c, w, h, C.gpu, '#fff'), [9.6, HH / 2 + .012, 1], [-H, 0, 0], { glow: 1.5 });
    decal(n, 3.6, 1.1, (c, w, h) => { txt(c, C.gpu.name.split(' ')[1], w * .3, h / 2, h * .5, { f: 'Arial', w: 700, c: '#c9ccd1' }); txt(c, C.gpu.name.replace(/ \d+ GB/, '').split(' ').slice(2, 4).join(' '), w * .72, h / 2, h * .5, { f: 'Arial', w: 400, c: '#c9ccd1' }); }, [0, 0, 1.99], [0, 0, 0], { metal: .8, rough: .3 });
  });
  const fans = part('gpu-fans', 'Twin axial fans', 6.2, () => { });
  for (const s of [-1, 1]) {
    const sp = new THREE.Group(), b = new Batch(); sp.position.set(s * CX, 0, 1.05); fans.add(sp);
    b.add(PC.M.gpuBlade || (PC.M.gpuBlade = new THREE.MeshPhysicalMaterial({ color: 0x1b1c1f, roughness: .42, side: 2 })), bladeGeo(7, 1.85, 5.6, 1.15, { sweep: .75, frac: .9, camber: .1 }));
    b.ring(M.gpuBlade, 5.72, 5.58, 1.0, 0, 0, 0, 'z', 64).cyl(M.plastic, 1.9, 1.2, 0, 0, .08, 'z', 48, 1.86).ring(M.sinkHi, 1.62, 1.55, .02, 0, 0, .69, 'z', 48).cyl(M.gun, 1.5, .02, 0, 0, .69, 'z', 48);
    b.done(sp); PC.spin.push({ g: sp, v: s * 6, n: g.userData.n });
    const m = new Batch(); m.ring(M.pcb, 1.6, .4, .08, s * CX, 0, .3).cyl(M.steel, .12, .9, s * CX, 0, .5, 'z', 10); m.done(fans);
  }

  const hs = part('gpu-cooler', 'Vapor chamber cooler', 2.6, () => { }, { view: [.5, .4, 1], xview: [1, .3, .45] });
  part('gpu-fins', 'Fin stacks', 5, b => {
    const y1 = 6.4, fin = (x, a, c, z0, z1) => { if (c - a > .1 && z1 > z0) b.box(M.fin, .035, c - a, z1 - z0, x, (a + c) / 2, (z0 + z1) / 2, 0); };
    for (let x = -14.75; x <= 14.8; x += .19) {
      const d = Math.abs(x) - CX, zb = Math.abs(x) < 5.1 ? -.5 : x < -12.6 ? -.4 : -1.75, k = Math.abs(d) < 6 ? Math.sqrt(36 - d * d) : 0;
      fin(x, -y1, y1, zb, k ? .28 : 1.72); if (k) { fin(x, k, y1, .28, 1.72); fin(x, -y1, -k, .28, 1.72); }
    }
  }, { in: hs });
  part('gpu-pipes', 'Heat pipes', 0, b => {
    for (let i = 0; i < 6; i++) { const y = -4.7 + i * 1.88; b.add(M.nickel, new THREE.CapsuleGeometry(.29, 25.6, 6, 16), .9, y, -.42 - (i % 2) * .02, 0, 0, H); }
  }, { in: hs });
  part('gpu-vapor', '3D vapor chamber', -5, b => {
    b.box(M.copper, 9.7, 11, .3, 0, 0, -.72, .08); b.box(M.copper, 3.4, 2.9, .12, 0, 0, -.9, .02);
    for (const x of [-1, 1]) for (const y of [-1, 1]) { b.cyl(M.steel, .2, .5, x * 2.75, y * 2.75, -1.0, 'z', 16); b.screw(x * 4.5, y * 5.2, -.56, .18); }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.box(M.silicone, 1.25, 1.35, .08, s * 3.45, -3 + i * 1.5, -.92, .01);
  }, { in: hs });
  part('gpu-metal', 'Liquid metal', .6, b => { b.box(M.liquid, 3.05, 2.4, .035, 0, 0, -1.0, .015); const s = rr(3.7, 3.1, .15); s.holes.push(slot(0, 0, 3.2, 2.6, .1)); b.ext(M.rubber, s, .1, 0, 0, -1.08); });

  /* ---- circuit board ---- */
  const pcb = part('gpu-pcb', 'Main circuit board', -2.4, () => { }, { view: [.35, .45, 1] }), Z = -1.27;
  gpuPCB(pcb, C, { w: 9.9, h: 11.3, cx: 0, Z, top: 6.87, px: 0 });
  part('gpu-pcie', 'PCIe 5.0 connector board', -4.8, b => {
    b.box(M.pcb, 9.2, 1.75, .15, -5.85, -6.55, Z - .08, 0); b.box(M.pcb, 7.1, .5, .15, -4.85, -7.35, Z - .08, 0).box(M.pcb, 1.1, .5, .15, -9.75, -7.35, Z - .08, 0);
    for (let i = 0; i < 82; i++) { if (i === 11 || i === 12) continue; const x = -10.2 + i * .108; for (const s of [-1, 1]) b.box(M.gold, .07, .42, .012, x, -7.36, Z - .08 + s * .08, 0); }
    b.box(M.chip, 7.6, .5, .22, -5, -5.95, Z + .1, .03); smds(b, -10.2, -6.95, -1.5, -6.3, Z, 60, 5);
  }, { ex: [0, -4, -4.6] });
  part('gpu-io', 'Bracket and display outputs', 0, b => {
    const s = rr(4.05, 12.2, .15); s.holes.push(slot(-.95, -3.9, 1, 1.8, .08), slot(-.95, -1.5, 1, 1.8, .08), slot(-.95, .9, 1, 1.8, .08), slot(-.95, 3.3, .9, 1.7, .08));
    for (let i = 0; i < 9; i++) s.holes.push(slot(1.05, -4.6 + i * 1.12, 1.3, .55, .2));
    b.ext(M.zinc, s, .1, -15.22, 0, 0, 0, -H, 0); b.box(M.zinc, 1.2, .1, 4.05, -14.75, 6.15, 0, .02);
    b.box(M.pcb, 1.6, 11, .14, -14.1, 0, Z - .08, 0);
    [-3.9, -1.5, .9, 3.3].forEach((y, i) => { b.box(M.zinc, 1.5, 1.66, .75, -14.5, y, -.93, .03); b.box(M.black, .1, 1.45, .52, -15.24, y, -.93, .02); b.box(M.black, .3, 1.2, .16, -15.22, y, -.93 + (i === 3 ? 0 : .06), .01); for (let k = 0; k < 9; k++) b.box(M.gold, .12, .05, .03, -15.3, y - .5 + k * .125, -.84, 0); });
  }, { ex: [-6.5, 0, 0], view: [-1, .3, .5] });
  part('gpu-back', 'Rear frame', -10, (b, n) => {
    b.ext(M.gun, band(), 1.98, 0, 0, -2, 0, 0, 0, .1).ext(M.gun, bow(), .22, 0, 0, -1.98, 0, 0, 0, .04, 48); trim(b, -1.97);
    for (const s of [-1, 1]) for (const y of [-1, 1]) b.screw(s * 2.2, y * 5.6, -1.98, .2, 'z', -1);
    decal(n, 5, 1.3, (c, w, h) => txt(c, C.gpu.name.replace('GeForce ', '').replace(/ \d+ GB/, ''), w / 2, h / 2, h * .55, { f: 'Arial', w: 700, c: '#d5d8dc' }), [0, 0, -2.0], [PI, 0, 0], { metal: .8, rough: .3 });
    decal(n, 4.2, 1, (c, w, h) => brandMark(c, 'NVIDIA', w / 2, h / 2, w * .9, h * .8, '#b9bdc3'), [0, -4.2, -2.0], [PI, 0, 0], { metal: .8, rough: .3 }); decal(n, 4, .5, (c, w, h) => cert(c, w * .22, h / 2, h * .7, '#8b9097'), [0, 4.4, -2.0], [PI, 0, 0]);
  }, { view: [.4, .4, -1] });
}
function dieFace(n, w, h, map, at) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map, metalness: .75, roughness: .2, iridescence: .8, iridescenceIOR: 1.7, polygonOffset: true, polygonOffsetFactor: -1 })); m.position.set(...at); m.receiveShadow = true; n.add(m); return m;
}
