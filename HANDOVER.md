# Burrowbright: Dig Roguelite – överlämning (2026-12-18 ca 16:45, session «Burrowbright: Dig Roguelite»)

## Läget nu
- **App Review:** 1.0 **bygge 2** är inskickad. Det är reviewSubmission `a59e07a1-d9e9-4d49-abd2-493ff50ec55d`, WAITING_FOR_REVIEW sedan 18 dec 16:32.
  Den går ut med AFTER_APPROVAL, och alla 6 köp ligger i samma inskick. Inget jobb körs: varken bakgrundsskal, vakter, byggkö eller grafikkort.
- **TestFlight:** bygge 1 och 2 är VALID och IN_BETA_TESTING i den interna gruppen «Intern». Carl stod som **INVITED**, och inbjudan är skickad igen.
  Han behöver öppna mejlet «… has invited you to test» och trycka View in TestFlight.
- **App Store Connect:**
  - Appen: Apple ID 6849147299, bundle `io.eightbitcat.burrowbright`, SKU burrowbright.
  - Kategori Games → Action / Role Playing, åldersgräns 9+ (milt tecknat våld). Gratis i 174 länder, inte Kina.
  - Texter och skärmbilder på 15 språk, för iPhone 6,9" och 6,5" samt iPad 13".
  - App Privacy är publicerad. Serveraviseringarna (ASN V2) går till https://burrowbright.8bitcat.io/asn, och push är påslaget på App ID:t.
- **Köp (6):**
  - Engångsköp: allt $12.99, gravarlada $1.99 (startpaket), dubbelbod $4.99 och kristallborr $7.99.
  - Förbrukningsköp: skattkista $19.99 och glimmerpung $0.99.
- **Server:** Cloudflare Worker `burrowbright` på burrowbright.8bitcat.io. `node server/test.mjs` = GODKÄNT.
- **GitHub:** 8bitcat/burrowbright-dig-roguelite (publikt). Pages visar privacy.html, support.html och version.json (1.0.0), alla svarar 200.
  Pusha med `bash tools/push.sh`.

## Klart
Allt är klart:
- spelet, med guiden i 6 steg
- 15 språk
- AI-musik och AI-ljud
- köpen
- servern med kompisar, topplista, push och kom tillbaka-push efter 3, 7 och 14 dagar
- App Store-sidan och App Privacy
- bygget hemma och TestFlight
- inskicket

Konceptets fas är satt till «inskickad». Tornet har fått klartnotiser, och App Store-läget har fått rapporter vid TestFlight och vid inskicket.

## Väntar på
- **Apple (granskningen):** tornet väcker mig när läget ändras.

## 1.1 (19 dec): alla 35 förslag från apprapporten är byggda, väntar på att 1.0 godkänns
- Kod: a9d2efe (förslagen), e426ffa (översättningar på 13 språk, 420 texter), a12093f (prov). Prov: `node tools/prov.mjs sv|de` och `node tools/prov-nytt.mjs sv` är gröna.
- Allt går som självuppdatering utom p6 (skärmbilder med rubriker, App Store Connect) och p7 (In-App Event «Glödkungen vaknar», App Store Connect veckan efter släppet).
- p6: `node tools/storebilder.mjs alla` (råbilder) och sedan `node tools/storerubrik.mjs alla` → `app/store/rubrik/<språk>/<enhet>-1..5.png` (kortrutan tas bort). Läggs upp som PPO-test (originalet mot rubrikbilderna) när 1.0 är ute.
- Tornet: framsteg 33/35 (u1–u9, m1–m8, a1–a7, s1–s6, p2, p3, p5). p6/p7 markeras när de är gjorda i ASC.

## Nästa steg när jag väcks
1. **Godkänd och READY_FOR_SALE:** släpp självuppdateringen `node tools/slapp.mjs 1.1.0 "Mormors uppdrag och Djupet"`.
   Den innehåller både 1.0.1-fixen (db49906, smedjans Bygg ut över krysset) och alla 1.1-förslagen. Släpp inte förr: då når självuppdateringen granskarna.
   Säg sedan till App Store-läget och kör `klart.mjs --typ slappt`. Lägg sedan upp p6 som PPO-test och p7 som In-App Event.
2. **Avslag:**
   1. Läs Apples svar.
   2. Rätta felet och lägg till en rad i `D:\GamesProjects\APPLE-FEL.md`.
   3. Behövs ett nytt bygge: byggkön (`jobb.mjs ny --ko bygg …`, sedan `kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/burrowbright-dig-roguelite/ios-linux/kor-bygg.sh 1.0`).
   4. Koppla bygget med `node app/tools/asc-app.mjs bygge` och skicka om med `node app/tools/asc-app.mjs skicka`, som skickar om det avslagna inskicket.
   5. Gäller avslaget 4.3: skicka inte om. Carl ska se en plan först.
3. **Carls TestFlight:** kör `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.burrowbright`. Säg «Carl har den» först när han står som ACCEPTED eller INSTALLED.

## Öppna frågor
- Inga frågor till Carl.
- Balansen på lager 7 och djupare: boten i `tools/sim.mjs` dör runt 92 s där. Följ vakt_N och dag 2-andelen i statistiken efter släppet.
- Grundregel 11–14 (bonus) görs efter 1.0.

## Bevis
- **Byggena:**
  - `bygg-1.0.log` innehåller bara den senaste körningen, bygge 2: inskickskoll 0 fel, 1 varning om iPad-bilder (som finns), VALID kl. 15:05 UTC.
  - Bygge 1 blev VALID kl. 14:54 UTC.
- **Beslut:** `BESLUT.md`, en rad per val.
- **Skärmbilder och röktest:**
  - App Store-bilderna i `app/store/skarmbilder/<språk>/` (ignoreras av git) görs om med `node tools/storebilder.mjs alla`.
  - Röktestet: `node tools/prov.mjs <språk>` → `shots/`.
- **Likhetskoll:** `python D:/GamesProjects/mobilfabriken/ios-linux/likhetskoll.py burrowbright-dig-roguelite <andra spel>` gav högst 10 %.
- **Inskicket:** `node app/tools/asc-app.mjs inskick` visar inskicket, och `node app/tools/asc-app.mjs koll` visar hela läget i ASC.

## Verktyg
- **Röktest och balans:**
  - `tools/prov.mjs`: röktest.
  - `tools/sim.mjs`: balansboten.
- **Texter och bilder:**
  - `tools/i18n.mjs ut|koll`: språken.
  - `tools/storebilder.mjs`: App Store-bilderna.
  - `tools/ikon.mjs`: ikon och startbild (spara som RGB).
- **Släpp och fas:**
  - `tools/slapp.mjs`: självuppdatering.
  - `tools/fas.py`: konceptets fas.
  - `tools/server-deploy.sh`: servern.
- **App Store Connect:** `app/tools/asc-app.mjs`, `asc-iap.mjs`, `asc-testflight.mjs` och `apple-privacy.rb`.
