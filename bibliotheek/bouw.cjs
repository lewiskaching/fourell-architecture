const fs = require("node:fs"),
  path = require("node:path");
const lib = require("../pakket/skills.cjs");
const { version } = require("../package.json");
function build() {
  const read = (file, enc = "utf8") =>
    fs.readFileSync(path.join(__dirname, file), enc);
  const data = lib
    .validate()
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
  const additions = data
    .map((t) => lib.specialist(t.id).candidate)
    .filter(Boolean);
  for (const entry of additions) {
    const task = data.find((t) => t.id === entry.task);
    task.search = [entry.repo, entry.id, entry.use].join(" ");
  }
  const js =
    "const version=" +
    JSON.stringify(version) +
    ";\nconst additions=" +
    JSON.stringify(additions).replaceAll("<", "\\u003c") +
    ";\nconst items=" +
    JSON.stringify(data).replaceAll("<", "\\u003c") +
    ";\n" +
    lib.search.toString() +
    "\n" +
    read("browser.js");
  return read("pagina.html")
    .replace("WORDMARK", () => read("wordmark.svg"))
    .replace("FONTDATA", () => read("manrope.woff2", "base64"))
    .replace("RELEASE", version)
    .replace("REGISTRY", () => js)
    .replaceAll("\r\n", "\n");
}
if (require.main === module)
  fs.writeFileSync(path.join(__dirname, "../Skills.html"), build());
module.exports = { build };
