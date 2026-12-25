const path = require("node:path");
const { target, hash } = require("./audit.cjs");
const { registration, intact, valid } = require("./beheer.cjs");
const { read, peek } = require("./bestand.cjs");
const {
  realDate,
  catalog,
  normalize,
  fromLiteral,
  today: day,
} = require("./scope.cjs");
const { manual } = require("./skills.cjs");
const { version } = require("../package.json");

// Algemene woorden voor een taak staan in de catalogus, eigen woorden in het register.
const terms = new Map(
  catalog.map((t) => [t.id, t.terms.filter((x) => x.length > 1)]),
);
const ask = (question, options) => ({
  phase: "verduidelijken",
  question,
  options,
});
const CHANGED =
  "Dit bestand is met de hand aangepast. Laat de eigenaar de tekst bevestigen en leg haar daarna vast als lokaal maatwerk.";
const stop = (reason, file) => ({ phase: "stop", blocked: true, reason, file });

// Een ster staat voor de rest van een samenstelling, zoals *campagne in wintercampagne.
const pattern = (phrase) =>
  phrase
    .split("*")
    .map((x) => normalize(x).trim())
    .join("*")
    .split(" ")
    .filter(Boolean);
const same = (word, part) =>
  part.startsWith("*")
    ? word.length > part.length + 1 && word.endsWith(part.slice(1))
    : part.endsWith("*")
      ? word.startsWith(part.slice(0, -1))
      : word === part;
const phrases = (t) => [t.task, ...(terms.get(t.id) || []), ...(t.aliases || [])];
// Langste treffer eerst. Een woord dat al bij een langere term hoort, telt niet opnieuw mee.
function options(choices, query) {
  const words = normalize(query).trim().split(" "),
    hits = [];
  for (const t of choices)
    for (const phrase of phrases(t)) {
      const parts = pattern(phrase);
      if (!parts.length) continue;
      for (let i = 0; i + parts.length <= words.length; i++)
        if (parts.every((x, j) => same(words[i + j], x)))
          hits.push({
            t,
            at: parts.map((_, j) => i + j),
            size: parts.length * 100 + parts.join("").length,
          });
    }
  const taken = new Map(),
    found = new Set();
  for (const { t, at, size } of hits.sort((a, b) => b.size - a.size)) {
    if (at.every((i) => taken.has(i) && taken.get(i) !== size)) continue;
    for (const i of at) if (!taken.has(i)) taken.set(i, size);
    found.add(t);
  }
  return choices.filter((t) => found.has(t));
}
// Alleen begrippen die in de vraag staan. Het hele overzicht gaat nooit mee.
function meanings(root, reg, words) {
  const file = "kennis/begrippen.md";
  if (!reg.baseline[file]) return;
  const raw = peek(root, file);
  if (raw === null || !intact(reg, file, hash(raw)))
    throw Error(CHANGED);
  const used = raw
    .split("\n## ")
    .slice(1)
    .map((x) => x.split("\n"))
    .filter(([term]) => words.includes(normalize(term)))
    .map(([term, meaning]) => [
      fromLiteral(term),
      fromLiteral(meaning.slice(2)),
    ]);
  return used.length ? Object.fromEntries(used) : undefined;
}
function prepare(dir, request, today = day()) {
  if (typeof request?.vraag !== "string" || !request.vraag.trim())
    return ask("Wat wil je aan het einde in handen hebben?");
  const { vraag, taak, budget = 14000, hervat, bevestigd } = request;
  if (Buffer.byteLength(vraag) > 24000)
    return stop("Deel de vraag op in kleinere stappen.");
  if (!Number.isInteger(budget) || budget < 512 || budget > 24000)
    throw Error("Kies 512 tot 24000 bytes per stap.");
  const root = target(dir);
  const reg = registration(root);
  if (reg.version !== version || !reg.baseline)
    return stop(
      "Deze werkmap hoort bij versie " +
        reg.version +
        " en dit startpakket is " +
        version +
        ". Leg eerst een wijzigplan voor of gebruik het oude startpakket.",
    );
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
  if (chosen && bevestigd !== true && matches.length && !matches.includes(chosen))
    return {
      ...ask(
        "Welke taak bedoel je met deze opdracht?",
        [chosen.task, ...matches.map((t) => t.task)].slice(0, 5),
      ),
      keuze:
        "Kiest de medewerker, roep opdracht dan opnieuw aan met die taak en bevestigd op true.",
    };
  if (!chosen && matches.length)
    return ask(
      "Welke taak wil je eerst doen?",
      matches.map((t) => t.task).slice(0, 5),
    );
  // Woorden schieten tekort bij vrije taal. De agent kiest op betekenis, de mens beslist bij twijfel.
  if (!chosen)
    return {
      ...ask("Welk concreet resultaat bedoel je?", []),
      keuze:
        "Past precies één taak bij de betekenis van de vraag, roep opdracht dan opnieuw aan met die code in het veld taak. Passen er twee of geen, stel dan de vraag.",
      taken: reg.skills.map((t) => ({
        taak: t.id,
        team: t.team,
        levert: t.purpose || t.task,
      })),
    };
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
      !valid(chosen, today) ||
      skill.version !== chosen.version ||
      hash(manual(skill) + "\n") !== chosen.sha256)
  )
    return stop(
      "Laat de taakskill opnieuw beoordelen. De eigenaar kan haar na een geslaagde vakproef tijdelijk herbevestigen.",
      chosen.path,
    );
  if (
    /^(?:maak|doe|check|verbeter|fix|regel|bekijk|analyseer)?\s*(?:de |mijn |onze )?(?:dit|dat|het|iets|beter|even|goed|even beter)?$/.test(
      words.trim(),
    ) ||
    phrases(chosen).some((a) => words === normalize(a))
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
    if (!intact(reg, file, hash(raw)))
      throw Error(CHANGED);
    used += Buffer.byteLength(raw);
    if (used > budget)
      throw Error(
        "Contextbudget bereikt. Splits de taak of bron met behoud van alle controles.",
      );
    context[file] = raw.trim();
    return raw;
  }
  let file, contract, begrippen;
  try {
    take((file = "kennis/gebruik.md"));
    if (context[file].includes("> Onbekend. Vraag de verantwoordelijke"))
      return stop("Bevestig eerst de gegevensgrens.", file);
    contract = take((file = base + "/CONTEXT.md"));
    take((file = base + "/afspraken.md"));
    take((file = chosen.path));
    if (contract.includes("](e-boekhouden.md)"))
      take((file = base + "/e-boekhouden.md"));
    begrippen = meanings(root, reg, words);
    const refs = [
      ...contract.matchAll(
        /(?<!\\)\]\(\.\.\/\.\.\/\.\.\/kennis\/((?:bronnen|wiki)\/[a-z][a-z0-9-]*\.md)\)/g,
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
  const moment = hash(JSON.stringify([version, root, id, context, begrippen]));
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
    /^# Afspraken uit de intake\n\n> Onbekend(\n|$)/.test(
      context[base + "/afspraken.md"],
    ) ||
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
      "Past deze taak niet bij de bedoeling, kies dan een andere. Werk als ervaren vakgenoot en gebruik al je eigen vakkennis. Behoud doel, beperkingen en ontkenningen. Toets de conclusie die al in de vraag zit en reken haar na. Werk elke berekening uit voor elk genoemd onderdeel en elke optie. Loop de valkuilen na. Geef het antwoord eerst, dan reden, wat het laat kantelen, een uitvoerbaar alternatief en het belangrijkste ontbrekende gegeven. Houd alleen de conclusie tegen die daarvan afhangt. Verzin niets en beweer in een concept nooit dat iets is gecontroleerd, besproken of toegezegd zonder bron. Verifieer feiten van de organisatie bij het origineel. Alleen een concept in de chat, zonder bestandsnamen.",
    ...(begrippen ? { begrippen } : {}),
    werkopdracht: {
      resultaat: output,
      nodig: input,
      grens: context[base + "/afspraken.md"]
        .split("\n\n")
        .slice(1)
        .join("\n\n")
        .replace(/^>(?: |$)/gm, ""),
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
