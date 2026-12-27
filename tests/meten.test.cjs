// Meetfouten uit de eerste proef in de praktijk. Een controle die ten onrechte alarm slaat, wordt genegeerd.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { wipe } = require("../pakket/bestand.cjs");
const { run } = require("../pakket/cli.cjs");
const { inspect } = require("../pakket/keuring.cjs");
const { scan } = require("../pakket/audit.cjs");
const { version } = require("../package.json");

function temp(t) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "é Fourell meten ")));
  t.after(() => wipe(dir));
  return dir;
}
const put = (root, name, body) => {
  const f = path.join(root, name);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, body);
};
const LONG = "woord ".repeat(2000); // 12.000 bytes, drie samen gaan over de grens
const eight = (dir) => inspect(dir).open.find((p) => p.nr === 8);

test("Een keuzetabel telt de vaste bestanden plus het zwaarste dossier", (t) => {
  const dir = temp(t),
    names = Array.from({ length: 22 }, (_, i) => "vak-" + (i + 1)),
    make = (above, head, rows = names) =>
      "# Marketing\n\n" + above + "\n\n| " + head + " |\n| --- | --- |\n" + rows.map((n) => "| [" + n + "](" + n + ".md) | werk " + n + " |").join("\n") + "\n";
  put(dir, "AGENTS.md", "# Start\n\n- [Marketing](marketing/CONTEXT.md)\n");
  for (const n of names) put(dir, "marketing/" + n + ".md", LONG);
  put(dir, "marketing/CONTEXT.md", make("Kies het dossier dat bij de opdracht past.", "Dossier | Voor"));
  assert.equal(eight(dir), undefined);
  // Ook zonder zin erboven, als de kop zegt waarop je kiest.
  put(dir, "marketing/CONTEXT.md", make("Overzicht.", "Dossier | Opdracht"));
  assert.equal(eight(dir), undefined);
  // Een lijst werkt net zo.
  put(dir, "marketing/CONTEXT.md", "# Marketing\n\nLees één dossier:\n\n" + names.map((n) => "- [" + n + "](" + n + ".md)").join("\n") + "\n");
  assert.equal(eight(dir), undefined);
  // Het zwaarste dossier telt wel mee.
  put(dir, "marketing/vak-7.md", LONG.repeat(3));
  assert.match(eight(dir).bewijs.join(), /marketing/);
  put(dir, "marketing/vak-7.md", LONG);
  // Een aanbod van een paar bestanden per keuze telt per keuze, ook als de regel doorloopt.
  const few = names.slice(0, 5),
    bullets = (above, mark = (i) => "-") => "# Marketing\n\n" + above + "\n\n" + few.map((n, i) => mark(i) + " Lees [" + n + "](" + n + ".md)").join("\n") + "\n";
  put(dir, "marketing/CONTEXT.md", bullets("Lees alleen wat bij de opdracht past."));
  assert.equal(eight(dir), undefined);
  put(dir, "marketing/CONTEXT.md", make("Kies het dossier dat past. Doorloop daarna de stappen uit de werkwijze.", "Dossier | Voor"));
  assert.equal(eight(dir), undefined);
  // Bestanden die samen verplicht zijn, blijven samen tellen. Ook in een tabel, en ook bij twijfel.
  for (const text of [
    bullets("Lees alleen de volgende bestanden:"),
    bullets("Kies eerst de vorm. Doorloop daarna de stappen."),
    bullets("Kies eerst de vorm.", (i) => i + 1 + "."),
    make("Lees vooraf deze vijf bestanden.", "Bestand | Onderwerp", few),
    "# Marketing\n\nKies het dossier dat past.\n\n- Offerte: lees [a](vak-1.md),\n  daarna [b](vak-2.md)\n  en ook [c](vak-3.md).\n- Klacht: lees [d](vak-4.md).\n",
    make("Lees deze bestanden altijd allemaal.", "Bestand | Opdracht"),
    make("Nodig voor ieder werk.", "Bestand | Waarom"),
    "# Marketing\n\nLees " + names.map((n) => "[" + n + "](" + n + ".md)").join(", ") + ".\n",
    // Een dossier dat ook los als verplicht wordt genoemd, is geen keuze meer.
    make("Kies het dossier dat past.", "Dossier | Voor") + "\n## Invoer\n\nLees altijd [een](vak-1.md), [twee](vak-2.md) en [drie](vak-3.md).\n",
  ]) {
    put(dir, "marketing/CONTEXT.md", text);
    assert.match(eight(dir)?.bewijs.join() || "", /marketing/, text.slice(0, 80));
  }
});

test("Wat bewust is uitgesloten mag ontbreken, een tikfout niet", (t) => {
  const dir = temp(t),
    found = () => scan(dir).summary.findings.filter((f) => f.code === "UITGESLOTEN");
  put(dir, "AGENTS.md", "# Start\n");
  put(dir, "personeel/loon.md", "geheim [kapot](weg.md)");
  put(dir, "_voorstel/niet-lezen.txt", ".env\npersoneel\n");
  put(dir, "niet-lezen.txt", ".env\npersoneel\n");
  // Dezelfde regel op twee plekken is één melding, met de uitweg erbij.
  assert.equal(found().length, 1);
  assert.match(found()[0].action, /mag ontbreken/);
  for (const f of ["_voorstel/niet-lezen.txt", "niet-lezen.txt"]) put(dir, f, ".env # mag ontbreken\npersoneel\n");
  assert.deepEqual(found(), []);
  assert.doesNotMatch(JSON.stringify(run(["audit", dir])), /weg\.md/);
  // Lijkt de naam op iets dat er wel staat, dan is het waarschijnlijk een tikfout.
  put(dir, "niet-lezen.txt", "personel # mag ontbreken\n");
  wipe(path.join(dir, "_voorstel"));
  assert.equal(found().length, 1);
  assert.match(found()[0].action, /personeel/);
  // De eigenaar heeft het laatste woord. Anders blijft een map met dossier 1 en dossier 2 voor altijd geblokkeerd.
  put(dir, "niet-lezen.txt", "personel # mag ontbreken, nagekeken\n");
  assert.deepEqual(found(), []);
  // Een schuine streep of sterretje om de map heen sluit de map gewoon.
  for (const line of ["/personeel", "personeel/*", "./personeel/**", "personeel//loon.md"]) {
    put(dir, "niet-lezen.txt", line + "\n");
    assert.deepEqual(found(), [], line);
    assert.doesNotMatch(JSON.stringify(run(["audit", dir])), /weg\.md/, line);
  }
  // Ook een tikfout in de bovenliggende map, een andere plek of een ander bestandstype valt op.
  put(dir, "HR/salarissen/lijst.md", "geheim");
  put(dir, "beleid.md", "geheim");
  for (const [line, hint] of [["salarissen", /HR\/salarissen/], ["beleid", /beleid\.md/], ["personeel/../beleid.md", /omweg/], ["personeel/./loon.md", /omweg/], ["../elders", /omweg/], ["pers*", /sterretje/], ["C:/map/personeel", /hoofdmap/]]) {
    put(dir, "niet-lezen.txt", "personeel\n" + line + " # mag ontbreken\n");
    assert.equal(found().length, 1, line);
    assert.match(found()[0].action, hint);
  }
  for (const line of ["Personel/loon.md", "loon", "personeel/laon.md", "personeel/olon.md"]) {
    put(dir, "niet-lezen.txt", line + " # mag ontbreken\n");
    assert.match(found()[0]?.action || "", /personeel\/loon\.md/, line);
  }
  // Wat al onder een gesloten map valt of verborgen is, bestaat gewoon.
  put(dir, ".prive/x.md", "geheim");
  put(dir, "niet-lezen.txt", "personeel\npersoneel/loon.md\n.prive\n");
  assert.deepEqual(found(), []);
  // Verschijnt het bestand later, dan is het gewoon beschermd.
  put(dir, "niet-lezen.txt", "notitie.md # mag ontbreken\npersoneel\n");
  put(dir, "notitie.md", "[kapot](weg.md)");
  assert.deepEqual(found(), []);
  assert.doesNotMatch(JSON.stringify(run(["audit", dir])), /weg\.md/);
});

const PNG = Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), Buffer.from([0, 255, 254, 13, 10, 0, 200])]);
const JPG = Buffer.concat([Buffer.from("ffd8ffe0", "hex"), Buffer.alloc(200, 129)]);
test("Een logo kan mee in het plan en komt byte voor byte terug", (t) => {
  const dir = temp(t),
    raw = (n) => fs.readFileSync(path.join(dir, n)),
    plan = (changes, files = {}) => {
      put(dir, "_voorstel/plan.json", JSON.stringify({ summary: "Logo", points: [{ title: "Huisstijl", why: "Iedereen gebruikt hetzelfde logo.", proof: "Er staan twee logo's.", changes }] }));
      for (const [n, body] of Object.entries(files)) put(dir, "_voorstel/nieuw/" + n, body);
    },
    go = () => run(["optimaliseer", dir, "--akkoord", run(["optimaliseer", dir]).id]),
    what = "Vaste plek";
  put(dir, "AGENTS.md", "# Start\n");
  put(dir, "merk/oud.jpg", JPG);
  const other = Buffer.concat([JPG, Buffer.from([1, 2, 3])]),
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><text>caf&#233;</text><path fill="url(#a)" d="M0 0h9v9z"/></svg>\n';
  plan(
    [
      { action: "nieuw", path: "merk/logo.png", what },
      { action: "nieuw", path: "merk/logo.svg", what },
      { action: "aanpassen", path: "merk/oud.jpg", what },
      { action: "aanpassen", path: "AGENTS.md", what },
    ],
    { "merk/logo.png": PNG, "merk/logo.svg": svg, "merk/oud.jpg": other, "AGENTS.md": "# Start\n\n![logo](merk/logo.png)\n" },
  );
  // Zo exporteren tekenprogramma's een logo.
  put(dir, "_voorstel/nieuw/merk/logo.svg", '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Export -->\n<svg id="Laag_1" data-name="Laag 1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 9 9"><defs><style>.cls-1{fill:#0a5;}.cls-2{fill:url(#v);}</style><linearGradient id="v" gradientTransform="rotate(45)"><stop offset="0" stop-color="#fff"/></linearGradient></defs><g><path class="cls-1" d="M0,0h9v9z" transform="translate(1 2)"/><use xlink:href="#v"/></g><title>caf&#233;</title></svg>');
  assert.ok(run(["optimaliseer", dir]).id);
  put(dir, "_voorstel/nieuw/merk/logo.svg", svg);
  const shown = run(["optimaliseer", dir]).points[0].changes[0];
  // De klant ziet wat voor bestand het is, en het controlegetal hoort bij het akkoord.
  assert.equal(shown.beeld.soort, "png");
  assert.equal(shown.beeld.bytes, PNG.length);
  assert.match(shown.beeld.controlegetal, /^[a-f0-9]{64}$/);
  const id = run(["optimaliseer", dir]).id;
  put(dir, "_voorstel/nieuw/merk/logo.png", Buffer.concat([PNG, Buffer.from([9])]));
  assert.throws(() => run(["optimaliseer", dir, "--akkoord", id]), /gewijzigd/);
  put(dir, "_voorstel/nieuw/merk/logo.png", PNG);
  go();
  assert.ok(raw("merk/logo.png").equals(PNG) && raw("merk/oud.jpg").equals(other));
  run(["terug", dir, "--akkoord", run(["terug", dir]).id]);
  assert.ok(!fs.existsSync(path.join(dir, "merk/logo.png")) && !fs.existsSync(path.join(dir, "merk/logo.svg")));
  assert.ok(raw("merk/oud.jpg").equals(JPG));

  const refuse = (name, body, why) => {
    wipe(path.join(dir, "_voorstel"));
    plan([{ action: "nieuw", path: name, what }], { [name]: body });
    assert.throws(() => run(["optimaliseer", dir]), why, name);
  };
  refuse("a.png", JPG, /geen png/);
  refuse("a.jpg", Buffer.from("<script>alert(1)</script>"), /geen jpg/);
  refuse("a.exe", Buffer.from("MZ"), /tekst of beeld/);
  refuse("a.png", Buffer.concat([PNG, Buffer.alloc(11 * 1024 * 1024)]), /te groot/);
  for (const bad of [
    '<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:s="http://www.w3.org/2000/svg"><s:script>1</s:script></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><a href="#a"><set attributeName="href" to="&#106;avascript:x()"/></a></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" onload="x()"/>',
    '<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:x()"/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://elders.nl/x.png"/></svg>',
    '<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///c:/x">]><svg xmlns="http://www.w3.org/2000/svg">&x;</svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><style>@import url(//elders.nl/a.css)</style></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><style>a{background:u\\72l(//elders.nl/a)}</style></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><style>a{background:image-set("https://elders.nl/a.png" 1x)}</style></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><rect style="fill:u&#114;l(//elders.nl/a)"/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><a href="#a"><animate attributeName="&#104;ref" values="x"/></a></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:h="http://www.w3.org/1999/xhtml"><h:body/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><rect fill="url(vreemd.svg#a)"/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><g onbekend="1"/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><g <g/></svg>',
    '<?xml version="1.0" encoding="ISO-2022-JP"?><svg xmlns="http://www.w3.org/2000/svg"><g/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><title>\u001b(J</title></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><style><g/>@import "//elders.nl/a.css";</style></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><style>a{fill:red}<g/></style></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><!--><script>1</script>--></svg>',
    "gewone tekst",
  ])
    refuse("a.svg", bad, /svg/);
});

// Een oud pakket naast een nieuwe versie is hoe een klant de verkeerde versie krijgt.
const stale = (dir) =>
  !fs.existsSync(dir) ? [] : fs.readdirSync(dir).filter((n) => /\d+\.\d+\.\d+/.test(n) && n.match(/\d+\.\d+\.\d+/)[0] !== version);
test("Een klaargezet pakket hoort bij deze versie", (t) => {
  const dir = temp(t);
  put(dir, "fourell-architecture-0.1.0.tgz", "x");
  put(dir, "fourell-architecture-" + version + ".tgz", "x");
  assert.deepEqual(stale(dir), ["fourell-architecture-0.1.0.tgz"]);
  assert.deepEqual(stale(path.join(__dirname, "..", "release")), [], "release/ bevat een andere versie dan package.json (" + version + "). Maak haar opnieuw met npm run uitgave en haal de oude weg.");
});
