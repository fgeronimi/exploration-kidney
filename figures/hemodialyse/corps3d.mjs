// Section « Où sont les reins » : le corps en 3D d'open-anatomy-3d, chargé depuis jsDelivr
// (version figée). Three.js passe par une import map : toujours aucune dépendance npm.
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
</style>`;

export const art = `<div class="body3d" role="img" aria-label="Corps humain en 3D, peau transparente : le cœur, les deux reins dans le dos sous les côtes, les artères en rouge et les veines en bleu, jusqu'au bras.">
  <canvas></canvas><p class="status">Chargement du corps en 3D…</p>
  <div class="sex" role="group" aria-label="Corps affiché"><button type="button" data-sex="male" aria-pressed="true">Homme</button><button type="button" data-sex="female" aria-pressed="false">Femme</button></div>
</div>
<p class="hint3d">Faites tourner le corps avec le doigt ou la souris.</p>`;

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
  {
    title: "Le bras de la fistule",
    term: "fistule artério-veineuse",
    patient: "Pour la dialyse, le chirurgien relie une artère et une veine du bras, souvent à l'avant-bras, du côté de la main qu'on utilise le moins. C'est la fistule : on y pique à chaque séance pour faire passer le sang dans la machine. La suite de la page montre ce trajet.",
    pro: "FAV radio-céphalique distale en première intention, sinon huméro-céphalique ou huméro-basilique ; bras non dominant de préférence. Pas de tension, prise de sang ni perfusion sur ce bras.",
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
  3: { focus: ["arteries_arm_l", "veins_arm_l", "heart", "aorta", "vena_cava_superior"], frame: ["arteries_arm_l", "heart"], azimuth: 25 },
};

export const module = `
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const LOOK = ${JSON.stringify(LOOK)};
const KIND = ${JSON.stringify(KIND)};
const VIEWS = ${JSON.stringify(VIEWS)};
const plan = document.getElementById("corps");
const box = plan.querySelector(".body3d");
const canvas = box.querySelector("canvas");
const status = box.querySelector(".status");
const still = matchMedia("(prefers-reduced-motion: reduce)");

async function main() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c8bc, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(1, 2, 3);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
  const controls = new OrbitControls(camera, canvas);
  // Rotation horizontale seulement : le glissé vertical fait défiler la page.
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.minPolarAngle = controls.maxPolarAngle = Math.PI * 0.46;

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const bodies = {};
  let meshes = {}, current = null;
  // Un corps par sexe, chargé à la première demande puis gardé en mémoire.
  async function load(sex) {
    if (bodies[sex]) return bodies[sex];
    status.classList.remove("done");
    status.textContent = "Chargement du corps en 3D…";
    const gltf = await loader.loadAsync("${MODEL_URL}" + sex + ".glb", (e) => {
      if (e.total) status.textContent = "Chargement du corps en 3D… " + Math.round((e.loaded / e.total) * 100) + " %";
    });
    const found = {};
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const system = o.parent?.name;
      const kind = KIND[o.name] ?? (system === "skin" || system === "skeleton" ? system : null);
      if (!kind) { o.visible = false; return; }
      const look = LOOK[kind];
      o.material = new THREE.MeshStandardMaterial({ color: look.color, roughness: 0.6, metalness: 0 });
      o.userData.base = look.opacity ?? 1;
      // Peau et squelette, transparents, se dessinent après les organes.
      if (look.opacity) o.renderOrder = system === "skin" ? 2 : 1;
      found[KIND[o.name] ? o.name : o.uuid] = o;
    });
    status.classList.add("done");
    return (bodies[sex] = { root: gltf.scene, meshes: found });
  }
  async function wear(sex) {
    const body = await load(sex);
    if (current) scene.remove(current.root);
    current = body;
    meshes = body.meshes;
    scene.add(body.root);
    plan.querySelectorAll(".sex button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sex === sex)));
  }
  await wear("male");

  const boxOf = (keys) => {
    const b = new THREE.Box3();
    keys.forEach((k) => meshes[k] && b.expandByObject(meshes[k]));
    return b;
  };
  let tween = null;
  function show(n) {
    const view = VIEWS[n];
    if (!view) return;
    Object.entries(meshes).forEach(([key, m]) => {
      const lit = view.focus.includes(key);
      const op = KIND[key] ? (lit ? 1 : 0.18) : m.userData.base;
      m.material.opacity = op;
      m.material.transparent = op < 1;
      m.material.depthWrite = op === 1;
    });
    const b = boxOf(view.frame);
    const target = b.getCenter(new THREE.Vector3());
    const size = b.getSize(new THREE.Vector3());
    const fit = Math.max(size.y, size.x / camera.aspect) * 0.5 / Math.tan((camera.fov * Math.PI) / 360);
    const dist = fit * 1.35 + size.z;
    const a = (view.azimuth * Math.PI) / 180;
    const pol = controls.minPolarAngle;
    const to = new THREE.Vector3(Math.sin(a) * Math.sin(pol), Math.cos(pol), Math.cos(a) * Math.sin(pol)).multiplyScalar(dist).add(target);
    tween = { t0: performance.now(), d: still.matches ? 0 : 900, fromP: camera.position.clone(), fromT: controls.target.clone(), toP: to, toT: target };
    wake();
  }
  const resize = () => {
    const w = box.clientWidth, h = box.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  let running = false;
  function frame(now) {
    if (tween) {
      const k = tween.d ? Math.min(1, (now - tween.t0) / tween.d) : 1;
      const e = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(tween.fromP, tween.toP, e);
      controls.target.lerpVectors(tween.fromT, tween.toT, e);
      if (k === 1) tween = null;
    }
    const moving = controls.update() || tween;
    renderer.render(scene, camera);
    running = Boolean(moving);
    if (running) requestAnimationFrame(frame);
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
  controls.addEventListener("change", wake);
  controls.addEventListener("start", wake);
  new ResizeObserver(() => { resize(); wake(); }).observe(box);
  resize();
  camera.position.set(0, 1.2, 4);
  let step = Number(plan.querySelector(".steps li.on")?.dataset.step ?? 1);
  plan.addEventListener("step", (e) => show((step = e.detail)));
  show(step);
  tween && (tween.d = 0);
  plan.querySelectorAll(".sex button").forEach((b) => b.addEventListener("click", async () => {
    try { await wear(b.dataset.sex); show(step); }
    catch (err) { console.warn("corps 3D :", err); status.classList.remove("done"); status.textContent = "Ce corps n'a pas pu se charger."; }
  }));
}
main().catch((err) => {
  console.warn("corps 3D :", err);
  status.textContent = "Le corps en 3D n'a pas pu s'afficher (connexion ou navigateur trop ancien).";
});
`;
