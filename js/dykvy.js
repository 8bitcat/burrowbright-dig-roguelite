// Burrowbright – dykningen på skärmen: marken, dekoren, krypen, vakten, Pim, skotten, mörkret med pannlampans
// ljuscirkel och kägla, och HUD:en (hälsa, lager, tid, XP, platserna, paus).
import { g, V, PAL, rect, px, bild, skugga, stapel, skriv, stycke, textW, zon, knappRita, pek, skylt, fack } from './skarm.js';
import * as RT from './ritning.js';
import { D, ljusRadie, lampAura, miljoFor, platserVapen, platserEgen, FALL_TID } from './dyk.js';
import { lagerInfo, xpTill, MILJO, EVO, RELIKER, VAPEN, GANGAR, GANG, FOSSIL, BOMB, DUK_LAS } from './data.js';
import { harRelik, upplast } from './lager.js';
import { T, tid } from './sprak.js';

const A = () => window.ARK;
let kx = 0, ky = 0;                       // kamerans övre vänstra hörn i världen (hela bildpunkter)
const sx = (x) => Math.round(x - kx), sy = (y) => Math.round(y - ky);

// ---------- ljusmasker (dithrade cirklar och käglor i hela bildpunkter, ingen utjämning) ----------
const maskCache = new Map();
function ljusCirkel(r) {
  r = Math.max(4, Math.round(r / 2) * 2);
  const k = 'c' + r;
  let c = maskCache.get(k);
  if (c) return c;
  const P = A().Pix(r * 2 + 1, r * 2 + 1);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y) / r;
    let a = d < 0.62 ? 1 : d < 0.8 ? 0.72 : d < 0.93 ? 0.42 : d <= 1 ? (A().bayer(x, y) < 0.5 ? 0.22 : 0) : 0;
    if (d >= 0.62 && d < 0.8 && A().bayer(x, y) < 0.25) a = 1;
    if (a > 0) P.px(r + x, r + y, 0xffffff, a);
  }
  c = P.canvas(); maskCache.set(k, c);
  return c;
}
function ljusKagla(r, rikt) {
  r = Math.round(r / 4) * 4;
  const v = ((Math.round(rikt / (Math.PI / 8)) % 16) + 16) % 16, k = `k${r}_${v}`;
  let c = maskCache.get(k);
  if (c) return c;
  const a0 = v * Math.PI / 8, P = A().Pix(r * 2 + 1, r * 2 + 1);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y); if (d > r || d < 8) continue;
    let da = Math.atan2(y, x) - a0; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)));
    const bredd = 0.42;
    if (da > bredd + 0.12) continue;
    const kant = da > bredd ? (A().bayer(x, y) < 0.5 ? 0.3 : 0) : d / r > 0.85 ? (A().bayer(x, y) < 0.5 ? 0.45 : 0.15) : 0.62 - (d / r) * 0.25;
    if (kant > 0) P.px(r + x, r + y, 0xffffff, kant);
  }
  c = P.canvas(); maskCache.set(k, c);
  return c;
}
// mörkret får en ton av grottan: brunt i jorden, blått vid kristallerna, grönt bland svamparna, rött i kärnan
const MORKFARG = { rot: '#1b1420', kri: '#141430', svp: '#101e1c', glo: '#200f16' };
let morker = null, mg = null;
function morkerYta() {
  if (!morker || morker.width !== V.W || morker.height !== V.H) {
    morker = document.createElement('canvas'); morker.width = V.W; morker.height = V.H;
    mg = morker.getContext('2d'); mg.imageSmoothingEnabled = false;
  }
  return mg;
}

// ---------- dekor: bestämd av världens rutor (samma plats varje gång) ----------
const CH = 48;
function dekorI(cx, cy, miljo) {
  const h = A().hash(cx, cy, 77), ut = [];
  if (h < 0.55) {
    const typer = { rot: ['rot', 'sten', 'grus', 'rot', 'ben'], kri: ['kristall', 'sten', 'grus', 'kristall'], svp: ['svamp', 'sten', 'rot', 'svamp', 'grus'], glo: ['vent', 'sten', 'grus', 'ben'] }[miljo];
    const n = h < 0.2 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const hx = A().hash(cx, cy, 11 + i), hy = A().hash(cx, cy, 23 + i), ht = A().hash(cx, cy, 37 + i);
      ut.push({ x: cx * CH + Math.floor(hx * (CH - 22)), y: cy * CH + Math.floor(hy * (CH - 20)), typ: typer[Math.floor(ht * typer.length)], v: Math.floor(A().hash(cx, cy, 51 + i) * 3) });
    }
  }
  return ut;
}

// ---------- huvudritningen ----------
export function ritaDyk(t) {
  if (!D.aktiv) return;
  const p = D.pim, miljo = miljoFor(D.lager);
  const skak = D.skak > 0 ? Math.round((Math.random() - 0.5) * D.skak * 3) : 0;
  // m5: kameran glider en stund mot vakten när den dyker upp
  let ox = 0, oy = 0;
  if (D.kamT > 0 && D.vakt) { const k = Math.sin(Math.min(1, (1.1 - D.kamT) / 1.1) * Math.PI) * 0.55; ox = (D.vakt.x - p.x) * k; oy = (D.vakt.y - p.y) * k; }
  kx = Math.round(p.x + ox - V.W / 2) + skak; ky = Math.round(p.y + oy - V.H / 2 - 10) + (skak ? Math.round((Math.random() - 0.5) * D.skak * 3) : 0);
  // marken
  const GR = RT.GOLV_RUTA, mark = RT.golv(miljo);
  for (let ty = Math.floor(ky / GR); ty * GR < ky + V.H; ty++) for (let tx = Math.floor(kx / GR); tx * GR < kx + V.W; tx++) g.drawImage(mark, tx * GR - kx, ty * GR - ky);
  // dekor
  const lysande = [];
  const cx0 = Math.floor((kx - 30) / CH), cy0 = Math.floor((ky - 30) / CH);
  for (let cy = cy0; cy <= cy0 + Math.ceil(V.H / CH) + 1; cy++) for (let cx = cx0; cx <= cx0 + Math.ceil(V.W / CH) + 1; cx++) {
    for (const d of dekorI(cx, cy, miljo)) {
      const b = RT.dekor(d.typ, d.v);
      if (d.typ !== 'grus' && d.typ !== 'rot') skugga(sx(d.x + b.width / 2), sy(d.y + b.height - 1), Math.round(b.width / 2.4), 2);
      g.drawImage(b, sx(d.x), sy(d.y));
      if (RT.LYSER[d.typ]) lysande.push({ x: d.x + b.width / 2, y: d.y + b.height / 2, f: RT.LYSER[d.typ] });
    }
  }
  if (D.gang?.strom) stromRita(D.gang, t);
  // moln (sporer, eld)
  for (const m of D.moln) {
    const r = Math.round(m.r * (m.t < 0 ? 1 : Math.min(1, m.t * 4 + 0.4)));
    if (m.t < 0) { ringRita(sx(m.x), sy(m.y), r, PAL.rod1, Math.floor(t * 8) % 2 ? 1 : 0.5); continue; }
    g.globalAlpha = 0.55 * Math.min(1, (m.max - m.t) * 2);
    g.drawImage(molnBild(r, m.eld ? 'eld' : m.fiende ? 'gift' : 'spor'), sx(m.x) - r, sy(m.y) - r);
    g.globalAlpha = 1;
  }
  // glimret och plock
  const fl = Math.floor(t * 6);
  for (const pl of D.plock) {
    if (pl.typ === 'gl') { const b = RT.glimmer(pl.st, fl + (pl.x | 0)); g.drawImage(b, sx(pl.x) - 5, sy(pl.y) - 5); }
    else { const b = pl.typ === 'mat' ? RT.hjartmat() : pl.typ === 'kista' ? RT.kista(fl) : RT.magnet(); skugga(sx(pl.x), sy(pl.y) + 5, 4, 1); g.drawImage(b, sx(pl.x) - (b.width >> 1), sy(pl.y) - (b.height >> 1) - (fl % 2)); }
  }
  // raset: blinkande ring och en skugga som växer där stenen landar
  for (const r of D.ras) {
    const k = 1 + r.t / 0.9;   // 0 → 1 medan stenen faller
    ringRita(sx(r.x), sy(r.y), r.r, PAL.rod1, Math.floor(t * 10) % 2 ? 1 : 0.45);
    skugga(sx(r.x), sy(r.y), Math.max(2, Math.round(3 + k * 6)), 2);
  }
  // vaktens varningar
  const v = D.vakt;
  if (v?.mal && (v.laddar > 0 || v.under)) {
    if (v.under) ringRita(sx(v.mal.x), sy(v.mal.y), 28, PAL.rod1, Math.floor(t * 10) % 2 ? 1 : 0.4);
    else linjeRita(sx(v.x), sy(v.y), sx(v.mal.x), sy(v.mal.y), PAL.rod1);
  }
  // allt som står på marken, sorterat på y
  const lista = [];
  for (const f of D.fiender) lista.push({ y: f.y, rita: () => ritaFiende(f) });
  if (v) lista.push({ y: v.y, rita: () => ritaVakt(v, t) });
  lista.push({ y: p.y, rita: () => ritaPim(p, t) });
  if (D.bagge.typ && D.bagge.typ !== 'ingen') lista.push({ y: D.bagge.y, rita: () => { const b = RT.bagge(D.bagge.typ, Math.floor(D.bagge.f) % 2); skugga(sx(D.bagge.x), sy(D.bagge.y) + 5, 6, 2); bild(b, sx(D.bagge.x) - 8, sy(D.bagge.y) - 7, D.pim.fx < 0); } });
  if (D.gang) for (const s of D.gang.saker) if (!s.klar || s.typ === 'kran') lista.push({ y: s.y, rita: () => sakRita(s, t) });
  if (D.bagge.typ === 'tordis' && D.bagge.kx != null && D.laget !== 'faller') lista.push({ y: D.bagge.ky, rita: () => { skugga(sx(D.bagge.kx), sy(D.bagge.ky) + 6, 5, 2); g.drawImage(RT.kula(Math.floor(D.kula * 3) & 3), sx(D.bagge.kx) - 7, sy(D.bagge.ky) - 7); } });
  lista.sort((a, b) => a.y - b.y).forEach((o) => o.rita());
  // taggrötterna och malarna
  const rot = D.vapen.rotter;
  if (rot) { const antal = [2, 2, 3, 3, 4][rot.n - 1], r = 22 + rot.n; for (let i = 0; i < antal; i++) { const a = D.rotVinkel + (i / antal) * Math.PI * 2; g.drawImage(RT.rotTagg(fl), sx(p.x + Math.cos(a) * r) - 7, sy(p.y + Math.sin(a) * r) - 7); } }
  for (const m of D.malar) g.drawImage(RT.malSkott(Math.floor(m.f)), sx(m.x) - 5, sy(m.y) - 5);
  // skotten
  for (const s of D.skott) {
    const b = s.typ === 'sten' ? RT.kisel() : s.typ === 'stjarna' ? RT.stjarna(fl) : RT.skarva(Math.atan2(s.vy, s.vx));
    g.drawImage(b, sx(s.x) - (b.width >> 1), sy(s.y) - (b.height >> 1));
  }
  for (const s of D.fskott) { const b = s.typ === 'glod' ? RT.glodSkott() : RT.vaktSkott(); g.drawImage(b, sx(s.x) - 5, sy(s.y) - 5); }
  // effekter
  for (const f of D.fx) {
    if (f.bage) bageRita(f);
    else if (f.rop) ropRita(f);
    else if (f.small) smallRita(f);
    else if (f.krit) { const x = sx(f.x), y = sy(f.y) - Math.round(f.t * 22); rect(x - 3, y, 7, 1, PAL.gul0); rect(x, y - 3, 1, 7, PAL.gul0); rect(x - 1, y - 1, 3, 3, PAL.vit); }
    else if (f.hjarta) { const a = 1 - f.t / f.max, x = sx(f.x), y = sy(f.y) - Math.round(f.t * 16); g.globalAlpha = Math.min(1, a * 2); rect(x - 2, y - 1, 2, 2, PAL.rod0); rect(x + 1, y - 1, 2, 2, PAL.rod1); rect(x - 2, y, 5, 2, PAL.rod1); rect(x - 1, y + 2, 3, 1, PAL.rod1); px(x, y + 3, PAL.rod2); g.globalAlpha = 1; }
    else if (f.ring) ringRita(sx(f.x), sy(f.y), Math.round(f.r + f.t * (f.vr || 80)), f.farg, 1 - f.t / f.max);
    else if (f.blixt) blixtRita(sx(f.x), sy(f.y), sx(f.x2), sy(f.y2));
    else { const a = 1 - f.t / f.max, n = f.st || (a > 0.55 ? 2 : 1); g.globalAlpha = Math.max(0, Math.min(1, a * 1.4)); rect(sx(f.x), sy(f.y), n, n, f.farg); g.globalAlpha = 1; }
  }
  for (const r of D.ras) { const k = 1 + r.t / 0.9, x = sx(r.x), y = sy(r.y) - Math.round((1 - k) * 110); g.drawImage(RT.rasSten(), x - 7, y - 7); }
  for (const b of D.bomber) {   // puffbomberna flyger i en båge, skuggan visar var de landar
    const k = Math.min(1, b.t / BOMB.flyg), x = sx(b.x0 + (b.x - b.x0) * k), y = sy(b.y0 + (b.y - b.y0) * k);
    skugga(sx(b.x), sy(b.y) + 3, Math.round(3 + k * 5), 2); g.drawImage(RT.bombSkott(Math.floor(t * 12) % 2), x - 7, y - 8 - Math.round(Math.sin(k * Math.PI) * 26));
  }
  for (const r of D.ringar) ringRita(sx(r.x), sy(r.y), Math.round(r.r * (0.4 + (r.t / r.max) * 0.6)), r.fiende ? PAL.rod1 : PAL.jord1, 1 - r.t / r.max);

  // ---------- mörkret ----------
  const mo = morkerYta(), djup = Math.min(1, (D.lager - 1) / 11);
  mo.globalCompositeOperation = 'source-over';
  mo.clearRect(0, 0, V.W, V.H);
  mo.fillStyle = MORKFARG[miljo] || PAL.natt; mo.globalAlpha = 0.74 + djup * 0.12; mo.fillRect(0, 0, V.W, V.H); mo.globalAlpha = 1;
  mo.globalCompositeOperation = 'destination-out';
  // a5: lampan flimrar och slocknar när Pim faller
  const fall = D.laget === 'faller' ? Math.min(1, D.fallT / FALL_TID) : 0;
  const flimmer = fall > 0.15 && fall < 0.6 && Math.floor(t * 18) % 3 === 0 ? 0.45 : 1;
  const R = Math.max(6, ljusRadie() * (1 + Math.sin(t * 3) * 0.015) * (1 - fall * 0.85) * flimmer), c = ljusCirkel(R);
  mo.drawImage(c, sx(p.x) - (c.width >> 1), sy(p.y) - 4 - (c.height >> 1));
  if (!fall) { const kag = ljusKagla(R * 1.55, p.fx > 0 && !(p.vx || p.vy) ? 0 : p.fx < 0 && !(p.vx || p.vy) ? Math.PI : p.dir);
  mo.drawImage(kag, sx(p.x) - (kag.width >> 1), sy(p.y) - 6 - (kag.height >> 1)); }
  for (const l of lysande) { const lc = ljusCirkel(20); mo.globalAlpha = 0.75; mo.drawImage(lc, sx(l.x) - 20, sy(l.y) - 20); mo.globalAlpha = 1; }
  if (v) { const lc = ljusCirkel(v.r + 20); mo.globalAlpha = 0.8; mo.drawImage(lc, sx(v.x) - (lc.width >> 1), sy(v.y) - (lc.height >> 1)); mo.globalAlpha = 1; }
  for (const s of D.skott) { const lc = ljusCirkel(6); mo.drawImage(lc, sx(s.x) - 6, sy(s.y) - 6); }
  for (const s of D.fskott) { const lc = ljusCirkel(8); mo.drawImage(lc, sx(s.x) - 8, sy(s.y) - 8); }
  for (const m of D.moln) if (m.eld) { const lc = ljusCirkel(m.r); mo.globalAlpha = 0.5; mo.drawImage(lc, sx(m.x) - (lc.width >> 1), sy(m.y) - (lc.height >> 1)); mo.globalAlpha = 1; }
  for (const b of D.bomber) { const lc = ljusCirkel(14); mo.drawImage(lc, sx(b.x) - 14, sy(b.y) - 14); }
  for (const f of D.fx) if (f.small) { const lc = ljusCirkel(Math.round(f.r)); mo.globalAlpha = 1 - f.t / f.max; mo.drawImage(lc, sx(f.x) - (lc.width >> 1), sy(f.y) - (lc.height >> 1)); mo.globalAlpha = 1; }
  if (D.gang) for (const s of D.gang.saker) if (!s.klar) { const n = s.typ === 'sten' ? 30 + Math.round(Math.sin(t * 2 + s.f)) * 2 : 24, lc = ljusCirkel(n); mo.globalAlpha = s.typ === 'sten' ? 1 : 0.8; mo.drawImage(lc, sx(s.x) - n, sy(s.y) - n); mo.globalAlpha = 1; }
  mo.globalCompositeOperation = 'source-over';
  g.drawImage(morker, 0, 0);
  // varmt sken från lampan (lampskenet som vapen syns som en varm ring)
  const aura = lampAura();
  if (aura) { g.globalAlpha = 0.16 + Math.sin(t * 5) * 0.03; g.drawImage(ljusCirkelFarg(aura), sx(p.x) - aura, sy(p.y) - 4 - aura); g.globalAlpha = 1; }
  // glödande saker syns i mörkret: ögon, glimmer, lysande dekor
  const r2 = (R * 0.9) ** 2;
  for (const f of D.fiender) {
    const F = f.typ; const ogon = { sugga: '#ffe06a', kvalster: '#b8ecf8', spindling: '#ff9a84', snigel: '#c8f0a0', mal: '#fff0a0', gnista: '#fff0a0', glodlarv: '#ffb070', magmasnigel: '#ffb070' }[F];
    if (!ogon || (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < r2) continue;
    const [ox2, oy2, avst] = OGONLAGE[F], e = f.elit ? 2 : 1, s = p.x < f.x ? -1 : 1, x = sx(f.x + s * ox2 * e), y = sy(f.y + oy2 * e);
    rect(x, y, e, e, ogon); if (avst) rect(x - s * avst * e, y, e, e, ogon);
  }
  const lys = harRelik('lysglim');
  for (const pl of D.plock) if (pl.typ === 'gl' && (pl.x - p.x) ** 2 + (pl.y - p.y) ** 2 > r2 && (lys || (fl + (pl.x | 0)) % 3 === 0)) { px(sx(pl.x), sy(pl.y), PAL.gul0); if (lys) { px(sx(pl.x) + 1, sy(pl.y), PAL.gul1); px(sx(pl.x), sy(pl.y) + 1, PAL.gul1); } }
  for (const l of lysande) if ((l.x - p.x) ** 2 + (l.y - p.y) ** 2 > r2) { px(sx(l.x), sy(l.y) - 2, l.f); px(sx(l.x) - 2, sy(l.y) + 1, l.f); }
  ritaHud(t);
}
// var ögonen sitter på varje kryp (från mitten, vänt åt höger) och avståndet till det andra ögat
const OGONLAGE = { sugga: [5, 1, 0], kvalster: [4, 3, 2], spindling: [1, 2, 2], snigel: [8, -4, 3], mal: [1, -3, 2], gnista: [1, 2, 2], glodlarv: [6, 0, 0], magmasnigel: [8, -4, 3] };
const fargCirkel = new Map();
function ljusCirkelFarg(r) {
  let c = fargCirkel.get(r);
  if (c) return c;
  const P = A().Pix(r * 2 + 1, r * 2 + 1);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d <= 1) P.px(r + x, r + y, d > 0.95 ? 0xf6d050 : 0xffd890, d > 0.95 ? 1 : d > 0.7 ? 0.45 : d > 0.4 ? 0.7 : 1); }
  c = P.canvas(); fargCirkel.set(r, c);
  return c;
}
const molnCache = new Map();
function molnBild(r, typ) {
  const k = r + typ;
  let c = molnCache.get(k);
  if (c) return c;
  const farg = typ === 'eld' ? [0xf0843c, 0xd9532b] : typ === 'gift' ? [0xa874d0, 0x7a4ca8] : [0x8ed870, 0x5aa850];
  const P = A().Pix(r * 2 + 1, r * 2 + 1);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d <= 1 && (d < 0.7 || A().bayer(x, y) < 0.55)) P.px(r + x, r + y, d < 0.5 ? farg[0] : farg[1]); }
  c = P.canvas(); molnCache.set(k, c);
  return c;
}
function ringRita(cx, cy, r, f, a = 1) {
  g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = f;
  const n = Math.max(12, Math.round(r * 2.2));
  for (let i = 0; i < n; i++) { const v = (i / n) * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(v) * r), Math.round(cy + Math.sin(v) * r * 0.85), 1, 1); }
  g.globalAlpha = 1;
}
function linjeRita(x0, y0, x1, y1, f) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); g.fillStyle = f;
  for (let i = 0; i <= n; i += 2) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
}
function blixtRita(x0, y0, x1, y1) {
  const n = 5; let px0 = x0, py0 = y0;
  for (let i = 1; i <= n; i++) { const x = i === n ? x1 : x0 + ((x1 - x0) * i) / n + (Math.random() - 0.5) * 6, y = i === n ? y1 : y0 + ((y1 - y0) * i) / n + (Math.random() - 0.5) * 6; linjeRita(px0, py0, x, y, PAL.gul0); px0 = x; py0 = y; }
}
function bageRita(f) {
  const a = 1 - f.t / f.max, farg = f.borr === 'kristall' ? PAL.kri0 : f.borr === 'glod' ? PAL.glod0 : f.borr === 'rot' ? PAL.svamp0 : PAL.vit;
  g.globalAlpha = a; g.fillStyle = farg;
  for (let i = -6; i <= 6; i++) { const v = f.a + i * 0.09, r = f.r * (0.7 + (1 - Math.abs(i) / 6) * 0.3); g.fillRect(sx(D.pim.x + Math.cos(v) * r), sy(D.pim.y + Math.sin(v) * r), 1, 1); g.fillRect(sx(D.pim.x + Math.cos(v) * (r - 2)), sy(D.pim.y + Math.sin(v) * (r - 2)), 1, 1); }
  g.globalAlpha = 1;
}
function ritaFiende(f) {
  const b = RT.fiende(f.typ, Math.floor(f.f * 2) % 4, f.elit);
  skugga(sx(f.x), sy(f.y) + Math.round(b.height / 2) - 1, Math.round(b.width / 3), Math.max(1, Math.round(b.height / 8)));
  const vand = D.pim.x < f.x;
  if (f.ont > 0) { g.globalAlpha = 0.55; }
  bild(b, sx(f.x) - (b.width >> 1), sy(f.y) - (b.height >> 1), vand);
  g.globalAlpha = 1;
  if (f.ont > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; bild(b, sx(f.x) - (b.width >> 1), sy(f.y) - (b.height >> 1), vand); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (f.elit) { const w = 18; stapel(sx(f.x) - w / 2, sy(f.y) - (b.height >> 1) - 5, w, 3, f.hp / f.max, PAL.rod1); }
  if (f.bran > 0 && Math.random() < 0.3) px(sx(f.x) + Math.round((Math.random() - 0.5) * 6), sy(f.y) - 4, PAL.glod1);
}
function ritaVakt(v, t) {
  const f = Math.floor(v.f * 2) % 4, sort = RT.vaktSort(D.lager);
  if (v.typ === 'jattemask') {
    if (v.under) { // jordhög
      const x = sx(v.x), y = sy(v.y);
      skugga(x, y + 4, 13, 3); g.drawImage(RT.jordhog(Math.floor(t * 12) % 2), x - 14, y - 8);
      return;
    }
    // kroppens leder följer huvudets spår
    const led = RT.maskled(f, sort);
    for (let i = 6; i >= 1; i--) { const q = v.led[Math.min(v.led.length - 1, i * 7)]; if (!q) continue; skugga(sx(q.x), sy(q.y) + 10, 10, 3); g.drawImage(led, sx(q.x) - 12, sy(q.y) - 11); }
  }
  const b = RT.vakt(v.typ, f, sort);
  skugga(sx(v.x), sy(v.y) + (b.height >> 1) - 3, 18, 4);
  const vand = D.pim.x < v.x, sk = v.doende != null ? Math.round((Math.random() - 0.5) * 3) : 0;
  bild(b, sx(v.x) - (b.width >> 1) + sk, sy(v.y) - (b.height >> 1), vand);
  // a1: tre vita blinkar innan vakten spricker
  if (v.doende != null && Math.floor(v.doende * 10) % 2 === 0) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) bild(b, sx(v.x) - (b.width >> 1) + sk, sy(v.y) - (b.height >> 1), vand); g.globalCompositeOperation = 'source-over'; return; }
  if (v.ont > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; bild(b, sx(v.x) - (b.width >> 1), sy(v.y) - (b.height >> 1), vand); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
}
function ritaPim(p, t) {
  if (D.laget === 'faller') {   // a5: Pim snurrar (vänder sig fort), sedan gräver den ner sig i en jordhög
    const ft = D.fallT, b = RT.pim(ft < 0.7 ? Math.floor(ft * 12) % 4 : 0, { ont: ft < 0.25 });
    const ner = ft < 0.7 ? 0 : Math.min(24, Math.round((ft - 0.7) / 0.5 * 24)), x = sx(p.x), y = sy(p.y);
    skugga(x, y + 7, 9, 2);
    if (ft < 0.7) bild(b, x - RT.PIM.ox, y - RT.PIM.oy, Math.floor(ft * 14) % 2 === 1);
    else if (ner < 24) g.drawImage(b, 0, 0, b.width, b.height - ner, x - RT.PIM.ox, y - RT.PIM.oy + ner, b.width, b.height - ner);
    if (ft >= 0.6) g.drawImage(RT.jordhog(Math.floor(ft * 12) % 2), x - 14, y - 2);
    return;
  }
  const blink = p.skydd > 0 && Math.floor(t * 20) % 2 === 0 && p.ont <= 0;
  if (blink) return;
  const b = RT.pim(p.f, { slag: p.slag > 0, ont: p.ont > 0, borr: D.borr, duk: upplast(DUK_LAS) });
  skugga(sx(p.x), sy(p.y) + 7, 9, 2);
  bild(b, sx(p.x) - RT.PIM.ox, sy(p.y) - RT.PIM.oy, p.fx < 0);
}

// ---------- sidogångarna ----------
function sakRita(s, t) {
  const x = sx(s.x), y = sy(s.y), fl = Math.floor(t * 5 + s.f);
  if (x < -30 || y < -30 || x > V.W + 30 || y > V.H + 30) return;
  if (s.typ === 'sten') { skugga(x, y + 7, 8, 2); g.drawImage(RT.lyssten(fl), x - 9, y - 12); }
  else if (s.typ === 'kista') { skugga(x, y + 6, 7, 2); g.drawImage(RT.kista(fl), x - 7, y - 8); }
  else {
    g.drawImage(RT.kran(s.klar ? 1 : s.p, fl), x - 12, y - 16);
    if (s.p > 0 && !s.klar) { stapel(x - 13, y - 23, 26, 5, s.p, PAL.gras2); }
  }
}
// strömmen: ljusa streck som glider åt det håll vattnet drar
function stromRita(G, t) {
  if (G.klar) return;
  const c = Math.cos(G.stromA), s = Math.sin(G.stromA), RUT = 44, fram = (G.strack || 0) * 2.2;
  for (let i = Math.floor((kx - 40) / RUT); i * RUT < kx + V.W + 40; i++) for (let j = Math.floor((ky - 40) / RUT); j * RUT < ky + V.H + 40; j++) {
    const h = A().hash(i, j, 91), l = 14 + Math.floor(h * 12), f = (fram + h * 88) % 88 - 44, x = sx(i * RUT + h * 40 + c * f), y = sy(j * RUT + A().hash(i, j, 92) * 40 + s * f);
    g.globalAlpha = 0.95 * Math.sin((f + 44) / 88 * Math.PI);
    for (let q = 0; q < l; q++) { const X = Math.round(x + c * q), Y = Math.round(y + s * q + Math.sin((q + fram * 0.2) * 0.6)); rect(X, Y, 1, 1, q > l - 6 ? PAL.vit : PAL.kri1); if (q > l - 5) rect(X, Y + 1, 1, 1, PAL.kri1); }
  }
  g.globalAlpha = 1;
}
// en stor pil runt Pim innan strömmen vänder
function stromPil(G, t) {
  if (!G.strom || G.klar || G.stromNy === G.stromA || Math.floor(t * 6) % 3 === 0) return;
  const a = G.stromNy, x = sx(D.pim.x) + Math.cos(a) * 34, y = sy(D.pim.y) - 4 + Math.sin(a) * 34;
  for (let i = -8; i < 7; i++) { const w = i < 0 ? 2 : 7 - i; for (let j = -w - 1; j <= w + 1; j++) { const kant = Math.abs(j) > w || i === -8; px(Math.round(x + Math.cos(a) * i - Math.sin(a) * j), Math.round(y + Math.sin(a) * i + Math.cos(a) * j), kant ? PAL.kontur : PAL.kri1); } }
}
function ropRita(f) {   // ropet: tre bågar som går utåt
  const a = f.t / f.max, v = f.helt ? Math.PI : 0.62;
  for (let q = 0; q < 3; q++) {
    const r = f.r * Math.min(1, a * 1.25 - q * 0.16); if (r < 6) continue;
    g.globalAlpha = Math.max(0, 1 - a) * (1 - q * 0.22); g.fillStyle = q ? PAL.kri1 : PAL.kri0;
    const n = Math.max(6, Math.round(r * v * 1.4)); for (let i = -n; i <= n; i++) { const w = f.a + (i / n) * v, X = sx(f.x + Math.cos(w) * r), Y = sy(f.y + Math.sin(w) * r); g.fillRect(X, Y, 1, 1); if (q === 0) g.fillRect(sx(f.x + Math.cos(w) * (r - 1)), sy(f.y + Math.sin(w) * (r - 1)), 1, 1); }
  }
  g.globalAlpha = 1;
}
const smallCache = new Map();
function smallRita(f) {   // puffbomben smäller: en rund röd puff med vita prickar som blir en ring
  const a = f.t / f.max, r = Math.max(4, Math.round(f.r * Math.min(1, 0.5 + a) / 3) * 3), k = r + (a > 0.5 ? 'b' : 'a');
  let c = smallCache.get(k);
  if (!c) { const P = A().Pix(r * 2 + 1, r * 2 + 1); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d > 1 || (a > 0.5 && d < 0.55)) continue; if (d > 0.8 && A().bayer(x, y) < 0.5) continue; P.px(r + x, r + y, d < 0.4 ? 0xfff4b8 : A().hash(x >> 2, y >> 2, 4) < 0.16 ? 0xfff8ec : d < 0.7 ? 0xff9a84 : 0xe8563f); } c = P.canvas(); smallCache.set(k, c); }
  g.globalAlpha = Math.min(1, (1 - a) * 1.5) * 0.85; g.drawImage(c, sx(f.x) - r, sy(f.y) - r); g.globalAlpha = 1;
}

// ---------- HUD ----------
export function ritaHud(t) {
  const p = D.pim, top = V.top + 3, L = lagerInfo(D.lager);
  // hälsa
  const hw = Math.min(90, Math.round(V.W * 0.36));
  skylt(3, top - 1, hw + 18, 15);
  g.drawImage(RT.ikon('hjarta'), 5, top);
  stapel(20, top + 2, hw - 3, 9, p.hp / p.max, p.hp / p.max < 0.3 ? PAL.rod1 : PAL.rod2);
  skriv(`${Math.max(0, Math.ceil(p.hp))}`, 19 + hw / 2, top + 3, { align: 'c', color: PAL.vit, scale: 1, outline: PAL.kontur });
  if (D.gang) gangHud(t, hw + 22, top); else {
  // lager och tid
  const lagTxt = T(['LAYER {0}', 'LAGER {0}'], D.lager), tTxt = D.vakt ? T(['GUARDIAN', 'VAKTEN']) : tid(Math.max(0, D.lagerTid - D.t));
  const mw = Math.max(textW(lagTxt), textW(tTxt)) + 10, mx = Math.round(V.W / 2 + 18);
  skylt(mx - mw / 2 - 1, top - 1, mw + 2, 24);
  skriv(lagTxt, mx, top + 2, { align: 'c', color: PAL.lampa });
  skriv(tTxt, mx, top + 12, { align: 'c', color: D.vakt ? PAL.rod0 : PAL.vit });
  }
  // paus
  const pb = 22, pxx = V.W - pb - 3;
  knappRita(pxx, top, pb, pb, '', { farg: 'tra', ikon: RT.ikon('paus'), nere: pek.ner && pek.zon?.id === 'paus' });
  zon('paus', pxx, top, pb, pb, () => window.__paus?.(), { nyp: 8 });
  // vaktens liv
  if (D.vakt) {
    const w = Math.min(V.W - 40, 200), x = Math.round((V.W - w) / 2), y = top + 27;
    skylt(x - 4, y - 2, w + 8, 18);
    skriv(T(D.vakt.namn || L.vakt), V.W / 2, y + 1, { align: 'c', color: PAL.rod0 });
    stapel(x, y + 9, w, 5, D.vakt.hp / D.vakt.max, PAL.rod1);
    vaktPil(D.vakt, t);
  } else if (D.varning > 0 && Math.floor(t * 4) % 2) {
    skriv(T(['The guardian is coming!', 'Vakten kommer!']), V.W / 2, top + 30, { align: 'c', color: PAL.rod0, outline: PAL.natt });
  }
  texterMitt(t);
  // XP och nivå (u4: hur långt det är kvar, «62 / 100»)
  const by = V.H - V.bot - 30;
  rect(0, by - 5, V.W, 35 + V.bot, PAL.kontur); rect(0, by - 4, V.W, 34 + V.bot, PAL.tra3); rect(0, by - 4, V.W, 1, PAL.tra1); rect(0, by - 2, V.W, 32 + V.bot, PAL.jord5); rect(0, by - 2, V.W, 1, PAL.kontur);
  const nivTxt = T(['LV {0}', 'NIV {0}'], D.niva), xpTxt = `${Math.floor(D.xp)}/${xpTill(D.niva)}`;
  stapel(4, by, V.W - 16 - textW(nivTxt) - textW(xpTxt), 6, D.xp / xpTill(D.niva), PAL.kri1);
  skriv(xpTxt, V.W - 8 - textW(nivTxt), by - 1, { align: 'r', color: PAL.vit2 });
  skriv(nivTxt, V.W - 4, by - 1, { align: 'r', color: PAL.kri0 });
  // platserna: vapen och egenskaper med nivåsiffran; tryck för listan (u4)
  let x = 4;
  for (const [k, w] of platserVapen()) { platsRita(x, by + 9, k, w.n, false, w.evo); x += 17; }
  x += 4;
  for (const [k, n] of platserEgen()) { platsRita(x, by + 9, k, n, true); x += 17; }
  if (x > 8) zon('platser', 2, by + 7, x - 2, 20, () => window.__platser?.(), { nyp: 2 });
  // glimmer i den här dykningen, större (u4)
  const gtxt = `${Math.floor(D.fynd)}`, gw = textW(gtxt) * 2;
  g.drawImage(RT.ikon('glimmer'), V.W - 20 - gw, by + 10);
  skriv(gtxt, V.W - 3, by + 10, { align: 'r', color: PAL.gul0, scale: 2, shadow: PAL.natt });
  // tummens styrspak
  if (window.__spak?.aktiv) {
    const s = window.__spak;
    ringRita(Math.round(s.x0), Math.round(s.y0), 20, PAL.vit, 0.55); ringRita(Math.round(s.x0), Math.round(s.y0), 19, PAL.kontur, 0.4);
    g.globalAlpha = 0.75; g.drawImage(RT.spakKnopp(), Math.round(s.x) - 8, Math.round(s.y) - 8); g.globalAlpha = 1;
  }
}
function platsRita(x, y, k, n, egen = false, evo = false) {
  fack(x, y, evo ? 'gul' : egen ? 'pap' : 'tra');
  g.drawImage(RT.ikon(k), x + 1, y + 1);
  for (let i = 0; i < n; i++) { px(x + 1 + i * 3, y + 15, PAL.gul1); px(x + 2 + i * 3, y + 15, PAL.gul2); }
  skriv(evo ? '+' : `${n}`, x + 15, y - 1, { align: 'r', color: n >= 5 || evo ? PAL.gul0 : PAL.vit, outline: PAL.natt });
}
// u4/m5: en pil vid skärmkanten pekar mot vakten när den är utanför bild
function vaktPil(v, t, guld = false) {
  if (!v) return;
  const x = sx(v.x), y = sy(v.y), m = 10, y0 = V.top + 44, y1 = V.H - V.bot - 44;
  if (x > m && x < V.W - m && y > y0 && y < y1) return;
  const cx = V.W / 2, cy = (y0 + y1) / 2, dx = x - cx, dy = y - cy;
  const k = Math.min((V.W / 2 - m) / Math.abs(dx || 1e-3), ((y1 - y0) / 2) / Math.abs(dy || 1e-3));
  const ax = Math.round(cx + dx * k), ay = Math.round(cy + dy * k), a = Math.atan2(dy, dx), studs = Math.floor(t * 4) % 2;
  for (let i = 0; i < 7; i++) { const w = 7 - i; for (let j = -w; j <= w; j++) { const bx = ax - Math.cos(a) * (i + studs * 2) - Math.sin(a) * j * 0.6, by2 = ay - Math.sin(a) * (i + studs * 2) + Math.cos(a) * j * 0.6; px(Math.round(bx), Math.round(by2), i === 0 || Math.abs(j) === w ? PAL.kontur : guld ? PAL.gul1 : PAL.rod1); } }
  if (guld) return;
  const tx = Math.round(ax - Math.cos(a) * 16), ty = Math.round(ay - Math.sin(a) * 16) - 3;
  skriv('!', tx, ty, { align: 'c', color: PAL.rod0, outline: PAL.natt });
}
// gångens rad överst: uppdraget (3/10), tiden eller en stapel, och pilen till nästa sak
function gangHud(t, x0, top) {
  const G = D.gang, x1 = V.W - 29, w = x1 - x0, mx = Math.round(x0 + w / 2), kort = T(GANGAR[Object.keys(GANGAR).find((k) => GANGAR[k].uppdrag === G.uppdrag)].kort);
  skylt(x0, top - 1, w, 24);
  const s = `${kort} ${G.n}/${G.mal}`;
  skriv(textW(s) <= w - 6 ? s : `${G.n}/${G.mal}`, mx, top + 2, { align: 'c', color: PAL.lampa });
  if (G.uppdrag === 'kistor') skriv(tid(Math.ceil(G.tid)), mx, top + 12, { align: 'c', color: G.tid < 15 && Math.floor(t * 3) % 2 ? PAL.rod0 : PAL.vit });
  else if (D.total > GANG.maxTid[G.steg - 1] - 60 && !G.klar) skriv(tid(Math.ceil(GANG.maxTid[G.steg - 1] - D.total)), mx, top + 12, { align: 'c', color: Math.floor(t * 3) % 2 ? PAL.rod0 : PAL.vit });
  else stapel(x0 + 6, top + 13, w - 12, 6, G.n / G.mal, G.uppdrag === 'stenar' ? PAL.gul1 : G.uppdrag === 'kranar' ? PAL.kri2 : PAL.rod1);
  stromPil(G, t);
  if (!G.klar && G.narmast) vaktPil(G.narmast, t, true);
  // namnet och regeln de första sekunderna, sedan bara när gången är klar
  const mitt = (s2, y, c) => skriv(s2, V.W / 2, y, { align: 'c', color: c, outline: PAL.natt, scale: textW(s2) * 2 <= V.W - 12 ? 2 : 1 });
  if (G.klar) mitt(G.vann ? T(['Tunnel cleared!', 'Gången klar!']) : T(["Time's up!", 'Tiden är slut!']), V.top + 84, G.vann ? PAL.gul0 : PAL.rod0);
  else if (D.total < 4) { mitt(T(G.namn), V.top + 40, PAL.gul0); stycke(T(GANGAR[G.typ].text), 14, V.top + 60, V.W - 28, { align: 'c', color: PAL.vit, outline: PAL.natt }); }
}
// texterna mitt på skärmen: NIVÅ! (a3), kistan (m4), utvecklat vapen (s2), relik (s6), första glimret (m2)
function texterMitt(t) {
  const p = D.pim, px0 = sx(p.x), py0 = sy(p.y);
  if (D.rasText > 0) {
    const rs = T(['Cave-in! Keep moving!', 'Ras! Stå inte still!']);
    skriv(rs, V.W / 2, V.top + 150 + (Math.floor(t * 4) % 2), { align: 'c', color: PAL.rod1, outline: PAL.natt, scale: textW(rs) * 2 <= V.W - 10 ? 2 : 1 });
  }
  if (D.nivaText > 0) {
    const a = 0.9 - D.nivaText, y = py0 - 22 - Math.round(Math.min(1, a / 0.15) * 6) + (a > 0.15 && a < 0.25 ? 2 : 0);
    skriv(T(['LEVEL UP!', 'NIVÅ!']), px0, y, { align: 'c', color: PAL.kri0, outline: PAL.natt, scale: 2 });
  }
  if (D.kistaText > 0) {
    const a = 1.4 - D.kistaText, y = V.top + 60 - Math.round(Math.min(1, a / 0.2) * 6);
    skriv(T(['Chest!', 'Kista!']), V.W / 2, y, { align: 'c', color: PAL.gul0, outline: PAL.natt, scale: 2 });
    skriv(D.evoText ? T(['+{0} glimmer', '+{0} glimmer'], D.kistaGlimmer || 20) : T(['+1 card, +{0} glimmer', '+1 kort, +{0} glimmer'], D.kistaGlimmer || 20), V.W / 2, y + 18, { align: 'c', color: PAL.vit, outline: PAL.natt });
  }
  if (D.evoText) {
    const E = EVO[D.evoText.k], y = V.top + 96;
    skriv(T(['{0} became {1}!', '{0} blev {1}!'], T(VAPEN[D.evoText.k].namn), T(E.namn)), V.W / 2, y, { align: 'c', color: PAL.gul0, outline: PAL.natt });
    skriv(T(E.text), V.W / 2, y + 11, { align: 'c', color: PAL.vit, outline: PAL.natt });
  }
  if (D.relikText) {
    const Rl = RELIKER[D.relikText.k], y = V.top + 124;
    skriv(T(['Relic: {0}!', 'Relik: {0}!'], T(Rl.namn)), V.W / 2, y, { align: 'c', color: PAL.kri0, outline: PAL.natt });
    skriv(T(Rl.text), V.W / 2, y + 11, { align: 'c', color: PAL.vit, outline: PAL.natt });
  }
  if (D.nyttText?.fossil) {   // en fossilbit: bilden med bitarna man har
    const f = D.nyttText.fossil, y = V.top + 150, b = RT.fossil(f.k, f.har, f.av), hel = f.har >= f.av;
    g.drawImage(b, Math.round(V.W / 2 - b.width / 2), y);
    skriv(hel ? T(['Fossil complete!', 'Fossilet är helt!']) : T(['A fossil piece!', 'En fossilbit!']), V.W / 2, y + 28, { align: 'c', color: PAL.gul0, outline: PAL.natt });
    skriv(`${T(FOSSIL[f.k].namn)} ${f.har}/${f.av}`, V.W / 2, y + 39, { align: 'c', color: PAL.vit, outline: PAL.natt });
  }
  // m2: det första glimret får en pil och texten «Glimmer!»
  if (D.forstaKorn && D.t < 40) {
    let b = null, bd = 1e9;
    for (const pl of D.plock) if (pl.typ === 'gl') { const d = (pl.x - p.x) ** 2 + (pl.y - p.y) ** 2; if (d < bd) { bd = d; b = pl; } }
    if (b) {
      const x = sx(b.x), y = sy(b.y), studs = Math.floor(t * 4) % 2;
      if (x > 6 && x < V.W - 6 && y > V.top + 30 && y < V.H - V.bot - 40) {
        for (let i = 0; i < 4; i++) rect(x - 3 + i, y - 8 - i - studs, 7 - i * 2, 1, PAL.gul0);
        skriv(T(['Glimmer!', 'Glimmer!']), x, y - 22 - studs, { align: 'c', color: PAL.gul0, outline: PAL.natt });
      }
    }
  }
}
