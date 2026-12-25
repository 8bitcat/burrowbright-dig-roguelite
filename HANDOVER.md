# Burrowbright: Dig Roguelite – överlämning (2026-12-25, utbyggnaden klar på grenen balans)

## Grenen balans, 25 dec (nyast, gäller före allt längre ner)
- **25 dec: självuppdatering 1.3.0 är släppt** (1dfc4ef) med utbyggnaden och balansen. Raderna nedan om släppet är gjorda. Följ `gang` i statistiken: översvämmad gång II och svärm II är svåra för tillfälliga spelare.
- **App Store:** 1.2 är ute (READY_FOR_DISTRIBUTION) och självuppdateringen 1.2.1. Inget ligger hos Apple.
- **Grenen balans** (worktree `C:/GamesProjects/_balans/burrowbright`) är klar men **inte pushad och inte släppt**. Den innehåller hela origin/main (1.2.1).
- **Innehåll:** balansen från 23 dec och utbyggnaden dag 2–24. Se BESLUT.md «23–25 dec» och balansplanen i KONCEPT.md.
- **Släpp:** bara js, html och texter är ändrade, så det går som självuppdatering med `tools/slapp.mjs` (förslag 1.3.0). VERSION och version.json är inte ändrade än.
- **Balansen:** `cd C:/GamesProjects/balansagenten && node krav.mjs burrowbright`. Ändras något i js/ måste koden kopieras till `kopior/burrowbright-balans/js` och mätas om.
- **Efter sammanslagningen:** ändra `kalla` i `spel/burrowbright.json` från `_balans/burrowbright/js` till `burrowbright-dig-roguelite/js`.
- **Nya prov:** `prov-utbyggnad.mjs <språk> [bredd höjd]` (byn, rutorna, gångarna, Molly, gammal sparfil), `prov-kop.mjs` (alla sex köp mot en låtsad App Store), `bredd.mjs` (texterna får plats).
- **Att följa efter släppet:** statistiken `gang_vann_*`, `gang_forlor_*` och `gang_foll_*`. Översvämmade gången och nivå II är svårast. Siffrorna står i `GANG` i js/data.js.

## Före 24 dec: version 1.2 hos Apple
- **1.2 bygge 4 är inskickat** 2026-12-23 08:15, reviewSubmission `97a156e3-d97c-49ed-b1ea-87e24807e0b6`, WAITING_FOR_REVIEW, AFTER_APPROVAL.
- **Byggjobbet job-000479 (bygg:389) är klart och omhändertaget.** Väcks du för det finns inget mer att göra. Kollat 23 dec 08:21: 1.2 WAITING_FOR_REVIEW, PPO-testet oförändrat, inget eget jobb i kön.
- **Innehåll:** samma spel som självuppdatering 1.2.0, ny appikon och startbild, 270 nya App Store-bilder och rättade texter på 15 språk.
- **PPO-testet «Rubriker» stoppas inte och avbryts inte av en ny version** (OMRITNING.md punkt 6, rättad 23 dec).
  - Före och efter inskicket: APPROVED, 50 %, start 2026-12-19T16:39:13-08:00.
  - Originalbilderna byts när 1.2 går ut. Siffror före och efter det datumet går inte att jämföra rakt av.
  - Testets variant visar fortfarande den gamla grafiken med rubriker.
- **När 1.2 är ute:** kör `node app/tools/asc-ppo.mjs lista` och skriv datumet för bildbytet och testets läge här.
- **Medan 1.2 granskas:** ingen självuppdatering. Ändringar byggs som 1.2 med nästa byggnummer till TestFlight, och inskicket rörs inte.
- **TestFlight:** 1.2 bygge 4 är IN_BETA_TESTING, Carl INSTALLED.
- **Spelet har inget Game Center**, så det finns inga Game Center-bilder att byta.
- **Verktyg:** `asc-app.mjs bilder --om` byter hela set med få anrop och fortsätter efter ett avbrott. ASC-verktygen (asc-app, asc-xtool) väntar ut `_lock/asc-paus.json`.
- **Gammal grafik finns kvar** i händelsens bilder (6849710475, redan publicerad) och i köpens granskningsbild, som bara Apple ser.

## Omritningen 22 dec
- All grafik är omritad av Opus 5.6. Ute som **självuppdatering 1.2.0** (4b2a376, tagg v1.2.0). Zip-filen på Pages har rätt sha256.
- Tornsidan med före och efter: https://kingensdator.taildec823.ts.net/rapport/burrowbright-dig-roguelite-omritning/ (görs om med `python tools/tornsida.py <version>`).
- Händelsen 6849710475 är PUBLISHED. App Store-versionen är 1.0 READY_FOR_SALE.
- Ny appikon och nya App Store-bilder: med i 1.2 (se ovan).
- **Prov:** `prov.mjs <språk> --del=ny|rutor|dyk` (kör delarna samtidigt), `prov-nytt.mjs`, `www-prov.mjs` (paketet), `fps.mjs`, `omritning.mjs`, `ark.mjs`.
- **Trasiga sedan tidigare:** `status0prov.mjs`, `utan-nat.mjs` och `kop-prov.mjs` är skrivna för ett annat spel. Köp och nätlöst läge är därför inte provade automatiskt här.
- `slapp.mjs` pushar nu själv med rätt konto (tools/push.sh).

## Läget före 1.2 (bakgrund från 20 dec)
- **App Store:** 1.0 är READY_FOR_SALE sedan 19 dec. 1.2 väntar på granskning (se överst).
- **Föregående självuppdatering:** 1.1.1, ute sedan 20 dec (commit 1f5a806, tagg v1.1.1).   1.1.1 = 1.1.0 plus djuplänkarna burrowbright://topp (veckans topplista) och ://dagens (dagens dykning).
- **PPO-testet «Rubriker» (p6):** APPROVED och körs sedan 19 dec 16:39 PT. 50 % av trafiken, en-US och sv, rubrikbilderna mot originalen.
  Test-id 8e507059-0cc5-4103-b0bf-5b42f6864c18.
- **In-App Event (p7):** event 6849710475 «The Core Heart Awakens» / «Kärnhjärtat vaknar», PUBLISHED.
  - reviewSubmission `6581d21c-0cf0-4202-82ea-c675bed0f73d`.
  - Badge COMPETITION, och länken burrowbright://topp.
  - Visas från 2026-12-22 08:00 UTC och pågår 2026-12-26 till 2027-01-25.
  - 174 länder (inte Kina), 15 språk, 30 bilder.
- **Tornet:** rapporten burrowbright-dig-roguelite är 35/35. Klart-notisen är skickad.
- **Inga jobb körs:** inga bakgrundsskal, ingen vakt eller loop, inget i byggkön och inget på grafikkortet.
- **App Store Connect:**
  - Appen: Apple ID 6849147299, bundle `io.eightbitcat.burrowbright`.
  - Köpen är orörda: allt $12.99, gravarlada $1.99, dubbelbod $4.99, kristallborr $7.99, skattkista $19.99 och glimmerpung $0.99.

## Klart
- Alla 35 förslag ur apprapporten 19 dec. De gick ut i 1.1.0, med p6 som PPO-test och p7 som händelse.
- Händelseverktyget `app/tools/asc-event.mjs` och bildverktyget `tools/eventbilder.mjs`.
  Bilderna ligger i `app/store/event/glodkarnan/<språk>/` och ignoreras av git.
- Länkhanteraren i `js/main.js` (efter startNotify). Den gör inget mitt i en dykning eller före första dykningen och loggar `lank_topp` och `lank_dagens` till statistiken.

## Väntar på
- **Apple:** granskningen av 1.2 bygge 4. Tornet väcker mig när läget ändras.
- **PPO-testet:** behöver tid för att samla data.

## Nästa steg när jag väcks
1. **1.2 godkänd och ute:** kör `node app/tools/asc-ppo.mjs lista`. Skriv datumet för bildbytet och testets läge här. Sedan får självuppdateringar gå ut igen.
2. **1.2 avvisad:** läs Apples svar, rätta, lägg in felet i `D:\GamesProjects\APPLE-FEL.md` och skicka in igen.
3. **PPO-testet klart och rubrikbilderna vinner:** kör `tools/storerubrik.mjs` på de nya bilderna och gör dem till standard i nästa version. Rubriken «Tolv lager, fyra vakter» i skriptet är fel på alla 15 språk och ska bli «tolv vakter».
4. **Nya appversioner får skickas in** medan PPO-testet pågår. Små ändringar går som självuppdatering med `node tools/slapp.mjs <ver> "<titel>"` när ingen version granskas.
5. **Pusha** med `bash tools/push.sh origin main`.

## Öppna frågor
- **Svårigheten i 1.1:** Carl provar i TestFlight. Justera efter hans svar i `js/data.js` (LAGER h/n/vh) och `js/dyk.js`, och följ statistiken (vakt_N, foll_l<lager>_t<min>).
- Inga frågor till Carl.

## Bevis
- **Händelsen:** `asc-event.mjs lage` visade WAITING_FOR_REVIEW, 15 språk och 30 bilder, och `skicka` gav inskicks-id:t ovan.
- **PPO:** `asc-ppo.mjs lista` visade APPROVED, 50 % och start 2026-12-19T16:39:13-08:00, och `starta` svarade «already running».
- **1.1.1:** version.json på https://8bitcat.github.io/burrowbright-dig-roguelite/version.json visar 1.1.1.
  `tools/prov.mjs sv` gav samma utdata före och efter ändringen. Felraderna kommer från provets egen 503-attrapp för appar.8bitcat.io.
- **Beslut:** BESLUT.md, avsnittet 20 dec. Commits b714280, 1f5a806 och 4e2cd14.

## Verktyg
- **Prov och balans:** `tools/prov.mjs`, `tools/prov-nytt.mjs` och `tools/sim.mjs`.
- **Bilder:** `tools/storebilder.mjs`, `tools/storerubrik.mjs`, `tools/eventbilder.mjs` och `tools/ikon.mjs`.
- **Släpp:** `tools/slapp.mjs` och `tools/push.sh`.
  Bygge hemma: `ios-linux/kor-bygg.sh <version>` via jobb.mjs i byggkön.
- **App Store Connect:** `app/tools/asc-app.mjs`, `asc-iap.mjs`, `asc-testflight.mjs`, `asc-ppo.mjs`, `asc-event.mjs` och `apple-privacy.rb`.
