const fs = require("node:fs");
const path = require("node:path");
const { target, scan, hash } = require("./audit.cjs");
const {
  registration,
  intact,
  occupied,
  check,
  pick,
  taskState,
} = require("./beheer.cjs");
const { read, peek, put } = require("./bestand.cjs");
const {
  realDate,
  inspectProfile,
  orphans,
  today: now,
} = require("./scope.cjs");
const { generate } = require("./workspace.cjs");
const { version } = require("../package.json");

const LOG = "kennis/log.md",
  REG = "beheer/skills.json",
  PROFILE = "beheer/profiel.json",
  VERSIONS = "beheer/versies";
const keyed = {
  sources: "id",
  claims: "id",
  lessons: "id",
  examples: "what",
  custom: "name",
  glossary: "term",
  later: "task",
  excluded: "task",
};
const plain = (x) => !!x && typeof x === "object" && !Array.isArray(x);

// Objecten vullen aan, null verwijdert. Volgt JSON Merge Patch (RFC 7396).
function merge(base, patch) {
  const out = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (["__proto__", "constructor", "prototype"].includes(k))
      throw Error("Ongeldig veld in de wijziging.");
    if (v === undefined) continue; // niet genoemd is niet gewijzigd
    if (v === null) delete out[k];
    else out[k] = plain(v) ? merge(plain(out[k]) ? out[k] : {}, v) : v;
  }
  return out;
}
// Lijsten met een code worden per regel bijgewerkt. Weglaten verwijdert dus nooit iets.
function upsert(old, next, key) {
  if (!Array.isArray(next)) throw Error("Verwacht een lijst in de wijziging.");
  const rows = new Map(old.map((r) => [r[key], r]));
  for (const row of next) {
    if (!plain(row)) throw Error("Ongeldige regel in de wijziging.");
    const { remove, ...rest } = row;
    if (remove && !rows.delete(rest[key]))
      throw Error("Niet gevonden om te verwijderen: " + rest[key]);
    if (!remove) rows.set(rest[key], merge(rows.get(rest[key]) || {}, rest));
  }
  return [...rows.values()];
}
// Noemt alles wat uit het profiel verdwijnt. Een gewone lijst in een wijziging vervangt de oude.
function removed(a, b, k = "", at = []) {
  const name = (x) => [...at, plain(x) ? JSON.stringify(x) : x].join(" · ");
  if (Array.isArray(a)) {
    const id = { ...keyed, results: "date", cases: "input" }[k];
    return a.flatMap((x) => {
      const y = (Array.isArray(b) ? b : []).find((r) =>
        id ? r?.[id] === x[id] : JSON.stringify(r) === JSON.stringify(x),
      );
      if (y === undefined) return [name(id ? x[id] : x)];
      return id ? removed(x, y, "", [...at, x[id]]) : [];
    });
  }
  return !plain(a)
    ? []
    : Object.entries(a).flatMap(([key, v]) =>
        b?.[key] !== undefined
          ? removed(v, b[key], key, [...at, key])
          : v?.length === 0
            ? []
            : [name(key)],
      );
}
function combine(before, patch, info) {
  const { tasks = [], ...rest } = patch,
    lists = Object.keys(keyed).filter((k) => rest[k]);
  let nr = Math.max(
    0,
    ...(before.lessons || []).map((l) => +l.id?.match(/^les-(\d+)$/)?.[1] || 0),
  );
  if (rest.lessons)
    rest.lessons = rest.lessons.map((l) => ({
      ...l,
      id: l.id ?? "les-" + ++nr,
      ...(l.remove ? {} : { date: l.date ?? info.date, owner: l.owner ?? info.owner }),
    }));
  const retire = info.retire || [];
  for (const t of retire)
    if (!before.tasks.includes(t)) throw Error("Onbekende taak om te stoppen: " + t);
  const out = merge(
    before,
    Object.fromEntries(Object.entries(rest).filter(([k]) => !lists.includes(k))),
  );
  for (const k of lists) out[k] = upsert(before[k] || [], rest[k], keyed[k]);
  out.tasks = [...new Set([...before.tasks, ...tasks])].filter(
    (t) => !retire.includes(t),
  );
  // Eerdere metingen zijn bewijs. Een nieuwe meting komt erbij.
  for (const [t, w] of Object.entries(rest.work || {})) {
    const old = before.work?.[t]?.measure,
      fresh = out.work[t]?.measure;
    if (w?.measure?.results && old?.name === fresh.name && old.unit === fresh.unit)
      fresh.results = upsert(old.results || [], w.measure.results, "date");
  }
  for (const k of ["later", "excluded"])
    if (Array.isArray(out[k])) out[k] = out[k].filter((x) => !out.tasks.includes(x?.task));
  for (const t of out.tasks)
    if (retire.includes(out.work?.[t]?.next)) delete out.work[t].next;
  return out;
}
// Leest de hele geïnstalleerde stand. Alles wat onzeker is stopt de wijziging.
function current(dir) {
  const root = target(dir),
    state = scan(root),
    reg = registration(root);
  const unreadable = state.summary.findings.filter((f) => f.level === "stop");
  if (!reg.baseline || unreadable.length)
    throw Error(
      "De werkmap is niet volledig te lezen of heeft geen register. Los dat eerst op" +
        (unreadable.length ? " in " + unreadable.map((f) => f.file).join(", ") : "") +
        ".",
    );
  const base = { ...reg.baseline, ...reg.entrypoints };
  if (Object.values(base).some((x) => !/^[a-f0-9]{64}$/.test(x)))
    throw Error("Ongeldig installatieregister.");
  const raw = new Map(Object.keys(base).map((name) => [name, peek(root, name)])),
    log = peek(root, LOG),
    text = peek(root, PROFILE);
  const loose = [];
  if (text !== null && reg.profile !== hash(text)) loose.push(PROFILE);
  if (
    !log?.trim() ||
    !Number.isInteger(reg.logLength) ||
    hash(log.slice(0, reg.logLength)) !== reg.baseline[LOG]
  )
    loose.push(LOG);
  return { root, state, reg, base, raw, log: log ?? "", text, loose };
}
// Profiel en logboek dragen de geschiedenis. Een handmatige aanpassing telt pas na een bewuste bevestiging.
function settled(name) {
  throw Error(
    name +
      " is met de hand aangepast. Zet de tekst terug, of laat de eigenaar haar bevestigen en noem het bestand in revision.keep.",
  );
}
function details(info, log) {
  const tidy = (x) =>
    typeof x === "string" && /^[^\p{C}\p{Zl}\p{Zp}<>[\]\\`|*#]{2,120}$/u.test(x) && x.trim();
  if (
    !realDate(info?.date) ||
    info.date > now() ||
    !tidy(info.owner) ||
    !tidy(info.reason)
  )
    throw Error(
      "Vul revision in met date tot en met vandaag, owner en een reason van 2 tot 120 tekens op één regel, zonder opmaaktekens of gevoelige inhoud.",
    );
  for (const k of ["keep", "take", "retire", "rechecked"])
    if (info[k] !== undefined && !Array.isArray(info[k]))
      throw Error("Verwacht een lijst voor revision." + k);
  const latest = log.match(/^\d{4}-\d\d-\d\d/gm)?.sort().at(-1);
  if (latest > info.date)
    throw Error("Kies een datum op of na de laatste registratie, " + latest + ".");
}
const entry = (log, info, names, gone) =>
  log.trimEnd() +
  "\n\n" +
  info.date +
  " · " +
  info.owner +
  " · " +
  info.reason +
  // Geen link. Een bestand uit de geschiedenis mag later verdwijnen.
  names.map((n) => "\n- `" + n + "`").join("") +
  gone.map((n) => "\n- `" + n + "` vervallen").join("");
const relog = (reg, body) => {
  reg.logLength = body.length;
  reg.baseline[LOG] = hash(body);
};

// Vergelijkt per taak alles wat haar antwoord bepaalt. Eén maatstaf voor wijzigen en herstellen.
function retested(was, { changes, write, gone }, skills) {
  const old = new Map(was.state.texts),
    fresh = new Map(was.state.texts);
  for (const c of changes) if (c.action === "lokaal behouden") old.delete(c.file);
  for (const [name, body] of write) fresh.set(name, body);
  for (const name of gone) fresh.delete(name);
  return skills
    .filter((t) => taskState({ texts: old }, t) !== taskState({ texts: fresh }, t))
    .map((t) => t.task);
}

function change(dir, patch, zone) {
  if (!plain(patch)) throw Error("Ongeldige wijziging.");
  const { revision: info, ...full } = patch,
    rest = zone ? pick(full, zone) : full,
    was = current(dir);
  details(info, was.log);
  const keep = new Set(info.keep);
  for (const name of was.loose) if (!keep.delete(name)) settled(name);
  if (!was.text && !rest.tasks)
    throw Error(
      "Deze werkmap bewaart nog geen profiel. Welk oorspronkelijke profiel is bij de installatie gebruikt? Geef dat volledig mee.",
    );
  const before = was.text && JSON.parse(was.text),
    p = before ? combine(before, rest, info) : combine(rest, {}, info),
    lost = before
      ? orphans(p).filter(({ list, value }) =>
          Array.isArray(rest[list])
            ? rest[list].some((r) => (["lessons", "examples"].includes(list) ? r.task : r.id) === value)
            : Object.hasOwn(rest[list] || {}, value),
        )
      : [];
  if (lost.length)
    throw Error(lost.map((o) => o.text).join(". ") + ". Controleer de exacte naam of koppeling.");
  const report = inspectProfile(p);
  if (!report.ready)
    return { route: "wijziging", blocked: true, id: null, selection: report };
  const files = generate(p),
    reg = JSON.parse(files[REG]),
    next = { ...reg.baseline, ...reg.entrypoints },
    take = new Set(info.take),
    local = {},
    changes = [],
    write = new Map(),
    gone = [];
  for (const name of [...new Set([...Object.keys(was.base), ...Object.keys(next)])].sort()) {
    if (name === LOG) continue;
    const raw = was.raw.has(name) ? was.raw.get(name) : peek(was.root, name),
      mine = raw === null ? null : hash(raw),
      old = was.base[name] ?? null,
      fresh = next[name] ?? null,
      kept = keep.has(name),
      taken = take.delete(name),
      row = (action) => changes.push({ file: name, action });
    if (mine === fresh) continue;
    if (fresh === null) {
      if (mine === old || taken) row("vervalt"), gone.push(name);
      else row(kept ? "wordt eigen bestand" : "conflict"), keep.delete(name);
    } else if (mine === null) {
      if (occupied(was.state.entries, name)) row("conflict");
      else row("nieuw"), write.set(name, files[name] + "\n");
    } else if (mine === old || taken) {
      row(mine === old ? "voorstel" : "vervangt lokaal maatwerk");
      write.set(name, files[name] + "\n");
    } else if (kept) {
      keep.delete(name);
      local[name] = { sha: mine, date: info.date, owner: info.owner, reason: info.reason };
      row("lokaal behouden");
    } else if (old === fresh) {
      // De uitgave verandert hier niet. Vastgelegd maatwerk loopt door, los maatwerk blijft zichtbaar.
      if (was.reg.local?.[name]?.sha === mine) local[name] = was.reg.local[name];
      else row("nog beoordelen");
    } else row("conflict");
  }
  const unknown = [...keep, ...take];
  if (unknown.length)
    throw Error("Geen lokale aanpassing gevonden in " + unknown.join(", "));

  // Een veranderde bron maakt eerdere bevestigingen ongeldig tot iemand haar opnieuw heeft gelezen.
  const card = (raw) => raw?.split("\n\n[Afgeleid inzicht")[0].trimEnd(),
    touched = report.sources
      .map((s) => s.id)
      .filter((id) => {
        const name = "kennis/bronnen/" + id + ".md";
        return (
          write.has(name) &&
          was.raw.get(name) &&
          card(was.raw.get(name)) !== card(write.get(name))
        );
      }),
    affected = report.claims.filter(
      (c) =>
        was.base["kennis/wiki/" + c.id + ".md"] &&
        c.sources.some((id) => touched.includes(id)),
    ),
    unread = affected.filter(
      (c) => c.status === "bevestigd" && !info.rechecked?.includes(c.id),
    );
  if (unread.length)
    throw Error(
      "Herlees eerst de gewijzigde bron voor " +
        unread.map((c) => c.id).join(", ") +
        ". Zet het inzicht op concept of noem het in revision.rechecked.",
    );

  if (Object.keys(local).length) reg.local = local;
  if (
    !write.size &&
    !gone.length &&
    !was.loose.length &&
    was.text === files[PROFILE] + "\n" &&
    JSON.stringify(was.reg.local || {}) === JSON.stringify(local)
  )
    throw Error("Geen wijziging gevonden.");
  const retest = retested(was, { changes, write, gone }, reg.skills);
  const log =
    entry(
      was.log.trim() ? was.log : files[LOG],
      info,
      [...write.keys(), ...Object.keys(local).filter((n) => changes.some((c) => c.file === n))].filter(
        (n) => n.endsWith(".md"),
      ),
      gone,
    ) + "\n";
  relog(reg, log);
  write.set(LOG, log);
  write.set(PROFILE, files[PROFILE] + "\n");
  write.set(REG, JSON.stringify(reg, null, 2) + "\n");
  const blocked = changes.some((c) => c.action === "conflict");
  return seal(was, {
    route: "wijziging",
    from: was.reg.version,
    to: version,
    blocked,
    changes,
    removed: before ? removed(before, JSON.parse(files[PROFILE])) : [],
    retest,
    affected: affected.map((c) => c.id),
    depth: report.depth,
    warnings: report.warnings,
    info,
    write,
    gone,
  });
}
// De code hoort bij precies deze stand, deze map en deze inhoud.
function seal(was, plan) {
  return {
    ...plan,
    root: was.root,
    was,
    id: plan.blocked
      ? null
      : hash(
          JSON.stringify([
            version,
            was.root,
            was.state.fingerprint,
            was.reg,
            was.text,
            [...was.raw],
            [...plan.write],
            plan.gone,
            plan.info,
          ]),
        ).slice(0, 20),
  };
}
const visible = ({ write, gone, was, info, ...rest }) => rest;

function snapshots(root) {
  const folder = path.join(root, VERSIONS);
  if (!fs.existsSync(folder)) return [];
  if (!fs.lstatSync(folder).isDirectory()) throw Error("Ongeldige map met versies.");
  return fs
    .readdirSync(folder)
    .filter((n) => /^\d{4}-\d\d-\d\d-\d{3}\.json$/.test(n))
    .sort()
    .map((n) => n.slice(0, -5));
}
// Eén schrijver tegelijk. Het slot is een gewoon bestand, zodat het ook op een gedeelde schijf werkt.
function commit(plan, id) {
  if (!id || plan.id !== id)
    throw Error(
      "Het voorstel is gewijzigd of niet goedgekeurd. Toon het actuele plan opnieuw.",
    );
  const lock = path.join(plan.root, "beheer", "wijziging.bezig");
  try {
    fs.closeSync(fs.openSync(lock, "wx"));
  } catch (e) {
    throw Error(
      e.code === "EEXIST"
        ? "Er loopt een andere wijziging. Loopt er zeker niets meer, verwijder dan beheer/wijziging.bezig en vraag een nieuw plan op."
        : "Geen schrijfrecht in de werkmap. " + e.message,
    );
  }
  let result;
  try {
    result = write(plan);
  } finally {
    fs.rmSync(lock, { force: true });
  }
  const after = check(plan.root);
  return { ...result, technical: after.technical, problems: after.problems };
}
// Eerst een momentopname, dan bestand voor bestand. Bij een fout keert alles terug.
function write(plan) {
  const { root, was, write, gone, info } = plan,
    before = new Map([...was.raw, [LOG, was.log], [PROFILE, was.text]]);
  if (
    JSON.stringify(registration(root)) !== JSON.stringify(was.reg) ||
    [...before].some(([name, raw]) => (peek(root, name) ?? "") !== (raw ?? ""))
  )
    throw Error("De werkmap is intussen gewijzigd. Toon het actuele plan opnieuw.");
  before.set(REG, read(root, REG));
  for (const name of write.keys())
    if (!before.has(name)) before.set(name, peek(root, name));
  const nr = 1 + Math.max(0, ...snapshots(root).map((n) => +n.slice(11))),
    kept = now() + "-" + String(nr).padStart(3, "0"),
    file = VERSIONS + "/" + kept + ".json",
    done = [];
  try {
    put(
      root,
      file,
      JSON.stringify(
        {
          schema: 1,
          version: was.reg.version,
          before: { date: info.date, owner: info.owner, reason: info.reason },
          files: Object.fromEntries([...before].filter(([, raw]) => raw !== null)),
        },
        null,
        1,
      ) + "\n",
    );
    for (const [name, body] of write) {
      done.push(name);
      put(root, name, body);
    }
    for (const name of gone) {
      done.push(name);
      fs.unlinkSync(path.join(root, name));
    }
  } catch (e) {
    const failed = [];
    for (const name of done.reverse())
      try {
        const old = before.get(name) ?? null;
        if (peek(root, name) === old) continue;
        if (old !== null) put(root, name, old);
        else fs.rmSync(path.join(root, name), { force: true });
      } catch {
        failed.push(name);
      }
    if (!failed.length) fs.rmSync(path.join(root, file), { force: true });
    try {
      fs.rmdirSync(path.join(root, VERSIONS));
    } catch {
      // Er staan nog andere versies.
    }
    throw Error(
      (failed.length
        ? "Terugzetten is niet volledig gelukt. Herstel " +
          failed.join(", ") +
          " uit " +
          file +
          ". "
        : "Niets gewijzigd, de vorige stand staat er nog. ") + e.message,
    );
  }
  // Alleen mappen die door deze wijziging leeg zijn geworden.
  for (const name of gone)
    for (let d = path.dirname(name); d !== "."; d = path.dirname(d))
      try {
        fs.rmdirSync(path.join(root, d));
      } catch {
        break;
      }
  return {
    route: plan.route,
    written: [...write.keys()],
    removed: gone,
    restorePoint: kept,
    retest: plan.retest,
  };
}

const stand = (root, id) =>
  JSON.parse(read(root, VERSIONS + "/" + id + ".json", 16 * 1024 * 1024));
function restore(dir, name) {
  const was = current(dir),
    versions = snapshots(was.root).map((id) => {
      const s = stand(was.root, id);
      return { id, version: s.version, before: s.before };
    });
  if (!name) return { route: "herstel", id: null, versions };
  if (!versions.some((v) => v.id === name)) throw Error("Onbekende versie.");
  if (was.loose.includes(LOG)) settled(LOG);
  const shot = stand(was.root, name),
    reg = JSON.parse(shot.files?.[REG] ?? "null");
  if (
    shot.schema !== 1 ||
    !reg?.baseline?.[LOG] ||
    Object.values(shot.files).some((x) => typeof x !== "string")
  )
    throw Error("Deze versie is beschadigd.");
  const info = {
      date: now(),
      owner: "Hersteld na akkoord",
      reason: "Terug naar de stand van voor " + shot.before.reason,
    },
    here = (n) => (was.raw.has(n) ? was.raw.get(n) : peek(was.root, n)),
    write = new Map(
      Object.entries(shot.files).filter(
        ([n, body]) => ![LOG, REG].includes(n) && here(n) !== body,
      ),
    ),
    gone = [...was.raw.keys(), PROFILE].filter(
      (n) => n !== LOG && here(n) !== null && !Object.hasOwn(shot.files, n),
    ),
    // De huidige tekst gaat altijd eerst mee in een nieuwe bewaarde stand.
    action = (n, usual) => {
      const raw = here(n);
      if (raw === null || n === PROFILE) return usual;
      if (!was.raw.has(n)) return "conflict";
      return intact(was.reg, n, hash(raw)) ? usual : "vervangt lokaal maatwerk";
    },
    changes = [
      ...[...write.keys()].map((file) => ({ file, action: action(file, "terugzetten") })),
      ...gone.map((file) => ({ file, action: action(file, "vervalt") })),
    ];
  if (!changes.length) throw Error("De werkmap heeft deze stand al.");
  const log =
    entry(
      was.log,
      info,
      [...write.keys()].filter((n) => n.endsWith(".md")),
      gone,
    ) + "\n";
  relog(reg, log);
  write.set(LOG, log);
  write.set(REG, JSON.stringify(reg, null, 2) + "\n");
  return seal(was, {
    route: "herstel",
    from: was.reg.version,
    to: shot.version,
    versions,
    blocked: changes.some((c) => c.action === "conflict"),
    changes,
    retest: retested(was, { changes, write, gone }, reg.skills),
    info,
    write,
    gone,
  });
}
module.exports = { change, restore, commit, visible, merge };
