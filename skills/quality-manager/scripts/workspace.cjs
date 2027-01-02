#!/usr/bin/env node
// Looks at, changes, checks and backs up one workspace folder. No dependencies, no network.
//   look FOLDER           what is there, without changing anything
//   plan FOLDER           shows what _proposal/ would change, with a code
//   apply FOLDER CODE     does exactly that plan and keeps every old version in _archive/
//   undo FOLDER [CODE]    shows or reverses the latest round
//   check FOLDER          holds the folder against the standard. --source SKILLS also looks for newer skills
//   backup FOLDER PLACE   copies the folder and compares every file
const fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const HOME = path.resolve(__dirname, "../.."); // the skills folder this script lives in
const SKILLS = ".agents/skills",
  CLAUDE = ".claude/skills",
  PROPOSAL = "_proposal",
  ARCHIVE = "_archive";
const NOISE = new Set([".git", "node_modules", ".DS_Store", "Thumbs.db", "desktop.ini", ".obsidian"]);
const TEXT = /\.(md|mdc|txt|json|ya?ml|csv|html?|js|cjs|mjs|ts|py|sh|ps1|toml|ini|env)$|(^|\/)\.env[^/]*$/i;
const BIG = 5e6; // ponytail: text above 5 MB is not scanned, only copied
const hash = (data) => crypto.createHash("sha256").update(data).digest("hex");
const stat = (at) => fs.lstatSync(at, { throwIfNoEntry: false });
const today = () => new Date().toISOString().slice(0, 10);
const days = (from) => Math.floor((Date.parse(today()) - Date.parse(from)) / 864e5);
const real = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && !Number.isNaN(Date.parse(d));

// Every path from a plan or a round is input. It stays inside the folder and never follows a link.
function safe(root, name) {
  if (typeof name !== "string" || !name || name.includes("\\") || name.includes("\0") || path.isAbsolute(name) || /^[a-z]:/i.test(name))
    throw Error("Not a path inside the folder: " + name);
  let here = root;
  const parts = name.split("/");
  parts.forEach((part, i) => {
    // Windows also opens "staff" as "staff.", "STAFF~1" or "staff::$DATA". Those spellings would get past every other rule.
    if (!part || /[. ]$/.test(part) || (process.platform === "win32" && /:|~\d/.test(part))) throw Error("Not a path inside the folder: " + name);
    here = path.join(here, part);
    const st = stat(here);
    if (st?.isSymbolicLink()) throw Error("This path runs through a link: " + name);
    if (st && i < parts.length - 1 && !st.isDirectory()) throw Error("Part of this path is a file: " + name);
  });
  return here;
}
const fold = (s) => s.normalize("NFC").toLowerCase();
// The name as the disk itself writes it. A Mac opens "staff" under more spellings than lower case covers.
function disk(root, name) {
  let here = safe(root, name);
  const rest = [];
  for (; !stat(here); here = path.dirname(here)) rest.unshift(path.basename(here));
  return [...path.relative(fs.realpathSync.native(root), fs.realpathSync.native(here)).split(path.sep).filter(Boolean), ...rest].join("/").normalize("NFC");
}
const spelled = (root, name) => fold(disk(root, name));
// Does Claude's own settings file really close this place? Only a complete rule under "deny" counts, in the exact spelling.
// A name with [ ] ? * \ or with # or ! in front is read as a pattern there, so such a rule never counts.
function locked(root, p, settings) {
  let deny;
  try {
    deny = JSON.parse(settings).permissions.deny;
  } catch {}
  return (Array.isArray(deny) ? deny : []).some((rule) => {
    const [, at, all] = String(rule).match(/^Read\(\.\/(?![#!])([^*?[\]\\]+?)(\/\*\*)?\)$/) || [];
    try {
      const st = at && stat(safe(root, at));
      if (!st || disk(root, at) !== at.normalize("NFC")) return false;
      return all ? st.isDirectory() && (p + "/").startsWith(at.normalize("NFC") + "/") : st.isFile() && p === at.normalize("NFC");
    } catch {
      return false;
    }
  });
}
// Where a step may read or write. Not in Git, not in the tool's own record, not in or around a closed place,
// and not the list of closed places itself: only a person changes that.
function open(root, name, shut) {
  const at = safe(root, name),
    n = spelled(root, name);
  if (n.split("/").includes(".git")) throw Error("Git's own files are not touched: " + name);
  for (const p of [PROPOSAL, ARCHIVE + "/rounds", "do-not-read.txt", ...shut])
    if (n === p || n.startsWith(p + "/") || p.startsWith(n + "/")) throw Error("This place is closed: " + name);
  return at;
}

// Places nobody may read. A line that matches nothing stops everything: a typo must never open a closed door.
function closed(root, as = spelled) {
  const at = path.join(root, "do-not-read.txt"),
    st = stat(at);
  if (st && !st.isFile()) throw Error("Nothing was done. do-not-read.txt is not a normal file.");
  const lines = st ? fs.readFileSync(at, "utf8").split(/\r?\n/) : [];
  return lines
    .map((l) => l.trim())
    .filter((l) => !l.startsWith("#")) // a folder that really starts with # is written as ./#name
    .map((l) => l.replaceAll("\\", "/").replace(/^\.?\//, "").replace(/\/+$/, ""))
    .filter(Boolean)
    .map((l) => {
      let ok = false;
      try {
        ok = !/[*?]/.test(l) && !!stat(safe(root, l));
      } catch {}
      if (!ok) throw Error('Nothing was done. do-not-read.txt has a line that matches no file or folder: "' + l + '". Correct or remove it first.');
      return as(root, l);
    });
}
// All files with their name relative to the folder. Links are named, never followed.
function walk(root, { skip = [] } = {}) {
  const shut = closed(root),
    files = [],
    left = [];
  (function into(dir, prefix) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const name = prefix + e.name;
      if (NOISE.has(e.name) || skip.includes(name)) continue;
      if (shut.includes(fold(name)) || e.isSymbolicLink()) left.push(name);
      else if (e.isDirectory()) {
        try {
          into(path.join(dir, e.name), name + "/");
        } catch {
          left.push(name);
        }
      } else if (e.isFile()) files.push(name);
    }
  })(root, "");
  return { files, left };
}
const reader = (root) => {
  const seen = new Map();
  return (name) => {
    if (!seen.has(name)) {
      const at = path.join(root, name),
        st = stat(at);
      seen.set(name, st?.isFile() && st.size <= BIG ? fs.readFileSync(at, "utf8").replaceAll("\r\n", "\n") : null);
    }
    return seen.get(name);
  };
};
const front = (text) => {
  const m = (text || "").match(/^---\n([\s\S]*?)\n---(\n|$)/);
  return m ? Object.fromEntries([...m[1].matchAll(/^ *([a-z_-]+): *(.+)$/gim)].map((x) => [x[1].toLowerCase(), x[2].trim()])) : {};
};

const SECRETS = [
  ["cloud access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["developer token", /\b(gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{22,}|glpat-[A-Za-z0-9_-]{20,})/],
  ["AI or payment key", /\b(sk-[A-Za-z0-9_-]{20,}|[sr]k_live_[A-Za-z0-9]{16,}|xox[abpr]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})/],
  ["password", /\b(password|passwd|wachtwoord|api[_-]?key|client[_-]?secret)\b["']?\s*[:=]\s*["']?(?!\{\{|<|\*|see\b|ask\b|zie\b)[^\s"']{8,}/i],
];

function look(root) {
  const st = stat(root);
  if (!st) return { state: "missing", next: "Create the empty folder if the user asked for it, then look again." };
  if (!st.isDirectory()) throw Error("This is not a folder.");
  const { files, left } = walk(root, { skip: [PROPOSAL] }),
    has = (n) => files.includes(n),
    areas = {};
  for (const f of files) {
    const top = f.includes("/") ? f.split("/")[0] + "/" : "(top level)",
      a = (areas[top] ??= { files: 0, newest: "", types: {} }),
      day = stat(path.join(root, f)).mtime.toISOString().slice(0, 10),
      ext = path.extname(f).toLowerCase() || "none";
    a.files++;
    a.types[ext] = (a.types[ext] || 0) + 1;
    if (day > a.newest) a.newest = day;
  }
  const instructions = files.filter((f) => /(^|\/)(AGENTS|CLAUDE|GEMINI|CONTEXT|SKILL)\.md$|^\.cursor\/rules\/|copilot-instructions/i.test(f));
  // Skills that were installed beforehand do not make a folder "existing".
  const own = files.filter((f) => !f.startsWith(SKILLS + "/") && !f.startsWith(CLAUDE + "/") && f !== "skills-lock.json"),
    linked = left.filter((f) => !f.startsWith(CLAUDE + "/"));
  const state = !own.length && !linked.length ? "new" : has("AGENTS.md") && has("continuity.md") && has(SKILLS + "/quality-manager/SKILL.md") ? "installed" : "existing";
  return {
    state,
    started: !!stat(path.join(root, PROPOSAL)),
    ...(has("beheer/skills.json") && state === "existing" ? { note: "Set up with a version before 1.0. Treat it as an existing folder." } : {}),
    files: files.length,
    areas,
    instructions: instructions.slice(0, 60),
    notRead: left,
  };
}

// What the first conversation must bring before a folder is built. See skills/workspace-setup/SKILL.md.
const SUBJECTS = {
  who: "who the user is and what they do",
  goal: "what they want to achieve",
  obstacle: "why that has not worked until now",
  work: "how the last real piece of work went",
  sources: "where existing information is",
  limits: "what an AI may never read or do here",
  decisions: "who decides what, up to which amount",
  mistake: "what went wrong before and must never happen again",
  means: "time, money and people",
  people: "who uses the folder, who owns it, who steps in",
};
function told(intake) {
  const given = intake && typeof intake === "object" ? intake : {},
    wrong = [],
    out = { said: [], found: [], proposal: [], open: [] };
  for (const k of Object.keys(given)) if (k !== "confirmed" && !Object.hasOwn(SUBJECTS, k)) wrong.push(`${k} (not a subject)`);
  Object.entries(SUBJECTS).forEach(([k, about], i) => {
    const { how, what, where } = given[k] || {},
      text = (x) => typeof x === "string" && x.trim();
    if (!Object.hasOwn(out, how) || !text(what)) wrong.push(`${k} (${about})`);
    else if (i < 3 && how !== "said") wrong.push(`${k} (only the user can answer this, so "how" is "said")`);
    else if (how === "found" && !text(where)) wrong.push(`${k} ("found" needs "where")`);
    else out[how].push(`${k}: ${what.trim()}${how === "found" ? ` (${where.trim()})` : ""}`);
    if (i === 2 && !text(given.confirmed)) wrong.push("confirmed (what the user answered to your summary)");
  });
  if (wrong.length)
    throw Error('Not ready for a plan. "intake" in plan.json still misses: ' + wrong.join("; ") + '. Each subject is {"how": "said", "found", "proposal" or "open", "what": "..."}. Look it up, ask, propose, or mark it open. Never fill it in for the user.');
  return out;
}

// _proposal/files/ holds every new or changed file on its final path. _proposal/plan.json holds the rest:
// { "why": "...", "skills": ["inventory"], "moves": [["old.md", "knowledge/old.md"]], "intake": { only for a new workspace } }
function plan(root) {
  const base = path.join(root, PROPOSAL),
    at = path.join(base, "plan.json"),
    p = stat(at)?.isFile() ? JSON.parse(fs.readFileSync(at, "utf8")) : {},
    steps = [];
  for (const k of Object.keys(p)) if (!["why", "skills", "moves", "intake"].includes(k)) throw Error("Unknown part in plan.json: " + k);
  if (!String(p.why || "").trim()) throw Error('plan.json needs "why": one sentence the user understands.');
  const shut = closed(root);
  for (const pair of p.moves || []) {
    if (!Array.isArray(pair) || pair.length !== 2) throw Error('A move is ["from", "to"].');
    steps.push({ kind: "move", from: pair[0], to: pair[1] });
  }
  const write = (name, data) => steps.push({ kind: "write", name, data });
  if (stat(path.join(base, "files"))?.isDirectory())
    for (const f of walk(path.join(base, "files")).files) write(f, fs.readFileSync(path.join(base, "files", f)));
  for (const name of new Set(p.skills || [])) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || !stat(path.join(HOME, name, "SKILL.md"))) throw Error("Unknown skill: " + name);
    for (const f of walk(path.join(HOME, name)).files) if (!f.startsWith("evals/")) write(`${SKILLS}/${name}/${f}`, fs.readFileSync(path.join(HOME, name, f)));
    // An installer may have put a link there already. That works just as well.
    if (!stat(path.join(root, CLAUDE, name))?.isSymbolicLink()) write(`${CLAUDE}/${name}/SKILL.md`, Buffer.from(pointer(name, fs.readFileSync(path.join(HOME, name, "SKILL.md"), "utf8"))));
  }
  const gone = new Set(steps.filter((s) => s.kind === "move").map((s) => fold(String(s.from)))),
    made = new Set(),
    kept = [];
  for (const s of steps) {
    const target = s.to ?? s.name,
      to = open(root, target, shut);
    if (made.has(fold(target))) throw Error("Two steps want the same place: " + target);
    made.add(fold(target));
    if (s.kind === "move") {
      if (!stat(open(root, s.from, shut))) throw Error("Nothing to move at " + s.from);
      if (stat(to)) throw Error("Something is already at " + target);
    } else {
      const st = stat(to);
      if (st && !st.isFile()) throw Error("There is a folder at " + target);
      if (st && !gone.has(fold(target))) {
        s.before = hash(fs.readFileSync(to));
        if (s.before === hash(s.data)) continue; // already the same
      }
    }
    kept.push(s);
  }
  if (!kept.length) throw Error("There is nothing to change.");
  // The round that first writes continuity.md makes the folder a workspace. Later rounds need no first conversation.
  const intake = kept.some((s) => s.name === "continuity.md" && !s.before) ? told(p.intake) : undefined;
  const code = hash(JSON.stringify([p.why, intake, kept.map((s) => [s.kind, s.from, s.to, s.name, s.before, s.data && hash(s.data)])])).slice(0, 8);
  return { why: p.why, code, intake, steps: kept };
}
// Claude looks in its own folder. It gets a signpost, so there is one version of every skill.
const pointer = (name, text) => {
  const { description } = front(text.replaceAll("\r\n", "\n"));
  return `---\nname: ${name}\ndescription: ${description}\n---\n\nRead \`${SKILLS}/${name}/SKILL.md\` from the top folder of this workspace and follow it. Paths in it are relative to that file.\n`;
};
const show = ({ why, code, intake, steps }) => ({
  why,
  code,
  ...(intake ? { intake } : {}),
  new: steps.filter((s) => s.kind === "write" && !s.before).map((s) => s.name),
  changed: steps.filter((s) => s.before).map((s) => s.name),
  moved: steps.filter((s) => s.kind === "move").map((s) => s.from + " -> " + s.to),
});

const folder = (at) => fs.mkdirSync(path.dirname(at), { recursive: true });
function prune(root, name) {
  for (let dir = path.posix.dirname(name); dir !== "."; dir = path.posix.dirname(dir))
    try {
      fs.rmdirSync(path.join(root, dir)); // only succeeds when empty
    } catch {
      return;
    }
}
const rounds = (root) => {
  const at = path.join(root, ARCHIVE, "rounds");
  return stat(at)?.isDirectory() ? fs.readdirSync(at).filter((n) => /^\d{4}-\d{2}-\d{2}-\d{3}$/.test(n) && stat(path.join(at, n, "round.json"))?.isFile()).sort() : [];
};
function apply(root, code) {
  const p = plan(root);
  if (p.code !== code) throw Error("This code does not belong to the current plan. Show the plan again and ask for a new yes.");
  const dir = safe(root, ARCHIVE + "/rounds");
  fs.mkdirSync(dir, { recursive: true });
  const next = String(1 + Math.max(0, ...fs.readdirSync(dir).map((n) => +n.slice(11, 14) || 0))).padStart(3, "0"),
    round = `${ARCHIVE}/rounds/${today()}-${next}`,
    steps = p.steps.map((s) => (s.kind === "move" ? { kind: "move", from: s.from, to: s.to } : { kind: "write", name: s.name, sha: hash(s.data), old: s.before ? `${round}/before/${s.name}` : null }));
  fs.mkdirSync(path.join(root, round));
  // The record comes first. If the computer stops halfway, undo still knows what to do.
  for (const s of steps)
    if (s.old) {
      folder(path.join(root, s.old));
      fs.copyFileSync(safe(root, s.name), path.join(root, s.old));
    }
  fs.writeFileSync(path.join(root, round, "round.json"), JSON.stringify({ why: p.why, date: today(), steps }, null, 1));
  try {
    for (const s of p.steps) {
      const to = safe(root, s.to ?? s.name);
      folder(to);
      if (s.kind === "move") {
        fs.renameSync(safe(root, s.from), to);
        prune(root, s.from);
      } else fs.writeFileSync(to, s.data);
    }
  } catch (e) {
    const failed = reverse(root, round, steps);
    throw Error("Stopped and put back" + (failed.length ? ", except " + failed.join(", ") : "") + ". Reason: " + e.message);
  }
  clear(path.join(root, PROPOSAL));
  return { done: steps.length, round, undo: "undo" };
}
// Only for our own _proposal folder. Node 24 on Windows can skip or crash on names with accents in its recursive functions.
function clear(dir) {
  if (!stat(dir)?.isDirectory()) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) (e.isDirectory() ? clear : fs.unlinkSync)(path.join(dir, e.name));
  fs.rmdirSync(dir);
}
function reverse(root, round, steps) {
  const failed = [];
  for (const s of [...steps].reverse())
    try {
      if (s.kind === "move") {
        const from = safe(root, s.from),
          to = safe(root, s.to);
        if (!stat(to)) continue; // never happened
        if (stat(from)) throw Error("taken");
        folder(from);
        fs.renameSync(to, from);
        prune(root, s.to);
        continue;
      }
      const at = safe(root, s.name),
        st = stat(at);
      if (st && !st.isFile()) throw Error("not a file");
      if (st) {
        const now = hash(fs.readFileSync(at)),
          old = s.old && hash(fs.readFileSync(safe(root, s.old)));
        if (now === old) continue;
        if (now !== s.sha) {
          const keep = path.join(root, round, "changed-since", s.name);
          folder(keep);
          fs.copyFileSync(at, keep);
        }
      }
      if (s.old) {
        folder(at);
        fs.copyFileSync(safe(root, s.old), at);
      } else if (st) {
        fs.unlinkSync(at);
        prune(root, s.name);
      }
    } catch {
      failed.push(s.name || s.from);
    }
  fs.renameSync(path.join(root, round, "round.json"), path.join(root, round, failed.length ? "partly-undone.json" : "undone.json"));
  return failed;
}
function undo(root, code) {
  const last = rounds(root).at(-1);
  if (!last) return { nothing: "There is no round to undo." };
  const round = `${ARCHIVE}/rounds/${last}`,
    text = fs.readFileSync(safe(root, round + "/round.json"), "utf8"),
    body = JSON.parse(text);
  // The record is a file anyone can edit, so it is checked like any other input.
  const shut = closed(root);
  for (const s of body.steps) {
    const ok = s.kind === "move" ? s.from && s.to : s.kind === "write" && /^[0-9a-f]{64}$/.test(s.sha) && (s.old === null || s.old === `${round}/before/${s.name}`);
    if (!ok) throw Error("The record of this round is damaged. Nothing was done.");
    for (const n of [s.from, s.to, s.name]) if (n) open(root, n, shut);
    if (s.old) safe(root, s.old);
  }
  const now = (n) => (stat(path.join(root, n))?.isFile() ? hash(fs.readFileSync(path.join(root, n))) : null),
    changed = body.steps.filter((s) => s.kind === "write" && ![s.sha, null].includes(now(s.name))).map((s) => s.name),
    want = hash(text + changed.map(now)).slice(0, 8);
  if (!code)
    return {
      round: last,
      why: body.why,
      code: want,
      removed: body.steps.filter((s) => s.kind === "write" && !s.old).map((s) => s.name),
      putBack: body.steps.filter((s) => s.old).map((s) => s.name),
      movedBack: body.steps.filter((s) => s.kind === "move").map((s) => s.to + " -> " + s.from),
      changedSince: changed,
      note: changed.length ? "Files changed after this round are first saved in " + round + "/changed-since." : undefined,
    };
  if (code !== want) throw Error("This code does not belong to the latest round. Show it again and ask for a new yes.");
  const failed = reverse(root, round, body.steps);
  if (failed.length) throw Error("Not everything was put back: " + failed.join(", ") + ". The old versions are in " + round + "/before.");
  return { undone: last, files: body.steps.length };
}

// level: fix = small and reversible, the quality manager may do it. ask = a person decides.
function check(root, source) {
  const { files, left } = walk(root, { skip: [PROPOSAL, ARCHIVE] }),
    text = reader(root),
    out = [],
    add = (level, where, what) => out.push({ level, where, what }),
    entry = text("AGENTS.md"),
    md = files.filter((f) => f.endsWith(".md"));
  if (!entry) return { result: "not set up", points: [{ level: "ask", where: "AGENTS.md", what: "There is no entry file. This folder has not been set up yet." }] };
  // Order
  if (!/^@(\.\/)?AGENTS\.md\s*$/m.test(text("CLAUDE.md") || "")) add("fix", "CLAUDE.md", "Must hold one line: @AGENTS.md");
  if (!/^@(\.\/)?AGENTS\.md\s*$/m.test(text("GEMINI.md") || "")) add("fix", "GEMINI.md", "Must hold one line: @./AGENTS.md");
  if (entry.length > 9000) add("ask", "AGENTS.md", `Is ${entry.length} characters. Above 9000 an AI starts to miss rules. Move detail to knowledge/.`);
  const part = (title) => (entry.split(new RegExp("^## " + title + ".*$", "mi"))[1] || "").split(/^## /m)[0],
    cells = [...part("Where things go").matchAll(/`([^`]+)`/g)].map((m) => m[1].replace(/^\.\//, "")),
    places = cells.filter((c) => c.endsWith("/")).map((c) => c.split("/")[0]);
  if (!places.length) add("ask", "AGENTS.md", 'The table under "Where things go" names no folders. Without it nobody knows where a new file belongs.');
  const fixed = new Set(["AGENTS.md", "CLAUDE.md", "GEMINI.md", "README.md", "continuity.md", "do-not-read.txt", "LICENSE"]);
  for (const top of new Set([...files, ...left].map((f) => f.split("/")[0])))
    if (places.length && !top.startsWith(".") && !fixed.has(top) && !places.includes(top) && !cells.includes(top)) add("fix", top, "Has no place in the table. File it, or add its place to the table.");
  for (const p of new Set(places)) if (!p.startsWith("_") && !p.includes("<") && !stat(path.join(root, p))) add("fix", p + "/", "Is in the table but does not exist.");
  const waiting = files.filter((f) => f.startsWith("inbox/") && !/^inbox\/(README|CONTEXT)\.md$/.test(f));
  if (waiting.length) add("fix", "inbox/", waiting.length + " waiting to be filed: " + waiting.slice(0, 10).map((f) => f.slice(6)).join(", "));
  for (const f of md) {
    const body = text(f) || "";
    if (f.startsWith(SKILLS) || f.startsWith(CLAUDE)) continue;
    if (/\{\{/.test(body)) add("fix", f, "Still has an empty {{placeholder}}.");
    for (const [, link] of body.replace(/```[\s\S]*?```|`[^`\n]*`/g, "").matchAll(/\]\((?![a-z][a-z0-9+.-]*:|#)<?([^)#>]+)>?[^)]*\)/gi)) {
      let to = link.trim();
      try {
        to = decodeURIComponent(to);
      } catch {}
      const rel = path.posix.normalize(path.posix.join(path.posix.dirname(f), to));
      if (rel.startsWith("..") || !stat(path.join(root, rel))) add("fix", f, "Link leads nowhere: " + link);
    }
  }
  const loose = files.filter((f) => !f.startsWith(".") && /[ _\-(](copy|kopie|final|definitief|new|nieuw|old|oud)[ _\-)\d]*\.\w+$|^(copy|kopie)[ _-](of|van)[ _-]|\(\d+\)\.\w+$/i.test(path.basename(f)));
  if (loose.length) add("ask", loose.slice(0, 5).join(", "), "The name hides which version counts. Keep one, archive the rest.");
  const twins = new Map();
  for (const f of files.filter((f) => !f.startsWith("."))) {
    const st = stat(path.join(root, f));
    if (st.size < 200 || st.size > BIG) continue;
    const h = st.size + hash(fs.readFileSync(path.join(root, f)));
    twins.set(h, [...(twins.get(h) || []), f]);
  }
  for (const same of twins.values()) if (same.length > 1) add("ask", same.join(" = "), "The same content in two places. Keep one and link to it.");
  // Work: every unit says what it is and how it stands
  const units = new Set(files.filter((f) => /^work\/[^/_][^/]*\//.test(f)).map((f) => f.split("/").slice(0, 2).join("/")));
  for (const u of units) {
    const c = text(u + "/CONTEXT.md");
    if (c === null) add("fix", u + "/", "Has no CONTEXT.md, so a new session cannot see what this is.");
    else {
      const status = c.match(/^\W*status\W*[:|]\W*([a-z ]+)/im)?.[1]?.trim().toLowerCase();
      if (!status) add("fix", u + "/CONTEXT.md", "Has no status line.");
      const newest = files.filter((f) => f.startsWith(u + "/")).map((f) => stat(path.join(root, f)).mtime.toISOString().slice(0, 10)).sort().at(-1);
      if (/^(active|running|in progress)/.test(status || "") && days(newest) > 60) add("ask", u + "/", `Is active, but nothing changed for ${days(newest)} days. Still alive?`);
      if (/^(done|finished|closed)/.test(status || "") && days(newest) > 30) add("ask", u + "/", "Is done. Move it to _archive/?");
    }
  }
  // Knowledge
  const index = text("knowledge/index.md");
  if (index === null) add("fix", "knowledge/index.md", "Is missing.");
  for (const f of md.filter((f) => f.startsWith("knowledge/") && !/\/(index|log|CONTEXT|README)\.md$/.test(f))) {
    const m = front(text(f));
    if (index && !index.includes(f.slice(10)) && !index.includes(encodeURI(f.slice(10)))) add("fix", f, "Is not in knowledge/index.md, so nobody finds it.");
    if (!m.source) add("ask", f, "Names no source.");
    if (!real(m.review)) add("ask", f, "Has no review date.");
    else if (m.review <= today()) add("ask", f, "Had to be reviewed by " + m.review + ".");
  }
  // Skills
  const table = part("Skills"),
    skills = files.filter((f) => f.startsWith(SKILLS + "/") && f.split("/").length === 4 && f.endsWith("/SKILL.md")).map((f) => f.split("/")[2]);
  for (const s of skills) {
    const own = text(`${SKILLS}/${s}/SKILL.md`),
      m = front(own);
    if (!table.includes(s)) add("fix", "AGENTS.md", `Does not mention the skill ${s}.`);
    if (!left.includes(`${CLAUDE}/${s}`) && text(`${CLAUDE}/${s}/SKILL.md`)?.trim() !== pointer(s, own).trim()) add("fix", `${CLAUDE}/${s}/SKILL.md`, "The signpost for Claude is missing or out of date.");
    if (real(m.review) && m.review <= today()) add("ask", s, "This skill had to be checked again by " + m.review + ".");
    const at = source && path.join(source, s, "SKILL.md");
    if (at && stat(at)?.isFile()) {
      const theirs = fs.readFileSync(at, "utf8").replaceAll("\r\n", "\n"),
        v = front(theirs).version;
      if (v !== m.version) add("ask", s, `The library has version ${v}, here is ${m.version}. Read what changed before you update.`);
      else if (theirs !== own) add("ask", s, "Was edited here. Move your own rules to knowledge/, otherwise an update overwrites them.");
    }
  }
  // The base grows too. A folder from before that would never hear of it.
  if (source && stat(source)?.isDirectory())
    for (const s of fs.readdirSync(source).filter((s) => s !== "workspace-setup" && !skills.includes(s) && stat(path.join(source, s, "SKILL.md"))?.isFile())) {
      const m = front(fs.readFileSync(path.join(source, s, "SKILL.md"), "utf8").replaceAll("\r\n", "\n"));
      if (m.discipline === "Core") add("ask", s, "New in the base of the library: " + m.summary + ". Read CHANGELOG.md there for how to add it.");
    }
  for (const [, s] of table.matchAll(/\.agents\/skills\/([a-z0-9-]+)/g)) if (!skills.includes(s)) add("fix", "AGENTS.md", `Mentions the skill ${s}, but it is not installed.`);
  // Continuity
  const care = Object.fromEntries([...(text("continuity.md") || "").matchAll(/^\| *([^|]+?) *\| *([^|]*?) *\|/gm)].map((m) => [m[1].toLowerCase(), m[2]])),
    blank = (v) => !v || /^(-|open|none|unknown|\?|to be .*|not yet.*|nobody.*)$/i.test(v);
  if (blank(care.owner)) add("ask", "continuity.md", "Nobody is named as owner.");
  if (blank(care["stand-in"])) add("ask", "continuity.md", "Nobody is named as stand-in. For one person: who may open this if you cannot?");
  else if (fold(care["stand-in"]) === fold(care.owner || "")) add("ask", "continuity.md", "Owner and stand-in are the same person.");
  const due = (key, limit, what) => {
    if (!real(care[key])) add("ask", "continuity.md", what + " never happened.");
    else if (days(care[key]) > limit) add("ask", "continuity.md", `${what} was ${days(care[key])} days ago.`);
  };
  due("last verified backup", 31, "A verified backup on another device");
  due("last weekly check", 14, "The weekly check");
  if (!real(care["next review"])) add("ask", "continuity.md", "There is no next review date.");
  else if (care["next review"] <= today()) add("ask", "continuity.md", "The yearly review was planned for " + care["next review"] + ".");
  // Habits, only in what is new since the last check
  const since = real(care["last weekly check"]) ? Date.parse(care["last weekly check"]) : 0,
    made = files.filter((f) => /^work\/.*\.(md|txt|html?)$/i.test(f) && path.basename(f) !== "CONTEXT.md" && stat(path.join(root, f)).size < 2e5); // ponytail: a longer text is a book or an export, not something with a habit
  for (const [where, what] of habits(
    made.map((f) => [f, text(f), +stat(path.join(root, f)).mtime >= since]),
    text("knowledge/taste.md"),
    md.filter((f) => f.startsWith("knowledge/")).map(text).join("\n"),
  ))
    add("ask", where, what);
  // Safety
  for (const p of closed(root, disk)) if (!locked(root, p, text(".claude/settings.json"))) add("ask", p, "Is on the list of closed places, but Claude has no lock on it in .claude/settings.json." + (/[[\]]|^[#!]/.test(p) ? " Its name has a sign that breaks the lock: rename it first." : ""));
  for (const f of files.filter((f) => TEXT.test(f) && !f.startsWith(SKILLS)))
    for (const [kind, re] of SECRETS) if (re.test(text(f) || "")) add("ask", f, `Looks like a ${kind}. Do not repeat it. Remove it here and have it replaced where it was issued.`);
  const n = (level) => out.filter((p) => p.level === level).length;
  return { result: out.length ? `${n("fix")} to repair, ${n("ask")} for you to decide` : "healthy", files: files.length, notRead: left, points: out };
}

// Habits in new texts: words from the user's own "Never again", and phrases that keep coming back.
// A list of known AI words is left out on purpose: in our trial it found nothing in 48 answers, also not in the hollow ones.
const plain = (s) => (s || "").normalize("NFC").replaceAll("\r\n", "\n").replace(/[\u2018\u2019]/g, "'").toLowerCase();
const words = (s) => s.match(/[\p{L}\p{N}']+/gu) || [];
const under = (body, title) => (body.split(new RegExp("^## " + title + ".*$", "m"))[1] || "").split(/^## /m)[0];
// Running text only: no frontmatter, code, quotes, tables, headings or addresses.
const prose = (body) =>
  body
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/```[\s\S]*?```|`[^`\n]*`|<(script|style)[\s\S]*?<\/\1>|<[^<>\n]*>|https?:\S+|\]\([^)\n]*\)/g, " ")
    .split("\n")
    .filter((l) => !/^\s*(>|\||#)/.test(l));
// texts: [name, text, is it new]. taste: knowledge/taste.md. known: all other knowledge, where fixed lines may live.
function habits(texts, taste, known = "") {
  const list = plain(taste),
    never = [...under(list, "never again").matchAll(/`([^`\n]+)`/g)].map((m) => words(m[1]).join(" ")).filter(Boolean),
    ours = words(under(list, "this is us") + "\n" + plain(known)).join(" "),
    points = [],
    seen = new Map();
  for (const [name, raw, fresh] of texts) {
    const body = plain(raw),
      all = ` ${words(body).join(" ")} `,
      banned = never.filter((x) => all.includes(` ${x} `));
    if (fresh && banned.length) points.push([name, "Has words from your own list Never again: " + banned.join(", ")]);
    for (const w of prose(body).flatMap((l) => l.split(/[.!?:;]+/)).map(words))
      for (let i = 0; i + 5 <= w.length; i++) {
        const five = w.slice(i, i + 5).join(" ");
        if (!/\d/.test(five) && !ours.includes(five) && !never.some((x) => five.includes(x) || x.includes(five))) seen.set(five, (seen.get(five) || new Map()).set(name, fresh));
      }
  }
  const show = [];
  // Overlapping pieces of one sentence count once.
  for (const [five, where] of [...seen].filter(([, w]) => w.size > 2 && [...w.values()].some(Boolean)).sort((a, b) => b[1].size - a[1].size))
    if (show.length < 3 && !show.some(([s]) => words(five).filter((x) => words(s).includes(x)).length > 2)) show.push([five, where.size]);
  if (show.length) points.push(["work/", "These words keep coming back: " + show.map(([s, n]) => `"${s}" in ${n} texts`).join(", ") + ". A fixed line of yours, or a habit of the AI? Settle it in knowledge/taste.md."]);
  return points;
}

function backup(root, place) {
  if (!place) throw Error("Name the place for the copy.");
  const to = path.resolve(place),
    rel = path.relative(root, to);
  if (!stat(to)?.isDirectory()) throw Error("This place does not exist: " + to);
  if (!rel || !(rel.startsWith("..") || path.isAbsolute(rel))) throw Error("The copy cannot be inside the folder itself.");
  const { files, left } = walk(root),
    dir = path.join(to, path.basename(root) + " " + new Date().toISOString().slice(0, 16).replace("T", " ").replace(":", "")),
    wrong = [];
  fs.mkdirSync(dir); // fails when it exists, so an older copy is never overwritten
  for (const f of files) {
    folder(path.join(dir, f));
    fs.copyFileSync(path.join(root, f), path.join(dir, f));
  }
  for (const f of files) if (hash(fs.readFileSync(path.join(root, f))) !== hash(fs.readFileSync(path.join(dir, f)))) wrong.push(f);
  if (wrong.length) throw Error("The copy differs from the original: " + wrong.join(", "));
  return {
    copy: dir,
    files: files.length,
    notCopied: [...left, ...[".git"].filter((x) => stat(path.join(root, x)))],
    warning: stat(root).dev === stat(to).dev ? "This copy is on the same disk. It does not help when the disk breaks. Use another device." : undefined,
  };
}

function main([command, dir, ...rest]) {
  const usage = "Use: look | plan | apply | undo | check | backup, followed by the folder.";
  if (!dir) throw Error(usage);
  const root = path.resolve(dir),
    flag = rest.indexOf("--source"),
    run = {
      look: () => look(root),
      plan: () => show(plan(root)),
      apply: () => apply(root, rest[0]),
      undo: () => undo(root, rest[0]),
      check: () => check(root, flag >= 0 ? path.resolve(rest[flag + 1] || "") : null),
      backup: () => backup(root, rest[0]),
    }[command];
  if (!run) throw Error(usage);
  if (command !== "look" && !stat(root)?.isDirectory()) throw Error("This folder does not exist: " + root);
  return run();
}
if (require.main === module)
  try {
    console.log(JSON.stringify(main(process.argv.slice(2)), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
module.exports = { main, pointer, habits };
