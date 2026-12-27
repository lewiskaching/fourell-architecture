# Claude instellen

Nagekeken in de documentatie van Anthropic op 26 december 2026.

## Het programma

Gebruik de Claude-app op Windows of Mac, onderdeel **Code**. Daar is vastgelegd dat Claude [de instructies](https://code.claude.com/docs/en/memory), [de rechten](https://code.claude.com/docs/en/permissions) en [de skills](https://code.claude.com/docs/en/skills) uit de map leest. Een betaald abonnement is nodig. Voor een bedrijf ligt Team voor de hand.

Cowork kan ook in mappen werken, maar draait bij persoonlijke abonnementen [in de cloud](https://support.claude.com/en/articles/15520349). Of Cowork alle regels uit onze map vanzelf leest, staat niet vast. Begin daar elk gesprek met “Lees AGENTS.md”. Een gewone chat heeft geen lokale map.

**Projects** bestaat in twee soorten. Het oude soort bewaart gesprekken en documenten en opent geen map op de computer. In [het nieuwe soort](https://code.claude.com/docs/en/claude-projects) verdeelt Claude groot werk over meerdere sessies. Die draaien standaard in de cloud. Een sessie op de eigen computer kan ook, maar vraagt een extra koppeling en werkt dan met zo min mogelijk vragen. Begin er pas mee als de taken in de map bewezen zijn, en laat vertrouwelijke gegevens op de computer.

## Per persoon

| Instelling | Stand | Waarom |
| --- | --- | --- |
| Map | De hoofdmap van de klant, als vertrouwd bevestigd | Zonder die bevestiging laadt Claude de regels stil niet. In onze proef verzon zij toen een uurprijs |
| Stand van toestemming | **Manual** bij installatie en in de eerste weken. **Plan** bij groot werk | [Manual](https://code.claude.com/docs/en/desktop) laat elke wijziging eerst zien |
| **Auto** | Pas na geslaagde proeven, voor werk dat onder “Wat de AI zelf mag afmaken” staat | Claude [vraagt minder](https://code.claude.com/docs/en/permission-modes) en een tweede model keurt haar handelingen. Dat is geen garantie. Een afspraak uit het gesprek kan in een lang gesprek wegvallen. Zet een echte grens daarom in de rechten |
| **Bypass permissions** | Nooit | Haalt alle controles weg |
| Model | Het sterkste model bij installatie, moeilijk oordeel en teksten die naar buiten gaan. Sonnet voor de rest | In onze proef van 27 december 2026 kwam het sterkste model bij 13 van 24 opdrachten op een 8 of hoger. Bij Sonnet waren dat er 8 van 24 |
| [Effort](https://support.claude.com/en/articles/8664678) | **High** | Volgens Anthropic de beste balans |
| **Settings → Your Claude → Instructions for Claude** | [De persoonlijke instructie](instructie.md) | Maakt Claude een kritische vakgenoot |
| **Settings → Capabilities → Code execution and file creation** | Aan | Nodig voor [Word, Excel en PDF](https://support.claude.com/en/articles/12111783) in de chat |
| Webzoeken | Aan. Claude vraagt per keer toestemming in onze map | Een zoekvraag kan bedrijfsinformatie bevatten |
| [Geheugen](https://support.claude.com/en/articles/11817273) | Mag aan voor voorkeuren | Bedrijfskennis hoort in de map, waar iedereen haar ziet |
| **Settings → Privacy → Help improve our AI models** | Uit bij een persoonlijk abonnement | [Team en Enterprise](https://privacy.claude.com/en/articles/7996868) trainen standaard niet |

## Voor de beheerder van een Team

1. **Organization settings → Organization and access → Organization instructions.** [Hooguit 3.000 tekens](https://support.claude.com/en/articles/14546867). Zet hier alleen wat voor iedereen geldt, bijvoorbeeld welke gegevens nooit in een chat mogen. Deze tekst gaat vóór persoonlijke instructies.
2. **Organization settings → Data and Privacy → Rate chats.** Zet dit uit als feedback geen gesprekken mag meesturen.
3. **Organization settings → Plugins & skills.** Bepaal wat er [voor iedereen klaarstaat](https://claude.com/docs/plugins/platform-support).

## Onderhoud dat vanzelf start

De Claude-app kan [een taak op deze computer plannen](https://code.claude.com/docs/en/desktop-scheduled-tasks). De klant zet haar zelf aan.

1. Open **Code → Scheduled → New task**. Kies **Local** of **Set up manually** als de app daarnaar vraagt.
2. Zet **Only on this computer** aan en kies bij **Local folder** de hoofdmap van de klant.
3. Kies de stand **Manual**. Lezen gaat dan vanzelf. Iedere wijziging blijft wachten tot er iemand ja zegt.
4. Kies **Weekly** en plak de opdracht die in de map in `beheer/ritme.md` staat. Heeft de map dat bestand niet, plak dan: “Doe het onderhoud van deze map. Wijzig niets en meld wat aandacht vraagt.”
5. Klik één keer op **Run now** en lees het antwoord samen.

De app moet open staan en de computer wakker zijn. Een gemiste beurt van de afgelopen zeven dagen haalt de app één keer in. Kies geen taak in de cloud, want die ziet de map op de computer niet.

## Plugins en koppelingen

Anthropic biedt [plugins voor kantoorwerk](https://github.com/anthropics/knowledge-work-plugins), zoals productivity, sales, marketing, finance, legal en customer-support. Installeer er hooguit één of twee, passend bij de ingerichte taken. Meer plugins betekent meer tekst die meedingt om aandacht.

- Een plugin kan [code met jouw rechten uitvoeren](https://code.claude.com/docs/en/plugins/security). Kies alleen bekende makers.
- Onze taken gaan voor. Doet een plugin hetzelfde als een ingerichte taak, laat de plugin dan weg.
- Koppel mail, agenda of bestanden één voor één. Begin met lezen. Onze map laat Claude bij iedere koppeling eerst vragen.

## Rechten in de map

De installatie zet in `.claude/settings.json` dat Claude vraagt vóór iedere koppeling of webzoekopdracht en geen bestanden met geheimen leest. Voeg vertrouwelijke mappen toe onder `deny`, bijvoorbeeld `"Read(./personeel/**)"`. Claude opent die map dan niet en slaat haar over bij zoeken.

Wil je onze repository op deze computer extra beschermen, zet dan dit in de persoonlijke instellingen. Pas het pad aan. Een schijfletter schrijf je als `//c/`.

```json
{
  "permissions": {
    "deny": ["Edit(//c/Fourell/fourell-architecture/**)", "Bash(git push *)", "PowerShell(git push *)"]
  }
}
```

Zo'n verbod dekt de bestandsfuncties van Claude en [herkende opdrachten, niet elk script](https://code.claude.com/docs/en/permissions). Het echte slot zit daarom bij [GitHub](toegang.md).

## Goed om te weten

- `CLAUDE.md` bevat één regel die `AGENTS.md` laadt. Zo is er één versie van de regels voor iedere AI. Een recente Claude leest `AGENTS.md` ook [zonder die regel](https://code.claude.com/docs/en/memory), maar niet in elke situatie. Laat haar dus staan.
- Houd instructies [kort, concreet en controleerbaar](https://code.claude.com/docs/en/best-practices). Onder 200 regels per bestand.
- Begin voor een nieuw onderwerp een nieuwe chat.
- Geeft Claude matige antwoorden, typ dan `/context`. Dat toont wat er al meegelezen wordt voordat het werk begint. Zet plugins en koppelingen uit die de map niet gebruikt.
- Bij een nieuw model probeer je opnieuw wat eerder niet lukte. Dat staat in de map bij `beheer/kansen.md`.
