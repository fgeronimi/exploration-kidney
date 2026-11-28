// Vues 3D (sections « Où » et « Le circuit ») : corps d'open-anatomy-3d chargé depuis jsDelivr
// (version figée), Three.js par import map, toujours aucune dépendance npm. Le code navigateur
// est dans scene3d.js ; ce fichier fournit textes, couleurs, cadrages et balisage.
import { readFileSync } from "node:fs";
import { C } from "../shared/page.mjs";

const THREE_VERSION = "0.170.0";
const MODEL_URL = "https://cdn.jsdelivr.net/npm/open-anatomy-3d@0.1.0/models/anatomy-";

export const CREDIT = `Corps en 3D : <a href="https://github.com/MervinR07/open-anatomy-3d">open-anatomy-3d</a>, d'après BodyParts3D © The Database Center for Life Science (CC BY 4.0) ; organes féminins : Human Reference Atlas 3D, HuBMAP (CC BY 4.0) ; corps féminin : MakeHuman (CC0). Modèle sous licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>, modifié ici : couleurs, transparence et structures masquées.`;

export const head = `<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/examples/jsm/"}}</script>
<style>
.body3d { position:relative; width:100%; aspect-ratio:4/5; max-height:560px; background:#efede7; overflow:hidden; }
.body3d canvas { position:absolute; inset:0; width:100%; height:100%; display:block; touch-action:pan-y; cursor:grab; }
.body3d canvas:active { cursor:grabbing; }
.body3d .status { position:absolute; inset:auto 0 12px; text-align:center; font-size:14px; color:var(--muted); }
.hint3d { margin:8px 8px 0; font-size:14px; color:var(--muted); }
.sex { position:absolute; top:12px; right:12px; z-index:1; display:flex; background:#fff; border:1px solid var(--line); border-radius:999px; padding:3px; }
.sex button { font:600 13px/1 Inter,system-ui,sans-serif; letter-spacing:-.01em; border:0; background:none; color:var(--muted); padding:7px 12px; border-radius:999px; cursor:pointer; }
.sex button[aria-pressed="true"] { background:var(--ink); color:#fff; }
.body3d .status.done { display:none; }
.pin3d { position:absolute; left:-13px; top:-13px; width:26px; height:26px; border-radius:50%; border:1.4px solid var(--ink); background:#fff; color:var(--ink); font:600 12px/1 Inter,system-ui,sans-serif; cursor:pointer; padding:0; z-index:1; }
.pin3d.on { background:var(--ink); color:#fff; }
.pin3d:focus-visible { outline:2px solid var(--ink); outline-offset:2px; }
</style>`;

export const art = (label) => `<div class="body3d" role="img" aria-label="${label}">
  <canvas></canvas><p class="status">Chargement du corps en 3D…</p>
  <div class="sex" role="group" aria-label="Corps affiché"><button type="button" data-sex="male" aria-pressed="true">Homme</button><button type="button" data-sex="female" aria-pressed="false">Femme</button></div>
</div>
<p class="hint3d">Faites tourner la vue avec le doigt ou la souris.</p>`;

// L'aquarium du mode enfant : construit en Three.js (aquarium.js), rien à télécharger.
export const aquaArt = (label) => `<div class="body3d aqua3d" role="img" aria-label="${label}">
  <canvas></canvas><p class="status">Préparation de l'aquarium…</p>
</div>
<p class="hint3d">Fais tourner l'aquarium avec le doigt ou la souris.</p>`;

export const ART_CORPS = art("Corps humain en 3D, peau transparente : le cœur, les deux reins dans le dos sous les côtes, les artères en rouge et les veines en bleu, jusqu'au bras.");
export const ART_DP = art("Corps en 3D, peau transparente : un cathéter souple sort du ventre sous le nombril et descend au fond du bassin. Le ventre se remplit d'un liquide bleu clair venu d'une poche accrochée en hauteur, puis se vide dans une poche posée au sol. La nuit, une petite machine posée sur une table fait les échanges.");
export const ART_CIRCUIT = art("Corps en 3D branché à une machine de dialyse : deux aiguilles dans la fistule de l'avant-bras gauche, une ligne rouge vers la pompe à galets, le filtre debout sur la machine, le piège à bulles, puis une ligne bleue qui ramène le sang au bras.");

export const STEPS = [
  {
    title: "Les reins",
    term: "reins",
    patient: "Deux reins, à peu près de la taille d'un poing, dans le dos, sous les dernières côtes, de chaque côté de la colonne. Ils filtrent le sang en continu et fabriquent l'urine, qui descend vers la vessie.",
    pro: "Organes rétropéritonéaux, en regard de T12–L3 ; le rein droit est un peu plus bas que le gauche (foie). Uretères vers la vessie.",
  },
  {
    title: "Le sang qui y passe",
    term: "aorte, veine cave",
    patient: `Le cœur pousse le sang dans une grosse <span class="k art">artère</span> (l'aorte) qui descend le long de la colonne. Une branche part vers chaque rein. Le sang filtré repart par une <span class="k vei">veine</span> vers la grosse veine (veine cave), qui remonte au cœur. C'est une boucle : le même sang repasse sans cesse dans les reins.`,
    pro: "Artères rénales issues de l'aorte abdominale vers L1–L2 ; veines rénales vers la veine cave inférieure. Le modèle 3D ne détaille pas les vaisseaux rénaux : ils sont inclus dans les vaisseaux de l'abdomen.",
  },
];

// Ce qui reste visible, par couleur. Tout le reste du modèle est masqué.
const LOOK = {
  skin: { color: "#e9cdb8", opacity: 0.12 },
  skeleton: { color: "#e6ddd0", opacity: 0.35 },
  artery: { color: C.arterial },
  vein: { color: C.venous },
  kidney: { color: "#b5574a" },
  urine: { color: "#d9a36a" },
  heart: { color: "#b8352c" },
  gut: { color: "#e2b2a3" },
};
const KIND = {
  kidney_l: "kidney", kidney_r: "kidney", ureter_l: "urine", ureter_r: "urine", bladder: "urine", heart: "heart",
  aorta: "artery", arteries_abdomen: "artery", arteries_thorax: "artery", arteries_pelvis: "artery",
  arteries_arm_l: "artery", arteries_arm_r: "artery", arteries_leg_l: "artery", arteries_leg_r: "artery",
  arteries_head: "artery", carotid_l: "artery", carotid_r: "artery",
  vena_cava_inferior: "vein", vena_cava_superior: "vein", veins_abdomen: "vein", veins_thorax: "vein", veins_pelvis: "vein",
  veins_arm_l: "vein", veins_arm_r: "vein", veins_leg_l: "vein", veins_leg_r: "vein",
};
// Par étape : les structures mises en avant, celles que la caméra cadre, et l'angle de vue
// (0 = de face, 180 = de dos). Les veines de l'abdomen restent en retrait : le modèle y range
// aussi le système porte du foie, une grosse masse bleue qui brouille le trajet rein → veine cave.
const VIEWS = {
  1: { focus: ["kidney_l", "kidney_r", "ureter_l", "ureter_r", "bladder"], frame: ["kidney_l", "kidney_r", "bladder"], azimuth: 180 },
  2: { focus: ["heart", "aorta", "arteries_abdomen", "vena_cava_inferior", "vena_cava_superior", "kidney_l", "kidney_r"], frame: ["heart", "kidney_l", "kidney_r"], azimuth: 20 },
};

// Cadrages du circuit : « arm », « pump », « filter », « back » sont des zones calculées par
// scene3d.js autour de la fistule, de la pompe, du filtre et du retour.
const ARM = ["arteries_arm_l", "veins_arm_l"];
const CIRCUIT_VIEWS = {
  // 0 : vue d'ensemble au chargement, aucune étape choisie (même cadrage que le retour).
  0: { focus: ARM, frame: ["back"], azimuth: 25, pad: 1.2 },
  1: { focus: ARM, frame: ["arm"], azimuth: 30 },
  2: { focus: ARM, frame: ["pump"], azimuth: 10 },
  3: { focus: ARM, frame: ["filter"], azimuth: 15 },
  4: { focus: ARM, frame: ["back"], azimuth: 25, pad: 1.2 },
};

// Dialyse péritonéale : « belly », « exit », « capd », « apd » sont des zones calculées par
// scene3d.js (ventre, sortie du cathéter, poches, cycleuse). level = niveau du liquide visé
// (0 vide, 1 plein), [départ, arrivée] pour l'animer ; flow = flux qui coule pendant ce temps.
const GUT = ["small_intestine", "colon", "bladder", "kidney_l", "kidney_r"];
const DP_VIEWS = {
  0: { focus: GUT, frame: ["capd"], azimuth: 30, pad: 1.15, mode: "capd", level: 0.6 },
  1: { focus: GUT, frame: ["exit"], azimuth: 20, mode: "capd", level: 0.6 },
  2: { focus: GUT, frame: ["capd"], azimuth: 30, pad: 1.15, mode: "capd", level: [0.05, 1], flow: "fill" },
  3: { focus: GUT, frame: ["belly"], azimuth: 20, mode: "capd", level: 1 },
  4: { focus: GUT, frame: ["capd"], azimuth: 30, pad: 1.15, mode: "capd", level: [1, 0.05], flow: "drain" },
  5: { focus: GUT, frame: ["apd"], azimuth: -30, pad: 1.15, mode: "apd", level: [0.05, 1], flow: "apd" },
};

// Mode enfant, par section : « real » (l'aquarium et ses deux filtres), « why » (filtres
// réglés par le curseur #dfg), « hd » (grand filtre branché à côté), « pd » (sachet d'eau
// propre). Les cadrages sont des zones calculées par aquarium.js ; les vues suivent les
// mêmes numéros d'étape que le réel.
const AQUA = {
  corps: { mode: "real", views: {
    1: { frame: ["filters"], azimuth: -25 },
    2: { frame: ["pump"], azimuth: 25 },
  } },
  pourquoi: { mode: "why", views: { 0: { frame: ["tank"], azimuth: 12, pad: 1.1 } } },
  circuit: { mode: "hd", views: {
    0: { frame: ["hd"], azimuth: 20, pad: 1.05 },
    1: { frame: ["valve"], azimuth: 40 },
    2: { frame: ["pump"], azimuth: 30 },
    3: { frame: ["big"], azimuth: 25 },
    4: { frame: ["back"], azimuth: 20 },
  } },
  echanges: { mode: "pd", views: {
    0: { frame: ["capd"], azimuth: -20, pad: 1.05, level: 0.6 },
    1: { frame: ["exit"], azimuth: -15, level: 0.6 },
    2: { frame: ["capd"], azimuth: -20, pad: 1.05, level: [0.05, 1], flow: "fill" },
    3: { frame: ["bag"], azimuth: -10, level: 1, charge: true },
    4: { frame: ["capd"], azimuth: -20, pad: 1.05, level: [1, 0.05], flow: "drain" },
    5: { frame: ["apd"], azimuth: 20, pad: 1.05, mode: "apd", level: [0.05, 1], flow: "apd" },
  } },
};

export const cfg = `<script type="application/json" id="cfg3d">${JSON.stringify({
  modelUrl: MODEL_URL,
  look: LOOK,
  kind: KIND,
  colors: { waste: C.waste, potassium: C.potassium, dialysate: C.dialysate, arterial: C.arterial, venous: C.venous, dialysateLine: C.dialysateLine, machine: C.machine, machineLine: C.machineLine, capsule: C.capsule },
  sections: { corps: { views: VIEWS }, circuit: { views: CIRCUIT_VIEWS, circuit: true },
    echanges: { views: DP_VIEWS, pd: true, extraKind: { small_intestine: "gut", colon: "gut" } },
  },
  aqua: AQUA,
})}</script>`;

export const module = readFileSync(new URL("./scene3d.js", import.meta.url), "utf8") + readFileSync(new URL("./aquarium.js", import.meta.url), "utf8");
