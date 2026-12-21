const { inspectProfile, catalog } = require("./scope.cjs");
const { start } = require("./audit.cjs");

// De klant praat met de agent. Een opgeslagen profiel is zelf het hervatpunt.
function guide(dir, p = {}) {
  if (!dir)
    return {
      route: "map",
      question: "Welke map wil je voor je organisatie openen?",
    };
  const route = start(dir);
  if (route.route !== "nieuw") return route;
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
  if (!p.tasks?.length && !p.example?.trim())
    return next("example", route.question);
  if (p.access !== "samen")
    return next(
      "access",
      "Mag iedereen in deze werkmap dezelfde informatie zien, of zijn aparte werkmappen nodig?",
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
  const missing = report.gaps.find((g) => g.field !== "date") || report.gaps[0];
  if (missing) return next(missing.field, missing.question, missing.task);
  return {
    route: "voorstel",
    tasks: p.tasks,
    warnings: report.warnings,
    next: "Toon het plan en vraag de verantwoordelijke akkoord op de precieze inhoud en locatie.",
  };
}
module.exports = { guide };
