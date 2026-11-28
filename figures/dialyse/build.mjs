import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as M from "./model.mjs";
import { C, fr, pin, renderPage } from "../shared/page.mjs";
import * as Corps from "./corps3d.mjs";
import * as DP from "./dp.mjs";
import * as P from "./model-dp.mjs";
import * as Kid from "./enfant.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

// Générateur pseudo-aléatoire fixe : les particules restent au même endroit d'un build à l'autre.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const BEAN =
  "M0,-23 C14,-23 21,-14 19,-8 C17,-4 11,-6 10,0 C11,6 17,4 19,8 C21,14 14,23 0,23 C-15,23 -19,10 -19,0 C-19,-10 -15,-23 0,-23Z";

// ---------- Plan 1 : quand les reins ne suffisent plus ----------
const SCALE = { x0: 150, x1: 380, y: 232, h: 16 };
const xOf = (dfg) => SCALE.x0 + (dfg / 120) * (SCALE.x1 - SCALE.x0);
const BANDS = [
  [0, 15, "G5", "#e3a49b"],
  [15, 30, "G4", "#ecbea0"],
  [30, 45, "G3b", "#f1d3a6"],
  [45, 60, "G3a", "#efe0ad"],
  [60, 90, "G2", "#d9e5b4"],
  [90, 120, "G1", "#c5dfbf"],
];

// Le sang tourne en boucle : la même quantité de sang fait le tour du corps, rien n'entre ni ne sort
// du vaisseau. Chaque particule suit la ligne médiane de l'anneau, décalée sur sa largeur.
const LOOP = { x: 29, y: 73, w: 342, h: 74, r: 37, width: 30, dur: 16 };
const roundRect = ({ x, y, w, h, r }) =>
  `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
const LOOP_PATH = roundRect(LOOP);

function particles() {
  const out = [];
  const half = LOOP.width / 2;
  const ride = (shape, spread) => {
    const begin = -(rand() * LOOP.dur).toFixed(2);
    const off = ((rand() * 2 - 1) * spread).toFixed(1);
    out.push(`<g><animateMotion dur="${LOOP.dur}s" begin="${begin}s" repeatCount="indefinite" rotate="auto" path="${LOOP_PATH}"/><g transform="translate(0 ${off})">${shape}</g></g>`);
  };
  const place = (count, cls, color, r) => {
    for (let i = 0; i < count; i++) {
      const th = (i + 0.5) / count;
      ride(`<circle class="pt ${cls}" data-th="${th.toFixed(3)}" r="${r}" fill="${color}"/>`, half - r - 2);
    }
  };
  for (let i = 0; i < 14; i++) ride(`<ellipse rx="7" ry="4.6" fill="${C.arterial}" opacity=".85"/>`, half - 7);
  place(46, "urea", C.waste, 2.4);
  place(16, "pot", C.potassium, 2.8);
  place(14, "eau", C.water, 3.2);
  return out.join("");
}

// Anneau = contour extérieur + contour intérieur de la boucle, à ±d de la ligne médiane.
function ring(d) {
  const { x, y, w, h, r } = LOOP;
  return roundRect({ x: x - d, y: y - d, w: w + 2 * d, h: h + 2 * d, r: r + d }) + " " + roundRect({ x: x + d, y: y + d, w: w - 2 * d, h: h - 2 * d, r: r - d });
}

function why() {
  const bands = BANDS.map(([a, b, label, color]) => {
    const x = xOf(a);
    const w = xOf(b) - x;
    return `<rect x="${x}" y="${SCALE.y}" width="${w}" height="${SCALE.h}" fill="${color}"/>
      <text x="${x + w / 2}" y="${SCALE.y + SCALE.h + 14}" text-anchor="middle" class="zone">${label}</text>`;
  }).join("");
  const ticks = [0, 15, 30, 60, 90, 120].map((v) => `<text x="${xOf(v)}" y="${SCALE.y - 6}" text-anchor="middle" class="zone">${v}</text>`).join("");
  const bean = (x, y, flip) => `<path class="kid" d="${BEAN}" transform="translate(${x} ${y}) scale(${flip ? -1.25 : 1.25} 1.25)" fill="${C.cortex}" stroke="${C.capsule}" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`;
  return `
  <svg viewBox="0 0 400 360" role="img" aria-labelledby="h1t">
    <title id="h1t">En haut, un vaisseau sanguin en boucle où le même sang tourne : quand la filtration baisse, des déchets (urée), du potassium et de l'eau s'y accumulent. En bas, deux reins qui pâlissent et une échelle du débit de filtration de 0 à 120 mL/min, découpée en stades G1 à G5.</title>
    <text x="20" y="48" class="zone">le sang, vu de près</text>
    <path d="${ring(LOOP.width / 2)}" fill="#f9e3e0" fill-rule="evenodd"/>
    ${particles()}
    <path d="${ring(LOOP.width / 2)}" fill="none" stroke="${C.arterial}" stroke-width="3"/>
    <text x="200" y="114" text-anchor="middle" class="zone">le même sang fait le tour du corps, en boucle</text>
    <g transform="translate(20 184)">
      <circle cx="4" cy="0" r="3" fill="${C.waste}"/><text x="12" y="4">déchets (urée)</text>
      <circle cx="124" cy="0" r="3" fill="${C.potassium}"/><text x="132" y="4">potassium</text>
      <circle cx="222" cy="0" r="3.4" fill="${C.water}"/><text x="230" y="4">eau en trop</text>
    </g>
    ${bean(46, 262, false)}
    ${bean(108, 262, true)}
    <text x="77" y="306" text-anchor="middle" class="zone">les reins</text>
    ${bands}
    ${ticks}
    <text x="${SCALE.x0}" y="${SCALE.y + 46}" class="zone">débit de filtration (DFG), en mL/min</text>
    <path d="M${xOf(15)},${SCALE.y + SCALE.h + 36} L${xOf(15)},${SCALE.y + SCALE.h + 64}" stroke="${C.capsule}" stroke-dasharray="3 3"/>
    <text x="${xOf(15) + 6}" y="${SCALE.y + SCALE.h + 62}" class="zone">dialyse ou greffe à discuter</text>
    <g class="marker" transform="translate(${xOf(120)} 0)">
      <path d="M0,${SCALE.y - 22} l-6,-10 h12z" fill="var(--ink)"/><path d="M0,${SCALE.y - 2} L0,${SCALE.y + SCALE.h + 2}" stroke="var(--ink)" stroke-width="2"/>
    </g>
  </svg>`;
}

const STAGE_TEXT = {
  G1: "Souvent aucun symptôme.",
  G2: "Souvent aucun symptôme.",
  G3a: "Peu de symptômes. On surveille la tension, la prise de sang et les doses de médicaments.",
  G3b: "Peu de symptômes. On surveille la tension, la prise de sang et les doses de médicaments.",
  G4: "Fatigue, anémie possibles. C'est le moment de préparer la suite : choix du traitement, accès pour la dialyse (fistule ou cathéter), bilan de greffe.",
  G5: "Fatigue, nausées, démangeaisons, gonflements, potassium trop élevé : la dialyse ou la greffe se discutent, selon les symptômes.",
};

// ---------- Plan 2 : le circuit ----------
function fibre() {
  const lane = (y0, y1) => y0 + rand() * (y1 - y0);
  const move = (path, dur, begin, body) =>
    `<g class="drop">${body}<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${path}"/></g>`;
  const cells = Array.from({ length: 8 }, (_, i) => {
    const y = lane(152, 208);
    return move(`M-20,${y.toFixed(1)} L420,${y.toFixed(1)}`, 7, -i * 0.875, `<ellipse rx="9" ry="5.5" fill="${C.arterial}"/>`);
  }).join("");
  const proteins = Array.from({ length: 4 }, (_, i) => {
    const y = lane(150, 210);
    return move(`M-20,${y.toFixed(1)} L420,${y.toFixed(1)}`, 7, -i * 1.75 - 0.4, `<circle r="5" fill="#9b4d44" opacity=".75"/>`);
  }).join("");
  // Les particules entrent et sortent par les bords du dessin, jamais en plein champ :
  // le sang garde ses éléments, seuls ceux qui traversent la membrane le quittent.
  const motion = (shape, path, dur, begin) =>
    shape.replace("/>", `><animateMotion dur="${dur}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite" path="${path}"/></${shape.startsWith("<rect") ? "rect" : "circle"}>`);
  const out = (shape, i, n, dur, down) => {
    const xc = 50 + ((i * 0.618) % 1) * 290;
    const y = lane(158, 202);
    const wallY = down ? 240 : 120;
    const outY = down ? lane(262, 318) : lane(42, 98);
    const path = `M-12,${y.toFixed(1)} L${xc.toFixed(1)},${y.toFixed(1)} L${(xc + 14).toFixed(1)},${wallY} L${(xc + 18).toFixed(1)},${outY.toFixed(1)} L-12,${outY.toFixed(1)}`;
    return motion(shape, path, dur, -(i / n) * dur);
  };
  const stay = (shape, i, n, dur) => {
    const y = lane(156, 204);
    return motion(shape, `M-12,${y.toFixed(1)} L412,${y.toFixed(1)}`, dur, -(i / n) * dur);
  };
  const dot = (color, r) => `<circle r="${r}" fill="${color}" class="drop"/>`;
  const urea = [
    ...Array.from({ length: 10 }, (_, i) => out(dot(C.waste, 2.6), i, 10, 7, i % 2 === 0)),
    ...Array.from({ length: 4 }, (_, i) => stay(dot(C.waste, 2.6), i, 4, 6)),
  ].join("");
  const pot = [
    ...Array.from({ length: 5 }, (_, i) => out(dot(C.potassium, 3), i + 0.5, 5, 7.6, i % 2 === 1)),
    ...Array.from({ length: 3 }, (_, i) => stay(dot(C.potassium, 3), i + 0.3, 3, 6)),
  ].join("");
  const water = Array.from({ length: 4 }, (_, i) => out(dot(C.water, 3.4), i + 0.25, 4, 8, i % 2 === 0)).join("");
  const bicarb = Array.from({ length: 5 }, (_, i) => {
    const xc = 340 - ((i * 0.618) % 1) * 280;
    const down = i % 2 === 0;
    const inY = down ? lane(262, 318) : lane(42, 98);
    const y = lane(160, 200);
    const path = `M412,${inY.toFixed(1)} L${xc.toFixed(1)},${inY.toFixed(1)} L${(xc - 4).toFixed(1)},${down ? 240 : 120} L${(xc + 10).toFixed(1)},${y.toFixed(1)} L412,${y.toFixed(1)}`;
    return motion(`<rect x="-3" y="-3" width="6" height="6" rx="1.5" fill="#e08a3c" class="drop"/>`, path, 7.4, -(i / 5) * 7.4);
  }).join("");
  const wall = (y) => `<path d="M0,${y} L400,${y}" stroke="#8c7a70" stroke-width="4" stroke-dasharray="7 4"/>`;
  return `
  <svg viewBox="0 0 400 360" role="img" aria-labelledby="h3t">
    <title id="h3t">Gros plan sur une fibre du dialyseur : le sang circule de gauche à droite dans la fibre, le dialysat de droite à gauche autour d'elle. Les petites molécules (urée, potassium) et l'eau en trop traversent la paroi poreuse vers le dialysat ; les globules et les protéines restent dans le sang ; le bicarbonate passe du dialysat vers le sang.</title>
    <g class="seg" data-step="2 4"><rect x="0" y="30" width="400" height="300" fill="${C.dialysate}"/>
      <path class="flow back slow" d="M0,64 L400,64" style="stroke:#7fb0d2;stroke-width:2.4"/>
      <path class="flow back slow" d="M0,296 L400,296" style="stroke:#7fb0d2;stroke-width:2.4"/>
      <text x="392" y="48" text-anchor="end" class="zone">← dialysat (à contre-courant)</text>
    </g>
    <g class="seg" data-step="1 2 3">
      <rect x="0" y="124" width="400" height="112" fill="#fae2de"/>
      <path class="flow slow" d="M0,232 L400,232" style="stroke:#e9a39b;stroke-width:2"/>
      <text x="8" y="146" class="zone">sang →</text>
    </g>
    ${wall(124)}${wall(236)}
    ${proteins}${cells}${urea}${pot}${water}${bicarb}
    <text x="8" y="118" class="zone">membrane percée de pores</text>
    <g transform="translate(14 346)">
      <circle cx="4" cy="-4" r="3" fill="${C.waste}"/><text x="11" y="0">urée</text>
      <circle cx="48" cy="-4" r="3" fill="${C.potassium}"/><text x="55" y="0">potassium</text>
      <circle cx="120" cy="-4" r="3.4" fill="${C.water}"/><text x="127" y="0">eau</text>
      <rect x="152" y="-7" width="6" height="6" rx="1.5" fill="#e08a3c"/><text x="162" y="0">bicarbonate</text>
      <ellipse cx="240" cy="-4" rx="6" ry="4" fill="${C.arterial}"/><text x="249" y="0">globule</text>
      <circle cx="302" cy="-4" r="4" fill="#9b4d44" opacity=".75"/><text x="309" y="0">protéine</text>
    </g>
    ${pin(1, 300, 124)}
    ${pin(2, 30, 296)}
    ${pin(3, 190, 236)}
    ${pin(4, 110, 64)}
  </svg>`;
}

const k0 = M.clairance();
const s0 = M.seance();

const CIRCUIT_STEPS = [
  {
    title: "La fistule",
    term: "l'accès au sang",
    patient: `Une petite opération relie une artère et une veine du bras : c'est la <b>fistule artério-veineuse</b>. La veine grossit et devient assez solide pour être piquée à chaque séance, avec deux aiguilles. En posant les doigts dessus, on sent un frémissement : c'est bon signe. Sur ce bras : pas de prise de tension, pas de prise de sang, rien de serré, et on vérifie le frémissement chaque jour.`,
    pro: `Fistule distale radio-céphalique en première intention quand le réseau le permet, maturation de plusieurs semaines. Ponction « artérielle » côté anastomose, ponction « veineuse » vers le cœur, espacées pour limiter la recirculation. Alternatives : pontage prothétique, cathéter veineux central.`,
  },
  {
    title: "La pompe",
    term: "faire sortir le sang",
    patient: `Une pompe à galets aspire le sang par l'aiguille « artérielle » et le pousse vers le filtre, environ ${M.REGLAGES.qb} mL par minute. On ajoute un médicament anticoagulant, l'<b>héparine</b>, pour que le sang ne coagule pas dans les tuyaux. Il n'y a qu'environ ${M.VOLUME_CIRCUIT} mL de sang hors du corps à la fois.`,
    pro: `Débit sang (Qb) habituel 300–400 mL/min selon l'abord. Pression artérielle prépompe surveillée (négative). Anticoagulation : héparine non fractionnée ou HBPM, adaptée au risque hémorragique.`,
  },
  {
    title: "Le filtre",
    term: "le dialyseur",
    patient: `Le sang passe dans des milliers de fibres creuses, fines comme des cheveux, baignées dans un liquide de nettoyage, le <span class="k dia">dialysat</span>. C'est là que le sang est nettoyé (voir la section suivante).`,
    pro: `Dialyseur capillaire haut flux, ≈ ${fr(M.DIALYSEUR.fibres)} fibres, ${M.DIALYSEUR.surface.map((v) => fr(v, 1)).join("–")} m². Dialysat (Qd ≈ ${M.REGLAGES.qd} mL/min) à contre-courant du sang.`,
  },
  {
    title: "Le retour",
    term: "rendre le sang",
    patient: `Le sang nettoyé passe dans un <b>piège à bulles</b>, qui arrête toute bulle d'air, puis retourne dans le bras par l'aiguille « veineuse ».`,
    pro: `Détecteur d'air avec clamp automatique de la ligne veineuse. Pression veineuse surveillée (sténose, infiltration, coagulation du circuit).`,
  },
];

const FILTER_STEPS = [
  {
    title: "Échanger",
    term: "la diffusion",
    patient: `Le sang et le dialysat sont séparés par une membrane percée de pores minuscules. Les petites molécules en excès dans le sang, comme l'<span class="k was">urée</span> et le <span class="k pot">potassium</span>, passent vers le dialysat, où il y en a peu. Les globules et les protéines, trop gros, restent dans le sang.`,
    pro: `Transfert diffusif selon le gradient de concentration, efficace pour les petites molécules. Les membranes haut flux laissent aussi passer en partie les moyennes molécules (β2-microglobuline), surtout en hémodiafiltration.`,
  },
  {
    title: "À contre-courant",
    term: "sang et dialysat en sens inverse",
    patient: `Le sang et le dialysat circulent en sens opposé. Le sang rencontre ainsi toujours un dialysat plus propre que lui, et l'échange reste efficace sur toute la longueur du filtre.`,
    pro: `Clairance de l'urée (modèle de Michaels, KoA ≈ ${M.KOA_UREE} mL/min) : ≈ ${fr(k0)} mL/min à Qb ${M.REGLAGES.qb} / Qd ${M.REGLAGES.qd}. Elle plafonne quand Qb augmente : le KoA du dialyseur limite.`,
  },
  {
    title: "Retirer l'eau",
    term: "l'ultrafiltration",
    patient: `Entre deux séances, l'<span class="k" style="color:${C.water}">eau</span> bue s'accumule, car les reins urinent peu ou plus. La machine crée une légère aspiration qui fait passer l'eau en trop à travers la membrane, pour revenir au « poids sec ». Retirer trop d'eau trop vite donne des crampes ou une baisse de tension : d'où l'intérêt de limiter la prise de poids entre deux séances.`,
    pro: `Ultrafiltration par gradient de pression transmembranaire. Pour 2 kg à retirer en 4 h chez un patient de 70 kg : ${fr(s0.ufParKgHeure, 1)} mL/kg/h, sous le seuil de ${M.UF_MAX} mL/kg/h associé à plus de complications.`,
  },
  {
    title: "Corriger",
    term: "ce que le dialysat apporte",
    patient: `Le dialysat n'est pas de l'eau pure : il contient du sel, un peu de potassium et du <b>bicarbonate</b>, dosés pour ramener le sang vers des valeurs normales sans changement trop brutal.`,
    pro: `Composition usuelle (mmol/L) : Na⁺ ${M.DIALYSAT.sodium}, K⁺ ${M.DIALYSAT.potassium}, HCO₃⁻ ${M.DIALYSAT.bicarbonate}, Ca²⁺ ${fr(M.DIALYSAT.calcium, 2)}, adaptée au patient. Eau de qualité ultrapure.`,
  },
];

const PLANS = [
  {
    id: "corps",
    kid: Kid.CORPS,
    title: "Les reins | et le sang dans le corps",
    svg: Corps.ART_CORPS,
    patient: `<p>Avant de parler de dialyse, voici où se trouvent les reins et comment le sang y arrive. La peau est rendue transparente. Sur chaque schéma, touchez les numéros pour avancer étape par étape.</p>`,
    steps: Corps.STEPS,
  },
  {
    id: "pourquoi",
    kid: Kid.POURQUOI,
    title: "Quand les reins | ne suffisent plus",
    svg: why(),
    controls: `<div class="control"><label for="dfg"><span class="m-real">Débit de filtration des reins (DFG)</span><span class="m-kid">Les filtres marchent à</span> <output id="dfg-out" class="m-real">120 mL/min</output><output class="m-kid" data-kid-dfg>100 %</output></label><input id="dfg" type="range" min="5" max="120" step="1" value="120"></div>`,
    patient: `<p>Quand les reins filtrent moins bien, ce qu'ils devraient éliminer reste dans le sang : les <span class="k was">déchets</span> comme l'urée, le <span class="k pot">potassium</span>, l'<span class="k" style="color:${C.water}">eau</span> en trop. Faites glisser le curseur.</p>
      <p data-stage-text>${STAGE_TEXT.G1}</p>
      <p>Quand le débit de filtration descend autour de 15 mL/min, il faut un traitement qui prenne le relais : la <b>dialyse</b>, sous l'une de ses deux formes (section suivante), ou la <b>greffe de rein</b>.</p>`,
    figures: [
      ["120 mL/min", "débit de filtration (DFG)", "dfg"],
      ["G1", "stade de la maladie rénale", "stade"],
    ],
    pro: `<p>Stades KDIGO selon le DFG (mL/min/1,73 m²) : G1 ≥ 90, G2 60–89, G3a 45–59, G3b 30–44, G4 15–29, G5 &lt; 15. La décision de débuter la dialyse repose sur la clinique (symptômes urémiques, surcharge hydrosodée, hyperkaliémie, acidose, dénutrition) plutôt que sur un seuil de DFG seul.</p>
      <p>La dialyse remplace l'épuration et l'équilibre hydrique, pas les fonctions endocrines : anémie (EPO), troubles minéraux et osseux (vitamine D, phosphore) restent à traiter. L'accumulation dessinée est schématique.</p>`,
  },
  {
    id: "choix",
    kid: Kid.CHOIX,
    title: "Deux façons | de dialyser",
    svg: DP.COMPARE_ART,
    patient: DP.COMPARE_PATIENT,
    pro: DP.COMPARE_PRO,
    footer: DP.COMPARE_SWITCH,
  },
  {
    id: "circuit",
    kid: Kid.CIRCUIT,
    branch: "hd",
    kicker: "Hémodialyse",
    title: "Le trajet du sang | pendant la séance",
    svg: Corps.ART_CIRCUIT,
    start: 0,
    patient: `<p>Une séance dure en général <b>${M.REGLAGES.dureeMin / 60} heures, ${M.REGLAGES.seancesParSemaine} fois par semaine</b>. Le sang sort du bras, est nettoyé par la machine et revient, en continu.</p>`,
    steps: CIRCUIT_STEPS,
    figures: [
      [`${fr(M.sangTraite())} L`, "de sang passent dans le filtre en une séance"],
      [`≈ ${M.VOLUME_CIRCUIT} mL`, "de sang hors du corps à la fois"],
    ],
    pro: `<p>Volume sanguin traité ≈ Qb × durée (${M.REGLAGES.qb} mL/min × ${M.REGLAGES.dureeMin} min). Surveillance per-dialytique : tension, pressions artérielle et veineuse, débit, signes de mauvaise tolérance (crampes, hypotension).</p>`,
  },
  {
    id: "filtre",
    kid: Kid.FILTRE,
    branch: "hd",
    kicker: "Hémodialyse",
    title: "Ce qui se passe | dans le filtre",
    svg: fibre(),
    controls: `<div class="control"><label for="duree">Durée de la séance <output id="duree-out">4 h 00</output></label><input id="duree" type="range" min="0" max="300" step="15" value="${M.REGLAGES.dureeMin}">
      <label for="qb">Débit de sang (Qb) <output id="qb-out">${M.REGLAGES.qb} mL/min</output></label><input id="qb" type="range" min="200" max="450" step="10" value="${M.REGLAGES.qb}"></div>`,
    patient: `<p>Chaque fibre du filtre fait le même travail. Faites varier la durée de la séance.</p>`,
    steps: FILTER_STEPS,
    figures: [
      [`${fr(s0.urr * 100)} %`, "de l'urée retirée pendant la séance", "urr"],
      [fr(s0.ktv, 2), "Kt/V (dose de dialyse)", "ktv"],
    ],
    pro: `<p>Calcul à un compartiment, patient de 70 kg (V ≈ ${fr(M.EAU_TOTALE_PAR_KG * 70)} L), sans génération d'urée ni rebond : le Kt/V affiché est un peu optimiste. Cibles : spKt/V ≥ ${fr(M.KTV.minimum, 1)} par séance, idéalement ≈ ${fr(M.KTV.cible, 1)}, à 3 séances par semaine.</p>`,
  },
  {
    id: "echanges",
    kid: Kid.ECHANGES,
    branch: "dp",
    kicker: "Dialyse péritonéale",
    title: "Le ventre | comme filtre",
    svg: Corps.ART_DP,
    start: 0,
    patient: `<p>Ici, pas de sang qui sort du corps : on fait entrer un liquide de nettoyage dans le ventre, on le laisse quelques heures, puis on le vide.</p>`,
    steps: DP.EXCHANGE_STEPS,
    figures: [
      [`≈ ${fr(P.VOLUME_ECHANGE / 1000)} L`, "de liquide par échange"],
      [`${P.DPCA.echangesParJour} × / jour`, "en DPCA, ou la nuit en DPA"],
    ],
    pro: `<p>DPCA : échanges manuels diurnes ; DPA : cycleuse nocturne. Surveillance : aspect du liquide drainé, émergence du cathéter, poids, tension, ultrafiltration quotidienne, diurèse résiduelle.</p>`,
  },
  {
    id: "membrane",
    kid: Kid.MEMBRANE,
    branch: "dp",
    kicker: "Dialyse péritonéale",
    title: "Ce qui se passe | à travers le ventre",
    svg: DP.membrane(),
    controls: DP.MEMBRANE_CONTROLS,
    patient: `<p>La paroi du ventre fait le travail du filtre. Faites varier le temps passé par le liquide dans le ventre.</p>`,
    steps: DP.MEMBRANE_STEPS,
    figures: DP.MEMBRANE_FIGURES,
    pro: `<p>Courbe à une exponentielle calée sur les D/P moyens du PET à 4 h : indicative, le transport péritonéal varie d'un patient à l'autre. Adéquation : Kt/V urée hebdomadaire total ≥ ${fr(P.KTV_HEBDO_MIN, 1)}, à interpréter avec la clinique.</p>`,
  },
];

const script = `
(() => {
  const STAGES = ${JSON.stringify(M.STADES.map(({ stade, min }) => ({ stade, min })))};
  const TEXT = ${JSON.stringify(STAGE_TEXT)};
  const SCALE = ${JSON.stringify(SCALE)};
  const plan = document.getElementById("pourquoi");
  const input = plan.querySelector("#dfg");
  const out = plan.querySelector("#dfg-out");
  const pts = [...plan.querySelectorAll(".pt")];
  const kids = [...plan.querySelectorAll(".kid")];
  const marker = plan.querySelector(".marker");
  const stageText = plan.querySelector("[data-stage-text]");
  const figDfg = plan.querySelector('[data-fig="dfg"]');
  const figStade = plan.querySelector('[data-fig="stade"]');
  const KID_TEXT = ${JSON.stringify(Kid.STAGE)};
  const kidDfg = plan.querySelector("[data-kid-dfg]");
  const kidStage = plan.querySelector("[data-kid-stage]");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function update() {
    const dfg = Number(input.value);
    const load = clamp((120 / dfg - 1) / 7, 0, 1);
    pts.forEach((p) => {
      const th = Number(p.dataset.th);
      // Le sang normal contient déjà de l'urée et du potassium : seul l'excès s'ajoute.
      const kind = p.classList.contains("urea") ? 0.2 + 0.8 * load : p.classList.contains("pot") ? 0.25 + 0.75 * clamp((load - 0.3) / 0.7, 0, 1) : (load - 0.45) / 0.55;
      p.style.opacity = th < kind ? 1 : 0;
    });
    kids.forEach((k) => (k.style.opacity = 0.3 + 0.7 * dfg / 120));
    marker.setAttribute("transform", "translate(" + (SCALE.x0 + dfg / 120 * (SCALE.x1 - SCALE.x0)) + " 0)");
    const stade = STAGES.find((s) => dfg >= s.min).stade;
    out.textContent = dfg + " mL/min";
    figDfg.textContent = dfg + " mL/min";
    figStade.textContent = stade;
    stageText.textContent = TEXT[stade];
    kidDfg.textContent = Math.round((dfg / 120) * 100) + " %";
    kidStage.textContent = KID_TEXT[stade];
  }
  const asked = new URLSearchParams(location.search).get("dfg");
  if (asked) input.value = asked;
  input.addEventListener("input", update);
  update();

  const clairance = ${M.clairance.toString()};
  const KOA = ${M.KOA_UREE}, QD = ${M.REGLAGES.qd}, V = ${M.EAU_TOTALE_PAR_KG * 70 * 1000};
  const f = document.getElementById("filtre");
  const duree = f.querySelector("#duree"), qb = f.querySelector("#qb");
  const fmt = (n, d) => n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  function dose() {
    const t = Number(duree.value), q = Number(qb.value);
    const ktv = clairance(q, QD, KOA) * t / V;
    f.querySelector("#duree-out").textContent = Math.floor(t / 60) + " h " + String(t % 60).padStart(2, "0");
    f.querySelector("#qb-out").textContent = q + " mL/min";
    f.querySelector('[data-fig="ktv"]').textContent = fmt(ktv, 2);
    f.querySelector('[data-fig="urr"]').textContent = fmt((1 - Math.exp(-ktv)) * 100, 0) + " %";
  }
  duree.addEventListener("input", dose); qb.addEventListener("input", dose);
  dose();
})();
` + DP.membraneScript;

const css = `<style>
.pt { transition: opacity .5s; }
.kid { transition: opacity .4s; }
.marker { transition: transform .25s; }
.pool { transition: opacity .5s; }
</style>`;

const html = renderPage({
  title: "Comment marche | la dialyse",
  intro: "Où sont les reins, pourquoi on a besoin de la dialyse, puis les deux façons de la faire : l'hémodialyse et la dialyse péritonéale.",
  kid: Kid.HERO,
  plans: PLANS,
  legend: "Schémas simplifiés, chiffres indicatifs pour un adulte.",
  credits: Corps.CREDIT,
  head: Corps.head + Corps.cfg,
  script,
  module: Corps.module,
}).replace("</head>", `${css}</head>`);

writeFileSync(join(HERE, "dialyse.html"), html);
console.log("wrote dialyse.html", `${(html.length / 1024).toFixed(0)} KB`);
