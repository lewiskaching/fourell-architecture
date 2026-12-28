#!/usr/bin/env node
// Does every official page still say what our skills say it says? Reads only, changes nothing.
//   node scripts/sources.cjs [skill ...]
const fs = require("node:fs"),
  path = require("node:path");
const { all } = require("./library.cjs");
const entities = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", euro: "€",
  eacute: "é", egrave: "è", euml: "ë", iuml: "ï", ouml: "ö", uuml: "ü",
  lsquo: "'", rsquo: "'", ldquo: '"', rdquo: '"', ndash: "–", mdash: "\u2014",
};
// Page and quote get the same bare form, so layout makes no difference.
const plain = (html) =>
  html
    .replace(/<(script|style|meta-data)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (whole, name) => entities[name.toLowerCase()] ?? whole)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[\s\u200b]+/g, " ")
    .replace(/ (?=[.,;:)])/g, "")
    .toLowerCase();
const holds = (page, quote) => plain(page).includes(plain(quote));

const get = async (url, headers = {}) => {
  if (/\.pdf($|\?)/i.test(url)) throw Error("a PDF, read it yourself");
  const r = await fetch(url, {
    headers: { "User-Agent": "source-check/1.0", "Accept-Language": "en, nl;q=0.8", ...headers },
    signal: AbortSignal.timeout(45000),
  });
  const body = await r.text();
  if (r.status !== 200 || !body) throw Error("status " + r.status);
  return body;
};
// Dutch and EU law sites refuse automatic readers. The same text is in their open databases.
async function read(url, quote, today = new Date().toISOString().slice(0, 10)) {
  const law = url.match(/wetten\.overheid\.nl\/.*?(BWBR\d+)/)?.[1],
    celex = url.match(/CELEX(?::|%3A)(\w+)/i)?.[1];
  if (law) {
    const base = "https://repository.officiele-overheidspublicaties.nl/bwb/" + law;
    const label = [...(await get(base + "/manifest.xml")).matchAll(/label="(\d{4}-\d\d-\d\d_\d+)"/g)]
      .map((m) => m[1])
      .filter((l) => l.slice(0, 10) <= today)
      .sort()
      .at(-1);
    return get(`${base}/${label}/xml/${law}_${label}.xml`);
  }
  if (celex) {
    let page;
    for (const lang of ["eng", "nld"]) {
      page = await get("https://publications.europa.eu/resource/celex/" + celex, { Accept: "application/xhtml+xml, text/html", "Accept-Language": lang });
      if (holds(page, quote)) break;
    }
    return page;
  }
  const page = await get(url);
  return holds(page, quote) ? page : get(url, { "Accept-Language": "nl" });
}

async function main(only) {
  const rows = all().flatMap(({ name }) => {
    const at = path.join(__dirname, "../skills", name, "evals/sources.json");
    return (!only.length || only.includes(name)) && fs.existsSync(at) ? JSON.parse(fs.readFileSync(at, "utf8")).map((s) => ({ name, ...s })) : [];
  });
  if (!rows.length) throw Error("No sources found for " + only);
  const states = await Promise.all(
    rows.map(async (r) => {
      try {
        return holds(await read(r.url, r.quote), r.quote) ? "" : "CHANGED";
      } catch (e) {
        return "UNREACHABLE (" + e.message + ")";
      }
    }),
  );
  rows.forEach((r, i) => states[i] && console.log(`${states[i]} · ${r.name}\n  rule   ${r.rule}\n  quote  ${r.quote}\n  page   ${r.url}`));
  const open = states.filter(Boolean).length;
  console.log(`${rows.length - open} of ${rows.length} passages are still on the official page.`);
  if (states.includes("CHANGED")) process.exitCode = 2;
}
if (require.main === module)
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { plain, holds };
