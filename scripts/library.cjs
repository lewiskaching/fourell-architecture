// Reads the skill library. The frontmatter of each SKILL.md is the only place where a skill is described.
const fs = require("node:fs"),
  path = require("node:path");
const ROOT = path.join(__dirname, "..", "skills");
const DISCIPLINES = [
  "Core", "Strategy", "Marketing", "Sales", "Customer service", "Finance", "Operations", "Logistics",
  "People", "Legal", "IT and security", "Product", "Apps", "Data", "Creative",
];
function read(name) {
  const text = fs.readFileSync(path.join(ROOT, name, "SKILL.md"), "utf8").replaceAll("\r\n", "\n"),
    m = text.match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/);
  if (!m) throw Error(name + " has no frontmatter");
  // ponytail: one "key: value" per line is all we use, so no YAML library.
  const meta = Object.fromEntries([...m[1].matchAll(/^ *([a-z-]+): (.+)$/gm)].map((x) => [x[1], x[2]]));
  return { name, meta, body: m[2], text };
}
const all = () => fs.readdirSync(ROOT).filter((n) => fs.existsSync(path.join(ROOT, n, "SKILL.md"))).map(read);
module.exports = { read, all, DISCIPLINES };
