# Het ontwerp

Voor de agent, na het gesprek en vóór het voorstel. Hier word je architect. Je zet antwoorden om in keuzes die je kunt uitleggen. De uitkomst is de blauwdruk, `kennis/architectuur.md`. Een nieuwe collega of een andere AI begrijpt daarmee over een jaar nog waarom de map zo is.

## Inputs

Het profiel uit [het interview](questionnaire.md), bij een bestaande map ook wat je daar zelf hebt gevonden.

## Process

1. **Begin bij het doel.** Schrijf in één zin wat er moet veranderen en waaraan je dat ziet. Dat is een getal, van hoeveel naar hoeveel, of kwaliteit met een eigen maatstaf, zoals een 8 of hoger bij een blinde proef. Elke taak die dat niet raakt, hoort in `later`.
2. **Zoek de knelplek in de keten.** Waar wacht werk het langst, wordt iets overgetypt of hangt alles aan één persoon? Daar begint het. Een snellere stap vóór de knelplek maakt de stapel ervoor alleen hoger.
3. **Kies de vorm.** Wat herhaalt zich in dit bedrijf: een klant, een project, een vakgebied, een processtap? Neem die eenheid als map. Bij een nieuwe inrichting is dat team en taak. Bij een bestaande map versterk je de vorm die er al is. Houd in beide gevallen drie lagen uit elkaar: vakkennis die elk bedrijf kan gebruiken, bedrijfskennis (merk, feiten, grenzen) en lopend werk. Bij tegenspraak gaat de opdrachtgever vóór het bedrijf en het bedrijf vóór het vak. Wet, stopregels en bevoegdheden gaan boven alle drie.
4. **Geef ieder feit één plek.** Loop de rijen van `truth` langs. Blijft het origineel in een ander programma, leg dan alleen vast waar het staat en wie het bijhoudt. Kopieer het niet.
5. **Zet elke rem op zijn plek.** Iedere rij van `risks` en `decisions` moet terugkomen in de werkwijze waar het misgaat, als stopregel of controle. Een rem die alleen in de blauwdruk staat, werkt niet. Maak van de duurste fout een proefgeval. Bij een nieuwe inrichting is dat een regel in `lessons` bij die taak, met de situatie als `example` en het juiste antwoord als `expected`. Noemt de vakkennis uit het pakket een rol die hier niet bestaat, zet dan in `notes` wie het bij dit bedrijf is.
6. **Geef de AI ruimte waar het kan.** Een AI die overal om toestemming vraagt, kost de klant tijd. Zet in `free` wat zij zelf afmaakt, en tot waar. Leg iedere rij naast `decisions` en `risks`. Botst zij, dan wint de rem.
7. **Pas de map aan op wie haar gebruikt.** Werken er meer mensen in, zet lopend werk dan per klant of project in een eigen bestand. Dan schrijven twee mensen niet over elkaar heen. Kan iemand bij de gedeelde map die niet alles mag zien, dan hoort dat deel er niet in.
8. **Haal kennis uit het ene hoofd.** Geef iedere rij van `expertise` een vorm: een vaste regel, een proefgeval of een gesprek met een datum. Vertrekt iemand binnenkort, zet dat dan vóór nieuwe taken.
9. **Ontwerp voor wat komt.** Zet bij iedere rij van `changes` wat er dan verandert in de map. Bouw het nog niet. Zorg alleen dat het straks op één plek te wijzigen is.
10. **Schrijf je keuzes op.** Twee tot vijf rijen in `choices`, met de reden en wat je niet hebt gekozen. Schrijf het zo dat iemand die het er niet mee eens is, je reden kan controleren.
11. **Kies de herziening.** Zet `continuity.review` op hooguit drie maanden na vandaag.

## Toets je eigen ontwerp

Probeer het onderuit te halen voordat de klant het ziet. Kom je er bij één vraag niet uit, pas het ontwerp dan aan.

- Kan ik van elke taak zeggen wat zij aan het doel verandert?
- Wat gebeurt er als de eigenaar morgen drie maanden weg is?
- Had deze map de duurste fout tegengehouden? Op welke plek precies?
- Wat gebeurt er als het aantal opdrachten verdubbelt, of de eerstvolgende verandering ingaat? Hoeveel plekken moet iemand dan aanpassen?
- Welk onderdeel kan weg zonder dat iemand het merkt? Haal het weg.
- Welke aanname van mij heeft niemand bevestigd? Noem die in het voorstel.

Kun je een tweede agent starten, geef die dan alleen de blauwdruk en deze vragen. Een lezer zonder voorgeschiedenis ziet gaten die jij niet meer ziet.

## Vorm

De keuring leest deze koppen terug. Gebruik ze letterlijk als je de blauwdruk met de hand schrijft. Een onderdeel zonder antwoord blijft staan met `[invullen]`.

```markdown
---
type: architectuur
bedrijf: "naam van het bedrijf"
gebruikers: "wie ermee werken"
plek: "één computer, gedeelde map of server"
eigenaar: "naam of rol"
vervanger: "een ander"
reservekopie: "waar de kopie staat"
herziening: "2027-03-25"
---
# Blauwdruk van BEDRIJF

## Richting
> Het doel, met het getal van nu en straks.

## Van eerste vraag tot resultaat
| Stap | Wie | Levert op | Waar het misgaat |

## Welke gegevens gelden
| Gegeven | Geldige plek | Wie past het aan |

## Wie beslist
| Besluit | Alleen door |

## Duurste fouten en de rem erop
| Fout | Rem |

## Wat de AI zelf mag afmaken
| Werk | Tot waar |

## Grens voor AI
## Nulmeting
## Woorden met een eigen betekenis

## Kennis die nu in één hoofd zit
| Wie | Wat | Hoe het wordt vastgelegd |

## Wat er verandert
| Wanneer | Wat | Gevolg voor deze map |

## Ontwerpkeuzes
| Keuze | Waarom | Niet gekozen |

## Continuïteit
## Zo groeit de map
```

In een Fourell-werkmap noemt `AGENTS.md` de vroegste herzieningsdatum van de blauwdruk en alle taken. Noem die aan de klant. `blindeproef`, `cijfer`, `zwakstepunt`, `vakproef`, `beoordelaar` en `hersteltest` komen pas in de kop als het echt is gebeurd. Is een onderdeel niet gevraagd, schrijf er dan `> Nog niet gevraagd.` onder. Dat mag bij de geldige gegevens, de vrije ruimte, de kennis in één hoofd en de veranderingen.

## Outputs

`architecture` in het profiel is volledig ingevuld. Bij een nieuwe inrichting maakt de installatie de blauwdruk er zelf van. Bij een bestaande map maak je haar met `node pakket/cli.cjs blauwdruk "PROFIEL.json" "MAP/_voorstel/nieuw/kennis/architectuur.md"`. Gebruik geen `>` van de terminal. Windows verminkt dan soms de letters.

De blauwdruk is voor iedereen in de map te lezen. Noem rollen waar een naam niet nodig is. Schrijf op wat iemand weet, nooit waarom iemand weg is.

Toon de klant het ontwerp in gewone taal, in hooguit twaalf regels: het doel, waar we beginnen en waarom daar, de remmen, wie de map bijhoudt en wat er later komt.

## Check

De klant herkent het bedrijf en is het eens met de keuzes. Elke rij van `risks` en `decisions` is terug te vinden in een werkwijze, afspraak of proefgeval, en iedere taak leest de geldige gegevens, de beslissers, de duurste fouten en de vrije ruimte mee. Daarna [de norm](norm.md).
