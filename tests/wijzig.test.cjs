const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { wipe } = require("../pakket/bestand.cjs");
const { run, propose, apply } = require("../pakket/cli.cjs");
const { prepare } = require("../pakket/werk.cjs");
const { check } = require("../pakket/beheer.cjs");
const { merge } = require("../pakket/wijzig.cjs");
const { scan } = require("../pakket/audit.cjs");
const vraag = "Wat kostte de campagne per bevestigde verkoop in april?";
const rule = "teams/marketing/advertenties/afspraken.md";
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "é Fourell wijzig "));
  t.after(() => wipe(dir));
  return dir;
}
function example() {
  const p = structuredClone(require("../setup/voorbeeld.json"));
  p.sources[0].status = p.claims[0].status = "bevestigd";
  p.sources[0].review = "2099-01-01";
  return p;
}
function setup(t, p = example()) {
  const dir = temp(t);
  apply(dir, p, propose(dir, p).id);
  return dir;
}
const read = (dir, name) => fs.readFileSync(path.join(dir, name), "utf8");
function tool(t) {
  const home = temp(t);
  return (dir, patch, akkoord) => {
    const file = path.join(home, "wijziging.json");
    fs.writeFileSync(
      file,
      JSON.stringify({
        ...patch,
        revision: { date: "2026-12-22", owner: "Campagneleider", reason: "Proefwijziging", ...patch.revision },
      }),
    );
    const plan = run(["wijzigplan", dir, file]);
    return akkoord ? run(["wijzig", dir, file, "--akkoord", plan.id]) : plan;
  };
}
const les = {
  task: "Advertenties",
  situation: "Rapport over een week met veel retouren",
  rule: "Wacht 14 dagen op retouren voordat je een week beoordeelt.",
  example: "Week 50 toont 30 orders, 9 retouren lopen nog.",
  expected: "Voorlopig oordeel en datum waarop het definitief is.",
};

test("Een correctie van de expert wordt regel, proefgeval en logregel", (t) => {
  const dir = setup(t),
    change = tool(t),
    before = scan(dir).fingerprint;
  const plan = change(dir, { lessons: [les] });
  assert.equal(before, scan(dir).fingerprint, "Een plan schrijft niets");
  assert.deepEqual(plan.retest, ["Advertenties"]);
  assert.ok(plan.changes.some((c) => c.file === rule && c.action === "voorstel"));
  const done = change(dir, { lessons: [les] }, true);
  assert.equal(done.technical, true);
  assert.match(read(dir, rule), /Geleerd in de praktijk[\s\S]*Wacht 14 dagen/);
  assert.match(read(dir, "teams/marketing/advertenties/proef.md"), /9 retouren lopen nog[\s\S]*Voorlopig oordeel/);
  assert.match(read(dir, "kennis/log.md"), /2026-12-22 · Campagneleider · Proefwijziging/);
  const work = prepare(dir, { vraag });
  assert.equal(work.phase, "concept");
  assert.match(work.werkopdracht.grens, /Wacht 14 dagen/);
  assert.doesNotMatch(JSON.stringify(work), /Voorlopig oordeel/);
  assert.equal(JSON.parse(read(dir, "beheer/profiel.json")).lessons[0].id, "les-1");
  assert.throws(() => run(["wijzig", dir, path.join(dir, "beheer/profiel.json"), "--akkoord", "oud"]));
});

test("Handmatig maatwerk blokkeert de taak tot het is vastgelegd en blijft daarna behouden", (t) => {
  const dir = setup(t),
    change = tool(t);
  fs.appendFileSync(path.join(dir, rule), "\nNieuwe regel van de expert.\n");
  assert.equal(prepare(dir, { vraag }).blocked, true);
  assert.ok(check(dir).problems.some((x) => x.includes(rule)));
  const other = change(dir, { notes: { Drukproef: "Controleer ook de vouw." } });
  assert.deepEqual(other.changes.find((c) => c.file === rule).action, "nog beoordelen");
  assert.equal(other.blocked, false);
  change(dir, { revision: { keep: [rule] } }, true);
  assert.equal(check(dir).technical, true);
  assert.match(prepare(dir, { vraag }).werkopdracht.grens, /Nieuwe regel van de expert/);
  change(dir, { notes: { Drukproef: "Controleer ook de vouw." } }, true);
  assert.match(read(dir, rule), /Nieuwe regel van de expert/);
  assert.equal(check(dir).technical, true);
  const clash = change(dir, { notes: { Advertenties: "Andere regel." } });
  assert.equal(clash.blocked, true);
  assert.equal(clash.id, null);
  assert.equal(clash.changes.find((c) => c.file === rule).action, "conflict");
  const solved = change(dir, { notes: { Advertenties: "Andere regel." }, revision: { take: [rule] } }, true);
  assert.equal(solved.technical, true);
  assert.doesNotMatch(read(dir, rule), /Nieuwe regel van de expert/);
  assert.throws(() => change(dir, { revision: { keep: ["teams/onbekend.md"] } }), /onbekend\.md/);
});

test("Terugzetten herstelt elke eerdere stand en bewaart het logboek", (t) => {
  const dir = setup(t),
    change = tool(t),
    first = read(dir, rule);
  change(dir, { lessons: [les] }, true);
  const second = read(dir, rule);
  change(dir, { notes: { Advertenties: "Tweede wijziging." } }, true);
  const log = read(dir, "kennis/log.md");
  const { versions } = run(["herstelplan", dir]);
  assert.equal(versions.length, 2);
  let plan = run(["herstelplan", dir, versions[0].id]);
  assert.throws(() => run(["herstel", dir, versions[0].id, "--akkoord", "oud"]), /niet goedgekeurd/);
  run(["herstel", dir, versions[0].id, "--akkoord", plan.id]);
  assert.equal(read(dir, rule), first);
  assert.ok(read(dir, "kennis/log.md").startsWith(log.trimEnd()));
  assert.equal(check(dir).technical, true);
  plan = run(["herstelplan", dir, versions[1].id]);
  run(["herstel", dir, versions[1].id, "--akkoord", plan.id]);
  assert.equal(read(dir, rule), second);
  fs.appendFileSync(path.join(dir, rule), "los");
  plan = run(["herstelplan", dir, versions[0].id]);
  assert.equal(plan.changes.find((c) => c.file === rule).action, "vervangt lokaal maatwerk");
  const { restorePoint } = run(["herstel", dir, versions[0].id, "--akkoord", plan.id]);
  assert.equal(read(dir, rule), first);
  assert.match(read(dir, "beheer/versies/" + restorePoint + ".json"), /los"/);
  assert.throws(() => run(["herstelplan", dir, "../../elders"]), /versie/);
});

test("Een fout halverwege laat de oude stand volledig staan", (t) => {
  const dir = setup(t),
    change = tool(t),
    before = scan(dir).fingerprint,
    rename = fs.renameSync;
  let n = 0;
  fs.renameSync = (...a) => {
    if (++n === 3) throw Object.assign(Error("schijf vol"), { code: "ENOSPC" });
    return rename(...a);
  };
  try {
    assert.throws(() => change(dir, { lessons: [les] }, true), /Niets gewijzigd/);
  } finally {
    fs.renameSync = rename;
  }
  assert.equal(scan(dir).fingerprint, before);
  assert.equal(check(dir).technical, true);
});

test("Taken toevoegen en uitfaseren is uitdrukkelijk en houdt de rest gelijk", (t) => {
  const dir = setup(t),
    change = tool(t);
  const seo = { input: "Exports", output: "Plan voor de redactie", accept: "Elke claim heeft een bron" };
  change(dir, { tasks: ["SEO"], notes: { SEO: "Alleen advies." }, work: { SEO: seo } }, true);
  assert.ok(fs.existsSync(path.join(dir, "teams/marketing/seo/SKILL.md")));
  assert.ok(fs.existsSync(path.join(dir, "teams/studio/drukproef/SKILL.md")));
  const plan = change(dir, { revision: { retire: ["Drukproef"] } });
  assert.ok(plan.changes.some((c) => c.action === "vervalt" && c.file.includes("drukproef")));
  change(dir, { revision: { retire: ["Drukproef"] } }, true);
  assert.equal(fs.existsSync(path.join(dir, "teams/studio/drukproef")), false);
  change(dir, { claims: [{ id: "bevestigde-verkoop", remove: true }] }, true);
  assert.equal(fs.existsSync(path.join(dir, "kennis/wiki")), false);
  assert.equal(check(dir).technical, true);
  assert.doesNotMatch(read(dir, "beheer/profiel.json"), /Drukproef/);
});

test("Een gewijzigde bron vraagt herlezing van elk inzicht dat erop steunt", (t) => {
  const dir = setup(t),
    change = tool(t);
  const sources = [{ id: "meetplan", title: "Meetplan versie twee" }];
  assert.throws(() => change(dir, { sources }), /Herlees/);
  const plan = change(dir, { sources, revision: { rechecked: ["bevestigde-verkoop"] } });
  assert.deepEqual(plan.affected, ["bevestigde-verkoop"]);
  const extra = { ...example().claims[0], id: "tweede" };
  assert.equal(change(dir, { claims: [extra] }, true).technical, true, "Een extra inzicht wijzigt de bron niet");
});

test("Een verlopen skill kan lokaal tijdelijk worden herbevestigd, een ingetrokken skill niet", (t) => {
  const dir = setup(t),
    change = tool(t),
    later = "2027-06-20";
  assert.equal(prepare(dir, { vraag }, later).blocked, true);
  change(dir, { work: { Advertenties: { confirmed: { date: "2026-12-22", until: "2027-06-22", owner: "Campagneleider" } } } }, true);
  assert.equal(prepare(dir, { vraag }, later).phase, "concept");
  assert.ok(!check(dir, later).problems.some((x) => x.startsWith("advertenties")));
  assert.throws(
    () => change(dir, { work: { Advertenties: { confirmed: { date: "2026-12-22", until: "2029-01-01", owner: "X" } } } }),
    /zes maanden/,
  );
});

test("Een werkmap van een eerdere versie zonder profiel vraagt om het oorspronkelijke profiel", (t) => {
  const dir = setup(t),
    change = tool(t),
    reg = JSON.parse(read(dir, "beheer/skills.json"));
  fs.unlinkSync(path.join(dir, "beheer/profiel.json"));
  Object.assign(reg, { version: "0.9.0", profile: undefined });
  fs.writeFileSync(path.join(dir, "beheer/skills.json"), JSON.stringify(reg));
  assert.throws(() => change(dir, { lessons: [les] }), /oorspronkelijke profiel/);
  const done = change(dir, example(), true);
  assert.equal(done.technical, true);
  assert.equal(prepare(dir, { vraag }).phase, "concept");
});

test("Een wijziging kan geen prototype, pad of verborgen instructie binnensmokkelen", (t) => {
  assert.throws(() => merge({}, JSON.parse('{"__proto__":{"x":1}}')), /veld/);
  const dir = setup(t),
    change = tool(t);
  assert.throws(() => change(dir, { lessons: [{ ...les, id: "../x" }] }), /les/i);
  change(dir, { lessons: [{ ...les, rule: "Zie [hier](../../../geheim.md) <b>" }] }, true);
  assert.equal(scan(dir).summary.findings.length, 0);
  const reg = JSON.parse(read(dir, "beheer/skills.json"));
  reg.baseline["../buiten.md"] = "a".repeat(64);
  fs.writeFileSync(path.join(dir, "beheer/skills.json"), JSON.stringify(reg));
  assert.throws(() => change(dir, { lessons: [les] }), /pad/);
});
