// Röktest av det färdiga paketet (app/www), det som går ut som självuppdatering: node tools/www-prov.mjs
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((q, s) => { let p = new URL(q.url, 'http://x').pathname; if (p === '/') p = '/index.html'; fs.readFile('app/www' + p, (e, d) => { if (e) console.log('404', p); s.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); s.end(e ? '' : d); }); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 390, height: 844 } }); let fel = 0; pg.on('pageerror', (e) => { fel++; console.log('FEL', e.message); });
await pg.route(/8bitcat\.io/, (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=en`); await pg.waitForFunction(() => !!window.__G); await pg.waitForTimeout(600);
for (const l of [1, 4, 7, 10]) { await pg.evaluate((x) => { while (window.__R.namn) window.__stang(); window.__dyk({ lager: x }); }, l); await pg.waitForTimeout(1200); }
console.log(fel ? 'FEL' : '✓ paketet startar och alla fyra grottorna ritas'); await br.close(); srv.close();
