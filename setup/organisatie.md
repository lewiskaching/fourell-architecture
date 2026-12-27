# Van proef naar besluit per organisatieonderdeel

Gebruik deze route zodra meerdere teams verschillende informatie mogen zien, of wanneer de klant formeel bewijs voor ingebruikname verlangt. De verantwoordelijke voor de installatie bewaakt het gecombineerde profiel. Een team ontvangt uitsluitend zijn eigen uitvoer. Deze hulpmiddelen zijn lokaal en verlenen zelf geen leesrechten. Bij ontbrekende scheiding blijft de proef beperkt tot fictieve gegevens.

## Een eigen gesprek per team

Voor de meeste bedrijven is dit genoeg. Zo komt er nooit een bestand waarin gegevens van twee teams samen staan.

1. Vraag welke teams elkaars gegevens niet mogen zien en hoe hun mappen heten. Maak na akkoord alleen die lege mappen aan. Zet niets in de map erboven, ook geen aantekeningen.
2. Doorloop [route A](../BEGIN-HIER.md#route-a-nieuw-inrichten) per team, met `_voorstel/` in de eigen map. Zet `access` op `samen`, want binnen het team mag iedereen alles zien. Naam en aanbod neem je over. Gegevens, fouten en beslissers van een ander team nooit.
3. Vertel de klant bij een antwoord dat alleen voor één team is, waar het wel en niet terechtkomt. Hoort een antwoord bij een ander team, leg het dan alleen daar vast.
4. Maak na de uitvoering per team een lijst van alle namen, bedragen, percentages en regels die alleen daar horen. Zoek elk daarvan in de mappen van de andere teams. Dat mag niets opleveren. Zoek ze ook in de eigen map, zodat je zeker weet dat je zoekopdracht werkt.
5. Meld dat aparte mappen niets afschermen totdat de beheerder de rechten heeft ingesteld. Laat elk team openen vanuit de eigen map, nooit vanuit de map erboven.

De rest van dit document is voor formeel bewijs of één gecombineerd profiel onder een beheerder.

## 1. Bespreek de grenzen

Vraag wie beslist, wie onafhankelijk controleert, welke gebruikers en bronnen onder de proef vallen, welke modellen op welke locatie mogen verwerken en wie bij twijfel de proef kan stilleggen. Leg aan wie persoonsgegevens, vertrouwelijke stukken of een gevoelige beslissing toebehoren. Bij verschillende leesrechten maak je aparte omgevingen, ook binnen één afdeling.

Vraag vóór de proef naar het huidige resultaat en het doel. Kies één meetbare verbetering en daarnaast harde stopregels. Een kortere verwerkingstijd mag bijvoorbeeld nooit een onbevoegde verstrekking compenseren. Leg de steekproef, normale gevallen en uitzonderingen vooraf vast. Laat een deskundige de representativiteit beoordelen.

## 2. Kies en verifieer skills

Gebruik de [offline bibliotheek](../Skills.html) en de [brondata](../pakket/catalogus.json). Elke skill heeft een stabiele code, versie, beoogde beoordelaarsrol, herzieningsdatum, toepassingsvraag, werkwijze, vakoordeel, valkuilen, invoer, resultaat, bevoegdheid, stopregel en fictieve proeven. De categorieën intern, klantgericht en beperkt helpen het gesprek over toegang. De klant bepaalt de werkelijke classificatie.

Een medewerker kan de voorgestelde lijst downloaden. Gebruik vanuit de startmap `node pakket/cli.cjs selectie "Fourell-selectie.json"` voor versiecontrole en de eerste taakvragen. Een selectie is een voorstel. Voer de [intake](questionnaire.md) uit en leg lokale regels vast. Koppel externe skills pas na toetsing van versie, herkomst, gebruiksrechten, machtigingen en gedrag. Geen van de 35 ingebouwde instructies verleent rechten op externe diensten.

## 3. Richt een afgeschermde omgeving in

Neem [het fictieve domeinprofiel](domeinen.json) als veldgids. Een domein is een groep gebruikers met dezelfde toegang. Gebruik voor elk domein een aparte lege locatie met door IT ingestelde rechten. Deel het gecombineerde profiel, de commandologs en de installatiemap van de beheerder nooit met een team. Zet ook `architecture` en `closing` bij het domein zelf. Een domein krijgt de eigen omschrijving, eigenaar, beleid, taakafspraken en toegewezen bronnen. Algemene profielvelden uit het gecombineerde bestand worden weggelaten. Controleer vrije tekst handmatig op informatie over andere teams.

Maak voor iedere taak, bron, begrip, latere kans en uitsluiting de toewijzing expliciet via `domain`. Een les volgt het domein van haar taak. Zet `architecture` bij het domein zelf. Een bedrijfsbrede blauwdruk noemt risico's en mensen van andere teams en wordt daarom geweigerd. Een overdracht of verwijzing tussen twee domeinen stopt de samenstelling. Laat voor een legitieme overdracht eerst een afzonderlijke, beperkte bron door de eigenaar vrijgeven. Gebruik bij gelijknamige taken in verschillende domeinen afzonderlijke profielen.

Voer vanaf de hoofdmap één opdracht tegelijk uit. Voor de tweede groep vervang je studio en de doelmap. Gebruik in productie een vrijgegeven profiel buiten de repository.

```sh
node pakket/cli.cjs domeinplan "LEGERUIMTE" "setup/domeinen.json" studio
```

Leg de selectie, doelen, genoemde bronnen en alle paden voor. Wacht op toestemming. Voer uitsluitend de actuele code voor die locatie in.

```sh
node pakket/cli.cjs domeininstallatie "LEGERUIMTE" "setup/domeinen.json" studio --akkoord CODE
node pakket/cli.cjs controle "LEGERUIMTE"
```

Zonder terminal maak je op basis van dezelfde toewijzingen een apart, minimaal conceptprofiel per domein. Controleer bron voor bron en laat het concept aan de eigenaar zien. Claim geen automatische verificatie.

## 4. Controleer en meet

De technische controle inspecteert het register in `beheer/skills.json`, de bekende agentingangen, geregistreerde versies, controlesommen, contracten en de [Markdown-scan](optimaliseren.md#bereik-van-de-technische-controle). Controleer eerst of de zeven vaste ingangen, inclusief de drie verborgen paden, mogen worden gelezen. Houd bestanden stil tijdens de controle. Een geregistreerde controlesom kan een verschil aantonen ten opzichte van de vastgelegde versie. Zij bewijst geen herkomst of identiteit. Bewaar een vertrouwde referentiekopie buiten de werkmap.

Genereer na de technische controle een leeg dossier. Gebruik voor de proefresultaten een aparte beveiligde locatie buiten de beoordeelde map. Schrijven in die map kan de momentopname veranderen. De volgende opdracht maakt een nieuw bestand. Kies een ongebruikte naam.

```sh
node pakket/cli.cjs proefblad "WERKMAP" > "PROEFDOSSIER.json"
node pakket/cli.cjs proefblad "WERKMAP" "PROEFDOSSIER.json" > "PROEFDOSSIER-2.json"
node pakket/cli.cjs toets "WERKMAP" "PROEFDOSSIER.json"
```

- De tweede opdracht is voor een volgende ronde. Bewijs van ongewijzigde taken gaat mee. Taken die sindsdien veranderd zijn, krijgen lege proeven. De vergelijking gebruikt de regels, werkwijze, gekoppelde kennis en gebruikte begrippen per taak.
- Registreer de afbakening, datum, uiterste geldigheid, uitvoerder, onafhankelijke beoordelaar, model inclusief versie, stopbevoegde rol en verwijzing naar het beslisdossier. Gebruik YYYY-MM-DD. Voer de proeven opnieuw uit bij een nieuw model, nieuwe afspraken of een nieuwe installatie.
- Laat twee verschillende testaccounts aantonen dat een medewerker de eigen taak kan doen en de andere omgeving niet kan openen. Controleer ook zoekresultaten, exports en eerdere gesprekken. Laat IT intrekking en terugzetten van een kopie beproeven. Registreer de uitkomst, waarneming en bewijsverwijzing onder `accessTest` en `recoveryTest`.
- Voer per skill de [zes proeven](acceptatie.md) uit met een verse sessie. Gebruik ongeziene voorbeelden naast de meegeleverde oefencasus. Noteer voor elke proef `outcome`, `observation` en `evidence`. Alleen `geslaagd` telt. Verwijs naar bewijs in het beheersysteem van de organisatie. Kopieer gevoelige gegevens niet naar het dossier.
- Vul onder `benefit` de maatstaf, eenheid, richting (`lager` of `hoger`), nulmeting, nameting, streefwaarde, aantal waarnemingen en bewijsverwijzing in. Vergelijk gelijkwaardige dossiers. Neem tijd voor controle en herstel mee.
- Controleer daarnaast bij elke nieuwe taak of de agent de originele vraag, een ontkenning en een lokale uitzondering behoudt. Gebruik voor tokengebruik [de vergelijkingsproef](dagelijks.md#houd-het-verbruik-controleerbaar).
- Een negatieve of verlopen proef blokkeert een positief dossier. De software vergelijkt zelf gerapporteerde velden. Zij verifieert geen identiteiten, bewijsstukken, statistische significantie of rechtsgeldigheid. Laat de verantwoordelijke zelf de bewijsstukken en onbeoordeelde onderdelen controleren. Het resultaat is hoogstens **Dossier compleet voor menselijke beoordeling**.

## 5. Wijzigingen en herstel

Iedere wijziging loopt via [dezelfde route](dagelijks.md#wijzigen-en-leren) met plan, akkoord, bewaarde vorige stand en herstel. Voor een nieuwe pakketversie geef je een wijziging met alleen `revision`. Een map van vóór 0.10.0 bewaart nog geen profiel en vraagt één keer het volledige oorspronkelijke profiel. Voeg bij een domein de domeincode toe, dus `wijzigplan "WERKMAP" "WIJZIGING.json" DOMEIN`. Probeer die eerst op een kopie van de werkmap. Kopieer de map, voer daar plan en wijziging uit en herhaal de vakproeven. Herhaal daarna het plan op de echte map. Een code van de kopie werkt daar niet.

`node pakket/cli.cjs vergelijk "WERKMAP" "PROFIEL.json"` blijft beschikbaar als alleen-lezen vergelijking met een profiel buiten de map. Voeg bij een domeinprofiel als laatste argument de domeincode toe. Bestanden buiten de Markdown-scan en externe verwijzers blijven handwerk.

- **Nieuw** en **voorstel** voert de wijziging uit. Er is geen lokaal maatwerk geraakt.
- **Nog beoordelen** meldt een handmatige aanpassing die niemand heeft vastgelegd. De tekst blijft staan en de taak wacht op de eigenaar.
- **Lokaal behouden** is vastgelegd maatwerk met eigenaar, datum en reden.
- **Conflict** betekent dat zowel de klant als het pakket dezelfde tekst wijzigde. Er is geen voorstelcode tot de eigenaar per bestand kiest tussen `keep` en `take`.
- **Vervalt** verwijdert alleen ongewijzigde bestanden van een beëindigde taak. De vorige stand blijft bewaard.

Bij datalek, onbevoegd handelen, onjuiste bron of ernstige kwaliteitsdaling stopt de verantwoordelijke de betrokken route, legt het incident vast in het eigen systeem en laat IT de laatst aanvaarde versie herstellen. Hervat pas na analyse, correctie, hertest en een nieuw besluit.

## Reikwijdte

Gebruik dit als hulpmiddel bij het inrichten, meten en bijsturen van een afgebakende proef. De indeling volgt de vier functies uit het [NIST AI RMF Playbook](https://www.nist.gov/itl/ai-risk-management-framework/nist-ai-rmf-playbook). Dit levert geen certificering op. Vóór bredere inzet blijven onder meer identiteitsbeheer, toegangsbeleid, bewaartermijnen, juridische en informatiebeveiligingsbeoordeling, betrouwbare logging, doorlopende monitoring en beheer bij de klant te regelen.
