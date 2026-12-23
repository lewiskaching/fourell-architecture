---
name: Fourell Architecture
description: Offline skillbibliotheek voor de intake.
colors:
  page: "#191b20"
  sidebar: "#1e2025"
  tab: "#22252a"
  ink: "#faf9f7"
  dim: "#b8bbc4"
  rule: "#383b42"
  control-border: "#54565c"
  accent: "#f1e77c"
  on-accent: "#181913"
  current: "#343530"
  chosen: "#41433a"
typography:
  headline:
    fontFamily: 'Manrope, "Segoe UI", sans-serif'
    fontSize: "2.6rem"
    fontWeight: 700
    lineHeight: 1.17
    letterSpacing: "-0.04em"
  body:
    fontFamily: 'Manrope, "Segoe UI", sans-serif'
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.58
rounded:
  control: "12px"
  dialog: "18px"
spacing:
  action: "10px 17px"
  row: "14px 15px"
components:
  button-add:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.control}"
    padding: "{spacing.action}"
  button-chosen:
    backgroundColor: "{colors.chosen}"
    textColor: "{colors.ink}"
  row-current:
    backgroundColor: "{colors.current}"
    rounded: "{rounded.control}"
    padding: "{spacing.row}"
  selection-dialog:
    backgroundColor: "{colors.tab}"
    rounded: "{rounded.dialog}"
---

# Fourell Architecture

## Overview

Impeccable plaatst de zoekresultaten naast één leesbaar dossier. Het dossier begint bij het besluit en het vakoordeel. Zo kunnen een afdelingshoofd en een vakspecialist samen de werkwijze, de stopregel en de verwachte testuitkomst beoordelen.

Design Taste Frontend bewaart de herkenbaarheid van Fourell met het bestaande woordmerk, Manrope en één geel accent. Het offline register gebruikt de SVG en het WOFF2-lettertype uit de app. Beide zijn ingesloten in `Skills.html`. Er zijn geen nieuwe rasterbeelden of externe bronnen nodig.

## Colors

Geel markeert de geopende titel, de actie ‘Toevoegen’, de toetsenbordfocus en ‘Wanneer stoppen?’. Een vinkje en het woord ‘Geselecteerd’ onderscheiden de keuze voor de intake van het geopende dossier.

## Typography

Beperk het dossier tot 71ch en de samenvatting tot 56ch. Geef de titel ruimte om af te breken. Gebruik cijfers met vaste breedte voor de selectieteller.

## Layout

Boven 760px scrollen de lijst en het dossier afzonderlijk. De lijst neemt 33% van de vensterbreedte in, begrensd tussen 340 en 485px. Op kleinere schermen vervangt het dossier de lijst. ‘Terug naar skills’ brengt de lezer terug. ‘Mijn selectie’ blijft bovenin bereikbaar.

## Elevation & Depth

Effen donkergrijze vlakken en dunne lijnen scheiden de leesgebieden. Alleen het selectievenster verduistert de achtergrond, zonder vervaging. Zo werkt het register ook zonder de glaslagen van de desktopapp.

## Shapes

Knoppen, velden en lijstregels delen dezelfde afronding. Het selectievenster heeft ruimere hoeken.

## Components

- Laat de titel het dossier openen, met de actie ernaast. Toon afdeling, beoordelaar, gegevenscategorie, status en herzieningsdatum direct onder de verwachte uitvoer.
- Gebruik alleen [Tabler Icons](bibliotheek/Tabler-LICENSE.txt) uit de reeks bovenaan de body van `pagina.html`. Teken geen eigen iconen en gebruik geen letters als icoon.
- Maak de startvraag herkenbaar aan een gele lijn. Sluit af met de fictieve proeven. Het juiste antwoord staat ingeklapt, zodat de specialist eerst zelf kan oordelen.
- Behoud de selectie bij filteren. Vertel in het selectievenster dat de lijst verdwijnt bij sluiten of vernieuwen.

## Do's and Don'ts

- Toon ‘Review vereist’ en schakel toevoegen uit zodra een skill opnieuw moet worden beoordeeld.
- Houd opslaan voor de intake en installeren gescheiden. Download alleen de lokale selectielijst.

## Starten en uitbreiden

Impeccable leidt de lezer van één concrete opdracht naar één volgende vraag. De optionele specialist staat pas na de proef in het dossier. Taste helpt de vaste typografie, het gele accent en de rustige leesvolgorde te behouden. Dit is een offline naslagwerk en een gesprek. We gebruiken geen landingspagina, rondleiding of extra animaties. In Markdown dragen koppen, echte voorbeeldvragen en relatieve links de navigatie.
