// Burrowbright – grafiken till utbyggnaden 23 dec: fossilen, Molly, sidogångarnas saker, Pims staty och de nya ikonerna.
// Ritat i kod av Opus 5.6 med form.js, i samma palett, ljus och pixelstorlek som ritning.js. Inga bildfiler.
import { gor, R, H, MORK, ell, lem, kedja, poly, spets } from './form.js';
const A = () => window.ARK;
const TAU = Math.PI * 2;
const BEN = [H('#fff4d8'), H('#ecd8ac'), H('#ccb080'), H('#9c7e54')];           // gammalt ben, varmare än vitt
const HALL = [H('#c8b8a0'), H('#ac9a84'), H('#8c7a68'), H('#6a5a4e')];          // stenhällen som avtrycken ligger i
const KOPP = [H('#a8e0c0'), H('#74b898'), H('#4c8c74'), H('#346454')];          // ärgad koppar

// ================= fossilen, 30×24 =================
function hall(P) {   // en flisa av sten med ojämn kant
  const kant = [[5, 3], [12, 1.4], [21, 2], [27, 5], [28.6, 12], [26, 19], [19, 22], [9, 21.6], [3, 18], [1.6, 10]];
  poly(P, kant, (x, y) => (x + y * 1.5 < 17 ? HALL[0] : x + y * 1.2 > 40 ? HALL[2] : HALL[1]));
  for (const [x, y, w] of [[6, 5, 4], [19, 4, 3], [4, 15, 3], [21, 18, 4]]) P.rect(x, y, w, 1, HALL[2]);
  for (let x = 4; x < 27; x++) { let y = 23; while (y > 0 && P.get(x, y) < 0) y--; P.px(x, y, HALL[3]); }
}
const RITA = {
  ammonit: (P) => {
    ell(P, 15, 12, 10.4, 10, BEN.map((c, i) => [H('#f0cc88'), H('#d8a860'), H('#b08040'), H('#7c5630')][i]));
    let f = null;
    for (let i = 0; i <= 64; i++) { const v = i * 0.24 + 0.2, r = 9.6 - i * 0.138, x = 15 + Math.cos(v) * r, y = 12 + Math.sin(v) * r * 0.96; if (f) lem(P, f[0], f[1], x, y, 0.55, 0.55, H('#74502c')); f = [x, y]; }
    for (let i = 0; i < 17; i++) { const v = i / 17 * TAU, r0 = 7.2, r1 = 9.4; P.linje(Math.round(15 + Math.cos(v) * r0 - 0.5), Math.round(12 + Math.sin(v) * r0 - 0.5), Math.round(15 + Math.cos(v) * r1 - 0.5), Math.round(12 + Math.sin(v) * r1 - 0.5), Math.sin(v) + Math.cos(v) < -0.3 ? H('#fff0c0') : H('#a87840')); }
    lem(P, 24, 13, 25.4, 19.4, 2.6, 3, [H('#f0cc88'), H('#d8a860'), H('#b08040')]); P.rect(23, 20, 5, 1, H('#74502c'));
    P.px(9, 5, H('#fff8ec')); P.px(10, 5, H('#fff8ec'));
  },
  trilobit: (P) => {
    const c = [H('#c89868'), H('#a07048'), H('#784c34'), H('#543428')];
    for (const s of [-1, 1]) { kedja(P, [[15 + s * 4, 4], [15 + s * 9.4, 7], [15 + s * 10.4, 12]], 1.6, 0.8, c); lem(P, 15 + s * 2, 2.6, 15 + s * 6, 0.8, 0.5, 0.5, c[2]); }
    ell(P, 15, 6, 8.6, 5, c); ell(P, 15, 14, 7.6, 9, c, { om: (x, y) => y > 8 });
    for (let y = 10; y < 22; y += 2) for (let x = 7; x < 24; x++) if (P.get(x, y) >= 0) { P.px(x, y, c[3]); if (P.get(x, y + 1) >= 0 && x < 13) P.px(x, y + 1, c[0]); }
    ell(P, 15, 5.4, 3, 4, [c[0], c[0], c[1], c[2]]); for (let y = 9; y < 22; y++) { P.px(12, y, c[3]); P.px(18, y, c[3]); if (y % 2) { P.px(14, y, H('#e8c090')); P.px(15, y, c[0]); } }
    for (const x of [9, 20]) { P.rect(x, 5, 2, 2, MORK); P.px(x, 5, R.vit[0]); }
  },
  fjader: (P) => {
    hall(P);
    const f = [H('#8cc4dc'), H('#5c94b4'), H('#386488')];
    const blad = [[7, 18.6], [7, 12.4], [11, 7.4], [17, 4.4], [24.4, 3.6], [23.4, 9], [19.4, 14], [13, 17.6]];
    poly(P, blad, (x, y) => { const d = (x - 7) * 0.62 + (y - 18.6) * 0.78, q = Math.round(x * 0.5 - y * 0.2 + Math.abs(d) * 0.9); return d < 0 ? (q % 3 === 0 ? f[1] : f[0]) : q % 3 === 0 ? f[2] : f[1]; });
    P.linje(4, 21, 22, 5, BEN[0]); P.linje(4, 22, 9, 17, BEN[1]); for (const [x, y] of [[9, 9], [15, 5], [19, 15]]) P.px(x, y, HALL[1]);
  },
  mygga: (P) => {
    const b = [H('#ffe89c'), H('#ffc850'), H('#f09828'), H('#b86018')];
    ell(P, 15, 13, 10.6, 9.6, b); ell(P, 17, 7, 6, 5.4, b.slice(0, 3)); ell(P, 14, 12, 7.6, 6.6, [b[0], b[0], b[1], b[1]]);
    // insekten inuti
    for (const s of [-1, 1]) { ell(P, 15 + s * 3.2, 10, 2.9, 1.7, [H('#fff4c8'), H('#f0c878')]); for (let i = 0; i < 3; i++) kedja(P, [[15 + s, 12 + i * 1.4], [15 + s * 3.6, 12 + i * 2], [15 + s * 5, 14 + i * 2]], 0.4, 0.4, H('#6c3410')); }
    ell(P, 15, 13.6, 1.5, 3.8, [H('#8c4818'), H('#6c3410'), H('#4c2410')]); ell(P, 15, 9, 1.7, 1.5, H('#5c2c10')); P.px(14, 8, R.vit[0]); P.px(16, 8, R.vit[0]);
    P.rect(8, 7, 2, 1, R.vit[0]); P.rect(7, 8, 1, 3, R.vit[0]); P.px(21, 18, b[0]);
  },
  tand: (P) => {
    const e = [H('#fffaf0'), H('#e4dccc'), H('#b8b0a4'), H('#847c78')];
    poly(P, [[4, 7], [26, 7], [23.4, 12], [17, 22.6], [13.6, 22.6], [7, 12.4]], (x, y) => (x < 11 ? e[0] : x < 17 ? e[1] : e[2]));
    for (let i = 0; i < 6; i++) { const t = i / 6; P.px(6 + t * 7.6, 11 + t * 11, HALL[3]); P.px(24 - t * 7, 11 + t * 11, e[3]); }
    poly(P, [[2.6, 2], [8, 1], [15, 4], [22, 1], [27.6, 2], [27, 8], [15, 10], [3, 8]], (x, y) => (y < 4 ? HALL[0] : x < 15 ? HALL[1] : HALL[2]));
    for (const x of [7, 11, 19, 23]) P.rect(x, 4, 1, 3, HALL[3]);
    P.rect(11, 11, 1, 7, R.vit[0]);
  },
  ormbunke: (P) => {
    hall(P);
    const g = [H('#7c9c5c'), H('#5c7c48'), H('#405c38')];
    kedja(P, [[8, 20], [12, 14], [17, 8], [22, 4]], 0.7, 0.5, g[2]);
    for (let i = 0; i < 8; i++) { const t = i / 8, x = 8.6 + t * 12.6, y = 19 - t * 14.4, l = 6.4 * (1 - t * 0.7); lem(P, x, y, x + l, y + l * 0.24, 1.1, 0.5, g); lem(P, x, y, x - l * 0.36, y - l * 0.9, 1.1, 0.5, [g[0], g[0], g[1]]); }
    ell(P, 22.4, 4.4, 1.3, 1.2, g[0]);
  },
  agg: (P) => {
    for (const [x, y, r] of [[6, 19, 3], [24, 19, 3.2], [11, 20.6, 3], [19, 20.6, 3]]) ell(P, x, y, r, r * 0.7, R.halm);
    for (let i = 0; i < 9; i++) P.linje(3 + i * 3, 20 - (i % 3), 6 + i * 3, 22 - (i % 2) * 3, R.halm[i % 2 ? 0 : 3]);
    const e = [H('#f4f0d8'), H('#c8d8b0'), H('#98b088'), H('#688060')];
    ell(P, 15, 11.4, 7.4, 9.6, e);
    for (const [x, y, r] of [[11, 8, 1.4], [17, 5, 1.1], [18.6, 11, 1.7], [12, 14, 1.3], [16, 16.4, 1.1]]) ell(P, x, y, r, r, H('#6c8c78'));
    kedja(P, [[13, 3], [14.6, 6], [13.4, 8], [15.4, 10]], 0.4, 0.4, MORK);
    P.rect(10, 5, 1, 3, R.vit[0]); P.px(11, 4, R.vit[0]);
    for (let i = 0; i < 6; i++) P.linje(5 + i * 4, 19, 7 + i * 4, 21, R.halm[i % 2 ? 1 : 2]);
  },
  fisk: (P) => {
    hall(P);
    P.linje(9, 12, 22, 12, BEN[1]); P.linje(9, 13, 22, 13, BEN[3]);
    for (let i = 0; i < 6; i++) { const x = 11 + i * 2, l = [3, 4, 4, 3, 2, 1][i]; P.linje(x, 11, x + 1, 11 - l, BEN[0]); P.linje(x, 14, x + 1, 14 + l, BEN[2]); }
    ell(P, 7.4, 12.4, 3.4, 4, BEN); P.rect(6, 11, 2, 2, MORK); P.px(4, 14, HALL[3]); P.px(5, 14, HALL[3]);
    poly(P, [[21.4, 12], [26, 7], [25, 12.4], [26, 18], [21.4, 13.6]], (x, y) => (y < 12 ? BEN[0] : BEN[2]));
    for (const y of [9, 15]) P.px(24, y, HALL[2]);
  },
  bete: (P) => {
    const e = [H('#fffaf0'), H('#f0dcb4'), H('#d0b080'), H('#987448')];
    kedja(P, [[5, 17], [10, 20], [17, 20.2], [23, 16.4], [26, 10], [25.4, 4]], 3.3, 0.7, e);
    ell(P, 5, 16.4, 2.6, 3.4, [H('#c89c64'), H('#a07444'), H('#74502c')]); ell(P, 4.6, 16, 1.2, 1.8, H('#5a3d2b'));
    for (const [x, y] of [[10, 20], [15, 20], [20, 18]]) P.linje(x, y - 2, x + 1, y + 2, e[2]);
    P.linje(9, 18, 15, 19, R.vit[0]);
    for (const [x, y] of [[13, 22], [22, 19]]) P.px(x, y, e[3]);
  },
  drake: (P) => {
    // ett litet drakkranium med två horn som växer ur bakhuvudet
    kedja(P, [[19, 8], [23.6, 6.4], [26.6, 2.4]], 2.4, 0.7, [H('#c8a878'), H('#a07c50'), H('#745634')]); kedja(P, [[14.6, 6], [17.6, 3.6], [18.6, 0.8]], 1.7, 0.6, [H('#c8a878'), H('#a07c50'), H('#745634')]);
    ell(P, 16, 9.4, 6.6, 5.6, BEN); lem(P, 13, 11, 4, 12.6, 4, 2.5, BEN);
    ell(P, 15, 8.8, 2.4, 2.5, MORK); P.px(15, 8, R.glod[2]); P.px(14, 9, R.glod[1]); P.rect(3, 11, 1, 2, MORK); P.px(5, 11, MORK);
    lem(P, 18, 16.4, 6, 18.6, 1.7, 1.3, BEN.slice(1)); for (let i = 0; i < 5; i++) { const x = 4 + i * 2.6; P.linje(Math.round(x), 15, Math.round(x), 16, R.vit[0]); P.px(Math.round(x + 1), 17, R.vit[1]); }
    P.linje(12, 5, 14, 5, R.vit[0]);
  },
};
export const FOSSIL_MATT = [30, 24];
// har av av bitar: de bitar som saknas är ett mörkt avtryck, och de hittade har en smal spricka mellan sig
export function fossil(k, har = 1, av = 1) {
  har = Math.min(har, av);
  return gor(`fos_${k}_${har}_${av}`, 30, 24, (P) => {
    RITA[k](P);
    if (har >= av) return;
    const s = Array.from({ length: av }, (_, i) => { const v = i / av * TAU - 1.9; return [15 + Math.cos(v) * 8, 12 + Math.sin(v) * 6]; });
    const del = (x, y) => { let b = 0, bd = 1e9; s.forEach(([a, c], i) => { const d = Math.hypot(x - a, y - c) + (A().hash(x >> 1, y >> 1, 9) - 0.5) * 1.6; if (d < bd) { bd = d; b = i; } }); return b; };
    const D = Array.from({ length: 24 }, (_, y) => Array.from({ length: 30 }, (__, x) => del(x, y)));
    for (let y = 0; y < 24; y++) for (let x = 0; x < 30; x++) { if (P.get(x, y) < 0) continue; const q = D[y][x]; if (q >= har) P.px(x, y, (x + y) % 6 === 0 ? H('#8a6c50') : H('#76583f')); else if ((D[y][x + 1] ?? q) !== q || (D[y + 1]?.[x] ?? q) !== q) P.px(x, y, H('#5a3d2b')); }
  });
}
// en lös bit (flyger upp ur marken när man hittar den), 12×11
export function fossilbit(f = 0) { return gor(`fosbit${f % 2}`, 12, 11, (P) => { poly(P, [[1.4, 4], [5, 1.4], [10, 2.4], [10.6, 7], [6, 9.8], [2, 8]], (x, y) => (x + y < 7 ? HALL[0] : x + y > 13 ? HALL[2] : HALL[1])); let q = null; for (let i = 0; i < 14; i++) { const v = i * 0.6, r = 3 - i * 0.2, x = 6 + Math.cos(v) * r, y = 5.6 + Math.sin(v) * r; if (q) P.linje(Math.round(q[0]), Math.round(q[1]), Math.round(x), Math.round(y), BEN[0]); q = [x, y]; } if (f % 2) { P.px(9, 1, R.gul[0]); P.px(2, 2, R.gul[0]); } }); }

// ================= MOLLY, den vandrande handlaren, 40×32 (vänd åt vänster) =================
export function molly(f = 0) {
  return gor(`molly${f % 2}`, 40, 32, (P) => {
    const u = f % 2 ? 1 : 0, p = [H('#c0a088'), H('#987860'), H('#745846'), H('#50392f')];
    // ryggsäcken: hoprullad matta, säck, gryta och en lykta
    lem(P, 21, 6 + u, 35, 6 + u, 2.6, 2.6, R.gras); ell(P, 35.6, 6 + u, 2, 2.6, [R.gras[0], R.gras[1], R.gras[3]]); P.rect(24, 4 + u, 1, 5, R.tra[1]); P.rect(32, 4 + u, 1, 5, R.tra[1]);
    ell(P, 28, 17 + u, 8.4, 9.2, [H('#e8a868'), H('#c8804a'), H('#a05c38'), H('#74402c')]);
    P.rect(22, 11 + u, 13, 1, R.tra[4]); ell(P, 28, 19 + u, 5, 4.2, [H('#c8804a'), H('#a05c38'), H('#74402c')]); P.rect(24, 16 + u, 9, 2, R.tra[3]); P.rect(28, 17 + u, 2, 2, R.gul[1]);
    ell(P, 35, 21 + u, 2.8, 2.6, R.sten.slice(1)); P.rect(32, 19 + u, 6, 1, R.sten[0]);
    // fötterna och kroppen
    ell(P, 14, 29, 3, 1.8, R.hud); ell(P, 21, 29.4, 3, 1.7, R.hud.slice(1));
    ell(P, 17, 22 + u, 7.4, 7.4, p); ell(P, 14.6, 24.4 + u, 4.4, 4.2, R.buk, { om: (x) => x < 17 });
    // förklädet
    poly(P, [[11, 21 + u], [19, 21 + u], [20, 28], [11, 28]], (x, y) => (x < 13 ? R.kri[1] : x > 17 ? R.kri[3] : R.kri[2])); P.rect(13, 24 + u, 4, 1, R.kri[4]);
    // huvudet och den långa nosen
    ell(P, 14, 13 + u, 6.6, 6, p); lem(P, 11, 14 + u, 5, 15.4 + u, 3.4, 1.5, p); lem(P, 10.4, 17 + u, 6, 17 + u, 0.8, 0.7, R.buk[0]);
    ell(P, 3.6, 15 + u, 1.8, 1.7, R.rosa); P.px(3, 14 + u, R.hud[0]);
    P.rect(11, 11 + u, 2, 3, MORK); P.px(11, 11 + u, R.vit[0]); P.px(12, 15 + u, R.rosa[2]); P.px(13, 15 + u, R.rosa[2]);
    // glasögonen på nosen och den gröna hatten med en svampnål
    P.ram(10, 10 + u, 4, 5, R.gul[2]);
    ell(P, 15, 8.4 + u, 8.6, 2.1, R.gras.slice(1)); ell(P, 16, 5.4 + u, 5.2, 4, R.gras.slice(1), { om: (x, y) => y < 8 + u }); P.rect(11, 7 + u, 10, 1, R.rod[1]); ell(P, 18, 6 + u, 1.7, 1.5, R.rod); P.px(17, 5 + u, R.vit[0]);
    // armen med remmen
    lem(P, 19, 18 + u, 23, 13 + u, 0.8, 0.8, R.tra[3]); kedja(P, [[18, 19 + u], [15, 22 + u], [10, 21.4 + u]], 1.9, 1.7, p); ell(P, 8.6, 21 + u, 2, 1.8, R.hud);
  });
}

// ================= sidogångarnas saker =================
// lysstenen: en varm kristall på en liten sten, 16×19
export function lyssten(f = 0) {
  return gor(`lyssten${f % 2}`, 18, 20, (P) => {
    const g = [H('#fffbe0'), H('#ffe890'), H('#f6c84c'), H('#e09830'), H('#a86420')];
    ell(P, 9, 17, 6.6, 2.6, R.sten.slice(1)); ell(P, 4.6, 16.4, 2, 1.6, R.sten);
    spets(P, 5, 17, 4, 8, -2, g); spets(P, 13, 17, 4, 9, 2, g); spets(P, 9, 17, 6, 15, 0, g);
    if (f % 2) { P.px(2, 5, g[0]); P.px(15, 3, g[0]); P.px(9, 1, g[0]); } else { P.px(3, 7, g[1]); P.px(14, 5, g[1]); }
  });
}
// kranen: ett ärgat rör ur marken med rött hjul. p = 0–1 hur mycket som är stängt, 22×24
export function kran(p = 0, f = 0) {
  const s = Math.min(4, Math.floor(p * 4)), stangd = p >= 1;
  return gor(`kran${s}${stangd ? 's' : f % 2}`, 24, 26, (P) => {
    if (!stangd) { ell(P, 5, 22.4, 5, 2.4, [R.kri[0], R.kri[1], R.kri[2]]); const b = 2.4 - s * 0.5; lem(P, 5, 14, 5, 22, b * 0.7, b, [R.vit[0], R.kri[0], R.kri[1], R.kri[2]]); P.px(3 + (f % 2) * 3, 19, R.vit[0]); P.px(2, 21 - (f % 2), R.vit[0]); P.px(8, 21 + (f % 2), R.kri[0]); }
    ell(P, 15, 24, 6, 2, R.sten.slice(1));
    P.rect(12, 9, 6, 15, KOPP[1]); P.rect(12, 9, 2, 15, KOPP[0]); P.rect(16, 9, 2, 15, KOPP[2]);
    P.rect(5, 9, 9, 5, KOPP[1]); P.rect(5, 9, 9, 1, KOPP[0]); P.rect(5, 13, 9, 1, KOPP[3]); P.rect(3, 9, 3, 6, KOPP[1]); P.rect(3, 9, 1, 6, KOPP[0]); P.rect(3, 14, 3, 1, KOPP[3]);
    P.rect(11, 18, 8, 3, KOPP[2]); P.rect(11, 18, 8, 1, KOPP[0]); P.rect(14, 5, 2, 4, R.sten[2]);
    // hjulet
    const h = stangd ? R.gras : R.rod;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 13; x++) { const d = Math.hypot((x - 6) / 6, (y - 4) / 4); if (d <= 1.05 && d > 0.6) P.px(9 + x, 0 + y, y < 3 ? h[0] : y > 5 ? h[3] : h[1]); }
    const v = s * 0.4; for (let i = 0; i < 3; i++) { const a = v + i * Math.PI / 3; P.linje(Math.round(15 - Math.cos(a) * 5), Math.round(4 - Math.sin(a) * 3), Math.round(15 + Math.cos(a) * 5), Math.round(4 + Math.sin(a) * 3), h[2]); }
    P.rect(14, 3, 3, 3, R.gul[1]); P.px(14, 3, R.gul[0]);
  });
}
// tordyvelns kula, 14×14
export function kula(f = 0) { return gor(`kula${f % 4}`, 14, 14, (P) => { ell(P, 7, 7, 5.8, 5.8, R.jord.slice(0, 5)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + (f % 4) * 0.5; const x = 7 + Math.cos(a) * 3.2, y = 7 + Math.sin(a) * 3.2; P.px(x, y, R.jord[4]); P.px(x + 1, y, R.jord[1]); } P.linje(4, 3, 6, 2, R.jord[0]); P.px(9, 10, R.gras[2]); }); }
// puffbomben i luften, 13×14
export function bombSkott(f = 0) { return gor(`bombsk${f % 2}`, 14, 15, (P) => { lem(P, 7, 9, 7, 12.4, 1.8, 2, R.vit); ell(P, 7, 6.4, 5.4, 4.8, R.rod, { om: (x, y) => y < 10 }); for (const [x, y] of [[4, 5], [8, 4], [10, 7]]) P.rect(x, y, 2, 1, R.vit[0]); P.linje(8, 2, 10, 0, R.tra[1]); P.px(10, 0, f % 2 ? R.gul[0] : R.glod[1]); P.px(11, f % 2 ? 0 : 1, R.gul[1]); }); }

// ================= Pims staty på ängen: sockeln (Pim själv läggs på i ritning.js) =================
export function sockel() {
  return gor('sockel', 36, 18, (P) => {
    P.rect(2, 13, 32, 4, R.sten[2]); P.rect(2, 13, 32, 1, R.sten[0]); P.rect(2, 16, 32, 1, R.sten[3]);
    P.rect(5, 4, 26, 9, R.sten[1]); P.rect(5, 4, 3, 9, R.sten[0]); P.rect(28, 4, 3, 9, R.sten[2]); P.rect(5, 12, 26, 1, R.sten[3]);
    P.rect(3, 1, 30, 3, R.sten[1]); P.rect(3, 1, 30, 1, R.sten[0]); P.rect(3, 3, 30, 1, R.sten[3]);
    P.rect(12, 6, 12, 4, R.gul[2]); P.rect(12, 6, 12, 1, R.gul[0]); P.rect(12, 9, 12, 1, R.gul[3]); P.rect(14, 8, 8, 1, R.gul[3]);
  });
}

// ================= ikonerna (14×14) =================
const droppe = (P, x, y, r, c) => { ell(P, x, y, r, r, c); poly(P, [[x - r * 0.8, y - r * 0.3], [x, y - r * 2.2], [x + r * 0.8, y - r * 0.3]], c[1]); };
export const NYIKON = {
  rop: (P) => { ell(P, 3.6, 8, 3.4, 3.6, R.pals); lem(P, 4, 8.4, 6.4, 8.6, 1.8, 1.1, R.pals); P.rect(3, 6, 1, 2, MORK); ell(P, 6.6, 10, 1.1, 1, R.rosa[2]); for (const [r, c] of [[4, R.kri[1]], [6.4, R.kri[2]]]) for (let i = -5; i <= 5; i++) P.px(6.4 + Math.cos(i * 0.17) * r, 8.4 + Math.sin(i * 0.17) * r, c); },
  bomb: (P) => { lem(P, 6, 9, 6, 12, 1.7, 1.9, R.vit); ell(P, 6, 6.6, 5.2, 4.6, R.rod, { om: (x, y) => y < 10 }); P.rect(3, 5, 2, 1, R.vit[0]); P.rect(7, 4, 2, 2, R.vit[0]); P.px(9, 7, R.vit[0]); P.linje(8, 2, 11, 1, R.tra[1]); ell(P, 12, 1.6, 1.4, 1.4, [R.gul[0], R.gul[1], R.glod[2]]); },
  langa: (P) => { kedja(P, [[1.6, 11], [5, 9.4], [8.4, 5.6]], 1.6, 1.3, R.pals); ell(P, 9.6, 4.2, 2.3, 2.1, R.hud); for (const [x, y] of [[9, 1], [12, 2], [12, 5]]) P.px(x, y, R.vit[0]); P.linje(6, 12, 12, 9, R.gul[1]); P.linje(12, 9, 10, 9, R.gul[1]); P.linje(12, 9, 11, 11, R.gul[1]); },
  blick: (P) => { ell(P, 7, 7, 6, 4, R.vit); ell(P, 7.4, 7, 2.9, 2.9, R.gras.slice(0, 4)); P.rect(7, 6, 2, 3, MORK); P.px(6, 5, R.vit[0]); for (let i = 0; i < 5; i++) P.linje(2 + i * 2.4, 3 - (i % 4 ? 1 : 0), 2 + i * 2.2, 4 - (i % 4 ? 1 : 0), R.pals[3]); },
  lampa_mane: (P) => { P.rect(1, 9, 9, 2, R.jord[3]); P.rect(1, 9, 9, 1, R.jord[1]); ell(P, 5.8, 6, 4.2, 4.2, [H('#ffffff'), R.kri[0], R.kri[1], R.kri[2]]); ell(P, 7.6, 5, 2.8, 3, R.kri[3]); P.px(11, 2, R.kri[0]); P.px(12, 6, R.kri[1]); P.px(10, 11, R.gul[1]); P.px(12, 10, R.gul[0]); },
  g_mork: (P) => { ell(P, 7, 8, 6.4, 6.4, R.sten.slice(1), { om: (x, y) => y < 13 }); ell(P, 7, 9, 4.6, 5.4, R.natt[3], { om: (x, y) => y < 13 }); spets(P, 7, 12, 3, 7, 0, [H('#fffbe0'), H('#ffe890'), H('#f6c84c'), H('#e09830'), H('#a86420')]); },
  g_vatten: (P) => { droppe(P, 7, 6, 3.2, R.kri.slice(0, 4)); P.px(6, 5, R.vit[0]); for (let x = 0; x < 14; x++) { const y = 10 + Math.round(Math.sin(x * 0.95)); P.px(x, y, R.kri[0]); P.px(x, y + 1, R.kri[2]); P.px(x, y + 2, R.kri[3]); } },
  g_kist: (P) => { P.rect(1, 7, 11, 6, R.tra[2]); P.rect(1, 12, 11, 1, R.tra[4]); P.rect(1, 3, 11, 4, R.tra[1]); P.rect(2, 2, 9, 1, R.tra[0]); P.rect(1, 6, 11, 1, R.tra[4]); for (const x of [2, 9]) { P.rect(x, 2, 2, 11, R.gul[2]); P.rect(x, 2, 1, 11, R.gul[1]); } P.rect(5, 6, 3, 3, R.gul[1]); P.px(6, 7, MORK); ell(P, 11, 3, 2.8, 2.8, R.vit); P.linje(11, 3, 11, 1, R.rod[2]); P.linje(11, 3, 12, 3, R.rod[2]); },
  g_svarm: (P) => { for (const [x, y] of [[4.4, 3.8], [9.8, 6.8], [4.2, 10.4]]) { ell(P, x, y, 3.2, 2.5, R.lila); P.rect(Math.round(x), Math.round(y), 2, 1, R.gul[1]); P.px(Math.round(x + 2), Math.round(y), R.gul[0]); for (const q of [-2, 0, 2]) P.px(Math.round(x + q), Math.round(y + 2.4), R.lila[3]); } },
  g_bland: (P) => { for (let i = 0; i < 9; i++) { const a = i / 9 * 2.7; P.rect(Math.round(6.4 + Math.cos(a - 2.9) * 5), Math.round(6.4 + Math.sin(a - 2.9) * 5), 2, 2, R.kri[i < 4 ? 1 : 2]); P.rect(Math.round(6.4 + Math.cos(a + 0.24) * 5), Math.round(6.4 + Math.sin(a + 0.24) * 5), 2, 2, R.glod[i < 4 ? 1 : 3]); } poly(P, [[9.4, 1], [13.6, 5], [9, 6]], R.kri[1]); poly(P, [[4.6, 13], [0.4, 9], [5, 8]], R.glod[2]); },
  gangar: (P) => { ell(P, 7, 7.6, 6.6, 6.4, R.sten, { om: (x, y) => y < 13 }); ell(P, 7, 8.6, 4.7, 5.4, R.natt[3], { om: (x, y) => y < 13 }); for (const x of [2, 11]) P.rect(x, 6, 1, 7, R.tra[1]); P.rect(2, 5, 10, 2, R.tra[1]); P.rect(2, 6, 10, 1, R.tra[3]); ell(P, 7, 9.4, 1.7, 1.7, R.gul); P.rect(6, 1, 2, 3, R.gras[1]); },
  macka: (P) => { ell(P, 7, 5, 6, 3.6, R.halm, { om: (x, y) => y < 7 }); P.rect(1, 7, 12, 1, R.gras[1]); P.rect(2, 8, 10, 1, R.rod[1]); P.px(3, 7, R.gras[0]); P.rect(1, 9, 12, 3, R.halm[1]); P.rect(1, 11, 12, 1, R.halm[3]); for (const [x, y] of [[4, 3], [7, 2], [10, 4]]) P.px(x, y, R.vit[0]); },
  paj: (P) => { poly(P, [[1, 6], [13, 6], [11, 12], [3, 12]], (x) => (x % 3 === 0 ? R.halm[3] : x < 7 ? R.halm[1] : R.halm[2])); ell(P, 7, 5.4, 6, 2.8, R.lila); for (const [x, y] of [[4, 5], [7, 4], [10, 5], [6, 6]]) P.px(x, y, R.lila[0]); P.linje(2, 5, 12, 6, R.halm[0]); P.linje(5, 3, 9, 7, R.halm[0]); },
  te: (P) => { ell(P, 6, 9, 4.8, 4, R.vit, { om: (x, y) => y > 5 }); ell(P, 6, 6.4, 4.4, 1.3, R.halm[1]); P.ram(10, 7, 3, 4, R.vit[2]); for (const [x, y] of [[4, 9], [6, 9], [5, 10], [5, 8]]) P.px(x, y, R.gras[2]); P.px(4, 3, R.vit[1]); P.px(5, 2, R.vit[1]); P.px(7, 3, R.vit[1]); P.px(8, 1, R.vit[1]); },
  soppa: (P) => { ell(P, 7, 8, 6, 5, R.tra, { om: (x, y) => y > 5 }); ell(P, 7, 6.4, 5.6, 1.8, R.glod.slice(1, 4)); P.px(5, 6, R.gras[0]); P.px(8, 6, R.vit[0]); P.px(9, 7, R.gras[1]); P.px(5, 2, R.vit[1]); P.px(6, 3, R.vit[1]); P.px(8, 2, R.vit[1]); P.px(9, 1, R.vit[1]); },
  kort: (P) => { P.rect(2, 2, 8, 11, R.kri[3]); P.rect(2, 2, 8, 1, R.kri[1]); P.rect(4, 1, 8, 11, R.vit[0]); P.rect(4, 11, 8, 1, R.vit[2]); P.rect(11, 1, 1, 11, R.vit[2]); P.rect(7, 4, 2, 5, R.gras[2]); P.rect(6, 5, 4, 2, R.gras[2]); P.rect(6, 6, 4, 1, R.gras[1]); },
  matsack: (P) => { ell(P, 7, 9, 5.6, 4.2, R.rod); P.rect(2, 7, 10, 1, R.rod[3]); for (const [x, y] of [[4, 9], [7, 11], [9, 9], [6, 8]]) P.px(x, y, R.vit[0]); poly(P, [[3, 6], [6, 3], [5, 7]], R.rod[0]); poly(P, [[11, 6], [8, 3], [9, 7]], R.rod[2]); ell(P, 7, 5.6, 1.8, 1.5, R.rod[1]); },
  fossil: (P) => { ell(P, 7, 7, 5.6, 5.4, [H('#f0cc88'), H('#d8a860'), H('#b08040'), H('#7c5630')]); let q = null; for (let i = 0; i < 26; i++) { const v = i * 0.5, r = 5 - i * 0.19, x = 7 + Math.cos(v) * r, y = 7 + Math.sin(v) * r; if (q) P.linje(Math.round(q[0] - 0.5), Math.round(q[1] - 0.5), Math.round(x - 0.5), Math.round(y - 0.5), H('#74502c')); q = [x, y]; } P.px(4, 3, R.vit[0]); },
  duk: (P) => { kedja(P, [[2, 4], [7, 6.4], [12, 4]], 1.9, 1.9, R.gul); lem(P, 6, 6.6, 4, 12, 1.7, 1.5, R.gul); lem(P, 8, 6.6, 9.6, 11, 1.6, 1.4, R.gul.slice(1)); P.px(3, 3, R.vit[0]); P.rect(3, 12, 3, 1, R.gul[3]); },
};
