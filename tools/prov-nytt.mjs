// Prov för 1.1-förslagen (rapporten 19 dec): node tools/prov-nytt.mjs [sv|en|de…]
// Pim faller (a5), vakten faller (a1), vapnet utvecklas (s2), relik (s6), Djupet (s4), «Välj åt mig» (m6),
// vapenlistan (u4), Krypboken (s3), relikhyllan, Glimmerpungen (p2), provborren (p3), uppdragen (s1), övergången (a4).
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv', W = 390, H = 844;
const PORT = 9481 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required'] });
const pg = await (await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3 })).newPage();
const errs = [];
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/burrowbright.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[],"topp":[]}' }));
let n = 0;
const shot = async (namn, vant = 300) => { await pg.waitForTimeout(vant); await pg.screenshot({ path: `shots/nytt-${lang}-${String(++n).padStart(2, '0')}-${namn}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const kontroll = (ok, s) => { if (!ok) errs.push('KONTROLL: ' + s); else console.log('✓ ' + s); };
const tapZon = async (id) => {
  const p = await ev((id) => { const V = window.__V, r = document.getElementById('spel').getBoundingClientRect(), z = window.__zon?.(id); return z ? [(z.x + z.w / 2) * r.width / V.W, (z.y + z.h / 2) * r.height / V.H] : null; }, id);
  if (!p) { errs.push('saknar zon ' + id); return false; }
  await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(150); return true;
};
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => !!window.__G, null, { timeout: 20000 });
// en spelare som kommit en bit
await ev(() => { const S = window.__S; Object.assign(S, { glimmer: 120, djupast: 12, besegrad: 12, dyk: 30, klaraDyk: 25 }); S.stugor.smedja = 3; S.stugor.stall = 1; S.guide.klar = true; S.erbj.ladaSedd = true; S.sett.forbered = true; S.val.bagge = 'bumle'; S.baggXp.bumle = 390; while (window.__R.namn) window.__stang(); });

await pg.waitForTimeout(400);
// a4: hoppet ner (GRÄV! → förberedelsen finns, dyk_start)
await tapZon('grav'); await shot('forbered');
await tapZon('dyk_start'); await shot('hopp', 200);
await pg.waitForFunction(() => window.__G.var === 'dyk' && window.__D.vapen, null, { timeout: 8000 }).catch(() => {});
await shot('oppnas', 100);
kontroll(await ev(() => window.__G.var === 'dyk'), 'övergången slutar i grottan');
// u4: vapenlistan
await ev(() => { const D = window.__D; D.vapen.rotter = { n: 5, cd: 0 }; D.egen.pansar = 1; D.vapen.sten = { n: 3, cd: 0 }; });
await pg.waitForTimeout(200); for (let i = 0; i < 20 && (await ev(() => window.__R.namn)) === 'val'; i++) { await tapZon('kort0'); await pg.waitForTimeout(300); }
for (let i = 0; i < 5 && (await ev(() => window.__R.namn)) !== 'platser'; i++) {
  await pg.waitForFunction(() => !window.__G.over && (!window.__R.namn || window.__R.namn === 'val'), null, { timeout: 4000 }).catch(() => {});
  if ((await ev(() => window.__R.namn)) === 'val') { await tapZon('kort0'); await pg.waitForTimeout(300); continue; }
  await pg.waitForTimeout(150); await tapZon('platser'); await pg.waitForTimeout(150);
}
await shot('platser');
kontroll(await ev(() => window.__R.namn === 'platser'), 'platserna öppnar listan');
await ev(() => window.__stang());
// s2 + s6: kistan utvecklar Taggrötter och ger en relik (var tionde)
await ev(() => { const D = window.__D, S = window.__S; S.elitKistor = 9; D.plock.push({ typ: 'kista', x: D.pim.x + 2, y: D.pim.y, v: 1 }); });
await shot('kista-evo', 500);
kontroll(await ev(() => window.__D.vapen.rotter.evo === true), 'Taggrötter blev Törnemantel');
kontroll(await ev(() => window.__S.reliker.length === 1), 'en relik hittad');
await shot('evo-strid', 1500);
// a3: nivå
await ev(() => { window.__D.xp = 999; window.__D.plock.push({ typ: 'gl', st: 0, x: window.__D.pim.x, y: window.__D.pim.y, v: 1 }); });
await shot('niva', 150);
for (let i = 0; i < 40; i++) { const r = await ev(() => window.__R.namn); if (!r) break; if (r === 'val') await tapZon('kort0'); await pg.waitForTimeout(250); }
// a1: vakten faller
await ev(() => { window.__D.t = window.__D.lagerTid - 1; });
for (let i = 0; i < 20; i++) { const [r, v] = await ev(() => [window.__R.namn, !!window.__D.vakt]); if (v && !r) break; if (r === 'val') await tapZon('kort0'); await pg.waitForTimeout(400); }
await shot('vakt-pil', 100);
await ev(() => { if (window.__D.vakt) window.__D.vakt.hp = 0; });
await shot('vakt-blink', 200); await shot('vakt-spricker', 500);
for (let i = 0; i < 30; i++) { const r = await ev(() => window.__R.namn); if (r === 'djup') break; if (r === 'val') await tapZon('kort0'); await pg.waitForTimeout(400); }
await shot('djup');
// s4: Djupet efter lager 12
await ev(() => { window.__stang(); window.__D.lager = 12; window.__visa('djup', { lager: 12 }); });
await shot('djup-12');
await tapZon('djupare'); await shot('djupet-13', 1500);
kontroll(await ev(() => window.__D.lager === 13), 'lager 13 i Djupet');
// Carl 19 dec: ras när Pim står still, spottare och fler kryp från lager 2
await ev(() => { while (window.__R.namn) window.__stang(); const D = window.__D; D.val = null; D.valKo = 0; D.laget = 'spel'; D.pim.hp = D.pim.max = 99999; D.rasCd = 0.2; D.stilla = 5; });
for (let i = 0; i < 20 && !(await ev(() => window.__D.ras.length > 0)); i++) await pg.waitForTimeout(150);
await shot('ras-varning', 250);
kontroll(await ev(() => window.__D.ras.length >= 2), 'raset faller (flera stenar när Pim står still)');
await pg.waitForTimeout(1200);
await shot('ras-landat', 50);
kontroll(await ev(() => (window.__D.skadaKalla.ras || 0) > 0), 'raset träffar den som står still');
// a5: Pim faller
await ev(() => { while (window.__R.namn) window.__stang(); const D = window.__D; D.val = null; D.valKo = 0; D.laget = 'spel'; D.pim.hp = 0; });
await shot('faller-1', 300); await shot('faller-2', 500); await shot('faller-3', 400);
for (let i = 0; i < 10 && (await ev(() => window.__R.namn)) !== 'slut'; i++) await pg.waitForTimeout(300);
await shot('slut-foll', 1500);
kontroll(await ev(() => window.__R.namn === 'slut' && !window.__R.data.res.hemma), 'resultatet efter fallet');
kontroll(await ev(() => (window.__S.bok.kryp && Object.keys(window.__S.bok.kryp).length > 0)), 'Krypboken fick kryp');
// u2: köp direkt i resultatet
const fore = await ev(() => window.__S.glimmer);
const forsta = await ev(() => window.__zon?.('tillbyn') && (window.__G && true));
await ev(() => { window.__S.glimmer += 500; });
await shot('slut-rad', 200);
const rad = await ev(() => { const z = (window.__zon && ['rad_kok_nos', 'rad_kok_liv', 'rad_kok_ljus', 'rad_kok_fart'].find((id) => window.__zon(id))); return z || null; });
if (rad) { await tapZon(rad); kontroll(await ev((f) => window.__S.glimmer < f + 500, fore), 'köpte direkt i resultatet (' + rad + ')'); }
await tapZon('tillbyn'); await shot('byn', 600);
while (await ev(() => window.__R.namn)) await ev(() => window.__stang());
// s1: uppdragen och p2: Glimmerpungen
await ev(() => { const S = window.__S; S.glimmer = 10; S.sett.pungDag = ''; window.__visa('stuga', { k: 'kok' }); });
await shot('kok');
await tapZon('kok_skada'); await shot('saknas', 300);
kontroll(await ev(() => window.__R.namn === 'saknas'), 'Glimmerpungen när glimret inte räcker');
await tapZon('saknas_nej'); await shot('kok-igen', 300);
kontroll(await ev(() => window.__R.namn === 'stuga'), 'köket kommer tillbaka efter «Inte nu»');
await ev(() => { const u = window.__S.uppdrag; u.lista.forEach((x) => { x.n = x.mal; }); }); await pg.waitForTimeout(200);
for (const i of [0, 1, 2]) { await tapZon('upp_' + i); await pg.waitForTimeout(150); } await shot('kok-kista', 400);
kontroll(await ev(() => window.__S.extraKort === 1), 'alla tre uppdragen ger kistan');
while (await ev(() => window.__R.namn)) await ev(() => window.__stang());
// s3: Krypboken, s6: relikhyllan, s5: stallet
await ev(() => { window.__S.bok.kryp.mask = 120; window.__visa('bok'); }); await shot('bok');
await tapZon('bok_mask'); kontroll(await ev(() => window.__S.bok.tagna.mask === 1), 'Krypboken ger glimmer vid 100');
await ev(() => { while (window.__R.namn) window.__stang(); window.__visa('reliker'); }); await shot('reliker');
await ev(() => { while (window.__R.namn) window.__stang(); window.__visa('stuga', { k: 'stall' }); }); await shot('stall');
// m6: gratiskorten och «Välj åt mig»
await ev(() => { while (window.__R.namn) window.__stang(); window.__S.extraKort = 0; window.__dyk({ lager: 4 }); });
await shot('gratis', 400);
await tapZon('valj_at_mig'); await shot('efter-valj-at-mig', 800);
kontroll(await ev(() => !window.__R.namn && window.__D.gratis === 0), '«Välj åt mig» tog alla gratiskort');
// p3: provborren
await ev(() => { window.__D.aktiv = false; window.__G.var = 'byn'; const S = window.__S; S.erbj.borr = false; S.prov = null; S.besegrad = 4; while (window.__R.namn) window.__stang(); });
await ev(() => window.__visa('slut', { res: { hemma: true, glimmer: 10, lager: 4, tid: 100, kryp: 10, niva: 3 } })); await pg.waitForTimeout(300);
await tapZon('tillbyn'); await shot('prov-borr', 400);
kontroll(await ev(() => window.__S.prov?.kvar === 1), 'provborren erbjuden');
await ev(() => { while (window.__R.namn) window.__stang(); window.__dyk({ lager: 1 }); });
kontroll(await ev(() => window.__D.borr === 'kristall'), 'dykningen görs med Kristallborren');
await shot('prov-dyk', 1500);

console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'inga fel');
await br.close(); srv.close();
