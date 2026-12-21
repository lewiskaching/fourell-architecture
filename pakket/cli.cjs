const fs = require("node:fs");
const path = require("node:path");
const { version } = require("../package.json");
const { generate, inspectProfile } = require("./workspace.cjs");
const { target, start, scan, improvements, hash } = require("./audit.cjs");
function profile(file) {
  if (
    !file ||
    !fs.lstatSync(file).isFile() ||
    !file.endsWith(".json") ||
    fs.statSync(file).size > 1024 * 1024
  )
    throw Error("Kies een lokaal JSON-profiel van maximaal 1 MiB.");
  return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
}
function propose(dir, p) {
  const root = target(dir);
  const route = start(root).route;
  let files, summary, fingerprint, selection;
  if (route === "nieuw") {
    if (!p)
      throw Error("Voor een nieuwe installatie is een intakeprofiel nodig.");
    selection = inspectProfile(p);
    if (!selection.ready) return { route, selection };
    files = generate(p);
    fingerprint = hash(JSON.stringify(p));
  } else {
    if (p)
      throw Error(
        "De map bevat al gegevens. Kies gebruiken zoals hij is of vraag eerst toestemming voor een audit.",
      );
    const state = scan(root);
    files = improvements(state);
    summary = state.summary;
    fingerprint = state.fingerprint;
  }
  const changes = Object.keys(files).sort();
  const id = changes.length
    ? hash(
        JSON.stringify({
          version,
          root,
          route,
          fingerprint,
          summary,
          selection,
          files,
        }),
      ).slice(0, 20)
    : null;
  return { version, root, route, selection, summary, changes, id, files };
}
function apply(dir, p, id) {
  const plan = propose(dir, p);
  if (!id || !plan.id || plan.id !== id)
    throw Error(
      "Het voorstel is gewijzigd of niet goedgekeurd. Toon het actuele plan opnieuw.",
    );
  const written = [];
  try {
    for (const file of plan.changes) {
      const parts = file.split("/");
      if (parts.some((x) => !x || x === ".." || x === "." || /[\\:]/.test(x)))
        throw Error("Ongeldig uitvoerpad");
      const leaf = parts.pop();
      let base = plan.root;
      for (const part of parts) {
        base = path.join(base, part);
        if (!fs.existsSync(base)) fs.mkdirSync(base, { mode: 0o700 });
        if (!fs.lstatSync(base).isDirectory() || fs.realpathSync(base) !== base)
          throw Error("Afwijkende map of koppeling");
      }
      const dest = path.join(base, leaf);
      fs.writeFileSync(dest, plan.files[file] + "\n", {
        flag: "wx",
        mode: 0o600,
      });
      written.push(file);
      if (fs.readFileSync(dest, "utf8") !== plan.files[file] + "\n")
        throw Error("Controle na schrijven mislukt");
    }
  } catch (e) {
    throw Error(
      "Uitvoering gestopt. Controleer het doel en herstel vanuit de kopie. Reeds aangemaakt: " +
        written.join(", ") +
        ". " +
        e.message,
    );
  }
  const after = scan(plan.root).summary;
  return {
    route: plan.route,
    written,
    after,
    acceptance:
      "Open. Laat de eigenaar de uitgevoerde wijzigingen en de proefopdrachten controleren.",
  };
}
function run(args) {
  const [cmd, dir, file, flag, id] = args;
  if (cmd === "start" && args.length === 2) return start(dir);
  if (cmd === "intake" && args.length === 2)
    return inspectProfile(profile(dir));
  if (cmd === "plan" && args.length === 3) {
    const { files, ...info } = propose(dir, profile(file));
    return info;
  }
  if (cmd === "audit" && args.length === 2) return propose(dir);
  if (cmd === "installeer" && args.length === 5 && flag === "--akkoord")
    return apply(dir, profile(file), id);
  if (cmd === "verbeter" && args.length === 4 && file === "--akkoord")
    return apply(dir, undefined, flag);
  throw Error(
    "Gebruik start MAP, intake PROFIEL.json, plan MAP PROFIEL.json, installeer MAP PROFIEL.json --akkoord ID, audit MAP of verbeter MAP --akkoord ID.",
  );
}
if (require.main === module) {
  try {
    console.log(JSON.stringify(run(process.argv.slice(2)), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
module.exports = { propose, apply, run };
