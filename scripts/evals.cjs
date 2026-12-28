#!/usr/bin/env node
// Does a skill make the answer better? The same questions with and without it, judged by a second model.
//   node scripts/evals.cjs SKILL [SKILL ...] [--against main] [--exam] [--model haiku] [--repeat 1] [--max 5]
// --against VERSION compares with an earlier version of the skill instead of with no skill.
// --exam asks the questions in evals/exam.json. Whoever writes skills does not read that file.
// Needs Claude Code. Shows totals only. The answers go to a temporary file, for a person.
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { spawn, execFileSync } = require("node:child_process");
const { all, read } = require("./library.cjs");
const root = path.join(__dirname, "..");
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;

// Paired per question, 10,000 draws with a fixed seed. Scores run from 0 to 1.
// ponytail: fixed margin of 2 points. Raise --repeat when a result is on the edge.
function verdict(pairs) {
  const d = pairs.map(([before, now]) => now - before);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const draws = Array.from({ length: 10000 }, () => mean(d.map(() => d[Math.floor(random() * d.length)]))).sort((a, b) => a - b);
  const [difference, low, high] = [mean(d), draws[250], draws[9750]].map((x) => Math.round(x * 1000) / 10);
  return { outcome: low > 0 ? "better" : high < 0 || difference < -2 ? "worse" : "no proven difference", difference, low, high };
}

// Without this shield every question also loads the user's own rules, skills and connections.
const shield = [
  "--settings",
  JSON.stringify({ claudeMdExcludes: ["**/.claude/CLAUDE.md", path.join(os.homedir(), ".claude/CLAUDE.md").replaceAll("\\", "/")] }),
  ...["--setting-sources", "project", "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}'],
  ...["--disable-slash-commands", "--max-budget-usd", "0.5", "--output-format", "json", "--tools", ""],
];
const spent = { total: 0, max: 5 };
function ask(cwd, model, input, extra = []) {
  if (spent.total >= spent.max) return Promise.resolve({});
  return new Promise((done) => {
    const child = spawn("claude", ["-p", ...shield, "--model", model, ...extra], { cwd });
    let out = "";
    const timer = setTimeout(() => child.kill(), 180000);
    child.on("error", () => done({}));
    child.stdout.on("data", (x) => (out += x));
    child.on("close", () => {
      clearTimeout(timer);
      try {
        const r = JSON.parse(out);
        spent.total += r.total_cost_usd || 0;
        done(r);
      } catch {
        done({});
      }
    });
    child.stdin.end(input);
  });
}
async function answer(cwd, c, skill, model) {
  // A file, because a command line on Windows has a limit.
  const extra = skill ? ["--append-system-prompt-file", skill] : [];
  const r = await ask(cwd, model, c.prompt, extra);
  if (!r.result) return {};
  const j = await ask(
    cwd,
    "sonnet",
    `Judge one answer to a work question, strictly and on content only. Length, tone and layout do not count. For each point first find the exact quote that meets it. No quote means false. For a point that says a mistake is NOT made, true means the mistake is absent.

QUESTION
${c.prompt}

POINTS
${c.expect.map((x, i) => `${i + 1}. ${x}`).join("\n")}

ANSWER
${r.result}

Give only JSON: [{"quote":"at most 12 words or empty","ok":true}, ...] with ${c.expect.length} parts.`,
  );
  try {
    const points = JSON.parse(j.result.match(/\[[\s\S]*\]/)[0]).map((x) => x.ok === true);
    if (points.length === c.expect.length) return { score: mean(points.map(Number)), text: r.result, judged: j.result };
  } catch {}
  return {};
}

async function main(args) {
  const o = { model: "haiku", repeat: "1", max: "5" },
    skills = [];
  for (let i = 0; i < args.length; i++) {
    const key = args[i].replace(/^--/, "");
    if (args[i] === "--exam") o.exam = true;
    else if (args[i].startsWith("--")) {
      if (!["against", "model", "repeat", "max"].includes(key) || !args[i + 1]) throw Error("Unknown or incomplete option " + args[i]);
      o[key] = args[++i];
    } else skills.push(args[i]);
  }
  const names = all().map((s) => s.name),
    unknown = skills.filter((s) => !names.includes(s));
  if (unknown.length) throw Error("Unknown skill: " + unknown.join(", "));
  if (!skills.length && !o.exam) throw Error("Name a skill, or use --exam.");
  const json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
  const cases = o.exam ? json("evals/exam.json").filter((c) => !skills.length || skills.includes(c.skill)) : skills.flatMap((s) => json(`skills/${s}/evals/evals.json`).map((c) => ({ ...c, id: s + "/" + c.id, skill: s })));
  if (!cases.length || !(+o.repeat > 0)) throw Error("No questions for this choice.");
  spent.max = +o.max;
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "skill-evals-")),
    empty = path.join(home, "empty"),
    file = {};
  fs.mkdirSync(empty);
  for (const s of new Set(cases.map((c) => c.skill))) {
    file["now" + s] = path.join(home, s + ".now.md");
    fs.writeFileSync(file["now" + s], read(s).text);
    if (!o.against) continue;
    file["before" + s] = path.join(home, s + ".before.md");
    fs.writeFileSync(file["before" + s], execFileSync("git", ["show", `${o.against}:skills/${s}/SKILL.md`], { cwd: root }));
  }
  const results = [],
    jobs = [];
  for (let n = 0; n < +o.repeat; n++)
    for (const c of cases)
      for (const arm of ["before", "now"]) jobs.push(async () => results.push({ id: c.id, arm, ...(await answer(empty, c, file[arm + c.skill], o.model)) }));
  let next = 0;
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (next < jobs.length) await jobs[next++]();
    }),
  );
  const log = path.join(home, "answers.json");
  fs.writeFileSync(log, JSON.stringify(results, null, 1));
  const score = (arm, id) => {
    const x = results.filter((r) => r.arm === arm && r.id === id && r.score !== undefined);
    return x.length ? mean(x.map((r) => r.score)) : null;
  };
  const complete = cases.filter((c) => score("before", c.id) !== null && score("now", c.id) !== null),
    failed = results.filter((r) => r.score === undefined).length;
  if (!complete.length) throw Error("No question was answered completely. Answers: " + log);
  const part = (arm) => (100 * mean(complete.map((c) => score(arm, c.id)))).toFixed(1) + "%",
    v = verdict(complete.map((c) => [score("before", c.id), score("now", c.id)]));
  console.log(`${complete.length} questions, ${o.repeat} time(s), model ${o.model}`);
  console.log(`  ${(o.against || "no skill").padEnd(16)}${part("before")}\n  ${"now".padEnd(16)}${part("now")}`);
  console.log(`  difference ${v.difference} points, 95% between ${v.low} and ${v.high}`);
  console.log(`  cost $${spent.total.toFixed(2)}, failed ${failed} of ${results.length}\n  answers for a person: ${log}`);
  if (failed > results.length * 0.05) throw Error("INVALID. Too many failed questions, or the cost limit was reached.");
  console.log("RESULT " + v.outcome);
  if (v.outcome === "worse") process.exitCode = 2;
}
if (require.main === module)
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { verdict };
