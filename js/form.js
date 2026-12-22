// Burrowbright – formverktyget som all grafik ritas med (omritningen 1.2, Opus 5.6).
// Rundade former med ljus uppifrån vänster i 2–6 platta toner, benen/rötterna som avsmalnande lemmar, och en cache.
// En bildpunkt per spelpixel överallt. Stora varelser (eliterna) ritas i sin egen storlek, aldrig förstorade.
const A = () => window.ARK;
export const H = (s) => parseInt(s.slice(1), 16);
const cache = new Map();
export function gor(nyckel, w, h, rita, kontur = true) {
  let c = cache.get(nyckel);
  if (c) return c;
  const P = A().Pix(w, h);
  rita(P);
  if (kontur) P.kontur();
  c = P.canvas();
  cache.set(nyckel, c);
  return c;
}
export const MORK = H('#2a1c1e');
// ramper (heltal), ljus → mörk, nära Drömgårdens
export const R = {
  pals: [H('#b88a68'), H('#8c6046'), H('#6c4634'), H('#4a2f26')],
  buk: [H('#f6d8a4'), H('#e2b880'), H('#bf9060')],
  hud: [H('#ffe0cc'), H('#f6b8a0'), H('#d88878')],
  gul: [H('#fff4b8'), H('#f6d050'), H('#d8a030'), H('#a06a20')],
  rod: [H('#ff9a84'), H('#e8563f'), H('#c23e3a'), H('#8c2636')],
  jord: [H('#d8a868'), H('#b98450'), H('#96643c'), H('#74482c'), H('#5a3d2b'), H('#3e2a20')],
  tra: [H('#e8b878'), H('#c98e52'), H('#a46a3a'), H('#7c4a2a'), H('#56321e')],
  sten: [H('#d8d0c0'), H('#b0a898'), H('#8a8278'), H('#645e58'), H('#443e3c')],
  kri: [H('#e4fbff'), H('#a8e8f8'), H('#4fc3e8'), H('#3e9ad0'), H('#2a70b0'), H('#1e4c84')],
  lila: [H('#e0b8f0'), H('#a874d0'), H('#7a4ca8'), H('#52307c')],
  gras: [H('#a8d65a'), H('#86c04a'), H('#67a63e'), H('#4c8a36'), H('#386c2e')],
  svamp: [H('#d8f8b0'), H('#8ed870'), H('#5aa850'), H('#3a7a3e')],
  glod: [H('#ffe0a0'), H('#ffb070'), H('#f0843c'), H('#d9532b'), H('#9a3420')],
  vit: [H('#fff8ec'), H('#f0e4cc'), H('#d8c8ac'), H('#b09c84')],
  rosa: [H('#ffcabc'), H('#f09888'), H('#d06c68'), H('#9c4a52')],
  natt: [H('#5c4660'), H('#40304a'), H('#2c2032'), H('#1b1420')],
  gra: [H('#cdc6d8'), H('#9890a8'), H('#6c6684'), H('#4a4660')],
  tak: [H('#e8705a'), H('#c8503e'), H('#a03a32'), H('#762a2a')],
  halm: [H('#f6dc90'), H('#dcb45c'), H('#b88a40'), H('#8a6230')],
  puts: [H('#fff0d0'), H('#f0dab0'), H('#d4b488'), H('#a88660')],
  basalt: [H('#7c6468'), H('#58444c'), H('#3c2e38'), H('#281e28')],
};
// ljusets trösklar för 2–6 toner
const TR = { 1: [], 2: [0.5], 3: [0.2, 0.55], 4: [0.1, 0.42, 0.72], 5: [0.07, 0.3, 0.54, 0.78], 6: [0.05, 0.2, 0.4, 0.6, 0.8] };
function ton(ramp, nx, ny) {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), l = -nx * 0.5 - ny * 0.62 + nz * 0.6, u = (1 - l) / 1.8;
  const t = TR[ramp.length] || TR[4]; let i = 0;
  while (i < t.length && u > t[i]) i++;
  return ramp[Math.min(i, ramp.length - 1)];
}
// klot/ellips med decimaler: ell(P, mitt x, mitt y, radie x, radie y, ramp). o.om = (x,y) → bara där den svarar ja
export function ell(P, cx, cy, rx, ry, ramp, o) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
    if (nx * nx + ny * ny > 1 || (o?.om && !o.om(x, y))) continue;
    P.px(x, y, typeof ramp === 'number' ? ramp : ton(ramp, nx, ny));
  }
}
// en lem: rundad stav från (x0,y0) till (x1,y1) med radien r0 → r1
export function lem(P, x0, y0, x1, y1, r0, r1, ramp) {
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6;
  for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
    const ex = x + 0.5 - x0, ey = y + 0.5 - y0, t = Math.max(0, Math.min(1, (ex * dx + ey * dy) / l2)), r = r0 + (r1 - r0) * t;
    const nx = (ex - dx * t) / r, ny = (ey - dy * t) / r;
    if (nx * nx + ny * ny > 1) continue;
    P.px(x, y, typeof ramp === 'number' ? ramp : ton(ramp, nx, ny));
  }
}
export function kedja(P, pts, r0, r1, ramp) { const n = pts.length - 1; for (let i = 0; i < n; i++) lem(P, ...pts[i], ...pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp); }
export function poly(P, pts, c) {
  const ys = pts.map((p) => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y < y1; y++) {
    const s = [], yy = y + 0.5;
    for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= yy) !== (by <= yy)) s.push(ax + (yy - ay) / (by - ay) * (bx - ax)); }
    s.sort((a, b) => a - b);
    for (let i = 0; i + 1 < s.length; i += 2) for (let x = Math.round(s[i]); x < Math.round(s[i + 1]); x++) P.px(x, y, typeof c === 'function' ? c(x, y) : c);
  }
}
// en slipad kristall: ljus vänstersida, mellanton, mörk högersida och en spets. (x,y) = foten, lut = spetsens förskjutning
export function spets(P, x, y, w, h, lut = 0, ramp = R.kri) {
  const n = ramp.length, sp = Math.min(h * 0.45, w * 1.1);
  for (let i = 0; i < h; i++) {
    const t = i / h, topp = h - i, ww = topp < sp ? w * topp / sp : w, m = x + lut * t;
    for (let xx = Math.round(m - ww / 2); xx < Math.max(Math.round(m - ww / 2) + 1, Math.round(m + ww / 2)); xx++) {
      const u = (xx + 0.5 - (m - ww / 2)) / ww;
      P.px(xx, y - i, topp < sp && u < 0.55 ? ramp[0] : u < 0.36 ? ramp[1] : u < 0.68 ? ramp[2] : ramp[Math.min(n - 1, 4)]);
    }
  }
  P.px(Math.round(x + lut * 0.35 - w * 0.2), y - Math.round(h * 0.35), ramp[0]);
}
// samma verktyg med en egen måttstock: figuren beskrivs i små enheter och ritas i s gånger storleken med fler punkter
export function skalad(P, s) {
  return {
    s, P,
    ell: (cx, cy, rx, ry, ramp, o) => ell(P, cx * s, cy * s, rx * s, ry * s, ramp, o),
    lem: (x0, y0, x1, y1, r0, r1, ramp) => lem(P, x0 * s, y0 * s, x1 * s, y1 * s, Math.max(0.55, r0 * s), Math.max(0.55, r1 * s), ramp),
    kedja: (pts, r0, r1, ramp) => kedja(P, pts.map(([x, y]) => [x * s, y * s]), Math.max(0.55, r0 * s), Math.max(0.55, r1 * s), ramp),
    spets: (x, y, w, h, lut, ramp) => spets(P, x * s, Math.round(y * s), w * s, Math.round(h * s), (lut || 0) * s, ramp),
    poly: (pts, c) => poly(P, pts.map(([x, y]) => [x * s, y * s]), c),
    px: (x, y, c, w = 1, h = 1) => P.rect(Math.round(x * s), Math.round(y * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)), c),
    // öga: mörkt med en vit glimt (en bildpunkt, även på den stora)
    oga: (x, y, c = MORK, w = 1, h = 2, glimt = R.vit[0]) => { const X = Math.round(x * s), Y = Math.round(y * s); P.rect(X, Y, Math.max(1, Math.round(w * s)), Math.round(h * s), c); if (glimt != null) P.px(X, Y, glimt); if (s > 1 && glimt != null) P.px(X + 1, Y, glimt); },
  };
}
