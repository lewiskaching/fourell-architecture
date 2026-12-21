const fs = require("node:fs");
const path = require("node:path");
const { scan } = require("./audit.cjs");
const { inventory, manual, validate, hash } = require("./skills.cjs");
const { realDate, inspectProfile } = require("./scope.cjs");
const { version } = require("../package.json");
const date = () => new Date().toISOString().slice(0, 10);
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
    if (
      !p.tasks.includes(c.task) ||
      !Array.isArray(c.sources) ||
      c.sources.some((ref) => reg.get(ref) !== owner(c.task))
    )
      throw Error("Inzicht buiten het domein.");
  }
  const tasks = p.tasks.filter((t) => owner(t) === id);
  if (!tasks.length) throw Error("Leeg domein.");
  const scoped = {
    schema: 1,
    name: zone.label,
    date: p.date,
    about: zone.about,
    goal: zone.goal,
    policy: zone.policy,
    owner: zone.owner,
    tasks,
    custom: (p.custom || []).filter((t) => tasks.includes(t.name)),
    sources: (p.sources || [])
      .filter((s) => s.domain === id)
      .map(({ domain, ...rest }) => rest),
    claims: (p.claims || []).filter((c) => tasks.includes(c.task)),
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
  const name = "beheer/skills.json";
  if (
    !fs.existsSync(path.join(root, "beheer")) ||
    !fs.lstatSync(path.join(root, "beheer")).isDirectory() ||
    !fs.existsSync(path.join(root, name))
  )
    throw Error("Geen lokaal installatieregister. Begin met een audit.");
  const file = path.join(root, name),
    st = fs.lstatSync(file);
  if (!st.isFile() || st.nlink !== 1 || st.size > 524288)
    throw Error("Ongeldig installatieregister.");
  const r = JSON.parse(fs.readFileSync(file, "utf8"));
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
  ]) {
    try {
      let raw = s.texts.get(name);
      if (name.startsWith(".")) {
        const parts = name.split("/");
        let current = s.root;
        for (const part of parts.slice(0, -1)) {
          current = path.join(current, part);
          if (!fs.lstatSync(current).isDirectory()) throw Error();
        }
        const file = path.join(s.root, name),
          st = fs.lstatSync(file);
        if (!st.isFile() || st.nlink !== 1 || st.size > 524288) throw Error();
        raw = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
      }
      if (!raw || hash(raw) !== reg.entrypoints?.[name]) throw Error();
    } catch {
      problems.push("INGANG_CONTROLEREN · " + name);
    }
  }
  const skills = reg.skills.map((t) => {
    const current = s.texts.get(t.path),
      lib = known.get(t.id),
      reasons = [];
    if (!current) reasons.push("ONTBREEKT");
    else if (hash(current) !== t.sha256) reasons.push("LOKAAL_GEWIJZIGD");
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
          lib.reviewBy <= today ||
          !realDate(t.reviewBy) ||
          t.reviewBy <= today ||
          t.reviewBy !== lib.reviewBy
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
  for (const item of s.summary.findings)
    problems.push(item.code + " · " + item.file);
  if (reg.version === version) {
    for (const name of Object.keys(reg.baseline || {})) {
      if (!s.texts.has(name)) problems.push("ONTBREEKT · " + name);
      else if (
        name !== "kennis/log.md" &&
        hash(s.texts.get(name)) !== reg.baseline[name]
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
const cases = [
  "normaal",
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
  );
  for (const row of records) {
    if (!row || !text(row.skill) || !text(row.test)) {
      missing.push("Ongeldige proef");
      continue;
    }
    const key = row.skill + "/" + row.test;
    if (!expected.delete(key)) missing.push("Dubbel of onbekend · " + key);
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
function template(dir) {
  const state = check(dir);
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
      cases.map((test) => ({
        skill: t.id,
        test,
        outcome: "open",
        observation: "",
        evidence: "",
      })),
    ),
  };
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
    const occupied =
      next !== null &&
      local === null &&
      [...s.entries].some(([name, type]) => {
        const f = file.normalize("NFC").toLowerCase(),
          n = name.normalize("NFC").toLowerCase();
        return (
          n === f ||
          (f.startsWith(n + "/") &&
            (type !== "dir" || !file.startsWith(name + "/")))
        );
      });
    const action = occupied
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
module.exports = { pick, check, assess, template, compare, registration };
