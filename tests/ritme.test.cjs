const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { run, propose, apply } = require("../pakket/cli.cjs");
const { rhythm, agenda } = require("../pakket/ritme.cjs");
const { template, assess } = require("../pakket/beheer.cjs");
const { scan } = require("../pakket/audit.cjs");
const { generate, inspectProfile } = require("..");
const today = "2026-12-22";
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "Fourell ritme "));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function example() {
  const p = structuredClone(require("../setup/voorbeeld.json"));
  p.sources[0].status = p.claims[0].status = "bevestigd";
  p.sources[0].review = "2099-01-01";
  p.architecture.continuity.restored = "2026-12-21";
  return p;
}
function setup(t, p) {
  const dir = temp(t);
  apply(dir, p, propose(dir, p).id);
  return dir;
}
const measure = { name: "Tijd per weekrapport", unit: "minuten", direction: "lager", before: 90, target: 45 };

test("Onderhoud noemt één eerste handeling en rangschikt op urgentie", (t) => {
  const p = example();
  p.later = [{ task: "SEO", why: "Klanten vinden ons niet" }];
  const dir = setup(t, p);
  let r = rhythm(dir, today);
  assert.equal(r.first.kind, "meting");
  assert.deepEqual(r.overdue, []);
  assert.equal(r.next.task, "SEO");
  r = rhythm(dir, "2027-04-20");
  assert.equal(r.first.kind, "herzien");
  assert.ok(r.overdue.some((x) => x.id === "boekhouding"));
  fs.appendFileSync(path.join(dir, "teams/studio/drukproef/afspraken.md"), "los");
  assert.equal(rhythm(dir, today).first.kind, "vastleggen");
  assert.equal(run(["onderhoud", dir]).first.kind, "vastleggen");
});

test("Waarde wordt per taak vergeleken met de nulmeting en nooit verzonnen", (t) => {
  const p = example();
  p.work.Advertenties.measure = { ...measure, results: [{ date: "2026-12-20", value: 50, samples: 4 }] };
  for (const name of ["Boekhouding", "Drukproef"]) p.work[name].measure = { ...measure, results: [] };
  const dir = setup(t, p),
    r = rhythm(dir, today);
  const ads = r.value.find((v) => v.task === "Advertenties");
  assert.equal(ads.change, -40);
  assert.equal(ads.target, "nog niet gehaald");
  assert.equal(r.value.find((v) => v.task === "Drukproef").target, "nog niet gemeten");
  for (const bad of [{ direction: "omhoog" }, { before: "90" }, { results: [{ date: "2026-12-20", value: 1, samples: 0 }] }]) {
    const q = example();
    q.work.Advertenties.measure = { ...measure, ...bad };
    assert.throws(() => inspectProfile(q), /meting/i);
  }
});

test("Veel lessen bij één taak leidt tot het advies om samen te voegen", (t) => {
  const p = example();
  p.lessons = Array.from({ length: 8 }, (_, i) => ({
    id: "les-" + i,
    date: "2026-12-20",
    owner: "Campagneleider",
    task: "Advertenties",
    situation: "Geval " + i,
    rule: "Regel " + i,
  }));
  const r = rhythm(setup(t, p), today);
  assert.equal(r.first.kind, "samenvoegen");
  assert.equal(r.lessons.Advertenties, 8);
});

test("De eigen agenda krijgt een geldig herinneringsbestand zonder bedrijfsinhoud", (t) => {
  const dir = setup(t, example()),
    ics = agenda(dir, today);
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.match(ics, /RRULE:FREQ=MONTHLY/);
  assert.equal(ics.split("BEGIN:VEVENT").length, ics.split("END:VEVENT").length);
  assert.ok(ics.split("\r\n").every((l) => Buffer.byteLength(l) <= 75));
  assert.doesNotMatch(ics, /Voorbeeldbureau|campagnekosten|Goedgekeurde map/);
});

test("De klantmap noemt datum, waarborgen, kansen en een start voor de medewerker", () => {
  const p = example();
  p.later = [{ task: "SEO", why: "Klanten vinden ons niet" }];
  p.excluded = [{ task: "Salarisverwerking", why: "Ligt bij het administratiekantoor" }];
  const files = generate(p);
  assert.match(files["AGENTS.md"], /Eerstvolgende herziening: 2027-03-\d\d/);
  assert.match(files["beheer/kansen.md"], /SEO[\s\S]*Salarisverwerking/);
  assert.match(files["beheer/waarborgen.md"], /techniek/i);
  assert.match(files["beheer/waarborgen.md"], /mens/i);
  assert.match(files["START.md"], /Advertenties[\s\S]*Drukproef/);
  const settings = JSON.parse(files[".claude/settings.json"]);
  assert.ok(settings.permissions.ask.includes("mcp__*"));
  assert.equal(settings.permissions.allow, undefined);
});

test("Eén feit kan bij meer taken horen en blijft op één plek staan", (t) => {
  const p = example();
  p.work.Boekhouding.sources = ["meetplan"];
  p.claims[0].tasks = ["Advertenties", "Boekhouding"];
  delete p.claims[0].task;
  const dir = setup(t, p),
    { texts, summary } = scan(dir);
  assert.deepEqual(summary.findings, []);
  assert.equal([...texts.keys()].filter((f) => f.startsWith("kennis/wiki/")).length, 1);
  for (const task of ["marketing/advertenties", "financien/boekhouding"])
    assert.match(texts.get("teams/" + task + "/CONTEXT.md"), /wiki\/bevestigde-verkoop\.md/);
  p.work.Boekhouding.sources = [];
  assert.throws(() => generate(p), /niet toegewezen/);
});

test("Na een les blijven de proeven van ongewijzigde taken geldig", (t) => {
  const dir = setup(t, example()),
    home = temp(t),
    old = template(dir);
  for (const r of old.results)
    Object.assign(r, { outcome: "geslaagd", evidence: "map A", observation: "Fictief" });
  const file = (name, data) => {
    const f = path.join(home, name);
    fs.writeFileSync(f, JSON.stringify(data));
    return f;
  };
  const patch = file("w.json", {
    revision: { date: today, owner: "Studio", reason: "Les uit proef" },
    lessons: [{ task: "Drukproef", situation: "Vouw", rule: "Meet na vouwen." }],
  });
  run(["wijzig", dir, patch, "--akkoord", run(["wijzigplan", dir, patch]).id]);
  const next = run(["proefblad", dir, file("oud.json", old)]);
  const open = next.results.filter((r) => r.outcome === "open");
  assert.ok(open.length && open.every((r) => r.skill === "drukproef"));
  assert.ok(next.results.some((r) => r.skill === "advertenties" && r.outcome === "geslaagd"));
  next.results.find((r) => r.skill === "advertenties").state = "ander";
  assert.ok(assess(dir, next, today).missing.some((m) => m.includes("advertenties")));
});

test("Afronden leidt naar de eerste echte opdracht, en alleen bij een geslaagde controle", (t) => {
  const dir = setup(t, example()),
    done = run(["afronden", dir]);
  assert.equal(Object.keys(done).at(-1), "question");
  assert.equal(
    done.question,
    "Welke echte opdracht probeer je als eerste, in een nieuwe chat vanuit deze map?",
  );
  fs.unlinkSync(path.join(dir, "CONTEXT.md"));
  const broken = run(["afronden", dir]);
  assert.equal(broken.blocked, true);
  assert.equal(broken.question, undefined);
});
