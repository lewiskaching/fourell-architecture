const fs = require("node:fs");
const path = require("node:path");
const { target, hash } = require("./audit.cjs");
const { registration } = require("./beheer.cjs");
const { realDate, catalog } = require("./scope.cjs");
const { manual } = require("./skills.cjs");
const { version } = require("../package.json");

const terms = {
  advertenties: [
    "advertentie",
    "ads",
    "campagne",
    "campagnes",
    "wintercampagne",
    "cpa",
    "roas",
    "kosten per verkoop",
    "kosten per bevestigde verkoop",
  ],
  boekhouding: [
    "factuur",
    "boeking",
    "boekingen",
    "grootboek",
    "e-boekhouden",
    "boekhoudig",
    "boekhoudng",
  ],
  "social-media": ["linkedin", "instagram", "social post", "socials"],
  seo: ["zoekwoorden", "zoekverkeer", "zoekresultaten"],
  webdesign: ["landingspagina", "webpagina", "websiteontwerp"],
  offertes: ["offerte", "prijsvoorstel"],
  klantvragen: ["klacht", "klantvraag"],
  "werving-en-selectie": ["vacature", "sollicitatie"],
  experimentanalyse: ["a/b-test", "a/b test", "splittest"],
  contextmeting: ["tokengebruik", "tokens", "tokenverbruik", "contextbudget"],
  meetplan: ["ga4", "gtm", "meetgebeurtenis"],
  rapportages: ["rapportage", "dashboard"],
  procesoverdracht: ["overdracht", "handoff"],
};
const normalize = (s) =>
  " " +
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim() +
  " ";
const ask = (question, options) => ({
  phase: "verduidelijken",
  question,
  options,
});
const stop = (reason, file) => ({ phase: "stop", blocked: true, reason, file });

// Geen brede audit bij een gewone vraag. Alleen vaste paden en gevalideerde codes.
function read(root, name) {
  let here = root;
  for (const part of name.split("/")) {
    if (!/^[a-z0-9_-]+(?:\.(?:md|json))?$/i.test(part))
      throw Error("Ongeldig pad.");
    here = path.join(here, part);
    const st = fs.lstatSync(here);
    if (here !== path.join(root, name)) {
      if (!st.isDirectory()) throw Error("Geen gewone map.");
    } else if (!st.isFile() || st.nlink !== 1 || st.size > 524288)
      throw Error("Geen klein lokaal bestand.");
  }
  return fs.readFileSync(here, "utf8").replace(/\r\n/g, "\n");
}
function options(choices, query) {
  const words = normalize(query);
  return choices.filter((t) =>
    [
      t.task,
      ...(Object.hasOwn(terms, t.id) ? terms[t.id] : []),
      ...(t.aliases || []),
    ].some((a) => normalize(a).trim() && words.includes(normalize(a))),
  );
}
function prepare(dir, request, today = new Date().toISOString().slice(0, 10)) {
  if (typeof request?.vraag !== "string" || !request.vraag.trim())
    return ask("Wat wil je aan het einde in handen hebben?");
  const { vraag, taak, budget = 7800, hervat } = request;
  if (Buffer.byteLength(vraag) > 24000)
    return stop("Deel de vraag op in kleinere stappen.");
  if (!Number.isInteger(budget) || budget < 512 || budget > 24000)
    throw Error("Kies 512 tot 24000 bytes per stap.");
  const root = target(dir);
  const reg = registration(root);
  if (reg.version !== version || !reg.baseline)
    return stop("Controleer eerst de pakketversie en vergelijk de werkmap.");
  const words = normalize(vraag);
  const matches = options(reg.skills, vraag);
  const selection = taak || hervat?.taak;
  const chosen = selection
    ? reg.skills.find((t) => t.id === selection || t.task === selection)
    : matches.length === 1
      ? matches[0]
      : null;
  if (hervat && (!chosen || (!taak && matches.some((t) => t.id !== chosen.id))))
    return stop("Controleer de taak van de overdracht.");
  if (chosen && matches.length && !matches.includes(chosen))
    return ask(
      "Welke taak bedoel je met deze opdracht?",
      [chosen.task, ...matches.map((t) => t.task)].slice(0, 5),
    );
  if (!chosen)
    return ask(
      matches.length > 1
        ? "Welke taak wil je eerst doen?"
        : "Welk concreet resultaat bedoel je?",
      matches.map((t) => t.task).slice(0, 5),
    );
  const { id, task } = chosen,
    base = path.posix.dirname(chosen.path);
  const skill = catalog.find((t) => t.id === id);
  if (
    chosen.source === "Fourell" &&
    (chosen.status !== "proef" ||
      chosen.reviewBy !== skill?.reviewBy ||
      !skill ||
      skill.name !== task ||
      skill.status !== "proef" ||
      skill.reviewBy <= today ||
      skill.version !== chosen.version ||
      hash(manual(skill) + "\n") !== chosen.sha256)
  )
    return stop("Laat de taakskill opnieuw beoordelen.", chosen.path);
  if (
    /^(?:maak|doe|check|verbeter|fix|regel|bekijk|analyseer)?\s*(?:de |mijn |onze )?(?:dit|dat|het|iets|beter|even|goed|even beter)?$/.test(
      words.trim(),
    ) ||
    [
      task,
      ...(Object.hasOwn(terms, id) ? terms[id] : []),
      ...(chosen.aliases || []),
    ].some((a) => words === normalize(a))
  )
    return ask(skill?.question || "Welk resultaat wil je precies?", [task]);
  if (
    !taak &&
    !hervat &&
    /\b(beter|optimaliseer|verbeter|fix|regelen|iets mee)\b/i.test(vraag) &&
    words.trim().split(/\s+/).length <= 7
  )
    return ask(skill?.question || "Waaraan moet het resultaat voldoen?", [
      task,
    ]);
  const context = {};
  let used = 0;
  function take(file) {
    const raw = read(root, file);
    if (
      hash(raw) !== reg.baseline[file] ||
      (file === chosen.path && hash(raw) !== chosen.sha256)
    )
      throw Error("Gewijzigd bestand. Controleer en herbeoordeel eerst.");
    used += Buffer.byteLength(raw);
    if (used > budget)
      throw Error(
        "Contextbudget bereikt. Splits de taak of bron met behoud van alle controles.",
      );
    context[file] = raw.trim();
    return raw;
  }
  let file, contract;
  try {
    take((file = "kennis/gebruik.md"));
    if (context[file].includes("> Onbekend. Vraag de verantwoordelijke"))
      return stop("Bevestig eerst de gegevensgrens.", file);
    contract = take((file = base + "/CONTEXT.md"));
    take((file = base + "/afspraken.md"));
    take((file = chosen.path));
    if (contract.includes("](e-boekhouden.md)"))
      take((file = base + "/e-boekhouden.md"));
    const refs = [
      ...contract.matchAll(
        /\]\(\.\.\/\.\.\/\.\.\/kennis\/((?:bronnen|wiki)\/[a-z][a-z0-9-]*\.md)\)/g,
      ),
    ].map((m) => "kennis/" + m[1]);
    for (const ref of new Set(refs)) {
      const raw = take((file = ref));
      const review = raw.match(/^review: (.+)$/m)?.[1];
      if (
        !raw.startsWith("---\nstatus: bevestigd\n") ||
        !realDate(review) ||
        review <= today
      )
        return stop(
          "Bewijs onbevestigd, betwist of verlopen. Vraag de eigenaar om uitsluitsel.",
          file,
        );
      if (ref.startsWith("kennis/wiki/")) {
        const sources = [
          ...raw.matchAll(/\]\(\.\.\/bronnen\/([a-z0-9-]+\.md)\)/g),
        ];
        if (
          !sources.length ||
          sources.some((m) => !refs.includes("kennis/bronnen/" + m[1]))
        )
          return stop("Bewijs buiten de taak.", file);
      }
    }
  } catch (e) {
    return stop(
      e.code ? "Bestand ontbreekt of is niet toegankelijk." : e.message,
      file,
    );
  }
  const moment = hash(JSON.stringify([version, root, id, context]));
  if (hervat && (hervat.taak !== id || hervat.moment !== moment))
    return stop(
      "Overdracht verouderd of andere taak. Controleer de besluiten opnieuw.",
    );
  const section = (name) =>
    contract.split("\n## " + name + "\n")[1]?.split("\n## ")[0];
  const quoted = (name) =>
    section(name)
      ?.split("\n")
      .filter((l) => l.startsWith("> "))
      .map((l) => l.slice(2))
      .join(" ");
  const input = quoted("Inputs"),
    output = quoted("Outputs"),
    accept = quoted("Check");
  if ([input, output, accept].some((v) => !v || v === "Onbekend"))
    return stop("Taakcontract onvolledig.");
  if (
    context[base + "/afspraken.md"].endsWith("> Onbekend") ||
    contract.includes('owner: "onbekend"')
  )
    return stop("Controleer de eigenaar en lokale afspraken.");
  const action =
    /\b(verstuur|stuur|boek|betaal|verwijder|publiceer|verzend|wijzig|plaats|zet live)\b/i.test(
      vraag,
    );
  const result = {
    phase: "concept",
    taak: task,
    vraag,
    instructie:
      "Behoud doel, beperkingen en ontkenningen. Gebruik alleen de relevante stappen. Vraag bij twijfel één beslissend gegeven. Verifieer feiten bij het origineel. Geef alleen een concept in de chat.",
    werkopdracht: {
      resultaat: output,
      nodig: input,
      grens: context[base + "/afspraken.md"]
        .split("\n\n")
        .slice(1)
        .join("\n\n")
        .replace(/^> /gm, ""),
      controle: accept,
      ...(action
        ? {
            beperking:
              "Voer geen externe actie uit. Bied alleen een controleerbaar concept aan.",
          }
        : {}),
    },
    context,
    hervat: { taak: id, moment },
    budgetBytes: budget,
  };
  // Contract al verwerkt. Bewaar alleen wat niet in de opdracht of referenties staat.
  context[base + "/CONTEXT.md"] = contract
    .split("\n")
    .filter(
      (l) =>
        l.startsWith("owner:") ||
        l.startsWith("Na goedkeuring") ||
        l.startsWith("1. "),
    )
    .join("\n");
  delete context[base + "/afspraken.md"];
  if (Buffer.byteLength(JSON.stringify(result) + "\r\n") > budget)
    return stop(
      "Contextbudget bereikt. Splits de opdracht vóór uitvoering. Laat geen bron of stopregel weg.",
    );
  return result;
}
module.exports = { prepare, options };
