// Lists every English text the app shows, and checks src/i18n/*.json against it.
//   node scripts/app-text.mjs          -> report missing and unused translations
//   node scripts/app-text.mjs --list   -> print the texts
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ts = createRequire(import.meta.url)("typescript");
const { build } = createRequire(path.join(root, "node_modules/vite/package.json"))("esbuild");
const found = new Set();
const add = (s) => s && found.add(s);

// 1. Text inside t(...) in the code
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
for (const f of walk(path.join(root, "src"))) {
  const sf = ts.createSourceFile(f, fs.readFileSync(f, "utf8"), 99, true, f.endsWith("x") ? 4 : 3);
  const literals = (n) => { if (ts.isStringLiteralLike(n)) add(n.text); else if (ts.isConditionalExpression(n)) { literals(n.whenTrue); literals(n.whenFalse); } else if (ts.isParenthesizedExpression(n)) literals(n.expression); };
  const visit = (n) => { if (ts.isCallExpression(n) && n.expression.getText() === "t" && n.arguments[0]) literals(n.arguments[0]); ts.forEachChild(n, visit); };
  visit(sf);
}
// 2. Text in lists and data files, translated where it is shown
const tmp = path.join(root, "node_modules/.app-text.mjs");
fs.mkdirSync(path.dirname(tmp), { recursive: true });
await build({
  stdin: { contents: `export * from "./src/data/departments"; export * from "./src/data/hospitals"; export * from "./src/data/numbers"; export * from "./src/data/nhis-guide"; export { PHRASES } from "../api/src/triage/phrases";`, resolveDir: root, loader: "ts" },
  bundle: true, format: "esm", platform: "node", outfile: tmp, logLevel: "error",
  plugins: [{ name: "no-icons", setup: (b) => { b.onResolve({ filter: /^lucide-react$/ }, () => ({ path: "x", namespace: "x" })); b.onLoad({ filter: /.*/, namespace: "x" }, () => ({ contents: "module.exports = {}" })); } }],
});
const d = await import(pathToFileURL(tmp).href);
fs.rmSync(tmp);
Object.values(d.DEPTS).forEach((x) => add(x.en));
Object.values(d.TOPICS).forEach((x) => [x.label, x.advice, x.ask, x.emergency].forEach(add));
Object.values(d.EMERGENCIES).forEach(add);
Object.values(d.SOURCES).forEach(add);
d.HOSPITALS.forEach((h) => { h.languages.forEach(add); h.desks.forEach((x) => x.note?.split(", ").forEach(add)); });
[...d.EMERGENCY_LINES, ...d.INSURANCE_LINES, ...d.INTERPRETER_LINES].forEach((l) => { add(l.name); add(l.about); });
d.GUIDE_SECTIONS.forEach((s) => { add(s.title); add(s.desc); s.items.forEach((i) => [i.q, i.intro, ...(i.bullets ?? []), ...(i.numbered ?? [])].forEach(add)); });
d.PHRASES.forEach((g) => { add(g.label); g.items.forEach((p) => add(p.en)); });
// Constant lists at the top of pages: every label, title and description
for (const f of walk(path.join(root, "src"))) {
  const sf = ts.createSourceFile(f, fs.readFileSync(f, "utf8"), 99, true, f.endsWith("x") ? 4 : 3);
  for (const st of sf.statements) if (ts.isVariableStatement(st)) for (const v of st.declarationList.declarations) {
    if (!["TABS", "QUICK_LINKS", "STARTERS", "HELLO", "KIND", "PLACES", "CATEGORIES", "SEVERITY"].includes(v.name.getText())) continue;
    const visit = (n) => { if (ts.isStringLiteral(n) && /^[A-Z1]/.test(n.text)) add(n.text); ts.forEachChild(n, visit); };
    visit(v.initializer);
  }
}
["Blood pressure", "Heart rate", "Temperature", "Oxygen", "Height", "Weight", "BMI", "Name", "Date of birth", "Nationality", "Blood type", "Allergies", "Medicine", "Conditions", "NHIS number", "Emergency contact", "Mon-Fri"].forEach(add); // rows built inside My Health and Clinics
["", "SOS", "Main"].forEach((s) => found.delete(s));
const all = [...found];
if (process.argv.includes("--list")) console.log(JSON.stringify(all));
else {
  let bad = 0;
  for (const f of fs.readdirSync(path.join(root, "src/i18n"))) {
    const words = JSON.parse(fs.readFileSync(path.join(root, "src/i18n", f), "utf8"));
    const missing = all.filter((s) => !words[s]);
    const unused = Object.keys(words).filter((s) => !found.has(s));
    const broken = all.filter((s) => words[s] && (s.match(/\{\w+\}/g) ?? []).some((v) => !words[s].includes(v)));
    bad += missing.length + broken.length;
    console.log(`${f}: ${all.length - missing.length}/${all.length}`, { missing, unused, broken });
  }
  process.exit(bad ? 1 : 0);
}
