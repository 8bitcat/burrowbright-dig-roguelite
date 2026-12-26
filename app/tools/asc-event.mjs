try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Händelsen i App Store (In-App Event, rapporten p7) för Burrowbright via API. Händelsen syns på produktsidan och i sökresultaten.
// Mönster: mobilfabriken/app/tools/asc-event.mjs. Länken burrowbright://topp öppnar veckans topplista (js/main.js, självuppdatering 1.1.1;
// URL-schemat finns i Info.plist sedan 1.0, äldre spelpaket öppnar bara appen).
// Nyckeln (94H7H2CY53, App Manager) läses bara för att signera anropen och skrivs aldrig ut.
//   node app/tools/asc-event.mjs lage              händelserna och deras läge
//   node app/tools/asc-event.mjs skapa             skapa/uppdatera händelsen, texterna och tiderna
//   node app/tools/asc-event.mjs bilder            kortet (1920×1080) och sidan (1080×1920) per språk ur app/store/event/glodkarnan/
//   node app/tools/asc-event.mjs skicka            skicka händelsen till App Review (en händelse avbryter inte PPO-testet)
// Bilderna görs med node tools/eventbilder.mjs alla. Apple: inga emojier i texterna.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6849147299';
const APPMAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n - 60, exp: n + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// App Store-språk → bildmapp (app/store/event/glodkarnan/<mapp>/, samma språk som spelet)
const BILDMAPP = { 'en-US': 'en', sv: 'sv', 'de-DE': 'de', 'fr-FR': 'fr', 'es-ES': 'es', it: 'it', 'pt-BR': 'pt', 'nl-NL': 'nl', da: 'da', no: 'nb', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', ms: 'ms' };
// Händelsen bygger på det som finns i 1.1: dagens dykning (samma grotta för alla, ett försök per dag), veckans topplista
// (börjar om på måndag) och Kärnhjärtat, vakten på lager 12 i den glödande kärnan. Namnen är spelets egna översättningar.
// Rapporten kallade den «Glödkungen vaknar», men ingen vakt heter så i spelet, så den heter efter Kärnhjärtat (BESLUT.md).
// text per språk: [namn ≤30, kort ≤50, lång ≤120]
const E = {
  ref: 'The Core Heart Awakens', lank: 'burrowbright://topp', badge: 'COMPETITION', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
  publish: '2026-12-22T08:00:00Z', start: '2026-12-26T08:00:00Z', slut: '2027-01-25T08:00:00Z',
  text: {
    'en-US': ['The Core Heart Awakens', 'Dig the daily dive and climb the weekly top list', 'A new cave every day, the same for everyone. Dig deepest to top the weekly list. Can you reach the Core Heart?'],
    sv: ['Kärnhjärtat vaknar', 'Gräv i dagens dykning och klättra på topplistan', 'En ny grotta varje dag, samma för alla. Gräv djupast och toppa veckans topplista. Når du ner till Kärnhjärtat?'],
    'de-DE': ['Das Kernherz erwacht', 'Grab im Tagesabstieg und klettere in der Topliste', 'Jeden Tag eine neue Höhle, gleich für alle. Grab am tiefsten, führe die Wochen-Topliste an. Erreichst du das Kernherz?'],
    'fr-FR': ['Le Cœur du noyau s\'éveille', 'Creuse la plongée du jour et grimpe au classement', 'Une nouvelle grotte chaque jour, la même pour tous. Creuse le plus profond du Top de la semaine. Atteindras-tu le Cœur ?'],
    'es-ES': ['Despierta el Corazón', 'Cava en la inmersión diaria y sube en el top', 'Una cueva nueva cada día, la misma para todos. Cava más hondo y lidera el top semanal. ¿Llegarás al Corazón del núcleo?'],
    it: ['Il Cuore del Nucleo si sveglia', 'Scava ogni giorno e scala la classifica', 'Una grotta nuova ogni giorno, uguale per tutti. Scava più a fondo e guida la classifica settimanale. Arrivi al Cuore?'],
    'pt-BR': ['O Coração do Núcleo desperta', 'Cave no mergulho do dia e suba no ranking', 'Uma caverna nova todo dia, a mesma para todos. Cave mais fundo e lidere o ranking semanal. Chega ao Coração do Núcleo?'],
    'nl-NL': ['Het Kernhart ontwaakt', 'Graaf in de dagduik en klim in de weektoplijst', 'Elke dag een nieuwe grot, dezelfde voor iedereen. Graaf het diepst en win de weektoplijst. Haal jij het Kernhart?'],
    da: ['Kernehjertet vågner', 'Grav i dagens dykning og klatr på ugens topliste', 'En ny grotte hver dag, den samme for alle. Grav dybest og tag toppen af ugens topliste. Når du ned til Kernehjertet?'],
    no: ['Kjernehjertet våkner', 'Grav i dagens dykk og klatre på ukens toppliste', 'En ny grotte hver dag, den samme for alle. Grav dypest og ta toppen av ukens toppliste. Når du ned til Kjernehjertet?'],
    fi: ['Ytimen sydän herää', 'Kaiva päivän sukelluksessa ja nouse listalla', 'Uusi luola joka päivä, sama kaikille. Kaiva syvimmälle ja nouse viikon huippulistan kärkeen. Pääsetkö Ytimen sydämeen?'],
    pl: ['Serce Jądra się budzi', 'Kop w dziennym zejściu i pnij się w rankingu', 'Nowa jaskinia co dzień, ta sama dla wszystkich. Kop najgłębiej i prowadź na liście tygodnia. Dotrzesz do Serca Jądra?'],
    tr: ['Çekirdek Kalbi uyanıyor', 'Günün dalışında kaz, haftalık listede yüksel', 'Her gün yeni mağara, herkes için aynı. En derine kaz, haftalık listede zirveye çık. Çekirdek Kalbi\'ne ulaşır mısın?'],
    id: ['Jantung Inti terbangun', 'Gali di penyelaman harian dan naik peringkat', 'Gua baru tiap hari, sama untuk semua. Gali paling dalam dan puncaki peringkat mingguan. Bisakah kamu capai Jantung Inti?'],
    ms: ['Jantung Teras terjaga', 'Gali dalam penyelaman harian dan naik carta', 'Gua baharu tiap hari, sama untuk semua. Gali paling dalam dan teratas carta mingguan. Bolehkah anda capai Jantung Teras?'],
  },
};
for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
  if (/\p{Extended_Pictographic}/u.test(n + k + lang)) throw new Error(`${l}: emoji i texten`);
  if (!BILDMAPP[l]) throw new Error(`okänt språk ${l}`);
}
if ((Date.parse(E.slut) - Date.parse(E.start)) / 864e5 > 31) throw new Error('högst 31 dagar');

const finns = async () => (await alla(`/v1/apps/${APP}/appEvents?limit=50`)).find((x) => x.attributes.referenceName === E.ref);
const [, , cmd] = process.argv;
if (!cmd) console.log('node app/tools/asc-event.mjs lage | skapa | bilder | skicka');
if (cmd === 'lage') {
  for (const e of await alla(`/v1/apps/${APP}/appEvents?limit=50`)) {
    const lok = await alla(`/v1/appEvents/${e.id}/localizations?limit=50`);
    let bilder = 0;
    for (const l of lok) bilder += (await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)).length;
    const s = e.attributes.territorySchedules?.[0];
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge, e.attributes.deepLink, JSON.stringify(s ? { publish: s.publishStart, start: s.eventStart, slut: s.eventEnd, länder: s.territories?.length } : {}), `${lok.length} språk, ${bilder} bilder`);
  }
}
if (cmd === 'skapa') {
  const terr = (await alla('/v1/territories?limit=200')).map((t) => t.id).filter((t) => t !== 'CHN');   // appen finns inte i Kina
  let ev = await finns();
  const attrs = { referenceName: E.ref, deepLink: E.lank, badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
    territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
  await steg('händelsen', async () => {
    if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
    ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
    return `skapad ${ev.id} (${terr.length} länder)`;
  });
  if (ev) {
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [locale, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const mapp = path.join(APPMAPP, 'store', 'event', 'glodkarnan');
  const ev = await finns();
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  for (const l of await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`)) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, f = path.join(mapp, BILDMAPP[loc] || 'en', fil);
      await steg(`  ${loc} ${typ}`, async () => {
        if (!fs.existsSync(f)) throw new Error(`saknas: ${f} – kör node tools/eventbilder.mjs alla`);
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  const ev = await finns();
  if (!ev) throw new Error('händelsen finns inte');
  await steg('händelsen → App Review', async () => {
    // Apple tillåter ett öppet utkast per plattform: ett som inte skickats än (READY_FOR_REVIEW) används i stället för ett nytt
    const utkast = (await get(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW&limit=5`)).data?.[0];
    const sub = utkast ? { data: utkast } : await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
