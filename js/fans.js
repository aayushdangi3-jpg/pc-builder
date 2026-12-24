/* Draws the real fans from fanlist.js. Same axes as buildFan: 12 cm square, front face towards +z. */
function cg(key, base, o) { if (!M[key]) { const m = base.clone(); m.onBeforeCompile = base.onBeforeCompile; m.setValues(o); m.userData = { ...base.userData }; M[key] = m; } return M[key]; }
const FHUE = { noc: [0xbfa983, 0x4a281b, 0x4a281b], nocr: [0x62666c, 0x34373c, 0x44484e], noci: [0x141517, 0x1b1c1f, 0x6a3d2a], t30: [0x44474c, 0x585c62, 0x3a3c40] };
function mirrorX(g) { if (g.index) g = g.toNonIndexed(); g.scale(-1, 1, 1); for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let c = 0; c < a.itemSize; c++) { const p = (i + 1) * a.itemSize + c, q = p + a.itemSize, t = a.array[p]; a.array[p] = a.array[q]; a.array[q] = t; } return g; }
function buildRealFan(parent, id, name, o) {
  const S = TH.fs, K = S.look, w = S.tone === 'w', up = o.dir ? 1 : 0, t = S.th / 20, hue = FHUE[K], { dir, ...no } = o;
  const lian = /^(slinf|tl|tllcd|slw)$/.test(K), FR = hue ? cm('ffr' + K, hue[0], .05, .5) : w ? cm('fanW2', 0xa9acb1, 0, .55) : cm('ffk', 0x17181b, .05, .5), PAD = hue ? cm('fpd' + K, hue[2], 0, .8) : w ? cm('fpw', 0x9b9ea3, 0, .7) : M.rubber;
  const lit = /^(qx|rx|core|arc|tlc|mob|lwx|d30|nzu)$/.test(K), half = K === 'slinf' || K === 'duo' || K === 'lx';
  const BL = lit ? cg('fbl' + (K === 'lwx' ? 'm' : ''), M.rgbDim, { color: 0x9a9ca2, emissiveIntensity: K === 'lwx' ? .55 : .85, side: 2, roughness: .35 }) : half ? cg('fbh' + (w || K === 'duo' ? 'w' : ''), M.rgbDim, { color: w || K === 'duo' ? 0xb4b7bc : 0x3a3c40, emissiveIntensity: w || K === 'duo' ? .28 : .3, side: 2 }) : hue ? cm('fb' + K, hue[1], K === 't30' ? .15 : 0, .5, { side: 2 }) : w ? cm('bladeW2', 0xa9acb1, 0, .45, { side: 2 }) : cm('bladeK', 0x1b1c1f, 0, .42, { side: 2 });
  const f = node(parent, id, name, { info: 'fan', view: [.55, .35, 1], xview: [1, .35, .7], ...no }), key = K + S.tone + up + (S.rev ? 'r' : '') + S.rpm;
  const part = (k, nm, ex, make) => { const g = node(f, `${id}-${k}`, nm, { info: 'fan-' + k, ex: [0, 0, ex * 1.3], view: [.5, .3, 1] }), h = proto('rf-' + k + key, () => { const b = new Batch(), q = new THREE.Group(); make(b, q); q.add(b.done()); q.rotation.z = up ? H : 0; const r = new THREE.Group(); r.add(q); return r; }); g.add(h); return h; };
  const line = (b, m, p, wd, z, d) => { for (let i = 1; i < p.length; i++) { const [a, c] = [p[i - 1], p[i]], L = Math.hypot(c[0] - a[0], c[1] - a[1]); b.box(m, L + wd * .6, wd, d, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2, z, .02, 0, 0, Math.atan2(c[1] - a[1], c[0] - a[0])); } };
  const back = -up * H, oct = (x, y, k) => [[-x, y - k], [-x + k, y], [x - k, y], [x, y - k]], sides = [-1, 1];

  /* corner pads */
  part('pads', K.startsWith('noc') ? 'Anti-vibration pads' : 'Corner pads', 7.4, b => {
    const big = K.startsWith('noc') ? 2.3 : 1.7; for (const x of sides) for (const y of sides) for (const z of sides) {
      const s = lian ? poly([[0, 0], [2.3, 0], [0, 2.3]]) : poly([[0, 0], [big, 0], [big, .55], [.55, big], [0, big]]), g = new THREE.Shape(s.getPoints().map(p => new THREE.Vector2(x * (5.98 - p.x), y * (5.98 - p.y)))); g.holes.push(hole(x * 5.25, y * 5.25, .24)); b.ext(lian ? FR : PAD, g, .07, 0, 0, z > 0 ? t - .02 : -t - .05); }
  });
  /* lights */
  if (S.lit) part('light', 'Lights', 4.6, b => {
    const R = M.rgb, z = t + .01, loop = (r0, r1, zz) => b.ring(R, r0, r1, .1, 0, 0, zz, 'z', 72);
    if (lian) for (const s of sides) {
      const m = p => p.map(([x, y]) => [x, y * s]), wd = K === 'slinf' ? .14 : K === 'slw' ? .42 : .2; line(b, R, m(K === 'slinf' ? oct(5.5, 5.62, 2.1) : oct(5.98, 5.86, 2.9)), wd, z, .08); if (K !== 'slinf') line(b, R, m(oct(5.98, 5.86, 2.9)), .12, -z, .08);
      if (K === 'slw') { b.box(R, 11.9, .06, .14, 0, s * 6.0, t - .35, 0); } // thin outer line
      else for (let i = 0; i < 4; i++) { const q = i * .17, e = i * .3; for (const u of sides) b.box(i ? M.rgbDim : R, 9 - e * 2, .02, .05, 0, s * (6.005 - i * .004), u * (t - .42 - q), 0).box(i ? M.rgbDim : R, .05, .02, (t - .42 - q) * 2, u * (4.5 - e), s * (6.005 - i * .004), 0, 0); } // side mirror
    }
    if (K === 'slinf') for (let i = 0; i < 6; i++) b.ring(i < 2 ? R : M.rgbDim, 1.72 - i * .24, 1.66 - i * .24, .02, 0, 0, t - .12 + i * .004, 'z', 56);
    if (K === 'duo') for (const q of sides) loop(5.98, 5.5, q * (t - .03));
    if (K === 'qx') for (const q of sides) { loop(5.9, 5.62, q * t); loop(2.12, 1.98, q * (t - .1)); }
    if (K === 'lx') { loop(5.92, 5.6, t); loop(2.25, 1.99, t - .08); }
    if (K === 'd30') { loop(5.55, 5.3, t - .3); for (const x of sides) for (const y of sides) b.box(R, .13, 1.5, .06, x * 3.7, y * 5.1, z, 0); for (const s of sides) for (const q of sides) line(b, R, [[s * 6.01, -4.2], [s * 6.01, 4.2]], .1, q * .8, .14); }
    if (K === 'nzu') { loop(5.9, 5.55, z); for (const s of sides) b.box(R, 9, .06, .3, 0, s * 6.0, 0, 0); }
    if (K === 'ax') { const p = []; for (let i = 0; i <= 6; i++) { const a = i * PI / 3 + PI / 6; p.push([Math.cos(a) * 6.15, Math.sin(a) * 6.15]); } line(b, R, p.map(([x, y]) => [Math.max(-5.85, Math.min(5.85, x)), Math.max(-5.85, Math.min(5.85, y))]), .3, z, .1); loop(5.72, 5.6, t - .06); }
    if (/^(arc|tlc|rx|core|lwx|mob)$/.test(K)) { const h = K === 'arc' ? 2.35 : K === 'mob' ? 2 : 1.95; b.ring(R, h, h - .22, .06, 0, 0, t - .3, 'z', 48); if (K === 'mob' || K === 'tlc') loop(5.62, 5.52, t - .05); }
    if (K === 'tllcd') b.ring(M.rgbDim, 2.2, 2.12, .05, 0, 0, t - .1, 'z', 56);
  });
  /* blades and hub */
  const sweep = { t30: .95, nzp: .62, duo: .3, core: .22, noc: .5, nock: .5, nocr: .55, noci: .42, sw4: .6, arc: .7, arp: .7, mob: .85, lwx: .55, nzu: .8 }[K] ?? .55, tip = { slinf: 5.25, tl: 5.3, tllcd: 5.3, slw: 5.3, duo: 5.4, nzu: 5.25, d30: 5.25 }[K] ?? 5.5, hub = { arc: 2.1, arp: 2.1, t30: 2.15, tllcd: 2.25, tl: 2.1, tlc: 1.6, core: 1.95, mob: 1.75, noc: 1.95, nock: 1.95, sw4: 2.2 }[K] ?? 1.9;
  const rot = part('rotor', 'Blades and hub', 2, (b, q) => {
    const spin = new THREE.Group(); spin.name = 'spin'; const a = new Batch(), ring = /^(arc|arp|mob)$/.test(K), HM = lit || half || K === 'ax' ? K === 'rx' || K === 'arc' || K === 'tlc' || K === 'lwx' || K === 'ax' || K === 'qx' || K === 'lx' ? M.plastic : K === 'mob' ? BL : FR : K === 'nzp' ? FR : BL;
    a.add(BL, (S.rev ? mirrorX : g => g)(bladeGeo(S.blades, hub - .1, ring ? 5.32 : tip, t * 1.45, { sweep: -sweep, frac: { t30: .74, nzp: .84, core: .66, duo: .62, sw4: .86, noci: .9, nzu: .8 }[K] ?? .95, camber: .16 })), 0, 0, -.05); if (ring) a.ring(BL, 5.46, 5.36, t * 1.3, 0, 0, -.05, 'z', 72);
    if (K === 'sw4') for (let i = 0; i < S.blades; i++) for (let k = 0; k < 4; k++) { const an = i * PI * 2 / S.blades - .12 - k * .14; a.box(M.grey, .035, .5, .03, Math.cos(an) * (4.2 + k * .1), Math.sin(an) * (4.2 + k * .1), .32 - k * .1, 0, 0, 0, an - .5); }
    if (K === 'noc' || K === 'nock') for (let i = 0; i < 24; i++) { const an = i * PI / 12; a.box(HM, .12, .1, t * 1.1, Math.cos(an) * hub, Math.sin(an) * hub, 0, 0, 0, 0, an); }
    a.cyl(HM, hub, t * 1.6, 0, 0, .05, 'z', 56, hub * .985); const zt = t * .85 + .06;
    if (K === 'slinf') a.cyl(M.lens, 1.8, .06, 0, 0, zt, 'z', 56).ring(M.black, 1.92, 1.76, .1, 0, 0, zt, 'z', 56);
    if (K === 'tl') a.ring(cm('fhubg', 0x8b8f95, .4, .4), 1.95, 1.3, .06, 0, 0, zt, 'z', 56).ring(M.white, 1.1, .55, .1, 0, 0, zt, 'z', 40).cyl(M.gold, .3, .12, 0, 0, zt, 'z', 24);
    if (K === 'nzu' || K === 'd30') { a.cyl(M.alu, hub * .97, .08, 0, 0, zt, 'z', 64); for (let i = 1; i < 7; i++) a.ring(M.steel, hub * i / 7.4, hub * i / 7.4 - .035, .02, 0, 0, zt + .045, 'z', 56); }
    if (K === 't30') { a.cyl(M.gold, .33, .1, 0, 0, zt, 'z', 24); for (let i = 0; i < 12; i++) { const an = i * PI / 6; a.cyl(M.black, .09, .03, Math.cos(an) * 1.75, Math.sin(an) * 1.75, zt, 'z', 10); } }
    if (K === 'noci') a.cyl(M.black, 1.5, .04, 0, 0, zt, 'z', 48); if (K === 'duo' || K === 'core' || K === 'qx') a.cyl(K === 'qx' ? M.gloss : w || K !== 'qx' ? FR : M.gloss, hub * .9, .05, 0, 0, zt, 'z', 48); if (K === 'sw4') a.ring(M.nickel, 1.75, 1.68, .04, 0, 0, zt, 'z', 56);
    spin.add(a.done());
    const lab = { noc: ['noctua', '#d9c6a4'], nock: ['noctua', '#8a8e94'], nocr: ['noctua', '#9a9ea4'], noci: ['noctua', '#a88a6a'], arc: ['ARCTIC', '#8d9197'], arp: ['ARCTIC', '#7b8087'], rx: ['CORSAIR', '#c9ccd1'], qx: ['CORSAIR', '#c9ccd1'], lx: ['CORSAIR', '#c9ccd1'], duo: ['NZXT', '#8b8f96'], tlc: ['TR', '#e3e5e8'], lwx: ['be quiet!', '#b9bdc3'], sw4: ['be quiet!', '#8d9197'], ax: ['MONTECH', '#b9bdc3'] }[K];
    if (lab) decal(spin, hub * 1.7, hub * .7, (c, W, h) => brandMark(c, lab[0], W / 2, h / 2, W * .88, h * (lab[0] === 'CORSAIR' ? .9 : .56), lab[1], { only: 1 }), [0, 0, zt + .05], [0, 0, 0], { s: 120 }); q.add(spin);
  });
  rot.traverse(x => { if (x.name === 'spin') PC.spin.push({ g: x, v: (S.rev ? 1 : -1) * (7 + (S.rpm || 2000) / 700), n: f.userData.n }); });
  if (K === 'tllcd') part('screen', '1.6 inch screen', 5.6, (b, q) => { b.ring(FR, 2.05, 1.72, .16, 0, 0, t - .06, 'z', 56).cyl(M.lens, 1.74, .08, 0, 0, t - .05, 'z', 56); decal(q, 3.3, 3.3, (c, W) => { c.beginPath(); c.arc(W / 2, W / 2, W * .48, 0, 7); c.fillStyle = '#05070a'; c.fill(); c.lineCap = 'round'; c.lineWidth = W * .1; c.strokeStyle = '#4a3410'; c.beginPath(); c.arc(W / 2, W / 2, W * .4, 0, 7); c.stroke(); c.strokeStyle = '#c4e06a'; c.beginPath(); c.arc(W / 2, W / 2, W * .4, -PI * .7, -.1); c.stroke(); txt(c, '30°C', W / 2, W * .51, W * .24, { f: 'Arial' }); txt(c, 'GPU', W / 2, W * .32, W * .09, { f: 'Arial', c: '#ccc' }); txt(c, 'TEMP', W / 2, W * .7, W * .09, { f: 'Arial', c: '#ccc' }); }, [0, 0, t + .01], [0, 0, back], { glow: 1.1, s: 130 }); });
  /* frame */
  part('frame', 'Frame', -7.5, (b, q) => {
    const cr = lian ? .12 : K === 'nzu' || K === 'mob' ? .35 : /^(duo|core|nzp)$/.test(K) ? .95 : /^(noc|nock|nocr|noci)$/.test(K) ? .55 : .7, op = lian ? 5.42 : K === 'nzu' || K === 'd30' ? 5.4 : 5.62, sq = () => { const p = rr(12, 12, cr); p.holes.push(hole(0, 0, op)); for (const x of sides) for (const y of sides) p.holes.push(hole(x * 5.25, y * 5.25, .24)); return p; };
    const fl = lian ? .4 : .42; b.ext(FR, sq(), fl, 0, 0, t - fl, 0, 0, 0, .04, 48).ext(FR, sq(), fl, 0, 0, -t, 0, 0, 0, .04, 48); b.ring(FR, op + .2, op, t * 2 - .1, 0, 0, 0, 'z', 72);
    if (lian) { for (const x of sides) { b.box(FR, .3, 11.8, t * 2 - .1, x * 5.84, 0, 0, .03); for (let i = 0; i < 3; i++) b.box(M.gold, .04, .5, .12, x * 6, -.6 + i * .6, 0, 0); } for (const y of sides) b.box(K === 'slw' ? FR : M.lens, 11.6, .1, t * 2 - .1, 0, y * 5.93, 0, 0); }
    else for (const s of sides) if (/^(duo|core|nzp|nzu)$/.test(K)) { b.box(FR, .3, 9.4, t * 2 - .1, s * 5.72, 0, 0, .04).box(FR, 9.4, .3, t * 2 - .1, 0, s * 5.72, 0, .04); } else { for (const u of sides) b.box(FR, .3, 3.2, t * 2 - .1, s * 5.8, u * 4, 0, .04).box(FR, 3.2, .3, t * 2 - .1, u * 4, s * 5.8, 0, .04); }
    if (/^(arc|arp|t30)$/.test(K)) for (const x of sides) for (const y of sides) for (let i = 0; i < 3; i++) b.box(FR, 1.5, .1, .06, x * (4.55 + i * .28), y * (4.55 + i * .28), t + .02, .02, 0, 0, x * y > 0 ? -PI / 4 : PI / 4);
    if (K === 't30') for (let i = 0; i < 2; i++) b.ring(FR, 5.95 - i * .16, 5.88 - i * .16, .05, 0, 0, t + .01, 'z', 72); if (K === 'noc' || K === 'nock' || K === 'nocr') b.ring(FR, 5.8, 5.66, .1, 0, 0, t - .02, 'z', 72);
    if (K === 'sw4') b.add(FR, new THREE.CylinderGeometry(5.95, 5.62, .5, 72, 1, true).rotateX(H), 0, 0, t - .24);
    const nv = K === 'noci' || K === 'rx' ? 11 : K === 't30' || K === 'nzp' ? 5 : 4; for (let i = 0; i < nv; i++) { const a = i * PI * 2 / nv + .5; b.box(FR, 3.8, nv > 9 ? .14 : .36, .3, Math.cos(a) * 3.8, Math.sin(a) * 3.8, -t + .2, .04, nv > 9 ? .7 : .4, 0, a + .18); } b.cyl(FR, 2.05, .3, 0, 0, -t + .16, 'z', 48);
    if (K === 'nzp') decal(q, 1.7, .5, (c, W, h) => brandMark(c, 'NZXT', W / 2, h / 2, W, h * .8, w ? '#c3c6ca' : '#3f4248'), [3.95, -4.65, t + .012], [0, 0, PI / 4]);
  });
  const FB = lian ? 'LIAN LI' : { noc: 'noctua', nock: 'noctua', nocr: 'noctua', noci: 'noctua', arc: 'ARCTIC', arp: 'ARCTIC', rx: 'CORSAIR', qx: 'CORSAIR', lx: 'CORSAIR', duo: 'NZXT', core: 'NZXT', nzp: 'NZXT', nzu: 'NZXT', tlc: 'THERMALRIGHT', lwx: 'be quiet!', sw4: 'be quiet!', ax: 'MONTECH', t30: 'PHANTEKS', d30: 'PHANTEKS', mob: 'Cooler Master' }[K] || '';
  part('label', 'Cable and motor label', -9, (b, q) => fanTail(b, q, FB, t, 'DC 12V  ' + (S.rpm ? S.rpm + ' RPM' : 'BRUSHLESS')));
  part('motor', 'Motor and bearing', -2.8, b => { b.ring(M.pcbGreen, 1.5, .4, .08, 0, 0, -t + .4).ring(M.gold, .42, .18, 1.2, 0, 0, -.25, 'z', 24); for (let i = 0; i < 4; i++) { const a = i * H, c = Math.cos(a), s = Math.sin(a); b.box(M.steel, .7, .3, .5, c * .75, s * .75, -.3, .02, 0, 0, a); for (let k = 0; k < 7; k++) b.box(M.coil, .07, .62, .78, c * (.5 + k * .08), s * (.5 + k * .08), -.3, .02, 0, 0, a); } });
  return f;
}
