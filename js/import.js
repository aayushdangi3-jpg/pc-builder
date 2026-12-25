/* Reads a pasted parts list and finds each part in the catalogue. No screen code in here, so it can be tested on its own.
   importList(text) gives { parts: { slot: id }, notes: { slot: { lvl, text } }, left: [text], url }.
   lvl: 'ok' the same part, 'near' a stand-in or not certain, 'miss' nothing suitable. */
if (typeof require !== 'undefined' && typeof CAT === 'undefined') Object.assign(globalThis, require('./catalog.js'));
const ILAB = [ // what lists call each kind of part. Longest names first
  ['skip', 'operating system|sound card|wired network adapter|wireless network adapter|network adapter|monitor|keyboard|mouse|headphones|headset|speakers|webcam|optical drive|external storage|external drive|thermal compound|thermal paste|case accessory|fan controller|ups|software|os|total|custom|wifi card'],
  ['cooler', 'cpu cooler|cpu fan|processor cooler|cooler|cooling|aio'], ['cpu', 'cpus?|processor'], ['mobo', 'motherboard|mainboard|mobo|mb'], ['ram', 'memory|ram'],
  ['disk', 'storage(?: ?\\d)?|ssd(?: ?\\d)?|hdd(?: ?\\d)?|hard drive|solid state drive|nvme|m\\.2|boot drive|drive(?: ?\\d)?'], ['design', 'video cards?|graphics cards?|gpus?|graphics'],
  ['fans', 'case fans?|fans?'], ['case', 'case|pc case|chassis|tower'], ['psu', 'power supply(?: unit)?|psu|power']];
const ILRE = ILAB.map(([k, r]) => [k, new RegExp(`^(?:${r})$`, 'i'), new RegExp(`^(?:${r})\\s*(?::|\\t|\\||,| - | – )\\s*(.*)$`, 'i')]);
const ISTORE = /^(amazon|newegg|best ?buy|b&h|walmart|micro ?center|adorama|ebay|msi|asus|corsair|nzxt|memory ?c|buy|remove|edit|add|base|promo|shipping|tax|price|where|component|selection|quantity|qty|from parametric.*|no prices available.*|choose .*|purchased|free|-+|—|–)$/i;
const HAS = {
  cpu: /\bryzen\b|\bcore (ultra|i\d)|\bi[3579][- ]?\d{4,5}[a-z]*\b|\bfx-?\d{4}|\bathlon\b|\bxeon\b|\bthreadripper\b|\bpentium\b|\bceleron\b/i, gpu: /geforce|radeon|\b[rg]tx ?\d{3,4}|\brx ?(\d{3,4}|vega)|\barc [ab]\d{3}|\bgt ?\d{3,4}\b|quadro|video card|graphics card/i,
  ram: /\bddr\d|\bmemory\b|\bram\b/i, disk: /\bssd\b|\bnvme\b|solid state|hard drive|\bhdd\b|\bm\.2\b|\b\d+(\.\d+)? ?tb\b|\brpm\b/i, psu: /\b(rm|hx|sf|cx|ax)\d{3,4}[a-z]*\b|\b\d{3,4} ?w(att)?s?\b|power supply|\bpsu\b|80 ?\+|80 ?plus/i,
  cooler: /cpu cooler|\baio\b|liquid cooler|\bradiator\b|air cooler/i, fans: /case fan|\bmm fans?\b|\bfans?\b|\b(arctic|noctua) (p1[24]|nf-)/i, case: /\bcase\b|\b(mid|full|mini) ?tower\b|\bchassis\b/i };
const CHIPSET = new RegExp(`\\b(${[...new Set(Object.values(CAT.mobo).map(m => m.chipset))].sort((a, b) => b.length - a.length).join('|')})(?=[A-Z]{0,3}\\b|-)`, 'i');

function kindOf(s) { // for a line without a label
  if (HAS.cooler.test(s)) return 'cooler'; if (HAS.gpu.test(s)) return 'design'; if (CHIPSET.test(s) && !HAS.disk.test(s.replace(/\bm\.2\b/i, ''))) return 'mobo'; if (HAS.ram.test(s)) return 'ram'; if (HAS.cpu.test(s)) return 'cpu';
  if (HAS.disk.test(s)) return 'disk'; if (HAS.case.test(s)) return 'case'; if (HAS.psu.test(s)) return 'psu'; if (HAS.fans.test(s)) return 'fans'; return '';
}
/* Take links, prices and formatting off a line */
const plain = s => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g, '$1').replace(/\[\/?(?:b|i|u|url|size|color|list|\*)(?:=[^\]]*)?\]/gi, '').replace(/<\/(?:td|th)>/gi, '\t').replace(/<[^>]+>/g, '').replace(/https?:\/\/\S+/gi, '').replace(/&amp;/g, '&').replace(/&nbsp;| /g, ' ').replace(/&quot;/g, '"')
  .replace(/\\([^\w\s])/g, '$1').replace(/\*|[_`~]{2,}|^\s*[-•#>]+\s+/g, '').replace(/\(\s*\)/g, '').replace(/^\s*\d+[.)]\s+/, '')
  .replace(/\(?\s*(?:-|–)?\s*(?:[$€£₹]|US\$|CA?\$|AU?\$)\s?\d[\d.,]*(?:\s*(?:@|at|from)\s*[^)\t|]*)?\)?/gi, '\t').replace(/\(?\d[\d.,]*\s?€(?:\s*@[^)\t|]*)?\)?/g, '\t').replace(/\((?:purchased|already own(?:ed)?|have)[^)]*\)|\(\s*@[^)]*\)/gi, '');
function splitList(text) {
  const html = /<(br|p|li|tr|div|td)\b/i.test(text), url = (/https?:\/\/(?:[a-z]{2}\.)?pcpartpicker\.com\/(?:list|b|user)\/[^\s)\]"<>]+/i.exec(text) || [])[0] || '';
  let src = text.slice(0, 60000); if (html) src = src.replace(/[\r\n]+/g, ' ').replace(/<br\s*\/?>|<\/?(?:p|li|tr|div|h\d)\b[^>]*>/gi, '\n'); let lines = src.split(/\r?\n/);
  const solid = lines.filter(l => l.trim()); if (solid.length === 1 && !ILRE.some(q => q[2].test(plain(solid[0]).trim())) || solid.length === 1 && solid[0].split(/[,;+]\s/).length > 3) lines = solid[0].split(/\s*(?:[,;]\s+|\s\+\s|\s\/\s)\s*/);
  const out = []; let lab = '';
  for (const raw of lines) {
    const csv = /^"?[\w .]+"?,"/.test(raw.trim()) ? raw.replace(/","/g, '\t').replace(/^"|"$/g, '').replace(/^([^,"]+),"/, '$1\t') : raw;
    let s = plain(csv).replace(/^[\s|]+|[\s|]+$/g, ''); if (/^[-:|\s=]*$/.test(s)) continue; let kind = '';
    const cell = s.split(/\s*[\t|]\s*/).filter(Boolean), only = ILRE.find(q => q[1].test(cell[0].replace(/:$/, '').trim()));
    if (only) { if (cell.length < 2) { lab = only[0]; continue; } kind = lab = only[0]; s = cell[1]; }
    else { const m = ILRE.map(q => [q[0], q[2].exec(cell[0])]).find(q => q[1]); if (m) { kind = lab = m[0]; s = m[1][1]; } else s = cell[0]; }
    s = s.trim(); if (!s) continue; if (/^(pc ?part ?picker|total|type|price breakdown|generated by|prices? (include|may)|permalink|merchant|estimated wattage|compatibility)\b/i.test(s) || ISTORE.test(s) || !/[a-z]/i.test(s) && !/^\d{4,5}$/.test(s)) continue;
    if (kind === 'skip' || !kind && lab === 'skip' && !kindOf(s)) { continue; }
    let q = 1; s = s.replace(/^(\d{1,2})\s*[x×]\s+(?!\d)/i, (_, n) => (q = +n, '')).replace(/\s*[(\[]?\b[x×]\s?(\d{1,2})[)\]]?$/i, (_, n) => (q = +n, ''));
    const g = kindOf(s); if (!kind) { kind = g || (lab && lab !== 'skip' && !out.some(o => o.lab === lab) ? lab : ''); if (kind === 'disk' || lab === kind) lab = kind; }
    out.push({ kind, lab: kind, text: s.replace(/\s+/g, ' ').slice(0, 200), q: Math.min(q, 12) });
  }
  return { items: out, url };
}

/* ---- comparing names ---- */
const BRANDS = [['western digital', 'wd'], ['g.skill', 'gskill'], ['gskill', 'gskill'], ['be quiet!?', 'bequiet'], ['cooler master', 'coolermaster'], ['lian[- ]li', 'lianli'], ['fractal(?: design)?', 'fractal'], ['super flower', 'superflower'], ['silicon power', 'siliconpower'], ['sk ?hynix', 'skhynix'], ['team ?group', 'teamgroup'], ['wi-?fi', 'wifi'], ['a-rgb', 'argb'], ['t-force', 'tforce'], ['t-create', 'tcreate'], ['founders?(?: edition)?', 'founders'], ['tuf[- ]gaming', 'tuf'], ['id-cooling', 'idcooling'], ['hyper ?x', 'hyperx'], ['o11d\\b', 'o11 dynamic'], ['wd[_ ]black', 'wd black'], ['d\\.f\\.', 'df'], ['mechanical', '']].map(([a, b]) => [new RegExp((/^\w/.test(a) ? '\\b' : '') + a, 'gi'), ' ' + b + ' ']);
const toks = s => { s = ' ' + s; for (const [a, b] of BRANDS) s = s.replace(a, b); return [...new Set(s.toLowerCase().replace(/[’']/g, '').replace(/\bwifi *(\d)e?\b/g, 'wifi').replace(/(\w)\+(?=\W|$)/g, '$1 plus').split(/[^a-z0-9]+/).filter(Boolean))]; };
const TRIM = { // words that say what kind of part it is, or repeat a size that is checked by itself
  cooler: /\b[\d.]+ cfm\b|\b(cpu|liquid|water|air|cooler|cooling|cooled|aio|mm|fan|heatsink|processor)\b(?! master)/gi, case: /\b((micro|mini|e|m)[- ]?)?(atx|itx)\b|\b(mid|full|mini) ?tower\b|\b(tower|desktop|case|computer|gaming case|tempered glass|tg|with|side panel|chassis|pc)\b/gi,
  mobo: /\b((micro|mini|e|m)[- ]?)(atx|itx)\b|\batx\b|\b(motherboard|mainboard|socket|am[45]\+?|am3\+?\/?|lga ?\d{4}|ddr[345]|rev\.?|amd|intel)\b|\(rev[^)]*\)?/gi,
  psu: /\b\d{3,4} ?w(att)?s?\b|\b80 ?(\+|plus)|\b(gold|bronze|platinum|titanium|silver|white)?[- ]?certified\b|\b(gold|bronze|titanium|fully|full|semi|non|modular|atx( ?3\.\d)?|sfx|power supply|psu|unit)\b/gi,
  disk: /\b\d+(\.\d+)? ?[tg]b\b|\bm\.2(-\d+)?|\bpcie?( ?gen)? ?[345](\.0)?( ?x ?4)?|\b(nvme|sata|iii|ssd|hdd|solid state drive|internal|hard drive|gen ?[345]|x4|2280|[\d.]+ ?rpm|3\.5"?|2\.5"?|with|w|heatsink)\b|[23]\.5"/gi,
  ram: /\b\d+ ?gb\b|\(?\d ?[x×] ?\d+ ?(gb)?\)?|\bddr\d([- ]?\d{3,5})?|\bcl ?\d+\b|\b(memory|ram|kit|desktop|mhz|mt\/s|xmp|expo|dimm|udimm|\d{4})\b/gi,
  fans: /\b[\d.]+ cfm\b|\b(\d+[- ]?packs?|pack|packs|single|triple|fans?|case|mm|controller|with|pack of \d)\b|\b120 ?mm\b|\(\)/gi,
  design: /\b\d+ ?gb?\b|\b(geforce|radeon|video card|graphics card|gpu|nvidia|amd|intel|arc|gddr\dx?|pcie?|[45]\.0|edition|graphics)\b/gi };
const SOFT = new Set(['gaming', 'argb', 'rgb', 'wifi', 'the', 'black', 'series', 'standard', 'pwm', 'and', 'oc', '120', 'mag', 'mpg', 'meg', 'edition']), TONEW = { white: 'w', snow: 'w', silver: 's', pink: 'p', red: 'r', blue: 'u', green: 'g', purple: 'v', gold: 'd' };
const _iv = {}; // per category: each part's words, and how telling each word is
function vocab(cat) {
  if (_iv[cat]) return _iv[cat]; const kind = cat === 'm2' || cat === 'drive' ? 'disk' : cat, l = Object.values(CAT[cat]).filter(o => o.id !== 'none' && o.id !== 'stock' && (cat !== 'cpu')), n = {}, rows = l.map(o => { const b = toks(o.brand)[0] || '', t = toks((kind === 'ram' ? o.series.replace(/\bCT\d\S+|\bF\d-\S+/g, '') : `${o.line}`).replace(TRIM[kind], ' ')).filter(x => x !== b); for (const x of new Set(t)) n[x] = (n[x] || 0) + 1; return { o, b, t }; });
  return _iv[cat] = { rows, w: x => Math.log(1 + l.length / (n[x] || .5)) * (SOFT.has(x) ? .3 : 1), has: x => x in n, brands: new Set(rows.map(r => r.b)) };
}
/* must: hard limits. like: extra points for sizes that agree. Returns best part and how sure we are */
function match(cat, text, { must = () => true, like = () => 0, same = () => true, drop = null, brandOnly = false } = {}) {
  const kind = cat === 'm2' || cat === 'drive' ? 'disk' : cat, V = vocab(cat), all = toks(text), brand = all.find(x => V.brands.has(x) && x), tone = Object.entries(TONEW).find(([k]) => all.includes(k) && !(kind === 'disk' || kind === 'psu' && k !== 'white' && k !== 'snow' || kind === 'ram' && k !== 'white'))?.[1] || '';
  let src = text; for (const [a, b] of BRANDS) src = src.replace(a, b); src = src.replace(TRIM[kind], ' '); if (drop) src = src.replace(drop, ' '); const q = toks(src).filter(x => x !== brand && !(TONEW[x] && tone && kind !== 'psu'));
  let best = null; for (const r of V.rows) {
    if (!must(r.o)) continue; let s = brand ? r.b === brand ? 6 : brandOnly ? -99 : -3 : 0; const hit = q.filter(x => r.t.includes(x)), over = r.t.filter(x => !q.includes(x) && !all.includes(x) && !TONEW[x]);
    for (const x of hit) s += V.w(x); for (const x of over) s -= V.w(x) * .35; s += like(r.o) + ((r.o.tone || '') === tone ? 1.2 : 0) + (known(cat, r.o) ? .15 : 0);
    if (r.o.mpn && r.o.mpn.length > 7 && /\d/.test(r.o.mpn) && !/\s/.test(r.o.mpn) && !toks(r.o.mpn).every(x => r.t.includes(x)) && text.toLowerCase().includes(r.o.mpn.toLowerCase())) s += 30;
    if (!best || s > best.s) best = { s, o: r.o, hit, over, b: r.b, mpn: s > 25 };
  }
  if (!best || best.s < -50) return null; const miss = q.filter(x => !best.hit.includes(x) && !SOFT.has(x) && !/^20\d\d$/.test(x)), yr = q.find(x => /^20[12]\d$/.test(x)), yo = best.o.line && /\((20\d\d)\)/.exec(best.o.line)?.[1], over = best.over.filter(x => x.length > 1 && !SOFT.has(x) && !/^20\d\d$/.test(x));
  const sure = best.mpn || !!(best.hit.length || !q.length && !best.over.length) && (!brand ? best.hit.some(x => !SOFT.has(x)) && !(all[0] && !V.has(all[0]) && !q.every(x => best.hit.includes(x))) : best.b === brand) && !miss.length && !over.length && !(yr && yo && yr !== yo) && (!tone || (best.o.tone || '') === tone || kind === 'design') && same(best.o);
  const any = !brand && !q.some(x => !SOFT.has(x)); if (any) { const rk = o => known(cat, o)?.rank ?? 1e6, top = V.rows.filter(r => must(r.o)).reduce((a, r) => { const p = like(r.o) - like(a.o); return p > .01 || p > -.01 && rk(r.o) < rk(a.o) ? r : a; }); best.o = top.o; }
  return { any, o: best.o, sure: sure && !any, sameBrand: !brand || best.b === brand, hits: best.hit.filter(x => !SOFT.has(x)).length, brand };
}

/* ---- one reader per kind of part ---- */
function readCpu(s) {
  const t = toks(s.replace(/\b(\d{4})\s?(x3d2?|xt|x|g|f)\b/gi, '$1$2').replace(/(\d{3,5}k?f?) ?plus\b/i, '$1 plus').replace(/\b[\d.]+ ?ghz\b|\b\d+-core\b/gi, ' ')), ult = t.includes('ultra'); let best = null; const mk = /ryzen|\bamd\b|\bfx\b/i.test(s) ? 'AMD' : /intel|\bcore\b|\bi[3579]\b/i.test(s) ? 'Intel' : '';
  const key = o => toks(o.name).filter(x => !/^(core|ryzen|ultra|fx|i?\d)$/.test(x));
  for (const o of Object.values(CAT.cpu)) { if (mk && o.brand !== mk) continue; const k = key(o); if (/Ultra/.test(o.name) && !ult && /^\d+$/.test(k[0]) || !/Ultra/.test(o.name) && ult) continue; if (k.every(x => t.includes(x)) && t.includes('plus') === k.includes('plus') && (!best || k.length > best.n)) best = { o, n: k.length }; }
  if (best) return { o: best.o, sure: true }; const num = t.map(x => /^(\d{3,5})[a-z]+\d?[a-z]?$|^(\d{4,5})$/.exec(x)).find(Boolean); if (!num) return null; const n = num[1] || num[2];
  const o = Object.values(CAT.cpu).filter(c => (!mk || c.brand === mk) && /Ultra/.test(c.name) === ult && new RegExp(`\\b${n}`).test(c.name)).sort((a, b) => a.name.length - b.name.length)[0]; return o ? { o, sure: false } : null;
}
const chipKey = s => { const m = [...s.toLowerCase().replace(/[™®]/g, '').matchAll(/\b(rtx|gtx|rx|arc|geforce|radeon|gt|vega)?[ -]?([ab]\d{3}|\d{3,4}|56|64)[ -]?(ti super|tisuper|ti|super|xtx|xt|gre|d(?=\b))?(?![\d.]* ?(gb|mhz|w)\b)\b/g)].filter(x => x[1] || !/^(56|64)$/.test(x[2])); return m.map(x => ({ k: (x[2] + (x[3] || '')).replace(/\s/g, ''), named: !!x[1], fam: x[1] })); };
const CHIPS = Object.values(CAT.gpu).map(o => ({ o, k: chipKey(o.name.replace(/ \d+ GB$/, ''))[0]?.k, gb: o.vram }));
function readGpu(s) {
  const c = chipKey(s).sort((a, b) => b.named - a.named).map(x => CHIPS.filter(g => g.k === x.k)).find(l => l.length); if (!c) return null; const gb = +(/\b(\d{1,2}) ?gb?\b/i.exec(s.replace(/\b\d{3,4}\b/g, ' ')) || [])[1], g = c.find(x => x.gb === gb) || c[0], vramOff = !!gb && g.gb !== gb;
  const body = s.replace(/\b(rtx|gtx|rx|arc|gt)?[ -]?([ab]\d{3}|\d{3,4}|vega[ -]?\d\d)[ -]?(ti super|ti|super|xtx|xt|gre)?\b/gi, (m, a, b) => a || g.k.startsWith(b.toLowerCase()) ? ' ' : m), nv = /founders|\bfe\b/i.test(s), left = toks(body.replace(TRIM.design, ' '));
  const V = Object.values(CAT.design).filter(d => d.gpu === g.o.id); if (!left.length && !nv) return { chip: g.o, vramOff };
  if (nv) { const d = V.find(d => /founders/i.test(d.name)) || V.find(d => d.fe); return d ? { chip: g.o, o: d, sure: !vramOff } : { chip: g.o, vramOff }; }
  const m = match('design', body, { must: d => d.gpu === g.o.id, brandOnly: true }), bare = m && left.length === 1 && left[0] === m.brand; if (!m || bare && V.filter(d => d.brand === m.o.brand).length > 1) return { chip: g.o, o: m?.o, sure: false, bare, vramOff };
  return { chip: g.o, o: m.o, sure: m.sure && !vramOff && !!m.brand, vramOff };
}
const sizeGB = s => { const m = /(\d+(?:\.\d+)?) ?(tb|gb)\b/i.exec(s); return m ? +m[1] * (/t/i.test(m[2]) ? 1000 : 1) : 0; };
function readDisk(s) {
  const sata = /\bsata\b|2\.5|3\.5|\brpm\b|hard drive|\bhdd\b/i.test(s), m2 = /\bnvme\b|\bm\.2\b|pcie|gen ?[345]\b/i.test(s), hdd = /3\.5|\brpm\b|hard drive|\bhdd\b/i.test(s), gb = sizeGB(s), near = o => !gb || Math.abs(Math.log2(o.tb * 1000 / gb)) < .07, gen = +(/(?:pcie|gen) ?([345])/i.exec(s) || [])[1];
  const go = cat => { const r = match(cat, s, { must: o => near(o) && (cat === 'm2' || !hdd || o.k === 'hdd') && (cat === 'm2' || !/solid state|\bssd\b/i.test(s) || o.k === 'ssd'), like: o => (gen && o.gen === gen ? 3 : 0) + (gb === Math.round(o.tb * 1000) ? .5 : 0) + (/heatsink/i.test(s) === /heatsink/i.test(o.name) ? .5 : 0), same: () => !!gb && !(sata && m2) }); return r && { ...r, cat }; };
  const l = (hdd ? ['drive'] : m2 ? ['m2'] : sata ? ['drive'] : ['m2', 'drive']).map(go).filter(Boolean); return l.sort((a, b) => b.sure - a.sure || b.hits - a.hits)[0] || null;
}
function readRam(s) {
  const k = /(\d) ?[x×] ?(\d+) ?(?:gb)?/i.exec(s), k2 = /(\d+) ?gb? ?[x×] ?(\d)\b/i.exec(s), n = k ? +k[1] : k2 ? +k2[2] : 0, each = k ? +k[2] : k2 ? +k2[1] : 0, tot = n * each || sizeGB(s.replace(/\(.*?\)/g, '')), sp0 = +(/ddr\d[- ]?(\d{4})/i.exec(s) || /\b(\d{4}) ?(?:mhz|mt)/i.exec(s) || /\b([2-9]\d00|1600|2133|2666|3333|1333|1866)\b/.exec(s) || [])[1] || 0, ddr = +(/ddr(\d)/i.exec(s) || [])[1] || (sp0 ? sp0 >= 4800 ? 5 : sp0 > 2000 ? 4 : 3 : 0), cl = +(/\bcl? ?(\d{2})\b/i.exec(s) || [])[1] || 0;
  if (!tot && !ddr) return null; const lit = /rgb/i.test(s), f = m => match('ram', s, { must: o => (!ddr || o.ddr === ddr) && (!tot || o.n * o.gb === tot) && (!m || !n || o.n === n), like: o => (!n && o.n === 2 ? 1.5 : 0) + (sp0 ? o.sp === sp0 ? 3 : -Math.min(3, Math.abs(o.sp - sp0) / 400) : 0) + (cl && o.cl === cl ? 1 : 0) + (lit === !!o.rgb ? 1 : -1), same: o => (!n || o.n === n) && (!sp0 || o.sp === sp0) && (!cl || o.cl === cl) && lit === !!o.rgb && !!tot });
  return f(1) || f(0);
}
function readMobo(s, ddr) {
  const c = CHIPSET.exec(s)?.[1].toUpperCase(); if (!c) return null; const tag = new RegExp(`\\b${c}(M|I)\\b`, 'i').exec(s)?.[1]?.toUpperCase(), d = +(/ddr(\d)|\bd([45])\b/i.exec(s)?.slice(1).find(Boolean) || 0), form = /mini[- ]?itx/i.test(s) || tag === 'I' || new RegExp(`${c}-I\\b`, 'i').test(s) ? 'ITX' : /micro[- ]?atx|\bmatx\b|m-atx/i.test(s) || tag === 'M' ? 'mATX' : /\batx\b/i.test(s) ? 'ATX' : '', wifi = /wi-?fi|\bax\b|\bac\b/i.test(s);
  const r = match('mobo', s, { must: o => (o.chipset === c || new RegExp(`\\b${c}`, 'i').test(o.name)) && (!d || o.ddr === d), brandOnly: true, like: o => (form ? o.f === form ? 3 : -4 : 0) + (!d && ddr ? o.ddr === ddr ? 2.5 : -2.5 : 0) + (wifi === !!o.wifi ? .8 : 0) - (!d && !ddr && /ddr4|\bd4\b/i.test(o.name) ? 1 : 0), same: o => (!form || o.f === form) && wifi === /wi-?fi|\bax\b|\bac\b/i.test(o.name) && (([a, b]) => !a || !b || a === b)([s, o.name].map(x => /wi-?fi ?([67]e?)/i.exec(x)?.[1].toLowerCase())) });
  if (r) return r; const z = match('mobo', s, { must: o => (o.chipset === c || new RegExp(`\\b${c}`, 'i').test(o.name)) && (!d || o.ddr === d) && (!form || o.f === form), like: o => !d && ddr ? o.ddr === ddr ? 2.5 : -2.5 : 0 }); return z && { ...z, sure: false, swap: 1 };
}
function readCooler(s) {
  const t = s.replace(/[\d.]+ ?cfm/gi, ''), rad = +(/\b(120|140|240|280|360|420)\b/.exec(t) || [])[1] || ({ 100: 240, 115: 280, 150: 360, 170: 420 })[/\bH(\d{3})/i.exec(t)?.[1]] || 0, wet = /liquid|\baio\b|water|kraken|galahad|nautilus|titan|coreliquid|\bh1\d\di|ryujin|ryuo|silent loop|hydroshift/i.test(t) || rad >= 240;
  const own = match('cooler', s, { must: o => !wet || o.k === 'aio', brandOnly: true, like: o => wet && rad ? o.n * o.fan * 10 === rad ? 4 : -6 : 0, same: o => !wet || !rad || o.n * o.fan * 10 === rad }); if (own && own.hits && own.sameBrand && (own.sure || !wet || !rad || own.o.n * own.o.fan * 10 === rad)) return own;
  const lit = /rgb/i.test(s), white = /white/i.test(s), l = Object.values(CAT.cooler).filter(o => wet ? o.k === 'aio' && (!rad || o.n * o.fan * 10 === rad) : o.k !== 'aio' && !/L9|X47/.test(o.name)), o = l.sort((a, b) => { const f = x => (!!x.rgb === lit) * 1 + ((x.tone === 'w') === white) * 2 - (x.lcd ? .5 : 0) + /Peerless|Phantom/.test(x.name) * .3; return f(b) - f(a); })[0]; return o ? { o, any: !toks(t.replace(TRIM.cooler, ' ')).some(x => !SOFT.has(x) && !/^\d+(mm)?$/.test(x)), sure: false, swap: 1 } : null;
}
function readPsu(s) {
  const w = +(/\b(\d{3,4}) ?w(?:att)?s?\b/i.exec(s) || /(?<!\d)([5-9]\d0|1[0-6][05]0)(?!\d)/.exec(s) || [])[1] || 0, small = /\bsfx\b|\bsf\d{3,4}\b/i.test(s); if (!w) return null; const r = match('psu', s, { must: o => o.w === w, like: o => (o.f === 'SFX') === small ? 2 : -4, same: o => (o.f === 'SFX') === small });
  if (r) { if (!r.sure && !(r.hits && r.sameBrand)) { r.swap = 1; if (!r.sameBrand || !r.hits) r.o = Object.values(CAT.psu).filter(o => o.w === w && (o.f === 'SFX') === small && o.mod === 2).sort((a, b) => !!a.tone - !!b.tone)[0] || r.o; } return r; }
  const o = Object.values(CAT.psu).filter(o => o.w >= w && (o.f === 'SFX') === small).sort((a, b) => a.w - b.w)[0]; return o ? { o, sure: false, swap: 1 } : null;
}
function readNamed(cat, s) { const r = match(cat, s, { brandOnly: true, same: o => cat !== 'fans' || !/\b140 ?mm\b|\b92 ?mm\b/i.test(s) }); if (!r || !r.hits) return null; const V = vocab(cat), row = V.rows.find(x => x.o === r.o), q = toks(s), tot = row.t.filter(x => !SOFT.has(x)).reduce((t, x) => t + V.w(x), 0), got = row.t.filter(x => !SOFT.has(x) && q.includes(x)).reduce((t, x) => t + V.w(x), 0); return r.sure || got > tot * .6 && r.sameBrand && (r.brand || got > 4) ? r : null; }

/* ---- the whole list ---- */
function importList(text) {
  const { items, url } = splitList(text), parts = {}, notes = {}, left = [], ddr = items.filter(i => i.kind === 'ram').map(i => /ddr(\d)/i.exec(i.text)?.[1]).find(Boolean), by = k => items.filter(i => i.kind === k), extra = [];
  for (const i of items) if (!i.kind) for (const c of ['case', 'cooler', 'fans']) { const r = readNamed(c, i.text); if (r && r.sure || r && r.brand) { i.kind = c; break; } }
  for (const i of items) if (!i.kind) { const p = readCpu(i.text), m = !p && readGpu(i.text), d = !p && !m && sizeGB(i.text) >= 120 && readDisk(i.text); i.kind = p ? 'cpu' : m ? 'design' : d?.sure ? 'disk' : ''; }
  const lock = (k, id) => draftLock(k, id, parts), put = (k, r, t, o = {}) => {
    const why = lock(k, r.o.id);
    if (why) { notes[k] = { lvl: 'miss', text: `${r.o.name} left out: ${why}.` }; return false; }
    parts[k] = r.o.id; notes[k] = r.sure ? { lvl: 'ok', text: o.add || '' } : { lvl: 'near', text: r.any ? `Your list says ${t}, with no exact model. This is a common one that suits.` : r.swap ? `Your list has ${t}. We do not have it, so this is a stand-in${o.of || ''}.` : `Your list has ${t}. This is the closest match.` }; return true; }, gone = (k, t, w = 'We do not have it. Pick one here.') => { if (!parts[k]) notes[k] = { lvl: 'miss', text: `Your list has ${t}. ${w}` }; };
  const one = (kind, k, read, o) => { const [i, ...more] = by(kind); if (!i) return; const r = read(i.text); if (r) put(k, r, i.text, o); else gone(k, i.text); extra.push(...more.map(m => m.text)); };
  one('cpu', 'cpu', readCpu); one('mobo', 'mobo', s => readMobo(s, +ddr)); one('ram', 'ram', readRam); one('cooler', 'cooler', readCooler, { of: ' of the same type' });
  { const [i, ...more] = by('design'); if (i) { const r = readGpu(i.text); if (!r) { gone('gpu', i.text, 'We do not have that chip. Pick one here.'); } else { parts.gpu = r.chip.id; notes.gpu = r.vramOff ? { lvl: 'near', text: `Your list has ${i.text}. We only have the ${r.chip.vram} GB one.` } : { lvl: 'ok', text: '' }; if (r.o && !r.bare) put('design', r, i.text); else gone('design', i.text, r.bare || !r.o && /^(\W*(nvidia|amd|geforce|radeon|rtx|gtx|rx|arc|intel|ti|super|xtx?|gre|\d+ ?gb|[ab]?\d+))+\W*$/i.test(i.text) ? 'It does not say which card, so pick one here.' : 'We do not have that card. Pick one here.'); } extra.push(...more.map(m => m.text)); if (i.q > 1) extra.push(`a second ${i.text}`); } }
  one('case', 'case', s => readNamed('case', s)); { const o = CAT.case[parts.case], t = by('case')[0]?.text; if (o?.tone && notes.case.lvl === 'ok' && !Object.keys(TONEW).some(w => t.toLowerCase().includes(w))) notes.case.text = `Your list gives no colour. This one is ${o.toneName.toLowerCase()}.`; }
  for (const i of by('disk')) { const r = readDisk(i.text); for (let q = 0; q < i.q; q++) { const l = r ? r.cat === 'm2' ? ['m2a', 'm2b', 'm2c'] : ['d1', 'd2'] : [], k = l.find(k => !parts[k]); if (!r) { left.push(i.text); break; } if (!k) { extra.push(i.text); break; } if (!put(k, { ...r, swap: !(r.sameBrand && r.hits) }, i.text, { of: ' of the same size' })) { extra.push(`${r.o.name} (${lock(k, r.o.id)})`); delete notes[k]; break; } } }
  one('psu', 'psu', readPsu, { of: ' with enough power' });
  { const [i, ...more] = by('fans'); if (i) { const r = readNamed('fans', i.text); if (r) put('fans', r, i.text, { add: 'Fills the open fan spots. You can move or remove fans after the build is finished.' }); else gone('fans', i.text); extra.push(...more.map(m => m.text)); } }
  left.push(...items.filter(i => !i.kind).map(i => i.text)); const n = Object.keys(parts).filter(k => k !== 'gpu').length; return { parts, notes, left, extra, url, n, seen: items.length };
}
if (typeof module !== 'undefined') module.exports = { importList, splitList };