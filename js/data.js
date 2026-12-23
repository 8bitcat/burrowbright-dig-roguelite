// Burrowbright – allt som går att balansera: lagren, fienderna, vakterna, vapnen, byggnaderna, köpen och gåvorna.
// Siffrorna kan skrivas över från servern (fjarr.js läser balans.json), så att ekonomin kan styras utan bygge (G4).

// ---------- grottans fyra miljöer och tolv lager ----------
// korn = hur många glimmerkorn miljöns kryp ger jämfört med Rotgångarna (uppmätt i balansagenten), se glimmerFaktor längst ner
export const MILJO = {
  rot: { namn: ['Root Tunnels', 'Rotgångarna'], golv: 'rot', korn: 1, fiender: ['mask', 'sugga', 'loppa'], vakt: 'jattemask', musik: 'rotter' },
  kri: { namn: ['Crystal Caves', 'Kristallgrottorna'], golv: 'kri', korn: 1.3, fiender: ['kvalster', 'spindling', 'mal'], vakt: 'kristallspindel', musik: 'kristall' },
  svp: { namn: ['Glowshroom Grotto', 'Lyssvampsgrottan'], golv: 'svp', korn: 2.2, fiender: ['sporboll', 'svampis', 'snigel'], vakt: 'svampjatte', musik: 'kristall' },
  glo: { namn: ['The Glowing Core', 'Den glödande kärnan'], golv: 'glo', korn: 2.5, fiender: ['glodlarv', 'magmasnigel', 'gnista'], vakt: 'glodkung', musik: 'karnan' },
};
// lager 1–12: miljö, vaktens namn och hur svårt det är (h = krypens liv, n = hur många, vh = vaktens liv)
export const LAGER = [
  null,
// Carl 19 dec: «alldeles för lätt … nivå 2 måste bli mycket svårare … fler monster». Från lager 2 stiger liv och antal brant.
  { m: 'rot', vakt: ['Old Wormy', 'Gamle Masken'], h: 1.0, n: 1.15, vh: 1.0 },
  { m: 'rot', vakt: ['Rootgnaw', 'Rotgnagaren'], h: 3.3, n: 2.35, vh: 1.3 },
  { m: 'rot', vakt: ['Mother Loam', 'Mylla-Mor'], h: 4.3, n: 2.55, vh: 1.6 },
  { m: 'kri', vakt: ['The Glitter Spider', 'Glitterspindeln'], h: 5.5, n: 2.7, vh: 2.0 },
  { m: 'kri', vakt: ['Prism Widow', 'Prismaänkan'], h: 6.0, n: 2.8, vh: 2.4 },
  { m: 'kri', vakt: ['Queen Shard', 'Drottning Skärva'], h: 6.6, n: 2.9, vh: 2.8 },
  { m: 'svp', vakt: ['Puffcap the Big', 'Puffhatt den store'], h: 7.3, n: 3.0, vh: 3.3 },
  { m: 'svp', vakt: ['Old Mossbeard', 'Gamle Mossaskägg'], h: 8.0, n: 3.05, vh: 3.8 },
  { m: 'svp', vakt: ['The Spore King', 'Sporkungen'], h: 8.7, n: 3.1, vh: 4.4 },
  { m: 'glo', vakt: ['Ember Beetle', 'Glödbaggen'], h: 9.4, n: 3.15, vh: 5.0 },
  { m: 'glo', vakt: ['Cinder Lord', 'Askherren'], h: 10.2, n: 3.2, vh: 5.7 },
  { m: 'glo', vakt: ['The Core Heart', 'Kärnhjärtat'], h: 11.0, n: 3.3, vh: 6.5 },
];
export const ANTAL_LAGER = 12;
// Djupet (s4): efter lager 12 fortsätter grottan i den glödande kärnan, 12 % starkare kryp per lager
export function lagerInfo(l) {
  if (l <= ANTAL_LAGER) return LAGER[l];
  const n = l - ANTAL_LAGER, B = LAGER[ANTAL_LAGER];
  return { m: 'glo', vakt: ['Deep Guardian', 'Djupets vakt'], h: B.h * Math.pow(1.12, n), vh: B.vh * Math.pow(1.12, n), n: Math.min(4.6, B.n + n * 0.08), djupet: true };
}
// spottarna: miljöns tredje kryp spottar mot Pim från lager 2 (så att det inte går att stå still i mitten)
export const SPOTT = { loppa: 1, mal: 1, snigel: 1, gnista: 1 };
export const STARTLAGER = [1, 4, 7, 10];   // man kan börja här när vakten ovanför är besegrad

// ---------- fienderna (storlek i bildpunkter, fart i bildpunkter/s, liv, skada per beröring och sekund) ----------
export const FIENDE = {
  mask: { namn: ['Earthworm', 'Daggmask'], r: 5, fart: 13, liv: 9, skada: 6, xp: 1 },
  sugga: { namn: ['Pillbug', 'Gråsugga'], r: 5, fart: 21, liv: 7, skada: 5, xp: 1, ogon: '#ffe06a' },
  loppa: { namn: ['Soil Flea', 'Jordloppa'], r: 4, fart: 30, liv: 5, skada: 4, xp: 1, hopp: true },
  kvalster: { namn: ['Crystal Mite', 'Kristallkvalster'], r: 5, fart: 18, liv: 16, skada: 7, xp: 2, ogon: '#b8ecf8' },
  spindling: { namn: ['Spiderling', 'Spindelunge'], r: 5, fart: 30, liv: 11, skada: 6, xp: 2, ogon: '#ff9a84' },
  mal: { namn: ['Glow Moth', 'Lysmal'], r: 5, fart: 26, liv: 10, skada: 6, xp: 2, fladder: true },
  sporboll: { namn: ['Puffball', 'Röksvamp'], r: 6, fart: 11, liv: 34, skada: 9, xp: 3 },
  svampis: { namn: ['Shroomling', 'Svampis'], r: 5, fart: 22, liv: 20, skada: 8, xp: 2 },
  snigel: { namn: ['Cave Slug', 'Grottsnigel'], r: 6, fart: 14, liv: 30, skada: 9, xp: 3, ogon: '#c8f0a0' },
  glodlarv: { namn: ['Ember Grub', 'Glödlarv'], r: 5, fart: 22, liv: 30, skada: 10, xp: 3 },
  magmasnigel: { namn: ['Magma Slug', 'Magmasnigel'], r: 7, fart: 13, liv: 60, skada: 13, xp: 4 },
  gnista: { namn: ['Spark Fly', 'Gnistfluga'], r: 4, fart: 36, liv: 16, skada: 8, xp: 2, fladder: true },
};
// vakterna: fyra sorter, en per miljö; liv räknas om med lagrets h
export const VAKT = {
  jattemask: { r: 13, fart: 20, liv: 340, skada: 16 },
  kristallspindel: { r: 12, fart: 26, liv: 420, skada: 18 },
  svampjatte: { r: 14, fart: 15, liv: 500, skada: 20 },
  glodkung: { r: 14, fart: 24, liv: 580, skada: 24 },
};

// ---------- vapen och egenskaper som väljs i dykningen (fem nivåer var) ----------
// lås: vad som låser upp valet ('start', 'smedja', 'svampbod2', 'stall', 'lager4')
export const VAPEN = {
  borr: { namn: ['Drill', 'Borr'], text: ['Jabs the nearest critter.', 'Stöter mot närmaste kryp.'], las: 'start' },
  lampa: { namn: ['Lamp Glow', 'Lampsken'], text: ['Your light burns critters inside it.', 'Ljuset bränner kryp som kommer nära.'], las: 'start' },
  sten: { namn: ['Pebble Sling', 'Kiselslunga'], text: ['Flings pebbles at critters.', 'Slungar kiselstenar mot kryp.'], las: 'start' },
  rotter: { namn: ['Thorn Roots', 'Taggrötter'], text: ['Thorny roots spin around Pim.', 'Taggiga rötter snurrar runt Pim.'], las: 'start' },
  skalv: { namn: ['Ground Pound', 'Jordskalv'], text: ['Pim stomps and shakes the ground.', 'Pim stampar så marken skakar.'], las: 'smedja' },
  sporer: { namn: ['Spore Puffs', 'Sporpuffar'], text: ['Leaves clouds of tickly spores.', 'Lämnar moln av kittliga sporer.'], las: 'svampbod2' },
  malar: { namn: ['Spark Moths', 'Gnistmalar'], text: ['Little moths chase critters.', 'Små malar jagar kryp.'], las: 'stall' },
  kristall: { namn: ['Crystal Shards', 'Kristallskärvor'], text: ['Shards fly ahead of Pim.', 'Skärvor flyger framför Pim.'], las: 'lager4' },
  rop: { namn: ['Mole Call', 'Mullvadsropet'], text: ['A loud squeak shoves critters back.', 'Ett högt pip knuffar bort krypen.'], las: 'svit6' },
  bomb: { namn: ['Puff Bomb', 'Puffbomben'], text: ['Throws a mushroom that goes boom.', 'Kastar en svamp som smäller.'], las: 'svit11' },
};
// de nya vapnens siffror (utbyggnaden 23 dec): nivå 1–5
export const ROP = { takt: [2.7, 2.5, 2.3, 2.1, 1.9], rack: [52, 56, 60, 65, 70], skada: [12, 15, 19, 23, 28], vinkel: 0.75, knuff: 150, evo: { rack: 1.2, skada: 1.35 } };
export const BOMB = { takt: [3.0, 2.8, 2.6, 2.4, 2.2], antal: [1, 1, 1, 2, 2], radie: [22, 24, 26, 28, 31], skada: [20, 25, 31, 37, 45], flyg: 0.6, sikte: 105, evo: { radie: 1.3, skada: 1.4, antal: 1 } };
export const EGEN = {
  hjarta: { namn: ['Big Heart', 'Stort hjärta'], text: ['+20% health.', '+20 % hälsa.'], las: 'start' },
  tassar: { namn: ['Quick Paws', 'Snabba tassar'], text: ['+8% speed.', '+8 % fart.'], las: 'start' },
  magnet: { namn: ['Glimmer Nose', 'Glimmernos'], text: ['Pick up glimmer from further away.', 'Plockar glimmer längre bort.'], las: 'start' },
  kraft: { namn: ['Strong Arms', 'Starka armar'], text: ['+12% damage.', '+12 % skada.'], las: 'start' },
  takt: { namn: ['Busy Hands', 'Flinka händer'], text: ['Weapons are 8% faster.', 'Vapnen är 8 % snabbare.'], las: 'start' },
  pansar: { namn: ['Bark Coat', 'Barkrock'], text: ['Take 8% less damage.', 'Tål 8 % mer.'], las: 'smedja' },
  lykta: { namn: ['Bright Wick', 'Klar veke'], text: ['+12% light radius.', '+12 % ljuscirkel.'], las: 'start' },
  laka: { namn: ['Herb Tea', 'Örtte'], text: ['Slowly heals Pim.', 'Läker Pim lite i taget.'], las: 'svampbod2' },
  tur: { namn: ['Lucky Clover', 'Klöverlycka'], text: ['+12% glimmer.', '+12 % glimmer.'], las: 'stall' },
  langa: { namn: ['Long Arms', 'Långa armar'], text: ['Weapons reach 7% further.', 'Vapnen når 7 % längre.'], las: 'svit9' },
  blick: { namn: ['Sharp Eyes', 'Skarp blick'], text: ['8% chance of double damage.', '8 % chans till dubbel skada.'], las: 'svit15' },
};
export const LANGA = 0.07, BLICK = 0.08;
// vapnen utvecklas (s2): vapnet på nivå 5 + egenskapen → ett nytt vapen när nästa kista öppnas
export const EVO = {
  rotter: { egen: 'pansar', namn: ['Thorn Mantle', 'Törnemantel'], text: ['Six thorny roots and a thicker bark.', 'Sex taggiga rötter och tjockare bark.'] },
  sten: { egen: 'takt', namn: ['Pebble Storm', 'Kiselstorm'], text: ['A storm of pebbles that pierce.', 'En storm av kiselstenar som går igenom.'] },
  lampa: { egen: 'lykta', namn: ['Sunbeam', 'Solsken'], text: ['A huge, hot glow around Pim.', 'Ett stort, hett sken runt Pim.'] },
  skalv: { egen: 'kraft', namn: ['Mountain Quake', 'Bergskalv'], text: ['Bigger, faster quakes.', 'Större skalv, oftare.'] },
  sporer: { egen: 'laka', namn: ['Healing Cloud', 'Läkemoln'], text: ['Big spore clouds that heal Pim.', 'Stora sporer som läker Pim.'] },
  malar: { egen: 'tur', namn: ['Spark Swarm', 'Gnistsvärm'], text: ['Six moths that hit harder.', 'Sex malar som slår hårdare.'] },
  kristall: { egen: 'magnet', namn: ['Prism Burst', 'Prismasprak'], text: ['Shards in every direction.', 'Skärvor åt alla håll.'] },
  borr: { egen: 'tassar', namn: ['Whirl Drill', 'Virvelborr'], text: ['The drill spins all the way round.', 'Borren snurrar hela varvet runt.'] },
  rop: { egen: 'hjarta', namn: ['Mole Choir', 'Mullvadskören'], text: ['The call rings out in every direction.', 'Ropet hörs åt alla håll.'] },
  bomb: { egen: 'langa', namn: ['Thunder Puff', 'Dundersvampen'], text: ['More bombs with a much bigger boom.', 'Fler bomber som smäller mycket större.'] },
};
// reliker (s6): den första efter 10 elitkistor, sedan 3 kistor mer för varje relik man har (balansrundan: alla tolv kom på en vecka), en bestående liten förmåga, tolv på hyllan i Mormors kök
export const RELIK_VAR = (har) => 10 + har * 3;
export const RELIKER = {
  vaktkort: { namn: ['Guardian Tooth', 'Vakttand'], text: ['+1 card when a guardian falls.', '+1 kort när en vakt faller.'] },
  lysglim: { namn: ['Glow Jar', 'Lysburk'], text: ['Glimmer shines in the dark.', 'Glimret lyser i mörkret.'] },
  hjarta: { namn: ['Acorn Heart', 'Ekollonhjärta'], text: ['+10% health.', '+10 % hälsa.'] },
  nos: { namn: ['Truffle Nose', 'Tryffelnos'], text: ['+20% pickup range.', '+20 % plockavstånd.'] },
  start: { namn: ['Lucky Pebble', 'Turkisel'], text: ['Start every dive with a card.', 'Börja varje dykning med ett kort.'] },
  kista: { namn: ['Golden Key', 'Guldnyckel'], text: ['Chests give 40 more glimmer.', 'Kistor ger 40 glimmer mer.'] },
  skydd: { namn: ['Snail Shell', 'Snäckskal'], text: ['Blocks the first hit on each layer.', 'Stoppar första träffen på varje lager.'] },
  fart: { namn: ['Feather Boots', 'Fjäderstövlar'], text: ['+6% speed.', '+6 % fart.'] },
  mat: { namn: ['Picnic Basket', 'Picknickkorg'], text: ['Twice as many snacks.', 'Dubbelt så många mellanmål.'] },
  magnet: { namn: ['Horseshoe', 'Hästsko'], text: ['Magnets show up twice as often.', 'Magneter kommer dubbelt så ofta.'] },
  tid: { namn: ['Hourglass', 'Timglas'], text: ['Guardians come 10 seconds later.', 'Vakterna kommer 10 sekunder senare.'] },
  hem: { namn: ['Mole Map', 'Mullvadskarta'], text: ['Keep 70% when Pim falls.', 'Behåll 70 % när Pim faller.'] },
};
export const MAXNIVA = 5;
export const PLATSER = { vapen: 4, egen: 4 };

// ---------- borrar, lampor och skalbaggar (väljs i byn före dykningen) ----------
export const BORRAR = {
  stal: { namn: ['Steel Drill', 'Stålborren'], text: ['Sturdy and simple.', 'Stadig och enkel.'], las: 'start' },
  rot: { namn: ['Root Drill', 'Rotborren'], text: ['Hits slow critters down.', 'Träffar bromsar krypen.'], las: 'smedja2' },
  glod: { namn: ['Ember Drill', 'Glödborren'], text: ['Hits set critters smouldering.', 'Träffar får krypen att pyra.'], las: 'smedja3' },
  kristall: { namn: ['Crystal Drill', 'Kristallborren'], text: ['Every hit splinters into shards.', 'Varje träff splittras i skärvor.'], las: 'kop' },
  ben: { namn: ['Bone Drill', 'Benborren'], text: ['Every fifth jab is a giant swing.', 'Var femte stöt är en jättesväng.'], las: 'svit18' },
};
export const BEN = { var: 5, skada: 2.2, rack: 1.45 };
// borrträdet: fem steg per borr, köps i smedjan
export const BORRSTEG = [
  { namn: ['Sharper tip', 'Vassare spets'], kost: 120 },
  { namn: ['Longer reach', 'Längre räckvidd'], kost: 300 },
  { namn: ['Faster spin', 'Snabbare varv'], kost: 650 },
  { namn: ['Double jab', 'Dubbelstöt'], kost: 1300 },
  { namn: ['Master drill', 'Mästarborr'], kost: 2600 },
];
export const LAMPOR = {
  sprackla: { namn: ['Speckled Lamp', 'Spräckliga lampan'], text: ['Pim\'s old headlamp.', 'Pims gamla pannlampa.'], las: 'start', r: 1.0, bran: 1.0 },
  bred: { namn: ['Wide Lamp', 'Breda lampan'], text: ['A much wider circle of light.', 'En mycket större ljuscirkel.'], las: 'lager3', r: 1.3, bran: 0.9 },
  het: { namn: ['Hot Lamp', 'Heta lampan'], text: ['Smaller light that burns hard.', 'Mindre ljus som bränner hårt.'], las: 'lager6', r: 0.92, bran: 1.9 },
  mane: { namn: ['Moon Lamp', 'Månlampan'], text: ['Its glow pulls glimmer from afar.', 'Skenet drar till sig glimmer.'], las: 'svit12', r: 1.12, bran: 1.0, nos: 1.4 },
};
export const BAGGAR = {
  ingen: { namn: ['No beetle', 'Ingen skalbagge'], text: ['Pim digs alone.', 'Pim gräver ensam.'], las: 'start' },
  bumle: { namn: ['Bumble', 'Bumle'], text: ['Gathers glimmer for Pim.', 'Samlar glimmer åt Pim.'], las: 'stall' },
  skrapa: { namn: ['Scratch', 'Skrapa'], text: ['Nips at nearby critters.', 'Nyper kryp i närheten.'], las: 'svit3' },
  pansar: { namn: ['Shellby', 'Pansarn'], text: ['Blocks one hit each layer.', 'Stoppar en träff per lager.'], las: 'svit7' },
  stjarnis: { namn: ['Twinkle', 'Stjärnis'], text: ['Shoots little stars.', 'Skjuter små stjärnor.'], las: 'svit14' },
  prick: { namn: ['Dot', 'Prick'], text: ['Heals Pim now and then.', 'Läker Pim då och då.'], las: 'svit8' },
  tordis: { namn: ['Roly', 'Tordis'], text: ['Rolls a ball that bowls critters over.', 'Rullar en kula som välter kryp.'], las: 'svit17' },
  glodis: { namn: ['Glowy', 'Glödis'], text: ['Zaps critters with bright sparks.', 'Zappar kryp med klara gnistor.'], las: 'kop' },
};

// Prick läker lak (andel av hälsan) var takt:e sekund; Tordis kula går runt Pim på radie r. Steg 2 och 3 ger mer.
export const PRICK = { takt: 7, lak: 0.025, perSteg: 0.5 }, KULA = { radie: 34, fart: 2.6, skada: 13, knuff: 170, perSteg: 0.4 };

// ---------- byn ----------
// Varje stuga byggs en gång (kost[0]) och byggs sedan ut (kost[1…]). Svampbodens takt i glimmer per timme.
export const STUGOR = {
  kok: { namn: ['Granny\'s Kitchen', 'Mormors kök'], text: ['Buy lasting upgrades for every dive.', 'Köp bestående förbättringar till varje dykning.'], kost: [0] },
  bod: { namn: ['Mushroom Shed', 'Svampboden'], text: ['Grows glimmer while you are away.', 'Odlar glimmer medan du är borta.'], kost: [0, 300, 800, 2000, 4500], takt: [30, 45, 65, 90, 120], timmar: 8 },
  smedja: { namn: ['Smithy', 'Smedjan'], text: ['Upgrade drills. Unlocks Ground Pound and Bark Coat.', 'Bygg om borrarna. Låser upp Jordskalv och Barkrock.'], kost: [150, 900, 2400] },
  stall: { namn: ['Beetle Stable', 'Skalbaggsstallet'], text: ['Beetle friends. Unlocks Spark Moths and Lucky Clover.', 'Skalbaggsvänner. Låser upp Gnistmalar och Klöverlycka.'], kost: [400] },
};
// Mormors kök: bestående förbättringar. Steg 1–5 som förut, steg 6–10 tillkom i balansrundan 23 dec (köket var fullt efter en timme).
export const KOK = {
  liv: { namn: ['Hearty Soup', 'Mustig soppa'], text: ['+10 health', '+10 hälsa'], kost: [100, 250, 550, 1100, 2200, 3200, 4400, 5800, 7600, 10000] },
  skada: { namn: ['Spicy Stew', 'Stark gryta'], text: ['+6% damage', '+6 % skada'], kost: [150, 350, 750, 1500, 3000, 4200, 5800, 7600, 10000, 13000] },
  fart: { namn: ['Berry Juice', 'Bärsaft'], text: ['+4% speed', '+4 % fart'], kost: [120, 300, 650, 1300, 2600] },
  nos: { namn: ['Sniff Snacks', 'Nosgodis'], text: ['+15% pickup range', '+15 % plockavstånd'], kost: [80, 200, 450, 900, 1800, 2400, 3200, 4200, 5400, 7000] },
  glimmer: { namn: ['Honey Cake', 'Honungskaka'], text: ['+8% glimmer', '+8 % glimmer'], kost: [200, 450, 900, 1800, 3600, 5000, 6800, 9000, 11600, 15000] },
  ljus: { namn: ['Lamp Oil', 'Lampolja'], text: ['+6% light', '+6 % ljus'], kost: [100, 250, 550, 1100, 2200, 3200, 4400, 5800, 7600, 10000] },
};

// ---------- köpen (App Store) ----------
// id i App Store Connect: io.eightbitcat.burrowbright.<nyckel>. forbruk = förbrukningsköp, resten är engångsköp som går att återställa.
// sek = sekundär prisvisning när App Store inte svarat (webben, proven); riktiga priser kommer från StoreKit.
export const KOP = {
  allt: { namn: ['Whole Burrow Bundle', 'Hela grytet'], text: ['Everything in one bundle: Glowy, 1,500 glimmer, an extra upgrade choice, the double shed and the Crystal Drill.', 'Allt i ett paket: Glödis, 1 500 glimmer, ett extra uppgraderingsval, dubbel svampbod och Kristallborren.'], sek: '129 kr', usd: '$12.99', basta: true },
  gravarlada: { namn: ['Digger\'s Crate', 'Grävarlådan'], text: ['The beetle Glowy, 1,500 glimmer and an extra upgrade choice in every dive.', 'Skalbaggen Glödis, 1 500 glimmer och ett extra uppgraderingsval i varje dykning.'], sek: '25 kr', usd: '$1.99' },
  dubbelbod: { namn: ['Double Mushroom Shed', 'Dubbel svampbod'], text: ['The shed grows glimmer twice as fast and holds twice as much. Forever.', 'Svampboden odlar dubbelt så fort och rymmer dubbelt så mycket. För alltid.'], sek: '49 kr', usd: '$4.99' },
  kristallborr: { namn: ['Crystal Drill', 'Kristallborren'], text: ['A new drill tree with five upgrades and its own look. Every hit splinters into shards.', 'Ett nytt borrträd med fem steg och eget utseende. Varje träff splittras i skärvor.'], sek: '79 kr', usd: '$7.99' },
  // förbrukningsköp (G3: prisstegen har ett köp på ≤ $0.99 och ett på ≥ $19.99). Går inte att återställa.
  skattkista: { namn: ['Treasure Chest', 'Skattkistan'], text: ['40,000 glimmer for the kitchen, the shed and the smithy.', '40 000 glimmer till köket, svampboden och smedjan.'], sek: '249 kr', usd: '$19.99', forbruk: true, glimmer: 40000 },
  glimmerpung: { namn: ['Glimmer Pouch', 'Glimmerpung'], text: ['2,000 glimmer for the kitchen or the smithy.', '2 000 glimmer till köket eller smedjan.'], sek: '12 kr', usd: '$0.99', forbruk: true, glimmer: 2000 },
};
export const KOPORDNING = ['gravarlada', 'allt', 'dubbelbod', 'kristallborr', 'skattkista', 'glimmerpung'];

// ---------- dagens gåva: sju kort ----------
export const GAVOR = [
  { glimmer: 100 }, { glimmer: 150 }, { glimmer: 200 }, { glimmer: 250 },
  { glimmer: 300, lada: true }, { glimmer: 350 }, { glimmer: 800, stor: true },
];

// ---------- sidogångarna (utbyggnaden 23 dec): korta dykningar med egna regler, öppnas från byn ----------
// las = grävda dagar, las2 = steg II (kräver också att steg I är klarat). mal = hur många som ska samlas/stängas/klaras per steg.
// mork: lampan falnar tills nästa lyssten · strom: vattnet knuffar allt · uppdrag: stenar | kranar | kistor | vagor
export const GANGAR = {
  mork: { namn: ['The Dark Tunnel', 'Mörka gången'], text: ['Your lamp is dying. Glow stones light it again.', 'Lampan falnar. Lysstenar tänder den igen.'], kort: ['Glow stones', 'Lysstenar'], las: 'svit4', las2: 'svit16', mork: true, uppdrag: 'stenar', mal: [10, 14], miljo: 'rot' },
  vatten: { namn: ['The Flooded Tunnel', 'Översvämmade gången'], text: ['The current pushes everyone. Shut the taps.', 'Strömmen knuffar alla. Stäng kranarna.'], kort: ['Taps', 'Kranar'], las: 'svit7', las2: 'svit19', strom: true, uppdrag: 'kranar', mal: [4, 6], miljo: 'kri' },
  kist: { namn: ['The Chest Hunt', 'Kistjakten'], text: ['Find the chests before the time is up.', 'Hitta kistorna innan tiden är slut.'], kort: ['Chests', 'Kistor'], las: 'svit10', las2: 'svit20', uppdrag: 'kistor', mal: [4, 6], miljo: 'svp' },
  svarm: { namn: ['The Swarm', 'Svärmen'], text: ['Hold out against wave after wave.', 'Håll ut mot våg efter våg.'], kort: ['Waves', 'Vågor'], las: 'svit13', las2: 'svit22', uppdrag: 'vagor', mal: [6, 8], miljo: 'glo' },
  bland: { namn: ['The Mixed Tunnel', 'Blandgången'], text: ['Two rules at once. A new mix every day.', 'Två regler på en gång. Ny blandning varje dag.'], kort: ['Today', 'I dag'], las: 'svit21', bland: true, mal: [0, 0], miljo: 'kri' },
};
// Blandgångens dagar: [regel, uppdrag]
export const BLANDNING = [['mork', 'vagor'], ['strom', 'kistor'], ['mork', 'kranar'], ['strom', 'vagor'], ['mork', 'kistor'], ['strom', 'stenar']];
// liv/antal/bett = krypen jämfört med lagret de hämtas från, kort = uppgraderingar man börjar med, per steg
export const GANG = {
  liv: [0.42, 0.55], antal: [0.62, 0.72], bett: [0.7, 0.85], kort: 10, bonus: 160,
  falna: 16, svagast: 0.38,                       // mörkret: sekunder från fullt sken till det svagaste
  strom: 21, stromByte: 7, stromVarsel: 1.5,       // vattnet: bildpunkter/s, hur ofta den vänder
  avstand: [130, 185], kranTid: 2.4, kranRadie: 20, kistaAvstand: [190, 270], kistTid: [85, 110], kistRing: 9,
  maxTid: [300, 360],                             // ingen gång varar längre än så (Kistjakten har sin egen klocka)
  vagPaus: 1.6, vagTid: 15, vagAntal: [12, 3],     // svärmen: första vågens kryp och hur många fler per våg
};

// ---------- Fossilhyddan: bitar från vakter och sidogångar, monteras för glimmer, varsin bestående förmåga ----------
export const FOSSIL_LAS = 'svit2';
export const FOSSIL = {
  ammonit: { namn: ['Ammonite', 'Ammonit'], text: ['+5% health.', '+5 % hälsa.'], bitar: 2, kost: 100 },
  trilobit: { namn: ['Trilobite', 'Trilobit'], text: ['Take 4% less damage.', 'Tål 4 % mer.'], bitar: 3, kost: 200 },
  fjader: { namn: ['Ancient Feather', 'Urfågelns fjäder'], text: ['+3% speed.', '+3 % fart.'], bitar: 3, kost: 350 },
  mygga: { namn: ['Amber Fly', 'Bärnstensflugan'], text: ['+5% glimmer.', '+5 % glimmer.'], bitar: 4, kost: 550 },
  tand: { namn: ['Shark Tooth', 'Hajtanden'], text: ['+4% damage.', '+4 % skada.'], bitar: 4, kost: 800 },
  ormbunke: { namn: ['Stone Fern', 'Stenbunken'], text: ['Heal 10% when a guardian falls.', 'Läk 10 % när en vakt faller.'], bitar: 4, kost: 1100 },
  agg: { namn: ['Dino Egg', 'Dinoägget'], text: ['Beetles grow 50% faster.', 'Skalbaggar växer 50 % fortare.'], bitar: 4, kost: 1500 },
  fisk: { namn: ['Stone Fish', 'Stenfisken'], text: ['Weapons are 3% faster.', 'Vapnen är 3 % snabbare.'], bitar: 5, kost: 2000 },
  bete: { namn: ['Mammoth Tusk', 'Mammutbeten'], text: ['+8% damage to guardians.', '+8 % skada på vakter.'], bitar: 5, kost: 2600 },
  drake: { namn: ['Little Dragon', 'Lilla draken'], text: ['Start every dive with a card.', 'Börja varje dykning med ett kort.'], bitar: 6, kost: 3300 },
};
// hur många bitar som hunnit bli tillgängliga efter n grävda dagar: en på dag 2 och 3, sedan två om dagen (gångarna öppnar dag 4)
export const fossilTak = (n) => Math.max(0, n - 1) + Math.max(0, n - 3);

// ---------- Molly (ryggsäcken efter varje vakt) och matsäcken före dykningen ----------
export const MOLLY_LAS = 'svit2', MATSACK_LAS = 'svit5';
export const MOLLY = {
  soppa: { namn: ['Hot soup', 'Varm soppa'], text: ['Heals 40%', 'Läker 40 %'], lak: 0.4, kost: (l) => 40 + l * 22 },
  kort: { namn: ['A card', 'Ett kort'], text: ['One more pick', 'Ett val till'], kost: (l) => 70 + l * 36 },
};
export const MATSACK = {
  macka: { namn: ['Pepper Roll', 'Pepparmacka'], text: ['+15% damage', '+15 % skada'], skada: 1.15 },
  paj: { namn: ['Berry Pie', 'Bärpaj'], text: ['+25% health', '+25 % hälsa'], liv: 1.25 },
  te: { namn: ['Clover Tea', 'Klöverte'], text: ['+20% glimmer', '+20 % glimmer'], tur: 1.2 },
};
export const matsackKost = (start) => 60 + start * 30;

// ---------- det som öppnas av grävda dagar och visas en gång i byn (efter en dykning) ----------
export const DUK_LAS = 'svit23', STATY_LAS = 'svit24';
export const DAGNYTT = [
  { n: 2, sort: 'fossil', k: 'hydda' }, { n: 3, sort: 'bagge', k: 'skrapa', gammal: true }, { n: 4, sort: 'gang', k: 'mork' }, { n: 5, sort: 'mat', k: 'matsack' },
  { n: 6, sort: 'vapen', k: 'rop' }, { n: 7, sort: 'gang', k: 'vatten' }, { n: 7, sort: 'bagge', k: 'pansar', gammal: true }, { n: 8, sort: 'bagge', k: 'prick' },
  { n: 9, sort: 'egen', k: 'langa' }, { n: 10, sort: 'gang', k: 'kist' }, { n: 11, sort: 'vapen', k: 'bomb' }, { n: 12, sort: 'lampa', k: 'mane' },
  { n: 13, sort: 'gang', k: 'svarm' }, { n: 14, sort: 'bagge', k: 'stjarnis', gammal: true }, { n: 15, sort: 'egen', k: 'blick' }, { n: 16, sort: 'gang2', k: 'mork' },
  { n: 17, sort: 'bagge', k: 'tordis' }, { n: 18, sort: 'borr', k: 'ben' }, { n: 19, sort: 'gang2', k: 'vatten' }, { n: 20, sort: 'gang2', k: 'kist' },
  { n: 21, sort: 'gang', k: 'bland' }, { n: 22, sort: 'gang2', k: 'svarm' }, { n: 23, sort: 'duk', k: 'duk' }, { n: 24, sort: 'staty', k: 'staty' },
];

// ---------- dykningens tider (sekunder) ----------
export const TID = { lager: 180, forsta: 95, dagens: 90 };
// XP som behövs till nästa nivå
// de tre första nivåerna går fort (m3): nivå 2 efter ungefär 9 s, nivå 3 efter 20 s, nivå 4 efter 35 s
export const xpTill = (niva) => (niva <= 3 ? [0, 2, 5, 9][niva] : Math.round(5 + niva * 5 + niva * niva * 0.5));
// glimmer man tar hem: varje lager ger 22 % mer än lager 1. Krypen är 2–3 gånger fler längre ner och släpper fler korn, så kornets
// värde delas med det (balansrundan 23 dec: förut gav en enda djup dykning mer än hela byn kostade). Första dykningen är som förut
// och de tre nästa trappas ner, så att början inte blir långsammare.
export const GLIMMER = 0.18, GLIMMER_START = [1, 0.6, 0.4, 0.28];
export const lagerLon = (lager) => 1 + (lager - 1) * 0.22;
export const glimmerFaktor = (lager, miljo = lagerInfo(lager).m, korn = GLIMMER) => korn * lagerLon(lager) / ((lagerInfo(lager).n / LAGER[1].n) * MILJO[miljo].korn);
// gratiskorten när man börjar djupare: ungefär så många som den som grävt hela vägen har hunnit få, utan kistorna
export const gratisKort = (lager) => (lager > 1 ? Math.min(40, Math.round(12 + lager * 3.5)) : 0);
