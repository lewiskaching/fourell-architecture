const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { wipe, copy, drop } = require("../pakket/bestand.cjs");
const { execFileSync } = require("node:child_process");
const { run, propose, apply } = require("../pakket/cli.cjs");
const { start, scan, hash } = require("../pakket/audit.cjs");
const { check } = require("../pakket/beheer.cjs");
const { SETTINGS } = require("../pakket/onderdelen.cjs");

const put = (root, name, body) => {
  const f = path.join(root, name);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, body);
};
const get = (root, name) => fs.readFileSync(path.join(root, name), "utf8");
const has = (root, name) => fs.existsSync(path.join(root, name));
// De hele map als lijst van pad en inhoud, zonder archief.
const state = (root, dir = "") =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const n = path.posix.join(dir, e.name);
    return n === "_archive" ? [] : e.isDirectory() ? state(root, n) : [[n, get(root, n)]];
  });
function company(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "é Fourell optimaal ")));
  t.after(() => wipe(root));
  put(root, "AGENTS.md", "# Start\n\n[Prijzen](prijzen v1.md) en [offerte](offerte.md) en [weg](bestaat-al-lang-niet.md)\n");
  put(root, "prijzen v1.md", "Uurtarief €60. Zie [offerte](offerte.md).\n");
  put(root, "offerte.md", "Gebruik `prijzen v1.md`.\n");
  put(root, "los.docx", "WORD");
  put(root, "raw/gesprek.md", "ORIGINEEL");
  put(root, "kennis/log.md", "# Logboek\n");
  return root;
}
const point = (...changes) => ({ title: "Eén geldige prijslijst", why: "Niemand rekent meer met een oud tarief.", proof: "Twee lijsten met een ander uurtarief.", first: true, changes });
const plan = (root, points, files = {}) => {
  put(root, "_voorstel/plan.json", JSON.stringify({ summary: "Twee prijslijsten.", good: ["Korte teksten"], points }));
  for (const [n, body] of Object.entries(files)) put(root, "_voorstel/nieuw/" + n, body);
};
const good = (root) =>
  plan(
    root,
    [
      point(
        { action: "verplaatsen", path: "prijzen v1.md", to: "bedrijf/prijzen.md", what: "Vaste plek" },
        { action: "aanpassen", path: "AGENTS.md", what: "Verwijst naar de vaste plek" },
        { action: "aanpassen", path: "offerte.md", what: "Verwijst naar de vaste plek" },
      ),
      point({ action: "archiveren", path: "los.docx", what: "Vervallen flyer" }, { action: "nieuw", path: "CONTEXT.md", what: "Werkafspraken" }),
    ],
    {
      "bedrijf/prijzen.md": "Uurtarief €60. Zie [offerte](../offerte.md).\n",
      "AGENTS.md": "# Start\n\n[Prijzen](bedrijf/prijzen.md) en [offerte](offerte.md)\n",
      "offerte.md": "Gebruik [prijzen](bedrijf/prijzen.md).\n",
      "CONTEXT.md": "# Werkwijze\n",
    },
  );

test("Een verbeterplan verandert niets tot het akkoord, gaat precies zo door en is in één keer terug te draaien", (t) => {
  const root = company(t),
    original = state(root);
  good(root);
  const shown = run(["optimaliseer", root]);
  assert.equal(shown.points.length, 2);
  assert.equal(shown.steps, undefined);
  assert.deepEqual(state(root).filter(([n]) => !n.startsWith("_voorstel")), original);
  assert.throws(() => run(["optimaliseer", root, "--akkoord", "verzonnen"]), /niet goedgekeurd/);
  const done = run(["optimaliseer", root, "--akkoord", shown.id]);
  assert.deepEqual([done.before.LINK, done.after.LINK], [1, undefined]);
  assert.ok(!has(root, "_voorstel") && !has(root, "prijzen v1.md") && !has(root, "los.docx"));
  const day = done.record.split("/")[1];
  assert.equal(get(root, "_archive/" + day + "/los.docx"), "WORD");
  assert.match(get(root, "_archive/" + day + "/AGENTS.md"), /prijzen v1/);
  assert.match(get(root, "_archive/_index.md"), /los\.docx \| vervallen \| Vervallen flyer/);
  assert.match(get(root, "_archive/AGENTS.md"), /gebruik niets uit deze map/);
  assert.match(get(root, "kennis/log.md"), /^# Logboek\n[\s\S]*optimalisatie, 2 punten/);
  assert.equal(get(root, "raw/gesprek.md"), "ORIGINEEL");

  const back = run(["terug", root]);
  assert.deepEqual(back.problems, []);
  run(["terug", root, "--akkoord", back.id]);
  const log = ([n]) => n !== "kennis/log.md";
  assert.deepEqual(state(root).filter(log), original.filter(log));
  assert.match(get(root, "kennis/log.md"), /teruggedraaid/);
  assert.match(get(root, "_archive/_index.md"), /teruggezet/);
  assert.throws(() => run(["terug", root]), /geen optimalisatie/);
});

test("Later werk blokkeert het terugdraaien in plaats van te verdwijnen", (t) => {
  const root = company(t);
  good(root);
  run(["optimaliseer", root, "--akkoord", run(["optimaliseer", root]).id]);
  put(root, "offerte.md", "Nieuwe tekst van de eigenaar");
  const back = run(["terug", root]);
  assert.equal(back.id, null);
  assert.match(back.problems.join(), /offerte\.md is daarna aangepast/);
  assert.throws(() => run(["terug", root, "--akkoord", "x"]), /niet goedgekeurd/);
  assert.equal(get(root, "offerte.md"), "Nieuwe tekst van de eigenaar");
});

test("Een wijziging na het tonen van het plan maakt het akkoord ongeldig", (t) => {
  for (const later of ["_voorstel/nieuw/CONTEXT.md", "offerte.md", "los.docx"]) {
    const root = company(t);
    good(root);
    const { id } = run(["optimaliseer", root]);
    put(root, later, "Intussen veranderd, ook in lengte");
    assert.throws(() => run(["optimaliseer", root, "--akkoord", id]), /gewijzigd/, later);
    assert.ok(!has(root, "_archive"));
  }
});

test("Een fout halverwege zet alles terug", (t) => {
  const root = company(t);
  good(root);
  const before = state(root),
    lib = require("../pakket/optimaliseer.cjs"),
    ready = lib.propose(root),
    real = fs.renameSync;
  let n = 0;
  t.mock.method(fs, "renameSync", (...a) => {
    if (++n === 4) throw Object.assign(Error("EBUSY"), { code: "EBUSY" });
    return real(...a);
  });
  assert.throws(() => lib.commit(ready, ready.id), /Niets gewijzigd/);
  t.mock.restoreAll();
  assert.deepEqual(state(root), before);
  assert.ok(!has(root, "_archive"));
});

test("Het plan blijft binnen de map, spaart originelen en laat geen kapotte verwijzing achter", (t) => {
  const root = company(t),
    outside = path.join(path.dirname(root), "buiten.md");
  const refuse = (changes, pattern, files) => {
    wipe(path.join(root, "_voorstel"));
    plan(root, [point(...changes)], files);
    assert.throws(() => run(["optimaliseer", root]), pattern);
  };
  const what = "Reden";
  for (const bad of ["../buiten.md", outside, "/etc/x.md", "C:/x.md", "a/../../b.md", "x.md:stroom"])
    refuse([{ action: "nieuw", path: bad, what }], /geen geldig pad/);
  refuse([{ action: "nieuw", path: ".git/hooks/x.md", what }], /verborgen/);
  refuse([{ action: "archiveren", path: "_archive", what }], /beheert het startpakket/);
  refuse([{ action: "archiveren", path: "raw/gesprek.md", what }], /origineel/);
  refuse([{ action: "verplaatsen", path: "raw", to: "bron", what }], /origineel/);
  refuse([{ action: "archiveren", path: "offerte.md", what }], /AGENTS\.md: verwijst straks naar iets wat daar niet staat, offerte\.md/);
  refuse([{ action: "verplaatsen", path: "prijzen v1.md", to: "a/prijzen.md", what }], /a\/prijzen\.md: verwijst straks/);
  refuse([{ action: "nieuw", path: "nieuw.md", what }], /concept ontbreekt/);
  refuse([{ action: "nieuw", path: "nieuw.md", what }], /bestaat-niet/, { "nieuw.md": "[x](bestaat-niet.md)" });
  refuse([{ action: "nieuw", path: "offerte.md", what }], /bestaat al/, { "offerte.md": "x" });
  refuse([{ action: "aanpassen", path: "kennis/log.md", what }], /alleen aangevuld/, { "kennis/log.md": "leeg" });
  refuse([{ action: "nieuw", path: ".claude/settings.json", what }], /exact de instellingen/, { ".claude/settings.json": '{"hooks":{}}' });
  refuse([{ action: "archiveren", path: "los.docx", what }, { action: "archiveren", path: "Los.docx", what }], /overlapt/);
  plan(root, [point({ action: "nieuw", path: ".claude/settings.json", what })], { ".claude/settings.json": JSON.stringify(SETTINGS) });
  assert.ok(run(["optimaliseer", root]).id);
  assert.ok(!has(root, "_archive"));
});

test("Een uitgesloten plek krijgt ook een technisch leesverbod", (t) => {
  const root = company(t),
    file = ".claude/settings.json",
    what = "Reden",
    say = () => run(["optimaliseer", root]).warnings.find((w) => w.includes(file)),
    wide = (deny) => JSON.stringify({ permissions: { ...SETTINGS.permissions, deny: [...SETTINGS.permissions.deny, ...deny] } });
  put(root, "personeel/loon.md", "geheim");
  put(root, "_voorstel/niet-lezen.txt", "personeel\n");
  plan(root, [point({ action: "nieuw", path: "a.md", what })], { "a.md": "x" });
  assert.match(say(), /nieuw/);
  // Zonder concept komt de vaste inhoud mee, en pas na akkoord staat zij in de map.
  plan(root, [point({ action: "nieuw", path: "a.md", what }, { action: "nieuw", path: file, what })], { "a.md": "x" });
  assert.equal(say(), undefined);
  assert.ok(!has(root, file));
  run(["optimaliseer", root, "--akkoord", run(["optimaliseer", root]).id]);
  const body = fs.readFileSync(path.join(root, file), "utf8");
  assert.deepEqual(JSON.parse(body), JSON.parse(wide(["Read(./personeel/**)"])));
  wipe(path.join(root, ".claude"));
  // Een veilige versie van een eerdere ronde wordt aangevuld.
  put(root, file, wide([]));
  plan(root, [point({ action: "aanpassen", path: file, what })]);
  run(["optimaliseer", root, "--akkoord", run(["optimaliseer", root]).id]);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, file), "utf8")), JSON.parse(body));
  run(["terug", root, "--akkoord", run(["terug", root]).id]);
  assert.equal(fs.readFileSync(path.join(root, file), "utf8"), wide([]));
  wipe(path.join(root, ".claude"));
  // Iets anders dan een leesverbod komt er niet door.
  for (const bad of [wide(["Bash(*)"]), JSON.stringify({ ...JSON.parse(body), hooks: {} }), JSON.stringify({ permissions: { ...SETTINGS.permissions, allow: ["Bash(*)"] } })]) {
    plan(root, [point({ action: "nieuw", path: file, what })], { [file]: bad });
    assert.throws(() => run(["optimaliseer", root]), /exact de instellingen/);
  }
  // Eigen instellingen van de klant blijven van de klant.
  put(root, file, '{"hooks":{}}');
  wipe(path.join(root, "_voorstel/nieuw"));
  plan(root, [point({ action: "nieuw", path: "b.md", what })], { "b.md": "x" });
  assert.match(say(), /Vraag de eigenaar/);
  plan(root, [point({ action: "aanpassen", path: file, what })], {});
  assert.throws(() => run(["optimaliseer", root]), /eigen instellingen van de klant/);
});

test("Een koppeling naar buiten wordt nergens gevolgd", (t) => {
  const root = company(t),
    other = company(t);
  fs.symlinkSync(other, path.join(root, "gedeeld"), process.platform === "win32" ? "junction" : "dir");
  plan(root, [point({ action: "archiveren", path: "gedeeld/offerte.md", what: "Reden" })]);
  assert.throws(() => run(["optimaliseer", root]), /koppeling/);
  assert.ok(has(other, "offerte.md"));
});

test("Vakgenoten komen naast bestaande documenten en raken er geen aan", (t) => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "é Fourell kantoor ")));
  t.after(() => wipe(root));
  put(root, "Offertes/Offerte Bakker.docx", "WORD");
  const p = structuredClone(require("../setup/voorbeeld.json"));
  p.sources[0].status = p.claims[0].status = "bevestigd";
  p.sources[0].review = "2099-01-01";
  assert.equal(start(root).route, "documenten");
  assert.equal(run(["begeleid", root]).field, "goal");
  put(root, "_voorstel/profiel.json", JSON.stringify(p));
  assert.equal(run(["begeleid", root, path.join(root, "_voorstel/profiel.json")]).route, "voorstel");
  const profile = path.join(root, "_voorstel/profiel.json");
  run(["installeer", root, profile, "--akkoord", run(["plan", root, profile]).id]);
  assert.ok(!has(root, "_voorstel") && has(root, "beheer/profiel.json"));
  assert.equal(get(root, "Offertes/Offerte Bakker.docx"), "WORD");
  assert.equal(check(root).technical, true);
  assert.equal(start(root).route, "werkplek");
  assert.throws(() => run(["optimaliseer", root]), /al een Fourell-werkmap/);
  assert.throws(() => propose(root, p), /al een Fourell-werkmap/);

  const taken = company(t);
  assert.throws(() => propose(taken, p), /al in gebruik: .*AGENTS\.md/);
  assert.match(get(taken, "AGENTS.md"), /Prijzen/);
});

test("Sporen van het gereedschap en het startpakket zelf tellen niet als klantinhoud", (t) => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "é Fourell leeg ")));
  t.after(() => wipe(root));
  put(root, "_voorstel/profiel.json", "{}");
  put(root, ".claude/settings.local.json", "{}");
  assert.equal(start(root).route, "nieuw");
  // Het pakket in de klantmap, zoals bij een kopie vanuit die map.
  const pack = path.join(root, "fourell-architecture");
  for (const n of ["pakket", "package.json"]) copy(n, path.join(pack, n));
  put(pack, "AGENTS.md", "# Pakket");
  const cli = (...a) => JSON.parse(execFileSync(process.execPath, [path.join(pack, "pakket/cli.cjs"), ...a], { cwd: root, encoding: "utf8" }));
  assert.equal(cli("begeleid", ".").route, "nieuw");
  put(root, "notitie.md", "Tekst");
  const found = cli("audit", ".");
  assert.equal(found.summary.markdown, 1);
  assert.ok(found.summary.skipped.includes("fourell-architecture"));
  assert.throws(() => start("pakket"), /buiten/);
  // Ook als het gereedschap vanaf een andere plek draait, is de kopie geen klantinhoud.
  assert.equal(scan(root).summary.markdown, 1);
  wipe(path.join(root, "notitie.md"));
  assert.equal(start(root).route, "nieuw");
});

test("Een aangepaste registratie kan nooit een map of iets anders laten wissen", (t) => {
  const root = company(t);
  good(root);
  run(["optimaliseer", root, "--akkoord", run(["optimaliseer", root]).id]);
  const day = fs.readdirSync(path.join(root, "_archive")).find((n) => /^\d{4}-/.test(n)),
    file = "_archive/" + day + "/ronde.json",
    body = JSON.parse(get(root, file)),
    before = state(root);
  for (const step of [
    { kind: "anders", name: "raw", from: "bestaat-niet", to: "AGENTS.md" },
    { kind: "anders", name: ".", from: "bestaat-niet", to: "AGENTS.md" },
    { kind: "write", name: ".", old: null, sha: "x" },
    { kind: "write", name: "", old: null, sha: "x" },
    { kind: "write", name: "raw", old: null, sha: "x" },
    { kind: "move", from: "AGENTS.md" },
  ]) {
    put(root, file, JSON.stringify({ ...body, steps: [step] }));
    assert.throws(() => run(["terug", root, "--akkoord", run(["terug", root]).id]), /Ongeldige registratie/, JSON.stringify(step));
    assert.deepEqual(state(root), before);
  }
  // Een koppeling naar buiten wordt nooit gevolgd, ook niet via een andere schuine streep of nadat een stap haar terugzet.
  const other = company(t),
    link = (at) => fs.symlinkSync(other, path.join(root, at), process.platform === "win32" ? "junction" : "dir"),
    text = "Uurtarief\n";
  put(other, "doel.md", text);
  link("uit");
  put(root, file, JSON.stringify({ ...body, steps: [{ kind: "write", name: "uit\\doel.md", old: null, sha: hash(text) }] }));
  assert.throws(() => run(["terug", root]), /Ongeldige registratie/);
  put(root, "map/uit/doel.md", text);
  put(root, "_archive/" + day + "/kwaad/a.md", "x");
  link("_archive/" + day + "/kwaad/uit");
  put(root, file, JSON.stringify({ ...body, steps: [
    { kind: "write", name: "map/uit/doel.md", old: null, sha: hash(text) },
    { kind: "move", from: "map", to: "_archive/" + day + "/kwaad" },
    { kind: "move", from: "elders", to: "map" },
  ] }));
  const { id } = run(["terug", root]);
  assert.ok(id);
  assert.throws(() => run(["terug", root, "--akkoord", id]), /Niet alles is teruggezet.*doel\.md/);
  assert.equal(get(other, "doel.md"), text);
  // Ook de wisfunctie zelf weigert een map.
  assert.throws(() => drop(path.join(root, "raw")));
  assert.ok(has(root, "raw/gesprek.md"));
});
