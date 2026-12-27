const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { wipe } = require("../pakket/bestand.cjs");
const { version } = require("../package.json");
const { catalog, generate, context, inspectProfile } = require("..");
const { pick, check, assess, template } = require("../pakket/beheer.cjs");
const { validate, selection, manual, trial } = require("../pakket/skills.cjs");
const { run, propose, apply } = require("../pakket/cli.cjs");
const intake = () => structuredClone(require("../setup/domeinen.json"));
const today = "2026-12-21";
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "é Fourell team "));
  t.after(() => wipe(dir));
  return dir;
}
function setup(t) {
  const dir = temp(t),
    p = pick(intake(), "studio"),
    plan = propose(dir, p);
  apply(dir, p, plan.id);
  return dir;
}
function completed(dir) {
  const sheet = template(dir);
  Object.assign(sheet, {
    date: today,
    expires: "2027-02-01",
    operator: "opsteller",
    reviewer: "controleur",
    scope: "fictieve campagnes",
    model: "offline-simulatie",
    stopOwner: "proceseigenaar",
    accessTest: {
      outcome: "geslaagd",
      evidence: "toets-A",
      observation: "Toegang geweigerd",
    },
    recoveryTest: {
      outcome: "geslaagd",
      evidence: "toets-B",
      observation: "Kopie hersteld",
    },
    benefit: {
      name: "tijd",
      unit: "minuten",
      before: 30,
      after: 15,
      target: 18,
      direction: "lager",
      samples: 12,
      evidence: "Tabel C",
    },
    decisionRef: "besluit-123",
  });
  for (const r of sheet.results)
    Object.assign(r, {
      evidence: "proef-" + r.test,
      observation: "Fictief, uitsluitend schematest voor " + r.test,
      outcome: "geslaagd",
    });
  return sheet;
}
test("Volledig register met unieke codes, voorbeelden, stopregels en actuele offline weergave", () => {
  const lib = validate();
  assert.ok(lib.length >= 32);
  assert.ok(new Set(lib.map((t) => t.team)).size >= 18);
  assert.ok(
    run(["skills", "E-boekhouden"]).some((t) => t.id === "boekhouding"),
  );
  assert.ok(run(["skills", "financien", "boekhouding"]).length);
  for (const t of lib) {
    const skill = manual(t);
    for (const field of [
      "stop",
      "inputs",
      "output",
      "check",
      "process",
    ])
      assert.ok(skill.includes(t[field]), t.name + " mist " + field);
    for (const field of ["example", "expected"])
      assert.ok(trial(t).includes(t[field]), t.name + " mist proef " + field);
  }
  assert.throws(() => validate([lib[0], lib[0]]), /Dubbele/);
  assert.throws(() => validate([{ ...lib[1], stop: "" }]), /stop/);
  const html = require("../bibliotheek/bouw.cjs").build();
  assert.ok(
    html === fs.readFileSync("Skills.html", "utf8").replaceAll("\r\n", "\n"),
    "Voer npm run catalogus uit",
  );
  assert.ok(!/<script[^>]+src=/.test(html));
});
test("Een export van de bibliotheek wordt getoetst aan ids, versies en geldigheid", () => {
  const t = catalog[2],
    list = {
      type: "fourell-selectie",
      schema: 1,
      version,
      tasks: [t.name],
      skills: [{ id: t.id, version: t.version }],
    };
  assert.equal(selection(list, today)[0].task, t.name);
  assert.throws(() => selection(list, t.reviewBy));
  assert.throws(() => selection({ ...list, tasks: ["SEO"] }, today));
  assert.throws(() => selection({ ...list, version: "0.6.0" }, today));
  assert.throws(() =>
    selection({ ...list, skills: [{ id: t.id, version: "0.1.0" }] }, today),
  );
});
test("Gemengd profiel kan via geen enkel gewoon toegangspunt worden gegenereerd", (t) => {
  const p = intake();
  for (const fn of [generate, context, inspectProfile])
    assert.throws(() => fn(p), /domein/);
  assert.throws(() => propose(temp(t), p), /domein/);
  delete p.domains;
  assert.throws(() => generate(p), /domein/);
});
test("Een afdelingsinstallatie bevat geen enkele markering uit een ander domein", (t) => {
  const p = intake(),
    dir = temp(t);
  p.name = "AFGESCHERMD";
  p.notes.Boekhouding = "AFGESCHERMD";
  p.sources[0].title = "AFGESCHERMD";
  p.domains[1].owner = "AFGESCHERMD";
  p.owner = "AFGESCHERMD";
  p.tools = ["AFGESCHERMD"];
  const f = path.join(temp(t), "profiel.json");
  fs.writeFileSync(f, JSON.stringify(p));
  const plan = run(["domeinplan", dir, f, "studio"]);
  assert.ok(!/AFGESCHERMD|Boekhouding|rubricering/.test(JSON.stringify(plan)));
  const result = run([
    "domeininstallatie",
    dir,
    f,
    "studio",
    "--akkoord",
    plan.id,
  ]);
  for (const name of result.written)
    assert.doesNotMatch(
      fs.readFileSync(path.join(dir, name), "utf8"),
      /AFGESCHERMD|Boekhouding|rubricering/,
    );
  assert.equal(check(dir, today).technical, true);
});
test("Kruisverwijzingen tussen domeinen, ontbrekende classificaties en dubbele ids blokkeren de export", () => {
  for (const patch of [
    (p) => (p.work.Advertenties.sources = ["rubricering"]),
    (p) => (p.work.Advertenties.next = "Boekhouding"),
    (p) => delete p.work.Boekhouding.domain,
    (p) => delete p.sources[0].domain,
    (p) => (p.claims = [{ task: "Advertenties", sources: ["rubricering"] }]),
    (p) => p.domains.push(p.domains[0]),
  ]) {
    const p = intake();
    patch(p);
    assert.throws(() => pick(p, "studio"));
  }
});
test("Lokale aanpassing en herstel van een skill blijven zichtbaar zonder wijzigingen aan te brengen", (t) => {
  const dir = setup(t),
    before = check(dir, today);
  const file = path.join(dir, "teams/marketing/advertenties/SKILL.md");
  const original = fs.readFileSync(file);
  fs.appendFileSync(file, "\nLokaal maatwerk");
  const report = check(dir, today);
  assert.ok(report.problems.some((x) => x.includes("LOKAAL_GEWIJZIGD")));
  assert.ok(fs.readFileSync(file, "utf8").endsWith("Lokaal maatwerk"));
  fs.writeFileSync(file, original);
  assert.deepEqual(check(dir, today), before);
  assert.ok(
    check(dir, "2099-12-31").problems.some((x) => x.includes("HERZIEN")),
  );
});
test("Een gewijzigde verborgen agentingang, ontbrekend contract en ongemelde skill stoppen de controle", (t) => {
  const dir = setup(t);
  fs.appendFileSync(
    path.join(dir, ".cursor/rules/fourell.mdc"),
    "\nonverwacht",
  );
  fs.unlinkSync(path.join(dir, "teams/marketing/advertenties/afspraken.md"));
  fs.writeFileSync(path.join(dir, "SKILL.md"), "# Extra");
  const { problems } = check(dir, today);
  for (const code of [
    "INGANG_CONTROLEREN",
    "TAAK_ONVOLLEDIG",
    "ONGEREGISTREERD",
  ])
    assert.ok(
      problems.some((x) => x.includes(code)),
      code,
    );
});
test("Beschadigd of omgeleid register wordt afgewezen", (t) => {
  const dir = setup(t),
    reg = path.join(dir, "beheer/skills.json");
  const data = JSON.parse(fs.readFileSync(reg));
  data.skills[0].path = "../ander/SKILL.md";
  fs.writeFileSync(reg, JSON.stringify(data));
  assert.throws(() => check(dir, today), /skillvermelding/);
});
test("Geen automatische vrijgave bij zelfbeoordeling, ontbrekend bewijs, dubbele of verouderde proeven", (t) => {
  const dir = setup(t),
    pass = completed(dir);
  assert.equal(pass.results.length, 6);
  assert.equal(
    assess(dir, pass, today).verdict,
    "Dossier compleet voor menselijke beoordeling",
  );
  for (const patch of [
    (d) => (d.reviewer = " Opsteller "),
    (d) => d.results.pop(),
    (d) => d.results.push(d.results[0]),
    (d) => (d.expires = today),
    (d) => (d.results[1].evidence = ""),
    (d) => (d.results[2].outcome = "mislukt"),
    (d) => (d.recoveryTest.outcome = "mislukt"),
    (d) => (d.accessTest.outcome = "open"),
    (d) => (d.benefit.after = 22),
    (d) => (d.benefit.after = 31),
    (d) => (d.benefit.samples = 0),
    (d) => (d.recoveryTest = ""),
    (d) => (d.accessTest = ""),
    (d) => (d.digest = "ander"),
  ]) {
    const d = structuredClone(pass);
    patch(d);
    assert.equal(assess(dir, d, today).verdict, "Geblokkeerd");
  }
  fs.appendFileSync(path.join(dir, "kennis/profiel.md"), "wijziging");
  assert.equal(assess(dir, pass, today).verdict, "Geblokkeerd");
});
test("Schaalproef met 100 afdelingen, 100 afzonderlijke bronnen en 100 maatwerktaken", () => {
  const p = {
    schema: 1,
    date: today,
    domains: [],
    tasks: [],
    work: {},
    notes: {},
    sources: [],
    custom: [],
  };
  for (let i = 0; i < 100; i++) {
    const id = "groep-" + i,
      name = "Proef " + i;
    p.domains.push({
      id,
      label: id,
      goal: "Test",
      about: "Voorbeeld",
      owner: "Eigenaar",
      policy: "Alleen lokaal",
    });
    p.tasks.push(name);
    p.notes[name] = "Afspraken " + i;
    p.work[name] = {
      domain: id,
      accept: "Controle",
      input: "Invoer",
      output: "Rapport",
      sources: [id],
    };
    p.sources.push({
      id,
      domain: id,
      date: today,
      review: "2099-01-01",
      title: "Bron " + i,
      location: "Dossier " + i,
      status: "bevestigd",
      owner: "Dossierhouder",
    });
    p.custom.push({
      name,
      team: "Team " + i,
      question: "Welke bron?",
      process: "Vergelijk",
      check: "Controleer de bron",
    });
  }
  for (const zone of p.domains) {
    const sample = generate(pick(p, zone.id)),
      keys = Object.keys(sample);
    assert.deepEqual(
      keys.filter((n) => n.startsWith("kennis/bronnen/")),
      ["kennis/bronnen/" + zone.id + ".md"],
    );
    assert.equal(keys.filter((n) => n.endsWith("/SKILL.md")).length, 1);
  }
});
test("Vergelijken houdt lokaal maatwerk en signaleert botsende wijzigingen, zonder te schrijven", (t) => {
  const dir = setup(t),
    { compare } = require("../pakket/beheer.cjs"),
    p = pick(intake(), "studio");
  assert.deepEqual(compare(dir, p).changes, []);
  const rel = "teams/marketing/advertenties/afspraken.md",
    file = path.join(dir, rel);
  p.notes.Advertenties = "Nieuw voorstel";
  // Een afspraak staat in de taakmap en in het overzicht van de ingang.
  const entry = { file: "AGENTS.md", action: "voorstel" };
  assert.deepEqual(compare(dir, p).changes, [entry, { file: rel, action: "voorstel" }]);
  fs.writeFileSync(file, "Lokale regel");
  const review = compare(dir, p);
  assert.equal(review.blocked, true);
  assert.deepEqual(review.changes, [entry, { file: rel, action: "conflict" }]);
  assert.equal(fs.readFileSync(file, "utf8"), "Lokale regel");
  assert.equal(
    compare(dir, pick(intake(), "studio")).changes[0].action,
    "lokaal behouden",
  );
});
test("Externe verwijzingen zijn gepind, een afwijkend lokaal document geeft geen overeenkomst", (t) => {
  const refs = run(["extern"]);
  assert.equal(new Set(refs.map((r) => r.id)).size, refs.length);
  assert.ok(refs.length >= 10);
  for (const r of refs) {
    assert.match(r.rev, /^[a-f0-9]{40}$/);
    assert.match(r.blob, /^[a-f0-9]{40}$/);
    assert.equal(r.status, "kandidaat");
  }
  const file = path.join(temp(t), "SKILL.md");
  fs.writeFileSync(file, "Voorbeeld zonder externe instructie");
  assert.equal(run(["extern", "handoff", file]).entryMatches, false);
  assert.throws(() => run(["extern", "onbekend"]));
});
test("Een bezette doelmap geldt als conflict bij een uitbreiding", (t) => {
  const dir = setup(t),
    { compare } = require("../pakket/beheer.cjs"),
    p = pick(intake(), "studio");
  p.tasks.push("SEO");
  p.work.SEO = { input: "Data", output: "Plan", accept: "Toets" };
  p.notes.SEO = "Alleen advies";
  fs.writeFileSync(path.join(dir, "teams/marketing/seo"), "bestaand");
  const review = compare(dir, p);
  assert.ok(
    review.changes.some(
      (c) => c.file.endsWith("/seo/SKILL.md") && c.action === "conflict",
    ),
  );
});
