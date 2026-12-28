// Eén keuring voor iedere map, nieuw of geoptimaliseerd. Leest alleen en verandert niets.
// De nummers horen bij setup/norm.md. Wat techniek niet kan zien, staat onder beoordeel.
const fs = require("node:fs"),
  path = require("node:path");
const { scan } = require("./audit.cjs");
const { check } = require("./beheer.cjs");
const { targets, resolve } = require("./optimaliseer.cjs");
const { realDate, today: now, named } = require("./scope.cjs");
const archive = require("./archief.cjs");
const { PARTS, NONE } = require("./blauwdruk.cjs");
const LINES = 120,
  POINTER = 5, // regels. Ruimte voor een kop of één instelling van het programma zelf
  BYTES = 32000; // ponytail: ongeveer 8.000 tokens, geteld als vier bytes per token
const LOGS = ["kennis/log.md", "log.md", "logboek.md"],
  isLog = (f) => LOGS.includes(f.toLowerCase());
const SCANNED = {
  1: ["STARTPUNT"],
  2: ["CONTRACT", "EIGENAAR", "TAAKSKILL", "SKILL_META"],
  4: ["VERSIES", "DUBBELE_SKILL", "NAAMBOTSING"],
  10: ["UITGESLOTEN"],
  5: ["LINK", "ONBEREIKBAAR", "INDEX", "KENNISKETEN", "ONVOLLEDIG"],
  6: ["HERZIEN", "ONBEVESTIGD", "BRON", "KENNISSTATUS", "BEWIJS"],
};
const JUDGE = [
  { nr: 3, vraag: "Doet elke map één ding en staan vaste regels los van lopend werk?" },
  { nr: 9, vraag: "Noemt de werkwijze van het belangrijkste werk het besluit, waar een senior op let, de valkuilen en wanneer je stopt?" },
  { nr: 15, vraag: "Heeft een correctie van de expert een vaste plek, en komt zij terug in het werk?" },
];
// Een plek in de kop die nog open staat, is geen antwoord.
const known = (v) =>
  /[\p{L}\p{N}]/u.test(v || "") &&
  !/^(open|onbekend|geen|n\.?v\.?t|tbd|nee|niemand|niets|weet ik|weten we|nog (te|niet|niemand|geen|onbekend|open))(?![\p{L}])|\\?\[invullen|gesprekspartner|nog te b/iu.test(v.trim());
const year = (d) => new Date(Date.parse(d) + 366 * 86400000).toISOString().slice(0, 10);
const front = (text) =>
  Object.fromEntries(
    [...(text.match(/^---\n([\s\S]*?)\n---/)?.[1] || "").matchAll(/^([a-z]+):[ \t]*(.+)$/gm)].map(([, k, v]) => [
      k,
      v.trim().replace(/^"(.*)"$/, "$1").trim(),
    ]),
  );
// In een tabel mag een echte regel met “geen” beginnen. Alleen een antwoord dat uitblijft telt niet.
const BLANK = /^\s*(\\?\[invullen|(nog (open|onbekend|te bepalen|niet (bekend|bepaald|gevraagd))|onbekend|weet ik niet|weten we niet|tbd)(?![\p{L}]))/iu;
// Een zwakste punt of een reden is een gewone zin. Alleen een zin die niets zegt, telt niet.
const said = (v) => /[\p{L}\p{N}]/u.test(v || "") && !BLANK.test(v) && !/^\W*(geen|nee|niets|niemand|open|n\.?v\.?t)\W*$/iu.test(v);
// Een kop telt pas als eronder iets staat wat bij dit bedrijf hoort.
// Dezelfde kop mag op twee plekken staan, met op de ene plek alleen een verwijzing.
const parts = Object.values(PARTS);
function filled(text, title) {
  const part = parts.find((p) => p.title === title),
    must = part ? part.need.map((f) => Object.keys(part.cols).indexOf(f)) : [0];
  return text
    .split("\n## " + title + "\n")
    .slice(1)
    .some((rest) => {
      const body = rest.split("\n## ")[0],
        rows = body.split("\n").filter((l) => /^\|/.test(l)).slice(2);
      return rows.length
        ? rows.some((r) => {
            const cells = r.split(/(?<!\\)\|/).slice(1);
            return must.every((i) => cells[i]?.trim() && !/\[invullen/.test(cells[i]) && !BLANK.test(cells[i]));
          })
        : body.split("\n").some((l) => /^> \S/.test(l) && ((part?.open && /^> Nog niet gevraagd/.test(l)) || !BLANK.test(l.slice(2))));
    });
}
// Een keuzetabel noemt dossiers waarvan een opdracht er één leest. Dat telt pas als de tekst het zegt. Bij twijfel telt alles mee.
const word = (list) => new RegExp("(?<!\\p{L})(" + list + ")(?!\\p{L})", "iu");
const DO = "lees|open|laad|gebruik|pak|neem|bekijk",
  TOGETHER = word("alle|allemaal|samen|verplicht|of meer|meerdere|beide|allebei"),
  PICK = word("kies|(" + DO + ") (alleen )?(hooguit |precies )?één"),
  ONLY = word("(" + DO + ") alleen"),
  READ = word(DO),
  // Een rij stappen is geen rij keuzes.
  STEPS = word("doorloop|stappen|volgorde"),
  STEP = new RegExp("^\\s*\\d+[.)]\\s+(" + DO + ")(?!\\p{L})", "iu"),
  ALWAYS = word("altijd|elke?|iedere?"),
  FITS = word("past|passende|juiste|hoort bij|nodig (hebt|is)|welke?|wanneer"),
  KEY = word("opdracht|taak|vraag|situatie|onderwerp|soort|type|vak|wanneer|als|voor");
const TABLE = /^\s*\|/,
  LIST = /^\s*([-*+]|\d+[.)])\s|^\s{2,}\S/;
// Een keuze kan over meer regels lopen. Wat inspringt, hoort bij de keuze erboven.
function items(block) {
  const list = [],
    edge = block[0].search(/\S/);
  for (const l of block)
    if (!list.length || (/^\s*([-*+]|\d+[.)])\s/.test(l) && l.search(/\S/) <= edge)) list.push(l);
    else list[list.length - 1] += "\n" + l;
  return list;
}
function choices(text) {
  const lines = text.split("\n"),
    fixed = [],
    groups = [];
  for (let i = 0; i < lines.length; ) {
    const kind = TABLE.test(lines[i]) ? TABLE : /^\s*([-*+]|\d+[.)])\s/.test(lines[i]) ? LIST : null;
    if (!kind) {
      fixed.push(lines[i++]);
      continue;
    }
    const from = i;
    while (i < lines.length && kind.test(lines[i])) i++;
    const block = lines.slice(from, i),
      above = lines.slice(0, from).join("\n").trimEnd().split(/\n\s*\n/).at(-1),
      table = kind === TABLE,
      one =
        !TOGETHER.test(above) &&
        (table || !(STEPS.test(above) || STEP.test(block[0]))) &&
        (PICK.test(above) || (ONLY.test(above) && FITS.test(above)) || (table && !ALWAYS.test(above) && (FITS.test(above) || (!READ.test(above) && KEY.test(block[0])))));
    if (one) groups.push(table ? block.slice(2) : items(block));
    else fixed.push(...block);
  }
  return { fixed: fixed.join("\n"), groups };
}
// Wat is te vinden vanaf het startbestand? Een verwijzing naar een map telt voor alles wat erin staat.
function lost(texts, entries) {
  const seen = new Set(),
    todo = ["AGENTS.md", "README.md", "START.md"].filter((f) => texts.has(f)),
    wiki = (name) => [...texts.keys()].filter((f) => ("/" + f.toLowerCase()).endsWith("/" + name.trim().toLowerCase().replace(/\.md$/, "") + ".md"));
  while (todo.length) {
    const file = todo.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    // Obsidian verwijst met dubbele haken en alleen de naam.
    for (const m of texts.get(file).matchAll(/\[\[([^\]|#\n]+)/g)) todo.push(...wiki(m[1]));
    for (const t of targets(texts.get(file)))
      for (const to of resolve(file, t))
        if (texts.has(to)) todo.push(to);
        else if (to !== "." && entries.get(to) === "dir")
          for (const f of texts.keys()) if (f.startsWith(to + "/")) todo.push(f);
  }
  return [...texts.keys()].filter(
    // Een opgeslagen resultaat is geen kennis en hoeft niet in de wegwijzer.
    (f) => !seen.has(f) && !/(^|\/)(CLAUDE|GEMINI|AGENTS)\.md$/.test(f) && !/^(_archive|_templates)\//.test(f) && !/(^|\/)output\//.test(f),
  );
}
function inspect(dir, today = now()) {
  const { root, texts, entries, summary } = scan(dir),
    own = entries.has("beheer/skills.json"),
    codes = (nr) =>
      summary.findings
        .filter((f) => SCANNED[nr].includes(f.code) && (nr !== 1 || f.file === "AGENTS.md"))
        .map((f) => f.file + ": " + f.action),
    agents = texts.get("AGENTS.md") || "",
    all = [...texts.values()].join("\n"),
    [plan, body = ""] = [...texts].find(([, t]) => front(t).type === "architectuur") || [],
    c = front(body),
    recent = (d) => realDate(d) && d <= today && year(d) > today,
    points = [],
    judge = [...JUDGE];
  const point = (nr, pijler, wat, wrong, doe, wie = "agent") =>
    points.push({ nr, pijler, wat, goed: !wrong.length, bewijs: wrong.slice(0, 5), meer: Math.max(0, wrong.length - 5), doe, wie });
  const need = (...pairs) => pairs.filter(([ok]) => !ok).map(([, why]) => why);

  point(1, "orde", "Een nieuwe AI weet waar zij is", [
    ...codes(1),
    ...need(
      [agents.split("\n").length <= LINES, "AGENTS.md is langer dan " + LINES + " regels"],
      ...["CLAUDE.md", "GEMINI.md"].flatMap((f) => {
        const text = texts.get(f) || "";
        return [
          [/@(\.\/)?AGENTS\.md/.test(text), f + " verwijst niet met @" + (f[0] === "G" ? "./" : "") + "AGENTS.md"],
          [text.split("\n").filter((l) => l.trim()).length <= POINTER, f + " heeft eigen regels. Die horen in AGENTS.md, anders volgt elke AI iets anders"],
        ];
      }),
    ),
  ], "Maak een korte wegwijzer in AGENTS.md en laat de andere twee daarnaar verwijzen.");
  if ([...texts.keys()].some((f) => f.endsWith("/CONTEXT.md")))
    point(2, "orde", "Elke taak heeft een contract", codes(2), "Vul invoer, werkwijze, uitvoer, controle en eigenaar aan.");
  else judge.unshift({ nr: 2, vraag: "Zegt elke werkwijze wat erin gaat, wat eruit komt, hoe de AI het zelf natrekt en wie controleert?" });
  // De vaklaag is herbruikbaar. In een eigen vorm telt alleen wat zelf zegt dat het vakkennis is.
  const craft = [...texts].filter(([f, t]) => !/^_(archive|templates)\//.test(f) && ((own && /^teams\/.*\/SKILL\.md$/.test(f)) || front(t).laag === "vak")),
    company = [c.bedrijf, ...(c.merken || "").split(",")].map((n) => n?.trim()).filter((n) => n?.length > 2);
  if (craft.length && company.length)
    point(3, "orde", "Vakkennis staat los van bedrijfskennis", craft.flatMap(([f, t]) => named(t, company).map((n) => f + ": noemt " + n)),
      "Verplaats wat alleen voor dit bedrijf geldt naar de bedrijfsafspraken.");
  // In een nieuwe inrichting blijven de documenten van de klant staan. Alleen de klant ruimt daar op.
  point(4, "orde", "Elk feit staat op één plek", codes(4), "Vraag welke versie geldt. De andere gaat naar het archief.",
    own && summary.findings.every((f) => !SCANNED[4].includes(f.code) || f.code === "VERSIES") ? "klant" : "agent");
  point(5, "orde", "Alles is te vinden", [
    ...codes(5),
    ...lost(texts, entries).map((f) => f + ": niets verwijst hiernaar"),
  ], "Herstel de verwijzing, voeg er één toe of archiveer het bestand.");

  point(6, "kwaliteit", "Kennis is te vertrouwen", codes(6), "Laat de eigenaar de bron beoordelen en leg status en datum vast.", "klant");
  const covered = Object.values(SCANNED).flat();
  point(7, "kwaliteit", "Regels en originelen zijn niet ongemerkt veranderd", own
    ? check(root, today).problems.filter((p) => !covered.includes(p.split(" · ")[0]))
    : need([!fs.existsSync(path.join(root, archive.FOLDER)) || fs.existsSync(path.join(root, archive.FOLDER, "AGENTS.md")), "Het archief is niet als archief herkenbaar"]),
  "Laat de eigenaar de aanpassing bevestigen of zet haar terug.");
  const shared = ["AGENTS.md", "CONTEXT.md", "kennis/gebruik.md"].filter((f) => texts.has(f)),
    size = (list) => list.reduce((n, f) => n + Buffer.byteLength(texts.get(f)), 0),
    // Wat een bestand binnen de eigen map aanwijst, wordt meegelezen. Losse dossiers ernaast niet.
    linked = (f, inside, text = texts.get(f)) =>
      targets(text).flatMap((t) => resolve(f, t)).filter((to) => texts.has(to) && !shared.includes(to) && to.startsWith(inside)),
    // Van iedere keuze telt alleen het zwaarste dossier mee.
    heavy = (name, list, groups = []) => {
      const fixed = new Set([...shared, ...list]),
        most = groups.map((rows) => Math.max(0, ...rows.map((r) => size([...new Set(r)].filter((f) => !fixed.has(f))))));
      return most.reduce((n, x) => n + x, size([...fixed])) > BYTES ? [name + ": meer dan ongeveer 8.000 tokens"] : [];
    };
  point(8, "kwaliteit", "Een taak laadt alleen wat nodig is", [
    ...[...texts.keys()]
      .filter((f) => f.endsWith("/CONTEXT.md"))
      .flatMap((f) => {
        const d = path.posix.dirname(f) + "/",
          own = [f, d + "SKILL.md", d + "afspraken.md"].filter((x) => texts.has(x)),
          read = (x, text) => linked(x, d, text).filter((to) => !to.endsWith("/proef.md") && !to.startsWith(d + "output/")),
          split = own.map((x) => ({ x, ...choices(texts.get(x)) }));
        return heavy(
          d.slice(0, -1),
          [...own, ...split.flatMap(({ x, fixed }) => read(x, fixed))],
          split.flatMap(({ x, groups }) => groups.map((rows) => rows.map((r) => read(x, r)))),
        );
      }),
    // Zonder contracten telt elke werkwijze waar het startbestand naar wijst.
    ...(own || !agents ? [] : linked("AGENTS.md", "")
      .filter((f) => !f.endsWith("/CONTEXT.md") && !isLog(f) && !/(^|\/)raw\//.test(f))
      .flatMap((f) => heavy(f, [f]))),
  ], "Splits de taak of verplaats naslag naar een eigen bestand. Leest een opdracht er maar één, zet dan boven de tabel “Kies het dossier dat past”.");
  point(10, "kwaliteit", "Grenzen en beslissers zijn duidelijk", [
    ...codes(10),
    ...need(
      [filled(all, "Welke gegevens gelden"), "Nergens staat welke gegevens gelden"],
      [filled(all, "Wie beslist"), "Nergens staat wie wat beslist"],
    ),
  ], "Vraag het de klant en leg het vast in de blauwdruk.");
  // Eerst de blinde proef door twee andere AI's. Daarna pas is de klant aan zet.
  const grade = parseFloat((c.cijfer || "").replace(",", ".")),
    tried = said(c.zwakstepunt) && (c.cijfer === NONE || (recent(c.blindeproef) && grade > 0)),
    weak = tried && grade < 8;
  if (!tried)
    point(11, "kwaliteit", "De uitkomst is bewezen", ["Er is geen blinde proef van het afgelopen jaar vastgelegd, met cijfer en zwakste punt"],
      "Doe de blinde proef uit setup/acceptatie.md en leg de uitkomst vast. Kan het niet, leg dan vast waarom.");
  else
    point(11, "kwaliteit", "De uitkomst is bewezen", need(
      [!weak, "De blinde proef bleef onder een 8: laagste cijfer " + c.cijfer + ", zwakste punt: " + c.zwakstepunt],
      [c.cijfer !== NONE, "De blinde proef is niet gedaan: " + c.zwakstepunt],
      [recent(c.vakproef), "Er is het afgelopen jaar geen geslaagde vakproef vastgelegd"],
      [known(c.beoordelaar), "Er staat niet wie de proef heeft beoordeeld"],
    ), "Laat een nieuwe chat een echte opdracht doen en laat een vakspecialist het resultaat beoordelen.", "klant");

  point(12, "continuiteit", "De opzet is uitgelegd", !plan
    ? ["Er is geen blauwdruk"]
    : need(
        ...["Richting", "Van eerste vraag tot resultaat", "Duurste fouten en de rem erop", "Kennis die nu in één hoofd zit", "Wat er verandert", "Ontwerpkeuzes"].map((t) => [filled(/^Duurste/.test(t) ? all : body, t), "In de blauwdruk ontbreekt: " + t]),
        [!lost(texts, entries).includes(plan), "Niets verwijst naar de blauwdruk"],
      ), "Maak of vul de blauwdruk aan, volgens setup/ontwerp.md.");
  point(13, "continuiteit", "Er is een eigenaar en een vervanger", need(
    [known(c.eigenaar), "Er is geen eigenaar met naam of rol"],
    [known(c.vervanger) && c.vervanger.toLowerCase() !== c.eigenaar?.toLowerCase(), "Er is geen vervanger met naam of rol"],
  ), "Vraag wie de map bijhoudt en wie dat bij afwezigheid overneemt.", "klant");
  point(14, "continuiteit", "De map is terug te halen", need(
    [known(c.gebruikers) && known(c.plek), "Er staat niet wie de map gebruikt en waar zij staat"],
    [known(c.reservekopie), "Er staat niet waar de reservekopie is"],
    [recent(c.hersteltest), "Er is het afgelopen jaar geen kopie teruggezet"],
  ), "Maak met akkoord van de klant een kopie op een ander apparaat, met de opdracht kopie. Die zet haar terug en vergelijkt alles.", "klant");
  point(15, "continuiteit", "Wijzigingen zijn terug te lezen", need([[...texts.keys()].some(isLog), "Er is geen logboek"]), "Begin een logboek waar alleen iets bij komt.");
  point(16, "continuiteit", "De volgende herziening staat vast", need(
    [realDate(c.herziening) && c.herziening > today, c.herziening ? "De herziening van " + c.herziening + " is voorbij" : "Er is geen datum voor de volgende herziening"],
    // Eerder dan de blauwdruk mag, want ook een taak of bron kan aan de beurt zijn.
    [[...agents.matchAll(/herziening[^\n]*?(\d{4}-\d\d-\d\d)/gi)].some(([, d]) => d > today && d <= (c.herziening || d)), "AGENTS.md noemt geen geldige datum voor de volgende herziening"],
    [!realDate(c.herziening) || c.herziening <= year(today), "De volgende herziening ligt meer dan een jaar vooruit"],
  ), "Loop de blauwdruk met de eigenaar na en spreek een nieuwe datum af, hooguit drie maanden vooruit.");

  const open = points.filter((p) => !p.goed).map(({ goed, meer, ...p }) => (meer ? { ...p, meer } : p)),
    mine = open.filter((p) => p.wie === "agent"),
    score = (k) => {
      const all = points.filter((p) => p.pijler === k);
      return all.filter((p) => p.goed).length + " van " + all.length;
    };
  return {
    route: "keuring",
    map: root,
    datum: today,
    oordeel: mine.length ? "nog niet klaar" : weak ? "onaf concept" : open.length ? "klaar voor de proef" : "klaar",
    orde: score("orde"),
    kwaliteit: score("kwaliteit"),
    continuiteit: score("continuiteit"),
    eerst: mine[0] || open[0] || null,
    open,
    beoordeel: judge,
  };
}
module.exports = { inspect };
