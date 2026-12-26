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
  const r = run(["geschiedenis", dir]);
  assert.deepEqual(r.gevonden.map((x) => [x.soort, x.plek]), [
    ["sleutel van een clouddienst", "config.txt"],
    ["mogelijk wachtwoord", "map met spatie/notitie.md"],
  ]);
  assert.match(r.vervolg, /intrekken/);
  const out = spawnSync(process.execPath, ["pakket/cli.cjs", "geschiedenis", dir], { encoding: "utf8" });
  assert.equal(out.status, 0);
  for (const secret of [key, word]) assert.ok(!(out.stdout + out.stderr).includes(secret));
  assert.ok(!fs.existsSync(trap));
});
