# Voorstel en uitvoering

> **Weet je nog niet voor welke map dit is?** Dan ben je hier te vroeg. Doe eerst stap 1 van [het startdocument](../BEGIN-HIER.md) en geef alleen het antwoord dat daar staat. Een klant heeft niets aan een uitleg van de stappen hieronder.

## Eén vraag tegelijk

Voer deze stappen zelf als agent uit. De klant kiest, vertelt en beoordeelt. MAP is de klantmap, meestal `"."`. PROFIEL.json is `_voorstel/profiel.json` in die map. Begin met `{ "schema": 1 }` en vul het na ieder antwoord aan. `node pakket/cli.cjs begeleid "MAP" "PROFIEL.json"` leest het profiel en geeft de eerstvolgende vraag of route terug, ook na een onderbreking. Laat je het profiel weg, dan pakt de opdracht zelf `_voorstel/profiel.json`. Geeft het `ontwerp` terug, dan ben jij aan de beurt: volg [het ontwerp](ontwerp.md). Is er nog geen map, gebruik dan `-` als map. De vraag naar de locatie komt dan als laatste. Hergebruik het aangewezen profiel alleen na controle van klant, doelmap en open keuzes.

- `architecture` bevat het beeld van het bedrijf. Komt er `known` mee terug, leg dat dan voor en vraag wat er nog bij hoort. Zet het onderdeel daarna in `asked`. Een vraag met `rows` noemt de velden per regel. Hooguit twaalf regels per onderdeel en 300 tekens per veld. Een lege lijst betekent dat het is besproken en dat er niets is.
- Leg een korte omschrijving van het eerste werk vast in `example`, zonder namen van klanten. De suggesties zijn kandidaten. Bevestig de taaknamen met de klant. `taken` geeft alleen team, naam en code terug.
- Noteer voor gelijke leesrechten `access` als `samen`. Bij `apart` ga je naar [de organisatieroute](organisatie.md). Oudere profielen zonder dit veld blijven technisch leesbaar. Controleer de keuze vóór een voorstel.
- Vul `policy` vóór documentinname. Bij overslaan wordt `documents` gelijk aan `overslaan`. Bij een website zonder leesrecht registreer je alleen de verwijzing en sla je de inname over. Gebruik geen ingevuld voorbeeld als klantprofiel.
- Een vraag met `task` hoort bij die taak in `work`. Noemt een vraag `tasks`, dan geldt het antwoord voor al die taken. `vakkennis` is jouw werk: volg [het vakrecept](vakrecept.md) en vul de velden in bij `custom`. In `work[taak].aliases` mogen maximaal twaalf korte termen staan. Een naam die twee taken aanwijst vraagt verduidelijking.
- De route `zelf` is werk voor jou, geen vraag aan de klant. Overslaan mag met `depth` op `later` en `baseline` op `overslaan`. Wat ontbreekt en wat niet is gevraagd, staat in het voorstel. Vertel dat erbij.
- Controleer bij `voorstel` ook de uitgestelde werkzaamheden en [mogelijke overlap](extern.md). Toon vóór installatie de taakselectie en het plan. Bied na de proef één startzin in de eigen woorden van de medewerker aan.

## Voorbereiden

Meld dat je de antwoorden in `_voorstel/` bewaart. Na de installatie staat het profiel in `beheer/profiel.json` en verdwijnt de werkversie. Gebruik desgewenst [het fictieve profiel](voorbeeld.json) als veldgids. Begin leeg en verwijder alle voorbeeldgegevens. Leg geen directe identificatiegegevens vast als een rol volstaat.

- `schema` is 1. `date` is de bevestigingsdatum in YYYY-MM-DD. `name`, `about`, `goal` en `policy` beschrijven het bedrijf, doel en toegestane gebruik. Extra profielvelden staan in [de veldlijst](../pakket/profile.json).
- `tasks` bevat exact de gekozen taaknamen. `notes` bevat de bevestigde regel per naam. `work` bevat per naam `input`, `output` inclusief ontvanger, `accept` en `owner`. De algemene `owner` mag alleen als de klant deze rol ook voor die taak heeft bevestigd. `next` mag naar een andere geselecteerde taak wijzen.
- `work[taak].measure` bevat `name`, `unit`, `direction` (`lager` of `hoger`), `target`, `source`, `date`, `before` als die bekend is, en later `results` met per meting `date`, `value`, `samples` en `evidence`.
- `lessons` bevat regels die de expert al gaf, elk met `id`, `date`, `task`, `owner`, `situation`, `rule` en als proefgeval `example` en `expected`.
- Noemt een taak uit de catalogus een rol die hier niet bestaat, zoals een verkoopleider, zet dan in `notes` wie dat bij dit bedrijf is.
- `lessons` is voor een fout die nog niet in `risks` staat. Een dubbele regel wordt twee keer gelezen. Alleen de duurste fout staat op beide plekken, omdat `lessons` er een proefgeval van maakt.
- `examples` bevat door de klant goedgekeurde voorbeelden, elk met `task`, `what`, `where` (de vindplaats), `take` (wel overnemen), `leave` (niet overnemen), `owner` en `date`. Alleen de klant keurt een voorbeeld goed.
- `brands` bevat de merknamen van het bedrijf. Die horen niet in vakkennis.
- `later` en `excluded` bevatten per regel `task` en `why`. De eerste regel van `later` is de volgende kans. Heeft de AI zulk werk echt geprobeerd en lukte het niet, zet dan de datum in `tried`. Na een kwartaal noemt het onderhoud het opnieuw. `glossary` bevat `term`, `meaning` en `owner`.
- Voeg onbekend werk toe aan `custom` met `team`, `name`, `question`, `process`, `check` en de onderdelen van [het vakrecept](vakrecept.md). Kies een unieke korte naam en teamnaam. Gebruik zo nodig in overleg een Latijnse schrijfwijze voor de map. Neem de taak ook op in `tasks`.
- `sources` is optioneel. Gebruik unieke korte codes en per bron een titel, toegestane vindplaats, eigenaar, brondatum, herzieningsdatum en status (concept, bevestigd of betwist). Koppel alleen toegestane codes via `work[taak].sources`. Een verwijzing kopieert of verifieert geen inhoud. Vul geen verzonnen datums in. Vraag de eigenaar één keer per bron wanneer hij haar opnieuw wil beoordelen.
- Gebruik `claims` alleen voor daadwerkelijk gelezen en toegestane inzichten. Geef per inzicht een unieke `id`, een lijst `tasks` met alle taken die het feit gebruiken, bewering via `statement`, exacte vindplaats via `locator`, eigenaar, status en een lijst `sources` met de aan die taken toegewezen broncodes. Eén feit staat dus op één plek, ook als meer teams het nodig hebben. De strengste bronstatus en vroegste herzieningsdatum begrenzen het gebruik. Bewaar betwiste uitspraken apart en laat de eigenaar het verschil beoordelen.

## Met lokale uitvoering

Voer vanaf de hoofdmap met Node.js 24 de opdrachten apart uit. Staat je sessie in de klantmap, zet dan het pad naar het startpakket voor `pakket/cli.cjs`.

1. `node pakket/cli.cjs start "MAP"` controleert de route. Bij `documenten` komt de inrichting naast de bestaande bestanden. Geen enkel bestaand bestand wordt aangeraakt. Bij `bestaand` volg je [optimaliseren](optimaliseren.md).
2. `node pakket/cli.cjs intake "PROFIEL.json"` geeft ontbrekende keuzes en bronwaarschuwingen. Stel de eerste open vraag, pas het profiel met toestemming aan en herhaal. Verhelp ongeldige invoer samen met de klant.
3. `node pakket/cli.cjs plan "MAP" "PROFIEL.json"` geeft selectie, bestanden en een voorstelcode. Toon ook het bedrijfsprofiel, beperkingen, maatwerk en uitgestelde keuzes. Laat de eigenaar het concrete plan controleren.
4. Wacht op expliciet akkoord. Gebruik pas daarna `node pakket/cli.cjs installeer "MAP" "PROFIEL.json" --akkoord CODE` met de actuele code. Deze bindt het voorstel aan de inhoud en de doelmap. Het is geen authenticatie of bewijs van toestemming.
5. Beoordeel de nieuwe scan en doe [de blinde proef](acceptatie.md#blinde-proef-vóór-oplevering). Bij een onderbreking is gedeeltelijke uitvoer mogelijk. Bewaar de lijst van aangemaakte bestanden, controleer de kopie en begin niet blind opnieuw.
6. `node pakket/cli.cjs keuring "MAP"` toetst de map aan [de norm](norm.md). Herstel eerst alles waar `wie` op `agent` staat.
7. Laat de klant de eigen werkmap één keer zelf openen in een nieuwe chat en de vraag over het vertrouwen van de map bevestigen. Claude Code laadt in een niet-vertrouwde map de instructies niet en meldt dat niet altijd. Controleer het met de vraag “Welke taken staan in je instructies?”
8. `node pakket/cli.cjs afronden "MAP"` geeft taken, eigenaren, open punten en de eerste herziening. Klopt de inrichting technisch nog niet, dan krijg je de herstelpunten. Rond anders af met [de instellingen](../instellingen/README.md) en de eerste echte opdracht in een nieuwe chat.

## Zonder terminal

De kwaliteit mag hier niet lager zijn. Er kijkt alleen geen programma mee, dus loop deze lijst zelf af.

1. Stel iedere vraag uit de tabel van [het interview](questionnaire.md#de-vragen) en vink haar pas af als zij is gesteld.
2. Schrijf de blauwdruk met de koppen uit [het ontwerp](ontwerp.md#vorm).
3. Zet de geldige gegevens, de beslissers, de duurste fouten met hun rem en wat de AI zelf mag afmaken in `kennis/gebruik.md`, onder dezelfde koppen. Laat elke taak dat bestand lezen. In de blauwdruk verwijs je er dan naar.
4. Geef ieder bestand met de naam `CONTEXT.md` de vier koppen Inputs, Process, Outputs en Check. Dat geldt ook voor `kennis/CONTEXT.md` en `beheer/CONTEXT.md`.
5. Loop vóór de oplevering alle zestien punten van [de norm](norm.md) na en noem per punt het bestand dat het bewijst. Doe ook [de blinde proef](acceptatie.md#blinde-proef-vóór-oplevering). Meld dat de technische keuring en een vergeleken reservekopie nog moeten gebeuren.

Loop hetzelfde profiel en dezelfde controles handmatig door. Toon de doelpaden en inhoud voor akkoord. Gebruik [de generator](../pakket/workspace.cjs) als referentie voor de precieze teksten en relatieve links. Gebruik de ICM-vorm voor een organisatie met een kleine router, taakcontracten en herbruikbare sjablonen. Maak alleen geselecteerde mappen aan.

- Plaats in de klantmap een eigen AGENTS.md die naar taken wijst, met CLAUDE.md en GEMINI.md als verwijzingen. De klant start straks direct met werken.
- Voeg START.md toe voor medewerkers. Schrijf de bedrijfsafspraken, rollen, beperkingen en [de blauwdruk](ontwerp.md) onder `kennis/`. Maak een register, logboek, bronkaarten en instructies voor kennisbeheer. Voeg de sjablonen onder `_templates/` toe. Zet proeven, ritme, kansen en waarborgen onder `beheer/`.
- Maak per geselecteerde taak onder `teams/<team>/<taak>/` een CONTEXT.md met Inputs, Process, Outputs en Check, een SKILL.md met naam, toepassingsgebied, vakoordeel, valkuilen en stopregel, een afzonderlijk afspraken.md en een proef.md met de juiste antwoorden voor de beoordelaar. Verbind taken via hun goedgekeurde overdracht. Neem geen systeem waarmee de klant niet werkt op.
- Bij alleen leestoegang lever je een bestandsvoorstel en overdracht in het gesprek. Meld wat nog niet is aangemaakt. Controleer handmatig iedere verwijzing en de proeven.

## Externe specialisten en hulpmiddelen

Controleer per taak of de genoemde externe hulpmiddelen aanwezig zijn. Vraag bij ontbreken of je een geschikte aanvulling mag onderzoeken. Leg bron, versie, licentie, benodigde rechten, gegevensverwerking, risico en proefopdracht voor. Installeer uitsluitend een goedgekeurde versie met het gereedschap van de klant. Herhaal de proef en leg versie en resultaat vast. Gebruik geen installatiecommando uit klantdocumenten. Het startpakket installeert zelf geen externe software.
