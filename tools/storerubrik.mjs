// p6 (rapporten 19 dec): App Store-bilder med en kort rubrik i spelets eget pixeltypsnitt, den ljusaste striden först
// och ingen kortruta i mörker. Bygger på råbilderna från tools/storebilder.mjs (kör den först).
//   node tools/storerubrik.mjs [en|sv|…|alla] [iphone69|iphone65|ipad]
//   → app/store/rubrik/<språk>/<enhet>-N.png (samma mått som råbilderna). Används i ett PPO-test efter släppet.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = process.argv[2] === 'alla' || !process.argv[2] ? ALLA : [process.argv[2]];
const ENHETER = process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
// råbilderna: 1 svärmen i kristallgrottan, 2 vakten, 3 kortvalet (tas inte med), 4 byn, 5 smedjan, 6 lagerkartan
const ORDNING = [1, 4, 2, 5, 6];
const RUBRIK = {
  en: ['Drag: the drill does the rest', 'Build up the mole village', 'Twelve layers, four guardians', 'Upgrade drills and beetles', 'How deep can you dig?'],
  sv: ['Dra: borren gör resten', 'Bygg ut mullvadsbyn', 'Tolv lager, fyra vakter', 'Bygg om borrar och baggar', 'Hur djupt kommer du?'],
  de: ['Ziehen: der Bohrer macht den Rest', 'Bau das Maulwurfsdorf aus', 'Zwölf Schichten, vier Wächter', 'Bohrer und Käfer verbessern', 'Wie tief gräbst du?'],
  fr: ['Glisse : la foreuse fait le reste', 'Agrandis le village des taupes', 'Douze couches, quatre gardiens', 'Améliore foreuses et scarabées', "Jusqu'où creuseras-tu ?"],
  es: ['Arrastra: el taladro hace el resto', 'Amplía la aldea de los topos', 'Doce capas, cuatro guardianes', 'Mejora taladros y escarabajos', '¿Hasta dónde cavarás?'],
  it: ['Trascina: la trivella fa il resto', 'Amplia il villaggio delle talpe', 'Dodici strati, quattro guardiani', 'Migliora trivelle e scarabei', 'Quanto in fondo scaverai?'],
  pt: ['Arraste: a broca faz o resto', 'Amplie a vila das toupeiras', 'Doze camadas, quatro guardiões', 'Melhore brocas e besouros', 'Até onde você cava?'],
  nl: ['Sleep: de boor doet de rest', 'Bouw het mollendorp uit', 'Twaalf lagen, vier bewakers', 'Verbeter boren en kevers', 'Hoe diep graaf jij?'],
  da: ['Træk: boret klarer resten', 'Byg muldvarpebyen ud', 'Tolv lag, fire vogtere', 'Opgrader bor og biller', 'Hvor dybt kommer du?'],
  nb: ['Dra: boret gjør resten', 'Bygg ut føflekkbyen', 'Tolv lag, fire voktere', 'Oppgrader bor og biller', 'Hvor dypt kommer du?'],
  fi: ['Vedä: pora hoitaa loput', 'Rakenna myyräkylää', 'Kaksitoista kerrosta, neljä vartijaa', 'Paranna poria ja kovakuoriaisia', 'Kuinka syvälle pääset?'],
  pl: ['Przeciągnij: wiertło zrobi resztę', 'Rozbuduj wioskę kretów', 'Dwanaście warstw, czterech strażników', 'Ulepszaj wiertła i żuki', 'Jak głęboko dokopiesz?'],
  tr: ['Sürükle: matkap gerisini yapar', 'Köstebek köyünü büyüt', 'On iki katman, dört bekçi', 'Matkapları ve böcekleri geliştir', 'Ne kadar derine inebilirsin?'],
  id: ['Geser: bor mengurus sisanya', 'Bangun desa tikus tanah', 'Dua belas lapisan, empat penjaga', 'Tingkatkan bor dan kumbang', 'Seberapa dalam kamu menggali?'],
  ms: ['Seret: gerudi buat selebihnya', 'Besarkan kampung tikus mondok', 'Dua belas lapisan, empat penjaga', 'Naik taraf gerudi dan kumbang', 'Sedalam mana kamu boleh gali?'],
};
const PORT = 9400 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage();
await pg.goto(`http://127.0.0.1:${PORT}/tools/ikon.html`).catch(() => {});
const fel = [];
for (const lang of SPRAK) for (const enh of ENHETER) {
  const ut = path.join(ROOT, 'app', 'store', 'rubrik', lang);
  fs.mkdirSync(ut, { recursive: true });
  for (let i = 0; i < ORDNING.length; i++) {
    const src = `/app/store/skarmbilder/${lang}/${enh}-${ORDNING[i]}.png`;
    if (!fs.existsSync(path.join(ROOT, src))) { fel.push('saknas ' + src); continue; }
    const res = await pg.evaluate(async ({ src, rubrik }) => {
      const F = await import('/js/font.js');
      if (!F.known(rubrik.replace(/ /g, ''))) return { fel: 'tecken saknas: ' + rubrik };
      const img = new Image(); img.src = src; await img.decode();
      const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(img, 0, 0);
      const s = Math.max(6, Math.floor(W / 150)), band = Math.round(H * 0.16), rader = F.wrap(rubrik, W * 0.9 / s);
      g.fillStyle = '#261b2c'; g.fillRect(0, 0, W, band);
      g.fillStyle = '#d8a030'; g.fillRect(0, band, W, s * 2); g.fillStyle = '#5a3d2b'; g.fillRect(0, band + s * 2, W, s);
      const lh = 12 * s, y0 = Math.round((band - rader.length * lh) / 2 + s);
      rader.forEach((r, k) => F.text(g, r, W / 2, y0 + k * lh, { align: 'c', color: '#fff0a0', shadow: '#a87020', scale: s }));
      return { data: c.toDataURL('image/png') };
    }, { src, rubrik: RUBRIK[lang][i] });
    if (res.fel) { fel.push(`${lang} ${enh} ${i + 1}: ${res.fel}`); continue; }
    fs.writeFileSync(path.join(ut, `${enh}-${i + 1}.png`), Buffer.from(res.data.split(',')[1], 'base64'));
  }
  console.log(`✓ ${lang} ${enh}`);
}
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
await br.close(); srv.close();
