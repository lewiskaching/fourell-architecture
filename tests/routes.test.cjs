const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { scan, start } = require("../pakket/audit.cjs");
const { propose, apply, run } = require("../pakket/cli.cjs");
const { generate, inspectProfile, catalog } = require("..");
const example = () => structuredClone(require("../setup/voorbeeld.json"));
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fourell-proef-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function write(root, file, data) {
  const full = path.join(root, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, data);
}
test("Iedere ingang wijst naar de intake en de startmap blijft buiten de installatie", () => {
  for (const file of [
    "CLAUDE.md",
    "GEMINI.md",
    ".github/copilot-instructions.md",
    ".cursor/rules/fourell.mdc",
  ]) {
    assert.match(fs.readFileSync(file, "utf8"), /AGENTS\.md/);
  }
  assert.throws(() => start("."), /buiten/);
  const entry = fs.readFileSync("AGENTS.md", "utf8");
  assert.match(entry, /Welke map/);
  assert.match(entry, /zoals hij is/);
  for (const file of [
    "AGENTS.md",
    "CONTEXT.md",
    "README.md",
    ...fs
      .readdirSync("setup")
      .filter((f) => f.endsWith(".md"))
      .map((f) => "setup/" + f),
  ]) {
    for (const [, url] of fs
      .readFileSync(file, "utf8")
      .matchAll(/\]\(([^)]+)\)/g)) {
      if (url.startsWith("https:") || url.startsWith("#")) continue;
      assert.ok(
        fs.existsSync(path.resolve(path.dirname(file), url.split("#")[0])),
        file + " -> " + url,
      );
    }
  }
});
test("Routekeuze kijkt alleen naar aanwezige inhoud, inclusief verborgen of binaire bestanden", (t) => {
  const dir = temp(t);
  assert.equal(start(dir).route, "nieuw");
  write(dir, ".klant", "privé");
  assert.equal(start(dir).route, "bestaand");
  const report = run(["audit", dir]);
  assert.equal(report.id, null);
  assert.deepEqual(fs.readdirSync(dir), [".klant"]);
});
test("Onvolledige intake geeft vervolgvragen en kan niet installeren", (t) => {
  const p = example(),
    dir = temp(t);
  delete p.owner;
  delete p.work.Drukproef.accept;
  delete p.policy;
  const info = propose(dir, p);
  assert.equal(info.id, undefined);
  assert.deepEqual(
    info.selection.gaps.map((i) => i.field),
    ["policy", "owner", "accept"],
  );
  assert.throws(() => apply(dir, p, "zelfbedacht"));
  assert.deepEqual(fs.readdirSync(dir), []);
});
test("Maatwerk, eigenaar, bronnen, kenniskaarten en overdracht overleven de installatie", (t) => {
  const dir = temp(t),
    p = example();
  p.work.Advertenties.next = "Drukproef";
  p.sources[0].review = "2026-12-20";
  p.sources.push({
    ...p.sources[0],
    id: "ongebruikt",
    title: "BRON-UITGESLOTEN-33",
  });
  const { id, files, selection } = propose(dir, p);
  assert.equal(selection.scope.length, 3);
  assert.equal(selection.warnings.length, 3);
  assert.match(selection.warnings.join(), /ongebruikt is nog aan geen taak gekoppeld/);
  assert.ok(!JSON.stringify(files).includes("BRON-UITGESLOTEN-33"));
  assert.match(files["teams/studio/drukproef/CONTEXT.md"], /Projectleider/);
  assert.match(files["teams/financien/boekhouding/CONTEXT.md"], /Controller/);
  assert.ok(files["teams/financien/boekhouding/e-boekhouden.md"]);
  assert.match(
    files["teams/marketing/advertenties/CONTEXT.md"],
    /drukproef\/CONTEXT/,
  );
  assert.deepEqual(fs.readdirSync(dir), []);
  assert.throws(() => apply(dir, { ...p, goal: "Iets anders" }, id));
  assert.throws(() => apply(temp(t), p, id));
  const result = apply(dir, p, id);
  assert.equal(result.after.skills, 3);
  assert.deepEqual(
    result.after.findings.filter(
      (f) => !["HERZIEN", "ONBEVESTIGD"].includes(f.code),
    ),
    [],
  );
  assert.ok(result.after.findings.some((f) => f.code === "ONBEVESTIGD"));
  assert.equal(propose(dir).id, null);
  assert.throws(() => apply(dir, p, id), /al gegevens/);
});
test("Onbekend werk en foutieve verwijzingen worden nooit stilzwijgend overgeslagen", () => {
  const p = example();
  assert.throws(
    () => generate({ ...p, tasks: ["Boekhouding", "Robotica"] }),
    /Robotica/,
  );
  assert.throws(
    () => generate({ ...p, custom: [{ ...p.custom[0], name: "SÉO" }] }),
    /botsende/,
  );
  assert.throws(
    () => generate({ ...p, custom: [{ ...p.custom[0], team: "../team" }] }),
    /Ongeldige/,
  );
  assert.throws(() => generate({ ...p, schema: 2 }), /profielversie/);
  assert.throws(() => generate({ ...p, sources: [] }), /Onbekende bron/);
  assert.throws(
    () => generate({ ...p, sources: [{ ...p.sources[0], id: "../dossier" }] }),
    /bron/,
  );
  p.work.Advertenties.next = "Verkoop";
  assert.throws(() => inspectProfile(p), /overdracht/);
});
test("Alle afdelingen hebben unieke taken, geldige links en vakinhoudelijke controles", () => {
  const p = example();
  p.tasks = catalog.map((t) => t.name);
  p.custom = [];
  const files = generate(p);
  assert.equal(
    Object.keys(files).filter((f) => f.endsWith("SKILL.md")).length,
    catalog.length,
  );
  for (const [file, s] of Object.entries(files))
    for (const [, url] of s.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(
        files[path.posix.join(path.posix.dirname(file), url)],
        file + " -> " + url,
      );
});
test("Audit signaleert kapotte links, onbevestigde kennis en processen zonder eigenaar en houdt inhoud lokaal", (t) => {
  const dir = temp(t);
  write(
    dir,
    "Handleiding.md",
    "[ontbreekt](niets.md) [extern](../../apart.md)\\nSENSITIEF-MARKER",
  );
  write(
    dir,
    "teams/oud/CONTEXT.md",
    "---\ntype: process\nowner: onbekend\n---\n# Taak",
  );
  write(
    dir,
    "kennis/wiki/oud.md",
    "---\nreview: 2001-01-01\nstatus: betwist\n---\n# Regel",
  );
  for (const name of ["een", "twee"])
    write(
      dir,
      name + "/SKILL.md",
      "---\nname: dubbel\ndescription: opdracht\n---\n# Werk",
    );
  write(dir, ".git/privé.md", "privé");
  const result = propose(dir);
  const codes = result.summary.findings.map((x) => x.code);
  for (const code of [
    "EIGENAAR",
    "CONTRACT",
    "TAAKSKILL",
    "LINK",
    "BUITEN_MAP",
    "HERZIEN",
    "BRON",
    "ONBEVESTIGD",
    "DUBBELE_SKILL",
    "ONBEREIKBAAR",
  ])
    assert.ok(codes.includes(code), code);
  assert.ok(!JSON.stringify(result).includes("SENSITIEF-MARKER"));
  assert.equal(result.summary.markdown, 5);
  assert.equal(fs.existsSync(path.join(dir, "AGENTS.md")), false);
});
test("Behoud van lokaal maatwerk en herhaalbare verbetering na actuele goedkeuring", (t) => {
  const dir = temp(t);
  write(dir, "AGENTS.md", "# Eigen ingang");
  write(dir, "kennis/log.md", "historie");
  const first = propose(dir);
  assert.deepEqual(first.changes, ["CONTEXT.md", "kennis/index.md"]);
  write(dir, "AGENTS.md", "# Gewijzigd");
  assert.throws(() => apply(dir, null, first.id), /gewijzigd/);
  assert.equal(fs.existsSync(path.join(dir, "CONTEXT.md")), false);
  const next = run(["audit", dir]);
  const result = run(["verbeter", dir, "--akkoord", next.id]);
  assert.deepEqual(result.after.findings, []);
  assert.equal(
    fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8"),
    "# Gewijzigd",
  );
  assert.equal(
    fs.readFileSync(path.join(dir, "kennis/log.md"), "utf8"),
    "historie",
  );
  assert.equal(propose(dir).id, null);
});
test("Onvolledige scan en mapkoppelingen kunnen geen bestaande inhoud vervangen", (t) => {
  const dir = temp(t),
    external = temp(t);
  write(dir, "README.md", "Eerste bron");
  write(dir, "groot.md", "a".repeat(524289));
  assert.equal(propose(dir).id, null);
  const other = temp(t);
  write(other, "README.md", "Eerste bron");
  write(external, "verborgen.md", "niet lezen");
  fs.symlinkSync(
    external,
    path.join(other, "kennis"),
    process.platform === "win32" ? "junction" : "dir",
  );
  const plan = propose(other);
  assert.equal(plan.summary.markdown, 1);
  assert.deepEqual(plan.changes, ["AGENTS.md", "CONTEXT.md"]);
  apply(other, null, plan.id);
  assert.deepEqual(fs.readdirSync(external), ["verborgen.md"]);
});
test("Nieuwe klant zonder aangemelde bron kan een volledig technische proef afronden", (t) => {
  const p = example();
  p.sources = [];
  p.claims = [];
  p.work.Advertenties.sources = [];
  const home = temp(t),
    dest = temp(t),
    file = path.join(home, "profiel.json");
  write(home, "profiel.json", JSON.stringify(p));
  const plan = run(["plan", dest, file]);
  const outcome = run(["installeer", dest, file, "--akkoord", plan.id]);
  assert.deepEqual(outcome.after.findings, []);
  assert.equal(scan(dest).summary.skills, 3);
});
test("Feiten zijn aan een taak en toegestane bron gebonden en verliezen hun bevestiging bij twijfel", () => {
  const p = example(),
    claim = p.claims[0],
    source = p.sources[0];
  source.date = "2020-01-01";
  source.review = "2099-01-01";
  claim.status = "bevestigd";
  assert.equal(inspectProfile(p).claims[0].status, "concept");
  source.status = "bevestigd";
  assert.equal(inspectProfile(p).claims[0].status, "bevestigd");
  source.status = "betwist";
  assert.equal(inspectProfile(p).claims[0].status, "betwist");
  source.status = "bevestigd";
  source.review = "2021-01-01";
  assert.equal(inspectProfile(p).claims[0].status, "concept");
  claim.task = "Drukproef";
  assert.throws(() => generate(p), /niet toegewezen/);
  claim.task = "Uitgesloten taak";
  assert.ok(!JSON.stringify(generate(p)).includes(claim.statement));
});
test("Losstaand netwerk van onderling gekoppelde processen is nog geen bereikbare taak", (t) => {
  const dir = temp(t);
  write(dir, "AGENTS.md", "# Start");
  write(dir, "teams/oud/CONTEXT.md", "[Zie ook](tweede.md)");
  write(dir, "teams/oud/tweede.md", "[proces](CONTEXT.md)");
  assert.ok(scan(dir).summary.findings.some((f) => f.code === "ONBEREIKBAAR"));
  write(dir, "AGENTS.md", "[taak](teams/oud/CONTEXT.md)");
  assert.ok(!scan(dir).summary.findings.some((f) => f.code === "ONBEREIKBAAR"));
});
test("Een overdracht naar de eigen keten vraagt eerst verduidelijking", () => {
  const p = example();
  p.work.Boekhouding.next = "Drukproef";
  p.work.Drukproef.next = "Advertenties";
  p.work.Advertenties.next = "Boekhouding";
  assert.throws(() => inspectProfile(p), /circulaire overdracht/);
});
test("Behouden van bestandsnamen bij verschillende schrijfwijze en externe verwijzingen", (t) => {
  const dir = temp(t);
  write(dir, "agents.md", "# Bestaande werkwijze");
  write(dir, "Kennis/Oud.md", "[buiten](../../../privé.md)");
  const plan = propose(dir);
  assert.deepEqual(plan.changes, ["CONTEXT.md"]);
  assert.ok(plan.summary.findings.some((f) => f.code === "BUITEN_MAP"));
  apply(dir, null, plan.id);
  assert.equal(
    fs.readFileSync(path.join(dir, "agents.md"), "utf8"),
    "# Bestaande werkwijze",
  );
});
test("Een voorstelcode voor bestaande mappen vervalt bij gewijzigde scope, inclusief nieuwe bestanden", (t) => {
  const dir = temp(t);
  write(dir, "README.md", "Uitleg");
  const plan = propose(dir);
  write(dir, "akkoord.md", "Nieuw bewijs");
  assert.throws(() => apply(dir, null, plan.id), /gewijzigd/);
  assert.equal(fs.existsSync(path.join(dir, "AGENTS.md")), false);
});
test("Een gewone bedrijfsmap met kantoorbestanden geeft een bruikbaar beeld zonder iets te openen", (t) => {
  const dir = temp(t);
  for (const name of [
    "Offertes/Prijslijst 2026 v1.xlsx",
    "Offertes/Prijslijst 2026 v2 definitief.xlsx",
    "Offertes/oud/Kopie van Prijslijst 2026.xlsx",
    "Overleg/Notulen 2026-01-12.docx",
    "Overleg/Notulen 2026-02-09.docx",
    "Handboek.pdf",
    "foto.jpg",
    "wachtwoorden geheim.xlsx",
  ])
    write(dir, name, "GEHEIME-INHOUD");
  const plan = run(["audit", dir]);
  assert.deepEqual(plan.summary.documents, {
    Excel: 3,
    Word: 2,
    pdf: 1,
    afbeelding: 1,
  });
  const versions = plan.summary.findings.filter((f) => f.code === "VERSIES");
  assert.equal(versions.length, 1);
  assert.match(versions[0].action, /v2 definitief/);
  assert.match(plan.advice, /aparte lege werkmap/);
  assert.equal(plan.id, null);
  assert.doesNotMatch(JSON.stringify(plan), /GEHEIME-INHOUD/);
});
test("Begrippen, lessen en kansen blijven binnen hun eigen afdeling", () => {
  const { pick } = require("../pakket/beheer.cjs");
  const p = structuredClone(require("../setup/domeinen.json"));
  p.glossary = [
    { domain: "studio", term: "groen", meaning: "Vrij", owner: "Studio" },
    { domain: "administratie", term: "AFGESCHERMD", meaning: "x", owner: "y" },
  ];
  p.later = [{ domain: "administratie", task: "AFGESCHERMD", why: "x" }];
  p.lessons = [
    {
      id: "les-1",
      date: "2026-12-20",
      task: "Boekhouding",
      owner: "Controller",
      situation: "x",
      rule: "AFGESCHERMD",
    },
  ];
  const files = generate(pick(p, "studio"));
  assert.doesNotMatch(JSON.stringify(files), /AFGESCHERMD/);
  assert.match(files["kennis/begrippen.md"], /groen/);
  delete p.glossary[0].domain;
  assert.throws(() => pick(p, "studio"), /domein/);
});
