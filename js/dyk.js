// Burrowbright – dykningen: Pim, krypen, vakten, vapnen, glimret och nivåerna. Bara simulering, ritas i dykvy.js.
// Ett lager tar 3 minuter (första dykningen 95 s, dagens dykning 90 s per lager). Sedan kommer lagrets vakt.
// Besegrad vakt: gå djupare eller vänd hem med fynden. Faller Pim flyr den hem och tappar 40 % av fynden.
import { LAGER, MILJO, FIENDE, VAKT, VAPEN, EGEN, MAXNIVA, PLATSER, TID, LAMPOR, xpTill, GLIMMER, GLIMMER_START, glimmerFaktor, gratisKort, ANTAL_LAGER, lagerInfo, EVO, RELIKER, RELIK_VAR, SPOTT, ROP, BOMB, LANGA, BLICK, BEN, PRICK, KULA, GANGAR, GANG, MOLLY, MATSACK } from './data.js';
import { S, vapenPool, egenPool, extraVal, harRelik, baggSteg, harFossil, fossilBit, gangRegler, gangLager, mollyOppen } from './lager.js';

export const D = { aktiv: false };
const TAU = Math.PI * 2;
let rnd = Math.random;
function seedRng(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const slump = (a, b) => a + rnd() * (b - a);
const valjEn = (l) => l[Math.floor(rnd() * l.length)];
let lyssnare = null;               // händelser till main.js (ljud, statistik, rutor)
export const vidHandelse = (f) => { lyssnare = f; };
const hand = (typ, data) => { try { lyssnare?.(typ, data); } catch (e) { console.warn(e); } };

// dagens dykning: miljöerna kommer i en ordning som beror på datumet (samma för alla)
export function dagensOrdning(dagNr) { const o = ['rot', 'kri', 'svp', 'glo']; const k = ((dagNr % 4) + 4) % 4; return [...o.slice(k), ...o.slice(0, k)]; }
export const dagNr = (t = Date.now()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export function miljoFor(lager, dagens = D.dagens) {
  if (D.gang) return D.gang.miljo;
  if (dagens) return dagensOrdning(D.dagNr ?? dagNr())[Math.min(3, Math.floor((lager - 1) / 3))];
  return lagerInfo(lager).m;
}

// ---------- start ----------
export function startaDyk({ lager = 1, dagens = false, forsta = false, borr = null, gang = null, steg = 1 } = {}) {
  if (gang) lager = gangLager();
  rnd = dagens ? seedRng(dagNr() * 7919 + 17) : Math.random;
  const kok = S.kok, lampa = LAMPOR[S.val.lampa] || LAMPOR.sprackla;
  Object.assign(D, {
    aktiv: true, lager, startLager: lager, dagens, korn: (!dagens && GLIMMER_START[S.dyk]) || GLIMMER, dagNr: dagNr(), forsta, laget: 'spel',
    t: 0, total: 0, kryp: 0, fynd: 0, rad: 0, vaktBesegrad: 0, lagerTid: (forsta ? TID.forsta : dagens ? TID.dagens : TID.lager) + (harRelik('tid') ? 10 : 0),
    pim: { x: 0, y: 0, vx: 0, vy: 0, dir: 0, fx: 1, hp: 0, max: 0, skydd: 0, f: 0, ft: 0, ont: 0, slag: 0, sk: 0 },
    bas: { liv: 100 + kok.liv * 10, skada: 1 + kok.skada * 0.06, fart: 44 * (1 + kok.fart * 0.04), nos: 22 * (1 + kok.nos * 0.15), glimmer: 1 + kok.glimmer * 0.08, ljus: 70 * (1 + kok.ljus * 0.06) * lampa.r, bran: lampa.bran },
    vapen: { borr: { n: 1, cd: 0.4 } }, egen: {}, xp: 0, niva: 1,
    fiender: [], skott: [], fskott: [], moln: [], plock: [], fx: [], ringar: [], spar: [], vakt: null, varning: 0,
    bagge: { typ: S.val.bagge, x: -10, y: 6, cd: 0, skydd: S.val.bagge === 'pansar' ? (baggSteg('pansar') >= 3 ? 2 : 1) : 0, f: 0, steg: baggSteg(S.val.bagge) },
    malar: [], rotVinkel: 0, spawnAck: 0, elit: [55, 120], svarm: [40, 95, 150], ras: [], rasCd: 6, skadaKalla: {}, stilla: 0, ankare: { x: 0, y: 0 }, rasText: 0, rasSett: false, valKo: 0, val: null, idNr: 1, gratis: 0, autoGratis: false, valGratis: false, valKista: false, relikSkydd: 0, kistaGlimmer: 20, kistaKo: 0, valSerie: null, nivaFx: 0, nivaText: 0, kistaText: 0, slowmo: 0, kamT: 0, fallT: 0, dodade: {}, elitKistor: 0, forstaKorn: forsta, evoText: null, relikText: null, provBorr: !!borr,
    gang: gang ? nyGang(gang, steg) : null, efterGang: 0, bomber: [], kula: 0, borrNr: 0, nyttText: null, fossil: null, molly: null,
    mat: !dagens && S.matsack ? S.matsack : null, lampNos: lampa.nos || 1,
    borr: borr || S.val.borr, borrsteg: S.borrsteg[borr || S.val.borr] || 0, styr: { x: 0, y: 0 }, skak: 0, ny: { forstaNiva: false }, efterVakt: 0, lugn: false, vaktKommer: false,
  });
  if (D.mat) S.matsack = null;
  if (D.gang) {   // en sidogång: lika många kort för alla, inga startkistor, inga svärmar eller elitkryp på klocka
    D.vapen.lampa = { n: 1, cd: 0 }; D.valKo = GANG.kort; D.niva = 1 + D.valKo; D.gratis = D.valKo; D.elit = []; D.svarm = []; D.lagerTid = 100;
    gangStart();
  } else if (lager > 1) { // börjar man djupare får man lite startkraft (gratiskorten kan väljas åt en, m6)
    D.vapen.lampa = { n: 1, cd: 0 }; D.valKo = gratisKort(lager); D.niva = 1 + D.valKo; D.gratis = D.valKo;   // nästan lika stark som den som dykt hela vägen ner
  }
  // kistorna man skulle ha hunnit öppna på vägen ner: de utvecklar vapnen efter gratiskorten (räknas inte mot relikerna)
  for (let i = 0, n = 2 * Math.floor((lager - 1) / 3); !D.gang && i < n; i++) { const a = (i / n) * TAU - Math.PI / 2; D.plock.push({ typ: 'kista', x: Math.cos(a) * 34, y: Math.sin(a) * 34, v: 1, start: true }); }
  if (harRelik('start')) D.valKo++;
  if (harFossil('drake')) D.valKo++;
  if (S.extraKort > 0 && !dagens) { D.valKo += S.extraKort; D.kistaKo += S.extraKort; S.extraKort = 0; }   // kistan från Mormors uppdrag
  if (harRelik('skydd')) D.relikSkydd = 1;
  raknaOm();
  D.pim.hp = D.pim.max;
  hand('start', { lager, dagens, gang: D.gang });
}

// ---------- härledda värden ----------
const e = (k) => D.egen[k] || 0;
const vn = (k) => D.vapen[k]?.n || 0;
function raknaOm() {
  const B = D.bas, gamla = D.pim.max || 0;
  D.pim.max = Math.round(B.liv * (1 + e('hjarta') * 0.2) * (harRelik('hjarta') ? 1.1 : 1) * (harFossil('ammonit') ? 1.05 : 1) * (MATSACK[D.mat]?.liv || 1));
  if (gamla && D.pim.max > gamla) D.pim.hp += D.pim.max - gamla;
  D.fart = B.fart * (1 + e('tassar') * 0.08) * (harRelik('fart') ? 1.06 : 1) * (harFossil('fjader') ? 1.03 : 1);
  D.nos = B.nos * (1 + e('magnet') * 0.3) * (harRelik('nos') ? 1.2 : 1) * D.lampNos;
  D.mult = B.skada * (1 + e('kraft') * 0.12) * (harFossil('tand') ? 1.04 : 1) * (MATSACK[D.mat]?.skada || 1);
  D.omr = 1 + e('langa') * LANGA;
  D.takt = (1 - e('takt') * 0.08) * (harFossil('fisk') ? 0.97 : 1);
  D.tal = (1 - e('pansar') * 0.08) * (harFossil('trilobit') ? 0.96 : 1);
  D.ljus = B.ljus * (1 + e('lykta') * 0.12);
  D.laka = e('laka') * 0.3;
  D.tur = B.glimmer * (1 + e('tur') * 0.12) * (harFossil('mygga') ? 1.05 : 1) * (MATSACK[D.mat]?.tur || 1);
}
export const ljusRadie = () => D.ljus * (D.gang?.mork ? D.gang.sken : 1);
export const lampAura = () => (vn('lampa') ? Math.round(ljusRadie() * 0.42 * [1, 1.1, 1.2, 1.32, 1.45][vn('lampa') - 1] * (D.vapen.lampa.evo ? 1.3 : 1)) : 0);

// ---------- styrning ----------
export function styr(x, y) { if (!D.styr) return; D.styr.x = x; D.styr.y = y; }

// ---------- uppdatering ----------
export function uppdatera(dt) {
  if (D.aktiv && D.laget === 'faller') { fallUppdatera(dt); return; }
  if (!D.aktiv || D.laget !== 'spel') { fxUppdatera(dt); return; }
  dt = Math.min(dt, 0.05);
  // tidsmätare i verklig tid: kamerans glid mot vakten, texterna, slowmo när vakten faller (a1)
  D.kamT = Math.max(0, D.kamT - dt); D.nivaText = Math.max(0, D.nivaText - dt); D.kistaText = Math.max(0, D.kistaText - dt);
  if (D.evoText) { D.evoText.t -= dt; if (D.evoText.t <= 0) D.evoText = null; }
  if (D.relikText) { D.relikText.t -= dt; if (D.relikText.t <= 0) D.relikText = null; }
  if (D.nyttText) { D.nyttText.t -= dt; if (D.nyttText.t <= 0) D.nyttText = null; }
  if (D.slowmo > 0) { D.slowmo -= dt; dt *= 0.5; }
  if (D.nivaFx > 0) D.nivaFx -= dt;
  D.t += dt; D.total += dt;
  if (D.efterVakt > 0) { D.efterVakt -= dt; if (D.efterVakt <= 0) { D.laget = 'besegrad'; hand('valDjup', { lager: D.lager }); return; } }
  if (D.efterGang > 0) { D.efterGang -= dt; if (D.efterGang <= 0) { slut(true); return; } }
  const p = D.pim;
  // rörelse
  const sx = D.styr.x, sy = D.styr.y, m = Math.hypot(sx, sy);
  if (m > 0.05) {
    const k = Math.min(1, m);
    p.vx = (sx / m) * D.fart * k; p.vy = (sy / m) * D.fart * k;
    p.dir = Math.atan2(sy, sx); if (Math.abs(sx) > 0.15) p.fx = sx > 0 ? 1 : -1;
    p.ft += dt * (6 + k * 6); p.f = Math.floor(p.ft) % 4;
    if (rnd() < dt * 9) D.fx.push({ x: p.x - p.fx * 4, y: p.y + 6, vx: -p.vx * 0.2 + slump(-8, 8), vy: slump(-14, -4), t: 0, max: 0.4, farg: '#96643c' });
    D.gravt = (D.gravt || 0) + dt; if (D.gravt > 0.42) { D.gravt = 0; hand('grav'); }
  } else { p.vx = 0; p.vy = 0; p.f = 0; }
  p.x += p.vx * dt; p.y += p.vy * dt;
  if (D.gang) gangUppdatera(dt);
  if (D.laget !== 'spel') return;
  p.skydd = Math.max(0, p.skydd - dt); p.ont = Math.max(0, p.ont - dt); p.ontLjud = Math.max(0, (p.ontLjud || 0) - dt); p.slag = Math.max(0, p.slag - dt);
  if (D.laka) p.hp = Math.min(p.max, p.hp + D.laka * dt);
  D.skak = Math.max(0, D.skak - dt * 6);

  spawna(dt);
  rasUppdatera(dt);
  vaktUppdatera(dt);
  fienderUppdatera(dt);
  vapenUppdatera(dt);
  baggeUppdatera(dt);
  skottUppdatera(dt);
  plockUppdatera(dt);
  fxUppdatera(dt);

  // vakten kommer när tiden är slut
  if (!D.gang && !D.vakt && !D.vaktKommer && D.t >= D.lagerTid - 3) { D.vaktKommer = true; D.varning = 3; hand('varning'); }
  if (D.varning > 0) { D.varning -= dt; if (D.varning <= 0 && !D.vakt) skapaVakt(); }
  if (D.valKo > 0 && !D.gang?.klar && D.laget === 'spel' && !(D.nivaFx > 0) && !(D.kistaText > 0.5)) oppnaVal();
  if (p.hp <= 0) { D.laget = 'faller'; D.fallT = 0; p.hp = 0; D.skak = 1.2; hand('faller'); }
}
// Ras (Carl 19 dec: «klarar sig genom att bara stå still i mitten»): från lager 2 faller stenar där Pim står.
// En blinkande ring varnar 0,9 s innan. Står Pim still faller de oftare och flera på en gång.
function rasUppdatera(dt) {
  const p = D.pim;
  if (Math.hypot(p.x - D.ankare.x, p.y - D.ankare.y) > 26) { D.ankare = { x: p.x, y: p.y }; D.stilla = 0; } else D.stilla += dt;
  D.rasText = Math.max(0, D.rasText - dt);
  for (const r of D.ras) {
    r.t += dt;
    if (r.t >= 0 && !r.gjord) {
      r.gjord = true;
      D.ringar.push({ x: r.x, y: r.y, r: r.r, t: 0, max: 0.3, skada: r.skada, fiende: true, kalla: 'ras' });
      for (let i = 0; i < 8; i++) D.fx.push({ x: r.x + slump(-4, 4), y: r.y, vx: slump(-50, 50), vy: slump(-60, -10), t: 0, max: slump(0.3, 0.55), farg: valjEn(['#96643c', '#74482c', '#5a5048']), g: 160, st: 2 });
      D.skak = Math.max(D.skak, 0.8); hand('ras');
    }
  }
  D.ras = D.ras.filter((r) => r.t < 0.05);
  if (D.lager < 2 || D.lugn || D.efterVakt > 0 || (D.gang && D.gang.uppdrag !== 'vagor')) return;   // i gångarna faller det bara sten i Svärmen
  D.rasCd -= dt;
  if (D.rasCd > 0) return;
  const still = D.stilla > 1.6, L = Math.min(D.lager, 16);
  D.rasCd = still ? Math.max(0.9, 1.6 - L * 0.05) : Math.max(2.2, 5 - L * 0.25);
  const antal = still ? 2 + (D.lager >= 6 ? 1 : 0) : 1, skada = (still ? 12 : 8) + D.lager * 3;
  for (let i = 0; i < antal; i++) {
    // när Pim rör sig siktar varannan sten dit Pim är på väg (det går inte att gå i samma cirkel hela tiden)
    const a = rnd() * TAU, off = i === 0 ? 0 : slump(14, 30), fram = !still && rnd() < 0.5 ? 0.8 : 0;
    D.ras.push({ x: p.x + p.vx * fram + Math.cos(a) * off, y: p.y + p.vy * fram + Math.sin(a) * off, r: 14, t: -0.9, skada });
  }
  if (!D.rasSett) { D.rasSett = true; D.rasText = 2.6; }
}
// a5: Pim snurrar, lampan flimrar och slocknar, och Pim gräver ner sig. Sedan resultatet.
export const FALL_TID = 1.3;
function fallUppdatera(dt) {
  dt = Math.min(dt, 0.05);
  D.fallT += dt; D.skak = Math.max(0, D.skak - dt * 4);
  fxUppdatera(dt);
  if (D.fallT > 0.7 && rnd() < dt * 30) D.fx.push({ x: D.pim.x + slump(-6, 6), y: D.pim.y + 6, vx: slump(-30, 30), vy: slump(-50, -15), t: 0, max: 0.4, farg: valjEn(['#96643c', '#74482c', '#b98450']), g: 160, st: 2 });
  if (D.fallT >= FALL_TID) slut(false);
}

// ---------- krypen ----------
function spawna(dt) {
  if (D.lugn) return;
  const L = lagerInfo(D.lager), miljo = MILJO[miljoFor(D.lager)], andel = Math.min(1, D.t / D.lagerTid);
  let takt = (2.2 + andel * 4.2) * L.n * (D.forsta ? 0.6 : 1) * startMjuk(andel);
  if (D.vakt) takt *= 0.55;
  if (D.gang) takt *= D.gang.uppdrag === 'vagor' ? 0.12 : GANG.antal[D.gang.steg - 1];
  D.spawnAck += takt * dt;
  while (D.spawnAck >= 1) {
    D.spawnAck -= 1;
    if (D.fiender.length >= 240) break;
    const v = rnd(), typ = andel < 0.3 ? (v < 0.8 ? miljo.fiender[0] : miljo.fiender[1]) : andel < 0.66 ? (v < 0.45 ? miljo.fiender[0] : v < 0.85 ? miljo.fiender[1] : miljo.fiender[2]) : (v < 0.3 ? miljo.fiender[0] : v < 0.62 ? miljo.fiender[1] : miljo.fiender[2]);
    nyFiende(typ, ...kantPunkt());
  }
  if (!D.vakt) {
    if (D.elit.length && D.t >= D.elit[0] * (D.lagerTid / 180)) { D.elit.shift(); nyFiende(valjEn(miljo.fiender), ...kantPunkt(), true); }
    if (D.svarm.length && D.t >= D.svarm[0] * (D.lagerTid / 180)) {
      D.svarm.shift();
      const n = Math.round(Math.min(40, 16 * L.n) * startMjuk(andel)), r = 150, typ = miljo.fiender[D.lager >= 2 && rnd() < 0.5 ? 1 : 0];
      const gap = 1.4, g0 = rnd() * TAU;   // ringen har en öppning att fly genom
      for (let i = 0; i < n; i++) { const a = g0 + gap / 2 + (i / Math.max(1, n - 1)) * (TAU - gap); nyFiende(typ, D.pim.x + Math.cos(a) * r, D.pim.y + Math.sin(a) * r); }
      hand('svarm');
    }
  }
}
function kantPunkt() {
  // strax utanför ljuscirkeln, i mörkret (inte så långt bort att det tar en evighet innan krypen kommer)
  const a = rnd() * TAU, r = Math.max(110, D.ljus * 1.25) + rnd() * 30;
  return [D.pim.x + Math.cos(a) * r, D.pim.y + Math.sin(a) * r * 1.2];
}
// startlagret djupare ner börjar mjukare (liv och antal), så att gratiskorten hinner göra Pim stark
const startLiv = (l) => Math.max(0.3, 0.5 - l * 0.02);   // lager 4: 0,42 · 7: 0,36 · 10: 0,3
const startMjuk = (andel) => (D.lager === D.startLager && D.lager > 1 ? startLiv(D.lager) + Math.min(1, andel * 1.4) * (1 - startLiv(D.lager)) : 1);
// börjar man på lager 7 eller 10 biter krypen också mjukare i början (balansrundan: nio av tio försök på lager 10 tog slut inom två minuter)
const startBett = (andel) => (D.lager === D.startLager && D.lager >= 7 ? 0.5 + Math.min(1, andel * 1.2) * 0.5 : 1);
function nyFiende(typ, x, y, elit = false) {
  const F = FIENDE[typ], L = lagerInfo(D.lager), andel = Math.min(1, D.t / D.lagerTid), mjuk = startMjuk(andel);
  const liv = F.liv * L.h * mjuk * (1 + andel * (D.lager >= 2 ? 1.0 : 0.55)) * (elit ? 9 : 1) * (D.forsta ? 0.8 : 1) * (D.gang ? GANG.liv[D.gang.steg - 1] * D.gang.svar : 1);
  D.fiender.push({ id: D.idNr++, typ, x, y, hp: liv, max: liv, r: F.r * (elit ? 2 : 1), fart: F.fart * (elit ? 0.8 : 1) * slump(0.9, 1.1) * Math.min(1.7, 1 + (D.lager - 1) * 0.06), skada: F.skada * (D.gang ? GANG.bett[D.gang.steg - 1] : 1) * startBett(andel) * (0.9 + Math.min(D.lager, 6) * 0.12 + Math.max(0, D.lager - 6) * 0.06) * (elit ? 1.5 : 1), spott: (SPOTT[typ] && D.lager >= 2 && rnd() < 0.5) || (D.lager >= 3 && typ === MILJO[miljoFor(D.lager)].fiender[1] && rnd() < 0.25) ? slump(1.5, 3.5) : 0, xp: F.xp * (elit ? 10 : 1), elit, f: rnd() * 2, ont: 0, slow: 0, bran: 0, kbx: 0, kby: 0, fas: rnd() * TAU });
}
// rutnät för grannar (så att krypen inte staplas i en hög)
const RUT = 14;
let rut = new Map();
function byggRut() {
  rut = new Map();
  for (const f of D.fiender) { const k = Math.floor(f.x / RUT) + ',' + Math.floor(f.y / RUT); let l = rut.get(k); if (!l) rut.set(k, (l = [])); l.push(f); }
}
function nara(x, y, r) {
  const ut = [], x0 = Math.floor((x - r) / RUT), x1 = Math.floor((x + r) / RUT), y0 = Math.floor((y - r) / RUT), y1 = Math.floor((y + r) / RUT);
  for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const l = rut.get(i + ',' + j); if (l) for (const f of l) if ((f.x - x) ** 2 + (f.y - y) ** 2 <= (r + f.r) ** 2) ut.push(f); }
  return ut;
}
function fienderUppdatera(dt) {
  const p = D.pim;
  byggRut();
  for (const f of D.fiender) {
    const F = FIENDE[f.typ];
    f.f += dt * (F.fladder ? 10 : 5);
    f.ont = Math.max(0, f.ont - dt); f.slow = Math.max(0, f.slow - dt);
    if (f.bran > 0) { f.bran -= dt; skadaFiende(f, f.branDps * dt, true); }
    let dx = p.x - f.x, dy = p.y - f.y; const d = Math.hypot(dx, dy) || 1;
    let fart = f.fart * (f.slow > 0 ? 0.5 : 1);
    if (F.hopp) fart *= 0.5 + Math.max(0, Math.sin(f.f * 1.5)) * 1.4;
    let vx = (dx / d) * fart, vy = (dy / d) * fart;
    if (F.fladder) { vx += Math.cos(f.f * 0.7 + f.fas) * 18; vy += Math.sin(f.f * 0.9 + f.fas) * 18; }
    // knuffa isär
    // a2: krypen håller avstånd (mjuk separation), så att en svärm blir en ring runt ljuset och inte en rad
    for (const o of nara(f.x, f.y, f.r + 6)) {
      if (o === f) continue;
      const ox = f.x - o.x, oy = f.y - o.y, od = Math.hypot(ox, oy) || 0.01, min = f.r + o.r + 3;
      if (od < min) { const k = (min - od) / min; vx += (ox / od) * k * fart * 1.6; vy += (oy / od) * k * fart * 1.6; }
    }
    f.x += (vx + f.kbx) * dt; f.y += (vy + f.kby) * dt;
    f.kbx *= Math.pow(0.02, dt); f.kby *= Math.pow(0.02, dt);
    // för långt bort (bakom Pim): flytta fram dem igen
    if (d > 320 && !f.elit) { const [nx, ny] = kantPunkt(); f.x = nx; f.y = ny; }
    // spottarna (lager 2+): skjuter mot Pim när de är i närheten
    if (f.spott) { f.spott -= dt; if (f.spott <= 0) { f.spott = slump(3, 4.5) - Math.min(1, D.lager * 0.06); if (d < 110 && d > 24) { const sv = 62 + D.lager * 2; D.fskott.push({ typ: D.lager >= 10 ? 'glod' : 'kri', x: f.x, y: f.y, vx: (dx / d) * sv, vy: (dy / d) * sv, liv: 2.6, skada: f.skada * 0.6, kalla: 'spott' }); } } }
    // beröring: varje kryp biter för sig (egen spärr 0,7 s), så att det är farligt att bli omringad
    f.bit = Math.max(0, (f.bit || 0) - dt);
    if (d < f.r + 5 && f.bit <= 0) { f.bit = 0.7; bitPim(f.skada * (D.forsta ? 0.6 : 1)); }
  }
  D.fiender = D.fiender.filter((f) => f.hp > 0);
}
export function traffaPim(skada, kalla = 'annat') {
  const p = D.pim;
  if (p.skydd > 0 || D.laget !== 'spel') return;
  if (D.relikSkydd > 0) { D.relikSkydd = 0; p.skydd = 0.8; hand('sköld'); D.fx.push({ ring: true, x: p.x, y: p.y, r: 4, max: 0.35, t: 0, farg: '#f0e4cc', vr: 60 }); return; }
  if (D.bagge.typ === 'pansar' && D.bagge.skydd > 0) { D.bagge.skydd--; p.skydd = 0.8; hand('sköld'); D.fx.push({ ring: true, x: p.x, y: p.y, r: 4, max: 0.35, t: 0, farg: '#a8d65a', vr: 60 }); return; }
  D.skadaKalla[kalla] = (D.skadaKalla[kalla] || 0) + skada * D.tal;
  p.hp -= skada * D.tal; p.skydd = 0.4; p.ont = 0.25; D.skak = 1;
  hand('ont');
}
function bitPim(skada) {
  const p = D.pim;
  if (D.laget !== 'spel') return;
  if (p.skydd > 0.2) return;   // strax efter en sköld eller ett ras
  if (D.relikSkydd > 0 || (D.bagge.typ === 'pansar' && D.bagge.skydd > 0)) { traffaPim(skada); return; }
  D.skadaKalla.bett = (D.skadaKalla.bett || 0) + skada * D.tal;
  p.hp -= skada * D.tal; p.ont = 0.25; D.skak = Math.max(D.skak, 0.5);
  if (!(p.ontLjud > 0)) { p.ontLjud = 0.3; hand('ont'); }
}
function skadaFiende(f, s, tyst = false) {
  if (f.hp <= 0) return;
  f.hp -= s;
  if (!tyst) f.ont = 0.12;
  if (f.hp <= 0) dodFiende(f);
}
function dodFiende(f) {
  D.kryp++; D.dodade[f.typ] = (D.dodade[f.typ] || 0) + 1;
  const F = FIENDE[f.typ], c = { mask: '#f09888', sugga: '#9890a8', loppa: '#b98450', kvalster: '#4fc3e8', spindling: '#a874d0', mal: '#f0e4cc', sporboll: '#f0e4cc', svampis: '#e8563f', snigel: '#8ed870', glodlarv: '#f0843c', magmasnigel: '#d9532b', gnista: '#f6d050' }[f.typ] || '#fff';
  for (let i = 0; i < (f.elit ? 14 : 5); i++) D.fx.push({ x: f.x, y: f.y, vx: slump(-40, 40), vy: slump(-50, 10), t: 0, max: slump(0.25, 0.5), farg: c, g: 120 });
  // glimret: korn efter hur mycket XP krypet ger
  let xp = f.xp;
  if (f.elit) { D.plock.push({ typ: 'kista', x: f.x, y: f.y, v: 1 }); hand('elit'); }
  while (xp > 0) { const st = xp >= 10 ? 2 : xp >= 3 ? 1 : 0, v = [1, 3, 10][st]; xp -= v; D.plock.push({ typ: 'gl', st, x: f.x + slump(-4, 4), y: f.y + slump(-4, 4), v }); }
  if (rnd() < ((D.gang ? 0.024 : 0.012) / Math.max(1, lagerInfo(D.lager).n)) * (harRelik('mat') ? 2 : 1)) D.plock.push({ typ: 'mat', x: f.x, y: f.y });   // fler kryp ⇒ samma mängd mat, inte mer
  if (rnd() < 0.004 * (harRelik('magnet') ? 2 : 1)) D.plock.push({ typ: 'magnet', x: f.x, y: f.y });
  hand('pop', { elit: f.elit });
}

// ---------- vakten ----------
function skapaVakt() {
  const m = miljoFor(D.lager), typ = MILJO[m].vakt, V = VAKT[typ], L = lagerInfo(D.lager);
  // dagens dykning blandar miljöerna: vakten får ett namn ur sin egen miljö
  const namn = D.dagens ? LAGER.filter((x) => x && x.m === m)[(D.lager - 1) % 3].vakt : L.vakt;
  const liv = V.liv * (L.vh || L.h) * (D.forsta ? 0.6 : 1) * (D.dagens ? 0.7 : 1);
  const a = rnd() * TAU;
  D.vakt = { typ, x: D.pim.x + Math.cos(a) * 150, y: D.pim.y + Math.sin(a) * 150, hp: liv, max: liv, r: V.r, fart: V.fart, skada: V.skada * (0.9 + D.lager * 0.1), t: 0, f: 0, ont: 0, slow: 0, under: false, mal: null, led: [], cd1: 3, cd2: 5, laddar: 0, dash: 0, namn };
  D.kamT = 1.1;   // m5: kameran glider mot vakten när den dyker upp
  hand('vakt', { typ, namn });
}
function vaktUppdatera(dt) {
  const v = D.vakt, p = D.pim;
  if (!v) return;
  // a1: vakten blinkar vitt tre gånger och står still innan den spricker
  if (v.hp <= 0 && v.doende == null) { v.hp = 0; v.doende = 0.6; D.slowmo = 0.4; D.skak = 1.6; D.fskott = []; hand('vaktFaller'); }
  if (v.doende != null) { v.doende -= dt; v.f += dt * 2; if (v.doende <= 0) vaktBesegrad(); return; }
  v.t += dt; v.f += dt * 4; v.ont = Math.max(0, v.ont - dt); v.slow = Math.max(0, v.slow - dt);
  if (v.bran > 0) { v.bran -= dt; skadaVakt(v.branDps * dt, true); }
  const dx = p.x - v.x, dy = p.y - v.y, d = Math.hypot(dx, dy) || 1, fart = v.fart * (v.slow > 0 ? 0.6 : 1);
  v.cd1 -= dt; v.cd2 -= dt;
  if (v.typ === 'jattemask') {
    if (v.under) {
      // under jorden: en jordhög som rusar mot Pim, sedan bryter den upp
      v.uT -= dt;
      if (v.uT > 0.7) { v.x += (dx / d) * fart * 3.2 * dt; v.y += (dy / d) * fart * 3.2 * dt; v.mal = { x: v.x, y: v.y }; }
      if (v.uT <= 0) { v.under = false; D.ringar.push({ x: v.x, y: v.y, r: 28, t: 0, max: 0.35, skada: v.skada * 1.2, fiende: true }); D.skak = 1.4; hand('skalv'); v.cd1 = 6; }
    } else {
      v.x += (dx / d) * fart * dt; v.y += (dy / d) * fart * dt;
      if (v.cd1 <= 0) { v.under = true; v.uT = 2.4; }
    }
    v.led.unshift({ x: v.x, y: v.y }); if (v.led.length > 60) v.led.pop();
  } else if (v.typ === 'kristallspindel') {
    if (v.dash > 0) { v.dash -= dt; v.x += v.dvx * dt; v.y += v.dvy * dt; }
    else if (v.laddar > 0) { v.laddar -= dt; if (v.laddar <= 0) { v.dash = 0.45; v.dvx = (dx / d) * 220; v.dvy = (dy / d) * 220; } }
    else { v.x += (dx / d) * fart * dt; v.y += (dy / d) * fart * dt; }
    if (v.cd1 <= 0) { v.cd1 = D.lager >= 6 ? 3.2 : 4; const n = D.lager >= 5 ? 12 : 8; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + v.t; D.fskott.push({ typ: 'kri', x: v.x, y: v.y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, liv: 3, skada: v.skada * 0.6 }); } hand('kristall'); }
    if (v.cd2 <= 0 && v.dash <= 0) { v.cd2 = 7; v.laddar = 0.7; v.mal = { x: p.x, y: p.y }; }
  } else if (v.typ === 'svampjatte') {
    v.x += (dx / d) * fart * dt; v.y += (dy / d) * fart * dt;
    if (v.cd1 <= 0) { v.cd1 = 5.5; for (let i = 0; i < 4; i++) nyFiende('svampis', v.x + slump(-20, 20), v.y + slump(-20, 20)); hand('pop'); }
    if (v.cd2 <= 0) { v.cd2 = 3.6; for (let i = 0; i < 3; i++) D.moln.push({ x: p.x + slump(-36, 36), y: p.y + slump(-36, 36), r: 16, t: -0.8, max: 3, dps: v.skada * 0.5, fiende: true }); }
  } else if (v.typ === 'glodkung') {
    if (v.dash > 0) { v.dash -= dt; v.x += v.dvx * dt; v.y += v.dvy * dt; if (rnd() < dt * 20) D.moln.push({ x: v.x, y: v.y, r: 9, t: 0, max: 2.5, dps: v.skada * 0.6, fiende: true, eld: true }); }
    else if (v.laddar > 0) { v.laddar -= dt; if (v.laddar <= 0) { v.dash = 0.9; v.dvx = (dx / d) * 160; v.dvy = (dy / d) * 160; } }
    else { v.x += (dx / d) * fart * dt; v.y += (dy / d) * fart * dt; }
    if (v.cd1 <= 0) { v.cd1 = 6; const n = 10 + (D.lager >= 12 ? 6 : 0); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; D.fskott.push({ typ: 'glod', x: v.x, y: v.y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, liv: 3.5, skada: v.skada * 0.55 }); } hand('lampa'); }
    if (v.cd2 <= 0 && v.dash <= 0) { v.cd2 = 5; v.laddar = 0.8; v.mal = { x: p.x, y: p.y }; }
  }
  if (!v.under && d < v.r + 5) traffaPim(v.skada);
}
function skadaVakt(s, tyst = false) {
  const v = D.vakt;
  if (!v || v.under || v.hp <= 0) return;
  if (harFossil('bete')) s *= 1.08;
  v.hp -= s; if (!tyst) v.ont = 0.1;
  if (v.hp <= 0) { v.hp = 0; v.doende = 0.6; v.dash = 0; v.laddar = 0; D.slowmo = 0.4; D.skak = 1.6; D.fskott = []; hand('vaktFaller'); }
}
const VAKTFARG = { jattemask: ['#f09888', '#d06c68', '#9c4a52'], kristallspindel: ['#b8ecf8', '#4fc3e8', '#2a70b0'], svampjatte: ['#d8f8b0', '#8ed870', '#3a7a3e'], glodkung: ['#ffe0a0', '#f0843c', '#9a3420'] };
function vaktBesegrad() {
  const v = D.vakt, farg = VAKTFARG[v.typ] || VAKTFARG.jattemask;
  // bitar i vaktens egen färg och en båge av glimmer
  for (let i = 0; i < 28; i++) D.fx.push({ x: v.x + slump(-v.r, v.r), y: v.y + slump(-v.r, v.r), vx: slump(-80, 80), vy: slump(-120, 10), t: 0, max: slump(0.5, 1.0), farg: valjEn(farg), g: 180, st: 2 });
  for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (i / 21 - 0.5) * 2.4; D.fx.push({ x: v.x, y: v.y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, t: 0, max: 0.8, farg: i % 3 ? '#f6d050' : '#fff8ec', g: 200 }); }
  D.fx.push({ ring: true, x: v.x, y: v.y, r: 6, max: 0.45, t: 0, farg: '#fff8ec', vr: 140 });
  for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (i / 17 - 0.5) * 2.6; D.plock.push({ typ: 'gl', st: 2, x: v.x + Math.cos(a) * (14 + slump(0, 16)), y: v.y + Math.sin(a) * (14 + slump(0, 16)), v: 10 }); }
  D.fynd += Math.round(60 * D.lager * D.tur);
  D.vakt = null; D.vaktKommer = true; D.lugn = true; D.vaktBesegrad = D.lager; D.skak = 2;
  for (const f of D.fiender) { D.kryp++; D.plock.push({ typ: 'gl', st: 0, x: f.x, y: f.y, v: 1 }); D.fx.push({ x: f.x, y: f.y, vx: slump(-30, 30), vy: slump(-40, 0), t: 0, max: 0.4, farg: '#fff8ec', g: 100 }); }
  D.fiender = []; D.fskott = []; D.ras = []; D.moln = D.moln.filter((m) => !m.fiende);
  if (harRelik('vaktkort')) D.valKo++;
  if (harFossil('ormbunke')) D.pim.hp = Math.min(D.pim.max, D.pim.hp + D.pim.max * 0.1);
  D.molly = mollyOppen() ? { lager: D.lager, kopt: false } : null;
  hittaBit();
  hand('besegrad', { lager: D.lager });
  // samla allt glimmer på skärmen
  for (const pl of D.plock) if (pl.typ === 'gl') pl.drag = true;
  D.efterVakt = 1.4;   // en stund att plocka upp glimret, i speltid (pausen stoppar den)
}
// en fossilbit (Fossilhyddan): högst så många som dagens räcker till
function hittaBit() {
  const b = fossilBit();
  if (!b) return;
  D.fossil = b; D.nyttText = { fossil: b, t: 2.8 };
  hand('fossil', b);
}
// Molly säljer en sak efter varje vakt, för glimmer ur den här dykningens fynd
export const mollyPris = (k) => MOLLY[k].kost(D.lager);
export function kopMolly(k) {
  const c = mollyPris(k);
  if (!D.molly || D.molly.kopt || D.fynd < c || (k === 'soppa' && D.pim.hp >= D.pim.max)) return false;
  D.fynd -= c; D.molly.kopt = k;
  if (k === 'soppa') D.pim.hp = Math.min(D.pim.max, D.pim.hp + D.pim.max * MOLLY.soppa.lak); else D.valKo++;
  hand('molly', { k, c });
  return true;
}
// gå ner ett lager med allt man har
export function djupare() {
  if (D.lager >= ANTAL_LAGER && D.dagens) return slut(true, true);
  D.lager++; D.t = 0; D.vaktKommer = false; D.lugn = false; D.varning = 0; D.elit = [45, 95, 145]; D.svarm = [30, 70, 110, 150]; D.ras = []; D.rasCd = 4;
  D.lagerTid = (D.dagens ? TID.dagens : TID.lager) + (harRelik('tid') ? 10 : 0);
  if (harRelik('skydd')) D.relikSkydd = 1;
  D.fiender = []; D.fskott = []; D.moln = []; D.bomber = []; D.molly = null; D.plock = D.plock.filter((p) => p.typ === 'gl');
  D.pim.hp = Math.min(D.pim.max, D.pim.hp + D.pim.max * 0.35);
  if (D.bagge.typ === 'pansar') D.bagge.skydd = baggSteg('pansar') >= 3 ? 2 : 1;
  D.laget = 'spel'; D.forsta = false;
  hand('djupare', { lager: D.lager });
}

// ---------- vapnen ----------
function narmast(x, y, max) {
  let b = null, bd = max * max;
  for (const f of D.fiender) { const d = (f.x - x) ** 2 + (f.y - y) ** 2; if (d < bd) { bd = d; b = f; } }
  const v = D.vakt; if (v && !v.under) { const d = (v.x - x) ** 2 + (v.y - y) ** 2 - v.r * v.r; if (d < bd) return v; }
  return b;
}
function traffa(m, s, o = {}) {
  if (m === D.vakt) { skadaVakt(e('blick') && rnd() < e('blick') * BLICK ? s * 2 : s); if (o.slow) m.slow = o.slow; if (o.bran) { m.bran = 2; m.branDps = o.bran; } return; }
  if (e('blick') && rnd() < e('blick') * BLICK) { s *= 2; D.fx.push({ krit: true, x: m.x, y: m.y - m.r, t: 0, max: 0.35 }); }
  if (o.kb) { const dx = m.x - D.pim.x, dy = m.y - D.pim.y, d = Math.hypot(dx, dy) || 1; m.kbx += (dx / d) * o.kb; m.kby += (dy / d) * o.kb; }
  if (o.slow) m.slow = o.slow;
  if (o.bran) { m.bran = 2; m.branDps = o.bran; }
  skadaFiende(m, s);
}
function inom(x, y, r, fn) {
  for (const f of nara(x, y, r)) fn(f);
  const v = D.vakt; if (v && !v.under && (v.x - x) ** 2 + (v.y - y) ** 2 <= (r + v.r) ** 2) fn(v);
}
function vapenUppdatera(dt) {
  const p = D.pim, T = D.takt, M = D.mult;
  for (const [k, w] of Object.entries(D.vapen)) {
    w.cd -= dt;
    const n = w.n, evo = w.evo ? 1 : 0;   // s2: utvecklat vapen
    if (k === 'borr' && w.cd <= 0) {
      const st = D.borrsteg, ben = D.borr === 'ben' && (D.borrNr + 1) % BEN.var === 0, rack = (24 + n * 2) * (st >= 2 ? 1.2 : 1) * D.omr * (ben ? BEN.rack : 1);
      const mal = narmast(p.x, p.y, rack + 6);
      if (!mal) { w.cd = 0.1; continue; }
      w.cd = [0.85, 0.78, 0.7, 0.64, 0.58][n - 1] * T * (st >= 3 ? 0.88 : 1);
      D.borrNr++;
      const runt = evo || ben, ggr = runt ? 6 : (n >= 4 ? 2 : 1) + (st >= 4 ? 1 : 0);
      const dmg = [11, 14, 17, 21, 26][n - 1] * M * (1 + (st >= 1 ? 0.15 : 0) + (st >= 5 ? 0.25 : 0)) * (ben ? BEN.skada : 1);
      const a = Math.atan2(mal.y - p.y, mal.x - p.x);
      p.fx = Math.cos(a) >= 0 ? 1 : -1; p.slag = 0.18;
      for (let j = 0; j < ggr; j++) {
        const aj = runt ? a + (j / ggr) * TAU : a + (j - (ggr - 1) / 2) * 0.5;
        D.fx.push({ bage: true, x: p.x, y: p.y, a: aj, r: rack, t: 0, max: 0.16, borr: D.borr });
        inom(p.x, p.y, rack, (f) => {
          let da = Math.atan2(f.y - p.y, f.x - p.x) - aj; da = Math.atan2(Math.sin(da), Math.cos(da));
          if (Math.abs(da) > 0.62 && Math.hypot(f.x - p.x, f.y - p.y) > (f.r || 5) + 6) return;
          traffa(f, dmg, { kb: 50, slow: D.borr === 'rot' ? 1.4 : 0, bran: D.borr === 'glod' ? dmg * 0.25 : 0 });
          if (D.borr === 'kristall') for (let i = 0; i < 3; i++) { const sa = aj + slump(-0.9, 0.9); D.skott.push({ typ: 'skarva', x: f.x, y: f.y, vx: Math.cos(sa) * 150, vy: Math.sin(sa) * 150, skada: dmg * 0.35, liv: 0.5, pierce: 1, r: 3, traff: new Set([f.id || 'v']) }); }
        });
      }
      if (ben) D.skak = Math.max(D.skak, 0.6);
      hand('hugg');
    } else if (k === 'lampa' && w.cd <= 0) {
      w.cd = 0.5;
      const r = lampAura(), dmg = [4, 6, 8, 11, 14][n - 1] * M * D.bas.bran * 0.5 * (evo ? 1.8 : 1);
      inom(p.x, p.y, r, (f) => traffa(f, dmg));
    } else if (k === 'sten' && w.cd <= 0) {
      w.cd = [1.3, 1.2, 1.1, 1.0, 0.9][n - 1] * T;
      const antal = [1, 2, 2, 3, 4][n - 1] + evo * 3, nara2 = D.fiender.filter((f) => (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < 120 * 120);
      if (D.vakt) nara2.push(D.vakt);
      for (let i = 0; i < antal && nara2.length; i++) {
        const m = valjEn(nara2), a = Math.atan2(m.y - p.y, m.x - p.x);
        D.skott.push({ typ: 'sten', x: p.x, y: p.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, skada: 9 * M * (1 + n * 0.08) * (evo ? 1.4 : 1), liv: 1.2, pierce: (n >= 3 ? 2 : 1) + evo * 3, r: 3, traff: new Set() });
      }
      if (nara2.length) hand('slunga');
    } else if (k === 'rotter') {
      const antal = evo ? 6 : [2, 2, 3, 3, 4][n - 1], fart = [2.4, 2.8, 3.0, 3.4, 3.8][n - 1], dmg = [7, 9, 11, 13, 16][n - 1] * M * (evo ? 1.5 : 1), r = (22 + n + evo * 4) * D.omr;
      D.rotVinkel += fart * dt;
      w.traff = w.traff || new Map();
      for (let i = 0; i < antal; i++) {
        const a = D.rotVinkel + (i / antal) * TAU, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        inom(x, y, 5, (f) => { const key = f.id || 'v', t = w.traff.get(key) || 0; if (D.total - t < 0.45) return; w.traff.set(key, D.total); traffa(f, dmg, { kb: 40 }); });
      }
    } else if (k === 'skalv' && w.cd <= 0) {
      w.cd = [3.6, 3.3, 3.0, 2.7, 2.4][n - 1] * T * (evo ? 0.65 : 1);
      const r = [30, 34, 38, 42, 48][n - 1] * (evo ? 1.35 : 1) * D.omr, dmg = [14, 18, 23, 28, 35][n - 1] * M * (evo ? 1.5 : 1);
      D.ringar.push({ x: p.x, y: p.y, r, t: 0, max: 0.3 });
      inom(p.x, p.y, r, (f) => traffa(f, dmg, { kb: 130 }));
      D.skak = Math.max(D.skak, 0.8); hand('skalv');
    } else if (k === 'sporer' && w.cd <= 0) {
      w.cd = [2.6, 2.4, 2.2, 2.0, 1.8][n - 1] * T;
      for (let i = 0; i < (n >= 4 ? 2 : 1); i++) {
        const m = D.fiender.length ? valjEn(D.fiender.filter((f) => Math.hypot(f.x - p.x, f.y - p.y) < 110)) : null;
        const x = m ? m.x : p.x + slump(-40, 40), y = m ? m.y : p.y + slump(-40, 40);
        D.moln.push({ x, y, r: Math.round(([16, 18, 20, 22, 24][n - 1] + evo * 8) * D.omr), t: 0, max: 3, dps: [6, 8, 10, 12, 15][n - 1] * M * (evo ? 1.4 : 1), lak: evo });
      }
    } else if (k === 'malar') {
      const antal = evo ? 6 : [1, 2, 2, 3, 4][n - 1];
      while (D.malar.length < antal) D.malar.push({ x: p.x, y: p.y, mal: null, cd: 0, f: 0 });
      const dmg = [8, 10, 12, 14, 17][n - 1] * M * (evo ? 1.5 : 1);
      for (const m of D.malar) {
        m.f += dt * 12; m.cd -= dt;
        if (!m.mal || m.mal.hp <= 0 || (m.mal !== D.vakt && !D.fiender.includes(m.mal))) m.mal = m.cd <= 0 ? narmast(m.x, m.y, 130) : null;
        const tx = m.mal ? m.mal.x : p.x + Math.cos(D.total * 2 + D.malar.indexOf(m)) * 16, ty = m.mal ? m.mal.y : p.y + Math.sin(D.total * 2 + D.malar.indexOf(m)) * 12;
        const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1;
        m.x += (dx / d) * Math.min(d, 95 * dt); m.y += (dy / d) * Math.min(d, 95 * dt);
        if (m.mal && d < (m.mal.r || 5) + 2) { traffa(m.mal, dmg); m.mal = null; m.cd = 0.35; }
      }
    } else if (k === 'kristall' && w.cd <= 0) {
      w.cd = [2.0, 1.85, 1.7, 1.55, 1.4][n - 1] * T;
      const antal = evo ? 12 : [3, 3, 4, 5, 6][n - 1], dmg = [9, 11, 13, 16, 19][n - 1] * M, bas = p.vx || p.vy ? p.dir : (p.fx > 0 ? 0 : Math.PI);
      for (let i = 0; i < antal; i++) { const a = evo ? bas + (i / antal) * TAU : bas + (i - (antal - 1) / 2) * 0.22; D.skott.push({ typ: 'skarva', x: p.x, y: p.y, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, skada: dmg, liv: 0.9, pierce: 3, r: 3, traff: new Set() }); }
      hand('kristall');
    } else if (k === 'rop' && w.cd <= 0) {
      const rack = ROP.rack[n - 1] * D.omr * (evo ? ROP.evo.rack : 1), mal = narmast(p.x, p.y, rack);
      if (!mal) { w.cd = 0.2; continue; }
      w.cd = ROP.takt[n - 1] * T;
      const a = Math.atan2(mal.y - p.y, mal.x - p.x), dmg = ROP.skada[n - 1] * M * (evo ? ROP.evo.skada : 1);
      inom(p.x, p.y, rack, (f) => {
        let da = Math.atan2(f.y - p.y, f.x - p.x) - a; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (!evo && Math.abs(da) > ROP.vinkel) return;
        traffa(f, dmg, { kb: ROP.knuff, slow: 0.8 });
      });
      D.fx.push({ rop: true, x: p.x, y: p.y, a, helt: !!evo, r: rack, t: 0, max: 0.4 });
      hand('rop');
    } else if (k === 'bomb' && w.cd <= 0) {
      const nara3 = D.fiender.filter((f) => (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < BOMB.sikte ** 2);
      if (D.vakt && !D.vakt.under) nara3.push(D.vakt);
      if (!nara3.length) { w.cd = 0.3; continue; }
      w.cd = BOMB.takt[n - 1] * T;
      for (let i = 0; i < BOMB.antal[n - 1] + (evo ? BOMB.evo.antal : 0); i++) { const m = valjEn(nara3); D.bomber.push({ x0: p.x, y0: p.y, x: m.x, y: m.y, t: 0, r: BOMB.radie[n - 1] * D.omr * (evo ? BOMB.evo.radie : 1), skada: BOMB.skada[n - 1] * M * (evo ? BOMB.evo.skada : 1) }); }
      hand('kast');
    }
  }
  for (const b of D.bomber) {
    b.t += dt;
    if (b.t < BOMB.flyg) continue;
    b.klar = true;
    inom(b.x, b.y, b.r, (f) => traffa(f, b.skada, { kb: 90 }));
    D.fx.push({ small: true, x: b.x, y: b.y, r: b.r, t: 0, max: 0.32 });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; D.fx.push({ x: b.x, y: b.y, vx: Math.cos(a) * slump(40, 90), vy: Math.sin(a) * slump(40, 90) - 20, t: 0, max: slump(0.3, 0.5), farg: valjEn(['#ff9a84', '#e8563f', '#fff8ec', '#f6d050']), g: 120, st: 2 }); }
    hand('small');
  }
  D.bomber = D.bomber.filter((b) => !b.klar);
  // sporer skadar
  for (const m of D.moln) {
    m.t += dt;
    if (m.t < 0) continue;
    if (m.fiende) { if (Math.hypot(D.pim.x - m.x, D.pim.y - m.y) < m.r && D.pim.skydd <= 0) traffaPim(m.dps * 0.6, 'vakt'); continue; }
    m.tick = (m.tick || 0) - dt;
    if (m.tick <= 0) { m.tick = 0.4; inom(m.x, m.y, m.r, (f) => traffa(f, m.dps * 0.4)); if (m.lak && Math.hypot(D.pim.x - m.x, D.pim.y - m.y) < m.r) D.pim.hp = Math.min(D.pim.max, D.pim.hp + D.pim.max * 0.01); }
  }
  D.moln = D.moln.filter((m) => m.t < m.max);
  // ringar (skalv) som skadar Pim (vakten)
  for (const r of D.ringar) { r.t += dt; if (r.fiende && !r.gjord && r.t > 0.05) { r.gjord = true; if (Math.hypot(D.pim.x - r.x, D.pim.y - r.y) < r.r) traffaPim(r.skada, r.kalla || 'vakt'); } }
  D.ringar = D.ringar.filter((r) => r.t < r.max);
}
function baggeUppdatera(dt) {
  const b = D.bagge, p = D.pim;
  if (!b.typ || b.typ === 'ingen') return;
  const tx = p.x - p.fx * 14, ty = p.y + 6, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
  if (d > 1) { b.x += dx * Math.min(1, dt * 5); b.y += dy * Math.min(1, dt * 5); b.f += dt * 8; }
  b.cd -= dt;
  const M = D.mult;
  const st = b.steg || 1;   // s5: baggen har vuxit (1–3)
  if (b.typ === 'bumle') { const r = 46 * (1 + (st - 1) * 0.3); for (const pl of D.plock) if (pl.typ === 'gl' && (pl.x - b.x) ** 2 + (pl.y - b.y) ** 2 < r * r) pl.drag = true; }
  else if (b.typ === 'skrapa' && b.cd <= 0) { const m = narmast(b.x, b.y, 26); if (m) { b.cd = 0.8; traffa(m, 10 * M * (1 + (st - 1) * 0.4)); D.fx.push({ bage: true, x: b.x, y: b.y, a: Math.atan2(m.y - b.y, m.x - b.x), r: 14, t: 0, max: 0.12 }); } }
  else if (b.typ === 'stjarnis' && b.cd <= 0) { const m = narmast(b.x, b.y, 110); if (m) { b.cd = 1.2 / (1 + (st - 1) * 0.3); const a = Math.atan2(m.y - b.y, m.x - b.x); D.skott.push({ typ: 'stjarna', x: b.x, y: b.y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, skada: 9 * M, liv: 1, pierce: 1, r: 3, traff: new Set() }); } }
  else if (b.typ === 'prick' && b.cd <= 0) {
    if (p.hp < p.max) { b.cd = PRICK.takt; p.hp = Math.min(p.max, p.hp + p.max * PRICK.lak * (1 + (st - 1) * PRICK.perSteg)); D.fx.push({ hjarta: true, x: b.x, y: b.y - 6, vx: 0, vy: -16, t: 0, max: 0.7 }); hand('lak'); } else b.cd = 0.5;
  } else if (b.typ === 'tordis') {
    D.kula += dt * KULA.fart; b.trf = b.trf || new Map();
    const kx = p.x + Math.cos(D.kula) * KULA.radie, ky = p.y + Math.sin(D.kula) * KULA.radie;
    b.kx = kx; b.ky = ky;
    inom(kx, ky, 6, (f) => { const key = f.id || 'v', t = b.trf.get(key) || -9; if (D.total - t < 0.6) return; b.trf.set(key, D.total); traffa(f, KULA.skada * M * (1 + (st - 1) * KULA.perSteg), { kb: KULA.knuff }); });
  } else if (b.typ === 'glodis' && b.cd <= 0) {
    const mal = D.fiender.filter((f) => (f.x - b.x) ** 2 + (f.y - b.y) ** 2 < 65 * 65).slice(0, 3 + (st - 1) * 2);
    if (D.vakt && (D.vakt.x - b.x) ** 2 + (D.vakt.y - b.y) ** 2 < 70 * 70) mal.push(D.vakt);
    if (mal.length) { b.cd = 1.5; let fx = b.x, fy = b.y; for (const m of mal) { D.fx.push({ blixt: true, x: fx, y: fy, x2: m.x, y2: m.y, t: 0, max: 0.15 }); fx = m.x; fy = m.y; traffa(m, 12 * M); } hand('gnista'); }
  }
}
function skottUppdatera(dt) {
  for (const s of D.skott) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.liv -= dt;
    inom(s.x, s.y, s.r, (f) => { if (s.pierce <= 0) return; const key = f.id || 'v'; if (s.traff.has(key)) return; s.traff.add(key); traffa(f, s.skada, { kb: 30 }); s.pierce--; });
    if (s.pierce <= 0) s.liv = 0;
  }
  D.skott = D.skott.filter((s) => s.liv > 0);
  const p = D.pim;
  for (const s of D.fskott) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.liv -= dt;
    if (Math.hypot(s.x - p.x, s.y - p.y) < 6 && p.skydd <= 0) { traffaPim(s.skada, s.kalla || 'vakt'); s.liv = 0; }
  }
  D.fskott = D.fskott.filter((s) => s.liv > 0);
}

// ---------- glimret och XP ----------
function plockUppdatera(dt) {
  const nos = D.nos * (D.forsta && D.t < 30 ? 1.8 : 1), p = D.pim, nos2 = nos * nos;   // m2
  for (const pl of D.plock) {
    if (pl.start && D.valKo > 0) continue;   // startkistorna öppnas efter gratiskorten, så att de kan utveckla vapnen
    const dx = p.x - pl.x, dy = p.y - pl.y, d2 = dx * dx + dy * dy;
    if (!pl.drag && (d2 < nos2 || (pl.typ !== 'gl' && d2 < 16 * 16))) pl.drag = true;
    if (pl.drag) { const d = Math.sqrt(d2) || 1, v = 160 + (pl.dv = (pl.dv || 0) + dt * 260); pl.x += (dx / d) * Math.min(d, v * dt); pl.y += (dy / d) * Math.min(d, v * dt); }
    if (d2 < 36) { pl.tagen = true; ta(pl); }
  }
  D.plock = D.plock.filter((pl) => !pl.tagen);
  if (D.plock.length > 400) D.plock.splice(0, D.plock.length - 400);
}
function ta(pl) {
  if (pl.typ === 'gl') {
    D.fynd += pl.v * glimmerFaktor(D.lager, miljoFor(D.lager), D.korn) * D.tur;
    D.rad += pl.v;
    D.xp += pl.v;
    hand('plopp');
    D.forstaKorn = false;
    let behov = xpTill(D.niva);
    while (D.xp >= behov) { D.xp -= behov; D.niva++; D.valKo++; behov = xpTill(D.niva); nivaHopp(); }
  } else if (pl.typ === 'mat') { D.pim.hp = Math.min(D.pim.max, D.pim.hp + D.pim.max * (D.lager >= 2 ? 0.2 : 0.3)); hand('mat'); }
  else if (pl.typ === 'magnet') { for (const q of D.plock) if (q.typ === 'gl') q.drag = true; hand('magnet'); }
  else if (pl.typ === 'kista') oppnaKista(pl);
}
// a3: NIVÅ! – en ljusring från Pim och texten, korten kommer efter 0,3 s
function nivaHopp() {
  D.nivaFx = 0.32; D.nivaText = 0.9;
  D.fx.push({ ring: true, x: D.pim.x, y: D.pim.y, r: 4, max: 0.4, t: 0, farg: '#b8ecf8', vr: 130 });
  D.fx.push({ ring: true, x: D.pim.x, y: D.pim.y, r: 2, max: 0.3, t: 0, farg: '#fff8ec', vr: 90 });
  hand('niva');
}
// m4: kistans ögonblick. Locket flyger, texten, sedan kistans kort. s2: utvecklar ett vapen. s6: elitkistorna har ibland en relik.
function oppnaKista(pl) {
  const extra = harRelik('kista') ? 40 : 0;
  D.fynd += (20 + extra) * D.tur; if (!pl.start) D.elitKistor++;
  D.kistaText = 1.4; D.kistaGlimmer = 20 + extra;
  for (let i = 0; i < 8; i++) D.fx.push({ x: pl.x + slump(-6, 6), y: pl.y - 4, vx: slump(-40, 40), vy: slump(-90, -50), t: 0, max: 0.6, farg: i % 2 ? '#c98e52' : '#f6d050', g: 220, st: 2 });
  D.fx.push({ ring: true, x: pl.x, y: pl.y, r: 3, max: 0.35, t: 0, farg: '#f6d050', vr: 100 });
  hand('kista');
  // s2: ett vapen på nivå 5 med rätt egenskap utvecklas i stället för ett kort
  const evo = Object.keys(EVO).find((k) => D.vapen[k]?.n >= MAXNIVA && !D.vapen[k].evo && e(EVO[k].egen) > 0);
  if (evo) { D.vapen[evo].evo = true; D.evoText = { k: evo, t: 2.4 }; hand('evo', { k: evo }); }
  else { D.valKo++; D.kistaKo++; }
  // s6: en relik när det gått RELIK_VAR elitkistor sedan den förra
  const tot = (S.elitKistor || 0) + D.elitKistor, saknas = Object.keys(RELIKER).filter((k) => !harRelik(k));
  if (!pl.start && tot - (S.relikVid || 0) >= RELIK_VAR(S.reliker.length) && saknas.length) { S.relikVid = tot; const k = valjEn(saknas); S.reliker.push(k); D.relikText = { k, t: 2.6 }; hand('relik', { k }); raknaOm(); }
}

// ---------- sidogångarna: egna regler i stället för vakten ----------
function nyGang(typ, steg) {
  const G = GANGAR[typ], R = gangRegler(typ, steg);
  return { typ, steg, namn: G.namn, ...R, svar: R.uppdrag === 'vagor' ? 0.6 : 1, n: 0, saker: [], sken: 1, stromA: 0, stromNy: 0, stromT: 0, stromKraft: GANG.strom * (steg === 2 ? 1.3 : 1), tid: 0, vag: 0, vagT: 0, klar: false, vann: false, narmast: null };
}
function plats(d0, d1) {   // en plats en bit från Pim, inte för nära en annan sak
  let b = null, bd = -1;
  for (let i = 0; i < 8; i++) {
    const a = rnd() * TAU, d = slump(d0, d1), x = D.pim.x + Math.cos(a) * d, y = D.pim.y + Math.sin(a) * d;
    const m = Math.min(999, ...D.gang.saker.filter((s) => !s.klar).map((s) => Math.hypot(s.x - x, s.y - y)));
    if (m > bd) { bd = m; b = { x, y }; }
    if (m > 110) break;
  }
  return b;
}
const nySak = (typ, d0, d1) => { D.gang.saker.push({ typ, ...plats(d0, d1), klar: false, p: 0, f: rnd() * 6 }); };
function gangStart() {
  const G = D.gang, [a0, a1] = GANG.avstand, [k0, k1] = GANG.kistaAvstand;
  if (G.uppdrag === 'stenar') for (let i = 0; i < 3; i++) nySak('sten', a0 * 0.6, a1);
  else if (G.uppdrag === 'kranar') for (let i = 0; i < 2; i++) nySak('kran', a0, a1);
  else if (G.uppdrag === 'kistor') { G.tid = GANG.kistTid[G.steg - 1]; for (let i = 0; i < 3; i++) nySak('kista', k0 * 0.7, k1); }
  else G.vagT = 2.5;
  G.stromA = rnd() * TAU; G.stromNy = G.stromA; G.stromT = GANG.stromByte + 2;
}
function ring(typ, n, r, gap = 1.4) { const g0 = rnd() * TAU; for (let i = 0; i < n; i++) { const a = g0 + gap / 2 + (i / Math.max(1, n - 1)) * (TAU - gap); nyFiende(typ, D.pim.x + Math.cos(a) * r, D.pim.y + Math.sin(a) * r); } }
function gangFramsteg(s) { const G = D.gang; if (s) s.klar = true; G.n++; hand('gangsteg', { n: G.n, mal: G.mal, uppdrag: G.uppdrag }); if (G.n >= G.mal) gangKlar(true); }
function gangUppdatera(dt) {
  const G = D.gang, p = D.pim, kryp = MILJO[G.miljo].fiender;
  if (G.klar) return;
  if (G.mork) G.sken = Math.max(GANG.svagast, G.sken - dt * (1 - GANG.svagast) / GANG.falna);
  if (G.strom) {   // vattnet för med sig Pim, krypen och glimret; en pil varnar innan det vänder
    G.stromT -= dt;
    if (G.stromT <= GANG.stromVarsel && G.stromNy === G.stromA) { G.stromNy = G.stromA + slump(1.6, 4.6); hand('strom'); }
    if (G.stromT <= 0) { G.stromA = G.stromNy; G.stromT = GANG.stromByte; }
    const k = G.stromKraft * (G.uppdrag === 'kranar' ? 1 - 0.5 * G.n / G.mal : 1), vx = Math.cos(G.stromA) * k * dt, vy = Math.sin(G.stromA) * k * dt;
    p.x += vx; p.y += vy;
    for (const f of D.fiender) if (!f.elit) { f.x += vx * 0.8; f.y += vy * 0.8; }
    for (const q of D.plock) if (!q.drag) { q.x += vx * 0.8; q.y += vy * 0.8; }
    G.strack = (G.strack || 0) + dt * k;
  }
  let b = null, bd = 1e9;
  for (const s of G.saker) {
    if (s.klar) continue;
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (s.typ === 'sten' && d < 13) { gangFramsteg(s); G.sken = 1; if (G.klar) return; nySak('sten', ...GANG.avstand); continue; }
    if (s.typ === 'kran') {
      if (d < GANG.kranRadie) { s.p += dt / GANG.kranTid; if (Math.floor(s.p * 4) !== Math.floor((s.p - dt / GANG.kranTid) * 4)) hand('kran'); } else s.p = Math.max(0, s.p - dt * 0.15);
      if (s.p >= 1) { gangFramsteg(s); if (G.klar) return; ring(kryp[1], 8, 120, 2.2); nySak('kran', ...GANG.avstand); continue; }
    }
    if (s.typ === 'kista' && d < 13) { oppnaKista({ x: s.x, y: s.y, start: true }); gangFramsteg(s); if (G.klar) return; ring(kryp[1], GANG.kistRing, 105, 2.2); nySak('kista', ...GANG.kistaAvstand); continue; }
    if (d < bd) { bd = d; b = s; }
  }
  G.narmast = b;
  if (G.saker.length > 8) G.saker = G.saker.filter((s) => !s.klar);
  if (G.uppdrag !== 'kistor' && D.total > GANG.maxTid[G.steg - 1]) return gangKlar(false);
  if (G.uppdrag === 'kistor') { G.tid -= dt; if (G.tid <= 0) { G.tid = 0; gangKlar(false); } }
  if (G.uppdrag === 'vagor') {
    G.vagT -= dt;
    if (G.vag > G.n && (G.vagT <= 0 || D.fiender.length <= 3)) { gangFramsteg(null); if (G.klar) return; G.vagT = GANG.vagPaus; }
    else if (G.vag === G.n && G.vagT <= 0) {
      G.vag++; G.vagT = GANG.vagTid;
      const n = GANG.vagAntal[0] + GANG.vagAntal[1] * (G.vag - 1), sista = G.vag === G.mal;
      ring(kryp[(G.vag - 1) % 2], n, 135); if (G.vag % 3 === 0 || sista) for (let i = 0; i < (sista ? 2 : 1); i++) nyFiende(kryp[2], ...kantPunkt(), sista && !i);
      hand('svarm');
    }
  }
}
// målet är nått (eller Kistjaktens tid är slut): lugn, glimret samlas ihop och Pim går hem
function gangKlar(vann) {
  const G = D.gang, p = D.pim;
  G.klar = true; G.vann = vann; D.lugn = true; D.efterGang = vann ? 1.8 : 1.2; D.gangText = 1.6;
  if (vann) {
    G.sken = 1; D.skak = 1.2;
    for (const f of D.fiender) { D.kryp++; D.plock.push({ typ: 'gl', st: 0, x: f.x, y: f.y, v: 1 }); D.fx.push({ x: f.x, y: f.y, vx: slump(-30, 30), vy: slump(-40, 0), t: 0, max: 0.4, farg: '#fff8ec', g: 100 }); }
    D.fx.push({ ring: true, x: p.x, y: p.y, r: 6, max: 0.5, t: 0, farg: '#f6d050', vr: 160 });
    hittaBit();
  }
  D.fiender = []; D.fskott = []; D.ras = [];
  D.valKo = 0;
  for (const pl of D.plock) if (pl.typ === 'gl') pl.drag = true;
  hand('gangklar', { typ: G.typ, steg: G.steg, vann });
}

// ---------- uppgraderingsvalet ----------
function oppnaVal() {
  D.valKo--;
  D.laget = 'val';
  // m6: korten i en serie: «Kort 1 av 3», gratiskort kan väljas åt en, kistans kort har egen rubrik
  if (!D.valSerie) D.valSerie = { nr: 0, av: 0 };
  D.valSerie.nr++; D.valSerie.av = D.valSerie.nr + D.valKo;
  D.valGratis = D.gratis > 0; if (D.gratis > 0) D.gratis--;
  D.valKista = D.kistaKo > 0; if (D.kistaKo > 0) D.kistaKo--;
  D.val = valAlternativ(3 + (extraVal() ? 1 : 0));
  if (!D.ny.forstaNiva) { D.ny.forstaNiva = true; hand('forstaNiva'); }
  hand('val');
}
export function valAlternativ(antal) {
  const kand = [];
  const nVap = Object.keys(D.vapen).length, nEg = Object.keys(D.egen).length;
  for (const k of vapenPool()) {
    const n = vn(k);
    if (n >= MAXNIVA) continue;
    if (!n && nVap >= PLATSER.vapen) continue;
    kand.push({ slag: 'vapen', k, n: n + 1, vikt: n ? 3 : 2.2 });
  }
  for (const k of egenPool()) {
    const n = e(k);
    if (n >= MAXNIVA) continue;
    if (!n && nEg >= PLATSER.egen) continue;
    kand.push({ slag: 'egen', k, n: n + 1, vikt: n ? 2 : 1.6 });
  }
  const ut = [];
  while (ut.length < antal && kand.length) {
    const sum = kand.reduce((a, c) => a + c.vikt, 0);
    let r = rnd() * sum, i = 0;
    for (; i < kand.length - 1; i++) { r -= kand[i].vikt; if (r <= 0) break; }
    ut.push(kand.splice(i, 1)[0]);
  }
  if (!ut.length) ut.push({ slag: 'mat', k: 'mat', n: 0 }, { slag: 'glimmer', k: 'glimmer', n: 0 });
  return ut;
}
export function valj(i) {
  const v = D.val?.[i];
  if (!v) return;
  if (v.slag === 'vapen') { if (D.vapen[v.k]) D.vapen[v.k].n++; else D.vapen[v.k] = { n: 1, cd: 0.2 }; }
  else if (v.slag === 'egen') { D.egen[v.k] = (D.egen[v.k] || 0) + 1; raknaOm(); }
  else if (v.slag === 'mat') D.pim.hp = Math.min(D.pim.max, D.pim.hp + D.pim.max * 0.3);
  else if (v.slag === 'glimmer') D.fynd += 30;
  D.val = null; D.laget = 'spel';
  if (D.valKo <= 0) D.valSerie = null;
  hand('valt', v);
}
// m6: «Välj åt mig» tar det kort som höjer nivån mest (ett vapen före en egenskap)
export function valjBasta() {
  const alt = D.val || [];
  let b = 0, bv = -1;
  alt.forEach((a, i) => { const v = (a.n || 0) * 2 + (a.slag === 'vapen' ? 1 : 0); if (v > bv) { bv = v; b = i; } });
  valj(b);
}
export const platserVapen = () => Object.entries(D.vapen);
export const platserEgen = () => Object.entries(D.egen);

// ---------- effekter ----------
function fxUppdatera(dt) {
  for (const f of D.fx || []) { f.t += dt; if (f.vx != null && !f.ring && !f.bage && !f.blixt) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; } }
  if (D.fx) D.fx = D.fx.filter((f) => f.t < f.max);
}

// ---------- slutet ----------
// hemma = Pim vände själv hem (allt glimmer), annars föll Pim (60 %). karnan = alla tolv lager klara.
export function slut(hemma, karnan = false) {
  if (!D.aktiv || D.laget === 'slut') return;
  const behall = hemma ? 1 : harRelik('hem') ? 0.7 : 0.6;
  const ut = Math.round(D.fynd * behall * (karnan ? 1.5 : 1));
  D.laget = 'slut';
  D.resultat = { hemma, karnan, glimmer: ut, tappat: hemma ? 0 : Math.round(D.fynd - ut), lager: D.lager, besegrad: D.vaktBesegrad, kryp: D.kryp, tid: D.total, niva: D.niva, dagens: D.dagens, startLager: D.startLager, gang: D.gang ? { typ: D.gang.typ, steg: D.gang.steg, vann: !!D.gang.vann, n: D.gang.n, mal: D.gang.mal } : null, fossil: D.fossil, dodade: D.dodade, elitKistor: D.elitKistor, bagge: D.bagge.typ, provBorr: D.provBorr };
  hand('slut', D.resultat);
}
export function avsluta() { D.aktiv = false; }
export function paus(p) { if (!D.aktiv) return; if (p && D.laget === 'spel') D.laget = 'paus'; else if (!p && D.laget === 'paus') D.laget = 'spel'; }
export const evoMojlig = (k) => !!EVO[k] && D.vapen[k]?.n >= MAXNIVA && !D.vapen[k].evo && e(EVO[k].egen) > 0;
