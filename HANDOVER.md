# Burrowbright: Dig Roguelite – handover (2026-12-18, session «Burrowbright: Dig Roguelite»)

## Läget
- **App Store Connect:** Apple ID 6849147299, bundle `io.eightbitcat.burrowbright`, SKU burrowbright, App ID-prefix 2767S8255F.
  **1.0 bygge 2 är inskickad** (reviewSubmission a59e07a1-d9e9-4d49-abd2-493ff50ec55d, WAITING_FOR_REVIEW 18 dec 16:32, AFTER_APPROVAL)
  med 6 köp. Bygge 1 och 2 är IN_BETA_TESTING i gruppen «Intern». Carl står som INVITED (inbjudan skickad igen).
- **Väntar på 1.0.1 (självuppdatering efter godkännandet):** smedjans Bygg ut-knapp täckte stängkrysset (rättat i master,
  db49906). Släpp med `node tools/slapp.mjs 1.0.1 "Smedjan"` när 1.0 är READY_FOR_SALE.
- **Köp (6, READY_TO_SUBMIT, 15 språk, granskningsbild):** allt $12.99, gravarlada $1.99 (startpaket G2), dubbelbod $4.99,
  kristallborr $7.99 (engångsköp), skattkista $19.99 och glimmerpung $0.99 (förbrukningsköp). Följer med 1.0 i samma
  reviewSubmission (`node app/tools/asc-app.mjs skicka`).
- **Ifyllt:** kategori Games → Action / Role Playing, åldersgräns 9+ (tecknat våld, milt), texter på 15 språk, granskning
  (kontakt från Pixelcity), gratis i alla länder utom Kina, ASN V2 → https://burrowbright.8bitcat.io/asn, push på App ID:t,
  App Privacy (User ID + Gameplay Content för funktion, Purchase History för analys, statistiken; inget kopplat, ingen spårning).
- **Server:** Cloudflare Worker `burrowbright` + Durable Object Hub på burrowbright.8bitcat.io. `node server/test.mjs` = GODKÄNT.
  Kom tillbaka-pushen går på DO-larmet (3/7/14 dagar), inte cron (kontot har inga lediga cron-triggers).
- **GitHub:** 8bitcat/burrowbright-dig-roguelite (publikt), Pages: privacy.html, support.html, version.json (1.0.0, inget paket).
  Pusha med `bash tools/push.sh` (8bitcat-token, byter inte aktivt gh-konto).

## Verktyg
- `node tools/prov.mjs <språk>` – röktest och skärmbilder i shots/ (guide, dykning, vakt, alla rutor).
- `node tools/sim.mjs [lager] [sek] [kok] [forsta]` – balansbot.
- `node tools/i18n.mjs ut|koll` – källtexterna och kontrollen av 15 språk (js/i18n/<kod>.js, tools/i18n/butik-<kod>.json).
- `node tools/storebilder.mjs [språk|alla|iap] [iphone69|iphone65|ipad]` – App Store-bilderna ur riktigt spel (ignoreras av git).
- `node tools/ikon.mjs` – appikon och startbild (ritning.js `ikonBild`, 32×32 ×32). Spara som RGB (utan alfa).
- `app/tools/asc-app.mjs` (koll/info/version/bilder/granskning/pris/bygge/skicka/asn/push), `asc-iap.mjs`, `asc-testflight.mjs`,
  `apple-privacy.rb`. Bygge hemma: byggkön + `ios-linux/kor-bygg.sh <version>` (se _lock/BYGGKO.md).
- `node tools/slapp.mjs <x.y.z> "nytt"` – självuppdatering (OTA) via Pages.
- `python tools/fas.py <fas> "<text>"` – konceptets fas i studio/fabrik/koncept/k-202612132010-1.json.

## Efter 1.0 (bonusreglerna 11–14 och idéer)
- Grundregel 11–14 kommer efter 1.0 (se feedback_ios-appar-grundregler.md).
- Lager 7+ är svåra för boten (dör runt 92 s med kök 4). Följ dag 2-andelen och djupast-händelserna (vakt_N) i statistiken.
