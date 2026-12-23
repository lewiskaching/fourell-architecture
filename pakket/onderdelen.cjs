// Teksten die een klantmap zichzelf laten uitleggen en onderhouden. Geen bestandsacties.
const { catalog, slug, claimTasks, literal } = require("./scope.cjs");
const profileFields = require("./profile.json");
const DESKTOP =
  "Wil je ook de Fourell-desktopapp installeren en deze werkmap daarin openen?";
const line = (s) =>
  literal(s)
    .replace(/\|/g, "\\|")
    .replace(/\s*\n\s*/g, " ");

// Het profiel is de bedoeling, de Markdown is de uitwerking. Bewaar alleen wat gekozen is.
function stored(p, tasks) {
  const names = tasks.map((t) => t.name),
    chosen = (o) =>
      Object.fromEntries(
        names.filter((n) => o?.[n] !== undefined).map((n) => [n, o[n]]),
      ),
    used = new Set(names.flatMap((n) => p.work?.[n]?.sources || []));
  const out = { schema: 1 };
  for (const k of [
    "name",
    "date",
    "access",
    "website",
    "about",
    "policy",
    ...profileFields.map(([k]) => k),
  ])
    if (p[k] !== undefined) out[k] = p[k];
  return {
    ...out,
    tasks: names,
    custom: tasks.filter((t) => !catalog.includes(t)),
    notes: chosen(p.notes),
    work: chosen(p.work),
    sources: (p.sources || []).filter((s) => used.has(s.id)),
    claims: (p.claims || [])
      .filter((c) => claimTasks(c).some((n) => names.includes(n)))
      .map(({ task, ...c }) => ({
        ...c,
        tasks: claimTasks({ task, ...c }).filter((n) => names.includes(n)),
      })),
    glossary: p.glossary || [],
    lessons: (p.lessons || []).filter((l) => names.includes(l.task)),
    later: p.later || [],
    excluded: p.excluded || [],
  };
}
// Alle datums waarop iets opnieuw beoordeeld moet worden, vroegste eerst.
function reviews(p, tasks, sources) {
  return [
    ...tasks
      .filter((t) => catalog.includes(t))
      .map((t) => {
        const local = p.work?.[t.name]?.confirmed?.until;
        return {
          id: t.id,
          what: t.name,
          date: local > t.reviewBy ? local : t.reviewBy,
        };
      }),
    ...sources.map((s) => ({ id: s.id, what: "Bron " + s.id, date: s.review })),
  ].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
function pages(p, tasks, report) {
  const dates = reviews(p, tasks, report.sources),
    files = {};
  files["START.md"] = [
    "# Aan de slag",
    "",
    "Open deze map in je AI-agent en stel je vraag zoals je die aan een ervaren collega zou stellen. Je hoeft geen prompt te schrijven.",
    "",
    "Vraagt de agent of je deze map vertrouwt, bevestig dat dan. Twijfel je of hij de afspraken gebruikt, vraag “Welke taken staan in je instructies?” Je hoort dan de lijst hieronder.",
    "",
    "## Waar je hulp bij krijgt",
    ...tasks.map((t) => {
      const w = p.work?.[t.name] || {};
      return (
        "- **" +
        t.name +
        "** · " +
        line(w.output || t.output || t.check) +
        (w.owner || p.owner ? " Beoordeling door " + line(w.owner || p.owner) + "." : "")
      );
    }),
    "",
    "## Zo haal je er het meeste uit",
    "- Noem het besluit dat je moet nemen en voor wie het resultaat is.",
    "- Vraag om tegenspraak. “Wat zie ik over het hoofd?” levert vaak het meeste op.",
    "- Klopt iets niet, zeg wat er mis is en waarom. Zeg erbij of het voortaan zo moet. Dan wordt het een vaste afspraak.",
    "",
    "## Wat de agent niet doet",
    "Niets versturen, betalen, boeken, publiceren of verwijderen. Je krijgt een concept. Een bevoegde collega beslist en voert uit.",
    "",
    "Deel geen wachtwoorden. Twijfel je of iets gedeeld mag worden, kijk dan bij [gegevensgebruik](kennis/gebruik.md).",
  ].join("\n");
  if (p.glossary?.length)
    files["kennis/begrippen.md"] =
      "# Begrippen van deze organisatie\n\nGebruik deze betekenis in vragen en resultaten.\n" +
      p.glossary
        .map(
          (g) =>
            "\n## " +
            line(g.term) +
            "\n> " +
            line(g.meaning) +
            "\n\nVastgesteld door " +
            line(g.owner),
        )
        .join("\n");
  files["beheer/ritme.md"] = [
    "# Vast ritme",
    "",
    "| Wanneer | Wat | Wie | Klaar als |",
    "| --- | --- | --- | --- |",
    "| Bij elke correctie | Les vastleggen met een voorbeeld en het juiste antwoord | Vakspecialist | De regel staat bij de taak en het voorbeeld in de vakproef |",
    "| Iedere maand, 20 minuten | Onderhoud opvragen en de ene genoemde handeling afronden | Projectverantwoordelijke | Geen verlopen onderdelen en geen losse aanpassingen |",
    "| Ieder kwartaal | Meting naast de nulmeting leggen, daarna uitbreiden, bijstellen of stoppen | Taakeigenaar | Het besluit staat in het logboek |",
    "| Vóór een herzieningsdatum | Vakproef herhalen en de werkwijze opnieuw bevestigen | Vakspecialist | De nieuwe datum is vastgelegd |",
    "| Bij een nieuwe collega of rol | [Startpagina](../START.md) doorlopen en maprechten controleren | Leidinggevende | De eerste vraag geeft een bruikbaar concept |",
    "| Bij een nieuwe pakketversie | Wijziging eerst op een kopie van deze map proberen | Projectverantwoordelijke | De vakproeven slagen op de kopie |",
    "",
    "## Eerstvolgende herzieningen",
    ...(dates.length
      ? dates.map((d) => "- " + d.date + " · " + line(d.what))
      : ["Geen datums bekend. Spreek met de eigenaar een eerste herziening af."]),
    "",
    "## Wat het oplevert",
    ...tasks.map((t) => {
      const m = p.work?.[t.name]?.measure;
      if (!m) return "- " + t.name + " · nog geen nulmeting";
      const last = [...(m.results || [])].sort((a, b) => (a.date < b.date ? -1 : 1)).at(-1);
      return (
        "- " +
        t.name +
        " · " +
        line(m.name) +
        ", vooraf " +
        m.before +
        ", doel " +
        m.target +
        (last
          ? ", gemeten " + last.value + " op " + last.date + " over " + last.samples + " keer"
          : ", nog niet gemeten") +
        " (" +
        line(m.unit) +
        ")"
      );
    }),
  ].join("\n");
  const list = (rows, none) =>
    rows?.length
      ? rows.map((r) => "- **" + line(r.task) + "** · " + line(r.why))
      : [none];
  files["beheer/kansen.md"] = [
    "# Kansen en grenzen",
    "",
    "Bovenaan staat de volgende kans. Pak er één tegelijk op, nadat de vorige aantoonbaar werkt.",
    "",
    "## Later",
    ...list(p.later, "Nog geen kansen vastgelegd. Vraag bij het volgende onderhoud welk werk steeds blijft liggen."),
    "",
    "## Bewust buiten deze omgeving",
    ...list(p.excluded, "Nog geen uitsluitingen vastgelegd."),
  ].join("\n");
  files["beheer/waarborgen.md"] = [
    "# Hoe de regels bewaakt worden",
    "",
    "| Regel | Bewaakt door | Signaal | Beslist |",
    "| --- | --- | --- | --- |",
    "| Een wijziging gebeurt alleen met actueel akkoord | Techniek. De voorstelcode vervalt bij iedere verandering | Het voorstel wordt geweigerd | Eigenaar |",
    "| Een aangepaste instructie wordt niet ongemerkt gebruikt | Techniek. Ieder bestand heeft een controlegetal | De taak stopt en meldt het bestand | Eigenaar |",
    "| Een verlopen werkwijze of bron draagt geen conclusie | Techniek. Datum en status worden per opdracht gecontroleerd | De taak stopt | Vakspecialist |",
    "| Iedere wijziging is terug te draaien | Techniek. De vorige stand staat in `beheer/versies/` | Herstel toont de verschillen vooraf | Eigenaar |",
    "| Het logboek wordt alleen aangevuld | Techniek. Een gewijzigd begin wordt herkend | De controle meldt het logboek | Eigenaar |",
    "| Geen actie naar buiten zonder akkoord | Afspraak voor iedere agent. In Claude Code vraagt de instelling in `.claude/settings.json` daarnaast toestemming voor koppelingen en webverzoeken | Een toestemmingsvraag | Taakeigenaar |",
    "| Alleen toegestane gegevens worden gebruikt | Afspraak in [gegevensgebruik](../kennis/gebruik.md) | De agent vraagt om toestemming | Eigenaar |",
    "| Alleen de juiste mensen kunnen deze map openen | Mens. De organisatie stelt maprechten in en test ze | Een toegangsproef met een account zonder rechten | Systeembeheerder |",
    "| De inhoud klopt vakinhoudelijk | Mens. Iemand anders dan de uitvoerder beoordeelt de vakproef | Een afgekeurde proef houdt de taak tegen | Vakspecialist |",
    "",
    "De technische controles werken als de agent het Fourell-startpakket gebruikt. Leest een agent de bestanden rechtstreeks, dan zijn het afspraken en blijft controle door een mens nodig.",
  ].join("\n");
  files[".claude/settings.json"] = JSON.stringify(
    {
      permissions: {
        ask: ["mcp__*", "WebFetch", "WebSearch"],
        deny: ["Read(./.env)", "Read(./.env.*)"],
      },
    },
    null,
    2,
  );
  return { files, next: dates[0]?.date };
}
module.exports = { DESKTOP, line, stored, reviews, pages, slug };
