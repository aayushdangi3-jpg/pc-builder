/* Shared modelling kit. Units are centimetres. Every shape and texture is built in code.
   Plain script (not a module) so index.html also runs from a double-click. THREE is set on window first. */
const PC = window.PC = { nodes: {}, spin: [], M: {}, rgb: null };
const M = PC.M;
const PI = Math.PI, H = PI / 2;

function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- node tree: a node is a part you can click, open and take apart ---------- */
function node(parent, id, name, o = {}) {
  const g = new THREE.Group(), V = a => new THREE.Vector3(...(a || [0, 0, 0])), Q = a => new THREE.Quaternion().setFromEuler(new THREE.Euler(...(a || [0, 0, 0])));
  const n = { id, name, g, info: o.info || id, ex: V(o.ex), base: V(o.at), rot: o.quat || Q(o.rot), pose: o.pose ? Q(o.pose) : null, view: o.view, xview: o.xview || (o.view ? null : [.9, .4, .8]), only: o.only, kids: [], e: 0, eT: 0, p: 0, parent: parent ? parent.userData.n : null };
  g.name = id; g.userData.n = n; g.position.copy(n.base); g.quaternion.copy(n.rot);
  if (parent) { parent.add(g); if (n.parent) n.parent.kids.push(n); }
  PC.nodes[id] = n;
  return g;
}

/* ---------- geometry helpers ---------- */
function cbox(w, h, d, k) { // box with real chamfered edges, so edges catch light
  const s = [w / 2, h / 2, d / 2]; k = Math.min(k, .45 * Math.min(w, h, d));
  const P = (ax, sg) => [0, 1, 2].map(i => sg[i] * (i === ax ? s[i] : s[i] - k));
  const pos = [], nor = [], uv = [];
  const tri = (a, b, c) => {
    let u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[0] * (a[0] + b[0] + c[0]) + n[1] * (a[1] + b[1] + c[1]) + n[2] * (a[2] + b[2] + c[2]) < 0) { [b, c] = [c, b]; n = n.map(x => -x); }
    const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    const m = n.map(Math.abs), ax = m[2] >= m[0] && m[2] >= m[1] ? 2 : m[0] >= m[1] ? 0 : 1;
    for (const p of [a, b, c]) { pos.push(...p); nor.push(...n); uv.push(...(ax === 2 ? [p[0], p[1]] : ax === 0 ? [p[2], p[1]] : [p[0], p[2]])); }
  };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const S = (i, a, j, b, l, c) => { const r = [0, 0, 0]; r[i] = a; r[j] = b; r[l] = c; return r; };
  for (let i = 0; i < 3; i++) for (const a of [-1, 1]) {
    const j = (i + 1) % 3, l = (i + 2) % 3;
    quad(P(i, S(i, a, j, -1, l, -1)), P(i, S(i, a, j, 1, l, -1)), P(i, S(i, a, j, 1, l, 1)), P(i, S(i, a, j, -1, l, 1)));
    for (const b of [-1, 1]) quad(P(i, S(i, a, j, b, l, -1)), P(i, S(i, a, j, b, l, 1)), P(j, S(i, a, j, b, l, 1)), P(j, S(i, a, j, b, l, -1)));
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) tri(P(0, [a, b, c]), P(1, [a, b, c]), P(2, [a, b, c]));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
function rr(w, h, r, x = 0, y = 0, C = THREE.Shape) { // rounded rectangle outline
  const s = new C(), a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2;
  s.moveTo(a + r, b); s.lineTo(c - r, b); s.quadraticCurveTo(c, b, c, b + r); s.lineTo(c, d - r); s.quadraticCurveTo(c, d, c - r, d);
  s.lineTo(a + r, d); s.quadraticCurveTo(a, d, a, d - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
  return s;
}
const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, PI * 2, true); return p; };
const slot = (x, y, w, h, r = .1) => rr(w, h, r, x, y, THREE.Path);
function poly(pts) { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); return s; }
function holes(s, ...h) { s.holes.push(...h.flat()); return s; }

function bladeGeo(n, r0, r1, h, o = {}) {
  const { sweep = .5, frac = .92, tw = .3, nu = 9, nv = 7, camber = .12 } = o, pos = [], uv = [], idx = [];
  for (let k = 0; k < n; k++) {
    const base = pos.length / 3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv, r = r0 + (r1 - r0) * u, wd = PI * 2 / n * frac * (1 - .12 * Math.sin(PI * u));
      const th = k * PI * 2 / n + sweep * u * u + (v - .5) * wd;
      pos.push(Math.cos(th) * r, Math.sin(th) * r, (v - .5) * h * (1 - tw * u) + camber * Math.sin(PI * v)); uv.push(u, v);
      if (i < nu && j < nv) { const a = base + i * (nv + 1) + j; idx.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* Collects many shapes, then merges them into one mesh per material: detail without the draw calls. */
class Batch {
  constructor() { this.m = new Map(); }
  addM(mat, geo, mx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {}; g.clearGroups(); g.applyMatrix4(mx);
    if (!this.m.has(mat)) this.m.set(mat, []);
    this.m.get(mat).push(g); return this;
  }
  add(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    return this.addM(mat, geo, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  }
  box(mat, w, h, d, x = 0, y = 0, z = 0, k = .03, rx = 0, ry = 0, rz = 0) { return this.add(mat, k ? cbox(w, h, d, k) : new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
  cyl(mat, r, h, x = 0, y = 0, z = 0, ax = 'y', seg = 24, r2 = r, open = false) {
    return this.add(mat, new THREE.CylinderGeometry(r2, r, h, seg, 1, open), x, y, z, ax === 'z' ? H : 0, 0, ax === 'x' ? -H : 0);
  }
  ext(mat, shape, depth, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, bev = 0, cs = 24) { // extruded from z to z+depth
    const g = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelOffset: -bev, bevelSegments: 2, curveSegments: cs });
    if (bev) g.translate(0, 0, bev);
    return this.add(mat, g, x, y, z, rx, ry, rz);
  }
  ring(mat, ro, ri, h, x = 0, y = 0, z = 0, ax = 'z', cs = 48) {
    const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, PI * 2); s.holes.push(hole(0, 0, ri));
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: cs }); g.translate(0, 0, -h / 2);
    return this.add(mat, g, x, y, z, ax === 'y' ? H : 0, ax === 'x' ? H : 0, 0);
  }
  tube(mat, pts, r, seg = 40, rad = 10) {
    return this.add(mat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, rad));
  }
  plane(mat, w, h, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, uv = 1) { // uv: texture tiles per cm
    const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * w * uv, a.getY(i) * h * uv);
    return this.add(mat, g, x, y, z, rx, ry, rz);
  }
  screw(x, y, z, r = .3, ax = 'z', s = 1) { // s: which way the head faces
    const o = ax === 'z' ? [0, 0, 1] : ax === 'y' ? [0, 1, 0] : [1, 0, 0], d = r * .35 * s;
    this.cyl(M.steel, r, r * .7, x + o[0] * d, y + o[1] * d, z + o[2] * d, ax, 18, r * .9);
    return this.cyl(M.black, r * .45, r * .1, x + o[0] * d * 2.1, y + o[1] * d * 2.1, z + o[2] * d * 2.1, ax, 6);
  }
  done(parent) {
    const g = new THREE.Group();
    for (const [mat, list] of this.m) {
      const mesh = new THREE.Mesh(MERGE(list), mat);
      mesh.castShadow = !mat.userData.glass && !mat.userData.glow; mesh.receiveShadow = !mat.userData.glass;
      g.add(mesh);
    }
    this.m.clear(); if (parent) parent.add(g); return g;
  }
}
const cache = {};
function proto(key, make) { return (cache[key] || (cache[key] = make())).clone(); }

/* A flat run of separate wires that follows a path. path rows: x,y,z, then the direction across the run. */
function ribbon(b, mat, path, cols, rows, pitch, r, o = {}) {
  let { seg = 64, rad = 7, combs = [], comb = M.plastic, seed = 3, frames, oval, wob } = o; const R = rng(seed), V = THREE.Vector3; if (frames) { seg = frames.length - 1; const l0 = frames[0].len; frames = frames.map(f => ({ ...f, len: f.len - l0 })); }
  const cp = !frames && new THREE.CatmullRomCurve3(path.map(p => new V(p[0], p[1], p[2])), false, 'centripetal'), cs = !frames && path.map(p => new V(p[3], p[4], p[5]).normalize());
  const F = frames || []; let len = 0, last = null;
  if (!frames) for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = cp.getPoint(t), tan = cp.getTangent(t), q = Math.min(t * (path.length - 1), path.length - 1.0001), k = Math.floor(q), f = q - k, sf = f * f * (3 - 2 * f);
    const side = cs[k].clone().lerp(cs[k + 1], sf); side.addScaledVector(tan, -side.dot(tan)).normalize();
    if (last) len += p.distanceTo(last); last = p;
    F.push({ p, side, up: tan.clone().cross(side), tan, len });
  }
  if (PC.trace) PC.trace.push({ name: PC.cab, g: PC.grp, r, cols, rows, pitch, F });
  for (let c = 0; c < cols; c++) for (let w = 0; w < rows; w++) {
    const pos = [], nor = [], uv = [], idx = [], ph = R() * 6, am = frames && !wob ? 0 : pitch * .1, mt = typeof mat === 'function' ? mat(c, w) : mat;
    F.forEach((f, i) => {
      const u = frames ? f.len * 1.1 : i, e = Math.sin(frames ? f.len / F[seg].len * PI : i / seg * PI), a = (c - (cols - 1) / 2) * pitch + Math.sin(u * .5 + ph) * am * e, d = (w - (rows - 1) / 2) * pitch * 1.05 + Math.cos(u * .4 + ph) * am * e;
      const o = f.p.clone().addScaledVector(f.side, a).addScaledVector(f.up, d);
      for (let j = 0; j <= rad; j++) {
        const th = j / rad * PI * 2, n = f.side.clone().multiplyScalar(Math.cos(th)).addScaledVector(f.up, Math.sin(th)); if (oval) { const x = Math.cos(th), y = Math.sin(th), q = f.side.clone().multiplyScalar(Math.sign(x) * Math.abs(x) ** .5 * oval[0]).addScaledVector(f.up, Math.sign(y) * Math.abs(y) ** .5 * oval[1]); pos.push(o.x + q.x, o.y + q.y, o.z + q.z); nor.push(n.x, n.y, n.z); uv.push(j / rad * 14, f.len * 4); if (i < seg && j < rad) { const q = i * (rad + 1) + j; idx.push(q, q + 1, q + rad + 1, q + 1, q + rad + 2, q + rad + 1); } continue; }
        pos.push(o.x + n.x * r, o.y + n.y * r, o.z + n.z * r); nor.push(n.x, n.y, n.z); uv.push(j / rad * 3, f.len * 4);
        if (i < seg && j < rad) { const q = i * (rad + 1) + j; idx.push(q, q + 1, q + rad + 1, q + 1, q + rad + 2, q + rad + 1); }
      }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    b.add(mt, g);
  }
  for (const t of combs) {
    const f = F[Math.round(t * seg)], m = new THREE.Matrix4().makeBasis(f.side, f.up, f.tan).setPosition(f.p);
    b.addM(comb, cbox(cols * pitch + .22, rows * pitch * 1.05 + .22, .28, .06), m);
  }
}

/* ---------- textures, all drawn on canvases ---------- */
function canvas(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (!o.data) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t;
}
function txt(c, s, x, y, px, o = {}) {
  c.font = `${o.w || 700} ${px}px ${o.f || '"Arial Narrow", Arial, sans-serif'}`; c.fillStyle = o.c || '#fff'; c.textAlign = o.a || 'center'; c.textBaseline = 'middle';
  if ('letterSpacing' in c) c.letterSpacing = (o.ls || 0) + 'px'; c.fillText(s, x, y); if ('letterSpacing' in c) c.letterSpacing = '0px';
}
/* printed or engraved marking: a thin transparent plane. s = pixels per cm */
function decal(parent, w, h, draw, at, rot = [0, 0, 0], o = {}) {
  const s = o.s || 80, map = canvas(Math.round(w * s), Math.round(h * s), draw);
  const mat = new THREE.MeshStandardMaterial({ map, transparent: !o.solid, roughness: o.rough ?? .5, metalness: o.metal ?? 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: !!o.solid });
  if (o.glow) { mat.emissive = new THREE.Color(0xffffff); mat.emissiveMap = map; mat.emissiveIntensity = o.glow; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...at); m.rotation.set(...rot); m.receiveShadow = true; m.userData.noAO = !o.solid; parent.add(m); return m;
}
function pcbTex(wc, hc, s, base, line, seed, n = 1) {
  const R = rng(seed), W = Math.round(wc * s), Hh = Math.round(hc * s);
  return canvas(W, Hh, c => {
    c.fillStyle = base; c.fillRect(0, 0, W, Hh); c.lineJoin = 'round';
    for (let i = 0; i < 90 * n; i++) { // routed bundles, 45 degree corners
      let x = R() * W, y = R() * Hh, d = Math.floor(R() * 4) * 2; const k = 2 + Math.floor(R() * 9), gap = s * .045, segs = [];
      for (let j = 0; j < 4; j++) { const l = s * (.4 + R() * 3), a = d * PI / 4; segs.push([x, y]); x += Math.cos(a) * l; y += Math.sin(a) * l; d += R() < .5 ? 1 : -1; } segs.push([x, y]);
      c.strokeStyle = line; c.globalAlpha = .35 + R() * .5; c.lineWidth = Math.max(1, s * .016);
      for (let q = 0; q < k; q++) { c.beginPath(); segs.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](p[0] + q * gap, p[1] + q * gap * .6)); c.stroke(); }
    }
    c.globalAlpha = .8;
    for (let i = 0; i < wc * hc * 5; i++) { const x = R() * W, y = R() * Hh; c.fillStyle = line; c.beginPath(); c.arc(x, y, s * .03, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, s * .012, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  });
}
/* silicon floorplan: list of [x,y,w,h,kind] in 0..1 */
function dieTex(w, h, blocks, seed, tint = 0) {
  const R = rng(seed);
  return canvas(w, h, c => {
    c.fillStyle = '#2b2f3d'; c.fillRect(0, 0, w, h);
    const pal = { core: [215, 32], cache: [265, 30], phy: [38, 34], io: [175, 26], hub: [330, 24] };
    for (const [x, y, bw, bh, k] of blocks) {
      const [hu, sa] = pal[k], X = x * w, Y = y * h, BW = bw * w, BH = bh * h;
      c.fillStyle = `hsl(${hu + tint},${sa}%,34%)`; c.fillRect(X, Y, BW, BH);
      const cells = k === 'cache' ? 5 : 9, nx = Math.max(1, Math.round(BW / cells)), ny = Math.max(1, Math.round(BH / cells));
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const l = k === 'cache' ? 30 + ((i + j) % 2) * 9 + R() * 4 : 22 + R() * 30;
        c.fillStyle = `hsl(${hu + tint + R() * 30 - 15},${sa}%,${l}%)`; c.fillRect(X + i * BW / nx + .5, Y + j * BH / ny + .5, BW / nx - 1, BH / ny - 1);
      }
      c.strokeStyle = 'rgba(8,9,14,.9)'; c.lineWidth = 2; c.strokeRect(X, Y, BW, BH);
    }
  });
}

/* ---------- materials ---------- */
function initMaterials() {
  const S = (color, metalness, roughness, o = {}) => new THREE.MeshPhysicalMaterial({ color, metalness, roughness, ...o });
  const D = THREE.DoubleSide;
  const noise = canvas(256, 256, (c, w, h) => { const R = rng(5), d = c.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 110 + R() * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }, { repeat: true, data: true });
  const brush = canvas(512, 512, (c, w, h) => { const R = rng(9); c.fillStyle = '#999'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 110 + R() * 110; c.fillStyle = `rgba(${v},${v},${v},.35)`; c.fillRect(R() * w - 100, R() * h, 80 + R() * 400, 1); } }, { repeat: true, data: true }); brush.repeat.set(.12, .12);
  const powder = noise.clone(); powder.repeat.set(.7, .7);
  Object.assign(M, {
    black: S(0x060607, .1, .6), plastic: S(0x101113, 0, .46), gloss: S(0x070708, 0, .14, { clearcoat: 1, clearcoatRoughness: .05 }), grey: S(0x3b3d41, .1, .55),
    case: S(0x2a2c30, .55, .5, { roughnessMap: powder, bumpMap: powder, bumpScale: .12 }), caseIn: S(0x212327, .45, .55, { bumpMap: powder, bumpScale: .1 }),
    steel: S(0xb4b7bb, 1, .4), zinc: S(0xc2c5c8, 1, .42, { roughnessMap: brush }), nickel: S(0xe6e3dd, 1, .34), copper: S(0xd27a4a, 1, .36), gold: S(0xe9bb62, 1, .24), solder: S(0xb4b6b9, 1, .52),
    alu: S(0xc9ccd0, 1, .36, { roughnessMap: brush }), aluDark: S(0x4a4d52, 1, .42, { roughnessMap: brush }), gun: S(0x5b5f66, .95, .38, { bumpMap: noise, bumpScale: .05 }), sink: S(0x26282c, .85, .44, { bumpMap: noise, bumpScale: .06 }), sinkHi: S(0x73777e, .95, .32),
    fin: S(0x7b8088, .85, .42, { side: D }), finRad: S(0x4a4d53, .6, .5, { side: D }), finAlu: S(0xb8bcc2, 1, .34, { side: D }),
    chip: S(0x15161a, 0, .4), chipTop: S(0x1c1d21, 0, .3), pcb: S(0x0b0e11, .1, .5), pcbEdge: S(0x2b2a22, 0, .7), pcbGreen: S(0x0c3a25, .1, .45), smd: S(0xa99a82, .1, .5), smdDark: S(0x24211e, .1, .45), choke: S(0x3a3c40, .35, .55, { bumpMap: noise, bumpScale: .2 }),
    ferrite: S(0x25262a, .15, .7), yellow: S(0xd9b54a, 0, .55), blue: S(0x1f64c8, 0, .4), red: S(0xb3241f, 0, .4), white: S(0xe9e9e6, 0, .5), film: S(0xb9862f, 0, .35), heat: S(0x1b2a55, 0, .35, { clearcoat: .7 }),
    rubber: S(0x0d0d0e, 0, .88), silicone: S(0x8a8d92, 0, .8), liquid: S(0xe4e6ea, 1, .08), indium: S(0xcfd0d6, 1, .3), silicon: S(0x596073, .85, .34, { iridescence: 1, iridescenceIOR: 1.8 }), substrate: S(0x174a35, .1, .4),
    coil: S(0xc06a34, .95, .3), coolant: S(0x5fc8d8, 0, .1, { transparent: true, opacity: .5 }),
    lens: S(0x050506, 0, .06, { clearcoat: 1 })
  });
  const weave = canvas(64, 64, (c, w) => { c.fillStyle = '#d9d9d6'; c.fillRect(0, 0, w, w); c.lineWidth = 7; for (let i = -2; i < 5; i++) { c.strokeStyle = 'rgba(90,92,98,.75)'; c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 64, 64); c.stroke(); c.strokeStyle = 'rgba(140,142,148,.65)'; c.beginPath(); c.moveTo(i * 32 + 64, 0); c.lineTo(i * 32, 64); c.stroke(); } }, { repeat: true });
  M.sleeve = S(0xffffff, 0, .75, { map: weave }); M.sleeveDark = S(0x34363a, 0, .75, { map: weave }); M.tubeSleeve = S(0x2a2b2e, 0, .7, { map: weave.clone() }); M.tubeSleeve.map.repeat.set(14, 60);
  const mesh = canvas(64, 64, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[16, 16], [48, 48]]) { c.beginPath(); c.arc(x, y, 14.5, 0, 7); c.fill(); } }, { repeat: true });
  M.mesh = S(0x1a1b1e, .55, .5, { map: mesh, alphaTest: .45, side: D }); M.meshAlu = S(0x9a9da2, .9, .4, { map: mesh, alphaTest: .45, side: D });
  M.glass = S(0x1b2026, 0, .02, { transparent: true, opacity: .13, envMapIntensity: 1.6, depthWrite: false, side: D, specularIntensity: 1 }); M.glass.userData.glass = true;
  M.glassEdge = S(0x20332f, 0, .1, { transparent: true, opacity: .75 }); M.glassEdge.userData.glass = true;

  /* Lighting: one wave runs through every lit part, based on its position in the room. */
  const U = PC.rgb = { uT: { value: 0 }, uM: { value: 0 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() } };
  const glow = (color, k, o) => {
    const m = S(color, 0, .45, { emissive: 0xffffff, emissiveIntensity: k, ...o }); m.userData.glow = k > 1;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP; uniform float uT,uM; uniform vec3 uA,uB;
vec3 rgbAt(vec3 p){ float h=uT*.07+dot(p,vec3(.015,.011,.009));
 if(uM<.5){ vec3 c=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); return c*c*(3.-2.*c)+.02; }
 return mix(uA,uB,.5+.5*sin(h*9.4)); }`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=rgbAt(vWP);');
    }; return m;
  };
  M.rgb = glow(0x999999, 2.2); M.rgbBlade = glow(0x5d6067, .55, { side: D, roughness: .35 }); M.rgbDim = glow(0x666666, .95);
}
PC.waveAt = (p, out) => {
  const U = PC.rgb, h = U.uT.value * .07 + p.x * .015 + p.y * .011 + p.z * .009;
  if (U.uM.value < .5) { const f = k => { const q = ((h * 6 + k) % 6 + 6) % 6, c = Math.min(1, Math.max(0, Math.abs(q - 3) - 1)); return c * c * (3 - 2 * c); }; return out.setRGB(f(0), f(4), f(2)); }
  return out.copy(U.uA.value).lerp(U.uB.value, .5 + .5 * Math.sin(h * 9.4));
};
/* small surface-mount parts strewn over a free area of a board */
function smds(b, x0, y0, x1, y1, z, n, seed, avoid = [], ic = .06) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = Math.round((x0 + R() * (x1 - x0)) * 8) / 8, y = Math.round((y0 + R() * (y1 - y0)) * 8) / 8, v = R() < .5, l = .1 + Math.floor(R() * 3) * .05, w = l * .5;
    if (avoid.some(a => x > a[0] && x < a[2] && y > a[1] && y < a[3])) continue;
    const h = .05 + R() * .05, t = R();
    if (t < ic) { b.box(M.chip, .5, .5, .1, x, y, z + .05, .01); for (let k = -2; k <= 2; k++) { b.box(M.solder, .04, .62, .02, x + k * .09, y, z + .02, 0); } continue; }
    b.box(t < .6 ? M.smd : M.smdDark, v ? l * .6 : w, v ? w : l * .6, h, x, y, z + h / 2, 0);
    b.box(M.solder, v ? l : w, v ? w : l, h * .9, x, y, z + h * .44, 0);
  }
}
