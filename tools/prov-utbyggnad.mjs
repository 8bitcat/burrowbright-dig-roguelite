// Provar utbyggnaden på riktigt i webbläsaren: node tools/prov-utbyggnad.mjs [språk] [bredd höjd dpr] [--del=byn,rutor,gangar,djup,gammal]
// Sparar bilder i shots/ut-<språk>-*.png. Spelaren styrs genom spelets egen styrspak (musen) mot det som pilen pekar på.
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'node:fs';
const arg = process.argv.slice(2).filter((a) => !a.startsWith('--')), lang = arg[0] || 'sv', W = +(arg[1] || 390), H = +(arg[2] || 844), DPR = +(arg[3] || 2);
const del = (process.argv.find((a) => a.startsWith('--del=')) || '--del=byn,rutor,djup,gangar,gammal').slice(6).split(',');
const srv = await startServer(9300 + Math.floor(Math.random() * 250)), port = srv.address().port, br = await chromium.launch({ args: ['--use-angle=d3d11'] }); fs.mkdirSync('shots', { recursive: true });
const fel = [], ok = [], tagg = `ut-${lang}${W === 390 ? '' : '-' + W}`; const kolla = (s, v, x = '') => { (v ? ok : fel).push(s + (x !== '' ? ` (${x})` : '')); console.log(v ? '✓' : '✗', s, x); };
const dag = (n) => { const d = new Date(Date.now() - n * 864e5); return d.toISOString().slice(0, 10); };
export const spar = (bast, o = {}) => ({ v: 1, skapad: Date.now() - 30 * 864e5, glimmer: 9000, glimmerTot: 90000, dyk: 60, klaraDyk: 40, djupast: 7, besegrad: 6, basta: { lager: 7, tid: 900, kryp: 900 }, stugor: { kok: 1, bod: 3, smedja: 2, stall: 1 },
  svit: { n: bast, bast, sista: dag(1) }, dagar: Array.from({ length: bast }, (_, i) => dag(bast - i)), guide: { steg: 9, klar: true }, dagnytt: bast, fossil: { n: 0, bas: 0, klara: [] }, sett: { notisFragad: true, forbered: true, tips_molly: true, tips_gang: true, tips_gang2: true, tips_fossil: true, tips_fossil2: true, tips_mat: true, ab: true }, erbj: { lada: 1, ladaSedd: true, bod: true, borr: true }, gava: { i: 0, sista: dag(0) }, ...o });
async function sida(s) {
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR }), pg = await ctx.newPage();
  pg.on('pageerror', (e) => { fel.push('PAGEERROR ' + e.message); console.log(e.stack); }); pg.on('console', (m) => m.type() === 'error' && !/503|Failed to load/.test(m.text()) && fel.push('konsol ' + m.text()));
  for (const u of ['stats', 'appar', 'burrowbright']) await pg.route(`**/${u}.8bitcat.io/**`, (r) => r.fulfill({ status: 503, body: '' }));
  if (s) await pg.addInitScript((v) => { if (!sessionStorage.getItem('satt')) { localStorage.setItem('burrowbright.spar', JSON.stringify(v)); sessionStorage.setItem('satt', '1'); } }, s);
  await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`); await pg.waitForFunction(() => !!window.__G, null, { timeout: 20000 }); await pg.waitForTimeout(500);
  pg.bild = async (n, v = 350) => { await pg.waitForTimeout(v); await pg.screenshot({ path: `shots/${tagg}-${n}.png` }); };
  pg.tryck = async (id) => { await pg.waitForTimeout(150); const p = await pg.evaluate((i) => { const V = window.__V, r = document.getElementById('spel').getBoundingClientRect(), z = window.__zon(i); return z && [(z.x + z.w / 2) * r.width / V.W, (z.y + z.h / 2) * r.height / V.H]; }, id); if (!p) { kolla('zon ' + id, false); return false; } await pg.mouse.click(...p); await pg.waitForTimeout(200); return true; };
  return pg;
}
// varje knapp i rutan: tryckytan i punkter (med den osynliga kanten, men aldrig över en grannes yta), minst 44
const matt = async (pg, namn) => { const l = await pg.evaluate(() => { const V = window.__V, k = innerWidth / V.W, all = window.__zoner(), i0 = all.map((z) => z.id).lastIndexOf('ram'), z = all.slice(i0 + 1).filter((x) => x.gor);
  return z.map((a) => { let h = a.nyp, v = a.nyp, o = a.nyp, u = a.nyp; for (const b of z) if (b !== a) { const y = b.y < a.y + a.h && b.y + b.h > a.y, x = b.x < a.x + a.w && b.x + b.w > a.x; if (y && x) return { id: a.id, krock: b.id, w: 0, h: 0 }; if (y && b.x >= a.x + a.w) h = Math.min(h, b.x - a.x - a.w); if (y && b.x + b.w <= a.x) v = Math.min(v, a.x - b.x - b.w); if (x && b.y >= a.y + a.h) u = Math.min(u, b.y - a.y - a.h); if (x && b.y + b.h <= a.y) o = Math.min(o, a.y - b.y - b.h); } return { id: a.id, w: Math.round((a.w + h + v) * k), h: Math.round((a.h + o + u) * k) }; }); });
  const sma = l.filter((x) => x.krock || x.w < 44 || x.h < 44); kolla(`tryckytor i ${namn} minst 44`, !sma.length, sma.length ? JSON.stringify(sma) : l.length + ' knappar'); };
const ruta = (pg) => pg.evaluate(() => window.__R.namn);
if (del.includes('byn')) {
  for (const n of [1, 5, 24]) { const pg = await sida(spar(n, n === 24 ? { fossil: { n: 5, bas: 0, klara: ['ammonit'] } } : {})); await pg.bild('byn-d' + n); await pg.context().close(); }
}
if (del.includes('rutor')) {
  const pg = await sida(spar(22, { gangar: { mork: { v1: 2, v2: 0, bast: 10, dag: dag(0) }, vatten: { v1: 1, v2: 0, bast: 4, dag: '' } }, fossil: { n: 9, bas: 0, klara: ['ammonit'] } }));
  await pg.tryck('gangar'); await pg.bild('gangar'); await matt(pg, 'gångarna'); await pg.evaluate(() => { window.__R.data.sy = 999; }); await pg.bild('gangar-ner'); await pg.evaluate(() => window.__stang());
  await pg.tryck('stuga_fossil'); await pg.bild('fossil'); await matt(pg, 'hyddan'); const g0 = await pg.evaluate(() => window.__S.glimmer); await pg.tryck('montera'); await pg.bild('fossil-monterad', 600);
  kolla('fossilet monteras och kostar', await pg.evaluate((g) => window.__S.fossil.klara.length === 2 && window.__S.glimmer < g, g0)); await pg.evaluate(() => window.__stang());
  await pg.tryck('grav'); await pg.bild('forbered'); await matt(pg, 'förberedelsen'); await pg.tryck('mat_paj'); await pg.bild('forbered-packad'); kolla('matsäcken packad', await pg.evaluate(() => window.__S.matsack === 'paj')); await pg.evaluate(() => window.__stang());
  for (const k of ['stall', 'smedja']) { await pg.tryck('stuga_' + k); await pg.bild(k); await matt(pg, k); if (k === 'stall') { await pg.evaluate(() => { window.__R.data.sy = 999; }); await pg.bild('stall-ner'); } await pg.evaluate(() => window.__stang()); }
  await pg.waitForTimeout(300); await pg.tryck('flik_karta'); await pg.bild('karta'); await matt(pg, 'kartan'); await pg.context().close();
}
// spelar en gång: följer pilen, går undan från kryp som är nära, väljer första kortet
async function spela(pg, sek) {
  await pg.mouse.move(W / 2, H * 0.62); let ner = false; const t0 = Date.now(); let bilder = 0;
  while (Date.now() - t0 < sek * 1000) {
    const l = await pg.evaluate(() => { const D = window.__D, p = D.pim; if (!D.aktiv || !p) return { slut: true, r: window.__R.namn }; const m = D.gang?.narmast; let vx = 0, vy = 0; if (m) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d > 7) { vx = (m.x - p.x) / d; vy = (m.y - p.y) / d; } } for (const f of D.fiender) { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < 40) { vx -= (f.x - p.x) / d * (40 - d) / 26; vy -= (f.y - p.y) / d * (40 - d) / 26; } } return { r: window.__R.namn, laget: D.laget, vx, vy, n: D.gang?.n, klar: D.gang?.klar, hp: Math.round(p.hp / p.max * 100), t: Math.round(D.total) }; });
    if (l.r === 'slut' || l.slut) break;
    if (l.r === 'val') { if (ner) { await pg.mouse.up(); ner = false; } if (!(await pg.evaluate(() => !!window.__zon('valj_at_mig')))) await pg.tryck('kort0'); else await pg.tryck('valj_at_mig'); await pg.waitForTimeout(80); continue; }
    if (l.r) break;
    if (!ner) { await pg.mouse.move(W / 2, H * 0.62); await pg.mouse.down(); ner = true; }
    await pg.mouse.move(W / 2 + l.vx * 60, H * 0.62 + l.vy * 60); await pg.waitForTimeout(70);
    if (pg.fota && l.t >= [2, 7, 14, 24][bilder]) { bilder++; await pg.screenshot({ path: `shots/${tagg}-${pg.fota}-${bilder}.png` }); }
    if (pg.fota && l.klar && !pg.klarBild) { pg.klarBild = true; await pg.screenshot({ path: `shots/${tagg}-${pg.fota}-klar.png` }); }
  }
  if (ner) await pg.mouse.up();
}
if (del.includes('gangar')) for (const [k, steg] of [['mork', 1], ['vatten', 1], ['kist', 1], ['svarm', 1], ['bland', 1]]) {
  if (process.argv.some((a) => a.startsWith('--gang=')) && !process.argv.includes('--gang=' + k)) continue;
  const pg = await sida(spar(22, { val: { borr: 'ben', lampa: 'mane', bagge: 'tordis', start: 7 }, kok: { liv: 5, skada: 5, fart: 4 } }));
  await pg.tryck('gangar'); if (k === 'svarm' || k === 'bland') await pg.evaluate(() => { window.__R.data.sy = 999; }); await pg.waitForTimeout(300); await pg.tryck('gang_' + k); pg.fota = 'gang-' + k; await pg.waitForTimeout(1200);
  await spela(pg, 200); await pg.waitForTimeout(1500); await pg.bild(`gang-${k}-slut`, 600);
  const res = await pg.evaluate(() => ({ r: window.__R.namn, g: window.__R.data?.res?.gang, tid: window.__R.data?.res?.tid, hemma: window.__R.data?.res?.hemma, bonus: window.__S.gangar })); kolla('gången ' + k + ' spelades till slutet', res.r === 'slut', JSON.stringify(res)); await pg.tryck('grav_igen'); if ((await ruta(pg)) === 'beloning') { await pg.bild('nyhet'); await pg.tryck('ok_bel'); await pg.waitForTimeout(200); } kolla('tillbaka till gångarna', (await ruta(pg)) === 'gangar', await ruta(pg)); await pg.context().close();
}
if (del.includes('djup')) {
  const pg = await sida(spar(4, { fossil: { n: 1, bas: 0, klara: [] } })); await pg.evaluate(() => window.__dyk({ lager: 1 })); await pg.waitForTimeout(500);
  for (let i = 0; i < 60; i++) { if ((await ruta(pg)) === 'djup') break; if ((await ruta(pg)) === 'val') await pg.tryck('kort0'); await pg.evaluate(() => { const D = window.__D; D.pim.hp = D.pim.max * 0.5; D.fynd = Math.max(D.fynd, 400); if (!D.vakt) D.t = Math.max(D.t, D.lagerTid - 1); else D.vakt.hp = Math.min(D.vakt.hp, 1); }); await pg.waitForTimeout(250); if (await pg.evaluate(() => !!window.__D.nyttText)) await pg.bild('fossilbit', 0); }
  await pg.bild('molly'); await matt(pg, 'Mollys ruta'); const f = await pg.evaluate(() => [window.__D.fynd, window.__D.pim.hp]); await pg.tryck('molly_soppa'); await pg.bild('molly-kopt'); kolla('Molly tar betalt och läker', await pg.evaluate(([a, b]) => window.__D.fynd < a && window.__D.pim.hp > b, f)); await pg.tryck('hem'); await pg.bild('slut-fossil', 1600); await pg.context().close();
}
if (del.includes('gammal')) {   // en sparfil från 1.2.0: inga av de nya fälten, en vapen-/skalbaggslista som redan är upplåst
  const s = spar(9); for (const k of ['fossil', 'gangar', 'matsack', 'dagnytt']) delete s[k]; s.sett = { notisFragad: true, forbered: true, ab: true, svitny3: true, svitny7: true }; s.borrsteg = { stal: 5, rot: 2, glod: 0, kristall: 0 }; s.val = { borr: 'rot', lampa: 'het', bagge: 'pansar', start: 7 }; s.kop = { own: { kristallborr: true }, tx: [] };
  const pg = await sida(s); await pg.bild('gammal-byn'); kolla('gammal sparfil: inget låst igen', await pg.evaluate(() => { const S = window.__S; return S.glimmer >= 9000 && S.borrsteg.stal === 5 && S.val.bagge === 'pansar' && S.kop.own.kristallborr && S.svit.bast === 9 && S.fossil.n === 0; }));
  await pg.bild('gammal-nyheter', 600); kolla('nyheterna samlade', (await ruta(pg)) === 'nyheter', await ruta(pg)); await pg.evaluate(() => { while (window.__R.namn) window.__stang(); }); await pg.bild('gammal-tips', 400);
  await pg.tryck('gangar'); await pg.bild('gammal-tips2', 400); await pg.context().close();
}
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : `ALLT GRÖNT (${ok.length})`); await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
