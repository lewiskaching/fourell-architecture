#!/usr/bin/env node
// Refreshes everything that is derived from the skills: the table in README.md and the plugin files.
//   node scripts/build.cjs           writes
//   node scripts/build.cjs --check   only says whether something is out of date
const fs = require("node:fs"),
  path = require("node:path");
const { all, DISCIPLINES } = require("./library.cjs");
const root = path.join(__dirname, "..");
const { version, description } = require("../package.json");
const REPO = "lewiskaching/fourell-architecture",
  NAME = "fourell",
  url = "https://github.com/" + REPO;

function table(skills) {
  return DISCIPLINES.map((d) => {
    const rows = skills.filter((s) => s.meta.discipline === d);
    return rows.length ? `**${d === "Core" ? "The base, in every workspace" : d}**\n\n| Skill | What it does for you |\n| --- | --- |\n${rows.map((s) => `| [${s.name}](skills/${s.name}/SKILL.md) | ${s.meta.summary} |`).join("\n")}\n` : "";
  })
    .filter(Boolean)
    .join("\n");
}
const json = (x) => JSON.stringify(x, null, 2) + "\n";
function outputs() {
  const skills = all(),
    readme = fs.readFileSync(path.join(root, "README.md"), "utf8").replaceAll("\r\n", "\n"),
    author = { name: "Fourell", url },
    plugin = { name: NAME, description, version, author, homepage: url, repository: url, keywords: ["skills", "agents", "knowledge-base", "architecture", "small-business", "creative"] };
  const parts = readme.split(/(<!-- SKILLS:START -->\n)[\s\S]*(<!-- SKILLS:END -->)/);
  if (parts.length !== 4) throw Error("README.md misses the SKILLS markers.");
  return {
    "README.md": parts[0].replace(/\b\d+ skills\b/g, skills.length + " skills") + parts[1] + "\n" + table(skills) + "\n" + parts[2] + parts[3].replace(/\b\d+ skills\b/g, skills.length + " skills"),
    ".claude-plugin/plugin.json": json(plugin),
    ".claude-plugin/marketplace.json": json({ name: NAME, owner: author, metadata: { description }, plugins: [{ name: NAME, description, source: "./" }] }),
    ".codex-plugin/plugin.json": json({ ...plugin, skills: "./skills/" }),
    ".agents/plugins/marketplace.json": json({ name: NAME, interface: { displayName: "Fourell" }, plugins: [{ name: NAME, source: { source: "local", path: "./" }, policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" }, category: "Productivity" }] }),
  };
}
if (require.main === module) {
  const check = process.argv.includes("--check"),
    stale = Object.entries(outputs()).filter(([f, text]) => !fs.existsSync(path.join(root, f)) || fs.readFileSync(path.join(root, f), "utf8").replaceAll("\r\n", "\n") !== text);
  for (const [f, text] of stale) {
    console.log((check ? "out of date: " : "written: ") + f);
    if (check) continue;
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), text);
  }
  if (check && stale.length) process.exitCode = 1;
}
module.exports = { outputs };
