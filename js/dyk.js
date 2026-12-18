// Burrowbright – dykningen: Pim, krypen, vakten, vapnen, glimret och nivåerna. Bara simulering, ritas i dykvy.js.
// Ett lager tar 3 minuter (första dykningen 95 s, dagens dykning 90 s per lager). Sedan kommer lagrets vakt.
// Besegrad vakt: gå djupare eller vänd hem med fynden. Faller Pim flyr den hem och tappar 40 % av fynden.
import { LAGER, MILJO, FIENDE, VAKT, VAPEN, EGEN, MAXNIVA, PLATSER, TID, LAMPOR, xpTill, glimmerFaktor, ANTAL_LAGER } from './data.js';
import { S, vapenPool, egenPool, extraVal } from './lager.js';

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
  if (dagens) return dagensOrdning(D.dagNr ?? dagNr())[Math.min(3, Math.floor((lager - 1) / 3))];
  return LAGER[lager].m;
}

// ---------- start ----------
export function startaDyk({ lager = 1, dagens = false, forsta = false } = {}) {
  rnd = dagens ? seedRng(dagNr() * 7919 + 17) : Math.random;
  const kok = S.kok, lampa = LAMPOR[S.val.lampa] || LAMPOR.sprackla;
  Object.assign(D, {
    aktiv: true, lager, startLager: lager, dagens, dagNr: dagNr(), forsta, laget: 'spel',
    t: 0, total: 0, kryp: 0, fynd: 0, rad: 0, vaktBesegrad: 0, lagerTid: forsta ? TID.forsta : dagens ? TID.dagens : TID.lager,
    pim: { x: 0, y: 0, vx: 0, vy: 0, dir: 0, fx: 1, hp: 0, max: 0, skydd: 0, f: 0, ft: 0, ont: 0, slag: 0, sk: 0 },
    bas: { liv: 100 + kok.liv * 10, skada: 1 + kok.skada * 0.06, fart: 44 * (1 + kok.fart * 0.04), nos: 22 * (1 + kok.nos * 0.15), glimmer: 1 + kok.glimmer * 0.08, ljus: 70 * (1 + kok.ljus * 0.06) * lampa.r, bran: lampa.bran },
    vapen: { borr: { n: 1, cd: 0.4 } }, egen: {}, xp: 0, niva: 1,
    fiender: [], skott: [], fskott: [], moln: [], plock: [], fx: [], ringar: [], spar: [], vakt: null, varning: 0,
    bagge: { typ: S.val.bagge, x: -10, y: 6, cd: 0, skydd: S.val.bagge === 'pansar' ? 1 : 0, f: 0 },
    malar: [], rotVinkel: 0, spawnAck: 0, elit: [55, 120], svarm: [40, 95, 150], valKo: 0, val: null, idNr: 1,
    borr: S.val.borr, borrsteg: S.borrsteg[S.val.borr] || 0, styr: { x: 0, y: 0 }, skak: 0, ny: { forstaNiva: false }, efterVakt: 0, lugn: false, vaktKommer: false,
  });
  if (lager > 1) { // börjar man djupare får man lite startkraft
    D.vapen.lampa = { n: 1, cd: 0 }; D.niva = 1 + Math.round(lager * 1.5); D.valKo = Math.round(lager * 1.5);
  }
  raknaOm();
  D.pim.hp = D.pim.max;
  hand('start', { lager, dagens });
}

// ---------- härledda värden ----------
const e = (k) => D.egen[k] || 0;
const vn = (k) => D.vapen[k]?.n || 0;
function raknaOm() {
  const B = D.bas, gamla = D.pim.max || 0;
  D.pim.max = Math.round(B.liv * (1 + e('hjarta') * 0.2));
  if (gamla && D.pim.max > gamla) D.pim.hp += D.pim.max - gamla;
  D.fart = B.fart * (1 + e('tassar') * 0.08);
  D.nos = B.nos * (1 + e('magnet') * 0.3);
  D.mult = B.skada * (1 + e('kraft') * 0.12);
  D.takt = 1 - e('takt') * 0.08;
  D.tal = 1 - e('pansar') * 0.08;
  D.ljus = B.ljus * (1 + e('lykta') * 0.12);
  D.laka = e('laka') * 0.3;
  D.tur = B.glimmer * (1 + e('tur') * 0.12);
}
export const ljusRadie = () => D.ljus;
export const lampAura = () => (vn('lampa') ? Math.round(D.ljus * 0.42 * [1, 1.1, 1.2, 1.32, 1.45][vn('lampa') - 1]) : 0);

// ---------- styrning ----------
export function styr(x, y) { if (!D.styr) return; D.styr.x = x; D.styr.y = y; }

// ---------- uppdatering ----------
export function uppdatera(dt) {
  if (!D.aktiv || D.laget !== 'spel') { fxUppdatera(dt); return; }
  dt = Math.min(dt, 0.05);
  D.t += dt; D.total += dt;
  if (D.efterVakt > 0) { D.efterVakt -= dt; if (D.efterVakt <= 0) { D.laget = 'besegrad'; hand('valDjup', { lager: D.lager }); return; } }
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
  p.skydd = Math.max(0, p.skydd - dt); p.ont = Math.max(0, p.ont - dt); p.slag = Math.max(0, p.slag - dt);
  if (D.laka) p.hp = Math.min(p.max, p.hp + D.laka * dt);
  D.skak = Math.max(0, D.skak - dt * 6);

  spawna(dt);
  vaktUppdatera(dt);
  fienderUppdatera(dt);
  vapenUppdatera(dt);
  baggeUppdatera(dt);
  skottUppdatera(dt);
  plockUppdatera(dt);
  fxUppdatera(dt);

  // vakten kommer när tiden är slut
  if (!D.vakt && !D.vaktKommer && D.t >= D.lagerTid - 3) { D.vaktKommer = true; D.varning = 3; hand('varning'); }
  if (D.varning > 0) { D.varning -= dt; if (D.varning <= 0 && !D.vakt) skapaVakt(); }
  if (D.valKo > 0 && D.laget === 'spel') oppnaVal();
  if (p.hp <= 0) slut(false);
}

// ---------- krypen ----------
function spawna(dt) {
  if (D.lugn) return;
  const L = LAGER[D.lager], miljo = MILJO[miljoFor(D.lager)], andel = Math.min(1, D.t / D.lagerTid);
  let takt = (1.7 + andel * 2.8) * L.n * (D.forsta ? 0.85 : 1);
  if (D.vakt) takt *= 0.35;
  D.spawnAck += takt * dt;
  while (D.spawnAck >= 1) {
    D.spawnAck -= 1;
    if (D.fiender.length >= 170) break;
    const v = rnd(), typ = andel < 0.3 ? (v < 0.8 ? miljo.fiender[0] : miljo.fiender[1]) : andel < 0.66 ? (v < 0.45 ? miljo.fiender[0] : v < 0.85 ? miljo.fiender[1] : miljo.fiender[2]) : (v < 0.3 ? miljo.fiender[0] : v < 0.62 ? miljo.fiender[1] : miljo.fiender[2]);
    nyFiende(typ, ...kantPunkt());
  }
  if (!D.vakt) {
    if (D.elit.length && D.t >= D.elit[0] * (D.lagerTid / 180)) { D.elit.shift(); nyFiende(valjEn(miljo.fiender), ...kantPunkt(), true); }
    if (D.svarm.length && D.t >= D.svarm[0] * (D.lagerTid / 180)) {
      D.svarm.shift();
      const n = Math.round(14 * L.n), r = 150, typ = miljo.fiender[0];
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU; nyFiende(typ, D.pim.x + Math.cos(a) * r, D.pim.y + Math.sin(a) * r); }
      hand('svarm');
    }
  }
}
function kantPunkt() {
  // strax utanför ljuscirkeln, i mörkret (inte så långt bort att det tar en evighet innan krypen kommer)
  const a = rnd() * TAU, r = Math.max(110, D.ljus * 1.25) + rnd() * 30;
  return [D.pim.x + Math.cos(a) * r, D.pim.y + Math.sin(a) * r * 1.2];
}
function nyFiende(typ, x, y, elit = false) {
  const F = FIENDE[typ], L = LAGER[D.lager], andel = Math.min(1, D.t / D.lagerTid);
  const liv = F.liv * L.h * (1 + andel * 0.55) * (elit ? 9 : 1) * (D.forsta ? 0.8 : 1);
  D.fiender.push({ id: D.idNr++, typ, x, y, hp: liv, max: liv, r: F.r * (elit ? 2 : 1), fart: F.fart * (elit ? 0.8 : 1) * slump(0.9, 1.1), skada: F.skada * (0.92 + D.lager * 0.07) * (elit ? 1.5 : 1), xp: F.xp * (elit ? 10 : 1), elit, f: rnd() * 2, ont: 0, slow: 0, bran: 0, kbx: 0, kby: 0, fas: rnd() * TAU });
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
    for (const o of nara(f.x, f.y, f.r + 2)) {
      if (o === f) continue;
      const ox = f.x - o.x, oy = f.y - o.y, od = Math.hypot(ox, oy) || 0.01, min = f.r + o.r - 2;
      if (od < min) { vx += (ox / od) * (min - od) * 8; vy += (oy / od) * (min - od) * 8; }
    }
    f.x += (vx + f.kbx) * dt; f.y += (vy + f.kby) * dt;
    f.kbx *= Math.pow(0.02, dt); f.kby *= Math.pow(0.02, dt);
    // för långt bort (bakom Pim): flytta fram dem igen
    if (d > 320 && !f.elit) { const [nx, ny] = kantPunkt(); f.x = nx; f.y = ny; }
    // beröring
    if (d < f.r + 5 && p.skydd <= 0) traffaPim(f.skada);
  }
  D.fiender = D.fiender.filter((f) => f.hp > 0);
}
export function traffaPim(skada) {
  const p = D.pim;
  if (p.skydd > 0 || D.laget !== 'spel') return;
  if (D.bagge.typ === 'pansar' && D.bagge.skydd > 0) { D.bagge.skydd = 0; p.skydd = 0.8; hand('sköld'); D.fx.push({ ring: true, x: p.x, y: p.y, r: 4, max: 0.35, t: 0, farg: '#a8d65a', vr: 60 }); return; }
  p.hp -= skada * D.tal; p.skydd = 0.6; p.ont = 0.25; D.skak = 1;
  hand('ont');
}
function skadaFiende(f, s, tyst = false) {
  if (f.hp <= 0) return;
  f.hp -= s;
  if (!tyst) f.ont = 0.12;
  if (f.hp <= 0) dodFiende(f);
}
function dodFiende(f) {
  D.kryp++;
  const F = FIENDE[f.typ], c = { mask: '#f09888', sugga: '#9890a8', loppa: '#b98450', kvalster: '#4fc3e8', spindling: '#a874d0', mal: '#f0e4cc', sporboll: '#f0e4cc', svampis: '#e8563f', snigel: '#8ed870', glodlarv: '#f0843c', magmasnigel: '#d9532b', gnista: '#f6d050' }[f.typ] || '#fff';
  for (let i = 0; i < (f.elit ? 14 : 5); i++) D.fx.push({ x: f.x, y: f.y, vx: slump(-40, 40), vy: slump(-50, 10), t: 0, max: slump(0.25, 0.5), farg: c, g: 120 });
  // glimret: korn efter hur mycket XP krypet ger
  let xp = f.xp;
  if (f.elit) { D.plock.push({ typ: 'kista', x: f.x, y: f.y, v: 1 }); hand('elit'); }
  while (xp > 0) { const st = xp >= 10 ? 2 : xp >= 3 ? 1 : 0, v = [1, 3, 10][st]; xp -= v; D.plock.push({ typ: 'gl', st, x: f.x + slump(-4, 4), y: f.y + slump(-4, 4), v }); }
  if (rnd() < 0.012) D.plock.push({ typ: 'mat', x: f.x, y: f.y });
  if (rnd() < 0.004) D.plock.push({ typ: 'magnet', x: f.x, y: f.y });
  hand('pop', { elit: f.elit });
}

// ---------- vakten ----------
function skapaVakt() {
  const m = miljoFor(D.lager), typ = MILJO[m].vakt, V = VAKT[typ], L = LAGER[D.lager];
  // dagens dykning blandar miljöerna: vakten får ett namn ur sin egen miljö
  const namn = D.dagens ? LAGER.filter((x) => x && x.m === m)[(D.lager - 1) % 3].vakt : L.vakt;
  const liv = V.liv * L.h * (D.forsta ? 0.6 : 1) * (D.dagens ? 0.7 : 1);
  const a = rnd() * TAU;
  D.vakt = { typ, x: D.pim.x + Math.cos(a) * 150, y: D.pim.y + Math.sin(a) * 150, hp: liv, max: liv, r: V.r, fart: V.fart, skada: V.skada * (0.9 + D.lager * 0.1), t: 0, f: 0, ont: 0, slow: 0, under: false, mal: null, led: [], cd1: 3, cd2: 5, laddar: 0, dash: 0, namn };
  hand('vakt', { typ, namn });
}
function vaktUppdatera(dt) {
  const v = D.vakt, p = D.pim;
  if (!v) return;
  if (v.hp <= 0) { vaktBesegrad(); return; }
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
  v.hp -= s; if (!tyst) v.ont = 0.1;
  if (v.hp <= 0) vaktBesegrad();
}
function vaktBesegrad() {
  const v = D.vakt;
  for (let i = 0; i < 40; i++) D.fx.push({ x: v.x, y: v.y, vx: slump(-90, 90), vy: slump(-110, 30), t: 0, max: slump(0.4, 0.9), farg: valjEn(['#f6d050', '#fff8ec', '#e8563f', '#4fc3e8']), g: 140 });
  for (let i = 0; i < 18; i++) D.plock.push({ typ: 'gl', st: 2, x: v.x + slump(-20, 20), y: v.y + slump(-20, 20), v: 10 });
  D.fynd += Math.round(60 * D.lager * D.tur);
  D.vakt = null; D.vaktKommer = true; D.lugn = true; D.vaktBesegrad = D.lager; D.skak = 2;
  for (const f of D.fiender) { D.kryp++; D.plock.push({ typ: 'gl', st: 0, x: f.x, y: f.y, v: 1 }); D.fx.push({ x: f.x, y: f.y, vx: slump(-30, 30), vy: slump(-40, 0), t: 0, max: 0.4, farg: '#fff8ec', g: 100 }); }
  D.fiender = []; D.fskott = []; D.moln = D.moln.filter((m) => !m.fiende);
  hand('besegrad', { lager: D.lager });
  // samla allt glimmer på skärmen
  for (const pl of D.plock) if (pl.typ === 'gl') pl.drag = true;
  D.efterVakt = 1.4;   // en stund att plocka upp glimret, i speltid (pausen stoppar den)
}
// gå ner ett lager med allt man har
export function djupare() {
  if (D.lager >= ANTAL_LAGER) return slut(true, true);
  D.lager++; D.t = 0; D.vaktKommer = false; D.lugn = false; D.varning = 0; D.elit = [55, 120]; D.svarm = [40, 95, 150];
  D.lagerTid = D.dagens ? TID.dagens : TID.lager;
  D.fiender = []; D.fskott = []; D.moln = []; D.plock = D.plock.filter((p) => p.typ === 'gl');
  D.pim.hp = Math.min(D.pim.max, D.pim.hp + D.pim.max * 0.35);
  if (D.bagge.typ === 'pansar') D.bagge.skydd = 1;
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
  if (m === D.vakt) { skadaVakt(s); if (o.slow) m.slow = o.slow; if (o.bran) { m.bran = 2; m.branDps = o.bran; } return; }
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
    const n = w.n;
    if (k === 'borr' && w.cd <= 0) {
      const st = D.borrsteg, rack = (24 + n * 2) * (st >= 2 ? 1.2 : 1);
      const mal = narmast(p.x, p.y, rack + 6);
      if (!mal) { w.cd = 0.1; continue; }
      w.cd = [0.85, 0.78, 0.7, 0.64, 0.58][n - 1] * T * (st >= 3 ? 0.88 : 1);
      const ggr = (n >= 4 ? 2 : 1) + (st >= 4 ? 1 : 0);
      const dmg = [11, 14, 17, 21, 26][n - 1] * M * (1 + (st >= 1 ? 0.15 : 0) + (st >= 5 ? 0.25 : 0));
      const a = Math.atan2(mal.y - p.y, mal.x - p.x);
      p.fx = Math.cos(a) >= 0 ? 1 : -1; p.slag = 0.18;
      for (let j = 0; j < ggr; j++) {
        const aj = a + (j - (ggr - 1) / 2) * 0.5;
        D.fx.push({ bage: true, x: p.x, y: p.y, a: aj, r: rack, t: 0, max: 0.16, borr: D.borr });
        inom(p.x, p.y, rack, (f) => {
          let da = Math.atan2(f.y - p.y, f.x - p.x) - aj; da = Math.atan2(Math.sin(da), Math.cos(da));
          if (Math.abs(da) > 0.62 && Math.hypot(f.x - p.x, f.y - p.y) > (f.r || 5) + 6) return;
          traffa(f, dmg, { kb: 50, slow: D.borr === 'rot' ? 1.4 : 0, bran: D.borr === 'glod' ? dmg * 0.25 : 0 });
          if (D.borr === 'kristall') for (let i = 0; i < 3; i++) { const sa = aj + slump(-0.9, 0.9); D.skott.push({ typ: 'skarva', x: f.x, y: f.y, vx: Math.cos(sa) * 150, vy: Math.sin(sa) * 150, skada: dmg * 0.35, liv: 0.5, pierce: 1, r: 3, traff: new Set([f.id || 'v']) }); }
        });
      }
      hand('hugg');
    } else if (k === 'lampa' && w.cd <= 0) {
      w.cd = 0.5;
      const r = lampAura(), dmg = [4, 6, 8, 11, 14][n - 1] * M * D.bas.bran * 0.5;
      inom(p.x, p.y, r, (f) => traffa(f, dmg));
    } else if (k === 'sten' && w.cd <= 0) {
      w.cd = [1.3, 1.2, 1.1, 1.0, 0.9][n - 1] * T;
      const antal = [1, 2, 2, 3, 4][n - 1], nara2 = D.fiender.filter((f) => (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < 120 * 120);
      if (D.vakt) nara2.push(D.vakt);
      for (let i = 0; i < antal && nara2.length; i++) {
        const m = valjEn(nara2), a = Math.atan2(m.y - p.y, m.x - p.x);
        D.skott.push({ typ: 'sten', x: p.x, y: p.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, skada: 9 * M * (1 + n * 0.08), liv: 1.2, pierce: n >= 3 ? 2 : 1, r: 3, traff: new Set() });
      }
      if (nara2.length) hand('slunga');
    } else if (k === 'rotter') {
      const antal = [2, 2, 3, 3, 4][n - 1], fart = [2.4, 2.8, 3.0, 3.4, 3.8][n - 1], dmg = [7, 9, 11, 13, 16][n - 1] * M, r = 22 + n;
      D.rotVinkel += fart * dt;
      w.traff = w.traff || new Map();
      for (let i = 0; i < antal; i++) {
        const a = D.rotVinkel + (i / antal) * TAU, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        inom(x, y, 5, (f) => { const key = f.id || 'v', t = w.traff.get(key) || 0; if (D.total - t < 0.45) return; w.traff.set(key, D.total); traffa(f, dmg, { kb: 40 }); });
      }
    } else if (k === 'skalv' && w.cd <= 0) {
      w.cd = [3.6, 3.3, 3.0, 2.7, 2.4][n - 1] * T;
      const r = [30, 34, 38, 42, 48][n - 1], dmg = [14, 18, 23, 28, 35][n - 1] * M;
      D.ringar.push({ x: p.x, y: p.y, r, t: 0, max: 0.3 });
      inom(p.x, p.y, r, (f) => traffa(f, dmg, { kb: 130 }));
      D.skak = Math.max(D.skak, 0.8); hand('skalv');
    } else if (k === 'sporer' && w.cd <= 0) {
      w.cd = [2.6, 2.4, 2.2, 2.0, 1.8][n - 1] * T;
      for (let i = 0; i < (n >= 4 ? 2 : 1); i++) {
        const m = D.fiender.length ? valjEn(D.fiender.filter((f) => Math.hypot(f.x - p.x, f.y - p.y) < 110)) : null;
        const x = m ? m.x : p.x + slump(-40, 40), y = m ? m.y : p.y + slump(-40, 40);
        D.moln.push({ x, y, r: [16, 18, 20, 22, 24][n - 1], t: 0, max: 3, dps: [6, 8, 10, 12, 15][n - 1] * M });
      }
    } else if (k === 'malar') {
      const antal = [1, 2, 2, 3, 4][n - 1];
      while (D.malar.length < antal) D.malar.push({ x: p.x, y: p.y, mal: null, cd: 0, f: 0 });
      const dmg = [8, 10, 12, 14, 17][n - 1] * M;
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
      const antal = [3, 3, 4, 5, 6][n - 1], dmg = [9, 11, 13, 16, 19][n - 1] * M, bas = p.vx || p.vy ? p.dir : (p.fx > 0 ? 0 : Math.PI);
      for (let i = 0; i < antal; i++) { const a = bas + (i - (antal - 1) / 2) * 0.22; D.skott.push({ typ: 'skarva', x: p.x, y: p.y, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, skada: dmg, liv: 0.9, pierce: 3, r: 3, traff: new Set() }); }
      hand('kristall');
    }
  }
  // sporer skadar
  for (const m of D.moln) {
    m.t += dt;
    if (m.t < 0) continue;
    if (m.fiende) { if (Math.hypot(D.pim.x - m.x, D.pim.y - m.y) < m.r && D.pim.skydd <= 0) traffaPim(m.dps * 0.6); continue; }
    m.tick = (m.tick || 0) - dt;
    if (m.tick <= 0) { m.tick = 0.4; inom(m.x, m.y, m.r, (f) => traffa(f, m.dps * 0.4)); }
  }
  D.moln = D.moln.filter((m) => m.t < m.max);
  // ringar (skalv) som skadar Pim (vakten)
  for (const r of D.ringar) { r.t += dt; if (r.fiende && !r.gjord && r.t > 0.05) { r.gjord = true; if (Math.hypot(D.pim.x - r.x, D.pim.y - r.y) < r.r) traffaPim(r.skada); } }
  D.ringar = D.ringar.filter((r) => r.t < r.max);
}
function baggeUppdatera(dt) {
  const b = D.bagge, p = D.pim;
  if (!b.typ || b.typ === 'ingen') return;
  const tx = p.x - p.fx * 14, ty = p.y + 6, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
  if (d > 1) { b.x += dx * Math.min(1, dt * 5); b.y += dy * Math.min(1, dt * 5); b.f += dt * 8; }
  b.cd -= dt;
  const M = D.mult;
  if (b.typ === 'bumle') { for (const pl of D.plock) if (pl.typ === 'gl' && (pl.x - b.x) ** 2 + (pl.y - b.y) ** 2 < 46 * 46) pl.drag = true; }
  else if (b.typ === 'skrapa' && b.cd <= 0) { const m = narmast(b.x, b.y, 26); if (m) { b.cd = 0.8; traffa(m, 10 * M); D.fx.push({ bage: true, x: b.x, y: b.y, a: Math.atan2(m.y - b.y, m.x - b.x), r: 14, t: 0, max: 0.12 }); } }
  else if (b.typ === 'stjarnis' && b.cd <= 0) { const m = narmast(b.x, b.y, 110); if (m) { b.cd = 1.2; const a = Math.atan2(m.y - b.y, m.x - b.x); D.skott.push({ typ: 'stjarna', x: b.x, y: b.y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, skada: 9 * M, liv: 1, pierce: 1, r: 3, traff: new Set() }); } }
  else if (b.typ === 'glodis' && b.cd <= 0) {
    const mal = D.fiender.filter((f) => (f.x - b.x) ** 2 + (f.y - b.y) ** 2 < 65 * 65).slice(0, 3);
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
    if (Math.hypot(s.x - p.x, s.y - p.y) < 6 && p.skydd <= 0) { traffaPim(s.skada); s.liv = 0; }
  }
  D.fskott = D.fskott.filter((s) => s.liv > 0);
}

// ---------- glimret och XP ----------
function plockUppdatera(dt) {
  const p = D.pim, nos2 = D.nos * D.nos;
  for (const pl of D.plock) {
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
    D.fynd += pl.v * glimmerFaktor(D.lager) * D.tur;
    D.rad += pl.v;
    D.xp += pl.v;
    hand('plopp');
    let behov = xpTill(D.niva);
    while (D.xp >= behov) { D.xp -= behov; D.niva++; D.valKo++; behov = xpTill(D.niva); }
  } else if (pl.typ === 'mat') { D.pim.hp = Math.min(D.pim.max, D.pim.hp + D.pim.max * 0.3); hand('mat'); }
  else if (pl.typ === 'magnet') { for (const q of D.plock) if (q.typ === 'gl') q.drag = true; hand('magnet'); }
  else if (pl.typ === 'kista') { D.valKo++; D.fynd += 20 * D.tur; hand('kista'); }
}

// ---------- uppgraderingsvalet ----------
function oppnaVal() {
  D.valKo--;
  D.laget = 'val';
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
  hand('valt', v);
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
  const ut = Math.round(D.fynd * (hemma ? 1 : 0.6) * (karnan ? 1.5 : 1));
  D.laget = 'slut';
  D.resultat = { hemma, karnan, glimmer: ut, tappat: hemma ? 0 : Math.round(D.fynd - ut), lager: D.lager, besegrad: D.vaktBesegrad, kryp: D.kryp, tid: D.total, niva: D.niva, dagens: D.dagens, startLager: D.startLager };
  hand('slut', D.resultat);
}
export function avsluta() { D.aktiv = false; }
export function paus(p) { if (!D.aktiv) return; if (p && D.laget === 'spel') D.laget = 'paus'; else if (!p && D.laget === 'paus') D.laget = 'spel'; }
