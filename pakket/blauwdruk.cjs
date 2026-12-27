// De blauwdruk legt vast hoe het bedrijf werkt, waarom de map zo is opgezet en hoe zij blijft kloppen.
// Eén vorm voor een nieuwe en een bestaande map. De keuring leest dezelfde koppen en velden terug.
const { realDate, today, names } = require("./scope.cjs");
const { line } = require("./onderdelen.cjs");
const text = (v) => typeof v === "string" && !!v.trim();
const MOST = 12, // ponytail: meer regels leest niemand. Splits dan de map.
  LONG = 300,
  TOTAL = 6000; // bytes. Iedere taak leest dit mee, dus lang is duur.
// need: zonder deze velden zegt een regel niets. Een lege lijst betekent: gevraagd, niets bekend.
// open: verandert het ontwerp zelden. Blijft zichtbaar open tot een opdracht het nodig heeft.
const PARTS = {
  chain: {
    title: "Van eerste vraag tot resultaat",
    cols: { step: "Stap", owner: "Wie", output: "Levert op", friction: "Waar het misgaat" },
    need: ["step", "owner"],
    question:
      "Neem één echte opdracht en loop hem met me door, van de eerste vraag van de klant tot de betaling. Wie doet wat, en waar blijft iets liggen of wordt het overgetypt?",
  },
  truth: {
    title: "Welke gegevens gelden",
    cols: { what: "Gegeven", where: "Geldige plek", owner: "Wie past het aan" },
    need: ["what", "where"],
    open: "Zeggen twee bronnen iets anders, vraag dan welke geldt voordat je een van beide gebruikt.",
    question:
      "In welke programma's en lijsten staan jullie klanten, prijzen en planning? Zeggen er twee iets anders, welke geldt dan, en wie past die aan?",
  },
  decisions: {
    title: "Wie beslist",
    cols: { what: "Besluit", who: "Alleen door" },
    need: ["what", "who"],
    question:
      "Welke beslissingen mag alleen jij of een vaste collega nemen? Noem ook het bedrag of de grens waarboven dat geldt.",
  },
  risks: {
    title: "Duurste fouten en de rem erop",
    cols: { what: "Fout", guard: "Rem" },
    need: ["what", "guard"],
    question:
      "Welke fout heeft jullie tot nu toe het meest gekost, en waaraan had iemand hem eerder kunnen zien?",
  },
  free: {
    title: "Wat de AI zelf mag afmaken",
    cols: { what: "Werk", limit: "Tot waar" },
    need: ["what"],
    open: "Werk tot die tijd alles uit tot en met een concept.",
    question:
      "Wat mag de AI gewoon afmaken zonder eerst te vragen, en waarover hoeft zij zich bij jullie geen zorgen te maken?",
  },
  expertise: {
    title: "Kennis die nu in één hoofd zit",
    cols: { who: "Wie", what: "Wat", plan: "Hoe het wordt vastgelegd" },
    need: ["who", "what"],
    open: "Loopt werk vast op iemand die er niet is, leg diens kennis dan vast als regel.",
    question:
      "Als één collega morgen drie maanden wegvalt, bij wie heb je dan het grootste probleem? Wat weet die persoon dat nergens staat?",
  },
  changes: {
    title: "Wat er verandert",
    cols: { when: "Wanneer", what: "Wat", effect: "Gevolg voor deze map" },
    need: ["what"],
    open: "Vraag dit bij de eerstvolgende herziening.",
    question:
      "Wat verandert er de komende twee jaar in het bedrijf? Denk aan mensen, vestigingen, aanbod en programma's.",
  },
  choices: {
    title: "Ontwerpkeuzes",
    cols: { choice: "Keuze", why: "Waarom", instead: "Niet gekozen" },
    need: ["choice", "why"],
    // Geen vraag aan de klant. Dit is het werk van de architect.
    question: null,
  },
};
const KEEP = {
  users: "gebruikers",
  place: "plek",
  owner: "eigenaar",
  deputy: "vervanger",
  backup: "reservekopie",
  restored: "hersteltest",
  tested: "vakproef",
  reviewer: "beoordelaar",
  review: "herziening",
  // De blinde proef door twee andere AI's, vóór de oplevering. Zie setup/acceptatie.md.
  trial: "blindeproef",
  grade: "cijfer",
  weak: "zwakstepunt",
};
const NONE = "ontbreekt"; // er was geen tweede agent, met de reden in weak
// Deze onderwerpen komen vaak terloops langs. Een losse opmerking is nog geen antwoord op de vraag.
const HEARD = ["truth", "decisions", "risks", "free", "expertise", "changes"],
  ALWAYS = ["decisions", "risks"];
const CARE = {
  users: "Wie gaan er met deze map werken, en met welke AI: Claude, ChatGPT of Gemini?",
  owner: "Wie houdt haar bij?",
  deputy: "Wie neemt dat over bij ziekte of vakantie?",
  backup: "Waar staat de reservekopie?",
  // Dit ziet de agent zelf aan de locatie.
  place: "",
};

function validate(a) {
  if (a === undefined) return;
  const wrong = (why) => {
    throw Error("Controleer architecture. " + why);
  };
  if (!a || typeof a !== "object" || Array.isArray(a)) wrong("Verwacht een object.");
  for (const k of Object.keys(a))
    if (!PARTS[k] && !["continuity", "asked"].includes(k))
      wrong("Onbekend onderdeel " + k + ". Kies uit " + [...Object.keys(PARTS), "continuity", "asked"].join(", ") + ".");
  if (a.asked !== undefined && (!Array.isArray(a.asked) || a.asked.some((k) => !HEARD.includes(k))))
    wrong("asked is een lijst met onderdelen uit " + HEARD.join(", ") + ".");
  for (const [k, { cols, need }] of Object.entries(PARTS)) {
    if (a[k] === undefined) continue;
    const fields = Object.keys(cols);
    if (!Array.isArray(a[k]) || a[k].length > MOST) wrong(k + " is een lijst van hooguit " + MOST + " regels.");
    a[k].forEach((row, i) => {
      const own = row && typeof row === "object" ? row : {},
        bad = [...need.filter((f) => !text(own[f])), ...Object.entries(own).filter(([f, v]) => !fields.includes(f) || (v !== "" && !text(v)) || v.length > LONG).map(([f]) => f)];
      if (bad.length || own !== row)
        wrong(
          "Regel " + (i + 1) + " in " + k + (bad.length ? ", veld " + [...new Set(bad)].join(" en ") : "") + ". De velden zijn " + fields.join(", ") + ", met tekst van hooguit " + LONG +
            " tekens. Verplicht: " + need.join(" en ") + ". Laat een ander onbekend veld weg.",
        );
    });
  }
  if (Buffer.byteLength(daily({ architecture: a })) > TOTAL)
    wrong("truth, decisions, risks en free gaan bij iedere taak mee en zijn samen te lang. Kort de regels in en houd per onderdeel de belangrijkste over.");
  const c = a.continuity;
  if (c === undefined) return;
  if (!c || typeof c !== "object" || Array.isArray(c)) wrong("continuity is een object.");
  const bad = Object.entries(c).filter(([f, v]) => !KEEP[f] || !text(v) || v.length > LONG).map(([f]) => f);
  if (bad.length)
    wrong("continuity, veld " + bad.join(" en ") + ". De velden zijn " + Object.keys(KEEP).join(", ") + ", met tekst tussen aanhalingstekens van hooguit " + LONG + " tekens, ook bij een cijfer.");
  if (c.grade !== undefined && c.grade !== NONE && !(/^\d+([.,]\d)?$/.test(c.grade) && +c.grade.replace(",", ".") >= 1 && +c.grade.replace(",", ".") <= 10))
    wrong("grade is het laagste cijfer van de blinde proef als tekst, van 1 tot en met 10, of " + NONE + " als er geen tweede agent was.");
  if ((c.grade !== undefined || c.trial !== undefined || c.weak !== undefined) && !(c.grade && c.weak && (c.trial || c.grade === NONE)))
    wrong("Een blinde proef vraagt trial (de datum), grade (het laagste cijfer) en weak (het zwakste punt). Was er geen tweede agent, zet dan grade op " + NONE + " en de reden in weak.");
  for (const f of ["restored", "tested", "review", "trial"])
    if (c[f] !== undefined && !realDate(c[f])) wrong(f + " is een datum als 2027-03-31.");
  for (const f of ["restored", "tested", "trial"])
    if (c[f] > today()) wrong(f + " is de datum waarop dit echt is gedaan en ligt niet in de toekomst.");
}
// Alleen vragen wat nog ontbreekt. Zonder vraag vult de agent het zelf in.
const care = (rows) => ({
  field: "architecture.continuity",
  question: rows.map((f) => CARE[f]).filter(Boolean).join(" "),
  rows,
  after: "Vul place zelf in vanuit de locatie: één computer, een gedeelde map zoals OneDrive of SharePoint, of een server. Zet de AI in tools.",
});
// Wat nog niet is besproken, in de volgorde van het gesprek.
function missing(p) {
  const a = p.architecture || {},
    c = a.continuity || {};
  // De keuzes komen als laatste. Ze volgen uit alle antwoorden.
  return ["chain", ...ALWAYS, "continuity", "choices"]
    .filter((k) =>
      k === "continuity"
        ? !Object.keys(CARE).every((f) => text(c[f]))
        : // Zonder keten of keuze is er geen ontwerp. Bij de rest mag het antwoord "niets" zijn.
          a[k] === undefined ||
          (["chain", "choices"].includes(k) && !a[k].length) ||
          (ALWAYS.includes(k) && a[k].length > 0 && !a.asked?.includes(k)),
    )
    .map((k) =>
      k === "continuity"
        ? care(Object.keys(CARE).filter((f) => !text(c[f])))
        : {
            field: "architecture." + k,
            question: PARTS[k].question,
            rows: Object.keys(PARTS[k].cols),
            // Al iets gehoord of gelezen? Leg dat voor en vraag wat er nog bij hoort.
            ...(a[k]?.length && ALWAYS.includes(k) ? { known: a[k], after: "Zet " + k + " in architecture.asked" } : {}),
          },
    );
}
// Wat bewust niet is gevraagd. Staat zichtbaar open in de map en komt in het onderhoud één voor één terug.
const unasked = (p) =>
  Object.entries(PARTS)
    .filter(([k, x]) => x.open && p.architecture?.[k] === undefined)
    .map(([k, x]) => ({ field: "architecture." + k, title: x.title, question: x.question }));
const OPEN = "> Nog niet gevraagd. ";
function table(k, rows) {
  const { title, cols, open } = PARTS[k],
    f = Object.keys(cols);
  return [
    "## " + title,
    "",
    ...(rows?.length
      ? [
          "| " + Object.values(cols).join(" | ") + " |",
          "|" + " --- |".repeat(f.length),
          ...rows.map((r) => "| " + f.map((x) => line(r[x] || (PARTS[k].need.includes(x) ? "[invullen]" : ""))).join(" | ") + " |"),
        ]
      : [rows ? "> Besproken. Hier is niets bekend." : open ? OPEN + open : "Nog niet vastgelegd."]),
    "",
  ];
}
// Deze vier horen bij iedere taak. In een nieuwe map staan ze daarom bij het gegevensgebruik.
const DAILY = ["truth", "decisions", "risks", "free"];
const FREE =
  "Werk dit helemaal af zonder tussentijds om toestemming te vragen en meld wat je deed. Het blijft een concept. Een stopregel, een bevoegdheid en de tabel met beslissers gaan altijd voor. Versturen, betalen, boeken, publiceren en verwijderen doet een mens.";
const daily = (p) =>
  DAILY.flatMap((k) =>
    p.architecture?.[k] || (p.architecture && PARTS[k].open)
      ? [
          ...table(k, p.architecture[k]),
          ...(k === "decisions" && p.architecture[k].length ? ["Noemt een werkwijze een andere rol, dan geldt deze tabel.", ""] : []),
          ...(k === "risks" && p.architecture[k].length ? ["Raakt een opdracht zo'n fout, pas dan eerst de rem toe en noem haar in je antwoord.", ""] : []),
          ...(k === "free" && p.architecture[k]?.length ? [FREE, ""] : []),
        ]
      : [],
  )
    .join("\n")
    .trim();

// split: de dagelijkse tabellen staan al bij het gegevensgebruik.
const note = (title, v) => (text(v) ? ["## " + title, "", "> " + line(v), ""] : []);
function blueprint(p, split = false) {
  const a = p.architecture || {},
    c = a.continuity || {},
    who = (v, none) => (text(v) ? line(v.trim().replace(/\.$/, "")) : none);
  return [
    "---",
    "type: architectuur",
    ...Object.entries(KEEP).filter(([f]) => text(c[f])).map(([f, nl]) => nl + ": " + JSON.stringify(c[f].replace(/\s+/g, " ").trim())),
    ...(text(p.name) ? ["bedrijf: " + JSON.stringify(names({ name: p.name })[0] || line(p.name))] : []),
    ...(p.brands?.length ? ["merken: " + JSON.stringify(p.brands.map((b) => b.replace(/[\s,]+/g, " ").trim()).join(", "))] : []),
    "---",
    "# Blauwdruk" + (text(p.name) ? " van " + line(p.name) : ""),
    "",
    "Hoe het bedrijf werkt, waarom deze map zo is opgezet en hoe zij blijft kloppen. Lees dit als je nieuw bent of de opzet wilt veranderen. Voor dagelijks werk " +
      (split ? "is het niet nodig." : "zijn alleen de geldige gegevens, de beslissers en de duurste fouten nodig."),
    "",
    "## Richting",
    "",
    text(p.goal) ? "> " + line(p.goal) : "Nog niet vastgelegd.",
    "",
    ...table("chain", a.chain),
    ...(split
      ? ["## Gegevens, besluiten en remmen", "", "Welke gegevens gelden, wie beslist, wat de duurste fouten waren en wat de AI zelf mag afmaken, staat bij [gegevensgebruik](gebruik.md). Iedere taak leest dat mee.", ""]
      : [
          ...DAILY.flatMap((k) => table(k, a[k])),
          ...note("Grens voor AI", p.policy),
          ...note("Nulmeting", p.baseline === "overslaan" ? "" : p.baseline),
          ...note("Woorden met een eigen betekenis", (p.glossary || []).map((g) => g.term + ": " + g.meaning).join("; ")),
        ]),
    ...["expertise", "changes", "choices"].flatMap((k) => table(k, a[k])),
    "## Continuïteit",
    "",
    "- **Gebruik.** " + who(c.users, "[invullen]") + ". De map staat hier: " + who(c.place, "[invullen]") + ". Wie bij die plek kan, kan alles lezen. Pas een bestand nooit met twee mensen tegelijk aan.",
    "- **Bijhouden.** " + who(c.owner, "[invullen]") + " houdt deze map bij. Bij afwezigheid neemt " + who(c.deputy, "[invullen]") + " het over.",
    "- **Reservekopie.** " + who(c.backup, "[invullen]") + ". Zet ieder jaar één keer een kopie terug op een andere plek en open haar. Een kopie die nooit is teruggezet, is geen zekerheid.",
    ...(c.grade
      ? [
          "- **Blinde proef.** " +
            (c.grade === NONE
              ? "Niet gedaan. "
              : "Op " + c.trial + " deed een nieuwe AI drie opdrachten van één zin en beoordeelde een andere AI die. Laagste cijfer: " + line(c.grade) + ". Zwakste punt: ") +
            line(c.weak).replace(/\.?$/, ".") +
            " Dit is geen oordeel van een vakspecialist.",
        ]
      : []),
    "- **Andere AI.** De map is gewone tekst. Claude, ChatGPT en Gemini lezen haar allemaal vanuit AGENTS.md. Stap je over, dan verhuist zij mee.",
    "- **Iedere maand.** Vraag de AI: “Doe het onderhoud van deze map.” Rond de ene handeling af die zij noemt. Loopt dit als geplande taak zonder toezicht, dan leest zij alleen en doet zij één voorstel.",
    "- **Bij een verandering hierboven.** Pas eerst deze blauwdruk aan en daarna de map.",
    ...(split
      ? ["", "Het volledige onderhoud staat in [het ritme](../beheer/ritme.md)."]
      : [
          "",
          "Bij onderhoud loopt de AI deze punten langs. Zij noemt alleen het eerste punt dat aandacht vraagt.",
          "",
          "1. Is de herzieningsdatum voorbij? Loop de blauwdruk met de eigenaar na en spreek een nieuwe datum af. Zet die ook in AGENTS.md.",
          "2. Verandert er binnen twee maanden iets uit de tabel hierboven? Bespreek wat dat voor de map betekent.",
          "3. Is er het afgelopen jaar geen kopie teruggezet? Laat dat nu doen en leg de datum vast.",
          "4. Zijn er correcties van de expert die nog niet in een werkwijze staan? Verwerk ze met zijn of haar akkoord.",
          "5. Werkt elke verwijzing, en staat ieder feit nog op één plek?",
          "6. Heeft een vakspecialist het afgelopen jaar een echte uitkomst beoordeeld?",
          "7. Staat er in deze map nog “Nog niet gevraagd”? Stel daarvan één vraag en leg het antwoord vast.",
          "8. Is er een nieuw AI-model? Probeer opnieuw wat eerder niet lukte. Schrap een werkinstructie als het resultaat zonder haar even goed is. Stopregels en bevoegdheden blijven staan.",
        ]),
    "",
    "## Zo groeit de map",
    "",
    "- Nieuw werk krijgt pas een plek als het terugkomt, een eigenaar heeft en iemand het resultaat controleert.",
    "- Drie lagen blijven gescheiden. Vakkennis is herbruikbaar en noemt dit bedrijf niet. Bedrijfskennis is het merk, de feiten en de grenzen. Lopend werk staat los van beide.",
    "- Bij tegenspraak gaat de opdrachtgever vóór het bedrijf en het bedrijf vóór het vak. Wet, stopregels en bevoegdheden gaan boven alle drie.",
    "- Eén map doet één ding. Een feit staat op één plek en andere plekken verwijzen ernaar.",
    "- Vervallen werk gaat uit het zicht en blijft terug te vinden. Originelen worden nooit herschreven.",
    "- Wijzigt een ontwerpkeuze, zet dan de nieuwe keuze met de reden in de tabel. Zo hoeft niemand haar opnieuw uit te vinden.",
  ].join("\n");
}
module.exports = { PARTS, KEEP, NONE, validate, missing, unasked, daily, blueprint };
