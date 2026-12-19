// Burrowbright – mullvadsbyn (startskärmen). Ängen överst, jordväggen med stugorna, grävhålet och knapparna.
// Det viktiga nås direkt: GRÄV, dagens gåva, butiken, kartan, kompisarna (grundregel 2).
import { g, V, PAL, rect, px, bild, skugga, skriv, textW, zon, knapp, knappRita, prick, stapel, pek, band } from './skarm.js';
import * as RT from './ritning.js';
import { S, bodInne, bodTak, bodFull, gavaKlar, svitNu, kostStuga, kostKok, ladaErbjudande, ager, idag, uppdragKlara, bokKlara } from './lager.js';
import { STUGOR, KOK, KOP } from './data.js';
import { T, tal, tid } from './sprak.js';

const A = () => window.ARK;
let flugor = null;
// var stugorna står (räknas om efter skärmens storlek)
export function stugPlatser() {
  const top = V.top + 26, w = V.W, mitt = Math.round(w / 2);
  const rad1 = top + 58, rad2 = rad1 + 92;
  return {
    kok: { x: Math.round(w * 0.27) - 32, y: rad1 },
    bod: { x: Math.round(w * 0.73) - 32, y: rad1 },
    smedja: { x: Math.round(w * 0.27) - 32, y: rad2 },
    stall: { x: Math.round(w * 0.73) - 32, y: rad2 },
    hal: { x: mitt - 32, y: rad2 + 78 },
  };
}
// har stugan något som väntar (röd prick)?
export function stugPrick(k) {
  if (k === 'bod') return bodInne() >= Math.max(20, bodTak() * 0.5);
  if (k === 'kok') return uppdragKlara() > 0 || Object.keys(KOK).some((n) => { const c = kostKok(n); return c != null && S.glimmer >= c; });
  if (k === 'smedja' || k === 'stall') { const c = kostStuga(k); return S.stugor[k] === 0 && c != null && S.glimmer >= c; }
  return false;
}

export function ritaByn(t, oppna, o = {}) {
  const W = V.W, H = V.H, top = V.top;
  // himmel och äng
  rect(0, 0, W, top + 40, '#8fd0f0');
  rect(0, top + 8, W, 6, '#a8e0f8');
  for (let i = 0; i < 3; i++) { const cx = ((i * 97 + t * 4) % (W + 60)) - 30, cy = top + 10 + i * 7; rect(cx, cy, 22, 5, PAL.vit); rect(cx + 4, cy - 3, 12, 3, PAL.vit); rect(cx, cy + 4, 22, 1, PAL.vit2); }
  rect(0, top + 32, W, 10, PAL.gras1); rect(0, top + 32, W, 2, PAL.gras0); rect(0, top + 40, W, 2, PAL.gras3);
  for (let x = 3; x < W; x += 9) { px(x, top + 31, PAL.gras2); px(x + 4, top + 30, PAL.gras0); if (A().hash(x, 3) < 0.25) { px(x + 2, top + 30, PAL.vit); px(x + 2, top + 31, PAL.gul1); } }
  // jordväggen i lager
  const jordTop = top + 42;
  const band2 = [PAL.jord2, PAL.jord3, PAL.jord4, PAL.jord5];
  const hoj = H - jordTop;
  for (let i = 0; i < 4; i++) rect(0, jordTop + Math.round((hoj * i) / 4), W, Math.ceil(hoj / 4) + 1, band2[i]);
  for (let y = jordTop + 4; y < H; y += 7) for (let x = (y * 13) % 11; x < W; x += 17) { const h = A().hash(x, y, 9); if (h < 0.35) { rect(x, y, 3, 2, PAL.jord1); px(x, y + 2, PAL.jord4); } else if (h < 0.42) { rect(x, y, 4, 3, PAL.sten2); rect(x, y, 4, 1, PAL.sten1); } }
  // rötter från ängen
  for (let i = 0; i < 6; i++) { const x = Math.round(((i + 0.5) / 6) * W + Math.sin(i * 3) * 10); for (let y = 0; y < 14 + (i % 3) * 6; y++) px(x + Math.round(Math.sin(y * 0.4 + i) * 1.5), jordTop + y, PAL.tra3); }
  // gångarna mellan stugorna
  const P = stugPlatser();
  rect(12, P.kok.y + 46, W - 24, 8, PAL.jord5); rect(12, P.kok.y + 46, W - 24, 1, PAL.natt3);
  rect(12, P.smedja.y + 46, W - 24, 8, PAL.jord5); rect(12, P.smedja.y + 46, W - 24, 1, PAL.natt3);
  rect(Math.round(W / 2) - 5, P.kok.y + 46, 10, P.hal.y - P.kok.y, PAL.jord5);
  // lyktor längs gången
  for (const [x, y] of [[Math.round(W / 2) - 14, P.kok.y + 36], [Math.round(W / 2) + 10, P.smedja.y + 36]]) { rect(x, y, 2, 10, PAL.tra3); rect(x - 2, y - 5, 6, 6, PAL.sten3); rect(x - 1, y - 4, 4, 4, Math.floor(t * 3) % 5 ? PAL.gul1 : PAL.gul0); }
  // stugorna
  for (const k of ['kok', 'bod', 'smedja', 'stall']) {
    const p = P[k], byggd = S.stugor[k] > 0, b = RT.stuga(byggd ? k : 'tomt', S.stugor[k]);
    const nere = pek.ner && pek.zon?.id === 'stuga_' + k;
    g.drawImage(b, p.x, p.y + (nere ? 1 : 0));
    // skylt
    const namn = T(STUGOR[k].namn), sw = textW(namn) + 8, sx = Math.round(p.x + 32 - sw / 2), sy = p.y + 52;
    rect(sx, sy, sw, 11, PAL.kontur); rect(sx + 1, sy + 1, sw - 2, 9, byggd ? PAL.tra1 : PAL.sten2); rect(sx + 1, sy + 1, sw - 2, 1, byggd ? PAL.tra0 : PAL.sten1);
    skriv(namn, p.x + 32, sy + 2, { align: 'c', color: PAL.vit, shadow: PAL.tra4 });
    if (!byggd) { const c = kostStuga(k); skriv(`${tal(c)}`, p.x + 32, p.y + 22, { align: 'c', color: S.glimmer >= c ? PAL.gul0 : PAL.vit2, outline: PAL.tra4 }); }
    if (stugPrick(k)) prick(p.x + 58, p.y + 6);
    zon('stuga_' + k, p.x + 4, p.y + 4, 56, 60, () => oppna('stuga', { k }), { ljud: 'open' });
  }
  // svampbodens fyllnad
  { const p = P.bod, inne = bodInne(), tak = bodTak(), full = bodFull();
    stapel(p.x + 10, p.y - 6, 44, 5, inne / tak, full && Math.floor(t * 3) % 2 ? PAL.gul0 : PAL.gul1);
    if (inne > 0) { g.drawImage(RT.ikon('glimmer'), p.x + 2, p.y - 11); skriv(tal(inne), p.x + 32, p.y - 15, { align: 'c', color: PAL.gul0, outline: PAL.tra4 }); } }
  // rök från smedjan
  if (S.stugor.smedja) for (let i = 0; i < 3; i++) { const a = (t * 0.6 + i / 3) % 1, x = P.smedja.x + 47 + Math.round(Math.sin(a * 6 + i) * 2), y = P.smedja.y - Math.round(a * 18); g.globalAlpha = 1 - a; rect(x, y, 3, 3, PAL.sten1); g.globalAlpha = 1; }
  // erbjudandet i smedjan
  // u5: erbjudandeskylten är större (44 pt) och säger vad som erbjuds
  const kvar = ladaErbjudande();
  if (kvar && S.stugor.smedja) {
    const s1 = T(KOP.gravarlada.namn), s2 = tid(kvar / 1000 / 60), w = Math.max(textW(s1), textW(s2)) + 12, x = Math.round(P.smedja.x + 32 - w / 2), y = P.smedja.y - 22;
    rect(x, y, w, 20, PAL.kontur); rect(x + 1, y + 1, w - 2, 18, Math.floor(t * 2) % 2 ? PAL.rod1 : PAL.rod2); rect(x + 1, y + 1, w - 2, 1, PAL.rod0);
    skriv(s1, x + w / 2, y + 2, { align: 'c', color: PAL.vit });
    skriv(s2, x + w / 2, y + 11, { align: 'c', color: PAL.gul0 });
    zon('erbj_lada', x, y, w, 20, () => oppna('erbjudande', { k: 'gravarlada' }), { ljud: 'open', nyp: 4 });
  }
  // grävhålet och Pim
  { const p = P.hal; g.drawImage(RT.stuga('hal'), p.x, p.y);
    const pf = Math.floor(t * 2) % 4 === 0 ? 1 : 0, pb = RT.pim(pf);
    if (!o.dold) { skugga(p.x + 8, p.y + 44, 6, 2); bild(pb, p.x - 2, p.y + 26); }
    zon('hal', p.x + 8, p.y + 14, 48, 40, () => oppna('forbered'), { ljud: 'open' }); }
  // lysmaskar
  if (!flugor) flugor = Array.from({ length: 7 }, (_, i) => ({ x: A().hash(i, 1) * W, y: jordTop + 20 + A().hash(i, 2) * (H - jordTop - 120), f: A().hash(i, 3) * 6 }));
  for (const f of flugor) { const x = Math.round(f.x + Math.sin(t * 0.7 + f.f) * 10), y = Math.round(f.y + Math.cos(t * 0.9 + f.f) * 6); if (Math.floor(t * 4 + f.f) % 3) px(x, y, PAL.gul0); }

  // ---------- överraden: glimmer, svit, gåva, inställningar ----------
  const ty = top + 3;
  rect(0, top, W, 22, 'rgba(27,20,32,0.55)');
  g.drawImage(RT.ikon('glimmer'), 4, ty + 1);
  skriv(tal(S.glimmer), 20, ty + 4, { color: PAL.gul0, shadow: PAL.natt });
  // u5: sviten som ett chip med text, «4 dagar i rad», som går att trycka på
  const sv = svitNu(), svx = 30 + textW(tal(S.glimmer)) + 6, svs = sv === 1 ? T(['1 day in a row', '1 dag i rad']) : sv ? T(['{0} days in a row', '{0} dagar i rad'], sv) : T(['Start a streak', 'Börja en svit']);
  const svw = Math.min(textW(svs) + 22, W - svx - 66);
  rect(svx, ty, svw, 16, PAL.kontur); rect(svx + 1, ty + 1, svw - 2, 14, sv ? PAL.glod3 : PAL.tra3); rect(svx + 1, ty + 1, svw - 2, 1, sv ? PAL.glod1 : PAL.tra2);
  g.drawImage(RT.ikon('svit'), svx + 1, ty + 1); skriv(svs, svx + 16, ty + 5, { color: PAL.vit, shadow: PAL.natt });
  zon('svit', svx, ty, svw, 16, () => oppna('gava'), { ljud: 'open' });
  const gb = 26;
  knapp('gava', W - gb * 2 - 8, ty - 1, gb, 20, '', () => oppna('gava'), { farg: 'rod', ikon: RT.ikon('gava'), ljud: 'open' });
  if (gavaKlar()) prick(W - gb - 12, ty);
  knapp('install', W - gb - 4, ty - 1, gb, 20, '', () => oppna('install'), { farg: 'tra', ikon: RT.ikon('install'), ljud: 'open' });
  // etiketterna får inte krocka när orden är långa («Geschenk», «Valikko»): skjut dem isär vid behov
  const ga = T(['Gift', 'Gåva']), me = T(['Menu', 'Meny']);
  const meX = Math.min(W - gb / 2 - 4, W - 2 - textW(me) / 2);
  const gaX = Math.min(W - gb * 1.5 - 8, meX - textW(me) / 2 - 4 - textW(ga) / 2);
  skriv(ga, Math.round(gaX), ty + 21, { align: 'c', color: PAL.vit, outline: PAL.tra4 });
  skriv(me, Math.round(meX), ty + 21, { align: 'c', color: PAL.vit, outline: PAL.tra4 });

  // ---------- nederdelen: GRÄV, dagens dykning och flikarna ----------
  const bot = H - V.bot - 4, fh = 28, fy = bot - fh;
  const gy = fy - 34, gw = Math.min(150, W - 70);
  // u5: GRÄV! visar bästa lager, Dagens har en text
  const gx = Math.round(W / 2 - gw / 2) - 16, gNere = pek.ner && pek.zon?.id === 'grav';
  knapp('grav', gx, gy, gw, 30, S.basta.lager ? '' : T(['DIG!', 'GRÄV!']), () => oppna('forbered'), { farg: 'gul', ljud: 'open' });
  if (S.basta.lager) { skriv(T(['DIG!', 'GRÄV!']), gx + gw / 2, gy + 5 + (gNere ? 1 : 0), { align: 'c', color: PAL.tra4 }); skriv(T(['Best: layer {0}', 'Bäst: lager {0}'], S.djupast || S.basta.lager), gx + gw / 2, gy + 16 + (gNere ? 1 : 0), { align: 'c', color: PAL.tra3 }); }
  const dx = Math.round(W / 2 + gw / 2) - 10, dg = S.dagens.datum === idag() && S.dagens.gjord, dNere = pek.ner && pek.zon?.id === 'dagens';
  knappRita(dx, gy, 36, 30, '', { farg: 'bla', nere: dNere });
  g.drawImage(RT.ikon('dagens'), dx + 11, gy + 2 + (dNere ? 2 : 0));
  skriv(T(['Daily', 'Dagens']), dx + 18, gy + 17 + (dNere ? 2 : 0), { align: 'c', color: PAL.vit, shadow: 'rgba(0,0,0,0.3)' });
  zon('dagens', dx, gy, 36, 30, () => oppna('dagens'), { ljud: 'open' });
  if (!dg) prick(dx + 33, gy + 1);
  const flikar = [['karta', T(['Map', 'Karta'])], ['butik', T(['Shop', 'Butik'])], ['vanner', T(['Friends', 'Kompisar'])], ['topp', T(['Top', 'Topp'])]];
  const fw = Math.floor((W - 10) / 4);
  flikar.forEach(([k, s], i) => {
    const x = 5 + i * fw, nere = pek.ner && pek.zon?.id === 'flik_' + k;
    knappRita(x + 1, fy, fw - 2, fh, '', { farg: k === 'butik' ? 'rod' : 'tra', nere });
    const ik = RT.ikon(k), yy = fy + (nere ? 2 : 0);
    g.drawImage(ik, Math.round(x + fw / 2 - 7), yy + 2);
    skriv(s, x + fw / 2, yy + 16, { align: 'c', color: PAL.vit, shadow: 'rgba(0,0,0,0.3)' });
    zon('flik_' + k, x + 1, fy, fw - 2, fh, () => oppna(k), { ljud: 'open' });
    if (k === 'karta' && bokKlara() > 0) prick(x + fw - 6, fy + 1);
  });
}
