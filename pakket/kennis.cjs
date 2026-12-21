const path = require("node:path");
const { scan, start, target, hash } = require("./audit.cjs");
const { registration } = require("./beheer.cjs");
const { realDate } = require("./scope.cjs");
const { version } = require("../package.json");

function revision(dir, dest, profile) {
  const { propose } = require("./cli.cjs");
  const original = target(dir),
    root = target(dest);
  const within = (a, b) => {
    const rel = path.relative(a, b);
    return (
      !path.isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + path.sep)
    );
  };
  if (
    within(original, root) ||
    within(root, original) ||
    start(root).route !== "nieuw"
  )
    throw Error("Kies een aparte lege map naast de bestaande versie.");
  const info = profile.revision,
    today = new Date().toISOString().slice(0, 10);
  if (
    !info ||
    !realDate(info.date) ||
    info.date > today ||
    !["owner", "reason"].every(
      (k) =>
        typeof info[k] === "string" &&
        /^[\p{L}\p{N} .,()_-]{2,120}$/u.test(info[k]) &&
        info[k].trim(),
    )
  )
    throw Error(
      "Vul revision in met date, owner en een korte reason zonder gevoelige inhoud.",
    );
  const state = scan(original),
    old = registration(original);
  if (
    old.version !== version ||
    !old.baseline ||
    state.summary.findings.some((f) => f.level === "stop")
  )
    throw Error("Controleer versie en volledigheid vóór kennisbeheer.");
  const plan = propose(root, profile);
  if (!plan.id) throw Error("Vul eerst het profiel aan.");
  const files = plan.files,
    registry = JSON.parse(files["beheer/skills.json"]);
  const log = "kennis/log.md",
    changed = [];
  const adjustments =
    /^kennis\/(index\.md|(?:bronnen|wiki)\/[a-z][a-z0-9-]*\.md)$/;
  const task = /^teams\/[^/]+\/[^/]+\/CONTEXT\.md$/;
  const withoutRefs = (text) =>
    text
      .split("\n")
      .filter(
        (line) =>
          !line.includes("](../../../kennis/bronnen/") &&
          !line.includes("](../../../kennis/wiki/") &&
          !line.startsWith("Geen aanvullende bron toegewezen."),
      )
      .filter(Boolean)
      .join("\n");
  for (const [name, sha] of Object.entries(old.baseline)) {
    const raw = state.texts.get(name);
    if (!raw || !Object.hasOwn(registry.baseline, name))
      throw Error(
        "Ontbrekend bestand of verwijdering. Beoordeel eerst " + name,
      );
    if (name === log) continue;
    if (hash(raw) !== sha)
      throw Error("Behoud eerst lokaal maatwerk in " + name);
    if (sha === registry.baseline[name]) continue;
    if (
      !adjustments.test(name) &&
      !(task.test(name) && withoutRefs(raw) === withoutRefs(files[name]))
    )
      throw Error(
        "Deze wijziging valt buiten kennisbeheer. Gebruik vergelijk voor " +
          name,
      );
    changed.push(name);
  }
  for (const name of Object.keys(registry.baseline)) {
    if (Object.hasOwn(old.baseline, name)) continue;
    if (!adjustments.test(name) || state.entries.has(name))
      throw Error(
        "Nieuw of bezet pad buiten de toegestane uitbreiding. Controleer " +
          name,
      );
    changed.push(name);
  }
  // Een gewijzigd origineel maakt eerdere bevestigingen ongeldig tot een expliciete herlezing.
  const touched = new Set(
    changed
      .filter((n) => n.startsWith("kennis/bronnen/"))
      .map((n) => path.posix.basename(n, ".md")),
  );
  const affected = plan.selection.claims.filter(
    (c) =>
      c.sources.some((id) => touched.has(id)) &&
      old.baseline["kennis/wiki/" + c.id + ".md"],
  );
  const required = affected.filter(
    (c) =>
      c.status === "bevestigd" &&
      (!Array.isArray(info.rechecked) || !info.rechecked.includes(c.id)),
  );
  if (required.length)
    throw Error(
      "Herlees eerst de gewijzigde bron voor " +
        required.map((c) => c.id).join(", ") +
        ". Zet het inzicht op concept of registreer de hercontrole in revision.rechecked.",
    );
  if (!changed.length) throw Error("Geen kenniswijziging gevonden.");
  if (JSON.stringify(old.skills) !== JSON.stringify(registry.skills))
    throw Error("De taakselectie of skillversie is gewijzigd.");
  const prev = state.texts.get(log);
  if (
    !prev?.trim() ||
    !Number.isInteger(old.logLength) ||
    hash(prev.slice(0, old.logLength)) !== old.baseline[log]
  )
    throw Error("Herstel eerst het oorspronkelijke logboek.");
  const latest = prev.match(/^\d{4}-\d\d-\d\d/gm)?.at(-1);
  if (latest && latest > info.date)
    throw Error("Kies een datum na de laatste registratie.");
  files[log] =
    prev +
    "\n" +
    info.date +
    " · " +
    info.owner +
    " · " +
    info.reason +
    "\n" +
    changed
      .map(
        (n) =>
          "- [" +
          path.posix.basename(n) +
          "](" +
          path.posix.relative("kennis", n) +
          ")",
      )
      .join("\n");
  registry.logLength = files[log].length + 1;
  registry.baseline[log] = hash(files[log] + "\n");
  files["beheer/skills.json"] = JSON.stringify(registry, null, 2);
  const retained = [...state.entries]
    .filter(([name, type]) => type !== "dir" && !Object.hasOwn(files, name))
    .map(([name]) => name);
  return {
    ...plan,
    route: "kennis",
    original,
    changed,
    affected: affected.map((c) => c.id),
    retained,
    skipped: state.summary.skipped,
    id: hash(
      JSON.stringify([plan.id, original, old, state.fingerprint, files[log]]),
    ).slice(0, 20),
  };
}
module.exports = { revision };
