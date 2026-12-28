const catalog = require("./catalogus.json");
// De eerste vraag van ieder gesprek. Zonder richting is geen enkele keuze te beoordelen.
const FIRST =
  "Stel, we zijn een jaar verder en dit werkt zoals je hoopt. Wat gaat er dan beter in je bedrijf, en waaraan zie je dat? Een getal mag, zoals minder uren. Kwaliteit mag ook, zoals werk dat een vakgenoot een 8 geeft.";
const kinds = ["valkuil", "ontbrekend", "tegenstrijdig", "ongeoorloofd"];
// De onderdelen van setup/vakrecept.md. De AI onderzoekt ze zelf, een vakspecialist verbetert ze daarna.
const depth = {
  researched: "Wanneer is dit vak onderzocht, en wanneer moet dat opnieuw? Vul researched en review in.",
  decision: "Welk besluit neemt iemand met dit resultaat?",
  defaults: "Wat kies je zelf als de opdracht het niet zegt? Noem per gegeven de standaardkeuze.",
  judgement: "Waar let een senior op dat een beginner mist? Minstens drie regels, met grens of maat en reden.",
  current: "Welke regels en maten gelden nu, volgens een bron die je zelf hebt gelezen?",
  traps: "Wat gaat er vaak mis, en waaraan zie je dat vroeg?",
  strong: "Hoe ziet zwak werk eruit, en hoe sterk werk? Vul weak en strong in.",
  stop: "Wanneer stop je en haal je er iemand bij?",
  boundary: "Wat mag alleen de bevoegde persoon beslissen of uitvoeren?",
  checks: "Welke vragen met ja of nee bewijzen dat het af is?",
  cases: "Welk geval ziet er goed uit en is het niet? Wat is het juiste antwoord?",
};
// Mappen die de controle uit veiligheid overslaat. Een taak met zo'n naam zou onzichtbaar worden.
const skip = new Set([
  "node_modules",
  "vendor",
  "__pycache__",
  "dist",
  "build",
  "out",
  "target",
  "release",
  "coverage",
  "secrets",
  "credentials",
  "private",
  "raw",
  "archief",
  "_archive",
]);
const hidden = (name) =>
  skip.has(name.normalize("NFC").toLowerCase()) ||
  /(^|[_. -])(geheim|secret|password|token|key|wachtwoord|credentials?)([_. -]|$)/i.test(
    name,
  );
// De dag van de gebruiker, ook vlak na middernacht.
const today = () => new Date().toLocaleDateString("sv-SE");
// Tekst van de klant blijft tekst. Ook een losse regelterugloop of backslash opent geen kop of link.
const literal = (s) =>
  String(s)
    .replace(/\r\n?|[\u2028\u2029]/g, "\n")
    .replace(/\\(?=[!-/:-@[-`{-~]|$)/gm, "\\\\")
    .replace(/[<>[\]!]/g, "\\$&");
const fromLiteral = (s) => s.replace(/\\([!-/:-@[-`{-~])/g, "$1");
const normalize = (s) =>
  " " +
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim() +
  " ";
// Eigen vakinhoud staat altijd op één regel en kan de opbouw van een bestand niet breken.
const flat = (x) =>
  typeof x === "string"
    ? x.replace(/\s*[\r\n\u2028\u2029]+\s*/g, " ").trim()
    : Array.isArray(x)
      ? x.map(flat)
      : x && typeof x === "object"
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, flat(v)]))
        : x;
const hasText = (value) => typeof value === "string" && !!value.trim();
const isList = (value) => Array.isArray(value) && value.every(hasText);
const isCases = (value) =>
  Array.isArray(value) &&
  value.every(
    (c) => c && kinds.includes(c.kind) && hasText(c.input) && hasText(c.expected),
  );
// Actuele stand: alleen wat de AI zelf heeft gelezen, met bron en datum.
const isCurrent = (value) =>
  Array.isArray(value) &&
  value.every((c) => hasText(c?.fact) && hasText(c.source) && realDate(c.read) && c.read <= today());
// Vakkennis is herbruikbaar. Een bedrijfs- of merknaam erin wijst op een regel die ergens anders hoort.
// Hoofdletters tellen mee, anders is een bedrijf dat Print heet niet te onderscheiden van het werkwoord.
const names = (p) =>
  [p.name, ...(p.brands || [])]
    .filter(hasText)
    .map((n) => n.replace(/[\s,]+(B\.?V\.?|N\.?V\.?|V\.?O\.?F\.?|C\.?V\.?)$/i, "").trim())
    .filter((n) => n.length > 2);
const named = (text, list) =>
  list.filter((n) => new RegExp("(?<![\\p{L}\\p{N}])" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}])", "u").test(text));
const code = (value) =>
  hasText(value) &&
  /^[a-z][a-z0-9-]{0,47}$/.test(value) &&
  !/^(con|prn|aux|nul|com\d|lpt\d)$/.test(value);
const realDate = (value) =>
  hasText(value) &&
  /^\d{4}-\d\d-\d\d$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;
function slug(name) {
  const id = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!id || id.length > 78 || /^(con|prn|aux|nul|com\d|lpt\d)$/.test(id))
    throw Error("Kies een bruikbare korte mapnaam voor " + name);
  return id;
}
function checkedName(value) {
  if (
    !hasText(value) ||
    !/^[\p{L}\p{N}][\p{L}\p{N} &.'’()+/-]*$/u.test(value) ||
    value.trim() !== value ||
    ["constructor", "prototype", "__proto__"].includes(value)
  )
    throw Error("Ongeldige taak- of teamnaam");
}
function selected(p) {
  if (
    Object.hasOwn(p, "domains") ||
    Object.values(p.work || {}).some((w) => w && Object.hasOwn(w, "domain")) ||
    (Array.isArray(p.sources) &&
      p.sources.some((s) => s && Object.hasOwn(s, "domain")))
  )
    throw Error(
      "Dit profiel bevat domeinen. Gebruik domeinplan voor één afgeschermde omgeving.",
    );
  if (!Array.isArray(p.tasks) || !Array.isArray(p.custom ?? []))
    throw Error("Verwacht een lijst van taken");
  const lookup = new Map(),
    paths = new Set(),
    teams = new Map();
  for (const item of [...catalog, ...(p.custom || [])]) {
    if (
      !item ||
      !["name", "team", "process", "question", "check"].every((k) =>
        hasText(item[k]),
      )
    )
      throw Error("Maatwerk vereist team, name, question, process en check");
    // De catalogus heeft een eigen controle, met bronnen per vakregel.
    for (const k of ["judgement", "traps", "norms", "terms", "defaults", "checks"])
      if (!catalog.includes(item) && item[k] !== undefined && !isList(item[k]))
        throw Error("Gebruik een lijst met teksten voor " + k);
    if (item.current !== undefined && !isCurrent(item.current))
      throw Error("Een regel in current vraagt fact, source en read, de datum waarop je de bron zelf las, bij " + item.name);
    if (
      (item.researched !== undefined || item.review !== undefined) &&
      (!realDate(item.researched) || item.researched > today() || !realDate(item.review) || item.review <= item.researched || day(item.review) - day(item.researched) > 366)
    )
      throw Error("Vul bij " + item.name + " researched in met de dag van het onderzoek en review met een datum hooguit een jaar later.");
    if (item.cases !== undefined && !isCases(item.cases))
      throw Error("Een proef vereist kind, input en expected bij " + item.name);
    if (item.risk !== undefined && !["intern", "klant", "beperkt"].includes(item.risk))
      throw Error("Gebruik voor risk intern, klant of beperkt bij " + item.name);
    checkedName(item.name);
    checkedName(item.team);
    const id = slug(item.name),
      team = slug(item.team);
    if (hidden(id) || hidden(team))
      throw Error(
        "Kies een andere naam voor " +
          item.team +
          " / " +
          item.name +
          ". Mappen met zo'n woord worden uit veiligheid overgeslagen.",
      );
    if (
      lookup.has(item.name) ||
      paths.has(id) ||
      (teams.has(team) && teams.get(team) !== item.team)
    )
      throw Error("Dubbele naam of botsende map voor " + item.name);
    paths.add(id);
    teams.set(team, item.team);
    lookup.set(item.name, catalog.includes(item) ? item : flat(item));
  }
  if (new Set(p.tasks).size !== p.tasks.length)
    throw Error("Dubbele taak in de selectie");
  const missing = p.tasks.filter((t) => !lookup.has(t));
  if (missing.length)
    throw Error(
      "Onbekende taak. Werk eerst als maatwerk uit: " + missing.join(", "),
    );
  return [...lookup.values()].filter((t) => p.tasks.includes(t.name));
}
function processFor(p, t) {
  const work = p.work?.[t.name] || {};
  return {
    ...work,
    owner: work.owner || p.owner,
    rule: p.notes?.[t.name],
    sources: work.sources ?? [],
  };
}
const day = (value) => Date.parse(value) / 86400000;
function checkMeasure(m, task) {
  if (m === undefined) return;
  if (
    !hasText(m?.name) ||
    !hasText(m.unit) ||
    !["lager", "hoger"].includes(m.direction) ||
    !Number.isFinite(m.target) ||
    // Zonder nulmeting mag, zoals bij een cijfer dat pas uit de eerste blinde proef komt.
    (m.before !== undefined && !Number.isFinite(m.before)) ||
    (m.date !== undefined && (!realDate(m.date) || m.date > today())) ||
    !Array.isArray(m.results ?? []) ||
    (m.results || []).some(
      (r) =>
        !realDate(r?.date) ||
        r.date > today() ||
        !Number.isFinite(r.value) ||
        !Number.isInteger(r.samples) ||
        r.samples < 1,
    )
  )
    throw Error(
      "Onvolledige meting bij " +
        task +
        ". Gebruik name, unit, direction, target, before als die bekend is, en results met date, value en samples. Een datum ligt niet in de toekomst.",
    );
}
function checkConfirmed(c, task) {
  if (c === undefined) return;
  if (
    !hasText(c?.owner) ||
    !realDate(c.date) ||
    c.date > today() ||
    !realDate(c.until) ||
    c.until <= c.date ||
    day(c.until) - day(c.date) > 184
  )
    throw Error(
      "Een lokale herbevestiging bij " +
        task +
        " vraagt owner, date en until, met een duur van hooguit zes maanden vanaf uiterlijk vandaag.",
    );
}
function checkNotes(p, tasks) {
  const ids = new Set();
  for (const l of listOf(p, "lessons")) {
    if (
      !code(l?.id) ||
      ids.has(l.id) ||
      !realDate(l.date) ||
      !["task", "owner", "situation", "rule"].every((k) => hasText(l[k])) ||
      [l.situation, l.rule].some((x) => x.length > 400) ||
      hasText(l.example) !== hasText(l.expected)
    )
      throw Error(
        "Een les vraagt een unieke code, date, task, owner, een situation en rule van elk hooguit 400 tekens. Geef example en expected samen.",
      );
    ids.add(l.id);
  }
  const terms = new Set();
  for (const g of listOf(p, "glossary")) {
    if (
      !["term", "meaning", "owner"].every((k) => hasText(g?.[k])) ||
      g.term.length > 70 ||
      /[\r\n#]/.test(g.term) ||
      terms.has(g.term.toLowerCase())
    )
      throw Error("Een begrip vraagt een unieke korte term, meaning en owner.");
    terms.add(g.term.toLowerCase());
  }
  for (const k of ["later", "excluded"])
    if (listOf(p, k).some((x) => !hasText(x?.task) || !hasText(x.why)))
      throw Error("Noem bij uitgesteld en uitgesloten werk task en why.");
  if (listOf(p, "later").some((x) => x.tried !== undefined && (!realDate(x.tried) || x.tried > today())))
    throw Error("tried is de datum waarop de AI dit werk echt heeft geprobeerd en ligt niet in de toekomst.");
  // Een goedgekeurd voorbeeld is een besluit van de klant. Zonder naam en datum is het gewoon een bestand.
  for (const e of listOf(p, "examples"))
    if (!["task", "what", "where", "take", "leave", "owner"].every((k) => hasText(e?.[k]) && e[k].length <= 400) || !realDate(e.date) || e.date > today())
      throw Error("Een voorbeeld vraagt task, what, where, take, leave, en owner en date van degene die het goedkeurde. Alleen de klant keurt een voorbeeld goed.");
  if (new Set(listOf(p, "examples").map((e) => e.what)).size !== listOf(p, "examples").length) throw Error("Geef ieder voorbeeld een eigen omschrijving in what.");
  if (listOf(p, "brands").some((b) => !hasText(b))) throw Error("brands is een lijst met merknamen.");
  const chosen = tasks.map((t) => t.name);
  return listOf(p, "lessons").filter((l) => chosen.includes(l.task));
}
function listOf(p, key) {
  if (!Array.isArray(p[key] ?? [])) throw Error("Verwacht een lijst voor " + key);
  return p[key] || [];
}
function inspectProfile(p) {
  if (!p || typeof p !== "object" || Array.isArray(p))
    throw Error("Ongeldig profiel");
  if (p.schema !== undefined && p.schema !== 1)
    throw Error("Onbekende profielversie. Controleer de migratie.");
  if (p.access !== undefined && p.access !== "samen")
    throw Error("Bevestig gelijke leesrechten of gebruik aparte domeinen.");
  const plan = require("./blauwdruk.cjs"); // laadt pas hier, want dat bestand gebruikt dit
  plan.validate(p.architecture);
  const gaps = [];
  for (const [key, question] of Object.entries({
    name: "Hoe heet de organisatie?",
    about: "Wie helpen jullie en wat leveren jullie?",
    goal: FIRST,
    policy:
      "Wat mag een AI bij jullie nooit lezen of doen?",
    date: "Klopt deze samenvatting van ons gesprek? Na je ja noteer ik de datum van vandaag.",
  }))
    if (key === "date" ? !realDate(p.date) : !hasText(p[key]))
      gaps.push({ field: key, question });
  if (realDate(p.date) && p.date > today())
    throw Error("De intakedatum ligt in de toekomst. Gebruik de datum van het akkoord.");
  if (!p.tasks?.length)
    gaps.push({
      field: "tasks",
      question: "Welke terugkerende werkzaamheden moeten worden ingericht?",
    });
  const tasks = selected({ ...p, tasks: p.tasks ?? [] });
  const registry = new Map();
  if (!Array.isArray(p.sources ?? []))
    throw Error("Bronnen moeten een lijst zijn");
  for (const s of p.sources || []) {
    if (code(s?.id) && hidden(s.id + ".md"))
      throw Error("Kies een andere code voor bron " + s.id + ". Dit woord wordt overgeslagen.");
    if (
      !s ||
      !code(s.id) ||
      registry.has(s.id) ||
      !["title", "location", "owner"].every((k) => hasText(s[k])) ||
      !realDate(s.date) ||
      !realDate(s.review) ||
      s.review < s.date ||
      !["concept", "bevestigd", "betwist"].includes(s.status)
    )
      throw Error(
        "Ongeldige of dubbele bron. Controleer id, title, location, owner, date, review en status.",
      );
    registry.set(s.id, s);
  }
  const scope = tasks.map((t) => {
    const w = processFor(p, t);
    for (const [field, question] of Object.entries({
      owner: "Wie beoordeelt het resultaat?",
      input: "Welke invoer is nodig en waar komt die vandaan?",
      output: "Wat lever je op en aan wie?",
      accept: "Hoe herken je een correct resultaat en wanneer moet je stoppen?",
    }))
      if (
        !hasText(w[field]) ||
        /^(onbekend|nvt|tbd|onbepaald)$/i.test(w[field].trim())
      )
        gaps.push({ task: t.name, field, question });
    if (
      w.aliases !== undefined &&
      (!Array.isArray(w.aliases) ||
        w.aliases.length > 12 ||
        w.aliases.some((a) => !hasText(a) || a.length > 70 || /[\r\n]/.test(a)))
    )
      throw Error("Gebruik maximaal twaalf korte herkenningswoorden per taak.");
    if (!Array.isArray(w.sources) || w.sources.some((id) => !registry.has(id)))
      throw Error("Onbekende bron bij " + t.name);
    if (w.next && (!p.tasks.includes(w.next) || w.next === t.name))
      throw Error("Onbekende of circulaire directe overdracht bij " + t.name);
    checkMeasure(w.measure, t.name);
    checkConfirmed(w.confirmed, t.name);
    return {
      team: t.team,
      task: t.name,
      owner: w.owner,
      input: w.input,
      output: w.output,
      rule: w.rule,
      accept: w.accept,
      next: w.next,
      sources: w.sources,
      custom: !catalog.includes(t),
    };
  });
  for (const item of scope) {
    const visited = new Set();
    let step = item;
    while (step?.next) {
      if (visited.has(step.task))
        throw Error("Controleer de circulaire overdracht bij " + step.task);
      visited.add(step.task);
      step = scope.find((t) => t.task === step.next);
    }
  }
  const used = new Set(scope.flatMap((t) => t.sources));
  const sources = [...registry.values()]
    .filter((s) => used.has(s.id))
    .map(({ id, title, location, owner, date, review, status }) => ({
      id,
      title,
      location,
      owner,
      date,
      review,
      status,
    }));
  const now = today();
  const warnings = sources
    .filter(
      (s) => s.status !== "bevestigd" || s.review <= now || s.date > now,
    )
    .map((s) => s.id + " eerst laten bevestigen of herzien");
  warnings.push(...orphans(p).map((o) => o.text));
  for (const t of tasks)
    if (!catalog.includes(t))
      for (const n of named(JSON.stringify(t), names(p)))
        warnings.push("De vakkennis van " + t.name + " noemt " + n + ". Zet wat alleen voor dit bedrijf geldt in notes");
  if (!Array.isArray(p.claims ?? []))
    throw Error("Inzichten moeten een lijst zijn");
  for (const t of tasks) {
    if (catalog.includes(t) && t.status === "ingetrokken")
      throw Error("Ingetrokken skill: " + t.name);
  }
  const claims = [],
    ids = new Set();
  for (const c of p.claims || []) {
    if (
      !c ||
      !code(c.id) ||
      hidden(c.id + ".md") ||
      ids.has(c.id) ||
      !isList(claimTasks(c)) ||
      !["statement", "locator", "owner"].every((k) => hasText(c[k])) ||
      !["concept", "bevestigd", "betwist"].includes(c.status) ||
      !Array.isArray(c.sources) ||
      !c.sources.length ||
      c.sources.some((id) => !registry.has(id))
    )
      throw Error(
        "Controleer per inzicht de unieke code, bewering, vindplaats, eigenaar, status en bronnen.",
      );
    ids.add(c.id);
    const linkedTasks = scope.filter((t) => claimTasks(c).includes(t.task));
    if (!linkedTasks.length) continue;
    if (linkedTasks.some((t) => c.sources.some((id) => !t.sources.includes(id))))
      throw Error("Bron niet toegewezen aan de taak voor " + c.id);
    const linked = c.sources.map((id) => registry.get(id));
    const review = linked.map((s) => s.review).sort()[0];
    const status =
      c.status === "betwist" || linked.some((s) => s.status === "betwist")
        ? "betwist"
        : c.status === "bevestigd" &&
            linked.every((s) => s.status === "bevestigd" && s.date <= now) &&
            review > now
          ? "bevestigd"
          : "concept";
    if (status !== "bevestigd")
      warnings.push(c.id + " is " + status + " en mag geen conclusie dragen");
    claims.push({
      id: c.id,
      tasks: linkedTasks.map((t) => t.task),
      statement: c.statement,
      locator: c.locator,
      owner: c.owner,
      status,
      sources: c.sources,
      review,
    });
  }
  return {
    ready: !gaps.length,
    gaps,
    scope,
    sources,
    claims,
    lessons: checkNotes(p, tasks),
    depth: tasks
      .filter((t) => !catalog.includes(t))
      .flatMap((t) =>
        missingDepth(t).map((field) => ({
          task: t.name,
          field,
          question: depth[field],
        })),
      ),
    architecture: plan.missing(p),
    unasked: plan.unasked(p),
    warnings,
  };
}
// Wat nergens bij hoort zou zonder melding verdwijnen.
function orphans(p) {
  const tasks = p.tasks || [],
    known = (t) => tasks.includes(t),
    used = new Set(tasks.flatMap((t) => p.work?.[t]?.sources || [])),
    row = (list, value, text) => ({ list, value, text });
  return [
    ...(p.sources || [])
      .filter((s) => !used.has(s.id))
      .map((s) => row("sources", s.id, "Bron " + s.id + " is nog aan geen taak gekoppeld")),
    ...(p.claims || [])
      .filter((c) => !claimTasks(c).some(known))
      .map((c) => row("claims", c.id, "Inzicht " + c.id + " hoort bij geen gekozen taak")),
    ...(p.lessons || [])
      .filter((l) => !known(l.task))
      .map((l) => row("lessons", l.task, "Een les noemt de onbekende taak " + l.task)),
    ...(p.examples || [])
      .filter((e) => !known(e.task))
      .map((e) => row("examples", e.task, "Een voorbeeld noemt de onbekende taak " + e.task)),
    ...["notes", "work"].flatMap((list) =>
      Object.keys(p[list] || {})
        .filter((t) => !known(t))
        .map((t) => row(list, t, "Afspraken voor de onbekende taak " + t)),
    ),
  ];
}
const claimTasks = (c) => c.tasks ?? [c.task];
const missingDepth = (t) =>
  Object.keys(depth).filter((k) =>
    ["judgement", "traps", "cases", "defaults", "current", "checks"].includes(k)
      ? !t[k]?.length
      : !hasText(t[k]) || (k === "strong" && !hasText(t.weak)) || (k === "researched" && !hasText(t.review)),
  );
module.exports = {
  FIRST,
  names,
  named,
  today,
  hidden,
  literal,
  fromLiteral,
  normalize,
  orphans,
  catalog,
  selected,
  slug,
  processFor,
  inspectProfile,
  claimTasks,
  missingDepth,
  isCases,
  isList,
  kinds,
  realDate,
};
