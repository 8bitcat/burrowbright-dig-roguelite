// Burrowbright – guiden (grundregel 1c): spelaren gör för att komma framåt. Pekar ett steg på en knapp går guiden
// vidare först när spelaren trycker på just den; resten av skärmen är nedtonad och knappen lyser. Bara steg som enbart
// förklarar har «OK». Guiden kan hoppas över och startas om från inställningarna (Så spelar man).
import { g, V, PAL, rect, panel, stycke, knapp, nyaZonerMed, baraZon, wrap, LINE } from './skarm.js';
import { S, spara, gangarOppna, fossilAttMontera, matsackOppen } from './lager.js';
import { FOSSIL } from './data.js';
import { D, mollyPris } from './dyk.js';
import { T } from './sprak.js';

// m1: förberedelsen är inget eget steg längre; den visas först när det finns något att välja och förklarar sig själv.
// var: var steget gäller ('byn' | 'dyk' | rutans namn) · zon: id-prefix som ska tryckas · ok: bara förklaring
const STEG = [
  { id: 'grav', var: 'byn', zon: 'grav', text: ['Pim lives in a cosy burrow above a deep, dark cave. Tap DIG! to start your first dive.', 'Pim bor i ett mysigt gryt ovanför en djup, mörk grotta. Tryck på GRÄV! för att börja din första dykning.'] },
  { id: 'dra', var: 'dyk', text: ['Drag anywhere on the screen to move Pim. The drill attacks critters by itself. Critters drop glimmer. Walk over it to collect it and fill the blue bar at the bottom.', 'Dra var som helst på skärmen för att flytta Pim. Borren anfaller krypen av sig själv. Krypen tappar glimmer. Gå över det för att plocka upp det och fylla den blå stapeln längst ner.'], fri: true },
  { id: 'val', var: 'val', zon: 'kort', text: ['Level up! Tap one card. Each pick makes a weapon or skill stronger.', 'Ny nivå! Tryck på ett kort. Varje val gör ett vapen eller en egenskap starkare.'] },
  { id: 'kok', var: 'byn', zon: 'stuga_kok', text: ['Back home! Spend glimmer in Granny\'s Kitchen on upgrades that last for every dive.', 'Hemma igen! Använd glimret i Mormors kök till förbättringar som gäller i varje dykning.'] },
  { id: 'bod', var: 'byn', zon: 'stuga_bod', text: ['The Mushroom Shed grows glimmer while you are away. Tap it. Tap Harvest to collect the glimmer. Then dig again and go deeper!', 'Svampboden odlar glimmer medan du är borta. Tryck på den. Tryck på Skörda för att ta glimret. Gräv sedan igen och kom djupare!'] },
];

// engångstips för det som öppnas senare (en gång var, går att hoppa över). Pekar tipset på en knapp går det vidare när den trycks.
const TIPS = [
  { id: 'molly', var: 'djup', zon: 'molly_', ok: true, om: () => D.molly && !D.molly.kopt && (D.fynd >= mollyPris('kort') || (D.fynd >= mollyPris('soppa') && D.pim.hp < D.pim.max)), text: ['This is Molly! She sells hot soup or an extra card for glimmer from this dive.', 'Det här är Molly! Hon säljer varm soppa eller ett extra kort för glimmer från den här dykningen.'] },
  { id: 'gang', var: 'byn', zon: 'gangar', om: () => gangarOppna().length > 0, text: ['A side tunnel has opened! It has its own rules. Tap here to see it.', 'En sidogång har öppnat! Den har egna regler. Tryck här för att se den.'] },
  { id: 'gang2', var: 'gangar', zon: 'gang_mork', om: () => true, text: ['No guardian here, just a task. Tap Enter to try it!', 'Här finns ingen vakt, bara ett uppdrag. Tryck på Gå in och prova!'] },
  { id: 'fossil', var: 'byn', zon: 'stuga_fossil', om: () => fossilAttMontera().some((k) => FOSSIL[k].kost <= S.glimmer), text: ['You have found every piece of a fossil! Tap the Fossil Hut.', 'Du har hittat alla bitar till ett fossil! Tryck på Fossilhyddan.'] },
  { id: 'fossil2', var: 'fossil', zon: 'montera', om: () => fossilAttMontera().some((k) => FOSSIL[k].kost <= S.glimmer), text: ['Tap here to put it together. Pim gets its skill for good.', 'Tryck här för att sätta ihop det. Pim får dess förmåga för alltid.'] },
  { id: 'mat', var: 'forbered', zon: 'mat_', ok: true, om: () => matsackOppen() && !S.matsack, text: ['New! Pack one treat for the next dive. It costs a little glimmer.', 'Nytt! Packa en rätt till nästa dykning. Den kostar lite glimmer.'] },
];
let tips = null;   // tipset som visas just nu
const tipsKlart = (id) => { S.sett['tips_' + id] = true; tips = null; spara(); H.st8?.('tips_' + id); };
export const tipsVisas = () => tips?.id || null;

let H = {};
export const guideHandlingar = (h) => { H = h; };
export const guideAktiv = () => !S.guide.klar && S.guide.steg < STEG.length;
const nu = () => STEG[S.guide.steg];
export const guideSteg = () => (guideAktiv() ? nu().id : null);

function nasta() {
  S.guide.steg++;
  if (S.guide.steg >= STEG.length) { S.guide.klar = true; H.st8?.('guide_klar'); H.klar?.(); }
  else H.st8?.('guide_' + nu().id);
  spara();
}
export function hoppaOver() { S.guide.klar = true; spara(); H.st8?.('guide_hoppad'); }
export function startaOm() { S.guide = { steg: 0, klar: false }; spara(); }

// spelaren tryckte på en yta (main.js anropar för varje träff)
export function guideTryck(id) {
  if (tips && tips.zon && id.startsWith(tips.zon)) { tipsKlart(tips.id); return; }
  if (!guideAktiv()) return;
  const s = nu();
  if (s.zon && id.startsWith(s.zon) && (!s.om || s.om())) nasta();
}
// händelser från spelet
export function guideHandelse(h) {
  if (!guideAktiv()) return;
  const s = nu().id;
  if (h === 'dra' && s === 'dra') nasta();
  else if (h === 'val' && s === 'dra') { S.guide.steg = STEG.findIndex((x) => x.id === 'val'); spara(); }
  // Pim föll eller vände hem utan vaktvalet: hoppa till byns steg
  else if (h === 'slut' && STEG.findIndex((x) => x.id === s) < STEG.findIndex((x) => x.id === 'kok')) { S.guide.steg = STEG.findIndex((x) => x.id === 'kok'); spara(); }
}

// ritas sist i varje bildruta. ctx = { var: 'byn'|'dyk', ruta: namn eller null, data }
export function ritaGuide(ctx, t) {
  const plats = ctx.ruta || ctx.var;
  tips = guideAktiv() ? null : TIPS.find((x) => x.var === plats && !S.sett['tips_' + x.id] && x.om() && nyaZonerMed(x.zon).length) || null;
  if (!guideAktiv() && !tips) return;
  const s = tips || nu();
  if (s.var !== plats) { if (!(s.var === 'stuga' && ctx.ruta === 'stuga')) return; }
  if (s.var === 'stuga' && ctx.data?.k !== (s.id === 'kop' ? 'kok' : 'bod')) return;
  const villkor = tips || !s.om || s.om();
  const lista = s.zon && villkor ? nyaZonerMed(s.zon) : [];
  const z = lista.length ? lista.reduce((a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; }) : null;
  const visaOk = s.ok || (s.zon && !villkor) || (s.zon && !z);
  const text = T(villkor ? s.text : s.annars);

  // nedtonat runt den utpekade knappen
  if (z) {
    const p = 3, x0 = Math.round(z.x - p), y0 = Math.round(z.y - p), x1 = Math.round(z.x + z.w + p), y1 = Math.round(z.y + z.h + p);
    g.globalAlpha = 0.62;
    rect(0, 0, V.W, y0, PAL.natt); rect(0, y1, V.W, V.H - y1, PAL.natt); rect(0, y0, x0, y1 - y0, PAL.natt); rect(x1, y0, V.W - x1, y1 - y0, PAL.natt);
    g.globalAlpha = 1;
    const lys = Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.gul1;
    rect(x0 - 1, y0 - 1, x1 - x0 + 2, 1, lys); rect(x0 - 1, y1, x1 - x0 + 2, 1, lys); rect(x0 - 1, y0, 1, y1 - y0, lys); rect(x1, y0, 1, y1 - y0, lys);
  } else if (!s.fri) { g.globalAlpha = 0.5; rect(0, 0, V.W, V.H, PAL.natt); g.globalAlpha = 1; }

  // textrutan: ovanför knappen om den sitter långt ner, annars nedanför
  const bw = Math.min(V.W - 16, 224), rader = wrap(text, bw - 20).length, bh = rader * LINE + 22 + (visaOk ? 22 : 0);
  let by;
  if (z) by = z.y + z.h / 2 > V.H / 2 ? Math.round(z.y - bh - 12) : Math.round(z.y + z.h + 12);
  else by = s.fri ? V.top + 64 : Math.round(V.H / 2 - bh / 2);
  by = Math.max(V.top + 4, Math.min(V.H - V.bot - bh - 4, by));
  const bx = Math.round((V.W - bw) / 2);
  panel(bx, by, bw, bh, 'pap');
  stycke(text, bx + 10, by + 9, bw - 20, { color: PAL.ink });
  // pil mot knappen
  if (z) {
    const ax = Math.round(Math.max(bx + 12, Math.min(bx + bw - 12, z.x + z.w / 2))), studs = Math.floor(t * 3) % 2;
    if (by < z.y) for (let i = 0; i < 4; i++) rect(ax - 3 + i, by + bh + 1 + i + studs, 7 - i * 2, 1, PAL.gul1);
    else for (let i = 0; i < 4; i++) rect(ax - 3 + i, by - 2 - i - studs, 7 - i * 2, 1, PAL.gul1);
  }

  if (z) baraZon(lista, null);
  else if (!s.fri) baraZon(null, null);
  // hoppa över och OK ligger överst
  knapp('guide_hoppa', bx + bw - 64, by + bh - 4, 58, 14, T(['Skip guide', 'Hoppa över']), () => (tips ? tipsKlart(tips.id) : hoppaOver()), { farg: 'tra', nyp: 6 });
  if (visaOk) knapp('guide_ok', bx + 10, by + bh - 28, 60, 18, 'OK', () => (tips ? tipsKlart(tips.id) : nasta()), { farg: 'gul' });
}
