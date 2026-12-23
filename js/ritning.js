// Burrowbright – figurerna, krypen, vakterna, sakerna och ikonerna, ritade i koden med form.js i Drömgården-stilen:
// en bildpunkt per spelpixel, ljus uppifrån vänster, 3–5 platta toner, sel-out-kontur, varmt. Inga bildfiler.
// Marken och dekoren ligger i mark.js, byn och stugorna i hus.js (båda nås härifrån).
import { gor, R, H, MORK, ell, lem, kedja, poly, spets, skalad } from './form.js';
import { NYIKON, sockel } from './nyrit.js';
export { fossil, fossilbit, molly, lyssten, kran, kula, bombSkott } from './nyrit.js';
export { golv, dekor, LYSER, GOLV_RUTA } from './mark.js';
export { stuga, bynBild, moln, lykta } from './hus.js';
const A = () => window.ARK;
const TAU = Math.PI * 2;
const BORRFARG = { ben: R.puts, stal: R.sten, rot: R.svamp, glod: R.glod, kristall: R.kri };

// ================= PIM, mullvaden =================
// 36×26, vänd åt höger, mitten x 18 och fötterna på rad 23. f = 0–3 gångcykel, slag = borrens stöt, ont = röd blink
export const PIM = { ox: 18, oy: 16, fot: 23 };
export function pim(f = 0, o = {}) {
  const k = `pim${f}${o.slag ? 's' : ''}${o.ont ? 'o' : ''}${o.duk ? 'g' : ''}${o.borr || 'stal'}`, duk = o.duk ? R.gul : R.rod;
  return gor(k, 36, 26, (P) => {
    const st = [0, 1, 0, -1][f % 4], upp = f % 2 ? -1 : 0, y = upp;
    // svansen
    lem(P, 8, 18 + y, 5, 16 + y - st, 1, 0.6, R.rosa);
    // bakre foten, den bortre
    ell(P, 13 - st * 2, 22, 2.4, 1.6, [R.hud[1], R.hud[2], H('#b06c62')]);
    // kroppen, rund och låg, med ljusare buk
    ell(P, 14, 16 + y, 7.6, 6.4, R.pals);
    ell(P, 15.4, 19.6 + y, 4.4, 2.2, R.buk.slice(1), { om: (x, yy) => yy >= 19 + y });
    for (const [x, yy] of [[9, 14], [11, 17], [8, 17], [12, 12]]) P.px(x, yy + y, R.pals[0]);
    // främre foten
    ell(P, 17 + st * 2, 22.2, 2.6, 1.7, R.hud);
    // huvudet med den långa smala nosen
    ell(P, 19.6, 12 + y, 6.2, 5.6, R.pals);
    lem(P, 22, 12.6 + y, 28.4, 14 + y, 3.2, 1.4, R.pals);
    lem(P, 24, 15.6 + y, 27.6, 15.4 + y, 0.8, 0.7, R.buk[0]);
    ell(P, 29.8, 13.6 + y, 1.7, 1.6, R.rosa); P.px(29, 12 + y, R.hud[0]);
    // ögat, kinden och morrhåren
    P.rect(21, 10 + y, 2, 3, MORK); P.px(21, 10 + y, R.vit[0]);
    P.px(20, 14 + y, R.rosa[2]); P.px(21, 14 + y, R.rosa[2]);
    // örat
    P.rect(15, 10 + y, 2, 2, R.pals[3]); P.px(15, 10 + y, R.rosa[3]);
    // pannlampan: läderrem, mässingsfattning och glas som lyser
    for (let x = 15; x <= 24; x++) { const yy = Math.round(8.4 - Math.sqrt(Math.max(0, 1 - ((x - 19.5) / 6.4) ** 2)) * 2 + (x > 21 ? (x - 21) * 0.4 : 0)); P.px(x, yy + y, R.jord[4]); P.px(x, yy + 1 + y, R.jord[5]); }
    ell(P, 23, 5.6 + y, 2.6, 2.6, [R.gul[1], R.gul[2], R.gul[3]]); ell(P, 23.7, 5.6 + y, 1.5, 1.6, H('#fff8d8')); P.px(24, 6 + y, R.gul[1]);
    // röda halsduken runt halsen
    kedja(P, [[14.6, 12.4 + y], [16.4, 16 + y], [20, 17.4 + y]], 1.5, 1.3, duk); P.px(16, 14 + y, duk[0]); P.px(18, 18 + y, duk[3]);
    kedja(P, [[14.4, 12 + y], [10.6, 9.4 + y - st * 0.6], [6.6, 9.6 + y + st]], 1.5, 1.2, duk); P.px(6, 11 + y + st, duk[2]);
    // borren och grävtassen
    const bx = o.slag ? 4 : [0, 0, 1, 0][f % 4], by = o.slag ? -1 : 0, b = BORRFARG[o.borr] || R.sten, n = b.length - 1;
    P.rect(19 + bx, 18 + y + by, 4, 3, R.tra[2]); P.rect(19 + bx, 18 + y + by, 4, 1, R.tra[1]); P.px(19 + bx, 20 + y + by, R.tra[4]);
    P.rect(23 + bx, 17 + y + by, 1, 5, R.gul[2]); P.px(23 + bx, 17 + y + by, R.gul[0]);
    for (let i = 0; i < 6; i++) { const w = [2, 2, 1, 1, 0, 0][i]; for (let j = -w; j <= w; j++) P.px(24 + bx + i, 19 + y + by + j, (i + j + (o.slag ? f : 0) + 9) % 3 === 0 ? b[n - 1] : j < 0 ? b[0] : j === 0 ? b[1] : b[2]); }
    ell(P, 20.4 + bx, 19.4 + y + by, 2.6, 2.3, R.hud); P.px(22 + bx, 20 + y + by, R.vit[0]); P.px(21 + bx, 21 + y + by, R.vit[0]);
    if (o.ont) for (let i = 0; i < P.d.length; i++) if (P.d[i] >= 0) P.d[i] = A().mix(P.d[i], H('#ff6a5a'), 0.5);
  });
}

// ================= skalbaggarna (husdjur), 16×13 =================
const BAGGFARG = { prick: R.rod, tordis: [H('#c8c0f8'), H('#9088d8'), H('#6860a8'), H('#443c78')], bumle: R.gul, skrapa: R.jord.slice(0, 4), pansar: R.gras.slice(0, 4), stjarnis: R.kri.slice(1, 5), glodis: R.glod.slice(0, 4) };
function baggeRita(K, typ, f) {
  const skal = BAGGFARG[typ] || R.gul, u = f % 2 ? -0.5 : 0, n = [R.natt[0], R.natt[1], R.natt[2]];
  for (let i = 0; i < 3; i++) { const x = 4 + i * 3, s = (i + f) % 2 ? 0.8 : -0.8; K.lem(x, 9, x + s, 11.4, 0.5, 0.5, R.natt[2]); }
  K.ell(12, 7.4 + u, 2.6, 2.6, n);
  K.lem(13, 5.4 + u, 14.6, 3.4 + u, 0.4, 0.4, R.natt[2]);
  K.ell(7, 6.8 + u, 5.4, 4.6, skal);
  // skalets skarv och mönster
  for (let y = 2.6; y < 11; y += 1 / K.s) { const x = 7.4 + (y - 6.8) * 0.12; K.P.px(Math.round(x * K.s), Math.round((y + u) * K.s), skal[skal.length - 1]); }
  if (typ === 'bumle') for (const x of [4, 10]) K.lem(x, 4 + u, x, 9.4 + u, 0.5, 0.5, R.jord[5]);
  else if (typ === 'skrapa') { K.lem(3, 5 + u, 5, 9 + u, 0.4, 0.4, skal[3]); K.lem(13.6, 9 + u, 15, 8 + u, 0.5, 0.4, R.tra[1]); }
  else if (typ === 'pansar') { K.lem(3, 6 + u, 11, 6 + u, 0.4, 0.4, skal[3]); K.lem(3.4, 8.6 + u, 10.6, 8.6 + u, 0.4, 0.4, skal[3]); }
  else if (typ === 'prick') { for (const [x, y] of [[4.4, 5.2], [9, 4.6], [5.4, 8.6], [9.6, 8.2]]) K.ell(x, y + u, 0.95, 0.95, R.natt[3]); }
  else if (typ === 'tordis') { K.lem(13.4, 5 + u, 13.8, 2 + u, 0.9, 0.4, skal[1]); for (const x of [4.4, 9.8]) K.lem(x, 4.4 + u, x, 9.4 + u, 0.35, 0.35, skal[3]); K.px(5.6, 4.4 + u, skal[0], 2, 0.8); }
  else for (const [x, y] of [[4.6, 5], [9.4, 6], [5.4, 8.4]]) K.px(x, y + u, typ === 'glodis' ? R.gul[0] : R.vit[0]);
  K.px(4.4, 3.8 + u, skal[0], 1.6, 0.9);
  K.oga(12.6, 6 + u, R.vit[0], 1, 1.6, null); K.px(13, 6.8 + u, MORK, 0.6, 0.8);
}
export function bagge(typ, f = 0) { return gor(`bagge${typ}${f % 2}`, 16, 13, (P) => baggeRita(skalad(P, 1), typ, f)); }

// ================= krypen, 4 bilder var, vända åt höger =================
// Varje kryp beskrivs i små enheter; eliten ritas i dubbel storlek med fler bildpunkter (aldrig förstorad) och får en krona.
const MATT = { mask: [18, 14], sugga: [17, 13], loppa: [15, 15], kvalster: [17, 17], spindling: [22, 17], mal: [19, 16], sporboll: [16, 17], svampis: [16, 18], snigel: [19, 15], glodlarv: [18, 14], magmasnigel: [21, 16], gnista: [13, 15] };
export function fiende(typ, f = 0, elit = false) {
  if (!FRITA[typ]) typ = 'mask';
  f = ((f % 4) + 4) % 4;
  const [w, h] = MATT[typ], s = elit ? 2 : 1;
  return gor(`f${typ}${f}${elit ? 'e' : ''}`, w * s, h * s, (P) => {
    const kr = FRITA[typ](skalad(P, s), f / 4 * TAU, f);
    if (elit) krona(P, kr[0] * 2, kr[1] * 2);
  });
}
function krona(P, cx, y) {
  cx = Math.round(cx); y = Math.max(5, Math.round(y));
  P.rect(cx - 4, y - 2, 9, 3, R.gul[1]); P.rect(cx - 4, y, 9, 1, R.gul[3]); P.rect(cx - 4, y - 2, 3, 1, R.gul[0]);
  for (const [x, h] of [[-4, 2], [0, 3], [4, 2]]) { P.rect(cx + x, y - 2 - h, 1, h, R.gul[1]); P.px(cx + x, y - 2 - h, R.gul[0]); }
  P.px(cx, y - 1, R.rod[1]); P.px(cx - 3, y - 1, R.kri[2]); P.px(cx + 3, y - 1, R.kri[2]);
}
const FRITA = {
  mask: (K, a) => {
    const pt = (i) => [2.8 + i * 2.2, 8.6 + Math.sin(i * 1.15 - a) * 1.7];
    for (let i = 0; i < 5; i++) K.lem(...pt(i), ...pt(i + 1), 1.7 + i * 0.12, 1.9 + i * 0.12, R.rosa);
    const [mx, my] = pt(3); K.ell(mx, my, 2.4, 2.4, [R.hud[0], R.hud[1], R.rosa[2]]);
    for (const i of [0.5, 1.5, 2.4, 4]) { const [x, y] = pt(i); K.lem(x, y, x + 0.2, y + 1.6, 0.4, 0.4, R.rosa[3]); }
    const [hx, hy] = pt(5.2); K.ell(hx, hy - 0.4, 2.7, 2.6, R.rosa);
    K.oga(hx + 0.4, hy - 2, MORK, 1, 2); K.px(hx - 1.4, hy + 0.4, R.rod[1]); K.px(hx + 0.6, hy + 1, R.rosa[3], 1.4, 0.6);
    return [hx, hy - 3];
  },
  sugga: (K, a, f) => {
    for (let i = 0; i < 6; i++) { const x = 3.6 + i * 1.7, s = Math.sin(a + i * 2) * 0.8; K.lem(x, 8.6, x + s, 11.4, 0.4, 0.4, R.gra[3]); }
    K.lem(13.4, 7, 15.8, 5.4 + (f % 2) * 0.6, 0.4, 0.3, R.gra[2]); K.lem(13.4, 8, 16, 8.6, 0.4, 0.3, R.gra[2]);
    K.ell(12.6, 8, 2.4, 2.5, [R.gra[1], R.gra[2], R.gra[3]]);
    K.ell(7.4, 7, 6.2, 4.5, R.gra);
    // plåtarna
    for (const x of [3.4, 5.6, 7.8, 10]) for (let y = -4; y <= 4; y += 0.5 / K.s * 2) { const w = Math.sqrt(1 - (y / 4.6) ** 2), X = Math.round((x + w * 1.1) * K.s), Y = Math.round((7 + y) * K.s); if (K.P.get(X, Y) >= 0) K.P.px(X, Y, R.gra[3]); }
    for (const x of [4.6, 6.8, 9]) K.px(x, 3.8, R.gra[0], 1, 0.6);
    K.oga(13, 6.8, R.gul[1], 1, 1.4, R.gul[0]);
    return [7.5, 2.6];
  },
  loppa: (K, a, f) => {
    const h = [0, -2, -3, -1][f], c = [H('#ffc890'), H('#e09050'), H('#b0602c'), H('#743a20')];
    // det stora hoppbenet: lår upp, smalben ner, fot
    K.kedja([[5.4, 9 + h], [1.8, 5.6 + h], [3.2, 12.6], [5, 13.2]], 0.7, 0.45, c[3]);
    K.lem(8, 10.6 + h, 8.4, 13.2, 0.45, 0.4, c[3]); K.lem(10, 10 + h, 11.6, 12.6 + h * 0.5, 0.45, 0.4, c[3]);
    K.ell(6.6, 7.6 + h, 3.4, 4.2, c);
    for (const y of [6, 8, 10]) K.lem(4, y + h, 7, y + 0.7 + h, 0.35, 0.35, c[2]);
    K.ell(10, 7 + h, 2.5, 2.4, c);
    K.lem(10.6, 5 + h, 12.4, 2.6 + h, 0.3, 0.3, c[3]);
    K.oga(10.4, 5.8 + h, MORK, 1.4, 2); K.px(12, 9 + h, c[3], 1, 1);
    return [7, 3.6 + h];
  },
  kvalster: (K, a) => {
    for (let i = 0; i < 4; i++) { const x = 4.4 + i * 2.6, s = Math.sin(a + i * 2.4) * 0.9; K.kedja([[x, 12], [x + (i < 2 ? -1.4 : 1.4), 12.6], [x + (i < 2 ? -1.6 : 1.6) + s, 15]], 0.6, 0.5, R.natt[1]); }
    K.spets(5, 8.6, 2.6, 5.4, -1.6); K.spets(11, 8.6, 2.6, 5, 1.4); K.spets(8, 8.6, 3.2, 8, 0);
    K.ell(8, 10.6, 5.6, 3.8, [H('#6c6a9c'), H('#4c4a78'), H('#34325a'), H('#24223e')]);
    K.ell(12, 11.6, 2.4, 2.2, [H('#6c6a9c'), H('#4c4a78'), H('#34325a')]);
    K.oga(12.4, 10.6, R.kri[1], 1, 1.4, R.kri[0]); K.px(10.4, 10.8, R.kri[2]); K.px(5, 11, R.kri[3]); K.px(7.4, 12.4, R.kri[4]);
    return [8, 2.4];
  },
  spindling: (K, a) => {
    // sedd framifrån: tre ben åt varje håll, väl isär
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const w = Math.sin(a + i * 2 + s) * 0.7, kx = 11 + s * (5.4 + i * 1.3), ky = [2.6, 6.2, 10][i] + w;
      K.kedja([[11 + s * 2, 8], [kx, ky], [11 + s * (9 + [0, 0.4, -1.4][i]), ky + [4, 4.4, 4.6][i] - w]], 0.5, 0.4, s < 0 ? R.lila[1] : R.lila[2]);
    }
    K.ell(11, 6.6, 4, 3.8, R.lila);
    for (const [x, y] of [[9.6, 5], [12, 4.4], [11, 6.6]]) K.px(x, y, R.kri[1]);
    K.ell(11, 10.6, 3, 2.7, R.lila);
    K.oga(9.4, 9.6, R.rod[1], 1.2, 1.4, R.rod[0]); K.oga(11.8, 9.6, R.rod[1], 1.2, 1.4, R.rod[0]);
    K.px(10, 12.6, R.vit[0], 0.8, 1.2); K.px(11.8, 12.6, R.vit[0], 0.8, 1.2);
    return [11, 3];
  },
  mal: (K, a, f) => {
    const v = [1, 0.72, 0.42, 0.72][f], w = [R.vit[0], R.vit[1], R.vit[2], R.lila[1]];
    for (const s of [-1, 1]) {
      K.ell(9.5 + s * 4, 10.6, 3 * (0.6 + v * 0.4), 2.8 * v + 0.6, [R.lila[0], R.lila[1], R.lila[2]]);
      K.ell(9.5 + s * 4.6, 6.6 - (1 - v) * 1.4, 4 * (0.6 + v * 0.4), 3.9 * v + 0.5, w);
      if (v > 0.5) { K.ell(9.5 + s * 5, 6.4, 1.4, 1.3 * v, R.lila[2]); K.px(9 + s * 5, 5.8, R.gul[1], 1, 1); }
      K.kedja([[9.5 + s * 0.6, 4], [9.5 + s * 1.6, 2], [9.5 + s * 3, 1.4]], 0.35, 0.35, R.gul[3]);
    }
    K.ell(9.5, 9, 1.9, 4.4, R.gul); K.ell(9.5, 5, 2, 1.8, R.vit);
    for (const y of [8.6, 10.6]) K.lem(8.4, y, 10.6, y, 0.4, 0.4, R.gul[3]);
    K.px(8.2, 4.6, MORK, 0.9, 1.2); K.px(10.2, 4.6, MORK, 0.9, 1.2);
    return [9.5, 3];
  },
  sporboll: (K, a, f) => {
    const s = [0, 0.5, 0, -0.5][f], c = [R.vit[0], R.vit[1], R.vit[2], H('#a88c70')];
    K.ell(5.4, 14.6 , 1.9, 1.3, [R.vit[2], R.vit[3]]); K.ell(10.6, 14.6, 1.9, 1.3, [R.vit[2], R.vit[3]]);
    K.ell(8, 9 + s, 6.6, 6 - s, c);
    K.ell(8, 3.8 + s, 2, 1, H('#5a4436')); K.lem(6, 3.4 + s, 10, 3.4 + s, 0.4, 0.4, R.vit[3]);
    for (const [x, y] of [[4, 7], [11.6, 7.4], [12, 11], [3.6, 11], [7.4, 5.8]]) K.ell(x, y + s, 0.9, 0.8, H('#c8a884'));
    K.oga(6.6, 8.6 + s, MORK, 1, 2); K.oga(10.2, 8.6 + s, MORK, 1, 2); K.px(8, 11.4 + s, R.rosa[3], 1.6, 0.8);
    K.px(5.2, 10.8 + s, R.rosa[1]); K.px(11.4, 10.8 + s, R.rosa[1]);
    if (f % 2) { K.px(6.6, 1, R.svamp[0]); K.px(9.6, 0.6, R.svamp[1]); }
    return [8, 3];
  },
  svampis: (K, a) => {
    const s = Math.sin(a);
    K.ell(5.8 + s * 1.2, 16, 1.9, 1.3, R.vit.slice(1)); K.ell(10.2 - s * 1.2, 16, 1.9, 1.3, R.vit.slice(1));
    K.ell(8, 11.8, 3.9, 4.2, R.vit);
    K.lem(4.4, 12, 3, 13.4 + s * 0.6, 0.6, 0.6, R.vit[2]); K.lem(11.6, 12, 13, 13.4 - s * 0.6, 0.6, 0.6, R.vit[2]);
    K.oga(6.8, 10.8, MORK, 1, 2); K.oga(9.8, 10.8, MORK, 1, 2); K.px(8, 13.6, R.rosa[3], 1.6, 0.7);
    K.lem(4.6, 9.2, 11.6, 9.2, 0.7, 0.7, R.vit[3]);
    K.ell(8, 6, 7, 5, R.rod, { om: (x, y) => y < 9 * K.s });
    for (const [x, y, r] of [[4.6, 5.4, 1.2], [8.4, 3.2, 1.4], [11.6, 6, 1.1], [7.4, 7.2, 0.8]]) K.ell(x, y, r, r * 0.85, [R.vit[0], R.vit[1]]);
    return [8, 2.6];
  },
  snigel: (K, a, f) => {
    const s = Math.sin(a) * 0.7;
    K.ell(2.6 - s * 0.4, 12.4, 2.4, 1, R.svamp.slice(1)); K.lem(3, 12, 13.4, 12, 1.2, 1.6, R.svamp);
    K.kedja([[13, 11.6], [15.2, 9.6], [15.6, 8]], 1.8, 1.7, R.svamp);
    K.lem(15, 7, 14.4, 3.6 + s * 0.6, 0.45, 0.45, R.svamp[2]); K.lem(16.4, 7, 17.2, 4 - s * 0.6, 0.45, 0.45, R.svamp[2]);
    K.ell(14.4, 3.2 + s * 0.6, 0.9, 0.9, R.vit[0]); K.ell(17.2, 3.6 - s * 0.6, 0.9, 0.9, R.vit[0]); K.px(14.4, 3 + s * 0.6, MORK, 0.7, 0.7); K.px(17.2, 3.4 - s * 0.6, MORK, 0.7, 0.7);
    K.ell(7.4, 7.4, 4.9, 4.7, R.jord.slice(0, 5));
    // snäckans spiral
    let fx = null; for (let i = 0; i <= 26; i++) { const v = i * 0.4 + 0.4, r = 4 - i * 0.14, x = 7.4 + Math.cos(v) * r, y = 7.6 + Math.sin(v) * r * 0.95; if (fx) K.lem(fx[0], fx[1], x, y, 0.28, 0.28, R.jord[4]); fx = [x, y]; }
    K.px(5, 4.6, R.jord[0], 1.4, 0.8); K.px(16.4, 9.4, R.svamp[3]);
    return [7.4, 3];
  },
  glodlarv: (K, a) => {
    const pt = (i) => [3 + i * 2.7, 8.4 + Math.sin(i * 1.3 - a) * 1.1];
    for (let i = 0; i < 5; i++) { const [x, y] = pt(i); K.lem(x, y + 1.6, x + Math.sin(a + i) * 0.6, 12.2, 0.4, 0.4, R.basalt[3]); }
    for (let i = 0; i < 4; i++) { const [x, y] = pt(i); K.ell(x, y, 2.4, 2.6, R.glod); }
    for (let i = 0; i < 4; i++) { const [x, y] = pt(i); K.ell(x, y - 1.3, 1.7, 1.1, R.basalt); K.px(x - 0.4, y + 0.4, R.gul[0]); }
    const [x, y] = pt(4.1); K.ell(x, y - 0.4, 2.8, 2.7, R.basalt); K.lem(x + 1.6, y + 1.4, x + 2.6, y + 2, 0.4, 0.4, R.glod[1]);
    K.oga(x + 0.6, y - 1.6, R.gul[1], 1, 1.6, R.gul[0]);
    return [x, y - 3];
  },
  magmasnigel: (K, a) => {
    const s = Math.sin(a) * 0.7, b = [R.glod[3], R.glod[4], H('#6c2420')];
    K.ell(3 - s * 0.4, 13.2, 2.6, 1.1, b); K.lem(3, 13, 15, 13, 1.2, 1.7, b); K.kedja([[15, 12.4], [17.2, 10.4], [17.4, 9]], 1.9, 1.8, b);
    K.lem(16.8, 8, 16.2, 4.6 + s * 0.6, 0.45, 0.45, R.glod[4]); K.lem(18.2, 8, 19, 5 - s * 0.6, 0.45, 0.45, R.glod[4]);
    K.ell(16.2, 4.4 + s * 0.6, 0.9, 0.9, R.gul[1]); K.ell(19, 4.8 - s * 0.6, 0.9, 0.9, R.gul[1]);
    K.ell(8.4, 8.6, 6.4, 5.4, R.basalt);
    for (const pts of [[[4, 7], [6, 8.4], [5.4, 11]], [[8, 3.6], [8.6, 6], [7.6, 8], [9, 10.6]], [[12, 5.6], [11, 8], [12.8, 10.4]], [[8.6, 6], [11, 8]]]) K.kedja(pts, 0.4, 0.4, R.glod[2]);
    for (const [x, y] of [[8.4, 6], [7.6, 8], [11, 8], [6, 8.2]]) K.px(x, y, R.gul[1]);
    K.px(5.4, 5, R.basalt[0], 1.4, 0.8);
    return [8.4, 4];
  },
  gnista: (K, a, f) => {
    const v = [0, 1.4, 2.2, 1.4][f];
    for (const s of [-1, 1]) K.ell(6.5 + s * 3.8, 6 + v * 0.6, 2, 1.4 + v * 0.4, [R.vit[0], R.kri[1], R.kri[2]]);
    K.ell(6.5, 9.4, 3.4, 3.6, R.glod.slice(1));
    K.poly([[3.4, 9], [4.4, 5], [5.2, 6], [6.5 + Math.sin(a) * 0.8, 1.6], [7.8, 6], [8.8, 4.4], [9.8, 9]], R.glod[2]);
    K.ell(6.5, 10, 2.3, 2.5, [R.gul[0], R.gul[1], R.gul[1]]); K.poly([[5.2, 9], [6.5 + Math.sin(a) * 0.5, 4.8], [7.8, 9]], R.gul[1]);
    K.px(5.4, 9.2, MORK, 0.9, 1.3); K.px(7.2, 9.2, MORK, 0.9, 1.3); K.px(6.2, 11, R.glod[4], 1, 0.6);
    return [6.5, 3];
  },
};

// ================= vakterna: fyra sorter × tre utseenden, så att alla tolv lagren har en egen vakt =================
// Pims staty (dag 24): Pims egen figur i brons med guldhalsduken kvar i guld, på en sockel
let statyBild = null;
export function staty() {
  if (statyBild) return statyBild;
  const b = pim(0, { duk: 1 }), so = sockel(), c = document.createElement('canvas'); c.width = 36; c.height = PIM.fot + 18;
  const cg = c.getContext('2d'); cg.drawImage(so, 0, PIM.fot - 1); cg.drawImage(b, 1, 0);
  const guld = new Set(R.gul), d = cg.getImageData(0, 0, 36, PIM.fot), a = d.data, brons = [0x3e2418, 0x6c3e20, 0x9c6230, 0xc88a48, 0xecba78, 0xffe8b8];
  const src = b.getContext('2d').getImageData(0, 0, Math.min(35, b.width), Math.min(PIM.fot, b.height)), q = src.data;
  for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) {
    const i = (y * src.width + x) * 4, o = (y * 36 + x + 1) * 4; if (!q[i + 3]) continue;
    if (guld.has((q[i] << 16) | (q[i + 1] << 8) | q[i + 2])) continue;
    const L = (q[i] * 0.4 + q[i + 1] * 0.45 + q[i + 2] * 0.15) / 255, n = brons[L < 0.17 ? 0 : L < 0.32 ? 1 : L < 0.44 ? 2 : L < 0.6 ? 3 : L < 0.85 ? 4 : 5];
    a[o] = n >> 16; a[o + 1] = (n >> 8) & 255; a[o + 2] = n & 255;
  }
  cg.putImageData(d, 0, 0); statyBild = c;
  return c;
}
export const vaktSort = (lager) => (Math.max(1, lager) - 1) % 3;
export function vakt(typ, f = 0, v = 0) {
  if (!VRITA[typ]) typ = 'jattemask';
  f = ((f % 4) + 4) % 4;
  return gor(`v_${typ}${f}_${v}`, 52, 46, (P) => VRITA[typ](P, f / 4 * TAU, f, v));
}
const MASKFARG = [R.rosa, [H('#e8c890'), H('#c09058'), H('#8c6038'), H('#5c3c28')], [H('#d8b0d8'), H('#a878a8'), H('#7a5080'), H('#50345c')]];
export function maskled(f = 0, v = 0) {
  return gor(`maskled${f % 2}_${v}`, 24, 22, (P) => {
    const c = MASKFARG[v]; ell(P, 12, 11, 10.5, 9.5, c);
    for (const x of [7, 12, 17]) for (let y = -9; y <= 9; y++) { const X = Math.round(x + Math.sqrt(1 - (y / 9.6) ** 2) * 2), Y = 11 + y; if (P.get(X, Y) >= 0) P.px(X, Y, c[3]); if (y < -2 && P.get(X + 1, Y) >= 0) P.px(X + 1, Y, c[0]); }
    if (v === 1) for (const x of [6, 11, 16]) { P.px(x, 2 + (x === 11 ? -1 : 1), R.vit[0]); P.px(x, 3 + (x === 11 ? -1 : 1), R.vit[2]); }
    if (v === 2) { ell(P, 11, 3.4, 5, 2, R.gras); P.px(9, 2, R.vit[0]); P.px(14, 3, R.gul[1]); }
  });
}
function gladOga(P, x, y, r, pup, arg = true) { ell(P, x, y, r, r, R.vit); P.rect(Math.round(x), Math.round(y - 1), 2, 3, pup); P.px(Math.round(x), Math.round(y - 1), R.vit[0]); if (arg) { P.linje(Math.round(x - r), Math.round(y - r - 1), Math.round(x + r), Math.round(y - r + 1), MORK); } }
const VRITA = {
  jattemask: (P, a, f, v) => {
    const c = MASKFARG[v];
    ell(P, 14, 27, 11, 12, c); for (let y = -11; y <= 11; y++) { const X = Math.round(9 + Math.sqrt(1 - (y / 12) ** 2) * 3); if (P.get(X, 27 + y) >= 0) P.px(X, 27 + y, c[3]); }
    ell(P, 27, 25, 17, 16, c);
    for (const dx of [-9, -3]) for (let y = -15; y <= 15; y++) { const X = Math.round(27 + dx + Math.sqrt(1 - (y / 16) ** 2) * 3 - 3); if (P.get(X, 25 + y) >= 0) { P.px(X, 25 + y, c[2]); if (y < -4) P.px(X + 1, 25 + y, c[0]); } }
    // gapet med tänder runt om
    const m = [6, 7.4, 8.4, 7.4][f];
    ell(P, 34, 29, 8.6, m + 1.4, c[3]); ell(P, 34, 29, 7.4, m, H('#4a1c2c')); ell(P, 34, 30.5, 4.6, m * 0.55, H('#8c2636')); ell(P, 34, 32, 2.8, Math.max(1, m * 0.3), R.rosa[1]);
    for (let i = 0; i < 10; i++) { const w = i / 10 * TAU, x = 34 + Math.cos(w) * 7, y = 29 + Math.sin(w) * (m - 0.6); lem(P, x, y, x - Math.cos(w) * 2.4, y - Math.sin(w) * 2.4, 1, 0.5, R.vit); }
    gladOga(P, 27, 16, 4, v === 1 ? H('#8c2636') : MORK); gladOga(P, 37, 15.5, 3.6, v === 1 ? H('#8c2636') : MORK);
    if (v === 1) for (const [x, y, l] of [[17, 11, -3], [23, 8, -1], [30, 7.6, 1]]) spets(P, x, y + 3, 4, 8, l, [R.vit[0], R.vit[0], R.vit[1], R.vit[2], R.vit[3]]);
    if (v === 2) { ell(P, 25, 9, 12, 4.4, R.gras); for (const [x, y] of [[15, 11], [20, 12], [26, 12], [33, 11]]) lem(P, x, y, x - 0.4, y + 3, 1, 0.6, R.gras[2]); for (const [x, y, k] of [[19, 6, R.rod], [28, 5, R.vit], [33, 8, R.gul]]) { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P.px(x + dx, y + dy, k[1]); P.px(x, y, k === R.gul ? R.rod[1] : R.gul[1]); } }
    if (v === 0) { P.px(21, 30, R.rosa[3]); P.px(20, 33, R.rosa[3]); P.px(23, 35, R.rosa[3]); lem(P, 16, 14, 20, 18, 0.6, 0.6, c[3]); }
  },
  kristallspindel: (P, a, f, v) => {
    const c = [R.lila, [H('#6c5878'), H('#443450'), H('#2c2038'), H('#1c1426')], [H('#f4f4ff'), H('#c4cce8'), H('#8c98c4'), H('#5c6494')]][v];
    const k = [R.kri, [H('#ffe4f4'), H('#ffb0d8'), H('#f070b0'), H('#c84890'), H('#8c2c6c')], [H('#ffffff'), H('#fff0c0'), H('#f6d050'), H('#e0a838'), H('#a87020')]][v];
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const w = Math.sin(a + i * 1.7 + s) * 1.2, kx = 26 + s * [15, 20, 20, 14][i], ky = [9, 16.5, 25.5, 34][i] + w;
      kedja(P, [[26 + s * 7, 23 + i], [kx, ky], [26 + s * [22, 25, 24.4, 17][i], ky + [6.5, 7.5, 8.5, 9][i] - w]], 1.3, 0.6, [c[1], c[2], c[3]]);
      P.px(Math.round(kx), Math.round(ky), k[1]);
    }
    // kristallryggen
    spets(P, 17, 20, 6, 12, -5, k); spets(P, 35, 20, 6, 12, 5, k); spets(P, 21, 18, 6, 15, -3, k); spets(P, 31, 18, 6, 15, 3, k); spets(P, 26, 17, 8, v === 2 ? 17 : 16, 0, k);
    ell(P, 26, 24, 11.5, 10, c);
    if (v === 1) { poly(P, [[23, 18], [29, 18], [26, 22]], R.rod[1]); poly(P, [[26, 21], [29.5, 26], [22.5, 26]], R.rod[1]); }
    else for (const [x, y] of [[20, 20], [31, 19], [26, 18], [23, 24], [30, 25]]) { P.px(x, y, k[1]); P.px(x + 1, y, k[3]); P.px(x, y + 1, k[2]); }
    ell(P, 26, 34, 7, 6, c);
    for (const [x, y, r] of [[23, 33, 1.7], [29, 33, 1.7], [20.8, 31, 1], [31.2, 31, 1]]) { ell(P, x, y, r, r, R.rod.slice(0, 3)); P.px(Math.floor(x - r * 0.5), Math.floor(y - r * 0.5), R.vit[0]); }
    lem(P, 23.4, 38, 22.8 + (f % 2) * 0.6, 42, 1.2, 0.6, R.vit); lem(P, 28.6, 38, 29.2 - (f % 2) * 0.6, 42, 1.2, 0.6, R.vit);
    if (v === 2) { krona(P, 26, 30); }
  },
  svampjatte: (P, a, f, v) => {
    const c = [R.svamp, [H('#e0b880'), H('#b88850'), H('#8c6038'), H('#604028')], [H('#f0c8f8'), H('#b880d8'), H('#8450b0'), H('#583480')]][v], s = Math.sin(a);
    ell(P, 20 + s * 1.6, 42, 4.6, 3, R.vit.slice(1)); ell(P, 32 - s * 1.6, 42, 4.6, 3, R.vit.slice(1));
    ell(P, 26, 32, 10, 11, R.vit);
    kedja(P, [[17, 29], [11, 33], [8, 37 + s * 2]], 2.4, 2.8, R.vit); kedja(P, [[35, 29], [41, 33], [44, 37 - s * 2]], 2.4, 2.8, R.vit);
    // skivorna under hatten
    ell(P, 26, 23, 16, 4, R.vit[3]); for (let x = 12; x < 41; x += 3) P.linje(x, 22, 26 + (x - 26) * 0.8, 26, R.vit[2]);
    // ansiktet
    P.rect(20, 28, 3, 4, MORK); P.rect(29, 28, 3, 4, MORK); P.px(20, 28, R.vit[0]); P.px(29, 28, R.vit[0]);
    P.linje(18, 26, 23, 27, R.vit[3]); P.linje(33, 26, 28, 27, R.vit[3]);
    if (v === 1) { for (let i = -4; i <= 4; i++) lem(P, 26 + i * 1.9, 34, 26 + i * 1.5 + s * 0.6, 42 - Math.abs(i) * 1.2, 1.7, 0.8, R.gras); P.rect(24, 34, 4, 1, H('#5a2234')); }
    else { ell(P, 26, 35, 3.6, 1.6 + (f % 2), H('#5a2234')); P.px(24, 34, R.vit[0]); P.px(27, 34, R.vit[0]); }
    ell(P, 18.4, 33, 1.3, 1, R.rosa[1]); ell(P, 33.6, 33, 1.3, 1, R.rosa[1]);
    // hatten
    ell(P, 26, 17, 22, 14, c, { om: (x, y) => y < 23 });
    for (const [x, y, r] of [[13, 15, 2.6], [23, 8, 3.2], [35, 11, 2.8], [28, 17, 2.2], [42, 18, 2], [18, 20, 1.6], [7.5, 20, 1.6], [36, 20, 1.4]]) ell(P, x, y, r, r * 0.8, v === 1 ? R.gras.slice(0, 3) : [c[0], R.vit[0], R.vit[1]]);
    if (v === 2) krona(P, 26, 6);
    if (v === 0) for (const [x, y] of [[5, 28], [46, 27], [10, 24]]) P.px(x, y - (f % 3), c[1]);
  },
  glodkung: (P, a, f, v) => {
    const b = [R.basalt, [H('#b0a8a8'), H('#807878'), H('#5a5458'), H('#3a363c')], R.basalt][v];
    if (v === 2) {   // Kärnhjärtat: ett glödande hjärta i ett sprucket stenskal, på korta stenben
      const pu = [0, 0.6, 1.2, 0.6][f];
      for (const [x, s] of [[14, 1], [22, -1], [31, 1], [39, -1]]) { lem(P, x, 34, x + Math.sin(a + s) * 1.2, 43, 2.6, 2.2, b); }
      ell(P, 15.5, 18, 12, 12, b); ell(P, 36.5, 18, 12, 12, b); poly(P, [[4.6, 22], [47.4, 22], [26, 43]], (x, y) => (x < 22 ? b[1] : x < 32 ? b[2] : b[3])); ell(P, 26, 24, 14, 11, b);
      ell(P, 19.5, 20, 7 + pu, 7 + pu, R.glod); ell(P, 32.5, 20, 7 + pu, 7 + pu, R.glod); poly(P, [[13 - pu, 23], [39 + pu, 23], [26, 36 + pu]], (x, y) => (x < 25 ? R.glod[2] : R.glod[3]));
      ell(P, 22, 21, 5, 5, R.gul.slice(0, 3)); ell(P, 30, 21, 5, 5, R.gul.slice(0, 3)); poly(P, [[17.6, 23], [34.4, 23], [26, 31]], R.gul[1]);
      P.rect(21, 20, 3, 4, MORK); P.rect(29, 20, 3, 4, MORK); P.px(21, 20, R.vit[0]); P.px(29, 20, R.vit[0]); P.linje(19, 17, 24, 19, MORK); P.linje(33, 17, 28, 19, MORK); P.rect(24, 27, 4, 1, R.glod[4]);
      for (const pts of [[[8, 12], [10, 17], [7, 22]], [[43, 12], [41, 18], [45, 22]], [[26, 38], [25, 41]], [[15, 32], [13, 28]], [[37, 31], [39, 28]]]) kedja(P, pts, 0.7, 0.6, R.glod[2]);
      for (const [x, h] of [[15, 6], [26, 5], [37, 6]]) spets(P, x, 9 + (x === 26 ? 4 : 0), 4, h, (x - 26) * 0.12, [R.glod[0], R.glod[1], R.glod[2], R.glod[3], R.glod[4]]);
      return;
    }
    for (let i = 0; i < 3; i++) { const s = Math.sin(a + i * 2.1) * 1.8, x = 12 + i * 9; kedja(P, [[x, 32], [x - 3, 36], [x - 4 + s, 43]], 1.8, 1, [b[2], b[3]]); kedja(P, [[x + 3, 32], [x + 6, 36], [x + 6 - s, 43]], 1.6, 1, b[3]); }
    ell(P, 38, 28, 9, 9, b);
    // hornen
    kedja(P, [[41, 21], [46, 15], [45, 7 - (f % 2)]], 2.4, 0.8, v ? R.vit : R.glod); if (v) kedja(P, [[36, 20], [37, 13], [33, 7 - (f % 2)]], 2.2, 0.8, R.vit); else lem(P, 45, 24, 50, 20, 1.4, 0.7, R.glod.slice(1));
    ell(P, 20, 23, 18, 15, b);
    // skalets skarv och glödande sprickor
    kedja(P, [[22, 8], [24, 22], [22, 37]], 0.8, 0.8, R.glod[3]);
    for (const pts of [[[8, 14], [12, 19], [9, 26], [13, 31]], [[12, 19], [18, 21]], [[30, 13], [28, 20], [33, 27], [30, 32]], [[28, 20], [24, 22]]]) kedja(P, pts, 0.7, 0.6, v ? R.glod[3] : R.glod[2]);
    for (const [x, y] of [[12, 19], [28, 20], [23, 15], [24, 28], [9, 26]]) { P.px(x, y, R.gul[1]); P.px(x + 1, y, R.gul[0]); }
    P.rect(39, 25, 3, 3, R.gul[1]); P.px(39, 25, R.gul[0]); P.linje(37, 23, 43, 25, b[3]); P.rect(40, 26, 1, 2, R.rod[3]);
    kedja(P, [[43, 33], [47, 34], [47, 31]], 1, 0.6, R.vit); P.linje(38, 33, 42, 34, R.glod[2]);
    if (v === 1) for (const [x, y] of [[8, 9], [16, 6], [30, 7]]) P.px(x, y - f, R.sten[1]);
  },
};

// ================= plock och skott =================
function karnaGl(P, cx, cy, r) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const s = Math.abs(x) + Math.abs(y); if (s > r) continue; P.px(cx + x, cy + y, s === r && x + y > 0 ? R.gul[3] : x <= 0 && y <= 0 ? (x === 0 || y === 0 ? R.gul[1] : R.gul[0]) : x > 0 && y > 0 ? R.gul[2] : x + y < 0 ? R.gul[0] : R.gul[1]); } }
export function glimmer(storlek = 0, f = 0) {
  return gor(`gl${storlek}${f % 3}`, 11, 11, (P) => { karnaGl(P, 5, 5, [1, 2, 4][storlek]); if (f % 3 === 1) { P.px(5 - [0, 1, 2][storlek], 5 - [1, 1, 2][storlek], R.vit[0]); if (storlek === 2) P.px(4, 3, R.vit[0]); } });
}
export function hjartmat() { return gor('mat', 14, 14, (P) => { ell(P, 7, 10, 2.4, 3, R.vit); ell(P, 7, 5.6, 5.6, 4.2, R.rod, { om: (x, y) => y < 8 }); for (const [x, y, r] of [[4.4, 5, 1], [8, 3.4, 1.2], [10, 6.2, 0.9]]) ell(P, x, y, r, r, R.vit[0]); P.px(6, 10, MORK); P.px(8, 10, MORK); }); }
function kistRita(P, x, y, w, h, oppen) {   // en träkista med välvt lock och mässingsband
  const lh = Math.round(h * 0.42), by = y + lh;
  P.rect(x, by, w, h - lh, R.tra[2]); P.rect(x, by + Math.round((h - lh) / 2), w, 1, R.tra[3]); P.rect(x, y + h - 1, w, 1, R.tra[4]); P.rect(x, by, w, 1, R.tra[4]);
  const ly = oppen ? y - Math.round(lh * 0.5) : y;
  P.rect(x + 1, ly, w - 2, 1, R.tra[0]); P.rect(x, ly + 1, w, lh - 1, R.tra[1]); P.rect(x, ly + lh - 1, w, 1, R.tra[3]);
  if (oppen) { P.rect(x + 1, ly + lh, w - 2, by - ly - lh + 1, R.natt[3]); for (let i = 1; i < w - 2; i += 2) { P.px(x + i, by - 1, R.gul[1]); P.px(x + i + 1, by - (i % 4 === 1 ? 2 : 1), R.gul[0]); } }
  for (const bx of [x + 1, x + w - 3]) { P.rect(bx, ly, 2, lh, R.gul[2]); P.rect(bx, by, 2, h - lh, R.gul[2]); P.rect(bx, ly, 1, lh, R.gul[1]); P.rect(bx, by, 1, h - lh, R.gul[1]); }
  const m = x + Math.floor(w / 2) - 1; P.rect(m, by - 1, 3, Math.max(3, Math.round(h * 0.28)), R.gul[1]); P.px(m, by - 1, R.gul[0]); P.px(m + 1, by + 1, MORK);
}
export function kista(f = 0) { return gor(`kista${f % 2}`, 14, 14, (P) => kistRita(P, 1, f % 2 ? 4 : 3, 12, f % 2 ? 9 : 10, f % 2 === 1)); }
export function magnet() { return gor('magnet', 13, 13, (P) => { for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const d = Math.hypot(x - 6, y - 5.4); if ((d <= 5 && d >= 2 && y <= 5) || (y > 5 && y < 11 && ((x >= 1 && x <= 3) || (x >= 9 && x <= 11)))) P.px(x, y, y >= 9 ? R.vit[x % 8 === 1 ? 0 : 1] : d > 4.2 && x < 7 && y < 6 ? R.rod[0] : x > 9 ? R.rod[2] : R.rod[1]); } P.px(6, 9, R.gul[1]); P.px(6, 12, R.gul[1]); }); }
export function kisel() { return gor('kisel', 7, 7, (P) => { ell(P, 3.5, 3.5, 2.6, 2.4, R.sten.slice(0, 4)); }); }
export function skarva(vinkel) {
  const v = Math.round(((vinkel % TAU) + TAU) / (Math.PI / 4)) % 8;
  return gor(`skarva${v}`, 11, 11, (P) => {
    const dx = Math.cos(v * Math.PI / 4), dy = Math.sin(v * Math.PI / 4);
    lem(P, 5.5 - dx * 3.4, 5.5 - dy * 3.4, 5.5 + dx * 1.6, 5.5 + dy * 1.6, 0.7, 1.5, R.kri.slice(0, 4)); lem(P, 5.5 + dx * 1.6, 5.5 + dy * 1.6, 5.5 + dx * 4, 5.5 + dy * 4, 1.2, 0.5, R.kri[0]);
  });
}
export function malSkott(f = 0) { return gor(`malsk${f % 2}`, 11, 10, (P) => { const v = f % 2; for (const s of [-1, 1]) ell(P, 5.5 + s * 2.6, 4 + v, 2, 2.4 - v, [R.vit[0], R.gul[0], R.gul[1]]); ell(P, 5.5, 5.4, 1.2, 2.6, R.glod.slice(1, 4)); P.px(5, 3, R.gul[0]); }); }
export function stjarna(f = 0) { return gor(`stj${f % 2}`, 11, 11, (P) => { const n = f % 2 ? 4 : 3; for (let i = 0; i <= n; i++) for (const [x, y] of [[i, 0], [-i, 0], [0, i], [0, -i]]) P.px(5 + x, 5 + y, i < 2 ? R.vit[0] : R.gul[1]); for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) P.px(5 + x, 5 + y, R.gul[0]); }); }
export function vaktSkott() { return gor('vsk', 11, 11, (P) => { ell(P, 5.5, 5.5, 4, 4, R.kri.slice(1)); P.px(4, 3, R.vit[0]); P.px(3, 4, R.vit[0]); P.px(4, 4, R.kri[0]); }); }
export function glodSkott() { return gor('gsk', 11, 11, (P) => { ell(P, 5.5, 5.5, 4, 4, R.glod); ell(P, 5, 5, 2, 2, R.gul[0]); P.px(4, 4, R.vit[0]); }); }
export function rotTagg(f = 0) {
  return gor(`rottagg${f % 2}`, 15, 15, (P) => {
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + (f % 2) * 0.5; lem(P, 7.5, 7.5, 7.5 + Math.cos(a) * 6, 7.5 + Math.sin(a) * 6, 1.6, 0.5, [R.tra[0], R.tra[1], R.tra[3]]); }
    ell(P, 7.5, 7.5, 3.6, 3.6, R.tra.slice(0, 4)); P.px(8, 8, R.tra[4]); P.px(6, 8, R.tra[3]); P.px(9, 4, R.gras[1]);
  });
}
// den fallande stenen (raset)
export function rasSten() { return gor('rassten', 14, 13, (P) => { ell(P, 7, 6.6, 5.6, 5, R.sten); ell(P, 9.4, 8.6, 2.6, 2.2, R.sten.slice(1)); P.linje(5, 4, 7, 7, R.sten[3]); P.px(7, 8, R.sten[3]); P.px(4, 3, R.vit[0]); }); }
// tummens styrknopp
export function spakKnopp() { return gor('spakknopp', 16, 16, (P) => { ell(P, 8, 8, 6.6, 6.6, R.tra); ell(P, 8, 7.6, 4, 4, R.gul.slice(0, 3)); }); }
// jordhögen där någon gräver ner sig, 26×12
export function jordhog(f = 0) { return gor(`hog${f % 2}`, 28, 13, (P) => { ell(P, 14, 11, 12.5, 7, R.jord.slice(0, 5), { om: (x, y) => y < 12 }); for (const [x, y] of [[7, 8], [12, 6], [18, 7], [21, 10], [10, 10]]) ell(P, x, y, 1.8, 1.3, R.jord.slice(1, 4)); if (f % 2) { ell(P, 5, 3, 1.2, 1, R.jord[1]); ell(P, 22, 2.4, 1.2, 1, R.jord[2]); } else { ell(P, 8, 1.6, 1, 1, R.jord[2]); ell(P, 19, 3, 1.2, 1, R.jord[1]); } }); }

// ================= köpbilderna (40×30): vad man faktiskt får =================
function glimHog(P, cx, by, n) { for (let i = 0; i < n; i++) { const rad = i < Math.ceil(n * 0.6) ? 0 : 1, k = rad ? i - Math.ceil(n * 0.6) : i, m = rad ? n - Math.ceil(n * 0.6) : Math.ceil(n * 0.6); karnaGl(P, Math.round(cx + (k - (m - 1) / 2) * 5), by - rad * 4, 3); } }
function storBagge(P, x, y, typ) { const T = { ...P, w: P.w, px: (a, b, c, d) => P.px(a + x, b + y, c, d), get: (a, b) => P.get(a + x, b + y), rect: (a, b, w, h, c) => P.rect(a + x, b + y, w, h, c) }; baggeRita(skalad(T, 1.6), typ, 0); }
export function borrStor(P, x, y, farg) {   // en borr snett uppåt
  const dx = Math.cos(-0.6), dy = Math.sin(-0.6), b = farg, n = b.length - 1;
  lem(P, x, y, x + dx * 9, y + dy * 9, 3.2, 3.2, R.tra); lem(P, x + dx * 2, y + dy * 2, x + dx * 2.4 + 3, y + 5, 1.6, 1.8, R.tra.slice(1));
  lem(P, x + dx * 10, y + dy * 10, x + dx * 11.4, y + dy * 11.4, 4.4, 4.4, R.gul);
  for (let i = 0; i < 40; i++) { const t = i / 40, r = 4 * (1 - t) + 0.5; for (let j = -8; j <= 8; j++) { const o = j / 8 * r, X = x + dx * (12 + t * 15) - dy * o, Y = y + dy * (12 + t * 15) + dx * o, sp = Math.floor(t * 9 + j / 8 * 0.9) % 2; P.px(X, Y, sp ? b[n - 1] : j < -2 ? b[0] : j < 3 ? b[1] : b[2]); } }
}
export function kopBild(k) {
  return gor(`kopbild_${k}`, 40, 30, (P) => {
    if (k === 'gravarlada') {
      P.rect(3, 16, 24, 13, R.tra[2]); for (const y of [16, 20, 24]) { P.rect(3, y, 24, 1, R.tra[1]); P.rect(3, y + 3, 24, 1, R.tra[3]); }
      for (const x of [3, 25]) { P.rect(x, 15, 2, 14, R.tra[1]); P.rect(x + 1, 15, 1, 14, R.tra[3]); P.px(x, 17, R.gul[1]); P.px(x, 26, R.gul[1]); }
      storBagge(P, 3, -1, 'glodis'); glimHog(P, 33, 25, 3);
    } else if (k === 'dubbelbod') {
      for (const [x, y, rx] of [[12, 11, 10.5], [28, 13, 10]]) { lem(P, x, y + 4, x, 26, 3, 3.6, R.vit); P.rect(x - 1, 21, 3, 4, R.tra[3]); P.px(x + 1, 23, R.gul[1]); ell(P, x, y, rx, 8, x < 20 ? R.rod : R.svamp, { om: (a, b) => b < y + 4 }); for (const [dx, dy, r] of [[-5, -1, 1.6], [0, -5, 1.8], [5, -1, 1.5]]) ell(P, x + dx, y + dy, r, r * 0.8, [R.vit[0], R.vit[1]]); }
      glimHog(P, 20, 26, 2);
    } else if (k === 'kristallborr') { borrStor(P, 8, 22, R.kri); for (const [x, y] of [[34, 16], [37, 4], [22, 4]]) { P.px(x, y, R.kri[0]); P.px(x + 1, y, R.kri[2]); P.px(x, y + 1, R.kri[2]); P.px(x - 1, y, R.kri[1]); P.px(x, y - 1, R.kri[1]); }
    } else if (k === 'allt') { borrStor(P, 18, 16, R.kri); kistRita(P, 10, 11, 26, 18, true); glimHog(P, 23, 15, 3); storBagge(P, -1, 12, 'glodis');
    } else if (k === 'skattkista') { kistRita(P, 7, 5, 26, 19, true); glimHog(P, 20, 9, 4); glimHog(P, 20, 26, 7);
    } else { ell(P, 20, 19, 11, 9.5, R.jord.slice(0, 5)); poly(P, [[14, 5], [26, 5], [23, 11], [17, 11]], R.jord[1]); P.rect(15, 10, 10, 2, R.rod[1]); P.rect(15, 11, 10, 1, R.rod[2]); lem(P, 24, 12, 27, 16, 0.8, 0.6, R.rod[1]); glimHog(P, 20, 5, 3); karnaGl(P, 20, 20, 4); glimHog(P, 33, 26, 2); }
  });
}

// ================= ikoner (14×14) för val, butik och knappar =================
export function ikon(namn) {
  const I = ICON[namn] || NYIKON[namn];
  return gor(`ik_${namn}`, 14, 14, (P) => { if (I) I(P); else ell(P, 7, 7, 5, 5, R.sten); });
}
const borrIkon = (b) => (P) => { const n = b.length - 1; lem(P, 2.8, 11.4, 5.4, 8.8, 1.9, 1.9, R.tra); lem(P, 6, 8, 6.6, 7.4, 2.6, 2.6, R.gul); for (let i = 0; i < 14; i++) { const t = i / 14, r = 2.5 * (1 - t) + 0.3; for (let j = -4; j <= 4; j++) { const o = j / 4 * r; P.px(7.4 + t * 5.2 + o * 0.7, 6.8 - t * 5.2 + o * 0.7, Math.floor(t * 6 + 0.4) % 2 ? b[n - 1] : j < 0 ? b[0] : b[1]); } } };
const ruta = (P, x, y, w, h, c) => { P.rect(x, y, w, h, c[1]); P.rect(x, y, w, 1, c[0]); P.rect(x, y + h - 1, w, 1, c[2]); };
const ICON = {
  borr: borrIkon(R.sten), borr_stal: borrIkon(R.sten), borr_rot: borrIkon(R.svamp), borr_glod: borrIkon(R.glod), borr_kristall: borrIkon(R.kri), borr_ben: borrIkon(R.puts),
  lampa: (P) => { P.rect(1, 9, 9, 2, R.jord[3]); P.rect(1, 9, 9, 1, R.jord[1]); ell(P, 5.6, 6.6, 3.8, 3.8, R.gul.slice(1)); ell(P, 6.6, 6.6, 2.3, 2.4, [H('#fffbe0'), R.gul[0], R.gul[1]]); for (const [x, y] of [[11, 3], [12, 6], [11, 9]]) { P.px(x, y, R.gul[0]); P.px(x - 1, y, R.gul[1]); } },
  sten: (P) => { lem(P, 7, 12, 7, 8, 1.2, 1.1, R.tra); lem(P, 7, 8, 3, 3.4, 1.1, 0.9, R.tra); lem(P, 7, 8, 11, 3.4, 1.1, 0.9, R.tra.slice(1)); P.linje(3, 3, 7, 5, R.rod[2]); P.linje(11, 3, 7, 5, R.rod[2]); ell(P, 7, 4.4, 2.1, 2, R.sten.slice(0, 4)); },
  rotter: (P) => { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ell(P, 7 + Math.cos(a) * 3.8, 7 + Math.sin(a) * 3.8, 1.3, 1.3, [R.tra[0], R.tra[1], R.tra[3]]); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; P.px(7 + Math.cos(a) * 5.7, 7 + Math.sin(a) * 5.7, R.tra[i > 0 && i < 5 ? 3 : 1]); } P.px(4, 4, R.gras[1]); P.px(10, 9, R.gras[2]); },
  skalv: (P) => { P.rect(1, 8, 12, 5, R.jord[3]); P.rect(1, 8, 12, 1, R.jord[0]); P.rect(1, 9, 12, 1, R.jord[2]); P.linje(7, 8, 5, 10, MORK); P.linje(5, 10, 8, 12, MORK); P.px(9, 10, MORK); P.px(10, 9, MORK); ell(P, 3.4, 4.6, 1.7, 1.5, R.sten); ell(P, 7.4, 3, 2, 1.7, R.sten); ell(P, 11, 5, 1.6, 1.4, R.sten); },
  sporer: (P) => { ell(P, 5, 8, 3.7, 3.5, R.svamp); ell(P, 9.6, 5, 2.8, 2.7, R.svamp); ell(P, 10, 10.4, 2, 1.9, R.svamp); P.px(4, 3, R.svamp[1]); P.px(12, 8, R.svamp[1]); },
  malar: (P) => { for (const s of [-1, 1]) { ell(P, 7 + s * 3, 9.4, 2.2, 2.2, R.lila); ell(P, 7 + s * 3.4, 5.6, 2.9, 3, [R.vit[0], R.vit[1], R.vit[2], R.lila[1]]); P.px(6.6 + s * 3.4, 5, R.lila[2]); P.px(7 + s * 1.6, 1, R.gul[2]); } ell(P, 7, 7, 1.1, 4, R.gul); },
  kristall: (P) => { spets(P, 3.6, 12, 3, 6, -1.4); spets(P, 10.6, 12, 3, 7, 1.2); spets(P, 7, 12, 4, 11, 0); },
  hjarta: (P) => { ell(P, 4.6, 5.2, 3.3, 3.2, R.rod); ell(P, 9.4, 5.2, 3.3, 3.2, R.rod.slice(1)); poly(P, [[1.6, 6.4], [12.4, 6.4], [7, 12.6]], (x, y) => (x < 7 ? R.rod[1] : y > 9 || x > 9 ? R.rod[2] : R.rod[1])); P.rect(5, 4, 5, 3, R.rod[1]); P.px(3, 3, R.vit[0]); P.px(4, 3, R.rod[0]); P.px(3, 4, R.rod[0]); },
  tassar: (P) => { ell(P, 7, 9, 3.8, 3.2, R.hud); for (const [x, y] of [[2.6, 6], [5.4, 3.4], [8.8, 3.4], [11.4, 6]]) { ell(P, x, y, 1.4, 1.6, R.hud); P.px(x, y - 2, R.vit[0]); } ell(P, 7, 9.4, 1.8, 1.4, R.rosa.slice(0, 3)); },
  magnet: (P) => { ell(P, 5, 7.4, 4.2, 3.9, R.pals); ell(P, 8, 8.4, 2.6, 2, R.buk); ell(P, 10.8, 7.4, 1.7, 1.7, R.rosa); P.rect(6, 5, 1, 2, MORK); karnaGl(P, 11, 2, 1); karnaGl(P, 2, 2, 1); },
  kraft: (P) => { kedja(P, [[3, 11], [7, 11], [9.6, 8.4]], 2, 2, R.pals); lem(P, 9.6, 8, 8.4, 4.4, 1.9, 1.8, R.pals); ell(P, 6.6, 7.6, 2.5, 2.2, R.pals); ell(P, 7.6, 3.4, 2.3, 2, R.hud); },
  takt: (P) => { P.rect(5, 0, 4, 2, R.gul[2]); P.rect(5, 0, 4, 1, R.gul[0]); ell(P, 7, 7.6, 5.6, 5.6, R.gul); ell(P, 7, 7.6, 4.1, 4.1, [R.vit[0], R.vit[0], R.vit[1]]); P.linje(7, 7, 7, 4, MORK); P.linje(7, 7, 9, 8, R.rod[2]); },
  pansar: (P) => { poly(P, [[2, 2], [12, 2], [12, 7], [7, 13], [2, 7]], (x, y) => (x < 7 ? (y < 4 ? R.tra[0] : R.tra[1]) : y > 7 ? R.tra[3] : R.tra[2])); P.rect(2, 2, 10, 1, R.gul[2]); P.linje(7, 3, 7, 11, R.tra[3]); ell(P, 7, 6, 1.6, 1.6, R.gul); },
  lykta: (P) => { P.linje(5, 1, 8, 1, R.sten[3]); P.px(4, 2, R.sten[3]); P.px(9, 2, R.sten[3]); P.rect(4, 3, 6, 1, R.sten[2]); P.rect(3, 4, 8, 1, R.sten[1]); P.rect(4, 5, 6, 6, R.gul[1]); P.rect(5, 6, 3, 4, R.gul[0]); P.px(6, 7, R.vit[0]); P.rect(4, 5, 1, 6, R.sten[3]); P.rect(9, 5, 1, 6, R.sten[3]); P.rect(3, 11, 8, 2, R.sten[2]); P.rect(3, 11, 8, 1, R.sten[1]); },
  laka: (P) => { ell(P, 6, 8.4, 4.4, 4, R.vit, { om: (x, y) => y > 5 }); ell(P, 6, 6.2, 4, 1.3, R.gras[2]); P.px(4, 6, R.gras[0]); P.px(7, 6, R.gras[0]); lem(P, 10, 7.6, 11.4, 8.6, 0.9, 0.9, R.vit[2]); lem(P, 11.4, 8.6, 10, 10.2, 0.9, 0.8, R.vit[2]); P.px(4, 3, R.vit[1]); P.px(5, 2, R.vit[1]); P.px(7, 3, R.vit[1]); P.px(8, 2, R.vit[1]); },
  tur: (P) => { lem(P, 7, 7, 9.4, 12.4, 0.8, 0.7, R.gras[3]); for (const [x, y] of [[4.4, 4.4], [9.4, 4.4], [4.4, 9], [9.4, 9]]) ell(P, x, y, 2.6, 2.5, R.gras.slice(0, 4)); P.px(7, 7, R.gras[3]); P.px(6, 6, R.gras[4]); },
  glimmer: (P) => { karnaGl(P, 7, 7, 5); P.px(5, 5, R.vit[0]); P.px(4, 6, R.vit[0]); },
  svit: (P) => { poly(P, [[2.4, 9], [3.4, 4.6], [5, 6], [6.6, 0.6], [9.4, 4.4], [10.4, 3.4], [11.8, 9]], (x) => (x < 5 ? R.glod[1] : R.glod[2])); ell(P, 7, 9, 4.8, 4, R.glod.slice(1)); ell(P, 7, 10, 2.6, 2.6, R.gul.slice(0, 3)); poly(P, [[5, 10], [7, 5], [9, 10]], R.gul[1]); P.px(6, 10, R.vit[0]); },
  gava: (P) => { ruta(P, 2, 6, 10, 7, [R.rod[0], R.rod[1], R.rod[3]]); ruta(P, 1, 4, 12, 3, [R.rod[0], R.rod[1], R.rod[2]]); P.rect(6, 4, 2, 9, R.gul[1]); P.rect(6, 4, 1, 9, R.gul[0]); ell(P, 4.4, 2.6, 2, 1.4, R.gul); ell(P, 9.6, 2.6, 2, 1.4, R.gul); P.px(4, 2, R.rod[3]); P.px(9, 2, R.rod[3]); P.rect(6, 2, 2, 2, R.gul[2]); },
  butik: (P) => { P.rect(2, 7, 10, 6, R.puts[1]); P.rect(2, 7, 2, 6, R.puts[0]); P.rect(5, 8, 4, 5, R.tra[3]); P.rect(5, 8, 4, 1, R.tra[1]); P.px(10, 9, R.gul[1]); for (let i = 0; i < 6; i++) { P.rect(1 + i * 2, 2, 2, 4, i % 2 ? R.vit[0] : R.rod[1]); P.rect(1 + i * 2, 6, 2, 1, i % 2 ? R.vit[2] : R.rod[2]); } P.rect(1, 1, 12, 1, R.tra[1]); },
  karta: (P) => { poly(P, [[1, 3], [5, 1], [9, 3], [13, 1], [13, 11], [9, 13], [5, 11], [1, 13]], (x) => (x < 5 ? R.puts[0] : x < 9 ? R.puts[1] : R.puts[0])); P.linje(3, 9, 6, 6, R.jord[3]); P.px(8, 8, R.jord[3]); P.linje(10, 5, 12, 7, R.rod[1]); P.linje(12, 5, 10, 7, R.rod[1]); },
  vanner: (P) => { ell(P, 9.8, 8, 3.2, 4, R.jord.slice(0, 4)); ell(P, 4.6, 8.6, 3.8, 4.2, R.pals); P.rect(2, 11, 5, 2, R.rod[1]); P.rect(9, 11, 4, 2, R.kri[3]); P.px(5, 7, MORK); P.px(3, 7, MORK); ell(P, 4.6, 9.4, 1.2, 0.9, R.rosa[1]); P.px(10, 7, MORK); P.px(12, 7, MORK); P.px(11, 9, R.rosa[1]); P.rect(3, 4, 3, 1, R.gul[1]); },
  bok: (P) => { ruta(P, 2, 1, 10, 12, [R.rod[0], R.rod[2], R.rod[3]]); P.rect(2, 1, 2, 12, R.rod[3]); P.rect(4, 11, 8, 1, R.vit[0]); ell(P, 8, 6, 2.2, 2.6, R.gul); P.linje(8, 4, 8, 8, R.gul[3]); P.px(5, 4, R.gul[1]); P.px(10, 4, R.gul[1]); },
  install: (P) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; ell(P, 7 + Math.cos(a) * 4.8, 7 + Math.sin(a) * 4.8, 1.4, 1.4, R.sten); } ell(P, 7, 7, 4.6, 4.6, R.sten); ell(P, 7, 7, 1.9, 1.9, R.jord[5]); },
  paus: (P) => { for (const x of [3, 8]) { P.rect(x, 2, 3, 10, R.vit[0]); P.rect(x + 2, 3, 1, 9, R.vit[2]); P.rect(x, 11, 3, 1, R.vit[2]); } },
  topp: (P) => { for (const s of [-1, 1]) { P.rect(7 + s * 5 - (s > 0 ? 1 : 0), 3, 1, 3, R.gul[2]); P.px(7 + s * 4 - (s > 0 ? 1 : 0), 6, R.gul[2]); P.px(7 + s * 4 - (s > 0 ? 1 : 0), 2, R.gul[2]); } ell(P, 7, 3.6, 3.6, 5, R.gul, { om: (x, y) => y >= 1 }); P.rect(3, 1, 8, 1, R.gul[0]); P.rect(6, 8, 2, 2, R.gul[2]); ruta(P, 4, 10, 6, 3, [R.tra[1], R.tra[2], R.tra[4]]); P.px(5, 3, R.vit[0]); P.px(5, 4, R.vit[0]); },
  dagens: (P) => { ruta(P, 1, 2, 12, 11, [R.vit[0], R.vit[0], R.vit[2]]); ruta(P, 1, 2, 12, 4, [R.rod[0], R.rod[1], R.rod[2]]); for (const x of [3, 9]) { P.rect(x, 0, 2, 4, R.sten[1]); P.px(x + 1, 3, R.sten[3]); } for (let y = 7; y < 12; y += 2) for (let x = 3; x < 12; x += 2) P.px(x, y, R.vit[3]); karnaGl(P, 8, 9, 2); },
  las: (P) => { for (let y = 1; y < 7; y++) for (let x = 3; x < 11; x++) { const d = Math.hypot(x - 6.5, y - 4.4); if ((y < 5 && d < 3.9 && d > 1.9) || (y >= 4 && (x === 3 || x === 4 || x === 9 || x === 10))) P.px(x, y, x < 6 ? R.sten[0] : R.sten[2]); } P.rect(2, 6, 10, 7, R.gul[2]); P.rect(2, 6, 10, 1, R.gul[0]); P.rect(2, 7, 2, 5, R.gul[1]); P.rect(2, 12, 10, 1, R.gul[3]); P.rect(6, 8, 2, 2, MORK); P.px(6, 10, MORK); P.px(7, 10, MORK); },
  bock: (P) => { lem(P, 2.6, 7.4, 5.4, 10.4, 1.3, 1.3, R.gras.slice(0, 4)); lem(P, 5.4, 10.4, 11.4, 3.4, 1.3, 1.3, R.gras.slice(0, 4)); },
  ljud: (P) => { P.rect(1, 5, 4, 4, R.vit[1]); poly(P, [[4, 5], [8, 1], [8, 13], [4, 9]], R.vit[0]); for (const [x, y] of [[10, 5], [10, 6], [10, 7], [10, 8], [12, 3], [12, 4], [12, 5], [12, 6], [12, 7], [12, 8], [12, 9], [12, 10]]) P.px(x, y, R.vit[1]); },
  hem: (P) => { P.rect(3, 6, 8, 7, R.puts[1]); P.rect(3, 6, 2, 7, R.puts[0]); poly(P, [[7, 0.4], [13.4, 7], [0.6, 7]], (x, y) => ((x + y) % 3 ? (x < 7 ? R.tak[0] : R.tak[1]) : R.tak[2])); P.rect(6, 9, 3, 4, R.tra[3]); P.px(8, 11, R.gul[1]); },
  fler: (P) => { for (const [x, y, c] of [[1, 1, R.rod], [8, 1, R.kri.slice(1)], [1, 8, R.gras], [8, 8, R.gul]]) { P.rect(x, y, 5, 5, c[1]); P.rect(x, y, 5, 1, c[0]); P.rect(x, y, 1, 5, c[0]); P.rect(x, y + 4, 5, 1, c[2]); } },
  dela: (P) => { lem(P, 3.4, 7, 10.4, 3.4, 0.7, 0.7, R.vit[1]); lem(P, 3.4, 7, 10.4, 10.6, 0.7, 0.7, R.vit[1]); for (const [x, y] of [[3.4, 7], [10.4, 3.2], [10.4, 10.8]]) ell(P, x, y, 2.3, 2.3, R.kri.slice(1)); },
  bagge: (P) => baggeRita(skalad(P, 0.85), 'glodis', 0),
  // miljöerna på lagerkartan
  mi_rot: (P) => { kedja(P, [[3, 0], [4, 5], [2.4, 9]], 1.4, 0.6, R.tra); kedja(P, [[4, 4], [8, 7], [8, 12.6]], 1.3, 0.6, R.tra); kedja(P, [[10, 0], [10, 4], [12, 8]], 1.3, 0.6, R.tra.slice(1)); P.px(6, 10, R.gras[1]); P.px(5, 11, R.gras[2]); },
  mi_kri: (P) => { spets(P, 3.6, 12, 3, 6, -1.4); spets(P, 10.6, 12, 3, 7, 1.2); spets(P, 7, 12, 4, 11, 0); },
  mi_svp: (P) => { lem(P, 5, 7, 5, 12, 1.1, 1.4, R.vit); ell(P, 5, 5.4, 4.2, 3.6, R.svamp, { om: (x, y) => y < 7 }); lem(P, 10.6, 9, 10.6, 12, 0.8, 1, R.vit); ell(P, 10.6, 8.6, 2.4, 2, R.svamp, { om: (x, y) => y < 9 }); P.px(4, 4, R.vit[0]); P.px(7, 5, R.vit[0]); },
  mi_glo: (P) => ICON.svit(P),
};

// ================= appikonen (32×32 bildpunkter, ×32 = 1024) och startbilden =================
// Pim med pannlampan tänd i en mörk gång, en kristall och en svamp i skenet. Samma bildpunktsstorlek på allt.
export function ikonBild() {
  return gor('appikon', 32, 32, (P) => {
    P.rect(0, 0, 32, 32, R.natt[3]);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 19, y - 12);
      if (d < 18) P.px(x, y, d < 9 ? H('#ffe0a0') : d < 13 ? R.jord[0] : d < 16 ? R.jord[2] : R.jord[4]);
    }
    P.rect(0, 28, 32, 4, R.jord[3]); P.rect(0, 28, 32, 1, R.jord[0]); for (const x of [4, 12, 21, 27]) P.px(x, 30, R.jord[4]);
    spets(P, 28, 28, 4, 11, 1.4); spets(P, 25, 28, 3, 6, -0.6);
    lem(P, 3, 24, 3, 28, 0.9, 1.1, R.vit); ell(P, 3, 23, 3, 2.4, R.svamp, { om: (x, y) => y < 25 });
    const b = pim(0), t = b.getContext('2d').getImageData(0, 0, b.width, b.height).data;
    for (let y = 0; y < b.height; y++) for (let x = 0; x < b.width; x++) { const i = (y * b.width + x) * 4; if (t[i + 3] < 128) continue; P.px(x - 2, 4 + y, (t[i] << 16) | (t[i + 1] << 8) | t[i + 2]); }
    karnaGl(P, 28, 5, 2); karnaGl(P, 5, 5, 1);
  }, false);
}
export const RAMP = R;
