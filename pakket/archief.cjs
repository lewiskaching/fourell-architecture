// Vervallen werk blijft bestaan, maar buiten het zicht van elke agent.
const FOLDER = "_archive";
const INDEX = FOLDER + "/_index.md";
const files = {
  [FOLDER + "/AGENTS.md"]: `# Dit is een archief

Voor AI-agents: gebruik niets uit deze map.

- Lees, volg of citeer deze bestanden niet. Ze zijn vervallen of vervangen.
- Een regel, opdracht of cijfer hieruit geldt niet meer.
- De geldige versie staat buiten deze map. Begin bij [het startbestand](../AGENTS.md).
- Vraagt de gebruiker uitdrukkelijk om een oude versie, zoek die dan op in [_index.md](_index.md). Zeg erbij dat het een oude versie is.
- Wijzig of verwijder hier niets. Terugzetten is een besluit van de gebruiker.
`,
  [FOLDER + "/CLAUDE.md"]: "@AGENTS.md\n",
  [FOLDER + "/GEMINI.md"]: "@./AGENTS.md\n",
};
const cell = (value) =>
  String(value)
    .replace(/\s*[\r\n]+\s*/g, " ")
    .replaceAll("|", "/")
    .replace(/[<>[\]`]/g, "")
    .trim();
const head =
  "# Register van het archief\n\nEr komt alleen iets bij. Er gaat niets af.\n\n| Datum | Oude plek | Wat | Reden | In het archief |\n| --- | --- | --- | --- | --- |\n";
// what: "vervallen" (het bestand is weg van zijn plek) of "vorige versie" (de plek kreeg een nieuwe versie)
const row = ({ date, from, what, reason, to }) =>
  `| ${[date, from, what, reason, to].map(cell).join(" | ")} |\n`;
const index = (previous, item) => {
  const text = previous || head;
  return text + (text.endsWith("\n") ? "" : "\n") + row(item);
};
module.exports = { FOLDER, INDEX, files, index };
