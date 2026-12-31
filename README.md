# BOLTBOUND

To spil med de samme robotter. Åbn index.html i roden: den viser to store billeder, og barnet vælger selv.

| Spil | Adresse | Hvad er det |
| --- | --- | --- |
| Eventyr (POC 2) | koncept/poc2/ | Fri leg på de svævende øer med værksted, rum og planeter |
| Lær og leg (POC 3) | koncept/poc3/ | 34 korte lege med tal, farver, ord, bogstaver og barnets eget navn |

I begge spil er der en knap, som skifter til det andet spil. I læringsspillet sidder den på forsiden og i vinduet Alle lege: raketten går til eventyret, og klodserne går til læringsspillet. Hvert spil gemmer sine egne fremskridt i browseren, så intet går tabt, når man skifter. På startsiden virker tasterne 1 og 2.

## Læg spillet på nettet

Spillet er statiske filer uden server og uden eksterne kald. Læg indholdet af repoet på webserveren, så index.html ligger i roden af domænet, fx robot.animyth.gg. Alle stier er relative. Der skal bruges index.html, forside/, koncept/poc2/index.html og koncept/poc3/index.html; resten er kildekode.

# Den første prototype: Vindmølleøerne (koncept/prototype)

Åbn koncept/prototype/index.html direkte i en WebGL2-browser, eller brug npm run dev og http://127.0.0.1:8767/. Det færdige spil ligger i mappen fra start.

Vælg en robot og gå frem med W. Brug E tæt på broen og red den første ælling. Hop med mellemrum mens du løber hen mod næste ø. Find alle tre ællinger for at få guldkronen. Esc åbner værkstedet. På touch bruges joystick og knapperne til højre. Fremskridt gemmes lokalt pr. browser og adresse ved hver redning. En ny runde starter efter sejr.

## Udvikling

Kør npm ci og npm run build efter en frisk kloning. Kør npm run dev og derefter npm test i en anden terminal med Chrome installeret. Testen bruger kontrolleret billedtid, verificerer hele banen og gemmer billeder i output/. Den måler ikke billedhastighed.

Som i Animyth ligger det statiske spil i koncept/prototype og Three.js r170 med MIT-licens i koncept/showcase/vendor. esbuild samler game.mjs og de matchende Three-udvidelser. Robot og bane er procedurelle 3D-modeller. Skyerne er en genereret baggrund. Spillet har ingen eksterne runtime-kald.

Buildet laver koncept/release/boltbound-crazygames.zip med index.html i roden. Det er en lokal prototype uden platform-SDK, annoncer eller login. Afklar børneudgivelse og test på faktiske telefoner og i CrazyGames' preview før indsendelse.

https://docs.crazygames.com/requirements/technical/

# POC 2 (koncept/poc2)

Ny prototype bygget forfra til små børn. Åbn koncept/poc2/index.html direkte; alt ligger i den ene fil.

Tryk på en robot for at vælge den. Hold fingeren eller musen der, hvor den skal løbe hen. Den store knap gør noget sjovt, og de tre ansigter skifter form: frø, magnet og ørn. Tryk på robotter, ællinger, træer og møller for at lege med dem. Man kan ikke tabe, og der er ingen tekst at læse.

Kamera: træk i det runde kamerahjul, træk med to fingre eller træk med højre musetast. Knib eller rul for at zoome. Et kort tryk på hjulet sætter kameraet på plads igen.

Ørnen: hold op-knappen for at stige og ned-knappen for at dykke og lande. Slip begge, og den svæver stille.

Værkstedet: tryk på skruenøglen, eller gå op på drejeskiven ved værkstedet. Robotten har fire pladser med fire dele til hver:

| Plads | Dele |
| --- | --- |
| Hat | Propelhat (svæver ned), trompethat (alle danser, blomster springer ud), skattefinder (viser vej til skjulte skatte), månehat (gør dag til nat og tilbage igen) |
| Ryg | Raketrygsæk (flyver op), balloner (stiger og daler langsomt), supermagnet (trækker tandhjul til sig), orkester (spiller for hvert skridt, og vennerne danser) |
| Arm | Boksehandske (smadrer krystaller, slår til bolde og træer), vandkanon (får kæmpeblomster til at gro), malekanon (giver den grå ø farver), boblekanon (fanger bolde og rumvæsener; en boble er også en trampolin) |
| Fødder | Fjederstøvler (høje hop), rulleskøjter (hurtig på racerbanen), skysko (går på skyerne), kæmpestøvler (robotten bliver dobbelt så stor, og jorden ryster) |

Syv dele er åbne fra start. Resten vindes ved elleve opgaver på øerne; boblen over en ø viser, hvilken del der skal bruges. Tandhjul åbner nye farver. Fremskridt gemmes i browseren.

Nye steder: natøen (fang ildfluer, når det er nat), klaverøen (spil på tangenterne med fødderne), dinoøen (tramp, til ægget klækker, og rid på dinoen) og raketten på den lille ø ved siden af start.

Rummet: gå hen til raketten, så letter den, og derefter styrer barnet selv. Mellemrum giver turbo, X skyder stjerner på klipperne, og H flyver hjem. Slipper man styret, flyver raketten selv roligt mod næste sted. Flyv mod en klode for at lande. Månen har rumvæsener, og fire planeter sover, til man leger med dem: slikplaneten (giv monsteret slik), isplaneten (skub pingvinerne fri), hoppeplaneten (fang stjernerne) og diskoplaneten (væk danserne med ballade). Hver glad planet giver en ny farve. Undervejs er der en komet, to ormehuller, en kæmpe badeand og et stjernebillede, man kan tegne.

Ballade: klovneknappen får robotten til at bøvse, prutte, nyse, strække sig, falde fra hinanden eller snurre sig svimmel. Frøen har også en lang tunge, og ørnen lægger æg. Vennerne griner eller gør det samme. En dansk fortællerstemme siger, hvad man kan prøve; lydknappen slår også den fra.

Tastatur: WASD eller pile, mellemrum (handling/op), Z (løft), X (arm), H (trompet- og månehat), G (hop af dinoen), B (ballade), K (vis taster), M (lyd), C eller Shift (ned), Q/E og R/F (kamera), T (nulstil kamera), V (værksted) og 1-3 (form). Med mus og tastatur vises en stor musehånd, og hver knap har sin tast på sig. Tastaturknappen oppe til højre viser alle taster med billeder.

Kilden ligger i koncept/poc2/src og index.src.html. Kør npm run poc2:build efter ændringer og npm run poc2:test for at spille banen igennem i Chrome. En enkelt del kan køres alene, fx node koncept/poc2/test.mjs lyd. Grafik og animation er procedurelle og laves i browseren.

Musik og lydeffekter er lavet med ElevenLabs og ligger i koncept/poc2/audio. De bygges ind i index.html, så spillet virker uden net. audio/kilder.json viser, hvilken generering hver lyd kommer fra, og styrkeforholdene justeres i src/audio.mjs.

# POC 3 (koncept/poc3)

Læringsspil for 3-årige med robotterne fra POC 2. Åbn koncept/poc3/index.html direkte; alt ligger i den ene fil.

På øen er der kun fire store knapper og lyden: Alle lege øverst til venstre, robotten nederst til venstre, næste leg i midten og hop til højre.

- Alle lege (tasten -) åbner et vindue med fem grupper: Tal og farver, Bogstaver, Fjollerier, Kør selv og Rolleleg. Hver gruppe har fire til otte lege med stort billede og navn. I siden af vinduet ligger også skift til eventyrspillet, tasterne, farvel og, når alle 18 lege med lamper er klaret, start forfra.
- Robotknappen åbner en lille bakke, hvor man skifter robot, klæder den ud, laver ballade og drejer kameraet.

I vinduet vælger 1 til 5 gruppen, bogstavet på kortet vælger legen, og pile og mellemrum eller Enter virker også. Esc lukker. Grupperne står øverst i src/menu.mjs.

Der er 34 lege: 18 med lamper, delt i to hold med ni i hver, og seksten ekstra. Hver færdig leg tænder en lampe og giver en gave, robotten kan have på. Når de ni første lamper lyser, vågner Kæmperobotten og holder fest, og så åbner de ni fjollelege. Når de også er klaret, slår Kæmperobotten Kæmpeprutten, og alle ryger i vejret. Lamperne på øen skifter selv til det hold, den valgte leg hører til.

Hold 1:

| Leg | Barnet lærer |
| --- | --- |
| Balloner | Farver |
| Ællinger | At tælle, op til 10 |
| Dyr | Dyrenes navne og lyde |
| Formmaskinen | Cirkel, trekant, firkant, stjerne og hjerte |
| Æg og tårn | Stor, mellem og lille |
| Malerpøle | At blande farver |
| Lydplader | At lytte og huske en rækkefølge |
| Tal og raket | Tallene 1 til 10 og nedtælling |
| Kroppen | Kropsdele |

Hold 2, fjollelegene:

| Leg | Barnet lærer | Det sjove |
| --- | --- | --- |
| Nu bestemmer du | Udsagnsord: hoppe, danse, sove, prutte, snurre, nyse | Robotten gør altid det, barnet vælger, også når det er forkert |
| Prutbønner | At tælle til 5, både at se og at høre antal | Robotten spiser bønner og prutter lige så mange gange |
| Tøj på | Tøj | Bukserne ryger først på hovedet og skoene på ørerne |
| Mad til Kæmperobotten | Mad | Den tygger, spytter skoen ud og slutter med en kæmpebøvs |
| Gemmeleg | I, bag, under | En prutsky afslører vennen |
| Bogstaver | A, B, G, H, I, K, M, O, S og Æ | Klodsen åbner sig: K er kat, M er måne |
| Flest og færrest | At sammenligne mængder | Robotten spiser hele bunken og får en rund mave |
| Følelser | Glad, ked af det, vred, træt, bange | Den vrede slipper dampen ud, den kede får et kram |
| Byg et ord | Første ord: KO, IS, ÆG, SOL, KAT, OST, HUS | Tingen dumper ned fra himlen |

Robotten er med på spas i alle lege: efter nogle af de rigtige svar laver den et af 13 numre (src/spas.mjs), for eksempel prutraket, bukser på hovedet, balloontur, hikke, bananskræl eller numsedans. Numrene kommer aldrig, mens et spørgsmål venter på svar. Trykker man flere gange på robotten, griner den, bøvser den, prutter den og laver til sidst et helt nummer. Til fjolleøerne flyver man med prutkraft.

Barnet trykker på svaret eller løber hen til det. Den store grønne knap (Enter) hopper til næste leg, og Alle lege går direkte til en bestemt leg. Fortællerstemmen stiller spørgsmålet, og højttalerknappen (H) gentager det. Man skal ikke kunne læse.

Rigtigt svar: stjerne, konfetti, ros fra fortælleren, og vennerne jubler. Forkert svar: tingen siger, hvad den er, og spørgsmålet kommer igen. Efter to forkerte svar, eller når barnet venter længe, vinker det rigtige svar. Man kan ikke tabe. Legene bliver sværere, når de spilles igen, i tre trin.

Tastatur: nederste række (Z X C V B N M , . -) vælger altid. Midt i en leg har hvert svar sin egen tast vist på sig, i samme rækkefølge fra venstre mod højre som på skærmen; med få svar er der luft mellem tasterne. I legene med bogstaver er tasten bogstavet selv: tryk K for K. Mellem legene vælger rækken en af de ni lege på holdet, - åbner Alle lege, og på forsiden vælger X, V og N robot. Barnet kan også nøjes med pile (skift svar) og mellemrum (vælg). I tallegen virker taltasterne også.

Øvrige taster: pile (gå mellem legene; WASD virker også midt i en leg), mellemrum (hop/op), Shift (ned), Enter (næste leg), H (hør igen), 1-3 (skift robot), G (ballade), J (klæd ud), Q/E og T (kamera), Esc (hjem), L (lyd). Knappen Taster i vinduet Alle lege viser dem med billeder (K).

Ved hvert nyt spørgsmål hopper robotten hen, hvor den ikke står foran svarene, og kæmpestørrelsen (gaven fra madlegen) virker kun mellem legene. Kameraet beregner selv afstanden i hver leg, så alle svar kan ses på alle skærmformater.

De seksten ekstra lege tænder ingen lampe. Tasten i parentes starter legen direkte, når vinduet er lukket:

- Popcorn (Æ): hvert tryk popper ét majskorn, og stemmen tæller med. Alle svartaster, mellemrum, Enter og pilene virker, så barnet bare kan hamre løs. Til sidst koger vognen over.
- Rulle på hjul (Ø): Rulle køres kun med piletasterne. Kameraet står stille, han kan ikke falde ned, og andre taster kan ikke forstyrre. Mellemrum får ham til at prutte, og Esc går hjem. På skærm bruges de gule pile, eller man trykker, hvor han skal køre hen. Barnet samler og tæller popcorn til Sille og kører hen til bolden i den rigtige farve.

- Robotværkstedet (U): barnet giver robotten tøj på med store billedknapper: hatte, briller og næser, noget om halsen, noget om maven, sko og maling. Der er 20 stykker tøj og syv farver, og alt kan blandes. Pil op og ned skifter slags, venstre og højre skifter tøj, mellemrum (terningen) giver et tilfældigt sæt, og Enter (fluebenet) slutter med fest. Samme knap igen tager tøjet af. Hver robot har sit eget tøj, som bliver på i alle lege og gemmes til næste gang. Kun i legen Tøj på låner spillet robotten uden tøj.
- Robotdansen (I): en dansk dansesang på 100 sekunder. Robotten danser for, og barnet danser med: venstre er klap, op er hop, højre er drej, ned er vrik, og mellemrum er prut. Pilen lyser, når sangen synger trinet. Intet tryk er forkert, og sangen kører også færdig, hvis barnet bare kigger på.
- Badekarret (Y): robotten hopper i bad. Barnet vasker 3, 4 eller 5 mudderpletter af og tæller med, finder anden i den rigtige farve, gætter, hvad der flyder, og hvad der synker, og trækker til sidst proppen op. Undervejs prutter robotten bobler i vandet.
- Piraterne (4): robotterne får pirathat og klap for øjet og stiller sig op på deres eget skib. Barnet trykker på det rigtige, og vandkanonen rammer altid: tønden i den rigtige farve (på det sværeste trin et bogstav), alle blækspruttens arme, mens man tæller, båden med det rigtige tal, den rigtige figur og til sidst skattekisten, som går op efter 3, 4 eller 5 skud. Et forkert svar får bare en våd vandkugle, og man må gerne skyde i havet. Til sidst prutter kanonen.
- Dinosaurerne og gravemaskinen (5): robotten kører gravemaskine og graver 3, 4 eller 5 knogler op, mens stemmen tæller. I et par af bunkerne ligger der en sur sko og en regnorm i stedet. Barnet finder så knoglen, der passer i hullet, vælger den lange eller korte hale og trykker på æg, unge og stor dinosaur i den rigtige rækkefølge. Tre tryk vækker skelettet, og dinosaurens første prut vælter næsten gravemaskinen.
- Godnat, robot (6): barnet hjælper robotten gennem aftenen: potte, tandbørste, nathue, bamse og lampe. Undervejs lærer det ordene og rækkefølgen, og til sidst ligger robotten i sengen og snorker.
- Pizzabageren (7): barnet finder det fyld, stemmen siger, lægger det næste i mønsteret, husker to slags fyld, tæller tomater og sætter pizzaen i ovnen. Til sidst lander pizzaen på hovedet af robotten.
- Navneraketten (8): barnet finder bogstaverne i sit navn ét ad gangen. Så hopper de ombord, der tælles ned, raketten letter, og navnet lyser på nattehimlen.
- Navneracerbilen (9): robotten kører racerbil, og bogstaverne venter i tre baner. Venstre og højre skifter bane, og pil op eller mellemrum kører. Til sidst får barnet en pokal med sit navn.
- Navneflyveren (0): barnet finder den flyvemaskine, der trækker dets eget navn. Så blæser et, to eller tre bogstaver væk og skal findes igen, og til sidst skriver flyvemaskinen navnet på himlen med røg.
- Nytårsaften (tasten lige til højre for 0): først findes brillerne, så øjnene er passet på. Så sendes raketter op efter farve, antal og form, og fyrværkeriet på himlen får samme farve eller form. Barnet tæller ned til midnat, klokken slår, og stemmen siger godt nytår. En af raketterne slår en prut. Til sidst er der fri leg i 20 sekunder, hvor hvert tryk på skærmen eller en tast sender en raket op. Stemmen minder om, at rigtigt fyrværkeri kun er for de voksne.
- Brandbilen Bruno (O): kør hen til husene og sluk ilden med vand.
- Politibilen Pip (P): find ællinger og dyr, og kør dem hjem.
- Toget Futte (Å): saml passagerer op, og kør til stationen i den rigtige farve. Toget bremser selv ved stationen.

De tre biler styres kun med piletasterne, ligesom Rulle.

## Barnets navn

Første gang spillet åbnes, kan en voksen skrive barnets navn. Det kan springes over, og det kan altid rettes på forsiden med knappen med blyanten. Stemmen bruger navnet, når den siger hej og farvel, i omkring halvdelen af rosen, når en leg er klaret, og i de tre navnelege. Uden et navn staver navnelegene til ROBOT.

Navnet gemmes kun i browseren på den enhed, hvor det er skrevet, og sendes ingen steder hen. Navne kan have op til 14 tegn, og legene staver det første navn.

Stemmen kan sige de navne, der er indtalt på forhånd. Til andre navne bruges enhedens egen danske stemme, hvis den har en. Ellers bliver navnet stavet, men ikke sagt. Navneskærmen viser, hvad der gælder.

Et nyt navn tilføjes ved at indtale det med samme stemme og lægge klippet i audio/vox.mp3 med nøglen N_ og navnet med små bogstaver i audio/meta.json. Hele sætninger med navnet er valgfrie og hedder for eksempel nv_0|navn. Andre stavemåder peger på navnet i audio/navne.json. Koden ligger i src/navn.mjs.

## Farvel, robot

Farvel er ikke en leg, men en rolig måde at stoppe på. Knappen med den søvnige robot ligger i vinduet Alle lege.

1. Robotten er træt og beder barnet vinke. Hvert tryk hvor som helst på skærmen, og hver tast, er et vink.
2. Efter tre vink hopper robotten i seng, siger tak for i dag og falder i søvn. Musikken toner ud, og skærmen bliver mørk. Vinker ingen, minder robotten om det to gange og går så selv i seng.
3. Mens robotten sover, er der ingen lege at trykke på. Tryk på skærmen giver kun et lille "shh". Det gælder også, hvis siden lukkes og åbnes igen.
4. En voksen vækker robotten ved at holde solen nederst til højre nede i 3 sekunder. Ellers er den udsovet efter 2 timer og siger godmorgen, næste gang spillet åbnes, eller nogen trykker på skærmen.

Esc eller den grønne hjemknap fortryder, så længe robotten ikke er på vej i seng. Spillet kan ikke lukke browseren eller slukke skærmen, så det sidste gør en voksen. Tiden (HVIL) og antallet af vink (VINK) står øverst i src/farvel.mjs.

## Figurer og filer

Rulle, Sille, Bruno, Pip og Futte er spillets egne figurer. Rulle og Sille ligger i src/rulle.mjs og de tre biler i src/biler.mjs. Legene ligger i src/lege3.mjs (popcorn og Rulle), src/lege4.mjs (bilerne og toget), src/lege5.mjs (dansen), src/lege6.mjs (værkstedet), src/lege7.mjs (badekarret), src/lege8.mjs (piraterne), src/lege9.mjs (dinosaurerne, godnat og pizzaen) og src/lege10.mjs (de tre navnelege). Tøjet ligger i src/toej.mjs.

Fremskridt gemmes i browseren; den gule knap kommer frem, når alle 18 lege er klaret, og starter forfra, men gaverne beholdes.

Kilden ligger i koncept/poc3/src og index.src.html og bruger robotter, grafik og grundlyde fra koncept/poc2, så den mappe skal blive liggende for at kunne bygge. Kør npm run poc3:build efter ændringer og npm run poc3:test for at spille alle lege igennem i Chrome. En enkelt del kan køres alene, fx node koncept/poc3/test.mjs leg-count. SPOR=2 foran kommandoen kører to dele ad gangen i stedet for fire, hvis maskinen er presset.

Tale og nye lyde er lavet med ElevenLabs med samme danske stemme som i POC 2. Musikken er den samme som i POC 2, bortset fra Robotdansen, som er en ny sang med egen tekst. audio/kilder.json viser, hvor hver lyd kommer fra.
