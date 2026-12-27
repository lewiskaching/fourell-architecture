const fs = require("node:fs");
const path = require("node:path");

// Eén bewaakte route naar klantbestanden. Registerpaden zijn klantinvoer en worden nooit vertrouwd.
function parts(name) {
  const list = String(name).split("/");
  if (list.some((x) => !/^\.?[a-z0-9_-]+(?:\.(?:md|mdc|json))?$/i.test(x)))
    throw Error("Ongeldig pad.");
  return list;
}
function read(root, name, max = 1024 * 1024) {
  const list = parts(name),
    leaf = list.pop();
  let here = root;
  for (const part of list) {
    here = path.join(here, part);
    if (!fs.lstatSync(here).isDirectory()) throw Error("Geen gewone map.");
  }
  here = path.join(here, leaf);
  const st = fs.lstatSync(here);
  if (!st.isFile() || st.nlink !== 1 || st.size > max)
    throw Error("Geen klein lokaal bestand.");
  return fs.readFileSync(here, "utf8").replace(/^\uFEFF/, "").replace(/\r/g, "");
}
function peek(root, name) {
  try {
    return read(root, name);
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
// Windows PowerShell 5 bewaart uitvoer als UTF-16.
const decode = (raw) =>
  raw.toString(raw[0] === 0xff && raw[1] === 0xfe ? "utf16le" : "utf8").replace(/^\uFEFF/, "").replace(/\r/g, "");
// Maakt ontbrekende mappen en weigert koppelingen onderweg.
function place(root, name) {
  const list = parts(name),
    leaf = list.pop();
  let base = root;
  for (const part of list) {
    base = path.join(base, part);
    if (!fs.existsSync(base)) fs.mkdirSync(base, { mode: 0o700 });
    if (!fs.lstatSync(base).isDirectory() || fs.realpathSync(base) !== base)
      throw Error("Afwijkende map of koppeling");
  }
  return path.join(base, leaf);
}
// Vervangt in één stap, zodat een onderbreking nooit een half bestand achterlaat.
function put(root, name, body) {
  const dest = place(root, name),
    temp = dest + ".nieuw";
  let mode = 0o600;
  if (fs.existsSync(dest)) {
    read(root, name);
    mode = fs.statSync(dest).mode & 0o777;
  }
  try {
    fs.writeFileSync(temp, body, { flag: "wx", mode });
    fs.renameSync(temp, dest);
  } catch (e) {
    if (e.code !== "EEXIST") drop(temp);
    throw e;
  }
  if (fs.readFileSync(dest, "utf8") !== body)
    throw Error("Controle na schrijven mislukt");
}
// Bij een pad met een accent wist fs.rmSync op Windows soms niets, zonder fout, en stopt fs.cpSync het programma.
// Deze werken overal. Een koppeling wordt zelf gewist, nooit wat erachter zit.
// Eén bestand. Een map geeft een fout, zodat een verkeerde naam nooit meer wist dan bedoeld.
function drop(at) {
  try {
    fs.unlinkSync(at);
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
}
// Een hele map. Alleen voor een tijdelijke map die dit programma zelf heeft gemaakt.
function wipe(at) {
  if (!fs.lstatSync(at, { throwIfNoEntry: false })?.isDirectory()) return drop(at);
  for (const n of fs.readdirSync(at)) wipe(path.join(at, n));
  fs.rmdirSync(at);
}
function copy(from, to) {
  if (!fs.statSync(from).isDirectory()) return fs.copyFileSync(from, to);
  fs.mkdirSync(to, { recursive: true });
  for (const n of fs.readdirSync(from)) copy(path.join(from, n), path.join(to, n));
}
module.exports = { read, peek, decode, place, put, drop, wipe, copy };
