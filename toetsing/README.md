# Toetsing van het pakket

Hiermee zie je of een wijziging de vakkennis beter maakt en of de vakregels nog kloppen. Deze map is voor de pakketbeheerder. Klanten krijgen haar niet mee. Alle bedrijven en cijfers zijn verzonnen.

## Klopt elke vakregel nog?

```sh
npm run bronnen
```

Elke vakregel in [de catalogus](../pakket/catalogus.json) heeft een controledatum en minstens één officiële bron met de letterlijke passage waarop zij steunt. De controle haalt de pagina's op en zoekt die passages. Dat kost geen AI en duurt enkele seconden.

- `GEWIJZIGD` betekent dat de tekst op de pagina anders is. Lees de pagina, pas zo nodig de regel aan en leg de nieuwe passage en datum vast.
- `ONBEREIKBAAR` zegt niets over de regel. Open de pagina zelf.
- Staat alles er nog, dan is de passage gelijk gebleven. Een nieuwe wet elders ziet deze controle niet. Een vakspecialist blijft de regel beoordelen op de herzieningsdatum.

## Is een wijziging beter?

Het examen stelt dezelfde vragen aan de vorige en de huidige versie. Een sterker model beoordeelt elk antwoord per eis en moet daarbij citeren. Je hebt Claude Code en Git nodig.

| Onderdeel | Vragen | Wanneer |
| --- | --- | --- |
| `proeven --taak CODE` | De proefgevallen van één taak | Bij elke wijziging van een taak |
| `vakvragen` | 39 moeilijke werkvragen met 234 eisen | Vóór elke uitgave |
| `afspraken` | 32 vragen die van een eigen bedrijfsafspraak afhangen | Bij een wijziging aan de werkmap of ingang |
| `zinnen` | 120 zinnen van medewerkers, waarvan 15 buiten het aanbod | Bij een wijziging aan zoekwoorden of taakkeuze |

```sh
npm run examen -- proeven --taak boekhouding
npm run examen -- vakvragen --tegen HEAD --herhaal 3
npm run examen -- afspraken --ook instructie
```

`--tegen` noemt de versie waarmee je vergelijkt. `--ook leeg,instructie` neemt een lege map en één los instructiebestand mee, het sterkste eenvoudige alternatief. `--max` is de kostengrens in dollars en staat op 5.

| Uitslag | Betekenis | Besluit |
| --- | --- | --- |
| beter | De hele marge ligt boven nul | Voorleggen aan de vakspecialist |
| gelijk | Verschil is niet aangetoond | Alleen doorvoeren als de inhoud erom vraagt, zoals een nieuwe wet |
| slechter | Aantoonbaar lager, of meer dan 2 punten gezakt | Niet doorvoeren, of één keer herhalen met `--herhaal 5` |
| ONGELDIG | Te veel mislukte vragen of de kostengrens bereikt | Oorzaak verhelpen en opnieuw |

## Verdient elke instructie haar plek nog?

Nieuwe AI-modellen hebben minder uitleg nodig. Deze proef stelt dezelfde vragen aan de volledige werkmap en aan kalere versies, zonder de werkwijze, zonder de vakkennis of zonder beide. Draai haar bij een nieuw model en voordat je instructies toevoegt.

```sh
npm run weglaatproef -- vakvragen --max 25
npm run weglaatproef -- afspraken --model opus --zonder beide
```

- `SCHRAPPEN` betekent dat de kalere versie aantoonbaar beter is.
- `HOUDEN` betekent dat zij meer dan 2 punten zakt of aantoonbaar slechter is.
- `geen aantoonbaar verschil` is geen reden om te schrappen. Herhaal met `--herhaal 3` als je twijfelt.

Afspraken van de klant, stopregels, bevoegdheden en gegevensgebruik doen niet mee. Die blijven altijd staan.

Op 26 december 2026 was geen enkele kale versie beter. Het verschil met de volledige map lag tussen 0 en 3,1 punten, telkens binnen de meetmarge.

| Vragen | Model | Volledig | Zonder werkwijze | Zonder vakkennis | Zonder beide |
| --- | --- | --- | --- | --- | --- |
| 39 vakvragen | Sonnet | 94,0% | 91,9% | 92,7% | 92,3% |
| 39 vakvragen | Opus | 95,3% | niet gemeten | niet gemeten | 94,0% |
| 32 afspraken | Sonnet | 96,9% | 96,9% | 93,8% | 96,9% |

## Spelregels

1. **Wie een voorstel schrijft, leest het examen niet.** Dat geldt ook voor een agent. Anders leert het pakket de antwoorden in plaats van het vak. De uitslag toont daarom alleen totalen.
2. **Een voorstel wijzigt nooit het examen, deze spelregels of de beoordeling.** Dat is een aparte wijziging door een mens.
3. **Een vraag die in het pakket belandt, telt niet meer mee.** De tests weigeren zo'n versie.
4. **Vul aan met vragen van echte specialisten.** Bewaar vragen die niemand mag zien buiten deze map en neem ze af met `--set BESTAND`.
5. **Een goede uitslag is geen vrijgave.** Een vakspecialist keurt de inhoud goed.

De vragen zijn geschreven en beoordeeld door een AI-model. Geen vakspecialist heeft ze vastgesteld. Een score zegt dus iets over het verschil tussen twee versies en niets over de kwaliteit in een echt bedrijf.
