const { scan, hash } = require("./audit.cjs");
const { check, registration, intact } = require("./beheer.cjs");
const { peek } = require("./bestand.cjs");
const { selected, inspectProfile, today: now } = require("./scope.cjs");
const { reviews, again } = require("./onderdelen.cjs");
const { unasked } = require("./blauwdruk.cjs");
const { version } = require("../package.json");
const MANY = 7; // ponytail: vaste grens, per taak instelbaar maken als dat in de praktijk knelt
const shift = (day, n) =>
  new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);

function load(dir) {
  const { root, texts } = scan(dir),
    reg = registration(root),
    raw = peek(root, "beheer/profiel.json");
  if (raw === null || hash(raw) !== reg.profile)
    throw Error(
      "Deze werkmap heeft geen betrouwbaar profiel. Leg eerst een wijzigplan voor met het oorspronkelijke profiel.",
    );
  const p = JSON.parse(raw);
  return { root, texts, reg, p, tasks: selected(p) };
}
// Eén eerste handeling. Een lange lijst wordt niet uitgevoerd.
function rhythm(dir, today = now()) {
  const { texts, reg, p, tasks } = load(dir),
    dates = reviews(p, tasks, inspectProfile(p).sources),
    overdue = dates.filter((d) => d.date <= today),
    soon = dates.filter((d) => d.date > today && d.date <= shift(today, 30)),
    loose = Object.keys(reg.baseline).filter(
      (f) =>
        f !== "kennis/log.md" &&
        (!texts.has(f) || !intact(reg, f, hash(texts.get(f)))),
    ),
    lessons = {};
  for (const l of p.lessons) lessons[l.task] = (lessons[l.task] || 0) + 1;
  const value = tasks.map((t) => measured(t.name, p.work?.[t.name]?.measure)),
    full = Object.keys(lessons).find((t) => lessons[t] > MANY),
    stale = value.find(
      (v) => !((v.last?.date ?? v.since) >= shift(today, -92)),
    ),
    // Wat onlangs niet lukte, wacht tot het weer een poging waard is. Daarna gaat het voor.
    next = p.later.find((l) => l.tried && again(l) <= today) || p.later.find((l) => !l.tried) || null,
    care = p.architecture?.continuity,
    open = p.architecture ? unasked(p)[0] : null,
    unsafe =
      care && !(care.restored >= shift(today, -365))
        ? care.restored
          ? "Laatst teruggezet op " + care.restored
          : "Nog nooit teruggezet"
        : null,
    step = (kind, what, action) => ({ kind, what, action });
  return {
    date: today,
    first:
      reg.version !== version
        ? step(
            "uitgave",
            "Werkmap " + reg.version + ", startpakket " + version,
            "Probeer de nieuwe uitgave op een kopie en leg daarna het wijzigplan voor.",
          )
        : loose.length
          ? step(
              "vastleggen",
              loose[0],
              "Laat de eigenaar de losse aanpassing bevestigen of terugzetten.",
            )
          : overdue.length
            ? step(
                "herzien",
                overdue[0].what,
                {
                  blauwdruk: "Loop de blauwdruk met de eigenaar na. Klopt zij nog met het bedrijf? Leg een nieuwe datum vast.",
                  verandering: "Bespreek wat deze verandering voor de map betekent. Werk eerst de blauwdruk bij, daarna de taken.",
                }[overdue[0].id] || "Herhaal de vakproef met de specialist en leg een nieuwe datum vast.",
              )
            : !p.architecture
            ? step(
                "blauwdruk",
                "Deze map heeft nog geen blauwdruk",
                "Loop deel 1 van het interview met de eigenaar door en leg de antwoorden vast als architecture.",
              )
            : unsafe
            ? step(
                "reservekopie",
                unsafe,
                "Zet een kopie van deze map terug op een andere plek, open haar en leg de datum vast.",
              )
            : full
              ? step(
                  "samenvoegen",
                  full,
                  "Voeg de lessen met de specialist samen tot enkele vaste regels.",
                )
              : stale
                ? step(
                    "meting",
                    stale.task,
                    stale.measure
                      ? "Meet opnieuw en leg het resultaat naast de nulmeting."
                      : "Leg een nulmeting vast van tijd, fouten of doorlooptijd.",
                  )
                : open
                ? step("vragen", open.title, "Stel de eigenaar deze ene vraag en leg het antwoord vast in de blauwdruk: " + open.question)
                : next
                  ? step(
                      "uitbreiden",
                      next.task,
                      next.tried
                        ? "Geef de AI dezelfde opdracht nog eens en laat de specialist beoordelen. Lukt het, richt de taak dan in. Lukt het niet, leg de nieuwe datum vast."
                        : "Bespreek of deze kans nu de meeste waarde heeft.",
                    )
                  : step(
                      "geen",
                      "Alles is actueel",
                      "Vraag welk werk nog steeds blijft liggen.",
                    ),
    loose,
    overdue,
    soon,
    lessons,
    value,
    next,
  };
}
function measured(task, m) {
  if (!m) return { task, target: "nog geen nulmeting" };
  const last = [...(m.results || [])]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .at(-1);
  return {
    task,
    measure: m.name,
    unit: m.unit,
    before: m.before,
    since: m.date,
    goal: m.target,
    last,
    change: last && m.before !== undefined ? +(last.value - m.before).toFixed(4) : null,
    target: !last
      ? "nog niet gemeten"
      : (m.direction === "lager" ? last.value <= m.target : last.value >= m.target)
        ? "gehaald"
        : "nog niet gehaald",
  };
}
// Kalenderbestand volgens RFC 5545. Geen bedrijfsnaam, bron of afspraak in een gedeelde agenda.
function agenda(dir, today = now()) {
  const { root, p, tasks } = load(dir),
    known = new Set(tasks.map((t) => t.id).filter(Boolean)),
    monthly = shift(today, 30),
    stamp = today.replaceAll("-", "") + "T080000Z",
    event = (id, day, title, extra = []) => [
      "BEGIN:VEVENT",
      "UID:" + hash(root + id).slice(0, 24) + "@fourell.local",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + day.replaceAll("-", ""),
      ...extra,
      "SUMMARY:" + title.replace(/([\\;,])/g, "\\$1"),
      "END:VEVENT",
    ];
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Fourell//Architecture//NL",
      // Dag 29 tot en met 31 bestaat niet elke maand.
      ...event("ritme", monthly.slice(8) > "28" ? monthly.slice(0, 8) + "28" : monthly, "Fourell onderhoud, 20 minuten", [
        "RRULE:FREQ=MONTHLY",
      ]),
      ...reviews(p, tasks, inspectProfile(p).sources).flatMap((d) =>
        event(
          d.what,
          shift(d.date, -14) > today ? shift(d.date, -14) : today,
          known.has(d.id)
            ? "Fourell herzien: " + d.what
            : { blauwdruk: "Fourell blauwdruk nalopen", verandering: "Fourell verandering voorbereiden" }[d.id] ||
              "Fourell bron herzien",
        ),
      ),
      ...(p.later || []).filter((l) => l.tried).flatMap((l) =>
        event("opnieuw" + l.task, again(l) > today ? again(l) : today, "Fourell opnieuw proberen"),
      ),
      "END:VCALENDAR",
    ]
      .map(short)
      .join("\r\n") + "\r\n"
  );
}
// Regels van hooguit 75 bytes, vervolgregels beginnen met een spatie.
function short(text) {
  const out = [];
  let row = "";
  for (const c of text) {
    if (Buffer.byteLength(row + c) > 74) {
      out.push(row);
      row = " ";
    }
    row += c;
  }
  return [...out, row].join("\r\n");
}
// De slotvraag leidt naar het eerste echte werk en hoort alleen bij een inrichting die technisch klopt.
function finish(dir) {
  const state = check(dir);
  if (!state.technical)
    return {
      route: "herstellen",
      blocked: true,
      problems: state.problems,
      next: "Los eerst deze punten op. De inrichting is nog niet afgerond.",
    };
  const { root, p, tasks } = load(dir),
    r = rhythm(dir),
    report = inspectProfile(p);
  return {
    route: "afronden",
    map: root,
    tasks: tasks.map((t) => ({
      task: t.name,
      owner: p.work?.[t.name]?.owner || p.owner,
    })),
    start: "Open deze map in de agent en stel de eerste vraag in eigen woorden.",
    open: [
      ...report.warnings,
      ...report.unasked.map((o) => "Nog niet gevraagd: " + o.title),
      ...report.depth.map((d) => d.task + " · " + d.question),
      "Vakproeven door een andere persoon dan de uitvoerder",
    ],
    review: r.overdue[0] || r.soon[0] || reviews(p, tasks, report.sources)[0] || null,
    rhythm: r.first,
    keuring: require("./keuring.cjs").inspect(dir),
    restore: "Elke wijziging bewaart eerst de vorige stand.",
    settings: "instellingen/README.md",
    question: "Welke echte opdracht probeer je als eerste, in een nieuwe chat vanuit deze map?",
  };
}
module.exports = { rhythm, agenda, finish };
