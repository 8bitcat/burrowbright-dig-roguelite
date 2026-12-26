try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// 📈 p6: Product Page Optimization (PPO) för Burrowbright via App Store Connect API. Testet «Rubriker»: samma
// skärmbilder som originalet men med en rubrik i spelets pixeltypsnitt (app/store/rubrik, tools/storerubrik.mjs).
// Hälften av besökarna i en-US och sv ser varianten; övriga språk visar originalet. Apple granskar varianten först.
// Respekterar D:\GamesProjects\_lock\asc-paus.json (delad nyckel, timkvot). Laddar upp en bild i taget.
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut.
//   node app/tools/asc-ppo.mjs lista    testerna och deras läge
//   node app/tools/asc-ppo.mjs skapa    skapa testet med variant och bilder (byter Apples kopierade originalbilder)
//   node app/tools/asc-ppo.mjs skicka   skicka testet till granskning i ett eget inskick
//   node app/tools/asc-ppo.mjs starta   starta ett godkänt test
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6849147299';
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const PAUS = 'D:/GamesProjects/_lock/asc-paus.json';
const RUBRIK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'store', 'rubrik');
const NAMN = 'Rubriker';
const LOKALER = { 'en-US': 'en', sv: 'sv' };   // App Store-språk → mapp i app/store/rubrik
const SET = { APP_IPHONE_67: 'iphone69', APP_IPHONE_65: 'iphone65', APP_IPAD_PRO_3GEN_129: 'ipad' };
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const vila = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function ventaPaus() {
  try { const { till } = JSON.parse(fs.readFileSync(PAUS, 'utf8')); const kvar = till - Date.now(); if (kvar > 0) { console.log(`  (ASC-paus till ${new Date(till).toISOString()} – väntar)`); await vila(kvar + 1000); } } catch { /* ingen paus */ }
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body, forsok = 0) {
  await ventaPaus();
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  if (r.status === 429 && forsok < 4) { const s = 300 * (forsok + 1); console.log(`  (Apple: 429 – väntar ${s} s)`); await vila(s * 1000); return call(method, p, body, forsok + 1); }
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
  await vila(400);   // lugn takt
  return j;
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const rel = (type, id) => ({ data: { type, id } });

async function laddaUppBild(setId, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/appScreenshots', { data: { type: 'appScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { appScreenshotSet: rel('appScreenshotSets', setId) } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen av ${fileName}: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/appScreenshots/${r.data.id}`, { data: { type: 'appScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
}
const tester = () => alla(`/v1/apps/${APP}/appStoreVersionExperimentsV2?limit=50`);

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista') for (const e of await tester()) console.log(`${e.attributes.name}: ${e.attributes.state} · ${e.attributes.trafficProportion} % · start ${e.attributes.startDate || '–'} (${e.id})`);
if (cmd === 'skapa') {
  let e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) { e = (await call('POST', '/v2/appStoreVersionExperiments', { data: { type: 'appStoreVersionExperiments', attributes: { name: NAMN, platform: 'IOS', trafficProportion: 50 }, relationships: { app: rel('apps', APP) } } })).data; console.log(`+ test ${NAMN} (${e.id})`); }
  const beh = await alla(`/v2/appStoreVersionExperiments/${e.id}/appStoreVersionExperimentTreatments`);
  let t = beh[0];
  if (!t) { t = (await call('POST', '/v1/appStoreVersionExperimentTreatments', { data: { type: 'appStoreVersionExperimentTreatments', attributes: { name: NAMN }, relationships: { appStoreVersionExperimentV2: rel('appStoreVersionExperiments', e.id) } } })).data; console.log(`+ variant (${t.id})`); }
  const lok = await alla(`/v1/appStoreVersionExperimentTreatments/${t.id}/appStoreVersionExperimentTreatmentLocalizations`);
  for (const [locale, mapp] of Object.entries(LOKALER)) {
    let l = lok.find((x) => x.attributes.locale === locale);
    if (!l) { l = (await call('POST', '/v1/appStoreVersionExperimentTreatmentLocalizations', { data: { type: 'appStoreVersionExperimentTreatmentLocalizations', attributes: { locale }, relationships: { appStoreVersionExperimentTreatment: rel('appStoreVersionExperimentTreatments', t.id) } } })).data; console.log(`  + ${locale}`); }
    const sets = await alla(`/v1/appStoreVersionExperimentTreatmentLocalizations/${l.id}/appScreenshotSets`);
    for (const [typ, prefix] of Object.entries(SET)) {
      const filer = [1, 2, 3, 4, 5].map((n) => path.join(RUBRIK, mapp, `${prefix}-${n}.png`));
      const set = sets.find((s) => s.attributes.screenshotDisplayType === typ)
        || (await call('POST', '/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: typ }, relationships: { appStoreVersionExperimentTreatmentLocalization: rel('appStoreVersionExperimentTreatmentLocalizations', l.id) } } })).data;
      const har = await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots`);
      const klara = har.filter((s) => filer.some((f) => s.attributes.fileName === path.basename(f)));
      if (klara.length === filer.length && har.length === filer.length) { console.log(`  ${locale} ${typ}: redan klar`); continue; }
      for (const s of har) await call('DELETE', `/v1/appScreenshots/${s.id}`);   // Apples kopior av originalet (eller halvfärdig körning)
      for (const f of filer) { await laddaUppBild(set.id, f); console.log(`  ${locale} ${typ}: ${path.basename(f)}`); }
    }
  }
  console.log('klart – skicka varianten till granskning med: node app/tools/asc-ppo.mjs skicka');
}
if (cmd === 'starta') {
  const e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) throw new Error('inget test ' + NAMN);
  await call('PATCH', `/v2/appStoreVersionExperiments/${e.id}`, { data: { type: 'appStoreVersionExperiments', id: e.id, attributes: { started: true } } });
  console.log(`✓ ${NAMN} startat`);
}
if (cmd === 'skicka') {
  const e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) throw new Error('inget test ' + NAMN);
  if (e.attributes.state !== 'PREPARE_FOR_SUBMISSION') { console.log(`${NAMN}: ${e.attributes.state} – inget att skicka`); process.exit(0); }
  const rs = (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', APP) } } })).data;
  try {
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), appStoreVersionExperimentV2: rel('appStoreVersionExperiments', e.id) } } });
    await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { submitted: true } } });
    console.log(`✓ ${NAMN} inskickat till granskning (${rs.id})`);
  } catch (err) {
    try { await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { canceled: true } } }); } catch { /* tomt utkast får ligga */ }
    throw err;
  }
}
