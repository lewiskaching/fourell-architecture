# Fourell Architecture

Open dit startpakket met een AI-agent die bestanden kan lezen. Vraag zo nodig **“Lees AGENTS.md en start de inrichting van mijn organisatie.”** De eerste vraag gaat over de klantmap. De repository blijft gescheiden van bedrijfsgegevens. Geen desktopapp of installatie vereist voor het interview.

## Kies je route

- **Nieuwe omgeving.** Beschrijf één echte opdracht. De agent brengt doelen, taken, overdrachten en bronnen in kaart. Samen kiezen jullie wat wordt ingericht en wat buiten de installatie blijft.
- **Bestaande omgeving.** Kies eerst of je ongewijzigd wilt werken of een rapport wilt. Een onderzoek verandert niets. Aanvullingen vereisen een apart akkoord.
- **Hervatten.** Wijs het toegestane hervatpunt aan. De agent controleert de laatste bevestigde stap.

[Startinstructie](AGENTS.md) · [Interview](setup/questionnaire.md) · [Onderzoek](setup/bestaand.md) · [Installatie](setup/installatie.md) · [Acceptatie](setup/acceptatie.md)

De gastapp bepaalt wanneer instructies worden geladen. Een GitHub-koppeling alleen start geen model. Er zijn verwijzingen voor Claude, Gemini, Cursor en Copilot. Geef bij andere agents de startzin hierboven. Een agent zonder bestandstoegang heeft de relevante teksten van de gebruiker nodig.

## Wat de klant krijgt

Eén klantomgeving met gekozen processen en vaardigheden, lokale afspraken, een profiel, bronverwijzingen, een kennisregister, een logboek en acceptatieproeven. De [catalogus](pakket/catalogus.json) is uitbreidbaar via het klantprofiel. De aanvullende velden in [het voorbeeld](setup/voorbeeld.json) demonstreren een maatwerkproces naast marketing en boekhouding. Het voorbeeld is fictief.

De eerste versie van een taak is een concept. Bronkaarten documenteren de herkomst. Een agent met toestemming moet het bronmateriaal nog controleren en verwerken. Het pakket verleent geen technische toegangsrechten, voert geen boekingen uit en synchroniseert geen software, websites of externe skills. Scheid omgevingen fysiek wanneer teams elkaars gegevens niet mogen zien.

## Ontwikkeling

Gebruik Node.js 24 voor de optionele lokale controles en generator. Er zijn geen externe runtime-afhankelijkheden. Voer de opdrachten uit in de uitgepakte startmap. De volgende twee opdrachten gebruiken alleen testgegevens.

```sh
npm test
node pakket/cli.cjs intake setup/voorbeeld.json
```

[Het uitvoerprotocol](CONTEXT.md) regelt toestemming, oplevering en voortgang. De goedkeuringscode is een controle op wijzigingen. Zij vervangt geen menselijke autorisatie. De controles lezen lokale bestanden. Houd ook de uitvoer van de opdrachten binnenshuis. Test aanpassingen op een herstelbare kopie zonder gelijktijdige schrijvers.

| Onderdeel | Waar je aan werkt |
| --- | --- |
| Interview en stopmomenten | [Vragen](setup/questionnaire.md) en [overdracht](setup/overdracht.md) |
| Selectie en controles | [Profielregels](pakket/scope.cjs) en [profielvelden](pakket/profile.json) |
| Procescontracten en kennis | [Generator](pakket/workspace.cjs) |
| Bestaande mappen | [Inventaris en voorstellen](pakket/audit.cjs) |
| Goedkeuring en uitvoering | [Lokale opdrachten](pakket/cli.cjs) |
| Praktijktests | [Inrichting en controle](tests/routes.test.cjs) en [compatibiliteit](tests/workspace.test.cjs) |

De bibliotheekfuncties `context`, `generate` en `exportTo` ondersteunen bestaande aanroepen met een minimale taakselectie. `exportTo` maakt direct een nieuwe submap. Gebruik voor nieuwe klanttrajecten de CLI met intakecontrole, plan en akkoord. Onbekende taken geven een fout tot de selectie of het maatwerk is aangevuld.

## Onderhoud

Houd meetbare kwaliteitscriteria en een voorbeeld van ontbrekende informatie bij elke taak. Test met `npm test`. Verhoog bij een uitgave de pakketversie en maak met `npm pack` een lokaal archief. De app kiest expliciet een pakketversie. Een wijziging hier verandert geen bestaande installatie.

## Werkwijze en herkomst

De instructies volgen [ICM Architect](https://github.com/RinDig/icm-architect) voor taakcontracten en het verbeteren van bestaande structuren, [Grill Me en Handoff](https://github.com/mattpocock/skills) voor interview en overdracht en [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) voor bronverwerking en onderhoud. De werkwijze is zelfstandig beschreven. Deze externe projecten worden niet automatisch opgehaald.
