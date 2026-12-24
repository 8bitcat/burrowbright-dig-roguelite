// Burrowbright – alla rutor och menyer, ritade i spelets eget formspråk (pergament i träram, jordpaneler i grottan).
// En ruta i taget; nästa i kön visas när den förra stängs. main.js ger handlingarna (H) så att modulerna inte
// importerar varandra i cirkel.
import { g, V, PAL, rect, px, panel, band, knapp, knappRita, zon, skriv, stycke, textW, wrap, LINE, stapel, prick, pek, zonAntal, klippZoner, kort, fack } from './skarm.js';
import * as RT from './ritning.js';
import { S, spara, ager, kostStuga, kostKok, kostBorr, byggStuga, kopKok, kopBorr, uppdragIdag, uppdragTa, UPPDRAG, UPPDRAG_GLIMMER, bokTa, BOK_STEG, BOK_GLIMMER, baggSteg, BAGG_STEG, harRelik, bodInne, bodTak, bodTakt, bodSkorda, bodFullTid, harBorr, harLampa, harBagge, startlager, gavaKlar, taGava, svitNu, svitBonus, idag, lasDag, gangOppen, gangSteg2, gangKlarIdag, gangRegler, gangBonus, gangarOppna, FOSSILER, fossilOppen, fossilKvar, fossilLage, fossilNu, harFossil, fossilAttMontera, monteraFossil, matsackOppen, kostMat, kopMat } from './lager.js';
import { STUGOR, KOK, BORRAR, BORRSTEG, LAMPOR, BAGGAR, VAPEN, EGEN, KOP, KOPORDNING, GAVOR, LAGER, MILJO, ANTAL_LAGER, STARTLAGER, FIENDE, VAKT, EVO, RELIKER, GANGAR, FOSSIL, MOLLY, MATSACK, lagerInfo, lagerLon, gratisKort } from './data.js';
import { pengar } from './shop.js';
import { D, valj, valjBasta, dagensOrdning, dagNr, miljoFor, evoMojlig, mollyPris, kopMolly } from './dyk.js';
import { T, tal, tid, SPRAKLISTA, SPRAK, sprakNamn, bytSprak } from './sprak.js';

export const R = { namn: null, data: null, ko: [], t0: 0 };
let H = {};
export const handlingar = (h) => { H = h; };
export function visa(namn, data = {}) {
  if (R.namn) { R.ko.push([namn, data]); return; }
  R.namn = namn; R.data = data; R.t0 = performance.now(); H.ljud?.('open');
  H.visad?.(namn, data);
}
export function ovanpa(namn, data = {}) { if (R.namn) R.ko.unshift([R.namn, R.data]); R.namn = null; visa(namn, data); }
export function stang() {
  const var_ = R.namn; R.namn = null; R.data = null;
  H.stangd?.(var_);
  const n = R.ko.shift();
  if (n) visa(n[0], n[1]);
}
export const oppen = () => !!R.namn;

// ---------- byggstenar ----------
function dimma(a = 0.55) { g.globalAlpha = a; rect(0, 0, V.W, V.H, PAL.natt); g.globalAlpha = 1; zon('dimma', 0, 0, V.W, V.H, null, { ljud: null }); }
function ram(w, h, titel, o = {}) {
  dimma(o.dimma ?? 0.55);
  w = Math.min(w, V.W - 12); h = Math.min(h, V.H - V.top - V.bot - 12);
  // rutan glider in uppifrån med en liten studs (hela bildpunkter, ingen skalning)
  const a = Math.min(1, (performance.now() - R.t0) / 170), studs = a >= 1 ? 0 : Math.round(-(1 - a) * (1 - a) * 16 + Math.sin(a * Math.PI) * 3);
  const x = Math.round((V.W - w) / 2), y = Math.max(V.top + 10, Math.round((V.H - h) / 2) + (o.ner || 0)) + studs;
  zon('ram', x, y, w, h, null, { ljud: null, nyp: 0 });
  panel(x, y, w, h, o.typ || 'pap');
  if (titel) band(V.W / 2, y - 6, titel, o.bandFarg);
  // stängkrysset sitter i hörnet utanför innehållet och registreras sist i ritaRuta (u1), så att inget annat tar över det
  R.kryss = o.stang !== false ? { x: x + w - 17, y: y - 8, w: 20, h: 18 } : null;
  return { x, y, w, h, ix: x + 10, iy: y + 14, iw: w - 20 };
}
function xKryss(cx, cy) { for (let i = -2; i <= 2; i++) { px(cx + i, cy + i, PAL.vit); px(cx + i, cy - i, PAL.vit); } }
function krysset() {
  const k = R.kryss;
  if (!k) return;
  knapp('stang', k.x, k.y, k.w, k.h, '', () => stang(), { farg: 'rod', ljud: 'close', nyp: 7 });
  const nere = pek.ner && pek.zon?.id === 'stang' ? 1 : 0;
  xKryss(k.x + 10, k.y + 8 + nere); rect(k.x + 4, k.y + 3 + nere, 1, 1, PAL.vit);
}
const ink = PAL.ink, ink2 = PAL.ink2;
function pips(x, y, n, max = 5, f = PAL.gul1) { for (let i = 0; i < max; i++) { const X = x + i * 6, pa = i < n; rect(X + 1, y, 3, 5, PAL.kontur); rect(X, y + 1, 5, 3, PAL.kontur); rect(X + 1, y + 1, 3, 3, pa ? f : PAL.pap4); if (pa) px(X + 1, y + 1, PAL.vit); } }
// en rullande yta: dra med fingret. rulla() före innehållet (→ förskjutning), rullaSlut() efter.
function rulla(x, y, w, h, total) {
  const d = R.data, max = Math.max(0, total - h);
  d.sy = Math.max(0, Math.min(max, d.sy || 0));
  if (max > 0 && pek.ner && pek.drag && pek.x0 >= x && pek.x0 < x + w && pek.y0 >= y && pek.y0 < y + h) {
    if (d.sy0 == null) d.sy0 = d.sy;
    d.sy = Math.max(0, Math.min(max, d.sy0 - (pek.y - pek.y0))); pek.rullar = true;
  } else if (!pek.ner) d.sy0 = null;
  g.save(); g.beginPath(); g.rect(x - 4, y, w + 8, h); g.clip();
  return { dy: -Math.round(d.sy), fran: zonAntal(), x, y, w, h, max };
}
function rullaSlut(r) {
  g.restore();
  klippZoner(r.fran, r.y, r.y + r.h);
  if (r.max > 0) {   // rullningslist och en skugga som visar att det finns mer
    const d = R.data, lh = Math.max(12, Math.round(r.h * r.h / (r.h + r.max))), ly = r.y + Math.round((r.h - lh) * (d.sy / r.max));
    rect(r.x + r.w + 3, r.y, 2, r.h, PAL.pap2); rect(r.x + r.w + 3, ly, 2, lh, PAL.tra2);
    if (d.sy < r.max) { g.globalAlpha = 0.5; rect(r.x - 2, r.y + r.h - 3, r.w + 4, 3, PAL.pap3); g.globalAlpha = 1; }
  }
}
function rad(x, y, w, h, nere = false) { kort(x, y, w, h, nere ? PAL.pap2 : PAL.pap1, nere ? PAL.pap1 : PAL.vit, PAL.pap3, nere ? PAL.pap3 : PAL.pap2); }

// ---------- ritningen ----------
export function ritaRuta(t) {
  if (!R.namn) return;
  const f = RUTA[R.namn];
  R.kryss = null;
  if (f) f(R.data || {}, t);
  krysset();
}

const RUTA = {
  // ===== före dykningen: startlager, borr, lampa, skalbagge =====
  forbered(d) {
    const ny = !S.sett.forbered, sl = startlager();
    if (!sl.includes(S.val.start)) S.val.start = 1;
    const gratis = gratisKort(S.val.start);
    const mat = matsackOppen();
    const r = ram(236, 270 + (ny ? 12 : 0) + (gratis ? 11 : 0) + (mat ? 50 : 0), T(['Get ready', 'Gör dig redo']));
    let y = r.iy;
    if (ny) { skriv(T(['New! Pick drill, lamp and beetle here.', 'Nytt! Välj borr, lampa och skalbagge här.']), V.W / 2, y, { align: 'c', color: PAL.rod2 }); y += 12; }
    skriv(T(['Start at layer', 'Börja på lager']), r.ix, y, { color: ink2 });
    y += 11;
    STARTLAGER.forEach((l, i) => {
      const ok = sl.includes(l), bw = Math.floor((r.iw - 6) / 4), x = r.ix + i * (bw + 2);
      knapp('start' + l, x, y, bw, 20, ok ? String(l) : '', () => { S.val.start = l; spara(); }, { farg: S.val.start === l ? 'gul' : 'tra', av: !ok, ikon: ok ? null : RT.ikon('las') });
      // u8: vad som låser upp lagret
      if (!ok) skriv(T(['guard {0}', 'vakt {0}'], l - 1), x + bw / 2, y + 22, { align: 'c', color: PAL.pap4 });
    });
    y += 33;
    if (gratis) { skriv(T(['You start with {0} free cards.', 'Du börjar med {0} gratiskort.'], gratis), V.W / 2, y - 2, { align: 'c', color: PAL.gras3 }); y += 11; }
    const rader = [
      ['borr', T(['Drill', 'Borr']), Object.keys(BORRAR).filter(harBorr), BORRAR, RT.ikon('borr')],
      ['lampa', T(['Lamp', 'Lampa']), Object.keys(LAMPOR).filter(harLampa), LAMPOR, RT.ikon('lampa')],
      ['bagge', T(['Beetle', 'Skalbagge']), Object.keys(BAGGAR).filter(harBagge), BAGGAR, null],
    ];
    for (const [k, rub, lista, def, ik] of rader) {
      if (!lista.includes(S.val[k])) S.val[k] = lista[0];
      rad(r.ix - 2, y, r.iw + 4, 44);
      skriv(lista.length > 1 ? `${rub} ${lista.indexOf(S.val[k]) + 1}/${lista.length}` : rub, r.ix + 2, y + 3, { color: ink2 });
      const val = S.val[k], i = lista.indexOf(val);
      if (k === 'bagge') { fack(r.ix + 2, y + 15); if (val !== 'ingen') g.drawImage(RT.bagge(val, Math.floor(performance.now() / 300) % 2), r.ix + 2, y + 17); }
      else { fack(r.ix + 2, y + 15, 'tra'); g.drawImage(k === 'borr' ? RT.ikon('borr_' + val) : ik, r.ix + 3, y + 16); }
      skriv(T(def[val].namn), r.ix + 22, y + 18, { color: ink });
      skriv(T(def[val].text), r.ix + 2, y + 34, { color: ink2 });
      if (lista.length > 1) {
        knapp('bak_' + k, r.ix + r.iw - 61, y + 2, 30, 30, '<', () => { S.val[k] = lista[(i - 1 + lista.length) % lista.length]; spara(); }, { farg: 'tra', nyp: 0 });
        knapp('fram_' + k, r.ix + r.iw - 30, y + 2, 30, 30, '>', () => { S.val[k] = lista[(i + 1) % lista.length]; spara(); }, { farg: 'tra', nyp: 0 });
      }
      y += 48;
    }
    if (mat) {   // matsäcken: en rätt till nästa dykning, för glimmer
      const c = kostMat(), vald = S.matsack;
      rad(r.ix - 2, y, r.iw + 4, 46);
      skriv(T(['Lunch box, one dive', 'Matsäck, en dykning']), r.ix + 2, y + 3, { color: ink2 });
      if (vald) {
        fack(r.ix + 2, y + 18); g.drawImage(RT.ikon(vald), r.ix + 3, y + 19);
        skriv(T(MATSACK[vald].namn), r.ix + 22, y + 17, { color: ink }); skriv(T(MATSACK[vald].text), r.ix + 22, y + 29, { color: ink2 });
        g.drawImage(RT.ikon('bock'), r.ix + r.iw - 16, y + 20);
      } else {
        g.drawImage(RT.ikon('glimmer'), r.ix + r.iw - 16 - textW(tal(c)), y - 1); skriv(tal(c), r.ix + r.iw - 1, y + 3, { align: 'r', color: S.glimmer >= c ? PAL.gul3 : PAL.rod2 });
        const bw = Math.floor((r.iw - 4) / 3);
        Object.keys(MATSACK).forEach((k, i) => {
          const x = r.ix + i * (bw + 2), id = 'mat_' + k, nere = pek.ner && pek.zon?.id === id, yy = y + 14 + (nere ? 2 : 0);
          knappRita(x, y + 14, bw, 30, '', { farg: S.glimmer >= c ? 'gron' : 'gra', nere });
          g.drawImage(RT.ikon(k), Math.round(x + bw / 2 - 7), yy + 2);
          const s = T(MATSACK[k].text), del = textW(s) > bw - 2 ? s.split(' ')[0] : s;
          skriv(del, x + bw / 2, yy + 18, { align: 'c', color: PAL.vit, shadow: 'rgba(0,0,0,0.3)' });
          zon(id, x, y + 14, bw, 30, () => { if (kopMat(k)) H.kopt?.('matsack_' + k); else saknas(c, 'matsack'); }, { ljud: null, nyp: 1 });
        });
      }
      y += 50;
    }
    knapp('dyk_start', r.ix, r.y + r.h - 40, r.iw, 28, T(['DIG!', 'GRÄV!']), () => { S.sett.forbered = true; spara(); stang(); H.dyk?.({ lager: S.val.start }); }, { farg: 'gul', ljud: 'grav' });
  },

  // ===== ny nivå: välj en uppgradering =====
  val(d, t) {
    const alt = D.val || [], n = alt.length, kh = 46, ser = D.valSerie, flera = ser && ser.av > 1, gratis = D.valGratis;
    const titel = D.valKista ? T(['Chest cards', 'Kistans kort']) : T(['Level up! Pick one', 'Ny nivå! Välj en']);
    const r = ram(232, 22 + (flera ? 12 : 0) + n * (kh + 4) + 2 + (gratis ? 30 : 0), titel, { stang: false, dimma: 0.45, typ: 'jord' });
    // m6: «Kort 1 av 3» när flera kort väntar
    if (flera) skriv(T(['Card {0} of {1}', 'Kort {0} av {1}'], ser.nr, ser.av), V.W / 2, r.iy + 1, { align: 'c', color: PAL.gul0 });
    const y0 = r.iy + 4 + (flera ? 12 : 0);
    alt.forEach((a, i) => {
      const y = y0 + i * (kh + 4), id = 'kort' + i, nere = pek.ner && pek.zon?.id === id;
      const def = a.slag === 'vapen' ? VAPEN[a.k] : a.slag === 'egen' ? EGEN[a.k] : null;
      kort(r.ix - 2, y + (nere ? 1 : 0), r.iw + 4, kh, a.n === 1 ? PAL.pap0 : PAL.pap1, PAL.vit, PAL.kontur, PAL.pap3);
      fack(r.ix + 2, y + 5 + (nere ? 1 : 0), a.slag === 'vapen' ? 'tra' : 'pap');
      const yy = y + (nere ? 1 : 0);
      g.drawImage(RT.ikon(def ? a.k : a.k === 'mat' ? 'hjarta' : 'glimmer'), r.ix + 3, yy + 6);
      const namn = def ? T(def.namn) : a.k === 'mat' ? T(['Mushroom snack', 'Svampmellanmål']) : T(['Glimmer pouch', 'Glimmerpung']);
      skriv(namn, r.ix + 22, yy + 5, { color: ink });
      const tagg = !def ? '' : a.n === 1 ? T(['New!', 'Ny!']) : T(['Level {0}', 'Nivå {0}'], a.n);
      skriv(tagg, r.ix + r.iw - 2, yy + 5, { align: 'r', color: a.n === 1 ? PAL.rod2 : PAL.gras3 });
      const txt = def ? T(def.text) : a.k === 'mat' ? T(['Heals 30% health.', 'Läker 30 % hälsa.']) : T(['+30 glimmer.', '+30 glimmer.']);
      stycke(txt, r.ix + 22, yy + 17, r.iw - 26, { color: ink2 });
      if (def) pips(r.ix + 3, yy + 30, a.n, 5);
      if (a.slag === 'vapen' && a.n === 5 && EVO[a.k] && !D.egen[EVO[a.k].egen]) skriv('+' + T(EGEN[EVO[a.k].egen].namn) + ' = ' + T(EVO[a.k].namn), r.ix + r.iw - 2, yy + 31, { align: 'r', color: PAL.gul2 });
      zon(id, r.ix - 2, y, r.iw + 4, kh, () => { valj(i); stang(); }, { ljud: 'valt' });
    });
    // gratiskorten när man börjar djupare: välj åt mig, även de som är kvar
    if (gratis) knapp('valj_at_mig', r.ix + 20, r.y + r.h - 34, r.iw - 40, 24, T(['Pick for me', 'Välj åt mig']), () => { stang(); H.valjAtMig?.(); }, { farg: 'tra', ljud: 'valt' });
  },

  // ===== vakten besegrad: djupare eller hem =====
  djup(d) {
    // m7: vad det ger att gå djupare, vad det kostar att falla, och nästa vakts siluett. s4: efter lager 12 öppnas Djupet.
    const L = d.lager, karnan = L >= ANTAL_LAGER, slutDagens = karnan && D.dagens, nasta = L + 1;
    const r = ram(230, (slutDagens ? 150 : 196) + (D.molly && !slutDagens ? 62 : 0), T(['Guardian defeated!', 'Vakten besegrad!']), { stang: false, typ: 'jord' });
    let y = r.iy + 2;
    y += stycke(L === ANTAL_LAGER ? T(['You reached the glowing core! Pim is the bravest digger in Burrowbright.', 'Du nådde den glödande kärnan! Pim är den modigaste grävaren i Burrowbright.']) : T(['Layer {0} is safe. Dig deeper for more glimmer, or head home with what you found.', 'Lager {0} är tryggt. Gräv djupare efter mer glimmer, eller vänd hem med fynden.'], L), r.ix, y, r.iw, { color: PAL.vit1 }) + 4;
    if (!slutDagens) {
      const sil = silhuett(MILJO[miljoFor(nasta)].vakt, RT.vaktSort(nasta));
      g.drawImage(sil, r.ix + r.iw - sil.width, y - 2);
      skriv(nasta > ANTAL_LAGER ? T(['The Deep: layer {0}', 'Djupet: lager {0}'], nasta) : T(['Layer {0}', 'Lager {0}'], nasta), r.ix, y, { color: PAL.gul0 });
      skriv(T(['{0}% more glimmer than layer 1', '{0} % mer glimmer än lager 1'], Math.round((lagerLon(nasta) - 1) * 100)), r.ix, y + 11, { color: PAL.vit1 });
      skriv(T(['If Pim falls you keep {0}%', 'Faller Pim behåller du {0} %'], harRelik('hem') ? 70 : 60), r.ix, y + 22, { color: PAL.rod0 });
      skriv(nasta > ANTAL_LAGER ? T(['Critters 12% stronger', 'Krypen 12 % starkare']) : T(['Next guardian: {0}', 'Nästa vakt: {0}'], S.djupast >= nasta ? T(lagerInfo(nasta).vakt) : '???'), r.ix, y + 33, { color: PAL.vit2 });
    }
    if (D.molly && !slutDagens) {   // Molly med ryggsäcken: en sak efter varje vakt, för glimmer ur dykningens fynd
      const my = r.y + r.h - 128, kopt = D.molly.kopt, bw = Math.floor((r.iw - 48) / 2);
      kort(r.ix - 2, my, r.iw + 4, 58, PAL.jord4, PAL.jord3, PAL.kontur, PAL.natt);
      g.drawImage(RT.molly(Math.floor(performance.now() / 450) % 2), r.ix, my + 24);
      skriv(kopt ? T(['Molly: Good luck, dear!', 'Molly: Lycka till, vännen!']) : T(['Molly: Pick one!', 'Molly: Ta en sak!']), r.ix + 4, my + 5, { color: PAL.gul0 });
      ['soppa', 'kort'].forEach((k, i) => {
        const c = mollyPris(k), x = r.ix + 44 + i * (bw + 2), id = 'molly_' + k, nere = pek.ner && pek.zon?.id === id, gar = !kopt && D.fynd >= c && !(k === 'soppa' && D.pim.hp >= D.pim.max), yy = my + 17 + (nere && gar ? 2 : 0);
        knappRita(x, my + 17, bw, 37, '', { farg: gar ? 'gron' : 'gra', nere: nere && gar });
        g.drawImage(RT.ikon(kopt === k ? 'bock' : k), x + 4, yy + 3);
        if (!kopt) { g.drawImage(RT.ikon('glimmer'), x + bw - 18 - textW(tal(c)), yy + 3); skriv(tal(c), x + bw - 4, yy + 7, { align: 'r', color: PAL.gul0, shadow: 'rgba(0,0,0,0.3)' }); }
        const s = T(MOLLY[k].text), s2 = textW(s) <= bw - 2 ? s : T(MOLLY[k].namn);
        skriv(s2, x + bw / 2, yy + 22, { align: 'c', color: PAL.vit, shadow: 'rgba(0,0,0,0.3)' });
        zon(id, x, my + 17, bw, 37, () => { if (gar && kopMolly(k)) H.mollyKopt?.(k); else if (!kopt) H.mollyNej?.(k); }, { ljud: null, nyp: 1 });
      });
    }
    const by = r.y + r.h - 64;
    if (!slutDagens) knapp('djupare', r.ix, by, r.iw, 26, nasta > ANTAL_LAGER ? T(['Into the Deep: layer {0}', 'In i Djupet: lager {0}'], nasta) : T(['Dig deeper: layer {0}', 'Gräv djupare: lager {0}'], nasta), () => { stang(); H.djupare?.(); }, { farg: 'gul', ljud: 'grav' });
    knapp('hem', r.ix, by + 30, r.iw, 24, T(['Head home with {0} glimmer', 'Vänd hem med {0} glimmer'], tal(D.fynd * (karnan ? 1.5 : 1))), () => { stang(); H.hem?.(true, karnan); }, { farg: karnan ? 'gul' : 'tra' });
  },

  // ===== resultatet =====
  slut(d, t) {
    const res = d.res || {};
    const GG = res.gang, titel = GG && res.hemma ? (GG.vann ? T(['Tunnel cleared!', 'Gången klar!']) : T(["Time's up!", 'Tiden är slut!'])) : res.karnan ? T(['The core!', 'Kärnan!']) : res.hemma ? T(['Home again!', 'Hemma igen!']) : T(['Pim fled home', 'Pim flydde hem']);
    const rad3 = radMed(), kan = rad3.filter((x) => x.c <= S.glimmer).slice(0, V.H - V.top - V.bot < 330 ? 1 : 3);
    const tips = !res.hemma ? (d.tips ||= fallTips()) : null, nyheter = d.nyheter || [], flydde = T(['The critters got too close, so Pim scurried home and dropped some glimmer on the way.', 'Krypen kom för nära, så Pim skuttade hem och tappade lite glimmer på vägen.']);
    const fallH = res.hemma ? 0 : wrap(flydde, 212).length * LINE + 2 + (res.tappat ? 14 + (tips ? wrap(tips, 212).length * LINE : 0) : 0);   // texterna när Pim föll, olika långa på olika språk
    const r = ram(232, 130 + fallH + (kan.length ? 14 + kan.length * 24 : 14) + (nyheter.length + (d.nasta ? 1 : 0)) * 11 + (d.rekord ? 14 : 0), titel, { stang: false });
    let y = r.iy + 2;
    if (!res.hemma) y += stycke(flydde, r.ix, y, r.iw, { color: ink2 }) + 2;
    const rader = [
      GG ? [T(GANGAR[GG.typ].namn) + (GG.steg === 2 ? ' II' : ''), `${GG.n}/${GG.mal}`] : [T(['Deepest layer', 'Djupaste lager']), String(res.lager)],
      [T(['Time', 'Tid']), tid(res.tid)],
      [T(['Critters', 'Kryp']), tal(res.kryp)],
    ];
    for (const [a, b] of rader) { skriv(a, r.ix, y, { color: ink2 }); skriv(b, r.ix + r.iw, y, { align: 'r', color: ink }); y += 11; }
    y += 3;
    // a7: glimret räknas upp med plopp
    const sek = (performance.now() - R.t0) / 1000, upp = Math.min(1, Math.max(0, (sek - 0.2) / 0.9)), visat = Math.round(res.glimmer * upp);
    if (upp > 0 && upp < 1 && Math.floor(sek * 12) !== d.ploppNr) { d.ploppNr = Math.floor(sek * 12); H.ljud?.('plop'); }
    rect(r.ix, y, r.iw, 28, PAL.pap1); rect(r.ix, y, r.iw, 1, PAL.pap3); rect(r.ix, y + 27, r.iw, 1, PAL.pap3);
    g.drawImage(RT.ikon('glimmer'), r.ix + 4, y + 7);
    skriv(`+${tal(visat)}`, r.ix + 22, y + 7, { color: PAL.gul3, scale: 2 });
    y += 31;
    // m8: det tappade glimret syns tydligt, med ett tips
    if (res.tappat) { skriv(T(['Dropped {0} glimmer', 'Tappade {0} glimmer'], tal(res.tappat)), V.W / 2, y, { align: 'c', color: PAL.rod2 }); y += 11; if (tips) { y += stycke(tips, r.ix, y, r.iw, { color: ink2, align: 'c' }); } y += 3; }
    if (d.rekord && upp >= 1) { const b = Math.max(0, 1 - (sek - 1.1) / 0.25); skriv(T(['New record!', 'Nytt rekord!']), V.W / 2, y - Math.round(Math.sin(Math.min(1, (sek - 1.1) / 0.25) * Math.PI) * 4) * (b > 0 ? 1 : 0), { align: 'c', color: PAL.rod2 }); }
    if (d.rekord) y += 14;
    for (const s2 of nyheter) { skriv(s2, V.W / 2, y, { align: 'c', color: PAL.gras3 }); y += 11; }
    if (d.nasta) { skriv(d.nasta, V.W / 2, y, { align: 'c', color: PAL.kri3 }); y += 11; }
    // u2: «Nu har du råd med» med köpknapp direkt i resultatet, annars vad nästa sak kostar
    if (kan.length) {
      skriv(T(['Now you can afford', 'Nu har du råd med']), r.ix, y, { color: ink }); y += 12;
      for (const x of kan) {
        rad(r.ix - 2, y, r.iw + 4, 22);
        skriv(x.namn, r.ix + 2, y + 7, { color: ink });
        knapp('rad_' + x.id, r.ix + r.iw - 66, y + 2, 66, 18, tal(x.c), () => { if (x.kop()) { H.kopt?.(x.ev); H.ljud?.('build'); } }, { farg: 'gron', ikon: RT.ikon('glimmer'), ljud: null });
        y += 24;
      }
    } else if (rad3.length) { const n = rad3[0]; skriv(T(['Next: {0} for {1} glimmer', 'Nästa: {0} för {1} glimmer'], n.namn, tal(n.c)), V.W / 2, y, { align: 'c', color: ink2 }); y += 14; }
    const bw = Math.floor(r.iw / 2) - 2;
    knapp('grav_igen', r.ix, r.y + r.h - 38, bw, 28, GG ? T(['Tunnels', 'Sidogångar']) : T(['Dig again', 'Gräv igen']), () => { stang(); H.gravIgen?.(GG ? 'gangar' : 'forbered'); }, { farg: 'gul', ljud: 'grav' });
    knapp('tillbyn', r.ix + bw + 4, r.y + r.h - 38, bw, 28, T(['Village', 'Till byn']), () => { stang(); H.tillByn?.(); }, { farg: 'tra' });
  },

  // ===== paus =====
  paus() {
    const r = ram(210, 180, T(['Paused', 'Paus']), { typ: 'jord', stang: false });
    let y = r.iy + 4;
    knapp('fortsatt', r.ix, y, r.iw, 26, T(['Continue', 'Fortsätt']), () => { stang(); H.fortsatt?.(); }, { farg: 'gul' });
    y += 32;
    knapp('p_musik', r.ix, y, r.iw / 2 - 2, 22, T(['Music', 'Musik']) + (S.ljud.musik > 0 ? ' ✓' : ' ✗'), () => H.vaxlaMusik?.(), { farg: 'tra' });
    knapp('p_ljud', r.ix + r.iw / 2 + 2, y, r.iw / 2 - 2, 22, T(['Sound', 'Ljud']) + (S.ljud.ljud > 0 ? ' ✓' : ' ✗'), () => H.vaxlaLjud?.(), { farg: 'tra' });
    y += 30;
    stycke(T(['Giving up means fleeing home and keeping 60% of the glimmer.', 'Att ge upp betyder att fly hem och behålla 60 % av glimret.']), r.ix, y, r.iw, { color: PAL.vit2 });
    knapp('geupp', r.ix, r.y + r.h - 36, r.iw, 24, T(['Give up and flee home', 'Ge upp och fly hem']), () => { stang(); H.geUpp?.(); }, { farg: 'rod' });
  },

  // ===== stugorna =====
  stuga(d, t) {
    const k = d.k, byggd = S.stugor[k] > 0, def = STUGOR[k];
    if (!byggd) {
      const c = kostStuga(k), r = ram(220, 170, T(def.namn));
      g.drawImage(RT.stuga(k, 1), Math.round(V.W / 2 - 32), r.iy);
      stycke(T(def.text), r.ix, r.iy + 58, r.iw, { color: ink2, align: 'c' });
      knapp('bygg', r.ix, r.y + r.h - 36, r.iw, 26, T(['Build for {0}', 'Bygg för {0}'], tal(c)) + med(c), () => { if (byggStuga(k)) H.byggt?.(k); else saknas(c, 'bygg_' + k); }, { farg: S.glimmer >= c ? 'gron' : 'gra', ikon: RT.ikon('glimmer'), ljud: null });
      return;
    }
    if (k === 'kok') return kok();
    if (k === 'bod') return bod(t);
    if (k === 'smedja') return smedja();
    if (k === 'stall') return stall();
  },

  // ===== butiken =====
  butik() {
    const maxH = V.H - V.top - V.bot - 24, tw = 0;
    const r0w = Math.min(240, V.W - 12), iw = r0w - 20, textB = iw - 52;
    // radernas höjd efter hur många rader texten blir: namn, bild till vänster, text och en 44 pt hög köpknapp under texten
    const hojd = (k) => { const p = KOP[k], n = wrap(T(p.text), textB).length; return Math.max(52, 16 + n * LINE + 32); };
    const not = T(['No subscriptions. Bundles follow your Apple account; glimmer packs are used up. The whole cave can be beaten for free.', 'Inga prenumerationer. Paketen följer ditt Apple-konto, glimmerpaketen förbrukas. Hela grottan går att klara gratis.']);
    const total = KOPORDNING.reduce((a, k) => a + hojd(k) + 4, 0) + 30 + wrap(not, iw).length * LINE + 4;
    const r = ram(r0w, Math.min(maxH, total + 32), T(['Shop', 'Butik']), { bandFarg: PAL.rod2 });
    const R2 = rulla(r.ix - 2, r.iy + 8, r.iw + 4, r.h - 32, total);
    let y = r.iy + 8 + R2.dy;
    for (const k of KOPORDNING) {
      const p = KOP[k], ag = ager(k), stor = k === 'allt', h = hojd(k);
      kort(r.ix - 2, y, r.iw + 4, h, stor ? PAL.gul0 : PAL.pap1, PAL.vit, PAL.kontur, stor ? PAL.gul1 : PAL.pap3); kort(r.ix, y + 15, 43, 33, stor ? PAL.vit : PAL.pap0, PAL.vit, stor ? PAL.gul2 : PAL.pap3);
      skriv(T(p.namn), r.ix + 2, y + 4, { color: ink });
      if (p.basta && !ag) { const s2 = T(['Best value', 'Bäst värde']), w = textW(s2) + 6; kort(r.ix + r.iw - w - 1, y + 2, w + 1, 12, PAL.rod1, PAL.rod0, PAL.rod3); skriv(s2, r.ix + r.iw - w / 2, y + 4, { align: 'c', color: PAL.vit }); }
      g.drawImage(RT.kopBild(k), r.ix + 2, y + 16);
      stycke(T(p.text), r.ix + 46, y + 16, textB, { color: ink2 });
      const pris = ag ? T(['Owned', 'Köpt']) : H.pris?.(k) || p.usd;
      knapp('kop_' + k, r.ix + r.iw - 70, y + h - 30, 70, 26, pris, () => H.kop?.(k), { farg: ag ? 'gra' : 'gron', av: ag, ljud: null });
      y += h + 4;
    }
    knapp('aterstall', r.ix, y + 2, r.iw, 24, T(['Restore purchases', 'Återställ köp']), () => H.aterstall?.(), { farg: 'tra' });
    stycke(not, r.ix, y + 30, r.iw, { color: PAL.pap4, align: 'c' });
    rullaSlut(R2);
    // fler köp nedanför: en tydlig markering, inte bara en skugga
    if (R2.max > 0 && (R.data.sy || 0) < R2.max - 6) {
      const s3 = T(['More below', 'Fler köp nedanför']), w = textW(s3) + 18, bx = Math.round(V.W / 2 - w / 2), by = R2.y + R2.h - 13;
      kort(bx, by, w, 12, PAL.tra2, PAL.tra0, PAL.kontur, PAL.tra4);
      for (let i = 0; i < 3; i++) rect(bx + 4 + i, by + 4 + i, 5 - i * 2, 1, PAL.vit);
      skriv(s3, bx + 12, by + 3, { color: PAL.vit });
      zon('mer_kop', bx, by, w, 12, () => { R.data.sy = Math.min(R2.max, (R.data.sy || 0) + 80); }, { nyp: 2 });
    }
  },

  // ===== dagens gåva och svit =====
  gava(d, t) {
    const r = ram(232, 236, T(['Daily gift', 'Dagens gåva']), { bandFarg: PAL.rod1 });
    const dagIdx = S.gava.i % 7, klar = gavaKlar();
    const cw = Math.floor((r.iw - 6) / 4), ch = 46;
    GAVOR.forEach((gv, i) => {
      const x = r.ix + (i % 4) * (cw + 2) + (i >= 4 ? Math.floor(cw / 2) : 0), y = r.iy + Math.floor(i / 4) * (ch + 4);
      const idagKort = i === dagIdx;
      kort(x, y, cw, ch, idagKort && klar ? PAL.gul0 : i < dagIdx ? PAL.pap2 : PAL.pap1, PAL.vit, idagKort && klar ? PAL.gul3 : PAL.pap4, idagKort && klar ? PAL.gul1 : PAL.pap3);
      skriv(T(['Day {0}', 'Dag {0}'], i + 1), x + cw / 2, y + 3, { align: 'c', color: ink2 });
      g.drawImage(gv.lada ? RT.kista(0) : gv.stor ? RT.ikon('gava') : RT.ikon('glimmer'), Math.round(x + cw / 2 - 7), y + 14);
      skriv(tal(gv.glimmer), x + cw / 2, y + 33, { align: 'c', color: ink });
      if (i < dagIdx) g.drawImage(RT.ikon('bock'), x + cw - 13, y + 1);
      if (idagKort && klar && Math.floor(t * 3) % 2) rect(x, y, cw, 1, PAL.rod1);
    });
    let y = r.iy + 2 * (ch + 4) + 4;
    const sv = svitNu();
    g.drawImage(RT.ikon('svit'), r.ix, y - 2);
    skriv(T(['{0} days dug: +{1}% on gifts', '{0} grävda dagar: +{1} % på gåvorna'], sv, Math.round(svitBonus() * 100)), r.ix + 16, y + 1, { color: ink });
    y += 13;
    const nasta = Object.values(BAGGAR).map((b) => lasDag(b.las)).filter((n) => n > S.svit.bast).sort((a, b) => a - b)[0];
    if (nasta) stycke(T(['A new beetle friend joins after {0} days of digging. A missed day costs nothing.', 'En ny skalbaggsvän kommer efter {0} grävda dagar. En missad dag kostar inget.'], nasta), r.ix, y, r.iw, { color: ink2 });
    knapp('ta_gava', r.ix, r.y + r.h - 36, r.iw, 26, klar ? T(['Open gift', 'Öppna gåvan']) : T(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { if (!klar) return; const res = taGava(); if (res) { H.gava?.(res); } }, { farg: klar ? 'rod' : 'gra', av: !klar, ljud: null });
  },

  // ===== lagerkartan =====
  karta(d, t) {
    const r = ram(236, V.H - V.top - V.bot - 24, T(['Layer map', 'Lagerkartan']));
    const rh = Math.min(26, Math.floor((r.h - 78) / ANTAL_LAGER));
    for (let l = 1; l <= ANTAL_LAGER; l++) {
      const y = r.iy + (l - 1) * rh, L = LAGER[l], klar = S.besegrad >= l, nadd = S.djupast >= l, nasta = l === S.besegrad + 1;
      const rw = Math.round(r.iw * (1 - (l - 1) * 0.035)), cx = V.W / 2, f = MILJO[L.m];
      const farg = { rot: PAL.jord2, kri: PAL.kri2, svp: PAL.svamp2, glo: PAL.glod2 }[L.m];
      const kx0 = Math.round(cx - rw / 2), my = y + Math.round(rh / 2), mork = { rot: PAL.jord4, kri: PAL.kri4, svp: PAL.svamp3, glo: PAL.glod3 }[L.m], ljusK = { rot: PAL.jord0, kri: PAL.kri0, svp: PAL.svamp0, glo: PAL.glod0 }[L.m];
      kort(kx0, y + 1, rw, rh - 2, klar ? farg : nadd || nasta ? PAL.pap2 : PAL.pap1, klar ? ljusK : PAL.vit, klar ? PAL.kontur : PAL.pap4, klar ? mork : PAL.pap3);
      // siffran i en rund medaljong och miljöns märke bredvid
      rect(kx0 + 3, my - 6, 13, 12, klar ? mork : PAL.pap3); rect(kx0 + 4, my - 7, 11, 14, klar ? mork : PAL.pap3);
      skriv(`${l}`, kx0 + 10, my - 4, { align: 'c', color: klar ? PAL.vit : ink });
      if (nadd || nasta) g.drawImage(RT.ikon('mi_' + L.m), kx0 + 19, my - 7);
      const namn = nadd || nasta ? T(L.vakt) : '???';
      skriv(namn, cx, y + Math.round(rh / 2) - 4, { align: 'c', color: klar ? PAL.vit : nasta ? PAL.rod2 : ink2 });
      if (klar) g.drawImage(RT.ikon('bock'), Math.round(cx + rw / 2) - 16, y + Math.round(rh / 2) - 7);
      else if (nasta && Math.floor(t * 2) % 2) prick(Math.round(cx + rw / 2) - 8, y + Math.round(rh / 2) - 1);
      if (STARTLAGER.includes(l) && startlager().includes(l) && l > 1) skriv('>', Math.round(cx - rw / 2) - 8, y + Math.round(rh / 2) - 4, { color: PAL.gras3 });
    }
    const y = r.iy + ANTAL_LAGER * rh + 2;
    const yy = y + stycke(S.djupast > ANTAL_LAGER ? T(['The Deep: your best is layer {0}.', 'Djupet: ditt bästa är lager {0}.'], S.djupast) : T(['Beat a guardian to light up its layer. Beating layers 3, 6 and 9 lets you start deeper.', 'Besegra en vakt så tänds lagret. Klarar du lager 3, 6 och 9 kan du börja djupare.']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    const tunnlar = gangarOppna().length > 0, kb = tunnlar ? Math.floor(r.iw / 2) - 2 : r.iw;
    if (tunnlar) knapp('k_gangar', r.ix + kb + 4, Math.max(yy + 2, r.y + r.h - 34), kb, 24, T(['Tunnels', 'Sidogångar']), () => ovanpa('gangar'), { farg: 'lila' });
    knapp('bok', r.ix, Math.max(yy + 2, r.y + r.h - 34), kb, 24, T(['Critter Book', 'Krypboken']), () => ovanpa('bok'), { farg: 'tra', ikon: tunnlar ? null : RT.ikon('bok') });
  },

  // ===== sidogångarna =====
  gangar(d, t) {
    const ks = Object.keys(GANGAR), B = Math.min(240, V.W - 12) - 20, ingress = T(['Every day, the first win in each tunnel gives a bonus. If Pim falls you keep {0}% of the glimmer.', 'Varje dag ger första segern i varje gång en bonus. Faller Pim behåller du {0} % av glimret.'], harRelik('hem') ? 70 : 60);
    const hojd = (k) => (!gangOppen(k) ? 32 : 16 + (GANGAR[k].bland ? 2 : wrap(T(GANGAR[k].text), B - 26).length) * LINE + 31), top0 = wrap(ingress, B - 14).length * LINE + 4, total = top0 + ks.reduce((a, k) => a + hojd(k), 0);
    const r = ram(240, Math.min(V.H - V.top - V.bot - 24, total + 22), T(['Side tunnels', 'Sidogångarna']), { bandFarg: PAL.kri3 });
    const R2 = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 22, total);
    let y = r.iy + R2.dy;
    stycke(ingress, r.ix, y, r.iw - 14, { color: ink2 }); y += top0;
    for (const k of ks) {
      const G = GANGAR[k], rh = hojd(k), ok = gangOppen(k), klar = gangKlarIdag(k), steg2 = ok && gangSteg2(k), q = ok ? gangRegler(k, 1) : null;
      rad(r.ix - 2, y, r.iw + 4, rh - 4, !ok);
      fack(r.ix + 2, y + 6, ok ? 'tra' : 'pap'); g.drawImage(RT.ikon(ok ? 'g_' + k : 'las'), r.ix + 3, y + 7);
      skriv(ok ? T(G.namn) : '???', r.ix + 23, y + 4, { color: ok ? ink : PAL.pap4 });
      if (!ok) { skriv(T(['Opens after {0} days dug', 'Öppnar efter {0} grävda dagar'], lasDag(G.las)), r.ix + 23, y + 16, { color: PAL.pap4 }); y += rh; continue; }
      let ty = y + 15;
      if (G.bland) { const b2 = Object.values(GANGAR).find((x) => x.uppdrag === q.uppdrag); skriv((q.mork ? T(GANGAR.mork.namn) : T(GANGAR.vatten.namn)) + ' +', r.ix + 23, ty, { color: ink2 }); skriv(T(b2.namn), r.ix + 23, ty + 10, { color: ink2 }); }
      else stycke(T(G.text), r.ix + 23, ty, r.iw - 26, { color: ink2 });
      const by = y + rh - 33;
      if (klar) { g.drawImage(RT.ikon('bock'), r.ix + 1, by + 5); }
      else { g.drawImage(RT.ikon('glimmer'), r.ix, by + 5); skriv(`+${tal(gangBonus(1))}`, r.ix + 15, by + 9, { color: PAL.gul3 }); }
      const bw = steg2 ? 56 : 84;
      if (steg2) knapp('gang2_' + k, r.ix + r.iw - bw, by, bw, 24, T(['Level {0}', 'Nivå {0}'], 'II'), () => { stang(); H.dyk?.({ gang: k, steg: 2 }); }, { farg: 'lila', ljud: 'grav' });
      knapp('gang_' + k, r.ix + r.iw - bw * (steg2 ? 2 : 1) - (steg2 ? 3 : 0), by, bw, 24, steg2 ? T(['Level {0}', 'Nivå {0}'], 'I') : T(['Enter', 'Gå in']), () => { stang(); H.dyk?.({ gang: k, steg: 1 }); }, { farg: klar ? 'tra' : 'gul', ljud: 'grav' });
      y += rh;
    }
    rullaSlut(R2);
  },
  // ===== Fossilhyddan =====
  fossil(d, t) {
    const att = fossilAttMontera(), nu = fossilNu();
    if (!d.k || (d.satt && harFossil(d.k))) { d.k = att[0] || nu || FOSSILER[0]; d.satt = false; }
    const r = ram(240, 226, T(['Fossil Hut', 'Fossilhyddan']));
    const kw = Math.floor(r.iw / 5), kh = 34;
    FOSSILER.forEach((k, i) => {   // montrarna: tryck på en för att se den nedanför
      const l = fossilLage(k), x = r.ix + (i % 5) * kw, y = r.iy + 2 + Math.floor(i / 5) * (kh + 2), vald = d.k === k;
      kort(x, y, kw - 2, kh, vald ? PAL.gul0 : l.monterad ? PAL.pap0 : PAL.pap1, PAL.vit, vald ? PAL.gul3 : PAL.pap4, PAL.pap3);
      g.drawImage(RT.fossil(k, l.har, l.av), Math.round(x + (kw - 2) / 2 - 15), y + 4);
      if (l.monterad) g.drawImage(RT.ikon('bock'), x + kw - 15, y + 21);
      else if (l.hel) prick(x + kw - 7, y + 4);
      zon('fossil_' + k, x, y, kw - 2, kh, () => { d.k = k; }, { nyp: 1 });
    });
    let y = r.iy + 2 * (kh + 2) + 6;
    const k = d.k, l = fossilLage(k), F = FOSSIL[k], kand = l.har > 0;
    rad(r.ix - 2, y, r.iw + 4, 92);
    skriv(kand ? T(F.namn) : '???', V.W / 2, y + 5, { align: 'c', color: ink });
    skriv(T(F.text), V.W / 2, y + 17, { align: 'c', color: l.monterad ? PAL.gras3 : ink2 });
    for (let i = 0; i < l.av; i++) { const X = Math.round(V.W / 2 - l.av * 7 + i * 14); g.globalAlpha = i < l.har ? 1 : 0.25; g.drawImage(RT.fossilbit(0), X, y + 29); g.globalAlpha = 1; }
    skriv(T(['{0} of {1} pieces', '{0} av {1} bitar'], l.har, l.av), V.W / 2, y + 43, { align: 'c', color: ink2 });
    if (l.monterad) skriv(T(['On display! Pim has this skill now.', 'Monterad! Pim har förmågan nu.']), V.W / 2, y + 68, { align: 'c', color: PAL.gras3 });
    else if (l.hel) knapp('montera', r.ix + 20, y + 56, r.iw - 40, 28, T(['Assemble for {0}', 'Montera för {0}'], tal(F.kost)), () => { if (monteraFossil(k)) { d.satt = false; H.monterat?.(k); } else saknas(F.kost, 'fossil'); }, { farg: S.glimmer >= F.kost ? 'gron' : 'gra', ikon: RT.ikon('glimmer'), ljud: null });
    else stycke(T(['Guardians and side tunnels hide the pieces.', 'Vakter och sidogångar gömmer bitarna.']), r.ix + 4, y + 60, r.iw - 8, { align: 'c', color: PAL.pap4 });
    y += 97;
    const kvar = fossilKvar();
    stycke(!nu ? T(['Every fossil is found!', 'Alla fossil är hittade!']) : kvar ? T(['Pieces to find right now: {0}', 'Bitar att hitta just nu: {0}'], kvar) : T(['No more pieces today. Dig tomorrow for new ones!', 'Inga fler bitar i dag. Gräv i morgon så finns nya!']), r.ix, y, r.iw, { align: 'c', color: ink2 });
  },

  // ===== kompisar =====
  vanner(d) {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 24, 340), T(['Friends', 'Kompisar']));
    const kod = H.minKod?.() || '······';
    skriv(T(['Your friend code', 'Din kompiskod']), V.W / 2, r.iy, { align: 'c', color: ink2 });
    skriv(kod.replace(/(\d{3})(\d{3})/, '$1 $2'), V.W / 2, r.iy + 11, { align: 'c', color: PAL.rod2, scale: 2 });
    const bw = Math.floor(r.iw / 2) - 2;
    knapp('bjud', r.ix, r.iy + 32, bw, 22, T(['Invite', 'Bjud in']), () => H.bjudIn?.(), { farg: 'gron', ikon: RT.ikon('dela') });
    knapp('laggtill', r.ix + bw + 4, r.iy + 32, bw, 22, T(['Add code', 'Lägg till']), () => ovanpa('kod', { s: '' }), { farg: 'tra' });
    let y = r.iy + 62;
    const lista = H.vanLista?.() || [];
    if (!lista.length) y += stycke(T(['No friends yet. Share your code, and you will see how deep your friends dig in the daily dive.', 'Inga kompisar än. Dela din kod, så ser du hur djupt kompisarna gräver i dagens dykning.']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    for (const v of lista.slice(0, 8)) {
      rad(r.ix - 2, y, r.iw + 4, 20);
      if (v.inne) { rect(r.ix + 2, y + 7, 5, 5, PAL.gras2); px(r.ix + 3, y + 8, PAL.gras0); }
      skriv(v.namn, r.ix + 10, y + 6, { color: ink });
      const s = v.idag ? T(['Layer {0} today', 'Lager {0} i dag'], v.idag.stjarnor) : '—';
      skriv(s, r.ix + r.iw - 2, y + 6, { align: 'r', color: v.idag ? PAL.gras3 : PAL.pap4 });
      y += 22;
    }
    // radera allt om mig på kompisservern (integritetspolicyn pekar hit); två tryck så att ingen raderar av misstag
    const bek = R.data.bek;
    knapp('nollstall', r.ix + 30, r.y + r.h - 54, r.iw - 60, 16, bek ? T(['Tap again to erase', 'Tryck igen för att radera']) : T(['Reset my friend code', 'Nollställ min kompiskod']), () => { if (!bek) { R.data.bek = true; return; } R.data.bek = false; H.nollstall?.(); }, { farg: bek ? 'rod' : 'gra' });
    knapp('fler_v', r.ix, r.y + r.h - 32, r.iw, 22, T(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => ovanpa('fler'), { farg: 'bla', ikon: RT.ikon('fler') });
  },
  kod(d) {
    const r = ram(200, 236, T(['Friend code', 'Kompiskod']));
    const s = d.s || '';
    rect(r.ix, r.iy, r.iw, 22, PAL.pap2);
    skriv((s + '······'.slice(s.length)).replace(/(.{3})(.{3})/, '$1 $2'), V.W / 2, r.iy + 4, { align: 'c', color: ink, scale: 2 });
    const kw = Math.floor((r.iw - 8) / 3);
    const tangenter = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'];
    tangenter.forEach((tk, i) => {
      const x = r.ix + (i % 3) * (kw + 4), y = r.iy + 28 + Math.floor(i / 3) * 26;
      knapp('tk' + tk, x, y, kw, 22, tk, () => {
        if (tk === '<') d.s = s.slice(0, -1);
        else if (tk === 'OK') { if (s.length === 6) { H.laggTill?.(s); stang(); } }
        else if (s.length < 6) d.s = s + tk;
      }, { farg: tk === 'OK' ? (s.length === 6 ? 'gron' : 'gra') : 'tra' });
    });
  },

  // ===== veckotopplistan (dagens dykning) =====
  topp(d, t) {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 24, 330), T(['Weekly top list', 'Veckans topplista']), { bandFarg: PAL.gul2 });
    const tp = H.topp?.();
    let y = r.iy;
    y += stycke(T(['Best daily dive this week. Same cave for everyone.', 'Veckans bästa dagliga dykning. Samma grotta för alla.']), r.ix + 4, y, r.iw - 26, { color: ink2, align: 'c' }) + 4;
    if (!tp) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, y + 10, { align: 'c', color: PAL.pap4 }); }
    else {
      for (const e of (tp.topp || []).slice(0, 10)) {
        rad(r.ix - 2, y, r.iw + 4, 17);
        if (e.jag) rect(r.ix - 1, y + 1, r.iw + 2, 15, PAL.gul0);
        skriv(`${e.plats}.`, r.ix + 2, y + 5, { color: ink2 });
        skriv(e.namn, r.ix + 18, y + 5, { color: ink });
        skriv(T(['L{0}', 'L{0}'], e.lager) + ' · ' + tal(e.poang), r.ix + r.iw - 2, y + 5, { align: 'r', color: PAL.gras3 });
        y += 18;
      }
      if (!(tp.topp || []).length) { y += stycke(T(['Nobody has dived this week yet. Be the first!', 'Ingen har dykt den här veckan än. Bli först!']), r.ix, y, r.iw, { color: ink2, align: 'c' }); }
      if (tp.min) { y += 4; skriv(T(['You: place {0} of {1}', 'Du: plats {0} av {1}'], tp.min.plats, tp.antal), V.W / 2, y, { align: 'c', color: PAL.rod2 }); }
      if (tp.cachad) skriv(T(['(offline)', '(utan nät)']), V.W / 2, r.y + r.h - 46, { align: 'c', color: PAL.pap4 });
      if (S.djupast > ANTAL_LAGER) skriv(T(['Your deepest: layer {0} in the Deep', 'Ditt djupaste: lager {0} i Djupet'], S.djupast), V.W / 2, r.y + r.h - 58, { align: 'c', color: PAL.glod2 });
    }
    const gjord = S.dagens.datum === idag() && S.dagens.gjord;
    knapp('topp_dyk', r.ix, r.y + r.h - 34, r.iw, 24, gjord ? T(['Done today: layer {0}', 'Klar i dag: lager {0}'], S.dagens.lager) : T(['Start the daily dive', 'Starta dagens dykning']), () => { if (!gjord) { stang(); visa('dagens'); } }, { farg: gjord ? 'gra' : 'bla', av: gjord });
  },
  dagens(d, t) {
    const r = ram(226, 210, T(['Daily dive', 'Dagens dykning']), { bandFarg: PAL.kri3 });
    const gjord = S.dagens.datum === idag() && S.dagens.gjord;
    let y = r.iy;
    y += stycke(T(['The same cave for everyone today. Each layer lasts 90 seconds, then its guardian comes. How deep can you dig?', 'Samma grotta för alla i dag. Varje lager varar 90 sekunder, sedan kommer vakten. Hur djupt kommer du?']), r.ix, y, r.iw, { color: ink2 }) + 6;
    const ord = dagensOrdning(dagNr());
    ord.forEach((m, i) => {
      const x = r.ix + i * Math.floor(r.iw / 4), farg = { rot: PAL.jord2, kri: PAL.kri2, svp: PAL.svamp2, glo: PAL.glod2 }[m];
      kort(x + 2, y, Math.floor(r.iw / 4) - 4, 31, farg, 'rgba(255,248,236,0.5)', PAL.kontur, 'rgba(42,28,30,0.35)');
      skriv(`${i * 3 + 1}–${i * 3 + 3}`, x + Math.floor(r.iw / 8), y + 3, { align: 'c', color: PAL.vit });
      const ik = RT.ikon('mi_' + m);
      g.drawImage(ik, Math.round(x + Math.floor(r.iw / 8) - ik.width / 2), y + 28 - ik.height);
    });
    y += 36;
    stycke(T(['One try per day. Top list resets on Monday.', 'Ett försök per dag. Topplistan börjar om på måndag.']), r.ix, y, r.iw, { align: 'c', color: PAL.pap4 });
    knapp('dagens_start', r.ix, r.y + r.h - 36, r.iw, 26, gjord ? T(['Done today: layer {0}', 'Klar i dag: lager {0}'], S.dagens.lager) : T(['Start', 'Starta']), () => { if (gjord) return; stang(); H.dyk?.({ lager: 1, dagens: true }); }, { farg: gjord ? 'gra' : 'bla', av: gjord, ljud: gjord ? null : 'grav' });
  },

  // ===== inställningar =====
  install() {
    const r = ram(230, Math.min(V.H - V.top - V.bot - 20, 322), T(['Settings', 'Inställningar']));
    let y = r.iy;
    const bw = Math.floor(r.iw / 2) - 2;
    const rader = [
      [['m', T(['Music', 'Musik']) + (S.ljud.musik > 0 ? ' ✓' : ' ✗'), () => H.vaxlaMusik?.()], ['l', T(['Sound', 'Ljud']) + (S.ljud.ljud > 0 ? ' ✓' : ' ✗'), () => H.vaxlaLjud?.()]],
      [['n', T(['Notifications', 'Notiser']) + (H.notisPa?.() ? ' ✓' : ' ✗'), () => H.vaxlaNotis?.()], ['s', sprakNamn(), () => ovanpa('sprak')]],
      [['g', T(['How to play', 'Så spelar man']), () => { stang(); H.guide?.(); }], ['a', T(['Restore', 'Återställ köp']), () => H.aterstall?.()]],
      [['b', T(['Rate the game', 'Betygsätt']), () => H.betyg?.()], ['f', T(['More games', 'Fler spel']), () => ovanpa('fler')]],
      [['i', T(['Privacy', 'Integritet']), () => H.lank?.('privacy')], ['h', T(['Support', 'Hjälp']), () => H.lank?.('support')]],
    ];
    for (const par of rader) {
      par.forEach(([id, s, f], i) => knapp('in_' + id, r.ix + i * (bw + 4), y, bw, 22, s, f, { farg: id === 'f' ? 'bla' : 'tra' }));
      y += 26;
    }
    y += 4;
    stycke(T(['Burrowbright collects anonymous statistics (no name, no tracking) to make the game better.', 'Burrowbright samlar anonym statistik (inget namn, ingen spårning) för att göra spelet bättre.']), r.ix, y, r.iw, { color: PAL.pap4, align: 'c' });
    skriv(H.versionsrad?.() || '', V.W / 2, r.y + r.h - 18, { align: 'c', color: PAL.pap4 });
  },
  sprak() {
    const r = ram(230, 46 + Math.ceil(SPRAKLISTA.length / 2) * 22, T(['Language', 'Språk']));
    const bw = Math.floor(r.iw / 2) - 2;
    SPRAKLISTA.forEach(([k, n], i) => knapp('sp_' + k, r.ix + (i % 2) * (bw + 4), r.iy + Math.floor(i / 2) * 22, bw, 20, n, () => bytSprak(k), { farg: k === SPRAK ? 'gul' : 'tra' }));
  },
  fler() {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 24, 340), T(['More games', 'Fler spel']), { bandFarg: PAL.kri3 });
    const lista = H.flerLista?.() || [];
    if (!lista.length) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, r.iy + 10, { align: 'c', color: PAL.pap4 }); return; }
    const per = Math.floor((r.h - 30) / 26), maxW = r.iw - 40;
    lista.slice(0, per).forEach((a, i) => {
      const y = r.iy + i * 26;
      rad(r.ix - 2, y, r.iw + 4, 24);
      // u9: reservikon när bilden saknas, namnet kortas efter bredden, pil till höger
      if (a.bild?.complete && a.bild.naturalWidth) g.drawImage(a.bild, r.ix, y + 2, 20, 20);
      else { const f = [PAL.rod1, PAL.kri2, PAL.gras2, PAL.gul2, PAL.svamp2][i % 5]; rect(r.ix, y + 2, 20, 20, PAL.kontur); rect(r.ix + 1, y + 3, 18, 18, f); rect(r.ix + 1, y + 3, 18, 1, PAL.vit); skriv((a.namn || '?')[0].toUpperCase(), r.ix + 10, y + 9, { align: 'c', color: PAL.vit, shadow: PAL.kontur }); }
      let namn = a.namn || '';
      if (textW(namn) > maxW) { namn = namn.split(':')[0]; while (textW(namn + '…') > maxW && namn.length > 3) namn = namn.slice(0, -1); if (namn !== (a.namn || '').split(':')[0]) namn += '…'; }
      skriv(namn, r.ix + 26, y + 8, { color: ink });
      skriv('>', r.ix + r.iw - 4, y + 8, { align: 'r', color: PAL.pap4 });
      zon('fler_' + i, r.ix - 2, y, r.iw + 4, 24, () => H.oppnaApp?.(a));
    });
  },

  // ===== u4: vapnen och egenskaperna i dykningen (tryck på platserna) =====
  platser() {
    const v = Object.entries(D.vapen), e2 = Object.entries(D.egen);
    const r = ram(232, 30 + (v.length + e2.length) * 24, T(['Your gear', 'Din utrustning']), { typ: 'jord' });
    let y = r.iy;
    for (const [k, w] of v) {
      g.drawImage(RT.ikon(k), r.ix, y + 2);
      skriv((w.evo ? T(EVO[k].namn) : T(VAPEN[k].namn)) + ' · ' + T(['Lv {0}', 'Niv {0}'], w.n), r.ix + 18, y + 1, { color: w.evo ? PAL.gul0 : PAL.vit1 });
      const mojlig = evoMojlig(k);
      const info = w.evo ? T(EVO[k].text) : EVO[k] ? (mojlig ? T(['Ready! Open a chest to evolve it.', 'Klart! Öppna en kista så utvecklas det.']) : T(['Lv 5 + {0} = {1}', 'Niv 5 + {0} = {1}'], T(EGEN[EVO[k].egen].namn), T(EVO[k].namn))) : T(VAPEN[k].text);
      skriv(info, r.ix + 18, y + 11, { color: mojlig ? PAL.gul0 : PAL.vit2 });
      y += 24;
    }
    for (const [k, n] of e2) {
      g.drawImage(RT.ikon(k), r.ix, y + 2);
      skriv(T(EGEN[k].namn) + ' · ' + T(['Lv {0}', 'Niv {0}'], n), r.ix + 18, y + 1, { color: PAL.vit1 });
      skriv(T(EGEN[k].text), r.ix + 18, y + 11, { color: PAL.vit2 });
      y += 24;
    }
  },
  // ===== s3: Krypboken =====
  bok() {
    const typer = Object.keys(FIENDE), maxH = V.H - V.top - V.bot - 24, total = 14 + typer.length * 26 + 16 + ANTAL_LAGER * 13;
    const r = ram(236, Math.min(maxH, total + 22), T(['Critter Book', 'Krypboken']));
    const R2 = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 22, total);
    let y = r.iy + R2.dy;
    skriv(T(['Defeat critters to fill the book.', 'Besegra kryp så fylls boken i.']), V.W / 2, y, { align: 'c', color: ink2 });
    y += 14;
    for (const k of typer) {
      const n = S.bok.kryp[k] || 0, tg = S.bok.tagna[k] || 0, sett = n > 0;
      rad(r.ix - 2, y, r.iw + 4, 24);
      if (sett) { const b = RT.fiende(k, 0); g.drawImage(b, r.ix + 10 - (b.width >> 1), y + 12 - (b.height >> 1)); } else skriv('?', r.ix + 10, y + 8, { align: 'c', color: PAL.pap4 });
      skriv(sett ? T(FIENDE[k].namn) : '???', r.ix + 24, y + 3, { color: ink });
      skriv(tal(n) + (tg < 3 ? ' / ' + tal(BOK_STEG[tg]) : ''), r.ix + 24, y + 13, { color: ink2 });
      if (tg < 3 && n >= BOK_STEG[tg]) knapp('bok_' + k, r.ix + r.iw - 62, y + 3, 62, 18, '+' + BOK_GLIMMER[tg], () => { const gl = bokTa(k); if (gl) H.bokTaget?.(gl); }, { farg: 'gul', ikon: RT.ikon('glimmer'), ljud: null });
      else pips(r.ix + r.iw - 20, y + 9, tg, 3);
      y += 26;
    }
    skriv(T(['Guardians', 'Vakterna']), r.ix, y + 3, { color: ink });
    y += 16;
    for (let l = 1; l <= ANTAL_LAGER; l++) {
      const ok = S.besegrad >= l;
      skriv(`${l}. ` + (ok ? T(LAGER[l].vakt) : '???'), r.ix + 4, y, { color: ok ? ink : PAL.pap4 });
      if (ok) g.drawImage(RT.ikon('bock'), r.ix + r.iw - 16, y - 3);
      y += 13;
    }
    rullaSlut(R2);
  },
  // ===== s6: relikhyllan =====
  reliker() {
    const ks = Object.keys(RELIKER);
    const r = ram(236, Math.min(V.H - V.top - V.bot - 24, 38 + ks.length * 22), T(['Relic shelf', 'Relikhyllan']));
    let y = r.iy;
    let visadTips = false;
    for (const k of ks) {
      const har = harRelik(k);
      rad(r.ix - 2, y, r.iw + 4, 20, !har);
      skriv(har ? T(RELIKER[k].namn) : '???', r.ix + 2, y + 2, { color: har ? ink : PAL.pap4 });
      if (har) skriv(T(RELIKER[k].text), r.ix + 2, y + 11, { color: ink2 });
      else if (!visadTips) { visadTips = true; skriv(T(['Found in elite chests.', 'Finns i elitkistor.']), r.ix + 2, y + 11, { color: PAL.pap4 }); }
      y += 22;
    }
  },

  // ===== erbjudanden =====
  erbjudande(d) {
    // u3: stor bild av det man får, innehållet som en lista och priset på köpknappen
    const k = d.k, p = KOP[k], innehall = INNEHALL[k] || [];
    const r = ram(224, 150 + innehall.length * 12 + (d.prov ? 12 : 0), d.prov ? T(['Keep it?', 'Behålla den?']) : T(['Special offer', 'Erbjudande']), { bandFarg: PAL.rod2 });
    let y = r.iy;
    rect(r.ix, y, r.iw, 36, PAL.pap1); rect(r.ix, y, r.iw, 1, PAL.pap3); rect(r.ix, y + 35, r.iw, 1, PAL.pap3);
    g.drawImage(RT.kopBild(k), Math.round(V.W / 2 - 20), y + 3);
    y += 41;
    skriv(T(p.namn), V.W / 2, y, { align: 'c', color: ink });
    y += 12;
    if (d.prov) { skriv(T(['You dug with it for free. Keep it?', 'Du grävde gratis med den. Behålla den?']), V.W / 2, y, { align: 'c', color: PAL.gras3 }); y += 12; }
    for (const s of innehall) { g.drawImage(RT.ikon('bock'), r.ix + 4, y - 3); skriv(T(s), r.ix + 20, y, { color: ink2 }); y += 12; }
    knapp('erbj_kop', r.ix, r.y + r.h - 62, r.iw, 28, T(['Buy for {0}', 'Köp för {0}'], H.pris?.(k) || p.usd), () => H.kop?.(k), { farg: 'gron', ljud: null });
    knapp('erbj_nej', r.ix + 30, r.y + r.h - 30, r.iw - 60, 22, T(['Not now', 'Inte nu']), () => { H.erbjNej?.(k); stang(); }, { farg: 'tra' });
  },
  // p2: glimret räcker inte. Glimmerpungen erbjuds högst en gång om dagen.
  saknas(d) {
    const p = KOP.glimmerpung;
    const r = ram(220, 168, T(['Almost there!', 'Nästan!']), { bandFarg: PAL.gul2 });
    let y = r.iy + 2;
    y += stycke(T(['You need {0} more glimmer.', 'Du behöver {0} glimmer till.'], tal(d.behov)), r.ix, y, r.iw, { color: ink, align: 'c' }) + 2;
    g.drawImage(RT.kopBild('glimmerpung'), Math.round(V.W / 2 - 20), y);
    y += 32;
    skriv(T(['Glimmer Pouch: {0} glimmer', 'Glimmerpung: {0} glimmer'], tal(p.glimmer)), V.W / 2, y, { align: 'c', color: ink2 });
    knapp('saknas_kop', r.ix, r.y + r.h - 60, r.iw, 26, T(['Buy for {0}', 'Köp för {0}'], H.pris?.('glimmerpung') || p.usd), () => H.kop?.('glimmerpung'), { farg: 'gron', ljud: null });
    knapp('saknas_nej', r.ix + 30, r.y + r.h - 30, r.iw - 60, 22, T(['Not now', 'Inte nu']), () => stang(), { farg: 'tra' });
  },
  notis() {
    const r = ram(224, 170, T(['Notifications?', 'Notiser?']), { stang: false });
    stycke(T(['Want a note when the mushroom shed is full and the daily dive opens? Your friends can also cheer you on.', 'Vill du få veta när svampboden är full och dagens dykning öppnar? Dina kompisar kan också heja på dig.']), r.ix, r.iy + 2, r.iw, { color: ink2, align: 'c' });
    knapp('notis_ja', r.ix, r.y + r.h - 58, r.iw, 24, T(['Yes please', 'Ja tack']), () => { stang(); H.notisJa?.(); }, { farg: 'gron' });
    knapp('notis_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), () => { stang(); H.notisNej?.(); }, { farg: 'tra' });
  },
  // ===== belöning och information =====
  beloning(d, t) {
    const ikH = (d.bild || RT.ikon(d.ikon || 'glimmer')).height;
    const r = ram(210, Math.max(140, 14 + ikH + 8 + wrap(d.text || '', 190).length * LINE + 40), d.titel || T(['Reward!', 'Belöning!']), { stang: false, bandFarg: PAL.gul2 });
    const ik = d.bild || RT.ikon(d.ikon || 'glimmer');
    g.drawImage(ik, Math.round(V.W / 2 - ik.width / 2), r.iy + 2);
    stycke(d.text || '', r.ix, r.iy + ik.height + 8, r.iw, { color: ink, align: 'c' });
    for (let i = 0; i < 24; i++) { const a = ((t * 0.5 + i * 0.37) % 1), x = Math.round(V.W / 2 + Math.sin(i * 2.3) * (40 + a * 70)), y = Math.round(r.y + a * 90 - 20); px(x, y, ['#f6d050', '#e8563f', '#4fc3e8', '#a8d65a'][i % 4]); px(x + 1, y, ['#f6d050', '#e8563f', '#4fc3e8', '#a8d65a'][i % 4]); }
    knapp('ok_bel', r.ix + 30, r.y + r.h - 30, r.iw - 60, 20, T(['Nice!', 'Toppen!']), () => stang(), { farg: 'gul' });
  },
  // flera nyheter på en gång (den som grävt länge och uppdaterar)
  nyheter(d) {
    const l = d.lista || [], total = l.length * 22, r = ram(226, Math.min(V.H - V.top - V.bot - 24, 66 + total), T(["What's new in the cave", 'Nytt i grottan']), { stang: false, bandFarg: PAL.gul2 });
    const R2 = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 54, total);
    l.forEach((x, i) => { const y = r.iy + R2.dy + i * 22; rad(r.ix - 2, y, r.iw + 4, 20); const b = x.bild.width > 18 ? RT.ikon(x.bild.width === 30 ? 'fossil' : 'duk') : x.bild; g.drawImage(b, Math.round(r.ix + 9 - b.width / 2), Math.round(y + 10 - b.height / 2)); skriv(x.namn, r.ix + 22, y + 6, { color: ink }); });
    rullaSlut(R2);
    knapp('ok_ny', r.ix + 30, r.y + r.h - 34, r.iw - 60, 24, T(['Nice!', 'Toppen!']), () => stang(), { farg: 'gul' });
  },
  info(d) {
    const r = ram(210, 120, d.titel || '', { stang: false });
    stycke(d.text || '', r.ix, r.iy + 2, r.iw, { color: ink, align: 'c' });
    knapp('ok_info', r.ix + 30, r.y + r.h - 30, r.iw - 60, 20, 'OK', () => stang(), { farg: 'gul' });
  },
};

// ---------- stugornas rutor ----------
const med = (c) => { const s = pengar(c); return s ? '  ' + s : ''; };   // b6: vad glimret motsvarar i pengar
function kok() {
  // s1: Mormors uppdrag överst, sedan förbättringarna, sist relikhyllan (s6). Rullar om skärmen är låg.
  const u = uppdragIdag(), maxH = V.H - V.top - V.bot - 24;
  const total = 12 + 3 * 24 + 16 + Object.keys(KOK).length * 34 + 28;
  const r = ram(236, Math.min(maxH, total + 22), T(STUGOR.kok.namn));
  const R2 = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 22, total);
  let y = r.iy + R2.dy;
  skriv(T(["Granny's tasks today", 'Mormors uppdrag i dag']), r.ix, y, { color: ink });
  y += 12;
  u.lista.forEach((x, i) => {
    const def = UPPDRAG[x.id], klar = x.n >= x.mal;
    rad(r.ix - 2, y, r.iw + 4, 22, x.tagen);
    skriv(T(def.text, x.mal), r.ix + 2, y + 3, { color: x.tagen ? PAL.pap4 : ink });
    skriv(`${tal(Math.min(x.n, x.mal))} / ${tal(x.mal)}`, r.ix + 2, y + 12, { color: klar ? PAL.gras3 : ink2 });
    if (x.tagen) g.drawImage(RT.ikon('bock'), r.ix + r.iw - 16, y + 4);
    else if (klar) knapp('upp_' + i, r.ix + r.iw - 62, y + 2, 62, 18, T(['Collect', 'Hämta']), () => { const res = uppdragTa(i); if (res) H.uppdragTaget?.(res); }, { farg: 'gul', ljud: null });
    else { g.drawImage(RT.ikon('glimmer'), r.ix + r.iw - 40, y + 4); skriv(`+${UPPDRAG_GLIMMER}`, r.ix + r.iw - 2, y + 8, { align: 'r', color: PAL.gul3 }); }
    y += 24;
  });
  skriv(u.kista ? T(['Chest earned: +1 card in your next dive!', 'Kistan är din: +1 kort i nästa dykning!']) : T(['All three: a chest with +1 card next dive', 'Alla tre: en kista med +1 kort nästa dykning']), V.W / 2, y, { align: 'c', color: u.kista ? PAL.gras3 : PAL.pap4 });
  y += 16;
  for (const k of Object.keys(KOK)) {
    const def = KOK[k], n = S.kok[k], c = kostKok(k);
    rad(r.ix - 2, y, r.iw + 4, 30);
    skriv(T(def.namn), r.ix + 2, y + 4, { color: ink });
    skriv(T(def.text), r.ix + 2, y + 16, { color: ink2 });
    pips(r.ix + r.iw - 104, y + 5, Math.min(5, n)); if (def.kost.length > 5) pips(r.ix + r.iw - 104, y + 12, n - 5);
    const kr = c == null ? '' : pengar(c); if (kr) skriv(kr, r.ix + r.iw - 74, y + 20, { align: 'r', color: PAL.pap4 });
    knapp('kok_' + k, r.ix + r.iw - 70, y + 5, 70, 20, c == null ? 'Max' : tal(c), () => { if (c != null && kopKok(k)) H.kopt?.('kok_' + k); else if (c != null) saknas(c, 'kok_' + k); }, { farg: c != null && S.glimmer >= c ? 'gron' : 'gra', ikon: c == null ? null : RT.ikon('glimmer'), av: c == null, ljud: null });
    y += 34;
  }
  knapp('reliker', r.ix, y + 2, r.iw, 22, T(['Relic shelf {0}/12', 'Relikhyllan {0}/12'], S.reliker.length), () => ovanpa('reliker'), { farg: 'tra' });
  rullaSlut(R2);
}
function bod(t) {
  const r = ram(226, 232, T(STUGOR.bod.namn));
  const n = S.stugor.bod, inne = bodInne(), tak = bodTak();
  let y = r.iy;
  skriv(T(['Level {0}', 'Nivå {0}'], n), r.ix, y, { color: ink });
  y += 11;
  skriv(T(['{0} per hour · holds {1}', '{0} i timmen · rymmer {1}'], tal(bodTakt()), tal(tak)), r.ix, y, { color: ink2 });
  y += 13;
  stapel(r.ix, y, r.iw, 10, inne / tak, PAL.gul1);
  skriv(`${tal(inne)} / ${tal(tak)}`, V.W / 2, y + 2, { align: 'c', color: PAL.vit, outline: PAL.kontur });
  y += 13;
  const kvar = (bodFullTid() - Date.now()) / 60000;
  skriv(inne >= tak ? T(['Full! Harvest so it keeps growing.', 'Full! Skörda så att den växer igen.']) : T(['Full in {0} h', 'Full om {0} h'], tid(kvar)), V.W / 2, y, { align: 'c', color: inne >= tak ? PAL.rod2 : PAL.pap4 });
  y += 12;
  knapp('skorda', r.ix, y, r.iw, 26, T(['Harvest {0} glimmer', 'Skörda {0} glimmer'], tal(inne)), () => { const g2 = bodSkorda(); if (g2) H.skordat?.(g2); }, { farg: inne > 0 ? 'gul' : 'gra', av: inne <= 0, ikon: RT.ikon('glimmer'), ljud: null });
  y += 34;
  const c = kostStuga('bod');
  if (c != null) {
    const nasta = STUGOR.bod.takt[n] * (ager('dubbelbod') ? 2 : 1);
    stycke(T(['Next level: {0} per hour.', 'Nästa nivå: {0} i timmen.'], tal(nasta)) + (n === 1 ? ' ' + T(['Unlocks Spore Puffs and Herb Tea.', 'Låser upp Sporpuffar och Örtte.']) : ''), r.ix, y, r.iw, { color: ink2 });
    knapp('bod_upp', r.ix, y + 22, r.iw, 22, T(['Upgrade for {0}', 'Bygg ut för {0}'], tal(c)) + med(c), () => { if (byggStuga('bod')) H.byggt?.('bod'); else saknas(c, 'bygg_bod'); }, { farg: S.glimmer >= c ? 'gron' : 'gra', ljud: null });
  } else skriv(T(['The shed is fully grown!', 'Boden är fullvuxen!']), V.W / 2, y + 6, { align: 'c', color: PAL.gras3 });
  if (!ager('dubbelbod')) knapp('bod_dubbel', r.ix, r.y + r.h - 32, r.iw, 20, T(['Double shed', 'Dubbel svampbod']) + ' · ' + (H.pris?.('dubbelbod') || KOP.dubbelbod.usd), () => ovanpa('erbjudande', { k: 'dubbelbod' }), { farg: 'rod' });
}
function smedja() {
  const r = ram(240, Math.min(V.H - V.top - V.bot - 20, 330), T(STUGOR.smedja.namn));
  const n = S.stugor.smedja, c = kostStuga('smedja');
  let y = r.iy + 12;   // under stängkrysset, så att Bygg ut-knappen inte täcker det
  skriv(T(['Smithy level {0}/3', 'Smedjan nivå {0}/3'], n), r.ix, y, { color: ink2 });
  const krU = c == null ? '' : pengar(c); if (krU) skriv(krU, r.ix, y + 8, { color: PAL.pap4 });
  if (c != null) knapp('smedja_upp', r.ix + r.iw - 96, y - 6, 96, 20, T(['Build out {0}', 'Bygg ut {0}'], tal(c)), () => { if (byggStuga('smedja')) H.byggt?.('smedja'); else saknas(c, 'bygg_smedja'); }, { farg: S.glimmer >= c ? 'gron' : 'gra', ljud: null });
  y += 16;
  for (const b of Object.keys(BORRAR)) {
    const def = BORRAR[b], har = harBorr(b), st = S.borrsteg[b], kost = BORRSTEG[st]?.kost, vald = S.val.borr === b;
    rad(r.ix - 2, y, r.iw + 4, 48, vald);
    fack(r.ix + 1, y + 5, har ? 'tra' : 'pap'); g.drawImage(RT.ikon(har ? 'borr_' + b : 'las'), r.ix + 2, y + 6);
    skriv(T(def.namn), r.ix + 21, y + 4, { color: ink });
    if (har) {
      pips(r.ix + 21, y + 15, st);
      skriv(st < 5 ? T(BORRSTEG[st].namn) : T(['All steps done', 'Alla steg klara']), r.ix + 55, y + 15, { color: ink2 });
      const kr = kost == null ? '' : pengar(kost); if (kr) skriv(kr, r.ix + r.iw - 2, y + 4, { align: 'r', color: PAL.pap4 });
      if (kost != null) knapp('borr_' + b, r.ix + r.iw - 64, y + 24, 64, 22, tal(kost), () => { if (kopBorr(b)) H.kopt?.('smedja_' + b); else saknas(kost, 'smedja_' + b); }, { farg: S.glimmer >= kost ? 'gron' : 'gra', ikon: RT.ikon('glimmer'), ljud: null });
      if (!vald) knapp('valj_' + b, r.ix + r.iw - 132, y + 24, 64, 22, T(['Use', 'Använd']), () => { S.val.borr = b; spara(); }, { farg: 'tra' });
      else skriv(T(['In use', 'Används']), r.ix + r.iw - 100, y + 31, { align: 'c', color: PAL.gras3 });
    } else if (b === 'kristall') {
      stycke(T(def.text), r.ix + 21, y + 15, r.iw - 88, { color: ink2 });
      knapp('borr_kop', r.ix + r.iw - 64, y + 24, 64, 22, H.pris?.('kristallborr') || KOP.kristallborr.usd, () => ovanpa('erbjudande', { k: 'kristallborr' }), { farg: 'rod' });
    } else if (lasDag(def.las)) skriv(T(['{0} days dug', '{0} grävda dagar'], lasDag(def.las)), r.ix + 21, y + 16, { color: PAL.pap4 });
    else skriv(T(['Smithy level {0} needed', 'Kräver smedja nivå {0}'], def.las === 'smedja2' ? 2 : 3), r.ix + 21, y + 16, { color: PAL.pap4 });
    y += 52;
  }
}
function stall() {
  const lista = Object.keys(BAGGAR).filter((k) => k !== 'ingen');
  const r = ram(236, Math.min(V.H - V.top - V.bot - 24, 40 + lista.length * 44), T(STUGOR.stall.namn));
  const R2 = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 22, lista.length * 44);
  let y = r.iy + R2.dy;
  for (const k of lista) {
    const def = BAGGAR[k], har = harBagge(k), vald = S.val.bagge === k;
    rad(r.ix - 2, y, r.iw + 4, 40, vald);
    fack(r.ix + 1, y + 6); if (har) g.drawImage(RT.bagge(k, Math.floor(performance.now() / 300) % 2), r.ix + 1, y + 8); else g.drawImage(RT.ikon('las'), r.ix + 2, y + 7);
    skriv(T(def.namn), r.ix + 21, y + 4, { color: ink });
    skriv(har ? T(def.text) : k === 'glodis' ? T(['In the Digger\'s Crate', 'I Grävarlådan']) : T(['{0} days dug', '{0} grävda dagar'], lasDag(def.las)), r.ix + 21, y + 17, { color: ink2 });
    if (har && !vald) knapp('bagge_' + k, r.ix + r.iw - 52, y + 8, 52, 22, T(['Bring', 'Ta med']), () => { S.val.bagge = k; spara(); }, { farg: 'tra' });
    else if (vald) skriv('✓', r.ix + r.iw - 10, y + 11, { color: PAL.gras3 });
    else if (k === 'glodis') knapp('bagge_kop', r.ix + r.iw - 52, y + 8, 52, 22, T(['Shop', 'Butik']), () => ovanpa('erbjudande', { k: 'gravarlada' }), { farg: 'rod' });
    // s5: baggen växer i tre steg med kryp som besegras när den är med
    if (har) { const st = baggSteg(k), xp = S.baggXp[k] || 0; pips(r.ix + 21, y + 28, st, 3, PAL.gras2); skriv(st < 3 ? T(['Stage {0} · {1} / {2} critters', 'Steg {0} · {1} / {2} kryp'], st, tal(xp), tal(BAGG_STEG[st])) : T(['Fully grown!', 'Fullvuxen!']), r.ix + 43, y + 28, { color: ink2 }); }
    y += 44;
  }
  rullaSlut(R2);
}
// u2: de billigaste köken, stugorna och borrstegen (sorterade på pris)
function radMed() {
  const ut = [];
  for (const k of Object.keys(KOK)) { const c = kostKok(k); if (c != null) ut.push({ id: 'kok_' + k, namn: T(KOK[k].namn), c, kop: () => kopKok(k), ev: 'kok_' + k }); }
  for (const k of Object.keys(STUGOR)) { const c = kostStuga(k); if (c) ut.push({ id: 'st_' + k, namn: S.stugor[k] ? T(['{0}: next level', '{0}: nästa nivå'], T(STUGOR[k].namn)) : T(STUGOR[k].namn), c, kop: () => byggStuga(k), ev: 'bygg_' + k }); }
  for (const k of fossilOppen() ? fossilAttMontera() : []) ut.push({ id: 'fos_' + k, namn: T(['Assemble: {0}', 'Montera: {0}'], T(FOSSIL[k].namn)), c: FOSSIL[k].kost, kop: () => monteraFossil(k), ev: 'fossil_monterad' });
  const b = S.val.borr, cb = kostBorr(b);
  if (cb != null && harBorr(b) && S.stugor.smedja > 0) ut.push({ id: 'borr_' + b, namn: T(['Drill: {0}', 'Borr: {0}'], T(BORRSTEG[S.borrsteg[b]].namn)), c: cb, kop: () => kopBorr(b), ev: 'smedja_' + b });
  return ut.sort((a, c) => a.c - c.c);
}
export const kanKopa = () => radMed().some((x) => x.c <= S.glimmer);
// m8: ett tips efter fallet, efter vad som går att förbättra
function fallTips() {
  if (S.kok.liv < 5) return T(['Tip: Hearty Soup in the kitchen gives more health.', 'Tips: Mustig soppa i köket ger mer hälsa.']);
  if (S.kok.skada < 5) return T(['Tip: Spicy Stew in the kitchen makes Pim hit harder.', 'Tips: Stark gryta i köket gör att Pim slår hårdare.']);
  return T(['Tip: head home after a guardian to keep all the glimmer.', 'Tips: vänd hem efter en vakt så behåller du allt glimmer.']);
}
// m7: nästa vakts siluett
const silCache = new Map();
function silhuett(typ, sort = 0) {
  let c = silCache.get(typ + sort);
  if (c) return c;
  const b = RT.vakt(typ, 0, sort);
  c = document.createElement('canvas'); c.width = b.width; c.height = b.height;
  const cg = c.getContext('2d'); cg.drawImage(b, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = PAL.tra3; cg.fillRect(0, 0, c.width, c.height);
  silCache.set(typ + sort, c);
  return c;
}
// p2: glimret räcker inte → main.js visar Glimmerpungen (högst en gång om dagen) eller en rad
const saknas = (c, sak) => H.saknas?.(Math.max(0, c - S.glimmer), sak);
// vad man får i varje köp (erbjudanderutan)
const INNEHALL = {
  gravarlada: [['The beetle Glowy', 'Skalbaggen Glödis'], ['1,500 glimmer', '1 500 glimmer'], ['+1 card choice in every dive', '+1 kortval i varje dykning']],
  dubbelbod: [['Grows twice as fast', 'Odlar dubbelt så fort'], ['Holds twice as much', 'Rymmer dubbelt så mycket'], ['Forever', 'För alltid']],
  kristallborr: [['A new drill tree, 5 steps', 'Ett nytt borrträd, 5 steg'], ['Every hit splinters', 'Varje träff splittras'], ['Its own crystal look', 'Eget kristallutseende']],
  allt: [['Glowy and 1,500 glimmer', 'Glödis och 1 500 glimmer'], ['+1 card choice', '+1 kortval'], ['Double Mushroom Shed', 'Dubbel svampbod'], ['Crystal Drill', 'Kristallborren']],
  skattkista: [['40,000 glimmer', '40 000 glimmer']],
  glimmerpung: [['2,000 glimmer', '2 000 glimmer']],
};
// köpens ikoner
function kopIkon(k) {
  return k === 'allt' ? RT.kista(1) : k === 'gravarlada' ? RT.bagge('glodis', 0) : k === 'dubbelbod' ? RT.dekor('svamp') : k === 'skattkista' ? RT.kista(0) : k === 'glimmerpung' ? RT.ikon('glimmer') : RT.ikon('kristall');
}
