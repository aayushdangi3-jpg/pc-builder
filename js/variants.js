/* Builders that change shape with the chosen parts: cards, coolers, fans, cases, drives, cables */
const TH = {}; // colours of the part being built
function cm(key, color, metal, rough, o) { return M[key] || (M[key] = new THREE.MeshPhysicalMaterial({ color, metalness: metal, roughness: rough, ...o })); }
function theme(white) {
  TH.case = white ? cm('caseW', 0xe3e5e8, .1, .42) : M.case; TH.caseIn = white ? cm('caseInW', 0xd3d6da, .1, .5) : M.caseIn; TH.sink = white ? cm('sinkW', 0xdfe2e6, .25, .4) : M.sink; TH.fan = white ? cm('fanW', 0xe4e6e9, 0, .45) : M.plastic; TH.w = white ? 1 : 0;
}

/* ---------- graphics cards ---------- */
const DHUE = [[/samsung/i, '#1428a0'], [/ironwolf/i, '#c8102e'], [/skyhawk/i, '#1e7f8c'], [/exos/i, '#3a4750'], [/seagate/i, '#4b9b3a'], [/red/i, '#c8202f'], [/gold/i, '#b18a2f'], [/purple/i, '#6a3f98'], [/black/i, '#c9621a'], [/blue|wd/i, '#1560bd'], [/toshiba/i, '#c62b2b'], [/crucial/i, '#0076ce'], [/kingston/i, '#c8102e'], [/corsair/i, '#d8b400'], [/teamgroup|t-force/i, '#c23b22'], [/adata|xpg/i, '#c8242b'], [/msi/i, '#c4161c'], [/lexar/i, '#b89b5e'], [/sabrent/i, '#b87333'], [/gigabyte|aorus/i, '#e06a10'], [/sk hynix|solidigm/i, '#d9541e'], [/sandisk/i, '#d02c2f']];
const driveHue = d => (DHUE.find(([r]) => r.test(d.brand + ' ' + d.line)) || [0, '#50565d'])[1];
function fitTxt(c, s, x, y, px, max, o) { c.font = `${o.w || 700} ${px}px ${o.f}`; const w = c.measureText(s).width; txt(c, s, x, y, w > max ? px * max / w : px, o); }
function fanTheme(a) { const noc = a.brand === 'Noctua' && !/black|chromax/i.test(a.line); TH.w = a.tone === 'w' ? 1 : 0; TH.fk = noc ? 'noc' : a.rgb ? 'rgb' : 'plain'; TH.fan = noc ? cm('nocF', 0xcbb592, 0, .5) : TH.w ? cm('fanW', 0xe4e6e9, 0, .45) : M.plastic; TH.case = TH.w ? cm('caseW', 0xe3e5e8, .1, .42) : M.case; }
function gpuInfo(C) {
  const g = C.gpu, V = gvOf(g), plug = plugText(C.plug);
  say('gpu', 'The graphics card that draws every frame.', C.design.fe ? 'NVIDIA’s own two-slot design. The circuit board is a small block in the middle, so both fans blow straight through the fins and out the other side.' + (g.old ? ' This is NVIDIA’s own card, drawn here with the newest Founders Edition cooler. Older ones looked different.' : '') : `${C.design.name} is one of several designs built around the same ${g.chip} chip. They differ in cooler size, noise and looks far more than in speed. The length and thickness are real. The look follows the product line, not a scan.`, [['Model', C.design.line], ['Chip', g.chip], ['Generation', V.arch], [V.sp, g.v === 'Intel' ? g.cores * (V.eng || 8) / 128 : g.cores.toLocaleString('en')], ['Memory', `${g.vram} GB ${g.mt}`], ['Memory bus', g.bus + '-bit'], ['Boost clock', g.boost + ' GHz'], ['Board power', g.tdp + ' W'], ['Power plug', plug], ['Size, about', `${mm(C.L)} × ${mm(C.H)} × ${mm(C.T)} mm`]]);
  say('gpu-vram', 'Fast memory for textures, geometry and AI models.', (g.mt === 'HBM2' ? 'Two stacks of memory sit right beside the graphics chip, each made of several dies piled on top of each other.' : 'The chips sit as close to the graphics chip as possible, because longer wires make high speeds harder.') + (g.chips === 4 && g.vram === 16 ? ' This 16 GB card has four more on the back of the board.' : ''), [['Total', g.vram + ' GB ' + g.mt], ['Bus', g.bus + '-bit']]);
  say('gpu-power', C.plug === '12v' ? 'One small connector feeds the whole card.' : C.plug ? 'Standard power plugs.' : 'No power plug.', !C.plug ? 'The motherboard slot can supply 75 W, which is enough for this card.' : C.plug === '12v' ? 'Twelve large pins carry power, and four small sense pins tell the card how much the supply allows.' : 'An 8-pin plug is rated for 150 W and a 6-pin plug for 75 W. The slot itself can supply another 75 W.', [['Type', plug], ['Card draws', 'Up to ' + g.tdp + ' W']]);
  say('gpu-pcb', 'A complete computer on one board.', 'The graphics chip sits in the middle with memory around it. The rest of the area is mostly power circuitry.', [['Holds', 'Chip, memory, power']]);
}
/* circuit board with chip, memory, power stages. Returns where the power plug ends up. */
function gpuPCB(pcb, C, o) {
  const g = C.gpu, { w, h, cx, Z } = o, pkg = Math.min(4.9, Math.max(2.9, Math.sqrt(g.area) / 10 * 1.4 + 1.1)), q = pkg / 2;
  const part = (id, nm, z, make, x = {}) => { const n = node(pcb, id, nm, { ex: [0, 0, z * 1.7], view: [.45, .4, 1], ...x }), b = new Batch(); make(b, n); b.done(n); };
  buildGpuDie(pcb, C, pkg, cx, 0, Z, 6.1);
  part('gpu-vram', `${g.mt} memory`, 2.2, (b, n) => {
    if (g.mt === 'HBM2') { for (const s of [-1, 1]) { b.box(M.silicon, 1.1, .8, .1, cx + s * .6, q * .72, Z + .2, .01); b.box(M.nickel, 1, .7, .02, cx + s * .6, q * .72, Z + .26, .005); } return; }
    const L = { 16: [5, 5, 3, 3], 12: [4, 4, 4, 0], 11: [4, 4, 3, 0], 10: [4, 3, 3, 0], 3: [1, 1, 1, 0], 2: [0, 1, 1, 0], 8: [3, 3, 2, 0], 6: [2, 2, 2, 0], 5: [2, 2, 1, 0], 4: [0, 2, 2, 0] }[g.chips], at = []; // left, right, top, bottom
    L.forEach((k, s) => { for (let i = 0; i < k; i++) { const t = (i - (k - 1) / 2) * (s < 2 ? 1.5 : 1.62); at.push(s < 2 ? [cx + (s ? 1 : -1) * (q + 1), t, H] : [cx + t, (s === 2 ? 1 : -1) * (q + 1.15), 0]); } });
    const m = new THREE.MeshStandardMaterial({ map: canvas(140, 120, (c, W, Hh) => { txt(c, g.mt, W / 2, Hh * .4, 24, { c: '#8b8f96', f: 'Arial', w: 600 }); txt(c, (g.vram / g.chips >= 1 ? Math.min(2, Math.round(g.vram / g.chips)) + 'GB' : g.vram / g.chips * 1024 + 'MB'), W / 2, Hh * .66, 16, { c: '#777b82', f: 'Arial', w: 400 }); }), transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const [x, y, r] of at) { b.box(M.chip, r ? 1.2 : 1.4, r ? 1.4 : 1.2, .1, x, y, Z + .06, .015); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), m); p.position.set(x, y, Z + .113); p.rotation.z = r; p.userData.noAO = true; n.add(p); }
  });
  const ph = Math.max(5, Math.round(g.tdp / 24)), step = Math.min(.83, (h - 1.4) / Math.ceil(ph / 2));
  part('gpu-vrm', 'Power delivery', 1.1, b => {
    for (let i = 0; i < ph; i++) { const s = i % 2 ? 1 : -1, y = -h / 2 + .8 + Math.floor(i / 2) * step, x = cx + s * (q + 2.11); b.box(M.choke, .62, .66, .32, x, y, Z + .16, .05); if (w > 11) b.box(M.chip, .5, .5, .09, x + s * .75, y, Z + .045, .01).box(M.solder, .54, .3, .03, x + s * .75, y, Z + .015, 0); }
    for (let i = 0; i < 6; i++) b.cyl(M.steel, .2, .3, cx - 2 + i * .8, -h / 2 + .45, Z + .15, 'z', 16);
  });
  const top = o.top, px = o.px;
  if (C.plug) part('gpu-power', C.plug === '12v' ? '12V-2x6 power socket' : 'Power sockets', .4, b => {
    if (C.plug === '12v') { b.box(M.plastic, 2.1, 1.7, .85, px, top - .8, Z + .45, .06).box(M.black, 1.85, .1, .62, px, top + .02, Z + .45, .01); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.box(M.gold, .07, .5, .07, px - .75 + i * .3, top - .15, Z + .45 + s * .15, 0); }
    else for (let k = 0; k < plugs(C.plug); k++) { const x = px + k * 2.1, six = k >= C.plug % 10, m = six ? 3 : 4; b.box(M.plastic, six ? 1.45 : 1.9, 1.7, 1.05, x, top - .8, Z + .55, .06); for (let i = 0; i < m; i++) for (const s of [-1, 1]) b.box(M.black, .33, .06, .33, x - (m - 1) * .21 + i * .42, top + .06, Z + .55 + s * .22, 0).box(M.gold, .1, .08, .1, x - (m - 1) * .21 + i * .42, top + .07, Z + .55 + s * .22, 0); }
  }, { ex: [0, 3, 0] });
  part('gpu-board', 'Bare circuit board', -1.6, b => {
    const x = o.x ?? cx, m = new THREE.MeshPhysicalMaterial({ map: pcbTex(w, h, 60, '#0c1013', '#26343a', 77, 1.4), roughness: .42, metalness: .15 }); b.box(M.pcbEdge, w, h, .14, x, 0, Z - .08, 0); b.add(m, new THREE.PlaneGeometry(w, h), x, 0, Z); b.add(m, new THREE.PlaneGeometry(w, h), x, 0, Z - .16, 0, PI);
    smds(b, x - w / 2 + .2, -h / 2 + .2, x + w / 2 - .2, h / 2 - .2, Z, Math.round(w * h * 3), 12, [[cx - q - 1.7, -q - .1, cx + q + 1.7, q + .1], [cx - 2.6, -h / 2, cx + 2.6, h / 2], [cx - q - 3.3, -h / 2, cx - q - 1.7, h / 2], [cx + q + 1.7, -h / 2, cx + q + 3.3, h / 2]]);
    if (g.chips === 4 && g.vram === 16) for (let i = 0; i < 4; i++) b.box(M.chip, 1.3, 1.2, .1, cx + (i < 2 ? q + .6 : (i - 2.5) * 1.6), i < 2 ? (i - .5) * 1.5 : q + 1.15, Z - .21, .015);
  }, { view: [.3, .5, 1] });
}
function ioBracket(b, L, T, HH, Z, nd) {
  const s = rr(T + .05, 12.2, .15), n = [-3.9, -1.5, .9, 3.3], u = z => -z; for (const y of n) s.holes.push(slot(u(Z + .37) * -1, y, 1, 1.8, .08)); for (let i = 0; i < 9; i++) if (T > 3.6) s.holes.push(slot(T / 2 - 1, -4.6 + i * 1.12, Math.min(1.3, T * .3), .55, .2));
  b.ext(M.zinc, s, .1, -L / 2 - .02, 0, 0, 0, -H, 0).box(M.zinc, 1.2, .1, T, -L / 2 + .45, 6.15, 0, .02);
  n.forEach((y, i) => { const z = Z + .37; b.box(M.zinc, 1.5, 1.66, .75, -L / 2 + .7, y, z, .03).box(M.black, .1, 1.45, .52, -L / 2 - .04, y, z, .02); for (let k = 0; k < 9; k++) b.box(M.gold, .12, .05, .03, -L / 2 - .09, y - .5 + k * .125, z + .09, 0); if (nd) decal(nd, .8, .28, (c, w, h) => txt(c, i === 3 ? 'HDMI' : 'DP', w / 2, h / 2, h * .8, { f: 'Arial', c: '#2b2e33' }), [-L / 2 - .13, y + 1.08, z], [0, -H, 0], { s: 140 }); });
  for (const y of [-5.6, 5.6]) b.screw(-L / 2 - .12, y, -T / 2 + .5, .16, 'x', -1); b.cyl(M.steel, .3, .12, -L / 2 + .3, 6.24, T / 2 - .7, 'y', 20);
}
/* ---------- cooling ---------- */
function buildRadiator2(root, C) {
  const n = C.cooler.n, s = C.cooler.fan, L = n * s, W = s, e = L / 2, tk = e + .9, zc = s === 14 ? 10.1 : 10;
  const g = node(root, 'radiator', `${L * 10} mm radiator`, { at: [C.radX, 43.4 - C.case.drop, zc], ex: [0, 23, 0], pose: [.5, 0, 0], view: [.35, .5, 1] });
  INFO.radiator[2] = [['Fans', `${n} × ${s * 10} mm`], ['Size', `${mm(C.radL)} × ${s * 10} × 27 mm`], ['Core', 'Aluminium']];
  const part = (k, nm, ex, make) => { const q = node(g, 'radiator-' + k, nm, { ex, view: [.4, .7, 1], ...(k === 'badge' ? { info: say('radiator-badge', 'The logo and the serial label.', 'Makers print or rivet their name on the side that faces the glass.') } : {}) }), b = new Batch(); make(b, q); b.done(q); };
  part('shell', 'Steel side channels', [0, 7, 0], b => { for (const t of [-1, 1]) { const p = rr(L, 2.7, .1), m = Math.round(L / 4.5); for (let i = 0; i < m; i++) p.holes.push(slot(-e + L / m * (i + .5), 0, 3, .7, .3)); b.ext(TH.case, p, .12, 0, 0, t * (W / 2 - .06) - .06); for (const u of [-1, 1]) { const q = rr(L, .9, .05); for (let f = 0; f < n; f++) for (const v of [-1, 1]) q.holes.push(hole(-e + s * (f + .5) + v * s * .4375, t * .2, .2)); b.ext(TH.case, q, .1, 0, u * 1.3 + .05, t * (W / 2 - .55), H); } } });
  const cw = W - 1.2, m = Math.round(cw / .83), pitch = cw / m;
  part('fins', 'Folded cooling fins', [0, 2.6, 0], b => { for (let c = 0; c < m; c++) { const z0 = -cw / 2 + pitch * (c + .5), a = pitch / 2 - .1, pos = [], idx = [], k = Math.round(L * 12.8); for (let i = 0; i <= k; i++) { const x = -e + .1 + (L - .2) * i / k, z = z0 + (i % 2 ? a : -a); pos.push(x, -1.05, z, x, 1.05, z); if (i < k) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } } let q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q = q.toNonIndexed(); q.computeVertexNormals(); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); b.add(M.finRad, q); } });
  part('tubes', 'Flat coolant tubes', [0, -2.8, 0], b => { for (let c = 0; c <= m; c++) b.box(M.finRad, L + .4, 2, .17, 0, 0, -cw / 2 + pitch * c, .06); });
  part('badge', 'Maker badge and labels', [0, 0, 6], (b, q) => { const col = TH.w ? '#4a4d52' : '#b9bdc3'; for (const t of [-1, 1]) decal(q, 6, 1.3, (c, w, h) => brandMark(c, C.cooler.brand, w / 2, h / 2, w * .9, h * .7, col), [0, 0, t * (W / 2 + .015)], [0, t > 0 ? 0 : PI, 0], { metal: .4 }); decal(q, 1.5, 2.2, (c, w, h) => { c.fillStyle = '#e9eaec'; c.fillRect(0, 0, w, h); txt(c, L * 10 + ' mm', w / 2, h * .14, h * .11, { f: 'Arial', c: '#16181b' }); qr(c, w * .2, h * .26, w * .6, n + s, '#16181b', '#e9eaec'); cert(c, w * .06, h * .88, h * .09, '#33363b'); }, [-tk - .96, 0, 2.6], [0, -H, 0], { solid: true }); }, );
  part('tanks', 'End tanks and ports', [0, -7.6, 0], b => { for (const t of [-1, 1]) b.box(TH.case, 1.9, 2.6, W, t * tk, 0, 0, .3).box(TH.case, .2, 2.3, W - .4, t * (e - .05), 0, 0, .03); for (const z of [8.5 - zc, 11.5 - zc]) b.cyl(M.nickel, .62, .5, tk, -1.5, z, 'y', 24).cyl(M.nickel, .45, .9, tk, -2, z, 'y', 24); b.cyl(M.nickel, .5, .12, -tk, 1.34, 0, 'y', 24).cyl(M.black, .22, .14, -tk, 1.35, 0, 'y', 6); });
}
const FI = fan => fan === 12 ? 0 : fan;
/* Where each group sits. rot points the fan's face the way 'face' says; fans in a group stack along y (dir 1) or x. */
function fanPlaces(C) {
  const k = C.case, L = C.lay, o = {}, f = frontBank(C); if (L.side) o.side = { at: k.style === 'angle' ? [k.F - 6, sideY(k), k.Z - 6] : [k.F - 8.9, sideY(k), .5], rot: k.style === 'angle' ? [0, PI / 4, 0] : [0, 0, 0], ex: [24, 0, 10], dir: 1, face: 'inner' };
  if (L.bottom) o.bottom = { at: [k.F > 18 ? -1.5 : -4, k.floor + 4.35, 9.8], rot: [-H, 0, 0], ex: [0, 0, 27], dir: 0, face: 'inner' }; if (L.front) o.front = { at: [f.x + 1.25, f.y, f.z], rot: [0, H, 0], ex: [16, 0, 0], dir: 1, face: 'outer' };
  if (C.cooler.k === 'aio') o.top = { at: [C.radX, 40.75 - k.drop, C.cooler.fan === 14 ? 10.1 : 10], rot: [H, 0, 0], ex: [0, 13, 0], dir: 0, face: 'inner' }; else if (L.top) o.top = { at: [-22.7 + L.top.n * 6.01, k.T - 2, 10], rot: [H, 0, 0], ex: [0, 16, 0], dir: 0, face: 'inner' };
  if (L.rear) o.rear = { at: [-21.7, 32, 10.7], rot: [0, H, 0], ex: [-20, 0, 6], dir: 0, face: 'inner' }; return o;
}
const fanOff = (l, i) => (i - (l.n - 1) / 2) * (l.size + .02);
function fanInfo(S, l) { const way = l.dir === 'in' ? 'It pulls cool air into the case.' : 'It pushes warm air out of the case.'; return say('fx-' + S.id + l.dir, S.about, way + (S.rev ? ' The blades are reversed, so air comes out of the lit side.' : ' Air enters the open side and leaves past the struts.'), [['Model', S.brand + ' ' + S.line], ['Size', `120 × ${S.th} mm`], ['Blades', S.blades + (S.rev ? ', reversed' : '')], ...(S.rpm ? [['Top speed', S.rpm.toLocaleString('en') + ' rpm']] : []), ['Lighting', S.lit ? 'Addressable RGB' : 'None']]); }
function buildFans2(root, C) {
  const k = C.case, a = C.cooler, P = fanPlaces(C), L = { ...C.lay }; if (a.k === 'aio' && !L.top) L.top = { n: a.n, size: a.fan, dir: 'out', ids: Array(a.n).fill(''), rad: 1 };
  const NM = { front: 'Front fans', side: 'Side fans', bottom: 'Bottom fans', top: a.k === 'aio' ? 'Radiator fans' : 'Top fans' };
  for (const [g, nm] of [['top'], ['side'], ['bottom'], ['front'], ['rear']]) {
    const l = L[g], p = P[g]; if (!l || !l.rad && !l.ids.some(Boolean)) continue;
    if (l.rad) fanTheme(a); else { TH.fan = k.white ? cm('fanW', 0xe4e6e9, 0, .45) : M.plastic; TH.w = k.white ? 1 : 0; TH.fk = k.led ? 'rgb' : 'plain'; }
    const own = l.rad ? `${a.brand} fan` : 'Case fan', cnt = {}; for (const id of l.ids) if (id || l.rad) { const s = id && id !== 'stock' ? CAT.fans[id].brand + ' ' + CAT.fans[id].line : own; cnt[s] = (cnt[s] || 0) + 1; }
    const one = (par, id, name, i, at, rot, more) => { const S = CAT.fans[l.ids[i]], real = S && S.id !== 'stock' ? S : null, rev = real ? real.rev : g === 'side' || g === 'bottom', face = (l.dir === 'out') !== !!rev ? 'inner' : 'outer', flip = face !== p.face; TH.fs = real;
      const h = new THREE.Euler(...rot), q = new THREE.Quaternion().setFromEuler(h), d = real ? (real.th - 25) / 20 : 0, v = new THREE.Vector3(0, 0, d).applyQuaternion(q); if (flip) q.multiply(new THREE.Quaternion().setFromAxisAngle(p.dir ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), PI)); const e = new THREE.Euler().setFromQuaternion(q);
      const f = buildFan(par, id, name, { at: [at[0] + v.x, at[1] + v.y, at[2] + v.z], rot: [e.x, e.y, e.z], ...(real ? { dir: p.dir, info: fanInfo(real, l) } : {}), ...more }); if (l.size !== 12) f.scale.set(l.size / 12, l.size / 12, 1); TH.fs = null; };
    if (g === 'rear') { one(root, 'fan-rear', 'Rear fan', 0, p.at, p.rot, { ex: p.ex, pose: [0, 0, 0] }); continue; }
    say('fans-' + g, Object.entries(cnt).map(([s, n]) => `${n} × ${s}`).join(', ') + '.', l.rad ? 'They push air through the radiator' + (l.dir === 'out' ? ' and out of the top of the case.' : ' and into the case.') : l.dir === 'in' ? 'This group is set to intake, so it pulls cool air in.' : 'This group is set to exhaust, so it pushes warm air out.', [['Direction', l.dir === 'in' ? 'Intake' : 'Exhaust']]);
    const G = node(root, 'fans-' + g, NM[g], { info: 'fans-' + g, at: p.at, rot: p.rot, ex: p.ex, pose: [0, 0, 0], view: [.4, .3, 1] });
    for (let i = 0; i < l.n; i++) if (l.ids[i] || l.rad) { const o = fanOff(l, i); one(G, `${g}-${i + 1}`, `Fan ${i + 1}`, i, p.dir ? [0, o, 0] : [o, 0, 0], [0, 0, 0], { ex: p.dir ? [0, o * .35, 0] : [o * .35, 0, 0] }); }
  }
  themeCase(k); const f = frontBank(C); if (f && f.bracket) { // steel bracket the front fans screw to; a card can reach no further than this
    const x = k.gx, y0 = k.y0 + .3, y1 = f.top, z0 = .1, z1 = k.Z - .5, g = node(root, 'front-bracket', 'Front fan bracket', { info: say('front-bracket', 'The steel plate that holds the front fans.', 'It marks how long a graphics card can be. The space between it and the front panel is taken up by the fans, filters and the front cover.', [['Longest card', mm(k.len) + ' mm']]), ex: [11, 0, 0], view: [-.8, .3, .6] }), b = new Batch();
    const p = rr(z1 - z0, y1 - y0, .3, -(z0 + z1) / 2, (y0 + y1) / 2); for (let i = 0; i < f.n; i++) p.holes.push(hole(-f.z, Math.min(y1 - f.size / 2 - .1, f.y) + (i - (f.n - 1) / 2) * (f.size + .02), f.size / 2 - .45)); b.ext(TH.caseIn, p, .14, x, 0, 0, 0, H);
    const a = f.x + f.th + .1, w = k.F - .7 - a; if (w > .4) b.box(TH.caseIn, w, y1 - y0, .12, a + w / 2, (y0 + y1) / 2, k.Z - .62, 0).box(TH.caseIn, w, .12, z1 - z0, a + w / 2, y1, (z0 + z1) / 2, 0); b.done(g);
  }
}
function buildAir(root, C) {
  fanTheme(C.cooler); const a = C.cooler, dark = /black|dark|digital|chromax/i.test(a.line) || a.brand === 'be quiet!', FM = a.tone === 'w' ? cm('finW', 0xe2e5e9, .3, .4, { side: 2 }) : dark && a.tone !== 'n' ? cm('finK', 0x2a2c30, .6, .42, { side: 2 }) : M.finAlu; TH.sink = a.tone === 'w' ? cm('sinkW', 0xdfe2e6, .25, .4) : /Noctua/.test(a.brand) && !dark ? M.finAlu : M.sink; const low = a.k === 'low', s = a.fan, cx = MB[0] + C.mobo.cx, g = node(root, 'cooler', a.name, { at: [cx, 30.45, 1.62], ex: [0, 3, 38], view: [.8, .4, .9], xview: [.6, .6, .9] });
  say('cooler', 'Heat pipes carry heat up into metal fins.', low ? 'It is short enough for very small cases, but it can only handle low-power processors.' : 'There is no pump and nothing to leak. Pipes move heat from the processor to the fins, and fans push it towards the rear exhaust.', [['Height', mm(a.h) + ' mm'], ['Fans', `${a.n} × ${mm(s)} mm`], ['Suits up to about', a.w + ' W']]);
  const part = (k, nm, ex, make, i) => { const n = node(g, 'cooler-' + k, nm, { ex, view: [.8, .4, .9], info: i }), b = new Batch(); make(b, n); b.done(n); return n; };
  part('base', 'Copper base and bracket', [0, 0, -5], b => { b.box(M.copper, 4, 4, .5, 0, 0, .25, .06).box(M.nickel, 4.2, 4.2, .7, 0, 0, .85, .08); for (const t of [-1, 1]) { b.box(M.steel, 9.4, .9, .2, 0, t * 2.5, .5, .04); for (const x of [-1, 1]) b.cyl(M.steel, .35, .9, x * 4.15, t * 2.6, .7, 'z', 18); } }, say('cooler-base', 'The part that touches the processor.', 'It has to be very flat. The bracket presses it down evenly with springs.', [['Contact', 'Copper']]));
  const pipes = low ? 4 : a.n === 2 ? 6 : 4, tw = low ? [0] : a.n === 2 ? [-4.1, 4.1] : [-1], dep = low ? 9.2 : a.n === 2 ? (s > 12 ? 5.2 : 4.6) : 4.8, wd = low ? 9.2 : s > 12 ? 14.6 : 12.4, z0 = low ? 1.5 : 4.2, z1 = low ? 3.1 : a.h - .3;
  part('pipes', 'Heat pipes', [0, 0, -1.5], b => { for (let i = 0; i < pipes; i++) { const y = (i - (pipes - 1) / 2) * (low ? 1.2 : wd / pipes * .82), yb = (i - (pipes - 1) / 2) * .62; if (low) { b.tube(M.nickel, [[-3.9, y, 2.2], [-3.2, y, 1.1], [0, yb, .85], [3.2, y, 1.1], [3.9, y, 2.2]], .28, 40, 10); continue; } for (const t of tw) { b.tube(M.nickel, [[0, yb, .85], [t * .45 + (tw.length < 2 ? .8 * (i % 2 ? 1 : -1) : 0), yb, .95], [t * .95, y * .8, 2.2], [t, y, 3.8], [t, y, 8], [t, y, a.h]], .3, 50, 10); b.cyl(M.nickel, .3, .12, t, y, a.h + .02, 'z', 14, .16); } } }, 'gpu-pipes');
  tw.forEach((t, i) => part('fins' + (i || ''), tw.length > 1 ? `Fin tower ${i + 1}` : 'Fin stack', [low ? 0 : t * 1.4, 0, 3], (b, n) => {
    if (low) { for (let y = -wd / 2; y <= wd / 2; y += .2) b.box(FM, dep, .04, z1 - z0, 0, y, (z0 + z1) / 2, 0); return; }
    for (let z = z0; z < z1; z += .24) b.ext(FM, poly([[-dep / 2, -wd / 2 + .5], [-dep / 2 + .5, -wd / 2], [dep / 2 - .5, -wd / 2], [dep / 2, -wd / 2 + .5], [dep / 2 - .3, 0], [dep / 2, wd / 2 - .5], [dep / 2 - .5, wd / 2], [-dep / 2 + .5, wd / 2], [-dep / 2, wd / 2 - .5], [-dep / 2 + .3, 0]]), .04, t, 0, z); b.box(TH.sink, dep - .6, wd - .8, .14, t, 0, z1 + .05, .05); if (a.rgb) b.ext(M.rgbDim, holes(rr(dep - .5, wd - .7, .3), rr(dep - .9, wd - 1.1, .2, 0, 0, THREE.Path)), .1, t, 0, z1 + .08); if (a.lcd && !i) { b.box(M.gloss, dep - .3, 8, .4, t, 0, z1 + .3, .08); decal(n, 7, dep - 1, (c, w, h) => { txt(c, '47°C', w * .4, h * .42, h * .5, { f: 'Arial' }); txt(c, 'CPU', w * .84, h * .3, h * .18, { f: 'Arial', c: '#9fd0ff' }); txt(c, '38%', w * .84, h * .56, h * .18, { f: 'Arial', c: '#9fd0ff' }); c.fillStyle = '#25303a'; c.fillRect(w * .06, h * .84, w * .88, h * .07); c.fillStyle = '#63b3ff'; c.fillRect(w * .06, h * .84, w * .36, h * .07); }, [t, 0, z1 + .515], [0, 0, H], { glow: 1 }); } else decal(n, wd - 2, 1.5, (c, w, h) => brandMark(c, a.brand, w / 2, h / 2, w * .9, h * .62, TH.sink === M.sink ? '#c9ccd1' : '#3a3d42'), [t + dep / 2 - 1.05, 0, z1 + .135], [0, 0, H], { metal: .4 });
  }, say('cooler-fins', 'Dozens of thin aluminium plates.', 'They are pressed or soldered onto the heat pipes. The gaps are sized so the fan can push air through them quietly.', [['Material', 'Aluminium']])));
  if (!low) part('clips', 'Fan clips and rubber strips', [0, 0, 1], b => { for (const t of tw) for (const q of [-1, 1]) for (const u of [-1, 1]) { const x = t + q * (dep / 2 + .06), y = u * (wd / 2 - .9); b.box(M.rubber, .12, .5, z1 - z0 - 1.6, x, y, (z0 + z1) / 2, .03); } for (const u of [-1, 1]) { const x = (tw.length > 1 ? 4.1 : -1) + dep / 2, y = u * (wd / 2 + .08), za = (z0 + z1) / 2; b.tube(M.steel, [[x - 1, y, za + 3.6], [x - .4, y, za + 4], [x + 2.2, y * .98, za + 4], [x + 2.8, y * .9, za + 4.6]], .06, 24, 6).tube(M.steel, [[x - 1, y, za - 3.6], [x - .4, y, za - 4], [x + 2.2, y * .98, za - 4], [x + 2.8, y * .9, za - 4.6]], .06, 24, 6).tube(M.steel, [[x - 1, y, za - 3.6], [x - 1.1, y, za], [x - 1, y, za + 3.6]], .06, 20, 6); } }, say('cooler-clips', 'Bent wire that holds the fan on.', 'It hooks into the fan’s screw holes and snaps over the fins, so the fan comes off without tools. Rubber strips stop it buzzing.'));
  const fz = low ? 3.4 : Math.min(a.h - s / 2, (z0 + a.h) / 2 + .3), raise = !low && s > 12 && C.ram.h > 3.8 ? .8 : 0, fs = low ? [[0, 0, 4.0, 0, 0, 0]] : tw.length > 1 ? [[0, 0, fz, 0, H, 0], [4.1 + dep / 2 + 1.3, 0, fz + raise, 0, H, 0]] : [[-1 + dep / 2 + 1.3, 0, fz, 0, H, 0]];
  fs.forEach((f, i) => { const n = buildFan(g, 'cooler-fan' + (i + 1), fs.length > 1 ? (i ? 'Front fan' : 'Middle fan') : 'Fan', { at: f.slice(0, 3), rot: f.slice(3), ex: low ? [0, 0, 7] : i ? [9, 0, 0] : tw.length > 1 ? [0, 0, 15] : [9, 0, 0] }); n.scale.set(s / 12, s / 12, low ? .55 : 1); });
}

/* ---------- drives ---------- */
function drivePlaces(C) {
  const k = C.case; if (k.type === 'dual') return [[8, k.floor + 10.8, -5.2, 0], [8, k.floor + 26.5, -5.2, 0]]; if (!k.sh) return [[-13, 31, -1.4, 0], [-13, 23.2, -1.4, 0]];
  const z = k.Z - 9.6; return [[2.5, k.y0 + 2.3, z, 1], [2.5, k.y0 + 5.6, z, 1]]; // flag 1: lies flat in the power supply cover
}
function buildDrives(root, C) {
  const pl = drivePlaces(C);
  C.dr.forEach((d, i) => {
    const [x, y, z, flat] = pl[i], hdd = d.k === 'hdd', id = 'drive-' + (i + 1);
    say(id, hdd ? 'Cheap, large storage on spinning disks.' : 'Solid-state storage in a slim metal case.', hdd ? 'Tiny heads fly over the disks and read magnetic marks. It is much slower than an SSD, so use it for backups, video and archives.' : 'It uses the same kind of flash memory as an M.2 drive. The older SATA link limits its speed, but it is still far faster than a hard disk.', [['Model', d.line], ['Capacity', d.cap], ['Speed, about', hdd ? '0.2 to 0.28 GB/s' : '0.55 GB/s'], ['Link', 'SATA 6 Gb/s'], ['Size', hdd ? '147 × 102 × 26 mm' : '100 × 70 × 7 mm']]);
    const g = node(root, id, d.name, { at: [x, y, z], rot: flat ? [-H, 0, 0] : [0, 0, 0], ex: k2(C, i), pose: [0, 0, 0], view: [.35, .5, 1], xview: [.8, .5, .8] });
    const part = (k, nm, zz, lead, text, make) => { const n = node(g, id + '-' + k, nm, { info: say((hdd ? 'hdd-' : 'sata-') + k, lead, text), ex: [0, 0, zz], view: [.35, .5, 1] }), b = new Batch(); make(b, n); b.done(n); };
    if (hdd) {
      part('lid', 'Sealed lid', 9, 'Keeps dust out.', 'A single speck of dust is larger than the gap under the heads. Large drives are filled with helium to reduce drag.', (b, n) => { b.ext(M.alu, rr(9.9, 14.4, .4), .12, 0, 0, 1.18, 0, 0, 0, .03); for (const a of [-1, 1]) for (const q of [-1, 0, 1]) b.screw(a * 4.5, q * 6.7, 1.3, .2); decal(n, 8, 9, (c, w, h) => { c.fillStyle = '#a4a9ae'; c.fillRect(0, 0, w, h); c.fillStyle = driveHue(d); c.fillRect(0, 0, w, h * .3); brandMark(c, d.brand || 'HDD', w * .05, h * .095, w * .5, h * .1, '#fff', { a: 'left' }); fitTxt(c, d.line, w * .05, h * .2, h * .075, w * .9, { a: 'left', f: 'Arial', w: 500 }); txt(c, d.cap, w * .95, h * .09, h * .1, { a: 'right', f: 'Arial', w: 800 }); txt(c, '3.5-INCH HARD DISK', w / 2, h * .36, h * .042, { f: 'Arial', w: 600, c: '#444' }); txt(c, 'SATA 6Gb/s   INTERNAL DRIVE', w / 2, h * .43, h * .042, { f: 'Arial', w: 400, c: '#444' }); const R = rng(6); c.fillStyle = '#111'; for (let q = w * .05; q < w * .62; q += 3 + R() * 6) c.fillRect(q, h * .56, 1 + R() * 3, h * .12); txt(c, 'P/N  ' + (d.mpn || d.id).toUpperCase(), w * .05, h * .73, h * .036, { a: 'left', f: 'Arial', w: 500, c: '#222' }); txt(c, 'DC 5V  12V    DO NOT COVER THE BREATHER HOLE', w * .05, h * .8, h * .03, { a: 'left', f: 'Arial', w: 500, c: '#222' }); cert(c, w * .05, h * .91, h * .05, '#222'); qr(c, w * .72, h * .56, w * .2, 9, '#111', '#e4e5e7'); }, [0, .5, 1.31], [0, 0, 0], { solid: true }); });
      const np = d.tb > 12 ? 5 : d.tb > 6 ? 3 : 2;
      part('platters', 'Magnetic disks', 5.5, 'Mirror-smooth disks that hold the data.', 'Most spin 5,400 or 7,200 times a minute. Bits are stored as tiny magnetised patches in circular tracks.', b => { for (let q = 0; q < np; q++) b.ring(M.nickel, 4.65, 1.25, .08, 0, 2.2, .95 - q * 1.5 / np, 'z', 80); b.cyl(M.steel, 1.4, .16, 0, 2.2, 1.0, 'z', 40); for (let q = 0; q < 6; q++) b.cyl(M.black, .1, .02, Math.cos(q * PI / 3) * .9, 2.2 + Math.sin(q * PI / 3) * .9, 1.09, 'z', 8); });
      part('arm', 'Actuator arm and heads', 3.6, 'Swings the heads across the disks.', 'A coil between strong magnets moves it to any track in a few thousandths of a second. The heads never touch the surface.', b => { for (let q = 0; q < np; q++) b.ext(M.alu, poly([[-.7, -.5], [.7, -.5], [.18, 5.6], [-.18, 5.6]]), .06, 3.2, -4.3, 1.02 - q * 1.5 / np, 0, 0, .42); b.cyl(M.steel, .7, 1.7, 3.2, -4.3, .3, 'z', 30).ext(M.copper, rr(2.4, 1.6, .5), .3, 2.6, -5.8, .3).box(M.steel, 4.4, 2.6, .25, 2.4, -5.7, -.2, .1); });
      part('body', 'Cast body and motor', 0, 'A heavy aluminium frame.', 'Its stiffness keeps everything aligned. The motor sits in the centre of the disks.', b => { b.ext(M.aluDark, holes(rr(10.16, 14.7, .4), rr(9.5, 14, .5, 0, 0, THREE.Path)), 2.3, 0, 0, -1.15); b.box(M.aluDark, 9.8, 14.4, .3, 0, 0, -1, .05).cyl(M.steel, 1.2, 1.6, 0, 2.2, -.1, 'z', 40); });
      part('pcb', 'Controller board', -3.5, 'Runs the motor, the heads and the SATA link.', 'It holds a processor and a memory cache. The data and power plugs are at the end.', b => { b.box(M.pcbGreen, 9, 6, .12, 0, -4, -1.26, 0).box(M.chip, 1.6, 1.6, .14, -1.5, -3.6, -1.38, .02).box(M.chip, 1.2, .9, .12, 1.4, -3.4, -1.38, .02).box(M.plastic, 4.6, .7, .6, -1.6, -7.1, -1, .04).box(M.gold, 3.8, .3, .1, -1.6, -7.45, -1, 0); });
    } else {
      part('lid', 'Metal cover', 3.6, 'A thin aluminium shell.', 'It protects the board and helps carry heat away.', (b, n) => { b.ext(M.aluDark, rr(9.98, 6.95, .25), .1, 0, 0, .25, 0, 0, 0, .02); decal(n, 8, 5, (c, w, h) => { c.fillStyle = driveHue(d); c.fillRect(0, h * .86, w, h * .06); brandMark(c, d.brand || 'SSD', w * .05, h * .2, w * .75, h * .2, '#fff', { a: 'left' }); txt(c, 'SATA 6Gb/s   2.5-INCH SOLID STATE DRIVE', w * .05, h * .96, h * .05, { a: 'left', f: 'Arial', w: 500, c: '#b9bcc2' }); qr(c, w * .8, h * .56, w * .13, 5, '#dfe1e4', '#33363b'); fitTxt(c, d.line, w * .05, h * .42, h * .13, w * .9, { a: 'left', f: 'Arial', w: 500, c: '#dfe1e4' }); txt(c, d.cap, w * .05, h * .68, h * .2, { a: 'left', f: 'Arial', w: 800 }); }, [0, 0, .36]); });
      part('board', 'Circuit board and flash', 1.2, 'Most of the case is empty.', 'The working parts fill only a small board. The size exists to match old laptop hard disks.', b => { b.box(M.pcb, 6.4, 6, .1, -1.6, 0, .02, 0).box(M.chip, 1.5, 1.5, .12, -2.9, 1.4, .13, .015).box(M.chip, 1, 1.3, .1, -3.2, -1.2, .12, .015); for (const q of [-1.6, 1.6]) b.box(M.chip, 1.8, 1.4, .12, .2, q, .13, .015); smds(b, -4.5, -2.8, 1.3, 2.8, .07, 90, 4, [[-3.8, -2, -2, 2.3], [-.8, -2.4, 1.2, 2.4]], 0); b.box(M.plastic, .7, 4.4, .45, -4.75, 0, .05, .03).box(M.gold, .3, 3.8, .06, -5, 0, .05, 0); });
      part('body', 'Lower shell', -1.5, 'The other half of the case.', 'Screw holes along the edge fit standard drive bays.', b => { b.ext(M.aluDark, holes(rr(10, 7, .25), rr(9.7, 6.7, .2, 0, 0, THREE.Path)), .55, 0, 0, -.32).box(M.aluDark, 9.9, 6.9, .08, 0, 0, -.31, 0); });
    }
  });
}
const k2 = (C, i) => C.case.type === 'dual' ? [14, i * 4, -22] : C.case.sh ? [16, -4 + i * 5, 24] : [-6, i * 3, -20];

function boardHoles(m) { const r = -12.2 + m.w, b = 15.25 - m.h, xs = m.f === 'ITX' ? [-11.55, r - .65] : [-11.55, -3.9, 11.4], ys = m.f === 'ITX' ? [14.6, b + .65] : m.f === 'mATX' ? [14.6, -.9, b + .65] : [14.6, -.9, -14.6]; return xs.flatMap(x => ys.map(y => [x, y])); }

/* ---------- power supply position and cables ---------- */
function psuPlace(C) {
  const k = C.case, sfx = C.psu.f === 'SFX', s = sfx ? [12.5 / 15, 6.35 / 8.6, C.psu.len / 16] : [1, 1, Math.min(C.psu.len, 22) / 16], V = (x, y, z) => new THREE.Vector3(x, y, z), W = 15 * s[0], Hh = 8.6 * s[1], D = 16 * s[2]; let m, at, out;
  if (k.type === 'dual') { m = [V(0, -1, 0), V(0, 0, -1), V(1, 0, 0)]; at = [-22.9 + D / 2, k.floor + 3.4 + W / 2, -5.4]; out = { p: [at[0] + D / 2 + .5, at[1], -5], d: [1, 0, 0], s: [0, 1, 0] }; }
  else if (k.sh) { m = [V(0, 0, 1), V(0, -1, 0), V(1, 0, 0)]; at = [-22.9 + D / 2, k.y0 + .35 + Hh / 2, k.Z - .9 - W / 2]; out = { p: [at[0] + D / 2 + .5, at[1], at[2]], d: [1, 0, 0], s: [0, 0, 1] }; }
  else { m = [V(0, -1, 0), V(1, 0, 0), V(0, 0, 1)]; at = [k.F - .55 - Hh / 2, 38 - W / 2, .3 + D / 2]; if (!k.psu.includes(C.psu.f)) at[0] = k.F + 2.2 - Hh / 2; out = { p: [at[0], at[1], at[2] + D / 2 + .5], d: [0, 0, 1], s: [0, 1, 0] }; }
  return { quat: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(...m)), at, scale: s, out, flip: k.type !== 'dual' && !!k.sh, ex: k.type === 'dual' ? [-6, 0, -42] : k.sh ? [-8, -2, 30] : [20, 4, 12] };
}
function buildCables2(root, C) {
  const k = C.case, itx = !k.sh && k.type !== 'dual', o = psuPlace(C).out, g = node(root, 'cables', 'Sleeved power cables', { ex: k.type === 'dual' ? [0, 0, -16] : [4, 0, 10], view: [.7, .3, 1] });
  const run = (id, nm, ex, info, make) => { const n = node(g, id, nm, { ex, view: [.8, .3, 1], info }), b = new Batch(); make(b); b.done(n); };
  const P = (a, b, c, s) => [o.p[0] + o.d[0] * a + o.s[0] * b, o.p[1] + o.d[1] * a + o.s[1] * b, o.p[2] + o.d[2] * a + o.s[2] * b, ...(s || o.s)], x24 = MB[0] - 12.2 + C.mobo.w - .9, zc = k.type === 'dual' ? -4.4 : -1.35, gb = k.type === 'dual' ? 13 : 15.8;
  const plug = (b, off, w) => { const p = P(-.05, off); b.box(M.plastic, o.d[0] ? 1.1 : o.s[0] ? w : 1.1, o.s[1] ? w : 1.1, o.d[2] ? 1.1 : o.s[2] ? w : 1.1, p[0], p[1], p[2], .06); };
  run('cable-24', '24-pin ATX cable', [5, 0, 6], 'cable-24', b => {
    b.box(M.plastic, 1.05, 5.3, 1.3, x24, 28.2, 2.4, .06);
    const a = [[x24, 28.2, 2.9, 0, 1, 0], [x24, 28.2, 4, 0, 1, 0]], off = k.type === 'dual' ? 3 : itx ? 2 : -3;
    if (itx) a.push([x24 + 1.6, 28.2, 5.6, 0, 1, 0], [x24 + 5.2, 28.6, 9.4, 0, 1, 0], P(2.4, off), P(.2, off));
    else { a.push([x24 + 1.7, 28.2, 5.1, 0, 1, 0], [Math.max(4.6, x24 + 2.6), 28.2, 3.4, 0, 1, 0], [4.9, 28.2, 0, 0, 1, 0], [4.4, 27, zc * .75, .5, 1, 0], [3.4, 23, zc, 1, .3, 0]); if (k.type === 'dual') a.push([1.6, 18.6, zc, 1, .4, 0], P(5, off + .4), P(.3, off)); else a.push([1, 17, zc, 1, 0, 0], [-1, k.sh - 1, zc + .3, 1, 0, 0], [-1.5, k.y0 + 5.5, .8, 1, .2, .3], P(3, off), P(.3, off)); }
    ribbon(b, M.sleeve, a, 12, 2, itx ? .25 : .42, itx ? .115 : .185, { seg: 96, combs: [.1, .25] }); plug(b, off, 4.6);
  });
  run('cable-eps', C.mobo.eps > 1 ? 'CPU 8-pin (EPS) cables' : 'CPU 8-pin (EPS) cable', [-5, 5, 4], 'cable-eps', b => {
    [-17.9, -15.6].slice(0, C.mobo.eps).forEach((x, i) => { const off = k.type === 'dual' ? -2.2 - i * 2.3 : itx ? -2.2 : 1.6 + i * 2.4; b.box(M.plastic, 1.85, 1.05, 1.2, x, 37.6, 2.4, .06);
      const a = [[x, 37.6, 2.9, 1, 0, 0], [x, 37.8, 3.7, 1, 0, 0], [x, 39.2, 3.5, 1, 0, 0], [x, 40.3, 1.4, 1, 0, 0], [x + .3, 40.1, zc * .8, 1, 0, 0], [x + 1.6, 37, zc, 1, .1, 0]];
      if (k.type === 'dual') a.push([-8 + i * 2, 27, -3.4, 1, .6, 0], [-3 + i * 2, 18, -5.5, 1, .2, 0], P(3.6, off + 1.6, 0, [1, .6, 0]), P(.3, off)); else if (itx) a.push([-6, 33, zc, .4, 1, 0], [-1, 27, zc, .5, 1, 0], [-.5, 24.5, 4, 1, .2, 0], [1, 25.4, 12, 1, .4, 0], P(2, off), P(.2, off)); else a.push([-9, 26, zc, 1, .4, 0], [-5 + i * 2, k.sh + 1, zc, 1, 0, 0], [-3.6 + i, k.y0 + 6, .6, 1, 0, .3], P(3, off), P(.3, off));
      ribbon(b, M.sleeve, a, 4, 2, .42, .185, { seg: 100, combs: [.09], seed: i + 5 }); plug(b, off, 1.9); });
  });
  const w = C.pwr || [0, 6.9, -.8], gp = [C.gx0 + C.L / 2 + w[0], C.gy - w[2], C.gz + w[1]], twelve = C.plug === '12v', sets = plugs(C.plug);
  if (sets) say('cable-gpu', 'Power for the graphics card.', twelve ? 'One cable carries everything. Push it in until it clicks, and avoid a sharp bend right at the plug.' : `This card uses ${plugText(C.plug)}.`, [['Type', plugText(C.plug)], ['Card draws', 'About ' + C.gpu.tdp + ' W']]);
  if (sets) run('cable-gpu', twelve ? '12V-2x6 graphics cable' : 'Graphics card power cable', [6, -5, 14], 'cable-gpu', b => {
    for (let i = 0; i < sets; i++) {
      const x = gp[0] + i * 2.1, y = gp[1], z = gp[2], c = twelve ? 6 : i >= C.plug % 10 ? 3 : 4, pt = twelve ? .31 : .42, r = twelve ? .14 : .185, off = k.type === 'dual' ? -.2 : itx ? -.2 - i : 5 + i * .5, zo = Math.max(z + .9, Math.min(z + 1.1, k.Z - .5)), low = 22.7 - C.T - 1.6;
      b.box(M.plastic, twelve ? 2 : 1.85, twelve ? .85 : 1.05, 1.1, x, y, z + .35, .06); const a = [[x, y, z + .8, 1, 0, 0], [x + .1, y - .4, zo + .2, 1, 0, 0], [x + .5, y - 1.8, zo + .1, 1, 0, 0]];
      if (itx) a.splice(2, 1, [x + .6, y + 1.6, zo, 1, 0, 0], [Math.max(x + 1, 1), 25.5, zo - .4, 1, .3, 0], P(1.7, off), P(.2, off));
      else if (k.type === 'dual') a.push([x + 2, Math.max(8, low), z, 1, .2, 0], [Math.max(x + 4, -1.5), Math.max(9, low - 1), z * .7, .6, .8, .2], [3.8, 13, 5, .2, 1, 0], [4.9, 13, 0, 0, 1, 0], [3, 12.6, -2.4, 0, 1, 0], [-2, 12, -3.4, 0, 1, 0], P(.3, off)); else a.push([x + .8, Math.max(k.sh + 1.5, low), z - .4, 1, 0, 0], [-3.4 + i * .3, k.sh + .1, k.Z - 3.3, 1, 0, 0], [-3.2, k.y0 + 6, k.Z - 3.6, 1, 0, .4], P(2.4, off), P(.3, off));
      ribbon(b, M.sleeve, a, c, 2, pt, r, { seg: 90, combs: [.17], seed: 9 + i }); if (!i) plug(b, off, 2.2);
    }
  });
  if (C.dr.length) run('cable-sata', 'SATA data cables', [8, 0, 2], say('cable-sata', 'Thin data cables for the drives.', 'Each links one drive to the motherboard. The drive also takes a power plug from the supply.', [['Speed', '6 Gb/s']]), b => {
    const pl = drivePlaces(C); C.dr.forEach((d, i) => { const [x, y, z, flat] = pl[i], hdd = d.k === 'hdd', e = [MB[0] - 12.2 + C.mobo.w, itx ? 24 : 38.5 - Math.min(C.mobo.h, 24) + 4.2 - i * 1.2, 1.4], s = flat ? hdd ? [x - 1.6, y - 1, z + 7.6] : [x - 5.2, y, z] : hdd ? [x - 1.6, y - 7.6, z - 1] : [x - 5.2, y, z];
      b.tube(M.red, itx ? [s, [s[0] - .6, s[1] + 1, s[2]], [-7, 23 + i, -1.4], [-4.6, 23.4, -.4], [-4.6, 23.6, 1], e] : [s, flat ? hdd ? [s[0], s[1], s[2] + .9] : [s[0] - .7, s[1], s[2]] : [s[0] - .4, s[1] - .8, s[2]], [3, flat ? k.y0 + 6 : 13, flat ? 1 : -2.6], [4.9 - i * .4, gb, flat ? -1.3 : -.8], [4.9 - i * .4, gb + .5, 1], [e[0] + 1.4, e[1], 1.6], e], .2, 60, 8); b.box(M.plastic, .9, .5, .5, ...e, .04); });
  });
  cutWire(g, itx ? [-6, 34, 8] : [4, 30, 8]);
}
