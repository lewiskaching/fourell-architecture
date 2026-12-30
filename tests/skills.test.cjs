const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const ROOT = path.join(__dirname, "..", "skills");
const { read, DISCIPLINES } = require("../scripts/library.cjs");
const only = process.env.SKILLS?.split(","); // SKILLS=a,b node --test tests/skills.test.cjs
const names = fs.readdirSync(ROOT).filter((n) => fs.statSync(path.join(ROOT, n)).isDirectory());
const CORE = ["workspace-setup", "quality-manager", "librarian", "thinking-partner", "skill-maker", "guided-tour", "no-slop"];
const ORDER = ["Before you start", "How a senior works", "Judgement", "Traps", "Current rules", "Stop", "Deliver", "Final check", "Related"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

for (const name of names.filter((n) => !only || only.includes(n)))
  test("Skill " + name, () => {
    const dir = path.join(ROOT, name),
      { meta, body, text } = read(name);
    assert.equal(meta.name, name, "name is the folder name");
    assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(meta.description.startsWith("Use when "), "description starts with 'Use when '");
    assert.ok(meta.description.length >= 80 && meta.description.length <= 400, "description is " + meta.description.length + " characters");
    for (const x of [meta.description, meta.summary]) assert.doesNotMatch(x, /: | #|^["'\[{]/, "a colon or # breaks the frontmatter");
    assert.ok(meta.summary.length <= 90, "the summary is for people, at most 90 characters");
    assert.ok(DISCIPLINES.includes(meta.discipline), "unknown discipline " + meta.discipline);
    assert.match(meta.version, /^\d+\.\d+\.\d+$/);
    assert.match(meta.review, DATE);
    assert.ok(meta.reviewer);
    const words = body.trim().split(/\s+/).length;
    const most = name === "workspace-setup" ? 1500 : 1100;
    assert.ok(words <= most, words + " words, at most " + most);
    for (const f of fs.readdirSync(dir, { recursive: true }).filter((f) => /\.(md|json)$/.test(f)))
      assert.doesNotMatch(fs.readFileSync(path.join(dir, f), "utf8"), /\u2014/, f + " has an em dash");
    // Links to other skills and files must exist.
    for (const [, link] of body.replace(/```[\s\S]*?```/g, "").matchAll(/\]\((?!https?:|#)([^)#]+)/g))
      assert.ok(fs.existsSync(path.join(dir, link)), "broken link " + link);
    for (const [, other] of (body.split("## Related")[1] || "").matchAll(/^- `([^`]+)`/gm))
      assert.ok(names.includes(other) || only, "related skill does not exist: " + other);
    if (CORE.includes(name)) return;
    const heads = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    assert.deepEqual(heads, ORDER.filter((h) => heads.includes(h)), "sections in the fixed order, no others: " + heads);
    assert.deepEqual(ORDER.filter((h) => h !== "Current rules" && !heads.includes(h)), [], "missing sections");
    assert.match(body, /^\*\*The decision:\*\* /m);
    assert.match(body, /^> \*\*Weak:\*\*/m);
    assert.match(body, /^> \*\*Strong:\*\*/m);
    assert.ok((body.match(/^- \[ \] .+\?$/gm) || []).length >= 3, "three yes or no checks, each ending with a question mark");
    const cases = json(path.join(dir, "evals/evals.json"));
    assert.ok(cases.length >= 3, "three cases");
    assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
    for (const c of cases) {
      assert.ok(["normal", "trap", "missing", "limit"].includes(c.kind), c.id);
      assert.ok(c.prompt.length > 10 && c.expect.length >= 2, c.id);
      assert.ok(!text.includes(c.prompt), "case copied into the skill: " + c.id);
    }
    const proof = path.join(dir, "evals/sources.json");
    assert.equal(heads.includes("Current rules"), fs.existsSync(proof), "current rules and sources.json go together");
    if (fs.existsSync(proof))
      for (const s of json(proof)) {
        assert.ok(s.rule && s.quote && s.quote.split(/\s+/).length < 25, "quote under 25 words: " + s.rule);
        assert.match(s.url, /^https:\/\//);
        assert.match(s.checked, DATE);
        assert.ok(body.includes(s.url), "source is linked in the skill: " + s.url);
      }
  });
