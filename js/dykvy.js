// Burrowbright – dykningen på skärmen: marken, dekoren, krypen, vakten, Pim, skotten, mörkret med pannlampans
// ljuscirkel och kägla, och HUD:en (hälsa, lager, tid, XP, platserna, paus).
import { g, V, PAL, rect, px, bild, skugga, stapel, skriv, textW, zon, knappRita, pek } from './skarm.js';
import * as RT from './ritning.js';
import { D, ljusRadie, lampAura, miljoFor, platserVapen, platserEgen, FALL_TID } from './dyk.js';
import { lagerInfo, xpTill, MILJO, EVO, RELIKER, VAPEN } from './data.js';
import { harRelik } from './lager.js';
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
      ut.push({ x: cx * CH + Math.floor(hx * (CH - 16)), y: cy * CH + Math.floor(hy * (CH - 16)), typ: typer[Math.floor(ht * typer.length)] });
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
  const tx0 = Math.floor(kx / 16), ty0 = Math.floor(ky / 16);
  for (let ty = ty0; ty <= ty0 + Math.ceil(V.H / 16) + 1; ty++) for (let tx = tx0; tx <= tx0 + Math.ceil(V.W / 16) + 1; tx++) {
    const v = Math.floor(A().hash(tx, ty, 5) * 4);
    g.drawImage(RT.golv(miljo, v), tx * 16 - kx, ty * 16 - ky);
  }
  // dekor
  const lysande = [];
  const cx0 = Math.floor((kx - 16) / CH), cy0 = Math.floor((ky - 16) / CH);
  for (let cy = cy0; cy <= cy0 + Math.ceil(V.H / CH) + 1; cy++) for (let cx = cx0; cx <= cx0 + Math.ceil(V.W / CH) + 1; cx++) {
    for (const d of dekorI(cx, cy, miljo)) {
      const b = RT.dekor(d.typ);
      if (d.typ !== 'grus' && d.typ !== 'rot') skugga(sx(d.x + b.width / 2), sy(d.y + b.height - 1), Math.round(b.width / 2.4), 2);
      g.drawImage(b, sx(d.x), sy(d.y));
      if (RT.LYSER[d.typ]) lysande.push({ x: d.x + b.width / 2, y: d.y + b.height / 2, f: RT.LYSER[d.typ] });
    }
  }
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
    if (pl.typ === 'gl') { const b = RT.glimmer(pl.st, fl + (pl.x | 0)); g.drawImage(b, sx(pl.x) - 4, sy(pl.y) - 4); }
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
  if (D.bagge.typ && D.bagge.typ !== 'ingen') lista.push({ y: D.bagge.y, rita: () => { const b = RT.bagge(D.bagge.typ, Math.floor(D.bagge.f) % 2); skugga(sx(D.bagge.x), sy(D.bagge.y) + 4, 4, 1); bild(b, sx(D.bagge.x) - 6, sy(D.bagge.y) - 6, D.pim.fx < 0); } });
  lista.sort((a, b) => a.y - b.y).forEach((o) => o.rita());
  // taggrötterna och malarna
  const rot = D.vapen.rotter;
  if (rot) { const antal = [2, 2, 3, 3, 4][rot.n - 1], r = 22 + rot.n; for (let i = 0; i < antal; i++) { const a = D.rotVinkel + (i / antal) * Math.PI * 2; g.drawImage(RT.rotTagg(fl), sx(p.x + Math.cos(a) * r) - 4, sy(p.y + Math.sin(a) * r) - 4); } }
  for (const m of D.malar) g.drawImage(RT.malSkott(Math.floor(m.f)), sx(m.x) - 3, sy(m.y) - 3);
  // skotten
  for (const s of D.skott) {
    const b = s.typ === 'sten' ? RT.kisel() : s.typ === 'stjarna' ? RT.stjarna(fl) : RT.skarva(Math.atan2(s.vy, s.vx));
    g.drawImage(b, sx(s.x) - (b.width >> 1), sy(s.y) - (b.height >> 1));
  }
  for (const s of D.fskott) { const b = s.typ === 'glod' ? RT.glodSkott() : RT.vaktSkott(); g.drawImage(b, sx(s.x) - 3, sy(s.y) - 3); }
  // effekter
  for (const f of D.fx) {
    if (f.bage) bageRita(f);
    else if (f.ring) ringRita(sx(f.x), sy(f.y), Math.round(f.r + f.t * (f.vr || 80)), f.farg, 1 - f.t / f.max);
    else if (f.blixt) blixtRita(sx(f.x), sy(f.y), sx(f.x2), sy(f.y2));
    else { const a = 1 - f.t / f.max; g.globalAlpha = Math.max(0, a); rect(sx(f.x), sy(f.y), f.st || 1, f.st || 1, f.farg); g.globalAlpha = 1; }
  }
  for (const r of D.ras) { const k = 1 + r.t / 0.9, x = sx(r.x), y = sy(r.y) - Math.round((1 - k) * 110); stenRita(x, y); }
  for (const r of D.ringar) ringRita(sx(r.x), sy(r.y), Math.round(r.r * (0.4 + (r.t / r.max) * 0.6)), r.fiende ? PAL.rod1 : PAL.jord1, 1 - r.t / r.max);

  // ---------- mörkret ----------
  const mo = morkerYta(), djup = Math.min(1, (D.lager - 1) / 11);
  mo.globalCompositeOperation = 'source-over';
  mo.clearRect(0, 0, V.W, V.H);
  mo.fillStyle = PAL.natt; mo.globalAlpha = 0.8 + djup * 0.12; mo.fillRect(0, 0, V.W, V.H); mo.globalAlpha = 1;
  mo.globalCompositeOperation = 'destination-out';
  // a5: lampan flimrar och slocknar när Pim faller
  const fall = D.laget === 'faller' ? Math.min(1, D.fallT / FALL_TID) : 0;
  const flimmer = fall > 0.15 && fall < 0.6 && Math.floor(t * 18) % 3 === 0 ? 0.45 : 1;
  const R = Math.max(6, ljusRadie() * (1 + Math.sin(t * 3) * 0.015) * (1 - fall * 0.85) * flimmer), c = ljusCirkel(R);
  mo.drawImage(c, sx(p.x) - (c.width >> 1), sy(p.y) - 4 - (c.height >> 1));
  if (!fall) { const kag = ljusKagla(R * 1.55, p.fx > 0 && !(p.vx || p.vy) ? 0 : p.fx < 0 && !(p.vx || p.vy) ? Math.PI : p.dir);
  mo.drawImage(kag, sx(p.x) - (kag.width >> 1), sy(p.y) - 6 - (kag.height >> 1)); }
  for (const l of lysande) { const lc = ljusCirkel(20); mo.globalAlpha = 0.75; mo.drawImage(lc, sx(l.x) - 20, sy(l.y) - 20); mo.globalAlpha = 1; }
  if (v) { const lc = ljusCirkel(v.r + 12); mo.globalAlpha = 0.6; mo.drawImage(lc, sx(v.x) - (lc.width >> 1), sy(v.y) - (lc.height >> 1)); mo.globalAlpha = 1; }
  for (const s of D.skott) { const lc = ljusCirkel(6); mo.drawImage(lc, sx(s.x) - 6, sy(s.y) - 6); }
  for (const s of D.fskott) { const lc = ljusCirkel(8); mo.drawImage(lc, sx(s.x) - 8, sy(s.y) - 8); }
  for (const m of D.moln) if (m.eld) { const lc = ljusCirkel(m.r); mo.globalAlpha = 0.5; mo.drawImage(lc, sx(m.x) - (lc.width >> 1), sy(m.y) - (lc.height >> 1)); mo.globalAlpha = 1; }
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
    const dx = Math.sign(p.x - f.x), x = sx(f.x) + dx * 2, y = sy(f.y) - 2;
    px(x - 1, y, ogon); px(x + 1, y, ogon);
  }
  const lys = harRelik('lysglim');
  for (const pl of D.plock) if (pl.typ === 'gl' && (pl.x - p.x) ** 2 + (pl.y - p.y) ** 2 > r2 && (lys || (fl + (pl.x | 0)) % 3 === 0)) { px(sx(pl.x), sy(pl.y), PAL.gul0); if (lys) { px(sx(pl.x) + 1, sy(pl.y), PAL.gul1); px(sx(pl.x), sy(pl.y) + 1, PAL.gul1); } }
  for (const l of lysande) if ((l.x - p.x) ** 2 + (l.y - p.y) ** 2 > r2) { px(sx(l.x), sy(l.y) - 2, l.f); px(sx(l.x) - 2, sy(l.y) + 1, l.f); }
  ritaHud(t);
}
const fargCirkel = new Map();
function ljusCirkelFarg(r) {
  let c = fargCirkel.get(r);
  if (c) return c;
  const P = A().Pix(r * 2 + 1, r * 2 + 1);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d <= 1 && (d < 0.85 || A().bayer(x, y) < 0.5)) P.px(r + x, r + y, d > 0.92 ? 0xf6d050 : 0xf2d58a); }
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
  const b = RT.fiende(f.typ, Math.floor(f.f) % 2, f.elit);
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
  const f = Math.floor(v.f) % 2;
  if (v.typ === 'jattemask') {
    if (v.under) { // jordhög
      const x = sx(v.x), y = sy(v.y);
      skugga(x, y + 3, 9, 2); rect(x - 7, y - 2, 14, 4, PAL.jord2); rect(x - 5, y - 4, 10, 2, PAL.jord1); rect(x - 3, y - 5, 6, 1, PAL.jord0);
      if (Math.floor(t * 12) % 2) { px(x - 6, y - 5, PAL.jord1); px(x + 6, y - 6, PAL.jord1); }
      return;
    }
    // kroppens leder följer huvudets spår
    const led = RT.maskled(f);
    for (let i = 6; i >= 1; i--) { const q = v.led[Math.min(v.led.length - 1, i * 7)]; if (!q) continue; skugga(sx(q.x), sy(q.y) + 7, 8, 2); g.drawImage(led, sx(q.x) - 9, sy(q.y) - 8); }
  }
  const b = RT.vakt(v.typ, f);
  skugga(sx(v.x), sy(v.y) + (b.height >> 1) - 2, Math.round(b.width / 2.6), 3);
  const vand = D.pim.x < v.x, sk = v.doende != null ? Math.round((Math.random() - 0.5) * 3) : 0;
  bild(b, sx(v.x) - (b.width >> 1) + sk, sy(v.y) - (b.height >> 1), vand);
  // a1: tre vita blinkar innan vakten spricker
  if (v.doende != null && Math.floor(v.doende * 10) % 2 === 0) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) bild(b, sx(v.x) - (b.width >> 1) + sk, sy(v.y) - (b.height >> 1), vand); g.globalCompositeOperation = 'source-over'; return; }
  if (v.ont > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; bild(b, sx(v.x) - (b.width >> 1), sy(v.y) - (b.height >> 1), vand); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
}
function ritaPim(p, t) {
  if (D.laget === 'faller') {   // a5: Pim snurrar (vänder sig fort), sedan gräver den ner sig i en jordhög
    const ft = D.fallT, b = RT.pim(ft < 0.7 ? Math.floor(ft * 12) % 4 : 0, { ont: ft < 0.25 });
    const ner = ft < 0.7 ? 0 : Math.min(18, Math.round((ft - 0.7) / 0.5 * 18)), x = sx(p.x), y = sy(p.y);
    skugga(x, y + 7, 7, 2);
    if (ft < 0.7) bild(b, x - 10, y - 10, Math.floor(ft * 14) % 2 === 1);
    else if (ner < 18) g.drawImage(b, 0, 0, b.width, b.height - ner, x - 10, y - 10 + ner, b.width, b.height - ner);
    if (ft >= 0.6) { rect(x - 8, y + 4, 16, 4, PAL.jord2); rect(x - 6, y + 2, 12, 2, PAL.jord1); rect(x - 3, y + 1, 6, 1, PAL.jord0); }
    return;
  }
  const blink = p.skydd > 0 && Math.floor(t * 20) % 2 === 0 && p.ont <= 0;
  if (blink) return;
  const b = RT.pim(p.f, { slag: p.slag > 0, ont: p.ont > 0, borr: D.borr });
  skugga(sx(p.x), sy(p.y) + 7, 6, 2);
  bild(b, sx(p.x) - 10, sy(p.y) - 10, p.fx < 0);
}

// ---------- HUD ----------
export function ritaHud(t) {
  const p = D.pim, top = V.top + 3, L = lagerInfo(D.lager);
  // hälsa
  const hw = Math.min(90, Math.round(V.W * 0.36));
  rect(3, top, hw + 16, 13, 'rgba(27,20,32,0.72)');
  g.drawImage(RT.ikon('hjarta'), 4, top);
  stapel(18, top + 3, hw - 2, 7, p.hp / p.max, p.hp / p.max < 0.3 ? PAL.rod1 : PAL.rod2);
  skriv(`${Math.max(0, Math.ceil(p.hp))}`, 18 + hw / 2, top + 3, { align: 'c', color: PAL.vit, scale: 1, shadow: PAL.natt });
  // lager och tid
  const lagTxt = T(['LAYER {0}', 'LAGER {0}'], D.lager), tTxt = D.vakt ? T(['GUARDIAN', 'VAKTEN']) : tid(Math.max(0, D.lagerTid - D.t));
  const mw = Math.max(textW(lagTxt), textW(tTxt)) + 10, mx = Math.round(V.W / 2 + 18);
  rect(mx - mw / 2, top, mw, 22, 'rgba(27,20,32,0.72)');
  skriv(lagTxt, mx, top + 2, { align: 'c', color: PAL.lampa });
  skriv(tTxt, mx, top + 12, { align: 'c', color: D.vakt ? PAL.rod0 : PAL.vit });
  // paus
  const pb = 22, pxx = V.W - pb - 3;
  knappRita(pxx, top, pb, pb, '', { farg: 'tra', ikon: RT.ikon('paus'), nere: pek.ner && pek.zon?.id === 'paus' });
  zon('paus', pxx, top, pb, pb, () => window.__paus?.(), { nyp: 8 });
  // vaktens liv
  if (D.vakt) {
    const w = Math.min(V.W - 40, 200), x = Math.round((V.W - w) / 2), y = top + 27;
    rect(x - 2, y - 1, w + 4, 15, 'rgba(27,20,32,0.72)');
    skriv(T(D.vakt.namn || L.vakt), V.W / 2, y + 1, { align: 'c', color: PAL.rod0 });
    stapel(x, y + 9, w, 4, D.vakt.hp / D.vakt.max, PAL.rod1);
    vaktPil(t);
  } else if (D.varning > 0 && Math.floor(t * 4) % 2) {
    skriv(T(['The guardian is coming!', 'Vakten kommer!']), V.W / 2, top + 30, { align: 'c', color: PAL.rod0, outline: PAL.natt });
  }
  texterMitt(t);
  // XP och nivå (u4: hur långt det är kvar, «62 / 100»)
  const by = V.H - V.bot - 30;
  rect(0, by - 2, V.W, 32 + V.bot, 'rgba(27,20,32,0.72)');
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
    ringRita(Math.round(s.x0), Math.round(s.y0), 18, PAL.vit, 0.5);
    rect(Math.round(s.x) - 4, Math.round(s.y) - 4, 8, 8, 'rgba(255,248,236,0.55)'); rect(Math.round(s.x) - 3, Math.round(s.y) - 5, 6, 10, 'rgba(255,248,236,0.55)');
  }
}
function platsRita(x, y, k, n, egen = false, evo = false) {
  rect(x, y, 16, 16, evo ? PAL.gul2 : egen ? PAL.natt2 : PAL.jord5); rect(x, y, 16, 1, evo ? PAL.gul0 : PAL.natt3);
  if (evo) rect(x + 1, y + 1, 14, 14, PAL.jord5);
  g.drawImage(RT.ikon(k), x + 1, y + 1);
  for (let i = 0; i < n; i++) px(x + 2 + i * 3, y + 14, PAL.gul1);
  skriv(evo ? '+' : `${n}`, x + 15, y - 1, { align: 'r', color: n >= 5 || evo ? PAL.gul0 : PAL.vit, outline: PAL.natt });
}
// u4/m5: en pil vid skärmkanten pekar mot vakten när den är utanför bild
function vaktPil(t) {
  const v = D.vakt; if (!v) return;
  const x = sx(v.x), y = sy(v.y), m = 10, y0 = V.top + 44, y1 = V.H - V.bot - 44;
  if (x > m && x < V.W - m && y > y0 && y < y1) return;
  const cx = V.W / 2, cy = (y0 + y1) / 2, dx = x - cx, dy = y - cy;
  const k = Math.min((V.W / 2 - m) / Math.abs(dx || 1e-3), ((y1 - y0) / 2) / Math.abs(dy || 1e-3));
  const ax = Math.round(cx + dx * k), ay = Math.round(cy + dy * k), a = Math.atan2(dy, dx), studs = Math.floor(t * 4) % 2;
  for (let i = 0; i < 7; i++) { const w = 7 - i; for (let j = -w; j <= w; j++) { const bx = ax - Math.cos(a) * (i + studs * 2) - Math.sin(a) * j * 0.6, by2 = ay - Math.sin(a) * (i + studs * 2) + Math.cos(a) * j * 0.6; px(Math.round(bx), Math.round(by2), i === 0 || Math.abs(j) === w ? PAL.kontur : PAL.rod1); } }
  const tx = Math.round(ax - Math.cos(a) * 16), ty = Math.round(ay - Math.sin(a) * 16) - 3;
  skriv('!', tx, ty, { align: 'c', color: PAL.rod0, outline: PAL.natt });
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

// en fallande sten (raset), 8×7 bildpunkter, ljus uppifrån vänster
function stenRita(x, y) {
  rect(x - 4, y - 3, 8, 6, PAL.kontur); rect(x - 3, y - 4, 6, 8, PAL.kontur);
  rect(x - 3, y - 3, 6, 6, PAL.sten2); rect(x - 3, y - 3, 4, 2, PAL.sten1); px(x - 3, y - 3, PAL.sten0);
  rect(x + 1, y + 1, 2, 2, PAL.sten3); rect(x - 3, y + 2, 6, 1, PAL.sten4);
}
