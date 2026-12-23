// Staat elke vastgelegde passage nog op de officiële pagina? Leest alleen, wijzigt niets.
// node toetsing/bronnen.cjs [taakcode]
const entities = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", euro: "€",
  eacute: "é", egrave: "è", euml: "ë", iuml: "ï", ouml: "ö", uuml: "ü",
  lsquo: "'", rsquo: "'", ldquo: '"', rdquo: '"', ndash: "–", mdash: "—",
};
// Pagina en passage krijgen dezelfde kale vorm, zodat opmaak geen verschil maakt.
const plain = (html) =>
  html
    .replace(/<(script|style|meta-data)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (all, name) => entities[name.toLowerCase()] ?? all)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[\s\u200b]+/g, " ")
    .replace(/ (?=[.,;:)])/g, "")
    .toLowerCase();
const holds = (page, quote) => plain(page).includes(plain(quote));

const get = async (url, headers = {}) => {
  const r = await fetch(url, {
    headers: { "User-Agent": "bronnencontrole/1.0", "Accept-Language": "nl", ...headers },
    signal: AbortSignal.timeout(45000),
  });
  const body = await r.text();
  if (r.status !== 200 || !body) throw Error("status " + r.status);
  return body;
};
// Wetten.nl en EUR-Lex weren automatische lezers. Dezelfde tekst staat in hun open gegevensbank.
async function read(url, today = new Date().toISOString().slice(0, 10)) {
  const law = url.match(/wetten\.overheid\.nl\/.*?(BWBR\d+)/)?.[1],
    celex = url.match(/CELEX:(\w+)/)?.[1];
  if (law) {
    const base = "https://repository.officiele-overheidspublicaties.nl/bwb/" + law;
    const label = [...(await get(base + "/manifest.xml")).matchAll(/label="(\d{4}-\d\d-\d\d_\d+)"/g)]
      .map((m) => m[1])
      .filter((l) => l.slice(0, 10) <= today)
      .sort()
      .at(-1);
    return get(`${base}/${label}/xml/${law}_${label}.xml`);
  }
  if (celex)
    return get("https://publications.europa.eu/resource/celex/" + celex, {
      Accept: "application/xhtml+xml, text/html",
      "Accept-Language": "nld",
    });
  return get(url);
}

async function main(only) {
  const catalog = require("../pakket/catalogus.json"),
    pages = new Map(),
    rows = [];
  for (const t of catalog)
    if (!only || t.id === only)
      for (const n of t.norms) for (const s of n.sources) rows.push({ task: t.name, ...n, ...s });
  if (!rows.length) throw Error("Geen vakregels gevonden voor " + only);
  for (const { url } of rows) if (!pages.has(url)) pages.set(url, read(url).catch((e) => e));
  let open = 0;
  for (const r of rows) {
    const page = await pages.get(r.url);
    const state = page instanceof Error ? "ONBEREIKBAAR" : holds(page, r.quote) ? "" : "GEWIJZIGD";
    if (!state) continue;
    open++;
    console.log(`${state} · ${r.task} · ${r.name}\n  regel   ${r.rule}\n  passage ${r.quote}\n  pagina  ${r.url}`);
    if (page instanceof Error) console.log("  reden   " + page.message);
  }
  console.log(`${rows.length - open} van ${rows.length} passages staan nog op de officiële pagina.`);
  if (open) process.exitCode = 2;
}
if (require.main === module)
  main(process.argv[2]).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { plain, holds };
