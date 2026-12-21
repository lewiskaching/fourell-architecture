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
  const js =
    "const version=" +
    JSON.stringify(version) +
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
