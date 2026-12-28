const { inspectProfile, catalog } = require("./scope.cjs");
const { start, FIRST } = require("./audit.cjs");
const { missing, unasked } = require("./blauwdruk.cjs");
const MAP =
  "Welke map wil je voor je organisatie openen? Je kunt ook eerst zonder map beginnen.";
// Hooguit twaalf vragen bij een nieuwe map en tien bij een bestaande. Een nieuwe vraag vervangt een oude.
const LIMIT = {
  question: "Wat mag niet iedereen in het bedrijf zien, en wat mag een AI bij jullie nooit lezen of doen?",
  rows: ["access", "policy"],
  after: "Zet access op samen als iedereen alles mag zien, en anders op apart. Zet de rest in policy.",
};
const READ = {
  question:
    "Hoe heet het bedrijf, en waar kan ik alvast over jullie lezen? Denk aan de website, een prijslijst of een afgeronde opdracht zonder namen.",
  rows: ["name", "about", "documents"],
  after:
    "Lees eerst zelf en vul name, about en eventueel brands in. Zet documents op gelezen of overslaan. Zoek je daarna nog wat zij leveren en aan wie, neem dat dan mee in de vraag over de keten.",
};
const JOB =
  "Welk werk daaruit wil je als eerste uit handen geven? Vertel hoe de laatste keer verliep.";
const GOOD =
  "Wie controleert het resultaat van dit werk, en waaraan ziet die persoon dat het goed is? Wat doen jullie hierin bewust anders dan anderen?";
const COUNT = {
  question:
    "Hoe vaak per week doen jullie dit, hoeveel tijd kost het per keer, en wanneer ben je tevreden? Een schatting is genoeg, dan zien we later wat het oplevert.",
};
// Kwaliteit als doel heeft een eigen maatstaf. Naar uren vragen past daar niet bij.
const quality = (p) => /vakgenoot|blinde proef|\bcijfer\b|\been (8|acht)\b/i.test(p.goal);
const GRADE = "Het doel is kwaliteit. Neem als maatstaf het laagste cijfer bij de blinde proef, met 8 als streefwaarde. ";
// Bij werk met prijzen moet vaststaan welke lijst geldt. Bij ander werk blijft dit een open punt.
const prices = (p) =>
  /prij[sz]|offert|tarie|calcul/i.test(JSON.stringify([p.goal, p.example, p.tasks, p.architecture?.chain])) && unasked(p).find((o) => o.field === "architecture.truth");
const APART =
  "Niet iedereen mag alles zien. Laat de eigenaar dat deel naar een eigen map met eigen rechten verplaatsen en houd het tot die tijd in niet-lezen.txt. Zie setup/organisatie.md.";
// Vat eerst het hele gesprek samen. Deze vraag haalt op wat niemand vroeg.
const CLOSE = {
  question: "Wat klopt hier niet, en wat had ik moeten vragen?",
  after: "Vat eerst alles samen, met je eigen aannames en wat nog open blijft. Zet bij een ja ook date op vandaag.",
};
const has = (v) => typeof v === "string" && !!v.trim();
const ask = (field, q, more) => ({ route: "nieuw", field, ...(typeof q === "string" ? { question: q } : q), ...more });
// Werk voor de agent. Wie dit aan de klant vraagt, maakt het gesprek onnodig lang.
const self = (field, next, more) => ({ route: "zelf", field, ...more, next: "Geen vraag aan de klant. " + next });
const design = ({ field, rows }) => ({
  route: "ontwerp",
  field,
  rows,
  next: "Geen vraag aan de klant. Werk nu het ontwerp uit volgens setup/ontwerp.md, toets het zelf en leg je keuzes met reden en alternatief vast.",
});
// Een bestaande inrichting krijgt dezelfde blauwdruk, met alleen de vragen die de map zelf niet beantwoordt.
function company(p) {
  require("./blauwdruk.cjs").validate(p.architecture);
  const talk = (...a) => ({ ...ask(...a), route: "bestaand" }),
    o = missing(p)[0];
  if (!has(p.goal)) return talk("goal", FIRST);
  if (!has(p.policy) || !p.access) return talk("policy", LIMIT);
  if (!has(p.name) || !has(p.about))
    return self("name", "Haal naam, aanbod en doelgroep uit de map of van de website en vul name, about en eventueel brands in. Vind je het nergens, vraag het dan.", { rows: ["name", "about"] });
  if (o?.question && o.field !== "architecture.continuity") return talk(o.field, o);
  if (prices(p)) return talk("architecture.truth", prices(p));
  if (!has(p.accept)) return talk("accept", GOOD, { after: "Zet het antwoord in de werkwijze van dat werk, bij de controle." });
  if (!has(p.baseline)) return quality(p) ? self("baseline", GRADE + "Zet dat in baseline.") : talk("baseline", COUNT);
  if (o?.question) return talk(o.field, o);
  if (!has(p.closing)) return talk("closing", CLOSE);
  const more = { ...(p.access === "apart" ? { rechten: APART } : {}), open: unasked(p) };
  if (o) return { ...design(o), ...more };
  return {
    route: "plan",
    ...more,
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
      next: "Geef elk team een eigen lege map met een eigen _voorstel/profiel.json. Zet daarin access op samen, want binnen een team mag iedereen alles zien. Voer daarna per team begeleid uit op die map. Neem niets van het ene team over in het profiel van het andere.",
    };
  const report = inspectProfile(p),
    open = missing(p),
    lack = (n) => open.find((o) => o.field === "architecture." + n),
    talk = (o) => ask(o.field, o);
  if (!has(p.goal)) return ask("goal", FIRST);
  if (p.access !== "samen" || !has(p.policy)) return ask("access", LIMIT);
  // Eerst lezen, dan pas vragen. Een voorstel dat iemand verbetert kost minder tijd dan een open vraag.
  if (!has(p.name) || !has(p.about) || (!p.sources?.length && !has(p.documents))) return ask("documents", READ);
  // Eerst het bedrijf, dan pas de taak. Zo dient elke taak het doel en past zij in de keten.
  if (lack("chain")) return talk(lack("chain"));
  if (!p.tasks?.length && !has(p.example)) return ask("example", JOB);
  if (!p.tasks?.length) {
    const choices = require("./werk.cjs").options(
      catalog.map((t) => ({ task: t.name, id: t.id })),
      p.example,
    );
    return self(
      "tasks",
      "Kies zelf de taak die dit werk oplevert en het doel dient. Staat zij niet in de catalogus, voeg haar dan toe aan custom volgens setup/vakrecept.md. Noem je keuze in de volgende vraag en zet ander werk uit de keten in later.",
      { suggestions: choices.map((t) => t.task).slice(0, 5) },
    );
  }
  for (const k of ["decisions", "risks"]) if (lack(k)) return talk(lack(k));
  if (prices(p)) return talk(prices(p));
  const gone = report.gaps.filter((g) => g.task),
    check = gone.filter((g) => ["owner", "accept"].includes(g.field));
  if (check.length)
    return ask("work", GOOD, {
      tasks: [...new Set(check.map((g) => g.task))],
      rows: ["owner", "accept", "notes"],
      after: "Eén vraag voor alle taken samen. Wat zij bewust anders doen, gaat naar notes. Is er niets, laat notes dan weg.",
    });
  if (gone.length)
    return self("work", "Vul input en output zelf in vanuit de keten en het voorbeeld, en leg ze voor bij de samenvatting.", {
      tasks: [...new Set(gone.map((g) => g.task))],
      rows: [...new Set(gone.map((g) => g.field))],
    });
  // Vakkennis is het werk van de architect. De specialist verbetert haar daarna.
  const deep = p.depth !== "later" && report.depth[0];
  if (deep)
    return self("vakkennis", "Onderzoek dit vak volgens setup/vakrecept.md en vul de onderdelen in bij custom. Kan het nu niet, zet dan depth op later. De taak blijft zichtbaar onvolledig.", {
      task: deep.task,
      missing: report.depth.filter((d) => d.task === deep.task).map(({ field, question }) => ({ field, question })),
    });
  if (p.baseline !== "overslaan" && !p.tasks.some((t) => p.work?.[t]?.measure)) return quality(p) ? self("measure", GRADE + "Zet dat bij work in measure en laat before weg.", { task: p.tasks[0] }) : ask("measure", COUNT, { task: p.tasks[0] });
  const care = lack("continuity");
  if (care?.question) return talk(care);
  if (!has(p.closing)) return ask("closing", CLOSE);
  if (care) return self(care.field, "Vul place in vanuit de locatie van de map en noem het in het voorstel.", { rows: care.rows });
  if (lack("choices")) return design(lack("choices"));
  if (report.gaps[0]) return self(report.gaps[0].field, "Zet date op de dag waarop de klant de samenvatting bevestigde.");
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
    open: report.unasked,
    next: "Toon het plan in gewone taal, met wat nog niet is gevraagd. Vraag daarna: “Mag ik precies deze inrichting aanmaken op de getoonde locaties, er zelf drie proefopdrachten mee doen en de werkwijze verbeteren als die tegenvallen?”",
  };
}
// Een opgeleverde map begint met werk. Onderhoud is één regel, nooit een tweede intake.
function workplace(dir) {
  try {
    const r = require("./ritme.cjs").rhythm(dir);
    return {
      tasks: r.value.map((v) => v.task),
      onderhoud: ["meting", "vragen", "uitbreiden", "geen"].includes(r.first.kind)
        ? null
        : r.first,
    };
  } catch (e) {
    return { onderhoud: { kind: "herstellen", action: e.message } };
  }
}
module.exports = { guide };
