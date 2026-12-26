// Een reservekopie telt pas als zij is teruggezet en alles klopt. Oude versies van Git kunnen nog sleutels bevatten.
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  crypto = require("node:crypto"),
  { spawnSync } = require("node:child_process");
const { target, shut } = require("./audit.cjs");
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
function walk(root, closed = []) {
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
      skipped.push({ plek: at, reden: "Niet leesbaar" });
      continue;
    }
    for (const d of rows) {
      const rel = at ? at + "/" + d.name : d.name,
        low = rel.toLowerCase();
      if (closed.some((n) => low === n || low.startsWith(n + "/"))) skipped.push({ plek: rel, reden: "Staat in niet-lezen.txt. Laat de eigenaar dit zelf veiligstellen" });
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
      fs.rmSync(path.join(to, f), { force: true });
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
  const seen = walk(root, shut(root).map((n) => n.name.toLowerCase())),
    base = path.join(place, path.basename(root) + "-reservekopie-" + date);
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
    fs.rmSync(temp, { recursive: true, force: true });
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
// De instellingen van een vreemde map mogen hier geen programma starten.
const git = (cwd, args) =>
  spawnSync("git", ["--no-pager", "-c", "core.fsmonitor=false", "-c", "core.hooksPath=/dev/null", "-c", "log.showSignature=false", "-c", "core.quotePath=false", ...args], {
    cwd,
    encoding: "utf8",
    maxBuffer: 1 << 28,
    windowsHide: true,
    env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_NO_LAZY_FETCH: "1", GIT_TERMINAL_PROMPT: "0", GIT_CONFIG_NOSYSTEM: "1" },
  });
function history(dir) {
  const root = target(dir),
    closed = shut(root).map((n) => n.name.toLowerCase()),
    { dirs, files } = walk(root, closed),
    repos = [
      ...new Set([
        ...(git(root, ["rev-parse", "--is-inside-work-tree"]).stdout?.trim() === "true" ? [""] : []),
        ...[...dirs, ...files].filter((f) => /(^|\/)\.git$/.test(f)).map((f) => f.slice(0, -5)),
      ]),
    ],
    found = new Map(),
    failed = [];
  if (repos.length && git(root, ["--version"]).error) throw Error("Er is geschiedenis van Git, maar Git zelf is hier niet te starten. Meld dat dit niet is onderzocht.");
  for (const repo of repos)
    for (const [kind, rule, loose] of KEYS) {
      const r = git(path.join(root, repo), ["log", "--all", "--reflog", "--no-ext-diff", "--no-textconv", "--diff-merges=first-parent", "--no-renames", "--relative", "--name-only", "--format=%x00%h %as", ...(loose ? ["-i"] : []), "-G" + rule, "--", "."]);
      if (r.status !== 0) {
        // Een lege geschiedenis is geen fout. Een geweigerde toegang wel.
        const any = git(path.join(root, repo), ["rev-list", "--all", "-n1"]);
        if (any.status !== 0 || any.stdout.trim()) failed.push(repo || ".");
        break;
      }
      for (const block of r.stdout.split("\0").slice(1)) {
        const [head, ...names] = block.split("\n").filter(Boolean),
          [versie, datum] = head.split(" ");
        for (const n of names) {
          const plek = (repo ? repo + "/" : "") + n;
          // Nieuwste eerst, dus de laatste treffer is de oudste versie.
          found.set(kind + plek, { soort: kind, plek, eerst: versie, datum });
        }
      }
    }
  const rows = [...found.values()].sort((a, b) => /^mogelijk/.test(a.soort) - /^mogelijk/.test(b.soort));
  return {
    route: "geschiedenis",
    onderzocht: repos.length,
    ...(failed.length ? { nietOnderzocht: failed, blocked: true } : {}),
    gevonden: rows.slice(0, 50),
    aantal: rows.length,
    vervolg: rows.length
      ? "Toon of test de waarde niet. Laat de eigenaar elke sleutel en elk wachtwoord hier intrekken of wijzigen bij de dienst zelf. Weghalen uit de map is niet genoeg, want oude versies blijven bestaan."
      : failed.length
        ? "Niet alles is onderzocht. Meld dat aan de eigenaar."
        : repos.length
          ? "Geen bekende vormen gevonden. Een wachtwoord zonder herkenbare vorm blijft onzichtbaar."
          : "Deze map heeft geen geschiedenis van Git.",
  };
}
module.exports = { backup, history };
