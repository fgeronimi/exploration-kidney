// Gabarit commun des pages : plans enchaînés, étapes cliquables, encarts soignant.

export const fr = (n, d = 0) => n.toLocaleString("fr-FR", { maximumFractionDigits: d });

export const C = {
  arterial: "#d0453f",
  venous: "#3f6fc4",
  cortex: "#efc3b5",
  capsule: "#a9625a",
  skin: "#f3ebe4",
  skinLine: "#cdbcad",
  water: "#5a9bd8",
  waste: "#8a5bb5",
  potassium: "#3c9a6a",
  dialysate: "#cfe6f4",
  dialysateLine: "#8cb9d6",
  machine: "#e9e6e1",
  machineLine: "#b8b2aa",
};

export const pin = (n, x, y) =>
  `<g class="pin" data-step="${n}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="Étape ${n}"><circle r="11"/><text y="4" text-anchor="middle">${n}</text></g>`;

// start = 0 : aucune étape ouverte au chargement (vue d'ensemble).
const stepsHtml = (steps, start = 1) =>
  `<ol class="steps">${steps
    .map(
      (s, n) =>
        `<li data-step="${n + 1}"${n + 1 === start ? ' class="on"' : ""}><button type="button"><span class="num">${n + 1}</span><span><b>${s.title}</b> · ${s.term}</span></button><div class="body"><p>${s.patient}</p>${s.pro ? `<details><summary>Pour le soignant</summary><p>${s.pro}</p></details>` : ""}</div></li>`,
    )
    .join("")}</ol>`;

// « Début | suite » : la suite du titre s'affiche en gris, comme une phrase qui continue.
const titleHtml = (t) => {
  const [a, b] = t.split(" | ");
  return b ? `${a} <span class="cont">${b}</span>` : a;
};
export const plainTitle = (t) => t.replace(" | ", " ");

// Deux versions d'un même bloc : le réel, et la métaphore de l'aquarium pour les enfants
// (plan.kid). Sans version enfant, le bloc est commun aux deux modes.
const both = (real, kid) => (kid === undefined || kid === real ? real : `<span class="m-real">${real}</span><span class="m-kid">${kid}</span>`);
const block = (real, kid) => (kid === undefined ? real : `<div class="m-real">${real}</div><div class="m-kid">${kid}</div>`);
const figsHtml = (figures) =>
  figures?.length ? `<div class="figs">${figures.map(([n, l, id]) => `<div><b${id ? ` data-fig="${id}"` : ""}>${n}</b><span>${l}</span></div>`).join("")}</div>` : "";
const bodyHtml = (p, start) => `${p.patient}
    ${p.steps ? stepsHtml(p.steps, start) : ""}
    ${figsHtml(p.figures)}`;

const planHtml = (plan, i) => {
  const kid = plan.kid ?? {};
  const kicker = both(plan.kicker ?? "", kid.kicker);
  return `
<section class="plan" id="${plan.id}" data-plan="${i}" data-start="${plan.start ?? 1}"${plan.branch ? ` data-branch="${plan.branch}"` : ""}>
  <header class="plan-head">
    ${kicker ? `<p class="kicker">${kicker}</p>` : ""}
    <h2>${both(titleHtml(plan.title), kid.title && titleHtml(kid.title))}</h2>
  </header>
  <div class="art">${block(plan.svg, kid.svg)}${block(plan.controls ?? "", kid.controls)}</div>
  <div class="text">
    ${block(bodyHtml(plan, plan.start), plan.kid && bodyHtml({ ...plan, figures: undefined, ...kid }, plan.start))}
    ${plan.pro ? `<details class="pro"><summary>Pour le soignant</summary>${plan.pro}</details>` : ""}
  </div>
  ${plan.footer ? `<div class="plan-foot">${plan.footer}</div>` : ""}
</section>`;
};

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Outfit:wght@400;500&display=swap" rel="stylesheet">`;

const CSS = `
:root { --ink:#0b1022; --muted:#6b6f7b; --soft:#a9acb5; --line:#d9d7d0; --page:#f7f6f2; --card:#ffffff; --accent:var(--ink); --split:50%; }
* { box-sizing: border-box; }
html { scroll-behavior:smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior:auto; } }
body { margin:0; background:var(--page); transition:background-color .6s; color:var(--ink); letter-spacing:-.015em; font:17px/1.6 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
main { max-width:1140px; margin:0 auto; padding:0 28px 56px; }
/* Bandeau fixe : titre et interrupteur réel / aquarium (métaphore pour les 6-10 ans). */
.topbar { position:sticky; top:0; z-index:10; display:flex; align-items:center; justify-content:space-between; gap:16px; padding:10px 28px; background:color-mix(in srgb, var(--page) 88%, transparent); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); border-bottom:1px solid color-mix(in srgb, var(--line) 70%, transparent); transition:background-color .6s; }
.topbar b { font:500 17px/1.2 Outfit,Inter,sans-serif; letter-spacing:-.02em; }
.mode { display:flex; background:#fff; border:1px solid var(--line); border-radius:999px; padding:3px; flex:none; }
.mode button { font:600 13px/1 Inter,system-ui,sans-serif; letter-spacing:-.01em; border:0; background:none; color:var(--muted); padding:8px 14px; border-radius:999px; cursor:pointer; }
.mode button[aria-pressed="true"] { background:var(--ink); color:#fff; }
.mode button[data-mode="kid"][aria-pressed="true"] { background:#2f8fb5; }
body[data-mode="kid"] .m-real, body:not([data-mode="kid"]) .m-kid { display:none !important; }
.plan { scroll-margin-top:56px; }
h1, h2, .figs b { font-family:Outfit,Inter,system-ui,sans-serif; font-weight:500; letter-spacing:-.025em; }
.cont { color:var(--soft); }
main { position:relative; }
.hero { padding:96px 0 80px; max-width:720px; }
.hero h1 { font-size:clamp(42px,6.4vw,74px); line-height:1; margin:0 0 24px; }
.hero p { margin:0; font-size:19px; color:var(--muted); max-width:30em; }
/* Le fil vertical qui court le long de la page, et le globule qui le descend au défilement. */
.rail { position:absolute; left:var(--split); top:0; width:1px; pointer-events:none; }
.rail i { position:absolute; left:0; width:1px; background:var(--line); }
.runner { position:absolute; left:var(--split); width:0; height:0; pointer-events:none; z-index:0; transition:opacity .25s; }
.runner.hidden { opacity:0; }
.runner svg { position:absolute; left:-13px; top:-13px; width:26px; height:26px; overflow:visible; }
.plan { position:relative; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); padding:72px 0; }
.plan-head { position:relative; z-index:1; grid-column:1 / -1; text-align:center; margin:0 auto 56px; padding:20px 28px; max-width:780px; }
.kicker { margin:0 0 12px; font-size:13px; text-transform:uppercase; letter-spacing:.06em; padding-left:.06em; color:var(--muted); font-weight:600; }
h2 { margin:0; font-size:clamp(32px,4.4vw,52px); line-height:1.05; }
.art { position:relative; z-index:1; padding-right:48px; }
.art svg { width:100%; height:auto; display:block; }
.text { position:relative; z-index:1; padding:4px 0 4px 48px; color:#3d414d; }
.text p { margin:0 0 12px; }
.k { font-weight:600; padding:0 4px; border-radius:3px; }
.k.art { color:${C.arterial}; background:${C.arterial}14; }
.k.vei { color:${C.venous}; background:${C.venous}14; }
.k.dia { color:#2f6f97; background:${C.dialysate}; }
.k.was { color:${C.waste}; background:${C.waste}14; }
.k.pot { color:${C.potassium}; background:${C.potassium}14; }
.figs { display:flex; gap:0; margin:22px 0; flex-wrap:wrap; }
.figs div { flex:1 1 140px; padding:4px 16px 4px 0; }
.figs b { display:block; font-size:34px; line-height:1.1; font-variant-numeric:tabular-nums; color:var(--ink); }
.figs span { font-size:13px; color:var(--muted); }
details { margin:8px 0; }
details summary { cursor:pointer; font-size:14px; font-weight:600; color:var(--ink); list-style:none; display:inline-flex; align-items:center; gap:8px; }
details summary::-webkit-details-marker { display:none; }
details summary::before { content:""; width:7px; height:9px; background:var(--ink); clip-path:polygon(0 0,100% 50%,0 100%); transition:transform .2s; }
details[open] > summary::before { transform:rotate(90deg); }
details p, details li { font-size:14px; color:#4a4d57; }
details.pro { margin-top:22px; }
.steps { list-style:none; padding:0; margin:18px 0 0; }
.steps li { margin:2px 0; }
.steps li > button { all:unset; display:flex; gap:14px; align-items:center; width:100%; padding:9px 0; cursor:pointer; box-sizing:border-box; color:var(--ink); }
.steps li > button:focus-visible { outline:2px solid var(--ink); outline-offset:2px; }
.steps .num { display:inline-grid; place-items:center; width:28px; height:28px; border-radius:50%; border:1px solid var(--line); background:#fff; font-size:13px; font-weight:600; flex:none; transition:background .2s, color .2s, border-color .2s; }
.steps li.on .num, .steps li > button:hover .num { background:var(--ink); border-color:var(--ink); color:#fff; }
.steps .body { display:none; padding:0 0 10px 42px; font-size:16px; }
.steps li.on .body { display:block; }
.control { display:flex; flex-direction:column; gap:4px; margin:16px 0 0; font-size:14px; color:var(--muted); }
.control label { display:flex; justify-content:space-between; gap:12px; }
.control output { color:var(--ink); font-weight:600; font-variant-numeric:tabular-nums; }
.control input[type=range] { width:100%; accent-color:var(--ink); }
svg text { font:12px Inter,system-ui,-apple-system,sans-serif; fill:#5d5f68; }
svg .zone { font-size:11px; fill:#8b8d96; letter-spacing:.02em; }
svg .on-dark { fill:#fff; font-weight:600; }
svg .soft { fill:none; stroke:${C.skinLine}; stroke-width:1; }
svg .leader { stroke:#b7b5ae; stroke-width:.8; fill:none; }
svg .zoom { fill:none; stroke:var(--ink); stroke-width:1.4; stroke-dasharray:4 3; cursor:zoom-in; pointer-events:all; }
svg .zoom:hover { stroke-width:2.2; }
.flow { fill:none; stroke:#ffffffcc; stroke-width:1.6; stroke-linecap:round; stroke-dasharray:1 9; animation:flow 1.4s linear infinite; }
.flow.slow { animation-duration:2.8s; }
.flow.back { animation-direction:reverse; }
@keyframes flow { to { stroke-dashoffset:-10; } }
.spin { animation:spin 2.2s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
.seg { transition:opacity .3s; }
.focus .seg { opacity:.35; }
.focus .seg.hot { opacity:1; }
.pin { cursor:pointer; }
.pin circle { fill:#fff; stroke:var(--ink); stroke-width:1.4; }
.pin text { font-weight:600; fill:var(--ink); font-size:12px; }
.pin.on circle { fill:var(--ink); }
.pin.on text { fill:#fff; }
.pin:focus { outline:none; } .pin:focus-visible circle { stroke-width:3; }
/* Les deux parcours se suivent sur la page ; le fond prend une teinte propre à chacun
   (rosé pour l'hémodialyse, bleu dialysat pour la péritonéale) quand on y entre. */
body[data-zone="hd"] { --page:#f9eeeb; }
body[data-zone="dp"] { --page:#ebf3f8; }
.plan-foot { position:relative; z-index:1; grid-column:1 / -1; display:flex; justify-content:center; margin-top:48px; }
.parcours { display:flex; flex-wrap:wrap; justify-content:center; gap:4px; background:#fff; border:1px solid var(--line); border-radius:999px; padding:4px; width:fit-content; max-width:100%; }
.parcours a { font:600 14px/1 Inter,system-ui,sans-serif; letter-spacing:-.01em; color:var(--muted); text-decoration:none; padding:10px 16px; border-radius:999px; transition:background .3s, color .3s; }
.parcours a:hover { color:var(--ink); }
.parcours a[data-zone="hd"]::before, .parcours a[data-zone="dp"]::before { content:""; display:inline-block; width:9px; height:9px; border-radius:50%; margin-right:8px; vertical-align:1px; }
.parcours a[data-zone="hd"]::before { background:#e7b9b2; }
.parcours a[data-zone="dp"]::before { background:${C.dialysateLine}; }
.parcours a[aria-current="true"] { background:var(--ink); color:#fff; }
.compare { font-size:15px; }
.compare-head, .compare-row { display:grid; grid-template-columns:7.5em minmax(0,1fr) minmax(0,1fr); gap:14px; overflow-wrap:anywhere; padding:12px 0; }
.compare-head b { font:500 21px/1.1 Outfit,Inter,sans-serif; letter-spacing:-.025em; }
.compare-row span { font-size:13px; font-weight:600; color:var(--muted); padding-top:2px; }
.compare-row p { margin:0; color:#3d414d; }
footer { padding-top:28px; font-size:13px; color:var(--muted); }
footer a { color:inherit; }
@media (max-width:760px) {
  main { padding:0 18px 40px; }
  .topbar { padding:8px 18px; }
  .topbar b { font-size:15px; }
  .mode button { padding:8px 11px; }
  .hero { padding:48px 0 32px; }
  .rail, .runner { display:none; }
  .plan { grid-template-columns:minmax(0,1fr); padding:40px 0; }
  .parcours { border-radius:18px; }
  .parcours a { padding:10px 12px; border-radius:14px; }
  .plan-foot { margin-top:28px; }
  .plan-head { margin-bottom:28px; }
  .art { padding:0 0 20px; }
  .text { padding:20px 0 0; }
  .compare-head, .compare-row { grid-template-columns:4.8em minmax(0,1fr) minmax(0,1fr); gap:10px; font-size:14px; }
}
@media (prefers-reduced-motion: reduce) { .flow, .spin { animation:none; } }
`;

const JS = `
const still = matchMedia("(prefers-reduced-motion: reduce)");
document.querySelectorAll(".plan").forEach((plan) => {
  if (!plan.querySelector(".steps")) return;
  const art = plan.querySelector(".art svg");
  const step = (n) => {
    plan.querySelectorAll(".steps li").forEach((li) => li.classList.toggle("on", li.dataset.step === String(n)));
    plan.querySelectorAll(".pin").forEach((p) => p.classList.toggle("on", p.dataset.step === String(n)));
    if (art) {
      art.classList.add("focus");
      art.querySelectorAll(".seg").forEach((s) => s.classList.toggle("hot", (s.dataset.step || "").split(" ").includes(String(n))));
    }
    // Les vues qui ne sont pas en SVG (la 3D) écoutent cet événement.
    plan.dispatchEvent(new CustomEvent("step", { detail: Number(n) }));
  };
  plan.querySelectorAll(".steps li > button").forEach((b) => b.addEventListener("click", () => step(b.parentElement.dataset.step)));
  plan.querySelectorAll(".pin").forEach((p) => {
    p.addEventListener("click", () => step(p.dataset.step));
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); step(p.dataset.step); } });
  });
  if (plan.dataset.start !== "0") step(1);
});
// Mode réel ou aquarium, gardé dans l'URL (?mode=enfant) pour partager le bon lien.
function mode(m) {
  document.body.dataset.mode = m;
  document.querySelectorAll(".mode button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
  const url = new URL(location.href);
  if (m === "kid") url.searchParams.set("mode", "enfant"); else url.searchParams.delete("mode");
  history.replaceState(null, "", url);
}
document.querySelectorAll(".mode button").forEach((b) => b.addEventListener("click", () => mode(b.dataset.mode)));
mode(new URLSearchParams(location.search).get("mode") === "enfant" ? "kid" : "real");
// Le parcours (hd, dp) où se trouve le milieu de l'écran teinte le fond et s'allume dans le sélecteur.
let zones = [];
function zone() {
  const y = scrollY + innerHeight * 0.5;
  const z = zones.find(([a, b]) => y >= a && y < b)?.[2] ?? "";
  if (document.body.dataset.zone === z) return;
  document.body.dataset.zone = z;
  document.querySelectorAll(".parcours a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.zone === z)));
}
// Le fil court d'un titre de section au suivant sans les traverser ; le globule suit le milieu
// de l'écran le long du fil et s'efface en passant sous un titre.
const rail = document.querySelector(".rail"), runner = document.querySelector(".runner");
let heads = [], end = 0;
function layoutRail() {
  const all = [...document.querySelectorAll(".plan")];
  if (!all.length) return;
  zones = all.filter((p) => p.dataset.branch).map((p) => { const r = p.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY, p.dataset.branch]; });
  heads = all.map((p) => { const h = p.querySelector(".plan-head"); return [p.offsetTop + h.offsetTop, p.offsetTop + h.offsetTop + h.offsetHeight]; });
  const z = all[all.length - 1];
  end = z.offsetTop + z.offsetHeight - 40;
  rail.innerHTML = heads.map(([, b], i) => {
    const to = i + 1 < heads.length ? heads[i + 1][0] : end;
    return '<i style="top:' + b + 'px;height:' + Math.max(0, to - b) + 'px"></i>';
  }).join("");
  placeRail();
}
function placeRail() {
  zone();
  if (!heads.length) return;
  const y = Math.min(end, Math.max(heads[0][1], innerHeight * 0.5 - rail.parentElement.getBoundingClientRect().top));
  runner.style.top = y + "px";
  runner.classList.toggle("hidden", heads.some(([a, b]) => y > a - 14 && y < b + 14));
  runner.firstChild.style.transform = "rotate(" + (y * 0.4).toFixed(1) + "deg) scale(1, .8)";
}
let queued = false;
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; placeRail(); }); } }, { passive: true });
new ResizeObserver(layoutRail).observe(document.body);
layoutRail();
const pause = () => document.querySelectorAll("svg").forEach((s) => (still.matches ? s.pauseAnimations() : s.unpauseAnimations()));
still.addEventListener("change", pause); pause();
`;

export function renderPage({ title, intro, kid = {}, plans, legend, credits = "", head = "", script = "", module = "" }) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${plainTitle(title)}</title>
${FONTS}
<style>${CSS}</style>
${head}
</head>
<body>
<div class="topbar">
  <b>${plainTitle(title)}</b>
  <div class="mode" role="group" aria-label="Façon d'expliquer"><button type="button" data-mode="real" aria-pressed="true">Réel</button><button type="button" data-mode="kid" aria-pressed="false">Aquarium</button></div>
</div>
<main>
  <header class="hero">
    <h1>${both(titleHtml(title), kid.title && titleHtml(kid.title))}</h1>
    <p>${both(intro, kid.intro)}</p>
  </header>
  <div class="rail" aria-hidden="true"></div>
  <div class="runner" aria-hidden="true"><svg viewBox="-13 -13 26 26"><ellipse rx="12" ry="12" fill="${C.arterial}"/><ellipse rx="6" ry="6" fill="#b3352f"/></svg></div>
  ${plans.map(planHtml).join("")}
  <footer>
    <p>${legend}</p>
    <p>Support pédagogique. Ne remplace ni l'avis du médecin ni les recommandations en vigueur.</p>
    ${credits ? `<p>${credits}</p>` : ""}
  </footer>
</main>
<script>${JS}${script}</script>
${module ? `<script type="module">${module}</script>` : ""}
</body>
</html>`;
}
