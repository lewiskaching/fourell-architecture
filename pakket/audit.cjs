const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { FIRST, realDate, hidden, today: day } = require("./scope.cjs");
const { decode } = require("./bestand.cjs");
const hash = (x) => createHash("sha256").update(x).digest("hex");
const fold = (s) => s.normalize("NFC").toLowerCase();
const byPath = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
const key = (s, k) =>
  s
    .match(new RegExp("^" + k + ":[ \\t]*([^\\r\\n]+)$", "mi"))?.[1]
    ?.trim()
    .replace(/^["']|["']$/g, "");
// Werkmap van de agent tijdens een intake of plan. Geen inhoud van de klant.
const WORK = "_voorstel";
const INTAKE = WORK + "/profiel.json";
// Wat de eigenaar niet wil laten lezen, één pad per regel. Tijdens het onderzoek in de werkmap, daarna in de hoofdmap.
const SHUT = "niet-lezen.txt",
  ABSENT = /\s+#\s*mag ontbreken(, nagekeken)?\s*$/i;
// Geeft per plek het pad en of zij mag ontbreken. Dezelfde plek in beide lijsten telt één keer.
function shut(root) {
  const out = new Map();
  for (const name of [WORK + "/" + SHUT, SHUT]) {
    const file = path.join(root, name);
    if (!fs.existsSync(file)) continue;
    for (const raw of decode(fs.readFileSync(file)).split("\n")) {
      const n = raw.replace(ABSENT, "").trim().replace(/[\\/]+/g, "/").replace(/^(\.?\/)+/, "").replace(/(\/\**)+$/, "");
      if (!n || n.startsWith("#")) continue;
      const mark = raw.match(ABSENT),
        old = out.get(fold(n));
      out.set(fold(n), { name: n, absent: !!mark || !!old?.absent, sure: !!mark?.[1] || !!old?.sure });
    }
  }
  return [...out.values()];
}
// Hoeveel letters verschillen twee namen? Genoeg om een tikfout te herkennen.
function apart(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
// Twee omgewisselde letters zijn ook één tikfout.
const close = (a, b) => Math.abs(a.length - b.length) < 3 && (apart(a, b) <= (b.length > 5 ? 2 : 1) || [...a].sort().join() === [...b].sort().join());
// Een tikfout mag nooit stil betekenen dat iets toch wordt gelezen of gekopieerd. Ook niet als de plek mag ontbreken.
function astray(root, shutters, names) {
  const all = shutters.map((s) => fold(s.name)),
    list = [...names].map((name) => ({ name, low: fold(name), p: fold(name).split("/") })),
    seen = new Set(list.map((e) => e.low)),
    // Alleen als de regel letterlijk klopt. Een pad met een omweg sluit niets af.
    real = (name) => {
      try {
        return fold(path.relative(fs.realpathSync.native(root), fs.realpathSync.native(path.join(root, name))).replaceAll("\\", "/")) === fold(name);
      } catch {
        return false;
      }
    },
    under = (x, or) => all.some((s) => (or && x === s) || x.startsWith(s + "/"));
  return shutters.flatMap(({ name, absent, sure }) => {
    const n = fold(name),
      p = n.split("/"),
      say = (action) => [{ name, action }];
    if (/[*?:]/.test(n) || p.some((x) => x === "." || x === "..")) return say("Deze regel uit " + SHUT + " werkt niet. Noem de map of het bestand zelf, vanaf de hoofdmap, zonder sterretje en zonder omweg met punten.");
    if (sure || seen.has(n) || under(n) || real(name)) return [];
    // Bijna dezelfde naam op dezelfde plek, of precies deze naam ergens anders.
    const near = list.find(({ low, p: q }) => {
      const tail = q.slice(-p.length).join("/");
      return (
        ((q.length === p.length && q.every((x, i) => close(x, p[i]))) ||
          tail === n || tail.replace(/(?<=[^/])\.[^./]+$/, "") === n) &&
        !under(low, true)
      );
    });
    if (near) return say("Deze plek uit " + SHUT + " bestaat niet, " + near.name + " wel. Controleer de schrijfwijze. Klopt zij toch, zet dan “ # mag ontbreken, nagekeken” achter de regel.");
    return absent ? [] : say("Deze plek uit " + SHUT + " bestaat niet. Controleer de schrijfwijze. Klopt zij en is er nu niets, zet dan “ # mag ontbreken” achter de regel.");
  });
}
const PACK = fs.realpathSync(path.join(__dirname, ".."));
// Staat er een startpakket ín de klantmap, dan is dit de plek vanaf de hoofdmap. Anders null.
// Ook een tweede kopie telt, als die direct in de hoofdmap staat.
function OWN(root) {
  const rel = path.relative(root, PACK).replaceAll("\\", "/");
  if (rel && !rel.startsWith("..") && !path.isAbsolute(rel)) return rel;
  return (
    fs.readdirSync(root, { withFileTypes: true }).find((d) => {
      if (!d.isDirectory()) return false;
      try {
        return JSON.parse(fs.readFileSync(path.join(root, d.name, "package.json"), "utf8")).name === "fourell-architecture";
      } catch {
        return false;
      }
    })?.name ?? null
  );
}
const contains = (parent, child) => {
  const rel = path.relative(parent, child);
  return (
    rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel)
  );
};
function target(dir) {
  if (dir && !fs.existsSync(dir)) throw Error("Deze map bestaat nog niet. Maak haar na akkoord eerst leeg aan.");
  if (
    !dir ||
    fs.lstatSync(dir).isSymbolicLink() ||
    !fs.statSync(dir).isDirectory()
  )
    throw Error("Kies een bestaande, lokale map zonder doorverwijzing.");
  const root = fs.realpathSync(dir);
  if (contains(PACK, root))
    throw Error("Kies een klantmap buiten het startpakket.");
  if (root === path.parse(root).root)
    throw Error("Kies een afzonderlijke klantmap.");
  return root;
}
const AGENTS = /^(\.claude|\.cursor|\.codex|\.gemini|\.agents|\.github)$/i;
const WHERE =
  "Voor welke map doen we dit? Sleep de map hierheen of plak de locatie. Is er nog geen map, zeg dan waar ik haar mag maken.";
const AGAIN = "Deze map is al ingericht. Zal ik nakijken of alles nog klopt, of wil je een opdracht laten uitvoeren?";
// Kijkt alleen of er iets staat en in welke vorm. Zes uitkomsten, elk met de eerste vraag.
function start(dir) {
  if (dir && fs.existsSync(dir) && fs.realpathSync(dir) === PACK) return { route: "klantmap", question: WHERE };
  if (dir && !fs.existsSync(dir)) {
    const above = path.dirname(path.resolve(dir));
    if (!fs.existsSync(above)) throw Error("Deze map bestaat niet, en de map erboven ook niet. Controleer de locatie.");
    if (contains(PACK, fs.realpathSync(above))) throw Error("Kies een klantmap buiten het startpakket.");
    return {
      route: "nieuw",
      question: FIRST,
      create: "Deze map bestaat nog niet. Vroeg de klant om haar hier te maken, maak dan alleen deze lege map aan. Controleer anders de schrijfwijze.",
    };
  }
  const root = target(dir);
  if (fs.existsSync(path.join(root, "beheer", "skills.json")))
    return { route: "werkplek", question: AGAIN };
  const found = first(root);
  // Een eigen inrichting met blauwdruk is af, tenzij er een nieuw plan klaarligt.
  if (
    found.route === "bestaand" &&
    !fs.existsSync(path.join(root, WORK, "plan.json")) &&
    [...scan(root).texts.values()].some((t) => t.startsWith("---\ntype: architectuur\n"))
  )
    return { route: "ingericht", question: AGAIN };
  // Is er een intake en nog geen blauwdruk, dan was het gesprek niet af.
  return fs.existsSync(path.join(root, INTAKE))
    ? {
        ...found,
        question: "We zijn hier al eerder begonnen. Is er sinds de vorige keer iets veranderd?",
        resume: "Vraag daarna de volgende open vraag op met begeleid en " + INTAKE + ".",
      }
    : found;
}
function first(root) {
  // Wat het gereedschap zelf achterlaat, maakt een lege map niet gevuld.
  const own = [".DS_Store", "Thumbs.db", "desktop.ini", WORK, OWN(root)],
    trace = (n) =>
      n === ".claude" &&
      fs.readdirSync(path.join(root, n)).every((f) => f === "settings.local.json"),
    names = fs.readdirSync(root).filter((n) => !own.includes(n) && !trace(n));
  if (!names.length) return { route: "nieuw", question: FIRST };
  if (names.some((n) => AGENTS.test(n)) || scan(root).texts.size)
    return {
      route: "bestaand",
      question:
        "Ik onderzoek deze map zonder iets te wijzigen en leg daarna een plan voor. Welke mappen of bestanden mag ik niet lezen?",
    };
  return { route: "documenten", question: FIRST, keep: "Bestaande documenten blijven staan zoals ze zijn." };
}
const kinds = {
  Word: /\.(docx?|odt|rtf)$/i,
  Excel: /\.(xlsx?|xlsm|ods|csv)$/i,
  PowerPoint: /\.(pptx?|odp)$/i,
  pdf: /\.pdf$/i,
  afbeelding: /\.(png|jpe?g|webp|svg|tiff?|psd|ai|indd)$/i,
  "e-mail": /\.(eml|msg)$/i,
};
// Alleen namen. Kantoorbestanden worden geteld en vergeleken, nooit geopend.
function documents(entries, skipped, note) {
  const count = {},
    groups = new Map(),
    closed = new Set(skipped);
  for (const [file, type] of entries) {
    if (type !== "file" || closed.has(file)) continue;
    const kind = Object.keys(kinds).find((k) => kinds[k].test(file));
    if (!kind) continue;
    count[kind] = (count[kind] || 0) + 1;
    if (kind === "afbeelding" || kind === "e-mail") continue;
    const stem = fold(path.posix.basename(file).replace(/\.[^.]+$/, ""))
      .replace(/\(\d+\)|\b(?:v|versie|version|rev)[ ._-]?\d+(?:[.,]\d+)*\b/g, " ")
      .replace(/[_.-]+/g, " ")
      .replace(
        /\b(?:v|versie|version|rev) ?\d+(?: \d+)*\b|\b(?:kopie|copy|definitief|definitieve|def|final|laatste|nieuw|nieuwe|oud|oude|concept|draft|van|of)\b/g,
        " ",
      )
      .replace(/\s+/g, " ")
      .trim();
    if (stem.length > 2)
      groups.set(stem, [...(groups.get(stem) || []), file]);
  }
  for (const [, files] of [...groups]
    .filter(([, list]) => list.length > 1)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 20))
    note(
      "controle",
      "VERSIES",
      files[0],
      "Vraag de eigenaar welke versie geldt. Lijkt op " +
        files.slice(1, 5).join(", ") +
        (files.length > 5 ? " en " + (files.length - 5) + " andere." : "."),
    );
  return count;
}
function scan(dir) {
  const root = target(dir),
    entries = new Map(),
    texts = new Map(),
    findings = [],
    skipped = [],
    seen = new Set(),
    snapshot = [],
    shutters = shut(root),
    off = shutters.map((x) => x.name),
    closedBy = new Set(off.map(fold)),
    own = OWN(root);
  let bytes = 0,
    count = 0,
    truncated = ""; // de eerste plek die niet gelezen kon worden
  const note = (level, code, file, action) =>
    findings.push({ level, code, file, action });
  function walk(rel, depth) {
    const folder = path.join(root, rel);
    let list;
    try {
      list = fs.readdirSync(folder, { withFileTypes: true }).sort(byPath);
    } catch {
      skipped.push(rel || ".");
      truncated ||= rel || ".";
      return;
    }
    for (const entry of list) {
      if (rel === "" && entry.name === WORK) continue;
      if (path.posix.join(rel, entry.name) === own) {
        skipped.push(own);
        continue;
      }
      if (++count > 4000) {
        truncated ||= rel || ".";
        return;
      }
      const n = entry.name,
        file = path.posix.join(rel, n),
        abs = path.join(root, file);
      if (seen.has(fold(file)))
        note(
          "stop",
          "NAAMBOTSING",
          file,
          "Controleer hoofdletters en Unicode vóór migratie.",
        );
      seen.add(fold(file));
      const type = entry.isDirectory()
        ? "dir"
        : entry.isFile()
          ? "file"
          : "other";
      entries.set(file, type);
      snapshot.push([file, type]);
      if (
        type === "other" ||
        n.startsWith(".") ||
        hidden(n) ||
        closedBy.has(fold(file))
      ) {
        skipped.push(file);
        continue;
      }
      if (type === "dir") {
        if (depth < 10) walk(file, depth + 1);
        else {
          truncated ||= file;
          skipped.push(file);
        }
        continue;
      }
      if (!/\.md$/i.test(n)) continue;
      try {
        const st = fs.lstatSync(abs);
        if (
          !st.isFile() ||
          st.nlink !== 1 ||
          st.size > 524288 ||
          bytes + st.size > 12 * 1024 * 1024 ||
          texts.size >= 600
        ) {
          skipped.push(file);
          truncated ||= file;
          continue;
        }
        const data = fs.readFileSync(abs);
        bytes += data.length;
        if (data.includes(0)) {
          skipped.push(file);
          truncated ||= file;
          continue;
        }
        texts.set(
          file,
          data
            .toString("utf8")
            .replace(/^\uFEFF/, "")
            .replace(/\r/g, ""),
        );
        snapshot.push(hash(data));
      } catch {
        truncated ||= file;
        skipped.push(file);
      }
    }
  }
  walk("", 0);
  for (const { name, action } of astray(root, shutters, entries.keys())) note("actie", "UITGESLOTEN", name, action);
  // Een overgeslagen map wordt niet gelezen. Of een verwijzing daarheen klopt, mag wel gezien worden.
  const closed = new Set(skipped.filter((n) => entries.get(n) === "dir"));
  const exists = (n) =>
    entries.has(n) ||
    (n.split("/").some((_, i, all) => closed.has(all.slice(0, i).join("/"))) &&
      fs.existsSync(path.join(root, n)));
  const skills = new Map(),
    links = new Set(),
    routes = new Map(),
    today = day();
  let linkCount = 0;
  for (const [file, text] of texts) {
    const dir = path.posix.dirname(file);
    routes.set(file, []);
    const front = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)?.[1] || "";
    if (path.posix.basename(file) === "SKILL.md") {
      const id = key(front, "name");
      if (!id || !key(front, "description"))
        note(
          "actie",
          "SKILL_META",
          file,
          "Benoem de skill en het toepassingsgebied.",
        );
      if (id && skills.has(fold(id)))
        note(
          "actie",
          "DUBBELE_SKILL",
          file,
          "Vergelijk met " +
            skills.get(fold(id)) +
            " en wijs één beheerder aan.",
        );
      if (id) skills.set(fold(id), file);
      if (!texts.has(path.posix.join(dir, "CONTEXT.md")))
        note(
          "controle",
          "LOSSE_SKILL",
          file,
          "Bepaal of deze skill een procescontract of een andere router heeft.",
        );
    }
    if (path.posix.basename(file) === "CONTEXT.md") {
      for (const [heading, words] of Object.entries({
        Inputs: "Inputs|Invoer|Wat erin gaat",
        Process: "Process|Werkwijze|Stappen",
        Outputs: "Outputs|Uitvoer|Wat eruit komt",
        Check: "Check|Controle",
      })) {
        if (!new RegExp("^## (" + words + ")\\s*$", "mi").test(text))
          note(
            "controle",
            "CONTRACT",
            file,
            "Controleer het equivalent van " + heading + " met de eigenaar.",
          );
      }
      if (
        key(front, "type") === "process" ||
        texts.has(path.posix.join(dir, "SKILL.md"))
      ) {
        if (/^(onbekend|tbd|null|unknown|)$/i.test(key(front, "owner") || ""))
          note(
            "actie",
            "EIGENAAR",
            file,
            "Vraag wie dit proces mag goedkeuren.",
          );
        if (!texts.has(path.posix.join(dir, "SKILL.md")))
          note(
            "actie",
            "TAAKSKILL",
            file,
            "Controleer welke instructie dit proces gebruikt.",
          );
      }
    }
    if (!file.startsWith("_templates/")) {
      const review = key(front, "review"),
        status = key(front, "status");
      if (review && (!realDate(review) || review <= today))
        note(
          "actie",
          "HERZIEN",
          file,
          "Controleer de bron opnieuw voor gebruik.",
        );
      if (status === "betwist" || status === "concept")
        note(
          "actie",
          "ONBEVESTIGD",
          file,
          "Laat de eigenaar het bewijs beoordelen voor gebruik.",
        );
      if (file.startsWith("kennis/wiki/") && !/\]\([^)]*bronnen\//.test(text))
        note(
          "actie",
          "BRON",
          file,
          "Koppel de bewering aan een gedateerde bronkaart.",
        );
    }
    const body = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
    for (const m of body.matchAll(/(?<!\\)\]\(([^)\n]+)\)/g)) {
      let destination = m[1].split(/[?#]/)[0].trim();
      if (!destination || /^(https?|mailto|tel):/i.test(destination)) continue;
      linkCount++;
      try {
        destination = decodeURIComponent(destination).replaceAll("\\", "/");
      } catch {
        note("actie", "LINK", file, "Controleer de URL-codering.");
        continue;
      }
      const resolved = path.posix.join(dir, destination).replace(/\/$/, "");
      if (
        /^(?:\/|[a-z]+:)/i.test(destination) ||
        resolved === ".." ||
        resolved.startsWith("../")
      ) {
        note(
          "controle",
          "BUITEN_MAP",
          file,
          "Bevestig de externe afhankelijkheid. Doel niet geopend.",
        );
        continue;
      }
      links.add(resolved);
      routes.get(file).push(resolved);
      if (
        !exists(resolved) &&
        resolved !== "." &&
        file !== "kennis/log.md"
      )
        note(
          "actie",
          "LINK",
          file,
          "Verifieer verwijzing naar " +
            resolved +
            " en werk de verwijzer bij.",
        );
    }
  }
  // Controleer ook een bewering die via de taak bereikbaar is maar uit de index verdween.
  for (const [name, body] of texts) {
    if (!/^kennis\/(wiki|bronnen)\/[^/]+\.md$/.test(name)) continue;
    const front = body.match(/^---\n([\s\S]*?)\n---/)?.[1] || "";
    if (
      !["bevestigd", "concept", "betwist"].includes(key(front, "status")) ||
      !realDate(key(front, "review"))
    )
      note(
        "actie",
        "KENNISSTATUS",
        name,
        "Controleer status en herzieningsdatum.",
      );
    if (!routes.get("kennis/index.md")?.includes(name))
      note(
        "actie",
        "INDEX",
        name,
        "Herstel de vermelding in het kennisregister.",
      );
    if (!name.startsWith("kennis/wiki/")) continue;
    const linked = routes.get(name);
    const tasks = linked.filter((n) =>
      /^teams\/[^/]+\/[^/]+\/CONTEXT\.md$/.test(n),
    );
    const sources = linked.filter((n) =>
      /^kennis\/bronnen\/[^/]+\.md$/.test(n),
    );
    if (
      !tasks.length ||
      !sources.length ||
      [...sources, ...tasks].some((n) => !routes.get(n)?.includes(name)) ||
      sources.some((n) => tasks.some((x) => !routes.get(x)?.includes(n)))
    )
      note(
        "actie",
        "KENNISKETEN",
        name,
        "Koppel bron, taak en inzicht in beide richtingen.",
      );
    for (const n of sources) {
      const source = texts.get(n) || "";
      if (
        key(front, "status") === "bevestigd" &&
        (key(source, "status") !== "bevestigd" ||
          key(front, "review") > key(source, "review"))
      )
        note(
          "actie",
          "BEWIJS",
          name,
          "Herbeoordeel de bewering aan de hand van de bron.",
        );
    }
  }
  const reachable = new Set(),
    pending = ["AGENTS.md"];
  while (pending.length) {
    const current = pending.pop();
    if (reachable.has(current)) continue;
    reachable.add(current);
    for (const to of routes.get(current) || [])
      if (texts.has(to)) pending.push(to);
  }
  for (const file of texts.keys()) {
    if (
      (file.startsWith("kennis/wiki/") ||
        (file.endsWith("/CONTEXT.md") && file.startsWith("teams/"))) &&
      !(texts.has("AGENTS.md") ? reachable : links).has(file)
    )
      note(
        "controle",
        "ONBEREIKBAAR",
        file,
        "Voeg na beoordeling een verwijzing toe vanuit het register of de taakroute.",
      );
  }
  for (const [file, msg] of Object.entries({
    "AGENTS.md": "Controleer het startpunt voor een nieuwe agent.",
    "CONTEXT.md": "Leg de algemene werkwijze en controle vast.",
    "kennis/index.md": "Wijs een vindplaats voor bevestigde kennis aan.",
    "kennis/log.md": "Leg wijzigingen, reden en eigenaar vast.",
  })) {
    if (!texts.has(file)) note("controle", "STARTPUNT", file, msg);
  }
  if (truncated)
    note(
      "stop",
      "ONVOLLEDIG",
      truncated,
      "Beperk de inventaris tot een vrijgegeven deelmap. Door een leesfout of grens is de scan onvolledig.",
    );
  const office = documents(entries, skipped, note);
  const summary = {
    markdown: texts.size,
    documents: office,
    links: linkCount,
    skills: skills.size,
    skipped,
    findings,
  };
  return {
    root,
    entries,
    texts,
    off,
    summary,
    fingerprint: hash(JSON.stringify(snapshot)),
  };
}
module.exports = { FIRST, WORK, INTAKE, OWN, target, start, scan, shut, astray, fold, hash };
