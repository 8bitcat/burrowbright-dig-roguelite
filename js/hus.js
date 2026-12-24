// Burrowbright – mullvadsbyn: stugorna (64×52), och hela bakgrunden i genomskärning med ängen, jordlagren, rummen som
// stugorna står i, gångarna, schaktet och fynden i jorden. Bakgrunden ritas en gång per skärmstorlek.
import { gor, R, H, MORK, ell, lem, kedja, poly, spets } from './form.js';
import { dekor } from './mark.js';
const A = () => window.ARK;

const HALLSTEN = [H('#c8b8a0'), H('#ac9a84'), H('#8c7a68'), H('#6a5a4e')];
// ---------- byggdelar ----------
function tegel(P, x0, y0, x1, y1, kant, ramp) {   // takpannor i förskjutna rader inom kant(y) → [vänster, höger]
  for (let y = y0; y < y1; y++) { const [a, b] = kant(y), rad = Math.floor((y - y0) / 4), i = (y - y0) % 4; for (let x = Math.max(x0, Math.round(a)); x < Math.min(x1, Math.round(b)); x++) { const k = (x + rad * 3) % 6; P.px(x, y, i === 3 ? ramp[3] : k === 5 ? ramp[2] : i === 0 ? ramp[0] : k > 3 ? ramp[2] : ramp[1]); } }
}
function mur(P, x, y, w, h, ramp = R.sten) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const rad = Math.floor(j / 5), jj = j % 5, k = (i + rad * 4) % 9, ton = A().hash(Math.floor((i + rad * 4) / 9), rad, 5) < 0.3 ? 1 : 0; P.px(x + i, y + j, jj === 4 || k === 8 ? ramp[3] : jj === 0 || k === 0 ? ramp[ton] : ramp[1 + ton]); } }
function brador(P, x, y, w, h, ramp = R.tra) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = i % 6; P.px(x + i, y + j, k === 5 ? ramp[3] : k === 0 ? ramp[0] : A().hash(Math.floor(i / 6), j >> 2, 8) < 0.16 ? ramp[2] : ramp[1]); } }
function rundDorr(P, cx, by, r, ramp, karm = R.sten) {
  for (let y = -r - 2; y <= 0; y++) for (let x = -r - 2; x <= r + 2; x++) { const d = Math.hypot(x, y); if (d <= r + 2.2) P.px(cx + x, by + y, d > r + 0.4 ? karm[x + y < 0 ? 0 : 2] : (x + 60) % 4 === 0 ? ramp[3] : x < -r / 3 ? ramp[0] : x > r / 2 ? ramp[2] : ramp[1]); }
  P.rect(cx - r, by - Math.round(r * 0.35), r * 2 + 1, 1, karm[3]); P.rect(cx + Math.round(r * 0.45), by - Math.round(r * 0.6), 2, 2, R.gul[1]); P.px(cx + Math.round(r * 0.45), by - Math.round(r * 0.6), R.gul[0]);
}
function fonster(P, x, y, w, h, ljus = true, lada = false) {
  P.rect(x - 1, y - 1, w + 2, h + 2, R.tra[3]); P.rect(x - 1, y - 1, w + 2, 1, R.tra[1]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.px(x + i, y + j, !ljus ? (i + j < 3 ? R.kri[4] : R.natt[1]) : i + j < w * 0.6 ? R.gul[0] : i + j > w + h - 5 ? R.glod[1] : R.gul[1]);
  P.rect(x + (w >> 1), y, 1, h, R.tra[3]); P.rect(x, y + (h >> 1), w, 1, R.tra[3]);
  P.rect(x - 2, y + h + 1, w + 4, 1, R.tra[1]);
  if (lada) { P.rect(x - 2, y + h + 1, w + 4, 3, R.tra[2]); P.rect(x - 2, y + h + 1, w + 4, 1, R.tra[1]); for (let i = -1; i < w + 2; i += 2) { P.px(x + i, y + h, R.gras[1 + (i & 2)]); if (i % 4 === 1) P.px(x + i, y + h - 1, i % 8 === 1 ? R.rod[1] : R.vit[0]); } }
}
function skorsten(P, x, y, w, h) { mur(P, x, y, w, h); P.rect(x - 1, y, w + 2, 2, R.sten[2]); P.rect(x - 1, y, w + 2, 1, R.sten[0]); }

export function stuga(typ, niva = 1) { return gor(`stuga${typ}${niva}`, 64, 52, (P) => (STUGA[typ] || STUGA.kok)(P, niva)); }
const STUGA = {
  // Mormors kök: ett runt putsat hus med halmtak, rund grön dörr, blomlådor och skorsten
  kok: (P) => {
    skorsten(P, 45, 3, 8, 16);
    ell(P, 32, 40, 27, 20, R.puts, { om: (x, y) => y < 50 && y > 24 });
    P.rect(6, 47, 52, 3, R.sten[2]); for (let x = 6; x < 58; x += 6) { P.rect(x, 47, 5, 1, R.sten[0]); P.rect(x + 5, 47, 1, 3, R.sten[3]); }
    // halmtaket med fransad kant
    for (let y = 7; y < 33; y++) for (let x = 1; x < 63; x++) {
      const nx = (x + 0.5 - 32) / 31, ny = (y - 33) / 26, kant = 31 + ((x * 7) % 5 === 0 ? 2 : (x * 3) % 4 === 1 ? 1 : 0) - Math.round(Math.abs(nx) * -1.5);
      if (nx * nx + ny * ny > 1 || y > kant) continue;
      const lj = -nx * 0.5 - ny * 0.6, st = (x + Math.round(ny * nx * 9)) % 4, ra = y === 15 || y === 23;
      P.px(x, y, ra ? R.halm[3] : y >= 30 ? R.halm[3] : st === 0 ? R.halm[lj > 0.35 ? 1 : 2] : lj > 0.62 ? R.halm[0] : lj > 0.1 ? R.halm[1] : R.halm[2]);
    }
    lem(P, 22, 8.4, 42, 8.4, 1.7, 1.7, R.halm.slice(1)); for (const x of [25, 32, 39]) P.rect(x, 7, 1, 3, R.rod[2]);
    rundDorr(P, 32, 49, 9, R.gras.slice(0, 4));
    fonster(P, 11, 36, 7, 6, true, true); fonster(P, 46, 36, 7, 6, true, true);
    // skylt med gryta, och en lykta
    P.rect(20, 37, 1, 6, R.sten[3]); P.rect(19, 38, 3, 3, R.gul[1]); P.px(19, 38, R.gul[0]);
    ell(P, 57, 46.6, 3.4, 3, R.basalt); P.rect(54, 43, 7, 1, R.sten[2]); P.px(56, 42, R.vit[0]);
  },
  // Svampboden: en stor röd svamp som hus, med odlade småsvampar framför
  bod: (P, n) => {
    lem(P, 32, 26, 32, 41, 12, 13.5, R.vit); P.rect(18, 46, 28, 4, R.vit[2]); for (const x of [20, 25, 38, 43]) P.linje(x, 30, x + (x < 32 ? -1 : 1), 46, R.vit[2]);
    ell(P, 32, 27, 25, 4.6, R.vit[3]); for (let x = 9; x < 56; x += 4) P.linje(x, 25, 32 + (x - 32) * 0.85, 30, R.vit[2]);
    ell(P, 32, 21, 31, 19.5, R.rod, { om: (x, y) => y < 27 });
    for (const [x, y, r] of [[14, 16, 4], [29, 8, 4.6], [45, 13, 4.2], [56, 21.6, 2.8], [22, 21.6, 3], [37, 21, 3.2], [6.4, 22.6, 2]]) ell(P, x, y, r, r * 0.76, R.vit);
    rundDorr(P, 32, 49, 6, R.tra, R.sten); fonster(P, 21, 34, 5, 5); fonster(P, 40, 34, 5, 5);
    P.rect(1, 48, 16, 3, R.tra[2]); P.rect(1, 48, 16, 1, R.tra[0]); P.rect(48, 48, 15, 3, R.tra[2]); P.rect(48, 48, 15, 1, R.tra[0]);
    for (let i = 0; i < Math.min(6, n + 2); i++) { const x = i % 2 ? 51 + (i >> 1) * 5 : 4 + (i >> 1) * 5; lem(P, x, 45, x, 48, 0.9, 0.9, R.vit); ell(P, x, 44.4, 2.6, 2.4, i % 3 === 2 ? R.gul : R.svamp, { om: (a, y) => y < 46 }); P.px(x - 1, 43, R.vit[0]); }
  },
  // Smedjan: natursten och tegeltak, glödande ässja, skorsten med eld, städ och hammare
  smedja: (P, n) => {
    skorsten(P, 43, 2, 10, 20); P.rect(45, 1, 6, 1, R.glod[2]); P.px(47, 0, R.gul[1]);
    mur(P, 9, 24, 46, 26); P.rect(9, 24, 46, 2, R.sten[3]);
    tegel(P, 2, 7, 62, 26, (y) => { const t = (y - 7) / 19; return [20 - t * 17, 44 + t * 17]; }, R.tak); P.rect(19, 6, 26, 2, R.tak[2]); P.rect(19, 6, 26, 1, R.tak[0]);
    // ässjan
    for (let y = -12; y <= 0; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x, Math.min(0, y + 4) * 1.1); if (d > 9.4) continue; P.px(32 + x, 49 + y, d > 7 ? R.sten[x < 0 ? 0 : 3] : y > -4 ? R.glod[3] : R.natt[3]); }
    ell(P, 32, 46.6, 5.6, 2.8, R.glod); poly(P, [[28, 46], [29.6, 41], [31, 44], [33, 38.6], [34.6, 43.4], [36, 42], [36.6, 46]], R.glod[2]); poly(P, [[30, 46], [32.6, 41.6], [34.6, 46]], R.gul[1]); P.px(32, 45, R.vit[0]);
    fonster(P, 13, 31, 7, 7, n > 1); fonster(P, 45, 31, 7, 7, n > 2);
    // städet på en stubbe, och vedtraven
    P.rect(4, 46, 6, 5, R.tra[3]); P.rect(4, 46, 6, 1, R.tra[1]); P.rect(1, 41, 11, 2, R.sten[1]); P.rect(1, 41, 11, 1, R.sten[0]); P.rect(4, 43, 5, 3, R.sten[3]); P.px(0, 41, R.sten[1]); lem(P, 8, 40, 12, 37, 0.7, 0.7, R.tra[1]); P.rect(6, 38, 3, 3, R.sten[2]);
    for (const [x, y] of [[53, 48.6], [57.4, 48.6], [61, 48.8], [55.2, 45], [59.4, 45]]) { ell(P, x, y, 2, 2, R.tra[1]); P.px(x, y, R.tra[3]); }
  },
  // Skalbaggsstallet: röd lada med vita knutar, gavelskylt, dörr med kryss och halm
  stall: (P) => {
    const pl = [H('#e0705c'), H('#c8503e'), H('#a83e34'), H('#7c2c2c')];
    poly(P, [[9, 26], [15, 12], [32, 4], [49, 12], [55, 26], [55, 50], [9, 50]], (x) => (x % 5 === 4 ? pl[3] : x % 5 === 0 ? pl[0] : pl[1]));
    // brutet tak av spån
    for (const s of [-1, 1]) for (const [x0, y0, x1, y1] of [[0, 2.4, 18, 10.8], [18, 10.8, 25.6, 26.4]]) for (let i = 0; i <= 40; i++) { const x = 32 + s * (x0 + (x1 - x0) * i / 40), y = y0 + (y1 - y0) * i / 40; ell(P, x, y, 2.2, 2.2, i % 8 === 0 ? R.jord[4] : s < 0 ? R.jord.slice(1, 5) : R.jord.slice(2, 6)); }
    P.rect(9, 27, 2, 23, R.vit[0]); P.rect(53, 27, 2, 23, R.vit[2]); P.rect(9, 48, 46, 3, R.sten[2]); P.rect(9, 48, 46, 1, R.sten[0]);
    // skylten med skalbaggen
    ell(P, 32, 17, 8.4, 6.6, R.tra[3]); ell(P, 32, 17, 7.4, 5.6, R.puts); ell(P, 31, 17, 4, 3.2, R.glod); P.linje(31, 14, 31, 19, R.glod[4]); ell(P, 35.6, 17, 1.6, 1.8, R.natt); for (const x of [29, 33]) P.px(x, 21, R.natt[2]);
    // porten
    P.rect(20, 28, 24, 20, R.vit[1]); brador(P, 22, 30, 20, 18); P.rect(31, 30, 2, 18, R.vit[2]);
    for (const x of [22, 33]) { P.linje(x, 30, x + 8, 47, R.vit[0]); P.linje(x + 8, 30, x, 47, R.vit[1]); }
    fonster(P, 13, 33, 4, 5); fonster(P, 47, 33, 4, 5);
    ell(P, 57, 47, 5, 4, R.halm); for (const x of [54, 57, 60]) P.linje(x, 45, x + 1, 49, R.halm[2]); P.px(52, 50, R.halm[1]); P.px(16, 50, R.halm[0]);
  },
  // Grävhålet: stensatt brunnskant, stege, vindspel med hink
  hal: (P) => {
    ell(P, 32, 39, 28, 11, R.jord.slice(1, 6));
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; ell(P, 32 + Math.cos(a) * 23, 39 + Math.sin(a) * 8, 3.4, 2.6, i % 3 ? R.sten : R.sten.slice(1)); }
    ell(P, 32, 39, 20, 6.6, R.jord[5]); ell(P, 32, 40, 18.6, 5.6, R.natt[3]); ell(P, 32, 41.4, 14, 3.8, H('#120d16'));
    // stegen
    for (let y = 28; y < 44; y += 4) { P.rect(27, y, 10, 2, R.tra[1]); P.rect(27, y + 1, 10, 1, R.tra[3]); } P.rect(25, 24, 2, 20, R.tra[1]); P.rect(26, 24, 1, 20, R.tra[3]); P.rect(37, 24, 2, 20, R.tra[2]); P.rect(38, 24, 1, 20, R.tra[4]);
    // lyktstolpen
    P.rect(54, 16, 2, 24, R.tra[2]); P.rect(55, 16, 1, 24, R.tra[4]); P.rect(50, 15, 7, 2, R.tra[1]); P.rect(47, 17, 6, 1, R.sten[2]); P.rect(48, 18, 5, 6, R.gul[1]); P.rect(49, 19, 2, 3, R.gul[0]); P.rect(47, 24, 7, 1, R.sten[3]); P.rect(50, 16, 1, 1, R.sten[3]);
    // jordhögen bredvid
    ell(P, 6, 45, 5.4, 4, R.jord.slice(0, 5)); ell(P, 58, 46, 4.4, 3, R.jord.slice(0, 5));
  },
  // Fossilhyddan: ett litet museum av sandsten under ett valv av mammutbetar, ammonit i gaveln och fossil i montrarna
  fossil: (P) => {
    const sand = [H('#f6dca4'), H('#dcb878'), H('#b88c50'), H('#8a6238')], ben = [H('#fffaf0'), H('#f0dcb4'), H('#d0b080'), H('#987448')];
    mur(P, 8, 25, 48, 24, sand); P.rect(8, 25, 48, 2, sand[3]);
    P.rect(4, 48, 56, 3, R.sten[2]); P.rect(4, 48, 56, 1, R.sten[0]); P.rect(4, 50, 56, 1, R.sten[3]);
    // taket av skifferplattor med gavel
    tegel(P, 2, 10, 62, 27, (y) => { const t = (y - 10) / 17; return [22 - t * 19, 42 + t * 19]; }, [H('#8cb0c0'), H('#6a8ea4'), H('#4e6e86'), H('#364e68')]);
    poly(P, [[17, 27], [32, 8], [47, 27]], (x, y) => (x < 26 ? sand[0] : x < 38 ? sand[1] : sand[2])); lem(P, 32, 7, 16, 27, 1.5, 1.5, R.tra); lem(P, 32, 7, 48, 27, 1.5, 1.5, R.tra.slice(1));
    // ammoniten i gaveln
    ell(P, 32, 20, 5.2, 5, [H('#ffe8a8'), H('#f0c060'), H('#c89038'), H('#8a5c24')]);
    { let q = null; for (let i = 0; i < 22; i++) { const v = i * 0.55, r = 4.4 - i * 0.2, x = 32 + Math.cos(v) * r, y = 20 + Math.sin(v) * r; if (q) P.linje(Math.round(q[0] - 0.5), Math.round(q[1] - 0.5), Math.round(x - 0.5), Math.round(y - 0.5), H('#74502c')); q = [x, y]; } }
    // porten mellan två betar
    rundDorr(P, 32, 48, 7, R.kri.slice(2, 6), sand);
    for (const s of [-1, 1]) kedja(P, [[32 + s * 11, 49], [32 + s * 13.4, 41], [32 + s * 10, 33.4], [32 + s * 2, 29.4]], 3.3, 1.8, sand[3]);
    kedja(P, [[21, 49], [18.6, 41], [22, 33.4], [30, 29.4]], 2.2, 0.8, ben); kedja(P, [[43, 49], [45.4, 41], [42, 33.4], [34, 29.4]], 2.2, 0.8, ben);
    // montrarna: ett kranium och en trilobit
    fonster(P, 11, 34, 6, 7); fonster(P, 47, 34, 6, 7); ell(P, 14, 39, 1.8, 1.6, ben[0]); P.px(14, 38, MORK); ell(P, 50, 38.4, 1.6, 2.2, R.jord[2]);
    // en grävlåda med ben och en skylt
    P.rect(53, 44, 9, 5, R.tra[2]); P.rect(53, 44, 9, 1, R.tra[0]); P.rect(53, 48, 9, 1, R.tra[4]); lem(P, 55, 43, 60, 40, 0.8, 0.8, ben); ell(P, 60.6, 39.6, 1.2, 1.2, ben[0]); ell(P, 3.6, 47, 3, 2.4, HALLSTEN);
  },
  // en tom tomt med skylt (inte byggd än); priset skrivs på skylten
  tomt: (P) => {
    ell(P, 32, 47, 27, 4.6, R.jord.slice(1, 5));
    for (const x of [20, 42]) { P.rect(x, 20, 3, 28, R.tra[2]); P.rect(x, 20, 1, 28, R.tra[1]); P.rect(x + 2, 20, 1, 28, R.tra[4]); }
    P.rect(13, 17, 38, 17, R.tra[1]); for (const y of [17, 23, 29]) { P.rect(13, y, 38, 1, R.tra[0]); P.rect(13, y + 5, 38, 1, R.tra[3]); } for (const [x, y] of [[15, 19], [48, 19], [15, 31], [48, 31]]) P.px(x, y, R.sten[3]);
    for (let i = 0; i < 3; i++) { P.rect(6 - i, 40 + i * 3, 12, 3, R.tra[1 + i % 2]); P.rect(6 - i, 40 + i * 3, 12, 1, R.tra[0]); P.px(17 - i, 41 + i * 3, R.tra[4]); }
    mur(P, 47, 41, 11, 9); lem(P, 32, 46, 38, 38, 0.9, 0.9, R.tra); ell(P, 31, 47, 2.6, 2.4, R.sten);
  },
};

// ---------- moln och lykta ----------
export function moln(v = 0) { return gor(`moln${v}`, 40, 18, (P) => { const c = [H('#ffffff'), H('#fdf6ea'), H('#dcecf4'), H('#b8d8ea')]; for (const [x, y, r] of v ? [[10, 11, 6], [18, 8, 7], [27, 10, 6], [33, 12, 4]] : [[8, 12, 5], [15, 9, 6], [23, 10, 6], [30, 12, 4]]) ell(P, x, y, r, r * 0.8, c); P.rect(5, 14, 30, 4, -1); for (let y = 15; y < 18; y++) for (let x = 0; x < 40; x++) P.d[y * 40 + x] = -1; }, false); }
export function lykta(f = 0) { return gor(`lykta${f % 2}`, 12, 24, (P) => { P.rect(5, 9, 2, 14, R.tra[2]); P.rect(6, 9, 1, 14, R.tra[4]); P.rect(3, 1, 6, 1, R.sten[2]); P.rect(2, 2, 8, 1, R.sten[1]); P.rect(3, 3, 6, 5, f % 2 ? R.gul[1] : R.gul[0]); P.rect(4, 4, 3, 3, f % 2 ? R.gul[0] : R.vit[0]); P.rect(2, 8, 8, 1, R.sten[3]); }); }

// ---------- bakgrunden i genomskärning ----------
let sparad = null, sparadNyckel = '';
export function bynBild(W, H0, top, S) {
  const FO = S.fossil, nyckel = `${W}x${H0}x${top}${FO ? 'f' : ''}${S.staty ? 's' : ''}`, under = FO && FO.y > S.hal.y + 30;
  if (nyckel === sparadNyckel) return sparad;
  const P = A().Pix(W, H0), hs = A().hash, jt = top + 42, gx = Math.round(W / 2);
  // himlen i platta band, molnen ritas levande ovanpå
  const him = ['#6cbce8', '#86ccf0', '#a4dcf6', '#c4eaf8', '#e8f4e4'].map(H);
  for (let y = 0; y < jt; y++) for (let x = 0; x < W; x++) { const u = (y + Math.sin(x * 0.05) * 1.6) / (top + 34) * 5; P.px(x, y, him[Math.max(0, Math.min(4, Math.floor(u)))]); }
  // kullar, träd och ängen
  for (let x = 0; x < W; x++) {
    const h1 = top + 25 + Math.sin(x * 0.035 + 1) * 4 + Math.sin(x * 0.09) * 1.5, h2 = top + 30 + Math.sin(x * 0.05 + 4) * 2.6;
    for (let y = Math.round(h1); y < jt; y++) P.px(x, y, y === Math.round(h1) ? H('#a4d49c') : H('#8cc48c'));
    for (let y = Math.round(h2); y < jt; y++) P.px(x, y, y === Math.round(h2) ? R.gras[0] : R.gras[1]);
  }
  for (const [fx, r] of [[0.08, 6], [0.17, 4.4], [0.42, 5], [0.52, 6.4], [0.62, 4.6]]) { const x = Math.round(fx * W), y = top + 27; lem(P, x, y, x, y + 8, 1, 1.2, R.tra); ell(P, x, y - 1, r, r, R.gras); for (const [dx, dy] of [[-2, -3], [1, -1], [-3, 0]]) P.px(x + dx, y + dy, R.gras[0]); }
  for (let y = top + 36; y < jt; y++) for (let x = 0; x < W; x++) P.px(x, y, y === top + 36 ? R.gras[0] : hs(x >> 1, y, 2) < 0.2 ? R.gras[0] : y > top + 39 ? R.gras[2] : R.gras[1]);
  for (let x = 2; x < W; x += 5) { const h = hs(x, 3); P.px(x, top + 35, R.gras[1]); P.px(x + 1, top + 34, R.gras[0]); P.px(x + 1, top + 35, R.gras[2]); if (h < 0.22) { P.px(x + 3, top + 34, h < 0.1 ? R.rod[1] : R.vit[0]); P.px(x + 3, top + 35, R.gul[1]); P.px(x + 3, top + 36, R.gras[3]); } }
  // jordlagren
  const hoj = H0 - jt, lag = [0, 0.24, 0.52, 0.76].map((f) => jt + hoj * f);
  const ton = [['#b07c4c', '#9c6a40', '#8a5a36'], ['#8a5a38', '#7a4c2e', '#6b4128'], ['#6a4430', '#5c3a29', '#4e3024'], ['#4c342c', '#402b26', '#352320']].map((t) => t.map(H));
  const vag = (i, x) => lag[i] + (i ? Math.sin(x * 0.045 + i * 2) * 4 + Math.sin(x * 0.12 + i) * 1.6 : 0);
  const bn = (x, y) => { const g = 9, X = Math.floor(x / g), Y = Math.floor(y / g), s = (t) => t * t * (3 - 2 * t), fx = s(x / g - X), fy = s(y / g - Y); return (hs(X, Y, 3) * (1 - fx) + hs(X + 1, Y, 3) * fx) * (1 - fy) + (hs(X, Y + 1, 3) * (1 - fx) + hs(X + 1, Y + 1, 3) * fx) * fy; };
  for (let x = 0; x < W; x++) for (let y = jt; y < H0; y++) {
    let i = 3; while (i > 0 && y < vag(i, x)) i--;
    const v = bn(x, y), d = y - vag(i, x);
    P.px(x, y, i && d < 1 ? ton[i][2] : i && d < 2 ? ton[i - 1][0] : v > 0.66 ? ton[i][0] : v < 0.32 ? ton[i][2] : ton[i][1]);
  }
  // gräskanten som hänger ner över jorden, och rötterna
  for (let x = 0; x < W; x++) { const n = 1 + Math.floor(hs(x >> 1, 9) * 4); for (let k = 0; k < n; k++) P.px(x, jt + k, k === n - 1 ? R.gras[4] : R.gras[3]); P.px(x, jt + n, ton[0][2]); }
  for (let i = 0; i < 7; i++) { const x = (i + 0.5) / 7 * W + Math.sin(i * 3) * 8, l = 12 + hs(i, 4) * 16, s = hs(i, 5) - 0.5; kedja(P, [[x, jt + 1], [x + s * 5, jt + l * 0.4], [x - s * 4, jt + l * 0.7], [x + s * 6, jt + l]], 1.6, 0.5, R.tra.slice(1)); if (i % 2) kedja(P, [[x + s * 5, jt + l * 0.4], [x + s * 5 + 6, jt + l * 0.6]], 0.9, 0.5, R.tra.slice(2)); }
  // stenar i jorden
  for (let i = 0; i < Math.round(W * hoj / 1500); i++) { const x = hs(i, 21) * W, y = jt + 12 + hs(i, 22) * (hoj - 14), r = 1.4 + hs(i, 23) * 3; ell(P, x, y + 1, r + 0.6, r * 0.8 + 0.6, H('#3e2a22')); ell(P, x, y, r, r * 0.78, R.sten.slice(y > lag[2] ? 2 : 1)); }
  // rummen och gångarna: en mask som sedan får bakvägg, takskugga och golv
  const M = new Uint8Array(W * H0), satt = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H0) M[y * W + x] = 1; };
  const rum = (cx, tak, golv, rx) => { for (let x = -rx; x <= rx; x++) { const b = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / rx, 3))), t = Math.round(golv - (golv - tak) * b + (hs((cx + x) >> 2, 31) - 0.5) * 2.4); for (let y = t; y <= golv; y++) satt(cx + x, y); } };
  const gang = (x0, x1, tak, golv) => { for (let x = x0; x <= x1; x++) for (let y = Math.round(tak + Math.sin(x * 0.2) * 1.3); y <= golv; y++) satt(x, y); };
  const f1 = S.kok.y + 50, f2 = S.smedja.y + 50, fh = S.hal.y + 50, rx = Math.min(43, Math.round(W * 0.2));
  rum(S.kok.x + 32, S.kok.y - 7, f1, rx); rum(S.bod.x + 32, S.bod.y - 17, f1, rx); rum(S.smedja.x + 32, S.smedja.y - 6, f2, rx); rum(S.stall.x + 32, S.stall.y - 6, f2, rx); rum(gx, S.hal.y + (S.staty ? -4 : 2), fh, S.staty ? 76 : 58);
  gang(S.kok.x + 40, S.bod.x + 24, f1 - 26, f1); gang(S.smedja.x + 40, S.stall.x + 24, f2 - 26, f2);
  for (let y = f1 - 4; y <= fh; y++) for (let x = gx - 8 + Math.round(Math.sin(y * 0.18)); x <= gx + 8 + Math.round(Math.cos(y * 0.15)); x++) satt(x, y);
  if (FO) {   // Fossilhyddans rum: under grävhålet, eller till vänster om det på låga skärmar
    rum(FO.x + 32, FO.y - 6, FO.y + 50, 41);
    if (under) { for (let y = fh - 4; y <= FO.y + 50; y++) for (let x = gx + 34 + Math.round(Math.sin(y * 0.2)); x <= gx + 47 + Math.round(Math.cos(y * 0.16)); x++) satt(x, y); }
    else gang(FO.x + 40, gx - 30, FO.y + 26, FO.y + 50);
  }
  const lj = [...(FO ? [[FO.x + 32, FO.y + 36], [FO.x + 60, FO.y + 20]] : []), [gx - 17, f1 - 14], [gx + 17, f2 - 14], [gx + 19, S.hal.y + 21], [S.kok.x + 32, f1 - 12], [S.bod.x + 32, f1 - 12], [S.smedja.x + 32, f2 - 8], [S.stall.x + 32, f2 - 12]];
  const vagg = ['#7c5038', '#5e3c2c', '#472d25', '#36221f'].map(H), ar = (x, y) => (x >= 0 && y >= 0 && x < W && y < H0 ? M[y * W + x] : 0);
  for (let y = jt; y < H0; y++) for (let x = 0; x < W; x++) {
    if (!M[y * W + x]) {   // jordkanten runt rummen: ljus golvkant och mörk ram
      if (ar(x, y - 1) && y > jt + 1) P.px(x, y, R.jord[0]); else if (ar(x, y - 2) && y > jt + 2) P.px(x, y, R.jord[2]);
      else if (ar(x, y + 1) || ar(x - 1, y) || ar(x + 1, y)) P.px(x, y, H('#2c1c1a'));
      continue;
    }
    let d = 99; for (const [lx, ly] of lj) d = Math.min(d, Math.hypot(x - lx, (y - ly) * 1.15));
    let i = d < 15 ? 0 : d < 27 ? 1 : d < 40 ? 2 : 3;
    if (!ar(x, y - 1) || !ar(x, y - 2) || !ar(x, y - 3)) i = 3;
    else if (hs(x >> 2, y >> 1, 41) < 0.1) i = Math.min(3, i + 1);
    P.px(x, y, vagg[i]);
  }
  // stöttor av trä i gångarna
  for (const [x, g] of [[gx - 26, f1], [gx + 26, f1], [gx - 26, f2], [gx + 26, f2]]) { P.rect(x - 2, g - 24, 4, 25, R.tra[2]); P.rect(x - 2, g - 24, 1, 25, R.tra[0]); P.rect(x + 1, g - 24, 1, 25, R.tra[4]); P.rect(x - 6, g - 26, 12, 3, R.tra[1]); P.rect(x - 6, g - 26, 12, 1, R.tra[0]); P.rect(x - 6, g - 24, 12, 1, R.tra[4]); }
  // stegen i schaktet
  for (let y = f1 - 2; y < S.hal.y + 26; y++) { P.px(gx - 5, y, R.tra[1]); P.px(gx - 4, y, R.tra[3]); P.px(gx + 4, y, R.tra[2]); P.px(gx + 5, y, R.tra[4]); if ((y - f1) % 5 === 2) for (let x = -3; x <= 3; x++) P.px(gx + x, y, R.tra[0]); if ((y - f1) % 5 === 3) for (let x = -3; x <= 3; x++) P.px(gx + x, y, R.tra[3]); }
  if (under) for (let y = fh; y < FO.y + 50; y++) { P.px(gx + 37, y, R.tra[1]); P.px(gx + 44, y, R.tra[3]); if ((y - fh) % 5 === 2) for (let x = 38; x <= 43; x++) P.px(gx + x, y, R.tra[0]); }
  for (const g of [f1, f2]) { P.rect(gx - 9, g, 19, 2, R.tra[1]); P.rect(gx - 9, g, 19, 1, R.tra[0]); P.rect(gx - 9, g + 2, 19, 1, R.tra[4]); }
  // fynd i djupet under hålet: kristallfickor, lyssvampar och fossil
  const lagg = (c, x, y) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const k = (j * c.width + i) * 4; if (d[k + 3] > 128) P.px(x + i, y + j, (d[k] << 16) | (d[k + 1] << 8) | d[k + 2]); } };
  const ficka = (cx, cy, rx2, ry, bild, glod) => { for (let y = -ry - 1; y <= ry + 2; y++) for (let x = -rx2 - 1; x <= rx2 + 1; x++) { const q = (x / rx2) ** 2 + (y / ry) ** 2 + (hs((cx + x) >> 2, (cy + y) >> 2, 6) - 0.5) * 0.22; if (q < 1) P.px(cx + x, cy + y, q < 0.4 ? glod[0] : q < 0.75 ? glod[1] : H('#2c1c1e')); else if (q < 1.25 && y > 0) P.px(cx + x, cy + y, ton[2][0]); } lagg(bild, cx - (bild.width >> 1), cy + ry - bild.height + 1); };
  const y0 = fh + 26, y1 = H0 - 92 - Math.round(top * 0.4);
  if (y1 - y0 > 10) {
    ficka(Math.round(W * 0.2), y0 + 6, 25, 19, dekor('kristall', 0), [H('#2e5878'), H('#2a3c58')]);
    ficka(Math.round(W * 0.8), y0 + 10, 25, 18, dekor('svamp', 0), [H('#3c6440'), H('#2e4434')]);
    if (!under) lagg(dekor('ben', 1), gx - 11, y0 + 8);
    if (y1 - y0 > 46) { if (!under) ficka(gx + 6, y0 + 52, 24, 17, dekor('kristall', 2), [H('#5c4078'), H('#3c2c54')]); lagg(dekor('ben', 2), Math.round(W * 0.14), y0 + 48); lagg(dekor('ben', 0), Math.round(W * 0.78), y0 + 50); }
  }
  for (const [fx, y] of [[0.05, f1 + 26], [0.95, f2 + 24]]) { const x = fx * W; spets(P, x, y, 4, 8, fx < 0.5 ? 2 : -2); spets(P, x + (fx < 0.5 ? 4 : -4), y + 1, 3, 5, 0); }
  { const x = Math.round(W * 0.5) + 30, y = f1 + 17; kedja(P, [[x, y], [x + 5, y - 2], [x + 10, y + 1], [x + 15, y - 1]], 1.9, 1.7, R.rosa); P.px(x + 16, y - 2, MORK); }
  sparad = P.canvas(); sparadNyckel = nyckel;
  return sparad;
}
