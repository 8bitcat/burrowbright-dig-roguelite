// Bilderna till App Store-händelsen (p7, app/tools/asc-event.mjs) ur riktigt spel, per språk, utan rubriker (App Store skriver
// händelsens namn själv):
//   kort.jpg 1920×1080: vakten Kärnhjärtat i den glödande kärnan (stående spel 480×1040 i 4×, beskuret runt vakten)
//   sida.jpg 1080×1920: veckans topplista ovanpå dagens dykning (360×640 i 3×)
//   node tools/eventbilder.mjs [en|sv|…|alla]  → app/store/event/glodkarnan/<språk>/   (utanför git, som skärmbilderna)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9400 + Math.floor(Math.random() * 300);
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const UT = path.join(ROOT, 'app', 'store', 'event', 'glodkarnan');
// en påhittad veckotopplista (smeknamn, inga riktiga spelare); «jag» står på plats 4
const NAMN = ['Digby', 'Moletta', 'Rootsy', 'Pebble', 'Tunnelfox', 'Lumi', 'Spade Ace', 'Glimmer', 'Burrowbee', 'Sprout'];
const topp = (jag) => ({ ok: true, vecka: '2026-W52', antal: 1284, min: { plats: 4 },
  topp: NAMN.map((n, i) => ({ plats: i + 1, namn: i === 3 ? jag : n, lager: Math.max(3, 13 - Math.floor(i * 0.9)), poang: 48200 - i * 3710 - (i * i * 97), jag: i === 3 })) });
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required'] });
async function sida(lang, vp, dpr, jag) {
  const pg = await br.newPage({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/burrowbright.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify(r.request().url().includes('/topp') ? topp(jag) : { ok: true, kod: '482915', vanner: [] }) }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}`);
  await pg.waitForFunction(() => !!window.__G, null, { timeout: 20000 });
  await pg.evaluate(() => {
    window.__D.aktiv = false; window.__G.var = 'byn';
    const S = window.__S;
    Object.assign(S, { glimmer: 8460, djupast: 11, besegrad: 11, dyk: 34, klaraDyk: 29 });
    S.stugor.smedja = 3; S.stugor.stall = 2; S.stugor.bod = 3; S.stugor.kok = 3;
    Object.assign(S.kok, { liv: 4, skada: 4, fart: 3, nos: 2, glimmer: 3, ljus: 3 });
    S.guide.klar = true; S.erbj.ladaSedd = true; S.erbj.borr = true;
    while (window.__R.namn) window.__stang();
  });
  await pg.waitForTimeout(500);
  return pg;
}
for (const lang of SPRAK) {
  const dir = path.join(UT, lang); fs.mkdirSync(dir, { recursive: true });
  // ---- kortet: vakten på lager 12 ----
  let pg = await sida(lang, [480, 1040], 4, 'Pim');
  const ev = (f, a) => pg.evaluate(f, a);
  await ev(() => {
    window.__dyk({ lager: 12 });
    const D = window.__D; D.valKo = 0;
    for (const [k, n] of Object.entries({ borr: 3, lampa: 3, skalv: 2, rotter: 2, glod: 2 })) D.vapen[k] = { n, cd: 0.2 };
    D.t = D.lagerTid - 3.2;   // vakten kommer direkt, innan svärmen hunnit fylla grottan
    // Pim hålls vid liv, inga ras och högst 40 kryp (de närmaste) så att vakten och Pim syns
    clearInterval(window.__liv); window.__liv = setInterval(() => {
      const D = window.__D, p = D.pim; if (!p) return;
      p.hp = p.max; D.xp = 0; D.valKo = 0; D.ras = []; D.rasCd = 99; D.rasText = 0; D.stilla = 0;
      if (window.__R.namn === 'val') window.__stang();
      D.fiender.sort((a, b) => ((a.x - p.x) ** 2 + (a.y - p.y) ** 2) - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2));
      const v = D.vakt; if (v) { v.x = p.x + 58; v.y = p.y - 10; v.dash = 0; v.laddar = 0; v.under = false; }
      // fri yta runt Pim och vakten
      D.fiender = D.fiender.filter((f) => (f.x - p.x) ** 2 + (f.y - p.y) ** 2 > 24 ** 2 && (!v || (f.x - v.x) ** 2 + (f.y - v.y) ** 2 > (v.r + 14) ** 2));
      if (D.fiender.length > 40) D.fiender.length = 40;
    }, 50);
    // Pim går långsamt i en liten cirkel så att borren och lampan arbetar
    clearInterval(window.__spr); let a = 0; window.__spr = setInterval(() => { a += 0.06; const S = window.__D.styr; if (S) { S.x = Math.cos(a) * 0.5; S.y = Math.sin(a) * 0.5; } }, 50);
  });
  await pg.waitForTimeout(2000);
  await ev(() => { const D = window.__D; D.egen.lykta = 3; D.ljus *= 1.4; });
  await pg.waitForTimeout(5500);
  const kort = await ev(() => ({ harVakt: !!window.__D.vakt }));
  const y0 = Math.round(1040 / 2 - 135);   // Pim står mitt i bilden (kameran följer Pim)
  await pg.screenshot({ path: path.join(dir, 'kort.jpg'), type: 'jpeg', quality: 92, clip: { x: 0, y: y0, width: 480, height: 270 } });
  await ev(() => { clearInterval(window.__liv); clearInterval(window.__spr); });
  await pg.close();
  // ---- sidan: veckans topplista ovanpå byn ----
  pg = await sida(lang, [360, 640], 3, 'Pim');
  await pg.evaluate(() => window.__visa('topp', {}));
  await pg.waitForTimeout(1500);
  await pg.screenshot({ path: path.join(dir, 'sida.jpg'), type: 'jpeg', quality: 92 });
  await pg.close();
  console.log(`✓ ${lang}: ${path.relative(ROOT, dir)} (kort.jpg 1920×1080, sida.jpg 1080×1920)${kort.harVakt ? '' : ' – vakten syntes inte i läget'}`);
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
