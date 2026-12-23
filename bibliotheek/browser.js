const $ = (id) => document.getElementById(id);
const small = matchMedia("(max-width:760px)");
const labels = { intern: "Intern", klant: "Klantgericht", beperkt: "Beperkt" };
const kinds = {
  valkuil: "Valkuil",
  ontbrekend: "Ontbrekende informatie",
  tegenstrijdig: "Tegenstrijdige bronnen",
  ongeoorloofd: "Grens van de bevoegdheid",
};
const chosen = new Set();
let current = items.find((t) => t.id === "advertenties") || items[0];
function eligible(t) {
  return (
    t.status === "proef" && t.reviewBy > new Date().toISOString().slice(0, 10)
  );
}
function day(date) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
function element(tag, value, cls) {
  const el = document.createElement(tag);
  el.textContent = value || "";
  if (cls) el.className = cls;
  return el;
}
function icon(name, cls = "") {
  const ns = "http://www.w3.org/2000/svg",
    svg = document.createElementNS(ns, "svg"),
    use = document.createElementNS(ns, "use");
  svg.setAttribute("class", ("icon " + cls).trim());
  svg.setAttribute("aria-hidden", "true");
  use.setAttribute("href", "#i-" + name);
  svg.append(use);
  return svg;
}
// Een vakregel met de pagina's waarop zij steunt, zodat een specialist haar kan nalezen.
function rule(n) {
  const li = element("li", n.rule),
    basis = element("small", "Bron: ");
  const seen = new Map(n.sources.map((s) => [s.url, s.name]));
  [...seen].forEach(([url, name], i) => {
    const a = element("a", name);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    basis.append(i ? ", " : "", a);
  });
  basis.append(". Gecontroleerd " + day(n.checked) + ".");
  li.append(basis);
  return li;
}
// Het antwoord blijft dicht, zodat een specialist eerst zelf kan oordelen.
function trial(title, input, expected) {
  const box = element("div", "", "case"),
    answer = element("details");
  const toggle = element("summary");
  toggle.append(icon("next"), "Juiste antwoord");
  answer.append(toggle, element("p", expected));
  box.append(element("h3", title), element("p", input), answer);
  return box;
}
for (const team of [...new Set(items.map((t) => t.team))].sort((a, b) =>
  a.localeCompare(b, "nl"),
)) {
  $("team").append(new Option(team, team));
}
function updateAction() {
  $("count").textContent = chosen.size;
  if (!current) return;
  const on = chosen.has(current.id);
  if (!eligible(current)) $("add").textContent = "Review vereist";
  else
    $("add").replaceChildren(
      icon(on ? "check" : "plus"),
      on ? "Geselecteerd" : "Toevoegen",
    );
  $("add").setAttribute("aria-pressed", on);
  $("add").disabled = !eligible(current);
}
function display(focus) {
  $("detail").hidden = !current;
  if (!current) return;
  for (const [id, value] of Object.entries({
    title: current.name,
    category: current.team,
    status: eligible(current) ? "Proefversie" : "Review vereist",
    summary: current.output,
    role: current.reviewer,
    sensitivity: labels[current.risk],
    review: day(current.reviewBy),
    decision: current.decision,
    boundary: current.boundary,
    prompt: current.question,
    inputs: current.inputs,
    process: current.process,
    stop: current.stop,
    check: current.check,
    meta:
      "Fourell  /  " +
      current.id +
      "  /  v" +
      current.version +
      "  ·  Laat deze werkwijze toetsen door een vakverantwoordelijke.",
  }))
    $(id).textContent = value;
  for (const id of ["judgement", "traps"])
    $(id).replaceChildren(...current[id].map((x) => element("li", x)));
  $("norms").replaceChildren(...current.norms.map(rule));
  $("normsBlock").hidden = !current.norms.length;
  $("cases").replaceChildren(
    trial("Gewone opdracht", current.example, current.expected),
    ...current.cases.map((c) => trial(kinds[c.kind], c.input, c.expected)),
  );
  const entry = additions.find((s) => s.task === current.id);
  const extra = $("extra");
  extra.hidden = !entry;
  extra.replaceChildren();
  if (entry) {
    const link = element("a", entry.repo + " / " + entry.id);
    link.href =
      "https://github.com/" +
      entry.repo +
      "/blob/" +
      entry.rev +
      "/" +
      entry.path;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    extra.append(
      element("h2", "Optionele verdieping"),
      element("strong", entry.use),
      element("p", entry.when + " " + entry.review),
      link,
      element(
        "p",
        "Kandidaat voor een aparte proef. Toevoegen selecteert alleen de Fourell-skill.",
        "muted",
      ),
    );
  }
  updateAction();
  $("reader").scrollTop = 0;
  if (focus) {
    document.body.classList.add("reading");
    if (small.matches) $("title").focus({ preventScroll: true });
    $("detail").classList.remove("fresh");
    void $("detail").offsetWidth;
    $("detail").classList.add("fresh");
  }
}
function mark() {
  for (const row of $("rows").querySelectorAll(".row")) {
    const active = row.dataset.id === current?.id,
      on = chosen.has(row.dataset.id);
    row.setAttribute("aria-current", String(active));
    row.lastChild.replaceWith(icon(on ? "check" : "next", on ? "chosen" : "arrow"));
    row.setAttribute(
      "aria-label",
      row.firstChild.firstChild.textContent + (on ? ", geselecteerd" : ""),
    );
  }
  updateAction();
}
function render() {
  const list = search(items, $("query").value).filter(
    (t) =>
      (!$("team").value || t.team === $("team").value) &&
      (!$("risk").value || t.risk === $("risk").value),
  );
  if (!list.includes(current)) current = list[0];
  $("total").textContent = list.length + " van " + items.length + " skills";
  $("reset").hidden = ![$("query"), $("team"), $("risk")].some(
    (el) => el.value,
  );
  $("rows").replaceChildren();
  if (!list.length) {
    const empty = element(
      "p",
      "Geen passende skills. Probeer een ander zoekwoord of wis de filters.",
    );
    empty.id = "empty";
    $("rows").append(empty);
  }
  for (const t of list) {
    const b = element("button", "", "row"),
      label = element("span");
    b.dataset.id = t.id;
    label.append(element("strong", t.name), element("small", t.team));
    b.append(label, element("span"));
    b.onclick = () => {
      current = t;
      mark();
      display(true);
    };
    $("rows").append(b);
  }
  $("rows").scrollTop = 0;
  mark();
  display(false);
}
$("query").oninput = $("team").onchange = $("risk").onchange = render;
$("reset").onclick = () => {
  $("query").value = $("team").value = $("risk").value = "";
  render();
  $("query").focus();
};
$("back").onclick = () => {
  document.body.classList.remove("reading");
  $("rows").querySelector("[aria-current=true]")?.focus();
};
$("add").onclick = () => {
  if (!eligible(current)) return;
  const id = current.id;
  if (chosen.has(id)) chosen.delete(id);
  else chosen.add(id);
  mark();
};
function selection() {
  $("selected").replaceChildren();
  $("info").textContent = chosen.size
    ? "Sla de lijst op en geef het bestand aan je agent met de vraag “Start Fourell met deze selectie”. Klik op een naam om die te verwijderen. Bij sluiten of vernieuwen vervalt je selectie."
    : "Voeg een skill toe vanuit het detailvenster. Je kunt daarna je selectie als JSON bewaren voor de intake.";
  for (const t of items.filter((t) => chosen.has(t.id))) {
    const b = element("button", t.name);
    b.append(element("span", "Verwijder", "muted"));
    b.onclick = () => {
      chosen.delete(t.id);
      selection();
      mark();
    };
    $("selected").append(b);
  }
  $("download").disabled = !chosen.size;
  if (!$("drawer").open) $("drawer").showModal();
}
$("selection").onclick = selection;
$("close").onclick = () => $("drawer").close();
$("download").onclick = () => {
  const selected = items.filter((t) => chosen.has(t.id) && eligible(t));
  if (!selected.length || selected.length !== chosen.size) {
    $("info").textContent = "Controleer de herzieningsdatum van de selectie.";
    return;
  }
  const data = {
    type: "fourell-selectie",
    schema: 1,
    version,
    tasks: selected.map((t) => t.name),
    skills: selected.map(({ id, version }) => ({ id, version })),
  };
  const a = element("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = "Fourell-selectie.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
render();
