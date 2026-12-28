// The promises of the repository itself: everything derived is fresh, every link works, no file is Dutch or secret.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const root = path.join(__dirname, "..");
const { outputs } = require("../scripts/build.cjs");
const { holds } = require("../scripts/sources.cjs");
const { verdict } = require("../scripts/evals.cjs");
const { all } = require("../scripts/library.cjs");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8").replaceAll("\r\n", "\n");
const files = fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(root, path.join(e.parentPath, e.name)).replaceAll("\\", "/")).filter((f) => !/^(\.git|node_modules)\//.test(f));

test("The skill table and the plugin files are up to date (npm run build)", () => {
  for (const [f, text] of Object.entries(outputs())) assert.equal(fs.existsSync(path.join(root, f)) && read(f), text, f);
});
test("Every link and heading in the documents exists", () => {
  const slug = (h) => h.replace(/[`*]/g, "").trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s/g, "-");
  for (const f of files.filter((f) => f.endsWith(".md") && !f.includes("/templates/")))
    for (const [, link] of read(f).replace(/```[\s\S]*?```|`[^`\n]*`/g, "").matchAll(/\]\((?!https?:|mailto:)([^)\s]+)\)/g)) {
      const [to, anchor] = link.split("#"),
        target = to ? path.posix.normalize(path.posix.join(path.posix.dirname(f), to)) : f;
      assert.ok(fs.existsSync(path.join(root, target)), `${f}: ${link}`);
      if (anchor) assert.ok([...read(target).matchAll(/^#+ (.+)$/gm)].some((m) => slug(m[1]) === anchor), `${f}: no heading for ${link}`);
    }
});
test("No em dashes, no Dutch left behind, no secrets", () => {
  for (const f of files.filter((f) => /\.(md|mdc|cjs|json|yml)$/.test(f) && f !== "evals/exam.json")) {
    const text = read(f);
    assert.doesNotMatch(text, /\u2014/, f + " has an em dash");
    if (/\.mdc?$/.test(f)) assert.doesNotMatch(text, /\b(het|een|niet|voor|wordt|jouw|bedrijf)\b.*\b(het|een|niet|voor|wordt|jouw|bedrijf)\b/i, f + " has Dutch text");
    assert.doesNotMatch(text, /\bgh[pousr]_[A-Za-z0-9]{36}|-----BEGIN [A-Z ]*PRIVATE KEY-----\n/, f);
  }
});
test("Templates only leave open what the setup fills in", () => {
  const entry = read("skills/workspace-setup/templates/AGENTS.md");
  assert.ok(entry.length < 7000, "leaves room for the user's own rules: " + entry.length);
  for (const [, s] of entry.matchAll(/skills\/([a-z-]+)\/SKILL/g)) assert.ok(fs.existsSync(path.join(root, "skills", s)), s);
  JSON.parse(read("skills/workspace-setup/templates/settings.json"));
});
test("No exam question ends up in a skill, and every question belongs to a skill", { skip: !fs.existsSync(path.join(root, "evals/exam.json")) }, () => {
  const names = all().map((s) => s.name),
    words = (t) => t.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/),
    library = " " + files.filter((f) => f.startsWith("skills/")).map(read).flatMap(words).join(" ") + " ";
  for (const q of JSON.parse(read("evals/exam.json"))) {
    assert.ok(names.includes(q.skill), "unknown skill for " + q.id);
    const w = words(q.prompt);
    // Never print the question itself.
    for (let i = 0; i + 10 <= w.length; i++) assert.ok(!library.includes(" " + w.slice(i, i + 10).join(" ") + " "), "question " + q.id + " is in the library");
  }
});
test("The source check ignores layout and sees a changed page", () => {
  assert.ok(holds("<p>Within&nbsp;<b>72 hours</b> &amp; no later .</p>", "within 72 hours & no later."));
  assert.ok(!holds("<p>Within 48 hours</p>", "Within 72 hours"));
});
test("The verdict only says better when the margin is above zero", () => {
  assert.equal(verdict(Array(20).fill([0.5, 0.9])).outcome, "better");
  assert.equal(verdict(Array(20).fill([0.9, 0.5])).outcome, "worse");
  assert.equal(verdict([[0.5, 0.9], [0.9, 0.5], [0.7, 0.7], [0.6, 0.65]]).outcome, "no proven difference");
});
