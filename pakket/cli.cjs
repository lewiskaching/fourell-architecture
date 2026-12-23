const fs = require("node:fs");
const path = require("node:path");
const { version } = require("../package.json");
const { generate, inspectProfile } = require("./workspace.cjs");
const { target, start, scan, improvements, hash } = require("./audit.cjs");
const { place } = require("./bestand.cjs");
function profile(file) {
  if (
    !file ||
    !fs.lstatSync(file).isFile() ||
    !file.endsWith(".json") ||
    fs.statSync(file).size > 1024 * 1024
  )
    throw Error("Kies een lokaal JSON-profiel van maximaal 1 MiB.");
  // Windows PowerShell 5 bewaart uitvoer als UTF-16.
  const raw = fs.readFileSync(file),
    wide = raw[0] === 0xff && raw[1] === 0xfe;
  return JSON.parse(raw.toString(wide ? "utf16le" : "utf8").replace(/^\uFEFF/, ""));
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
  // Kantoorbestanden blijven waar ze zijn. De werkomgeving verwijst ernaar als bron.
  const advice =
    summary && !changes.length && Object.keys(summary.documents).length
      ? "Laat deze map ongemoeid. Richt een aparte lege werkmap in en wijs daar per taak het geldige document als bron aan."
      : undefined;
  return { version, root, route, selection, summary, advice, changes, id, files };
}
function apply(dir, p, id) {
  const plan = propose(dir, p);
  return writePlan(plan, id);
}
function writePlan(plan, id) {
  if (!id || !plan.id || plan.id !== id)
    throw Error(
      "Het voorstel is gewijzigd of niet goedgekeurd. Toon het actuele plan opnieuw.",
    );
  const written = [];
  try {
    for (const file of plan.changes) {
      const dest = place(plan.root, file);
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
  if (
    (cmd === "wijzigplan" && (args.length === 3 || args.length === 4)) ||
    (cmd === "wijzig" &&
      (args.length === 5 || args.length === 6) &&
      args.at(-2) === "--akkoord")
  ) {
    const lib = require("./wijzig.cjs"),
      zone = args.length % 2 ? undefined : flag,
      plan = lib.change(dir, profile(file), zone);
    return cmd === "wijzig" ? lib.commit(plan, args.at(-1)) : lib.visible(plan);
  }
  if (
    (cmd === "herstelplan" && (args.length === 2 || args.length === 3)) ||
    (cmd === "herstel" && args.length === 5 && flag === "--akkoord")
  ) {
    const lib = require("./wijzig.cjs"),
      plan = lib.restore(dir, file);
    return cmd === "herstel" ? lib.commit(plan, id) : lib.visible(plan);
  }
  if (cmd === "onderhoud" && args.length === 2)
    return require("./ritme.cjs").rhythm(dir);
  if (cmd === "agenda" && (args.length === 2 || args.length === 3)) {
    const text = require("./ritme.cjs").agenda(dir);
    if (!file) return text;
    if (!/\.ics$/i.test(file)) throw Error("Kies een bestandsnaam die eindigt op .ics.");
    fs.writeFileSync(file, text, { flag: "wx" });
    return { written: path.resolve(file) };
  }
  if (cmd === "afronden" && args.length === 2)
    return require("./ritme.cjs").finish(dir);
  if (cmd === "specialist" && args.length >= 2)
    return require("./skills.cjs").specialist(dir, args.slice(2));
  if (cmd === "begeleid" && args.length <= 3) {
    const { guide } = require("./begeleiding.cjs");
    if (!dir || (dir !== "-" && start(dir).route !== "nieuw")) return guide(dir);
    return guide(dir, file ? profile(file) : {});
  }
  if (cmd === "opdracht" && args.length === 3)
    return require("./werk.cjs").prepare(
      dir,
      file === "-"
        ? JSON.parse(fs.readFileSync(0, "utf8").replace(/^\uFEFF/, ""))
        : profile(file),
    );
  if (cmd === "meting" && args.length === 2)
    return require("./meting.cjs").measure(profile(dir));
  if (cmd === "extern" && args.length <= 3)
    return require("./skills.cjs").external(dir, file);
  if (cmd === "selectie" && args.length === 2)
    return require("./skills.cjs").selection(profile(dir));
  if (cmd === "vergelijk" && (args.length === 3 || args.length === 4)) {
    const lib = require("./beheer.cjs"),
      p = profile(file);
    return lib.compare(dir, flag ? lib.pick(p, flag) : p);
  }
  if (cmd === "controle" && args.length === 2)
    return require("./beheer.cjs").check(dir);
  if (cmd === "proefblad" && (args.length === 2 || args.length === 3))
    return require("./beheer.cjs").template(dir, file && profile(file));
  if (cmd === "toets" && args.length === 3)
    return require("./beheer.cjs").assess(dir, profile(file));
  if (cmd === "domeinplan" && args.length === 4) {
    const { files, ...info } = propose(
      dir,
      require("./beheer.cjs").pick(profile(file), flag),
    );
    return info;
  }
  if (cmd === "domeininstallatie" && args.length === 6 && id === "--akkoord")
    return apply(
      dir,
      require("./beheer.cjs").pick(profile(file), flag),
      args[5],
    );
  if (cmd === "taken" && args.length <= 2) {
    const { search, validate } = require("./skills.cjs");
    return search(validate(), dir || "").map((t) => [t.team, t.name, t.id]);
  }
  if (cmd === "skills") {
    const lib = require("./skills.cjs");
    return lib.search(lib.validate(), args.slice(1).join(" "));
  }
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
    "Gebruik begeleid [MAP|- [PROFIEL.json]], wijzigplan MAP WIJZIGING.json [DOMEIN], wijzig MAP WIJZIGING.json [DOMEIN] --akkoord ID, herstelplan MAP [VERSIE], herstel MAP VERSIE --akkoord ID, onderhoud MAP, agenda MAP [BESTAND.ics], afronden MAP, meting METING.json, specialist TAAK [ID], opdracht MAP VRAAG.json, extern [ID [BESTAND]], taken [ZOEKTERM], skills [ZOEKTERM], selectie LIJST.json, vergelijk MAP PROFIEL.json [DOMEIN], controle MAP, proefblad MAP [VORIG.json], toets MAP DOSSIER.json, domeinplan MAP PROFIEL.json DOMEIN, domeininstallatie MAP PROFIEL.json DOMEIN --akkoord ID, start MAP, intake PROFIEL.json, plan MAP PROFIEL.json, installeer MAP PROFIEL.json --akkoord ID, audit MAP of verbeter MAP --akkoord ID.",
  );
}
if (require.main === module) {
  try {
    const result = run(process.argv.slice(2));
    if (typeof result === "string") process.stdout.write(result);
    else
      console.log(
        JSON.stringify(result, null, process.argv[2] === "opdracht" ? 0 : 2),
      );
    if (
      result.entryMatches === false ||
      result.technical === false ||
      result.blocked === true ||
      result.verdict === "Geblokkeerd"
    )
      process.exitCode = 2;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
module.exports = { propose, apply, run };
