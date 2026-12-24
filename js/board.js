/* Motherboard, processor, memory, SSD. Board lies in xy, parts face +z. */
const NOTCH = { 5: .25, 4: .55, 3: 1.35 }; // where the key sits, off centre
const MB = [-10.4, 23.25, .7]; // board corner is the same for every size

const ACC = { ROG: 0xc4142b, TUF: 0xc9a227, AORUS: 0xe06a10, EAGLE: 0x8a9097, AERO: 0xb9bec4, TAICHI: 0xb18a4a, TOMAHAWK: 0x8e959c, MORTAR: 0x8e959c, CARBON: 0xb8952f, PHANTOM: 0xb3202a, 'STEEL LEGEND': 0x9aa7b5, CHALLENGER: 0x4f7fb0, PROART: 0xb69b6b };
const accOf = m => cm('acc' + (ACC[m.label] || 0x7c8289), ACC[m.label] || 0x7c8289, .5, .4);
function buildBoard(root, C) {
  const m = C.mobo, CPUXY = [m.cx, 7.2], yb = 15.25 - m.h, xr = -12.2 + m.w, HL = boardHoles(m), big = m.f !== 'ITX', dy = m.f === 'mATX' ? 6.1 : 0;
  const smd = (b, x0, y0, x1, y1, z, n, s, a) => { y0 = Math.max(y0 + (y0 < -8 ? dy : 0), yb + .3); y1 = y1 < -8 ? y1 + dy : y1; x1 = Math.min(x1, xr - .3); if (x1 > x0 + .5 && y1 > y0 + .5) smds(b, x0, y0, x1, y1, z, n, s, a); };
  const g = node(root, 'mobo', m.name, { at: MB, ex: [0, 0, 11], view: [.35, .2, 1], xview: [.9, .35, .9] });
  const part = (k, nm, z, make, o = {}) => { const n = node(g, 'mobo-' + k, nm, { ex: [0, 0, z], view: [.45, .4, 1], ...o }), b = new Batch(); make(b, n); b.done(n); return n; };
  const SN = boardSkin(m), SK = SN ? SN.mat : TH.sink, PW = m.white || SN && SN.pcb, AC = SN ? cm('bacc' + SN.acc, SN.acc, .55, .4) : accOf(m); const Z = .08, lm = lineMark(m.brand, m.line), beast = dragonLine(m.brand, m.line), LIT = /ROG|AORUS|CARBON|EDGE|TAICHI|PHANTOM|NOVA|GODLIKE|ACE|AERO|STEEL/.test(m.label), top = /ROG|GODLIKE|ACE|TAICHI|CARBON|UNIFY|NOVA/.test(m.label) || /MASTER|XTREME|HERO|APEX|EXTREME/i.test(m.line), INK = m.white ? '#33363b' : SN ? SN.ink : m.tone === 's' ? '#33363b' : '#d9dce0', GO = '#c4c8cd';

  part('pcb', 'Circuit board', -4, (b, n) => {
    const s = rr(m.w, m.h, .25, (xr - 12.2) / 2, (yb + 15.25) / 2); for (const [x, y] of HL) s.holes.push(hole(x, y, .2)); b.ext(M.pcbEdge, s, .15, 0, 0, -.08);
    const tex = pcbTex(m.w, m.h, 64, PW ? '#c9ccd0' : '#0d0f12', PW ? '#b4b8bd' : '#1f262b', 42, 5), c = tex.image.getContext('2d'), k = 64, X = x => (x + 12.2) * k, Y = y => (15.25 - y) * k;
    c.strokeStyle = '#8d9298'; c.lineWidth = 1.5; const T = (t, x, y, p = 14, o = {}) => txt(c, t, X(x), Y(y), p, { f: 'Arial', c: '#9aa0a6', ...o });
    T('DDR' + m.ddr, 6.6, .0); T('PCIEX16_1', -1.4, -2.05, 12); if (big) T(m.logo, dy ? -9.6 : -1.3, dy ? -3.2 : -13.7, dy ? 30 : 46, { w: 800, ls: 6, c: '#5d646b' }); T('ATX 24P', 10.3, 1.7, 11); T('CPU_FAN', 4, 14.5, 10); if (m.m2.length) T('M.2_1', 3.6, 2.8, 10); T('AUDIO', -9.8, -10.6, 11);
    if (big) { brandMark(c, m.brand, X(-1.3), Y(dy ? -4.6 : -15), 240, 34, '#6d747b'); T(m.line, 6.5, dy ? -8.6 : -14.4, 12); for (const [t, x, y] of [['CPU_OPT', 6.4, 14.5], ['SYS_FAN1', 9.6, 12.2], ['ARGB_1', 10.9, 9.5], ['JRGB1', 10.9, 8.3], ['U32G2_C', 10.9, -.6], ['SATA6G', 10.2, -2], ['CLR_CMOS', 3.6, -14 + dy], ['COM1', -5, -14.4 + dy], ['TPM', -3, -14.4 + dy], ['F_PANEL', 10, -13.9 + dy], ['USB_1', 5.2, -14.4 + dy], ['SYS_FAN2', -4.9, -13 + dy]]) T(t, x, y, 9); }
    T('PCIe ' + m.slotGen + '.0 x16', -4.6, -2.05, 10); for (let i = 0; i < m.dimm.length; i++) T('DIMM_' + (m.dimm.length > 2 ? ['A1', 'A2', 'B1', 'B2'][i] : 'AB'[i] + '1'), m.dimm[i], 15.05, 9); c.strokeStyle = '#7d848b'; c.lineWidth = 1; for (const [x, y, w, h] of [[-5.4, 3.7, 7.4, 7.2], [xr - 1.8, 2.2, 1.7, 5.5]]) c.strokeRect(X(x), Y(y + h), w * k, h * k);
    if (SN && SN.slash) for (const [x, y, l] of [[-9.6, -1, 2.4], [-8.2, -4, 3], [-9.4, -9.4, 2.6], [-1.8, -10.6, 2.4], [3.4, -9, 2.4], [6.4, .4, 2]]) { c.strokeStyle = '#d5d8dc'; c.lineCap = 'round'; c.lineWidth = 22; c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x + l * .7), Y(y + l * .7)); c.stroke(); c.lineCap = 'butt'; }
    for (const [x, y] of HL) { c.fillStyle = '#a9adb2'; c.beginPath(); c.arc(X(x), Y(y), 25, 0, 7); c.fill(); }
    c.strokeStyle = '#c39a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(-7.6), Y(-15.2)); c.lineTo(X(-7.6), Y(-10)); c.lineTo(X(-9), Y(-8.6)); c.lineTo(X(-12.2), Y(-8.6)); c.stroke(); tex.needsUpdate = true;
    const sg = new THREE.ShapeGeometry(s, 10), u = sg.attributes.uv, p = sg.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) + 12.2) / m.w, (p.getY(i) - yb) / m.h);
    b.add(new THREE.MeshPhysicalMaterial({ map: tex, bumpMap: tex, bumpScale: .4, roughness: .46, metalness: .12 }), sg, 0, 0, Z + .001);
    smd(b, -5, 2.8, 4.7, 12, Z, 260, 1, [[-4.9, 3.9, 1.6, 10.6]]); smd(b, -11.8, -15, -4.5, -9, Z, 160, 2); smd(b, 3.5, -14.6, 11.8, -11.6, Z, 120, 3); smd(b, 9, -3.5, 11.8, 1.5, Z, 90, 4); smd(b, 9.2, 8.8, 11.9, 14, Z, 70, 6); smd(b, -4, -1, 4.6, -7, Z, 60, 7);
    for (const [x, y] of HL) b.screw(x, y, Z, .3);
    if (!big) return; b.box(M.chip, 1, 1, .12, -9.6, -12.6 + dy, Z + .06, .02); if (!dy) b.cyl(M.steel, 1, .32, -1.6, -11.4, Z + .16, 'z', 40).ring(M.plastic, 1.15, 1, .24, -1.6, -11.4, Z + .12);
    for (let i = 0; i < 6; i++) b.cyl(M.film, .3, .8, -10.9 + (i % 2) * .8, dy - 11.6 - Math.floor(i / 2) * 1.0 + .2, Z + .4, 'z', 20).cyl(M.alu, .28, .02, -10.9 + (i % 2) * .8, dy - 11.6 - Math.floor(i / 2) + .2, Z + .81, 'z', 20);
    for (let i = 0; i < 5; i++) { b.box(M.plastic, 1.05, .45, .7, 3.6 + i * 1.6, yb + .55, Z + .35, .03); for (let q = 0; q < 4; q++) b.box(M.gold, .06, .06, .8, 3.27 + i * 1.6 + q * .22, yb + .55, Z + .45, 0); }
    for (let i = 0; i < 2; i++) { b.box(M.plastic, .9, 1.9, .85, 11.6, -2 - i * 2.4, Z + .42, .04); b.box(M.blue, .1, 1.5, .4, 12.02, -2 - i * 2.4, Z + .45, 0); }
    if (!dy) b.box(M.chip, .8, .8, .1, -6, -11.4, Z + .05, .01);
    if (!dy) decal(n, 1.7, 1.7, (c, w, h) => { txt(c, '+', w / 2, h * .22, h * .22, { f: 'Arial', c: '#55585d' }); txt(c, 'CR2032', w / 2, h * .5, h * .17, { f: 'Arial', c: '#55585d' }); txt(c, 'LITHIUM  3V', w / 2, h * .7, h * .1, { f: 'Arial', c: '#55585d' }); }, [-1.6, -11.4, Z + .33]);
    const lab = (t, u, x, y, w) => decal(n, w, w, (c, W) => { txt(c, t, W / 2, W * .4, W * .2, { f: 'Arial', c: '#a4a8ae' }); txt(c, u, W / 2, W * .64, W * .14, { f: 'Arial', c: '#83878e', w: 400 }); c.fillStyle = '#83878e'; c.beginPath(); c.arc(W * .14, W * .86, W * .05, 0, 7); c.fill(); }, [x, y, Z + .125], [0, 0, 0], { s: 120 }); lab('AUDIO', 'HD CODEC', -9.6, -12.6 + dy, .95); if (!dy) lab('BIOS', 'FLASH ROM', -6, -11.4, .75);
    /* loose headers: fans, lights, front panel, plus the status lights and buttons of better boards */
    const pin = (x, y, q, v, mat = M.plastic) => { b.box(mat, v ? .55 : q * .25 + .1, v ? q * .25 + .1 : .55, .5, x, y, Z + .25, .03); for (let i = 0; i < q; i++) { const a = (i - (q - 1) / 2) * .25; b.box(M.gold, .06, .06, .55, x + (v ? 0 : a), y + (v ? a : 0), Z + .48, 0); } };
    pin(4.6, 14.85, 4, 0); pin(6.4, 14.85, 4, 0, M.grey); pin(11.75, 12.3, 4, 1); pin(11.75, 9.6, 3, 1, M.white); pin(11.75, 8.5, 4, 1, M.grey); pin(-4.9, yb + .55, 4, 0); pin(-3.4, yb + .55, 3, 0, M.white);
    b.box(M.zinc, 1.2, .5, .9, 11.35, -.55, Z + .45, .06).box(M.black, .1, .3, .5, 11.96, -.55, Z + .45, 0); // front USB-C
    for (let i = 0; i < 4; i++) b.box([M.red, M.yellow, M.white, M.pcbGreen][i], .16, .1, .05, 9.55, 14 - i * .3, Z + .03, 0); decal(n, .8, 1.3, (c, w, h) => ['CPU', 'DRAM', 'VGA', 'BOOT'].forEach((t, i) => txt(c, t, w * .05, h * (.14 + i * .235), h * .16, { a: 'left', f: 'Arial', c: '#9aa0a6' })), [10.1, 13.55, Z + .004]);
    if (top) { b.box(M.chip, 1.2, .8, .3, 10, 12.1, Z + .15, .02).box(M.gloss, .7, .7, .35, 11.6, 13.7, Z + .18, .1).box(M.red, .5, .5, .35, 11.6, 11.2, Z + .18, .08); decal(n, 1.1, .7, (c, w, h) => txt(c, 'A0', w / 2, h * .55, h * .85, { f: '"Courier New", monospace', c: '#ff5a3c' }), [10, 12.1, Z + .31], [0, 0, 0], { glow: 1.4 }); decal(n, .5, .5, (c, w) => { c.strokeStyle = '#e8eaed'; c.lineWidth = w * .09; c.beginPath(); c.arc(w / 2, w / 2, w * .32, -.9, PI + .9); c.moveTo(w / 2, w * .1); c.lineTo(w / 2, w * .5); c.stroke(); }, [11.6, 13.7, Z + .365]); }
  }, { view: [.2, .3, 1] });

  part('socket', sockName(m.sock) + ' socket', 4, b => {
    const [x, y] = CPUXY; if (isPGA(m.sock)) {
      b.box(M.plastic, 4.6, 4.9, .34, x, y - .1, Z + .17, .05); const k = m.sock === 'AM4' ? 39 : 31, p = 3.74 / (k - 1), hl = new THREE.CircleGeometry(.03, 6); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (!(Math.abs(i - (k - 1) / 2) < (k > 31 ? 7 : 2) && Math.abs(j - (k - 1) / 2) < (k > 31 ? 7 : 2))) b.add(M.black, hl, x - 1.87 + i * p, y - 1.87 + j * p, Z + .345);
      b.tube(M.steel, [[x + 2.45, y + 2.2, Z + .3], [x + 2.45, y, Z + .32], [x + 2.45, y - 2.2, Z + .34], [x + 2.6, y - 2.5, Z + .5]], .08, 24, 8); for (const s of [-1, 1]) { b.box(M.plastic, 1.2, 7.2, .9, x + s * 3.6, y, Z + .45, .12); for (const t of [-1, 1]) b.screw(x + s * 3.6, y + t * 3, Z + .9, .26); } return;
    }
    if (/^LGA1[12]/.test(m.sock)) {
      const fr = rr(5.1, 5.1, .3); fr.holes.push(slot(0, 0, 3.8, 3.8, .1)); b.ext(M.plastic, fr, .3, x, y, Z); const il = rr(4.7, 5.3, .35); il.holes.push(slot(0, 0, 3.25, 3.35, .25)); b.ext(M.steel, il, .13, x, y, Z + .44, 0, 0, 0, .03); b.box(M.plastic, 3.8, 3.8, .12, x, y, Z + .06, 0);
      const pin = new THREE.BoxGeometry(.03, .045, .07); for (let i = 0; i < 34; i++) for (let j = 0; j < 34; j++) if (!(i > 10 && i < 23 && j > 9 && j < 24)) b.add(M.gold, pin, x - 1.67 + i * .1015, y - 1.67 + j * .1015, Z + .15); b.tube(M.steel, [[x + 2.75, y + 2.4, Z + .3], [x + 2.75, y, Z + .32], [x + 2.75, y - 2.4, Z + .34], [x + 3, y - 2.7, Z + .5]], .085, 24, 8); b.screw(x, y - 2.95, Z + .45, .26); for (const s of [-1, 1]) for (const t of [-1, 1]) b.ring(M.zinc, .42, .24, .04, x + s * 3.75, y + t * 3.75, Z + .02, 'z', 24); return;
    } const fr = rr(5.7, 6.6, .3); fr.holes.push(slot(0, 0, 4.2, 4.3, .1)); b.ext(M.plastic, fr, .3, x, y, Z);
    const il = rr(5.5, 6.1, .35); il.holes.push(slot(0, 0, 3.55, 3.55, .25)); b.ext(M.steel, il, .13, x, y, Z + .44, 0, 0, 0, .03);
    b.box(M.plastic, 4.2, 4.3, .12, x, y, Z + .06, 0);
    const pin = new THREE.BoxGeometry(.03, .045, .07); for (let i = 0; i < 40; i++) for (let j = 0; j < 44; j++) { if (i > 15 && i < 24 && j > 16 && j < 27) continue; b.add(M.gold, pin, x - 1.83 + i * .094, y - 1.89 + j * .088, Z + .15); }
    b.tube(M.steel, [[x + 3.15, y + 3.1, Z + .3], [x + 3.15, y, Z + .32], [x + 3.15, y - 2.9, Z + .34], [x + 3.4, y - 3.2, Z + .5]], .09, 24, 8); for (const s of [-1, 1]) { b.box(M.steel, 1.4, .7, .3, x, y + s * 3.35, Z + .3, .05); b.screw(x + s * 2.3, y + 3.2, Z + .5, .24); b.screw(x + s * 2.3, y - 3.2, Z + .5, .24); }
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.cyl(M.steel, .32, .5, x + s * 4.15, y + t * 4.4, Z + .25, 'z', 6);
  }, { view: [.3, .5, 1] });

  part('vrm', 'VRM power stages', 4, b => {
    for (let i = 0; i < 9; i++) { const y = 3.4 + i * 1.0; b.box(M.choke, .85, .85, .6, -5.55, y, Z + .3, .08); b.box(M.chip, .6, .6, .1, -7.1, y, Z + .05, .01).box(M.solder, .66, .4, .04, -7.1, y, Z + .02, 0); }
    for (let i = 0; i < 7; i++) { const x = -3.7 + i * 1.0; b.box(M.choke, .85, .85, .6, x, 11.95, Z + .3, .08); b.box(M.chip, .6, .6, .1, x, 13.4, Z + .05, .01).box(M.solder, .4, .66, .04, x, 13.4, Z + .02, 0); }
    for (let i = 0; i < 8; i++) { b.cyl(M.steel, .28, .6, -4.7, 3.4 + i * 1.05, Z + .3, 'z', 20).box(M.heat, .5, .14, .01, -4.7, 3.55 + i * 1.05, Z + .605, 0); }
  });
  part('vrmsink', 'VRM heatsinks', 8.6, (b, n) => {
    b.ext(SK, poly([[-8.5, 2.2], [-6.4, 2.2], [-6.05, 2.7], [-6.05, 12.2], [-6.6, 12.9], [-8.5, 12.9]]), .5, 0, 0, .2, 0, 0, 0, .06);
    if (SN) { b.ext(SK, poly([[-8.7, 2.3], [-6.5, 2.7], [-6.1, 3.2], [-6.1, 11.8], [-6.9, 12.7], [-8.7, 12.7]]), 2.1, 0, 0, .6, 0, 0, 0, .3); for (let i = 0; i < 7; i++) b.box(M.black, 2.5, .1, .06, -7.4, 4 + i * 1.15, 2.7, 0, 0, 0, .5); } else for (let i = 0; i < 6; i++) b.box(SK, .28, 10.2, 1.7, -8.25 + i * .4, 7.6, 1.5, .05);
    const vw = big ? 8 : 6, vx = big ? -.6 : -1.6; b.ext(SK, rr(vw, 1.9, .2, vx, 13.75), .4, 0, 0, .2, 0, 0, 0, .05); for (let i = 0; i < 5; i++) b.box(SK, vw - .2, .24, 1.5, vx, 13 + i * .37, 1.3, .05);
    b.screw(-7.4, 12.5, .72, .16); b.screw(-7.4, 2.7, .72, .16); b.screw(vx + vw / 2 - .4, 13.75, .62, .16); if (big) decal(n, 3.6, .9, (c, w, h) => brandMark(c, beast ? 'MSI' : m.brand, w / 2, h / 2, w * .9, h * .6, INK), [vx, 14.71, 1.1], [-H, 0, 0], { metal: .5 });
    b.tube(SN ? M.nickel : M.copper, [[-7.2, 3, .85], [-7.2, 10, .85], [-7, 12.4, .85], [-5.6, 13.6, .85], [-3, 13.7, .85], [vx + vw / 2 - .8, 13.7, .85]], .26, 50, 12);
  });
  part('shroud', 'I/O cover', 12.6, (b, n) => {
    b.ext(SN && SN.wood ? woodMat(!/DARK/i.test(m.line)) : SK, poly(IOP), 3.7, 0, 0, .15, 0, 0, 0, .15); if (SN) { boardArt(n, IOP, 3.862, m, SN.io); if (SN.lit) boardArt(n, IOP, 3.87, m, SN.lit, 1); for (const y of [1.7, 14.5]) b.screw(-11.6, y, 3.84, .15); return; }
    if (/ROG|AORUS|CARBON|EDGE|TAICHI|PHANTOM|NOVA|GODLIKE|ACE|AERO|STEEL/.test(m.label)) b.box(M.rgb, .1, 9.6, .5, -8.72, 7.8, 3.1, .02); else b.box(accOf(m), .06, 9.6, .35, -8.7, 7.8, 3.1, .02); for (let i = 0; i < 5; i++) b.box(M.black, 2.6, .09, .05, -10.4, 3.2 + i * .32, 3.85, 0);
    const ic = lm === 'ROG' ? 'rog' : beast ? 'dragon' : '', yT = ic ? 7.4 : 9.6, wT = ic ? 6 : 8; b.box(M.black, .03, 11, .04, -11.2, 8, 3.86, 0).box(accOf(m), .05, 3.2, .05, -11.55, 12.8, 3.86, 0); for (const y of [2.2, 14.5]) b.screw(-10.6, y, 3.84, .15);
    if (ic) (LIT ? litDecal : decal)(n, 2.5, 2.5, (c, w, h) => icon(c, ic, w / 2, h / 2, w * .95, h * .95, LIT ? '#fff' : INK), [-10.4, 12.2, 3.87], [0, 0, 0], LIT ? {} : { metal: .6 });
    decal(n, wT, 2, (c, w, h) => { const same = lm === m.label || lm.startsWith(m.label); if (same && lm !== 'ROG') brandMark(c, lm, w / 2, h * .38, w * .94, h * .52, INK); else fitTxt(c, m.label === 'ROG' ? m.line.replace(/^ROG\s*/i, '').split(/\s+/)[0].toUpperCase() : m.label, w / 2, h * .38, h * .5, w * .94, { f: 'Arial Black, Arial', w: 900, c: INK }); const k = brandMark(c, m.brand, w * .3, h * .82, w * .34, h * .2, INK); txt(c, m.logo, w * .72, h * .82, h * .2, { f: 'Arial', w: 600, ls: 2, c: INK }); }, [-10.4, yT, 3.86], [0, 0, H], { metal: .6, rough: .35 });
  });
  part('io', 'Rear I/O ports', 1.5, (b, n) => {
    const X = -12.25; const s = rr(4.3, 15.7, .1); const P = [[7, 13.9, 'btn'], [7, 12.4, 'hdmi'], [7, 10.6, 'c'], [7, 9, 'a'], [7, 7.2, 'a'], [7, 5.4, 'a'], [7, 3.4, 'net'], [7, 1.2, 'wifi'], [7, -.4, 'jack']]; for (let i = 0; i < 14; i++) s.holes.push(slot(3.7 - 2.15, 1 + i * 1.02 - 7.4, .5, .5, .12));
    b.ext(M.case, s, .1, X, 7.4, 2.2, 0, -H, 0);
    for (const [, y, k] of P) {
      if (k === 'a') for (const z of [.7, 1.9]) { b.box(M.zinc, 1.7, 1.42, .66, X + .75, y, z, .03).box(M.black, .1, 1.24, .5, X - .12, y, z, 0).box(y > 8 ? M.red : M.blue, .12, 1.1, .2, X - .13, y, z + .08, 0); }
      if (k === 'c') for (const z of [.7, 1.7]) b.ext(M.zinc, holes(rr(.36, .95, .17), slot(0, 0, .24, .82, .11)), 1.2, X + 1.05, y, z, 0, -H, 0).box(M.black, .1, .6, .07, X - .1, y, z, 0);
      if (k === 'hdmi') b.box(M.zinc, 1.4, 1.5, .62, X + .6, y, .8, .04).box(M.black, .1, 1.3, .4, X - .12, y, .8, .02).box(M.gold, .12, 1, .06, X - .13, y, .8, 0);
      if (k === 'net') b.box(M.zinc, 2, 1.65, 1.4, X + .9, y, .85, .04).box(M.black, .1, 1.2, .95, X - .12, y, .85, .02);
      if (k === 'wifi') for (const z of [.6, 1.7]) b.cyl(M.gold, .3, .9, X - .3, y, z, 'x', 20).cyl(M.white, .12, .92, X - .31, y, z, 'x', 12);
      if (k === 'jack') for (const z of [.6, 1.7]) b.ring(M.gold, .36, .18, .5, X - .05, y + .2, z, 'x', 24).ring(z < 1 ? M.red : M.blue, .42, .36, .16, X - .1, y + .2, z, 'x', 24);
      if (k === 'btn') for (const z of [.7, 1.7]) b.cyl(M.steel, .26, .3, X - .1, y, z, 'x', 20);
    }
    b.box(M.pcb, 1.8, 14, .08, -11, 7.4, .12, 0); decal(n, 1, 15.4, (c, w, h) => { for (const [t, y] of [['BIOS', 13.9], ['HDMI', 12.4], ['USB-C', 10.6], ['10G', 9], ['5G', 7.2], ['5G', 5.4], ['LAN', 3.4], ['WI-FI', 1.2], ['AUDIO', -.4]]) txt(c, t, w / 2, (7.4 + 7.7 - y) / 15.4 * h, w * .27, { f: 'Arial', c: '#c4c8cd' }); }, [X - .06, 7.4, 2.75], [0, -H, 0], { s: 60 });
  }, { ex: [-7, 0, 1.5], view: [-1, .3, .6] });

  part('dimm', 'DDR' + m.ddr + ' memory slots', 4, b => {
    for (let i = 0; i < m.dimm.length; i++) {
      const x = m.dimm[i]; for (const s of [-1, 1]) b.box(i % 2 ? M.grey : M.plastic, .2, 14.2, .85, x + s * .2, 7.5, Z + .42, .03); b.box(M.plastic, .3, 14.2, .3, x, 7.5, Z + .15, 0); b.box(M.plastic, .3, .3, .8, x, 7.5 - NOTCH[m.ddr], Z + .4, 0);
      for (let k = 0; k < 70; k++) for (const s of [-1, 1]) b.box(M.gold, .03, .07, .4, x + s * .1, .9 + k * .19, Z + .6, 0);
      b.box(M.plastic, .6, .5, 1.2, x, 14.7, Z + .6, .06, .15); b.box(M.plastic, .6, .5, 1, x, .25, Z + .5, .06);
    }
  }, { view: [.8, .4, 1] });
  part('pcie', 'PCIe slots', 4, b => {
    for (const [y, a] of m.pcie.map((y, i) => [y, !i])) {
      for (const s of [-1, 1]) b.box(a ? M.steel : M.plastic, 8.9, .22, 1.1, -2.7, y + s * .27, Z + .55, .04); b.box(M.plastic, 8.9, .34, .4, -2.7, y, Z + .2, 0); b.box(M.plastic, .18, .4, 1.05, -5.85, y, Z + .52, 0); b.box(M.plastic, .2, .75, 1.15, -7.2, y, Z + .57, .03);
      for (let i = 0; i < 80; i++) for (const s of [-1, 1]) b.box(M.gold, .05, .03, .5, -7 + i * .107, y + s * .15, Z + .75, 0); b.box(M.plastic, .9, .6, 1.3, 2.1, y, Z + .6, .08); if (a) b.box(M.steel, .5, .9, .25, 2.4, y - .1, Z + .2, .04);
    }
  });
  if (m.m2.length) part('m2sink', 'M.2 heatsink', 9.5, (b, n) => { b.box(SK, 9.2, 2.35, .5, -1.4, 1.32, 1.0, .08); if (!SN) for (let i = 0; i < 5; i++) b.box(M.black, 9.21, .07, .06, -1.4, .65 + i * .33, 1.24, 0); b.box(M.silicone, 7.8, 2, .1, -1.6, 1.32, .72, 0); for (const x of [-5.7, 2.9]) b.screw(x, 1.32, 1.25, .22); if (SN) { if (SN.m2) boardArt(n, [[-5.9, .2], [3.1, .2], [3.1, 2.45], [-5.9, 2.45]], 1.262, m, SN.m2); return; } b.box(accOf(m), .5, 2.36, .04, 1.9, 1.32, 1.24, 0, 0, 0, 0); decal(n, 5, .8, (c, w, h) => { const k = brandMark(c, lm, 0, h / 2, w * .5, h * .72, INK, { a: 'left' }); txt(c, 'M.2  PCIe ' + m.m2[0] + '.0', w, h / 2, h * .4, { a: 'right', f: 'Arial', w: 600, c: INK }); }, [-1.9, 2.22, 1.26], [0, 0, 0], { metal: .5 }); });
  if (big && m.m2.length > 1) part('m2armor', 'Lower M.2 cover', 7, (b, n) => {
    if (SN) { const P = SN.min ? [[-8.4, -8.6], [2.9, -8.6], [2.9, -7.2], [-8.4, -7.2]] : [[-8.4, -8.6], [3.38, -8.6], [3.38, -2.5], [-7.5, -2.5], [-8.4, -3.4]]; b.ext(SK, poly(P), .5, 0, 0, .55, 0, 0, 0, .06); if (SN.min) b.ext(SK, poly([[-6.4, -5.2], [2.4, -5.2], [2.4, -3.2], [-6.4, -3.2]]), .4, 0, 0, .45, 0, 0, 0, .06); if (SN.low) boardArt(n, P, 1.062, m, SN.low); b.box(M.silicone, 7.8, SN.min ? 1.2 : 2, .1, -1.6, SN.min ? -7.9 : -4.2, .5, 0); b.screw(2.3, -8.1, 1.05, .2); b.screw(-7.4, SN.min ? -8.1 : -3.1, 1.05, .2); return; }
    b.ext(SK, poly(M2P), .5, 0, 0, .55, 0, 0, 0, .06); for (let i = 0; i < 7; i++) b.box(i % 3 ? M.black : accOf(m), .09, 5.6, .05, -7.5 + i * .3, -5.5, 1.05, 0, 0, 0, -.35); decal(n, 7, 1.4, (c, w, h) => fitTxt(c, m.line, w / 2, h / 2, h * .45, w * .96, { f: 'Arial', w: 700, c: m.white || m.tone === 's' ? '#33363b' : '#b9bdc3' }), [-1, -7.6, 1.06], [0, 0, 0], { metal: .5 });
    b.box(M.silicone, 7.8, 2, .1, -1.6, -4.2, .5, 0).box(M.silicone, 7.8, 2, .1, -1.6, -7, .5, 0); b.screw(2.3, -8, 1.05, .2); b.screw(-7.4, -3.1, 1.05, .2); b.box(M.black, 9.6, .06, .04, -2.6, -5.6, 1.05, 0); for (const x of [-5.4, -.6]) b.box(M.black, .06, 5.4, .04, x, -5.5, 1.05, 0, 0, 0, -.35); decal(n, 2.4, .5, (c, w, h) => txt(c, 'M.2_2   M.2_3', w / 2, h / 2, h * .62, { f: 'Arial', c: INK, w: 600 }), [1, -3, 1.06]); if (beast || lm === 'ROG') decal(n, 3, 3, (c, w, h) => icon(c, beast ? 'dragon' : 'rog', w / 2, h / 2, w * .95, h * .95, INK), [-3, -4.6, 1.065], [0, 0, 0], { metal: .7, rough: .3 });
  });
  if (big) part('chipset', 'Chipset and heatsink', 6, (b, n) => {
    n.userData.n.base.y = dy * .3; b.box(M.substrate, 2.5, 2.5, .1, 6.6, -5.2, Z + .05, .01).box(M.silicon, 1, .9, .08, 6.6, -5.2, Z + .14, 0).box(M.substrate, 2.5, 2.5, .1, 6.6, -8.8, Z + .05, .01).box(M.silicon, 1, .9, .08, 6.6, -8.8, Z + .14, 0);
    if (SN) { b.ext(SK, poly(PCHP), .75, 0, 0, .3, 0, 0, 0, .1); boardArt(n, PCHP, 1.062, m, SN.pch || SN.low); for (const [x, y] of [[4, -3.3], [9.8, -10.2]]) b.screw(x, y, 1.03, .17); return; }
    b.ext(SK, poly(PCHP), .75, 0, 0, .3, 0, 0, 0, .1); b.box(accOf(m), .14, 5, .05, 9.7, -6.8, 1.06, .02); for (let i = 0; i < 4; i++) b.box(M.black, 4.6, .08, .05, 6.4, -9.2 + i * .3, 1.05, 0);
    const ic = lm === 'ROG' ? 'rog' : beast ? 'dragon' : '', dr = (c, w, h, col) => ic ? icon(c, ic, w / 2, h / 2, w * .96, h * .96, col) : brandMark(c, lm, w / 2, h / 2, w * .96, h * .5, col); (LIT ? litDecal : decal)(n, 4.8, 3.2, (c, w, h) => dr(c, w, h, LIT ? '#fff' : GO.replace('#c4c8cd', INK)), [6.5, -5, 1.07], [0, 0, 0], LIT ? {} : { metal: .7, rough: .3 });
    decal(n, 4.6, .9, (c, w, h) => { fitTxt(c, m.logo + '  ' + m.label, 0, h / 2, h * .5, w, { a: 'left', f: 'Arial', w: 700, ls: 1, c: INK }); }, [6.2, -10.1, 1.06], [0, 0, 0], { metal: .6 }); for (const [x, y] of [[4, -3.3], [9.8, -10.2]]) b.screw(x, y, 1.03, .17); for (let i = 0; i < 5; i++) b.box(i === 2 ? accOf(m) : M.black, .06, 2.6, .04, 8 + i * .28, -9.2, 1.05, 0, 0, 0, -.5);
  });
  part('power', 'Power connectors', 4, b => {
    const pins = (x, y, c, r, v) => { const w = c * .42 + .12, h = r * .42 + .18; b.box(M.plastic, v ? h : w, v ? w : h, 1.1, x, y, Z + .55, .04); for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) { const a = (i - (c - 1) / 2) * .42, d = (j - (r - 1) / 2) * .42, px = x + (v ? d : a), py = y + (v ? a : d); b.box(M.black, .34, .34, .02, px, py, Z + 1.1, 0).box(M.gold, .09, .09, .3, px, py, Z + 1.0, 0); } };
    pins(xr - .9, 4.95, 12, 2, 1); pins(-7.5, 14.35, 4, 2, 0); if (m.eps > 1) pins(-5.2, 14.35, 4, 2, 0); b.box(M.plastic, .3, 1, .5, xr - .1, 4.95, Z + .7, .04); if (top) for (const x of [-7.5, -5.2].slice(0, m.eps)) b.box(M.steel, 2, .08, 1, x, 13.82, Z + .55, .02).box(M.steel, .08, 1.1, 1, x - .98, 14.35, Z + .55, .02); // latch and steel armour
  });
}

const RAMHUE = { w: 0xe2e4e7, s: 0xb6babf, r: 0xa31a22, d: 0xc6a158, p: 0xe6aabd, u: 0x2d62ad };
/* heat spreader outline by product line, at the listed height */
function ramLook(r) {
  const H1 = Math.max(3.25, r.h - .35), s = r.series, g = r.rgb, top = g ? H1 - .45 : H1, tone = r.tone, c = RAMHUE[tone], mat = c ? cm('ram' + tone, c, tone === 'w' || tone === 'p' ? .15 : .75, .4) : M.sink, light = 'wspd'.includes(tone || '-'); let up;
  if (/trident/i.test(s)) up = [[6.65, top - .5], [6.1, top], [2.1, top], [1.7, top - .3], [-1.7, top - .3], [-2.1, top], [-6.1, top], [-6.65, top - .5]];
  else if (/delta/i.test(s)) up = [[6.65, top - .9], [5.2, top], [1, top - .2], [-1, top - .75], [-5.4, top], [-6.65, top - .4]];
  else if (/titanium/i.test(s)) up = [[6.65, top - .05], [-6.65, top - .05]];
  else if (/dominator/i.test(s)) { up = [[6.65, top - .15]]; for (let i = 0; i < 8; i++) { const x = 6.1 - i * 1.5; up.push([x, top], [x - .8, top], [x - .9, top - .3], [x - 1.4, top - .3]); } up.push([-6.65, top - .15]); }
  else if (/vengeance/i.test(s) && r.ddr === 5) up = [[6.65, top - .75], [6.3, top - .35], [4, top - .1], [-4, top - .1], [-6.3, top - .35], [-6.65, top - .75]];
  else if (/vengeance/i.test(s)) up = [[6.65, top - .1], [6.5, top], [-6.5, top], [-6.65, top - .1]];
  else if (/beast|renegade|viper|predator|xpower/i.test(s)) up = [[6.65, top - .7], [5.9, top - .1], [3.2, top], [2.7, top - .25], [-2.7, top - .25], [-3.2, top], [-5.9, top - .1], [-6.65, top - .7]];
  else if (/ripjaws|flare|lancer/i.test(s)) up = [[6.65, top - .4], [6.2, top], [.6, top], [.3, top - .2], [-6.2, top - .2], [-6.65, top - .55]];
  else up = [[6.65, top - .1], [6.5, top], [-6.5, top], [-6.65, top - .1]];
  const bar = [...up.map(([x, y]) => [x * .985, y - .12]), [-6.4, H1 + .02], [-6.1, H1 + .35 * !!g], [6.1, H1 + .35 * !!g], [6.4, H1 + .02]].map(([x, y]) => [x, y]);
  return { side: [[-6.65, .75], [6.65, .75], ...up], bar, mat, ink: light ? '#33363b' : '#e3e5e8', acc: light ? M.grey : M.sinkHi, deco: /trident|delta|beast|renegade|viper|flare|ripjaws|predator|vulcan/i.test(s) };
}
/* printed and pressed faces, noted from product photos */
function ramSkin(r) {
  if (r.ddr !== 5) return null; const s = r.series, P = (c, X, Y, p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.closePath(); };
  if (/titanium/i.test(s)) return (c, X, Y, r, i) => { const T = r.h - .3; brandMark(c, 'Corsair', X(0), Y(T - 1.6), 130, 62, i, { only: 1 }); txt(c, 'DOMINATOR', X(0), Y(T - 2.25), 30, { f: 'Arial', w: 700, ls: 9, c: i }); txt(c, 'TITANIUM', X(0), Y(T - 2.6), 15, { f: 'Arial', w: 500, ls: 8, c: i }); txt(c, 'DDR5', X(0), Y(1.15), 20, { f: 'Arial', w: 700, c: i }); for (const x of [-6, 6]) for (const y of [1.2, T - 1.3]) { c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.arc(X(x), Y(y), 11, 0, 7); c.fill(); } };
  if (/vengeance/i.test(s)) return (c, X, Y, r, i) => { const T = Math.max(3.25, r.h - .35) - (r.rgb ? .45 : 0), lt = r.tone === 'w'; for (let a = 0; a < 26; a++) for (let b = 0; b < 9; b++) { const x = -6.4 + a * .24, y = .95 + b * .21; if (x + y * .8 > 1.2 - Math.abs(b - 3) * .2 - 1.8) continue; c.strokeStyle = lt ? 'rgba(120,126,134,.55)' : 'rgba(150,156,164,.4)'; c.lineWidth = 2.2; c.beginPath(); for (let q = 0; q <= 6; q++) c.lineTo(X(x + (b % 2) * .12) + Math.cos(q * PI / 3 + PI / 6) * 9, Y(y) + Math.sin(q * PI / 3 + PI / 6) * 9); c.stroke(); }
    const p = [[-3, T], [3, T], [2.2, T - 1.55], [-2.2, T - 1.55]], g = c.createLinearGradient(0, Y(T), 0, Y(T - 1.6)); g.addColorStop(0, lt ? '#dfe2e5' : '#4b4f55'); g.addColorStop(1, lt ? '#b9bec4' : '#71767d'); P(c, X, Y, p); c.fillStyle = g; c.fill(); c.strokeStyle = lt ? '#8c9199' : '#8f949b'; c.lineWidth = 3; c.stroke(); txt(c, 'VENGEANCE', X(0), Y(T - .85), 44, { f: 'Arial', w: 900, c: lt ? '#2b2e33' : '#eceef0', ls: 1 }); c.fillStyle = '#f2d21b'; c.fillRect(X(-.62), Y(T - .85) - 3, 16, 6); brandMark(c, 'Corsair', X(4.6), Y(1.2), 130, 20, i); txt(c, 'DDR5', X(0), Y(1.2), 20, { f: 'Arial', w: 700, c: i }); };
  if (/trident z5/i.test(s)) return (c, X, Y, r, i) => { const T = Math.max(3.25, r.h - .35) - (r.rgb ? .45 : 0), lt = r.tone === 'w' || r.tone === 's', sil = !/neo/i.test(s); P(c, X, Y, [[-6.7, .7], [6.7, .7], [6.7, T * .62], [1.4, T * .62], [.2, T * .5], [-6.7, T * .5]]); c.fillStyle = lt ? '#c9cdd2' : '#0c0d0f'; c.fill(); P(c, X, Y, [[-6.7, T * .5], [.2, T * .5], [1.4, T * .62], [6.7, T * .62], [6.7, T + 1], [-6.7, T + 1]]); c.fillStyle = lt ? '#eef0f2' : sil ? '#8d9298' : '#3a3d42'; c.fill(); c.strokeStyle = lt ? '#a4a9b0' : '#6d727a'; c.lineWidth = 3; c.beginPath(); for (const [x, y] of [[-6.7, T * .5], [.2, T * .5], [1.4, T * .62], [6.7, T * .62]]) c.lineTo(X(x), Y(y)); c.stroke();
    const ink = lt ? '#33363b' : '#d9dce0'; txt(c, /neo/i.test(s) ? 'TRIDENT Z5 NEO' : 'TRIDENT Z5', X(3.9), Y(1.35), 34, { f: 'Arial', w: 700, ls: 4, c: ink }); brandMark(c, 'G.Skill', X(-1.2), Y(T * .62 + .45), 170, 32, lt ? '#33363b' : '#e6e8eb'); txt(c, 'DDR5', X(-5.6), Y(1.2), 22, { f: 'Arial', w: 700, c: ink }); };
  if (/lancer/i.test(s)) return (c, X, Y, r, i) => { const T = r.h, g = c.createLinearGradient(0, 0, X(6.6), 0); const lt = r.tone === 'w'; g.addColorStop(0, lt ? '#eceef0' : '#6d6a68'); g.addColorStop(.6, lt ? '#d9dce0' : '#8d8a87'); g.addColorStop(1, lt ? '#c4c8cd' : '#4b4947'); c.fillStyle = g; c.fillRect(0, 0, 2000, 900); P(c, X, Y, [[-2.4, T], [1.8, T], [.2, .7], [-.6, .7]]); c.fillStyle = lt ? '#b9bec4' : '#2b2a2a'; c.fill(); txt(c, 'XPG', X(4.6), Y(1.6), 52, { f: 'Arial Black', w: 900, c: lt ? '#33363b' : '#eceef0' }); txt(c, 'LANCER', X(4.6), Y(1.05), 20, { f: 'Arial', w: 700, ls: 6, c: lt ? '#33363b' : '#eceef0' }); };
  return null;
}
function buildRAM(root, C) {
  const r = C.ram, xs = r.n === 4 ? C.mobo.dimm : C.mobo.dimm.length > 2 ? [C.mobo.dimm[1], C.mobo.dimm[3]] : C.mobo.dimm, mx = (xs[0] + xs[xs.length - 1]) / 2, key = r.brand + r.series + r.tone + r.sp + r.h + r.ddr + r.gb + r.cl + r.mpn, NK = -NOTCH[r.ddr], LS = ramLook(r);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
  const g = node(root, 'ram', r.brand + ' ' + r.series, { at: [MB[0] + mx, MB[1] + 7.5, MB[2] + .35], quat: q, ex: [9, 3, 25], pose: [0, 0, 0], view: [.4, .35, 1] });
  for (let s = 0; s < r.n; s++) {
    const id = 'ram-' + (s + 1), m = node(g, id, `${r.gb} GB module ${s + 1}`, { info: 'ram-module', at: [0, 0, xs[s] - mx], ex: [0, s % 2 ? -1.6 : 2.6, (s - (r.n - 1) / 2) * (r.n > 2 ? 5 : 10)], view: [.35, .4, 1] });
    const part = (k, nm, ex, make) => { const n = node(m, `${id}-${k}`, nm, { info: 'ram-' + k, ex, view: [.3, .3, 1] }); n.add(proto('ram-' + k + key, () => { const b = new Batch(), h = new THREE.Group(); make(b, h); h.add(b.done()); return h; })); };
    if (r.rgb) part('bar', 'Light bar', [0, 3.6, 0], b => { b.ext(M.rgbDim, poly(LS.bar), .5, 0, 0, -.25, 0, 0, 0, .06); const H1 = Math.max(3.25, r.h - .35); for (let i = 0; i < 9; i++) b.box(M.grey, .035, .32, .505, -5.6 + i * 1.4, H1 + .13, 0, 0); });
    for (const f of [1, -1]) part(f > 0 ? 'front' : 'rear', f > 0 ? 'Front heat spreader' : 'Rear heat spreader', [0, 0, f * 3.4], (b, h) => {
      b.ext(LS.mat, poly(LS.side), .1, 0, 0, f > 0 ? .24 : -.34, 0, 0, 0, .03);
      for (let i = 0; i < 5; i++) for (const t of [-1, 1]) if (LS.deco && !ramSkin(r)) b.box(LS.acc, .1, 1.3, .03, t * (4.7 + i * .28), 2.3, f * .345, .01, 0, 0, t * -.45); b.box(M.silicone, 12, 1.3, .06, 0, 1.9, f * .2, 0);
      const SK5 = ramSkin(r); if (SK5) { const T = r.h - .3; decal(h, 13.3, T - .75, (c, w, hh) => { const Y = y => (T - y) * 90, X = x => (x + 6.65) * 90; c.beginPath(); LS.side.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.closePath(); c.clip(); SK5(c, X, Y, r, LS.ink); }, [0, (T + .75) / 2, f * .347], [0, f > 0 ? 0 : PI, 0], { s: 90, metal: .4 }); if (/titanium/i.test(r.series)) for (const y of [T - .5, T - .85]) b.box(M.rgbDim, 13.1, .07, .012, 0, y, f * .35, 0); } else decal(h, 8, 1.6, (c, w, hh) => { const i = LS.ink; fitTxt(c, r.series.replace(/ RGB$/, '').toUpperCase(), w / 2, hh * .32, hh * .4, w * .96, { f: 'Arial', w: 800, c: i, ls: 1 }); const mk = lineMark(r.brand, r.series); brandMark(c, mk, w * .28, hh * .78, w * .4, hh * .28, i); txt(c, `DDR${r.ddr}-${r.sp}`, w * .73, hh * .79, hh * .2, { f: 'Arial', w: 600, ls: 2, c: i }); }, [0, 2.1, f * .347], [0, f > 0 ? 0 : PI, 0]);
      if (f < 0) decal(h, 2.4, 1, (c, w, hh) => { c.fillStyle = '#e9eaec'; c.fillRect(0, 0, w, hh); fitTxt(c, r.mpn || r.series, w * .04, hh * .18, hh * .17, w * .9, { a: 'left', f: 'Arial', w: 700, c: '#16181b' }); txt(c, `${r.gb}GB  CL${r.cl}  DDR${r.ddr}-${r.sp}`, w * .04, hh * .4, hh * .13, { a: 'left', f: 'Arial', w: 600, c: '#33363b' }); barcode(c, w * .04, hh * .54, w * .62, hh * .22, r.sp, '#16181b'); cert(c, w * .04, hh * .89, hh * .13, '#33363b'); qr(c, w * .76, hh * .5, hh * .4, r.gb, '#16181b', '#e9eaec'); }, [5.1, 1.5, -.35], [0, PI, 0], { solid: true, s: 110 });
      if (!SK5) for (const x of [-6.3, 6.3]) b.cyl(LS.acc, .12, .03, x, 1.05, f * .345, 'z', 14); if (!SK5) b.box(LS.acc, 12.6, .05, .02, 0, 1.12, f * .345, 0);
    });
    part('chips', 'DRAM chips', [0, 0, 1.5], (b, h) => {
      for (let i = 0; i < 8; i++) { const x = -5.5 + i * 1.32 + (i > 3 ? 1.75 : 0); b.box(M.chip, 1.05, 1.15, .1, x, 1.95, .13, .015); }
      decal(h, 13, 1, (c, w, hh) => { for (let i = 0; i < 8; i++) { const x = (-5.5 + i * 1.32 + (i > 3 ? 1.75 : 0) + 6.5) * 80; txt(c, 'DDR' + r.ddr, x, hh * .4, 18, { f: 'Arial', c: '#8a8e95', w: 600 }); txt(c, r.gb >= 8 ? r.gb >= 32 ? '32Gb' : r.gb >= 16 ? '16Gb' : '8Gb' : '4Gb', x, hh * .65, 15, { f: 'Arial', c: '#777', w: 400 }); } }, [0, 1.95, .183]);
    });
    part('board', 'Module circuit board', [0, -2, 0], b => {
      b.ext(M.pcb, poly([[-6.67, 0], [NK - .1, 0], [NK - .1, .38], [NK + .1, .38], [NK + .1, 0], [6.67, 0], [6.67, 3.1], [-6.67, 3.1]]), .13, 0, 0, -.065);
      for (let i = 0; i < 144; i++) { const x = -6.45 + i * .0895; if (x > NK - .17 && x < NK + .19) continue; for (const f of [1, -1]) b.box(M.gold, .062, .27, .012, x, .17, f * .068, 0); }
      smds(b, -6.4, .5, 6.4, 1.2, .066, 150, 14); smds(b, -6.4, 2.7, 6.4, 3, .066, 60, 15); if (r.ddr === 5) b.box(M.chip, .5, .5, .09, .02, 2.1, .11, .01).box(M.choke, .4, .4, .2, .02, 2.72, .16, .03).box(M.choke, .4, .4, .2, .5, 2.72, .16, .03); b.box(M.chip, .3, .2, .06, .02, 1.45, .1, .01);
    });
  }
}

function buildSSD(root, C, k) {
  const S = C.m2[k], ID = 'ssd-' + (k + 1);
  const g = node(root, ID, S.name, { info: 'ssd', at: [MB[0] - 1.6, MB[1] + C.mobo.m2y[k], MB[2] + .42], ex: [-14 - k * 3, -2 - k * 3, 24 + k * 6], view: [.25, .6, 1], xview: [.6, .5, .7] });
  const part = (k, nm, z, make) => { const n = node(g, ID + '-' + k, nm, { info: 'ssd-' + k, ex: [0, 0, z], view: [.25, .7, 1] }), b = new Batch(); make(b, n); b.done(n); };
  part('label', 'Copper-backed label', 3.6, (b, n) => {
    b.box(M.copper, 6.9, 2.06, .02, .35, 0, .19, 0);
    decal(n, 6.9, 2.06, (c, w, h) => { c.fillStyle = '#111316'; c.fillRect(0, 0, w, h); c.fillStyle = driveHue(S); c.fillRect(0, 0, w * .025, h); brandMark(c, lineMark(S.brand, S.line) || 'SSD', w * .06, h * .19, w * .5, h * .2, '#e4e6e9', { a: 'left' }); qr(c, w * .87, h * .66, h * .26, 7, '#111316', '#e4e6e9'); cert(c, w * .56, h * .82, h * .11, '#9ca0a7'); txt(c, 'P/N ' + (S.mpn || S.id).toUpperCase(), w * .06, h * .94, h * .07, { a: 'left', f: 'Arial', w: 400, c: '#9ca0a7' }); fitTxt(c, S.line, w * .06, h * .43, h * .25, w * .6, { a: 'left', f: 'Arial', w: 800 }); txt(c, 'PCIe ' + S.gen + '.0 x4  M.2', w * .06, h * .62, h * .1, { a: 'left', f: 'Arial', w: 400, c: '#b9bcc2' }); fitTxt(c, S.cap, w * .97, h * .36, h * .3, w * .25, { a: 'right', f: 'Arial', w: 800 }); const R = rng(3); c.fillStyle = '#d6d8db'; for (let x = w * .06; x < w * .5; x += 4 + R() * 6) c.fillRect(x, h * .72, 2 + R() * 3, h * .16); }, [.35, 0, .203], [0, 0, 0], { solid: true, s: 140, rough: .4 });
  });
  const mark = (n, a, d, x, w = 1) => decal(n, w, .8, (c, W, hh) => { txt(c, a, W / 2, hh * .35, 30, { f: 'Arial', c: '#9ca0a7' }); txt(c, d, W / 2, hh * .66, 20, { f: 'Arial', c: '#83878e', w: 400 }); }, [x, 0, .172], [0, 0, 0], { s: 150 });
  part('nand', '3D NAND flash', 1.7, (b, n) => { for (const x of [.95, 2.7]) { b.box(M.chip, 1.45, 1.85, .11, x, 0, .115, .015); mark(n, S.tb > 1.5 ? S.tb / 2 + 'TB' : Math.round(S.tb * 500) + 'GB', '3D TLC NAND', x); } });
  part('controller', 'Controller', 2.5, (b, n) => { b.box(M.substrate, 1.5, 1.5, .05, -2.35, 0, .085, 0).box(M.nickel, 1.3, 1.3, .06, -2.35, 0, .14, .02); mark(n, 'NVMe', `PCIe ${S.gen}.0 x4`, -2.35); });
  part('dram', 'DRAM cache', 1.7, (b, n) => { b.box(M.chip, .85, 1.35, .1, -.72, 0, .11, .012); mark(n, 'DRAM', Math.max(1, Math.round(S.tb)) + 'GB', -.72, .8); });
  part('board', 'M.2 2280 board', -1, b => {
    const s = new THREE.Shape(); s.moveTo(-4, -1.1); s.lineTo(4, -1.1); s.lineTo(4, -.18); s.absarc(4, 0, .18, -H, H, true); s.lineTo(4, 1.1); s.lineTo(-4, 1.1); s.lineTo(-4, .72); s.lineTo(-3.75, .72); s.lineTo(-3.75, .56); s.lineTo(-4, .56); s.closePath(); b.ext(M.pcb, s, .08, 0, 0, -.02);
    for (let i = 0; i < 33; i++) { const y = -1 + i * .0615; if (y > .5 && y < .76) continue; b.box(M.gold, .22, .04, .01, -3.87, y, .062, 0); }
    smds(b, -3.6, -1, 3.8, 1, .06, 130, 19, [[-3.2, -.85, -1.5, .85], [-1.2, -.75, -.2, .75], [.15, -1, 3.5, 1]], 0); b.box(M.choke, .28, .28, .1, -1.35, .85, .11, .02).box(M.choke, .28, .28, .1, -1.35, -.85, .11, .02);
  });
}
