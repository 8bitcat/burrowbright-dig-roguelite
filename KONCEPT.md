# Burrowbright: Dig Roguelite

*Roguelite (survivor-lik)* · koncept k-202612132010-1 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-18 14:13:25

> En liten mullvad med pannlampa gräver allt djupare i rundor på fem minuter. Den slår automatiskt mot de jordvarelser som väller fram, och spelaren väljer en ny uppgradering för varje lager.

Under ängen Burrowbright har mörkret vaknat och kryper uppåt mot mullvadsbyn. Spelaren är Pim, byns minsta grävare, med en spräcklig pannlampa och en borr som går att bygga om. Varje dykning når djupare: rotgångar, kristallgrottor och till sist den glödande kärnan.

## Namn och sökord
Undertitel: **Roguelike Mining Survivor RPG**. Hette tidigare Burrowbright: Mole Delve. «Burrowbright: Dig Roguelite» innehåller sökordet «roguelite»: de tio första träffarna i App Store har 290 k betyg tillsammans, och 1 av dem har över 100 000. Det ger 53 poäng, mot 51 för «Mole Survivors: Burrowbright».

Sökord: survivors, roguelike, roguelite, digging, mining, mole, cave, bullet heaven

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 5, målgrupp 5, sticker ut 2, bygga 5 = **17** – Survivor-spel med hundratals små fiender på skärmen syns tydligast i 16×16-pixlar, och kit.js med sel-out ger snabbt många fiendetyper. Halls of Torment, BALL x PIT, 9 Kings och Project Clean Earth är dock redan pixel, så stilen sticker inte ut i sig.
- low poly: genre 4, målgrupp 3, sticker ut 4, bygga 2 = **13** – Grottor i låg poly där pannlampan är det enda ljuset skulle skilja sig från topplistan, men varje fiende, grotta och byggnad kräver egna Blender-modeller och tar mycket mer tid att bygga.
- vektor/platt: genre 3, målgrupp 3, sticker ut 3, bygga 4 = **13** – Platta former går snabbt att bygga och skalar bra, men stilen ligger nära Brotato och Dicero, och den mörka, mystiska grottkänslan blir lätt för steril.

## Så spelas det
- Välj utrustning i byn: borr, lampa och en husdjursskalbagge.
- Dra med tummen för att gräva. Pim slår automatiskt mot närmaste fiende.
- Plocka glimmerkorn som ger XP. Vid ny nivå väljer man en av tre uppgraderingar.
- Efter tre minuter dyker lagrets vakt upp, till exempel en jättemask eller en kristallspindel.
- Besegra vakten och gå ner ett lager, eller vänd tillbaka med fynden.
- Hemma i byn byggs nya stugor och permanenta uppgraderingar köps för fynden.

## Kärnloop
- Gräv och undvik fiendesvärmen
- Samla glimmer och välj en av tre uppgraderingar
- Besegra lagrets vakt
- Bygg ut byn med fynden och dyk djupare

## Huvudskärmen (skiss)
```
HP ####--   LAGER 4   2:41
+---------------------------+
| # . . s . . # . . * . # . |
| . * .   .  s   . .   s  . |
| # .   s    (M)    . *   # |
| . .  *   . ~~~ .   s  .   |
| # s .  . *   . .  #  . s  |
| . . # . . s . * . . # . . |
+---------------------------+
XP [=========-----]  NIV 6
[BORR3][LAMPA2][SNIGEL1][ + ]
     ( O )  <- dra tummen
```

## Progression
Lagerkartan i byn visar alla tolv lager som ringar nedåt. Avklarade lager lyser, och nästa vakt syns som en siluett. Byn får nya stugor (smedja, svampbod, skalbaggsstall), som var och en låser upp nya uppgraderingar.

## Skäl att komma tillbaka
- Dagens dykning har en fast seed och samma lager för alla, med veckotopplista.
- Svampboden i byn odlar glimmer medan man är borta, med ett synligt tak.
- Nya vakter och skalbaggar låses upp vid 3, 7 och 14 dagar i rad, och streaken förlåter en missad dag.

## Notiser
- Lokal: Svampboden är full, 340 glimmer väntar på dig.
- Lokal: Dagens dykning har öppnat, och lager 5 är kristallgrottan i dag.
- Server: Din kompis Elin nådde precis lager 8. Hinner du förbi?

## Så får vi folk att betala
Spelet är gratis och hela grottan går att klara utan köp. Köpen snabbar på byns uppbyggnad och ger fler startval, och de tas inte bort för att sälja dem.

- Startpaket Grävarlåda (29 kr): Skalbaggen Glödis, 1 500 glimmer och en extra uppgraderingsruta i alla rundor – erbjuds: Efter den tredje dykningen, i 72 timmar, från byns smedja
- Dubbel svampbod (49 kr): Svampboden odlar dubbelt så fort och har dubbla taket, för alltid – erbjuds: När boden är full för första gången
- Kristallborren (79 kr): Ett nytt borrträd med fem uppgraderingar och ett eget utseende – erbjuds: Efter första vakten på lager 4, i smedjan

Första erbjudandet: Efter den tredje avklarade dykningen (session 3–5). Inga annonser, och allt innehåll går att låsa upp gratis. Köpen sparar tid och ger fler val men är aldrig ett krav.

## Stil
Grafikstil: **pixel** – Pixel får 17 poäng mot 13 för både low poly och vektor/platt, eftersom den passar survivor-genren och dess spelare bäst och är snabbast att bygga med kit.js. Den sticker ut sämst, eftersom fyra av de tio i topplistan redan är pixel. Därför ska ljuskäglan från pannlampan i mörka grottor och Drömgårdens varma palett vara det som skiljer spelet från de kalla, mörka pixelspelen i listan. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Pixelgrafik i 16×16 sett snett uppifrån. Pim är en rund brun mullvad med gul pannlampa och röd halsduk. Jordgångar med rötter, glödande svampar och blå kristaller syns. Fienderna är maskar, gråsuggor med lysande ögon och kristallspindlar. Ljuskäglan från lampan är det enda varma ljuset i mörkret.

Palett: #1b1420, #5a3d2b, #f2d58a, #4fc3e8, #e8563f

## Ljud
Dov, rytmisk syntmusik med trummor som stegras mot vakten (ACE-Step). Gräv-krafs, plopp när glimmer plockas och en mjuk klocka vid ny nivå (Stable Audio). Pim piper korta glada ljud (Orpheus).

## Motor
Last Fire (eldvakt): fiendevågor, ljusradie och uppgraderingsval. Byn byggs med tycoon-motorns byggnadslogik från Pixel Pizza.

## Konkurrensen i App Store (App Store-data)
- Raft® Survival - Ocean Nomad (Survival Games Ltd): 325569 betyg, 4.6★, Free
- Survivor!.io (HABBY PTE. LTD.): 245442 betyg, 4.7★, Free
- Last Day on Earth: Survival (AP KEFIR LTD): 103873 betyg, 4.6★, Free
- Dicero! (HABBY PTE. LTD.): 23149 betyg, 4.8★, Free
- Days After: Zombie Survival (My.Games Venture Capital LTD): 17075 betyg, 4.6★, Free

## Risker
- Genren är trång (survivor-liknande spel), så känslan i den första minuten måste vara riktigt bra.
- Det blir många uppgraderingar att balansera, så ekonomin måste fjärrstyras.
- Många fiender samtidigt kan ge låg bildfrekvens i canvas på äldre iPhones.

## Varför
Genren tjänar bra och behåller spelare, Last Fire har redan det mesta av stridslogiken, och den mysiga underjorden med mullvad skiljer spelet från de mörka fantasy-kopiorna.

Konceptsidan med bilder: https://claude.ai/artifact/4nuEEDDLCnJAYtvcHbhDDa
