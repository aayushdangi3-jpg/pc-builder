/* Parts, sizes and fit rules. No 3D in here, so it can be tested on its own. Lengths in cm, power in W.
   Real products come from parts.js, their prices from pricelist.js. A part without a known price is left out. Values worked out here rather than taken from the data: card height, cooler wattage, and memory height where it is missing. */
if (typeof require !== 'undefined' && typeof DB === 'undefined') { globalThis.DB = require('./parts.js').DB; globalThis.PL = require('./pricelist.js').PL; globalThis.FANS = require('./fanlist.js').FANS; }
const CAT = {};
CAT.cpu = Object.fromEntries([
  // id, name, cores, threads, base, boost, L3 MB, L2 MB, TDP, max power, chiplets, cores per chiplet, chiplets with V-Cache
  ['9950x3d2', 'Ryzen 9 9950X3D2', 16, 32, 4.3, 5.6, 192, 16, 200, 270, 2, 8, [1, 1]],
  ['9950x3d', 'Ryzen 9 9950X3D', 16, 32, 4.3, 5.7, 128, 16, 170, 230, 2, 8, [1, 0]],
  ['9900x3d', 'Ryzen 9 9900X3D', 12, 24, 4.4, 5.5, 128, 12, 120, 162, 2, 6, [1, 0]],
  ['9850x3d', 'Ryzen 7 9850X3D', 8, 16, 4.7, 5.6, 96, 8, 120, 162, 1, 8, [1]],
  ['9800x3d', 'Ryzen 7 9800X3D', 8, 16, 4.7, 5.2, 96, 8, 120, 162, 1, 8, [1]],
  ['9950x', 'Ryzen 9 9950X', 16, 32, 4.3, 5.7, 64, 16, 170, 230, 2, 8, [0, 0]],
  ['9900x', 'Ryzen 9 9900X', 12, 24, 4.4, 5.6, 64, 12, 120, 162, 2, 6, [0, 0]],
  ['9700x', 'Ryzen 7 9700X', 8, 16, 3.8, 5.5, 32, 8, 65, 88, 1, 8, [0]],
  ['9600x', 'Ryzen 5 9600X', 6, 12, 3.9, 5.4, 32, 6, 65, 88, 1, 6, [0]],
  ['9600', 'Ryzen 5 9600', 6, 12, 3.8, 5.2, 32, 6, 65, 88, 1, 6, [0]]
].map(a => [a[0], { arch: 'Zen 5', id: a[0], name: a[1], brand: 'AMD', sock: 'AM5', cores: a[2], th: a[3], base: a[4], boost: a[5], l3: a[6], l2: a[7], tdp: a[8], ppt: a[9], ccd: a[10], per: a[11], vc: a[12], oc: 1 }]).concat([
  // id, name, P cores, E cores, base, boost, L3, L2, TDP, max power, unlocked
  ['285k', 'Core Ultra 9 285K', 8, 16, 3.7, 5.7, 36, 40, 125, 250, 1],
  ['270kp', 'Core Ultra 7 270K Plus', 8, 16, 3.7, 5.4, 36, 40, 125, 250, 1],
  ['265k', 'Core Ultra 7 265K', 8, 12, 3.9, 5.5, 30, 36, 125, 250, 1],
  ['250kp', 'Core Ultra 5 250K Plus', 6, 12, 4.2, 5.3, 30, 30, 125, 159, 1],
  ['245k', 'Core Ultra 5 245K', 6, 8, 4.2, 5.2, 24, 26, 125, 159, 1],
  ['285', 'Core Ultra 9 285', 8, 16, 2.5, 5.6, 36, 40, 65, 182, 0],
  ['265kf', 'Core Ultra 7 265KF', 8, 12, 3.9, 5.5, 30, 36, 125, 250, 1],
  ['265', 'Core Ultra 7 265', 8, 12, 2.4, 5.3, 30, 36, 65, 182, 0],
  ['265f', 'Core Ultra 7 265F', 8, 12, 2.4, 5.3, 30, 36, 65, 182, 0],
  ['250kfp', 'Core Ultra 5 250KF Plus', 6, 12, 4.2, 5.3, 30, 30, 125, 159, 1],
  ['245kf', 'Core Ultra 5 245KF', 6, 8, 4.2, 5.2, 24, 26, 125, 159, 1],
  ['235', 'Core Ultra 5 235', 6, 8, 3.4, 5.0, 24, 26, 65, 121, 0],
  ['225f', 'Core Ultra 5 225F', 6, 4, 3.3, 4.9, 20, 22, 65, 121, 0],
  ['225', 'Core Ultra 5 225', 6, 4, 3.3, 4.9, 20, 22, 65, 121, 0]
].map(a => [a[0], { arch: 'Arrow Lake', id: a[0], name: a[1], brand: 'Intel', sock: 'LGA1851', p: a[2], e: a[3], cores: a[2] + a[3], th: a[2] + a[3], base: a[4], boost: a[5], l3: a[6], l2: a[7], tdp: a[8], ppt: a[9], oc: a[10] }])));
/* Older processors, one data row each. Most power is AMD's socket limit or Intel's turbo limit for that model class. */
for (const [name, sock, pc, ec, th, base, boost, l3, l2, tdp, arch0] of DB.cpuOld) {
  const id = 'c-' + name.toLowerCase().replace(/^core /, '').replace(/[^a-z0-9]+/g, '-'), amd = !/^Core/.test(name), g = /\dG|GT$/.test(name), arch = /4c/.test(arch0) ? 'Zen 4' : arch0 === 'Vishera' ? 'Piledriver' : arch0, num = +(/(\d{4,5})/.exec(name)[1]), cores = pc + ec, x3 = /3D/.test(name), k = /K[FS]?$/.test(name), i = +(/i(\d)/.exec(name) || [])[1] || 0;
  const mono = !amd || !/Zen [2-5]/.test(arch) || g || /Ryzen 5 (5500|4500|8400F)|Ryzen 3 4100|Ryzen 7 (5700|8700F)$/.test(name), gen = !amd ? Math.floor(num / 1000) : 0;
  const ppt = amd ? sock === 'AM5' ? ({ 65: 88, 105: 142, 120: 162, 170: 230 })[tdp] || tdp : sock === 'AM4' ? ({ 65: 88, 95: 128, 105: 142 })[tdp] || tdp : tdp : gen >= 13 ? k ? i === 5 ? 181 : 253 : { 3: 110, 5: 154, 7: 219, 9: 219 }[i] : gen === 12 ? k ? { 5: 150, 7: 190, 9: 241 }[i] : { 3: 89, 5: 117, 7: 180, 9: 202 }[i] : gen >= 10 ? k ? { 5: 182, 7: 229, 9: 250 }[i] : { 3: 90, 5: 134, 7: 224, 9: 224 }[i] : gen >= 8 ? Math.round(tdp * 1.3) : tdp;
  const ccd = mono ? 0 : cores > 8 ? 2 : 1; CAT.cpu[id] = { id, name, brand: amd ? 'AMD' : 'Intel', sock, arch, gen: amd ? num : gen, p: pc, e: ec, cores, th, base, boost, l3, l2, tdp, ppt, mono, ccd, per: ccd ? cores / ccd : cores, vc: ccd > 1 ? [+x3, 0] : [+x3], x3, igpu: amd ? g || (sock === 'AM5' && !mono && !/F$/.test(name)) : !/F$/.test(name) || false, oc: amd ? +(sock !== 'AM4' || !/5800X3D|5700X3D|5600X3D/.test(name)) : +k, old: arch !== 'Zen 5' };
}
/* Known price of a part, or null. used: typical price of a second-hand one; otherwise a named shop on a named day. */
const DAY0 = Date.UTC(2026, 0, 1), USED = { gpu: ['GPU Sold', 'https://gpusold.com/prices', Date.UTC(2026, 11, 23)], cpu: ['GetPCParts', 'https://www.getpcparts.com/market-prices/cpu-processors', Date.UTC(2026, 11, 19)], mobo: ['GetPCParts', 'https://www.getpcparts.com/market-prices/motherboards', Date.UTC(2026, 11, 19)], ram: ['GetPCParts', 'https://www.getpcparts.com/market-prices/ram-memory', Date.UTC(2026, 11, 19)], m2: ['GetPCParts', 'https://www.getpcparts.com/market-prices/nvme-ssd', Date.UTC(2026, 11, 19)] };
function known(cat, o) {
  if (cat === 'fans' || cat === 'cable' || cat === 'gcable') return o.price ? { p: o.price, store: o.store, url: 'https://' + o.url, t: DAY0 + o.day * 864e5, rank: o.rank } : null;
  const x = cat === 'cpu' ? PL.c[o.name] : PL.x[o.id]; if (x) return { p: x[0], store: PL.shops[x[1]], url: 'https://' + x[2], t: DAY0 + x[3] * 864e5, rank: x[4] };
  const k = { design: ['gpu', o.gpu], cpu: ['cpu', o.name], mobo: ['mobo', o.chipset + (o.f || '')[0]?.toUpperCase()], ram: ['ram', o.ddr + '-' + o.n * o.gb], m2: ['m2', Math.round(o.tb * 1000)] }[cat]; if (cat === 'mobo') k[1] = o.chipset + { ATX: 'A', mATX: 'M', ITX: 'I' }[o.f]; if (!k || cat === 'm2' && o.gen !== 3 || cat === 'mobo' && /^[BXZ]8[0-9]0/.test(o.chipset) || cat === 'ram' && o.ddr > 4) return null;
  const p = PL.u[k[0]][k[1]]; return p ? { p, used: true, store: USED[k[0]][0], url: USED[k[0]][1], t: USED[k[0]][2] } : null;
}
for (const k in CAT.cpu) if (!known('cpu', CAT.cpu[k])) delete CAT.cpu[k];

CAT.gpu = Object.fromEntries([
  // id, name, chip, die mm2, billions of transistors, VRAM GB, type, memory chips, bus, shader cores, boost GHz, power, advised PSU, clusters, units per cluster, plugs
  ['5090', 'GeForce RTX 5090', 'GB202', 750, 92.2, 32, 'GDDR7', 16, 512, 21760, 2.41, 575, 1000, 11, 16, '12v'],
  ['5080', 'GeForce RTX 5080', 'GB203', 378, 45.6, 16, 'GDDR7', 8, 256, 10752, 2.62, 360, 850, 7, 12, '12v'],
  ['5070ti', 'GeForce RTX 5070 Ti', 'GB203', 378, 45.6, 16, 'GDDR7', 8, 256, 8960, 2.45, 300, 750, 6, 12, '12v'],
  ['5070', 'GeForce RTX 5070', 'GB205', 263, 31.1, 12, 'GDDR7', 6, 192, 6144, 2.51, 220, 650, 5, 10, '12v'],
  ['5060ti', 'GeForce RTX 5060 Ti 16 GB', 'GB206', 181, 21.9, 16, 'GDDR7', 4, 128, 4608, 2.57, 180, 600, 3, 12, 1],
  ['5060ti8', 'GeForce RTX 5060 Ti 8 GB', 'GB206', 181, 21.9, 8, 'GDDR7', 4, 128, 4608, 2.57, 180, 600, 3, 12, 1],
  ['5060', 'GeForce RTX 5060', 'GB206', 181, 21.9, 8, 'GDDR7', 4, 128, 3840, 2.5, 145, 550, 3, 10, 1],
  ['5050', 'GeForce RTX 5050', 'GB207', 149, 16.9, 8, 'GDDR6', 4, 128, 2560, 2.57, 130, 550, 2, 10, 1],
  ['9070xt', 'Radeon RX 9070 XT', 'Navi 48', 357, 53.9, 16, 'GDDR6', 8, 256, 4096, 2.97, 304, 750, 4, 16, 2],
  ['9070', 'Radeon RX 9070', 'Navi 48', 357, 53.9, 16, 'GDDR6', 8, 256, 3584, 2.52, 220, 650, 4, 14, 2],
  ['9070gre', 'Radeon RX 9070 GRE', 'Navi 48', 357, 53.9, 12, 'GDDR6', 6, 192, 3072, 2.79, 220, 650, 3, 16, 2],
  ['9060xt', 'Radeon RX 9060 XT 16 GB', 'Navi 44', 199, 29.7, 16, 'GDDR6', 4, 128, 2048, 3.13, 160, 550, 2, 16, 1],
  ['9060xt8', 'Radeon RX 9060 XT 8 GB', 'Navi 44', 199, 29.7, 8, 'GDDR6', 4, 128, 2048, 3.13, 150, 550, 2, 16, 1],
  ['9060', 'Radeon RX 9060', 'Navi 44', 199, 29.7, 8, 'GDDR6', 4, 128, 1792, 2.99, 132, 550, 2, 14, 1],
  ['b580', 'Arc B580', 'BMG-G21', 272, 19.6, 12, 'GDDR6', 6, 192, 2560, 2.67, 190, 600, 5, 4, 1],
  ['b570', 'Arc B570', 'BMG-G21', 272, 19.6, 10, 'GDDR6', 5, 160, 2304, 2.5, 150, 550, 5, 4, 1],
  // older generations
  ['n4090', 'GeForce RTX 4090', 'AD102', 609, 76.3, 24, 'GDDR6X', 12, 384, 16384, 2.52, 450, 850, 11, 12, '12v'],
  ['n4080s', 'GeForce RTX 4080 SUPER', 'AD103', 379, 45.9, 16, 'GDDR6X', 8, 256, 10240, 2.55, 320, 750, 7, 12, '12v'],
  ['n4080', 'GeForce RTX 4080', 'AD103', 379, 45.9, 16, 'GDDR6X', 8, 256, 9728, 2.51, 320, 750, 7, 12, '12v'],
  ['n4070tis', 'GeForce RTX 4070 Ti SUPER', 'AD103', 379, 45.9, 16, 'GDDR6X', 8, 256, 8448, 2.61, 285, 700, 6, 12, '12v'],
  ['n4070ti', 'GeForce RTX 4070 Ti', 'AD104', 294, 35.8, 12, 'GDDR6X', 6, 192, 7680, 2.61, 285, 700, 5, 12, '12v'],
  ['n4070s', 'GeForce RTX 4070 SUPER', 'AD104', 294, 35.8, 12, 'GDDR6X', 6, 192, 7168, 2.48, 220, 650, 5, 12, '12v'],
  ['n4070', 'GeForce RTX 4070', 'AD104', 294, 35.8, 12, 'GDDR6X', 6, 192, 5888, 2.48, 200, 650, 4, 12, 1],
  ['n4060ti16', 'GeForce RTX 4060 Ti 16 GB', 'AD106', 188, 22.9, 16, 'GDDR6', 4, 128, 4352, 2.54, 165, 550, 3, 12, 1],
  ['n4060ti', 'GeForce RTX 4060 Ti 8 GB', 'AD106', 188, 22.9, 8, 'GDDR6', 4, 128, 4352, 2.54, 160, 550, 3, 12, 1],
  ['n4060', 'GeForce RTX 4060', 'AD107', 159, 18.9, 8, 'GDDR6', 4, 128, 3072, 2.46, 115, 550, 2, 12, 1],
  ['n3090ti', 'GeForce RTX 3090 Ti', 'GA102', 628, 28.3, 24, 'GDDR6X', 12, 384, 10752, 1.86, 450, 850, 7, 12, '12v'],
  ['n3090', 'GeForce RTX 3090', 'GA102', 628, 28.3, 24, 'GDDR6X', 12, 384, 10496, 1.7, 350, 750, 7, 12, 2],
  ['n3080ti', 'GeForce RTX 3080 Ti', 'GA102', 628, 28.3, 12, 'GDDR6X', 12, 384, 10240, 1.67, 350, 750, 7, 12, 2],
  ['n3080b', 'GeForce RTX 3080 12 GB', 'GA102', 628, 28.3, 12, 'GDDR6X', 12, 384, 8960, 1.71, 350, 750, 6, 12, 2],
  ['n3080', 'GeForce RTX 3080 10 GB', 'GA102', 628, 28.3, 10, 'GDDR6X', 10, 320, 8704, 1.71, 320, 750, 6, 12, 2],
  ['n3070ti', 'GeForce RTX 3070 Ti', 'GA104', 392, 17.4, 8, 'GDDR6X', 8, 256, 6144, 1.77, 290, 750, 6, 8, 2],
  ['n3070', 'GeForce RTX 3070', 'GA104', 392, 17.4, 8, 'GDDR6', 8, 256, 5888, 1.73, 220, 650, 6, 8, 2],
  ['n3060ti', 'GeForce RTX 3060 Ti', 'GA104', 392, 17.4, 8, 'GDDR6', 8, 256, 4864, 1.67, 200, 600, 5, 8, 1],
  ['n3060', 'GeForce RTX 3060 12 GB', 'GA106', 276, 12, 12, 'GDDR6', 6, 192, 3584, 1.78, 170, 550, 3, 10, 1],
  ['n3060b', 'GeForce RTX 3060 8 GB', 'GA106', 276, 12, 8, 'GDDR6', 4, 128, 3584, 1.78, 170, 550, 3, 10, 1],
  ['n3050', 'GeForce RTX 3050 8 GB', 'GA106', 276, 12, 8, 'GDDR6', 4, 128, 2560, 1.78, 130, 550, 2, 10, 1],
  ['n3050b', 'GeForce RTX 3050 6 GB', 'GA107', 200, 8.7, 6, 'GDDR6', 3, 96, 2304, 1.47, 70, 300, 2, 10, 0],
  ['n2080ti', 'GeForce RTX 2080 Ti', 'TU102', 754, 18.6, 11, 'GDDR6', 11, 352, 4352, 1.55, 250, 650, 6, 12, 2],
  ['n2080s', 'GeForce RTX 2080 SUPER', 'TU104', 545, 13.6, 8, 'GDDR6', 8, 256, 3072, 1.82, 250, 650, 6, 8, 2],
  ['n2080', 'GeForce RTX 2080', 'TU104', 545, 13.6, 8, 'GDDR6', 8, 256, 2944, 1.71, 215, 650, 6, 8, 2],
  ['n2070s', 'GeForce RTX 2070 SUPER', 'TU104', 545, 13.6, 8, 'GDDR6', 8, 256, 2560, 1.77, 215, 650, 5, 8, 2],
  ['n2070', 'GeForce RTX 2070', 'TU106', 445, 10.8, 8, 'GDDR6', 8, 256, 2304, 1.62, 175, 550, 3, 12, 1],
  ['n2060s', 'GeForce RTX 2060 SUPER', 'TU106', 445, 10.8, 8, 'GDDR6', 8, 256, 2176, 1.65, 175, 550, 3, 12, 1],
  ['n2060b', 'GeForce RTX 2060 12 GB', 'TU106', 445, 10.8, 12, 'GDDR6', 6, 192, 2176, 1.65, 185, 500, 3, 12, 1],
  ['n2060', 'GeForce RTX 2060 6 GB', 'TU106', 445, 10.8, 6, 'GDDR6', 6, 192, 1920, 1.68, 160, 500, 3, 12, 1],
  ['n1660ti', 'GeForce GTX 1660 Ti', 'TU116', 284, 6.6, 6, 'GDDR6', 6, 192, 1536, 1.77, 120, 450, 3, 8, 1],
  ['n1660s', 'GeForce GTX 1660 SUPER', 'TU116', 284, 6.6, 6, 'GDDR6', 6, 192, 1408, 1.79, 125, 450, 3, 8, 1],
  ['n1660', 'GeForce GTX 1660', 'TU116', 284, 6.6, 6, 'GDDR5', 6, 192, 1408, 1.79, 120, 450, 3, 8, 1],
  ['n1650s', 'GeForce GTX 1650 SUPER', 'TU116', 284, 6.6, 4, 'GDDR6', 4, 128, 1280, 1.73, 100, 350, 3, 8, 1],
  ['n1650', 'GeForce GTX 1650', 'TU117', 200, 4.7, 4, 'GDDR5', 4, 128, 896, 1.67, 75, 300, 2, 8, 0],
  ['n1080ti', 'GeForce GTX 1080 Ti', 'GP102', 471, 11.8, 11, 'GDDR5X', 11, 352, 3584, 1.58, 250, 600, 6, 5, 2],
  ['n1080', 'GeForce GTX 1080', 'GP104', 314, 7.2, 8, 'GDDR5X', 8, 256, 2560, 1.73, 180, 500, 4, 5, 1],
  ['n1070ti', 'GeForce GTX 1070 Ti', 'GP104', 314, 7.2, 8, 'GDDR5', 8, 256, 2432, 1.68, 180, 500, 4, 5, 1],
  ['n1070', 'GeForce GTX 1070', 'GP104', 314, 7.2, 8, 'GDDR5', 8, 256, 1920, 1.68, 150, 500, 3, 5, 1],
  ['n1060', 'GeForce GTX 1060 6 GB', 'GP106', 200, 4.4, 6, 'GDDR5', 6, 192, 1280, 1.71, 120, 400, 2, 5, 1],
  ['n1060b', 'GeForce GTX 1060 3 GB', 'GP106', 200, 4.4, 3, 'GDDR5', 6, 192, 1152, 1.71, 120, 400, 2, 5, 1],
  ['n1050ti', 'GeForce GTX 1050 Ti', 'GP107', 132, 3.3, 4, 'GDDR5', 4, 128, 768, 1.39, 75, 300, 2, 3, 0],
  ['n1050', 'GeForce GTX 1050', 'GP107', 132, 3.3, 2, 'GDDR5', 4, 128, 640, 1.46, 75, 300, 2, 3, 0],
  ['n980ti', 'GeForce GTX 980 Ti', 'GM200', 601, 8, 6, 'GDDR5', 12, 384, 2816, 1.08, 250, 600, 6, 4, 2],
  ['n980', 'GeForce GTX 980', 'GM204', 398, 5.2, 4, 'GDDR5', 8, 256, 2048, 1.22, 165, 500, 4, 4, 2],
  ['n970', 'GeForce GTX 970', 'GM204', 398, 5.2, 4, 'GDDR5', 8, 256, 1664, 1.18, 145, 500, 4, 4, 2],
  ['n960', 'GeForce GTX 960', 'GM206', 227, 2.94, 2, 'GDDR5', 4, 128, 1024, 1.18, 120, 400, 2, 4, 1],
  ['a7900xtx', 'Radeon RX 7900 XTX', 'Navi 31', 529, 57.7, 24, 'GDDR6', 12, 384, 6144, 2.5, 355, 800, 6, 16, 2],
  ['a7900xt', 'Radeon RX 7900 XT', 'Navi 31', 529, 57.7, 20, 'GDDR6', 10, 320, 5376, 2.4, 315, 750, 6, 16, 2],
  ['a7900gre', 'Radeon RX 7900 GRE', 'Navi 31', 529, 57.7, 16, 'GDDR6', 8, 256, 5120, 2.25, 260, 700, 5, 16, 2],
  ['a7800xt', 'Radeon RX 7800 XT', 'Navi 32', 346, 28.1, 16, 'GDDR6', 8, 256, 3840, 2.43, 263, 700, 3, 20, 2],
  ['a7700xt', 'Radeon RX 7700 XT', 'Navi 32', 346, 28.1, 12, 'GDDR6', 6, 192, 3456, 2.54, 245, 700, 3, 20, 2],
  ['a7600xt', 'Radeon RX 7600 XT', 'Navi 33', 204, 13.3, 16, 'GDDR6', 4, 128, 2048, 2.76, 190, 600, 2, 16, 2],
  ['a7600', 'Radeon RX 7600', 'Navi 33', 204, 13.3, 8, 'GDDR6', 4, 128, 2048, 2.66, 165, 550, 2, 16, 1],
  ['a6950xt', 'Radeon RX 6950 XT', 'Navi 21', 520, 26.8, 16, 'GDDR6', 8, 256, 5120, 2.31, 335, 850, 4, 20, 2],
  ['a6900xt', 'Radeon RX 6900 XT', 'Navi 21', 520, 26.8, 16, 'GDDR6', 8, 256, 5120, 2.25, 300, 850, 4, 20, 2],
  ['a6800xt', 'Radeon RX 6800 XT', 'Navi 21', 520, 26.8, 16, 'GDDR6', 8, 256, 4608, 2.25, 300, 750, 4, 20, 2],
  ['a6800', 'Radeon RX 6800', 'Navi 21', 520, 26.8, 16, 'GDDR6', 8, 256, 3840, 2.11, 250, 650, 3, 20, 2],
  ['a6750xt', 'Radeon RX 6750 XT', 'Navi 22', 335, 17.2, 12, 'GDDR6', 6, 192, 2560, 2.6, 250, 650, 2, 20, 2],
  ['a6700xt', 'Radeon RX 6700 XT', 'Navi 22', 335, 17.2, 12, 'GDDR6', 6, 192, 2560, 2.58, 230, 650, 2, 20, 2],
  ['a6700', 'Radeon RX 6700', 'Navi 22', 335, 17.2, 10, 'GDDR6', 5, 160, 2304, 2.45, 175, 550, 2, 20, 1],
  ['a6650xt', 'Radeon RX 6650 XT', 'Navi 23', 237, 11.1, 8, 'GDDR6', 4, 128, 2048, 2.64, 180, 500, 2, 16, 1],
  ['a6600xt', 'Radeon RX 6600 XT', 'Navi 23', 237, 11.1, 8, 'GDDR6', 4, 128, 2048, 2.59, 160, 500, 2, 16, 1],
  ['a6600', 'Radeon RX 6600', 'Navi 23', 237, 11.1, 8, 'GDDR6', 4, 128, 1792, 2.49, 132, 450, 2, 16, 1],
  ['a6500xt', 'Radeon RX 6500 XT', 'Navi 24', 107, 5.4, 4, 'GDDR6', 2, 64, 1024, 2.82, 107, 400, 2, 8, 1],
  ['a5700xt', 'Radeon RX 5700 XT', 'Navi 10', 251, 10.3, 8, 'GDDR6', 8, 256, 2560, 1.91, 225, 600, 2, 20, 2],
  ['a5700', 'Radeon RX 5700', 'Navi 10', 251, 10.3, 8, 'GDDR6', 8, 256, 2304, 1.73, 180, 600, 2, 20, 2],
  ['a5600xt', 'Radeon RX 5600 XT', 'Navi 10', 251, 10.3, 6, 'GDDR6', 6, 192, 2304, 1.56, 150, 550, 2, 20, 1],
  ['a5500xt', 'Radeon RX 5500 XT', 'Navi 14', 158, 6.4, 8, 'GDDR6', 4, 128, 1408, 1.85, 130, 450, 2, 12, 1],
  ['av64', 'Radeon RX Vega 64', 'Vega 10', 495, 12.5, 8, 'HBM2', 2, 2048, 4096, 1.55, 295, 750, 4, 16, 2],
  ['av56', 'Radeon RX Vega 56', 'Vega 10', 495, 12.5, 8, 'HBM2', 2, 2048, 3584, 1.47, 210, 650, 4, 16, 2],
  ['a590', 'Radeon RX 590', 'Polaris 30', 232, 5.7, 8, 'GDDR5', 8, 256, 2304, 1.55, 175, 500, 4, 9, 1],
  ['a580', 'Radeon RX 580', 'Polaris 20', 232, 5.7, 8, 'GDDR5', 8, 256, 2304, 1.34, 185, 500, 4, 9, 1],
  ['a570', 'Radeon RX 570', 'Polaris 20', 232, 5.7, 4, 'GDDR5', 8, 256, 2048, 1.24, 150, 450, 4, 9, 1],
  ['a480', 'Radeon RX 480', 'Polaris 10', 232, 5.7, 8, 'GDDR5', 8, 256, 2304, 1.27, 150, 500, 4, 9, 1],
  ['a560', 'Radeon RX 560', 'Polaris 21', 123, 3, 4, 'GDDR5', 4, 128, 1024, 1.28, 75, 400, 2, 8, 0],
  ['ia770', 'Arc A770', 'ACM-G10', 406, 21.7, 16, 'GDDR6', 8, 256, 4096, 2.1, 225, 650, 8, 4, 2],
  ['ia750', 'Arc A750', 'ACM-G10', 406, 21.7, 8, 'GDDR6', 8, 256, 3584, 2.05, 225, 650, 7, 4, 2],
  ['ia580', 'Arc A580', 'ACM-G10', 406, 21.7, 8, 'GDDR6', 8, 256, 3072, 1.7, 185, 600, 6, 4, 2],
  ['ia380', 'Arc A380', 'ACM-G11', 157, 7.2, 6, 'GDDR6', 3, 96, 1024, 2, 75, 400, 2, 4, 1]
].map(a => [a[0], { id: a[0], name: a[1], chip: a[2], area: a[3], tr: a[4], vram: a[5], mt: a[6], chips: a[7], bus: a[8], cores: a[9], boost: a[10], tdp: a[11], psu: a[12], cl: a[13], per: a[14], plug: a[15], v: /^[5n]/.test(a[0]) ? 'NVIDIA' : /^[9a]/.test(a[0]) ? 'AMD' : 'Intel', old: /^[nai]/.test(a[0]) }]));

const TONE = { '': 'Black', w: 'White', s: 'Silver', p: 'Pink', r: 'Red', u: 'Blue', g: 'Green', n: 'Wood', v: 'Purple', d: 'Gold', o: 'Orange', y: 'Yellow' };
const plugText = p => !p ? 'None, powered by the slot' : p === '12v' ? '12V-2x6' : [p % 10 ? p % 10 + ' × 8-pin' : '', p > 9 ? Math.floor(p / 10) + ' × 6-pin' : ''].filter(Boolean).join(' + '), plugs = p => p === '12v' ? 1 : p % 10 + Math.floor(p / 10);
const byId = l => Object.fromEntries(l.map(o => [o.id, o]));
/* Card heights are not in the data, so they come from the product line, or from the length */
const cardH = (b, n, L) => { for (const [re, h] of [[/astral/i, 14.9], [/strix/i, 14.5], [/tuf/i, 13.9], [/prime/i, 12.6], [/proart/i, 12], [/asus dual/i, 12], [/suprim|vanguard/i, 15.1], [/gaming trio/i, 14], [/ventus 3x|shadow 3x|inspire 3x/i, 12.1], [/ventus|shadow|inspire/i, 12.4], [/aorus (master|infinity|xtreme)/i, 15], [/gaming oc|aorus/i, 13.2], [/windforce|eagle|aero/i, 12.6], [/amp extreme|trinity/i, 13.8], [/mercury/i, 15.2], [/swift|quicksilver/i, 13.6], [/nitro\+/i, 12.9], [/red devil/i, 13.2], [/reaper/i, 11.1], [/gamerock/i, 14.2]]) if (re.test(b + ' ' + n)) return h; return L > 33 ? 14 : L > 29 ? 13 : L > 24 ? 12.4 : 12; };
CAT.design = byId(DB.gpu.map(([id, brand, name, gpu, L, slots, nf, tone, plug, mpn]) => { const fe = brand === 'NVIDIA'; return { id, brand, name: brand + ' ' + name, line: name, gpu, L: L / 10, H: fe ? L > 260 ? 13.7 : 11.2 : cardH(brand, name, L / 10), T: fe ? 4 : Math.max(3.8, slots * 2 - .05), slots, nf: Math.min(3, Math.max(1, nf)), back: nf > 3 || /ROG Astral/i.test(name), tone, mpn, fe, plug: /^[nai]/.test(gpu) || !CAT.gpu[gpu] ? plug === 9 ? '12v' : plug || CAT.gpu[gpu]?.plug || 0 : CAT.gpu[gpu].plug }; }).filter(o => CAT.gpu[o.gpu] && known('design', o)));
for (const g of Object.keys(CAT.gpu)) if (!DB.gpu.some(r => r[3] === g && CAT.design[r[0]])) delete CAT.gpu[g];

const ATX = { f: 'ATX', w: 24.4, h: 30.5, cx: -1.7, dimm: [5.15, 6.1, 7.05, 8], pcie: [-1.25, -9.4, -13], eps: 2, m2y: [1.32, -4.2, -7] }, MATX = { f: 'mATX', w: 24.4, h: 24.4, cx: -1.7, dimm: [5.15, 6.1, 7.05, 8], pcie: [-1.25], eps: 1, m2y: [1.32, -4.2] }, ITX = { f: 'ITX', w: 17, h: 17, cx: -2.5, dimm: [2.55, 3.35], pcie: [-1.25], eps: 1, m2y: [1.32] };
const GEN = s => ({ AM5: 5, AM4: 4, 'AM3+': 2, LGA1851: 5, LGA1700: 5, LGA1200: 4, 'LGA1151 v2': 3, LGA1151: 3, LGA1150: 3 })[s];
/* AMD FX and Core i chips on these boards were sold before M.2 slots were common */
CAT.mobo = byId(DB.mobo.map(([id, brand, name, sock, chipset, f, , max, m2, sata, tone, wifi, mpn, ddr], i) => { const s = DB.mobo[i][6], amd = sock[0] === 'A', F = { A: ATX, M: MATX, I: ITX }[f], label = (/TOMAHAWK|MORTAR|CARBON|EDGE|GODLIKE|\bACE\b|UNIFY|TAICHI|STEEL LEGEND|PHANTOM|NOVA|RIPTIDE|LIVEMIXER|CHALLENGER|AORUS|AERO|EAGLE|PROART|ROG|TUF|PRIME|ROCK|NITRO|PULSE|GAMING|PRO\b/i.exec(name) || [chipset])[0].toUpperCase();
  return { id, brand, name: brand + ' ' + name, line: name, label, logo: chipset, chipset, sock, ...F, dimm: s === 2 && f !== 'I' ? [F.dimm[1], F.dimm[3]] : s === 2 ? F.dimm : F.dimm, max: max >= 16 && max || (s || 2) * (ddr > 4 ? 64 : ddr > 3 ? 32 : 8), m2: [...m2].map(Number), sata, tone, white: tone === 'w', wifi, oc: +(amd ? !/^A[3-6]20|B840/.test(chipset) : chipset[0] === 'Z'), ddr, slotGen: /^(B550|X570|[ZBH]5)/.test(chipset) ? 4 : /^(A520|A320|B350|X370|B450|X470)/.test(chipset) ? 3 : /^(A620|B840|B650$|X670$)/.test(chipset) ? 4 : GEN(sock), old: ddr < 5 || !/^(B8|X8|Z8|H8)/.test(chipset), mpn }; }).filter(o => known('mobo', o)));
/* For some new boards the source lists only the Wi-Fi socket (PCIe 2.0) and no SSD slots. One is set from the maker's page; the rest get the least such a board has, marked m2min. */
for (const m of Object.values(CAT.mobo)) if (/AM5|LGA1851/.test(m.sock) && m.m2.join() === '2') { if (m.name.endsWith('B850 TOMAHAWK MAX WIFI II')) m.m2 = [5, 5, 4, 4]; else { m.m2 = m.chipset[0] === 'H' ? [4] : m.f === 'ITX' ? [5] : [5, 4]; m.m2min = 1; } }

CAT.ram = byId(DB.ram.map(([id, brand, series, n, gb, sp, cl, rgb, tone, h, mpn, ddr]) => ({ id, brand, series, name: `${brand} ${series} ${n * gb} GB (${n} × ${gb}) DDR${ddr}-${sp} CL${cl}`, n, gb, sp, cl, ddr, old: ddr < 5, rgb, tone, white: tone === 'w', h: (h || (/dominator/i.test(series) ? 57 : /trident/i.test(series) ? 44 : rgb ? 43 : /value|kvr|ct\d|signature|elite/i.test(series) ? 31 : 34)) / 10, mpn })).filter(o => known('ram', o)));

const FANMM = L => L % 14 === 0 ? 14 : 12;
CAT.cooler = byId(DB.cooler.map(([id, brand, line, aio, h, n, fs, rgb, lcd, tone, mpn, codes]) => {
  const c = String(codes || ''), fits = new Set(); for (const [a, l] of [['5', ['AM5']], ['4', ['AM4', ...(/AM4/.test(line) ? [] : ['AM5'])]], ['3', ['AM3+']], ['8', ['LGA1851', 'LGA1700']], ['7', ['LGA1851', 'LGA1700']], ['2', ['LGA1200', 'LGA1151', 'LGA1151 v2', 'LGA1150']], ['1', ['LGA1200', 'LGA1151', 'LGA1151 v2', 'LGA1150']]]) if (c.includes(a)) l.forEach(q => fits.add(q));
  const o = { fits, id, brand, line, name: brand + ' ' + line.replace(/\b(\w+) \1\b/g, '$1'), rgb, lcd, tone, mpn };
  if (aio) { const fan = aio === 280 || aio === 420 ? 14 : 12; return { ...o, k: 'aio', n: aio / 10 / fan, fan, w: { 240: 220, 280: 260, 360: 300, 420: 340 }[aio], h: 5.3 }; }
  const two = n > 1 && h > 125 || /peerless|phantom spirit|frost commander|dark rock pro|nh-d1[45]|assassin (iii|iv)|ak620|as500|fuma|royal|dual|frost spirit|a620|d15/i.test(line) && h > 125; const fan = h < 80 || h < 126 ? h < 56 ? 9.2 : h < 80 ? 12 : 9.2 : fs === 140 || /nh-d15|140|dark rock pro/i.test(line) ? 14 : 12;
  return { ...o, k: h < 80 ? 'low' : 'air', n: h < 80 ? 1 : two ? 2 : 1, fan, h: h / 10, w: h < 50 ? 95 : h < 80 ? 125 : h < 126 ? 140 : two ? fan > 12 ? 250 : 235 : 180, big: two && fan > 12 };
}));

/* World layout: the board stays put and each case is drawn around it.
   F: front x, Z: glass z, T: top y, y0: inside floor, floor: ground, zb: back z, sh: top of the power supply cover, gx: how far right a card may reach, gy: lowest y for a card */
function caseBox(c) {
  const [d, w, h] = c.d.map(v => v / 10), k = {}, atx = c.f.includes('A'), cool = c.cool || (c.n === 'CH560' ? 175 : 165);
  k.F = d - 23.2; k.gx = c.gpu / 10 - 22.4; k.cool = cool / 10; k.T = 46; k.drop = 0; if (c.n === 'North XL') { return caseBox({ ...c, n: 'XL', d: [503, 240, 509] }); }
  if (c.n === 'X50') return { ...k, Z: k.cool + 1.95, zb: k.cool + 1.95 - w, T: 49.3, floor: .8, y0: 3.1, sh: null, gy: 3.4, hang: 1 }; // the power supply hangs above the board
  if (c.type === 'dual') { k.Z = k.cool + 1.95; k.zb = Math.min(-10.2, k.Z - w); const dn = Math.min(2.4, Math.max(0, 43.4 - h)); k.T -= dn; k.drop = Math.max(0, dn - 1); k.floor = Math.min(3.2, 46.6 - h); k.y0 = k.floor + 2; k.sh = null; k.gy = k.floor + 5.8; }
  else {
    k.Z = k.cool + 1.95; k.zb = Math.min(-1.7, k.Z - w); const cap = c.type === 'front' ? c.f.includes('M') ? 12.6 : 15.4 : atx ? 1 : 4.2; k.y0 = 46.35 - h + (c.type === 'front' ? 1.3 : 2);
    if (k.y0 > cap) { const dn = Math.min(2.4, k.y0 - cap); k.T -= dn; k.drop = Math.max(0, dn - 1); k.y0 -= dn; } k.y0 = Math.min(k.y0, cap + (atx ? 1 : 0)); k.floor = k.y0 - 2; k.sh = c.type === 'front' ? null : k.y0 + 9.6; k.gy = k.sh ? k.sh + .15 : k.y0 + .3;
  } return k;
}
CAT.case = byId(DB.cases.flatMap(c => c.cs.map(([id, tone, mpn]) => ({ id, brand: c.b, line: c.n, name: `${c.b} ${c.n}`, toneName: c.front === 'wood' && c.b !== 'Fractal Design' ? (tone === 'w' ? 'White, wood' : 'Black, wood') : c.front === 'wood' && tone === '' ? 'Charcoal, walnut' : c.front === 'wood' ? 'White, oak' : TONE[tone], type: c.type === 'dual' ? 'dual' : 'tower', style: c.front, f: c.f, led: c.type === 'dual' && !/angle/.test(c.front) || /led$/.test(c.front) ? 1 : 0, tone, white: tone === 'w', ...caseBox(c), rads: { 420: [240, 280, 360, 420], 360: [240, 280, 360], 280: [240, 280], 240: [240] }[c.rad], forms: [...c.f].map(q => ({ A: 'ATX', M: 'mATX', I: 'ITX' }[q])), psu: c.type === 'front' && !c.f.includes('M') ? ['SFX'] : ['ATX', 'SFX'], b35: c.type === 'front' ? c.d[0] > 420 ? Math.min(1, c.b35) : 0 : Math.min(2, c.b35), b25: Math.min(2, c.b25), front: c.type === 'tower' ? c.nf : 0, fanS: c.fs, len: c.gpu / 10, size: (c.n === 'North XL' ? [503, 240, 509] : c.d).map(v => Math.round(v)).join(' × ') + ' mm', mpn })).map(o => ({ ...o, name: `${o.name}, ${o.toneName}` }))));

/* [model, 120 mm places on the wall beside the board, places on the floor over the power supply, groups that come with fans: s side, b bottom, r rear] */
const CASEFANS = [
  [/^Vector V100$/, 3, 2, ''], [/^Vector V100R/, 3, 2, 'sr'], [/^(XR$|XT VIEW|ATLAS|View 270|MPG VIXTA)|AP202/, 2, 0, 'sr'], [/^(TG3|FRAME 4500|Xtender|A31)|AP304/, 3, 0, 'sr'], [/^(KING|HS02)/, 0, 3, 'br'],
  [/^SKY 3/, 2, 2, 'br'], [/^3500X/, 3, 0, ''], [/^NV9/, 3, 0, ''], [/^EVOLV X2/, 0, 3, ''], [/^X50/, 3, 3, ''], [/Prime AP201|^A3-mATX|^XT M3/, 0, 2], [/^FLOVA/, 2, 2, 'r'], [/^LANCOOL 21[67]/, 0, 2, ''], [/^H6/, 0, 0, 's'], [/^(H9|Y50|MAG PANO)/, 0, 0, 'sr'], [/^Y60/, 0, 0, 'br'], [/^(Y40|View 390)/, 0, 0, 'r'], [/^(C8|X400|Light Base|TUF Gaming GT502)/, 0, 0, '']
];
for (const c of Object.values(CAT.case)) {
  if (c.line === 'FLP03') { c.toneName = 'Beige'; c.name = c.name.replace(/, .*$/, ', Beige'); }
  if (c.line === 'Vector V150') { c.front = 2; c.fanS = 14; }
  if (c.line === 'X50') { c.front = 3; c.fanS = 12; } if (/Helios/.test(c.line)) { c.front = 3; c.fanS = 14; }
  const f = CASEFANS.find(q => q[0].test(c.line)); if (f) { if (c.type !== 'dual') { c.sf = f[1]; c.bf = f[2]; } if (!c.front && f[3] !== undefined) c.inc = f[3]; if (c.type !== 'dual' && f[3]) c.led = 1; }
  c.one = c.line === 'O11 Vision-M'; c.bare = !c.one && (c.inc === '' || /^(O11|HS 420|Y70|X50)/.test(c.line)); // one: a single rear fan in the box; bare: none
}
/* 'stock' stands for whatever the case comes with; it has no price of its own */
CAT.fans = byId([{ id: 'stock', brand: '', line: '', name: 'Fans the case comes with', pack: 1 }, ...FANS.map(([id, brand, line, pack, price, store, url, day, tone, look, lit, th, rpm, blades, about, rev], rank) => ({ id, brand, line, name: `${brand} ${line}`, pack, price, store, url, day, tone, white: tone === 'w', look, lit, rgb: lit, th, rpm, blades, about, rev: rev || 0, rank: rank + 1 }))]);
CAT.psu = byId(DB.psu.map(([id, brand, line, w, sfx, eff, mod, len, hp, tone, mpn]) => ({ id, brand, line, name: `${brand} ${line} ${w} W`, w, f: sfx ? 'SFX' : 'ATX', eff: eff || 'Not listed', mod, len: (len || (sfx ? 100 : 160)) / 10, hp, tone, mpn })));
const cap = g => g >= 1000 ? (Math.round(g / 100) / 10 % 1 > .1 ? Math.round(g / 100) / 10 : Math.round(g / 1000)) + ' TB' : g + ' GB', none = { id: 'none', brand: '', line: '', name: 'Empty', tb: 0 };
CAT.m2 = byId([none, ...DB.m2.map(([id, brand, line, gb, gen, mpn]) => ({ id, brand, line, name: `${brand} ${line} ${cap(gb)}`, tb: gb / 1000, cap: cap(gb), gen, sp: gen === 5 ? 14 : gen === 4 ? 7 : 3.5, old: gen < 4, mpn })).filter(o => known('m2', o))]);
CAT.drive = byId([none, ...[['ssd', DB.sata], ['hdd', DB.hdd]].flatMap(([k, l]) => l.map(([id, brand, line, gb, , mpn]) => ({ id, brand, line, name: `${brand} ${line} ${cap(gb)}`, tb: gb / 1000, cap: cap(gb), k, mpn })))]);

/* Cable extensions. 'stock' = what comes with the power supply. k: sleeve or led; c: wire colours; len: cm before the supply's own cable takes over;
   g: what the kit has for the card, 2 = two 8-pin cables, '12v' = one 12V-2x6. plug: the card socket a light-up card cable is made for. n: light guides */
const CMC = ['usstore.cablemod.com/product/cablemod-classic-modmesh-cable-extension-kit-88-series/', 29.9], CMP = ['usstore.cablemod.com/product/cablemod-pro-modflex-sleeved-12v-2x6-12vhpwr-stealthsense-cable-extension-kit/', 49.9], CNAME = { k: 'Black', w: 'White', kw: 'Black and white', kr: 'Black and red', kb: 'Black and blue', kg: 'Black and green', ks: 'Black and silver' };
CAT.cable = byId([{ id: 'stock', brand: '', line: '', name: 'Cables from the power supply' },
  ...[['cmc', 'Classic ModMesh', CMC, 2, 'k w kw kr kb kg'], ['cmp', 'Pro ModFlex 12V-2x6', CMP, '12v', 'k w kw kr ks']].flatMap(([p, n, [url, price], g, l], a) => l.split(' ').map((c, i) => ({ id: `${p}-${c}`, brand: 'CableMod', line: `${n} kit, ${CNAME[c].toLowerCase()}`, name: `CableMod ${n} kit, ${CNAME[c].toLowerCase()}`, k: 'sleeve', c: c.split(''), g, len: 30, price, store: 'CableMod', url, day: 358, rank: 1 + i * 2 + a }))),
  { id: 'str-24', brand: 'Lian Li', line: 'Strimer Plus V2 24-pin', name: 'Lian Li Strimer Plus V2 24-pin', mpn: 'PW24-PV2', k: 'led', n: 12, len: 22, price: 58, store: 'Walmart', url: 'business.walmart.com/ip/LIAN-LI-STRIMER-PLUS-V2-24-Pin-Addressable-RGB-Power-Extension-Cable-Strimer-L-connect-3-0-Controller-Included-Strimer-Plus-V2-24-Pin/247291241', day: 358, rank: 0 }]);
CAT.gcable = byId([{ id: 'stock', brand: '', line: '', name: 'Same as the main cables' },
  { id: 'str-16', brand: 'Lian Li', line: 'Strimer Wireless 12V-2x6 Wide', name: 'Lian Li Strimer Wireless 12V-2x6 Wide', mpn: 'PW16-121W', k: 'led', plug: '12v', n: 12, len: 34, price: 126.23, store: 'Amazon', url: 'trackpin.co/p/B0DRLD3KV2', day: 358, rank: 0 },
  { id: 'str-8', brand: 'Lian Li', line: 'Strimer Plus V2 dual 8-pin', name: 'Lian Li Strimer Plus V2 dual 8-pin', mpn: 'PW8-PV2', k: 'led', plug: 2, n: 8, len: 30, price: 49.99, store: 'Newegg', url: 'www.newegg.com/p/pl?d=lian+li+strimer+plus+v2+8+pin+pw8-pv2', day: 358, rank: 1 },
  { id: 'str-88', brand: 'Lian Li', line: 'Strimer Plus V2 triple 8-pin', name: 'Lian Li Strimer Plus V2 triple 8-pin', mpn: 'PW12-PV2', k: 'led', plug: 3, n: 12, len: 30, price: 77.54, store: 'Aztek Computers', url: 'www.aztekcomputers.com/pw12-pv2-lian-li-strimer-plus-v2-power-cable-3-x-8-pin-lianli/p', day: 358, rank: 2 }]);

const SLOTS = [['cpu', 'Processor', 'cpu'], ['mobo', 'Motherboard', 'mobo'], ['gpu', 'Graphics chip', 'gpu'], ['design', 'Graphics card', 'design'], ['ram', 'Memory', 'ram'], ['cooler', 'CPU cooler', 'cooler'], ['case', 'Case', 'case'], ['fans', 'Case fans', 'fans'], ['psu', 'Power supply', 'psu'], ['w24', 'Power cables', 'cable'], ['wg', 'Graphics card cable', 'gcable'], ['m2a', 'M.2 slot 1', 'm2'], ['m2b', 'M.2 slot 2', 'm2'], ['m2c', 'M.2 slot 3', 'm2'], ['d1', 'Drive bay 1', 'drive'], ['d2', 'Drive bay 2', 'drive']];
/* first product whose name matches, so presets survive a data refresh */
const find = (cat, re, ok = () => true) => { const l = Object.values(CAT[cat]), o = l.find(x => re.test(x.name) && ok(x)) || l.find(ok) || l.find(x => re.test(x.name)) || l[l.length - 1]; return o.id; };
const S2 = (o) => ({ m2b: 'none', m2c: 'none', d1: 'none', d2: 'none', w24: 'stock', wg: 'stock', fans: 'stock', fpos: 'all', fx: null, fd: null, ...o });
const PRESETS = {
  'High end': S2({ cpu: '9800x3d', mobo: find('mobo', /ASUS ROG STRIX X870E-E/), gpu: '5090', design: find('design', /Founders/, x => x.gpu === '5090'), ram: find('ram', /Trident Z5 Neo RGB 32/, x => x.ddr === 5 && x.n === 2 && x.gb === 16), cooler: find('cooler', /NZXT Kraken Elite 360 RGB/, x => x.n === 3 && !x.white && x.tone === ''), case: find('case', /O11 Dynamic EVO XL, Black/), psu: find('psu', /Corsair RM1000x/, x => x.w === 1000 && !/SHIFT/.test(x.name)), m2a: find('m2', /Samsung 9100 Pro.* 2 TB/i, x => x.gen === 5), fans: 'f-slinf', fx: { side: ['f-slinfr', 'f-slinfr', 'f-slinfr'], bottom: ['f-slinfr', 'f-slinfr', 'f-slinfr'], rear: ['f-slinf'] } }),
  'All white': S2({ fans: 'f-duow', cpu: '285k', mobo: find('mobo', /Z890/, x => x.sock !== 'AM5' && x.f === 'ATX' && x.white && x.dimm.length === 4 && x.m2[0] === 5), gpu: '9070xt', design: find('design', /Steel Legend/, x => x.gpu === '9070xt' && x.tone === 'w'), ram: find('ram', /Vengeance RGB 32 .*6000/, x => x.white && x.n === 2 && x.ddr === 5), cooler: find('cooler', /Kraken Elite 360/, x => x.n === 3 && x.tone === 'w'), case: find('case', /H9 Flow.*White/), psu: find('psu', /850/, x => x.w === 850 && x.tone === 'w' && x.f === 'ATX'), m2a: find('m2', /SN850X.* 2 TB/i, x => x.gen === 4) }),
  'Wood and quiet': S2({ fans: 'f-a12', cpu: '9700x', mobo: find('mobo', /MSI MAG B850 TOMAHAWK/), gpu: '9070', design: find('design', /Pulse/i, x => x.gpu === '9070'), ram: find('ram', /Vengeance 32 /, x => x.n === 2 && x.ddr === 5 && !x.rgb && x.tone === ''), cooler: find('cooler', /NH-U12S chrom/), case: find('case', /North, Char/), psu: find('psu', /be quiet!.*750/, x => x.w === 750 && x.f === 'ATX'), m2a: find('m2', /Crucial T500.* 2 TB/, x => x.gen === 4), d1: find('drive', /IronWolf.* 8 TB/, x => x.k === 'hdd') }),
  'Small': S2({ cpu: '265f', mobo: find('mobo', /ROG STRIX (Z890|B860)-I/, x => x.f === 'ITX' && x.sock !== 'AM5'), gpu: '5070', design: find('design', /Twin Edge/, x => x.gpu === '5070'), ram: find('ram', /Vengeance 32 /, x => x.n === 2 && x.ddr === 5 && !x.rgb), cooler: find('cooler', /Freezer 36/, x => x.k === 'air' && x.h < 16.5), case: find('case', /Prime AP201/), psu: find('psu', /Corsair SF750/, x => x.f === 'SFX' && x.w === 750), m2a: find('m2', /990 Pro.* 2 TB/, x => x.gen === 4) }),
  'Popular used build': S2({ cpu: 'c-ryzen-5-5600', mobo: find('mobo', /MSI.*B550.*TOMAHAWK/i, x => x.sock === 'AM4'), gpu: 'n3060', design: find('design', /VENTUS 2X/, x => x.gpu === 'n3060'), ram: find('ram', /Vengeance LPX 16 .*3200/, x => x.ddr === 4 && x.n === 2 && x.tone === ''), cooler: find('cooler', /Peerless Assassin/), case: find('case', /AIR 903 MAX, Black/), psu: find('psu', /Corsair.*650/, x => x.w >= 650 && x.w <= 750 && x.f === 'ATX'), m2a: find('m2', /970 Evo Plus 1 TB/i, x => x.gen === 3 && x.tb === 1) }),
  'Card too big': S2({ cpu: '9800x3d', mobo: find('mobo', /MSI.*B850M.*MORTAR/, x => x.f === 'mATX' && x.sock === 'AM5'), gpu: '5090', design: find('design', /ROG Astral/, x => x.gpu === '5090'), ram: find('ram', /Trident Z5 Neo RGB 32/, x => x.ddr === 5 && x.n === 2 && x.gb === 16), cooler: find('cooler', /NH-D15 G2/, x => x.k === 'air' && x.h > 16), case: find('case', /ProArt PA401/), psu: find('psu', /Corsair RM850/, x => x.w === 850 && x.f === 'ATX' && !/SHIFT|White/.test(x.name)), m2a: find('m2', /Samsung 9100 Pro.* 2 TB/i, x => x.gen === 5) })
};

/* Same socket, but the chipset never got support for the processor */
const sockName = s => s === 'LGA1151 v2' ? 'LGA1151 (300 series)' : s;
function boardGap(c, m) {
  if (c.sock === 'AM4') { if (/B550|A520/.test(m.chipset) && /^Zen\+?$/.test(c.arch)) return `${m.chipset} does not support ${c.name}`; if (m.chipset === 'X570' && c.arch === 'Zen') return `X570 does not support ${c.name}`; }
  if (c.sock === 'LGA1200' && c.arch === 'Rocket Lake' && /H410|B460/.test(m.chipset)) return `${m.chipset} does not support 11th-gen processors`;
  return null;
}
/* Why an option cannot be chosen now, or null. These are the "will never plug in" rules. */
function lockReason(slot, id, b) {
  const board = CAT.mobo[b.mobo], o = CAT[SLOTS.find(s => s[0] === slot)[2]][id], cs = CAT.case[b.case];
  if (slot === 'mobo' && o.sock !== CAT.cpu[b.cpu].sock) return `needs a processor for socket ${sockName(o.sock)}`; if (slot === 'mobo') { const w = boardGap(CAT.cpu[b.cpu], o); if (w) return w; }
  if (slot === 'wg' && o.plug) { const p = CAT.design[b.design].plug; if (p !== o.plug) return p ? `your card takes ${plugText(p)}` : 'your card has no power plug'; }
  if (slot === 'design' && o.gpu !== b.gpu) return 'not made for this chip';
  if (slot === 'cooler' && !o.fits.has(CAT.cpu[b.cpu].sock)) return `no mount for socket ${sockName(CAT.cpu[b.cpu].sock)}`;
  if (slot === 'ram') { if (o.ddr !== board.ddr) return `board takes DDR${board.ddr} only`; if (o.n > board.dimm.length) return `board has ${board.dimm.length} slots`; if (o.n * o.gb > board.max) return `board takes ${board.max} GB at most`; }
  if (slot[0] === 'm' && slot !== 'mobo') { const i = 'abc'.indexOf(slot[2]); if (i >= Math.min(board.m2.length, board.m2y.length) && id !== 'none') return 'board has no such slot'; }
  if (/^d\d/.test(slot) && id !== 'none') { const other = CAT.drive[b[slot === 'd1' ? 'd2' : 'd1']], n = 1 + (other.k === o.k ? 1 : 0), max = o.k === 'hdd' ? cs.b35 : cs.b25; if (n > max) return max ? `case holds ${max} of these` : 'no bay in this case'; if ((other.tb ? 2 : 1) > board.sata) return `board has ${board.sata || 'no'} SATA port${board.sata === 1 ? '' : 's'}`; }
  return null;
}
/* Keeps a build pluggable after one choice changes. Returns notes on what else had to change. */
function settle(b) {
  const notes = [], cpu = CAT.cpu[b.cpu], set = (k, v, why) => { if (b[k] !== v) { b[k] = v; notes.push(why); } };
  if (CAT.mobo[b.mobo].sock !== cpu.sock || boardGap(cpu, CAT.mobo[b.mobo])) { const o = CAT.mobo[b.mobo], m0 = o.sock === cpu.sock, c = Object.values(CAT.mobo).filter(m => m.sock === cpu.sock && !boardGap(cpu, m)), rank = m => (m.f === o.f) * 8 + (m.white === o.white) * 4 + (m.brand === o.brand) * 2 + (m.label === o.label) + (m.ddr === CAT.ram[b.ram].ddr) * 3 + /^[XZ]/.test(m.chipset) * .5 + (m.dimm.length > 2) + (m.m2.length > 1), n = c.reduce((a, m) => rank(m) > rank(a) ? m : a); set('mobo', n.id, `Motherboard changed to ${n.name}: ${cpu.name} needs a board with socket ${sockName(cpu.sock)}${m0 ? ' and a newer chipset' : ''}.`); }
  if (!CAT.cooler[b.cooler].fits.has(cpu.sock)) { const o = CAT.cooler[b.cooler], n = Object.values(CAT.cooler).filter(x => x.fits.has(cpu.sock)).reduce((a, x) => { const r = q => (q.k === o.k) * 4 + (q.n === o.n) * 2 + (q.tone === o.tone) + (q.brand === o.brand); return r(x) > r(a) ? x : a; }); set('cooler', n.id, `Cooler changed to ${n.name}, which has a mount for this socket.`); }
  const card = CAT.design[b.design]; if (card.gpu !== b.gpu) { const line = s => s.toLowerCase().split(' ').slice(0, 2).join(' '), rank = x => (x.brand === card.brand) * 4 + (line(x.line) === line(card.line)) * 3 + (x.tone === card.tone) + (x.nf === card.nf), n = Object.values(CAT.design).filter(x => x.gpu === b.gpu).reduce((a, x) => rank(x) > rank(a) ? x : a); set('design', n.id, `Graphics card changed to ${n.name}.`); }
  if (b.wg && b.wg !== 'stock' && lockReason('wg', b.wg, b)) set('wg', 'stock', `Light-up card cable removed: this card takes ${plugText(CAT.design[b.design].plug).toLowerCase()}.`);
  if (lockReason('ram', b.ram, b)) { const d = CAT.mobo[b.mobo].ddr, o = CAT.ram[b.ram], gb = d === 5 ? 16 : 8, id = find('ram', d === 5 ? /Corsair Vengeance/i : /Vengeance LPX|Corsair Vengeance/i, x => x.ddr === d && x.n === 2 && x.gb === (d === 4 && o.gb >= 16 ? 16 : gb) && x.rgb === (d === 3 ? 0 : o.rgb) && x.sp === { 5: 6000, 4: 3200, 3: 1600 }[d]); set('ram', id, `Memory changed to ${CAT.ram[id].name} to suit the board.`); }
  for (const s of ['m2a', 'm2b', 'm2c']) if (b[s] !== 'none' && lockReason(s, b[s], b)) set(s, 'none', 'An M.2 drive was removed: this board has fewer slots.');
  for (const s of ['d2', 'd1']) if (b[s] !== 'none' && lockReason(s, b[s], b)) set(s, 'none', `${CAT.drive[b[s]].name} removed: no free bay or port for it.`);
  if (!b.d1 || ![b.m2a, b.m2b, b.m2c, b.d1, b.d2].some(x => x !== 'none')) { const o = Object.values(CAT.drive).filter(x => x.k === 'ssd' && x.tb >= .9 && x.tb <= 1.1).find(x => !lockReason('d1', x.id, b)) || Object.values(CAT.drive).find(x => x.tb && !lockReason('d1', x.id, b)); if (o) set('d1', o.id, `Added ${o.name}, because this board has no M.2 slot.`); }
  return notes;
}
function context(b) {
  const C = { b }; for (const k of ['cpu', 'mobo', 'gpu', 'ram', 'cooler', 'case', 'psu', 'design']) C[k] = CAT[k][b[k]];
  ({ L: C.L, H: C.H, T: C.T, nf: C.nf } = C.design); C.m2 = [b.m2a, b.m2b, b.m2c].map(i => CAT.m2[i]); C.fans = CAT.fans[b.fans] || CAT.fans.stock; C.fpos = b.fpos || 'all'; C.w24 = CAT.cable[b.w24] || CAT.cable.stock; C.wg = CAT.gcable[b.wg] || CAT.gcable.stock; C.dr = [b.d1, b.d2].map(i => CAT.drive[i]).filter(x => x.tb);
  C.gz = 1.95 + C.H / 2; C.gy = 22.7 - C.T / 2; C.gx0 = -22.4;
  C.radL = C.cooler.k === 'aio' ? C.cooler.n * C.cooler.fan + 3.7 : 0; C.radX = Math.max(-22.7, Math.min(-20.85, C.case.F - .7 - C.radL)) + C.radL / 2;
  C.plug = C.design.plug; C.load = C.cpu.ppt + C.gpu.tdp + 60 + C.dr.length * 8; fanLayout(C); return C;
}
/* One entry per place a fan can go: { n, size, ids, dir, rad }. ids holds a fan id, 'stock' (came with the case) or '' (empty).
   b.fx = the user's own layout by group; groups it does not name follow b.fans and b.fpos. b.fd = changed air directions. rad: these fans sit on the radiator, and '' means the cooler's own fan. */
const FGROUPS = [['front', 'Front'], ['side', 'Side'], ['bottom', 'Bottom'], ['top', 'Top'], ['rear', 'Rear']];
const front12 = k => k.fanS === 12 ? k.front : Math.min(3, Math.floor((k.T - k.y0) / 12.05)); // all real fans here are 120 mm
function fanLayout(C) {
  const k = C.case, b = C.b, fx = b.fx || {}, fd = b.fd || {}, f = C.fans, real = f.id !== 'stock', p = real ? C.fpos : k.bare ? 'none' : k.one ? 'rear' : 'all', all = p === 'all' || p === 'rad', dual = k.type === 'dual', aio = C.cooler.k === 'aio', out = C.lay = {};
  const own = g => !real && k.inc ? k.inc.includes(g[0]) : all || p === 'in';
  const put = (g, n, on, o = {}) => { if (n < 1) return; const a = fx[g]; out[g] = { n, size: 12, dir: fd[g] || (g === 'rear' || g === 'top' ? 'out' : 'in'), ids: Array.from({ length: n }, (_, i) => { const id = a ? a[i] || '' : on ? f.id : ''; return !CAT.fans[id] || id === 'stock' && (k.bare || g === 'top') ? '' : id; }), ...o }; };
  if (dual) { put('side', 3, own('side')); put('bottom', 3, own('bottom')); }
  else if (k.front) { const a = fx.front, fit = a ? a.length === k.front && a.every(x => !x || x === 'stock') : !real; put('front', fit ? k.front : front12(k), all || p === 'in', fit ? { size: k.fanS } : {}); }
  if (!dual) { put('side', k.sf || 0, own('side')); put('bottom', k.bf || 0, real ? all || p === 'in' : !!k.inc && own('bottom')); }
  if (k.hang) { if (aio) { delete out.front; if (C.cooler.fan === 12) put('front', C.cooler.n, p === 'rad', { rad: 1 }); } }
  else if (aio) { if (C.cooler.fan === 12) put('top', C.cooler.n, p === 'rad', { rad: 1 }); } else { const x1 = dual ? k.F - .8 : Math.min(k.F - .8, k.front ? frontBank(C).x - .1 : 99); put('top', Math.min(3, Math.floor((x1 + 22.7) / 12.04)), false); }
  put('rear', 1, !real && k.inc ? k.inc.includes('r') : all || p === 'rear' || !dual && !k.front && !k.sf && (!k.bf || k.inc === undefined) && !k.bare); return out;
}
/* What to buy: [{ o, n fans, q packs }] */
function fanBill(C) { const n = {}; for (const l of Object.values(C.lay)) for (const id of l.ids) if (id && id !== 'stock') n[id] = (n[id] || 0) + 1; return Object.entries(n).map(([id, n]) => ({ o: CAT.fans[id], n, q: Math.ceil(n / CAT.fans[id].pack) })); }
/* Which way the air goes: how many fans blow in and out. Radiator fans count. */
function airOf(C) { const t = { in: 0, out: 0 }; for (const l of Object.values(C.lay)) t[l.dir] += l.ids.filter(x => x || l.rad).length; return t; }
/* Sorts out the fans of a build: keeps the ones it has and fills empty places until air comes in and goes out. Returns { b, f, n, p } (new build, fan bought, how many, price)
   or null if the case has nowhere for them. want: intake fans to aim for. ok: which fans may be used. fresh: swap the case's own fans too, for one matching look. */
function planAir(b0, { want = 2, ok = () => true, cost = o => o.price, fresh = false } = {}) {
  let C = context(b0); const a0 = airOf(C); if (!fresh && a0.in >= Math.min(want, 2) && a0.out) return { b: b0, f: null, n: 0, p: 0 };
  if (!a0.in || !a0.out) { b0 = { ...b0, fd: null }; C = context(b0); } // undo directions that all point one way
  const own = Object.values(C.lay).flatMap(l => l.ids).find(x => x && x !== 'stock'), all = Object.values(CAT.fans).filter(o => o.id !== 'stock' && cost(o) < Infinity), pool = fresh || !own ? all.filter(ok) : [CAT.fans[own]], list = pool.length ? pool : all; if (!list.length) return null;
  const badOf = c => checks(c).filter(x => x.lvl === 'bad').length, start = {}; for (const [g, l] of Object.entries(C.lay)) start[g] = fresh ? l.ids.map(() => '') : [...l.ids];
  const lay = fx => context({ ...b0, fans: 'stock', fpos: 'all', fx }), id = list[0].id, base = badOf(lay(start)); let fx = start, t = airOf(lay(fx)), put = [];
  const fill = g => { const l = C.lay[g]; if (!l || l.rad || fx[g].some(Boolean) && (g === 'front' && l.size !== 12 || fx[g].every(Boolean))) return; const n = g === 'front' ? front12(C.case) : l.n, spots = [], a = Array.from({ length: n }, (_, i) => fx[g][i] || (spots.push([g, i]), id)), nx = { ...fx, [g]: a }, c = lay(nx); if (badOf(c) > base) return; fx = nx; put.push(...spots); t = airOf(c); };
  for (const g of ['front', 'side', 'bottom']) if (t.in < want) fill(g);
  fill('rear'); if (!t.out) fill('top'); if (!t.in || !t.out) return null;
  const n = put.length, price = o => cost(o) * Math.ceil(n / o.pack), f = list.reduce((a, o) => price(o) < price(a) ? o : a); for (const [g, i] of put) fx[g][i] = f.id;
  const b = { ...b0, fans: 'stock', fpos: 'all', fx }; return { b, f, n, p: fanBill(context(b)).reduce((s, x) => s + cost(x.o) * x.q, 0) - (fresh ? 0 : fanBill(C).reduce((s, x) => s + cost(x.o) * x.q, 0)) };
}
/* the same, with fans that suit the case and memory already chosen */
const suitAir = b => { const C = context(b); return planAir(b, { want: C.load > 550 ? 3 : 2, ok: o => (!C.case.white || o.tone === 'w') && (!C.ram.rgb || o.lit) }); };
const fanCount = (C, f) => fanBill(context({ ...C.b, fans: f.id, fx: null }))[0]?.n || 0;
/* Front fans of a tower. Their inner face sits where the maker's card limit is, on a steel bracket (deep = room behind it).
   Some makers quote the limit without front fans; then the fans sit against the front and take some of that room. */
function frontBank(C) {
  const k = C.case, l = C.lay.front; if (!l) return null;
  if (k.hang) { const x = l.rad ? hangRad(C)[0] - 3.85 : k.F - 4.9; return { n: l.n, size: l.size, th: 2.5, h: l.n * l.size, x, y: l.rad ? hangRad(C)[1] : 26.2, top: k.T - .8, bracket: false, on: l.rad || l.ids.some(Boolean), z: 10 }; }
  const n = l.n, size = l.size, th = Math.max(2.5, ...l.ids.map(i => (CAT.fans[i]?.th || 25) / 10)), h = n * size, far = k.F - .5 - th; const room = far - k.gx - .15, bracket = room > 0 && room < 12; let x = bracket ? k.gx + .15 : far, y = h > k.T - k.sh ? (k.y0 + k.T + .4) / 2 : (k.sh + k.T) / 2, top = k.T - .8;
  const end = C.cooler.k === 'aio' ? C.radX + C.radL / 2 + .15 : -99; if (end > x) { top = 39.2 - k.drop; if (top - h >= k.y0 + .3) y = Math.min(y, top - h / 2); else x = Math.max(x, Math.min(far, end)); } // stay clear of a radiator in the top
  return { n, size, th, h, x, y, top, bracket, on: l.ids.some(Boolean), z: Math.min(k.Z - .5 - size / 2, Math.max(size / 2 + .2, (k.Z + k.zb) / 2 + .2)) };
}
/* the X50 has no room for a radiator under the power supply, so it stands behind the front mesh */
const radGroup = C => C.case.hang ? 'front' : 'top', hangRad = C => [C.case.F - 2.4, 45.9 - C.radL / 2, radZ(C)], radZ = C => C.cooler.fan === 14 ? Math.min(11, C.case.Z - 7.9) : 10; // wide radiators sit toward the glass, clear of the board
const mm = cm => Math.round(cm * 10);
/* which picks a message depends on, so a half-chosen build is only told about parts it has */
const NEEDS = { mobo: ['mobo', 'case'], gpu: ['design', 'case'], radiator: ['cooler', 'case'], cooler: ['cooler', 'cpu'], psu: ['psu', 'cpu', 'gpu'], ram: ['ram'], ssd: ['mobo'], case: ['case', 'cooler'] };
/* Physical and electrical checks. over = [min corner, max corner] of the space that is not there. */
function checks(C) {
  const out = [], k = C.case, add = (lvl, part, text, over, need = NEEDS[part.split('-')[0]]) => out.push({ lvl, part, text, over, need }), lim = k.gx - C.gx0, end = C.gx0 + C.L, top = C.gz + C.H / 2, bot = 22.7 - C.T, deck = k.sh ?? k.y0 + .3;
  if (!k.forms.includes(C.mobo.f)) add('bad', 'mobo', `The ${C.mobo.f === 'ATX' ? 'ATX' : C.mobo.f === 'mATX' ? 'Micro-ATX' : 'Mini-ITX'} board is too big for this case.`, k.type === 'dual' ? null : [[-22.6, 38.5 - C.mobo.h, .3], [-22.6 + C.mobo.w, Math.max(k.sh || k.y0, 38.5 - C.mobo.h), 1.6]]);
  const bank = frontBank(C); if (C.L > lim) add('bad', 'gpu', `The graphics card is ${mm(C.L - lim)} mm too long. It is ${mm(C.L)} mm and this case fits ${mm(lim)} mm${bank?.bracket ? ', so it runs into the front ' + (bank.on ? 'fans' : 'fan bracket') : end < k.F - .4 ? '. It stops short of the front panel here, but the maker keeps that space clear' : ', so it goes through the front'}.`, [[k.gx, bot, 1.9], [end, 22.7, top]]);
  else if (bank?.on && end > bank.x + .05 && C.lay.front.ids.some((id, i) => { const y = bank.y + (i - (bank.n - 1) / 2) * (bank.size + .02); return id && bot < y + bank.size / 2 && 22.7 > y - bank.size / 2; })) add('bad', 'gpu', `This case takes a card this long only without its front fans. It runs ${Math.max(1, mm(end - bank.x))} mm into them.`, [[bank.x, bot, 1.9], [end, 22.7, top]]);
  if (top > k.Z - .3) add('bad', 'gpu', `The graphics card is ${Math.max(1, mm(top - k.Z + .3))} mm too tall and hits the side glass.`, [[C.gx0, bot, k.Z - .3], [end, 22.7, top + .02]]);
  else if (top > k.Z - 1.4) add('warn', 'gpu', `Only ${mm(k.Z - .3 - top)} mm between the card and the glass. The power plug will be tight.`);
  if (bot < k.gy) add('bad', 'gpu', `The graphics card is ${mm(k.gy - bot)} mm too thick for the space below the slot.`, [[C.gx0, bot, 1.9], [Math.min(end, k.gx), k.gy, top]]);
  else if (k.bf && bot < deck + 2.65 && C.lay.bottom?.ids.some(Boolean)) add('bad', 'gpu', `The graphics card hangs ${mm(deck + 2.65 - bot)} mm into the fans on the floor. Take those fans out to fit it.`, [[C.gx0, bot, 1.9], [Math.min(end, k.gx), deck + 2.65, top]]);
  if (C.cooler.k === 'aio') { const s = C.cooler.n * C.cooler.fan * 10; if (!k.rads.includes(s)) { const e = C.radX + C.radL / 2, lx = k.id === 'smallgen' ? k.gx + 2.7 : k.F - .5; add('bad', 'radiator', `This case has no room for a ${s} mm radiator. The largest it takes is ${Math.max(...k.rads)} mm.`, [[e > lx ? lx : C.radX - C.radL / 2, 39.4 - k.drop, 3.9], [e, 44.8 - k.drop, 16.1]]); } }
  else {
    let h = C.cooler.h; const raise = C.cooler.big && C.ram.h > 3.8 ? .8 : 0;
    if (h > k.cool) add('bad', 'cooler', `The cooler is ${mm(h)} mm tall and this case fits ${mm(k.cool)} mm. It pushes through the glass.`, [[-19.5, 23.5, Math.min(k.Z - .25, 1.6 + k.cool)], [-4.5, 37.5, 1.6 + h + .35]], ['cooler', 'case']);
    if (raise) add('warn', 'cooler', 'The front fan sits over the memory. With tall RGB sticks it has to be raised a little.', null, ['cooler', 'ram']);
  }
  if (C.cooler.w < C.cpu.ppt) add('warn', 'cooler', `The ${C.cpu.name} can draw ${C.cpu.ppt} W and this cooler suits about ${C.cooler.w} W. It will slow down under heavy load.`);
  if (!k.psu.includes(C.psu.f)) add('bad', 'psu', 'A full-size ATX power supply does not fit here. This case needs the smaller SFX type.', [[k.F - .3, 23, .3], [k.F + 2.4, 38, 16.4]], ['psu', 'case']);
  if (C.psu.w < C.load) add('bad', 'psu', `Not enough power. This build can draw about ${C.load} W and the supply gives ${C.psu.w} W.`);
  else if (C.psu.w < C.gpu.psu) add('warn', 'psu', `${C.psu.w} W is below the ${C.gpu.psu} W advised for this graphics card.`);
  if (C.plug === '12v' && !C.psu.hp) add('warn', 'psu', 'This power supply has no 12V-2x6 cable, so the card needs the adapter that comes with it.', null, ['psu', 'design']);
  if (C.cpu.oc && !C.mobo.oc) add('warn', 'mobo', `The ${C.mobo.logo} chipset cannot overclock this processor. It still works at normal speed.`, null, ['cpu', 'mobo']);
  if (C.ram.n === 4) add('warn', 'ram', 'Four sticks often cannot run at their full rated speed. Two larger sticks are safer.');
  C.m2.forEach((m, i) => { if (m.tb && m.gen > C.mobo.m2[i]) add('warn', 'ssd-' + (i + 1), `The drive in M.2 slot ${i + 1} is PCIe ${m.gen}.0 but the slot is ${C.mobo.m2[i]}.0, so it runs at ${C.mobo.m2[i] < m.gen - 1 ? 'a quarter' : 'half'} speed or less.`); });
  const air = airOf(C); if (!Object.values(C.lay).some(l => l.ids.some(Boolean))) add('warn', 'case', k.bare ? 'This case is sold without fans. Add some under Case fans.' : 'There are no case fans. Add at least one under Case fans.'); else if (!air.out) add('warn', 'case', 'Every fan blows air in. Set one group to exhaust so the warm air can leave.'); else if (!air.in) add('warn', 'case', 'Every fan blows air out. Add intake fans to bring in cool air.');
  if (!C.m2.some(m => m.tb) && !C.dr.length) add('bad', 'mobo', 'There is no storage, so there is nowhere to install an operating system.', null, ['m2a', 'd1']);
  return out;
}
PRESETS.Small = suitAir(PRESETS.Small).b;
/* ---------- picking from nothing: d holds only the slots chosen so far ---------- */
const most = (cat, f) => Object.values(CAT[cat]).reduce((a, x) => f(x) > f(a) ? x : a).id;
const EMPTY = { m2a: 'none', ...S2({}) }, FILL = { ...PRESETS['High end'], ...EMPTY, cooler: find('cooler', /Peerless Assassin/), mobo: most('mobo', m => Math.min(m.m2.length, m.m2y.length, 3) * 10 + m.sata), case: most('case', c => Math.min(c.b35, 2) + Math.min(c.b25, 2)) };
const MUST = ['cpu', 'cooler', 'mobo', 'ram', 'gpu', 'design', 'case', 'psu'], RELY = { mobo: ['cpu'], design: ['gpu'], cooler: ['cpu'], ram: ['mobo'], wg: ['design'] }, _bf = {};
/* is there any board that takes every part chosen so far? */
function boardFor(d) {
  const c = CAT.cpu[d.cpu], w = CAT.cooler[d.cooler], r = CAT.ram[d.ram], m2 = ['m2a', 'm2b', 'm2c'].reduce((a, k, i) => d[k] && d[k] !== 'none' ? i + 1 : a, 0), dr = ['d1', 'd2'].filter(k => d[k] && d[k] !== 'none').length;
  return _bf[[c && [c.sock, c.arch], w && [...w.fits].join(), r && [r.ddr, r.n, r.gb], m2, dr].join('|')] ??= Object.values(CAT.mobo).some(m => (!c || c.sock === m.sock && !boardGap(c, m)) && (!w || w.fits.has(m.sock)) && (!r || r.ddr === m.ddr && r.n <= m.dimm.length && r.n * r.gb <= m.max) && m2 <= Math.min(m.m2.length, m.m2y.length) && dr <= m.sata);
}
/* Why this part cannot join the parts already chosen, or '' */
function draftLock(slot, id, d) {
  if (slot === 'gpu') { d = { ...d }; delete d.design; } // a new chip always means picking its card again
  const t = { ...d, [slot]: id }, b = { ...FILL, ...t }, rel = s => (RELY[s] || []).every(x => t[x]), nm = s => SLOTS.find(x => x[0] === s)[1].replace('CPU c', 'c').replace(/^M\.2 slot/, 'M.2 drive').replace('Drive bay', 'SATA drive').replace(/^[A-Z](?!\.2|ATA)/, x => x.toLowerCase());
  if (rel(slot)) { const w = lockReason(slot, id, b); if (w) return w; }
  for (const [s] of SLOTS) if (s !== slot && t[s] && s !== 'fans' && t[s] !== 'stock' && rel(s)) { const w = lockReason(s, t[s], b); if (w) return `does not work with your ${nm(s)} (${w})`; }
  if (t.cooler && t.mobo && !t.cpu && !CAT.cooler[t.cooler].fits.has(CAT.mobo[t.mobo].sock)) return `the cooler has no mount for socket ${sockName(CAT.mobo[t.mobo].sock)}`;
  if (!t.mobo && slot !== 'gpu' && slot !== 'design' && slot !== 'case' && slot !== 'psu' && slot !== 'w24' && slot !== 'wg' && slot !== 'fans' && !boardFor(t)) return 'no motherboard here takes this together with your other parts';
  return '';
}
const draftChecks = d => checks(context({ ...FILL, ...d })).filter(x => x.need.every(k => d[k]));
const draftLeft = d => [...MUST.filter(k => !d[k]), ...(['m2a', 'm2b', 'm2c', 'd1', 'd2'].some(k => d[k]) ? [] : ['storage'])];
const draftBuild = d => ({ ...EMPTY, ...d });
if (typeof module !== 'undefined') module.exports = { draftLock, draftChecks, draftLeft, draftBuild, known, boardGap, airOf, planAir, suitAir, fanCount, fanBill, fanLayout, front12, frontBank, CAT, SLOTS, PRESETS, lockReason, settle, context, checks };
