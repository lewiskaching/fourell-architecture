# ChatGPT instellen

Nagekeken in de documentatie van OpenAI op 24 december 2026.

## Het programma

Gebruik de ChatGPT-app op de computer, onderdeel **Codex**. Codex leest [AGENTS.md uit de geopende map](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Of het chatgedeelte dat ook doet, staat niet vast. De browser en de telefoon kunnen niet bij lokale bestanden. Voor een bedrijf past Business.

Eigen GPT's zijn op 11 december 2026 [gestopt](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq). Bouw daar niets meer op.

## Per persoon

| Instelling | Stand | Waarom |
| --- | --- | --- |
| Map | De hoofdmap van de klant als **primary folder** | Codex zoekt [niet hoger](https://learn.chatgpt.com/docs/agent-configuration/agents-md) als er geen versiebeheer is |
| Toestemming, onder het berichtveld | **Ask for approval** | De app begint op [Approve for me](https://learn.chatgpt.com/docs/permission-modes). Daar beoordeelt een AI in plaats van jij |
| **Full access** | Nooit | Haalt de afscherming weg |
| [Model](https://learn.chatgpt.com/docs/model-selection) | Het aanbevolen model. Denkniveau **High** bij installatie, **Medium** dagelijks | Betere afweging waar die telt |
| **Settings → Personalization → Custom instructions** | [De persoonlijke instructie](instructie.md) | Gratis en Go 1.500 tekens, [andere 5.000](https://help.openai.com/en/articles/8096356-chat-preferences-for-chatgpt) |
| `AGENTS.md` in de persoonlijke map `.codex` | Dezelfde instructie | Geldt in Codex voor iedere map |
| **Enable Codex memories** | Uit laten | [Vaste regels](https://learn.chatgpt.com/docs/customization/memories) horen in de map |
| Webzoeken in Codex | Standaardstand laten staan | Live zoeken alleen als een taak het vraagt |
| **Settings → Data controls → Improve the model for everyone** | Uit bij een persoonlijk abonnement | [Business en hoger](https://help.openai.com/en/articles/5722486-how-your-data-is-used) trainen standaard niet |

Geef bij een persoonlijk account geen duim omhoog of omlaag bij bedrijfswerk. Daarmee kan het gesprek alsnog worden gebruikt.

## Voor de beheerder

Beheer plugins onder **Admin console → Plugins**. Zet daar klaar [wat iedereen nodig heeft](https://learn.chatgpt.com/docs/enterprise/apps-and-connectors).

## Plugins en koppelingen

Begin met één of twee koppelingen die een ingerichte taak echt gebruikt, bijvoorbeeld Google Drive, SharePoint, Gmail of Outlook. Laat verzenden en wijzigen altijd vragen.

## Rechten

Voeg onze repository **niet** toe met **Add folder**. ChatGPT mag bestanden in een toegevoegde map [ook wijzigen](https://learn.chatgpt.com/docs/projects). Geef het pad in de startzin. Vraagt Codex toestemming om te lezen, geef die dan. Weiger schrijven buiten de klantmap.

## Goed om te weten

- Codex laadt samen hooguit 32 KiB aan `AGENTS.md`. Onze map blijft daar ruim onder.
- Een `AGENTS.override.md` vervangt `AGENTS.md` in dezelfde map. Verwijder zo'n bestand als het er per ongeluk staat.
- Een goede opdracht noemt [doel, context, grenzen en wanneer het klaar is](https://learn.chatgpt.com/guides/best-practices).
- Op Windows kan de afscherming één keer om beheerdersrechten vragen.
