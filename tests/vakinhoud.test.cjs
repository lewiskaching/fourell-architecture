const test = require("node:test");
const assert = require("node:assert/strict");
const { catalog, generate, inspectProfile } = require("..");
const { validate, manual, trial } = require("../pakket/skills.cjs");
const example = () => structuredClone(require("../setup/voorbeeld.json"));

test("Elke skill bevat vakoordeel, valkuilen, bevoegdheid en proeven op seniorniveau", () => {
  for (const t of validate()) {
    const skill = manual(t);
    for (const part of [t.decision, ...t.judgement, ...t.traps])
      assert.ok(skill.includes(part), t.id + " mist " + part);
    assert.ok(skill.includes(t.boundary), t.id);
    assert.ok(Buffer.byteLength(skill) <= 3000, t.id + " is te groot");
    assert.ok(t.cases.some((c) => c.kind === "valkuil"), t.id);
  }
  const [first] = catalog;
  for (const patch of [
    { judgement: ["Eén regel"] },
    { traps: [] },
    { boundary: "" },
    { cases: [{ kind: "onbekend", input: "x", expected: "y" }] },
    { terms: ["los"] },
  ])
    assert.throws(() => validate([{ ...first, ...patch }]), /ontbreekt/);
});

test("Elke vakregel noemt haar bron en controledatum, ook in de klantmap", () => {
  const norms = validate().flatMap((t) => t.norms.map((n) => [t, n]));
  assert.ok(norms.length >= 27);
  for (const [t, n] of norms) {
    const line = manual(t).split("\n").find((l) => l.includes(n.rule.slice(0, -1)));
    for (const s of n.sources) assert.ok(line?.includes(s.name), t.id + " mist " + s.name);
    assert.match(line, /; gecontroleerd [a-z]+ 20\d\d\)\.$/);
  }
  const t = catalog.find((t) => t.norms.length),
    [n] = t.norms,
    [s] = n.sources;
  for (const bad of [
    "Losse tekst zonder bron.",
    { ...n, checked: "2026-02-30" },
    { ...n, sources: [] },
    { ...n, sources: [{ ...s, url: "http://voorbeeld.nl" }] },
    { ...n, sources: [{ ...s, quote: "" }] },
  ])
    assert.throws(() => validate([{ ...t, norms: [bad] }]), /Bron of controledatum/);
});

test("De uitvoerder ziet het verwachte antwoord van een proef niet", () => {
  const p = example();
  p.tasks = catalog.map((t) => t.name);
  p.custom = [];
  const files = generate(p);
  for (const t of catalog) {
    const base = Object.keys(files).find((f) => f.endsWith("/" + t.id + "/SKILL.md"));
    const dir = base.slice(0, -"SKILL.md".length);
    for (const answer of [t.expected, ...t.cases.map((c) => c.expected)]) {
      assert.ok(files[dir + "proef.md"].includes(answer), t.id);
      for (const [name, body] of Object.entries(files))
        if (name !== dir + "proef.md" && !name.endsWith(".json"))
          assert.ok(!body.includes(answer), name + " verklapt " + t.id);
    }
    for (const file of ["SKILL.md", "CONTEXT.md", "afspraken.md"])
      assert.ok(!files[dir + file].includes("proef.md"), file);
    assert.ok(files["beheer/proeven.md"].includes(dir.slice(6) + "proef.md"));
  }
});

test("Herzieningen zijn gespreid en gevoelig werk komt het eerst aan de beurt", () => {
  const months = {};
  for (const t of catalog)
    months[t.reviewBy.slice(0, 7)] = (months[t.reviewBy.slice(0, 7)] || 0) + 1;
  assert.ok(Math.max(...Object.values(months)) <= catalog.length * 0.4);
  const latest = (risk) =>
    catalog.filter((t) => t.risk === risk).map((t) => t.reviewBy).sort().at(-1);
  assert.ok(latest("beperkt") < latest("intern"));
});

test("Maatwerk krijgt dezelfde diepgang en ontbrekende diepgang blijft zichtbaar", () => {
  const p = example();
  for (const k of ["decision", "judgement", "traps", "stop", "boundary", "cases"])
    delete p.custom[0][k];
  const thin = inspectProfile(p);
  assert.equal(thin.ready, true);
  assert.deepEqual(
    thin.depth.map((d) => d.field),
    ["decision", "judgement", "traps", "stop", "boundary", "cases"],
  );
  assert.ok(thin.depth.every((d) => d.task === "Drukproef" && d.question));
  assert.match(
    generate(p)["teams/studio/drukproef/SKILL.md"],
    /Nog aan te vullen door de vakspecialist/,
  );
  Object.assign(p.custom[0], {
    decision: "Kan dit zonder herdruk de pers op?",
    judgement: ["Controleer eerst de afloop.", "Meet de gevouwen maat.", "Een zwarte tekst staat in één kleur."],
    traps: ["Een pdf op 100% kan verkleind zijn geplaatst."],
    stop: "Stop zonder goedgekeurde referentieversie.",
    boundary: "De studiochef keurt goed.",
    cases: [{ kind: "valkuil", input: "Afloop 1 mm, eis 3 mm.", expected: "Afkeuren met vindplaats." }],
    terms: ["drukbestand*", "afloop"],
  });
  assert.deepEqual(inspectProfile(p).depth, []);
  const files = generate(p),
    skill = files["teams/studio/drukproef/SKILL.md"];
  assert.match(skill, /De studiochef keurt goed/);
  assert.match(skill, /Controleer eerst de afloop/);
  assert.doesNotMatch(skill, /Nog aan te vullen|Afkeuren met vindplaats/);
  assert.match(trial(p.custom[0]), /Afkeuren met vindplaats/);
  assert.throws(
    () => inspectProfile({ ...p, custom: [{ ...p.custom[0], traps: "tekst" }] }),
    /lijst/,
  );
});

test("Het taakcontract noemt de echte gevoeligheid en bevoegdheid", () => {
  const files = generate(example());
  const finance = files["teams/financien/boekhouding/CONTEXT.md"];
  assert.match(finance, /^gevoeligheid: beperkt$/m);
  assert.match(finance, /^bevoegdheid: concept$/m);
  assert.doesNotMatch(JSON.stringify(files), /ai-level|governance: internal/);
  assert.match(files["teams/studio/drukproef/CONTEXT.md"], /^gevoeligheid: onbeoordeeld$/m);
});
