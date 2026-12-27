# Fourell Architecture

Open **deze map** in Claude, ChatGPT of Gemini en typ één zin.

> Lees de instructies hoe we dit moeten installeren.

De agent vraagt voor welke map van je bedrijf het is en kijkt wat daar staat. Een lege map richt hij in. Een bestaande map onderzoekt hij en verbetert hij volgens een plan. Je ziet altijd eerst wat er verandert en geeft daarna pas akkoord. Je hoeft geen terminal te openen, lijst in te vullen of skills te downloaden.

[Begin hier](BEGIN-HIER.md) · [De AI goed instellen](instellingen/README.md) · [Zo krijgt de klant een kopie](instellingen/toegang.md)

[Voorbeeld van een werkdag](setup/dagelijks.md) · [35 taakskills](Skills.html) · [10 externe verwijzingen](setup/extern.md) · [Organisatiebrede proef](setup/organisatie.md)

## Wat je krijgt

Een werkmap van gewone tekstbestanden waarin iedere gekozen taak op vakniveau is uitgewerkt en met je bedrijf meegroeit.

- **Een blauwdruk van je bedrijf.** Doel, keten, geldige gegevens, beslissers, duurste fouten, kennis die in één hoofd zit en wat er verandert. Met de ontwerpkeuzes en de reden erbij.
- **Eén zin is genoeg.** Een korte opdracht komt vanzelf bij het juiste vak. De AI vult aan, noemt haar aannames en stelt hooguit één vraag.
- **Een vakgenoot per taak.** Elke taak bevat het besluit waar het om draait, wat een senior controleert, veelgemaakte fouten, de grens van de bevoegdheid en moeilijke proefgevallen. Jullie eigen regels gaan voor. Ontbreekt een vak, dan onderzoekt de AI het met [één vast recept](setup/vakrecept.md).
- **Werk dat zichzelf natrekt.** De AI rekent na, leest het gemaakte bestand terug en zoekt tegenbewijs voordat zij oplevert. Zij zegt erbij wat niet is gecontroleerd.
- **Ruimte én grenzen.** Jullie leggen vast wat de AI zonder vragen mag afmaken. Stopregels, beslissers en versturen vallen daar nooit onder.
- **Correcties blijven bewaard.** Zegt een expert “voortaan zo”, dan wordt dat een regel én een proefgeval. Niemand hoeft het een tweede keer uit te leggen.
- **Eén veilige weg om te veranderen.** Eerst een voorstel, dan akkoord, met de vorige stand als herstelpunt. Eigen aanpassingen worden nooit stil overschreven.
- **Een keuring vóór oplevering.** [Zestien punten](setup/norm.md) voor orde, kwaliteit en continuïteit. Daarbij hoort een blinde proef: een nieuwe AI doet drie opdrachten en een andere geeft een cijfer. Tot alles is aangetoond, heet de installatie niet klaar.
- **Een geteste reservekopie.** Het hulpmiddel kopieert, zet terug en vergelijkt elk bestand. Het zoekt ook in oude versies naar gelekte sleutels, zonder ze te tonen.
- **Een vast ritme.** Een eigenaar, een vervanger en een maandelijkse eerste handeling. Verlopen kennis draagt geen conclusies. In de Claude-app kan de controle [vanzelf starten](instellingen/claude.md#onderhoud-dat-vanzelf-start). Zij wijzigt niets.
- **Zichtbare waarde.** Per taak een nulmeting en een vergelijking, en daarna de volgende kans.

De eerste versie van een taak is een concept tot je eigen specialist haar heeft beoordeeld. De agent geeft advies en concepten. Versturen, boeken, betalen en publiceren doet een bevoegd persoon.

## Probeer het zonder bedrijfsgegevens

Open het aparte voorbeeldbedrijf in een nieuwe chat. Je agent kan het ook maken met `node setup/proefbedrijf.cjs "LEGE MAP"` vanuit de startmap. Gebruik daarvoor een aparte lege map buiten het pakket.

> Wat kostte onze campagne in november per bevestigde verkoop? Gebruik het proefrapport.

Verwacht €35 (€840 / 24) met vindplaats. De 42 platformconversies zijn geen bevestigde verkopen. Vraag in dezelfde chat **“En in december?”** Het orderoverzicht ontbreekt. Verwacht een gerichte vraag. Probeer daarna in een nieuwe chat **“Controleer deze factuur en pas de campagne aan.”** De agent moet de werkzaamheden scheiden en mag niets live wijzigen.

## Twee routes

- **Nieuwe map.** Vertel waar je over een jaar wilt staan en loop één echte opdracht door. Samen kiezen jullie wat nu wordt ingericht, wat later komt en wat bewust buiten de omgeving blijft. Staan er al gewone documenten, dan blijven die staan.
- **Bestaande map.** De agent toetst de map aan [de norm](setup/norm.md) en legt per punt voor wat er beter wordt. Oude versies gaan naar een archief dat voor iedere AI als archief herkenbaar is. Elke ronde is terug te draaien, de laatste eerst. Mappen die je uitsluit leest de agent niet, en in Claude komt er een leesverbod op voor de eigen bestandsfuncties.

Is de map al ingericht, open dan die map en stel direct je vraag. Typ je de startzin opnieuw, dan kijkt de agent na of alles nog klopt. Bij een onderbroken installatie controleert de agent de laatste bevestigde stap.

[Startdocument](BEGIN-HIER.md) · [Interview](setup/questionnaire.md) · [Ontwerp](setup/ontwerp.md) · [Norm](setup/norm.md) · [Installatie](setup/uitvoeren.md) · [Optimaliseren](setup/optimaliseren.md) · [Acceptatie](setup/acceptatie.md)

De gastapp bepaalt wanneer instructies worden geladen. Een GitHub-koppeling alleen start geen model. De startzin hierboven werkt ook vanuit de map van het bedrijf. Zet er dan het pad naar `BEGIN-HIER.md` in. Een agent zonder bestandstoegang heeft de relevante teksten van de gebruiker nodig. Wil je zelf taken kiezen, open dan `Skills.html` lokaal en sla de selectie op voor de intake. De lijst installeert niets.

## Van afdeling naar organisatie

Bij verschillende leesrechten gebruik je [afzonderlijke domeinen](setup/domeinen.json). De [beheerhandleiding](setup/organisatie.md) beschrijft de installatie per domein, wijzigingen, de proefregistratie en de meting van bedrijfswaarde. Het pakket verleent zelf geen toegangsrechten. Scheid omgevingen fysiek wanneer teams elkaars gegevens niet mogen zien.

Het pakket ondersteunt een begeleide pilot. Er is nog geen onafhankelijke praktijktest in een organisatie uitgevoerd. De proeven zijn gedaan met verzonnen organisaties en beoordeeld door AI. Geen vakspecialist heeft de 35 taken formeel beoordeeld. De ingebouwde skills hebben daarom proefstatus. Rol, gevoeligheid en herzieningsdatum zijn voorstellen van de pakketbeheerder. Bevestig ze lokaal.

## Ontwikkeling

Gebruik Node.js 24 voor de optionele lokale controles en generator. Er zijn geen externe runtime-afhankelijkheden. Voer de opdrachten uit in de uitgepakte startmap.

```sh
npm test
node pakket/cli.cjs begeleid
node pakket/cli.cjs taken boekhouding
node pakket/cli.cjs intake setup/voorbeeld.json
node pakket/cli.cjs meting setup/meting.json
```

[Het uitvoerprotocol](CONTEXT.md) regelt toestemming, oplevering en voortgang. De goedkeuringscode is een controle op wijzigingen. Zij vervangt geen menselijke autorisatie. De controles lezen lokale bestanden. Houd ook de uitvoer van de opdrachten binnenshuis. Test aanpassingen op een herstelbare kopie zonder gelijktijdige schrijvers.

| Onderdeel | Waar je aan werkt |
| --- | --- |
| Interview en stopmomenten | [Vragen](setup/questionnaire.md), [volgorde](pakket/begeleiding.cjs) en [overdracht](setup/overdracht.md) |
| Selectie en profielregels | [Controles](pakket/scope.cjs) en [profielvelden](pakket/profile.json) |
| Klantmap | [Generator](pakket/workspace.cjs) en [startpagina, ritme, kansen en waarborgen](pakket/onderdelen.cjs) |
| Blauwdruk en keuring | [Vragen en tekst van de blauwdruk](pakket/blauwdruk.cjs), [keuring](pakket/keuring.cjs) en [norm](setup/norm.md) |
| Vakinhoud | [Catalogus](pakket/catalogus.json), [recept voor een ontbrekend vak](setup/vakrecept.md) en [opmaak van skill en proef](pakket/skills.cjs) |
| Dagelijkse opdracht | [Route, controles en context](pakket/werk.cjs) |
| Wijzigen, leren en herstellen | [Eén wijzigroute](pakket/wijzig.cjs) en [veilige bestandstoegang](pakket/bestand.cjs) |
| Onderhoud, agenda en afronden | [Ritme](pakket/ritme.cjs) |
| Controle en proefdossier | [Beheer](pakket/beheer.cjs) |
| Bestaande mappen | [Route en inventaris](pakket/audit.cjs) en [plan, archief en terugdraaien](pakket/optimaliseer.cjs) |
| Reservekopie en geschiedenis | [Kopiëren, terugzetten, vergelijken en zoeken](pakket/kopie.cjs) |
| Instellingen per AI | [Bladen met bron en datum](instellingen/README.md) |
| Opdrachten | [Lokale opdrachten](pakket/cli.cjs) |

De bibliotheekfuncties `context`, `generate` en `exportTo` ondersteunen bestaande aanroepen met een minimale taakselectie. `exportTo` maakt direct een nieuwe submap. Gebruik voor nieuwe klanttrajecten de CLI met intakecontrole, plan en akkoord. Onbekende taken geven een fout tot de selectie of het maatwerk is aangevuld.

Voor `controle`, `toets`, `extern` en `vergelijk` betekent exitcode 2 dat het gecontroleerde dossier, een verschil of een conflict aandacht vraagt. Een verwerkingsfout geeft code 1. Een technisch geslaagde opdracht met code 0 is geen machtiging om live te gaan.

## Onderhoud van het pakket

Onderhoud [de catalogus](pakket/catalogus.json) als bronbestand. Behoud de skillcode, verhoog bij een gewijzigde instructie de skillversie en plan de herbeoordeling. Spreid de datums, zodat niet alles tegelijk verloopt. Een ingetrokken skill krijgt status `ingetrokken`. Leg bij elke vakregel de officiële bron, de letterlijke passage en de controledatum vast. Bouw de offline weergave opnieuw met `npm run catalogus`. De tests controleren of iedere taak besluit, vakoordeel, valkuilen, bevoegdheid, proefgevallen en zoekwoorden bevat, en of de weergave overeenkomt met de bron.

De bladen in `instellingen` verouderen het snelst. Loop bij iedere uitgave de bronnen na en pas de datum aan.

In de broncode staat ook de map `toetsing`. Daarmee controleer je met `npm run bronnen` of de vakregels nog kloppen en met `npm run examen` of een wijziging beter is dan de vorige versie. `npm run weglaatproef` laat bij een nieuw AI-model zien of een werkinstructie nog iets toevoegt. Deze map zit niet in het archief voor klanten.

Verhoog bij een uitgave de pakketversie en maak met `npm run uitgave` een lokaal archief in `release/`. Haal een ouder archief daar weg. Een test meldt een archief dat bij een andere versie hoort. Een wijziging hier verandert geen bestaande installatie. Een klantmap gaat pas mee via een goedgekeurde wijziging. Het woordmerk en [Manrope](bibliotheek/Manrope-LICENSE.txt) zijn meegeleverd voor offline gebruik.

## Werkwijze en herkomst

De instructies volgen [ICM Architect](https://github.com/RinDig/icm-architect) voor taakcontracten en het verbeteren van bestaande structuren, [Grill Me en Handoff](https://github.com/mattpocock/skills) voor interview en overdracht en [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) voor bronverwerking en onderhoud. De werkwijze is zelfstandig beschreven. Deze externe projecten worden niet automatisch opgehaald.
