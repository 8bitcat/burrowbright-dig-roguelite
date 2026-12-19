# Burrowbright: Dig Roguelite – överlämning (2026-12-19 kväll, session «Burrowbright: Dig Roguelite»)

## Uppdatering 19 dec 22:05: TestFlight 1.1 bygge 3
- Bygget är VALID och IN_BETA_TESTING, och Carl står som INSTALLED. Det är byggt på Carls begäran.
- **Skicka inte 1.1 till App Review** så länge PPO-testet «Rubriker» väntar eller pågår, eftersom en ny version avbryter testet.

## Uppdatering 19 dec ~20:20: 1.0 ute, 1.1.0 släppt
- **1.0 är READY_FOR_SALE** (släppt 19 dec, AFTER_APPROVAL).
- **1.1.0 släppt som självuppdatering:** commit 45933a3, tagg v1.1.0.
  - version.json på Pages visar 1.1.0. sha256 c64832…f3cf4a stämmer mot paketet.
  - Köpen och priserna är orörda.
  - `slapp.mjs` pushar med fel gh-konto. Pusha efteråt med `bash tools/push.sh origin main` och `… origin v1.1.0`.
- **p6 PPO-testet «Rubriker»:** `node app/tools/asc-ppo.mjs skapa|skicka|lista|starta`.
  - en-US och sv, 50 %, med iPhone 6,9/6,5 och iPad. Respekterar `_lock/asc-paus.json`.
  - Skapat och inskickat 19 dec 21:00 (reviewSubmission 0fbbcd1e-d01a-4046-b1c5-865a9b6d7dd0, WAITING_FOR_REVIEW). Skicka går först när Apple bearbetat bilderna (409 ASSET_IN_POST_PROCESSING annars). När det är godkänt: `starta` + `framsteg.mjs --rapport burrowbright-dig-roguelite --klar p6`.
- **NÄSTA STEG NÄR JAG VÄCKS:** kör först `node app/tools/asc-ppo.mjs lista`.
  - Står «Rubriker» som godkänt eller READY: kör `node app/tools/asc-ppo.mjs starta`, sedan `--klar p6` i tornet.
  - Avslag: läs Apples svar, byt bilderna och kör `skapa` + `skicka`.
- **Kvar:** p7 In-App Event veckan efter (≈ 26 dec).

## Läget nu (före släppet)
- **App Review:** 1.0 **bygge 2** är inskickad som reviewSubmission `a59e07a1-d9e9-4d49-abd2-493ff50ec55d`.
  Den står som WAITING_FOR_REVIEW sedan 18 dec 16:32 och går ut med AFTER_APPROVAL, med alla 6 köp i samma inskick.
- **TestFlight:** bygge 1 och 2 är VALID och IN_BETA_TESTING. **Carl: INSTALLED ✓** (kollat 19 dec kväll).
- **Inga jobb körs:** inga bakgrundsskal, vakter, loopar, inget i byggkön och inget på grafikkortet.
- **1.1 är klar i main men inte släppt.** Den släpps som självuppdatering när 1.0 är READY_FOR_SALE.
  Släpps den före godkännandet når självuppdateringen granskarna.
- **App Store Connect:**
  - Appen: Apple ID 6849147299, bundle `io.eightbitcat.burrowbright`, SKU burrowbright.
  - Kategori Games → Action / Role Playing, 9+. Gratis i 174 länder, inte Kina.
  - Texter och skärmbilder på 15 språk.
  - Köp: allt $12.99, gravarlada $1.99, dubbelbod $4.99, kristallborr $7.99, skattkista $19.99 och glimmerpung $0.99.
- **Server och GitHub:**
  - Servern är Cloudflare Worker `burrowbright` på burrowbright.8bitcat.io.
  - GitHub-repot är 8bitcat/burrowbright-dig-roguelite (publikt, Pages). Pusha med `bash tools/push.sh`.

## Klart i 1.1 (i main, väntar på släpp)
1. **Alla 35 förslag från apprapporten 19 dec** (https://kingensdator.taildec823.ts.net/rapport/burrowbright-dig-roguelite/), commit a9d2efe:
   - UX u1–u9, spelmoment m1–m8, animationer a1–a7, utbyggnad s1–s6, försäljning p2, p3 och p5.
   - Tornets framsteg står på 33/35. p6 är förberedd, p7 görs efter släppet.
2. **Översättningar:** 13 språk plus en, sv (e426ffa). `node tools/i18n.mjs koll` ger ✓ på alla med 421 texter.
3. **Svårigheten (Carl 19 dec: «alldeles för lätt … nivå 2 måste bli mycket svårare … stå still i mitten» och «fler monster»)**, commit 2c54ec3:
   - fler och tåligare kryp från lager 2
   - varje kryp biter för sig
   - ras där Pim står still
   - spottare
   - maten skalar inte med antalet kryp
   - fler gratiskort när man börjar djupare (lager × 4)

   Detaljer och simuleringssiffror står i BESLUT.md.
4. **1.0.1-fixen:** db49906, smedjans Bygg ut över krysset, följer med i 1.1.
5. **p6, rubrikbilder:** `tools/storerubrik.mjs` (e6f8dfe). Bilderna ligger i `app/store/rubrik/<språk>/<enhet>-1..5.png` på 15 språk (ignoreras av git).
   De görs om med `node tools/storebilder.mjs alla` och sedan `node tools/storerubrik.mjs alla`, ett jobb i taget.

## Väntar på
- **Apple, granskningen av 1.0:** tornet väcker mig när läget ändras.

## Nästa steg när jag väcks
1. **1.0 är godkänd och READY_FOR_SALE:**
   1. `node tools/slapp.mjs 1.1.0 "Mormors uppdrag, Djupet och svårare grottor"`.
   2. Kolla att version.json på Pages visar 1.1.0.
   3. `klart.mjs --app 'Burrowbright Dig Roguelite' --typ slappt --text '…'`, och säg till App Store-läget.
   4. Lägg upp p6 som PPO-test i ASC: originalet mot rubrikbilderna. Kör sedan `framsteg.mjs --rapport burrowbright-dig-roguelite --klar p6`.
   5. Veckan efter: lägg upp p7, In-App Event «Glödkungen vaknar» (dagens dykning och veckans topplista), och kör `--klar p7`.
2. **1.0 får avslag:**
   1. Läs Apples svar.
   2. Rätta felet och lägg till en rad i `D:\GamesProjects\APPLE-FEL.md`.
   3. Behövs ett nytt bygge: byggkön (`jobb.mjs ny --ko bygg …`, sedan `kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/burrowbright-dig-roguelite/ios-linux/kor-bygg.sh 1.0`).
      - Obs: main innehåller nu 1.1. Bygg i så fall från taggen/commiten för 1.0 (d350414) plus rättningen, eller skicka 1.1 som version.
   4. Koppla bygget med `node app/tools/asc-app.mjs bygge` och skicka med `node app/tools/asc-app.mjs skicka`.
   5. Gäller avslaget 4.3: skicka inte om. Carl ska se en plan först.
3. **Carl vill prova svårigheten före godkännandet:** bygg 1.1 som ett nytt TestFlight-bygge via byggkön (erbjudet, inte beställt). Kör sedan `asc-testflight.mjs --bundle io.eightbitcat.burrowbright`.

## Öppna frågor
- **Svårigheten:** Carl har inte spelat den nya balansen än.
  - Lager 7–10 är svåra för simuleringsboten: den dör efter 1–2 minuter vid start på lager 7–10, ungefär som med den gamla balansen.
  - Boten väjer inte för spott och hittar inte öppningen i svärmen, så riktiga spelare klarar sig bättre.
  - Justera efter Carls svar och statistiken (vakt_N, foll_l<lager>_t<min>).
- **Butiksbilderna:** de flesta språk togs med den gamla balansen. Gör om dem om krypen ska synas tätare.
- Inga andra frågor till Carl.

## Bevis
- **Prov:**
  - `node tools/prov.mjs sv|de` är grön (bara den avsiktliga 503:an och 404:an för Tinker Lanes ikon). Bilderna ligger i `shots/`.
  - `node tools/prov-nytt.mjs sv` är grön med alla ✓, inklusive raset (`shots/nytt-sv-14-ras-varning.png`, `-15-ras-landat.png`).
- **Balans:** `node tools/sim.mjs <lager> <sek> <kök 0–5> <forsta 0/1> <still 0/1>` skriver ut SKADA per källa (bett, ras, spott, vakt).
- **Beslut:** `BESLUT.md`, en rad per val, med 19 dec för 1.1 och svårigheten.
- **ASC:** `node app/tools/asc-app.mjs inskick` och `koll`.

## Verktyg
- **Prov och balans:** `tools/prov.mjs`, `tools/prov-nytt.mjs` och `tools/sim.mjs`.
- **Texter och bilder:** `tools/i18n.mjs ut|koll` (läser nu även texter med "…"), `tools/storebilder.mjs`, `tools/storerubrik.mjs` och `tools/ikon.mjs`.
- **Släpp:** `tools/slapp.mjs` (självuppdatering), `tools/fas.py` och `tools/server-deploy.sh`.
- **App Store Connect:** `app/tools/asc-app.mjs`, `asc-iap.mjs`, `asc-testflight.mjs` och `apple-privacy.rb`.
