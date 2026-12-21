const { test } = require("node:test");
const assert = require("node:assert/strict");
const { generate, context, catalog, exportTo } = require("..");
const fs = require("node:fs"),
  path = require("node:path");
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
  t.after(() => fs.rmSync(dir, { recursive: true }));
  const root = exportTo(dir, p);
  assert.equal(path.dirname(root), dir);
  fs.writeFileSync(path.join(root, "AGENTS.md"), "Eigen tekst");
  assert.notEqual(exportTo(dir, p), root);
  assert.equal(
    fs.readFileSync(path.join(root, "AGENTS.md"), "utf8"),
    "Eigen tekst",
  );
});
