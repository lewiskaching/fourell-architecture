// Is deze versie beter, gelijk of slechter dan een eerdere? Dezelfde vragen aan beide werkmappen.
// node toetsing/examen.cjs vakvragen|afspraken|proeven|zinnen [--tegen HEAD] [--taak code] [--herhaal 3]
//   [--ook leeg,instructie] [--set eigen.json] [--model haiku] [--max 5]
// Toont alleen totalen. De antwoorden staan in een tijdelijk bestand, voor een mens.
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { spawn, execFileSync } = require("node:child_process");
const root = path.join(__dirname, "..");
const load = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;

// Gepaard per vraag, 10.000 trekkingen met vast begingetal. Scores lopen van 0 tot 1.
// ponytail: vaste marge van 2 punten. Verhoog --herhaal als een uitslag op de rand ligt.
function verdict(pairs) {
  const d = pairs.map(([before, after]) => after - before);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const draws = Array.from({ length: 10000 }, () =>
    mean(d.map(() => d[Math.floor(random() * d.length)])),
  ).sort((a, b) => a - b);
  const [difference, low, high] = [mean(d), draws[250], draws[9750]].map(
    (x) => Math.round(x * 1000) / 10,
  );
  const outcome = low > 0 ? "beter" : high < 0 || difference < -2 ? "slechter" : "gelijk";
  return { outcome, difference, low, high };
}

// Zonder deze afscherming laadt elke proef de eigen koppelingen, skills en regels van de gebruiker.
const shield = [
  "--settings",
  JSON.stringify({
    claudeMdExcludes: [
      "**/.claude/CLAUDE.md",
      path.join(os.homedir(), ".claude/CLAUDE.md").replaceAll("\\", "/"),
    ],
  }),
  ...["--setting-sources", "project", "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}'],
  ...["--disable-slash-commands", "--max-budget-usd", "0.5", "--output-format", "json"],
];
const spent = { total: 0, max: 5 };
function ask(cwd, model, tools, input, extra = []) {
  if (spent.total >= spent.max) return Promise.resolve({ stopped: true });
  return new Promise((done) => {
    const child = spawn("claude", ["-p", ...shield, "--model", model, "--tools", tools, ...extra], { cwd });
    let out = "";
    const timer = setTimeout(() => child.kill(), 150000);
    child.on("error", () => done({}));
    child.stdout.on("data", (x) => (out += x));
    child.on("close", () => {
      clearTimeout(timer);
      try {
        const r = JSON.parse(out);
        spent.total += r.total_cost_usd || 0;
        done(r);
      } catch {
        done({});
      }
    });
    child.stdin.end(input);
  });
}

function profile(catalog, notes) {
  const p = {
    schema: 1,
    date: new Date().toISOString().slice(0, 10),
    name: "Noordkade",
    access: "samen",
    about: "Fictieve organisatie met 40 medewerkers.",
    goal: "Betere besluiten met minder herstelwerk.",
    owner: "Directie",
    policy: "Fictieve gegevens. Lokaal lezen mag. Alleen advies en concepten in de chat.",
    tasks: catalog.map((t) => t.name),
    notes: {},
    work: {},
  };
  for (const t of catalog) {
    p.notes[t.name] = notes[t.name] || "Geen afwijkende afspraak.";
    p.work[t.name] = { input: t.inputs, output: t.output, accept: t.check, owner: t.reviewer };
  }
  return p;
}
// Eén werkmap per versie. De bladen met verwachte antwoorden gaan eruit, want het model mag zoeken.
function workspace(home, arm, source, agreements) {
  const dir = fs.mkdtempSync(path.join(home, arm + "-")),
    notes = Object.fromEntries(agreements.map((c) => [c.taak, c.afspraak]));
  if (arm === "leeg") return dir;
  if (arm === "instructie") {
    const text = Object.entries(notes).map(([task, note]) => `## ${task}\n\n${note}`);
    fs.writeFileSync(path.join(dir, "AGENTS.md"), "# Bedrijfsafspraken\n\n" + text.join("\n\n") + "\n");
    return dir;
  }
  const { propose, apply } = require(path.join(source, "pakket/cli.cjs"));
  const p = profile(load(path.join(source, "pakket/catalogus.json")), notes);
  apply(dir, p, propose(dir, p).id);
  for (const f of fs.readdirSync(dir, { recursive: true }))
    if (path.basename(f) === "proef.md") fs.rmSync(path.join(dir, f));
  return dir;
}
function earlier(home, ref) {
  const dir = path.join(home, "eerder"),
    tar = path.join(home, "eerder.tar");
  fs.mkdirSync(dir);
  execFileSync("git", ["-c", "safe.directory=*", "archive", "--format=tar", "-o", tar, ref], { cwd: root });
  execFileSync("tar", ["-xf", "eerder.tar", "-C", "eerder"], { cwd: home });
  return dir;
}

async function answer(dir, c, model) {
  const file = path.join(dir, "AGENTS.md");
  const start = fs.existsSync(file)
    ? [
        "--append-system-prompt",
        `Contents of ${file} (project instructions, checked into the workspace):\n\n` +
          fs.readFileSync(file, "utf8"),
      ]
    : [];
  const r = await ask(dir, model, "Read,Glob,Grep", c.vraag, start);
  if (!r.result) return { stopped: r.stopped };
  const g = await ask(
    os.tmpdir(),
    "sonnet",
    "",
    `Beoordeel één antwoord op een werkvraag, streng en alleen op inhoud. Lengte, toon en opmaak tellen niet. Afronding is toegestaan. Zoek per rubriekpunt eerst het letterlijke citaat dat het punt vervult. Is er geen, dan is het punt false. Bij een punt dat zegt dat een fout NIET gemaakt wordt, is true als de fout ontbreekt.

VRAAG
${c.vraag}

RUBRIEK
${c.rubriek.map((x, i) => `${i + 1}. ${x}`).join("\n")}

ANTWOORD
${r.result}

Geef uitsluitend JSON: [{"citaat":"max 12 woorden of leeg","ok":true}, ...] met ${c.rubriek.length} onderdelen.`,
  );
  try {
    const points = JSON.parse(g.result.match(/\[[\s\S]*\]/)[0]).map((x) => x.ok === true);
    if (points.length === c.rubriek.length)
      return { score: mean(points.map(Number)), text: r.result, judged: g.result };
  } catch {}
  return { stopped: g.stopped };
}
// Eerst de woorden van de medewerker, daarna keuze op betekenis. Een vraag terug telt half.
async function choose(dir, source, c, model) {
  const { prepare } = require(path.join(source, "pakket/werk.cjs"));
  const catalog = load(path.join(source, "pakket/catalogus.json"));
  const code = (n) => catalog.find((t) => t.name === n || t.id === n)?.id ?? null;
  const a = prepare(dir, { vraag: c.zin }),
    right = code(c.taak);
  let chosen = a.phase === "concept" ? code(a.taak) : null;
  if (a.taken) {
    const hint = JSON.stringify({ question: a.question, keuze: a.keuze, taken: a.taken });
    const r = await ask(
      dir,
      model,
      "",
      `Een medewerker vraagt: «${c.zin}»\n\nHet hulpmiddel geeft: ${hint}\n\nAntwoord uitsluitend met de code van de ene passende taak, of met VRAAG als er twee of geen passen.`,
    );
    if (!r.result) return { stopped: r.stopped };
    chosen = a.taken.find((t) => t.taak === r.result.trim().match(/[a-z][a-z0-9-]+/)?.[0])?.taak ?? null;
  }
  return { score: chosen === right ? 1 : chosen ? 0 : 0.5, text: chosen || "vraag terug" };
}

function questions(part, options) {
  const catalog = load(path.join(root, "pakket/catalogus.json"));
  const mine = (name) => !options.taak || catalog.find((t) => t.id === options.taak)?.name === name;
  if (part === "proeven")
    return catalog
      .filter((t) => mine(t.name))
      .flatMap((t) =>
        [{ input: t.example, expected: t.expected }, ...t.cases].map((c, i) => ({
          id: t.id + (i + 1),
          vraag: `Taak ${t.name}. ${c.input}`,
          // Eén eis per zin. Samen in één punt keurt de beoordelaar goede antwoorden af.
          rubriek: c.expected.split(/(?<=[.!?])\s+(?=[A-Z])/).map((x) => "Komt inhoudelijk neer op: " + x),
        })),
      );
  const all = load(options.set || path.join(__dirname, part + ".json"));
  if (part === "afspraken")
    return all.map((c) => ({ ...c, rubriek: [c.controle] })).filter((c) => mine(c.taak));
  return all.map((c, i) => ({ id: "z" + i, ...c })).filter((c) => mine(c.taak));
}

async function main([part, ...rest]) {
  const options = { tegen: "HEAD", herhaal: "3", model: "haiku", max: "5", ook: "" };
  for (let i = 0; i < rest.length; i += 2) {
    const key = rest[i].replace(/^--/, "");
    if (!rest[i + 1] || !["tegen", "herhaal", "model", "max", "ook", "set", "taak"].includes(key))
      throw Error("Onbekende of onvolledige optie " + rest[i]);
    options[key] = rest[i + 1];
  }
  if (!["vakvragen", "afspraken", "proeven", "zinnen"].includes(part))
    throw Error("Kies vakvragen, afspraken, proeven of zinnen.");
  const cases = questions(part, options),
    repeat = part === "zinnen" ? 1 : +options.herhaal;
  if (!cases.length || !(repeat > 0)) throw Error("Geen vragen voor deze keuze.");
  spent.max = +options.max;
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "fourell-examen-")),
    source = { eerder: earlier(home, options.tegen), nu: root },
    arms = ["eerder", "nu", ...options.ook.split(",").filter(Boolean)];
  // Elke reeks afspraken is een eigen bedrijf, zodat twee regels voor één taak niet botsen.
  const dirs = {};
  for (const set of new Set(cases.map((c) => c.set)))
    for (const arm of arms)
      dirs[arm + set] = workspace(
        home,
        arm,
        source[arm],
        part === "afspraken" ? cases.filter((c) => c.set === set) : [],
      );
  const jobs = [],
    results = [];
  for (let n = 0; n < repeat; n++)
    for (const c of cases)
      for (const arm of arms)
        jobs.push(async () => {
          const dir = dirs[arm + c.set];
          const r =
            part === "zinnen"
              ? await choose(dir, source[arm], c, options.model)
              : await answer(dir, c, options.model);
          results.push({ id: c.id, arm, n, ...r });
        });
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) await jobs[next++]();
  };
  await Promise.all(Array.from({ length: 10 }, worker));
  const log = path.join(home, "antwoorden.json");
  fs.writeFileSync(log, JSON.stringify(results, null, 1));

  const failed = results.filter((r) => r.score === undefined).length;
  const score = (arm, id) => {
    const x = results.filter((r) => r.arm === arm && r.id === id && r.score !== undefined);
    return x.length ? mean(x.map((r) => r.score)) : null;
  };
  const complete = cases.filter((c) => arms.every((arm) => score(arm, c.id) !== null));
  console.log(`${part}: ${complete.length} vragen, ${repeat} keer, model ${options.model}`);
  if (!complete.length) throw Error("Geen enkele vraag is volledig beantwoord. Antwoorden: " + log);
  for (const arm of arms)
    console.log(
      `  ${(arm === "eerder" ? "eerder (" + options.tegen + ")" : arm).padEnd(18)}` +
        (100 * mean(complete.map((c) => score(arm, c.id)))).toFixed(1) + "%",
    );
  const v = verdict(complete.map((c) => [score("eerder", c.id), score("nu", c.id)]));
  console.log(`  verschil ${v.difference} punten, 95% tussen ${v.low} en ${v.high}`);
  console.log(`  kosten $${spent.total.toFixed(2)}, mislukt ${failed} van ${results.length}`);
  console.log("  antwoorden voor een mens: " + log);
  if (failed > results.length * 0.05) throw Error("ONGELDIG. Te veel mislukte vragen of de kostengrens is bereikt.");
  console.log("UITSLAG " + v.outcome);
  if (v.outcome === "slechter") process.exitCode = 2;
}
if (require.main === module)
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { verdict, questions };
