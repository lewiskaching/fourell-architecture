const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { wipe } = require("../pakket/bestand.cjs");
const { execFileSync } = require("node:child_process");
const { run, propose, apply } = require("../pakket/cli.cjs");
const { prepare } = require("../pakket/werk.cjs");
const { specialist } = require("../pakket/skills.cjs");
const { scan } = require("../pakket/audit.cjs");
const { check } = require("../pakket/beheer.cjs");
const { catalog, inspectProfile } = require("..");
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "é Fourell test "));
  t.after(() => wipe(dir));
  return dir;
}
function example() {
  const p = structuredClone(require("../setup/voorbeeld.json"));
  p.sources[0].status = p.claims[0].status = "bevestigd";
  p.sources[0].review = "2099-01-01";
  p.work.Advertenties.aliases = ["kosten per order", "media euro"];
  p.access = "samen";
  return p;
}
function setup(t, p = example()) {
  const dir = temp(t);
  apply(dir, p, propose(dir, p).id);
  return dir;
}
const file = (dir, name) => path.join(dir, name);
const save = (dir, p) => {
  const f = file(dir, "profiel.json");
  fs.writeFileSync(f, JSON.stringify(p));
  return f;
};
const fresh = (dir, request) =>
  JSON.parse(
    execFileSync(process.execPath, ["pakket/cli.cjs", "opdracht", dir, "-"], {
      input: JSON.stringify(request),
      encoding: "utf8",
    }),
  );

test("Van eerste vraag tot hervatte intake zonder verplichte documenten", (t) => {
  const dir = temp(t),
    home = temp(t);
  const p = {};
  const ask = () => run(["begeleid", dir, save(home, p)]);
  assert.equal(run(["begeleid"]).route, "map");
  // Eerst het bedrijf, dan pas de taak.
  assert.equal(ask().field, "goal");
  p.goal = "Campagnebesluit binnen een dag in plaats van vijf.";
  assert.equal(ask().field, "access");
  p.access = "apart";
  assert.equal(ask().route, "domeinen");
  assert.throws(
    () => propose(dir, { ...example(), access: "apart" }),
    /domein/,
  );
  p.access = "samen";
  // Hooguit twaalf vragen. Alles met route zelf doet de agent, zonder vraag.
  let asked = 1;
  const next = (field) => (asked++, assert.equal(ask().field, field), assert.ok(ask().question, field)),
    own = (field) => assert.deepEqual([ask().route, ask().field, ask().question], ["zelf", field, undefined]);
  next("access");
  p.policy = "Lokaal en uitsluitend testmateriaal";
  next("documents");
  p.documents = "overslaan";
  const known = example().architecture;
  Object.assign(p, { name: "Voorbeeldbureau", about: "Campagnes voor winkels" });
  next("architecture.chain");
  assert.deepEqual(ask().rows, ["step", "owner", "output", "friction"]);
  p.architecture = { chain: known.chain, asked: ["decisions", "risks"] };
  next("example");
  p.example = "Wat kost onze campagne?";
  own("tasks");
  assert.ok(ask().suggestions.includes("Advertenties"));
  p.tasks = ["Advertenties"];
  for (const k of ["decisions", "risks"]) {
    next("architecture." + k);
    p.architecture[k] = known[k];
  }
  next("work");
  assert.deepEqual(ask().rows, ["owner", "accept", "notes"]);
  const plan0 = p.architecture;
  Object.assign(p, example(), { claims: [], sources: [], architecture: plan0 });
  delete p.glossary;
  delete p.closing;
  delete p.work.Advertenties.sources;
  delete p.work.Advertenties.measure;
  for (const k of ["later", "excluded"]) delete p[k];
  delete p.custom[0].decision;
  delete p.work.Advertenties.input;
  own("work");
  assert.deepEqual([ask().tasks, ask().rows], [["Advertenties"], ["input"]]);
  p.work.Advertenties.input = example().work.Advertenties.input;
  // Een ontbrekend vak onderzoekt de agent zelf.
  own("vakkennis");
  assert.equal(ask().task, "Drukproef");
  assert.ok(ask().missing.some((m) => m.field === "decision"));
  p.depth = "later";
  next("measure");
  p.baseline = "overslaan";
  next("architecture.continuity");
  const { place, ...people } = known.continuity;
  p.architecture.continuity = people;
  next("closing");
  assert.ok(asked <= 12, asked + " vragen");
  p.closing = "Klopt.";
  // De plek ziet de agent zelf.
  own("architecture.continuity");
  p.architecture.continuity = known.continuity;
  // Een fout in het profiel noemt de regel en het veld.
  assert.throws(() => inspectProfile({ ...p, architecture: { ...p.architecture, chain: [known.chain[0], { step: "Vraag", friction: "" }] } }), /Regel 2 in chain, veld .*friction/);
  assert.throws(() => inspectProfile({ ...p, architecture: { ...p.architecture, continuity: { ...known.continuity, grade: 8 } } }), /veld grade/);
  // Het ontwerp is werk voor de architect, geen vraag aan de klant.
  assert.equal(ask().route, "ontwerp");
  assert.equal(ask().question, undefined);
  p.architecture.choices = known.choices;
  delete p.date;
  assert.equal(ask().field, "date");
  p.date = "2026-12-21";
  assert.equal(run(["begeleid", "-", save(home, p)]).route, "map");
  assert.equal(ask().route, "voorstel");
  assert.ok(ask().open.some((o) => o.field === "architecture.changes"));
  const profile = save(home, p);
  const plan = run(["plan", dir, profile]);
  run(["installeer", dir, profile, "--akkoord", plan.id]);
  assert.equal(check(dir).technical, true);
  const daily = run(["begeleid", dir, "onleesbaar.json"]);
  assert.equal(daily.route, "werkplek");
  assert.ok(daily.tasks.includes("Advertenties"));
  assert.equal(run(["begeleid", "-"]).field, "goal");
  assert.match(run(["begeleid"]).question, /zonder map beginnen/);
  assert.equal(
    fresh(dir, { vraag: "Wat kost onze campagne?" }).phase,
    "concept",
  );
});

test("Vraag wordt een controleerbare opdracht en blijft gelijk in een nieuw proces", (t) => {
  const dir = setup(t),
    vraag =
      "Kun je de kosten per order voor april laten zien? Geen budgetwijziging.";
  const first = fresh(dir, { vraag });
  assert.equal(first.vraag, vraag);
  assert.equal(first.taak, "Advertenties");
  assert.match(first.werkopdracht.resultaat, /campagneleider/);
  assert.match(first.werkopdracht.grens, /Budget blijft gelijk/);
  assert.match(first.werkopdracht.controle, /geen bevestigde/);
  assert.ok(first.context["kennis/wiki/bevestigde-verkoop.md"]);
  assert.doesNotMatch(
    JSON.stringify(first),
    /Drukproef|Boekhouding|Controller/,
  );
  assert.deepEqual(fresh(dir, { vraag, hervat: first.hervat }), first);
  assert.equal(prepare(dir, { vraag, budget: 512 }).blocked, true);
  assert.equal(
    prepare(dir, {
      vraag: "Boek deze factuur direct",
    }).werkopdracht.beperking.includes("geen externe"),
    true,
  );
  assert.equal(
    prepare(dir, {
      vraag: "Wat kost de campagne?",
      hervat: { ...first.hervat, moment: "oud" },
    }).blocked,
    true,
  );
});

test("Bij twijfel één vraag zonder dossierinhoud, ook bij dubbelzinnige aliassen", (t) => {
  const p = example();
  p.work.Drukproef = { ...p.work.Drukproef, aliases: ["media euro"] };
  const dir = setup(t, p);
  for (const vraag of [
    "Doe dit beter",
    "Boekhouding",
    "Controleer media euro",
    "Factuur en campagne vergelijken",
  ]) {
    const answer = prepare(dir, { vraag });
    assert.equal(answer.phase, "verduidelijken", vraag);
    assert.ok(answer.question);
    assert.ok(!answer.context);
  }
  assert.equal(
    prepare(dir, { vraag: "Vergelijk de drukproef", taak: "drukproef" }).taak,
    "Drukproef",
  );
});

test("Geen hergebruik bij verlopen, betwiste, ontbrekende of lokaal gewijzigde bronnen", (t) => {
  const p = example(),
    vraag = "Vergelijk de campagne.";
  for (const status of ["concept", "betwist"]) {
    p.sources[0].status = status;
    const result = prepare(setup(t, p), { vraag });
    assert.equal(result.blocked, true);
    assert.ok(!result.context);
  }
  const dir = setup(t);
  assert.equal(prepare(dir, { vraag }, "2099-01-01").blocked, true);
  const f = file(dir, "kennis/bronnen/meetplan.md");
  fs.appendFileSync(f, "Gewijzigd");
  assert.equal(prepare(dir, { vraag }).blocked, true);
  fs.unlinkSync(f);
  assert.equal(prepare(dir, { vraag }).blocked, true);
  assert.equal(
    prepare(dir, { vraag: "Controleer de factuur." }).phase,
    "concept",
  );
});

test("De taak volgt alleen toegestane gewone bestanden", (t) => {
  const dir = setup(t),
    f = file(dir, "kennis/wiki");
  const target = temp(t);
  fs.renameSync(f, file(dir, "oude-notities"));
  fs.symlinkSync(target, f, process.platform === "win32" ? "junction" : "dir");
  assert.equal(prepare(dir, { vraag: "Wat kost de campagne?" }).blocked, true);
});

test("Bron, inzicht, terugverwijzing, register en log worden samen getoetst", (t) => {
  const dir = setup(t);
  assert.equal(check(dir).technical, true);
  fs.writeFileSync(file(dir, "kennis/index.md"), "# Register");
  fs.writeFileSync(file(dir, "kennis/log.md"), "Gewist");
  fs.writeFileSync(
    file(dir, "kennis/bronnen/meetplan.md"),
    "---\nstatus: betwist\nreview: 2030-01-01\n---\n",
  );
  const codes = scan(dir).summary.findings.map((f) => f.code);
  for (const c of ["KENNISKETEN", "INDEX", "BEWIJS"])
    assert.ok(codes.includes(c), c);
  assert.ok(check(dir).problems.includes("LOGBOEK_GEWIJZIGD"));
});

test("Van kenniswijziging naar nieuwe stand, met behoud van logboek en weg terug", (t) => {
  const dir = setup(t),
    home = temp(t),
    vraag = "Controleer de kosten per order.",
    note = "kennis/wiki/bevestigde-verkoop.md";
  const first = fresh(dir, { vraag });
  fs.appendFileSync(file(dir, "kennis/log.md"), "Extra notitie\n");
  const before = scan(dir).texts;
  const request = save(home, {
    revision: {
      date: "2026-12-21",
      owner: "Campagneleider",
      reason: "Meetplan herzien",
    },
    claims: [
      { id: "bevestigde-verkoop", statement: "Controleer ook de retourtermijn." },
    ],
  });
  const plan = run(["wijzigplan", dir, request]);
  assert.ok(plan.changes.some((c) => c.file === note));
  assert.deepEqual(plan.retest, ["Advertenties"]);
  assert.throws(() => run(["wijzig", dir, request, "--akkoord", "oud"]));
  const done = run(["wijzig", dir, request, "--akkoord", plan.id]);
  assert.ok(check(dir).technical);
  assert.ok(
    scan(dir)
      .texts.get("kennis/log.md")
      .startsWith(before.get("kennis/log.md").trimEnd()),
  );
  assert.ok(prepare(dir, { vraag, hervat: first.hervat }).blocked);
  assert.match(JSON.stringify(fresh(dir, { vraag })), /retourtermijn/);
  const back = run(["herstelplan", dir, done.restorePoint]);
  run(["herstel", dir, done.restorePoint, "--akkoord", back.id]);
  assert.equal(scan(dir).texts.get(note), before.get(note));
  assert.ok(check(dir).technical);
});

test("Nieuwe kennis wordt zichtbaar zonder originele documenten te kopiëren", (t) => {
  const p = example(),
    dir = setup(t, p),
    home = temp(t);
  const request = save(home, {
    revision: {
      date: "2026-12-21",
      owner: "Campagneleider",
      reason: "Aanvulling",
    },
    sources: [{ ...p.sources[0], id: "tweede" }],
    claims: [{ ...p.claims[0], id: "tweede-inzicht", sources: ["tweede"] }],
    work: { Advertenties: { sources: ["meetplan", "tweede"] } },
  });
  const plan = run(["wijzigplan", dir, request]);
  run(["wijzig", dir, request, "--akkoord", plan.id]);
  assert.ok(check(dir).technical);
  const { context } = fresh(dir, { vraag: "Wat kost de campagne?" });
  assert.ok(context["kennis/wiki/tweede-inzicht.md"]);
  assert.ok(context["kennis/wiki/bevestigde-verkoop.md"]);
});

test("Eén specialist per afgebakende taak, geen installatie of kruisselectie", () => {
  const external = run(["extern"]).filter((s) => s.task);
  assert.equal(external.length, 4);
  for (const s of external) {
    assert.ok(s.stars >= 10000 && s.when && s.review);
    assert.equal(run(["specialist", s.task, s.id]).active, false);
    assert.throws(() => specialist(s.task, [s.id, s.id]), /Overlap/);
    assert.throws(() => specialist(s.task, [], [s, s]), /Overlap/);
    assert.throws(() => specialist("advertenties", [s.id]), /niet bij/);
  }
  assert.equal(specialist("advertenties").candidate, null);
});

test("Alle taken samen, één opdracht tegelijk binnen het standaardbudget", (t) => {
  const p = example();
  p.tasks = catalog.map((t) => t.name);
  p.custom = [];
  for (const name of p.tasks) {
    p.notes[name] ??= "Alleen een concept.";
    p.work[name] ??= {
      input: "Goedgekeurde proef",
      output: "Rapport voor de eigenaar",
      accept: "Controle met referentie",
    };
  }
  const dir = setup(t, p);
  assert.ok(check(dir).technical);
  for (const task of catalog) {
    const result = prepare(dir, {
      vraag: "Controleer mijn voorbeeld.",
      taak: task.id,
    });
    assert.equal(result.phase, "concept", task.id);
    assert.ok(Buffer.byteLength(JSON.stringify(result)) <= 7800);
    assert.equal(
      Object.keys(result.context).filter((x) => x.endsWith("SKILL.md")).length,
      1,
    );
  }
});
test("Besparing per afgeronde opdracht telt herstel mee en vervalt bij kwaliteitsverlies", () => {
  const { measure } = require("../pakket/meting.cjs");
  const data = structuredClone(require("../setup/meting.json"));
  const result = run(["meting", "setup/meting.json"]);
  assert.equal(result.savedTokens, -150);
  assert.equal(result.after.attempts, 2);
  data.cases[0].after.accepted = false;
  assert.equal(measure(data).savedTokens, null);
  data.cases[0].after.model = "ander";
  assert.throws(() => measure(data), /model/);
});
test("Een akkoord vervalt als iemand intussen iets in de werkmap verandert", (t) => {
  const dir = setup(t),
    home = temp(t);
  const request = save(home, {
    revision: {
      date: "2026-12-21",
      owner: "Campagneleider",
      reason: "Meetplan versie twee",
      rechecked: ["bevestigde-verkoop"],
    },
    sources: [{ id: "meetplan", title: "Nieuwe meetdefinitie" }],
  });
  const plan = run(["wijzigplan", dir, request]);
  fs.appendFileSync(file(dir, "kennis/log.md"), "Later besluit");
  const before = scan(dir).fingerprint;
  assert.throws(
    () => run(["wijzig", dir, request, "--akkoord", plan.id]),
    /gewijzigd/,
  );
  assert.equal(scan(dir).fingerprint, before);
});

test("De routenaam is geen vrijbrief om de verkeerde invoer toe te passen", (t) => {
  const dir = setup(t);
  // Eén zin is genoeg. De agent vult aan en noemt zijn aannames. Alleen een lege vraag gaat terug.
  const short = prepare(dir, { vraag: "Maak mijn campagne beter" });
  assert.equal(short.phase, "concept");
  assert.match(short.instructie, /noem je aannames en stel hooguit één vraag/);
  assert.equal(prepare(dir, { vraag: "Doe dit beter", taak: "advertenties" }).phase, "verduidelijken");
  const wrong = prepare(dir, {
    vraag: "Controleer de factuur.",
    taak: "advertenties",
  });
  assert.equal(wrong.phase, "verduidelijken");
  const p = example();
  p.claims.push({ ...p.claims[0], id: "tweede" });
  const texts = scan(setup(t, p)).texts;
  assert.match(
    texts.get("kennis/wiki/tweede.md"),
    /\(bevestigde-verkoop\.md\)/,
  );
  assert.match(
    texts.get("kennis/wiki/bevestigde-verkoop.md"),
    /\(tweede\.md\)/,
  );
});

test("Een specialist verliest zijn plaats als de vereiste beoordeling of de drempel ontbreekt", () => {
  const ref = run(["extern", "seo-audit"]);
  for (const change of [
    { stars: 9999 },
    { review: "" },
    { when: "" },
    { status: "actief" },
  ])
    assert.throws(
      () => specialist("seo", [], [{ ...ref, ...change }]),
      /beoordeling/,
    );
});

test("Een korte taakzoekopdracht bevat geen onnodige instructies", () => {
  assert.ok(
    JSON.stringify(run(["taken"])).length <
      JSON.stringify(run(["skills"])).length / 10,
  );
  assert.ok(
    run(["taken", "boekhouding"]).some((row) => row[2] === "boekhouding"),
  );
});
test("Zelfstandig proefbedrijf verwijst naar de echte proefbron, zonder het rapport in de opdracht te laden", (t) => {
  const dir = temp(t);
  const { demo } = require("../setup/proefbedrijf.cjs");
  assert.equal(demo(dir).technical, true);
  const context = fresh(dir, {
    vraag: "Wat kostte de wintercampagne per bevestigde verkoop in november?",
    taak: "advertenties",
  });
  assert.ok(
    context.context["kennis/bronnen/meetplan.md"].includes("raw/campagnes.md"),
  );
  // De controlecode in hervat is willekeurig en kan toevallig ook 840 bevatten.
  assert.ok(!JSON.stringify({ ...context, hervat: null }).includes("840"));
  assert.ok(
    fs.readFileSync(file(dir, "raw/campagnes.md"), "utf8").includes("840"),
  );
  assert.throws(() => demo(dir));
});
