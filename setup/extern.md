# Externe skills

De zes onderstaande verwijzingen zijn op 21 december 2026 vergeleken met hun GitHub-bron. De links pinnen de aangetroffen commit. De licentie is die van de repository op die commit. Beoordeel aanvullende voorwaarden voor meegeleverde onderdelen apart.

| Skill | Gebruik | Versie | Licentie |
| --- | --- | --- | --- |
| [icm-architect](https://github.com/RinDig/icm-architect/blob/8bc2f5610d3843b3ffa31a142effe6b6337fef3c/SKILL.md) | architectuur | `8bc2f5610` | [MIT](https://github.com/RinDig/icm-architect/blob/8bc2f5610d3843b3ffa31a142effe6b6337fef3c/LICENSE) |
| [grill-me](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity/grill-me/SKILL.md) | intake | `6634aff34` | [MIT](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/LICENSE) |
| [grilling](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity/grilling/SKILL.md) | intake | `6634aff34` | [MIT](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/LICENSE) |
| [handoff](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity/handoff/SKILL.md) | overdracht | `6634aff34` | [MIT](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/LICENSE) |
| [impeccable](https://github.com/pbakaus/impeccable/blob/cd6468b3fa292d0c1625ebf275e0221d14858b77/.agents/skills/impeccable/SKILL.md) | webdesign | `cd6468b3f` | [Apache-2.0](https://github.com/pbakaus/impeccable/blob/cd6468b3fa292d0c1625ebf275e0221d14858b77/LICENSE) |
| [design-taste-frontend](https://github.com/leonxlnx/taste-skill/blob/bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb/skills/taste-skill/SKILL.md) | webdesign | `bada7b70e` | [MIT](https://github.com/leonxlnx/taste-skill/blob/bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb/LICENSE) |

## Wat is gecontroleerd?

De repository, het bestandspad, de skillnaam, de Git-identificatie van de ingang en het licentiebestand. De [machinaal leesbare lijst](../pakket/extern.json) staat los van de ingebouwde taakskills. De externe projecten zijn kandidaten. De lijst installeert niets en zegt niets over geschiktheid voor een specifiek bedrijf.

## Selectie en beheer

1. Controleer of de agent de skill al heeft. Grill Me gebruikt Grilling. Impeccable heeft verschillende uitgaven per agent. De verwijzing hier hoort bij de variant onder `.agents`.
2. Beoordeel in een aparte, goedgekeurde testomgeving de gekozen commit, bijbehorende bestanden, scripts, gevraagde machtigingen en mogelijke netwerkacties. Gebruik voor de proef alleen fictieve voorbeelden. Geef geen toegang tot klantdata.
3. Controleer desgewenst een lokale ingang met `node pakket/cli.cjs extern handoff "PAD/NAAR/SKILL.md"`. Dit leest alleen het aangewezen bestand, voert niets uit en vergelijkt de exacte bytes met de Git-identificatie. Ook afwijkende regeleinden kunnen een verschil geven. Controle van de ingang bewijst niets over andere bestanden, veiligheid of auteurschap.
4. Laat de verantwoordelijke bron, versie, licentie, werking en toegestane gegevens vastleggen. Installeer alleen na toestemming via de door de organisatie beheerde route. Leg een herstelbare vorige versie vast.
5. Herhaal de proef wanneer bron, versie, model of agent verandert. Laat de verantwoordelijke besluiten over vrijgave, intrekking en hertest. Als een uitbreiding ontbreekt, volg je de interne werkwijze en benoem je de beperking.
