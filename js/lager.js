// Burrowbright – det som sparas (localStorage), ekonomin i byn, svit, dagens gåva, svampboden och köpen.
import { STUGOR, KOK, BORRSTEG, GAVOR, LAMPOR, BAGGAR, BORRAR, VAPEN, EGEN, STARTLAGER, KOP, GANGAR, GANG, BLANDNING, FOSSIL, FOSSIL_LAS, fossilTak, MATSACK, MATSACK_LAS, matsackKost, MOLLY_LAS, DAGNYTT, lagerLon } from './data.js';

const NYCKEL = 'burrowbright.spar';
const DAG = 864e5;
const NAMN1 = ['Brave', 'Sleepy', 'Lucky', 'Tiny', 'Sunny', 'Mossy', 'Dusty', 'Merry', 'Gentle', 'Quick', 'Cozy', 'Bright'];
const NAMN2 = ['Mole', 'Digger', 'Burrower', 'Pebble', 'Root', 'Lamp', 'Beetle', 'Truffle', 'Acorn', 'Clover'];

function ny() {
  return {
    v: 1, skapad: Date.now(), glimmer: 0,
    stugor: { kok: 1, bod: 1, smedja: 0, stall: 0 },
    kok: { liv: 0, skada: 0, fart: 0, nos: 0, glimmer: 0, ljus: 0 },
    borrsteg: { stal: 0, rot: 0, glod: 0, kristall: 0, ben: 0 },
    val: { borr: 'stal', lampa: 'sprackla', bagge: 'ingen', start: 1 },
    djupast: 0, besegrad: 0, dyk: 0, klaraDyk: 0, doda: 0, glimmerTot: 0, basta: { lager: 0, tid: 0, kryp: 0 },
    svit: { n: 0, sista: '', bast: 0, forlat: '' },
    gava: { i: 0, sista: '' },
    bod: { t: Date.now() - 2 * 3600e3, fullSedd: false },
    kop: { own: {}, tx: [] },
    erbj: { lada: 0, ladaSedd: false, bod: false, borr: false },
    dagens: { datum: '', gjord: false, lager: 0, poang: 0 },
    guide: { steg: 0, klar: false },
    dagar: [], glada: 0, nick: '', ljud: { musik: 0.7, ljud: 1 }, sett: {},
    ab: Math.random() < 0.5 ? 'a' : 'b',   // G4: A/B-variant per installation (b får Grävarlådan efter 2 dykningar, a efter 3)
    uppdrag: { datum: '', lista: [], kista: false },          // s1 Mormors uppdrag
    bok: { kryp: {}, vakt: {}, tagna: {} },                    // s3 Krypboken
    baggXp: {}, reliker: [], elitKistor: 0, relikVid: 0, extraKort: 0,      // s5 skalbaggarna växer, s6 reliker, kistan från uppdragen
    gangar: {},                                                // sidogångarna: { mork: { v1, v2, bast, dag } }
    fossil: { n: 0, bas: 0, klara: [] },                       // Fossilhyddan: hittade bitar, dagen räkningen började, monterade
    matsack: null, dagnytt: 1,                                 // maten till nästa dykning, senaste dagen vars nyhet har visats
    prov: null,                                                // p3 prova Kristallborren en dykning
  };
}
function lasIn() {
  try {
    const s = JSON.parse(localStorage.getItem(NYCKEL) || 'null');
    if (s && s.v === 1) {
      const b = ny();
      if (s.relikVid === undefined) s.relikVid = Math.floor((s.elitKistor || 0) / 10) * 10;   // före 23 dec: en relik var tionde kista
      if (!s.fossil) s.fossil = { n: 0, bas: Math.max(0, (s.svit?.bast || 0) - 2), klara: [] };   // gamla sparfiler: fossilen räknas från i dag
      if (s.dagnytt === undefined) s.dagnyttFran = s.svit?.bast || 0;   // skalbaggarna som redan flyttat in visas inte igen
      for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
      for (const k of ['stugor', 'kok', 'borrsteg', 'val', 'svit', 'gava', 'bod', 'kop', 'erbj', 'dagens', 'guide', 'ljud', 'basta', 'bok', 'gangar', 'fossil']) s[k] = { ...b[k], ...(s[k] || {}) };
      s.svit.n = Math.max(s.svit.n || 0, s.svit.bast || 0);   // sviten räknar grävda dagar sedan 23 dec och börjar aldrig om
      return s;
    }
  } catch { /* trasig sparning: börja om */ }
  return null;
}
const lasad = lasIn();
export const S = lasad || ny();
export const nySpelare = !lasad;
if (!S.nick) S.nick = NAMN1[Math.floor(Math.random() * NAMN1.length)] + ' ' + NAMN2[Math.floor(Math.random() * NAMN2.length)] + ' ' + (10 + Math.floor(Math.random() * 90));
let sparTimer = 0;
export function spara(direkt = false) {
  const gor = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ } };
  if (direkt) { clearTimeout(sparTimer); gor(); return; }
  clearTimeout(sparTimer); sparTimer = setTimeout(gor, 300);
}
window.addEventListener?.('pagehide', () => spara(true));
document.addEventListener?.('visibilitychange', () => { if (document.hidden) spara(true); });

// ---------- dagar (telefonens lokala datum) ----------
export const idag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function markeraDag() {
  const d = idag();
  if (!S.dagar.includes(d)) { S.dagar.push(d); if (S.dagar.length > 60) S.dagar.shift(); spara(); }
}
export const speldagar = () => S.dagar.length;

// ---------- svit: dagar med en dykning. En missad dag kostar inget, räkningen fortsätter där den var. ----------
export const svitNu = () => S.svit.n || 0;
export function svitDyk() {
  const d = idag();
  if (S.svit.sista === d) return { n: S.svit.n, ny: false };
  S.svit.n += 1;
  S.svit.sista = d; S.svit.bast = Math.max(S.svit.bast, S.svit.n);
  spara();
  return { n: S.svit.n, ny: true };
}
// svitbonus på dagens gåva: +10 % per dag, högst +100 %
export const svitBonus = () => Math.min(1, Math.max(0, svitNu() - 1) * 0.1);

// ---------- dagens gåva: sju kort ----------
export const gavaKlar = () => S.gava.sista !== idag();
export function taGava() {
  if (!gavaKlar()) return null;
  const g = GAVOR[S.gava.i % 7];
  let glimmer = Math.round(g.glimmer * (1 + svitBonus()));
  if (g.lada) glimmer += 100 + Math.floor(Math.random() * 5) * 50;
  S.glimmer += glimmer; S.glimmerTot += glimmer;
  const kort = S.gava.i % 7;
  S.gava.i = (S.gava.i + 1) % 7; S.gava.sista = idag();
  spara();
  return { kort, glimmer };
}

// ---------- svampboden: odlar glimmer med ett tak ----------
export function bodTakt() {
  const n = Math.max(1, S.stugor.bod), t = STUGOR.bod.takt[n - 1];
  return t * (ager('dubbelbod') ? 2 : 1);
}
export const bodTak = () => bodTakt() * STUGOR.bod.timmar;
export function bodInne(t = Date.now()) { return Math.min(bodTak(), Math.floor((t - S.bod.t) / 3600e3 * bodTakt())); }
export const bodFull = (t = Date.now()) => bodInne(t) >= bodTak();
export const bodFullTid = () => S.bod.t + bodTak() / bodTakt() * 3600e3;
export function bodSkorda() {
  const n = bodInne();
  if (n <= 0) return 0;
  S.glimmer += n; S.glimmerTot += n; S.bod.t = Date.now();
  uppdragNotera('bod');
  spara();
  return n;
}

// ---------- köp ----------
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (k !== 'allt' && !!S.kop.own.allt));
export function geProdukt(k) {
  if (KOP[k]?.forbruk) { S.glimmer += KOP[k].glimmer; S.glimmerTot += KOP[k].glimmer; S.kop.antal = (S.kop.antal || 0) + 1; spara(true); return true; }
  const forst = !S.kop.own[k];
  S.kop.own[k] = Date.now();
  // glimret i Grävarlådan ges en gång, även om Allt köps efteråt
  if (forst && (k === 'gravarlada' || k === 'allt') && !S.kop.ladaGlimmer) { S.glimmer += 1500; S.kop.ladaGlimmer = true; }
  if (k === 'gravarlada' || k === 'allt') S.val.bagge = 'glodis';
  if (k === 'kristallborr' || k === 'allt') S.val.borr = 'kristall';
  spara(true);
  return true;
}
export const extraVal = () => ager('gravarlada');

// ---------- vad är upplåst? ----------
export const lasDag = (las) => +String(las).slice(4) || 0;
export function upplast(las) {
  switch (las) {
    case 'start': return true;
    case 'smedja': return S.stugor.smedja >= 1;
    case 'smedja2': return S.stugor.smedja >= 2;
    case 'smedja3': return S.stugor.smedja >= 3;
    case 'stall': return S.stugor.stall >= 1;
    case 'svampbod2': return S.stugor.bod >= 2;
    case 'lager3': return S.djupast >= 3;
    case 'lager4': return S.djupast >= 4;
    case 'lager6': return S.djupast >= 6;
    case 'kop': return false;
    default: return /^svit\d+$/.test(las) && S.svit.bast >= lasDag(las);   // svitN = N grävda dagar
  }
}
export const harBorr = (k) => (k === 'kristall' ? ager('kristallborr') : upplast(BORRAR[k]?.las));
export const harLampa = (k) => upplast(LAMPOR[k]?.las);
export const harBagge = (k) => (k === 'glodis' ? ager('gravarlada') : upplast(BAGGAR[k]?.las));
export const vapenPool = () => Object.keys(VAPEN).filter((k) => upplast(VAPEN[k].las));
export const egenPool = () => Object.keys(EGEN).filter((k) => upplast(EGEN[k].las));
export const startlager = () => STARTLAGER.filter((l) => l === 1 || S.besegrad >= l - 1);

// ---------- köpa i byn ----------
export function kostStuga(k) { const n = S.stugor[k] || 0, l = STUGOR[k].kost; return n >= l.length ? null : l[n]; }
export function byggStuga(k) {
  const c = kostStuga(k);
  if (c == null || S.glimmer < c) return false;
  S.glimmer -= c; S.stugor[k] = (S.stugor[k] || 0) + 1;
  spara(true);
  return true;
}
export const kostKok = (k) => KOK[k].kost[S.kok[k]] ?? null;
export function kopKok(k) {
  const c = kostKok(k);
  if (c == null || S.glimmer < c) return false;
  S.glimmer -= c; S.kok[k] += 1; uppdragNotera('kok'); spara(true); return true;
}
export const kostBorr = (b) => BORRSTEG[S.borrsteg[b]]?.kost ?? null;
export function kopBorr(b) {
  const c = kostBorr(b);
  if (c == null || S.glimmer < c || !harBorr(b)) return false;
  S.glimmer -= c; S.borrsteg[b] += 1; spara(true); return true;
}

// ---------- Mormors uppdrag (s1): tre små mål om dagen, alla tre ger en kista (+1 kort i nästa dykning) ----------
const runda = (n, s) => Math.round(n / s) * s;
export const UPPDRAG = {
  kryp: { text: ['Defeat {0} critters', 'Besegra {0} kryp'], mal: () => runda(150 + Math.min(450, S.dyk * 15), 50) },
  lager: { text: ['Reach layer {0}', 'Nå lager {0}'], mal: () => Math.max(2, Math.min(12, S.djupast)) },
  bod: { text: ['Harvest the Mushroom Shed', 'Skörda svampboden'], mal: () => 1 },
  glimmer: { text: ['Bring home {0} glimmer', 'Ta hem {0} glimmer'], mal: () => runda(300 + Math.min(1700, S.dyk * 40), 100) },
  vakt: { text: ['Defeat a guardian', 'Besegra en vakt'], mal: () => 1 },
  dyk: { text: ['Dig {0} times', 'Gräv {0} gånger'], mal: () => 2 },
  kok: { text: ['Buy something in the kitchen', 'Köp något i köket'], mal: () => 1 },
};
export const UPPDRAG_GLIMMER = 150;
export function uppdragIdag() {
  const d = idag();
  if (S.uppdrag?.datum !== d || !S.uppdrag.lista?.length) {
    const nycklar = Object.keys(UPPDRAG), lista = [];
    let fro = Math.floor(Date.parse(d + 'T12:00:00') / DAG) % 233280;
    while (lista.length < 3) { fro = (fro * 9301 + 49297) % 233280; const k = nycklar[fro % nycklar.length]; if (!lista.some((u) => u.id === k)) lista.push({ id: k, mal: UPPDRAG[k].mal(), n: 0, tagen: false }); }
    S.uppdrag = { datum: d, lista, kista: false }; spara();
  }
  return S.uppdrag;
}
// n = hur mycket det ökar; hogst = sätt till det högsta värdet (lager)
export function uppdragNotera(id, n = 1, hogst = false) {
  const u = uppdragIdag();
  for (const x of u.lista) if (x.id === id && !x.tagen) x.n = hogst ? Math.max(x.n, n) : x.n + n;
  spara();
}
export function uppdragTa(i) {
  const u = uppdragIdag(), x = u.lista[i];
  if (!x || x.tagen || x.n < x.mal) return null;
  x.tagen = true; S.glimmer += UPPDRAG_GLIMMER; S.glimmerTot += UPPDRAG_GLIMMER;
  let kista = false;
  if (!u.kista && u.lista.every((y) => y.tagen)) { u.kista = true; S.extraKort = (S.extraKort || 0) + 1; kista = true; }
  spara(true);
  return { glimmer: UPPDRAG_GLIMMER, kista };
}
export const uppdragKlara = () => uppdragIdag().lista.filter((x) => !x.tagen && x.n >= x.mal).length;

// ---------- Krypboken (s3): varje sort fylls i, 100/500/2 000 besegrade ger glimmer ----------
export const BOK_STEG = [100, 500, 2000], BOK_GLIMMER = [50, 150, 400];
export function bokTa(typ) {
  const n = S.bok.kryp[typ] || 0, t = S.bok.tagna[typ] || 0;
  if (t >= 3 || n < BOK_STEG[t]) return 0;
  S.bok.tagna[typ] = t + 1; const gl = BOK_GLIMMER[t]; S.glimmer += gl; S.glimmerTot += gl;
  spara(true);
  return gl;
}
export const bokKlara = () => Object.keys(S.bok.kryp).filter((k) => { const t = S.bok.tagna[k] || 0; return t < 3 && (S.bok.kryp[k] || 0) >= BOK_STEG[t]; }).length;

// ---------- skalbaggarna växer (s5): erfarenhet = kryp som besegrats med baggen med ----------
export const BAGG_STEG = [0, 400, 2000];
export const baggSteg = (k) => { const x = S.baggXp[k] || 0; return x >= BAGG_STEG[2] ? 3 : x >= BAGG_STEG[1] ? 2 : 1; };

// ---------- reliker (s6) ----------
export const harRelik = (k) => S.reliker.includes(k);

// ---------- erbjudanden ----------
// Grävarlådan (startpaketet, G2) erbjuds efter tredje (variant b: andra) hemkomsten, skylten i byn visas i 72 timmar utan nedräkning (lådan finns kvar i butiken till samma pris)
export function ladaErbjudande() {
  if (ager('gravarlada')) return null;
  if (!S.erbj.lada && S.klaraDyk >= (S.ab === 'b' ? 2 : 3)) { S.erbj.lada = Date.now(); spara(); }
  if (!S.erbj.lada) return null;
  const kvar = S.erbj.lada + 72 * 3600e3 - Date.now();
  return kvar > 0 ? kvar : null;
}

// ---------- sidogångarna ----------
export const gangOppen = (k) => upplast(GANGAR[k].las);
export const gangSteg2 = (k) => !!GANGAR[k].las2 && upplast(GANGAR[k].las2) && (S.gangar[k]?.v1 || 0) > 0;
export const gangarOppna = () => Object.keys(GANGAR).filter(gangOppen);
export const gangKlarIdag = (k) => S.gangar[k]?.dag === idag();
// krypens nivå följer spelarens djupaste startlager
export const gangLager = () => startlager().at(-1);
export const blandningIdag = (t = Date.now()) => { const d = new Date(t); return BLANDNING[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % BLANDNING.length]; };
// vad som gäller i gången i dag: regel (mörkt/ström), uppdrag och hur många
export function gangRegler(k, steg = 1) {
  const G = GANGAR[k];
  if (!G.bland) return { mork: !!G.mork, strom: !!G.strom, uppdrag: G.uppdrag, mal: G.mal[steg - 1], miljo: G.miljo };
  const [regel, uppdrag] = blandningIdag(), bas = Object.values(GANGAR).find((x) => x.uppdrag === uppdrag);
  return { mork: regel === 'mork', strom: regel === 'strom', uppdrag, mal: bas.mal[0], miljo: bas.miljo };
}
export const gangBonus = (steg = 1) => Math.round(GANG.bonus * lagerLon(gangLager()) * (steg === 2 ? 1.6 : 1) / 10) * 10;
// efter en gång (anropas från main.js slutet): segern räknas, första segern per gång och dag ger bonus
export function gangNotera(res) {
  const q = res.gang, G = (S.gangar[q.typ] ||= { v1: 0, v2: 0, bast: 0, dag: '' });
  G.bast = Math.max(G.bast, q.n);
  let bonus = 0;
  if (q.vann) {
    if (q.steg === 2) G.v2++; else G.v1++;
    if (G.dag !== idag()) { bonus = gangBonus(q.steg); G.dag = idag(); S.glimmer += bonus; S.glimmerTot += bonus; }
  }
  spara();
  return { bonus };
}

// ---------- Fossilhyddan ----------
export const FOSSILER = Object.keys(FOSSIL), FOSSIL_BITAR = FOSSILER.reduce((a, k) => a + FOSSIL[k].bitar, 0);
export const fossilOppen = () => upplast(FOSSIL_LAS);
// bitar som går att hitta i dag (det man inte hann med ligger kvar)
export const fossilKvar = () => (fossilOppen() ? Math.max(0, Math.min(FOSSIL_BITAR, fossilTak(S.svit.bast - S.fossil.bas)) - S.fossil.n) : 0);
export function fossilLage(k) {
  let fore = 0;
  for (const f of FOSSILER) { if (f === k) break; fore += FOSSIL[f].bitar; }
  const av = FOSSIL[k].bitar, har = Math.max(0, Math.min(av, S.fossil.n - fore));
  return { har, av, hel: har >= av, monterad: S.fossil.klara.includes(k) };
}
export const fossilNu = () => FOSSILER.find((k) => !fossilLage(k).hel) || null;
export const harFossil = (k) => S.fossil.klara.includes(k);
export const fossilAttMontera = () => FOSSILER.filter((k) => fossilLage(k).hel && !harFossil(k));
// en bit hittas (vakten faller eller gången klaras) → { k, har, av } eller null när dagens bitar är slut
export function fossilBit() {
  if (fossilKvar() <= 0) return null;
  const k = fossilNu();
  if (!k) return null;
  S.fossil.n++; spara();
  const l = fossilLage(k);
  return { k, har: l.har, av: l.av };
}
export function monteraFossil(k) {
  const c = FOSSIL[k].kost;
  if (harFossil(k) || !fossilLage(k).hel || S.glimmer < c) return false;
  S.glimmer -= c; S.fossil.klara.push(k); spara(true); return true;
}

// ---------- Molly och matsäcken ----------
export const mollyOppen = () => upplast(MOLLY_LAS);
export const matsackOppen = () => upplast(MATSACK_LAS);
export const kostMat = () => matsackKost(startlager().at(-1));
export function kopMat(k) {
  const c = kostMat();
  if (!matsackOppen() || S.matsack || !MATSACK[k] || S.glimmer < c) return false;
  S.glimmer -= c; S.matsack = k; spara(true); return true;
}

// ---------- nyheterna som grävda dagar öppnar ----------
export function dagnyttNu() {
  const fran = S.dagnytt || 1, till = S.svit.bast || 0;
  if (till <= fran) return [];
  return DAGNYTT.filter((x) => x.n > fran && x.n <= till && !(x.gammal && x.n <= (S.dagnyttFran || 0)));
}

// kryp som besegrats med skalbaggen med (Dinoägget ger 50 % mer)
export function baggXpNotera(k, kryp) { S.baggXp[k] = Math.round((S.baggXp[k] || 0) + kryp * (harFossil('agg') ? 1.5 : 1)); }
