// Burrowbright – mullvadsbyn (startskärmen). Ängen överst, jordväggen med stugorna, grävhålet och knapparna.
// Det viktiga nås direkt: GRÄV, dagens gåva, butiken, kartan, kompisarna (grundregel 2).
import { g, V, PAL, rect, px, bild, skugga, skriv, textW, zon, knapp, knappRita, prick, stapel, pek, kort, namnskylt } from './skarm.js';
import * as RT from './ritning.js';
import { S, bodInne, bodTak, bodFull, gavaKlar, svitNu, kostStuga, kostKok, ladaErbjudande, ager, idag, uppdragKlara, bokKlara } from './lager.js';
import { STUGOR, KOK, KOP } from './data.js';
import { T, tal, tid } from './sprak.js';

const A = () => window.ARK;
let flugor = null;
// var stugorna står (räknas om efter skärmens storlek)
export function stugPlatser() {
  const top = V.top + 26, w = V.W, mitt = Math.round(w / 2);
  // låga skärmar (iPad): raderna dras ihop så att grävhålet inte hamnar bakom GRÄV!-knappen
  const over = Math.max(0, top + 58 + 92 + 78 + 54 - (V.H - V.bot - 66)), o1 = Math.min(13, over), o2 = Math.min(16, over - o1);
  const rad1 = top + 58 - o2, rad2 = rad1 + 92;
  return {
    kok: { x: Math.round(w * 0.27) - 32, y: rad1 },
    bod: { x: Math.round(w * 0.73) - 32, y: rad1 },
    smedja: { x: Math.round(w * 0.27) - 32, y: rad2 },
    stall: { x: Math.round(w * 0.73) - 32, y: rad2 },
    hal: { x: mitt - 32, y: rad2 + 78 - o1 },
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
  const P = stugPlatser(), jordTop = top + 42;
  g.drawImage(RT.bynBild(W, H, top, P), 0, 0);
  // molnen glider över himlen (och bakom överraden)
  g.save(); g.beginPath(); g.rect(0, 0, W, top + 22); g.clip();
  for (let i = 0; i < 4; i++) g.drawImage(RT.moln(i % 2), Math.round((i * 83 + t * (3 + i % 2)) % (W + 50)) - 45, Math.round(top * [0.12, 0.62, 0.4, 0.95][i]) - 4);
  g.restore();
  // lyktorna på gångens stöttor
  for (const [x, y, n] of [[Math.round(W / 2) - 23, P.kok.y + 27, 0], [Math.round(W / 2) + 11, P.smedja.y + 27, 3]]) g.drawImage(RT.lykta(Math.floor(t * 3 + n) % 5 ? 0 : 1), x, y);
  // stugorna
  for (const k of ['kok', 'bod', 'smedja', 'stall']) {
    const p = P[k], byggd = S.stugor[k] > 0, b = RT.stuga(byggd ? k : 'tomt', S.stugor[k]);
    const nere = pek.ner && pek.zon?.id === 'stuga_' + k;
    g.drawImage(b, p.x, p.y + (nere ? 1 : 0));
    // skylt
    const namn = T(STUGOR[k].namn), sw = textW(namn) + 8, sx = Math.round(p.x + 32 - sw / 2), sy = p.y + 52;
    namnskylt(sx - 1, sy, sw + 2, 12, byggd);
    skriv(namn, p.x + 32, sy + 2, { align: 'c', color: PAL.vit, shadow: PAL.tra4 });
    if (!byggd) { const c = kostStuga(k); skriv(`${tal(c)}`, p.x + 32, p.y + 22, { align: 'c', color: S.glimmer >= c ? PAL.gul0 : PAL.vit2, outline: PAL.tra4 }); }
    if (stugPrick(k)) prick(p.x + 58, p.y + 6);
    zon('stuga_' + k, p.x + 4, p.y + 4, 56, 60, () => oppna('stuga', { k }), { ljud: 'open' });
  }
  // svampbodens fyllnad
  { const p = P.bod, inne = bodInne(), tak = bodTak(), full = bodFull();
    stapel(p.x + 9, p.y - 7, 46, 7, inne / tak, full && Math.floor(t * 3) % 2 ? PAL.gul0 : PAL.gul1);
    if (inne > 0) { g.drawImage(RT.ikon('glimmer'), p.x, p.y - 11); skriv(tal(inne), p.x + 32, p.y - 15, { align: 'c', color: PAL.gul0, outline: PAL.tra4 }); } }
  // rök från smedjan
  if (S.stugor.smedja) for (let i = 0; i < 3; i++) { const a = (t * 0.6 + i / 3) % 1, x = P.smedja.x + 47 + Math.round(Math.sin(a * 6 + i) * 2), y = P.smedja.y - Math.round(a * 18); g.globalAlpha = 1 - a; const r = a < 0.4 ? 3 : 4; rect(x, y + 1, r, r - 2, PAL.sten0); rect(x + 1, y, r - 2, r, PAL.sten0); g.globalAlpha = 1; }
  // erbjudandet i smedjan
  // u5: erbjudandeskylten är större (44 pt) och säger vad som erbjuds
  const kvar = ladaErbjudande();
  if (kvar && S.stugor.smedja) {
    const s1 = T(KOP.gravarlada.namn), s2 = tid(kvar / 1000 / 60), w = Math.max(textW(s1), textW(s2)) + 12, x = Math.round(P.smedja.x + 32 - w / 2), y = P.smedja.y - 22;
    kort(x, y, w, 20, Math.floor(t * 2) % 2 ? PAL.rod1 : PAL.rod2, PAL.rod0, PAL.kontur, PAL.rod3);
    skriv(s1, x + w / 2, y + 2, { align: 'c', color: PAL.vit });
    skriv(s2, x + w / 2, y + 11, { align: 'c', color: PAL.gul0 });
    zon('erbj_lada', x, y, w, 20, () => oppna('erbjudande', { k: 'gravarlada' }), { ljud: 'open', nyp: 4 });
  }
  // grävhålet och Pim
  { const p = P.hal; g.drawImage(RT.stuga('hal'), p.x, p.y);
    const pf = Math.floor(t * 2) % 4 === 0 ? 1 : 0, pb = RT.pim(pf);
    if (!o.dold) { skugga(p.x - 2, p.y + 47, 9, 2); bild(pb, p.x - 2 - RT.PIM.ox, p.y + 47 - RT.PIM.fot); }
    zon('hal', p.x + 8, p.y + 14, 48, 40, () => oppna('forbered'), { ljud: 'open' }); }
  // lysmaskar
  if (!flugor) flugor = Array.from({ length: 7 }, (_, i) => ({ x: A().hash(i, 1) * W, y: jordTop + 20 + A().hash(i, 2) * (H - jordTop - 120), f: A().hash(i, 3) * 6 }));
  for (const f of flugor) { const x = Math.round(f.x + Math.sin(t * 0.7 + f.f) * 10), y = Math.round(f.y + Math.cos(t * 0.9 + f.f) * 6); if (Math.floor(t * 4 + f.f) % 3) px(x, y, PAL.gul0); }

  // ---------- överraden: glimmer, svit, gåva, inställningar ----------
  const ty = top + 3;
  rect(0, top - 1, W, 23, PAL.kontur); rect(0, top, W, 21, PAL.tra3); rect(0, top, W, 1, PAL.tra1); rect(0, top + 2, W, 17, PAL.tra4); rect(0, top + 20, W, 1, PAL.jord5);
  g.drawImage(RT.ikon('glimmer'), 4, ty + 1);
  skriv(tal(S.glimmer), 20, ty + 4, { color: PAL.gul0, shadow: PAL.natt });
  // u5: sviten som ett chip med text, «4 dagar i rad», som går att trycka på
  const sv = svitNu(), svx = 30 + textW(tal(S.glimmer)) + 6, svs = sv === 1 ? T(['1 day in a row', '1 dag i rad']) : sv ? T(['{0} days in a row', '{0} dagar i rad'], sv) : T(['Start a streak', 'Börja en svit']);
  const svw = Math.min(textW(svs) + 22, W - svx - 66);
  kort(svx, ty, svw, 16, sv ? PAL.glod3 : PAL.tra3, sv ? PAL.glod1 : PAL.tra2, PAL.kontur);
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
