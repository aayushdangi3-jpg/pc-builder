/* Finds the cheapest build that reaches a target. Every candidate goes through the same fit rules as a hand-made build.
   Speed scores are rough ratings (RTX 4060 = 100, Ryzen 5 5600 = 100), set by hand from public reviews. They only decide what is fast enough. */
const GSCORE = Object.fromEntries('5090 345,5080 235,5070ti 202,5070 160,5060ti 122,5060ti8 118,5060 108,5050 78,9070xt 198,9070 178,9070gre 155,9060xt 118,9060xt8 114,9060 100,b580 112,b570 98,n4090 275,n4080s 212,n4080 208,n4070tis 185,n4070ti 165,n4070s 156,n4070 135,n4060ti16 111,n4060ti 110,n4060 100,n3090ti 170,n3090 152,n3080ti 150,n3080b 146,n3080 137,n3070ti 117,n3070 111,n3060ti 100,n3060 78,n3060b 66,n3050 56,n3050b 42,n2080ti 113,n2080s 96,n2080 91,n2070s 85,n2070 75,n2060s 72,n2060b 66,n2060 62,n1660ti 54,n1660s 53,n1660 46,n1650s 40,n1650 30,a7900xtx 207,a7900xt 180,a7900gre 157,a7800xt 145,a7700xt 124,a7600xt 88,a7600 82,a6950xt 162,a6900xt 150,a6800xt 142,a6800 124,a6750xt 106,a6700xt 102,a6700 88,a6650xt 80,a6600xt 77,a6600 65,a6500xt 32,a5700xt 78,a5700 69,a5600xt 62,a5500xt 41,ia770 92,ia750 85,ia580 78,ia380 30'.split(',').map(x => x.split(' ')).map(([k, v]) => [k, +v]));
const ARCHF = { 'Zen 5': 1.24, 'Zen 4': 1.12, 'Zen 3': 1, 'Zen 2': .86, 'Zen+': .74, 'Arrow Lake': 1.12, 'Raptor Lake Refresh': 1.13, 'Raptor Lake': 1.13, 'Alder Lake': 1.12, 'Rocket Lake': .95, 'Comet Lake': .83, 'Coffee Lake Refresh': .83, 'Coffee Lake': .83 }; // older ones cannot run Windows 11 officially, so they are skipped
const cpuGame = c => ARCHF[c.arch] ? ARCHF[c.arch] * c.boost / 4.4 * (c.x3 || c.vc?.some(Boolean) ? 1.2 : 1) * Math.min(1, Math.sqrt(c.cores / 6)) * (c.l3 < 20 && /Zen 3/.test(c.arch) ? .9 : 1) * 100 : 0;
const cpuWork = c => ARCHF[c.arch] ? ARCHF[c.arch] * c.boost * ((c.p || c.cores) + .55 * (c.p ? c.e || 0 : 0)) / 26.4 * 100 : 0;
const ASK = [
  { k: 'use', q: 'What will you use it for most?', a: [['game', 'Playing games'], ['work', 'Making things', 'Video, photos, 3D or code'], ['day', 'Everyday use', 'Web, school and films']] },
  { k: 'res', q: 'What screen will you play on?', when: a => a.use === 'game', a: [['1080', '1080p', 'Most screens'], ['1440', '1440p', 'Sharper, often 27 inch'], ['4k', '4K', 'Sharpest, needs the most power']] },
  { k: 'job', q: 'What kind of work?', when: a => a.use === 'work', a: [['media', 'Video and photos'], ['3d', '3D or AI', 'Needs a strong NVIDIA card'], ['code', 'Coding and office work', 'Mostly needs a good processor']] },
  { k: 'used', q: 'Are second-hand parts OK?', a: [['yes', 'Yes, if it saves money'], ['no', 'No, new parts only']] },
  { k: 'look', q: 'How should it look?', a: [['any', 'Whatever is cheapest'], ['rgb', 'Colourful lights'], ['white', 'All white'], ['small', 'Small case']] }
];
function target({ tier: t, use, res, job }) { // lowest acceptable parts for an answer
  const i = { low: 0, med: 1, high: 2 }[t], N = { gpu: 0, vram: 0, game: 0, work: 0, ram: [16, 32, 32][i], ssd: [480, 930, 1900][i] };
  if (use === 'game') { N.gpu = { 1080: [50, 98, 155], 1440: [75, 135, 200], '4k': [110, 178, 230] }[res][i]; N.vram = [6, 8, 12][i]; N.game = [72, 96, 120][i]; }
  else if (use === 'work') { N.work = { media: [85, 150, 300], '3d': [75, 140, 230], code: [85, 140, 230] }[job][i]; N.gpu = { media: [40, 98, 135], '3d': [75, 110, 180], code: [0, 30, 50] }[job][i]; N.vram = { media: [4, 8, 12], '3d': [8, 12, 16], code: [0, 4, 4] }[job][i]; N.nv = job === '3d'; N.ram = [16, 32, 64][i]; }
  else { N.game = [65, 85, 105][i]; N.gpu = [0, 30, 50][i]; N.ram = [16, 16, 32][i]; } return N;
}
function solve(a) {
  const N = target(a), used = a.used !== 'no', cost = (cat, o) => { const p = known(cat, o); return p && (used || !p.used) ? p.p : Infinity; }, sort = (cat, l) => l.map(o => ({ o, p: cost(cat, o) })).filter(x => x.p < Infinity).sort((x, y) => x.p - y.p), pref = (l, f) => { const m = l.filter(x => f(x.o)); return m.length ? m : l; };
  const white = a.look === 'white', rgb = a.look === 'rgb', small = a.look === 'small', L = cat => sort(cat, Object.values(CAT[cat]).filter(o => o.id !== 'none' && o.id !== 'stock')), litres = c => c.size.match(/\d+/g).reduce((x, y) => x * y / 100, 1);
  let boards = L('mobo').filter(x => x.o.dimm.length > 1 && x.o.m2.length), rams = L('ram').filter(x => x.o.n === 2 && x.o.n * x.o.gb >= N.ram && x.o.sp >= (x.o.ddr > 4 ? 5200 : 2933)), cools = L('cooler'), cases = L('case'), fans = L('fans');
  if (small) boards = boards.filter(x => x.o.f !== 'ATX'); if (white) boards = [...boards.filter(x => x.o.white), ...boards];
  const cpus = L('cpu').filter(x => cpuGame(x.o) >= N.game && cpuWork(x.o) >= N.work && cpuGame(x.o) > 0), plats = [];
  for (const c of cpus) for (const f of small ? ['mATX', 'ITX'] : ['ATX', 'mATX']) for (const d of [3, 4, 5]) {
    const m = boards.find(x => x.o.sock === c.o.sock && x.o.ddr === d && x.o.f === f && !boardGap(c.o, x.o)); if (!m) continue; let rl = rams.filter(x => x.o.ddr === d && x.o.n * x.o.gb <= m.o.max); if (rgb) rl = pref(rl, o => o.rgb); if (white) rl = pref(rl, o => o.white); if (!rl.length) continue;
    let kl = cools.filter(x => x.o.fits.has(c.o.sock) && x.o.w >= c.o.ppt); if (rgb) kl = pref(kl, o => o.rgb); if (white) kl = pref(kl, o => o.tone === 'w'); if (!kl.length) continue; for (const k of [kl[0], kl.find(x => x.o.k === 'aio')]) if (k) plats.push({ c, m, r: rl[0], k, p: c.p + m.p + rl[0].p + k.p });
  }
  plats.sort((x, y) => x.p - y.p);
  let cards = L('design').filter(x => { const g = CAT.gpu[x.o.gpu]; return GSCORE[g.id] && GSCORE[g.id] >= N.gpu && g.vram >= N.vram && (!N.nv || g.v === 'NVIDIA'); }); if (white) cards = pref(cards, o => o.tone === 'w'); cards.sort((x, y) => x.p - y.p || (y.o.nf > 1) - (x.o.nf > 1) || x.o.L - y.o.L); const seen = {}; cards = cards.filter(x => (seen[x.o.gpu] = (seen[x.o.gpu] || 0) + 1) < 4).slice(0, 14);
  if (white) cases = pref(cases, o => o.white); if (small) cases = pref(cases, o => litres(o) / 1000 < 40); const ssd = L('m2').find(x => x.o.tb * 1000 >= N.ssd), sata = L('drive').find(x => x.o.k === 'ssd' && x.o.tb * 1000 >= N.ssd), psus = L('psu').filter(x => /bronze|silver|gold|plat|titan/i.test(x.o.eff) && (!white || 1)), useM2 = ssd && (!sata || ssd.p <= sata.p + 8); if (rgb) fans = pref(fans, o => o.rgb); if (white) fans = pref(fans, o => o.tone === 'w');
  let best = null; const lim = () => best ? best.p : Infinity, store = useM2 ? ssd : sata || ssd; if (!store || !plats.length || !cards.length) return null;
  for (const g of cards) for (const q of plats.slice(0, 40)) {
    const base = g.p + q.p + store.p; if (base >= lim()) break; const gp = CAT.gpu[g.o.gpu], w = Math.max(gp.psu, q.c.o.ppt + gp.tdp + 60);
    for (const s of psus.filter(x => x.o.w >= w).slice(0, 60)) { if (base + s.p >= lim()) break; let hit = 0;
      for (const cs of cases) { if (base + s.p + cs.p >= lim()) break; if (!cs.o.psu.includes(s.o.f) || !cs.o.forms.includes(q.m.o.f)) continue;
        const b = { cpu: q.c.o.id, mobo: q.m.o.id, gpu: gp.id, design: g.o.id, ram: q.r.o.id, cooler: q.k.o.id, case: cs.o.id, psu: s.o.id, m2a: store === ssd ? ssd.o.id : 'none', m2b: 'none', m2c: 'none', d1: store === ssd ? 'none' : sata.o.id, d2: 'none', w24: 'stock', wg: 'stock', fans: 'stock', fpos: 'all', fx: null, fd: null };
        const air = planAir(b, { want: w > 700 ? 3 : 2, cost: o => cost('fans', o), ok: o => fans.some(x => x.o === o), fresh: rgb || white }); if (!air) continue; Object.assign(b, air.b); // cool air in, warm air out, before anything is offered
        const p = base + s.p + cs.p + air.p; if (p >= lim()) continue; if (SLOTS.some(([k]) => lockReason(k, b[k], b)) || checks(context(b)).some(x => x.lvl === 'bad' || /slow down|below the|tight|Every fan|no case fans/.test(x.text))) continue; best = { b, p }; hit = 1; break; }
      if (hit) break; }
  } return best;
}
if (typeof module !== 'undefined') module.exports = { solve, ASK, target, GSCORE, cpuGame, cpuWork };
