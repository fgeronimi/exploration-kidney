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

const stepsHtml = (steps) =>
  `<ol class="steps">${steps
    .map(
      (s, n) =>
        `<li data-step="${n + 1}"${n === 0 ? ' class="on"' : ""}><button type="button"><span class="num">${n + 1}</span><span><b>${s.title}</b> · ${s.term}</span></button><div class="body"><p>${s.patient}</p>${s.pro ? `<details><summary>Pour le soignant</summary><p>${s.pro}</p></details>` : ""}</div></li>`,
    )
    .join("")}</ol>`;

const planHtml = (plan, i) => `
<section class="plan${i === 0 ? " on" : ""}" data-plan="${i}" aria-hidden="${i === 0 ? "false" : "true"}">
  <div class="art">${plan.svg}${plan.controls ?? ""}</div>
  <div class="text">
    <p class="kicker">${plan.kicker}</p>
    <h2>${plan.title}</h2>
    ${plan.patient}
    ${plan.steps ? stepsHtml(plan.steps) : ""}
    ${plan.figures?.length ? `<div class="figs">${plan.figures.map(([n, l, id]) => `<div><b${id ? ` data-fig="${id}"` : ""}>${n}</b><span>${l}</span></div>`).join("")}</div>` : ""}
    ${plan.pro ? `<details class="pro"><summary>Pour le soignant</summary>${plan.pro}</details>` : ""}
    ${plan.next ? `<button class="next" type="button" data-go="${i + 1}">${plan.next} →</button>` : ""}
  </div>
</section>`;

const CSS = `
:root { --ink:#26252a; --muted:#6c6a70; --line:#e4e0da; --card:#fffdfb; --page:#f5f1ec; --accent:${C.capsule}; }
* { box-sizing: border-box; }
body { margin:0; background:var(--page); color:var(--ink); font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
main { max-width:1040px; margin:0 auto; padding:28px 20px 48px; }
header h1 { font-size:28px; margin:0 0 4px; letter-spacing:-.01em; }
header p { margin:0; color:var(--muted); }
nav.tabs { display:flex; gap:8px; margin:22px 0 14px; flex-wrap:wrap; }
nav.tabs button { font:inherit; font-size:14px; border:1px solid var(--line); background:#fff; color:var(--muted); padding:7px 14px; border-radius:999px; cursor:pointer; }
nav.tabs button[aria-selected="true"] { background:var(--ink); color:#fff; border-color:var(--ink); }
.stage { position:relative; background:var(--card); border:1px solid var(--line); border-radius:18px; box-shadow:0 1px 2px #0000000a,0 8px 24px -12px #00000022; overflow:hidden; }
.plan { display:none; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); gap:8px; padding:22px; }
.plan.on { display:grid; animation:enter .5s cubic-bezier(.2,.7,.2,1); }
@keyframes enter { from { opacity:0; transform:scale(.96); } to { opacity:1; transform:none; } }
.art svg { width:100%; height:auto; display:block; }
.text { padding:6px 8px; }
.kicker { margin:0; font-size:13px; text-transform:uppercase; letter-spacing:.08em; color:var(--accent); font-weight:600; }
h2 { margin:4px 0 12px; font-size:24px; letter-spacing:-.01em; }
.text p { margin:0 0 10px; }
.k { font-weight:600; padding:0 4px; border-radius:4px; }
.k.art { color:${C.arterial}; background:${C.arterial}14; }
.k.vei { color:${C.venous}; background:${C.venous}14; }
.k.dia { color:#2f6f97; background:${C.dialysate}; }
.k.was { color:${C.waste}; background:${C.waste}14; }
.k.pot { color:${C.potassium}; background:${C.potassium}14; }
.figs { display:flex; gap:10px; margin:14px 0; flex-wrap:wrap; }
.figs div { flex:1 1 140px; background:#faf5f1; border:1px solid var(--line); border-radius:12px; padding:10px 12px; }
.figs b { display:block; font-size:22px; letter-spacing:-.01em; font-variant-numeric:tabular-nums; }
.figs span { font-size:13px; color:var(--muted); }
details { margin:8px 0; }
details summary { cursor:pointer; font-size:14px; font-weight:600; color:var(--accent); }
details p, details li { font-size:14px; color:#4a484e; }
details.pro { border-top:1px solid var(--line); padding-top:10px; }
.next { font:inherit; font-weight:600; margin-top:8px; border:0; background:var(--ink); color:#fff; padding:10px 16px; border-radius:10px; cursor:pointer; }
.steps { list-style:none; padding:0; margin:6px 0 0; }
.steps li { border:1px solid var(--line); border-radius:12px; margin:6px 0; background:#fff; }
.steps li > button { all:unset; display:flex; gap:10px; align-items:center; width:100%; padding:9px 12px; cursor:pointer; box-sizing:border-box; }
.steps li > button:focus-visible { outline:2px solid var(--accent); border-radius:12px; }
.steps .num { display:inline-grid; place-items:center; width:24px; height:24px; border-radius:50%; background:#efe7e1; font-size:13px; font-weight:700; flex:none; }
.steps li.on .num { background:var(--accent); color:#fff; }
.steps .body { display:none; padding:0 12px 10px 46px; font-size:15px; }
.steps li.on .body { display:block; }
.control { display:flex; flex-direction:column; gap:4px; margin:10px 8px 0; font-size:14px; color:var(--muted); }
.control label { display:flex; justify-content:space-between; gap:12px; }
.control output { color:var(--ink); font-weight:600; font-variant-numeric:tabular-nums; }
.control input[type=range] { width:100%; accent-color:var(--accent); }
svg text { font:12px system-ui,-apple-system,sans-serif; fill:#5d5a60; }
svg .zone { font-size:11px; fill:#9b7f76; letter-spacing:.02em; }
svg .on-dark { fill:#fff; font-weight:600; }
svg .soft { fill:none; stroke:${C.skinLine}; stroke-width:1; }
svg .leader { stroke:#b7aaa0; stroke-width:.8; fill:none; }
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
.pin circle { fill:#fff; stroke:var(--accent); stroke-width:1.6; }
.pin text { font-weight:700; fill:var(--accent); font-size:12px; }
.pin.on circle { fill:var(--accent); }
.pin.on text { fill:#fff; }
.pin:focus { outline:none; } .pin:focus-visible circle { stroke-width:3; }
footer { margin-top:18px; font-size:13px; color:var(--muted); }
@media (max-width:760px) { .plan { grid-template-columns:1fr; padding:14px; } h2 { font-size:21px; } }
@media (prefers-reduced-motion: reduce) { .flow, .spin { animation:none; } .plan.on { animation:none; } .drop { display:none; } }
`;

const JS = `
const plans = [...document.querySelectorAll(".plan")];
const tabs = [...document.querySelectorAll("nav.tabs button")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
function go(i) {
  i = Math.max(0, Math.min(plans.length - 1, i));
  plans.forEach((p, n) => { p.classList.toggle("on", n === i); p.setAttribute("aria-hidden", String(n !== i)); });
  tabs.forEach((t, n) => t.setAttribute("aria-selected", String(n === i)));
  history.replaceState(null, "", "#plan-" + (i + 1));
}
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-go]");
  if (target) go(Number(target.dataset.go));
});
tabs.forEach((t, n) => t.addEventListener("click", () => go(n)));
document.addEventListener("keydown", (e) => {
  if (e.target.closest("input,textarea,summary,select")) return;
  const now = plans.findIndex((p) => p.classList.contains("on"));
  if (e.key === "ArrowRight") go(now + 1);
  if (e.key === "ArrowLeft") go(now - 1);
});
plans.filter((plan) => plan.querySelector(".steps")).forEach((plan) => {
  const art = plan.querySelector(".art svg");
  const step = (n) => {
    plan.querySelectorAll(".steps li").forEach((li) => li.classList.toggle("on", li.dataset.step === String(n)));
    plan.querySelectorAll(".pin").forEach((p) => p.classList.toggle("on", p.dataset.step === String(n)));
    art.classList.add("focus");
    art.querySelectorAll(".seg").forEach((s) => s.classList.toggle("hot", (s.dataset.step || "").split(" ").includes(String(n))));
  };
  plan.querySelectorAll(".steps li > button").forEach((b) => b.addEventListener("click", () => step(b.parentElement.dataset.step)));
  plan.querySelectorAll(".pin").forEach((p) => {
    p.addEventListener("click", () => step(p.dataset.step));
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); step(p.dataset.step); } });
  });
  step(1);
});
const start = /#plan-(\\d)/.exec(location.hash);
go(start ? Number(start[1]) - 1 : 0);
const pause = () => document.querySelectorAll("svg").forEach((s) => (still.matches ? s.pauseAnimations() : s.unpauseAnimations()));
still.addEventListener("change", pause); pause();
`;

export function renderPage({ title, intro, plans, legend, script = "" }) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${CSS}</style>
</head>
<body>
<main>
  <header>
    <h1>${title}</h1>
    <p>${intro}</p>
  </header>
  <nav class="tabs" role="tablist">${plans.map((p, i) => `<button role="tab" aria-selected="${i === 0}">${p.kicker}</button>`).join("")}</nav>
  <div class="stage">${plans.map(planHtml).join("")}</div>
  <footer>
    <p>${legend}</p>
    <p>Support pédagogique. Ne remplace ni l'avis du médecin ni les recommandations en vigueur.</p>
  </footer>
</main>
<script>${JS}${script}</script>
</body>
</html>`;
}
