// Prestanda: hur lång tid en bildruta tar att rita i byn och mitt i en full svärm: node tools/fps.mjs
import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const srv = await startServer(10000 + (process.pid % 20000)), port = srv.address().port, br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await (await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })).newPage(); pg.on('pageerror', (e) => console.log('FEL', e.message));
const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`); await pg.waitForFunction(() => !!window.__G);
console.log(JSON.stringify(await pg.evaluate(async () => {
  const [hus, by, vy, dyk] = await Promise.all(['hus', 'byn', 'dykvy', 'dyk'].map((m) => import(`./js/${m}.js`).catch(() => null))), V = window.__V, S = window.__S; S.guide.klar = true;
  const tid = (f, n) => { const l = []; for (let i = 0; i < n; i++) { const t = performance.now(); f(i); l.push(performance.now() - t); } l.sort((a, b) => a - b); return { median: +l[n >> 1].toFixed(2), p95: +l[Math.floor(n * 0.95)].toFixed(2) }; };
  const t0 = performance.now(); hus?.bynBild(V.W, V.H + 1, V.top, by.stugPlatser()); const bygg = Math.round(performance.now() - t0);
  const ut = { bakgrundEnGangMs: bygg, byn: tid((i) => by.ritaByn(i / 60, () => {}), 100) };
  window.__G.var = 'prov'; 
  for (const l of [1, 4, 10]) { dyk.startaDyk({ lager: l }); const D = dyk.D, { MILJO } = await import('./js/data.js'), sorter = MILJO[dyk.miljoFor(l)].fiender;
    // 240 kryp (spelets tak) i en ring runt Pim och tolv plock, samma scen varje gång
    D.laget = 'spel'; D.fiender.length = 0; for (let i = 0; i < 240; i++) { const a = i * 2.4, r = 20 + i * 0.7; D.fiender.push({ id: i, typ: sorter[i % 3], x: D.pim.x + Math.cos(a) * r, y: D.pim.y + Math.sin(a) * r, hp: 9, max: 9, r: 5, elit: i % 80 === 0, f: i, ont: 0, bran: 0, fas: 0 }); }
    vy.ritaDyk(0); ut['lager' + l] = { kryp: D.fiender.length, ...tid((i) => vy.ritaDyk(i / 60), 100) }; }
  return ut;
})));
await br.close(); srv.close();
