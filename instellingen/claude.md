# Claude instellen

Nagekeken in de documentatie van Anthropic op 24 december 2026.

## Het programma

Gebruik de Claude-app op Windows of Mac, onderdeel **Code**. Daar is vastgelegd dat Claude [de instructies](https://code.claude.com/docs/en/memory), [de rechten](https://code.claude.com/docs/en/permissions) en [de skills](https://code.claude.com/docs/en/skills) uit de map leest. Een betaald abonnement is nodig. Voor een bedrijf ligt Team voor de hand.

Cowork kan ook in mappen werken, maar draait bij persoonlijke abonnementen [in de cloud](https://support.claude.com/en/articles/15520349). Of Cowork alle regels uit onze map vanzelf leest, staat niet vast. Begin daar elk gesprek met “Lees AGENTS.md”. Een gewone chat of een Project heeft geen lokale map.

## Per persoon

| Instelling | Stand | Waarom |
| --- | --- | --- |
| Map | De hoofdmap van de klant, als vertrouwd bevestigd | Zonder die bevestiging laadt Claude de regels stil niet. In onze proef verzon zij toen een uurprijs |
| Stand van toestemming | **Manual** bij installatie en in de eerste weken. **Plan** bij groot werk | [Manual](https://code.claude.com/docs/en/desktop) laat elke wijziging eerst zien |
| **Bypass permissions** | Nooit | Haalt alle controles weg |
| Model | Het sterkste model bij installatie en moeilijk oordeel, Sonnet voor dagelijks werk | Betere afweging waar die telt |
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
