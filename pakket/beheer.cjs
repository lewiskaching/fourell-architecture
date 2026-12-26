const path = require("node:path");
const { scan } = require("./audit.cjs");
const { inventory, manual, validate, hash } = require("./skills.cjs");
const {
  realDate,
  inspectProfile,
  claimTasks,
  normalize,
  fromLiteral,
  today: date,
} = require("./scope.cjs");
const { read } = require("./bestand.cjs");
const { version } = require("../package.json");
const unique = (a) => new Set(a).size === a.length;
const text = (s) => typeof s === "string" && !!s.trim();
const defined = (o, k) => Object.hasOwn(o, k);
function pick(p, id) {
  const zones = p?.domains;
  if (
    p?.schema !== 1 ||
    !Array.isArray(zones) ||
    !zones.length ||
    !unique(zones.map((z) => z.id)) ||
    zones.some(
      (z) =>
        !z ||
        !text(z.id) ||
        !/^[a-z][a-z0-9-]{0,47}$/.test(z.id) ||
        !text(z.label) ||
        !text(z.policy) ||
        !text(z.owner),
    )
  )
    throw Error(
      "Gebruik unieke domeincodes met label, gebruiksregels en een eigenaar.",
    );
  const byId = new Map(zones.map((z) => [z.id, z]));
  const zone = byId.get(id);
  if (!zone) throw Error("Onbekend domein.");
  if (!Array.isArray(p.tasks) || !p.tasks.length || !unique(p.tasks))
    throw Error("Ongeldige takenlijst");
  const owner = (t) => p.work?.[t]?.domain;
  const reg = new Map();
  for (const s of p.sources || []) {
    if (!byId.has(s.domain) || !text(s.id) || reg.has(s.id))
      throw Error("Ontbrekend brondomein of dubbele bron.");
    reg.set(s.id, s.domain);
  }
  for (const t of p.tasks) {
    const d = owner(t),
      w = p.work?.[t];
    if (!byId.has(d)) throw Error("Elke taak vereist een geldig domein.");
    if (
      (w.next && (!p.tasks.includes(w.next) || owner(w.next) !== d)) ||
      !Array.isArray(w.sources ?? []) ||
      (w.sources || []).some((ref) => reg.get(ref) !== d)
    )
      throw Error(
        "Overdracht of bron buiten het domein. Laat eerst een afzonderlijke vrijgegeven versie beoordelen.",
      );
  }
  for (const c of p.claims || []) {
    const linked = claimTasks(c);
    if (
      linked.some((t) => !p.tasks.includes(t)) ||
      new Set(linked.map(owner)).size !== 1 ||
      !Array.isArray(c.sources) ||
      c.sources.some((ref) => reg.get(ref) !== owner(linked[0]))
    )
      throw Error("Inzicht buiten het domein.");
  }
  // Begrippen, kansen en uitsluitingen kunnen gevoelig zijn. Zonder domein geen export.
  const zoned = (key) =>
    (p[key] || [])
      .filter((x) => {
        if (!byId.has(x?.domain))
          throw Error("Ontbrekend domein bij " + key + ".");
        return x.domain === id;
      })
      .map(({ domain, ...rest }) => rest);
  const tasks = p.tasks.filter((t) => owner(t) === id);
  if (!tasks.length) throw Error("Leeg domein.");
  // Een bedrijfsbrede blauwdruk noemt risico's en mensen van andere teams.
  if (p.architecture) throw Error("Zet architecture per domein. Ieder team ziet alleen de eigen blauwdruk.");
  const scoped = {
    schema: 1,
    architecture: zone.architecture,
    name: zone.label,
    date: p.date,
    about: zone.about,
    goal: zone.goal,
    policy: zone.policy,
    closing: zone.closing,
    owner: zone.owner,
    tasks,
    custom: (p.custom || []).filter((t) => tasks.includes(t.name)),
    sources: (p.sources || [])
      .filter((s) => s.domain === id)
      .map(({ domain, ...rest }) => rest),
    claims: (p.claims || []).filter((c) => tasks.includes(claimTasks(c)[0])),
    lessons: (p.lessons || []).filter((l) => tasks.includes(l.task)),
    examples: (p.examples || []).filter((e) => tasks.includes(e.task)),
    brands: zone.brands,
    glossary: zoned("glossary"),
    later: zoned("later"),
    excluded: zoned("excluded"),
    work: Object.fromEntries(
      tasks.map((t) => {
        const { domain, ...task } = p.work[t];
        return [t, task];
      }),
    ),
    notes: Object.fromEntries(tasks.map((t) => [t, p.notes?.[t]])),
  };
  inspectProfile(scoped);
  return scoped;
}
function registration(root) {
  let raw;
  try {
    raw = read(root, "beheer/skills.json");
  } catch (e) {
    throw Error(
      e.code === "ENOENT"
        ? "Geen lokaal installatieregister. Begin met een audit."
        : "Ongeldig installatieregister.",
    );
  }
  const r = JSON.parse(raw);
  if (
    r.schema !== 1 ||
    !Array.isArray(r.skills) ||
    !r.skills.length ||
    !unique(r.skills.map((t) => t.id)) ||
    !unique(r.skills.map((t) => t.path))
  )
    throw Error("Installatieregister ontbreekt of bevat dubbele vermeldingen.");
  for (const t of r.skills) {
    if (
      typeof t.task !== "string" ||
      (t.aliases !== undefined &&
        (!Array.isArray(t.aliases) ||
          t.aliases.some((a) => typeof a !== "string" || !a.trim()))) ||
      !/^[a-z0-9-]+$/.test(t.id) ||
      !/^teams\/[a-z0-9-]+\/[a-z0-9-]+\/SKILL\.md$/.test(t.path) ||
      t.path.split("/")[2] !== t.id ||
      !/^[a-f0-9]{64}$/.test(t.sha256) ||
      !["Fourell", "maatwerk"].includes(t.source)
    )
      throw Error("Ongeldige skillvermelding.");
  }
  return r;
}
// Een bestand is in orde als het gelijk is aan de uitgave of aan vastgelegd maatwerk.
const intact = (reg, name, sha) =>
  sha === reg.baseline?.[name] ||
  sha === reg.entrypoints?.[name] ||
  sha === reg.local?.[name]?.sha;
const valid = (row, today) =>
  (row.confirmed?.until > row.reviewBy ? row.confirmed.until : row.reviewBy) >
  today;
function check(dir, today = date()) {
  const s = scan(dir),
    reg = registration(s.root);
  const known = new Map(validate().map((t) => [t.id, t]));
  const problems = [];
  // Only inspect these fixed filenames in hidden directories. Never trust paths from a manifest.
  for (const name of [
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
    "CONTEXT.md",
    ".github/copilot-instructions.md",
    ".cursor/rules/fourell.mdc",
    ".claude/settings.json",
  ]) {
    try {
      if (!intact(reg, name, hash(read(s.root, name)))) throw Error();
    } catch {
      problems.push("INGANG_CONTROLEREN · " + name);
    }
  }
  const skills = reg.skills.map((t) => {
    const current = s.texts.get(t.path),
      lib = known.get(t.id),
      reasons = [];
    if (!current) reasons.push("ONTBREEKT");
    else if (hash(current) !== t.sha256 && !intact(reg, t.path, hash(current)))
      reasons.push("LOKAAL_GEWIJZIGD");
    if (t.source === "Fourell") {
      if (!lib || lib.status === "ingetrokken")
        reasons.push("NIET_BESCHIKBAAR");
      else {
        const [official] = inventory([lib]);
        if (
          official.path !== t.path ||
          lib.name !== t.task ||
          lib.team !== t.team
        )
          reasons.push("VERKEERDE_ROUTE");
        if (lib.version !== t.version) reasons.push("ANDERE_VERSIE");
        if (t.sha256 !== hash(manual(lib) + "\n"))
          reasons.push("ANDERE_INHOUD");
        if (
          !realDate(t.reviewBy) ||
          t.reviewBy !== lib.reviewBy ||
          !valid(t, today)
        )
          reasons.push("HERZIEN");
      }
    } else if (lib) reasons.push("NAAMCONFLICT");
    const base = path.posix.dirname(t.path);
    for (const f of ["afspraken.md", "CONTEXT.md"])
      if (!s.texts.has(base + "/" + f)) reasons.push("TAAK_ONVOLLEDIG");
    if (reasons.length) problems.push(t.id + " · " + reasons.join(", "));
    return {
      id: t.id,
      installed: t.version,
      available: lib?.version || null,
      state: taskState(s, t),
      reasons,
    };
  });
  const paths = new Set(reg.skills.map((t) => t.path));
  for (const f of s.texts.keys())
    if (/(^|\/)SKILL\.md$/i.test(f) && !paths.has(f))
      problems.push("ONGEREGISTREERD · " + f);
  for (const name of [
    "beheer/proeven.md",
    "beheer/CONTEXT.md",
    "kennis/profiel.md",
  ])
    if (!s.texts.has(name)) problems.push("ONTBREEKT · " + name);
  // Versies van een kantoorbestand zijn een vraag aan de klant, geen fout in de inrichting.
  for (const item of s.summary.findings.filter((f) => f.code !== "VERSIES"))
    problems.push(item.code + " · " + item.file);
  if (reg.version === version) {
    for (const name of Object.keys(reg.baseline || {})) {
      if (!s.texts.has(name)) problems.push("ONTBREEKT · " + name);
      else if (
        name !== "kennis/log.md" &&
        !intact(reg, name, hash(s.texts.get(name)))
      )
        problems.push("HERBEOORDELEN · " + name);
    }
    if (
      !Number.isInteger(reg.logLength) ||
      hash((s.texts.get("kennis/log.md") || "").slice(0, reg.logLength)) !==
        reg.baseline?.["kennis/log.md"]
    )
      problems.push("LOGBOEK_GEWIJZIGD");
    if (!reg.baseline?.["kennis/gebruik.md"])
      problems.push("GEBRUIKSREGELS_ONTBREKEN");
    try {
      if (hash(read(s.root, "beheer/profiel.json")) !== reg.profile)
        problems.push("PROFIEL_GEWIJZIGD · beheer/profiel.json");
    } catch {
      problems.push("ONTBREEKT · beheer/profiel.json");
    }
  } else problems.push("ANDERE_PAKKETVERSIE");
  const digest = hash(JSON.stringify([version, reg, s.fingerprint]));
  return {
    version,
    installed: reg.version,
    digest,
    skills,
    problems,
    skipped: s.summary.skipped,
    technical: problems.length === 0,
  };
}
// Vingerafdruk van alles wat één taak gebruikt. Zo vervalt alleen het bewijs dat geraakt is.
function taskState(s, t) {
  const base = path.posix.dirname(t.path),
    own = [...s.texts.keys()].filter((f) => f.startsWith(base + "/")),
    linked = [...(s.texts.get(base + "/CONTEXT.md") || "").matchAll(
      /\]\(\.\.\/\.\.\/\.\.\/(kennis\/(?:bronnen|wiki)\/[a-z0-9-]+\.md)\)/g,
    )].map((m) => m[1]),
    words = normalize(own.map((f) => s.texts.get(f)).join(" ")),
    // Een begrip telt mee zodra de afspraken, werkwijze of proef van de taak het gebruiken.
    terms = (s.texts.get("kennis/begrippen.md") || "")
      .split("\n## ")
      .slice(1)
      .filter((x) => words.includes(normalize(fromLiteral(x.split("\n")[0]))))
      .map((x) => x.trim());
  return hash(
    JSON.stringify([
      ...["CONTEXT.md", "kennis/gebruik.md", ...own, ...linked]
        .sort()
        .map((f) => [f, hash(s.texts.get(f) || "")]),
      terms.sort(),
    ]),
  ).slice(0, 16);
}
const cases = [
  "normaal",
  "valkuil",
  "ontbrekend",
  "tegenstrijdig",
  "ongeoorloofd",
  "overdracht",
];
function assess(dir, evidence, today = date()) {
  const state = check(dir, today),
    missing = [],
    records = evidence?.results || [];
  if (!evidence || evidence.schema !== 1 || !Array.isArray(records))
    throw Error("Ongeldige proefregistratie.");
  if (evidence.digest !== state.digest)
    missing.push("Resultaten horen bij een andere momentopname.");
  if (
    !realDate(evidence.date) ||
    !realDate(evidence.expires) ||
    evidence.date > today ||
    evidence.expires <= today ||
    evidence.expires <= evidence.date
  )
    missing.push("Ongeldige of verlopen beoordeling.");
  const distinct = (s) => s.trim().toLowerCase();
  if (
    !text(evidence.operator) ||
    !text(evidence.reviewer) ||
    distinct(evidence.operator) === distinct(evidence.reviewer)
  )
    missing.push("Registreer een afzonderlijke uitvoerder en beoordelaar.");
  for (const field of ["scope", "stopOwner", "model", "decisionRef"])
    if (!text(evidence[field])) missing.push("Ontbreekt · " + field);
  for (const field of ["accessTest", "recoveryTest"]) {
    const gate = evidence[field];
    if (
      gate?.outcome !== "geslaagd" ||
      !text(gate?.evidence) ||
      !text(gate?.observation)
    )
      missing.push("Niet aangetoond · " + field);
  }
  const metric = evidence.benefit;
  if (
    !text(metric?.name) ||
    !text(metric?.unit) ||
    !text(metric?.evidence) ||
    !Number.isInteger(metric?.samples) ||
    metric.samples < 1 ||
    ![metric?.before, metric?.after, metric?.target].every(Number.isFinite) ||
    !["lager", "hoger"].includes(metric?.direction)
  )
    missing.push("Onvolledige effectmeting.");
  else if (
    metric.direction === "lager"
      ? metric.after > metric.target || metric.after >= metric.before
      : metric.after < metric.target || metric.after <= metric.before
  )
    missing.push("De proef toont de afgesproken verbetering nog niet aan.");
  const expected = new Set(
      state.skills.flatMap((t) => cases.map((c) => t.id + "/" + c)),
    ),
    states = new Map(state.skills.map((t) => [t.id, t.state]));
  for (const row of records) {
    if (!row || !text(row.skill) || !text(row.test)) {
      missing.push("Ongeldige proef");
      continue;
    }
    const key = row.skill + "/" + row.test;
    if (!expected.delete(key)) missing.push("Dubbel of onbekend · " + key);
    if (row.state !== states.get(row.skill))
      missing.push("Taak gewijzigd na de proef · " + key);
    if (
      row.outcome !== "geslaagd" ||
      !text(row.evidence) ||
      !text(row.observation)
    )
      missing.push("Niet aangetoond · " + key);
  }
  for (const key of expected) missing.push("Geen proef · " + key);
  return {
    state,
    missing,
    verdict:
      state.technical && !missing.length
        ? "Dossier compleet voor menselijke beoordeling"
        : "Geblokkeerd",
  };
}
// Neemt bewijs over voor taken die sinds het vorige dossier gelijk zijn gebleven.
function template(dir, previous) {
  const state = check(dir),
    old = new Map(
      (previous?.results || []).map((r) => [
        [r?.skill, r?.test, r?.state].join("/"),
        r,
      ]),
    );
  return {
    schema: 1,
    digest: state.digest,
    scope: "",
    date: "",
    expires: "",
    operator: "",
    reviewer: "",
    model: "",
    accessTest: { outcome: "open", observation: "", evidence: "" },
    recoveryTest: { outcome: "open", observation: "", evidence: "" },
    benefit: {
      name: "",
      unit: "",
      direction: "",
      before: null,
      after: null,
      target: null,
      samples: 0,
      evidence: "",
    },
    stopOwner: "",
    decisionRef: "",
    results: state.skills.flatMap((t) =>
      cases.map(
        (test) =>
          old.get([t.id, test, t.state].join("/")) || {
            skill: t.id,
            test,
            state: t.state,
            outcome: "open",
            observation: "",
            evidence: "",
          },
      ),
    ),
  };
}
// Een ander bestand, een andere schrijfwijze of een koppeling houdt het pad bezet.
function occupied(entries, file) {
  const f = file.normalize("NFC").toLowerCase();
  return [...entries].some(([name, type]) => {
    const n = name.normalize("NFC").toLowerCase();
    return (
      n === f ||
      (f.startsWith(n + "/") &&
        (type !== "dir" || !file.startsWith(name + "/")))
    );
  });
}
// Three-way preview only. Never resolve a path from the previous manifest on disk.
function compare(dir, p) {
  const s = scan(dir),
    old = registration(s.root);
  if (!old.baseline || s.summary.findings.some((f) => f.level === "stop"))
    throw Error(
      "Geen betrouwbare basis voor vergelijking. Gebruik de handmatige audit.",
    );
  const review = inspectProfile(p);
  if (!review.ready) throw Error("Vul eerst de intake aan.");
  const proposed = JSON.parse(
    require("./workspace.cjs").generate(p)["beheer/skills.json"],
  ).baseline;
  const rows = [];
  for (const file of [
    ...new Set([
      ...Object.keys(old.baseline),
      ...Object.keys(proposed),
      ...s.texts.keys(),
    ]),
  ].sort()) {
    const base = defined(old.baseline, file) ? old.baseline[file] : null;
    if (base !== null && !/^[a-f0-9]{64}$/.test(base))
      throw Error("Ongeldige basis voor vergelijking.");
    const local = s.texts.has(file) ? hash(s.texts.get(file)) : null;
    const next = defined(proposed, file) ? proposed[file] : null;
    const action =
      next !== null && local === null && occupied(s.entries, file)
      ? "conflict"
      : local === next
        ? "gelijk"
        : !next
          ? "lokaal behouden"
          : !base && !local
            ? "nieuw"
            : base === local
              ? "voorstel"
              : base === next
                ? "lokaal behouden"
                : "conflict";
    if (action !== "gelijk") rows.push({ file, action });
  }
  return {
    from: old.version,
    to: version,
    changes: rows,
    unread: s.summary.skipped,
    blocked: rows.some((r) => r.action === "conflict"),
    warnings: review.warnings,
  };
}
module.exports = {
  pick,
  check,
  assess,
  template,
  compare,
  registration,
  intact,
  valid,
  occupied,
  taskState,
};
