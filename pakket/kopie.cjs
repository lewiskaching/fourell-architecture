// Een reservekopie telt pas als zij is teruggezet en alles klopt. Oude versies van Git kunnen nog sleutels bevatten.
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  crypto = require("node:crypto"),
  { spawnSync } = require("node:child_process");
const { target, shut, astray, fold } = require("./audit.cjs");
const { drop, wipe, copy: clone } = require("./bestand.cjs");
const { today } = require("./scope.cjs");
const LIMIT = 200000; // ponytail: bestanden. Daarboven hoort een echt back-upprogramma
const inside = (parent, child) => {
  const rel = path.relative(parent, child);
  return !rel || (!rel.startsWith("..") && !path.isAbsolute(rel));
};
// In stukken lezen, want een video kan groter zijn dan het geheugen.
function digest(file) {
  const h = crypto.createHash("sha256"),
    b = Buffer.allocUnsafe(1 << 20),
    fd = fs.openSync(file, "r");
  try {
    for (let n; (n = fs.readSync(fd, b, 0, b.length, null)); ) h.update(b.subarray(0, n));
  } finally {
    fs.closeSync(fd);
  }
  return h.digest("hex");
}
const SHUT = "Staat in niet-lezen.txt. Laat de eigenaar dit zelf veiligstellen",
  UNREAD = "Niet leesbaar";
// Klopt een regel niet, dan komt er iets mee of wordt er iets doorzocht wat de eigenaar uitsloot. Stop dan vóór het begin.
function sure(root, { dirs, files, skipped }) {
  const doubt = astray(root, shut(root), [...dirs, ...files, ...skipped.map((x) => x.plek)]);
  if (doubt.length) throw Error("Er is nog niets gedaan. Kijk eerst niet-lezen.txt na, want een plek die de eigenaar uitsloot is niet goed afgeschermd. " + doubt.map((x) => x.name + ": " + x.action).join(" "));
}
const sealed = (root) => shut(root).map((n) => fold(n.name));
function walk(root, closed = [], history = false) {
  const files = [],
    dirs = [],
    skipped = [],
    todo = [""];
  while (todo.length) {
    const at = todo.pop();
    let rows;
    try {
      rows = fs.readdirSync(path.join(root, at), { withFileTypes: true });
    } catch {
      skipped.push({ plek: at, reden: UNREAD });
      continue;
    }
    // De geschiedenis van Git bevat ook oude versies van uitgesloten bestanden, onder welke mapnaam dan ook.
    if (closed.length && history && (fold(path.posix.basename(at)) === ".git" || ["HEAD", "objects", "refs"].every((n) => rows.some((d) => fold(d.name) === fold(n))))) {
      skipped.push({ plek: at, reden: "De geschiedenis van Git kan uitgesloten bestanden bevatten. Laat de eigenaar haar zelf veiligstellen" });
      continue;
    }
    for (const d of rows) {
      const rel = at ? at + "/" + d.name : d.name,
        low = fold(rel);
      if (closed.some((n) => low === n || low.startsWith(n + "/"))) skipped.push({ plek: rel, reden: SHUT });
      else if (d.isDirectory()) dirs.push(rel), todo.push(rel);
      else if (d.isFile()) files.push(rel);
      else skipped.push({ plek: rel, reden: "Een doorverwijzing of bijzonder bestand" });
      if (files.length > LIMIT) throw Error("Deze map heeft meer dan " + LIMIT + " bestanden. Gebruik een back-upprogramma en zet daarvan een kopie terug.");
    }
  }
  return { files, dirs, skipped };
}
// Kopieert zonder ooit iets te overschrijven. Wat niet lukt, komt op de lijst.
function duplicate(from, to, { files, dirs }) {
  const sums = new Map(),
    skipped = [];
  for (const d of dirs) fs.mkdirSync(path.join(to, d), { recursive: true });
  for (const f of files)
    try {
      fs.copyFileSync(path.join(from, f), path.join(to, f), fs.constants.COPYFILE_EXCL);
      sums.set(f, digest(path.join(from, f)));
    } catch (e) {
      if (e.code === "ENOSPC") throw Error("Er is te weinig ruimte op de plek van de kopie.");
      drop(path.join(to, f));
      skipped.push({ plek: f, reden: "Niet leesbaar of in gebruik" });
    }
  return { sums, skipped };
}
const differs = (root, sums) => {
  const now = new Set(walk(root).files);
  return [
    ...[...sums].filter(([f, sum]) => !now.has(f) || digest(path.join(root, f)) !== sum).map(([f]) => f),
    ...[...now].filter((f) => !sums.has(f)),
  ];
};
function backup(dir, to, date = today()) {
  const root = target(dir);
  if (!to || !fs.existsSync(to) || !fs.statSync(to).isDirectory()) throw Error("Kies een bestaande plek voor de kopie.");
  const place = fs.realpathSync(to);
  if (inside(root, place)) throw Error("Een kopie in dezelfde map is geen reservekopie. Kies een andere plek.");
  if (inside(path.join(__dirname, ".."), place)) throw Error("Kies een plek buiten het startpakket.");
  const seen = walk(root, sealed(root), true);
  sure(root, seen);
  const base = path.join(place, path.basename(root) + "-reservekopie-" + date);
  let copy = base;
  for (let i = 2; fs.existsSync(copy); i++) copy = base + "-" + i;
  fs.mkdirSync(copy);
  const { sums, skipped } = duplicate(root, copy, seen),
    wrong = differs(copy, sums),
    temp = fs.mkdtempSync(path.join(os.tmpdir(), "terugzetten-"));
  let back;
  try {
    duplicate(copy, temp, walk(copy));
    back = differs(temp, sums);
  } finally {
    wipe(temp);
  }
  const same = fs.statSync(root).dev === fs.statSync(copy).dev,
    ok = !wrong.length && !back.length && sums.size > 0,
    missed = [...seen.skipped, ...skipped];
  return {
    route: "kopie",
    kopie: copy,
    datum: date,
    bestanden: sums.size,
    // blocked geeft de opdrachtregel een foutcode.
    ...(ok ? {} : { blocked: true, afwijkend: [...new Set([...wrong, ...back])].slice(0, 20) }),
    teruggezet: ok,
    overgeslagen: missed.slice(0, 50),
    aantalOvergeslagen: missed.length,
    tweedePlek: same ? "nee" : "na te gaan",
    vervolg: !ok
      ? "De kopie wijkt af. Sluit programma's die de map gebruiken en maak een nieuwe. Bewaar geen datum."
      : same
        ? "Deze kopie staat op dezelfde schijf en telt niet als tweede plek. Bij een defect of diefstal zijn beide weg. Kies een ander apparaat of een andere opslag. Bewaar nog geen datum."
        : "Vraag de klant of dit echt een ander apparaat of een andere opslag is. Zo ja, leg dan de plek en deze datum vast bij reservekopie en hersteltest. Bespreek ook wat is overgeslagen.",
  };
}

// Git zoekt zelf. De gevonden waarde komt nooit in dit programma en dus ook nooit in beeld.
const KEYS = [
  ["privésleutel", "BEGIN [A-Z ]*PRIVATE KEY"],
  ["sleutel van een clouddienst", "(AKIA|ASIA)[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}"],
  ["toegangscode van een ontwikkelplatform", "gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{22}|glpat-[A-Za-z0-9_-]{20}"],
  ["sleutel van een AI- of betaaldienst", "(^|[^A-Za-z0-9])sk-[A-Za-z0-9_-]{20}|(sk|rk)_live_[0-9A-Za-z]{16}"],
  ["toegangscode van een chatdienst", "xox[abprs]-[0-9A-Za-z-]{10}"],
  ["wachtwoord in een webadres", "[a-z]://[^/ :@]+:[^/ @]{3,}@"],
  ["mogelijk wachtwoord", "(wachtwoord|password|passwd|secret|api[_-]?key|token)[\"' ]*[:=][\"' ]*[^ \"'<>{}$()]{8,}", true],
];
// Alleen een geïnstalleerde Git, nooit een programma uit de onderzochte map.
function program(root) {
  const name = process.platform === "win32" ? "git.exe" : "git";
  for (const d of (process.env.PATH || process.env.Path || "").split(path.delimiter)) {
    if (!path.isAbsolute(d) || !fs.existsSync(path.join(d, name))) continue;
    const file = fs.realpathSync(path.join(d, name));
    if (!inside(root, file)) return file;
  }
  return null;
}
// Een geschiedenis die naar een andere plek wijst, wordt niet gevolgd. Git zou die plek anders zelf openen.
function own(at) {
  if (!fs.lstatSync(at).isDirectory() || ["commondir", "reftable", "objects/info/alternates"].some((f) => fs.existsSync(path.join(at, f)))) return false;
  // Extra werkmappen en onderdelen bewaren eigen versies die hier niet meekomen.
  if (["worktrees", "modules"].some((f) => fs.existsSync(path.join(at, f)) && fs.readdirSync(path.join(at, f)).length)) return false;
  for (const todo = [at]; todo.length; ) {
    const dir = todo.pop();
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (d.isSymbolicLink()) return false;
      if (d.isDirectory()) todo.push(path.join(dir, d.name));
    }
  }
  return true;
}
// De instellingen van een vreemde map kunnen een programma starten of een verbinding maken.
// Git leest ze daarom nooit: het krijgt een eigen lege map, met alleen de verwijzingen en de oude inhoud.
function reader(exe, at) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fourell-geschiedenis-")),
    done = () => wipe(dir);
  try {
    if (!own(at)) throw Error("Deze geschiedenis wijst naar een andere plek");
    for (const f of ["HEAD", "packed-refs", "shallow", "refs", "logs"]) if (fs.existsSync(path.join(at, f))) clone(path.join(at, f), path.join(dir, f));
    fs.mkdirSync(path.join(dir, "refs"), { recursive: true });
    const config = path.join(at, "config"),
      long = fs.existsSync(config) && /^\s*objectformat\s*=\s*"?sha256/im.test(fs.readFileSync(config, "utf8"));
    fs.writeFileSync(path.join(dir, "config"), "[core]\n\tbare = true\n\trepositoryformatversion = 1\n" + (long ? "[extensions]\n\tobjectformat = sha256\n" : ""));
    fs.writeFileSync(path.join(dir, "leeg"), "");
    const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)));
    const git = (args) => {
      const r = spawnSync(exe, ["--no-pager", ...args], {
        cwd: dir,
        encoding: "utf8",
        maxBuffer: 1 << 28,
        windowsHide: true,
        env: { ...clean, GIT_DIR: dir, GIT_OBJECT_DIRECTORY: path.join(at, "objects"), GIT_CONFIG_GLOBAL: path.join(dir, "leeg"), GIT_CONFIG_NOSYSTEM: "1", GIT_ATTR_NOSYSTEM: "1", GIT_OPTIONAL_LOCKS: "0", GIT_NO_LAZY_FETCH: "1", GIT_NO_REPLACE_OBJECTS: "1", GIT_ALLOW_PROTOCOL: "none", GIT_TERMINAL_PROMPT: "0" },
      });
      // Een mislukte zoekopdracht is nooit hetzelfde als niets gevonden. Ook een waarschuwing telt, zoals een kapotte verwijzing.
      if (r.error || r.status !== 0 || r.stderr.trim()) throw Error("Git kon deze geschiedenis niet volledig lezen");
      return r.stdout;
    };
    return { git, done };
  } catch (e) {
    done();
    throw e;
  }
}
// Zonder --full-history slaat Git een zijtak over die per saldo niets veranderde.
const ALL = ["log", "--all", "--reflog", "--full-history", "-z"],
  LOG = [...ALL, "--text", "--no-ext-diff", "--no-textconv", "--diff-merges=first-parent", "--no-renames", "--name-only"];
function history(dir) {
  const root = target(dir),
    closed = sealed(root),
    exe = program(root),
    { dirs, files, skipped } = walk(root, closed),
    names = new Set([...dirs, ...files].map(fold)),
    // Een kale geschiedenis heeft geen map .git. Zij is te herkennen aan haar vaste inhoud.
    bare = ["", ...dirs].filter((d) => !/(^|\/)\.git(\/|$)/i.test(d) && ["head", "objects", "refs"].every((n) => names.has(fold(d ? d + "/" + n : n)))),
    repos = [
      ...[...dirs, ...files].filter((f) => /(^|\/)\.git$/i.test(f)).map((f) => ({ at: path.join(root, f), base: f.slice(0, -4), prefix: "" })),
      ...bare.map((d) => ({ at: path.join(root, d), base: d && d + "/", prefix: "" })),
    ],
    found = new Map(),
    // Een doorverwijzing volgen we niet, en een onleesbare map kan van alles bevatten. Dat is nooit hetzelfde als niets gevonden.
    failed = skipped.filter((x) => x.reden !== SHUT && (x.reden === UNREAD || /(^|\/)\.git$/i.test(x.plek))).map((x) => x.plek.replace(/\/?\.git$/i, "") || "."),
    out = skipped.filter((x) => x.reden === SHUT).map((x) => x.plek);
  sure(root, { dirs, files, skipped });
  // De map kan ook een onderdeel zijn van een grotere geschiedenis.
  for (let up = root; !closed.includes(".git") && !failed.includes(".") && !repos.some((r) => !r.base); up = path.dirname(up)) {
    if (fs.existsSync(path.join(up, ".git"))) repos.unshift({ at: path.join(up, ".git"), base: "", prefix: path.relative(up, root).replaceAll("\\", "/") });
    else if (path.dirname(up) === up) break;
  }
  if (!exe && repos.length) throw Error("Er is geschiedenis van Git, maar Git zelf is hier niet gevonden. Meld dat dit niet is onderzocht.");
  for (const { at, base, prefix } of repos) {
    const rows = new Map();
    let git, done;
    try {
      ({ git, done } = reader(exe, at));
      // Zonder oude versies is er niets te zoeken. Losse inhoud zonder versie is wel een gat.
      if (!git(["rev-list", "--all", "--reflog", "-n1"]).trim()) {
        if (fs.readdirSync(path.join(at, "objects")).some((n) => n !== "info" && fs.readdirSync(path.join(at, "objects", n)).length)) throw Error("Er is inhoud zonder versie");
        continue;
      }
      const deep = prefix ? prefix.split("/").length : 0,
        head = (name) => name.split("/").slice(0, deep).join("/"),
        place = (name) => (fold(head(name)) === fold(prefix) ? base + name.split("/").slice(deep).join("/") : null),
        shutBy = (plek) => closed.find((c) => fold(plek) === c || fold(plek).startsWith(c + "/")),
        spec = [];
      // Git let op hoofdletters en Windows niet. Zoek daarom op hoe deze map in oude versies heette.
      if (deep) {
        spec.push(...new Set(git([...LOG, "--format="]).split("\0").filter((n) => n && place(n)).map((n) => ":(literal)" + head(n))));
        if (!spec.length) continue;
      }
      // Wat de klant uitsloot, wordt ook in oude versies niet doorzocht. Dat het er staat, moet hij wel weten.
      // Vergelijk de namen hier, want Git behandelt hoofdletters met een accent anders.
      if (closed.length) {
        const skip = new Set();
        for (const name of git([...LOG, "--format=", "--", ...spec]).split("\0")) {
          const plek = name && place(name),
            hit = plek && shutBy(plek);
          if (!hit) continue;
          skip.add(name.split("/").slice(0, deep + hit.split("/").length - (base.split("/").length - 1)).join("/"));
          rows.set("uitgesloten" + hit, { soort: "uitgesloten plek met oude versies, niet onderzocht", plek: hit });
        }
        if (skip.size && !deep) spec.push(".");
        spec.push(...[...skip].map((n) => ":(exclude,literal)" + n));
      }
      // Eerst alles in één keer. Meestal is er niets en is dat genoeg.
      const any = git([...LOG, "--format=", "-i", "-G" + KEYS.map((k) => "(" + k[1] + ")").join("|"), "--", ...spec]);
      // Een naam met een stuurteken kan zich voordoen als een versieregel.
      if (any.split("\0").some((n) => n && n.charCodeAt(0) < 32)) throw Error("Een bestandsnaam is hier niet betrouwbaar te lezen");
      for (const [kind, rule, loose] of any ? KEYS : []) {
        let versie, datum;
        for (const part of git([...LOG, "--format=%x01%h %as", ...(loose ? ["-i"] : []), "-G" + rule, "--", ...spec]).split("\0")) {
          const text = part.replace(/^\n/, "");
          if (text.startsWith("\x01")) [versie, datum] = text.slice(1).trim().split(" ");
          else if (text) {
            const plek = place(text);
            // Nieuwste eerst, dus de laatste treffer is de oudste versie.
            if (plek && !shutBy(plek)) rows.set(kind + plek, { soort: kind, plek, eerst: versie, datum });
          }
        }
      }
      // Ook de beschrijving van een versie kan een sleutel bevatten.
      const told = (rules, loose) => git([...ALL, "-E", ...(loose ? ["-i"] : []), "--format=%h %as", ...rules.map((r) => "--grep=" + r), "--", ...spec]);
      for (const [kind, rule, loose] of told(KEYS.map((k) => k[1]), true) ? KEYS : []) {
        const [versie, datum] = told([rule], loose).split("\0").filter((x) => x.trim()).at(-1)?.trim().split(" ") || [];
        if (versie) rows.set(kind + "\0" + base, { soort: kind, plek: base + "de beschrijving van een versie", eerst: versie, datum });
      }
      for (const [k, v] of rows) found.set(k, v);
    } catch {
      failed.push(base.slice(0, -1) || ".");
    } finally {
      done?.();
    }
  }
  const rows = [...found.values()].sort((a, b) => /^mogelijk/.test(a.soort) - /^mogelijk/.test(b.soort));
  return {
    route: "geschiedenis",
    onderzocht: repos.length,
    ...(failed.length ? { nietOnderzocht: failed, blocked: true } : {}),
    ...(out.length ? { uitgesloten: out.slice(0, 50) } : {}),
    gevonden: rows.slice(0, 50),
    aantal: rows.length,
    vervolg: (rows.length
      ? "Toon of test de waarde niet. Laat de eigenaar elke sleutel en elk wachtwoord hier intrekken of wijzigen bij de dienst zelf. Weghalen uit de map is niet genoeg, want oude versies blijven bestaan."
      : failed.length
        ? "Niet alles is onderzocht. Meld dat aan de eigenaar."
        : repos.length
          ? "Geen bekende vormen gevonden. Een wachtwoord zonder herkenbare vorm, in een kantoorbestand of in de tekst bij een label blijft onzichtbaar."
          : "Deze map heeft geen geschiedenis van Git.") + (out.length ? " Niet bekeken, want uitgesloten: " + out.slice(0, 5).join(", ") + (out.length > 5 ? " en meer" : "") + "." : ""),
  };
}
module.exports = { backup, history };
