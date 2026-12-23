// Kontaktarket för utbyggnadens grafik: node tools/ark-ny.mjs → tools/out/ark-ny.png
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'node:fs';
const PORT = 9600 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch(); fs.mkdirSync('tools/out', { recursive: true });
const pg = await br.newPage({ viewport: { width: 1560, height: 1500 } }); pg.on('pageerror', (e) => console.log(e.message)); pg.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await pg.goto(`http://127.0.0.1:${PORT}/tools/ark-ny.html`); await pg.waitForFunction('window.__klar', null, { timeout: 20000 }); await pg.screenshot({ path: 'tools/out/ark-ny.png' });
await br.close(); srv.close();
