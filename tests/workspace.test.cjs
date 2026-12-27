const { test } = require("node:test");
const assert = require("node:assert/strict");
const { generate, context, catalog, exportTo } = require("..");
const fs = require("node:fs"),
  path = require("node:path");
const { wipe } = require("../pakket/bestand.cjs");
const p = {
  date: "2026-01-01",
  name: "../test",
  about: "Bureau",
  goal: "Controle",
  tasks: ["Boekhouding", "Webdesign"],
  notes: { Boekhouding: "e-Boekhouden.nl", SEO: "TEST-UITGESLOTEN-SEO-7391" },
};
test("Klantmap bevat uitsluitend geselecteerde taken en bestaande links", () => {
  const files = generate(p);
  assert.equal(
    Object.keys(files).filter((f) => f.endsWith("SKILL.md")).length,
    2,
  );
  assert.ok(
    files["teams/financien/boekhouding/afspraken.md"].includes(
      "e-Boekhouden.nl",
    ),
  );
  assert.ok(!JSON.stringify(files).includes("TEST-UITGESLOTEN-SEO-7391"));
  assert.ok(!context(p).includes("TEST-UITGESLOTEN-SEO-7391"));
  for (const [file, text] of Object.entries(files))
    for (const [, link] of text.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(files[path.posix.join(path.posix.dirname(file), link)], link);
});
test("Lege intake wordt geweigerd", () =>
  assert.throws(() => generate({ ...p, tasks: [] })));
test("Alle skills kunnen afzonderlijk worden gekozen", () => {
  for (const item of catalog)
    assert.equal(
      Object.keys(generate({ ...p, tasks: [item.name] })).filter((f) =>
        f.endsWith("SKILL.md"),
      ).length,
      1,
    );
});
test("Tweede export overschrijft geen bestaande bestanden", (t) => {
  const dir = fs.mkdtempSync(path.resolve(".test-data-"));
  t.after(() => wipe(dir));
  const root = exportTo(dir, p);
  assert.equal(path.dirname(root), dir);
  fs.writeFileSync(path.join(root, "AGENTS.md"), "Eigen tekst");
  assert.notEqual(exportTo(dir, p), root);
  assert.equal(
    fs.readFileSync(path.join(root, "AGENTS.md"), "utf8"),
    "Eigen tekst",
  );
});
test("De ingang brengt een agent in één stap bij de vakkennis van elke taak", () => {
  const { catalog } = require("..");
  const files = generate({
      ...structuredClone(require("../setup/voorbeeld.json")),
      custom: [],
      tasks: catalog.map((t) => t.name),
    }),
    entry = files["AGENTS.md"];
  // Gemeten met een klein model: zonder directe tabel en opdracht opende het de skill 1 op 6 keer, met 6 op 6.
  assert.match(entry, /Open vóór ieder inhoudelijk antwoord/);
  const links = [...entry.matchAll(/\]\((teams\/[^)]+SKILL\.md)\)/g)].map((m) => m[1]);
  assert.equal(links.length, catalog.length);
  for (const link of links) assert.ok(files[link], link);
  // De vaste ingang blijft klein. Eigen afspraken krijgen hooguit 3.000 bytes extra.
  assert.ok(Buffer.byteLength(entry.split("## Eigen afspraken")[0]) <= 5000);
  assert.ok(Buffer.byteLength(entry) <= 8500);
});
