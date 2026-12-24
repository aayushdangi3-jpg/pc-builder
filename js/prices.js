/* Prices. Every part has a known US price from pricelist.js, with its source and date. When the page opens on claude.ai,
   Claude searches shops for the parts in the build and newer results replace those. Opened as a plain file, the list and the shop links still work. */
const REGIONS = {
  US: ['United States', 'USD', 'https://pcpartpicker.com/search/?q=', 'https://www.amazon.com/s?k=', 'Newegg', 'https://www.newegg.com/p/pl?d='],
  UK: ['United Kingdom', 'GBP', 'https://uk.pcpartpicker.com/search/?q=', 'https://www.amazon.co.uk/s?k=', 'Scan', 'https://www.scan.co.uk/search?q='],
  EU: ['Germany', 'EUR', 'https://de.pcpartpicker.com/search/?q=', 'https://www.amazon.de/s?k=', 'Geizhals', 'https://geizhals.de/?fs='],
  CA: ['Canada', 'CAD', 'https://ca.pcpartpicker.com/search/?q=', 'https://www.amazon.ca/s?k=', 'Newegg', 'https://www.newegg.ca/p/pl?d='],
  IN: ['India', 'INR', 'https://in.pcpartpicker.com/search/?q=', 'https://www.amazon.in/s?k=', 'MD Computers', 'https://mdcomputers.in/?route=product/search&search='],
  AU: ['Australia', 'AUD', 'https://au.pcpartpicker.com/search/?q=', 'https://www.amazon.com.au/s?k=', 'PC Case Gear', 'https://www.pccasegear.com/search?query=']
};
const PRICE = { region: 'US', data: {}, sample: null, ready: false, busy: false, failed: {}, auto: true };
try { const s = JSON.parse(localStorage.getItem('pcprices')); if (s && REGIONS[s.region]) { PRICE.region = s.region; PRICE.data = s.data || {}; PRICE.auto = s.auto !== false; } } catch { }
const savePrices = () => { try { localStorage.setItem('pcprices', JSON.stringify({ region: PRICE.region, data: PRICE.data, auto: PRICE.auto })); } catch { } };
/* The newest price we have: a live one for this region, or the US list price. cur says which currency it is in. */
const usPrice = {}, usOf = (cat, o) => { const k = cat + o.id; if (!(k in usPrice)) { const p = cat === 'gpu' ? Object.values(CAT.design).filter(d => d.gpu === o.id).map(d => known('design', d)).reduce((a, x) => !a || x.p < a.p ? x : a, null) : known(cat, o); usPrice[k] = p && { ...p, cur: 'US' }; } return usPrice[k]; };
function priceOf(cat, o) { if (!o || o.id === 'none') return null; const l = PRICE.data[PRICE.region]?.[o.id], u = usOf(cat, o); return l && (PRICE.region !== 'US' || !u || l.t > u.t) ? { ...l, cur: PRICE.region, live: true } : u; }
const oldPart = x => !!(usOf(x.cat, x.o)?.used && (x.cat === 'design' ? CAT.gpu[x.o.gpu].old : x.o.old));
const dayOf = t => new Date(t).toLocaleDateString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const whence = p => p.live ? `${p.used ? 'Used, ' : ''}${p.store || 'Shop'}, checked ${ago(p.t)}` : p.used ? `Typical used price, ${p.store}, ${dayOf(p.t)}` : `${p.store}, ${dayOf(p.t)}`;
const money = (v, r = PRICE.region) => new Intl.NumberFormat('en', { style: 'currency', currency: REGIONS[r][1], maximumFractionDigits: v >= 100 ? 0 : 2 }).format(v);
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 2 ? 'just now' : m < 90 ? m + ' min ago' : m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
/* full name a shop would use */
function shopName(cat, o) {
  if (cat === 'cpu') return (o.brand === 'AMD' ? 'AMD ' : 'Intel ') + o.name + ' processor'; if (cat === 'design') return `${o.brand === 'NVIDIA' ? 'NVIDIA' : o.name} ${CAT.gpu[o.gpu].name}${o.fe ? ' Founders Edition' : ''}`;
  if (cat === 'cable' || cat === 'gcable') return o.name + (o.k === 'led' ? ' cable' : ' cable extension'); if (cat === 'fans') return `${o.name} 120 mm fan${o.pack > 1 ? `, ${o.pack} pack` : ', single'}, ${TONE[o.tone].toLowerCase()}`; if (cat === 'm2') return o.name + ' NVMe SSD'; if (cat === 'drive') return o.name + (o.k === 'hdd' ? ' hard drive' : ' SATA SSD'); if (cat === 'psu') return o.name + ' power supply'; if (cat === 'case') return `${o.brand} ${o.line} case ${TONE[o.tone]}`; return o.name;
}
/* what to type in a shop's search box */
const shopQuery = (cat, o) => encodeURIComponent(shopName(cat, o).replace(/ (processor|power supply|hard drive)$/, '').replace(/(\d+) GB \((\d) × (\d+)\)/, '$1GB $2x$3GB').replace(/(\d) (GB|TB|W|mm)\b/g, '$1$2').replace(/, single|\(\d{4}\)|[,()]/g, ' ').replace(/\s+/g, ' ').trim());
const SHOPS = { 'Micro Center': 'https://www.microcenter.com/search/search_results.aspx?Ntt=', 'Amazon': 'https://www.amazon.com/s?k=', 'Newegg': 'https://www.newegg.com/p/pl?d=', 'B&H': 'https://www.bhphotovideo.com/c/search?q=', 'Best Buy': 'https://www.bestbuy.com/site/searchpage.jsp?st=', 'Walmart': 'https://www.walmart.com/search?q=', 'Central Computers': 'https://www.centralcomputer.com/catalogsearch/result/?q=', 'CDW': 'https://www.cdw.com/search/?key=', 'Computer Orbit': 'https://us.computerorbit.com/search?q=' };
const EBAY = { US: 'com', UK: 'co.uk', EU: 'de', CA: 'ca', IN: 'com', AU: 'com.au' };
const buyText = b => (b.used ? 'used on ' : 'at ') + b.shop;
/* Where to buy a part at the price shown: the shop's own page for it if we have one, else that shop's search. Used parts go to used listings on eBay. */
function buyAt(cat, o) {
  const p = cat === 'gpu' ? null : priceOf(cat, o); if (!p) return null; const q = shopQuery(cat, o);
  if (p.used && !p.live) return { shop: 'eBay', used: 1, url: `https://www.ebay.${EBAY[PRICE.region]}/sch/i.html?_nkw=${q}&LH_ItemCondition=3000` };
  if (p.live) return { shop: p.store || 'the shop', url: p.url };
  if (PRICE.region !== 'US') return { shop: 'Amazon', url: REGIONS[PRICE.region][3] + q };
  const shop = p.store.replace(/, in store$/, '').replace('B&H Photo', 'B&H'), asin = p.url.match(/(?:trackpin\.co\/p|budgetbuzz\.deals\/product)\/(B0[A-Z0-9]{8})/); if (asin) return { shop, url: 'https://www.amazon.com/dp/' + asin[1] };
  const ours = !/\.live\/|pcpartpicker\.com|pangoly\.com|techradar\.com|microcenter\.com\/brand|computerorbit\.com$/.test(p.url);
  return ours ? { shop, url: p.url } : SHOPS[shop] ? { shop, url: SHOPS[shop] + q } : { shop: shop + ', through ' + new URL(p.url).host, url: p.url };
}
const shopLinks = (cat, o) => { const R = REGIONS[PRICE.region], q = shopQuery(cat, o); return [['PCPartPicker', R[2] + q], ['Amazon', R[3] + q], [R[4], R[5] + q]]; };
async function initPrices() {
  try { if (window.claude?.use) { const s = await window.claude.use('sample'); if (s && (await s.limits()).webSearch) PRICE.sample = s; } } catch { } PRICE.ready = true; return !!PRICE.sample;
}
/* items: [{cat, o}]. Calls onStep after each answer. Four parts per question, two questions at a time, one try each. */
async function fetchPrices(items, onStep) {
  if (!PRICE.sample || PRICE.busy) return null; PRICE.busy = true; const region = PRICE.region, [country, cur] = REGIONS[region], seen = new Set(), list = items.filter(x => x.o.brand && x.o.brand !== 'Generic' && x.o.tb !== 0 && !seen.has(x.o.id) && seen.add(x.o.id)), groups = []; let err = null, got = 0;
  for (let i = 0; i < list.length; i += 4) groups.push(list.slice(i, i + 4)); for (const x of list) delete PRICE.failed[x.o.id];
  const ask = async g => {
    const lines = g.map((x, i) => `${i + 1}. ${shopName(x.cat, x.o)}${x.o.mpn && x.o.mpn.length > 4 ? ` (part number ${x.o.mpn})` : ''}${oldPart(x) ? ' [older part: give the typical price of a working used one]' : ''}`).join('\n');
    try {
      const a = await PRICE.sample.json(`Search the web for the current price of each PC part below, sold in ${country}. Give the price new and in stock, unless the line says it is an older part. Use shop or price-comparison pages you find in this search. Do not answer from memory and do not estimate. Match the exact model, capacity and wattage; a different colour is fine if you cannot find this one. For parts not marked as older, avoid used, refurbished and marketplace scalper listings.\n\n${lines}\n\nReply with only a JSON array, one entry per part: [{"n": 1, "price": 123.45, "currency": "${cur}", "store": "shop name", "url": "https://page where this price was shown"}]. If you did not find a price on a page, use null for price.`, { webSearch: true, cache: false });
      const sane = (x, p) => { const u = usOf(x.cat, x.o); return region !== 'US' || !u || p > u.p * .3 && p < u.p * 3.5; };
      const rows = Array.isArray(a) ? a : a?.parts || a?.results || []; g.forEach((x, i) => {
        const q = rows.find(v => Number(v?.n) === i + 1), p = typeof q?.price === 'string' ? Number(q.price.replace(/[^\d.]/g, '')) : q?.price, url = typeof q?.url === 'string' && /^https:\/\/[^\s"'<>]+$/.test(q.url) ? q.url : '';
        if (typeof p === 'number' && p > 1 && p < 2e6 && url && sane(x, p) && (!q.currency || String(q.currency).toUpperCase() === cur)) { (PRICE.data[region] ||= {})[x.o.id] = { p, store: String(q.store || '').slice(0, 40), url, t: Date.now(), used: oldPart(x) }; got++; } else PRICE.failed[x.o.id] = 1;
      }); savePrices();
    } catch (e) { err ||= e; }
    onStep?.();
  };
  const work = async () => { while (groups.length && !err) await ask(groups.shift()); }; await Promise.all([work(), work()]);
  PRICE.busy = false; const c = err?.code; if (c === 'not_granted' || c === 'sampling_disabled') PRICE.sample = null;
  return { got, of: list.length, msg: !err ? '' : c === 'not_granted' || c === 'sampling_disabled' ? 'Live price checks were not allowed, so these are the listed prices.' : c === 'rate_limited' ? 'You have reached a usage limit for now. These are the listed prices.' : 'The live check did not finish, so some prices are the listed ones.' };
}
