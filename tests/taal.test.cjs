const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { wipe } = require("../pakket/bestand.cjs");
const { catalog } = require("..");
const { options, prepare } = require("../pakket/werk.cjs");
const { propose, apply } = require("../pakket/cli.cjs");
const all = catalog.map((t) => ({ task: t.name, id: t.id }));
const route = (q) => options(all, q).map((t) => t.id);

test("Medewerkerstaal leidt naar de bedoelde taak", () => {
  for (const [vraag, id] of Object.entries({
    "Kun je offertes vergelijken van drie leveranciers voor dozen?": "leveranciersselectie",
    "Deze klant wil korting op de offerte, kan dat?": "offertes",
    "Er is een klacht binnen over een te late levering": "klantvragen",
    "Wie werkt er zaterdag in de late dienst?": "personeelsplanning",
    "Het huurcontract loopt af, wanneer moeten we opzeggen?": "contractbeheer",
    "We hebben 40 stuks geteld en het systeem zegt 52 op voorraad": "voorraadbeheer",
    "De website lag eruit vanochtend, hoe kwam dat?": "incidentanalyse",
    "Maak een inwerkplan voor onze nieuwe collega": "onboarding",
    "Kunnen we vrijdag live zetten met de nieuwe versie?": "releasebeoordeling",
    "Is de splittest van de bestelknop significant?": "experimentanalyse",
    "Schrijf een LinkedIn bericht over onze open dag": "social-media",
    "Hebben we volgende maand genoeg geld op de rekening voor de lonen?": "liquiditeitsplanning",
    "Welke zoekwoorden missen we op de productpagina?": null,
    "Kun je me even helpen?": null,
    "Wat eten we vanavond?": null,
  })) {
    const found = route(vraag);
    if (id) assert.deepEqual(found, [id], vraag);
    else assert.notEqual(found.length, 1, vraag + " → " + found);
  }
});

test("Een langere term wint van een kortere term op dezelfde woorden", () => {
  assert.deepEqual(route("offertes vergelijken"), ["leveranciersselectie"]);
  assert.deepEqual(route("voorjaarscampagne"), ["advertenties"]);
  assert.deepEqual(route("factuur en campagne vergelijken").sort(), ["advertenties", "boekhouding"]);
});

test("Begrippen van het bedrijf gaan alleen mee als ze in de vraag staan", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "é Fourell taal "));
  t.after(() => wipe(dir));
  const p = structuredClone(require("../setup/voorbeeld.json"));
  p.sources[0].status = p.claims[0].status = "bevestigd";
  p.sources[0].review = "2099-01-01";
  p.glossary = [
    { term: "groene lijst", meaning: "Campagnes met vrijgegeven budget.", owner: "Campagneleider" },
    { term: "klapper", meaning: "Boeking boven €10.000.", owner: "Controller" },
  ];
  apply(dir, p, propose(dir, p).id);
  const met = prepare(dir, { vraag: "Welke campagne van de groene lijst kost het meest per verkoop?" });
  assert.deepEqual(met.begrippen, { "groene lijst": "Campagnes met vrijgegeven budget." });
  const zonder = prepare(dir, { vraag: "Welke campagne kost het meest per verkoop?" });
  assert.equal(zonder.begrippen, undefined);
  assert.doesNotMatch(JSON.stringify(met), /klapper/);
});
