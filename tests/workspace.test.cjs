const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { main } = require("../skills/quality-manager/scripts/workspace.cjs");
const REPO = path.join(__dirname, "..");
const today = new Date().toISOString().slice(0, 10),
  later = new Date(Date.now() + 200 * 864e5).toISOString().slice(0, 10);

// Accents on purpose. Node 24 on Windows skips some deletes in folders like this without an error.
function box(t, name = "Café é") {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ws " + name + " "));
  t.after(() => sweep(dir));
  return dir;
}
function sweep(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const at = path.join(dir, e.name);
    if (e.isSymbolicLink()) process.platform === "win32" ? fs.rmdirSync(at) : fs.unlinkSync(at);
    else e.isDirectory() ? sweep(at) : fs.unlinkSync(at);
  }
  fs.rmdirSync(dir);
}
const put = (root, name, text = "x\n") => {
  fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
  fs.writeFileSync(path.join(root, name), text);
};
const get = (root, name) => fs.readFileSync(path.join(root, name), "utf8");
const has = (root, name) => fs.existsSync(path.join(root, name));
function state(root, prefix = "") {
  const out = {};
  for (const e of fs.readdirSync(path.join(root, prefix), { withFileTypes: true })) {
    const n = prefix + e.name;
    if (n === "_archive") continue;
    if (e.isDirectory()) Object.assign(out, { [n + "/"]: true }, state(root, n + "/"));
    else out[n] = e.isFile() ? get(root, n) : "link";
  }
  return out;
}
const propose = (root, plan, files = {}) => {
  put(root, "_proposal/plan.json", JSON.stringify({ why: "Test", ...plan }));
  for (const [n, x] of Object.entries(files)) put(root, "_proposal/files/" + n, x);
};
const go = (root) => main(["apply", root, main(["plan", root]).code]);
const back = (root) => main(["undo", root, main(["undo", root]).code]);
const link = (to, at) => fs.symlinkSync(to, at, process.platform === "win32" ? "junction" : "dir");

// What the first conversation must have brought before a folder can be built.
const told = () => ({
  confirmed: "Yes, that is it.",
  who: { how: "said", what: "Sam, makes tables" },
  goal: { how: "said", what: "Quotes out in two days" },
  obstacle: { how: "said", what: "Waiting for the wood price" },
  work: { how: "said", what: "The last quote waited five days" },
  sources: { how: "found", what: "Prices", where: "sources/prices.csv" },
  limits: { how: "proposal", what: "No staff files" },
  decisions: { how: "said", what: "Discount above 5% only by Sam" },
  mistake: { how: "open", what: "Sam will ask the workshop" },
  means: { how: "said", what: "Two hours a week" },
  people: { how: "said", what: "Sam, and Robin steps in" },
});

// Fills every template the way an installer would.
function filled(rel) {
  const base = path.join(REPO, "skills/workspace-setup/templates", rel);
  return fs
    .readFileSync(base, "utf8")
    .replace("| {{the work}} | `.agents/skills/{{name}}/SKILL.md` |", "| Stock | `.agents/skills/inventory/SKILL.md` |")
    .replace(/\| Stand-in \| \{\{name\}\}/, "| Stand-in | Robin")
    .replace(/work\/<\{\{unit\}\}>\//g, "work/<client>/")
    .replace(/\{\{within a year\}\}/g, later)
    .replace(/\{\{(today|date)[^}]*\}\}/g, today)
    .replace(/\{\{[^}]*\}\}/g, "Sam");
}
function install(root) {
  const files = { ".claude/settings.json": filled("settings.json"), "work/acme/CONTEXT.md": "# Acme: a new catalogue\n\nStatus: active\n", "inbox/README.md": "Drop files here.\n", "sources/README.md": "Originals.\n" };
  for (const f of ["AGENTS.md", "CLAUDE.md", "GEMINI.md", "README.md", "continuity.md", "knowledge/index.md", "knowledge/log.md", "knowledge/about.md"]) files[f] = filled(f);
  files["knowledge/taste.md"] = filled("../../no-slop/references/taste.md");
  propose(root, { skills: ["no-slop", "quality-manager", "librarian", "thinking-partner", "skill-maker", "guided-tour", "inventory"], intake: told() }, files);
  return go(root);
}

test("An empty folder becomes a workspace that passes its own check, and can be emptied again", (t) => {
  const root = box(t);
  assert.equal(main(["look", root]).state, "new");
  install(root);
  assert.equal(main(["look", root]).state, "installed");
  assert.ok(!has(root, "_proposal"));
  const { points } = main(["check", root]);
  assert.deepEqual(points.filter((p) => p.level === "fix"), []);
  assert.deepEqual(points.map((p) => p.what), ["A verified backup on another device never happened."]);
  assert.ok(!has(root, ".agents/skills/inventory/evals"), "test cases stay in the library");
  assert.match(get(root, ".claude/skills/inventory/SKILL.md"), /^---\nname: inventory\ndescription: Use when/);
  // The installed tool works without the library.
  const own = require(path.join(root, ".agents/skills/quality-manager/scripts/workspace.cjs"));
  assert.equal(own.main(["check", root]).points.length, 1);
  back(root);
  assert.deepEqual(state(root), {});
  assert.equal(main(["look", root]).state, "existing", "the archive keeps the record");
});

test("A new workspace is not planned before every subject of the first conversation has an answer", (t) => {
  const root = box(t),
    files = { "continuity.md": "# Continuity\n" },
    attempt = (change) => {
      const intake = told();
      change(intake);
      propose(root, { intake }, files);
      return () => main(["plan", root]);
    };
  propose(root, {}, files);
  assert.throws(() => main(["plan", root]), /who.*goal.*obstacle.*confirmed.*work.*people/s, "names everything that is missing at once");
  assert.throws(attempt((i) => delete i.limits), /limits/);
  assert.throws(attempt((i) => (i.means = { how: "guess", what: "Enough" })), /means/);
  assert.throws(attempt((i) => (i.means.what = " ")), /means/);
  assert.throws(attempt((i) => (i.goal.how = "proposal")), /goal/, "the three questions are answered by the user");
  assert.throws(attempt((i) => (i.confirmed = "")), /confirmed/);
  assert.throws(attempt((i) => delete i.sources.where), /sources/, "found says where");
  assert.throws(attempt((i) => (i.budget = { how: "said", what: "400" })), /budget/);
  const shown = attempt(() => {})();
  assert.deepEqual(shown.intake.proposal, ["limits: No staff files"]);
  assert.deepEqual(shown.intake.open, ["mistake: Sam will ask the workshop"]);
  assert.deepEqual(shown.intake.found, ["sources: Prices (sources/prices.csv)"]);
  assert.equal(shown.intake.said.length, 7);
  const other = attempt((i) => (i.limits.what = "Nothing is closed"))();
  assert.notEqual(other.code, shown.code, "another answer needs a new yes");
  main(["apply", root, other.code]);
  propose(root, {}, { "continuity.md": "# Continuity\n\nChanged\n" });
  assert.deepEqual(main(["plan", root]).changed, ["continuity.md"], "a later round needs no first conversation");
});

test("Changing and moving can be reversed, also when somebody worked on in the meantime", (t) => {
  const root = box(t);
  put(root, "notes/old price.md", "Price 10\n");
  put(root, "AGENTS.md", "mine\n");
  const before = state(root);
  propose(root, { moves: [["notes/old price.md", "_archive/old price.md"]] }, { "AGENTS.md": "new\n", "knowledge/a.md": "a\n" });
  const shown = main(["plan", root]);
  assert.deepEqual([shown.new, shown.changed, shown.moved], [["knowledge/a.md"], ["AGENTS.md"], ["notes/old price.md -> _archive/old price.md"]]);
  go(root);
  assert.ok(!has(root, "notes"), "an empty folder is cleaned up");
  put(root, "AGENTS.md", "changed by hand\n");
  assert.deepEqual(main(["undo", root]).changedSince, ["AGENTS.md"]);
  back(root);
  assert.deepEqual(state(root), before);
  assert.equal(get(root, `_archive/rounds/${today}-001/changed-since/AGENTS.md`), "changed by hand\n");
  assert.ok(main(["undo", root]).nothing);
});

test("Nothing happens without the code of exactly this plan", (t) => {
  const root = box(t);
  propose(root, {}, { "a.md": "1\n" });
  const { code } = main(["plan", root]);
  put(root, "_proposal/files/a.md", "2\n");
  assert.throws(() => main(["apply", root, code]), /does not belong to the current plan/);
  assert.throws(() => main(["apply", root]), /does not belong/);
  assert.ok(!has(root, "a.md"));
  put(root, "a.md", "appeared later\n");
  const again = main(["plan", root]);
  assert.deepEqual(again.changed, ["a.md"]);
});

test("A plan that fails halfway is put back", (t) => {
  const root = box(t);
  put(root, "x", "file\n");
  put(root, "b.md", "old\n");
  const before = state(root);
  propose(root, { moves: [["x", "a"]] }, { "b.md": "new\n", "a/c.md": "under a file\n" });
  // "a" becomes a file in the first step, so the last step cannot succeed.
  const files = path.join(root, "_proposal/files");
  assert.ok(fs.existsSync(files));
  assert.throws(() => go(root), /Stopped and put back/);
  const after = state(root);
  for (const n of Object.keys(after)) if (n.startsWith("_proposal")) delete after[n];
  assert.deepEqual(after, before);
});

test("A plan or record never reaches outside the folder", (t) => {
  const root = box(t),
    other = box(t, "other");
  put(other, "secret.md", "keep\n");
  put(root, "a.md", "a\n");
  link(other, path.join(root, "out"));
  for (const to of ["../evil.md", "/evil.md", "C:/evil.md", "x\\..\\..\\evil.md", "out/evil.md", "a/../../evil.md", "a.md/evil.md", "", "_proposal/x", "_archive/rounds/x"]) {
    propose(root, { moves: [["a.md", to]] });
    assert.throws(() => main(["plan", root]), Error, to);
  }
  propose(root, { moves: [["out/secret.md", "b.md"]] });
  assert.throws(() => main(["plan", root]), /runs through a link/);
  propose(root, { skills: ["../../evil"] });
  assert.throws(() => main(["plan", root]), /Unknown skill/);
  propose(root, {}, { "b.md": "b\n" });
  go(root);
  const file = `_archive/rounds/${today}-001/round.json`,
    record = JSON.parse(get(root, file)),
    sha = record.steps[0].sha;
  for (const step of [
    { kind: "write", name: "../x", sha, old: null },
    { kind: "write", name: "out/secret.md", sha, old: null },
    { kind: "write", name: "out\\secret.md", sha, old: null },
    { kind: "write", name: "a.md", sha: "x", old: null },
    { kind: "write", name: "a.md", sha, old: "b.md" },
    { kind: "move", from: "../x", to: "a.md" },
    { kind: "delete", name: "a.md" },
  ]) {
    put(root, file, JSON.stringify({ ...record, steps: [step] }));
    assert.throws(() => main(["undo", root]), Error, JSON.stringify(step));
  }
  // A folder is never deleted, and a link that comes back halfway is not followed.
  fs.mkdirSync(path.join(root, "map"));
  put(root, "map/x.md");
  put(root, file, JSON.stringify({ ...record, steps: [{ kind: "write", name: "map", sha, old: null }] }));
  assert.throws(() => back(root), /Not everything was put back: map/);
  assert.ok(has(root, "map/x.md"));
  assert.equal(get(other, "secret.md"), "keep\n");
});

test("What nobody may read is not read, named or copied, and a typo stops everything", (t) => {
  const root = box(t),
    place = box(t, "backup");
  put(root, "staff/salaries.md", "AKIA" + "ABCDEFGHIJKLMNOP\n");
  put(root, "plan.md", "p\n");
  // Windows and most Macs open "staff" as "Staff" too. Linux does not: there it is a typo, and a typo stops everything.
  const loose = has(root, "Staff");
  if (!loose) {
    put(root, "do-not-read.txt", ".\\Staff\\\n");
    assert.throws(() => main(["look", root]), /matches no file or folder/);
  }
  put(root, "do-not-read.txt", `# private\n.\\${loose ? "Staff" : "staff"}\\\n`);
  const seen = main(["look", root]);
  assert.deepEqual(seen.notRead, ["staff"]);
  assert.doesNotMatch(JSON.stringify([seen, main(["check", root])]), /salaries/);
  const { copy, notCopied } = main(["backup", root, place]);
  assert.deepEqual(notCopied, ["staff"]);
  assert.ok(!has(copy, "staff"));
  for (const line of ["Stafff", "staff/*", "../staff", "plan.txt"]) {
    put(root, "do-not-read.txt", line + "\n");
    for (const c of [["look", root], ["check", root], ["backup", root, place]]) assert.throws(() => main(c), /matches no file or folder/, line);
  }
});

test("A backup is compared file by file and never lands in the folder itself", (t) => {
  const root = box(t),
    place = box(t, "backup");
  put(root, "a/é.md", "1\n");
  put(root, "b.bin", Buffer.from([0, 255, 1]));
  const r = main(["backup", root, place]);
  assert.equal(r.files, 2);
  assert.match(r.warning, /same disk/);
  assert.deepEqual(state(r.copy), state(root));
  assert.throws(() => main(["backup", root, root]), /inside the folder/);
  assert.throws(() => main(["backup", root, path.join(root, "a")]), /inside the folder/);
  assert.throws(() => main(["backup", root, path.join(place, "nowhere")]), /does not exist/);
  assert.throws(() => main(["backup", root, place]), /EEXIST/, "an older copy is never overwritten");
});

test("The check sees what goes wrong in daily use", (t) => {
  const root = box(t);
  install(root);
  put(root, "Quote final.docx", "q");
  put(root, "inbox/scan.pdf", "pdf");
  put(root, "knowledge/prices.md", "---\nreview: 2020-01-01\n---\n# Prices\n[gone](gone.md) and `[code](no.md)`\n");
  put(root, "work/beta/draft.md", "z".repeat(300));
  put(root, "knowledge/copy-of-draft.md", "z".repeat(300));
  put(root, "notes.md", 'password: "hunter2hunter2"\n');
  put(root, "CLAUDE.md", "my own rules\n");
  put(root, ".agents/skills/inventory/SKILL.md", get(root, ".agents/skills/inventory/SKILL.md").replace("review: 20", "review: 19"));
  put(root, "continuity.md", get(root, "continuity.md").replace("Stand-in | Robin", "Stand-in | Sam").replace(`Last weekly check | ${today}`, "Last weekly check | 2020-01-01"));
  const { points } = main(["check", root, "--source", path.join(REPO, "skills")]),
    all = points.map((p) => `${p.level} ${p.where}: ${p.what}`).join("\n");
  for (const re of [
    /fix Quote final\.docx: Has no place/,
    /ask Quote final\.docx, knowledge\/copy-of-draft\.md: The name hides/,
    /fix inbox\/: 1 waiting to be filed: scan\.pdf/,
    /fix knowledge\/prices\.md: Link leads nowhere: gone\.md/,
    /fix knowledge\/prices\.md: Is not in knowledge\/index\.md/,
    /ask knowledge\/prices\.md: Names no source/,
    /ask knowledge\/prices\.md: Had to be reviewed by 2020-01-01/,
    /fix work\/beta\/: Has no CONTEXT\.md/,
    /ask knowledge\/copy-of-draft\.md = work\/beta\/draft\.md: The same content/,
    /ask notes\.md: Looks like a password/,
    /fix CLAUDE\.md: Must hold one line/,
    /ask inventory: This skill had to be checked again/,
    /ask inventory: Was edited here/,
    /ask continuity\.md: Owner and stand-in are the same person/,
    /ask continuity\.md: The weekly check was \d+ days ago/,
  ])
    assert.match(all, re);
  assert.doesNotMatch(all, /no\.md/, "code is not a link");
  assert.doesNotMatch(all, /hunter2/, "a secret is never repeated");
});

test("Skills that an installer already linked are left alone", (t) => {
  const root = box(t);
  put(root, ".agents/skills/inventory/SKILL.md", get(REPO, "skills/inventory/SKILL.md"));
  fs.mkdirSync(path.join(root, ".claude/skills"), { recursive: true });
  link(path.join(root, ".agents/skills/inventory"), path.join(root, ".claude/skills/inventory"));
  assert.equal(main(["look", root]).state, "new");
  propose(root, { skills: ["inventory"] }, { "AGENTS.md": "x\n" });
  assert.deepEqual(main(["plan", root]).new, ["AGENTS.md"]);
});

test("Closed places, Git and the tool's own record cannot be changed, moved or used as a way round", (t) => {
  const root = box(t);
  put(root, "staff/salaries.md", "private\n");
  put(root, "team/hr/notes.md", "private\n");
  put(root, "a.md", "a\n");
  put(root, ".git/config", "x\n");
  put(root, "do-not-read.txt", "staff\nteam/hr\n");
  propose(root, {}, { "b.md": "b\n" });
  go(root);
  const round = `_archive/rounds/${today}-001`;
  for (const [from, to] of [
    ["staff", "open"], ["Staff/salaries.md", "open.md"], ["a.md", "staff/a.md"], ["team", "open"], ["team/hr/notes.md", "n.md"],
    ["a.md", ".git/hooks/pre-commit"], ["a.md", "sub/.GIT/config"], [".git/config", "c.md"],
    [round, "r"], ["_archive", "old"], ["_archive/rounds", "old"], ["_proposal/files", "x"], ["_proposal", "x"],
    ["do-not-read.txt", "old.txt"], ["a.md", "Do-Not-Read.txt"], ["staff./salaries.md", "o.md"], ["a.md", "x /y.md"],
  ]) {
    propose(root, { moves: [[from, to]] });
    assert.throws(() => main(["plan", root]), Error, from + " -> " + to);
  }
  for (const name of ["staff/new.md", ".git/config", "do-not-read.txt"]) {
    propose(root, { moves: [] }, { [name]: "x\n" });
    // Git is not even seen in a proposal, so there is nothing to change.
    assert.throws(() => main(["plan", root]), Error, name);
    sweep(path.join(root, "_proposal"));
  }
  const file = round + "/round.json",
    record = JSON.parse(get(root, file)),
    sha = record.steps[0].sha;
  for (const step of [
    { kind: "write", name: "staff/salaries.md", sha, old: null },
    { kind: "write", name: ".git/config", sha, old: null },
    { kind: "write", name: "do-not-read.txt", sha, old: null },
    { kind: "move", from: "open", to: "team" },
    { kind: "move", from: ".git/hooks/x", to: "a.md" },
    { kind: "move", from: "old", to: "_archive" },
  ]) {
    put(root, file, JSON.stringify({ ...record, steps: [step] }));
    assert.throws(() => main(["undo", root]), Error, JSON.stringify(step));
  }
  assert.equal(get(root, "staff/salaries.md"), "private\n");
});

test("A list of closed places that cannot be read as a list stops everything", (t) => {
  const root = box(t);
  put(root, "staff/salaries.md");
  fs.mkdirSync(path.join(root, "do-not-read.txt"));
  propose(root, {}, { "b.md": "b\n" });
  for (const c of [["look", root], ["check", root], ["plan", root]]) assert.throws(() => main(c), /do-not-read\.txt is not a normal file/);
  fs.rmdirSync(path.join(root, "do-not-read.txt"));
  if (process.platform === "win32") {
    put(root, "do-not-read.txt", "staff.\n");
    assert.throws(() => main(["look", root]), /matches no file or folder/);
  }
});

test("Only a complete lock in the deny list counts as a lock", (t) => {
  const root = box(t);
  put(root, "AGENTS.md", "# X\n");
  put(root, "Staff/hr/pay.md");
  put(root, "secret.txt");
  const reported = (closed, settings) => {
    put(root, "do-not-read.txt", closed + "\n");
    put(root, ".claude/settings.json", typeof settings === "string" ? settings : JSON.stringify(settings));
    return main(["check", root]).points.some((p) => /no lock/.test(p.what));
  };
  const deny = (...rules) => ({ permissions: { deny: rules } });
  for (const [closed, settings] of [
    ["Staff", { permissions: { allow: ["Read(./Staff/**)"] } }],
    ["Staff", deny("Read(./Staff-old/**)")],
    ["Staff", deny("Read(./Staff/hr/**)")],
    ["Staff", deny("Read(./Staff)")],
    ["Staff", deny("Read(./staff/**)")],
    ["Staff", deny("Edit(./Staff/**)")],
    ["Staff", { permissions: { deny: "Read(./Staff/**)" } }],
    ["Staff", { note: "Read(./Staff/**)" }],
    ["Staff", '{"permissions": {"deny": ["Read(./Staff/**)"]'],
    ["Staff", "null"],
    ["secret.txt", deny("Read(./secret.txt/**)")],
  ]) assert.equal(reported(closed, settings), true, JSON.stringify(settings));
  for (const [closed, settings] of [
    ["Staff", deny("Read(./.env)", "Read(./Staff/**)")],
    ["Staff/hr", deny("Read(./Staff/**)")],
    ["secret.txt", deny("Read(./secret.txt)")],
  ]) assert.equal(reported(closed, settings), false, JSON.stringify(settings));
  // In a rule these signs are a pattern, so "Staff [HR]" closes "Staff H" and not the folder itself.
  for (const name of ["Staff [HR]", "#staff", "!staff"]) {
    put(root, name + "/pay.md");
    assert.equal(reported("./" + name, deny(`Read(./${name}/**)`)), true, name);
  }
  if (has(root, "staff")) return;
  put(root, "staff/other.md");
  assert.equal(reported("Staff", deny("Read(./staff/**)")), true, "on Linux these are two folders");
});

test("The check finds words the user never wants again, and phrases that keep coming back", (t) => {
  const root = box(t);
  install(root);
  const found = () => main(["check", root]).points.filter((p) => /Never again|coming back/.test(p.what)).map((p) => p.where + ": " + p.what);
  put(root, "work/acme/one.md", "# Post\n\nWe\u2019re **passionate** about wood. In these photos you see how it is made.\n");
  put(root, "work/acme/two.md", "In these photos you see the oven at five.\n");
  assert.deepEqual(found(), [], "twice is chance");
  put(root, "work/acme/three.html", "<p>Look: in these photos you see <b>nobody</b>.</p><script>in these photos you see code</script>\n");
  assert.match(found().join(), /"in these photos you see" in 3 texts/);
  const taste = (ours, never) => put(root, "knowledge/taste.md", `---\nsource: Sam\nreview: ${later}\n---\n# Taste\n\n## This is us\n\n| ${ours} | x |\n\n## Never again\n\n| ${never} | y |\n`);
  taste("`In these photos you see`", "`we're passionate about`");
  assert.deepEqual(found().map((x) => x.split(":")[0]), ["work/acme/one.md"], "a fixed line is settled, a banned one is found through layout");
  taste("a photo", "`In these photos you see`");
  assert.equal(found().length, 3, "banned in each text, and not reported again as a habit");
  put(root, "do-not-read.txt", "work/secret\n");
  put(root, "work/secret/a.md", "In these photos you see the salary of Robin.\n");
  assert.ok(!found().join().includes("secret"), "a closed place is never read or quoted");
  put(root, "work/acme/broken.html", "<script".repeat(28000));
  const start = Date.now();
  found();
  assert.ok(Date.now() - start < 20000, "a broken file does not hang the check");
  put(root, "continuity.md", get(root, "continuity.md").replace(/(Last weekly check \| )[^|]*/i, "$1" + later + " "));
  assert.deepEqual(found(), [], "only what is new since the last check");
});

test("An older folder hears about a new skill in the base", (t) => {
  const root = box(t);
  install(root);
  const news = () => main(["check", root, "--source", path.join(REPO, "skills")]).points.filter((p) => /New in the base/.test(p.what)).map((p) => p.where);
  assert.deepEqual(news(), []);
  fs.unlinkSync(path.join(root, ".agents/skills/no-slop/SKILL.md")); // rmSync fails silently here, because the path has an accent
  assert.deepEqual(news(), ["no-slop"]);
});
