// Köpen med en låtsad App Store (Capgo-pluginen): node tools/prov-kop.mjs
// Priser, alla sex köp, avbrutet köp, fel, sent köp vid start, återställning och att förbrukningsköp bokförs en gång.
import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const srv = await startServer(9900 + Math.floor(Math.random() * 90)), port = srv.address().port, br = await chromium.launch(), fel = []; const kolla = (s, v, x = '') => { console.log(v ? '✓' : '✗', s, x); if (!v) fel.push(s); };
const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage(); pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message));
const h = []; await pg.route(/8bitcat\.io/, (r) => { try { h.push(r.request().postData() || r.request().url()); } catch { /* ok */ } r.fulfill({ status: 204, body: '' }); });
await pg.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });   // stats8 tiger annars i prov. Allt till 8bitcat.io stoppas av route ovan, inget lämnar datorn
  const P = 'io.eightbitcat.burrowbright.', pris = { gravarlada: 25, allt: 129, dubbelbod: 49, kristallborr: 79, skattkista: 249, glimmerpung: 12 }, L = [], K = window.__fusk = { nasta: 'ok', nr: 1, agda: JSON.parse(localStorage.getItem('fusk') || '[]'), L };
  const NP = { getProducts: async () => ({ products: Object.entries(pris).map(([k, p]) => ({ identifier: P + k, price: p, priceString: p + ',00 kr', currencyCode: 'SEK' })) }),
    purchaseProduct: async ({ productIdentifier }) => { if (K.nasta === 'avbryt') throw Object.assign(new Error('User cancelled the purchase'), { code: 'USER_CANCELLED' }); if (K.nasta === 'fel') throw new Error('Cannot connect to iTunes Store'); const tx = { productIdentifier, transactionId: 'T' + K.nr++ }; if (!/skattkista|glimmerpung/.test(productIdentifier)) { K.agda.push(tx); localStorage.setItem('fusk', JSON.stringify(K.agda)); } L.forEach((f) => f(tx)); return tx; },
    restorePurchases: async () => ({}), getPurchases: async () => ({ purchases: K.agda }), addListener: async (n, f) => { if (n === 'transactionUpdated') L.push(f); return { remove() {} }; }, finishTransaction: async () => ({}) };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { NativePurchases: NP } };
});
await pg.goto(`http://127.0.0.1:${port}/?lang=sv`); await pg.waitForFunction(() => !!window.__G); await pg.waitForTimeout(800);
const S = () => pg.evaluate(() => { const s = window.__S; return { gl: s.glimmer, own: Object.keys(s.kop.own), tx: s.kop.tx?.length }; });
const kop = async (k) => { await pg.evaluate(() => { window.__S.guide.klar = true; while (window.__R.namn) window.__stang(); window.__visa('butik'); }); await pg.waitForTimeout(350);
  const p = await pg.evaluate((k) => { const V = window.__V, z = window.__zoner().find((x) => x.gor && x.id.includes(k)); return z ? [(z.x + z.w / 2) * innerWidth / V.W, (z.y + z.h / 2) * innerHeight / V.H, z.id] : window.__zoner().map((x) => x.id); }, k);
  if (typeof p[0] !== 'number') { kolla('köpknappen ' + k, false, p.join()); return; } await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(700); };
await pg.evaluate(() => { window.__S.guide.klar = true; window.__visa('butik'); }); await pg.waitForTimeout(400); await pg.screenshot({ path: 'tools/out/butik.png' });
await pg.evaluate(() => { window.__fusk.nasta = 'avbryt'; }); let a = await S(); await kop('glimmerpung'); let b = await S(); kolla('avbrutet köp ger inget', a.gl === b.gl);
await pg.evaluate(() => { window.__fusk.nasta = 'fel'; }); await kop('glimmerpung'); b = await S(); kolla('fel ger inget och en ruta', a.gl === b.gl, await pg.evaluate(() => (document.getElementById('kopskydd')?.innerText || '').replace(/\n/g, ' | '))); await pg.screenshot({ path: 'tools/out/kopfel.png' });
await pg.evaluate(() => { [...document.querySelectorAll('#kopskydd button')].at(-1)?.click(); window.__fusk.nasta = 'ok'; }); await pg.waitForTimeout(300);
for (const [k, g] of [['glimmerpung', 2000], ['skattkista', 40000], ['gravarlada', 1500], ['dubbelbod', 0], ['kristallborr', 0], ['allt', 0]]) { a = await S(); await kop(k); b = await S(); kolla('köp ' + k, b.gl - a.gl === g && (g === 2000 || g === 40000 || b.own.includes(k)), `+${b.gl - a.gl} ${b.own}`); }
a = await S(); await pg.evaluate(() => window.__fusk.L.forEach((f) => f({ productIdentifier: 'io.eightbitcat.burrowbright.glimmerpung', transactionId: 'T1' }))); await pg.waitForTimeout(200); b = await S(); kolla('samma kvitto räknas en gång', a.gl === b.gl);
a = await S(); await pg.evaluate(() => window.__fusk.L.forEach((f) => f({ productIdentifier: 'io.eightbitcat.burrowbright.glimmerpung', transactionId: 'SENT' }))); await pg.waitForTimeout(200); b = await S(); kolla('sent köp bokförs', b.gl - a.gl === 2000);
await pg.reload(); await pg.waitForFunction(() => !!window.__G); await pg.waitForTimeout(3800); const c = await S(); kolla('allt kvar efter omstart', c.gl === b.gl && c.own.length === b.own.length, JSON.stringify(c));
const text = h.join(' ') + await pg.evaluate(() => JSON.stringify(localStorage)); kolla('mätningen skickar kop, kop_start, kop_fel, kop_avbrutet', ['kop_start', 'kop_fel', 'kop_avbrutet', 'skattkista'].every((x) => text.includes(x)), ['kop_start', 'kop_fel', 'kop_avbrutet', 'skattkista'].filter((x) => !text.includes(x)).join());
await pg.evaluate(() => { localStorage.removeItem('burrowbright.spar'); const s = Object.getPrototypeOf(localStorage).setItem; Object.getPrototypeOf(localStorage).setItem = function (k, v) { if (k !== 'burrowbright.spar') s.call(this, k, v); }; }); await pg.reload(); await pg.waitForFunction(() => !!window.__G); await pg.waitForTimeout(4200); kolla('ny telefon: köpen kommer tillbaka', (await S()).own.length >= 4, JSON.stringify(await S()));
console.log(fel.length ? 'FEL: ' + fel.join(' · ') : 'ALLT GRÖNT'); await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
