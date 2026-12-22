// Kontaktkartor över all grafik: node tools/ark.mjs → tools/out/ark-<figur|vakt|sak|hus>.png
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'node:fs';
const PORT = 9600 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch(); fs.mkdirSync('tools/out', { recursive: true });
await Promise.all([['figur', 1000], ['vakt', 1050], ['sak', 900], ['hus', 1000]].map(async ([d, h]) => { const pg = await br.newPage({ viewport: { width: 1560, height: h } }); pg.on('pageerror', (e) => console.log(d, e.message)); await pg.goto(`http://127.0.0.1:${PORT}/tools/ark.html?del=${d}&h=${h}`); await pg.waitForFunction(() => window.__klar, null, { timeout: 15000 }).catch(() => console.log(d, 'inte klar')); await pg.screenshot({ path: `tools/out/ark-${d}.png` }); }));
await br.close(); srv.close();
