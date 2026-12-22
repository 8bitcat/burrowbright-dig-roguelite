// Burrowbright – marken i de fyra grottorna och dekoren på den. Marken är en 128×128 stor bild per miljö som sitter ihop
// sömlöst åt alla håll: lugna fält i tre toner, småsten, sprickor och växter. Ingen kontur på marken.
import { gor, R, H, ell, lem, kedja, spets } from './form.js';
const A = () => window.ARK;
export const GOLV_RUTA = 128;
const N = GOLV_RUTA;
const GOLV = {
  rot: { t: ['#8a5a38', '#7a4c2e', '#6b4128', '#5a3522'], sten: R.sten, prick: '#a06c42' },
  kri: { t: ['#484a7c', '#3a3b66', '#303054', '#262644'], sten: [H('#8c94c8'), H('#646ca0'), H('#484c7c'), H('#34365c')], prick: '#5c64a0' },
  svp: { t: ['#4a6440', '#3b5236', '#30442e', '#263726'], sten: [H('#a8b094'), H('#7c8870'), H('#586450'), H('#3e4a3a')], prick: '#5e7c4c' },
  glo: { t: ['#66403a', '#52322f', '#422728', '#321d20'], sten: R.basalt, prick: '#7c4c40' },
};
// värdebrus som går runt i kanterna
function brus(frö, rutor) {
  const st = N / rutor, v = (x, y) => A().hash(((x % rutor) + rutor) % rutor, ((y % rutor) + rutor) % rutor, frö), s = (t) => t * t * (3 - 2 * t);
  return (x, y) => { const gx = Math.floor(x / st), gy = Math.floor(y / st), fx = s(x / st - gx), fy = s(y / st - gy); return (v(gx, gy) * (1 - fx) + v(gx + 1, gy) * fx) * (1 - fy) + (v(gx, gy + 1) * (1 - fx) + v(gx + 1, gy + 1) * fx) * fy; };
}
// en yta där x och y går runt, så att allt som ritas över kanten fortsätter på andra sidan
function rundAv(P) {
  const w = (v) => ((Math.floor(v) % N) + N) % N;
  return { ...P, px: (x, y, c, a) => P.px(w(x), w(y), c, a), get: (x, y) => P.get(w(x), w(y)), rect: (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) P.px(w(x + i), w(y + j), c); } };
}
export function golv(m) {
  if (!GOLV[m]) m = 'rot';
  return gor(`golv${m}`, N, N, (P0) => {
    const c = GOLV[m], t = c.t.map(H), P = rundAv(P0), b1 = brus(11, 6), b2 = brus(23, 16), r = A().rng(m.charCodeAt(0) * 91 + m.charCodeAt(1)), pr = H(c.prick);
    const niv = (x, y) => { const v = b1(x, y) * 0.6 + b2(x, y) * 0.4; return v > 0.62 ? 0 : v > 0.45 ? 1 : v > 0.33 ? 2 : 3; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const n = niv(x, y), over = niv(x, (y + N - 1) % N);
      P.px(x, y, n === 0 ? t[0] : n === 3 ? t[3] : t[n]);
      if (n < over && A().hash(x >> 1, y, 7) < 0.55) P.px(x, y, n === 0 ? pr : t[Math.max(0, n - 1)]);   // en ljus kant där marken höjer sig
    }
    for (let i = 0; i < 70; i++) { const x = Math.floor(r() * N), y = Math.floor(r() * N); P.px(x, y, pr); P.px(x + 1, y, pr); P.px(x + 1, y + 1, t[3]); P.px(x, y + 1, t[3]); }
    // småstenar, ensamma och i grupp
    for (let i = 0; i < 16; i++) { const x = r() * N, y = r() * N, s = 1.2 + r() * 1.3; P.rect(Math.floor(x - s), Math.floor(y + s * 0.8), Math.ceil(s * 2) + 1, 1, t[3]); ell(P, x, y, s, s * 0.8, c.sten.slice(0, 4)); if (i % 3 === 0) ell(P, x + s + 1.4, y + 0.8, 0.9, 0.8, c.sten.slice(1, 4)); }
    if (m === 'rot') {
      for (let i = 0; i < 6; i++) { let x = r() * N, y = r() * N, a = r() * 6.28; const pts = [[x, y]]; for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * 6; y += Math.sin(a) * 4; pts.push([x, y]); } kedja(P, pts.map(([u, v]) => [u, v + 1]), 1.1, 0.5, t[3]); kedja(P, pts, 1.1, 0.5, [H('#a87448'), H('#8c5a36'), H('#643e28')]); }
      for (let i = 0; i < 9; i++) { const x = Math.floor(r() * N), y = Math.floor(r() * N); for (const [dx, h] of [[-1, 2], [0, 3], [2, 2]]) for (let k = 0; k < h; k++) P.px(x + dx, y - k, k === h - 1 ? R.gras[1] : R.gras[3]); }
    } else if (m === 'kri') {
      for (let i = 0; i < 9; i++) { let x = r() * N, y = r() * N; for (let k = 0; k < 3; k++) { const a = Math.round(r() * 6) * 1.047, l = 5 + r() * 6, x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l * 0.8; lem(P, x, y, x2, y2, 0.55, 0.55, t[3]); lem(P, x, y + 1, x2, y2 + 1, 0.5, 0.5, t[0]); x = x2; y = y2; } }
      for (let i = 0; i < 14; i++) { const x = Math.floor(r() * N), y = Math.floor(r() * N); P.px(x, y, R.kri[1]); P.px(x, y + 1, R.kri[3]); P.px(x + 1, y + 1, R.kri[4]); P.px(x - 1, y + 1, R.kri[2]); }
    } else if (m === 'svp') {
      for (let i = 0; i < 22; i++) { const x = Math.floor(r() * N), y = Math.floor(r() * N); for (const [dx, h] of [[-2, 1], [-1, 3], [1, 2], [2, 3]]) for (let k = 0; k < h; k++) P.px(x + dx, y - k, k === h - 1 ? H('#7ca858') : H('#4c7440')); }
      for (let i = 0; i < 9; i++) { const x = r() * N, y = r() * N; P.px(x, y + 1, R.vit[2]); P.px(x, y + 2, R.vit[3]); ell(P, x + 0.5, y, 1.6, 1.1, R.svamp.slice(0, 3)); }
    } else {
      for (let i = 0; i < 8; i++) { let x = r() * N, y = r() * N, a = r() * 6.28; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { a += (r() - 0.5) * 1.6; x += Math.cos(a) * 6; y += Math.sin(a) * 4.6; pts.push([x, y]); } kedja(P, pts, 1.7, 1, t[3]); kedja(P, pts, 0.8, 0.5, R.glod[3]); for (const [u, v] of pts.slice(1, 4)) { P.px(u, v, R.glod[1]); P.px(u + 1, v, R.glod[2]); } }
      for (let i = 0; i < 12; i++) { const x = r() * N, y = r() * N; P.px(x, y, R.glod[2]); }
    }
  }, false);
}

// ================= saker på marken (dekor, inga krockar). v = 0–2 =================
export function dekor(typ, v = 0) {
  const D = {
    rot: () => gor(`d_rot${v}`, 26, 22, (P) => {
      const s = v % 2 ? -1 : 1, X = (x) => 13 + s * (x - 13);
      kedja(P, [[X(3), 0], [X(6), 7], [X(5), 13], [X(8), 20]], 2.4, 0.7, R.tra); kedja(P, [[X(6), 7], [X(13), 11], [X(20), 10], [X(24), 14]], 1.7, 0.6, R.tra); kedja(P, [[X(13), 11], [X(15), 17]], 1.1, 0.5, R.tra.slice(1));
      if (v === 2) { ell(P, X(9), 6, 2, 1.4, R.gras); P.px(X(16), 9, R.gras[1]); } P.px(X(6), 9, R.tra[4]); P.px(X(18), 11, R.tra[4]);
    }),
    sten: () => gor(`d_sten${v}`, 22, 17, (P) => {
      if (v === 1) { ell(P, 7, 11, 6, 4.8, R.sten); ell(P, 15, 12, 5, 3.8, R.sten); ell(P, 11, 7, 4.4, 4, R.sten); }
      else { ell(P, 11, 9, 9.4, 7, R.sten); ell(P, 16, 13, 4.4, 3, R.sten.slice(1)); }
      P.linje(8, 6, 10, 9, R.sten[3]); P.linje(10, 9, 9, 12, R.sten[3]); P.px(14, 6, R.sten[3]);
      if (v === 2) { ell(P, 8, 4.4, 5, 1.9, R.gras); P.px(5, 6, R.gras[2]); P.px(11, 6, R.gras[3]); }
    }),
    kristall: () => gor(`d_kri${v}`, 26, 27, (P) => {
      const k = v === 2 ? [H('#fbe8ff'), H('#e0b8f0'), H('#a874d0'), H('#7a4ca8'), H('#52307c')] : R.kri, s = v === 1 ? -1 : 1, X = (x) => 13 + s * (x - 13);
      ell(P, 13, 23.4, 11, 2.8, [H('#646ca0'), H('#484c7c'), H('#34365c')]);
      spets(P, X(6), 23, 5, 11, -3 * s, k); spets(P, X(20), 23, 5, 13, 3 * s, k); spets(P, X(9.6), 23, 5, 17, -1.4 * s, k); spets(P, X(14.6), 24, 7, 22, 0.6 * s, k); spets(P, X(18), 25, 3, 6, 1 * s, k);
    }),
    svamp: () => gor(`d_svamp${v}`, 26, 25, (P) => {
      const c = v === 1 ? [H('#c8f4ff'), H('#74d8e0'), H('#3ea0b8'), H('#2a6c8c')] : R.svamp;
      const sv = (x, y, r, b) => { lem(P, x, y, x + (b ? 0.6 : 0), 22.6, r * 0.22 + 0.5, r * 0.26 + 0.7, R.vit); ell(P, x, y + 0.6, r * 0.8, 1.2, R.vit[3]); ell(P, x, y, r, r * 0.78, c, { om: (a, q) => q < y + 0.6 }); for (const [dx, dy] of [[-0.45, -0.25], [0.25, -0.5], [0.55, -0.1]]) P.rect(x + dx * r, y + dy * r, r > 5 ? 2 : 1, 1, R.vit[0]); };
      sv(18, 13, 6.4, 1); sv(8.4, 9.6, 7.2, 0); sv(13.6, 18.4, 3.6, 1); if (v === 2) sv(4, 19, 2.8, 0);
      ell(P, 12, 23, 9, 1.4, H('#4c7440')); for (const x of [4, 10, 16, 20]) P.px(x, 21, H('#7ca858'));
    }),
    vent: () => gor(`d_vent${v}`, 28, 18, (P) => {
      ell(P, 14, 11, 12.6, 6.4, R.basalt); ell(P, 14, 8.4, 7.4, 3, R.basalt[3]); ell(P, 14, 8.8, 6, 2.2, R.glod.slice(1, 4)); ell(P, 13.4, 8.4, 3.2, 1, R.gul[1]); P.px(12, 8, R.gul[0]);
      kedja(P, [[19, 10], [22, 12], [21, 15]], 0.7, 0.5, R.glod[2]); kedja(P, [[8, 10], [6, 13]], 0.7, 0.5, R.glod[3]);
      if (v) ell(P, 5, 13.6, 3, 2.2, R.basalt); if (v === 2) ell(P, 23, 14.4, 2.6, 1.8, R.basalt);
    }),
    ben: () => gor(`d_ben${v}`, 22, 16, (P) => {
      if (v === 1) { for (let i = 0; i < 40; i++) { const a = i * 0.36, r = 6.6 - i * 0.15; ell(P, 10 + Math.cos(a) * r, 8 + Math.sin(a) * r * 0.9, 1.5, 1.4, i % 3 ? R.puts : [R.puts[1], R.puts[2], R.puts[3]]); } }   // ammonit
      else if (v === 2) { ell(P, 9, 6.6, 6.4, 5.4, R.vit); P.rect(12, 9, 6, 3, R.vit[1]); P.rect(12, 9, 6, 1, R.vit[0]); for (const x of [13, 15, 17]) P.px(x, 12, R.vit[0]); ell(P, 11, 7, 1.7, 1.7, R.jord[5]); P.px(16, 9, R.jord[5]); P.linje(4, 4, 6, 7, R.vit[3]); }   // skalle
      else { lem(P, 4, 11, 17, 5, 1.3, 1.3, R.vit); for (const [x, y] of [[3, 9.6], [4.4, 12.6], [16.6, 3.6], [18, 6.4]]) ell(P, x, y, 1.9, 1.8, R.vit); }
    }),
    grus: () => gor(`d_grus${v}`, 18, 11, (P) => { for (const [x, y, r] of [[4, 6, 2.4], [9, 4, 1.8], [13, 7, 2.6], [8, 8.4, 1.4], [15.6, 3.6, 1.2]]) ell(P, x + (v === 1 ? 1 : 0), y, r, r * 0.8, R.sten.slice(v === 2 ? 1 : 0)); }),
  };
  return (D[typ] || D.sten)();
}
// ljuskällor i grottan (kristall, svamp, vent) har en egen glöd
export const LYSER = { kristall: '#4fc3e8', svamp: '#8ed870', vent: '#f0843c' };
