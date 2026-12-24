// Burrowbright – ritytan, färgerna, rutorna och pekskärmen.
// Canvas i heltalsskala: en spelpixel (bildpunkt) = S skärmpixlar, samma storlek överallt (Drömgården-stilen).
// Stående, logisk bredd 200–260. Allt ritas på hela bildpunkter.
import { text, textW, wrap, LINE } from './font.js';

// Drömgårdens ramper (ljus → mörk) och konceptets fem accenter: natt #1b1420, jord #5a3d2b, lampsken #f2d58a,
// kristall #4fc3e8, halsduk #e8563f.
export const PAL = {
  kontur: '#2a1c1e', natt: '#1b1420', natt1: '#261b2c', natt2: '#33253a', natt3: '#46344c',
  ink: '#3a2622', ink2: '#5a3e30',
  jord0: '#d8a868', jord1: '#b98450', jord2: '#96643c', jord3: '#74482c', jord4: '#5a3d2b', jord5: '#3e2a20',
  tra0: '#e8b878', tra1: '#c98e52', tra2: '#a46a3a', tra3: '#7c4a2a', tra4: '#56321e',
  pap0: '#fff4dc', pap1: '#f2e0b8', pap2: '#e0c890', pap3: '#c8a468', pap4: '#9c7a48',
  sten0: '#d8d0c0', sten1: '#b0a898', sten2: '#8a8278', sten3: '#645e58', sten4: '#443e3c',
  gul0: '#fff0a0', gul1: '#f6d050', gul2: '#d8a030', gul3: '#a87020', lampa: '#f2d58a',
  rod0: '#ff9a84', rod1: '#e8563f', rod2: '#c23e3a', rod3: '#8c2636',
  gras0: '#a8d65a', gras1: '#86c04a', gras2: '#67a63e', gras3: '#4c8a36', gras4: '#386c2e',
  kri0: '#b8ecf8', kri1: '#4fc3e8', kri2: '#3e9ad0', kri3: '#2a70b0', kri4: '#1e4c84',
  lila0: '#e0b8f0', lila1: '#a874d0', lila2: '#7a4ca8', lila3: '#52307c',
  glod0: '#ffb070', glod1: '#f0843c', glod2: '#d9532b', glod3: '#9a3420',
  svamp0: '#c8f0a0', svamp1: '#8ed870', svamp2: '#5aa850', svamp3: '#3a7a3e',
  vit: '#fff8ec', vit1: '#f0e4cc', vit2: '#d8c8ac',
  skugga: 'rgba(30,26,20,0.30)',
};

export const cv = document.getElementById('spel');
export const g = cv.getContext('2d');
export const V = { W: 216, H: 420, S: 4, top: 0, bot: 0 };

let matare = null;
function sakra() {
  if (!matare) {
    matare = document.createElement('div');
    matare.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(matare);
  }
  const cs = getComputedStyle(matare);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function anpassa() {
  const dpr = window.devicePixelRatio || 1, bw = Math.round(innerWidth * dpr), bh = Math.round(innerHeight * dpr);
  // skalan väljs så att bredden blir 200–260 bildpunkter (iPad: bredare spelplan men samma pixelstorlek)
  let S = Math.max(1, Math.floor(bw / 200));
  while (S > 1 && bh / S < 380) S--;
  V.S = S; V.W = Math.ceil(bw / S); V.H = Math.ceil(bh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  g.imageSmoothingEnabled = false;
  let { top, bot } = sakra();
  const app = !!window.Capacitor?.isNativePlatform?.();
  if (app && top === 0 && innerHeight / innerWidth > 2) { top = 50; bot = 30; }
  try { if (new URLSearchParams(location.search).has('notch')) { top = 59; bot = 34; } } catch { /* ok */ }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  // innehållskolumnen för menyer: högst 248 bred, mitt på skärmen (iPad)
  V.kw = Math.min(V.W, 248); V.kx = Math.floor((V.W - V.kw) / 2);
}

// ---------- små ritverktyg ----------
export function rect(x, y, w, h, f) { if (w <= 0 || h <= 0) return; g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export const px = (x, y, f) => rect(x, y, 1, 1, f);
export function bild(c, x, y, spegel = false) {
  if (!c) return;
  x = Math.round(x); y = Math.round(y);
  if (!spegel) { g.drawImage(c, x, y); return; }
  g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore();
}
// en mjuk platt markskugga (ellips i hela bildpunkter)
const skuggCache = new Map();
export function skugga(cx, cy, rx, ry = Math.max(1, Math.round(rx * 0.45))) {
  const k = rx + 'x' + ry;
  let c = skuggCache.get(k);
  if (!c) {
    const P = window.ARK.Pix(rx * 2 + 1, ry * 2 + 1);
    P.ellips(rx, ry, rx, ry, 0x1e1a14);
    c = P.canvas();
    skuggCache.set(k, c);
  }
  g.globalAlpha = 0.32; g.drawImage(c, Math.round(cx - rx), Math.round(cy - ry)); g.globalAlpha = 1;
}

// ---------- rutor: jordpanel (mörk, i grottan) och pergament (i byn) ----------
// typ: 'pap' pergament i träram · 'jord' mörk jordpanel med träkant · 'mork' halvgenomskinlig natt
export function panel(x, y, w, h, typ = 'pap') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (typ === 'mork') { g.globalAlpha = 0.82; rect(x, y, w, h, PAL.natt); g.globalAlpha = 1; rect(x, y, w, 1, PAL.natt3); rect(x, y + h - 1, w, 1, PAL.kontur); return; }
  const jord = typ === 'jord', k = PAL.kontur, r0 = jord ? PAL.tra2 : PAL.tra0, r1 = jord ? PAL.tra3 : PAL.tra1, r2 = jord ? PAL.tra4 : PAL.tra3;
  // markskugga under tavlan
  g.globalAlpha = 0.28; rect(x + 3, y + h, w - 4, 2, PAL.kontur); g.globalAlpha = 1;
  // träramen med rundade hörn, ådring och skarvar
  rect(x + 2, y, w - 4, h, k); rect(x, y + 2, w, h - 4, k); rect(x + 1, y + 1, w - 2, h - 2, k);
  rect(x + 2, y + 1, w - 4, h - 2, r1); rect(x + 1, y + 2, w - 2, h - 4, r1);
  rect(x + 2, y + 1, w - 4, 1, r0); rect(x + 1, y + 2, 1, h - 4, r0); rect(x + 2, y + h - 2, w - 4, 1, r2); rect(x + w - 2, y + 2, 1, h - 4, r2);
  for (let i = 14; i < w - 14; i += 23) { rect(x + i, y + 3, 7, 1, r2); rect(x + i + 9, y + h - 3, 6, 1, r2); }
  for (let i = 16; i < h - 14; i += 27) { rect(x + 3, y + i, 1, 7, r2); rect(x + w - 4, y + i + 6, 1, 6, r2); }
  // ytan: pergament eller mörk jord, med skugga från ramen överst
  rect(x + 4, y + 4, w - 8, h - 8, k); rect(x + 5, y + 5, w - 10, h - 10, jord ? PAL.jord5 : PAL.pap0);
  rect(x + 5, y + 5, w - 10, 2, jord ? PAL.natt1 : PAL.pap2); rect(x + 5, y + 5, 1, h - 10, jord ? PAL.natt1 : PAL.pap2);
  rect(x + 6, y + h - 7, w - 12, 2, jord ? PAL.jord4 : PAL.pap1);
  // mässingsbeslag i hörnen
  for (const [hx, hy, a, b] of [[x + 1, y + 1, 1, 1], [x + w - 2, y + 1, -1, 1], [x + 1, y + h - 2, 1, -1], [x + w - 2, y + h - 2, -1, -1]]) {
    for (let i = 0; i < 7; i++) for (let q = 0; q < 7; q++) if (i + q < 7 && i + q > 0 && (i < 4 || q < 4)) px(hx + i * a, hy + q * b, i + q === 6 ? PAL.gul3 : i === 0 || q === 0 ? (b > 0 ? PAL.gul0 : PAL.gul2) : PAL.gul1);
    px(hx + 2 * a, hy + 2 * b, PAL.gul3);
  }
}
// ett band med rubrik, centrerat: vikta ändar, ljus överkant och sömmar
export function band(cx, y, s, f = PAL.tra1) {
  const w = textW(s) + 22, x = Math.round(cx - w / 2), [l, m] = { [PAL.rod1]: [PAL.rod0, PAL.rod3], [PAL.rod2]: [PAL.rod0, PAL.rod3], [PAL.gul2]: [PAL.gul0, PAL.gul3], [PAL.kri3]: [PAL.kri1, PAL.kri4] }[f] || [PAL.tra0, PAL.tra3];
  for (const [a, b] of [[x - 9, 1], [x + w + 8, -1]]) {   // ändarna bakom, med en jack
    for (let i = 0; i < 12; i++) { const X = a + i * b, j = i < 5 ? Math.abs(i - 0) : 9; for (let yy = 0; yy < 12; yy++) { if (i < 5 && Math.abs(yy - 5.5) < 4 - j) continue; px(X, y + 4 + yy, yy === 0 || yy === 11 || i === 0 ? PAL.kontur : i > 8 ? PAL.kontur : m); } }
  }
  rect(x, y, w, 16, PAL.kontur); rect(x + 1, y + 1, w - 2, 14, f); rect(x + 1, y + 1, w - 2, 1, l); rect(x + 1, y + 13, w - 2, 2, m);
  for (const a of [x + 3, x + w - 5]) { rect(a, y + 6, 2, 2, m); px(a, y + 6, l); }
  text(g, s, cx, y + 4, { align: 'c', color: PAL.vit, shadow: m });
}
// ett kort: rundade hörn, ljus överkant och skuggad underkant (rader i listor, erbjudanden, märken)
export function kort(x, y, w, h, yta = PAL.pap0, ljus = PAL.vit, kant = PAL.pap4, under = null) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  rect(x + 1, y, w - 2, h, kant); rect(x, y + 1, w, h - 2, kant); rect(x + 1, y + 1, w - 2, h - 2, yta);
  rect(x + 2, y + 1, w - 4, 1, ljus); if (under) rect(x + 1, y + h - 2, w - 2, 1, under);
}
// en liten mörk träskylt bakom siffror i dykningen
export function skylt(x, y, w, h) { kort(x, y, w, h, PAL.jord5, PAL.jord4, PAL.kontur, PAL.natt); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (const [a, b] of [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]]) px(a, b, PAL.gul2); }
// stugornas namnskylt som hänger i två kedjor
export function namnskylt(x, y, w, h, byggd = true) { x = Math.round(x); kort(x, y, w, h, byggd ? PAL.tra2 : PAL.sten3, byggd ? PAL.tra0 : PAL.sten1, PAL.kontur, byggd ? PAL.tra4 : PAL.sten4); for (const a of [x + 2, x + w - 3]) px(a, y + 3, byggd ? PAL.gul1 : PAL.sten1); }
// ett fack bakom en ikon, 16×16 med ikonen 14×14 på (x+1, y+1)
export function fack(x, y, typ = 'pap') {
  const [yta, ljus, mork] = { pap: [PAL.pap2, PAL.pap1, PAL.pap4], tra: [PAL.tra2, PAL.tra1, PAL.tra4], gul: [PAL.gul1, PAL.gul0, PAL.gul3] }[typ];
  x = Math.round(x); y = Math.round(y);
  rect(x, y - 1, 16, 18, PAL.kontur); rect(x - 1, y, 18, 16, PAL.kontur); rect(x, y, 16, 16, yta); rect(x, y, 16, 1, mork); rect(x, y, 1, 16, mork); rect(x, y + 15, 16, 1, ljus);
}

// ---------- knappar: rundade plattor med en läpp som försvinner när man trycker ----------
const FARG = {
  gul: [PAL.gul0, PAL.gul1, PAL.gul3, PAL.ink], gron: [PAL.gras0, PAL.gras2, PAL.gras4, PAL.vit],
  rod: [PAL.rod0, PAL.rod1, PAL.rod3, PAL.vit], bla: [PAL.kri0, PAL.kri2, PAL.kri4, PAL.vit],
  tra: [PAL.tra0, PAL.tra1, PAL.tra3, PAL.vit], gra: [PAL.sten1, PAL.sten2, PAL.sten4, PAL.vit2],
  lila: [PAL.lila0, PAL.lila2, PAL.lila3, PAL.vit],
};
export function platta(x, y, w, h, farg = 'gul', nere = false) {
  const [l, b, m] = FARG[farg] || FARG.gul, lapp = nere ? 0 : 2;
  x = Math.round(x); y = Math.round(y) + (nere ? 2 : 0); h -= 2;
  rect(x + 2, y, w - 4, h + lapp, PAL.kontur); rect(x, y + 2, w, h + lapp - 4, PAL.kontur); rect(x + 1, y + 1, w - 2, h + lapp - 2, PAL.kontur);
  rect(x + 2, y + 1, w - 4, h + lapp - 2, m); rect(x + 1, y + 2, w - 2, h + lapp - 4, m);
  rect(x + 2, y + 1, w - 4, h - 2, b); rect(x + 1, y + 2, w - 2, h - 4, b);
  rect(x + 2, y + 1, w - 4, 1, l); rect(x + 1, y + 2, 1, h - 5, l); rect(x + 2, y + 2, 2, 1, l); rect(x + 2, y + 3, 1, 1, l);
  g.globalAlpha = 0.35; rect(x + 2, y + h - 3, w - 4, 1, m); rect(x + w - 3, y + 3, 1, h - 6, m); g.globalAlpha = 1;
  return y;
}
export function knappRita(x, y, w, h, s, o = {}) {
  const farg = o.farg || 'gul', [, , , tf] = FARG[farg] || FARG.gul, nere = !!o.nere;
  const yy = platta(x, y, w, h, o.av ? 'gra' : farg, nere);
  const ty = yy + Math.round((h - 2 - 7) / 2) - 1;
  if (o.ikon) {
    const iw = o.ikon.width, tw = s ? textW(s) + 3 : 0, x0 = Math.round(x + (w - iw - tw) / 2);
    g.drawImage(o.ikon, x0, Math.round(yy + (h - 2 - o.ikon.height) / 2));
    if (s) text(g, s, x0 + iw + 3, ty, { color: tf, shadow: o.av ? null : 'rgba(0,0,0,0.25)' });
  } else if (s) text(g, s, x + w / 2, ty, { align: 'c', color: o.av ? PAL.sten3 : tf, shadow: o.av ? null : 'rgba(0,0,0,0.25)' });
}
export function stapel(x, y, w, h, del, f = PAL.gul1, bak = PAL.natt) {
  rect(x, y, w, h, PAL.kontur); rect(x + 1, y + 1, w - 2, h - 2, bak);
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, del)));
  rect(x + 1, y + 1, fw, h - 2, f);
  if (fw > 1) { rect(x + 1, y + 1, fw, 1, 'rgba(255,248,236,0.42)'); if (h > 5) { rect(x + 1, y + h - 2, fw, 1, 'rgba(42,28,30,0.28)'); for (let i = 10; i < fw - 2; i += 10) rect(x + i, y + 2, 1, h - 3, 'rgba(42,28,30,0.18)'); } }
  if (h > 4) { px(x, y, bak); px(x + w - 1, y, bak); px(x, y + h - 1, bak); px(x + w - 1, y + h - 1, bak); }
}
export function prick(x, y) { rect(x - 2, y - 3, 6, 8, PAL.kontur); rect(x - 3, y - 2, 8, 6, PAL.kontur); rect(x - 1, y - 2, 4, 6, PAL.rod1); rect(x - 2, y - 1, 6, 4, PAL.rod1); rect(x - 1, y + 3, 4, 1, PAL.rod3); rect(x - 1, y - 2, 2, 1, PAL.rod0); px(x - 1, y - 1, PAL.vit);  }
export function stycke(s, x, y, maxW, o = {}) {
  const rader = wrap(s, maxW);
  rader.forEach((r, i) => text(g, r, o.align === 'c' ? x + maxW / 2 : x, y + i * (o.lh || LINE), o));
  return rader.length * (o.lh || LINE);
}
export { text, textW, wrap, LINE };
export const skriv = (s, x, y, o) => text(g, s, x, y, o);

// ---------- pekskärmen ----------
// Varje bildruta registrerar ritkoden sina tryckytor (zon). Ett tryck träffar den senast registrerade ytan under
// fingret (det som ritats överst). Ytor kan vara större än det som syns, så att små knappar blir 44 pt att träffa.
let zoner = [], nyaZoner = [];
export const pek = { ner: false, x: 0, y: 0, x0: 0, y0: 0, t0: 0, zon: null, drag: false, blockerad: false, rullar: false };
export function zon(id, x, y, w, h, gor, o = {}) { nyaZoner.push({ id, x, y, w, h, gor, nyp: o.nyp ?? 5, ljud: o.ljud ?? 'tap' }); }
export function zonerKlara() { zoner = nyaZoner; nyaZoner = []; }
// guiden: den här bildrutans yta med ett id som börjar med prefixet (eller null)
// rullande listor: ytor som ritats sedan `fran` och hamnar utanför [y0, y1) tas bort, resten klipps
export const zonAntal = () => nyaZoner.length;
export function klippZoner(fran, y0, y1) {
  const kvar = nyaZoner.slice(0, fran);
  for (const z of nyaZoner.slice(fran)) {
    const a = Math.max(z.y, y0), b = Math.min(z.y + z.h, y1);
    if (b - a >= 4) kvar.push({ ...z, y: a, h: b - a, nyp: Math.min(z.nyp, 5) });
  }
  nyaZoner = kvar;
}
export const nyaZonerMed = (pre) => nyaZoner.filter((z) => z.id.startsWith(pre) && z.gor);
// guiden: allt annat blir otryckbart, bara ytorna i listan går att trycka på
export function baraZon(lista, ovrigt) { nyaZoner.push({ id: 'guide_block', x: -99, y: -99, w: 9999, h: 9999, gor: ovrigt, nyp: 0, ljud: null }); for (const z of lista || []) nyaZoner.push(z); }
export const harZon = (id) => zoner.some((z) => z.id === id);
export const zonLista = () => zoner;
export const zonAv = (id) => zoner.find((z) => z.id === id) || null;
function traff(x, y) {
  // ytorna växer några bildpunkter runt om. Träffar fingret bara kanten av en yta men mitt i en annan bredvid vinner den andra.
  const inne = (z, n) => x >= z.x - n && x < z.x + z.w + n && y >= z.y - n && y < z.y + z.h + n;
  for (let i = zoner.length - 1; i >= 0; i--) {
    const z = zoner[i];
    if (!inne(z, z.nyp)) continue;
    if (z.gor && !inne(z, 0)) for (let j = i - 1; j >= 0 && zoner[j].gor; j--) if (inne(zoner[j], 0)) return zoner[j];
    return z;
  }
  return null;
}
let vidTryck = null, vidLjud = null, spar = null;
export function pekskarm({ tryck, ljud, sparning }) {
  vidTryck = tryck; vidLjud = ljud; spar = sparning;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * V.W, y: (e.clientY - r.top) / r.height * V.H }; };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = pos(e);
    Object.assign(pek, { ner: true, x: p.x, y: p.y, x0: p.x, y0: p.y, t0: performance.now(), drag: false, rullar: false, id: e.pointerId });
    pek.zon = traff(p.x, p.y);
    try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ }
    spar?.('ner', p);
  }, { passive: false });
  cv.addEventListener('pointermove', (e) => {
    if (!pek.ner || e.pointerId !== pek.id) return;
    const p = pos(e); pek.x = p.x; pek.y = p.y;
    if (Math.hypot(p.x - pek.x0, p.y - pek.y0) > 6) pek.drag = true;
    spar?.('drag', p);
  });
  const upp = (e) => {
    if (!pek.ner || e.pointerId !== pek.id) return;
    const p = pos(e); pek.ner = false;
    spar?.('upp', p);
    const z = traff(p.x, p.y);
    if (z && pek.zon && z.id === pek.zon.id && !pek.blockerad && !pek.rullar) { if (z.ljud) vidLjud?.(z.ljud); z.gor?.(); vidTryck?.(z.id); }
    pek.zon = null; pek.drag = false;
  };
  cv.addEventListener('pointerup', upp);
  cv.addEventListener('pointercancel', (e) => { pek.ner = false; pek.zon = null; spar?.('upp', pos(e)); });
}
// en knapp som både ritas och blir en tryckyta
export function knapp(id, x, y, w, h, s, gor, o = {}) {
  const nere = pek.ner && pek.zon?.id === id;
  knappRita(x, y, w, h, s, { ...o, nere });
  if (!o.av || o.tryckAv) zon(id, x, y, w, h, o.av && !o.tryckAv ? null : gor, o);
}
