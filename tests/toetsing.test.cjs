const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const root = path.join(__dirname, "..");
// Het examen hoort bij het onderhoud en zit niet in het archief voor klanten.
const skip = !fs.existsSync(path.join(root, "toetsing")) && "geen onderhoudsmap";
const part = (name) => require("../toetsing/" + name);

test("Een passage telt alleen als zij letterlijk op de pagina staat", { skip }, () => {
  const { holds } = part("bronnen.cjs");
  const page =
    "<p>Vraag dit binnen <b>14&nbsp;dagen</b> , uiterlijk\n vrijdag &amp; schriftelijk.</p><script>binnen 30 dagen</script>";
  assert.ok(holds(page, "binnen 14 dagen, uiterlijk vrijdag & schriftelijk"));
  assert.ok(!holds(page, "binnen 15 dagen"));
  assert.ok(!holds(page, "binnen 30 dagen"));
});

test("Het examen onderscheidt beter, gelijk en slechter", { skip }, () => {
  const { verdict } = part("examen.cjs");
  const pairs = (before, after) => Array.from({ length: 30 }, (_, i) => [before, after(i)]);
  assert.equal(verdict(pairs(0.5, () => 0.8)).outcome, "beter");
  assert.equal(verdict(pairs(0.8, () => 0.5)).outcome, "slechter");
  assert.equal(verdict(pairs(0.5, () => 0.5)).outcome, "gelijk");
  // Ruis rond nul is geen verbetering en geen verslechtering.
  assert.equal(verdict(pairs(0.5, (i) => (i % 2 ? 0.7 : 0.3))).outcome, "gelijk");
});

test("De examenvragen zijn compleet en staan nergens in het pakket", { skip }, () => {
  const { questions } = part("examen.cjs");
  const [cases, agreements, lines] = ["vakvragen", "afspraken", "zinnen"].map((p) => questions(p, {}));
  for (const [list, least] of [[cases, 39], [agreements, 32], [lines, 120]]) {
    assert.ok(list.length >= least);
    assert.equal(new Set(list.map((c) => c.id)).size, list.length);
  }
  for (const c of [...cases, ...agreements])
    assert.ok(c.vraag && c.rubriek.length && c.rubriek.every(Boolean), c.id);
  const shipped = ["pakket", "setup", "bibliotheek"]
    .flatMap((d) => fs.readdirSync(path.join(root, d)).map((f) => path.join(root, d, f)))
    .filter((f) => /\.(json|cjs|js|md|html)$/.test(f))
    .map((f) => fs.readFileSync(f, "utf8"))
    .join("\n");
  for (const text of [...cases, ...agreements].map((c) => c.vraag).concat(lines.map((c) => c.zin)))
    assert.ok(!shipped.includes(text), "Uitgelekt: " + text.slice(0, 60));
});
