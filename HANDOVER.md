# Burrowbright: Dig Roguelite – överlämning (2026-12-22, omritningen klar)

## Omritningen 22 dec (nyast, gäller före det som står längre ner)
- All grafik är omritad av Opus 5.6. Ute som **självuppdatering 1.2.0** (4b2a376, tagg v1.2.0). Zip-filen på Pages har rätt sha256.
- Tornsidan med före och efter: https://kingensdator.taildec823.ts.net/rapport/burrowbright-dig-roguelite-omritning/ (görs om med `python tools/tornsida.py <version>`).
- Händelsen 6849710475 är PUBLISHED. App Store-versionen är 1.0 READY_FOR_SALE, ingen version granskas.
- **Väntar tills PPO-testet är klart:** ny appikon (`ikonBild` i js/ritning.js) och nya App Store-bilder, i nästa appversion.
- **Prov:** `prov.mjs <språk> --del=ny|rutor|dyk` (kör delarna samtidigt), `prov-nytt.mjs`, `www-prov.mjs` (paketet), `fps.mjs`, `omritning.mjs`, `ark.mjs`.
- **Trasiga sedan tidigare:** `status0prov.mjs`, `utan-nat.mjs` och `kop-prov.mjs` är skrivna för ett annat spel. Köp och nätlöst läge är därför inte provade automatiskt här.
- `slapp.mjs` pushar nu själv med rätt konto (tools/push.sh).

## Läget nu
- **App Store:** 1.0 är READY_FOR_SALE sedan 19 dec. Ingen ny version är inskickad.
- **Föregående självuppdatering:** 1.1.1, ute sedan 20 dec (commit 1f5a806, tagg v1.1.1).   1.1.1 = 1.1.0 plus djuplänkarna burrowbright://topp (veckans topplista) och ://dagens (dagens dykning).
- **TestFlight:** 1.1 bygge 3 är IN_BETA_TESTING och Carl står som INSTALLED.
- **PPO-testet «Rubriker» (p6):** APPROVED och körs sedan 19 dec 16:39 PT. 50 % av trafiken, en-US och sv, rubrikbilderna mot originalen.
  Test-id 8e507059-0cc5-4103-b0bf-5b42f6864c18.
- **In-App Event (p7):** event 6849710475 «The Core Heart Awakens» / «Kärnhjärtat vaknar», WAITING_FOR_REVIEW.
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
- **Apple:** granskningen av händelsen 6849710475. Tornet väcker mig när läget ändras.
- **PPO-testet:** behöver tid för att samla data. Inget att göra förrän Apple visar ett resultat.

## Nästa steg när jag väcks
1. Kör `node app/tools/asc-event.mjs lage`.
   - **APPROVED/ACCEPTED:** inget mer att göra. Händelsen publiceras själv 22 dec.
   - **REJECTED:** läs Apples svar och rätta texten (konstanten `E` i asc-event.mjs) eller bilderna (`node tools/eventbilder.mjs alla`).
     Kör sedan `skapa`, sedan `bilder` och sist `skicka`. Kontrollera först att utkastet inte innehåller en appversion.
2. **PPO-testet:** när det har ett tydligt resultat (`node app/tools/asc-ppo.mjs lista`, eller i App Store Connect) och rubrikbilderna vinner, gör dem till standard för alla språk med `tools/storerubrik.mjs`.
3. **Skicka ingen ny appversion till App Review medan PPO-testet pågår**, eftersom den avbryter testet. Kodändringar går som självuppdatering med `node tools/slapp.mjs <ver> "<titel>"`.
4. **Pusha med `bash tools/push.sh origin main`.** slapp.mjs gör det själv sedan 22 dec.

## Öppna frågor
- **Svårigheten i 1.1:** Carl provar i TestFlight. Justera efter hans svar i `js/data.js` (LAGER h/n/vh) och `js/dyk.js`, och följ statistiken (vakt_N, foll_l<lager>_t<min>).
- **Butiksbilderna:** de flesta språk togs med den gamla balansen. Gör om dem om krypen ska synas tätare.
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
