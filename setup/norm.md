# De norm

Zestien punten voor iedere map, nieuw of bestaand. Ze zijn verdeeld over orde, kwaliteit en continuïteit. `node pakket/cli.cjs keuring "MAP"` toetst wat techniek kan zien en wijzigt niets. De rest beoordeel jij, met een bestand als bewijs.

| Nr | Vraag | Goed als | Wie toetst |
| --- | --- | --- | --- |
| | **Orde** | | |
| 1 | Weet een nieuwe AI waar zij is? | `AGENTS.md` in de hoofdmap verwijst per taak naar de juiste plek. Kort, zonder de inhoud zelf. `CLAUDE.md` bevat alleen `@AGENTS.md`. `GEMINI.md` bevat alleen `@./AGENTS.md`. | Keuring |
| 2 | Heeft elke taak een contract? | Er staat wat erin gaat, wat er gebeurt en wat eruit komt. Er staat hoe de AI haar eigen werk natrekt en wie daarna controleert. | Keuring of jij |
| 3 | Doet elke map één ding? | De naam zegt wat erin zit. Geen restmappen. Vakkennis, bedrijfskennis en lopend werk staan los van elkaar. In vakkennis staat geen bedrijfsnaam of merk. | Jij, en de keuring voor namen |
| 4 | Staat elk feit op één plek? | Andere plekken verwijzen. Geen kopieën of versies die uit elkaar lopen. | Keuring |
| 5 | Is alles te vinden? | Vanaf het startbestand is ieder bestand via verwijzingen te bereiken. Geen kapotte verwijzing. | Keuring |
| | **Kwaliteit** | | |
| 6 | Is kennis te vertrouwen? | Bron, datum, eigenaar en herzieningsdatum zijn te vinden. Tegenspraak is gemarkeerd. | Keuring en eigenaar |
| 7 | Verandert er niets ongemerkt? | Originelen worden nooit herschreven. Vervallen werk staat in `_archive`, herkenbaar als archief. | Keuring |
| 8 | Laadt een taak alleen wat nodig is? | Startbestand, contract, regels en wat het contract aanwijst samen onder ongeveer 8.000 tokens. Kiest een opdracht één dossier uit een lijst, dan telt alleen het zwaarste. Zet er dan boven: “Kies het dossier dat past.” | Keuring |
| 9 | Zit er een vakgenoot in het belangrijkste werk? | De werkwijze noemt het besluit waar het om draait, waar een senior op let, bekende valkuilen en wanneer je stopt. Een stappenlijst alleen is niet genoeg. | Jij en specialist |
| 10 | Zijn grenzen en beslissers duidelijk? | Er staat welke gegevens gelden en wie wat beslist, met bedrag of grens. Wat niet gelezen mag worden, staat in `niet-lezen.txt`. Geen wachtwoorden of sleutels in de map. | Keuring en jij |
| 11 | Is de uitkomst bewezen? | [De blinde proef](acceptatie.md#blinde-proef-vóór-oplevering) haalde een 8 of hoger, of er staat waarom niet. Daarna voerde een nieuwe chat een echte opdracht goed uit en beoordeelde een vakspecialist dat, met naam en datum, het afgelopen jaar. | Jij, daarna de klant |
| | **Continuïteit** | | |
| 12 | Is de opzet uitgelegd? | De blauwdruk noemt doel, keten, duurste fouten, kennis in één hoofd, veranderingen en ontwerpkeuzes met reden. | Keuring |
| 13 | Is er een eigenaar en een vervanger? | Twee verschillende mensen of rollen. | Klant |
| 14 | Is de map terug te halen? | Er staat wie de map gebruikt en waar zij staat. Er is een reservekopie op een ander apparaat, en die is het afgelopen jaar echt teruggezet en vergeleken. `node pakket/cli.cjs kopie "MAP" "PLEK"` doet dat. | Klant |
| 15 | Is te zien wat er veranderde? | Een logboek waar alleen iets bij komt. Een correctie van de expert heeft een vaste plek en komt terug in het werk. | Keuring en jij |
| 16 | Staat de volgende herziening vast? | De datum staat in de blauwdruk en in `AGENTS.md`, hooguit een jaar vooruit. In `AGENTS.md` mag een eerdere datum van een taak of bron staan. | Keuring |

## Het oordeel

- **Nog niet klaar.** Er is een punt dat jij kunt herstellen. Doe dat en keur opnieuw.
- **Onaf concept.** De blinde proef bleef na twee rondes onder een 8. Noem het cijfer en het zwakste punt.
- **Klaar voor de proef.** Jouw werk is af. De klant moet nog iets doen of bevestigen, meestal de vakproef en het terugzetten van een kopie.
- **Klaar.** Alle punten zijn aangetoond. Alleen dan noem je de installatie klaar.

Is iets gevraagd en is er echt niets, schrijf dan onder die kop `> Besproken. Hier is niets bekend.` Dat telt als antwoord. `> Nog niet gevraagd.` mag bij gegevens, vrije ruimte, kennis in één hoofd en veranderingen, en blijft dan zichtbaar open. `[invullen]`, “weet ik niet” en “nog te bepalen” tellen niet.

Zet een punt nooit op groen door een datum, naam of proef in te vullen die er niet was. Een open punt is eerlijk. Een ingevuld gat ontdekt de klant pas als het misgaat.

## Eigen vorm en vakkennis

Heeft een bestaande map een goede eigen indeling, laat die dan staan. Zet alleen `laag: vak` in de kop van een bestand dat herbruikbare vakkennis is. De keuring meldt dan elke bedrijfs- of merknaam die erin sluipt. De namen haalt zij uit `bedrijf` en `merken` in de kop van de blauwdruk.

Zoek bij een map met geschiedenis van Git ook naar wachtwoorden in oude versies: `node pakket/cli.cjs geschiedenis "MAP"`. De uitkomst noemt soort, plek en datum, nooit de waarde. Test een gevonden sleutel niet. Adviseer de eigenaar haar in te trekken.

## Bewijs van de klant vastleggen

Heeft de klant de proef gedaan of staat er een gecontroleerde kopie op een ander apparaat, leg dan de datum vast onder `architecture.continuity`: `tested` met `reviewer`, en `restored`. In een Fourell-werkmap gaat dat via [de gewone wijziging](dagelijks.md#wijzigen-en-leren). In een andere map pas je na akkoord de kop van de blauwdruk aan: `vakproef`, `beoordelaar` en `hersteltest`.

## Geen mal

Werkt een eigen oplossing van de klant even goed, laat die staan en noem dat. Voeg geen map of bestand toe zonder taak die het gebruikt. De keuring leest tekstbestanden en ziet geen toegangsrechten, geen kantoorbestanden en geen juistheid. Dat oordeel blijft bij jou en de eigenaar.
