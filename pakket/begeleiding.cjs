const { inspectProfile, catalog } = require("./scope.cjs");
const { start, FIRST } = require("./audit.cjs");
const { missing } = require("./blauwdruk.cjs");
const MAP =
  "Welke map wil je voor je organisatie openen? Je kunt ook eerst zonder map beginnen.";
const JOB =
  "Welk werk daaruit wil je als eerste uit handen geven? Vertel hoe de laatste keer verliep.";

const LIMIT =
  "Wat mag niet iedereen in het bedrijf zien, en wat mag een AI bij jullie nooit lezen?";
const GOOD =
  "Wie controleert het resultaat van jullie belangrijkste werk, en waaraan ziet die persoon dat het goed is?";
const COUNT =
  "Hoe vaak per week doen jullie dit, hoeveel tijd kost het per keer, en wanneer ben je tevreden? Een schatting is genoeg, dan zien we later wat het oplevert.";
const WHO = [
  "name",
  "Hoe heet het bedrijf, wat leveren jullie en aan wie?",
  "Vul name en about in. Staat het antwoord al in de map of op de website, neem het dan zelf over en sla deze vraag over.",
];
// Wat al is gezegd, legt de agent voor in plaats van het opnieuw te vragen.
const DERIVE = "Volgt het antwoord al uit wat hier staat, vul het dan zelf in en sla deze vraag over.";
const APART =
  "Niet iedereen mag alles zien. Laat de eigenaar dat deel naar een eigen map met eigen rechten verplaatsen en houd het tot die tijd in niet-lezen.txt. Zie setup/organisatie.md.";
const WORDS =
  "Welk woord betekent bij jullie iets anders dan een buitenstaander denkt? Bijvoorbeeld wat precies telt als klant, order of klaar.";
// Vat eerst het hele gesprek samen. Deze vraag haalt op wat niemand vroeg.
const CLOSE = "Wat klopt hier niet, en wat had ik moeten vragen?";

const ask = (field, question, task) => ({ route: "nieuw", field, task, question });
const design = ({ field, rows }) => ({
  route: "ontwerp",
  field,
  rows,
  next: "Geen vraag aan de klant. Werk nu het ontwerp uit volgens setup/ontwerp.md, toets het zelf en leg je keuzes met reden en alternatief vast.",
});
// Een bestaande inrichting krijgt dezelfde blauwdruk, met alleen de vragen die de map zelf niet beantwoordt.
function company(p) {
  require("./blauwdruk.cjs").validate(p.architecture);
  if (!p.goal?.trim()) return { ...ask("goal", FIRST), route: "bestaand" };
  const talk = (field, question, more) => ({ ...ask(field, question), ...more, route: "bestaand" }),
    open = missing(p),
    o = open[0];
  if (!p.name?.trim() || !p.about?.trim()) return talk(WHO[0], WHO[1], { after: WHO[2] });
  if (!p.policy?.trim() || !p.access)
    return talk("policy", LIMIT, { after: "Zet access op samen als iedereen alles mag zien, en anders op apart." });
  if (o?.question && o.field !== "architecture.continuity") return talk(o.field, o.question, o);
  if (!p.accept?.trim()) return talk("accept", GOOD, { after: "Zet het antwoord in de werkwijze van dat werk, bij de controle." });
  if (!p.baseline?.trim()) return talk("baseline", COUNT);
  if (!p.glossary) return talk("glossary", WORDS);
  if (o?.question) return talk(o.field, o.question, o);
  if (!p.closing?.trim()) return talk("closing", CLOSE);
  const rights = p.access === "apart" ? { rechten: APART } : {};
  if (o) return { ...design(o), ...rights };
  return {
    route: "plan",
    ...rights,
    next: "Leg het plan voor volgens setup/optimaliseren.md. Neem de blauwdruk en de herzieningsdatum in AGENTS.md als eigen punt op.",
  };
}

// De klant praat met de agent. Een opgeslagen profiel is zelf het hervatpunt.
// Een streepje als map betekent dat het gesprek alvast zonder werkmap loopt.
function guide(dir, given) {
  const p = given || {};
  if (!dir) return { route: "map", question: MAP };
  const loose = dir === "-";
  if (!loose) {
    const route = start(dir);
    if (route.route === "werkplek") return { ...route, ...workplace(dir) };
    // De map zelf blijft leidend. Alleen wat daar niet in staat, wordt nog gevraagd.
    if (["bestaand", "ingericht"].includes(route.route)) return given ? company(p) : route;
  }
  if (p.domains || p.access === "apart")
    return {
      route: "domeinen",
      question: "Met welk afgeschermd team beginnen we?",
      guide: "setup/organisatie.md",
    };
  const report = inspectProfile(p);
  if (!p.goal?.trim()) return ask("goal", FIRST);
  if (p.access !== "samen")
    return ask("access", LIMIT);
  // Eerst het bedrijf, dan pas de taak. Zo dient elke taak het doel en past zij in de keten.
  const open = missing(p),
    lack = (...names) => open.find((o) => names.some((n) => o.field === "architecture." + n)),
    talk = (o) => ({ ...ask(o.field, o.question), ...o });
  const gap = report.gaps.find((g) => g.field === "policy");
  if (gap) return ask(gap.field, gap.question);
  // Eerst lezen, dan pas vragen. Een voorstel dat iemand verbetert kost minder tijd dan een open vraag.
  if (!p.sources?.length && p.documents !== "overslaan")
    return ask(
      "documents",
      "Waar kan ik alvast over jullie lezen? Denk aan de website, een prijslijst of een afgeronde opdracht zonder namen. Overslaan mag.",
    );
  if (!p.name?.trim() || !p.about?.trim()) return { ...ask(WHO[0], WHO[1]), after: WHO[2] };
  if (lack("chain")) return talk(lack("chain"));
  if (!p.tasks?.length && !p.example?.trim()) return ask("example", JOB);
  if (!p.tasks?.length) {
    const choices = require("./werk.cjs").options(
      catalog.map((t) => ({ task: t.name, id: t.id })),
      p.example,
    );
    return {
      ...ask(
        "tasks",
        "Ik stel voor dat we hiermee beginnen. Klopt dat, of hoort er nog iets bij?",
      ),
      after: "Kies zelf de best passende taak en noem haar in de vraag.",
      suggestions: choices.map((t) => t.task).slice(0, 5),
    };
  }
  const wide = lack("truth", "decisions", "risks", "free", "expertise", "changes");
  if (wide) return talk(wide);
  const gone = report.gaps.find((g) => g.field !== "date");
  if (gone) return ask(gone.field, gone.question, gone.task);
  // Diepgang, nulmeting en uitsluitingen maken het beter. Overslaan mag, vergeten niet.
  const deep = p.depth !== "later" && report.depth[0];
  if (deep)
    return {
      ...ask(deep.field, deep.question, deep.task),
      ...({
        stop: { known: p.work?.[deep.task]?.accept, after: DERIVE },
        boundary: { known: p.architecture?.decisions, after: DERIVE },
      }[deep.field] || {}),
    };
  if (p.baseline !== "overslaan" && !p.tasks.some((t) => p.work?.[t]?.measure))
    return ask("measure", COUNT, p.tasks[0]);
  if (!p.glossary) return ask("glossary", WORDS);
  if (lack("continuity")) return talk(lack("continuity"));
  if (!p.later && !p.excluded)
    return ask(
      "later",
      "Welk ander werk komt hierna in aanmerking, of wil je bewust buiten deze inrichting houden?",
    );
  if (!p.closing?.trim()) return ask("closing", CLOSE);
  if (lack("choices")) return design(lack("choices"));
  const date = report.gaps[0];
  if (date) return ask(date.field, date.question);
  if (loose)
    return {
      route: "map",
      question: "In welke lege map mag de werkomgeving straks komen?",
    };
  return {
    route: "voorstel",
    tasks: p.tasks,
    warnings: [
      ...report.warnings,
      ...(p.architecture?.risks?.length && !p.lessons?.length
        ? ["Van de duurste fout is nog geen proefgeval gemaakt. Leg haar als les vast bij de taak waar zij hoort."]
        : []),
    ],
    depth: report.depth,
    next: "Toon het plan in gewone taal en vraag “Mag ik precies deze inrichting aanmaken op de getoonde locaties?”",
  };
}
// Een opgeleverde map begint met werk. Onderhoud is één regel, nooit een tweede intake.
function workplace(dir) {
  try {
    const r = require("./ritme.cjs").rhythm(dir);
    return {
      tasks: r.value.map((v) => v.task),
      onderhoud: ["meting", "uitbreiden", "geen"].includes(r.first.kind)
        ? null
        : r.first,
    };
  } catch (e) {
    return { onderhoud: { kind: "herstellen", action: e.message } };
  }
}
module.exports = { guide };
