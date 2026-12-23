// Prov av balansrundan 23 dec: node tools/balans-prov.mjs [sparfil från en äldre version] [språk]
// Gammal sparfil, grävda dagar utan nollställning, reliktakten, gratiskorten, ett erbjudande per pass, glimmer per lager, ≈-priset. Bilder i shots/balans-*.
import fs from 'node:fs'; import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const [fil = '', lang = 'sv'] = process.argv.slice(2), PORT = 21000 + (process.pid % 9000), srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11'] });
let fel = 0; const koll = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) fel++; };
async function sida(spar, q = '') {
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on('pageerror', (e) => koll(false, 'sidfel ' + e.message));
  await p.route(/8bitcat\.io/, (r) => r.fulfill({ status: 503, body: '' })); if (spar) await p.addInitScript((s) => { if (!localStorage.getItem('burrowbright.spar')) localStorage.setItem('burrowbright.spar', s); }, JSON.stringify(spar));
  await p.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1${q}`); await p.waitForFunction(() => !!window.__G); await p.waitForTimeout(500); return p;
}
const bild = async (p, n) => { await p.waitForTimeout(350); await p.screenshot({ path: `shots/balans-${lang}-${n}.png` }); };
const visa = (p, r, d = {}) => p.evaluate(([r, d]) => { while (window.__R.namn) window.__stang(); window.__visa(r, d); }, [r, d]);
// 1. sparfilen från live-versionen: allt man äger finns kvar
const gammal = fil ? JSON.parse(JSON.parse(fs.readFileSync(fil, 'utf8'))['burrowbright.spar']) : null;
if (gammal) {
  gammal.guide = { steg: 9, klar: true }; gammal.dagens.datum = ''; const igar = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10); gammal.svit.sista = igar; gammal.dagar = [igar]; gammal.gava.sista = igar;
  const p = await sida(gammal, '&testkop=1'), S = await p.evaluate(() => window.__S), lika = (k) => JSON.stringify(S[k]) === JSON.stringify(gammal[k]);
  for (const k of ['kok', 'stugor', 'borrsteg', 'val', 'reliker', 'baggXp', 'bok', 'besegrad', 'djupast', 'kop']) koll(lika(k), `gammal sparfil: ${k} oförändrat`);
  koll(S.glimmer >= gammal.glimmer, `gammal sparfil: glimmer ${gammal.glimmer} → ${S.glimmer} (gåvan efter sex dagar borta)`); koll(S.svit.n >= gammal.svit.n, `grävda dagar efter sex dagars uppehåll: ${gammal.svit.n} → ${S.svit.n}`);
  koll(await p.evaluate(async () => { const L = await import('./js/lager.js'); return L.svitNu() === L.S.svit.n && L.svitDyk().n === L.S.svit.n; }), 'en ny dykning räknar vidare i stället för att börja om');
  await visa(p, 'stuga', { k: 'kok' }); await bild(p, 'gammal-kok'); await p.context().close();
}
// 2. en spelare som kommit en bit
const bas = { v: 1, skapad: Date.now() - 9e8, glimmer: 5200, stugor: { kok: 1, bod: 3, smedja: 2, stall: 1 }, kok: { liv: 6, skada: 5, fart: 5, nos: 3, glimmer: 7, ljus: 10 }, borrsteg: { stal: 4, rot: 1 }, besegrad: 9, djupast: 9, dyk: 30, klaraDyk: 12, svit: { n: 5, bast: 5, sista: '' }, reliker: ['hem'], elitKistor: 24, dagar: [new Date().toISOString().slice(0, 10)], guide: { steg: 9, klar: true }, erbj: { lada: 0 }, val: { borr: 'stal', lampa: 'het', bagge: 'bumle', start: 7 }, sett: { notisFragad: true, forbered: true, ab: true } };
const p = await sida(bas, '&testkop=1'); await bild(p, 'byn');
for (const [n, r, d] of [['kok', 'stuga', { k: 'kok' }], ['bod', 'stuga', { k: 'bod' }], ['smedja', 'stuga', { k: 'smedja' }], ['stall', 'stuga', { k: 'stall' }], ['butik', 'butik'], ['gava', 'gava'], ['forbered', 'forbered'], ['reliker', 'reliker'], ['lada', 'erbjudande', { k: 'gravarlada' }]]) { await visa(p, r, d); await bild(p, n); if (n === 'kok') { await p.evaluate(() => { window.__R.data.sy = 999; }); await bild(p, 'kok2'); } if (n === 'butik') { await p.evaluate(() => { window.__R.data.sy = 230; }); await bild(p, 'butik2'); } }
await p.evaluate(() => { while (window.__R.namn) window.__stang(); });
const m = await p.evaluate(async () => {
  const A = await import('./js/data.js'), K = await import('./js/dyk.js'), L = await import('./js/lager.js'), D = K.D, ut = { gratis: [4, 7, 10].map(A.gratisKort) };
  window.__G.var = 'prov'; K.startaDyk({ lager: 7 }); ut.kistor = D.plock.length; const e0 = D.elitKistor; K.styr(0, 0); let n = 0; while (n++ < 4000 && (D.valKo || D.laget === 'val' || D.plock.some((x) => x.start))) { if (D.laget === 'val') K.valjBasta(); D.pim.hp = D.pim.max; const c = D.plock.find((x) => x.start); if (c) { c.x = D.pim.x; c.y = D.pim.y; } D.fiender = []; K.uppdatera(0.05); }
  ut.evo = Object.values(D.vapen).filter((x) => x.evo).length; ut.elit = D.elitKistor - e0; K.avsluta(); window.__G.var = 'byn';
  ut.lon = [1, 2, 4, 7, 10, 12].map((l) => +(A.glimmerFaktor(l) * A.lagerInfo(l).n / A.LAGER[1].n * A.MILJO[A.lagerInfo(l).m].korn / A.GLIMMER).toFixed(2)); ut.relikVid = L.S.relikVid; ut.balans8 = !!window.balans8; ut.kr = (await import('./js/shop.js')).pengar(2000); return ut;
});
koll(m.gratis.join() === '26,37,40' && m.kistor === 4, `gratiskort ${m.gratis}, ${m.kistor} kistor på lager 7`); koll(m.evo >= 1, `kistorna utvecklar ${m.evo} vapen`); koll(m.elit === 0, 'startkistorna räknas inte mot relikerna');
koll(m.lon.join() === '1,1.22,1.66,2.32,2.98,3.42', `glimmer per lager jämfört med lager 1: ${m.lon}`); koll(m.relikVid === 20, `gammal reliktakt räknas om (${m.relikVid})`); koll(m.balans8, 'balans8 laddad'); koll(/0[.,]99/.test(m.kr), `2 000 glimmer visas som ${m.kr}`);
// 3. högst ett erbjudande per pass: lådan visas, boden väntar
await p.evaluate(() => { const S = window.__S; S.erbj = { lada: 0, ladaSedd: false, bod: false, borr: true }; S.klaraDyk = 5; S.bod.t = 0; S.prov = { borr: 'kristall', kvar: 0 }; });
await p.evaluate(() => { while (window.__R.namn) window.__stang(); window.__G.erbjPass = false; Object.assign(window.__S.erbj, { lada: 0, ladaSedd: false, bod: false }); });
const visade = []; for (let i = 0; i < 4; i++) { await visa(p, 'butik'); await p.evaluate(() => window.__stang()); const r = await p.evaluate(() => window.__R.namn && [window.__R.namn, window.__R.data.k]); if (r) { visade.push(r.join(' ')); await p.evaluate(() => window.__stang()); } }
koll(visade.length === 1, `erbjudanden i ett pass: ${visade.join(', ')}`);
console.log(fel ? `${fel} FEL` : 'allt klart'); await br.close(); srv.close(); process.exit(fel ? 1 : 0);
