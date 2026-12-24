const { inspectProfile, catalog } = require("./scope.cjs");
const { start, FIRST } = require("./audit.cjs");
const MAP =
  "Welke map wil je voor je organisatie openen? Je kunt ook eerst zonder map beginnen.";

// De klant praat met de agent. Een opgeslagen profiel is zelf het hervatpunt.
// Een streepje als map betekent dat het gesprek alvast zonder werkmap loopt.
function guide(dir, given) {
  const p = given || {};
  if (!dir) return { route: "map", question: MAP };
  const loose = dir === "-";
  if (!loose) {
    const route = start(dir);
    if (route.route === "werkplek") return { ...route, ...workplace(dir) };
    // Met een profiel gaat het om vakgenoten naast wat er al staat.
    if (route.route === "bestaand" && !given) return route;
  }
  if (p.domains || p.access === "apart")
    return {
      route: "domeinen",
      question: "Met welk afgeschermd team beginnen we?",
      guide: "setup/organisatie.md",
    };
  const report = inspectProfile(p);
  const next = (field, question, task) => ({
    route: "nieuw",
    field,
    task,
    question,
  });
  if (!p.tasks?.length && !p.example?.trim()) return next("example", FIRST);
  if (p.access !== "samen")
    return next(
      "access",
      "Mag iedereen die deze werkmap opent alle informatie daarin zien, of zijn aparte werkmappen nodig?",
    );
  if (!p.tasks?.length) {
    const choices = require("./werk.cjs").options(
      catalog.map((t) => ({ task: t.name, id: t.id })),
      p.example,
    );
    return {
      ...next(
        "tasks",
        "Welke werkzaamheden uit dit voorbeeld wil je nu inrichten?",
      ),
      suggestions: choices.map((t) => t.task).slice(0, 5),
    };
  }
  const gap = report.gaps.find((g) => g.field === "policy");
  if (gap) return next(gap.field, gap.question);
  if (!p.sources?.length && p.documents !== "overslaan")
    return next(
      "documents",
      "Wil je een website, merkhandboek of voorbeeld delen, of slaan we dat over?",
    );
  const missing = report.gaps.find((g) => g.field !== "date");
  if (missing) return next(missing.field, missing.question, missing.task);
  // Diepgang, nulmeting en uitsluitingen maken het beter. Overslaan mag, vergeten niet.
  const deep = p.depth !== "later" && report.depth[0];
  if (deep) return next(deep.field, deep.question, deep.task);
  if (p.baseline !== "overslaan" && !p.tasks.some((t) => p.work?.[t]?.measure))
    return next(
      "measure",
      "Hoeveel tijd kost dit nu per keer, of hoe vaak moet het over? Een schatting is genoeg, dan zien we later wat het oplevert.",
      p.tasks[0],
    );
  if (!p.later && !p.excluded)
    return next(
      "later",
      "Welk ander werk komt hierna in aanmerking, of wil je bewust buiten deze inrichting houden?",
    );
  const date = report.gaps[0];
  if (date) return next(date.field, date.question);
  if (loose)
    return {
      route: "map",
      question: "In welke lege map mag de werkomgeving straks komen?",
    };
  return {
    route: "voorstel",
    tasks: p.tasks,
    warnings: report.warnings,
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
