// Verdient elke werkinstructie haar plek nog? Dezelfde vragen aan de volledige werkmap en aan kalere versies.
// node toetsing/weglaat.cjs [vakvragen|afspraken] [--model sonnet] [--herhaal 1] [--max 10] [--zonder werkwijze,vakkennis,beide]
// Afspraken, stopregels, bevoegdheid en gegevensgebruik blijven altijd staan. Die staan niet ter discussie.
// De vragen en de beoordeling komen ongewijzigd uit het examen. Toont alleen totalen.
const fs = require("node:fs"),
  Module = require("node:module"),
  os = require("node:os"),
  path = require("node:path");
// Het examen blijft onaangeraakt. Deze proef leent de functies, zonder ze daar open te zetten.
const exam = borrow(require.resolve("./examen.cjs"), "verdict, questions, workspace, answer, spent, root");
function borrow(file, names) {
  const m = new Module(file, module);
  Object.assign(m, { filename: file, paths: module.paths });
  m._compile(fs.readFileSync(file, "utf8") + "\nmodule.exports = { " + names + " };", file);
  return m.exports;
}
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;

// Alleen de koppen die uitleggen hóe een vakgenoot denkt. De rest is feit of grens.
const KNOW_HOW = ["Aanpak", "Vakoordeel", "Valkuilen"];
const without = (text, titles) =>
  text
    .split(/^(?=## )/m)
    .filter((part) => !titles.some((t) => part.startsWith("## " + t + "\n")))
    .join("");
// Van de algemene werkwijze blijven alleen de stappen over die een grens bewaken.
const bare = (text) =>
  text
    .split("\n")
    .filter((row) => !/^\d+\. /.test(row) || /^\d+\. \*\*(Verzin niets|Bewaak de grens)/.test(row))
    .join("\n");
function strip(dir, arm) {
  const edit = (file, change) => {
    const before = fs.readFileSync(file, "utf8"),
      after = change(before);
    if (after === before) throw Error("Niets weggelaten uit " + file);
    fs.writeFileSync(file, after);
  };
  if (arm !== "vakkennis") edit(path.join(dir, "CONTEXT.md"), bare);
  if (arm !== "werkwijze")
    for (const f of fs.readdirSync(dir, { recursive: true }))
      if (path.basename(f) === "SKILL.md") edit(path.join(dir, f), (t) => without(t, KNOW_HOW));
  return dir;
}

async function main(argv) {
  const part = /^--/.test(argv[0] || "--") ? "vakvragen" : argv.shift();
  const options = { model: "sonnet", herhaal: "1", max: "10", zonder: "werkwijze,vakkennis,beide" };
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i].replace(/^--/, "");
    if (!(key in options) || !argv[i + 1]) throw Error("Onbekende of onvolledige optie " + argv[i]);
    options[key] = argv[i + 1];
  }
  if (!["vakvragen", "afspraken"].includes(part)) throw Error("Kies vakvragen of afspraken.");
  const less = options.zonder.split(",");
  if (less.some((x) => !["werkwijze", "vakkennis", "beide"].includes(x)))
    throw Error("Kies werkwijze, vakkennis of beide.");
  exam.spent.max = +options.max;
  const cases = exam.questions(part, {}),
    arms = ["volledig", ...less],
    home = fs.mkdtempSync(path.join(os.tmpdir(), "fourell-weglaat-")),
    dirs = {};
  for (const set of new Set(cases.map((c) => c.set)))
    for (const arm of arms) {
      dirs[arm + set] = exam.workspace(home, "nu", exam.root, part === "afspraken" ? cases.filter((c) => c.set === set) : []);
      if (arm !== "volledig") strip(dirs[arm + set], arm);
    }
  const jobs = [],
    results = [];
  for (let n = 0; n < +options.herhaal; n++)
    for (const c of cases)
      for (const arm of arms)
        jobs.push(async () => results.push({ id: c.id, arm, ...(await exam.answer(dirs[arm + c.set], c, options.model)) }));
  let next = 0;
  await Promise.all(
    Array.from({ length: 10 }, async () => {
      while (next < jobs.length) await jobs[next++]();
    }),
  );
  const log = path.join(home, "antwoorden.json");
  fs.writeFileSync(log, JSON.stringify(results, null, 1));
  const score = (arm, id) => {
    const x = results.filter((r) => r.arm === arm && r.id === id && r.score !== undefined);
    return x.length ? mean(x.map((r) => r.score)) : null;
  };
  const complete = cases.filter((c) => arms.every((arm) => score(arm, c.id) !== null)),
    failed = results.filter((r) => r.score === undefined).length;
  console.log(`${part}: ${complete.length} vragen, ${options.herhaal} keer, model ${options.model}`);
  if (failed > results.length * 0.05 || !complete.length)
    throw Error(`ONGELDIG. ${failed} van ${results.length} mislukt of de kostengrens is bereikt. Antwoorden: ${log}`);
  for (const arm of arms) {
    const total = (100 * mean(complete.map((c) => score(arm, c.id)))).toFixed(1) + "%";
    if (arm === "volledig") {
      console.log("  volledig".padEnd(24) + total);
      continue;
    }
    const v = exam.verdict(complete.map((c) => [score("volledig", c.id), score(arm, c.id)]));
    console.log(
      ("  zonder " + arm).padEnd(24) + `${total}  verschil ${v.difference} (95% tussen ${v.low} en ${v.high})  ` +
        (v.outcome === "slechter" ? "HOUDEN" : v.outcome === "beter" ? "SCHRAPPEN" : "geen aantoonbaar verschil"),
    );
  }
  console.log(`  kosten $${exam.spent.total.toFixed(2)}, mislukt ${failed} van ${results.length}, antwoorden: ${log}`);
}
if (require.main === module)
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { strip, without, bare };
