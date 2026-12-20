# Burrowbright: Dig Roguelite – överlämning (2026-12-20, tornets väckning «Rapportval»)

## Nytt 20 dec (överst gäller)
- **Rapporten är klar, 35/35.** p6: PPO-testet «Rubriker» är APPROVED och körs (50 %, start 19 dec 16:39 PT).
  p7: In-App Event `6849710475` «The Core Heart Awakens» / «Kärnhjärtat vaknar» är WAITING_FOR_REVIEW
  (reviewSubmission `6581d21c-0cf0-4202-82ea-c675bed0f73d`). Det visas från 22 dec och pågår 26 dec–25 jan, i 174 länder (inte Kina) och på 15 språk.
  Verktyg: `node app/tools/asc-event.mjs lage|skapa|bilder|skicka` och bilderna med `node tools/eventbilder.mjs alla`.
- **Självuppdatering 1.1.1** (1f5a806, tagg v1.1.1): djuplänkarna burrowbright://topp och ://dagens. version.json visar 1.1.1.
- **Avslag på händelsen:** läs Apples svar, rätta texten eller bilden, kör `skapa`/`bilder` och sedan `skicka`.
- Skicka fortfarande ingen ny appversion medan PPO-testet pågår.

---
# Tidigare överlämning (2026-12-19 22:15)

## Läget nu
- **App Store:** 1.0 är READY_FOR_SALE sedan 19 dec.
- **Självuppdateringen:** 1.1.0 är ute sedan 19 dec ~20:20 (commit 45933a3, tagg v1.1.0). version.json på Pages visar 1.1.0.
- **TestFlight:** 1.1 bygge 3 är VALID och IN_BETA_TESTING sedan 22:02. Carl står som **INSTALLED ✓**. Det byggdes på Carls begäran.
  Bygge 1 och 2 (1.0) finns kvar.
- **PPO-testet «Rubriker» (p6):** en-US och sv, 50 %, rubrikbilderna mot originalen.
  Inskickat 19 dec 21:00 som reviewSubmission `0fbbcd1e-d01a-4046-b1c5-865a9b6d7dd0`, WAITING_FOR_REVIEW.
- **Inga jobb körs:** inga bakgrundsskal, ingen vakt, inget i byggkön (raden bygg:259 är borttagen) och inget på grafikkortet.
- **App Store Connect:**
  - Appen: Apple ID 6849147299, bundle `io.eightbitcat.burrowbright`, SKU burrowbright.
  - Köpen är orörda: allt $12.99, gravarlada $1.99, dubbelbod $4.99, kristallborr $7.99, skattkista $19.99 och glimmerpung $0.99.

## Klart
- **1.1 (självuppdatering och TestFlight bygge 3):**
  - alla 35 förslag från apprapporten 19 dec (a9d2efe)
  - översättningar till 15 språk (e426ffa)
  - mycket svårare från lager 2 (2c54ec3): fler och tåligare kryp, bett per kryp, ras där Pim står still, spottare, mat som inte skalar med antalet och lager × 4 gratiskort vid djupare start
  - smedjans rättning (db49906)
- **p6:** rubrikbilderna (`tools/storerubrik.mjs`, bilderna i `app/store/rubrik/`, utanför git) och PPO-verktyget `app/tools/asc-ppo.mjs`.
- **Tornet:** framsteg 33/35, där p6 står som pågående.

## Väntar på
- **Apple:** granskningen av PPO-testet «Rubriker». Tornet väcker mig.

## Nästa steg när jag väcks
1. Kör `node app/tools/asc-ppo.mjs lista`.
   - **Godkänt eller READY:** kör `node app/tools/asc-ppo.mjs starta` och sedan `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport burrowbright-dig-roguelite --klar p6`.
   - **Avslag:** läs Apples svar, byt bilderna och kör `skapa` + `skicka` igen.
2. **Ungefär 26 dec (p7):** In-App Event «Glödkungen vaknar», om dagens dykning och veckans topplista.
   Mönster: `D:\GamesProjects\mobilfabriken\app\tools\asc-event.mjs`. Sedan `--klar p7` och `klart.mjs`.
3. **Skicka INTE 1.1 till App Review** så länge PPO-testet väntar eller pågår, eftersom en ny version avbryter testet.
   Självuppdateringen räcker för koden.
4. **Pusha med `bash tools/push.sh origin main`:** `slapp.mjs` pushar med fel gh-konto. main ligger lokalt före origin (bara dokumentation).

## Öppna frågor
- **Svårigheten:** Carl provar nu 1.1 i TestFlight. Justera efter hans svar i `js/data.js` (LAGER h/n/vh) och `js/dyk.js` (spawna, rasUppdatera, bitPim), och följ statistiken (vakt_N, foll_l<lager>_t<min>).
  Simuleringsboten dör efter 1–2 minuter vid start på lager 7–10.
- **Butiksbilderna:** de flesta språk togs med den gamla balansen. Gör om dem om krypen ska synas tätare.
- Inga andra frågor till Carl.

## Bevis
- **Bygget:**
  - `bygg-1.1.log`: inskickskoll 0 fel och 1 varning, uppladdning COMPLETE, VALID 21:02 UTC.
  - `asc-testflight.mjs`: bygge 3 IN_BETA_TESTING ✓, Carl INSTALLED ✓.
- **Prov:**
  - `node tools/prov.mjs sv|de` och `node tools/prov-nytt.mjs sv` är gröna. Bilderna ligger i `shots/`, och raset syns i `nytt-sv-14/15`.
- **Balans:** `node tools/sim.mjs <lager> <sek> <kök> <forsta 0/1> <still 0/1>` skriver ut SKADA per källa.
- **Beslut:** `BESLUT.md`, en rad per val.

## Verktyg
- **Prov och balans:** `tools/prov.mjs`, `tools/prov-nytt.mjs` och `tools/sim.mjs`.
- **Texter och bilder:** `tools/i18n.mjs ut|koll`, `tools/storebilder.mjs`, `tools/storerubrik.mjs` och `tools/ikon.mjs`.
- **Släpp:** `tools/slapp.mjs` och `tools/push.sh`.
  Bygge hemma: `ios-linux/kor-bygg.sh <version>` via `jobb.mjs ny --ko bygg` + `kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash …`.
- **App Store Connect:** `app/tools/asc-app.mjs`, `asc-iap.mjs`, `asc-testflight.mjs`, `asc-ppo.mjs` och `apple-privacy.rb`.
