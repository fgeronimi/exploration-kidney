// Assemble le site statique servi par GitHub Pages depuis docs/ : la page de la dialyse
// (reconstruite d'abord), la page des sources rendue depuis references/sources.md, et
// .nojekyll pour que Pages serve les fichiers tels quels.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "docs");

execFileSync(process.execPath, [join(root, "figures/dialyse/build.mjs")], { cwd: join(root, "figures/dialyse"), stdio: "inherit" });

// Tant que la relecture médicale n'est pas faite, le site le dit et renvoie aux sources.
const LEGEND = "Schémas simplifiés, chiffres indicatifs pour un adulte.";
let page = readFileSync(join(root, "figures/dialyse/dialyse.html"), "utf8");
if (!page.includes(LEGEND)) throw new Error("légende introuvable dans dialyse.html : mettre à jour site/build.mjs");
page = page.replace(LEGEND, `${LEGEND} <a href="sources.html">Sources des chiffres</a>, en cours de relecture médicale.`);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/\*([^*]+)\*/g, "<i>$1</i>");

// Juste ce que sources.md utilise : titres, paragraphes, listes, tableaux.
function markdown(md) {
  const out = [];
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; ) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    const h = l.match(/^(#{1,3}) (.*)/);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (l.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++]);
      const cells = (r) => r.slice(1, -1).split("|").map((c) => inline(c.trim()));
      const [head, , ...body] = rows;
      out.push(`<div class="table"><table><thead><tr>${cells(head).map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (l.startsWith("- ")) {
      const items = [];
      while (i < lines.length && (lines[i].startsWith("- ") || lines[i].startsWith("  "))) {
        if (lines[i].startsWith("- ")) items.push(lines[i].slice(2));
        else items[items.length - 1] += " " + lines[i].trim();
        i++;
      }
      out.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||- )/.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}

const sources = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sources des chiffres · Comment marche la dialyse</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Outfit:wght@500&display=swap" rel="stylesheet">
<style>
body { margin:0; background:#f7f6f2; color:#0b1022; font:16px/1.6 Inter,system-ui,sans-serif; letter-spacing:-.015em; }
main { max-width:960px; margin:0 auto; padding:48px 24px 64px; }
h1, h2 { font-family:Outfit,Inter,sans-serif; font-weight:500; letter-spacing:-.025em; }
h1 { font-size:clamp(32px,5vw,48px); line-height:1.05; margin:16px 0 20px; }
h2 { font-size:24px; margin:40px 0 12px; }
p, li { color:#3d414d; }
a { color:inherit; }
.back { font-size:14px; color:#6b6f7b; }
.table { overflow-x:auto; }
table { border-collapse:collapse; width:100%; font-size:14px; }
th, td { text-align:left; vertical-align:top; padding:8px 10px; border-bottom:1px solid #d9d7d0; }
th { font-weight:600; }
td:last-child { white-space:nowrap; }
code { font-size:.9em; background:#ecebe5; padding:1px 4px; border-radius:3px; }
</style>
</head>
<body>
<main>
<a class="back" href="./">← Retour à la page</a>
${markdown(readFileSync(join(root, "references/sources.md"), "utf8"))}
</main>
</body>
</html>`;

rmSync(docs, { recursive: true, force: true });
mkdirSync(docs);
writeFileSync(join(docs, "index.html"), page);
writeFileSync(join(docs, "sources.html"), sources);
writeFileSync(join(docs, ".nojekyll"), "");
console.log("wrote docs/ (index.html, sources.html, .nojekyll)");
