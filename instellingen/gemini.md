# Gemini instellen

Nagekeken in de documentatie van Google op 24 december 2026.

## Het programma

Gebruik **Antigravity** op Windows 10 of nieuwer of op Mac. Dat opent een lokale map en leest [AGENTS.md vanzelf](https://antigravity.google/docs/customization-discovery/). De gewone Gemini-app kan in de Europese Economische Ruimte [geen lokale mappen koppelen](https://gemini.google/release-notes/). De oude Gemini CLI is voor persoonlijke abonnementen [gestopt](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/).

Of de zakelijke Team-abonnementen in Nederland te koop zijn, hebben we niet kunnen bevestigen. Controleer dat vóór een toezegging aan de klant.

## Per persoon

| Instelling | Stand | Waarom |
| --- | --- | --- |
| Map | De hoofdmap van de klant als project | Regels in submappen [laden niet vanzelf](https://antigravity.google/docs/customization-discovery/) |
| **Settings → Permissions → Permission preset** | **Request Review** | [Turbo](https://antigravity.google/docs/permissions/) nooit gebruiken |
| **Settings → General → Interface Layout** | **Knowledge Work** | Rustiger scherm. Alleen bij persoonlijke accounts |
| **Settings → Account → Enable Telemetry** | Uit | Anders kan Google [gesprekken gebruiken en bekijken](https://antigravity.google/docs/settings/) |
| [Model](https://antigravity.google/docs/models/) | Het sterkste beschikbare model op **High** bij installatie, een sneller model dagelijks | Betere afweging waar die telt |
| `AGENTS.md` in de persoonlijke map `.gemini` | [De persoonlijke instructie](instructie.md) | Geldt voor iedere map |

**Let op.** Ook met Request Review past Antigravity bestanden binnen de klantmap [aan zonder te vragen](https://antigravity.google/docs/learn/knowledge-work/). Zorg daarom eerst voor een reservekopie. Onze regels vragen om een akkoord, maar dat is een afspraak en geen slot.

Gebruikt iemand ook de Gemini-app met een persoonlijk account, zet dan onder **Settings → Gemini History** het vinkje bij **Chat content** [uit](https://support.google.com/gemini/answer/13278892). Dat staat standaard aan.

## Plugins en koppelingen

Je vindt ze onder **Plugins → Marketplace**. Nuttig voor kantoorwerk zijn Gmail, Calendar, Drive, Docs en Sheets. Begin met één koppeling die een ingerichte taak echt gebruikt. Installeer bij een klant niet de GitHub-plugin. Die voegt een opdrachtprogramma toe dat niet nodig is.

## Rechten

Voeg onze repository niet toe aan het project. Dat geeft [ook schrijfrecht](https://antigravity.google/docs/projects/). Zet onder **Tool permissions** `read_file` met het pad van de repository op **Allow** en `write_file` met hetzelfde pad op **Deny**. Dit volgt uit de documentatie en is nog niet door ons bij een klant beproefd.

## Goed om te weten

- `GEMINI.md` in onze map verwijst naar `AGENTS.md`. Antigravity leest beide.
- Gesprekken worden niet onthouden. Leg een blijvende correctie vast in de werkmap.
- Begin groot werk met `/plan`.
