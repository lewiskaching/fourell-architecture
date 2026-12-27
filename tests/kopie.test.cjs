// Een reservekopie die nooit is teruggezet, is geen zekerheid. Een sleutel in een oude versie is nog steeds gelekt.
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  { execFileSync, spawnSync } = require("node:child_process");
const { wipe } = require("../pakket/bestand.cjs");
const { run } = require("../pakket/cli.cjs");
// Een eigen tijdelijke map, met een accent zoals bij een gebruikersnaam. Zo telt ook niets van een ander programma mee.
const home = fs.mkdtempSync(path.join(os.tmpdir(), "kopie José "));
for (const k of ["TEMP", "TMP", "TMPDIR"]) process.env[k] = home;
test.after(() => wipe(home));
const temp = (t) => {
  const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "é kopie-")));
  t.after(() => wipe(d));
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
  // Een tikfout mag niet betekenen dat iets toch in de kopie komt.
  put(dir, "niet-lezen.txt", "personel\n");
  const count = fs.readdirSync(to).length;
  assert.throws(() => run(["kopie", dir, to]), /niet-lezen\.txt[\s\S]*personeel/);
  assert.equal(fs.readdirSync(to).length, count);
  put(dir, "niet-lezen.txt", "personeel\n");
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
  wipe(path.join(dir, "map met spatie"));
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
    wipe(path.join(dir, ".git", f.startsWith("worktrees") ? "worktrees" : f));
  }
  assert.deepEqual(run(["geschiedenis", dir]).nietOnderzocht, ["los"]);
  const pack = path.join(dir, ".git/objects");
  for (const d of fs.readdirSync(pack)) if (/^[0-9a-f]{2}$/.test(d)) wipe(path.join(pack, d));
  const broken = run(["geschiedenis", dir]);
  assert.deepEqual([broken.nietOnderzocht, broken.blocked], [[".", "los"], true]);
  assert.deepEqual(fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("fourell-geschiedenis-")), []);
});

test("Een geschiedenis op een onverwachte plek of onder een andere naam telt niet als schoon", (t) => {
  const git = (cwd, ...a) => execFileSync("git", ["-c", "user.name=x", "-c", "user.email=x@example.invalid", "-c", "core.autocrlf=false", "-c", "init.defaultBranch=main", ...a], { cwd, stdio: "pipe", encoding: "utf8" }).trim(),
    key = "AKIA" + "Q".repeat(16),
    look = (...p) => run(["geschiedenis", path.join(...p)]),
    where = (r) => r.gevonden.map((x) => x.plek),
    save = (dir, text) => (git(dir, "add", "-A"), git(dir, "commit", "-qm", text)),
    dir = temp(t);
  git(dir, "init", "-q");
  put(dir, "klant/c.txt", key);
  save(dir, "een");
  // De map heet nu anders dan toen, alleen in hoofdletters.
  fs.renameSync(path.join(dir, "klant"), path.join(dir, "tussen"));
  fs.renameSync(path.join(dir, "tussen"), path.join(dir, "Klant"));
  assert.deepEqual(where(look(dir, "Klant")), ["c.txt"]);
  if (process.platform === "win32") assert.deepEqual(where(look(dir, "KLANT")), ["c.txt"]);
  // Een vervangen versie en een zijtak die is opgeruimd, staan nog gewoon in de map.
  const old = temp(t);
  git(old, "init", "-q");
  put(old, "c.txt", key);
  save(old, "een");
  const first = git(old, "rev-parse", "HEAD");
  put(old, "c.txt", "schoon");
  save(old, "twee");
  git(old, "checkout", "-q", "--orphan", "los", first);
  put(old, "c.txt", "schoon");
  save(old, "een, opgeschoond");
  git(old, "replace", first, git(old, "rev-parse", "HEAD"));
  git(old, "checkout", "-q", "main");
  git(old, "branch", "-qD", "los");
  assert.deepEqual(where(look(old)), ["c.txt"]);
  const side = temp(t);
  git(side, "init", "-q");
  put(side, "a.md", "x");
  save(side, "een");
  git(side, "checkout", "-qb", "zij");
  put(side, "b.txt", key);
  save(side, "erin");
  wipe(path.join(side, "b.txt"));
  save(side, "eruit");
  git(side, "checkout", "-q", "main");
  put(side, "a.md", "y");
  save(side, "verder");
  git(side, "merge", "-q", "--no-ff", "-m", "samen", "zij");
  git(side, "branch", "-qd", "zij");
  wipe(path.join(side, ".git/logs"));
  assert.deepEqual(where(look(side)), ["b.txt"]);
  // Een sleutel in de beschrijving van een versie is net zo goed gelekt.
  git(side, "commit", "-q", "--allow-empty", "-m", "sleutel " + key);
  const said = look(side);
  assert.ok(where(said).includes("de beschrijving van een versie"));
  assert.ok(!JSON.stringify(said).includes(key));
  // Een kale geschiedenis zonder werkbestanden, in de map of als de map zelf.
  const host = temp(t);
  put(host, "AGENTS.md", "# x");
  git(host, "clone", "-q", "--bare", old, path.join(host, "archief.bundel"));
  assert.deepEqual(where(look(host)), ["archief.bundel/c.txt"]);
  assert.deepEqual(where(look(host, "archief.bundel")), ["c.txt"]);
  // Een doorverwijzing wordt niet gevolgd, maar wel gemeld. Een uitgesloten plek ook.
  const link = temp(t);
  put(link, "project/x.md", "x");
  fs.symlinkSync(path.join(old, ".git"), path.join(link, "project/.git"), process.platform === "win32" ? "junction" : "dir");
  assert.deepEqual([look(link).nietOnderzocht, look(link).blocked], [["project"], true]);
  const shut = temp(t);
  put(shut, "klant/c.txt", key);
  git(path.join(shut, "klant"), "init", "-q");
  save(path.join(shut, "klant"), "een");
  // Een tikfout mag er ook hier niet toe leiden dat een uitgesloten plek wordt doorzocht.
  put(shut, "niet-lezen.txt", "klnat\n");
  assert.throws(() => look(shut), /niet-lezen\.txt[\s\S]*klant/);
  put(shut, "niet-lezen.txt", "klant\n");
  assert.deepEqual([look(shut).gevonden, look(shut).uitgesloten], [[], ["klant"]]);
  assert.match(look(shut).vervolg, /klant/);
});

test("Het pakket gebruikt geen wis- of kopieerfunctie die bij een accent stil faalt", () => {
  for (const f of fs.readdirSync("pakket").filter((n) => n.endsWith(".cjs")))
    assert.doesNotMatch(fs.readFileSync(path.join("pakket", f), "utf8"), /\bfs\.(rmSync|cpSync)\(/, f);
});
