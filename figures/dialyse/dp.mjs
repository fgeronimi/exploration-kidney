// Dialyse péritonéale : comparatif des deux techniques, étapes 3D (cathéter, échanges) et
// gros plan SVG sur la membrane du péritoine.
import * as M from "./model.mjs";
import * as P from "./model-dp.mjs";
import { C, fr, pin } from "../shared/page.mjs";

// Générateur pseudo-aléatoire fixe, propre à ce dessin.
let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const lane = (a, b) => a + rand() * (b - a);

export const GLUCOSE_COLOR = "#c9a227";

// ---------- Section « Deux façons de dialyser » ----------
const ROWS = [
  ["Où", "À l'hôpital ou dans un centre, parfois à domicile", "À la maison, ou là où l'on se trouve (travail, vacances)"],
  ["Quand", `${M.REGLAGES.seancesParSemaine} séances de ${M.REGLAGES.dureeMin / 60} h par semaine, en général`, `Tous les jours : ${P.DPCA.echangesParJour} échanges dans la journée, ou une machine la nuit`],
  ["L'accès", "Une fistule au bras, piquée à chaque séance", "Un petit tuyau souple (cathéter) qui sort du ventre"],
  ["Qui fait les gestes", "L'équipe soignante, le plus souvent", "Vous ou un proche, après une formation ; une infirmière peut aider"],
  ["À savoir", "Les jours sans séance, on surveille ce qu'on boit et mange", "Il faut de la place pour les poches et une hygiène rigoureuse"],
];

export const COMPARE_ART = `<div class="compare">
  <div class="compare-head"><span></span><b>Hémodialyse</b><b>Dialyse péritonéale</b></div>
  ${ROWS.map(([k, hd, dp]) => `<div class="compare-row"><span>${k}</span><p>${hd}</p><p>${dp}</p></div>`).join("")}
</div>`;

export const COMPARE_PATIENT = `<p>Il y a deux façons de remplacer le travail des reins par une dialyse. Les deux nettoient le sang et retirent l'eau en trop. Elles diffèrent par l'endroit, le rythme, et ce que l'on fait soi-même.</p>
  <p>Aucune n'est meilleure pour tout le monde : le choix se fait avec l'équipe, selon votre santé et votre façon de vivre. On peut aussi passer de l'une à l'autre. La <b>greffe de rein</b> se discute en parallèle.</p>
  <p>La suite de la page montre les deux, l'une après l'autre.</p>`;

export const COMPARE_SWITCH = `<nav class="parcours" aria-label="Aller à un parcours">
    <a href="#circuit" data-zone="hd"><span class="m-real">Voir l'hémodialyse</span><span class="m-kid">Voir le grand filtre</span></a>
    <a href="#echanges" data-zone="dp"><span class="m-real">Voir la dialyse péritonéale</span><span class="m-kid">Voir l'eau dans le ventre</span></a>
  </nav>`;

export const COMPARE_PRO = `<p>Choix partagé, après information sur toutes les options (HD en centre, unité d'autodialyse, HD à domicile, DPCA, DPA, greffe, traitement conservateur). La DP préserve mieux la fonction rénale résiduelle au début.</p>
  <p>Freins habituels à la DP : chirurgie abdominale lourde ou adhérences, hernie non traitée, stomie, impossibilité de faire les échanges sans aide (une DP assistée par infirmier est possible), logement inadapté. Freins à l'HD : abord vasculaire impossible, mauvaise tolérance hémodynamique.</p>`;

// ---------- Section 3D « Le cathéter et les échanges » ----------
const litres = fr(P.VOLUME_ECHANGE / 1000);
export const EXCHANGE_STEPS = [
  {
    title: "Le cathéter",
    term: "l'accès au ventre",
    patient: `Lors d'une petite opération, on place un tuyau souple et fin, le <b>cathéter</b>. Une partie est dans le ventre, au fond du bassin ; l'autre sort de la peau, sur le côté, sous le nombril. On attend en général environ ${P.DELAI_CATHETER_J / 7} semaines avant de s'en servir. L'endroit où il sort de la peau se nettoie et se surveille chaque jour : c'est la principale porte d'entrée des infections.`,
    pro: `Cathéter de Tenckhoff à deux manchons (profond dans le muscle grand droit, superficiel sous-cutané), extrémité dans le cul-de-sac de Douglas, émergence orientée vers le bas. Délai avant utilisation conseillé d'environ ${P.DELAI_CATHETER_J} jours, sauf démarrage urgent à petits volumes en décubitus.`,
  },
  {
    title: "Remplir",
    term: "l'infusion",
    patient: `On branche une poche de liquide de dialyse, tiède, d'environ <b>${litres} litres</b>. Placée en hauteur, elle se vide dans le ventre par simple gravité, en une dizaine de minutes. Le ventre se remplit comme une poche d'eau : c'est une sensation de ventre plein, pas une douleur.`,
    pro: `Volume habituel ${fr(P.VOLUME_PLAGE[0] / 1000, 1)}–${fr(P.VOLUME_PLAGE[1] / 1000, 1)} L selon la tolérance et la surface corporelle. Système en Y à double poche, purge avant remplissage pour limiter le risque de péritonite.`,
  },
  {
    title: "Attendre",
    term: "la stase",
    patient: `Le liquide reste dans le ventre ${P.DPCA.stase[0]} à ${P.DPCA.stase[1]} heures, pendant que vous vivez normalement. À travers la paroi du ventre, il se charge des déchets du sang et attire l'eau en trop (voir la section suivante).`,
    pro: `Stase diurne de ${P.DPCA.stase[0]}–${P.DPCA.stase[1]} h en DPCA ; stase longue nocturne, souvent avec icodextrine pour maintenir l'ultrafiltration.`,
  },
  {
    title: "Vider",
    term: "le drainage",
    patient: `On vide le liquide usé, chargé de déchets, dans une poche posée au sol : là encore, c'est la gravité qui fait le travail. Puis on remplit avec une poche neuve. Un échange complet prend environ ${P.DPCA.dureeEchangeMin} minutes, ${P.DPCA.echangesParJour} fois par jour : c'est la <b>DPCA</b>.`,
    pro: `Le liquide drainé doit être clair : un liquide trouble, avec ou sans douleur abdominale ou fièvre, fait évoquer une péritonite et justifie un appel immédiat à l'équipe.`,
  },
  {
    title: "La nuit, avec une machine",
    term: "la DPA",
    patient: `Autre façon de faire : une petite machine, la <b>cycleuse</b>, fait les échanges toute seule pendant la nuit, pendant ${P.DPA.nuit[0]} à ${P.DPA.nuit[1]} heures de sommeil. On s'y branche le soir et on se débranche le matin. Les journées restent libres, parfois avec du liquide gardé dans le ventre.`,
    pro: `DPA : ${P.DPA.cycles[0]} à ${P.DPA.cycles[1]} cycles nocturnes, stase diurne possible (« dernier remplissage »). Adéquation : Kt/V urée hebdomadaire total ≥ ${fr(P.KTV_HEBDO_MIN, 1)}, associé à l'état clinique et à la volémie.`,
  },
];

// ---------- Section SVG « La membrane du ventre » ----------
const STASE0 = 4;
export function membrane() {
  const move = (body, path, dur, begin) =>
    `<g class="drop">${body}<animateMotion dur="${dur}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite" path="${path}"/></g>`;
  const dot = (color, r) => `<circle r="${r}" fill="${color}"/>`;
  const sugar = `<rect x="-3.2" y="-3.2" width="6.4" height="6.4" rx="1.2" transform="rotate(45)" fill="${GLUCOSE_COLOR}"/>`;
  // Sang dans le capillaire (en haut), liquide de dialyse dans le ventre (en bas).
  const blood = () => lane(78, 132);
  const liquid = () => lane(206, 318);
  const cells = Array.from({ length: 7 }, (_, i) => {
    const y = blood();
    return move(`<ellipse rx="9" ry="5.5" fill="${C.arterial}"/>`, `M-20,${y.toFixed(1)} L420,${y.toFixed(1)}`, 8, -i * (8 / 7));
  }).join("");
  // Ce qui traverse : entre à gauche dans le sang, passe la membrane, dérive dans le
  // liquide et sort par la droite. Rien ne disparaît en plein champ.
  const cross = (body, i, n, dur) => {
    const xc = 40 + ((i * 0.618) % 1) * 250;
    const y = blood(), out = liquid();
    return move(body, `M-12,${y.toFixed(1)} L${xc.toFixed(1)},${y.toFixed(1)} L${(xc + 18).toFixed(1)},${out.toFixed(1)} L412,${(out + 6).toFixed(1)}`, dur, -(i / n) * dur);
  };
  const stay = (body, i, n, dur) => {
    const y = blood();
    return move(body, `M-12,${y.toFixed(1)} L412,${y.toFixed(1)}`, dur, -(i / n) * dur);
  };
  const urea = [
    ...Array.from({ length: 8 }, (_, i) => cross(dot(C.waste, 2.6), i, 8, 9)),
    ...Array.from({ length: 4 }, (_, i) => stay(dot(C.waste, 2.6), i + 0.4, 4, 8)),
  ].join("");
  const pot = [
    ...Array.from({ length: 4 }, (_, i) => cross(dot(C.potassium, 3), i + 0.5, 4, 9.5)),
    ...Array.from({ length: 3 }, (_, i) => stay(dot(C.potassium, 3), i + 0.2, 3, 8)),
  ].join("");
  const water = Array.from({ length: 5 }, (_, i) => cross(dot(C.water, 3.4), i + 0.25, 5, 8.5)).join("");
  // Le glucose dérive dans le liquide ; une partie remonte dans le sang et repart avec lui.
  const glucose = Array.from({ length: 9 }, (_, i) => {
    const y = liquid();
    if (i % 3 === 0) {
      const xc = 60 + ((i * 0.618) % 1) * 240, up = blood();
      return move(sugar, `M-12,${y.toFixed(1)} L${xc.toFixed(1)},${y.toFixed(1)} L${(xc + 14).toFixed(1)},${up.toFixed(1)} L412,${up.toFixed(1)}`, 11, -(i / 9) * 11);
    }
    return move(sugar, `M-12,${y.toFixed(1)} L412,${(y + 4).toFixed(1)}`, 14, -(i / 9) * 14);
  }).join("");
  // Déchets déjà accumulés dans le liquide, montrés selon la durée de stase (curseur).
  const pool = Array.from({ length: 30 }, (_, i) =>
    `<circle class="pool" data-th="${((i + 0.5) / 30).toFixed(3)}" cx="${lane(10, 390).toFixed(1)}" cy="${lane(212, 322).toFixed(1)}" r="2.4" fill="${C.waste}" opacity=".55"/>`).join("");
  return `
  <svg viewBox="0 0 400 360" role="img" aria-labelledby="dpm">
    <title id="dpm">Gros plan sur la paroi du ventre : en haut un petit vaisseau où le sang circule, au milieu la membrane (le péritoine), en bas le liquide de dialyse. L'urée, le potassium et l'eau en trop passent du sang vers le liquide ; le glucose du liquide attire l'eau, et une partie passe dans le sang ; les globules restent dans le sang.</title>
    <g class="seg" data-step="1 4"><rect x="0" y="66" width="400" height="78" fill="#fae2de"/>
      <path class="flow slow" d="M0,140 L400,140" style="stroke:#e9a39b;stroke-width:2"/>
      <text x="8" y="58" class="zone">petit vaisseau dans la paroi du ventre · sang →</text></g>
    <rect x="0" y="144" width="400" height="44" fill="#f4e7df"/>
    <text x="8" y="171" class="zone">tissu de la paroi</text>
    <g class="seg" data-step="2 3"><rect x="0" y="194" width="400" height="140" fill="${C.dialysate}"/>
      <text x="392" y="326" text-anchor="end" class="zone">liquide de dialyse, dans le ventre</text>${pool}</g>
    <path d="M0,66 L400,66 M0,144 L400,144" stroke="#d98f86" stroke-width="2"/>
    <path d="M0,194 L400,194" stroke="#8c7a70" stroke-width="4" stroke-dasharray="7 4"/>
    <text x="8" y="210" class="zone">membrane (péritoine)</text>
    ${cells}${urea}${pot}${water}${glucose}
    <g transform="translate(14 352)">
      <circle cx="4" cy="-4" r="3" fill="${C.waste}"/><text x="11" y="0">urée</text>
      <circle cx="48" cy="-4" r="3" fill="${C.potassium}"/><text x="55" y="0">potassium</text>
      <circle cx="120" cy="-4" r="3.4" fill="${C.water}"/><text x="127" y="0">eau</text>
      <rect x="153" y="-7.2" width="6" height="6" rx="1.2" transform="rotate(45 156 -4.2)" fill="${GLUCOSE_COLOR}"/><text x="165" y="0">glucose</text>
      <ellipse cx="224" cy="-4" rx="6" ry="4" fill="${C.arterial}"/><text x="233" y="0">globule</text>
    </g>
    ${pin(1, 300, 194)}
    ${pin(2, 60, 260)}
    ${pin(3, 200, 300)}
    ${pin(4, 360, 100)}
  </svg>`;
}

export const MEMBRANE_CONTROLS = `<div class="control"><label for="stase">Temps passé dans le ventre <output id="stase-out">${STASE0} h 00</output></label><input id="stase" type="range" min="0" max="480" step="15" value="${STASE0 * 60}"></div>`;

export const MEMBRANE_FIGURES = [
  [`${fr(P.dp(STASE0, "uree") * 100)} %`, "le liquide s'est chargé en urée, par rapport au sang", "dpu"],
  [`${fr(P.dp(STASE0, "creatinine") * 100)} %`, "pareil pour la créatinine, plus lente", "dpc"],
];

export const MEMBRANE_STEPS = [
  {
    title: "Échanger",
    term: "la diffusion",
    patient: `Le ventre est tapissé d'une fine membrane pleine de petits vaisseaux, le <b>péritoine</b>. Elle joue le rôle du filtre : l'<span class="k was">urée</span>, le <span class="k pot">potassium</span> et les autres déchets passent du sang vers le liquide, où il y en a moins. Les globules, trop gros, restent dans le sang.`,
    pro: `Transport diffusif à travers l'endothélium capillaire et l'interstitium (modèle à trois pores). La surface et la perméabilité varient d'un patient à l'autre : le PET les caractérise.`,
  },
  {
    title: "Attirer l'eau",
    term: "l'ultrafiltration par osmose",
    patient: `Le liquide contient du sucre (<span class="k" style="color:${GLUCOSE_COLOR}">glucose</span>). Comme il est plus concentré que le sang, il attire l'<span class="k" style="color:${C.water}">eau</span> en trop à travers la membrane. Plus la poche est sucrée, plus elle retire d'eau.`,
    pro: `Poches à ${P.GLUCOSE.map((g) => fr(g, 2)).join(" / ")} % de glucose. L'icodextrine (polymère peu absorbé) maintient l'ultrafiltration pendant les longues stases. Les solutions hypertoniques abîment le péritoine à long terme : on les réserve au besoin.`,
  },
  {
    title: "Se saturer",
    term: "l'équilibre",
    patient: `Au fil des heures, le liquide se rapproche du sang : il se charge de moins en moins vite. C'est pour cela qu'on le change plusieurs fois par jour. Faites glisser le curseur pour voir à quel point il est chargé.`,
    pro: `Courbe affichée : D/P(t) = 1 − e^(−t/τ), τ calé sur les D/P moyens à 4 h du PET (urée ≈ ${fr(P.PET_4H.uree, 2)}, créatinine ≈ ${fr(P.PET_4H.creatinine, 2)}). Les transporteurs rapides s'équilibrent plus tôt et perdent leur ultrafiltration : stases courtes, DPA.`,
  },
  {
    title: "Le sucre absorbé",
    term: "un effet à connaître",
    patient: `Une partie du sucre du liquide passe dans le sang. Cela apporte des calories : on peut prendre du poids, et chez une personne diabétique, le traitement est parfois à ajuster.`,
    pro: `Absorption de glucose variable selon la prescription et le transport ; surveiller poids, glycémie, bilan lipidique. L'icodextrine interfère avec certains lecteurs de glycémie (GDH-PQQ).`,
  },
];

// Script du curseur de stase : même formule que model-dp.mjs.
export const membraneScript = `
(() => {
  const plan = document.getElementById("membrane");
  if (!plan) return;
  const T = ${JSON.stringify(P.PET_4H)};
  const dp = (h, s) => 1 - Math.exp(-h / (-4 / Math.log(1 - T[s])));
  const input = plan.querySelector("#stase");
  const pool = [...plan.querySelectorAll(".pool")];
  const fmt = (n) => Math.round(n * 100) + " %";
  function update() {
    const min = Number(input.value), h = min / 60;
    plan.querySelector("#stase-out").textContent = Math.floor(min / 60) + " h " + String(min % 60).padStart(2, "0");
    const u = dp(h, "uree");
    plan.querySelector('[data-fig="dpu"]').textContent = fmt(u);
    plan.querySelector('[data-fig="dpc"]').textContent = fmt(dp(h, "creatinine"));
    pool.forEach((p) => (p.style.opacity = Number(p.dataset.th) < u ? 0.55 : 0));
  }
  input.addEventListener("input", update);
  update();
})();
`;
