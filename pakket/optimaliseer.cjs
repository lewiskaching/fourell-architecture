// Toetst een verbeterplan voor een bestaande map, voert precies de goedgekeurde stand uit en kan die ronde terugdraaien.
// Het programma bewaakt het plan. De agent levert alleen de inhoud.
const fs = require("node:fs");
const path = require("node:path");
const { isDeepStrictEqual } = require("node:util");
const { scan, hash, WORK, OWN } = require("./audit.cjs");
const { hidden, today: now } = require("./scope.cjs");
const { decode, drop } = require("./bestand.cjs");
const { SETTINGS } = require("./onderdelen.cjs");
const archive = require("./archief.cjs");
const { version } = require("../package.json");

const PLAN = WORK + "/plan.json",
  DRAFTS = WORK + "/nieuw",
  LOGS = ["kennis/log.md", "log.md", "logboek.md"],
  ACTIONS = ["archiveren", "verplaatsen", "aanpassen", "nieuw"], // ook de volgorde van uitvoeren
  TEXT = /\.(md|txt|json)$/i,
  MAX = 1024 * 1024,
  HEAVY = 10 * MAX; // een beeld voor het web is zelden groter
// Een beeld telt alleen als de eerste bytes bij de naam horen.
const IMAGE = {
  png: (b) => b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")),
  jpg: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  gif: (b) => /^GIF8[79]a/.test(b.toString("latin1", 0, 6)),
  webp: (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP",
  svg: vector,
};
const kind = (name) => path.posix.extname(name).slice(1).toLowerCase().replace("jpeg", "jpg");
// Een svg is tekst die een browser uitvoert. Daarom een lijst van wat mag. Al het andere wordt geweigerd, ook wat onbekend is.
const names = (s) => new Set(s.split(" "));
const SHAPES = names("svg g defs symbol use path rect circle ellipse line polyline polygon text tspan title desc linearGradient radialGradient stop clipPath mask pattern image style"),
  ATTRS = names("xmlns xmlns:xlink xml:space version id class style role lang type href xlink:href d x y x1 y1 x2 y2 cx cy r rx ry fx fy dx dy width height viewBox preserveAspectRatio points transform opacity color display visibility overflow offset fill fill-opacity fill-rule clip-path clip-rule clipPathUnits mask maskUnits maskContentUnits gradientUnits gradientTransform spreadMethod patternUnits patternContentUnits patternTransform stop-color stop-opacity stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset vector-effect shape-rendering text-rendering font-family font-size font-weight font-style letter-spacing text-anchor dominant-baseline enable-background"),
  CALLS = names("rgb rgba hsl hsla matrix translate scale rotate skewX skewY"),
  SPACES = { xmlns: "http://www.w3.org/2000/svg", "xmlns:xlink": "http://www.w3.org/1999/xlink" };
// Geen tekencodes, schuine strepen of at-regels. Zo kan een verwijzing zich niet verstoppen.
const plainStyle = (s) =>
  !/[&\\@/<]/.test(s) && [...s.matchAll(/([\w-]*)\s*\(\s*(["']?#)?/g)].every(([, call, own]) => CALLS.has(call) || (call === "url" && own));
function vector(b) {
  let s;
  try {
    s = new TextDecoder("utf-8", { fatal: true }).decode(b);
  } catch {
    return false;
  }
  // Een andere tekencode of een stuurteken laat een browser iets anders lezen dan deze controle.
  const head = s.match(/^\s*<\?xml ([^<>?]*)\?>/);
  if (/[^\P{Cc}\t\r\n]/u.test(s) || (head && !/^version="1\.[01]"(\s+encoding="utf-8")?(\s+standalone="(yes|no)")?\s*$/i.test(head[1]))) return false;
  s = s.slice(head?.[0].length || 0).replace(/<!--(?:(?!--)[^<>])*-->/g, "");
  const tag = /<(\/?)([A-Za-z]+)((?:\s+[A-Za-z][\w:-]*\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>/g,
    tags = [...s.matchAll(tag)];
  if (tags[0]?.[2] !== "svg" || s.slice(0, tags[0].index).trim() || /[<>]/.test(s.replace(tag, ""))) return false;
  return tags.every((m, i) => {
    const [all, , name, attrs] = m;
    if (!SHAPES.has(name)) return false;
    // Een stijlblok loopt tot zijn eigen einde, zonder iets ertussen. Anders blijft een deel ongezien.
    if (name === "style" && !m[1] && (m[4] || tags[i + 1]?.[0] !== "</style>" || !plainStyle(s.slice(m.index + all.length, tags[i + 1].index)))) return false;
    return [...attrs.matchAll(/([A-Za-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].every(([, key, x, y]) => {
      const value = x ?? y;
      if (SPACES[key]) return value === SPACES[key];
      if (/^(xlink:)?href$/.test(key)) return /^#[\w.-]+$/.test(value) || (name === "image" && /^data:image\/(png|jpeg|gif|webp);base64,[\w+/=\s]+$/.test(value));
      if (/^(data-|aria-)[a-z-]+$/.test(key)) return !/[&\\]/.test(value);
      return ATTRS.has(key) && (key === "type" ? value === "text/css" : plainStyle(value));
    });
  });
}
const up = path.posix.dirname;
const same = (n) => n.normalize("NFC").toLowerCase();
const within = (name, folder) => (same(name) + "/").startsWith(same(folder) + "/");
const isLog = (name) => LOGS.includes(same(name));
const clean = (raw) => raw.replace(/^\uFEFF/, "").replace(/\r/g, "");
const line = (v, most) =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, most) : "";
const lines = (v) =>
  (Array.isArray(v) ? v : []).map((x) => line(x, 300)).filter(Boolean).slice(0, 8);

// Volgt een pad stap voor stap en weigert koppelingen naar buiten. Geeft null als er niets staat.
function look(root, name) {
  let here = root,
    st = null;
  for (const part of name.split("/")) {
    if (st && !st.isDirectory()) throw Error("een deel van dit pad is geen map.");
    here = path.join(here, part);
    st = fs.lstatSync(here, { throwIfNoEntry: false });
    if (!st) return null;
    if (st.isSymbolicLink()) throw Error("dit pad loopt via een koppeling.");
  }
  return st;
}
// Een pad uit het plan is invoer en blijft binnen de map.
function locate(root, raw) {
  const name = path.posix
      .normalize(String(raw ?? "").trim().replaceAll("\\", "/"))
      .replace(/\/$/, ""),
    parts = name.split("/");
  if (
    !name || name === "." || name.length > 400 || name.startsWith("/") ||
    /[\x00-\x1f<>:"|?*]/.test(name) || parts.includes("..") || parts.some((p) => /[. ]$/.test(p))
  )
    throw Error("dit is geen geldig pad binnen de map.");
  if ([archive.FOLDER, WORK].some((f) => within(name, f)))
    throw Error("deze map beheert het startpakket zelf.");
  if (name !== CLAUDE && parts.some((p) => p.startsWith(".")))
    throw Error("verborgen bestanden blijven buiten het plan.");
  return { name, st: look(root, name) };
}
// Links, en paden tussen accenten. Een pad in een zin telt vanaf het bestand of vanaf de hoofdmap.
function targets(text) {
  const found = [];
  for (const m of text.matchAll(/(?<!\\)\]\(([^)\n]+)\)|`([^`\n]{3,200})`/g)) {
    let to = (m[1] || m[2]).split(/[?#]/)[0].trim();
    if (!to || /^[a-z]+:/i.test(to) || (m[2] && !/[./]/.test(to))) continue;
    try {
      to = decodeURIComponent(to);
    } catch {
      // Een los procentteken hoort bij de naam.
    }
    found.push({ to: to.replaceAll("\\", "/").replace(/\/$/, ""), link: !!m[1] });
  }
  return found;
}
const resolve = (file, { to, link }) =>
  (link ? [up(file)] : [up(file), "."])
    .map((base) => path.posix.normalize(path.posix.join(base, to)))
    .filter((n) => !n.startsWith(".."));

function draft(root, name) {
  const st = look(root, DRAFTS + "/" + name);
  if (!st) return null;
  const image = Object.hasOwn(IMAGE, kind(name));
  if (!st.isFile() || (!image && !TEXT.test(name)))
    throw Error("het concept is geen tekst of beeld. Toegestaan zijn md, txt, json, " + Object.keys(IMAGE).join(", ") + ".");
  if (st.size > (image ? HEAVY : MAX)) throw Error("het concept is te groot. Tekst mag 1 MB zijn, een beeld 10 MB.");
  if (image) {
    const raw = fs.readFileSync(path.join(root, DRAFTS, name));
    if (!IMAGE[kind(name)](raw)) throw Error("de inhoud is geen " + (kind(name) === "svg" ? "eenvoudige, veilige svg. Alleen vormen en tekst mogen. Exporteer haar opnieuw als gewone svg of neem een png" : kind(name)) + ".");
    return raw;
  }
  const text = decode(fs.readFileSync(path.join(root, DRAFTS, name)));
  if (/[\0\uFFFD]/.test(text)) throw Error("het concept is niet als UTF-8 bewaard. Schrijf het opnieuw.");
  return text;
}
function drafts(root, rel = "") {
  const dir = path.join(root, DRAFTS, rel);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const name = path.posix.join(rel, e.name);
    return e.isDirectory() ? drafts(root, name) : [name];
  });
}
// Telt bevindingen, zodat een verbetering gemeten is. Ontbrekende Fourell-namen tellen niet als fout.
function count(summary) {
  const out = {};
  for (const { code, file } of summary.findings)
    if (code !== "STARTPUNT" || file === "AGENTS.md") out[code] = (out[code] || 0) + 1;
  return out;
}

function step(state, used, nr, c) {
  const { root, entries } = state,
    { name, st } = locate(root, c?.path),
    action = c?.action,
    s = { action, path: name, what: line(c?.what, 300) },
    claim = (n) => {
      for (const [other, at] of used)
        if (within(n, other) || within(other, n))
          throw Error("overlapt met " + other + " in punt " + at + ". Kies per bestand één punt en één actie.");
      used.set(n, nr);
    };
  if (!ACTIONS.includes(action)) throw Error("kies als actie " + ACTIONS.join(", ") + ".");
  if (!s.what) throw Error("de reden ontbreekt.");
  if (action === "nieuw" && st) throw Error("bestaat al. Kies aanpassen.");
  if (action !== "nieuw" && !st) throw Error("bestaat niet.");
  const covered = [name, ...[...entries.keys()].filter((n) => within(n, name))];
  if (action !== "nieuw" && covered.some((n) => same(n).split("/").includes("raw")))
    throw Error("is of bevat een origineel. Dat blijft staan zoals het is.");
  if (name.split("/").some(hidden) && !(action === "nieuw" && within(name, "raw")))
    throw Error("deze naam wijst op gevoelige of technische inhoud. Laat dit aan de eigenaar.");
  if (state.off.some((n) => covered.some((x) => within(x, n)) || within(n, name)))
    throw Error("de eigenaar heeft deze plek uitgesloten. Laat haar staan.");
  if (OWN(root) && within(OWN(root), name)) throw Error("hierin staat het startpakket zelf.");
  if (st && !st.isDirectory() && st.nlink !== 1) throw Error("is een gekoppeld bestand.");
  claim(name);
  let at = name;
  if (action === "verplaatsen") {
    const to = locate(root, c.to);
    if (to.st) throw Error("op de nieuwe plek staat al iets.");
    claim(to.name);
    at = s.to = to.name;
  }
  if (action === "archiveren") return s;
  let body = st?.isDirectory() ? null : draft(root, at);
  if (name === CLAUDE && action === "aanpassen" && !safe(current(root)))
    throw Error("dit zijn eigen instellingen van de klant. Vraag de eigenaar om ze zelf aan te passen.");
  if (name === CLAUDE && at === name && body === null) body = lock(state, current(root)).body;
  if (action === "verplaatsen" && body === null) return s;
  if (st?.isDirectory()) throw Error("is een map. Noem de bestanden.");
  if (body === null) throw Error("het concept ontbreekt op " + DRAFTS + "/" + at + ".");
  if (action === "aanpassen") {
    const old = Buffer.isBuffer(body) ? fs.readFileSync(path.join(root, name)) : clean(fs.readFileSync(path.join(root, name), "utf8"));
    if (Buffer.isBuffer(body) ? old.equals(body) : old === body) throw Error("het concept is gelijk aan het huidige bestand.");
    if (isLog(name) && !body.startsWith(old.trimEnd()))
      throw Error("een logboek wordt alleen aangevuld. Laat de oude tekst staan.");
  }
  if (/\.json$/i.test(at)) {
    let value;
    try {
      value = JSON.parse(body);
    } catch {
      throw Error("het concept is geen geldige JSON.");
    }
    // Instellingen kunnen opdrachten starten. Alleen de vaste, veilige versie mag mee.
    if (at === CLAUDE && !safe(value))
      throw Error("gebruik hiervoor exact de instellingen uit instellingen/claude.md.");
  }
  return Buffer.isBuffer(body) ? { ...s, beeld: { soort: kind(at), bytes: body.length, controlegetal: hash(body) }, body } : { ...s, body };
}
// Een uitgesloten plek krijgt voor Claude ook een technisch leesverbod. Dat geldt ook bij zoeken.
const CLAUDE = ".claude/settings.json";
const LOCK = /^Read\(\.\/.+\)$/;
const denied = (value) => (Array.isArray(value?.permissions?.deny) ? value.permissions.deny : []);
function safe(value) {
  const known = SETTINGS.permissions.deny,
    deny = denied(value).filter((d) => known.includes(d) || !LOCK.test(d));
  return isDeepStrictEqual({ ...value, permissions: { ...value?.permissions, deny } }, SETTINGS);
}
function current(root) {
  try {
    return JSON.parse(decode(fs.readFileSync(path.join(root, CLAUDE))));
  } catch {
    return null;
  }
}
// De inhoud ligt vast en maakt de rechten alleen strenger. De agent hoeft haar dus niet zelf te schrijven.
function lock({ root, off }, value) {
  const missing = off
    .map((n) => {
      const st = fs.statSync(path.join(root, n), { throwIfNoEntry: false });
      return st && "Read(./" + n + (st.isDirectory() ? "/**)" : ")");
    })
    .filter((d) => d && !denied(value).includes(d));
  const deny = [...new Set([...SETTINGS.permissions.deny, ...denied(value), ...missing])];
  return { missing, body: JSON.stringify({ permissions: { ...SETTINGS.permissions, deny } }, null, 2) };
}
function unlocked(state, steps) {
  const next = steps.find((s) => s.path === CLAUDE && s.body),
    own = fs.existsSync(path.join(state.root, CLAUDE)),
    { missing } = lock(state, next ? JSON.parse(next.body) : current(state.root));
  if (!missing.length) return [];
  return [
    !next && own && !safe(current(state.root))
      ? "Vraag de eigenaar om in " + CLAUDE + " onder permissions.deny toe te voegen: " + JSON.stringify(missing)
      : "Zet de uitgesloten plekken ook op slot voor Claude. Neem " + CLAUDE + " op in het plan, met als actie " +
        (own ? "aanpassen" : "nieuw") + ". Schrijf geen concept, de vaste inhoud komt vanzelf mee.",
  ];
}
// Reken de map na zoals zij wordt. Geen werkende verwijzing mag daarna stuk zijn.
function broken({ root, entries, texts }, steps) {
  const moved = (name) => {
    const s = steps.find((x) => ["verplaatsen", "archiveren"].includes(x.action) && within(name, x.path));
    return !s ? name : s.action === "archiveren" ? null : s.to + name.slice(s.path.length);
  };
  const before = new Set([...entries.keys()].map(same)),
    after = new Set(),
    pages = new Map();
  for (const name of entries.keys()) if (moved(name)) after.add(same(moved(name)));
  for (const [old, text] of texts) if (moved(old)) pages.set(moved(old), { old, text });
  for (const s of steps)
    if (s.body !== undefined) {
      const at = s.to || s.path;
      if (/\.md$/i.test(at)) pages.set(at, { text: s.body });
      for (let n = at; n !== "."; n = up(n)) after.add(same(n));
    }
  // Overgeslagen mappen staan niet in de lijst. Kijk daar alleen of het doel bestaat.
  const onDisk = (n) => fs.existsSync(path.join(root, n)),
    was = (n) => n === "." || before.has(same(n)) || onDisk(n),
    is = (n) => n === "." || after.has(same(n)) || (moved(n) === n && onDisk(n));
  const out = [];
  for (const [name, { old, text }] of pages) {
    const body = old ? text : text.replace(/```[\s\S]*?```/g, "");
    const dead = targets(body).filter((t) =>
      old
        ? resolve(old, t).some(was) && !resolve(name, t).some(is)
        : t.link && !resolve(name, t).some(is),
    );
    if (dead.length)
      out.push(
        name + ": verwijst straks naar iets wat daar niet staat, " +
          [...new Set(dead.map((t) => t.to))].slice(0, 5).join(", ") +
          ". Neem dit bestand op in het plan of laat het doel staan.",
      );
  }
  return out;
}
function propose(dir) {
  const state = scan(dir),
    { root, summary } = state;
  if (fs.existsSync(path.join(root, "beheer", "skills.json")))
    throw Error("Dit is al een Fourell-werkmap. Gebruik wijzigplan en wijzig.");
  const st = look(root, PLAN);
  if (!st?.isFile() || st.size > MAX)
    throw Error("Zet het plan eerst in " + PLAN + ". Zie setup/optimaliseren.md.");
  const raw = JSON.parse(clean(fs.readFileSync(path.join(root, PLAN), "utf8"))),
    wrong = [],
    used = new Map(),
    steps = [];
  if (!Array.isArray(raw?.points) || !raw.points.length || raw.points.length > 15)
    throw Error("Geef 1 tot 15 punten. Liever acht die tellen dan dertig kleine.");
  const points = raw.points.map((p, i) => {
    const nr = i + 1,
      point = {
        nr,
        title: line(p?.title, 120),
        why: line(p?.why, 500),
        proof: line(p?.proof, 500),
        first: p?.first === true,
        changes: [],
      };
    if (!point.title || !point.why || !point.proof)
      wrong.push("Punt " + nr + ": titel, reden of bewijs ontbreekt.");
    const list = Array.isArray(p?.changes) ? p.changes : [];
    if (!list.length) wrong.push("Punt " + nr + ": er staat geen wijziging in.");
    for (const c of list)
      try {
        const s = step(state, used, nr, c),
          { body, ...shown } = s;
        steps.push(s);
        point.changes.push(shown);
      } catch (e) {
        wrong.push("Punt " + nr + ", " + c?.path + ": " + e.message);
      }
    return point;
  });
  if (!wrong.length) wrong.push(...broken(state, steps));
  if (wrong.length) throw Error("Pas het plan aan.\n" + wrong.slice(0, 30).join("\n"));
  const stamp = steps.map((s) => {
    const x = look(root, s.path);
    // Van een beeld telt het controlegetal, dat al bij de stap staat.
    return [Buffer.isBuffer(s.body) ? { ...s, body: null } : s, x?.size, x?.mtimeMs];
  });
  return {
    route: "optimaliseren",
    root,
    summary: line(raw.summary, 700),
    good: lines(raw.good),
    unknown: [
      ...lines(raw.unknown),
      ...(summary.findings.some((f) => f.code === "ONVOLLEDIG")
        ? ["De map is te groot voor een volledige technische controle."]
        : []),
    ],
    points,
    warnings: drafts(root)
      .filter((d) => !steps.some((s) => s.body !== undefined && (s.to || s.path) === d))
      .map((d) => "Concept zonder punt in het plan: " + d)
      .concat(unlocked(state, steps)),
    before: count(summary),
    id: hash(JSON.stringify([version, root, state.fingerprint, raw, stamp])).slice(0, 20),
    steps,
  };
}
const visible = ({ steps, ...rest }) => rest;

// Alleen mappen die leeg zijn geworden.
function prune(root, dir) {
  for (; dir !== "." && dir !== archive.FOLDER; dir = up(dir))
    try {
      fs.rmdirSync(path.join(root, dir));
    } catch {
      return;
    }
}
function free(root, wanted) {
  const { dir, name, ext } = path.posix.parse(wanted);
  for (let n = 1; ; n++) {
    const to = path.posix.join(dir, name + (n > 1 ? " (" + n + ")" : "") + ext);
    if (!fs.existsSync(path.join(root, to))) return to;
  }
}
const folder = (root, name) => fs.mkdirSync(path.join(root, up(name)), { recursive: true });
function undo(root, done) {
  const failed = [];
  for (const s of [...done].reverse())
    try {
      // Opnieuw kijken, want een eerdere stap kan een koppeling hebben teruggezet.
      for (const n of [s.name, s.from, s.to, s.old]) if (n) look(root, n);
      if (s.kind === "move") {
        folder(root, s.from);
        fs.renameSync(path.join(root, s.to), path.join(root, s.from));
        prune(root, up(s.to));
      } else if (s.old) fs.copyFileSync(path.join(root, s.old), path.join(root, s.name));
      else {
        drop(path.join(root, s.name));
        prune(root, up(s.name));
      }
    } catch {
      failed.push(s.name || s.from);
    }
  return failed;
}
// Register en logboek groeien alleen aan.
function record(root, rows, title, items) {
  const file = path.join(root, archive.INDEX);
  let text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  for (const row of rows) text = archive.index(text, row);
  if (rows.length) fs.writeFileSync(file, text);
  const log = LOGS.map((n) => path.join(root, n)).find((n) => fs.existsSync(n));
  if (!log) return;
  const old = fs.readFileSync(log, "utf8");
  fs.appendFileSync(
    log,
    (old.endsWith("\n") ? "" : "\n") + "\n## [" + now() + "] " + title + "\n\n" +
      items.map((x) => "- " + x).join("\n") + "\n",
  );
}
function commit(plan, id) {
  if (!id || plan.id !== id)
    throw Error("Het voorstel is gewijzigd of niet goedgekeurd. Toon het actuele plan opnieuw.");
  const { root, points } = plan,
    date = now(),
    base = archive.FOLDER + "/" + date,
    done = [], // terug te draaien stappen, vastgelegd vóór de volgende begint
    extra = [], // kopieën en hulpbestanden, weg bij een fout
    rows = [],
    saved = new Map(),
    ledger = base + "/ronde.json";
  const add = (name, write) => {
    folder(root, name);
    write(path.join(root, name));
    extra.push(name);
    return name;
  };
  const move = (from, to) => {
    folder(root, to);
    fs.renameSync(path.join(root, from), path.join(root, to));
    done.push({ kind: "move", from, to });
  };
  let file;
  try {
    for (const [name, body] of Object.entries(archive.files))
      if (!fs.existsSync(path.join(root, name))) add(name, (f) => fs.writeFileSync(f, body, { flag: "wx" }));
    for (const s of [...plan.steps].sort((a, b) => ACTIONS.indexOf(a.action) - ACTIONS.indexOf(b.action))) {
      const at = s.to || s.path;
      let old = null;
      if (s.action === "archiveren") {
        const to = free(root, base + "/" + s.path);
        move(s.path, to);
        rows.push({ date, from: s.path, what: "vervallen", reason: s.what, to });
        continue;
      }
      if (s.action !== "nieuw" && s.body !== undefined) {
        old = add(free(root, base + "/" + s.path), (f) =>
          fs.copyFileSync(path.join(root, s.path), f, fs.constants.COPYFILE_EXCL),
        );
        rows.push({ date, from: s.path, what: "vorige versie", reason: s.what, to: old });
      }
      if (s.action === "verplaatsen") move(s.path, at);
      if (s.body === undefined) continue;
      folder(root, at);
      const temp = path.join(root, at + ".nieuw");
      fs.writeFileSync(temp, s.body, { flag: "wx" });
      try {
        fs.renameSync(temp, path.join(root, at));
      } catch (e) {
        drop(temp);
        throw e;
      }
      done.push({ kind: "write", name: at, old, sha: hash(s.body), ...(s.beeld ? { beeld: true } : {}) });
      if (!fs.readFileSync(path.join(root, at)).equals(Buffer.from(s.body))) throw Error("Controle na schrijven mislukt bij " + at + ".");
    }
    file = add(free(root, ledger), (f) =>
      fs.writeFileSync(
        f,
        JSON.stringify({ schema: 1, version, date, summary: plan.summary, points, steps: done }, null, 2) + "\n",
        { flag: "wx" },
      ),
    );
    for (const name of [archive.INDEX, ...LOGS]) {
      const f = path.join(root, name);
      saved.set(f, fs.existsSync(f) ? fs.readFileSync(f) : null);
    }
    record(root, rows, "optimalisatie, " + points.length + " punten", [
      ...points.map((p) => p.title),
      "Oude versies staan in `" + base + "`",
    ]);
  } catch (e) {
    for (const [f, raw] of saved) raw === null ? drop(f) : fs.writeFileSync(f, raw);
    const failed = undo(root, done);
    if (!failed.length) {
      for (const name of extra) {
        drop(path.join(root, name));
        prune(root, up(name));
      }
      try {
        fs.rmdirSync(path.join(root, archive.FOLDER));
      } catch {
        // Er staat nog een eerdere ronde.
      }
    }
    throw Error(
      (failed.length
        ? "Terugzetten is niet volledig gelukt. Herstel uit " + base + ": " + failed.join(", ") + ". "
        : "Niets gewijzigd, de vorige stand staat er nog. Sluit open documenten en probeer het opnieuw. ") +
        e.message,
    );
  }
  for (const s of plan.steps)
    if (s.body !== undefined) {
      const name = DRAFTS + "/" + (s.to || s.path);
      drop(path.join(root, name));
      prune(root, up(name));
    }
  drop(path.join(root, PLAN));
  prune(root, WORK);
  const after = scan(root).summary;
  return {
    route: "uitgevoerd",
    points: points.map((p) => p.title),
    archived: rows.map((r) => r.to),
    before: plan.before,
    after: count(after),
    links: after.findings.filter((f) => f.code === "LINK"),
    record: file,
    next: "Loop de map na in een nieuwe chat zonder voorkennis. Met terug draai je deze ronde in één keer terug.",
  };
}
// Draait de laatste ronde terug. Later werk wordt nooit overschreven.
function revert(dir, id) {
  const { root, fingerprint } = scan(dir),
    home = path.join(root, archive.FOLDER),
    list = (d) => (fs.existsSync(d) ? fs.readdirSync(d) : []),
    order = (n) => +(n.match(/\((\d+)\)/)?.[1] || 1);
  const rounds = list(home)
    .filter((d) => /^\d{4}-\d\d-\d\d$/.test(d))
    .sort()
    .flatMap((d) =>
      list(path.join(home, d))
        .filter((n) => /^ronde( \(\d+\))?\.json$/.test(n))
        .sort((a, b) => order(a) - order(b))
        .map((n) => archive.FOLDER + "/" + d + "/" + n),
    )
    .map((file) => ({ file, body: JSON.parse(fs.readFileSync(path.join(root, file), "utf8")) }));
  const last = rounds.filter((r) => !r.body.reverted).at(-1);
  if (!last) throw Error("Er is geen optimalisatie om terug te draaien.");
  const { file, body } = last,
    steps = body.steps.filter((s) => s.kind === "move" || !isLog(s.name)),
    problems = [];
  // De registratie is een gewoon bestand in de klantmap en kan zijn aangepast.
  const plain = (n) => typeof n === "string" && !path.isAbsolute(n) && !/^[a-z]:/i.test(n) && !n.includes("\\") && n.split("/").every((x) => x && x !== "." && x !== "..");
  for (const s of body.steps) {
    const names = s.kind === "write" ? [s.name, ...(s.old ? [s.old] : [])] : s.kind === "move" ? [s.from, s.to] : [null];
    if (!names.every(plain)) throw Error("Ongeldige registratie in " + file + ".");
    for (const n of names) look(root, n);
    if (s.kind === "write" && fs.lstatSync(path.join(root, s.name), { throwIfNoEntry: false })?.isDirectory()) throw Error("Ongeldige registratie in " + file + ".");
  }
  for (const s of steps) {
    if (s.kind === "write") {
      const f = path.join(root, s.name);
      if (!fs.existsSync(f)) problems.push(s.name + " staat er niet meer");
      else if (hash(s.beeld ? fs.readFileSync(f) : clean(fs.readFileSync(f, "utf8"))) !== s.sha) problems.push(s.name + " is daarna aangepast");
    } else {
      if (!fs.existsSync(path.join(root, s.to))) problems.push(s.to + " staat er niet meer");
      if (fs.existsSync(path.join(root, s.from)) && !steps.some((x) => x.kind === "write" && !x.old && within(x.name, s.from)))
        problems.push("op " + s.from + " staat inmiddels iets anders");
    }
  }
  const plan = {
    route: "terugdraaien",
    record: file,
    date: body.date,
    points: body.points.map((p) => p.title),
    problems,
    id: problems.length ? null : hash(JSON.stringify([version, root, fingerprint, last])).slice(0, 20),
  };
  if (id === undefined) return plan;
  if (!plan.id || plan.id !== id)
    throw Error("Het voorstel is gewijzigd of niet goedgekeurd. Toon het actuele plan opnieuw.");
  const failed = undo(root, steps);
  if (failed.length)
    throw Error("Niet alles is teruggezet. Controleer " + failed.join(", ") + " aan de hand van " + file + ".");
  fs.writeFileSync(path.join(root, file), JSON.stringify({ ...body, reverted: now() }, null, 2) + "\n");
  record(
    root,
    steps
      .filter((s) => s.old || (s.kind === "move" && within(s.to, archive.FOLDER)))
      .map((s) => ({
        date: now(),
        from: s.name || s.from,
        what: "teruggezet",
        reason: "optimalisatie van " + body.date + " teruggedraaid",
        to: s.old || s.to,
      })),
    "optimalisatie van " + body.date + " teruggedraaid",
    plan.points,
  );
  return { route: "teruggedraaid", points: plan.points, after: count(scan(root).summary) };
}
module.exports = { PLAN, DRAFTS, targets, resolve, propose, visible, commit, revert };
