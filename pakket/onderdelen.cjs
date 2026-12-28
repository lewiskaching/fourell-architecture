// Teksten die een klantmap zichzelf laten uitleggen en onderhouden. Geen bestandsacties.
const { catalog, slug, claimTasks, literal, realDate } = require("./scope.cjs");
const profileFields = require("./profile.json");
// De enige instellingen die het pakket zelf in een klantmap zet. Zie instellingen/claude.md.
const SETTINGS = {
  permissions: {
    ask: ["mcp__*", "WebFetch", "WebSearch"],
    deny: ["Read(./.env)", "Read(./.env.*)"],
  },
};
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
    "architecture",
    "name",
    "date",
    "access",
    "website",
    "brands",
    "about",
    "policy",
    "closing",
    ...profileFields.map(([k]) => k),
  ])
    if (p[k] !== undefined) out[k] = p[k];
  // Welke vragen zijn gesteld, telt alleen tijdens het interview.
  if (out.architecture) {
    const { asked, ...rest } = out.architecture;
    out.architecture = rest;
  }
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
    examples: (p.examples || []).filter((e) => names.includes(e.task)),
    later: p.later || [],
    excluded: p.excluded || [],
  };
}
// Een aangekondigde verandering komt twee maanden vooraf in beeld. Dan is er nog tijd om de map aan te passen.
function planned(p) {
  const a = p.architecture || {},
    early = (d) => new Date(Date.parse(d) - 60 * 86400000).toISOString().slice(0, 10);
  return [
    ...(realDate(a.continuity?.review) ? [{ id: "blauwdruk", what: "Blauwdruk", date: a.continuity.review }] : []),
    ...(a.changes || [])
      .filter((c) => realDate(c.when))
      .map((c) => ({
        id: "verandering",
        what: "Verandering: " + c.what,
        date: early(c.when) > (p.date || "") ? early(c.when) : c.when,
      })),
  ];
}
// Wat de AI nog niet kon, is over een kwartaal een nieuwe poging waard. Modellen worden beter.
const again = (r) => new Date(Date.parse(r.tried) + 92 * 86400000).toISOString().slice(0, 10);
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
    ...tasks
      .filter((t) => !catalog.includes(t) && realDate(t.review))
      .map((t) => ({ id: slug(t.name), what: t.name, date: t.review })),
    ...sources.map((s) => ({ id: s.id, what: "Bron " + s.id, date: s.review })),
    ...planned(p),
  ].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
function pages(p, tasks, report) {
  const care = p.architecture?.continuity || {},
    keeper = care.owner ? line(care.owner) + (care.deputy ? ", of anders " + line(care.deputy) : "") : "Projectverantwoordelijke";
  const dates = reviews(p, tasks, report.sources),
    files = {};
  files["START.md"] = [
    "# Aan de slag",
    "",
    "Open deze map in je AI-agent en stel je vraag zoals je die aan een ervaren collega zou stellen. Eén zin is genoeg. De agent vult de rest aan en zegt wat hij heeft aangenomen.",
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
    "Ben je nieuw, lees dan eerst [hoe het bedrijf werkt](kennis/architectuur.md). Per team staat alles in [het teamoverzicht](teams/_index.md).",
    "",
    "## Zo haal je er het meeste uit",
    "- Noem het besluit dat je moet nemen en voor wie het resultaat is.",
    "- Vraag om tegenspraak. “Wat zie ik over het hoofd?” levert vaak het meeste op.",
    "- Is iets precies goed, zeg dan “gebruik dit voortaan als voorbeeld” en wat er wel en niet van overgenomen mag worden.",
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
    "| Iedere maand, 20 minuten | Onderhoud opvragen en de ene genoemde handeling afronden | " + keeper + " | Geen verlopen onderdelen en geen losse aanpassingen |",
    "| Ieder kwartaal | Meting naast de nulmeting leggen, daarna uitbreiden, bijstellen of stoppen | Taakeigenaar | Het besluit staat in het logboek |",
    "| Vóór een herzieningsdatum | Vakproef herhalen en de werkwijze opnieuw bevestigen | Vakspecialist | De nieuwe datum is vastgelegd |",
    "| Bij een nieuwe collega of rol | [Startpagina](../START.md) doorlopen en maprechten controleren | Leidinggevende | De eerste vraag geeft een bruikbaar concept |",
    "| Ieder jaar | Een reservekopie terugzetten op een andere plek en haar openen | " + keeper + " | De teruggezette map beantwoordt een gewone vraag |",
    "| Vóór vertrek of lang verlof van een vakspecialist | Diens kennis als les of vaste regel vastleggen | Leidinggevende | De vervanger krijgt met de map hetzelfde antwoord |",
    "| Bij een verandering in het bedrijf | Eerst [de blauwdruk](../kennis/architectuur.md) bijwerken, daarna de taken | " + keeper + " | De keuze en de reden staan in de blauwdruk |",
    "| Bij een nieuw AI-model | Vakproeven herhalen, opnieuw proberen wat [eerder niet lukte](kansen.md) en werkinstructies schrappen die niets meer toevoegen | " + keeper + " | De vakproeven slagen en stopregels en bevoegdheden staan er nog |",
    "| Bij een nieuwe pakketversie | Wijziging eerst op een kopie van deze map proberen | " + keeper + " | De vakproeven slagen op de kopie |",
    "",
    "## Vanzelf laten starten",
    "Kan je AI-programma een taak plannen op deze computer, laat het dan iedere week deze opdracht uitvoeren vanuit deze map. Zet de stand op eerst vragen. Dan kan er zonder jou niets veranderen. Kan je programma dit niet, dan werkt een herinnering in je agenda net zo goed.",
    "> Doe het onderhoud zonder toezicht, zoals beheer/CONTEXT.md beschrijft. Meld in hooguit vijf regels wat aandacht vraagt en doe één voorstel. Is er niets, zeg dan alleen dat alles actueel is.",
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
        (m.before ?? "niet gemeten") +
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
      ? rows.map((r) => "- **" + line(r.task) + "** · " + line(r.why) + (r.tried ? " Niet gelukt op " + r.tried + ", opnieuw proberen vanaf " + again(r) + "." : ""))
      : [none];
  files["beheer/kansen.md"] = [
    "# Kansen en grenzen",
    "",
    "Bovenaan staat de volgende kans. Pak er één tegelijk op, nadat de vorige aantoonbaar werkt. Lukte iets nog niet, probeer het na een kwartaal of bij een nieuw AI-model opnieuw.",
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
  files[".claude/settings.json"] = JSON.stringify(SETTINGS, null, 2);
  return { files, next: dates[0]?.date };
}
module.exports = { SETTINGS, line, stored, reviews, again, pages, slug };
