const catalog = require("./catalogus.json");
const hasText = (value) => typeof value === "string" && !!value.trim();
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
    checkedName(item.name);
    checkedName(item.team);
    const id = slug(item.name),
      team = slug(item.team);
    if (
      lookup.has(item.name) ||
      paths.has(id) ||
      (teams.has(team) && teams.get(team) !== item.team)
    )
      throw Error("Dubbele naam of botsende map voor " + item.name);
    paths.add(id);
    teams.set(team, item.team);
    lookup.set(item.name, item);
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
function inspectProfile(p) {
  if (!p || typeof p !== "object" || Array.isArray(p))
    throw Error("Ongeldig profiel");
  if (p.schema !== undefined && p.schema !== 1)
    throw Error("Onbekende profielversie. Controleer de migratie.");
  if (p.access !== undefined && p.access !== "samen")
    throw Error("Bevestig gelijke leesrechten of gebruik aparte domeinen.");
  const gaps = [];
  for (const [key, question] of Object.entries({
    name: "Hoe heet de organisatie?",
    about: "Wie helpen jullie en wat leveren jullie?",
    goal: "Welke uitkomst heeft als eerste prioriteit?",
    policy:
      "Welke bronnen, modellen en handelingen zijn toegestaan? Wat blijft lokaal?",
    date: "Wat is de bevestigingsdatum van de intake?",
  }))
    if (key === "date" ? !realDate(p.date) : !hasText(p[key]))
      gaps.push({ field: key, question });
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
    if (
      !s ||
      !hasText(s.id) ||
      /^(con|prn|aux|nul|com\d|lpt\d)$/.test(s.id) ||
      !/^[a-z][a-z0-9-]{0,47}$/.test(s.id) ||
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
      rule: t.question,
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
  const today = new Date().toISOString().slice(0, 10);
  const warnings = sources
    .filter(
      (s) => s.status !== "bevestigd" || s.review <= today || s.date > today,
    )
    .map((s) => s.id + " eerst laten bevestigen of herzien");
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
      !hasText(c.id) ||
      /^(con|prn|aux|nul|com\d|lpt\d)$/.test(c.id) ||
      !/^[a-z][a-z0-9-]{0,47}$/.test(c.id) ||
      ids.has(c.id) ||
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
    const task = scope.find((t) => t.task === c.task);
    if (!task) continue;
    if (c.sources.some((id) => !task.sources.includes(id)))
      throw Error("Bron niet toegewezen aan de taak voor " + c.id);
    const linked = c.sources.map((id) => registry.get(id));
    const review = linked.map((s) => s.review).sort()[0];
    const status =
      c.status === "betwist" || linked.some((s) => s.status === "betwist")
        ? "betwist"
        : c.status === "bevestigd" &&
            linked.every((s) => s.status === "bevestigd" && s.date <= today) &&
            review > today
          ? "bevestigd"
          : "concept";
    if (status !== "bevestigd")
      warnings.push(c.id + " is " + status + " en mag geen conclusie dragen");
    claims.push({
      id: c.id,
      task: c.task,
      statement: c.statement,
      locator: c.locator,
      owner: c.owner,
      status,
      sources: c.sources,
      review,
    });
  }
  return { ready: !gaps.length, gaps, scope, sources, claims, warnings };
}
module.exports = {
  catalog,
  selected,
  slug,
  processFor,
  inspectProfile,
  realDate,
};
