// Burrowbright – all grafik, ritad i koden med kit.js (window.ARK) i Drömgården-stilen:
// en bildpunkt per spelpixel, ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur, varmt, inga gradienter.
// Varje motiv byggs första gången det behövs och sparas (cache). Inga bildfiler.
const A = () => window.ARK;
const H = (s) => parseInt(s.slice(1), 16);
const cache = new Map();
function gor(nyckel, w, h, rita, kontur = true) {
  let c = cache.get(nyckel);
  if (c) return c;
  const P = A().Pix(w, h);
  rita(P);
  if (kontur) P.kontur();
  c = P.canvas();
  cache.set(nyckel, c);
  return c;
}
// ramper (heltal) – samma toner som PAL i skarm.js
const R = {
  pals: [H('#c49064'), H('#a2714a'), H('#7f5436'), H('#5a3d2b')],
  buk: [H('#ecc48e'), H('#d8a868')],
  hud: [H('#ffd8c0'), H('#f4b098'), H('#d88878')],
  gul: [H('#fff0a0'), H('#f6d050'), H('#d8a030'), H('#a87020')],
  rod: [H('#ff9a84'), H('#e8563f'), H('#c23e3a'), H('#8c2636')],
  jord: [H('#d8a868'), H('#b98450'), H('#96643c'), H('#74482c'), H('#5a3d2b'), H('#3e2a20')],
  tra: [H('#e8b878'), H('#c98e52'), H('#a46a3a'), H('#7c4a2a'), H('#56321e')],
  sten: [H('#d8d0c0'), H('#b0a898'), H('#8a8278'), H('#645e58'), H('#443e3c')],
  kri: [H('#e4fbff'), H('#b8ecf8'), H('#4fc3e8'), H('#3e9ad0'), H('#2a70b0'), H('#1e4c84')],
  lila: [H('#e0b8f0'), H('#a874d0'), H('#7a4ca8'), H('#52307c')],
  gras: [H('#a8d65a'), H('#86c04a'), H('#67a63e'), H('#4c8a36'), H('#386c2e')],
  svamp: [H('#d8f8b0'), H('#8ed870'), H('#5aa850'), H('#3a7a3e')],
  glod: [H('#ffe0a0'), H('#ffb070'), H('#f0843c'), H('#d9532b'), H('#9a3420')],
  vit: [H('#fff8ec'), H('#f0e4cc'), H('#d8c8ac')],
  rosa: [H('#ffc0b0'), H('#f09888'), H('#d06c68'), H('#9c4a52')],
  natt: [H('#46344c'), H('#33253a'), H('#261b2c'), H('#1b1420')],
  gra: [H('#c4bcd0'), H('#9890a8'), H('#6c6684'), H('#4a4660')],
};
// ett klot med ljus uppe till vänster och skugga nere till höger (platta toner, inga gradienter)
function klot(P, cx, cy, rx, ry, ramp, o = {}) {
  const n = ramp.length;
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const nx = x / (rx + 0.5), ny = y / (ry + 0.5);
    if (nx * nx + ny * ny > 1) continue;
    const d = nx * 0.62 + ny * 0.78, kant = nx * nx + ny * ny > 0.72;
    let i = d < -0.5 ? 0 : d < 0.12 ? 1 : d < 0.55 ? 2 : 3;
    if (n === 3) i = Math.min(2, i);
    if (kant && d > 0.25) i = Math.min(n - 1, i + 1);
    if (o.platt) i = Math.max(1, i);
    P.px(cx + x, cy + y, ramp[Math.min(n - 1, i)]);
  }
}
function linje(P, x0, y0, x1, y1, c) { P.linje(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), c); }

// ================= PIM, mullvaden =================
// 18×18, vänd åt höger. f = 0–3 gångcykel, slag = borrens stöt, ont = röd blink
export function pim(f = 0, o = {}) {
  const k = `pim${f}${o.slag ? 's' : ''}${o.ont ? 'o' : ''}${o.borr || 'stal'}`;
  return gor(k, 20, 18, (P) => {
    const upp = f % 2 === 1 ? -1 : 0;
    const by = 10 + upp;
    // bakfötter
    const steg = [0, 1, 0, -1][f % 4];
    P.rect(4 + steg, 15, 3, 2, R.hud[2]); P.rect(9 - steg, 15, 3, 2, R.hud[2]);
    // halsdukens svans fladdrar bakåt
    const sv = f % 2;
    P.rect(1, by + 1 + sv, 3, 2, R.rod[1]); P.px(0, by + 2 + sv, R.rod[2]); P.px(1, by + 3 + sv, R.rod[2]);
    // kroppen
    klot(P, 8, by, 6, 5, R.pals);
    // ljus buk
    for (let x = 9; x <= 12; x++) P.px(x, by + 3, R.buk[1]);
    P.rect(10, by + 2, 3, 1, R.buk[0]);
    // huvudet framåt
    klot(P, 12, by - 2, 4, 4, R.pals);
    // nosen
    P.rect(16, by - 1, 2, 2, R.rosa[1]); P.px(16, by - 1, R.rosa[0]); P.px(17, by, R.rosa[2]);
    // ögat (litet, mullvad) med glimt
    P.px(14, by - 3, H('#2a1c1e')); P.px(14, by - 4, R.vit[0]);
    // pannlampan: rem och lampa
    for (let x = 9; x <= 14; x++) P.px(x, by - 5, R.jord[4]);
    P.rect(13, by - 7, 3, 3, R.gul[2]); P.px(13, by - 7, R.gul[0]); P.px(14, by - 7, R.gul[1]); P.px(14, by - 6, R.gul[0]); P.px(15, by - 5, R.gul[3]);
    // röd halsduk runt halsen
    P.rect(8, by - 1, 2, 4, R.rod[1]); P.px(8, by - 1, R.rod[0]); P.px(9, by + 2, R.rod[2]); P.px(10, by + 1, R.rod[2]);
    // framtassar (stora grävtassar)
    const tf = o.slag ? 2 : [0, 1, 0, -1][f % 4];
    P.rect(13 + tf, by + 3, 3, 2, R.hud[1]); P.px(15 + tf, by + 4, R.hud[2]); P.px(13 + tf, by + 3, R.hud[0]);
    // borren i tassen
    if (o.slag) {
      const bc = o.borr === 'kristall' ? R.kri : o.borr === 'glod' ? R.glod : o.borr === 'rot' ? R.svamp : R.sten;
      P.rect(16, by + 2, 2, 3, R.tra[2]); P.px(18, by + 3, bc[1]); P.px(19, by + 3, bc[2]); P.px(18, by + 2, bc[0]); P.px(18, by + 4, bc[3]);
    }
    if (o.ont) for (let i = 0; i < P.d.length; i++) if (P.d[i] >= 0) P.d[i] = A().mix(P.d[i], H('#ff6a5a'), 0.5);
  });
}

// ================= skalbaggarna (husdjur), 12×10 =================
const BAGGFARG = {
  bumle: { skal: R.gul, rand: H('#3e2a20') }, skrapa: { skal: R.jord.slice(0, 4) }, pansar: { skal: R.gras.slice(1) },
  stjarnis: { skal: R.kri.slice(2) }, glodis: { skal: R.glod.slice(1) },
};
export function bagge(typ, f = 0) {
  return gor(`bagge${typ}${f}`, 12, 10, (P) => {
    const b = BAGGFARG[typ] || BAGGFARG.bumle, upp = f % 2 ? -1 : 0;
    // ben
    for (const x of [3, 6, 9]) { P.px(x, 8 + (f % 2 && x === 6 ? 0 : 1), R.natt[2]); }
    klot(P, 6, 5 + upp, 5, 4, b.skal);
    // huvud
    klot(P, 10, 5 + upp, 2, 2, R.natt.slice(0, 3));
    P.px(11, 4 + upp, R.vit[0]);
    // mittlinje på skalet
    for (let y = 2; y <= 8; y++) P.px(6, y + upp, A().mul(b.skal[2], 0.8));
    if (b.rand) for (let y = 2; y <= 8; y += 3) { P.px(4, y + upp, b.rand); P.px(8, y + upp, b.rand); }
    if (typ === 'skrapa') { P.px(11, 2 + upp, R.jord[4]); P.px(11, 8 + upp, R.jord[4]); }
    if (typ === 'stjarnis') { P.px(4, 4 + upp, R.vit[0]); P.px(8, 6 + upp, R.vit[0]); P.px(5, 7 + upp, R.gul[0]); }
    if (typ === 'glodis') { P.px(4, 3 + upp, R.glod[0]); P.px(7, 5 + upp, R.gul[0]); }
    if (typ === 'pansar') { P.rect(3, 4 + upp, 6, 1, R.gras[0]); }
  });
}

// ================= fienderna, 2 bilder var =================
export function fiende(typ, f = 0, elit = false) {
  const k = `f${typ}${f}${elit ? 'e' : ''}`;
  if (cache.has(k)) return cache.get(k);
  const c = FRITA[typ] ? FRITA[typ](f) : FRITA.mask(f);
  if (!elit) { cache.set(k, c); return c; }
  // eliten: dubbelt så stor (heltal) med gyllene kant
  const e = document.createElement('canvas'); e.width = c.width * 2; e.height = c.height * 2;
  const eg = e.getContext('2d'); eg.imageSmoothingEnabled = false; eg.drawImage(c, 0, 0, e.width, e.height);
  cache.set(k, e);
  return e;
}
const FRITA = {
  mask: (f) => gor(`mask${f}`, 14, 10, (P) => {
    const c = [R.rosa[0], R.rosa[1], R.rosa[2], R.rosa[3]];
    for (let i = 0; i < 5; i++) { const x = 2 + i * 2.4, y = 5 + Math.round(Math.sin(i * 1.3 + f * 1.6) * 1.5); klot(P, Math.round(x), y, 2, 2, c); }
    P.px(12, 4 + Math.round(Math.sin(4 * 1.3 + f * 1.6) * 1.5), H('#2a1c1e'));
    for (let i = 1; i < 5; i++) P.px(2 + Math.round(i * 2.4), 3 + Math.round(Math.sin(i * 1.3 + f * 1.6) * 1.5), R.rosa[0]);
  }),
  sugga: (f) => gor(`sugga${f}`, 12, 10, (P) => {
    for (const x of [3, 5, 7, 9]) P.px(x + (f % 2 ? 1 : 0), 8, R.gra[3]);
    klot(P, 6, 5, 5, 3, R.gra);
    for (const x of [4, 6, 8]) for (let y = 2; y <= 8; y++) if (P.get(x, y) >= 0) P.px(x, y, A().mul(P.get(x, y), 0.78));
    klot(P, 10, 5, 1, 2, R.gra.slice(1));
    P.px(11, 3, R.gra[2]); P.px(11, 7, R.gra[2]);
  }),
  loppa: (f) => gor(`loppa${f}`, 10, 10, (P) => {
    const hopp = f % 2 ? -2 : 0;
    P.linje(2, 8, 4, 5 + hopp, R.jord[4]); P.linje(7, 8, 5, 5 + hopp, R.jord[4]);
    klot(P, 5, 4 + hopp, 3, 3, R.jord.slice(1, 5));
    P.px(7, 3 + hopp, H('#2a1c1e')); P.px(6, 2 + hopp, R.jord[0]);
  }),
  kvalster: (f) => gor(`kvalster${f}`, 12, 12, (P) => {
    for (const [x, y] of [[2, 9], [4, 10], [8, 10], [10, 9]]) P.px(x + (f % 2), y, R.natt[1]);
    klot(P, 6, 7, 4, 3, R.natt.slice(0, 3));
    // kristaller på ryggen
    for (const [x, h] of [[4, 3], [6, 5], [8, 3]]) { for (let y = 0; y < h; y++) { P.px(x, 6 - y, R.kri[2 + (y % 2)]); } P.px(x, 6 - h, R.kri[0]); }
    P.px(5, 4, R.kri[1]);
  }),
  spindling: (f) => gor(`spindling${f}`, 14, 12, (P) => {
    const l = f % 2;
    for (let i = 0; i < 4; i++) {
      const y = 3 + i * 2;
      P.linje(6, 6, 1, y + (i % 2 ? l : -l), R.lila[3]); P.linje(8, 6, 13, y + (i % 2 ? -l : l), R.lila[3]);
    }
    klot(P, 7, 6, 3, 3, R.lila.slice(1));
    klot(P, 7, 3, 2, 1, R.lila.slice(1));
  }),
  mal: (f) => gor(`mal${f}`, 14, 12, (P) => {
    const v = f % 2 ? 2 : 0;
    klot(P, 3, 5 - v + 1, 3, 3 - (v ? 1 : 0), [R.vit[1], R.vit[2], R.lila[1]]);
    klot(P, 10, 5 - v + 1, 3, 3 - (v ? 1 : 0), [R.vit[1], R.vit[2], R.lila[1]]);
    P.rect(6, 3, 2, 7, R.gul[2]); P.px(6, 3, R.gul[0]); P.px(6, 5, R.gul[1]);
    P.px(5, 1, R.lila[2]); P.px(8, 1, R.lila[2]);
  }),
  sporboll: (f) => gor(`sporboll${f}`, 14, 14, (P) => {
    const s = f % 2;
    klot(P, 7, 7 + s, 6, 6 - s, [R.vit[0], R.vit[1], R.vit[2], H('#b0987c')]);
    for (const [x, y] of [[4, 5], [8, 4], [9, 8], [5, 9]]) P.px(x, y + s, H('#b0987c'));
    P.px(5, 7 + s, H('#2a1c1e')); P.px(8, 7 + s, H('#2a1c1e'));
  }),
  svampis: (f) => gor(`svampis${f}`, 12, 13, (P) => {
    const s = f % 2;
    P.rect(3 + s, 11, 2, 2, R.vit[2]); P.rect(7 - s, 11, 2, 2, R.vit[2]);
    klot(P, 6, 8, 3, 3, R.vit);
    P.px(5, 8, H('#2a1c1e')); P.px(7, 8, H('#2a1c1e'));
    klot(P, 6, 4, 6, 3, R.rod);
    for (const [x, y] of [[3, 3], [7, 2], [9, 5], [5, 5]]) P.px(x, y, R.vit[0]);
  }),
  snigel: (f) => gor(`snigel${f}`, 16, 10, (P) => {
    const s = f % 2;
    for (let x = 1; x < 14; x++) for (let y = 6; y < 9; y++) P.px(x + (x < 4 ? s : 0), y, y === 6 ? R.svamp[1] : R.svamp[2]);
    klot(P, 7, 5, 4, 3, R.jord.slice(1, 5));
    P.px(6, 4, R.jord[0]); P.px(8, 5, R.jord[4]);
    P.linje(13, 6, 13, 2 + s, R.svamp[2]); P.linje(14, 6, 15, 3, R.svamp[2]);
  }),
  glodlarv: (f) => gor(`glodlarv${f}`, 14, 10, (P) => {
    for (let i = 0; i < 4; i++) klot(P, 3 + i * 3, 5 + ((i + f) % 2), 2, 2, R.glod.slice(1));
    P.px(12, 4, H('#2a1c1e')); P.px(3, 4, R.glod[0]); P.px(9, 4, R.gul[0]);
  }),
  magmasnigel: (f) => gor(`magmasnigel${f}`, 18, 12, (P) => {
    const s = f % 2;
    klot(P, 9, 7, 8, 4, R.natt.slice(0, 4));
    for (const [x0, y0, x1, y1] of [[4, 6, 7, 8], [9, 5, 12, 8], [13, 7, 15, 6]]) P.linje(x0, y0, x1, y1 - s, R.glod[2]);
    P.px(6, 7, R.gul[1]); P.px(11, 6, R.gul[1]);
    P.linje(16, 6, 17, 2 + s, R.natt[1]); P.px(17, 2 + s, R.glod[1]);
  }),
  gnista: (f) => gor(`gnista${f}`, 10, 10, (P) => {
    const v = f % 2;
    P.px(2, 3 + v, R.vit[0]); P.px(7, 3 + v, R.vit[0]); P.px(3, 4, R.vit[1]); P.px(6, 4, R.vit[1]);
    klot(P, 5, 5, 2, 2, R.gul);
    P.px(5, 8, R.glod[2]);
  }),
};

// ================= vakterna (stora) =================
export function vakt(typ, f = 0) {
  return VRITA[typ] ? VRITA[typ](f) : VRITA.jattemask(f);
}
export function maskled(f = 0) {
  return gor(`maskled${f}`, 18, 16, (P) => { klot(P, 9, 8, 8, 7, R.rosa); for (let x = 3; x < 15; x++) P.px(x, 4 + (x % 3 === 0 ? 1 : 0), R.rosa[0]); P.rect(2, 10, 14, 1, R.rosa[2]); });
}
const VRITA = {
  jattemask: (f) => gor(`v_mask${f}`, 28, 26, (P) => {
    klot(P, 14, 14, 12, 11, R.rosa);
    // ringar
    for (let x = 4; x < 24; x++) P.px(x, 19, R.rosa[2]);
    // munnen öppnas och stängs
    const m = f % 2 ? 4 : 2;
    P.ellips(19, 15, 4, m, H('#5a2234'));
    for (let x = 16; x <= 22; x += 2) P.px(x, 15 - m + 1, R.vit[0]);
    // ögon
    klot(P, 13, 9, 2, 2, R.vit); P.px(14, 9, H('#2a1c1e'));
    klot(P, 19, 8, 2, 2, R.vit); P.px(20, 8, H('#2a1c1e'));
  }),
  kristallspindel: (f) => gor(`v_spindel${f}`, 34, 28, (P) => {
    const l = f % 2;
    for (let i = 0; i < 4; i++) {
      const y = 8 + i * 4;
      P.linje(14, 14, 3, y - 3 + (i % 2 ? l * 2 : -l * 2), R.lila[3]); P.linje(3, y - 3 + (i % 2 ? l * 2 : -l * 2), 1, y + 4, R.lila[3]);
      P.linje(20, 14, 31, y - 3 + (i % 2 ? -l * 2 : l * 2), R.lila[3]); P.linje(31, y - 3 + (i % 2 ? -l * 2 : l * 2), 33, y + 4, R.lila[3]);
    }
    klot(P, 17, 16, 8, 7, R.lila);
    klot(P, 17, 7, 5, 4, R.lila);
    // kristaller på ryggen
    for (const [x, h] of [[13, 6], [17, 9], [21, 6], [15, 4], [19, 4]]) { for (let y = 0; y < h; y++) P.px(x, 15 - y, R.kri[1 + (y % 3)]); P.px(x, 15 - h, R.kri[0]); }
    for (const [x, y] of [[15, 6], [19, 6], [16, 8], [18, 8]]) P.px(x, y, R.rod[0]);
  }),
  svampjatte: (f) => gor(`v_svamp${f}`, 34, 34, (P) => {
    const s = f % 2;
    // ben och armar
    P.rect(11 + s, 29, 4, 4, R.vit[2]); P.rect(19 - s, 29, 4, 4, R.vit[2]);
    klot(P, 17, 23, 8, 7, R.vit);
    P.linje(9, 21, 4, 26 - s * 2, R.vit[2]); P.linje(25, 21, 30, 26 + s * 2 - 2, R.vit[2]);
    // ansikte
    P.rect(13, 21, 2, 2, H('#2a1c1e')); P.rect(19, 21, 2, 2, H('#2a1c1e')); P.px(13, 21, R.vit[0]); P.px(19, 21, R.vit[0]);
    P.rect(15, 25, 4, 1, H('#5a2234'));
    // hatten
    klot(P, 17, 11, 16, 9, R.svamp);
    for (const [x, y] of [[9, 8], [16, 5], [24, 8], [12, 13], [21, 13], [28, 12], [6, 12]]) klot(P, x, y, 1, 1, [R.vit[0], R.vit[1]]);
  }),
  glodkung: (f) => gor(`v_glod${f}`, 34, 30, (P) => {
    const l = f % 2;
    for (const [x, y] of [[8, 25], [16, 27], [24, 25]]) { P.linje(x, y - 4, x - 3 + l * 2, y + 2, R.natt[1]); P.linje(x + 3, y - 4, x + 6 - l * 2, y + 2, R.natt[1]); }
    klot(P, 16, 16, 13, 10, R.natt.slice(0, 4));
    // glödande sprickor i skalet
    for (const [x0, y0, x1, y1] of [[16, 7, 16, 25], [8, 12, 12, 20], [24, 12, 20, 20], [6, 17, 10, 14], [26, 17, 22, 14]]) P.linje(x0, y0, x1, y1, R.glod[2]);
    P.px(16, 12, R.gul[0]); P.px(11, 17, R.gul[1]); P.px(21, 17, R.gul[1]);
    // huvud med horn
    klot(P, 28, 15, 4, 4, R.natt.slice(0, 3));
    P.linje(30, 12, 33, 6 - l, R.glod[3]); P.px(33, 5 - l, R.gul[1]);
    P.px(30, 14, R.glod[0]); P.px(30, 17, R.glod[0]);
  }),
};

// ================= marken: fyra miljöer × fyra varianter (16×16, ingen kontur) =================
const GOLV = {
  rot: { bas: R.jord[3], ljus: R.jord[2], mork: R.jord[4], prick: R.jord[1], extra: R.tra[3] },
  kri: { bas: H('#2c2a44'), ljus: H('#3a3a5a'), mork: H('#201e34'), prick: R.kri[3], extra: R.kri[1] },
  svp: { bas: H('#2e3a2c'), ljus: H('#3c4a36'), mork: H('#222c22'), prick: R.svamp[3], extra: R.svamp[1] },
  glo: { bas: H('#3a2424'), ljus: H('#4c2e28'), mork: H('#2a1a1c'), prick: R.glod[4], extra: R.glod[2] },
};
export function golv(m, v) {
  return gor(`golv${m}${v}`, 16, 16, (P) => {
    const c = GOLV[m] || GOLV.rot, r = A().rng(v * 977 + m.length * 31);
    P.rect(0, 0, 16, 16, c.bas);
    // platta fläckar, inga brus
    for (let i = 0; i < 3; i++) { const x = Math.floor(r() * 14), y = Math.floor(r() * 14); P.rect(x, y, 2 + Math.floor(r() * 3), 1, c.ljus); P.px(x, y + 1, c.mork); }
    for (let i = 0; i < 4; i++) P.px(Math.floor(r() * 16), Math.floor(r() * 16), c.prick);
    if (v === 1) { P.rect(4, 9, 3, 2, c.mork); P.rect(4, 9, 2, 1, c.ljus); }
    if (v === 2) { P.px(11, 3, c.extra); P.px(12, 4, c.extra); P.px(3, 12, c.extra); }
    if (v === 3 && m === 'rot') { P.linje(0, 13, 6, 11, R.tra[3]); P.linje(6, 11, 9, 12, R.tra[3]); }
  }, false);
}
// saker på marken: ljuskällor och hinder (dekor, inga krockar)
export function dekor(typ, v = 0) {
  const D = {
    rot: () => gor(`d_rot${v}`, 16, 14, (P) => { P.linje(2, 0, 6, 8, R.tra[3]); P.linje(6, 8, 5, 13, R.tra[3]); P.linje(6, 8, 10, 11, R.tra[2]); P.linje(10, 11, 14, 10, R.tra[3]); P.linje(9, 0, 7, 6, R.tra[2]); P.px(6, 7, R.tra[1]); }),
    sten: () => gor(`d_sten${v}`, 14, 10, (P) => { klot(P, 7, 6, 6, 4, R.sten.slice(1)); P.px(4, 4, R.sten[0]); P.px(5, 4, R.sten[0]); }),
    kristall: () => gor(`d_kri${v}`, 14, 16, (P) => {
      for (const [x, h, w] of [[4, 8, 2], [7, 13, 3], [10, 7, 2]]) { for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) P.px(x + i, 15 - y, i === 0 ? R.kri[1] : R.kri[3]); P.px(x, 15 - h, R.kri[0]); }
      P.px(8, 6, R.kri[0]);
    }),
    svamp: () => gor(`d_svamp${v}`, 14, 14, (P) => {
      for (const [x, y, r] of [[4, 8, 3], [9, 6, 4], [11, 11, 2]]) { P.rect(x, y, 1, 13 - y, R.vit[2]); klot(P, x, y, r, Math.max(1, r - 1), R.svamp); P.px(x - 1, y - 1, R.svamp[0]); }
    }),
    vent: () => gor(`d_vent${v}`, 16, 10, (P) => { klot(P, 8, 6, 7, 3, R.natt.slice(0, 3)); P.ellips(8, 6, 3, 1, R.glod[2]); P.px(8, 6, R.gul[1]); P.px(6, 6, R.glod[1]); }),
    ben: () => gor(`d_ben${v}`, 12, 8, (P) => { P.linje(1, 6, 10, 2, R.vit[1]); klot(P, 1, 6, 1, 1, R.vit); klot(P, 10, 2, 1, 1, R.vit); }),
    grus: () => gor(`d_grus${v}`, 10, 6, (P) => { for (const [x, y] of [[1, 3], [4, 2], [7, 4], [5, 5]]) { P.px(x, y, R.sten[2]); P.px(x, y - 1, R.sten[1]); } }),
  };
  return (D[typ] || D.sten)();
}
// ljuskällor i grottan (kristall, svamp, vent) har en egen glöd
export const LYSER = { kristall: '#4fc3e8', svamp: '#8ed870', vent: '#f0843c' };

// ================= plock och skott =================
export function glimmer(storlek = 0, f = 0) {
  return gor(`gl${storlek}${f}`, 9, 9, (P) => {
    const r = [1, 2, 3][storlek], c = 4;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.abs(x) + Math.abs(y) <= r) P.px(c + x, c + y, Math.abs(x) + Math.abs(y) === r ? R.gul[2] : x + y < 0 ? R.gul[0] : R.gul[1]);
    if (f % 2) P.px(c - 1, c - 1, R.vit[0]);
  });
}
export function hjartmat() { return gor('mat', 10, 10, (P) => { P.rect(4, 6, 2, 3, R.vit[2]); klot(P, 5, 4, 4, 3, R.rod); P.px(3, 3, R.vit[0]); P.px(6, 2, R.vit[0]); }); }
export function kista(f = 0) {
  return gor(`kista${f}`, 14, 12, (P) => {
    P.rect(1, 4, 12, 7, R.tra[2]); P.rect(1, 4, 12, 1, R.tra[1]); P.rect(1, 9, 12, 2, R.tra[3]);
    P.rect(1, 2 - (f % 2), 12, 3, R.tra[1]); P.rect(1, 2 - (f % 2), 12, 1, R.tra[0]);
    P.rect(6, 4, 2, 3, R.gul[1]); P.px(6, 4, R.gul[0]);
    P.rect(1, 2, 1, 9, R.gul[2]); P.rect(12, 2, 1, 9, R.gul[2]);
  });
}
// stora köpbilder (40×30) i erbjudandet och butiken: vad man faktiskt får
function glimHog(P, cx, by, n) { for (let i = 0; i < n; i++) { const x = cx + ((i * 7) % 11) - 5, y = by - Math.floor(i / 3) * 3; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2) P.px(x + dx, y + dy, Math.abs(dx) + Math.abs(dy) === 2 ? R.gul[2] : dx + dy < 0 ? R.gul[0] : R.gul[1]); } }
function storKista(P, x, y, oppen) {
  P.rect(x, y + 8, 22, 12, R.tra[2]); P.rect(x, y + 8, 22, 1, R.tra[1]); P.rect(x, y + 17, 22, 3, R.tra[3]);
  if (oppen) { P.rect(x, y, 22, 5, R.tra[1]); P.rect(x, y, 22, 1, R.tra[0]); P.rect(x + 2, y + 5, 18, 3, R.natt[1]); }
  else { P.rect(x, y + 3, 22, 6, R.tra[1]); P.rect(x, y + 3, 22, 1, R.tra[0]); }
  for (const bx of [x, x + 21]) P.rect(bx, y + (oppen ? 0 : 3), 1, oppen ? 20 : 17, R.gul[2]);
  P.rect(x + 9, y + 8, 4, 5, R.gul[1]); P.px(x + 9, y + 8, R.gul[0]); P.px(x + 11, y + 11, R.gul[3]);
}
function stordBagge(P, x, y, skal) {
  for (const bx of [3, 8, 13]) P.rect(x + bx, y + 13, 2, 2, R.natt[2]);
  klot(P, x + 9, y + 8, 8, 6, skal); klot(P, x + 17, y + 8, 3, 3, R.natt.slice(0, 3));
  P.px(x + 18, y + 6, R.vit[0]); P.px(x + 19, y + 6, R.vit[0]);
  for (let yy = 3; yy <= 13; yy++) P.px(x + 9, y + yy, skal[skal.length - 1]);
}
export function kopBild(k) {
  return gor(`kopbild_${k}`, 40, 30, (P) => {
    if (k === 'gravarlada') {   // lådan med Glödis på och glimmer
      P.rect(4, 14, 24, 14, R.tra[2]); P.rect(4, 14, 24, 1, R.tra[1]); P.rect(4, 20, 24, 1, R.tra[3]); P.rect(4, 26, 24, 2, R.tra[3]);
      for (const bx of [4, 27]) P.rect(bx, 14, 1, 14, R.tra[3]);
      stordBagge(P, 7, 0, R.glod.slice(1)); P.px(13, 5, R.gul[0]); P.px(19, 8, R.glod[0]);
      glimHog(P, 33, 26, 5);
    } else if (k === 'dubbelbod') {   // två stora svampar
      for (const [x, r] of [[11, 9], [28, 8]]) { P.rect(x - 2, 14, 5, 15, R.vit[1]); P.rect(x - 2, 14, 1, 15, R.vit[0]); P.rect(x + 2, 14, 1, 15, R.vit[2]); klot(P, x, 11, r, 6, R.svamp); for (const [dx, dy] of [[-4, -2], [2, -4], [5, 0]]) { P.px(x + dx, 11 + dy, R.vit[0]); P.px(x + dx + 1, 11 + dy, R.vit[1]); } }
      glimHog(P, 20, 27, 3);
    } else if (k === 'kristallborr') {   // borren snett uppåt med skärvor
      P.rect(3, 20, 12, 6, R.tra[2]); P.rect(3, 20, 12, 1, R.tra[1]); P.rect(3, 25, 12, 1, R.tra[3]);
      for (let i = 0; i < 20; i++) { const x = 15 + i, y = 22 - Math.round(i * 0.75), w = Math.max(1, 4 - Math.floor(i / 5)); for (let j = -w; j <= w; j++) P.px(x, y + j, j < 0 ? R.kri[0] : j === 0 ? R.kri[1] : j < w ? R.kri[2] : R.kri[4]); }
      for (const [x, y] of [[30, 16], [36, 10], [26, 4]]) { P.px(x, y, R.kri[0]); P.px(x + 1, y, R.kri[2]); P.px(x, y + 1, R.kri[3]); }
    } else if (k === 'allt') {   // öppen kista med allt i
      storKista(P, 9, 8, true);
      glimHog(P, 20, 12, 4); stordBagge(P, 1, 13, R.glod.slice(1));
      for (let i = 0; i < 8; i++) P.px(30 + i, 10 - Math.round(i * 0.7), i < 4 ? R.kri[1] : R.kri[0]);
    } else if (k === 'skattkista') {   // stängd kista på en hög glimmer
      glimHog(P, 20, 27, 9); storKista(P, 9, 4, false); glimHog(P, 6, 27, 2); glimHog(P, 34, 27, 2);
    } else {   // glimmerpung
      klot(P, 20, 18, 10, 9, R.jord.slice(0, 4)); P.rect(16, 7, 8, 3, R.jord[2]); P.rect(15, 9, 10, 1, R.rod[1]);
      glimHog(P, 20, 8, 3); P.px(16, 14, R.jord[0]);
    }
  });
}
export function magnet() { return gor('magnet', 12, 12, (P) => { klot(P, 6, 6, 5, 5, R.kri.slice(1)); P.rect(4, 3, 4, 6, R.vit[0]); P.rect(5, 4, 2, 4, R.kri[3]); }); }
export function kisel() { return gor('kisel', 5, 5, (P) => klot(P, 2, 2, 2, 2, R.sten.slice(0, 4))); }
export function skarva(vinkel) {
  const v = Math.round(((vinkel % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 4)) % 8;
  return gor(`skarva${v}`, 9, 9, (P) => {
    const dx = Math.cos(v * Math.PI / 4), dy = Math.sin(v * Math.PI / 4);
    for (let i = -3; i <= 3; i++) P.px(Math.round(4 + dx * i), Math.round(4 + dy * i), i > 1 ? R.kri[0] : i > -1 ? R.kri[1] : R.kri[3]);
  });
}
export function malSkott(f = 0) { return gor(`malsk${f}`, 7, 6, (P) => { P.px(1, 1 + (f % 2), R.gul[0]); P.px(5, 1 + (f % 2), R.gul[0]); P.rect(2, 2, 3, 2, R.glod[1]); P.px(3, 2, R.gul[0]); }); }
export function stjarna(f = 0) { return gor(`stj${f}`, 7, 7, (P) => { P.rect(3, 1, 1, 5, R.gul[1]); P.rect(1, 3, 5, 1, R.gul[1]); P.px(3, 3, R.vit[0]); if (f % 2) { P.px(2, 2, R.gul[0]); P.px(4, 4, R.gul[0]); } }); }
export function vaktSkott() { return gor('vsk', 7, 7, (P) => { klot(P, 3, 3, 3, 3, R.kri.slice(1)); P.px(2, 2, R.vit[0]); }); }
export function glodSkott() { return gor('gsk', 7, 7, (P) => { klot(P, 3, 3, 3, 3, R.glod.slice(0, 4)); P.px(2, 2, R.gul[0]); }); }
export function rotTagg(f = 0) {
  return gor(`rottagg${f}`, 9, 9, (P) => { klot(P, 4, 4, 3, 3, R.tra.slice(1)); for (const [x, y] of [[4, 0], [8, 4], [4, 8], [0, 4]]) P.px(x, y, R.tra[3]); P.px(3, 3, R.tra[0]); });
}

// ================= ikoner (12×12) för val, butik och knappar =================
export function ikon(namn) {
  const I = ICON[namn];
  return gor(`ik_${namn}`, 14, 14, (P) => { if (I) I(P); else klot(P, 7, 7, 5, 5, R.sten); });
}
const ICON = {
  borr: (P) => { P.rect(2, 6, 5, 3, R.tra[2]); P.rect(2, 6, 5, 1, R.tra[1]); for (let i = 0; i < 6; i++) { P.px(7 + i, 7 - Math.floor(i / 3) + (i % 2), R.sten[i % 2 ? 2 : 0]); P.px(7 + i, 8 - (i > 3 ? 1 : 0), R.sten[3]); } },
  lampa: (P) => { P.rect(3, 5, 6, 5, R.gul[2]); klot(P, 6, 7, 3, 3, R.gul); P.px(5, 6, R.vit[0]); P.rect(2, 9, 8, 2, R.jord[4]); for (const [x, y] of [[11, 4], [12, 7], [11, 10]]) P.px(x, y, R.gul[0]); },
  sten: (P) => { P.linje(2, 11, 6, 4, R.tra[2]); P.linje(10, 11, 6, 4, R.tra[2]); P.linje(3, 4, 9, 4, R.jord[4]); klot(P, 9, 3, 2, 2, R.sten.slice(0, 4)); },
  rotter: (P) => { P.ellips(7, 7, 5, 5, R.tra[2]); P.ellips(7, 7, 3, 3, -1); for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const d = Math.hypot(x - 7, y - 7); if (d < 3.5 || d > 5.6) P.d[y * 14 + x] = -1; } for (const [x, y] of [[7, 1], [12, 7], [7, 12], [2, 7]]) P.px(x, y, R.tra[3]); },
  skalv: (P) => { P.rect(1, 9, 12, 3, R.jord[3]); P.rect(1, 9, 12, 1, R.jord[1]); P.linje(4, 9, 6, 12, R.jord[5]); P.linje(9, 9, 8, 12, R.jord[5]); for (const [x, y] of [[3, 5], [7, 3], [11, 5]]) { P.px(x, y, R.sten[1]); P.px(x, y + 1, R.sten[2]); } },
  sporer: (P) => { for (const [x, y, r] of [[5, 7, 3], [9, 5, 2], [9, 10, 2]]) klot(P, x, y, r, r, R.svamp); },
  malar: (P) => { klot(P, 4, 6, 3, 3, [R.vit[1], R.vit[2], R.lila[1]]); klot(P, 10, 6, 3, 3, [R.vit[1], R.vit[2], R.lila[1]]); P.rect(6, 4, 2, 6, R.gul[1]); },
  kristall: (P) => { for (const [x, h] of [[3, 7], [6, 11], [9, 8]]) { for (let y = 0; y < h; y++) { P.px(x, 12 - y, R.kri[1]); P.px(x + 1, 12 - y, R.kri[3]); } P.px(x, 12 - h, R.kri[0]); } },
  hjarta: (P) => { for (const [x, y] of [[4, 5], [9, 5]]) klot(P, x, y, 3, 3, R.rod); for (let y = 6; y < 12; y++) for (let x = 2 + (y - 6); x <= 11 - (y - 6); x++) P.px(x, y, y < 8 ? R.rod[1] : R.rod[2]); P.px(3, 4, R.rod[0]); },
  tassar: (P) => { klot(P, 7, 8, 4, 3, R.hud); for (const x of [3, 6, 9]) klot(P, x + 1, 4, 1, 1, R.hud); },
  magnet: (P) => { klot(P, 6, 7, 4, 3, R.pals); P.rect(10, 6, 3, 2, R.rosa[1]); for (const [x, y] of [[2, 2], [12, 2], [1, 11]]) P.px(x, y, R.gul[1]); },
  kraft: (P) => { klot(P, 7, 7, 5, 4, R.hud); P.rect(3, 6, 8, 1, R.hud[2]); P.px(5, 4, R.hud[0]); },
  takt: (P) => { klot(P, 7, 7, 5, 5, R.vit); P.linje(7, 7, 7, 3, R.ink || H('#3a2622')); P.linje(7, 7, 10, 7, H('#3a2622')); P.rect(6, 0, 3, 2, R.gul[2]); },
  pansar: (P) => { klot(P, 7, 7, 5, 6, R.tra.slice(1)); P.linje(7, 2, 7, 12, R.tra[3]); P.linje(3, 6, 11, 6, R.tra[3]); },
  lykta: (P) => { P.rect(6, 1, 2, 2, R.sten[3]); P.rect(4, 3, 6, 8, R.sten[3]); P.rect(5, 4, 4, 6, R.gul[1]); P.px(5, 4, R.gul[0]); P.rect(3, 11, 8, 2, R.sten[2]); },
  laka: (P) => { P.rect(3, 6, 7, 6, R.vit[1]); P.rect(3, 6, 7, 1, R.vit[0]); P.rect(10, 7, 2, 3, R.vit[2]); P.rect(4, 7, 5, 2, R.gras[2]); for (const x of [5, 7]) P.px(x, 4 - (x % 2), R.vit[2]); },
  tur: (P) => { for (const [x, y] of [[5, 5], [9, 5], [5, 9], [9, 9]]) klot(P, x, y, 2, 2, R.gras.slice(0, 4)); P.linje(7, 7, 10, 12, R.gras[3]); },
  // knappar och byn
  glimmer: (P) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (Math.abs(x) + Math.abs(y) <= 4) P.px(7 + x, 7 + y, Math.abs(x) + Math.abs(y) === 4 ? R.gul[3] : x + y < -1 ? R.gul[0] : x + y < 2 ? R.gul[1] : R.gul[2]); P.px(5, 5, R.vit[0]); },
  svit: (P) => { klot(P, 7, 9, 4, 4, R.glod.slice(1)); for (let y = 2; y < 8; y++) P.px(7 + (y % 2), y, R.glod[2]); klot(P, 7, 10, 2, 2, R.gul.slice(0, 3)); },
  gava: (P) => { P.rect(2, 6, 10, 7, R.rod[1]); P.rect(2, 6, 10, 1, R.rod[0]); P.rect(6, 4, 2, 9, R.gul[1]); P.rect(1, 4, 12, 3, R.rod[2]); P.rect(1, 4, 12, 1, R.rod[0]); P.rect(6, 4, 2, 3, R.gul[0]); P.px(4, 2, R.gul[1]); P.px(9, 2, R.gul[1]); P.px(5, 3, R.gul[2]); P.px(8, 3, R.gul[2]); },
  butik: (P) => { P.rect(2, 5, 10, 8, R.tra[1]); P.rect(2, 5, 10, 1, R.tra[0]); P.linje(4, 5, 5, 1, R.tra[3]); P.linje(10, 5, 9, 1, R.tra[3]); P.rect(5, 0, 4, 1, R.tra[3]); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) <= 2) P.px(7 + x, 9 + y, R.kri[1 + (x + y > 0 ? 1 : 0)]); },
  karta: (P) => { for (let i = 0; i < 4; i++) { P.ellips(7, 2 + i * 3, 5 - i, 1, i < 2 ? R.gul[1] : R.sten[2]); } P.px(7, 12, R.rod[1]); },
  vanner: (P) => { klot(P, 4, 8, 3, 3, R.pals); klot(P, 10, 8, 3, 3, R.jord.slice(1, 5)); P.px(5, 7, H('#2a1c1e')); P.px(11, 7, H('#2a1c1e')); P.rect(3, 11, 3, 1, R.rod[1]); P.rect(9, 11, 3, 1, R.kri[2]); },
  install: (P) => { klot(P, 7, 7, 5, 5, R.sten.slice(1)); for (const [x, y] of [[7, 0], [7, 13], [0, 7], [13, 7], [2, 2], [11, 2], [2, 11], [11, 11]]) P.rect(x - (x > 6 ? 1 : 0), y - (y > 6 ? 1 : 0), 2, 2, R.sten[2]); klot(P, 7, 7, 2, 2, R.natt.slice(1)); },
  paus: (P) => { P.rect(3, 2, 3, 10, R.vit[0]); P.rect(8, 2, 3, 10, R.vit[0]); P.rect(5, 2, 1, 10, R.vit[2]); P.rect(10, 2, 1, 10, R.vit[2]); },
  topp: (P) => { P.rect(5, 2, 4, 6, R.gul[1]); P.rect(5, 2, 4, 1, R.gul[0]); P.rect(2, 3, 3, 3, R.gul[2]); P.rect(9, 3, 3, 3, R.gul[2]); P.rect(6, 8, 2, 2, R.gul[2]); P.rect(4, 10, 6, 2, R.tra[2]); },
  dagens: (P) => { P.rect(2, 3, 10, 9, R.vit[0]); P.rect(2, 3, 10, 3, R.rod[1]); P.px(4, 1, R.sten[3]); P.px(9, 1, R.sten[3]); P.px(4, 2, R.sten[3]); P.px(9, 2, R.sten[3]); for (let y = 7; y < 11; y += 2) for (let x = 3; x < 11; x += 2) P.px(x, y, R.sten[2]); P.rect(7, 7, 3, 3, R.gul[1]); },
  las: (P) => { P.rect(4, 2, 6, 5, R.sten[2]); P.rect(5, 3, 4, 4, -1); for (let y = 3; y < 7; y++) for (let x = 5; x < 9; x++) P.d[y * 14 + x] = -1; P.rect(3, 6, 8, 6, R.gul[2]); P.rect(3, 6, 8, 1, R.gul[0]); P.px(7, 8, R.gul[3]); P.px(7, 9, R.gul[3]); },
  bock: (P) => { P.linje(2, 7, 5, 10, R.gras[2]); P.linje(5, 10, 11, 3, R.gras[2]); P.linje(2, 8, 5, 11, R.gras[3]); P.linje(5, 11, 11, 4, R.gras[3]); },
  ljud: (P) => { P.rect(2, 5, 3, 4, R.vit[0]); P.linje(5, 5, 8, 2, R.vit[0]); P.linje(5, 8, 8, 11, R.vit[0]); P.rect(6, 4, 2, 6, R.vit[0]); P.px(10, 5, R.vit[1]); P.px(11, 7, R.vit[1]); P.px(10, 9, R.vit[1]); },
  hem: (P) => { P.rect(3, 6, 8, 6, R.tra[1]); for (let i = 0; i < 6; i++) P.rect(1 + i, 6 - i, 12 - i * 2, 1, R.rod[1 + (i % 2)]); P.rect(6, 8, 2, 4, R.tra[3]); },
  fler: (P) => { for (const [x, y, c] of [[2, 2, R.rod], [8, 2, R.kri.slice(1)], [2, 8, R.gras], [8, 8, R.gul]]) { P.rect(x, y, 4, 4, c[1]); P.px(x, y, c[0]); } },
  dela: (P) => { klot(P, 3, 7, 2, 2, R.kri.slice(1)); klot(P, 10, 3, 2, 2, R.kri.slice(1)); klot(P, 10, 11, 2, 2, R.kri.slice(1)); P.linje(4, 6, 9, 3, R.vit[1]); P.linje(4, 8, 9, 11, R.vit[1]); },
  bagge: (P) => { klot(P, 7, 7, 5, 4, R.glod.slice(1)); klot(P, 12, 7, 1, 2, R.natt); P.linje(7, 3, 7, 11, R.glod[3]); },
};

// ================= byn: stugorna (i jordväggen) =================
export function stuga(typ, niva = 1) {
  return gor(`stuga${typ}${niva}`, 64, 52, (P) => (STUGA[typ] || STUGA.kok)(P, niva));
}
function rundDorr(P, cx, by, r, farg = R.tra) {
  for (let y = -r; y <= 0; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) P.px(cx + x, by + y - 1, x < -r / 2 ? farg[1] : x > r / 2 ? farg[3] : farg[2]);
  P.rect(cx - r, by - 1, r * 2 + 1, 2, farg[2]);
  for (let x = -r + 2; x <= r - 2; x += 3) P.linje(cx + x, by - Math.round(Math.sqrt(Math.max(0, r * r - x * x))), cx + x, by, farg[3]);
  P.px(cx + r - 2, by - r / 2, R.gul[1]);
}
function fonster(P, x, y, w = 7, h = 6, ljus = true) {
  P.rect(x - 1, y - 1, w + 2, h + 2, R.tra[3]);
  P.rect(x, y, w, h, ljus ? R.gul[1] : R.natt[1]); P.rect(x, y, w, 1, ljus ? R.gul[0] : R.natt[0]);
  P.rect(x + Math.floor(w / 2), y, 1, h, R.tra[3]); P.rect(x, y + Math.floor(h / 2), w, 1, R.tra[3]);
}
const STUGA = {
  // Mormors kök: ett runt jordhus med rund grön dörr, skorsten och blomlåda
  kok: (P) => {
    klot(P, 32, 34, 30, 18, R.jord.slice(0, 5));
    P.rect(4, 46, 56, 6, R.jord[3]);
    P.rect(46, 6, 7, 14, R.sten[2]); P.rect(46, 6, 7, 2, R.sten[1]); P.rect(45, 4, 9, 3, R.sten[3]);
    rundDorr(P, 30, 50, 10, R.gras.slice(0, 4));
    fonster(P, 46, 32, 9, 7); fonster(P, 8, 32, 9, 7);
    P.rect(7, 40, 11, 3, R.tra[2]); for (const x of [8, 11, 14, 17]) { P.px(x, 39, R.rod[1]); P.px(x - 1, 38, R.gras[2]); }
    P.rect(26, 22, 8, 4, R.tra[1]); P.rect(26, 22, 8, 1, R.tra[0]);
  },
  // Svampboden: en stor svamp som hus, med små svampar odlade framför
  bod: (P, n) => {
    P.rect(18, 30, 28, 20, R.vit[1]); P.rect(18, 30, 4, 20, R.vit[0]); P.rect(42, 30, 4, 20, R.vit[2]);
    rundDorr(P, 32, 50, 6, R.tra);
    fonster(P, 22, 34, 6, 5); fonster(P, 37, 34, 6, 5);
    klot(P, 32, 20, 30, 14, R.rod);
    for (const [x, y, r] of [[14, 16, 3], [28, 10, 3], [44, 14, 3], [52, 22, 2], [20, 24, 2], [38, 22, 2]]) klot(P, x, y, r, r - 1, R.vit);
    for (let i = 0; i < Math.min(5, n + 1); i++) { const x = 4 + i * 4 + (i > 2 ? 40 : 0); P.rect(x, 46, 1, 5, R.vit[2]); klot(P, x, 45, 2, 1, R.svamp); }
  },
  // Smedjan: sten, skorsten med glöd, städ framför
  smedja: (P, n) => {
    P.rect(8, 22, 48, 28, R.sten[2]);
    for (let y = 22; y < 50; y += 5) for (let x = 8 + ((y / 5) % 2) * 4; x < 56; x += 8) { P.rect(x, y, 7, 4, R.sten[1]); P.rect(x, y, 7, 1, R.sten[0]); }
    for (let i = 0; i < 9; i++) P.rect(4 + i * 0, 22 - i * 2, 56 - i * 0, 2, -1);
    for (let i = 0; i < 8; i++) P.rect(6 + i * 3, 21 - i * 2, 52 - i * 6, 2, R.tak?.[i % 2] ?? (i % 2 ? H('#a03a32') : H('#c8503e')));
    P.rect(44, 2, 7, 14, R.sten[3]); P.rect(44, 2, 7, 2, R.sten[2]); P.px(46, 1, R.glod[1]); P.px(48, 0, R.glod[2]);
    P.rect(26, 34, 12, 16, R.natt[2]); P.rect(28, 38, 8, 8, R.glod[2]); P.rect(29, 40, 6, 4, R.gul[1]); P.px(30, 41, R.gul[0]);
    fonster(P, 12, 30, 8, 6, n > 1); fonster(P, 44, 30, 8, 6, n > 2);
    P.rect(2, 44, 10, 3, R.sten[3]); P.rect(4, 47, 6, 3, R.sten[4]); P.rect(1, 43, 12, 1, R.sten[1]);
  },
  // Skalbaggsstallet: trälada med en skylt med en skalbagge
  stall: (P) => {
    P.rect(8, 24, 48, 26, R.tra[2]);
    for (let x = 8; x < 56; x += 4) { P.rect(x, 24, 1, 26, R.tra[3]); P.px(x + 1, 25, R.tra[1]); }
    for (let i = 0; i < 9; i++) P.rect(4 + i * 3, 23 - i * 2, 56 - i * 6, 2, i % 2 ? R.tra[3] : R.tra[4]);
    P.rect(24, 32, 16, 18, R.tra[4]); P.linje(24, 32, 39, 49, R.tra[1]); P.linje(39, 32, 24, 49, R.tra[1]);
    P.rect(22, 12, 20, 9, R.tra[1]); P.rect(22, 12, 20, 1, R.tra[0]);
    klot(P, 32, 16, 4, 3, R.glod.slice(1)); P.px(36, 16, R.natt[2]);
  },
  // Grävhålet: där dykningen börjar (svart hål med stege och lykta)
  hal: (P) => {
    P.ellips(32, 40, 26, 10, R.jord[4]); P.ellips(32, 40, 22, 8, R.natt[3]); P.ellips(32, 41, 18, 6, H('#120d16'));
    for (let y = 26; y < 46; y += 3) P.rect(26, y, 12, 1, R.tra[1]);
    P.rect(25, 22, 2, 24, R.tra[2]); P.rect(37, 22, 2, 24, R.tra[2]);
    P.rect(52, 18, 2, 22, R.tra[3]); P.rect(48, 14, 8, 6, R.sten[3]); P.rect(49, 15, 6, 4, R.gul[1]); P.px(50, 15, R.gul[0]);
  },
  // en tom tomt med skylt (inte byggd än)
  tomt: (P) => {
    P.ellips(32, 46, 26, 5, R.jord[2]);
    P.rect(30, 26, 3, 22, R.tra[3]); P.rect(18, 20, 27, 12, R.tra[1]); P.rect(18, 20, 27, 1, R.tra[0]); P.rect(18, 31, 27, 1, R.tra[3]);
    for (const [x, y] of [[10, 44], [50, 45], [42, 42]]) { P.rect(x, y, 6, 3, R.sten[2]); P.px(x, y, R.sten[1]); }
    P.linje(22, 25, 40, 25, R.tra[3]); P.linje(22, 28, 34, 28, R.tra[3]);
  },
};
STUGA.tomt.tomt = true;

// ================= appikonen (32×32 bildpunkter, ×32 = 1024) och startbilden =================
// Pim med pannlampan tänd i en mörk gång, en kristall och en svamp i skenet. Samma bildpunktsstorlek på allt.
export function ikonBild() {
  return gor('appikon', 32, 32, (P) => {
    P.rect(0, 0, 32, 32, R.natt[3]);
    // lampskenet: platta ringar runt lampan (ingen gradient)
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 17, y - 15);
      if (d < 15) P.px(x, y, d < 9 ? R.glod[0] : d < 12.5 ? R.jord[1] : R.jord[3]);
      else if (d < 16.5 && A().bayer(x, y) < (16.5 - d) / 1.5) P.px(x, y, R.jord[5]);
    }
    // golvet under Pim
    P.rect(3, 25, 26, 1, R.jord[2]); P.rect(5, 26, 22, 1, R.jord[3]);
    // kristallen till höger
    for (const [x, h] of [[25, 8], [27, 5]]) { for (let i = 0; i < h; i++) { P.px(x, 25 - i, R.kri[2]); P.px(x + 1, 25 - i, R.kri[4]); } P.px(x, 25 - h, R.kri[0]); }
    // svampen till vänster
    P.rect(4, 21, 1, 4, R.vit[2]); klot(P, 4, 20, 2, 1, R.svamp); P.px(3, 19, R.svamp[0]);
    // markskugga och Pim
    P.ellips(15, 25, 8, 1, R.jord[3]);
    const b = pim(1); const t = b.getContext('2d').getImageData(0, 0, b.width, b.height).data;
    for (let y = 0; y < b.height; y++) for (let x = 0; x < b.width; x++) {
      const i = (y * b.width + x) * 4; if (t[i + 3] < 128) continue;
      P.px(6 + x, 8 + y, (t[i] << 16) | (t[i + 1] << 8) | t[i + 2]);
    }
    // gnistor av glimmer i skenet
    for (const [x, y] of [[27, 7], [22, 3], [9, 4]]) { P.px(x, y, R.gul[0]); P.px(x - 1, y, R.gul[2]); P.px(x + 1, y, R.gul[2]); P.px(x, y - 1, R.gul[2]); P.px(x, y + 1, R.gul[2]); }
  }, false);
}
export const RAMP = R;
