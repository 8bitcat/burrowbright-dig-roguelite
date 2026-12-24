// Burrowbright – start, bildrutan, styrspaken och allt som binder ihop byn, dykningen, rutorna, ljudet och appen.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP } from './config.js';
import { T, tal } from './sprak.js';
import { g, V, PAL, anpassa, rect, panel, skriv, textW, zonerKlara, pekskarm, pek, zonAv, zonLista, zon, bild } from './skarm.js';
import * as RT from './ritning.js';
import { S, nySpelare, spara, markeraDag, speldagar, svitDyk, idag, bodFull, ladaErbjudande, ager, uppdragNotera, uppdragKlara, baggSteg, startlager, harBorr, harLampa, harBagge, gangNotera, baggXpNotera, dagnyttNu, matsackOppen, gangarOppna, fossilLage } from './lager.js';
import { MILJO, KOP, BAGGAR, BORRAR, LAMPOR, GANGAR, FOSSIL, VAPEN, EGEN, DAGNYTT } from './data.js';
import { D, vidHandelse, startaDyk, uppdatera, styr, djupare, slut, avsluta, paus, miljoFor, valjBasta } from './dyk.js';
import { ritaDyk } from './dykvy.js';
import { ritaByn, stugPlatser } from './byn.js';
import { R, visa, ovanpa, stang, oppen, ritaRuta, handlingar, kanKopa } from './rutor.js';
import * as ljud from './ljud.js';
import { ritaGuide, guideTryck, guideHandelse, guideHandlingar, guideAktiv, startaOm } from './guide.js';
import { startShop, buy, restore, priceText, canBuy } from './shop.js';
import { startNotify, canAsk, askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { happyMoment } from './rate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';

startaAppuppdatering();           // inom 15 s, annars rullar Capgo tillbaka
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }
if (!S.nick) { const a = ['Brave', 'Sleepy', 'Lucky', 'Tiny', 'Sunny', 'Mossy', 'Dusty', 'Merry', 'Gentle', 'Quick', 'Cozy', 'Bright'], b = ['Mole', 'Digger', 'Burrower', 'Pebble', 'Root', 'Lamp', 'Beetle', 'Truffle', 'Acorn', 'Clover']; S.nick = `${a[Math.floor(Math.random() * a.length)]} ${b[Math.floor(Math.random() * b.length)]} ${10 + Math.floor(Math.random() * 90)}`; spara(); }
// välkommen tillbaka (grundregel 15): en gåva efter 3, 7 eller 14 dagar borta
const borta = (() => { const sista = S.dagar[S.dagar.length - 1]; if (!sista || sista === idag()) return 0; return Math.round((new Date(idag() + 'T12:00') - new Date(sista + 'T12:00')) / 864e5); })();
markeraDag();
if (!S.sett.ab) { S.sett.ab = true; st8('ab_' + S.ab); spara(); }

const G = { var: 'byn', toast: null, vanLista: [], topp: null, fler: [], info: '' };
window.__G = G; window.__S = S; window.__D = D; window.__R = R;   // proven läser läget
const openUrl = (u) => { try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) B.open({ url: u }); else window.open(u, '_blank'); } catch { window.open(u, '_blank'); } };
function toast(s, f = PAL.vit) { G.toast = { s, f, t: performance.now() }; }

// ---------- musik efter plats ----------
function musikNu() {
  if (G.var === 'byn') return ljud.musik('byn');
  if (D.vakt && D.vakt.hp > 0) return ljud.musik('vakten');
  ljud.musik(MILJO[miljoFor(D.lager)].musik);
}

// ---------- dykningen ----------
// a4: Pim hoppar ner i hålet, skärmen sluts i en cirkel runt hålet och öppnas igen i grottan
function dyk(o = {}) { if (G.over) return; G.over = { fas: 'ner', t: 0, o }; ljud.spela('hopp'); }
function dykNu({ lager = 1, dagens = false, gang = null, steg = 1 } = {}) {
  const forsta = S.dyk === 0 && !dagens && !gang;
  // p3: provdykningen med Kristallborren
  let borr = null;
  if (S.prov?.kvar > 0 && !dagens && !gang && !ager('kristallborr')) { borr = S.prov.borr; S.prov.kvar = 0; spara(); st8('prov_borr'); }
  startaDyk({ lager: forsta ? 1 : lager, dagens, forsta, borr, gang, steg });
  G.var = 'dyk';
  G.dragSum = 0;
  musikNu();
}
// m1: förberedelsen visas först när det finns något att välja
function forberedBehovs() {
  return matsackOppen() || startlager().length > 1 || Object.keys(BORRAR).filter(harBorr).length > 1 || Object.keys(LAMPOR).filter(harLampa).length > 1 || Object.keys(BAGGAR).filter(harBagge).length > 1;
}
vidHandelse((typ, d) => {
  switch (typ) {
    case 'start': st8(d.gang ? `gang_start_${d.gang.typ}${d.gang.steg}` : d.dagens ? 'dagens_start' : 'dyk_start'); if (S.dyk === 0) st8('forsta_dyk'); break;
    case 'pop': ljud.spela('pop'); break;
    case 'plopp': ljud.spela('plop'); break;
    case 'vakt': ljud.spela('boss'); ljud.musik('vakten'); guideHandelse('vakt'); break;
    case 'besegrad': {
      ljud.spela('bossdown'); uppdragNotera('vakt');
      const ny = d.lager > S.besegrad;
      S.besegrad = Math.max(S.besegrad, d.lager); S.djupast = Math.max(S.djupast, d.lager); spara();
      if (ny) { st8('vakt_' + d.lager); window.balans8?.niva(d.lager); if (d.lager === 1) st8('forsta_vakt'); if (d.lager >= 2) happyMoment('vakt', speldagar()); }
      guideHandelse('besegrad');
      ljud.musik(MILJO[miljoFor(D.lager)].musik);
      break;
    }
    case 'valDjup': visa('djup', { lager: d.lager }); break;
    case 'djupare': ljud.spela('deeper'); S.djupast = Math.max(S.djupast, d.lager); spara(); musikNu(); break;
    case 'val':
      if (D.autoGratis && D.valGratis) { valjBasta(); break; }   // m6: «Välj åt mig» tar även resten av gratiskorten
      ljud.spela('levelup'); guideHandelse('val'); visa('val'); break;
    case 'slut': slutet(d); break;
    case 'valt': st8('val_' + d.k); break;
    case 'evo': ljud.spela('evo'); st8('evo_' + d.k); break;
    case 'relik': ljud.spela('relik'); st8('relik_' + d.k); spara(true); break;
    case 'fossil': ljud.spela('fossil'); st8(d.har >= d.av ? 'fossil_klar_' + d.k : 'fossil_bit'); spara(); break;
    case 'gangklar': ljud.spela(d.vann ? 'gangvann' : 'gangslut'); st8(`gang_${d.vann ? 'vann' : 'forlor'}_${d.typ}${d.steg}`); break;
    default: ljud.spela(typ);
  }
});
function slutet(res) {
  const forstaHem = S.dyk === 0, gang = res.gang;   // en sidogång räknas inte i lagerrekordet, toppen eller lageruppdraget
  S.glimmer += res.glimmer; S.glimmerTot += res.glimmer; S.dyk++;
  if (res.hemma) S.klaraDyk++; else S.doda++;
  if (!gang) S.djupast = Math.max(S.djupast, res.lager);
  const rekord = !gang && (res.lager > S.basta.lager || (res.lager === S.basta.lager && res.kryp > S.basta.kryp));
  if (rekord) S.basta = { lager: res.lager, tid: Math.round(res.tid), kryp: res.kryp };
  const sv = svitDyk();
  if (res.dagens) {
    const poang = res.besegrad * 1000 + res.kryp;
    S.dagens = { datum: idag(), gjord: true, lager: res.lager, poang };
    vanner.rapportera({ dag: idag(), stjarnor: res.lager, tips: Math.min(99999, poang), streak: sv.n, rang: S.djupast }).catch?.(() => {});
    st8('dagens_klar');
  }
  // s3 Krypboken, s6 elitkistorna, s5 baggen växer, s1 uppdragen
  for (const [k, n] of Object.entries(res.dodade || {})) S.bok.kryp[k] = (S.bok.kryp[k] || 0) + n;
  S.elitKistor = (S.elitKistor || 0) + (res.elitKistor || 0);
  const nyheter = [];
  if (gang) { const n = gangNotera(res); if (n.bonus) nyheter.push(T(["Today's bonus: +{0} glimmer", 'Dagens bonus: +{0} glimmer'], tal(n.bonus))); if (!gang.vann && !res.hemma) st8(`gang_foll_${gang.typ}${gang.steg}`); }
  if (res.fossil) { const l = fossilLage(res.fossil.k); nyheter.push(l.hel ? T(['{0} is complete! Take it to the hut.', '{0} är hel! Ta den till hyddan.'], T(FOSSIL[res.fossil.k].namn)) : T(['Fossil: {0} {1}/{2}', 'Fossil: {0} {1}/{2}'], T(FOSSIL[res.fossil.k].namn), l.har, l.av)); }
  if (res.bagge && res.bagge !== 'ingen') {
    const fore = baggSteg(res.bagge);
    baggXpNotera(res.bagge, res.kryp);
    const efter = baggSteg(res.bagge);
    if (efter > fore) { nyheter.push(T(['{0} grew to stage {1}!', '{0} växte till steg {1}!'], T(BAGGAR[res.bagge].namn), efter)); st8('bagge_steg' + efter); }
  }
  uppdragNotera('kryp', res.kryp); if (!gang) uppdragNotera('lager', res.lager, true); uppdragNotera('glimmer', res.glimmer); uppdragNotera('dyk');
  if (uppdragKlara() > 0) nyheter.push(T(["Granny's task done! Collect it in the kitchen.", 'Mormors uppdrag klart! Hämta det i köket.']));
  spara(true);
  ljud.spela(res.hemma ? 'win' : 'lose');
  st8(res.hemma ? 'dyk_hem' : 'dyk_foll');
  if (!res.hemma && !gang) st8(`foll_l${res.lager}_t${Math.floor(res.tid / 60)}`);   // p5: var och när Pim faller
  if (forstaHem) st8('forsta_hem');
  if (S.dyk > 1 && !kanKopa()) window.balans8?.ingetAttKopa();
  if (rekord && S.dyk > 1 && res.lager >= 3) happyMoment('rekord', speldagar());
  guideHandelse('slut');
  visa('slut', { res, rekord: rekord && S.dyk > 1, nyheter, nasta: nastaDag() });
}
function tillByn() {
  avsluta(); G.var = 'byn'; musikNu();
  nyheterna();
  if (canAsk() && S.dyk >= 1 && !S.sett.notisFragad) { S.sett.notisFragad = true; visa('notis'); }
  erbjudanden();
  spara();
}
// det som grävda dagar har öppnat visas en gång, efter dykningen. Mer än två på en gång (gamla sparfiler) samlas i en ruta.
function nyhetText(x) {
  const N = { bagge: BAGGAR, vapen: VAPEN, egen: EGEN, lampa: LAMPOR, borr: BORRAR, gang: GANGAR, gang2: GANGAR }[x.sort]?.[x.k], namn = N ? T(N.namn) : '', om = N ? `${namn}: ${T(N.text)}` : '';
  const stall = S.stugor.stall ? '' : ' ' + T(['Build the stable to meet it.', 'Bygg stallet för att träffa den.']);
  switch (x.sort) {
    case 'fossil': return { titel: T(['The Fossil Hut!', 'Fossilhyddan!']), namn: T(['Fossil Hut', 'Fossilhyddan']), bild: RT.fossil('ammonit'), text: T(['Guardians now drop fossil pieces. Whole fossils make Pim stronger. And Molly waits with her backpack after each guardian!', 'Vakterna tappar nu fossilbitar. Hela fossil gör Pim starkare. Och Molly väntar med sin ryggsäck efter varje vakt!']) };
    case 'bagge': return { titel: T(['New beetle friend!', 'Ny skalbaggsvän!']), namn, bild: RT.bagge(x.k, 0), text: om + stall };
    case 'gang': return { titel: T(['A side tunnel opens!', 'En sidogång öppnar!']), namn, bild: RT.ikon('g_' + x.k), text: om };
    case 'gang2': return { titel: T(['A deeper tunnel!', 'En djupare gång!']), namn: namn + ' II', bild: RT.ikon('g_' + x.k), text: T(['{0} level II: tougher critters and a bigger bonus. Win level I first.', '{0} nivå II: tuffare kryp och större bonus. Klara nivå I först.'], namn) };
    case 'mat': return { titel: T(['The lunch box!', 'Matsäcken!']), namn: T(['Lunch box', 'Matsäck']), bild: RT.ikon('matsack'), text: T(['Pack a roll, a pie or some tea before you dig. It lasts for one dive.', 'Packa en macka, en paj eller lite te innan du gräver. Det räcker i en dykning.']) };
    case 'vapen': return { titel: T(['A new weapon!', 'Ett nytt vapen!']), namn, bild: RT.ikon(x.k), text: om + ' ' + T(['Look for the card when you level up.', 'Kortet kan komma när du når en ny nivå.']) };
    case 'egen': return { titel: T(['A new skill!', 'En ny egenskap!']), namn, bild: RT.ikon(x.k), text: om + ' ' + T(['Look for the card when you level up.', 'Kortet kan komma när du når en ny nivå.']) };
    case 'lampa': return { titel: T(['A new lamp!', 'En ny lampa!']), namn, bild: RT.ikon('lampa_mane'), text: om };
    case 'borr': return { titel: T(['A new drill!', 'En ny borr!']), namn, bild: RT.ikon('borr_' + x.k), text: om };
    case 'duk': return { titel: T(['The Golden Scarf!', 'Guldhalsduken!']), namn: T(['Golden Scarf', 'Guldhalsduken']), bild: RT.pim(0, { duk: 1 }), text: T(['Granny knitted it from golden thread. Pim will never take it off.', 'Mormor har stickat den av guldtråd. Pim tänker aldrig ta av sig den.']) };
    default: return { titel: T(['A statue of Pim!', 'En staty av Pim!']), namn: T(['Statue of Pim', 'Statyn av Pim']), bild: RT.staty(), text: T(['The whole village is proud of its bravest digger.', 'Hela byn är stolt över sin modigaste grävare.']) };
  }
}
// nästa mål: vad nästa grävda dag öppnar (visas i resultatet)
function nastaDag() {
  const x = DAGNYTT.filter((y) => y.n === (S.svit.bast || 0) + 1 && !(y.sort === 'gang2' && !S.gangar[y.k]?.v1)).at(-1);
  return x ? T(['Next day you dig: {0}', 'Nästa dag du gräver: {0}'], nyhetText(x).namn) : null;
}
function nyheterna() {
  const l = dagnyttNu();
  if (l.length) { st8('nyhet_d' + S.svit.bast); if (l.length <= 2) for (const x of l) visa('beloning', nyhetText(x)); else visa('nyheter', { lista: l.map(nyhetText) }); }
  S.dagnytt = Math.max(S.dagnytt || 1, S.svit.bast || 0);
}
// erbjudandena dyker upp en gång vid rätt tillfälle; sedan finns de kvar i butiken
function erbjudanden() {
  if (guideAktiv()) return;
  const ledigt = !G.erbjPass;   // b5: högst ett erbjudande per spelpass (den gratis provdykningen räknas inte)
  const kvar = ladaErbjudande();
  if (ledigt && kvar && !S.erbj.ladaSedd) { G.erbjPass = true; S.erbj.ladaSedd = true; st8('erbjudande_visat'); st8('erbj_lada'); visa('erbjudande', { k: 'gravarlada' }); return; }
  // p3: efter vakten på lager 4 får spelaren prova Kristallborren en dykning, sedan erbjudandet
  if (S.besegrad >= 4 && !S.erbj.borr && !ager('kristallborr')) {
    S.erbj.borr = true; S.prov = { borr: 'kristall', kvar: 1 }; spara(); st8('prov_erbjuden');
    visa('beloning', { titel: T(['Try the Crystal Drill!', 'Prova Kristallborren!']), bild: RT.kopBild('kristallborr'), text: T(['Your next dive is with the Crystal Drill, for free. Every hit splinters into shards!', 'Nästa dykning gör du med Kristallborren, gratis. Varje träff splittras i skärvor!']) });
    return;
  }
  if (ledigt && S.prov && S.prov.kvar === 0 && !S.prov.visad && !ager('kristallborr')) { G.erbjPass = true; S.prov.visad = true; spara(); st8('erbjudande_visat'); st8('erbj_borr'); visa('erbjudande', { k: 'kristallborr', prov: true }); return; }
  if (ledigt && S.dyk >= 2 && bodFull() && !S.erbj.bod && !ager('dubbelbod')) { G.erbjPass = true; S.erbj.bod = true; st8('erbjudande_visat'); st8('erbj_bod'); visa('erbjudande', { k: 'dubbelbod' }); }
}
window.__visa = visa; window.__stang = stang; window.__dyk = (o) => dykNu(o); window.__V = V; window.__zon = zonAv; window.__zoner = zonLista;
window.__platser = () => { if (G.var === 'dyk' && D.laget === 'spel' && !oppen()) visa('platser'); };
window.__paus = () => { if (D.laget !== 'spel' || oppen()) return; paus(true); visa('paus'); };

// ---------- köpen ----------
async function kop(k) {
  if (ager(k)) return;
  st8('kop_tryck_' + k);
  const r = await buy(k);
  if (r === 'ok') { st8(`kop:${k}:d${speldagar()}`); kopt(k); }
  else if (r === 'web') visa('info', { titel: T(['In the app', 'I appen']), text: T(['Purchases are made in the iPhone and iPad app.', 'Köpen görs i appen på iPhone och iPad.']) });
  else if (r === 'pending') toast(T(['Waiting for approval…', 'Väntar på godkännande …']));
  else if (r === 'error') toast(T(['The purchase did not go through.', 'Köpet gick inte igenom.']), PAL.rod0);
}
function kopt(k) {
  ljud.spela('buy');
  if (R.namn === 'erbjudande' || R.namn === 'butik') stang();
  visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: 'gava', text: T(['{0} is yours. Happy digging!', '{0} är din. Lycka till i grottan!'], T(KOP[k].namn)) });
}

// ---------- rutornas handlingar ----------
handlingar({
  ljud: (n) => ljud.spela(n),
  visad: (namn) => {
    st8('ruta_' + namn);
    if (namn === 'butik') st8('butik_oppnad');
    if (namn === 'vanner') vanner.lista(idag()).then((l) => { G.vanLista = (l?.vanner || []); }).catch(() => {});
    if (namn === 'topp') { G.topp = null; vanner.topp(idag()).then((t) => { G.topp = t || { topp: [], cachad: true }; }).catch(() => { G.topp = { topp: [], cachad: true }; }); }
    if (namn === 'fler') hamtaFler();
  },
  stangd: (namn) => { if (namn === 'stuga' || namn === 'butik') erbjudanden(); },
  dyk, djupare: () => { djupare(); }, hem: (hemma, karnan) => slut(hemma, karnan), fortsatt: () => paus(false), geUpp: () => slut(false),
  tillByn,
  byggt: (k) => { ljud.spela('build'); st8('bygg_' + k); toast(T(['Built!', 'Byggt!']), PAL.gul0); },
  kopt: (ev) => { ljud.spela('buy'); if (ev) st8(ev); },   // p5: kok_<sak>, smedja_<sak>
  // p2: glimret räcker inte. Glimmerpungen erbjuds högst en gång om dagen (när den räcker), annars en rad.
  saknas: (behov = 0, sak = '') => {
    ljud.spela('warn'); window.balans8?.valutaSlut();
    if (sak) st8('glimmer_saknas_' + sak);
    if (behov > 0 && behov <= KOP.glimmerpung.glimmer && S.sett.pungDag !== idag() && !G.erbjPass && R.namn !== 'saknas') { G.erbjPass = true; S.sett.pungDag = idag(); spara(); st8('erbj_pung'); ovanpa('saknas', { behov }); return; }
    toast(T(['Not enough glimmer yet.', 'Inte tillräckligt med glimmer än.']), PAL.rod0);
  },
  erbjNej: (k) => st8('erbj_nej_' + k),
  gravIgen: (vart = 'forbered') => { tillByn(); if (!oppen() || vart === 'gangar' || forberedBehovs()) oppna(vart); },
  monterat: (k) => { ljud.spela('evo'); st8('fossil_monterad_' + k); toast(T(FOSSIL[k].text), PAL.gul0); },
  mollyKopt: (k) => { ljud.spela('buy'); st8('molly_' + k); },
  mollyNej: (k) => { ljud.spela('warn'); toast(k === 'soppa' && D.pim.hp >= D.pim.max ? T(['Pim is not hurt.', 'Pim är inte skadad.']) : T(['Not enough glimmer yet.', 'Inte tillräckligt med glimmer än.']), PAL.rod0); },
  valjAtMig: () => { D.autoGratis = true; valjBasta(); },
  uppdragTaget: (res) => {
    ljud.spela('collect'); st8('uppdrag_tagen'); toast(`+${tal(res.glimmer)} ` + T(['glimmer', 'glimmer']), PAL.gul0);
    if (res.kista) { st8('uppdrag_kista'); ovanpa('beloning', { titel: T(["Granny's chest!", 'Mormors kista!']), bild: RT.kista(1), text: T(['All three tasks done! You get +1 card at the start of your next dive.', 'Alla tre uppdragen klara! Du får +1 kort i början av nästa dykning.']) }); }
  },
  bokTaget: (gl) => { ljud.spela('collect'); st8('bok_steg'); toast(`+${tal(gl)} ` + T(['glimmer', 'glimmer']), PAL.gul0); },
  skordat: (n) => { ljud.spela('collect'); toast(`+${tal(n)} ` + T(['glimmer', 'glimmer']), PAL.gul0); st8('bod_skord'); },
  gava: (res) => { ljud.spela('gift'); st8('gava'); stang(); visa('beloning', { titel: T(['Daily gift', 'Dagens gåva']), ikon: 'gava', text: T(['+{0} glimmer! Come back tomorrow for the next card.', '+{0} glimmer! Kom tillbaka i morgon för nästa kort.'], tal(res.glimmer)) }); },
  pris: (k) => priceText(k), kop, aterstall: async () => { const n = await restore(false); if (n === 'web') toast(T(['Purchases are made in the app.', 'Köpen görs i appen.'])); else if (n === 'error') toast(T(['Could not reach the App Store.', 'Kunde inte nå App Store.']), PAL.rod0); else toast(n ? T(['Purchases restored!', 'Köpen återställda!']) : T(['No purchases to restore.', 'Inga köp att återställa.'])); },
  nollstall: async () => { const r = await vanner.nollstall(); toast(r.ok ? T(['Friend code erased. You got a new one.', 'Kompiskoden är raderad. Du har fått en ny.']) : T(['No connection right now.', 'Inget nät just nu.'])); st8('kod_nollstalld'); },
  minKod: () => vanner.kod(), bjudIn: () => { const k = vanner.kod(); if (k) { st8('bjud_in'); shareInvite(k); } else toast(T(['No connection right now.', 'Inget nät just nu.'])); },
  vanLista: () => G.vanLista,
  laggTill: async (kod) => { const r = await vanner.laggTill(kod); if (r?.ok) { G.vanLista = r.vanner || G.vanLista; toast(T(['Friend added!', 'Kompis tillagd!']), PAL.gul0); st8('van_tillagd'); } else toast({ kod: T(['No one has that code.', 'Ingen har den koden.']), egen: T(['That is your own code.', 'Det är din egen kod.']), full: T(['Your friend list is full.', 'Kompislistan är full.']) }[r?.fel] || T(['No connection right now.', 'Inget nät just nu.']), PAL.rod0); },
  topp: () => G.topp,
  vaxlaMusik: () => { ljud.vaxlaMusik(); musikNu(); }, vaxlaLjud: () => ljud.vaxlaLjud(),
  notisPa: () => notisOn(), vaxlaNotis: () => setNotis(!notisOn()),
  guide: () => { startaOm(); st8('guide_omstart'); },
  betyg: () => { st8('betyg_lank'); openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (k) => openUrl(WEB + (k === 'privacy' ? 'privacy.html' : 'support.html')),
  versionsrad: () => G.info || `Burrowbright ${VERSION}`,
  flerLista: () => G.fler, oppnaApp: (a) => { st8('fler_spel_tryck'); openUrl(a.url); },
  notisJa: () => { askOnce(); }, notisNej: () => declineAsk(),
});
guideHandlingar({ st8, klar: () => { toast(T(['You are ready! Dig deep, Pim!', 'Du är redo! Gräv djupt, Pim!']), PAL.gul0); } });

// «Fler spel från 8bitcat» (regel 3): App Store-listan från appar.8bitcat.io, reserv utan nät
const RESERV = [
  ['6818844405', 'Pixelcity: Life Sim'], ['6844266864', 'Add & Conquer'], ['6845627013', 'Kurvkungen'], ['6845551031', 'Survive the Sea'],
  ['6843474604', 'Moon Dust Inc'], ['6843512242', 'Last Fire: Survive the Night'], ['6839119728', 'Smartphone Empire: Tycoon'],
  ['6840295031', 'Imperium: Laws & Nations'], ['6843678986', '2011 Jupiter Incident Lite'], ['6846817380', 'Tinker Lane'],
];
const flerUrl = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=burrowbright-flerspel&mt=8`;
async function hamtaFler() {
  if (G.fler.length) return;
  const reserv = RESERV.map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg`, url: flerUrl(id) }));
  let lista = reserv;
  try { const l = await window.flerspel8?.hamta({ app: STATS_APP, bundle: BUNDLE, reserv }); if (l?.length) lista = l; } catch { /* reserven */ }
  G.fler = lista.map((a) => { const b = new Image(); b.src = a.ikon || `img/more/${a.id}.jpg`; return { ...a, url: flerUrl(a.id), bild: b }; });
}

// ---------- byn öppnar rutor ----------
function oppna(namn, data = {}) {
  if (namn === 'forbered' && !forberedBehovs()) return dyk({ lager: 1 });
  if (namn === 'gangar' && !gangarOppna().length) return;
  if (namn === 'dagens' && S.dagens.datum === idag() && S.dagens.gjord) return visa('topp');
  visa(namn, data);
}

// ---------- styrspaken ----------
const spak = { aktiv: false, x0: 0, y0: 0, x: 0, y: 0 };
window.__spak = spak;
const SPAK_R = 22;
pekskarm({
  tryck: (id) => guideTryck(id),
  ljud: (n) => { ljud.vacka(); ljud.spela(n); },
  sparning: (typ, p) => {
    ljud.vacka();
    if (typ === 'ner') {
      if (G.var === 'dyk' && D.laget === 'spel' && !oppen() && (!pek.zon || pek.zon.id === 'guide_block')) Object.assign(spak, { aktiv: true, x0: p.x, y0: p.y, x: p.x, y: p.y });
    } else if (typ === 'drag' && spak.aktiv) {
      let dx = p.x - spak.x0, dy = p.y - spak.y0;
      const d = Math.hypot(dx, dy);
      if (d > SPAK_R) { spak.x0 += dx * (1 - SPAK_R / d); spak.y0 += dy * (1 - SPAK_R / d); dx = p.x - spak.x0; dy = p.y - spak.y0; }
      spak.x = p.x; spak.y = p.y;
      styr(dx / SPAK_R, dy / SPAK_R);
      G.dragSum = (G.dragSum || 0) + 1;
      if (G.dragSum > 40) guideHandelse('dra');
    } else if (typ === 'upp') { spak.aktiv = false; styr(0, 0); }
  },
});

// ---------- appen i bakgrunden ----------
document.addEventListener('visibilitychange', () => {
  ljud.tyst(document.hidden);
  if (document.hidden) G.dold = Date.now(); else if (G.dold && Date.now() - G.dold > 30 * 60e3) G.erbjPass = false;   // ett nytt spelpass
  if (document.hidden) { spara(true); if (G.var === 'dyk' && D.laget === 'spel' && !oppen()) { paus(true); visa('paus'); } }
});
startShop((k) => { if (k) kopt(k); });
startNotify((djup) => { if (G.var !== 'byn') return; if (djup === 'bod') visa('stuga', { k: 'bod' }); else if (djup === 'vanner') visa('vanner'); else visa('dagens'); });
// djuplänkar (App Store-händelsen p7): burrowbright://topp öppnar veckans topplista, burrowbright://dagens dagens dykning
{
  const AppP = window.Capacitor?.Plugins?.App;
  const lank = (url) => {
    const m = /^burrowbright:\/\/(topp|dagens)\b/.exec(url || '');
    if (!m || G.var !== 'byn' || S.dyk < 1) return;   // inte mitt i en dykning och inte före guiden
    st8('lank_' + m[1]); if (oppen()) stang(); visa(m[1]);
  };
  if (AppP) { AppP.addListener('appUrlOpen', (e) => lank(e.url)); AppP.getLaunchUrl?.().then((r) => setTimeout(() => lank(r?.url), 600)).catch(() => {}); }
}
const visaInfo = () => appinfo().then((i) => { G.info = `Burrowbright ${i.spel}` + (i.app ? ` · app ${i.app}` : '') + (i.vantar ? ` · ${T(['update ready', 'uppdatering klar'])}` : ''); }).catch(() => {});
vidAppinfo(visaInfo); visaInfo();
if (nySpelare) st8('ny_spelare');
if (S.dyk > 0 && !guideAktiv()) { nyheterna(); spara(); }   // den som uppdaterar appen får se det som öppnat direkt
if (borta >= 3 && S.dyk > 0) {
  const gava = borta >= 14 ? 1500 : borta >= 7 ? 800 : 400;
  S.glimmer += gava; S.glimmerTot += gava; spara(true); st8('valkommen_tillbaka');
  visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'gava', text: T(['Granny saved a gift for you: +{0} glimmer. Pim is so happy to see you!', 'Mormor har sparat en gåva åt dig: +{0} glimmer. Pim är så glad att se dig!'], tal(gava)) });
}

// ---------- bildrutan ----------
let forra = performance.now();
function ritaToast(nu) {
  const tt = G.toast;
  if (!tt) return;
  const a = (nu - tt.t) / 1000;
  if (a > 2.2) { G.toast = null; return; }
  const w = Math.min(V.W - 20, textW(tt.s) + 20), x = Math.round((V.W - w) / 2), y = V.top + 46 - Math.round(Math.max(0, 0.15 - a) * 60);
  panel(x, y, w, 20, 'mork');
  skriv(tt.s, V.W / 2, y + 6, { align: 'c', color: tt.f });
}
// a4: cirkeln som sluts runt hålet och öppnas runt Pim (hela bildpunkter)
function iris(cx, cy, r) {
  for (let y = 0; y < V.H; y++) {
    const dy = y - cy;
    if (Math.abs(dy) >= r) { rect(0, y, V.W, 1, PAL.natt); continue; }
    const w = Math.round(Math.sqrt(r * r - dy * dy));
    if (cx - w > 0) rect(0, y, Math.round(cx - w), 1, PAL.natt);
    if (cx + w < V.W) rect(Math.round(cx + w), y, V.W - Math.round(cx + w), 1, PAL.natt);
  }
}
function overgang(dt, t) {
  const o = G.over, maxR = Math.hypot(V.W, V.H);
  o.t += dt;
  if (o.fas === 'ner') {
    ritaByn(t, () => {}, { dold: true });
    const p = stugPlatser().hal, k = Math.min(1, o.t / 0.3), hx = p.x + 32, hy = p.y + 34;
    if (k < 1) { const x = (p.x - 2) + (hx - p.x + 2) * k, y = (p.y + 40) + (hy - p.y - 40) * k - Math.sin(k * Math.PI) * 18; bild(RT.pim(1), Math.round(x) - RT.PIM.ox, Math.round(y) - RT.PIM.oy); }
    iris(hx, hy, Math.max(0, maxR * (1 - o.t / 0.5)));
    if (o.t >= 0.5) { dykNu(o.o); o.fas = 'upp'; o.t = 0; }
  } else {
    uppdatera(dt); ritaDyk(t);
    iris(V.W / 2, V.H / 2 + 6, maxR * Math.min(1, o.t / 0.45));
    if (o.t >= 0.45) G.over = null;
  }
}
function bildruta(nu) {
  const dt = Math.min(0.1, (nu - forra) / 1000); forra = nu;
  window.balans8?.tick(dt);
  const t = nu / 1000;
  if (G.over) {
    overgang(dt, t);
    zon('over', 0, 0, V.W, V.H, null, { ljud: null, nyp: 0 });
    zonerKlara();
    requestAnimationFrame(bildruta);
    return;
  }
  if (G.var === 'dyk') {
    if (!oppen()) uppdatera(dt); else uppdatera(0);
    ritaDyk(t);
  } else ritaByn(t, oppna);
  ritaRuta(t);
  ritaGuide({ var: G.var, ruta: R.namn, data: R.data }, t);
  ritaToast(nu);
  zonerKlara();
  requestAnimationFrame(bildruta);
}
anpassa();
addEventListener('resize', anpassa);
requestAnimationFrame(bildruta);
