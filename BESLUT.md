# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

## 18 dec
- 2026-12-18 Namnet «Burrowbright: Dig Roguelite» var ledigt och är reserverat: Apple ID 6849147299, bundle-id io.eightbitcat.burrowbright, App ID 2767S8255F. App Privacy och DSA (traderAppOverride = false) satta av ny-app.mjs. Codemagic-delen kördes inte (vi bygger hemma). App ID:ts namn tvättas från kolon (Apple nekar det), appens namn är oförändrat.
- 2026-12-18 Motorn: konceptet nämner Last Fire (eldvakt) och Pixel Pizza. APPLE-FEL.md 4.3(a) (Burger Tycoon 18 dec) säger att ett nytt spel aldrig gaffels från ett annat. Därför skrivs stridsloopen, byn och skärmarna nya för Burrowbright. Bara idéerna (vågor, ljusradie, val av uppgradering) tas från Last Fire. De gemensamma hjälpfilerna (köp, notiser, uppdatering, betygsfråga, vänner, statistik, Fler spel) följer mönstret från Bramblegate Guild, och likhetskoll.py ska ge under 30 % mot våra andra spel före inskick.
- 2026-12-18 Grafiken ritas i kod i Drömgården-stilen (pixelstil.md): kit.js kopierad, en bildpunkt = en spelpixel i heltalsskala överallt, sel-out-kontur, varma ramper. Konceptets palett (#1b1420, #5a3d2b, #f2d58a, #4fc3e8, #e8563f) läggs som accenter nära Drömgårdens ramper. Ljuskäglan från pannlampan är det som skiljer spelet från de kalla pixelspelen.
- 2026-12-18 Ljudet: AI-musik (ACE-Step, 5 låtar) och AI-ljud (Stable Audio, 25 ljud) i grafikkortskön, gpu:73 / job-000245 (ai-ljud/bw_kedja.sh, kopia av Bramblegates kedja med egna promptar). Pims röst blir korta pip från Stable Audio i stället för Orpheus-tal, eftersom spelet inte har någon talad dialog. Spelet har syntljud som reserv tills filerna finns.
- 2026-12-18 AI-ljudet klart (gpu job-000245, 38 min): 5 slingor (byn, rötterna, kristallen, kärnan, vakten, 53–73 s) och 25 effekter i audio/. Kontrollen varnade bara för spark.m4a (30 ms), som får vara kvar eftersom gnistan är ett snabbt knaster. Lampans ljud är tyst i filen (topp −6,9 dB), så volymen i spelet höjdes.
- 2026-12-18 Balans (tools/sim.mjs, en bot som spelar i snabbspolning): krypen föds strax utanför ljuscirkeln (förut 175–205 bildpunkter bort, 13 s innan de kom fram). Vakterna har ungefär 35 % mindre liv, och lagrens svårighet stiger flackare (h 1,0 → 6,5). Den som börjar djupare får lager × 1,5 gratisval. Första dykningen: vakt 1 faller vid 105 s, Pim har 26 % hälsa kvar.
- 2026-12-18 G2/G3: Grävarlådan är startpaketet (25 kr / $1.99 i stället för konceptets 29 kr, eftersom G2 vill ha $0.99–1.99). Den erbjuds efter tredje hemkomsten (A/B-variant b: andra) i 72 h. Prisstegen fick två förbrukningsköp: Glimmerpung 12 kr / $0.99 (2 000 glimmer) och Skattkistan 249 kr / $19.99 (40 000 glimmer). Allt står kvar som jämförelse med 129 kr.
- 2026-12-18 G4: A/B-variant per installation (S.ab, ab_a/ab_b till statistiken), som styr när startpaketet erbjuds. Allt annat styrs med självuppdateringen. G6: servern tar emot App Store Server Notifications V2 på /asn och loggar köp och återbetalningar (samma sätt som Combhollow).
- 2026-12-18 Regel 15: kom tillbaka-pushen gick på cron, och kontot har inga lediga cron-triggers (crons = []), så den hade aldrig skickats. Den går nu på Durable Object-larmet var 20:e minut, i tre steg (3, 7 och 14 dagar). Spelet ger en välkommen-tillbaka-gåva (400/800/1 500 glimmer).
- 2026-12-18 Språken: 13 språk översatta av sex parallella agenter ur tools/i18n/kalla.json (i18n.mjs koll ✓ alla 15). Nyckelorden på en och sv kortades till 100 tecken (togs bort: «deep», «djup»).
- 2026-12-18 Dagens dykning visar miljöerna med små ikoner (rot, kristall, svamp, ventil) i stället för namn, eftersom namnen klipptes på tyska och finska.
- 2026-12-18 Appikonen ritas om på 32×32 bildpunkter (×32 = 1024) så att Pim och kristallen har samma bildpunktsstorlek (förut 2× Pim i 64×64). Lampskenet är ljust och varmt så att den bruna mullvaden syns.
- 2026-12-18 Kompisar fick knappen «Nollställ min kompiskod» (två tryck), så att integritetspolicyns raderingsväg finns i appen.
- 2026-12-18 App Store: kategori Games → Action, Role Playing. Åldersgräns: tecknat våld milt (INFREQUENT_OR_MILD) → 9+, allt annat NONE. App Privacy: User ID + Gameplay Content (funktion) och Purchase History (analys, via ASN), inget kopplat till dig, ingen spårning, plus statistiken (privacy-statistik.rb).
- 2026-12-18 Repot 8bitcat/burrowbright-dig-roguelite är publikt (som våra andra spel) för GitHub Pages: privacy.html, support.html och version.json. Skärmbilderna till App Store ligger inte i repot.
- 2026-12-18 Likhetskoll: högst 10 % mot våra andra spel (pixel-heroes-forslag) utan hjälpfilerna, gränsen är 30 %.
- 2026-12-18 Guiden kortades från 11 till 6 steg (grundregel 1c: 3–6 steg): GRÄV!, GRÄV! i förberedelsen, dra (glimmertexten ihop), välj kort, Mormors kök och svampboden (skördatexten ihop). Vaktens, hemvägens, köpets och skördens egna steg togs bort; knapparna har tydliga namn. Bygge 2 görs för att få med det.
- 2026-12-18 Smedjans Bygg ut-knapp täckte en del av stängkrysset. Rättat i koden (raden flyttad 12 bildpunkter ner) och går ut som självuppdatering 1.0.1 när 1.0 är godkänd, så att inskicket inte väntar på ett nytt bygge och nya skärmbilder.
- 2026-12-18 Inskickad: 1.0 bygge 2, reviewSubmission a59e07a1-d9e9-4d49-abd2-493ff50ec55d (WAITING_FOR_REVIEW), AFTER_APPROVAL, med alla 6 köp i samma inskick. Skärmbilder på 15 språk (iPhone 6,9", 6,5" och iPad 13"). Carl står som INVITED i TestFlight (inbjudan skickad igen).

## 19 dec
- 2026-12-19 Apprapporten (rules/rapport.md) klar i tornet: https://kingensdator.taildec823.ts.net/rapport/burrowbright-dig-roguelite/ — 5 flikar och 35 förslag (UX u1–u9, spelmoment m1–m8, animationer a1–a7, utbyggnad s1–s6, försäljning p2, p3, p5–p7). Störst: stängkrysset i Inställningar, Språk och Fler spel delar yta med knappen under (lågt tryck slår av ljudet), första nivån kommer först efter 25 s, och efter magneten och vakten kommer 6 kortval i rad. Ingen kod ändrad. Mätskripten ligger i kontrolltorn/app/rapporter/_verktyg/burrowbright/. Förslagen byggs i nästa version (1.0 ligger hos Apple).
- 2026-12-19 Alla 35 förslag från rapporten är byggda för 1.1 (a9d2efe). Inga ny kostnad, inga prisändringar, inget namnbyte (Burrowbright står inte i NAMNVAL.md). Rekommenderade val: Glimmerpungen visas högst en gång om dagen och bara när det saknas högst 2 000 glimmer; provborren ges en gång (efter lager 4-vakten) och erbjudandet visas efter provdykningen; Mormors uppdrag ger 150 glimmer styck och alla tre +1 kort; Djupet efter lager 12 ger ×1,5 glimmer hem och krypen +12 % per lager; reliker var tionde elitkista.
- 2026-12-19 Översättningarna för 1.1 (128 + 3 texter) på alla 13 språk (e426ffa). i18n.mjs läser nu också texter med dubbla citattecken, som missades förut («Granny's tasks today»). Etiketterna Gåva/Meny skjuts isär när orden är långa (Geschenk).
- 2026-12-19 1.1 släpps som självuppdatering först när 1.0 är READY_FOR_SALE, så att granskarna ser exakt det inskickade bygget. 1.0.1-fixen följer med i 1.1.
- 2026-12-19 p6: nya App Store-bilder med rubrik i spelets pixeltypsnitt (tools/storerubrik.mjs), ljusaste striden först, ingen kortruta. Läggs upp som PPO-test efter släppet, inte som ny standard direkt.
- 2026-12-19 Carl: «alldeles för lätt … nivå 2 måste bli mycket svårare … när man uppgraderat klarar man sig genom att bara stå still i mitten» och «svårare och komma fler monster». Ändrat för 1.1:
  krypen har 2,5–2,7 gånger mer liv och kommer dubbelt så tätt från lager 2 (lager 1 nästan som förut), svärmar med öppning, tre elitkryp per lager, upp till 240 kryp.
  Varje kryp biter för sig (0,7 s), förut bet alla tillsammans högst en gång per 0,6 s. Ras från lager 2 (sten med 0,9 s varning; står Pim still: 2–3 stenar ungefär varje sekund).
  Spottare (miljöns tredje kryp, från lager 3 även en del av det andra). Mellanmålen kommer lika ofta som förut fast krypen är fler. Den som börjar djupare får lager × 4 gratiskort (förut × 1,5).
  Simulering (tools/sim.mjs, ny `still`-flagga): boten som står still dör på lager 1 efter 30 s; boten som rör sig med kök 3–5 går ner till 55–65 % hälsa på lager 2 och faller ibland mot vakt 2.

- 2026-12-19: 1.0 READY_FOR_SALE → 1.1.0 som självuppdatering direkt (enligt överlämningen). p6 som PPO «Rubriker» i en-US+sv, 50 %, alla tre bildstorlekar (rekommenderat val).
- 2026-12-19 Carl: «bygg ett testflight». 1.1 bygge 3 byggt hemma (bygg:259), VALID 22:02 och IN_BETA_TESTING; Carl INSTALLED. Inte inskickat till App Review: PPO-testet «Rubriker» väntar, och en ny version skulle avbryta det.

## 20 dec
- 2026-12-20 p6 klar: PPO-testet «Rubriker» godkändes och körde redan (start 19 dec 16:39 PT, 50 %, en-US och sv). `starta` svarade «already running».
- 2026-12-20 p7: händelsen heter «The Core Heart Awakens» / «Kärnhjärtat vaknar» och inte «Glödkungen vaknar», eftersom ingen vakt heter Glödkungen i spelet och händelsen bara får beskriva sådant som finns. Kärnhjärtat är vakten på lager 12. Badge COMPETITION: dagens dykning och veckans topplista. Visas från 22 dec, pågår 26 dec–25 jan (30 dagar), 174 länder utan Kina, 15 språk med spelets egna ord.
- 2026-12-20 p7: länken burrowbright://topp öppnar veckans topplista (://dagens öppnar dagens dykning). Den gick ut som självuppdatering 1.1.1, eftersom URL-schemat och SceneDelegate redan finns i 1.0-bygget. Inget nytt bygge och ingen ny version, så PPO-testet påverkas inte.
- 2026-12-20 p7: bilderna kommer ur riktigt spel (tools/eventbilder.mjs): kortet visar Pim mot vakten i den glödande kärnan, sidan visar veckans topplista med påhittade smeknamn. Inskickad som reviewSubmission 6581d21c-0cf0-4202-82ea-c675bed0f73d, ett tomt utkast utan appversion.

## 22 dec
- 2026-12-22 All grafik omritad av Opus 5.6 enligt OMRITNING.md, släppt som självuppdatering 1.2.0 (4b2a376). Före och efter: https://kingensdator.taildec823.ts.net/rapport/burrowbright-dig-roguelite-omritning/
- 2026-12-22 Appikonen och App Store-bilderna byts inte nu: det kräver en ny appversion, och den skulle avbryta PPO-testet «Rubriker». Nya ikonen finns ritad i koden (`ikonBild` i js/ritning.js).
- 2026-12-22 Ingen balans, inga priser och inga texter i spelet är ändrade.

## 23 dec
- 2026-12-23 Rättelse av beslutet 22 dec: ikonen och butiksbilderna behövde inte vänta på PPO-testet. En ny version avbryter inte testet (kollat hos Apple i Imperium och Computer Store Tycoon). 1.2 skickades därför in direkt.
- 2026-12-23 1.2 bygge 4 inskickat: 97a156e3-d97c-49ed-b1ea-87e24807e0b6, AFTER_APPROVAL, Kina avstängt, inga priser ändrade.
- 2026-12-23 Texterna sa «fyra vakter» och nämnde Glödkungen, som inte finns i spelet. Nu: tolv vakter och Kärnhjärtat, på 15 språk.
- 2026-12-23 «gratis» och «grátis» togs bort ur de italienska och portugisiska nyckelorden (APPLE-FEL 2.3.7) och ersattes av «mostri» och «mina».
- 2026-12-23 Butiksbild 1 och 2: krypen står i en ring runt Pim i stället för ovanpå. Scenen är riktigt spel men uppställd av tools/storebilder.mjs.
- 2026-12-23 Originalbilderna är utan rubrik, som förut, så att PPO-testet fortfarande jämför med och utan rubrik.
- 2026-12-23 Kontroller före inskick: inskickskoll 0 fel, likhetskoll högst 7 %, WebKit utan fel, NAMNVAL.md nämner inte spelet (namnet behålls).

## 23–25 dec: balansen och utbyggnaden (grenen balans)
- 2026-12-23 Glimret trappas ner och räcker i veckor, köket har tio steg, en missad dag kostar inget, nedräkningen på Grävarlådan är borta. Inga priser eller innehåll på köpen är ändrade.
- 2026-12-24 Utbyggnaden för «något nytt varje dag i 14 dagar» (balansplanen dag 1–24 står i KONCEPT.md): sidogångar, Fossilhyddan, Molly, matsäcken, två vapen, två egenskaper, två skalbaggar, Månlampan, Benborren, guldhalsduken och statyn. «Dag» är en grävd dag, så ingen straffas för en missad dag.
- 2026-12-24 Den som redan har grävt många dagar får allt upp till sin dag direkt, samlat i en ruta («Nytt i grottan»). Inget låses igen. Fossilbitarna räknas från uppdateringen, så att hyddan inte är färdig på en gång.
- 2026-12-24 Sidogångarna gjordes lättare än i första utkastet: krypen biter mindre, strömmen är svagare och en kran stängs på 1,8 s i stället för 2,4. Boten klarade annars Översvämmade gången 1–4 gånger av 8.
- 2026-12-24 «Nästa mål»: resultatrutan säger vad nästa grävda dag öppnar («Nästa dag du gräver: Mörka gången»).
- 2026-12-24 Texterna finns på alla 15 språk. `node tools/bredd.mjs` mäter att de får plats.
- 2026-12-24 origin/main (1.2.1 med köpskyddet) är sammanslagen. kopskydd.js är version 3, och den engelska integritetstexten nämner nu köp och felmeddelanden.
- 2026-12-25 Mätningen: «I BALANS: Burrowbright: Dig Roguelite – 15 av 20 mål klaras (mätt 2026-12-25 00:35 UTC)». De fem övriga är inte aktuella (ingen väntan och ingen särskild köpvaluta).
