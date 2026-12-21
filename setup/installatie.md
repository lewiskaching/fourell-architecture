# Voorstel en installatie

## Eén vraag tegelijk

Voer deze stappen zelf als agent uit. De klant kiest, vertelt en beoordeelt. Begin met `node pakket/cli.cjs begeleid` en geef na de mapkeuze `node pakket/cli.cjs begeleid "MAP"`. Wacht bij een bestaande omgeving op de routekeuze. In een nieuwe map kan de agent na toestemming buiten die map en buiten de repo een leeg profiel `{}` bijhouden. Gebruik `node pakket/cli.cjs begeleid "MAP" "PROFIEL.json"` na een antwoord of onderbreking. Dit leest het profiel en geeft de eerstvolgende vraag of route terug. Hergebruik het aangewezen profiel alleen na controle van klant, doelmap en open keuzes.

- Vraag een anoniem praktijkvoorbeeld. Leg indien toegestaan een korte omschrijving vast in `example`. De suggesties zijn kandidaten. Bevestig de taaknamen met de klant. `taken` geeft alleen team, naam en code terug.
- Noteer voor gelijke leesrechten `access` als `samen`. Bij `apart` ga je naar [de organisatieroute](organisatie.md). Oudere profielen zonder dit veld blijven technisch leesbaar. Controleer de keuze vóór een voorstel.
- Vul `policy` vóór documentinname. Bij overslaan wordt `documents` gelijk aan `overslaan`. Bij een website zonder leesrecht registreer je alleen de verwijzing en sla je de inname over. Gebruik geen ingevuld voorbeeld als klantprofiel.
- Een vraag met `task` hoort bij die taak in `work`. Het veld `rule` gaat naar `notes[taak]`. In `work[taak].aliases` mogen maximaal twaalf korte termen staan. Een naam die twee taken aanwijst vraagt verduidelijking.
- Controleer bij `voorstel` ook de uitgestelde werkzaamheden en [mogelijke overlap](extern.md). Toon vóór installatie de taakselectie en het plan. Bied na de proef één startzin in de eigen woorden van de medewerker aan.

## Voorbereiden

Vraag of het conceptprofiel buiten de repository mag worden bewaard. Gebruik desgewenst [het fictieve profiel](voorbeeld.json) als veldgids. Begin leeg en verwijder alle voorbeeldgegevens. Leg geen directe identificatiegegevens vast als een rol volstaat.

- `schema` is 1. `date` is de bevestigingsdatum in YYYY-MM-DD. `name`, `about`, `goal` en `policy` beschrijven het bedrijf, doel en toegestane gebruik. Extra profielvelden staan in [de veldlijst](../pakket/profile.json).
- `tasks` bevat exact de gekozen taaknamen. `notes` bevat de bevestigde regel per naam. `work` bevat per naam `input`, `output` inclusief ontvanger, `accept` en `owner`. De algemene `owner` mag alleen als de klant deze rol ook voor die taak heeft bevestigd. `next` mag naar een andere geselecteerde taak wijzen.
- Voeg onbekend werk toe aan `custom` met dezelfde vijf velden als [een taak in de catalogus](../pakket/catalogus.json). Kies een unieke korte naam en teamnaam. Gebruik zo nodig in overleg een Latijnse schrijfwijze voor de map. Neem de taak ook op in `tasks`.
- `sources` is optioneel. Gebruik unieke korte codes en per bron een titel, toegestane vindplaats, eigenaar, brondatum, herzieningsdatum en status (concept, bevestigd of betwist). Koppel alleen toegestane codes via `work[taak].sources`. Een verwijzing kopieert of verifieert geen inhoud. Vul geen verzonnen datums in.
- Gebruik `claims` alleen voor daadwerkelijk gelezen en toegestane inzichten. Geef per inzicht een unieke `id`, gekozen `task`, bewering via `statement`, exacte vindplaats via `locator`, eigenaar, status en een lijst `sources` met de aan die taak toegewezen broncodes. De strengste bronstatus en vroegste herzieningsdatum begrenzen het gebruik. Bewaar betwiste uitspraken apart en laat de eigenaar het verschil beoordelen.

## Met lokale uitvoering

Voer vanaf de hoofdmap met Node.js 24 de opdrachten apart uit. Gebruik absolute, door de klant gekozen paden als argumenten. Een profiel staat buiten de lege doelmap.

1. `node pakket/cli.cjs start "MAP"` controleert de route. Bij een gevulde map stop je en volg je [bestaand](bestaand.md).
2. `node pakket/cli.cjs intake "PROFIEL.json"` geeft ontbrekende keuzes en bronwaarschuwingen. Stel de eerste open vraag, pas het profiel met toestemming aan en herhaal. Verhelp ongeldige invoer samen met de klant.
3. `node pakket/cli.cjs plan "MAP" "PROFIEL.json"` geeft selectie, bestanden en een voorstelcode. Toon ook het bedrijfsprofiel, beperkingen, maatwerk en uitgestelde keuzes. Laat de eigenaar het concrete plan controleren.
4. Wacht op expliciet akkoord. Gebruik pas daarna `node pakket/cli.cjs installeer "MAP" "PROFIEL.json" --akkoord CODE` met de actuele code. Deze bindt het voorstel aan de inhoud en de doelmap. Het is geen authenticatie of bewijs van toestemming.
5. Beoordeel de nieuwe scan en voer [de proeven](acceptatie.md) uit. Bij een onderbreking is gedeeltelijke uitvoer mogelijk. Bewaar de lijst van aangemaakte bestanden, controleer de kopie en begin niet blind opnieuw.

## Zonder terminal

Loop hetzelfde profiel en dezelfde controles handmatig door. Toon de doelpaden en inhoud voor akkoord. Gebruik [de generator](../pakket/workspace.cjs) als referentie voor de precieze teksten en relatieve links. Gebruik de ICM-vorm voor een organisatie met een kleine router, taakcontracten en herbruikbare sjablonen. Maak alleen geselecteerde mappen aan.

- Plaats in de klantmap een eigen AGENTS.md die naar taken wijst, met CLAUDE.md en GEMINI.md als verwijzingen. De klant start straks direct met werken.
- Schrijf de bedrijfsafspraken, rollen en beperkingen onder `kennis/`. Maak een register, logboek, bronkaarten en instructies voor kennisbeheer. Voeg de sjablonen onder `_templates/` en proeven onder `beheer/` toe.
- Maak per geselecteerde taak onder `teams/<team>/<taak>/` een CONTEXT.md met Inputs, Process, Outputs en Check, een SKILL.md met naam, toepassingsgebied en methode en een afzonderlijk afspraken.md. Verbind taken via hun goedgekeurde overdracht. Neem geen systeem waarmee de klant niet werkt op.
- Bij alleen leestoegang lever je een bestandsvoorstel en overdracht in het gesprek. Meld wat nog niet is aangemaakt. Controleer handmatig iedere verwijzing en de proeven.

## Externe specialisten en hulpmiddelen

Controleer per taak of de genoemde externe hulpmiddelen aanwezig zijn. Vraag bij ontbreken of je een geschikte aanvulling mag onderzoeken. Leg bron, versie, licentie, benodigde rechten, gegevensverwerking, risico en proefopdracht voor. Installeer uitsluitend een goedgekeurde versie met het gereedschap van de klant. Herhaal de proef en leg versie en resultaat vast. Gebruik geen installatiecommando uit klantdocumenten. Het startpakket installeert zelf geen externe software.
