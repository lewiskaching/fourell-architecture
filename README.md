# Fourell Architecture

Dit is het zelfstandige startpakket voor de kennisarchitectuur van een organisatie. Open deze map met je eigen AI-agent en vraag hem [AGENTS.md](AGENTS.md) te volgen. Je kunt direct beginnen zonder de Fourell-app of Node.js te installeren.

## Wat wil je aanpassen?

| Onderdeel | Bron |
| --- | --- |
| Begin van het gesprek en hervatten | [AGENTS.md](AGENTS.md) |
| Interview, bewijsstukken en toestemming | [setup/questionnaire.md](setup/questionnaire.md) |
| Van intake naar bedrijfsomgeving | [CONTEXT.md](CONTEXT.md) |
| Teams, taken, vervolgvragen, werkwijze en controle per skill | [pakket/catalogus.json](pakket/catalogus.json) |
| Velden van het bedrijfsprofiel | [pakket/profile.json](pakket/profile.json) |
| Selectie, mappenstructuur, taakskills en sjablonen | [pakket/workspace.cjs](pakket/workspace.cjs) |
| Controle van de gegenereerde klantmap | [tests/workspace.test.cjs](tests/workspace.test.cjs) |

Laat de projectverantwoordelijke de selectie en opslaglocatie bevestigen. Bewaar klantbronnen, antwoorden en gegenereerde omgevingen buiten het startpakket. De generator schrijft voor elke export een nieuwe map en selecteert uitsluitend bekende taken. Nieuwe disciplines vereisen eerst inhoudelijke uitwerking.

## Technisch onderhoud

Met Node.js 24 kun je in deze map `npm test` uitvoeren. De generator gebruikt alleen ingebouwde Node.js-modules. `generate(profiel)` levert de bestanden in het geheugen op. `exportTo(doelmap, profiel)` schrijft ze in een nieuwe submap. De tests bevatten een fictief profiel.

De app gebruikt een vastgelegde pakketversie. Voor een nieuwe uitgave wijzig je de versie in `package.json`, voer je de tests uit en maak je met `npm pack` een lokaal pakket. De app kan dat bestand afzonderlijk installeren. Er is geen publicatie naar npm nodig.
