// Mäter att utbyggnadens texter får plats på en rad i alla språk: node tools/bredd.mjs  (390 och 375 punkter breda skärmar)
import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const srv = await startServer(9600 + Math.floor(Math.random() * 300)), port = srv.address().port, br = await chromium.launch(); let fel = 0;
for (const W of [390, 375]) for (const l of ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']) {
  const pg = await br.newPage({ viewport: { width: W, height: 844 } }); await pg.route(/8bitcat\.io/, (r) => r.fulfill({ status: 503, body: '' }));
  await pg.goto(`http://127.0.0.1:${port}/?lang=${l}`); await pg.waitForFunction(() => !!window.__G);
  const ut = await pg.evaluate(async () => {
    const { textW, V } = await import('/js/skarm.js'), D = await import('/js/data.js'), { T } = await import('/js/sprak.js'), iw = Math.min(240, V.W - 12) - 20, ut = [];
    const k = (var_, s, max) => { const w = textW(s); if (w > max) ut.push(`${var_}: «${s}» ${w}/${max}`); };
    for (const [n, b] of Object.entries(D.BAGGAR)) if (n !== 'ingen') { k('stall', T(b.text), iw - 21 - 54); k('stallnamn', T(b.namn), iw - 80); }
    for (const x of [D.BAGGAR, D.LAMPOR, D.BORRAR]) for (const b of Object.values(x)) { k('förbered', T(b.text), iw); k('förberednamn', T(b.namn), iw - 22 - 62); }
    for (const x of Object.values(D.MATSACK)) k('mat', T(x.text), Math.floor((iw - 4) / 3) - 4);
    for (const x of Object.values(D.GANGAR)) k('gång', T(x.namn) + ' II', iw - 40);
    for (const x of Object.values(D.FOSSIL)) { k('fossil', T(x.text), iw - 6); k('hel', T(['{0} is complete! Take it to the hut.', ''], T(x.namn)), 232 - 18); }
    for (const x of Object.values({ ...D.GANGAR, ...D.VAPEN, ...D.EGEN, ...D.LAMPOR, ...D.BORRAR })) k('nästa', T(['Next day you dig: {0}', 'Nästa dag du gräver: {0}'], T(x.namn)), 232 - 18);
    k('gångar-knapp', T(['Tunnel', 'Gångar']), 36); k('öppnar', T(['Opens after {0} days dug', 'Öppnar efter {0} grävda dagar'], 21), iw - 26); k('montera', T(['Assemble for {0}', 'Montera för {0}'], 3300), 150);
    k('matsäck', T(['Lunch box, one dive', 'Matsäck, en dykning']), iw - 50); k('sidogångar', T(['Tunnels', 'Sidogångar']), Math.floor(iw / 2) - 8); k('gå in', T(['Enter', 'Gå in']), 70); k('molly', T(['Molly: Good luck, dear!', 'Molly: Lycka till, vännen!']), 180);
    k('bitar', T(['No more pieces today. Dig tomorrow for new ones!', '']), iw * 2 - 30);
    return ut;
  });
  for (const x of ut) { fel++; console.log(W, l, x); } await pg.close();
}
console.log(fel ? `${fel} för långa` : 'ALLT FÅR PLATS'); await br.close(); srv.close(); process.exit(fel ? 1 : 0);
