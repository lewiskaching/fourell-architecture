// Een reservekopie die nooit is teruggezet, is geen zekerheid. Een sleutel in een oude versie is nog steeds gelekt.
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  { execFileSync, spawnSync } = require("node:child_process");
const { run } = require("../pakket/cli.cjs");
const temp = (t) => {
  const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "kopie-")));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
};
const put = (dir, f, body) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
  fs.writeFileSync(path.join(dir, f), body);
};

test("Een kopie wordt teruggezet en vergeleken, en meldt wat is overgeslagen", (t) => {
  const dir = path.join(temp(t), "Bedrijf"),
    to = temp(t),
    before = fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("terugzetten-")).length;
  put(dir, "AGENTS.md", "# Wegwijzer\n");
  put(dir, "beeld/logo.png", Buffer.from([0x89, 0x50, 0, 255, 13, 10]));
  put(dir, "leeg/.gitkeep", "");
  put(dir, "personeel/dossier.md", "GEHEIM");
  put(dir, "niet-lezen.txt", "personeel\n");
  const r = run(["kopie", dir, to]);
  assert.equal(r.teruggezet, true);
  assert.equal(r.bestanden, 4);
  assert.deepEqual(fs.readFileSync(path.join(r.kopie, "beeld/logo.png")), fs.readFileSync(path.join(dir, "beeld/logo.png")));
  assert.deepEqual(r.overgeslagen.map((x) => x.plek), ["personeel"]);
  assert.ok(!fs.existsSync(path.join(r.kopie, "personeel")));
  // De testmappen staan op één schijf. Dat telt nooit als tweede plek.
  assert.equal(r.tweedePlek, "nee");
  assert.match(r.vervolg, /telt niet als tweede plek/);
  assert.notEqual(run(["kopie", dir, to]).kopie, r.kopie);
  assert.equal(fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("terugzetten-")).length, before);
  // Een accent kan op twee manieren zijn opgeslagen. De geschiedenis bevat ook wat is uitgesloten.
  put(dir, "Priv\u00e9/x.md".normalize("NFD"), "GEHEIM");
  put(dir, ".git/HEAD", "ref: refs/heads/main\n");
  for (const n of ["HEAD", "objects/x", "refs/x"]) put(dir, "oud.bundel/" + n, "x");
  put(dir, "niet-lezen.txt", "personeel\nPriv\u00e9\n");
  assert.deepEqual(run(["kopie", dir, to]).overgeslagen.map((x) => x.plek.normalize("NFC")).sort(), [".git", "Priv\u00e9", "oud.bundel", "personeel"]);
  assert.throws(() => run(["kopie", dir, path.join(dir, "beeld")]), /geen reservekopie/);
  assert.throws(() => run(["kopie", dir, path.join(to, "bestaat-niet")]), /bestaande plek/);
});

test("Oude versies van Git worden doorzocht zonder ooit een waarde te tonen", (t) => {
  const dir = temp(t),
    git = (...a) => execFileSync("git", ["-c", "user.name=x", "-c", "user.email=x@example.invalid", "-c", "core.autocrlf=false", ...a], { cwd: dir, stdio: "pipe" }),
    // Los opgebouwd, zodat dit pakket zelf geen sleutelvorm bevat.
    key = "AKIA" + "Q".repeat(16),
    word = "Zomer" + "2026!strand";
  assert.match(run(["geschiedenis", dir]).vervolg, /geen geschiedenis/);
  git("init", "-q");
  put(dir, "config.txt", "naam=x\nsleutel " + key + "\n");
  put(dir, "map met spatie/notitie.md", "Wachtwoord: " + word + "\n");
  // Een map die haar eigen bestanden als onleesbaar markeert, wordt toch doorzocht.
  put(dir, ".gitattributes", "*.txt -diff\n");
  put(dir, "personeel/lijst.md", "Wachtwoord: " + word + "\n");
  put(dir, "\u00c9igen/lijst.md", "Wachtwoord: " + word + "\n");
  git("add", "-A");
  git("commit", "-qm", "een");
  put(dir, "config.txt", "naam=x\n");
  fs.rmSync(path.join(dir, "map met spatie"), { recursive: true });
  git("add", "-A");
  git("commit", "-qm", "twee");
  // Een vreemde map mag via haar eigen instellingen geen programma starten.
  const trap = path.join(dir, "gestart").replaceAll("\\", "/");
  for (const k of ["core.fsmonitor", "diff.external", "gpg.program", "core.pager"]) git("config", k, "touch '" + trap + "'");
  git("config", "log.showSignature", "true");
  put(dir, "niet-lezen.txt", "personeel\n\u00e9igen\n");
  // Een programma uit de map zelf wordt nooit gestart.
  for (const n of ["git.exe", "git", "git.cmd"]) put(dir, n, "geen programma");
  const r = run(["geschiedenis", dir]);
  assert.deepEqual(r.gevonden.map((x) => [x.soort, x.plek]), [
    ["uitgesloten plek met oude versies, niet onderzocht", "personeel"],
    ["uitgesloten plek met oude versies, niet onderzocht", "\u00e9igen"],
    ["sleutel van een clouddienst", "config.txt"],
    ["mogelijk wachtwoord", "map met spatie/notitie.md"],
  ]);
  assert.match(r.vervolg, /intrekken/);
  const out = spawnSync(process.execPath, ["pakket/cli.cjs", "geschiedenis", dir], { encoding: "utf8" });
  assert.equal(out.status, 0);
  for (const secret of [key, word]) assert.ok(!(out.stdout + out.stderr).includes(secret));
  assert.ok(!fs.existsSync(trap));
  // Een geschiedenis die ergens anders vandaan komt, wordt gemeld en niet gevolgd.
  put(dir, "los/.git", "gitdir: //elders.invalid/deel\n");
  // De eigen instellingen van de map worden nooit gelezen, dus ook een verwijzing daarin niet.
  // Rechtstreeks in het bestand, want gewone Git zou het adres hier zelf opzoeken.
  fs.appendFileSync(path.join(dir, ".git/config"), '[core] attributesFile = //elders.invalid/a\n[diff "x"] orderFile = //elders.invalid/b\n[diff]\n\torderFile = //elders.invalid/b\n[include] path = //elders.invalid/c\n');
  const again = run(["geschiedenis", dir]);
  assert.deepEqual([again.nietOnderzocht, again.gevonden], [["los"], r.gevonden]);
  // Een onderdeel van een grotere geschiedenis toont alleen het eigen deel.
  fs.mkdirSync(path.join(dir, "map met spatie"));
  assert.deepEqual(run(["geschiedenis", path.join(dir, "map met spatie")]).gevonden.map((x) => x.plek), ["notitie.md"]);
  // Een beschadigde of verwijzende geschiedenis is niet hetzelfde als niets gevonden.
  for (const [f, text] of [["objects/info/alternates", "//elders.invalid/deel"], ["worktrees/a/HEAD", "f".repeat(40)], ["refs/heads/kapot", "f".repeat(40)]]) {
    put(dir, ".git/" + f, text + "\n");
    assert.deepEqual(run(["geschiedenis", dir]).nietOnderzocht, [".", "los"], f);
    fs.rmSync(path.join(dir, ".git", f.startsWith("worktrees") ? "worktrees" : f), { recursive: true });
  }
  assert.deepEqual(run(["geschiedenis", dir]).nietOnderzocht, ["los"]);
  const pack = path.join(dir, ".git/objects");
  for (const d of fs.readdirSync(pack)) if (/^[0-9a-f]{2}$/.test(d)) fs.rmSync(path.join(pack, d), { recursive: true });
  const broken = run(["geschiedenis", dir]);
  assert.deepEqual([broken.nietOnderzocht, broken.blocked], [[".", "los"], true]);
  assert.deepEqual(fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("fourell-geschiedenis-")), []);
});
