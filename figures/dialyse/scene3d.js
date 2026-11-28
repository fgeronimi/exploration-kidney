// Vues 3D de la page (« Où », « Le circuit », « Les échanges » de la dialyse péritonéale). Module navigateur inliné tel quel par
// build.mjs ; la configuration (couleurs, étapes, URL du modèle) arrive dans #cfg3d.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const CFG = JSON.parse(document.getElementById("cfg3d").textContent);
const still = matchMedia("(prefers-reduced-motion: reduce)");
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Un fichier par sexe, téléchargé une fois pour toute la page ; chaque vue en fait sa copie.
const sources = {};
function fetchBody(sex) {
  if (!sources[sex]) {
    sources[sex] = loader.loadAsync(CFG.modelUrl + sex + ".glb", (e) => {
      // total est la taille compressée envoyée par le CDN, loaded la taille décompressée :
      // le rapport dépasse 1, on plafonne pour ne jamais afficher plus de 100 %.
      if (e.total) document.dispatchEvent(new CustomEvent("progress3d", { detail: Math.min(1, e.loaded / e.total) }));
    });
    sources[sex].catch(() => delete sources[sex]);
  }
  return sources[sex];
}

// extra : structures montrées en plus dans une seule vue (les intestins pour la DP).
function dress(gltf, extra = {}) {
  const root = gltf.scene.clone(true);
  const kinds = { ...CFG.kind, ...extra };
  const meshes = {}, all = [], skin = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const system = o.parent?.name;
    const named = Boolean(kinds[o.name]);
    const kind = kinds[o.name] ?? (system === "skin" || system === "skeleton" ? system : null);
    if (!kind) { o.visible = false; return; }
    const look = CFG.look[kind];
    o.material = new THREE.MeshStandardMaterial({ color: look.color, roughness: 0.6 });
    o.userData = { base: look.opacity ?? 1, named };
    // Peau et squelette, transparents, se dessinent après le reste.
    if (look.opacity) o.renderOrder = system === "skin" ? 3 : 2;
    if (named) meshes[o.name] = o;
    if (system === "skin") skin.push(o);
    all.push(o);
  });
  root.updateMatrixWorld(true);
  return { root, meshes, all, skin };
}

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...extra });
const glass = (color, opacity) => mat(color, { transparent: true, opacity, depthWrite: false, roughness: 0.15 });

function worldVerts(mesh) {
  const p = mesh.geometry.attributes.position, v = new THREE.Vector3(), out = [];
  for (let i = 0; i < p.count; i++) out.push(v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld).clone());
  return out;
}
const centroid = (pts) => pts.reduce((a, p) => a.add(p), V(0, 0, 0)).divideScalar(pts.length || 1);

// Tube le long d'une portion [t0, t1] d'une courbe.
function tubeOf(curve, t0, t1, radius, material) {
  const pts = [];
  for (let i = 0; i <= 80; i++) pts.push(curve.getPointAt(t0 + ((t1 - t0) * i) / 80));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, radius, 10), material);
  mesh.renderOrder = 1;
  return mesh;
}
const tAt = (curve, point) => {
  const pts = curve.getSpacedPoints(800);
  let best = 0;
  pts.forEach((p, i) => { if (p.distanceToSquared(point) < pts[best].distanceToSquared(point)) best = i; });
  return best / 800;
};

// Particules qui avancent le long d'une courbe, entrent par un bout et sortent par l'autre.
// À l'arrêt (active = false), celles qui sont en route finissent leur trajet et sortent ;
// aucune ne disparaît en plein tuyau.
function flow(curve, count, radius, color, period) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(radius, 10, 8), mat(color, { emissive: color, emissiveIntensity: 0.25 }), count);
  mesh.renderOrder = 1;
  const m = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const t = Array.from({ length: count }, (_, i) => i / count);
  const out = Array(count).fill(false);
  const f = { mesh, active: true };
  let last = null;
  f.tick = (time) => {
    const dt = last === null ? 0 : Math.min(0.1, time - last);
    last = time;
    for (let i = 0; i < count; i++) {
      if (out[i]) {
        if (!f.active) { mesh.setMatrixAt(i, hidden); continue; }
        out[i] = false;
        t[i] = -i / count;
      }
      t[i] += dt / period;
      if (t[i] >= 1) {
        if (f.active) t[i] -= 1;
        else { out[i] = true; mesh.setMatrixAt(i, hidden); continue; }
      }
      if (t[i] < 0) { mesh.setMatrixAt(i, hidden); continue; }
      m.setPosition(curve.getPointAt(t[i]));
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  // Arrêt immédiat, tuyau vide : utilisé quand la vue change d'un coup (pas en animation).
  f.empty = () => { out.fill(true); t.fill(0); f.active = false; for (let i = 0; i < count; i++) mesh.setMatrixAt(i, hidden); mesh.instanceMatrix.needsUpdate = true; };
  f.tick(0);
  return f;
}

// La machine et le circuit sanguin, branchés sur l'avant-bras gauche du corps donné.
function buildCircuit(body) {
  const C = CFG.colors;
  const artery = body.meshes.arteries_arm_l;
  if (!artery) return null;
  const verts = worldVerts(artery);
  const ymin = Math.min(...verts.map((v) => v.y));
  const band = (y) => centroid(verts.filter((v) => Math.abs(v.y - y) < 0.012));
  // Main ≈ 19 cm : la fistule radio-céphalique se fait juste au-dessus du poignet.
  const A = band(ymin + 0.22);
  const up = band(ymin + 0.34).sub(A).normalize();
  const side = Math.sign(A.x) || 1;
  const front = V(0, 0, 1);
  const skin = 0.035;
  const P1 = A.clone().addScaledVector(up, 0.035).addScaledVector(front, skin);
  const P2 = A.clone().addScaledVector(up, 0.13).addScaledVector(front, skin);

  const g = new THREE.Group();
  const anchors = {};
  const W = 0.42, D = 0.42, H = 1.22;
  const mx = A.x + side * 0.62, mz = -0.02;
  const F = mz + D / 2;
  // Les éléments de façade sont placés du côté du corps : la pompe vers le patient, le filtre au-delà.
  const fx = (dx) => mx - side * dx;

  // Caisson, socle et roues.
  const shell = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 4, 0.03), mat(C.machine));
  shell.position.set(mx, 0.14 + H / 2, mz);
  g.add(shell);
  const base = new THREE.Mesh(new RoundedBoxGeometry(W + 0.08, 0.05, D + 0.08, 3, 0.015), mat(C.machineLine));
  base.position.set(mx, 0.09, mz);
  g.add(base);
  for (const [x, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 20), mat("#55585f"));
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(mx + x * (W / 2), 0.035, mz + z * (D / 2));
    g.add(wheel);
  }
  // Écran incliné sur le dessus.
  const screen = new THREE.Group();
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.24, 0.03, 3, 0.01), mat("#3a3f4a"));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), mat("#cfe3f1", { emissive: "#8fb8d8", emissiveIntensity: 0.5 }));
  glow.position.z = 0.016;
  screen.add(bezel, glow);
  screen.position.set(mx, 0.14 + H + 0.1, mz + 0.08);
  screen.rotation.x = -0.35;
  g.add(screen);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 12), mat(C.machineLine));
  stem.position.set(mx, 0.14 + H + 0.03, mz + 0.06);
  g.add(stem);

  // Pompe à galets : carter, piste et rotor qui tourne.
  const Cp = V(fx(0.09), 1.0, F);
  const pump = new THREE.Group();
  pump.position.copy(Cp);
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 40), mat(C.machineLine));
  housing.rotation.x = Math.PI / 2;
  housing.position.z = 0.005;
  const rotor = new THREE.Group();
  rotor.position.z = 0.025;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 20), mat("#6a6e76"));
  hub.rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.012), mat("#8a8e96"));
  rotor.add(hub, arm);
  for (const s of [-1, 1]) {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 20), mat("#e4e4e4"));
    roller.rotation.x = Math.PI / 2;
    roller.position.x = s * 0.048;
    rotor.add(roller);
  }
  pump.add(housing, rotor);
  g.add(pump);
  anchors.pump = new THREE.Box3().setFromCenterAndSize(Cp.clone().add(V(0, 0.04, 0)), V(0.3, 0.3, 0.1));

  // Seringue d'héparine au-dessus de la pompe.
  const syringe = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.11, 16), glass("#ffffff", 0.6));
  const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 12), mat("#9aa0aa"));
  plunger.position.y = 0.07;
  syringe.add(barrel, plunger);
  syringe.rotation.z = (side * Math.PI) / 2;
  syringe.position.set(fx(0.09), 1.15, F + 0.02);
  g.add(syringe);

  // Le filtre (dialyseur), debout, tenu à distance de la façade.
  const dx = fx(-0.11), Dz = F + 0.07, Dy = 0.98, Dh = 0.28;
  const filter = new THREE.Group();
  filter.position.set(dx, Dy, Dz);
  filter.add(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, Dh, 28, 1, true), glass("#ffffff", 0.35)));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, r = i ? 0.012 : 0;
    const fibre = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, Dh - 0.02, 6), mat("#f2c9c3"));
    fibre.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    filter.add(fibre);
  }
  for (const [y, color] of [[Dh / 2, C.arterial], [-Dh / 2, C.venous]]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.025, 28), mat(color));
    cap.position.y = y;
    filter.add(cap);
  }
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, Dz - F), mat(C.machineLine));
  clamp.position.set(0, 0, -(Dz - F) / 2);
  filter.add(clamp);
  g.add(filter);
  anchors.filter = new THREE.Box3().setFromCenterAndSize(V(dx, Dy, Dz), V(0.22, 0.42, 0.1));

  // Piège à bulles sous le filtre.
  const Ty = 0.74;
  const trap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 18), glass(C.venous, 0.45));
  trap.position.set(dx, Ty, Dz);
  const detector = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.05, Dz - F + 0.01, 2, 0.006), mat(C.machineLine));
  detector.position.set(dx, Ty - 0.07, F + (Dz - F) / 2);
  g.add(trap, detector);

  // Circuit du sang : bras → pompe → filtre → piège → bras.
  const arc = (from, to, n = 10) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
      out.push(V(Cp.x + Math.cos(a) * 0.064, Cp.y + Math.sin(a) * 0.064, F + 0.025));
    }
    return out;
  };
  const toward = (a, b, k) => a.clone().lerp(b, k);
  const outA = P1.clone().addScaledVector(front, 0.1);
  const outV = P2.clone().addScaledVector(front, 0.1);
  // La piste de la pompe s'ouvre côté patient ; le sang entre en bas, fait le tour par le haut.
  const enter = side > 0 ? 225 : -45;
  const pumpOut = V(Cp.x + side * 0.085, Cp.y - 0.06, F + 0.03);
  const blood = new THREE.CatmullRomCurve3([
    P1.clone().addScaledVector(front, -0.012),
    P1.clone().addScaledVector(front, 0.03),
    outA,
    V(toward(outA, Cp, 0.5).x, 0.72, F + 0.16),
    V(Cp.x - side * 0.06, Cp.y - 0.12, F + 0.035),
    ...arc(enter, side > 0 ? enter - 270 : enter + 270, 18),
    pumpOut,
    V(dx, Dy + Dh / 2 + 0.1, Dz + 0.02),
    V(dx, Dy + Dh / 2 + 0.03, Dz),
    V(dx, Dy, Dz),
    V(dx, Dy - Dh / 2 - 0.03, Dz),
    V(dx, Ty + 0.035, Dz),
    V(dx, Ty - 0.035, Dz),
    V(dx, Ty - 0.11, Dz + 0.02),
    V(toward(outV, V(dx, 0, Dz), 0.5).x, 0.6, F + 0.16),
    outV,
    P2.clone().addScaledVector(front, 0.03),
    P2.clone().addScaledVector(front, -0.012),
  ], false, "centripetal");
  const tIn = tAt(blood, V(dx, Dy + Dh / 2 + 0.01, Dz));
  const tOut = tAt(blood, V(dx, Dy - Dh / 2 - 0.01, Dz));
  g.add(tubeOf(blood, 0, tIn, 0.004, glass(C.arterial, 0.8)));
  g.add(tubeOf(blood, tOut, 1, 0.004, glass(C.venous, 0.8)));
  const bloodFlow = flow(blood, 70, 0.0042, "#ffffff", 9);
  g.add(bloodFlow.mesh);

  // Héparine : un fin tuyau de la seringue vers la ligne artérielle.
  const hepEnd = blood.getPointAt(tAt(blood, pumpOut) + 0.04);
  const tip = V(Cp.x + side * 0.06, 1.15, F + 0.02);
  g.add(tubeOf(new THREE.CatmullRomCurve3([tip, V(tip.x + side * 0.025, 1.14, F + 0.03), hepEnd]), 0, 1, 0.002, mat("#ffffff")));

  // Dialysat : entre en bas du filtre, remonte à contre-courant, ressort en haut vers la machine.
  const px = dx + side * 0.03;
  const dial = new THREE.CatmullRomCurve3([
    V(px + side * 0.03, Dy - Dh / 2 + 0.03, F - 0.01),
    V(px + side * 0.01, Dy - Dh / 2 + 0.03, Dz - 0.01),
    V(dx + side * 0.018, Dy - Dh / 2 + 0.04, Dz),
    V(dx + side * 0.018, Dy + Dh / 2 - 0.04, Dz),
    V(px + side * 0.01, Dy + Dh / 2 - 0.03, Dz - 0.01),
    V(px + side * 0.03, Dy + Dh / 2 - 0.03, F - 0.01),
  ], false, "centripetal");
  const dIn = tAt(dial, V(dx + side * 0.018, Dy - Dh / 2 + 0.04, Dz));
  const dOut = tAt(dial, V(dx + side * 0.018, Dy + Dh / 2 - 0.04, Dz));
  g.add(tubeOf(dial, 0, dIn, 0.0045, glass(C.dialysateLine, 0.9)));
  g.add(tubeOf(dial, dOut, 1, 0.0045, glass(C.dialysateLine, 0.9)));
  const dialFlow = flow(dial, 14, 0.0032, "#2f6f97", 4);
  g.add(dialFlow.mesh);

  // Aiguilles à ailettes et fistule qui frémit.
  for (const [P, color] of [[P1, C.arterial], [P2, C.venous]]) {
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.035, 6), mat("#c9ccd2", { metalness: 0.6 }));
    needle.rotation.x = Math.PI / 2;
    needle.position.copy(P).addScaledVector(front, 0.005);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.003), mat(color));
    wings.position.copy(P).addScaledVector(front, 0.022);
    g.add(needle, wings);
  }
  const fistula = new THREE.Mesh(new THREE.SphereGeometry(0.007, 16, 12), mat(CFG.colors.capsule));
  fistula.position.copy(A).addScaledVector(front, 0.022);
  const thrill = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0015, 8, 32), mat(CFG.colors.capsule, { transparent: true }));
  thrill.position.copy(fistula.position);
  g.add(fistula, thrill);

  const around = (pts, pad) => new THREE.Box3().setFromPoints(pts).expandByScalar(pad);
  anchors.arm = around([A, P1, P2, outA, outV], 0.09);
  anchors.back = around([V(dx, Ty, Dz), P2, outV, V(dx, Dy, Dz)], 0.05);
  anchors.all = new THREE.Box3().setFromObject(g).union(anchors.arm);

  const pins = [
    [1, A.clone().addScaledVector(front, 0.05).add(V(-side * 0.05, -0.02, 0))],
    [2, Cp.clone().add(V(0, 0.11, 0.03))],
    [3, V(dx - side * 0.07, Dy + 0.08, Dz)],
    [4, V(dx - side * 0.06, Ty, Dz)],
  ];
  const tick = (time) => {
    rotor.rotation.z = -side * time * 2.6;
    bloodFlow.tick(time);
    dialFlow.tick(time);
    const k = (time % 1);
    thrill.scale.setScalar(0.6 + 1.8 * k);
    thrill.material.opacity = 1 - k;
  };
  return { group: g, anchors, pins, tick };
}

// Dialyse péritonéale : cathéter, liquide dans le ventre, poches (DPCA) ou cycleuse (DPA).
// Tout est placé à partir des repères du corps (reins, vessie, peau du ventre).
function buildPD(body) {
  const C = CFG.colors;
  const { kidney_l: kl, kidney_r: kr, bladder } = body.meshes;
  if (!kl || !kr || !bladder || !body.skin.length) return null;
  const centerOf = (o) => new THREE.Box3().setFromObject(o).getCenter(V(0, 0, 0));
  const K = centerOf(kl).add(centerOf(kr)).multiplyScalar(0.5);
  const B = centerOf(bladder);
  const skin = body.skin.flatMap(worldVerts);
  const frontAt = (x, y, r = 0.015) => {
    const near = skin.filter((v) => Math.abs(v.x - x) < r && Math.abs(v.y - y) < r);
    return near.length ? Math.max(...near.map((v) => v.z)) : null;
  };
  const reach = Math.max(...skin.filter((v) => v.y > 0.6 && v.y < 1.2).map((v) => Math.abs(v.x)));
  // Nombril : quelques centimètres sous le milieu des reins (L3–L4), à la surface du ventre.
  const yN = K.y - 0.07;
  const zF = frontAt(0, yN) ?? K.z + 0.15;
  const side = 1;
  const E = V(side * 0.07, yN - 0.05, 0);
  E.z = (frontAt(E.x, E.y) ?? zF) + 0.002;
  const I = V(side * 0.035, yN - 0.02, zF - 0.035);
  const tm = V(side * 0.055, yN - 0.03, zF - 0.012);
  const T = V(0, B.y + 0.015, B.z - 0.05);
  const mid = V(side * 0.02, (I.y + T.y) / 2, zF - 0.07);
  const out1 = E.clone().add(V(side * 0.005, -0.04, 0.03));
  const Cn = E.clone().add(V(side * 0.02, -0.12, 0.07));
  const Y = Cn.clone().add(V(side * 0.07, -0.06, 0.05));
  const inside = [E, tm, I, mid, T];

  const g = new THREE.Group();
  const capd = new THREE.Group(), apd = new THREE.Group();
  g.add(capd, apd);

  // Cathéter : sous la peau (tunnel), puis dans le ventre jusqu'au bas du bassin.
  const cath = new THREE.CatmullRomCurve3([out1, ...inside], false, "centripetal");
  g.add(tubeOf(cath, 0, 1, 0.0032, glass("#ffffff", 0.9)));
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0032, 8, 32), glass("#ffffff", 0.9));
  coil.position.copy(T);
  coil.rotation.y = Math.PI / 2;
  g.add(coil);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 14), mat("#d9cfc0"));
  cuff.position.copy(tm);
  g.add(cuff);

  // Liquide dans le ventre : un volume dont le niveau monte et descend (plan de coupe).
  const R = V(0.105, Math.max(0.09, (K.y - B.y) / 2 + 0.02), 0.07);
  const L = V(0, (K.y + B.y) / 2 - 0.01, zF - 0.09);
  const cut = new THREE.Plane(V(0, -1, 0), L.y);
  const pool = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mat("#8fc3e6", { transparent: true, opacity: 0.5, depthWrite: false, clippingPlanes: [cut], side: THREE.DoubleSide }));
  pool.scale.copy(R);
  pool.position.copy(L);
  pool.renderOrder = 1;
  g.add(pool);

  // DPCA : poche neuve sur une potence, poche de vidange au sol, raccord en Y.
  const px = side * (reach + 0.22), pz = 0.12;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.85, 12), mat("#9aa0aa", { metalness: 0.5 }));
  pole.position.set(px, 0.925, pz);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.025, 30), mat("#7d828b"));
  foot.position.set(px, 0.0125, pz);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.008), mat("#9aa0aa"));
  hook.position.set(px - side * 0.06, 1.82, pz);
  capd.add(pole, foot, hook);
  const bag = (w, h, d, color) => {
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(d, w) / 2.2), glass(color, 0.55)));
    grp.add(new THREE.Mesh(new RoundedBoxGeometry(w + 0.006, h + 0.006, d * 0.4, 2, 0.003), glass("#ffffff", 0.35)));
    return grp;
  };
  const full = bag(0.17, 0.25, 0.04, "#9fcbe8");
  const fullAt = V(px - side * 0.12, 1.66, pz);
  full.position.copy(fullAt);
  const drainBag = bag(0.25, 0.17, 0.035, "#cbb8dd");
  drainBag.rotation.x = -Math.PI / 2;
  const drainAt = V(side * (reach + 0.02), 0.022, 0.32);
  drainBag.position.copy(drainAt);
  capd.add(full, drainBag);
  const yJoint = new THREE.Mesh(new THREE.SphereGeometry(0.01, 14, 10), mat("#ffffff"));
  yJoint.position.copy(Y);
  const connector = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 14), mat("#b9bec6", { metalness: 0.5 }));
  connector.position.copy(Cn);
  g.add(connector);
  capd.add(yJoint);

  const fillPath = new THREE.CatmullRomCurve3([
    V(fullAt.x, fullAt.y - 0.13, pz), V(fullAt.x, fullAt.y - 0.4, pz + 0.02),
    V(Y.x + side * 0.12, Y.y + 0.12, Y.z + 0.06), Y, Cn, out1, ...inside,
  ], false, "centripetal");
  const drainPath = new THREE.CatmullRomCurve3([
    ...[...inside].reverse(), out1, Cn, Y,
    V(Y.x + side * 0.05, Y.y - 0.22, Y.z + 0.08), V(drainAt.x, 0.12, drainAt.z), V(drainAt.x, 0.04, drainAt.z),
  ], false, "centripetal");
  const tY = tAt(fillPath, Y);
  capd.add(tubeOf(fillPath, 0, tY, 0.0035, glass(C.dialysateLine, 0.85)));
  capd.add(tubeOf(drainPath, tAt(drainPath, Y), 1, 0.0035, glass("#b79fcf", 0.85)));
  g.add(tubeOf(new THREE.CatmullRomCurve3([Cn, out1]), 0, 1, 0.0035, glass("#ffffff", 0.9)));
  capd.add(tubeOf(new THREE.CatmullRomCurve3([Y, Cn]), 0, 1, 0.0035, glass("#ffffff", 0.9)));

  // DPA : cycleuse sur une table de chevet, de l'autre côté du corps.
  const tx = -side * (reach + 0.32), tz = 0.05, top = 0.68;
  const table = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.03, 0.4, 2, 0.01), mat("#d8cfc4"));
  table.position.set(tx, top, tz);
  apd.add(table);
  for (const [dx, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, top, 10), mat("#bfb4a7"));
    leg.position.set(tx + dx * 0.18, top / 2, tz + dz * 0.17);
    apd.add(leg);
  }
  const cycler = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.16, 0.3, 3, 0.02), mat(C.machine));
  cycler.position.set(tx, top + 0.095, tz);
  const tray = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.03, 0.22, 2, 0.01), mat(C.machineLine));
  tray.position.set(tx, top + 0.19, tz);
  const warm = bag(0.22, 0.03, 0.18, "#9fcbe8");
  warm.position.set(tx, top + 0.215, tz);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.06), mat("#cfe3f1", { emissive: "#8fb8d8", emissiveIntensity: 0.5 }));
  panel.position.set(tx - side * 0.05, top + 0.11, tz + 0.151);
  apd.add(cycler, tray, warm, panel);
  const port = V(tx + side * 0.16, top + 0.07, tz + 0.08);
  const apdPath = new THREE.CatmullRomCurve3([
    port, V(port.x + side * 0.12, top - 0.02, tz + 0.2), V(0, Cn.y - 0.12, Cn.z + 0.2), Cn, out1, ...inside,
  ], false, "centripetal");
  apd.add(tubeOf(apdPath, 0, tAt(apdPath, Cn), 0.0035, glass(C.dialysateLine, 0.85)));

  const flows = {
    fill: flow(fillPath, 26, 0.0045, "#2f6f97", 7),
    drain: flow(drainPath, 26, 0.0045, C.waste, 7),
    apd: flow(apdPath, 26, 0.0045, "#2f6f97", 7),
  };
  capd.add(flows.fill.mesh, flows.drain.mesh);
  apd.add(flows.apd.mesh);
  Object.values(flows).forEach((f) => f.empty());

  const around = (pts, pad) => new THREE.Box3().setFromPoints(pts).expandByScalar(pad);
  const belly = around([E, T, I, L.clone().add(R), L.clone().sub(R)], 0.05);
  const anchors = {
    belly,
    exit: around([E, out1, Cn, tm], 0.07),
    capd: belly.clone().union(around([fullAt, drainAt, V(px, 1.85, pz)], 0.12)),
    apd: belly.clone().union(around([port, V(tx, top + 0.25, tz), V(tx, top, tz)], 0.2)),
  };
  const pins = [
    [1, E.clone().add(V(side * 0.05, 0.02, 0.04))],
    [2, fullAt.clone().add(V(-side * 0.13, 0.08, 0)), "capd"],
    [3, L.clone().add(V(-0.13, 0.02, R.z))],
    [4, drainAt.clone().add(V(0, 0.1, 0)), "capd"],
    [5, V(tx, top + 0.32, tz), "apd"],
  ];

  // Niveau du liquide (0 vide, 1 plein) qui tend vers la cible de l'étape ; le flux coule
  // tant que le niveau change.
  const rig = { group: g, anchors, pins, mode: "capd", level: 0.6, target: 0.6, flow: null, rate: 1 / 6 };
  const applyLevel = () => { cut.constant = L.y - R.y + 2 * R.y * rig.level; };
  rig.setView = (view, now) => {
    rig.mode = view.mode ?? "capd";
    capd.visible = rig.mode === "capd";
    apd.visible = rig.mode === "apd";
    const [from, to] = Array.isArray(view.level) ? view.level : [null, view.level ?? 0.6];
    if (from !== null && !now) rig.level = from;
    rig.target = to;
    rig.flow = view.flow ?? null;
    if (now || still.matches) { rig.level = to; Object.values(flows).forEach((f) => f.empty()); }
    applyLevel();
  };
  let last = null;
  rig.tick = (time) => {
    const dt = last === null ? 0 : Math.min(0.1, time - last);
    last = time;
    const moving = Math.abs(rig.target - rig.level) > 0.002;
    if (moving) rig.level += Math.sign(rig.target - rig.level) * Math.min(Math.abs(rig.target - rig.level), rig.rate * dt);
    applyLevel();
    for (const [name, f] of Object.entries(flows)) {
      f.active = moving && rig.flow === name;
      f.tick(time);
    }
  };
  applyLevel();
  return rig;
}

class Viewer {
  // box : la zone 3D de cette vue (une section a aussi celle de l'aquarium, en mode enfant).
  constructor(plan, section, box = plan.querySelector(".body3d:not(.aqua3d)")) {
    this.plan = plan;
    this.section = section;
    this.box = box;
    this.status = this.box.querySelector(".status");
    this.bodies = {};
    this.rigs = {};
    this.step = Number(plan.querySelector(".steps li.on")?.dataset.step ?? 0);
    this.sex = "male";
    this.ready = false;
    this.visible = false;
    // Le contexte WebGL n'est créé qu'à l'approche de la section : trois vues 3D ouvertes
    // d'un coup, c'est trop de mémoire pour un téléphone.
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !this.ready) this.init();
      else this.wake();
    }, { rootMargin: "300px 0px" }).observe(this.box);
    plan.addEventListener("step", (e) => this.show((this.step = e.detail)));
    document.addEventListener("progress3d", (e) => {
      if (!this.body && !this.section.mode) this.status.textContent = "Chargement du corps en 3D… " + Math.round(e.detail * 100) + " %";
    });
  }
  init() {
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.box.querySelector("canvas"), antialias: true, alpha: true });
    } catch (err) {
      console.warn("3D :", err);
      this.status.textContent = "La vue en 3D n'a pas pu s'afficher (navigateur trop ancien).";
      return;
    }
    this.ready = true;
    this.renderer.localClippingEnabled = true;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c8bc, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(1, 2, 3);
    this.scene.add(sun);
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.02, 20);
    this.camera.position.set(0, 1.2, 4);
    const c = (this.controls = new OrbitControls(this.camera, this.renderer.domElement));
    // Rotation horizontale seulement : le glissé vertical fait défiler la page.
    c.enableZoom = false;
    c.enablePan = false;
    c.enableDamping = true;
    c.minPolarAngle = c.maxPolarAngle = Math.PI * 0.46;
    c.addEventListener("change", () => this.wake());
    c.addEventListener("start", () => this.wake());
    this.running = false;
    this.clock = new THREE.Clock();
    new ResizeObserver(() => { this.resize(); this.wake(); }).observe(this.box);
    this.resize();
    this.wear(this.sex).catch((err) => this.fail(err));
  }
  fail(err) {
    console.warn("3D :", err);
    this.status.classList.remove("done");
    this.status.textContent = "Le corps en 3D n'a pas pu se charger (connexion ?).";
  }
  async wear(sex) {
    this.sex = sex;
    this.plan.querySelectorAll(".sex button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sex === sex)));
    if (!this.ready) return;
    if (!this.bodies[sex]) this.status.classList.remove("done");
    const gltf = await fetchBody(sex);
    if (this.sex !== sex) return;
    const body = (this.bodies[sex] ??= dress(gltf, this.section.extraKind));
    if (this.body) this.scene.remove(this.body.root);
    if (this.rig) this.scene.remove(this.rig.group);
    this.body = body;
    this.scene.add(body.root);
    const build = this.section.circuit ? buildCircuit : this.section.pd ? buildPD : null;
    this.rig = null;
    if (build) {
      this.rig = this.rigs[sex] ??= build(body);
      if (this.rig) {
        this.scene.add(this.rig.group);
        this.makePins();
      }
    }
    this.status.classList.add("done");
    this.plan.querySelectorAll(".sex button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sex === sex)));
    this.show(this.step, true);
  }
  makePins() {
    this.box.querySelectorAll(".pin3d").forEach((p) => p.remove());
    this.pinEls = this.rig.pins.map(([n, pos, mode]) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "pin3d";
      el.textContent = n;
      el.setAttribute("aria-label", "Étape " + n);
      el.addEventListener("click", () => this.plan.querySelector('.steps li[data-step="' + n + '"] > button')?.click());
      this.box.append(el);
      return { n, pos, el, mode };
    });
  }
  frameBox(keys) {
    const b = new THREE.Box3();
    for (const k of keys) {
      if (this.rig?.anchors[k]) b.union(this.rig.anchors[k]);
      else if (this.body.meshes[k]) b.expandByObject(this.body.meshes[k]);
    }
    return b;
  }
  show(n, now = false) {
    const view = this.section.views[n];
    if (!view || !this.body || !this.ready) return;
    for (const m of this.body.all) {
      const op = m.userData.named ? (view.focus.includes(m.name) ? 1 : 0.18) : m.userData.base;
      m.material.opacity = op;
      m.material.transparent = op < 1;
      m.material.depthWrite = op === 1;
    }
    this.rig?.setView?.(view, now);
    this.pinEls?.forEach((p) => p.el.classList.toggle("on", p.n === n));
    const b = this.frameBox(view.frame);
    const target = b.getCenter(V(0, 0, 0));
    const size = b.getSize(V(0, 0, 0));
    const cam = this.camera;
    const fit = (Math.max(size.y, size.x / cam.aspect) * 0.5) / Math.tan((cam.fov * Math.PI) / 360);
    const dist = fit * (view.pad ?? 1.35) + size.z;
    const a = (view.azimuth * Math.PI) / 180;
    const pol = this.controls.minPolarAngle;
    const to = V(Math.sin(a) * Math.sin(pol), Math.cos(pol), Math.cos(a) * Math.sin(pol)).multiplyScalar(dist).add(target);
    this.tween = { t0: performance.now(), d: now || still.matches ? 0 : 900, fromP: cam.position.clone(), fromT: this.controls.target.clone(), toP: to, toT: target };
    this.wake();
  }
  resize() {
    const w = this.box.clientWidth, h = this.box.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  animated() { return Boolean(this.rig) && this.visible && !still.matches; }
  wake() {
    if (this.running || !this.ready) return;
    this.running = true;
    requestAnimationFrame((t) => this.frame(t));
  }
  frame(now) {
    const tw = this.tween;
    if (tw) {
      const k = tw.d ? Math.min(1, (now - tw.t0) / tw.d) : 1;
      const e = 1 - Math.pow(1 - k, 3);
      this.camera.position.lerpVectors(tw.fromP, tw.toP, e);
      this.controls.target.lerpVectors(tw.fromT, tw.toT, e);
      if (k === 1) this.tween = null;
    }
    const moving = this.controls.update() || this.tween;
    if (this.rig && this.animated()) this.rig.tick(this.clock.getElapsedTime());
    this.renderer.render(this.scene, this.camera);
    this.placePins();
    this.running = Boolean(moving) || this.animated();
    if (this.running) requestAnimationFrame((t) => this.frame(t));
  }
  placePins() {
    if (!this.pinEls) return;
    const w = this.box.clientWidth, h = this.box.clientHeight, v = V(0, 0, 0);
    for (const p of this.pinEls) {
      v.copy(p.pos).project(this.camera);
      const off = v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || (p.mode && p.mode !== this.rig.mode);
      p.el.style.visibility = off ? "hidden" : "visible";
      p.el.style.transform = "translate(" + ((v.x + 1) / 2) * w + "px," + ((1 - v.y) / 2) * h + "px)";
    }
  }
}

const viewers = [];
for (const [id, section] of Object.entries(CFG.sections)) {
  const plan = document.getElementById(id);
  if (!plan) continue;
  viewers.push(new Viewer(plan, section));
}
// Le choix Homme / Femme vaut pour toutes les vues, y compris celles pas encore créées.
const wearAll = (sex) => viewers.forEach((v) => v.wear(sex).catch((err) => v.fail(err)));
document.querySelectorAll(".sex button").forEach((b) => b.addEventListener("click", () => wearAll(b.dataset.sex)));
still.addEventListener("change", () => viewers.forEach((v) => v.wake()));
