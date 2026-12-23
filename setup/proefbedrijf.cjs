// Alleen fictieve gegevens. Een aparte lege werkmap is verplicht.
const fs = require("node:fs");
const path = require("node:path");
const { propose, apply } = require("../pakket/cli.cjs");
const { check } = require("../pakket/beheer.cjs");

function demo(dir) {
  const p = structuredClone(require("./voorbeeld.json"));
  p.policy =
    "Fictieve oefengegevens. De gekozen agent mag voor de oefening het aangewezen rapport lokaal lezen. Alleen advies in de chat.";
  const source = p.sources[0];
  source.location = "raw/campagnes.md";
  source.title = "Proefrapport wintercampagne";
  source.status = p.claims[0].status = "bevestigd";
  p.claims[0].locator = "Proefrapport wintercampagne, paragraaf 1";
  const plan = propose(dir, p);
  apply(dir, p, plan.id);
  fs.mkdirSync(path.join(plan.root, "raw"));
  fs.writeFileSync(
    path.join(plan.root, source.location),
    `# Wintercampagne 2026

Fictief rapport voor het voorbeeldbureau. Campagneleider, 20 december 2026.

## 1. Meetregel
Een bevestigde verkoop is een gecontroleerde, betaalde order na verrekening van retouren. De conversies van het advertentieplatform zijn een aparte meting.

## 2. November
De totale advertentiekosten waren €840. Het platform rapporteerde 42 conversies. De campagneleider heeft 24 verkopen bevestigd na controle van de orderstatus.

## 3. December tot en met 19 december
Er is €360 uitgegeven. Het platform rapporteerde 18 conversies. Het orderoverzicht is nog niet gecontroleerd. De marge ontbreekt voor beide perioden.
`,
    { flag: "wx" },
  );
  return check(dir);
}
if (require.main === module) {
  const report = demo(process.argv[2]);
  console.log(
    report.technical
      ? "Proefbedrijf aangemaakt. Open de werkmap in een nieuwe chat."
      : report.problems,
  );
  if (!report.technical) process.exitCode = 2;
}
module.exports = { demo };
