# Blijvende waarde en senior vakniveau · ontwerp en uitvoeringsplan 0.10.0

> Uitvoering in één sessie met superpowers:executing-plans. De opdrachtgever heeft vooraf akkoord gegeven op uitvoering zonder tussentijdse goedkeuring.

**Doel.** Elk bedrijf kan na installatie zelf blijven verbeteren. Een ervaren vakgenoot vindt in de werkmap een gelijkwaardige sparringpartner.

**Opzet.** De klantmap gaat zichzelf beschrijven: het profiel (bedoeling), het register (geïnstalleerd) en de bestanden (huidige stand). Eén wijzigingsroute vergelijkt die drie, legt een voorstel voor, bewaart de vorige stand en schrijft pas na akkoord. Lessen, kennis en pakketupdates gebruiken dezelfde route.

**Techniek.** Node.js 24, CommonJS, geen externe pakketten, `node --test`.

## Waarnemingen op 0.9.0

| Nr | Waarneming | Gevolg | Taak |
| --- | --- | --- | --- |
| W1 | Skill is gemiddeld 1.110 bytes met één zin werkwijze | Onderscheidt zich nauwelijks van algemene modelkennis | 1 |
| W2 | Verwachte uitkomst van de proef staat in `SKILL.md` | De proef is niet blind en kost bij elk gebruik tokens | 1 |
| W3 | Alle 35 skills hebben herzieningsdatum 2027-03-21 | Elke klantmap stopt op dezelfde dag | 1, 5 |
| W4 | `governance: internal` en `ai-level: L1` bij iedere taak, ook boekhouding | Onjuiste gevoeligheid, onverklaarde code | 4 |
| W5 | Een handmatige verbetering in `afspraken.md` blokkeert `opdracht` en `controle` blijvend | Leren van de expert wordt bestraft | 5 |
| W6 | Het profiel staat niet in de klantmap | Onderhoud hangt af van een los bestand bij een agent | 4 |
| W7 | Kenniswijziging vereist telkens een nieuwe lege map | Pad, rechten en koppelingen moeten steeds opnieuw | 5 |
| W8 | Geen route om een nieuwe pakketversie over te nemen met behoud van maatwerk | Klanten blijven op hun versie steken | 5 |
| W9 | Zoektermen voor 13 van 35 taken | Medewerkerstaal wordt niet herkend | 2 |
| W10 | Maatwerk krijgt vijf velden en een algemene stopregel | Bedrijven buiten de catalogus krijgen geen vakniveau | 3 |
| W11 | Een feit hoort bij precies één taak | Dubbele vindplaatsen bij gedeelde afspraken | 4 |
| W12 | Niets start het onderhoud, waarde wordt eenmalig gemeten | Geen blijvende verbetering | 6 |
| W13 | `begeleid` kan niet zonder map, vraagt de klant om de datum van vandaag en kent een opgeleverde map niet | Onnodige vragen, verkeerde route | 7 |
| W14 | Nulmeting en bewuste uitsluitingen worden niet vastgelegd | Geen vergelijking, terugkerende discussie | 7 |
| W15 | Slotvraag over de desktopapp ontbreekt | Producteis niet ingevuld | 7 |
| W16 | Audit telt alleen Markdown | Een map met Office-bestanden levert niets op | 8 |
| W17 | De ingang van de klantmap was vrijblijvend en vijf stappen van de vakkennis verwijderd. Een klein model opende de skill 1 van de 6 keer | De investering in vakinhoud bereikt het antwoord niet | 4 |
| W18 | In een map die de gebruiker niet vertrouwt laadt Claude Code de instructies niet, zonder melding | De inrichting lijkt te werken en doet niets | 9 |

## Overwogen aanpakken

1. **Alleen de inhoud verdiepen.** Snel en veilig. W5 tot en met W8 en W12 blijven, dus de waarde veroudert.
2. **Inhoud plus één wijzigingsroute en een ritme (gekozen).** Meer code op één plek. `kennis.cjs` vervalt, de drie soorten wijzigingen delen dezelfde controles.
3. **Een centrale dienst met accounts en planning.** Lost het ritme technisch op. In strijd met de belofte van een zelfstandig pakket zonder account.

## Vaste voorwaarden

- Geen externe runtime-afhankelijkheden. Geen netwerkverkeer vanuit het pakket.
- Een klantmap wijzigt alleen met de code van het actuele voorstel.
- `schema` blijft 1. Nieuwe profielvelden zijn optioneel. Een profiel van 0.9.0 blijft geldig.
- Klanttekst blijft herkenbaar als citaat en wordt nooit een instructie.
- Eén opdracht blijft inclusief alle controles binnen de bestaande grens van 7.800 bytes uitvoer. De grootste van de 35 taken gebruikt 4.577 bytes met een volledig profiel.
- Geen em-streepje in teksten. Geen kopregels boven koppen.
- De app en haar pakketversie blijven ongewijzigd.

## Aandachtspunten uit de praktijk

1. Expert past een bestand met de hand aan en vergeet het te melden. Verwacht: zichtbaar als maatwerk, na akkoord weer bruikbaar.
2. Schijf vol of map vergrendeld halverwege een wijziging. Verwacht: oude stand terug, melding wat er gebeurde.
3. Twee mensen wijzigen dezelfde afspraak. Verwacht: conflict met beide paden, niets geschreven.
4. Tientallen lessen bij één taak. Verwacht: advies om samen te voegen voordat het budget is bereikt.
5. Klantmap van 0.9.0 zonder profiel. Verwacht: één gerichte vraag naar het oorspronkelijke profiel.

## Taken

### 1. Vakinhoud op seniorniveau
Bestanden: `pakket/catalogus.json`, `pakket/skills.cjs`, `pakket/workspace.cjs`, `tests/vakinhoud.test.cjs`.
Nieuwe velden per taak: `decision` (tekst), `judgement` (3 tot 5 regels), `traps` (3 of meer), `boundary` (tekst), `norms` (0 of meer, met peildatum), `cases` (2 of meer met `kind`, `input`, `expected`), `terms` (4 of meer).
`manual(t)` levert de skill zonder proefantwoorden. `trial(t, lessons)` levert `proef.md`.
Proef: ieder veld gevuld, geen verwacht antwoord in `SKILL.md`, geen maand met meer dan een derde van de herzieningen, budget gehaald voor alle taken.

### 2. Medewerkerstaal en begrippen
Bestanden: `pakket/werk.cjs`, `tests/taal.test.cjs`.
`options(choices, query)` kiest de langste passende term eerst en herkent samenstellingen. Profielveld `glossary: [{term, meaning, owner}]` levert `kennis/begrippen.md`. `opdracht` geeft alleen begrippen uit de vraag mee. Past geen woord, dan volgt de volledige takenlijst en kiest de agent op betekenis.
Proef: nul verkeerde toewijzingen op de eigen set, resultaat op de ongeziene set gerapporteerd naast 0.9.0.

### 3. Maatwerk met dezelfde diepgang
Bestanden: `pakket/scope.cjs`, `pakket/skills.cjs`, `pakket/begeleiding.cjs`.
`custom[]` accepteert alle vakvelden. `missingDepth(t)` geeft de ontbrekende velden als vragen aan de specialist. Ontbrekende diepgang blokkeert niet, maar blijft zichtbaar als concept.

### 4. Klantmap die zichzelf beschrijft
Bestanden: `pakket/workspace.cjs`, `pakket/scope.cjs`, `pakket/audit.cjs`, `pakket/beheer.cjs`.
Nieuw in de klantmap: `START.md` (één pagina voor de medewerker), `beheer/profiel.json` (alleen gekozen onderdelen), `beheer/ritme.md`, `beheer/waarborgen.md`, `beheer/kansen.md`, `.claude/settings.json`. `AGENTS.md` bevat een tabel die in één stap naar elke `SKILL.md` leidt en verplicht om die vóór een antwoord te openen. Contract krijgt `bevoegdheid` en `gevoeligheid`. `claims[].tasks` koppelt één feit aan meer taken.

### 5. Eén wijzigingsroute met herstel
Bestanden: nieuw `pakket/wijzig.cjs`, vervalt `pakket/kennis.cjs`, aanpassing `cli.cjs`, `beheer.cjs`, `tests/wijzig.test.cjs`.
`change(dir, patch)` geeft een voorstel en wijzigt na akkoord ter plaatse met een momentopname in `beheer/versies/`. `restore(dir, id)` zet een bewaarde stand terug. Een aparte kandidaatmap is vervallen. Wie eerst wil proberen, kopieert de map en voert daar hetzelfde plan uit.
`retest` volgt uit één vingerafdruk per taak over regels, werkwijze, bronnen, inzichten en gebruikte begrippen. `removed` noemt alles wat uit het profiel verdwijnt.
Opdrachten: `wijzigplan`, `wijzig`, `herstelplan`, `herstel`.

### 6. Ritme en waarde
Bestanden: nieuw `pakket/ritme.cjs`, `tests/ritme.test.cjs`.
`rhythm(dir, today)` geeft verlopen en naderende datums, lessen sinds de vorige ronde, metingen tegen de nulmeting, de volgende kans en één eerste handeling. `agenda(dir)` levert een kalenderbestand zodat de eigen agenda de herinnering geeft.

### 7. Interview, afronding en slotvraag
Bestanden: `pakket/begeleiding.cjs`, `pakket/audit.cjs`, `pakket/cli.cjs`, `setup/desktop.md`.
`begeleid - PROFIEL.json` werkt zonder map. `finish(dir)` geeft de overdracht en als laatste veld de letterlijke slotvraag, alleen bij een technisch geslaagde controle.

### 8. Bestaande mappen met kantoorbestanden
Bestanden: `pakket/audit.cjs`, `tests/routes.test.cjs`.
`summary.documents` telt per soort. Bevinding `VERSIES` groepeert bestanden met dezelfde kern van de naam. Inhoud blijft ongeopend.

### 9. Handleidingen, bibliotheek en uitgave
Bestanden: `AGENTS.md`, `CONTEXT.md`, `README.md`, `setup/*.md`, `bibliotheek/*`, `Skills.html`, `package.json`.

### 10. Onafhankelijke hertest en oordeel
Ongeziene casussen per discipline, dezelfde vraag op 0.9.0 en 0.10.0, beoordeling zonder versienaam. Eerste contact vanuit de schone download. Oordeel in `OORDEEL-FOURELL-0.10.0.md` naast de twee projecten.

## Status

Alle tien taken zijn uitgevoerd op 22 december 2026. Een onafhankelijke controle op de code vond daarna 13 belangrijke en 10 kleine punten. De punten met gevolgen voor de klant zijn hersteld en per stuk vastgelegd in `tests/randgevallen.test.cjs`. Een tweede controle, op de vakinhoud, leidde tot aanpassing van 14 van de 35 taken, vooral door wetswijzigingen uit 2026. Een meting met ongeziene bedrijfsafspraken toonde daarna dat een afspraak bij een buurtaak onzichtbaar bleef. Korte afspraken en lessen staan sindsdien ook in `AGENTS.md`. De metingen en open grenzen staan in het oordeel.
