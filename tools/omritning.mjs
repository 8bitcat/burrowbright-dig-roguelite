// Före/efter-bilder till omritningen: node tools/omritning.mjs fore|efter [grupp …]
// «fore» kör spelet från tools/out/fore-src (git archive av den gamla versionen), «efter» från arbetsmappen.
// Grupperna (byn, rutor1, rutor2, dyk1, dyk2, dyk3, ny) tas samtidigt i varsin flik. 390×844, DPR 2.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [slag = 'efter', ...val] = process.argv.slice(2);
const ROOT = path.resolve(slag === 'fore' ? 'tools/out/fore-src' : '.'), UT = 'tools/out/omritning';
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { s.writeHead(e ? 404 : 200, { 'Content-Type': TYP[path.extname(p)] || 'application/octet-stream' }); s.end(e ? '' : d); }); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/?lang=sv&notch=1`;
fs.mkdirSync(UT, { recursive: true });
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
async function sida(namn, gor) {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage();
  pg.on('pageerror', (e) => fel.push(`${namn}: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`));
  await pg.route(/stats\.8bitcat|appar\.8bitcat/, (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/burrowbright.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(r.request().url().includes('/topp') ? { ok: true, antal: 23, min: { plats: 4, lager: 5, poang: 4210 }, topp: [['Brave Mole 12', 9, 8900], ['Sunny Root 77', 7, 7012], ['Tiny Acorn 31', 6, 6420], ['Lucky Digger 44', 5, 4210]].map(([namn2, lager, poang], i) => ({ plats: i + 1, namn: namn2, lager, poang, jag: i === 3 })) } : { ok: true, kod: '123456', vanner: [{ kod: '222333', namn: 'Mossy Beetle 21', rang: 4, streak: 4, idag: { stjarnor: 5, tips: 4100 }, inne: true }] }) }));
  await pg.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await pg.goto(URL0); await pg.waitForFunction(() => !!window.__G);
  const ta = async (n, v = 350) => { await pg.waitForTimeout(v); await pg.screenshot({ path: `${UT}/${n}-${slag}.png` }); };
  await gor(pg, ta); await ctx.close();
}
const van = (pg) => pg.evaluate(() => { const S = window.__S; Object.assign(S, { glimmer: 2840, djupast: 8, besegrad: 7, dyk: 9, klaraDyk: 7 }); S.basta.lager = 8; Object.assign(S.stugor, { smedja: 2, stall: 1, bod: 2 }); const d = new Date(); S.svit = { n: 4, sista: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, bast: 7, forlat: '' }; S.guide.klar = true; S.kok.liv = 2; S.kok.skada = 1; S.erbj.ladaSedd = true; S.erbj.borr = true; S.reliker = ['mat', 'lysglim']; for (const k of ['mask', 'sugga', 'loppa', 'kvalster', 'spindling', 'mal', 'sporboll', 'svampis', 'snigel']) S.bok.kryp[k] = 140; while (window.__R.namn) window.__stang(); });
const rutor = (lista) => async (pg, ta) => { await van(pg); for (const [r, k] of lista) { await pg.evaluate(([r2, k2]) => { while (window.__R.namn) window.__stang(); window.__visa(r2, k2 ? { k: k2 } : {}); }, [r, k]); await ta('ruta-' + r + (k ? '-' + k : ''), 450); } };
// en dykning: kryp av alla sorter runt Pim, en elit, plock, och sedan vakten. Kortrutorna väljs bort.
const dyk = (lager) => async (pg, ta) => {
  await van(pg);
  await pg.evaluate((l) => { window.__dyk({ lager: l }); }, lager); await pg.waitForTimeout(1100);
  const lugn = () => pg.evaluate(async () => { const D = window.__D, m = await import('./js/dyk.js'); D.valKo = 0; D.gratis = 0; for (let i = 0; i < 60 && (D.laget === 'val' || window.__R.namn); i++) { if (D.laget === 'val') m.valjBasta(); while (window.__R.namn) window.__stang(); } });
  await lugn();
  const stall = (vakt) => pg.evaluate(async ([v]) => {
    const D = window.__D, { MILJO } = await import('./js/data.js'), m = (await import('./js/dyk.js')).miljoFor(D.lager), f = MILJO[m].fiender;
    D.pim.hp = D.pim.max; D.ras.length = 0;
    const mall = D.fiender[0] || { id: 9e5, hp: 99, max: 99, r: 5, fart: 0, skada: 0, spott: 0, xp: 1, ont: 0, slow: 0, bran: 0, kbx: 0, kby: 0, fas: 0 };
    D.fiender.length = 0;
    const lagg = (typ, x, y, elit = false) => D.fiender.push({ ...mall, id: 9e5 + D.fiender.length, typ, x: D.pim.x + x, y: D.pim.y + y, hp: 1e6, max: 1e6, fart: 0.01, skada: 0, spott: 0, elit, ont: 0, f: D.fiender.length * 0.7 });
    [[-46, -30], [40, -38], [52, 14], [-54, 22], [-20, 48], [24, 50], [-8, -56], [60, -14], [-66, -6]].forEach(([x, y], i) => lagg(f[i % 3], x, y)); lagg(f[1], 0, 84, true);
    if (v) { D.vakt = null; }
    for (const [x, y, st] of [[-24, -14, 0], [26, -18, 1], [30, 26, 2], [-30, 30, 1], [10, -34, 0], [-40, 4, 2]]) D.plock.push({ typ: 'gl', st, x: D.pim.x + x, y: D.pim.y + y, v: 1 });
    D.plock.push({ typ: 'kista', x: D.pim.x - 34, y: D.pim.y - 46, v: 1 }, { typ: 'mat', x: D.pim.x + 40, y: D.pim.y + 2 }, { typ: 'magnet', x: D.pim.x - 8, y: D.pim.y + 30 });
  }, [vakt]);
  await stall(false); await ta(`dyk-lager${lager}`, 120); await lugn();
  await pg.evaluate(() => { const D = window.__D; D.t = D.lagerTid - 0.2; }); 
  for (let i = 0; i < 40; i++) { await lugn(); if (await pg.evaluate(() => !!window.__D.vakt)) break; await pg.waitForTimeout(150); }
  await pg.evaluate(() => { const D = window.__D, v = D.vakt; if (!v) return; D.fiender.length = 0; D.fskott.length = 0; v.x = D.pim.x + 6; v.y = D.pim.y - 58; v.fart = 0; v.cd1 = 9; v.cd2 = 9; v.under = false; v.dash = 0; for (let i = 0; i < 60; i++) v.led.push({ x: v.x - 6 - i * 1.2, y: v.y - 4 + Math.sin(i * 0.12) * 9 }); D.kamT = 0; D.pim.hp = D.pim.max; D.pim.skydd = 0; });
  await ta(`vakt-lager${lager}`, 200);
};
const GRUPP = {
  ny: [async (pg, ta) => { await ta('byn-ny', 500); }],
  byn: [async (pg, ta) => { await van(pg); await ta('byn-vana', 500); await pg.evaluate(() => { Object.assign(window.__S.stugor, { smedja: 0, stall: 0 }); }); await ta('byn-tomter'); }],
  rutor1: [rutor([['forbered'], ['stuga', 'kok'], ['stuga', 'bod'], ['stuga', 'smedja'], ['stuga', 'stall'], ['butik'], ['gava']])],
  rutor2: [rutor([['karta'], ['bok'], ['reliker'], ['vanner'], ['kod'], ['topp'], ['dagens'], ['install']])],
  rutor3: [rutor([['sprak'], ['fler'], ['erbjudande', 'gravarlada'], ['erbjudande', 'allt'], ['erbjudande', 'kristallborr'], ['notis'], ['paus']]), async (pg, ta) => { await van(pg); await pg.evaluate(() => window.__dyk({ lager: 1 })); await pg.waitForTimeout(1300); await pg.evaluate(() => { window.__D.valKo = 1; }); await ta('ruta-val', 900); }],
  dyk1: [1, 2, 3, 4].map(dyk), dyk2: [5, 6, 7, 8].map(dyk), dyk3: [9, 10, 11, 12].map(dyk),
};
const jobb = Object.entries(GRUPP).filter(([k]) => !val.length || val.includes(k)).flatMap(([k, l]) => l.map((f, i) => [k + i, f]));
let nasta = 0;
await Promise.all(Array.from({ length: 5 }, async () => { while (nasta < jobb.length) { const [n, f] = jobb[nasta++]; try { await sida(n, f); } catch (e) { fel.push(`${n}: ${e.message.split('\n')[0]}`); } } }));
console.log(fel.length ? 'FEL\n' + [...new Set(fel)].join('\n') : `✓ ${slag}: inga fel`);
await br.close(); srv.close();
