
// ---------- Mode enfant : l'aquarium ----------
// Ajouté à la suite de scene3d.js dans le même module : réutilise THREE, V, mat, glass,
// flow, tubeOf, tAt, still, CFG, Viewer et viewers. L'eau est le sang, la pompe le cœur,
// les deux filtres les reins. Les saletés (violet urée, vert potassium) sortent des poissons
// et finissent toujours dans un objet (filtre, petit bac, robinet) : rien ne disparaît en pleine eau.

const AQ = { w: 1.2, h: 0.6, d: 0.46, water: 0.55, floor: -0.64 };
const HW = AQ.w / 2, HD = AQ.d / 2;

// Hasard reproductible : le décor est le même à chaque chargement.
function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const ease = (k) => k * k * (3 - 2 * k);
const box = (w, h, d, color, extra) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.012, Math.min(w, h, d) * 0.2)), mat(color, extra));
const cyl = (r, h, color, extra, seg = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat(color, extra));
const at = (o, x, y, z) => (o.position.set(x, y, z), o);
const curveOf = (pts, closed = false) => new THREE.CatmullRomCurve3(pts, closed, "centripetal");
const around = (pts, pad) => new THREE.Box3().setFromPoints(pts).expandByScalar(pad);

// Fond bleu collé derrière la vitre du fond, comme dans un vrai aquarium.
function backdrop() {
  const c = document.createElement("canvas");
  c.width = 4; c.height = 256;
  const x = c.getContext("2d");
  const gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#9fd6ea");
  gr.addColorStop(1, "#3f8db5");
  x.fillStyle = gr;
  x.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(AQ.w, AQ.h), new THREE.MeshBasicMaterial({ map: tex }));
}

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.6);
  s.bezierCurveTo(-0.1, -0.45, -1, 0, -0.55, 0.45);
  s.bezierCurveTo(-0.3, 0.7, 0, 0.55, 0, 0.3);
  s.bezierCurveTo(0, 0.55, 0.3, 0.7, 0.55, 0.45);
  s.bezierCurveTo(1, 0, 0.1, -0.45, 0, -0.6);
  return s;
}

function makeFish(color, size) {
  const f = new THREE.Group();
  const skin = mat(color, { roughness: 0.4 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), skin);
  body.scale.set(0.05, 0.03, 0.017);
  const tailPivot = at(new THREE.Group(), -0.042, 0, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.042, 4), skin);
  tail.rotation.z = -Math.PI / 2;
  tail.scale.set(1, 1, 0.3);
  tail.position.x = -0.018;
  tailPivot.add(tail);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.026, 4), skin);
  fin.scale.set(1, 1, 0.3);
  at(fin, -0.004, 0.03, 0).rotation.z = 0.5;
  f.add(body, tailPivot, fin);
  // Une bande blanche sur le corps, et deux yeux.
  const band = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat("#ffffff"));
  band.scale.set(0.008, 0.0305, 0.0172);
  at(band, 0.012, 0, 0);
  f.add(band);
  for (const s of [-1, 1]) {
    f.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), mat("#ffffff")), 0.031, 0.008, s * 0.011));
    f.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 6), mat("#151821")), 0.035, 0.009, s * 0.015));
  }
  f.scale.setScalar(size);
  f.userData.tail = tailPivot;
  return f;
}

function buildAquarium(mode) {
  const C = CFG.colors;
  const rand = seeded(11);
  const g = new THREE.Group();
  const anchors = {};
  const pins = [];
  const tickers = [];

  // Le meuble, ses portes et ses poignées.
  g.add(at(box(AQ.w + 0.12, 0.62, AQ.d + 0.1, "#7a5a42", { roughness: 0.75 }), 0, AQ.floor + 0.31, 0));
  for (const s of [-1, 1]) {
    g.add(at(box(AQ.w / 2 - 0.06, 0.5, 0.012, "#8b6b50", { roughness: 0.7 }), (s * AQ.w) / 4, AQ.floor + 0.31, HD + 0.055));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), mat("#cdb57e", { metalness: 0.6, roughness: 0.3 })), s * 0.045, AQ.floor + 0.36, HD + 0.067));
  }

  // La cuve : cadre noir, vitres, fond bleu, couvercle sur l'arrière (l'avant reste ouvert
  // pour les tuyaux).
  const trim = "#272b33";
  g.add(at(box(AQ.w + 0.03, 0.03, AQ.d + 0.03, trim), 0, -0.005, 0));
  for (const z of [-1, 1]) g.add(at(box(AQ.w + 0.03, 0.022, 0.016, trim), 0, AQ.h, z * (HD + 0.008)));
  for (const x of [-1, 1]) g.add(at(box(0.016, 0.022, AQ.d + 0.03, trim), x * (HW + 0.008), AQ.h, 0));
  for (const [x, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) g.add(at(box(0.016, AQ.h, 0.016, trim), x * (HW + 0.008), AQ.h / 2, z * (HD + 0.008)));
  const pane = glass("#dff2f8", 0.1);
  for (const z of [-1, 1]) {
    const p = at(new THREE.Mesh(new THREE.BoxGeometry(AQ.w, AQ.h, 0.004), pane), 0, AQ.h / 2, z * HD);
    p.renderOrder = 5;
    g.add(p);
  }
  // En mode DP, la vitre de gauche est remplacée par la grille du petit bac.
  for (const x of mode === "pd" ? [1] : [-1, 1]) {
    const p = at(new THREE.Mesh(new THREE.BoxGeometry(0.004, AQ.h, AQ.d), pane), x * HW, AQ.h / 2, 0);
    p.renderOrder = 5;
    g.add(p);
  }
  g.add(at(backdrop(), 0, AQ.h / 2, -HD - 0.004));
  const lidD = AQ.d * 0.62;
  g.add(at(box(AQ.w + 0.04, 0.03, lidD, trim), 0, AQ.h + 0.026, -HD - 0.02 + lidD / 2));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(AQ.w - 0.1, 0.006, 0.03), mat("#fff6d8", { emissive: "#fff2c0", emissiveIntensity: 0.8 })), 0, AQ.h + 0.009, -HD + lidD / 2));

  // L'eau : un volume teinté et sa surface, dont la couleur et le niveau changent.
  const waterMat = mat("#a8dcec", { transparent: true, opacity: 0.18, depthWrite: false, roughness: 0.1 });
  const water = new THREE.Mesh(new THREE.BoxGeometry(AQ.w - 0.012, 1, AQ.d - 0.012), waterMat);
  water.renderOrder = 4;
  const surfMat = mat("#e3f5fa", { transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(AQ.w - 0.012, AQ.d - 0.012), surfMat);
  surface.rotation.x = -Math.PI / 2;
  surface.renderOrder = 4;
  g.add(water, surface);
  const clear = new THREE.Color("#a8dcec"), murky = new THREE.Color("#8d9a5e");
  const waterState = { level: 0.86, load: 0 };
  const applyWater = () => {
    const h = AQ.water * waterState.level;
    water.scale.y = h;
    water.position.y = h / 2 + 0.002;
    surface.position.y = h + 0.002;
    waterMat.color.copy(clear).lerp(murky, waterState.load);
    waterMat.opacity = 0.16 + 0.34 * waterState.load;
    surfMat.color.copy(clear).lerp(murky, waterState.load * 0.8).offsetHSL(0, 0, 0.1);
  };

  // Le gravier.
  const PEBBLES = ["#d9c7a5", "#c4ad86", "#a8916d", "#e6dcc8", "#8a7a63", "#b9a27f"];
  const gravel = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.011, 0), mat("#ffffff", { roughness: 0.9 }), 560);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = V(1, 1, 1), col = new THREE.Color();
  for (let i = 0; i < 560; i++) {
    e.set(rand() * 6, rand() * 6, rand() * 6);
    q.setFromEuler(e);
    sc.setScalar(0.7 + rand() * 0.9);
    m4.compose(V((rand() - 0.5) * (AQ.w - 0.03), 0.006 + rand() * 0.02, (rand() - 0.5) * (AQ.d - 0.03)), q, sc);
    gravel.setMatrixAt(i, m4);
    gravel.setColorAt(i, col.set(PEBBLES[Math.floor(rand() * PEBBLES.length)]));
  }
  g.add(gravel);

  // Des pierres et un petit château.
  for (const [x, z, r, c] of [[-0.12, 0.13, 0.05, "#8d9096"], [0.08, 0.15, 0.035, "#a3a6ab"], [0.2, -0.17, 0.06, "#7d8086"]]) {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat(c, { roughness: 0.85, flatShading: true }));
    s.scale.y = 0.6;
    g.add(at(s, x, r * 0.45, z));
  }
  const castle = at(new THREE.Group(), -0.06, 0, -0.13);
  const stone = "#d9cbb0", roof = "#c0574a", dark = "#3a3430";
  castle.add(at(box(0.15, 0.09, 0.05, stone, { roughness: 0.8 }), 0, 0.045, 0));
  for (let i = 0; i < 4; i++) castle.add(at(box(0.022, 0.018, 0.05, stone), -0.055 + i * 0.037, 0.098, 0));
  for (const s of [-1, 1]) {
    castle.add(at(cyl(0.028, 0.15, stone, { roughness: 0.8 }), s * 0.08, 0.075, 0));
    castle.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.06, 20), mat(roof)), s * 0.08, 0.18, 0));
    castle.add(at(box(0.012, 0.02, 0.004, dark), s * 0.08, 0.11, 0.028));
  }
  const door = at(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.006, 16, 1, false, 0, Math.PI), mat(dark)), 0, 0.03, 0.026);
  door.rotation.x = Math.PI / 2;
  castle.add(door, at(box(0.036, 0.03, 0.006, dark), 0, 0.015, 0.026));
  g.add(castle);

  // Les plantes, qui ondulent doucement.
  const GREENS = ["#3f8f4f", "#56a85e", "#2f7a45", "#79b86a"];
  const blades = [];
  for (const [cx, cz] of [[-0.3, -0.17], [-0.46, 0.12], [0.12, -0.18], [0.24, 0.13], [0.54, 0.12], [-0.2, 0.15]]) {
    for (let i = 0; i < 6; i++) {
      const h = 0.16 + rand() * 0.26;
      const bx = cx + (rand() - 0.5) * 0.05, bz = cz + (rand() - 0.5) * 0.04;
      const dx = (rand() - 0.5) * 0.08, dz = (rand() - 0.5) * 0.05;
      const pivot = at(new THREE.Group(), bx, 0.01, bz);
      const c = curveOf([V(0, 0, 0), V(dx * 0.3, h * 0.35, dz * 0.3), V(dx * 0.8, h * 0.7, dz * 0.7), V(dx, h, dz)]);
      pivot.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.0055, 5), mat(GREENS[Math.floor(rand() * GREENS.length)], { roughness: 0.7 })));
      pivot.userData.phase = rand() * 6;
      blades.push(pivot);
      g.add(pivot);
    }
  }

  // La pompe (le cœur), rouge, avec un cœur blanc sur la face, et son fil électrique.
  const pumpAt = V(-0.5, 0.1, -0.17);
  const pump = at(new THREE.Group(), pumpAt.x, pumpAt.y, pumpAt.z);
  pump.add(box(0.09, 0.12, 0.07, C.arterial, { roughness: 0.35 }));
  pump.add(at(cyl(0.013, 0.05, "#b3352f"), 0.06, 0.03, 0).rotateZ(Math.PI / 2));
  const heart = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape(), { depth: 0.2, bevelEnabled: false }), mat("#ffffff"));
  heart.scale.setScalar(0.03);
  pump.add(at(heart, 0, 0.005, 0.034));
  g.add(pump);
  const cord = curveOf([V(pumpAt.x, pumpAt.y + 0.06, pumpAt.z - 0.02), V(pumpAt.x + 0.02, 0.4, -HD + 0.012), V(pumpAt.x + 0.03, AQ.h + 0.06, -HD - 0.01), V(pumpAt.x + 0.04, AQ.h - 0.1, -HD - 0.03)]);
  g.add(tubeOf(cord, 0, 1, 0.004, mat("#22252b")));

  // Les deux filtres (les reins), éponges à côtes posées au fond.
  const tired = mode === "hd" || mode === "pd";
  const spongeColor = tired ? "#a99d98" : C.capsule;
  const filterAt = [V(0.31, 0, -0.16), V(0.46, 0, -0.16)];
  for (const p of filterAt) {
    const f = at(new THREE.Group(), p.x, 0, p.z);
    f.add(at(cyl(0.05, 0.016, "#5d6169"), 0, 0.024, 0));
    f.add(at(cyl(0.045, 0.17, spongeColor, { roughness: 0.95 }), 0, 0.115, 0));
    for (let i = 0; i < 5; i++) f.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.004, 6, 28), mat(tired ? "#8f8580" : "#8e4c44")), 0, 0.05 + i * 0.033, 0).rotateX(Math.PI / 2));
    f.add(at(cyl(0.03, 0.03, "#5d6169"), 0, 0.215, 0));
    f.add(at(cyl(0.009, 0.28, "#cfd6da", { transparent: true, opacity: 0.6 }), 0, 0.37, 0));
    f.add(at(cyl(0.009, 0.04, "#cfd6da", { transparent: true, opacity: 0.6 }), 0.016, 0.505, 0).rotateZ(Math.PI / 2));
    g.add(f);
  }
  const filterCenters = filterAt.map((p) => V(p.x, 0.12, p.z));
  anchors.filters = around([V(0.22, 0, -0.2), V(0.55, 0.52, -0.12)], 0.08);
  anchors.pump = around([pumpAt.clone().add(V(-0.06, -0.08, -0.04)), pumpAt.clone().add(V(0.2, 0.2, 0.04))], 0.14);
  anchors.tank = around([V(-HW - 0.02, -0.12, -HD), V(HW + 0.02, AQ.h + 0.05, HD)], 0.02);

  // Les bulles de la pierre à air : elles montent et sortent par la surface.
  const stoneAt = V(-0.28, 0.014, 0.08);
  g.add(at(cyl(0.02, 0.016, "#5a6c7a", { roughness: 0.9 }), stoneAt.x, stoneAt.y, stoneAt.z));
  g.add(tubeOf(curveOf([stoneAt.clone().add(V(-0.02, 0, 0)), V(-0.34, 0.02, -0.1), V(-0.36, 0.3, -HD + 0.01), V(-0.37, AQ.h + 0.05, -HD - 0.02)]), 0, 1, 0.003, mat("#cfd6da", { transparent: true, opacity: 0.7 })));
  const BUB = 18;
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat("#ffffff", { transparent: true, opacity: 0.65, depthWrite: false }), BUB);
  bubbles.renderOrder = 4;
  g.add(bubbles);
  const bubblePhase = Array.from({ length: BUB }, () => rand());
  tickers.push((t) => {
    const top = AQ.water * waterState.level;
    for (let i = 0; i < BUB; i++) {
      const k = (t * 0.22 + bubblePhase[i]) % 1;
      const r = 0.004 + 0.004 * bubblePhase[i];
      m4.compose(V(stoneAt.x + Math.sin(t * 3 + i) * 0.008, stoneAt.y + 0.01 + k * (top - stoneAt.y - 0.015), stoneAt.z + Math.cos(t * 2 + i) * 0.006), q.identity(), sc.setScalar(r));
      bubbles.setMatrixAt(i, m4);
    }
    bubbles.instanceMatrix.needsUpdate = true;
  });

  // Les poissons.
  const FISH = [
    ["#f08a24", 1, [0, 0.3, 0], 0.4, 0.12, 0.35],
    ["#f2c12e", 0.85, [-0.1, 0.22, 0.02], 0.3, 0.1, -0.45],
    ["#e0533d", 1.1, [0.1, 0.37, 0], 0.32, 0.11, 0.4],
    ["#4aa3d8", 0.9, [0, 0.16, 0.04], 0.38, 0.09, -0.3],
    ["#f08a24", 0.75, [-0.15, 0.33, 0.03], 0.22, 0.08, 0.55],
    ["#9b6bd0", 0.8, [0.2, 0.25, 0.02], 0.2, 0.1, -0.5],
  ];
  const fishes = FISH.map(([color, size, c, rx, rz, w], i) => {
    const f = makeFish(color, size);
    const center = V(...c);
    f.userData.swim = { center, rx, rz, w, phase: i * 1.3 };
    g.add(f);
    return f;
  });
  let swimT = 0;
  tickers.push((t, dt) => {
    swimT += dt * (1 - 0.6 * waterState.load);
    for (const f of fishes) {
      const { center, rx, rz, w, phase } = f.userData.swim;
      const a = swimT * w + phase;
      f.position.set(center.x + rx * Math.cos(a), center.y + 0.02 * Math.sin(2 * a + phase), center.z + rz * Math.sin(a));
      const dx = -rx * Math.sin(a) * Math.sign(w), dz = rz * Math.cos(a) * Math.sign(w);
      f.rotation.y = Math.atan2(-dz, dx);
      f.userData.tail.rotation.y = Math.sin(t * 9 * (1 - 0.5 * waterState.load) + phase) * 0.45;
    }
    for (const b of blades) b.rotation.z = Math.sin(t * 0.9 + b.userData.phase) * 0.06;
    const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2.2)), 6);
    pump.scale.setScalar(1 + 0.04 * beat);
  });

  // La boucle de l'eau : de la pompe, par l'avant, jusqu'aux deux filtres, puis le long du
  // fond jusqu'à la pompe. C'est toujours la même eau qui tourne.
  const loop = curveOf([
    pumpAt.clone().add(V(0.07, 0.03, 0)), V(-0.25, 0.3, 0.1), V(0.05, 0.36, 0.13), V(0.26, 0.3, 0.08), V(0.3, 0.17, -0.06),
    filterCenters[0], filterCenters[1], V(0.4, 0.05, -0.208), V(0.1, 0.05, -0.208), V(-0.3, 0.06, -0.208), pumpAt.clone().add(V(0, -0.02, -0.02)),
  ], true);
  const current = flow(loop, 46, 0.0042, "#eaf7fc", 10);
  g.add(current.mesh);
  const loopPts = loop.getSpacedPoints(200);
  const nearestU = (p) => {
    let best = 0;
    loopPts.forEach((v, i) => { if (v.distanceToSquared(p) < loopPts[best].distanceToSquared(p)) best = i; });
    return best / 200;
  };

  // Les saletés : chacune sort d'un poisson, rejoint le courant, puis se fait attraper par
  // un filtre (ou le robinet, ou le petit bac) avec une chance qui dépend de l'état des filtres.
  const N = 140;
  const dirt = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009, 8, 6), mat("#ffffff", { roughness: 0.6 }), N);
  for (let i = 0; i < N; i++) dirt.setColorAt(i, col.set(i % 3 === 2 ? C.potassium : C.waste));
  g.add(dirt);
  const D = Array.from({ length: N }, () => ({ phase: 0, u: 0, age: 0, off: V(0, 0, 0), from: V(0, 0, 0), to: V(0, 0, 0), pos: V(0, 0, 0), keep: false, local: V(0, 0, 0) }));
  const catchers = filterCenters.map((c) => ({ u: nearestU(c), to: c, p: () => 0, keep: false }));
  const PERIOD = 10;
  let spawn = 0;
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const dirtTick = (dt, bac) => {
    spawn += dt * 2;
    while (spawn >= 1) {
      spawn -= 1;
      const d = D.find((x) => x.phase === 0);
      if (!d) break;
      const fish = fishes[Math.floor(Math.random() * fishes.length)];
      d.phase = 1; d.age = 0;
      d.from.copy(fish.position);
      d.u = nearestU(fish.position);
      d.off.set((Math.random() - 0.5) * 0.07, (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.06);
    }
    for (let i = 0; i < N; i++) {
      const d = D[i];
      if (d.phase === 0) { dirt.setMatrixAt(i, hidden); continue; }
      let s = 1;
      if (d.phase === 1 || d.phase === 2) {
        const before = d.u;
        d.u += dt / PERIOD;
        const onLoop = loop.getPointAt(((d.u % 1) + 1) % 1).add(d.off);
        if (d.phase === 1) {
          d.age += dt;
          d.pos.copy(d.from).lerp(onLoop, ease(Math.min(1, d.age / 1.6)));
          if (d.age >= 1.6) d.phase = 2;
        } else {
          d.pos.copy(onLoop);
          for (const c of catchers) {
            if (Math.floor(d.u - c.u) > Math.floor(before - c.u) && Math.random() < c.p()) {
              d.phase = 3; d.age = 0; d.keep = c.keep;
              d.from.copy(d.pos);
              if (c.keep) {
                d.local.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(1.1);
                d.to.copy(bac.inside(d.local));
              } else d.to.copy(c.to).add(V((Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.03));
              break;
            }
          }
        }
      } else if (d.phase === 3) {
        d.age += dt;
        const k = Math.min(1, d.age / 0.8);
        if (d.keep) d.to.copy(bac.inside(d.local));
        d.pos.copy(d.from).lerp(d.to, ease(k));
        if (!d.keep) s = 1 - ease(Math.max(0, (k - 0.7) / 0.3));
        if (k === 1) d.phase = d.keep ? 4 : 0;
      } else if (d.phase === 4) {
        // Dans le bac : elle suit le niveau, et part avec l'eau quand on le vide.
        d.pos.copy(bac.inside(d.local));
        if (bac.level < 0.12) d.phase = 0;
      }
      if (d.phase === 0) { dirt.setMatrixAt(i, hidden); continue; }
      m4.compose(d.pos, q.identity(), sc.setScalar(s));
      dirt.setMatrixAt(i, m4);
    }
    dirt.instanceMatrix.needsUpdate = true;
  };
  const inBac = () => D.filter((d) => d.phase === 4).length;

  const rig = { group: g, anchors, pins, mode: "capd", flow: null };
  let bac = null;
  const dfgInput = document.getElementById("dfg");
  if (mode === "real") {
    for (const c of catchers) c.p = () => 0.85;
    pins.push([1, V(0.385, 0.34, -0.12)], [2, pumpAt.clone().add(V(0, 0.12, 0.04))]);
  } else if (mode === "why") {
    // Le curseur du « Pourquoi » règle les filtres : comme le DFG, de 5 à 120.
    const dfg = () => Number(dfgInput?.value ?? 120);
    for (const c of catchers) c.p = () => 0.9 * Math.min(1, Math.max(0.03, dfg() / 120));
    tickers.push(() => {
      const load = Math.min(1, Math.max(0, (120 / dfg() - 1) / 7));
      waterState.load += (load - waterState.load) * 0.05;
      waterState.level = 0.86 + 0.12 * waterState.load;
    });
  } else if (mode === "hd") {
    waterState.load = 0.3;
    waterState.level = 0.9;
    for (const c of catchers) c.p = () => 0.03;
    buildBigFilter(g, rig, catchers, tickers, nearestU);
  } else {
    waterState.load = 0.3;
    waterState.level = 0.9;
    for (const c of catchers) c.p = () => 0.03;
    bac = buildBac(g, rig, catchers, tickers, nearestU, inBac);
  }

  applyWater();
  let last = null;
  rig.tick = (time) => {
    const dt = last === null ? 0 : Math.min(0.1, time - last);
    last = time;
    for (const f of tickers) f(time, dt);
    applyWater();
    current.tick(time);
    dirtTick(dt, bac);
  };
  rig.setView ??= () => {};
  rig.tick(0);
  return rig;
}

// Hémodialyse : un robinet sur la vitre de droite (la fistule), une pompe à galets et un
// grand filtre plein de pailles sur un pied, de l'eau propre qui coule autour des pailles
// et repart dans un seau, et le retour de l'eau nettoyée dans l'aquarium.
function buildBigFilter(g, rig, catchers, tickers, nearestU) {
  const C = CFG.colors;
  const valveAt = V(HW, 0.1, 0.1);
  const valve = new THREE.Group();
  valve.add(at(cyl(0.012, 0.08, "#c9ced3", { metalness: 0.5, roughness: 0.3 }), HW + 0.02, 0.1, 0.1).rotateZ(Math.PI / 2));
  valve.add(at(box(0.03, 0.034, 0.03, "#b9bfc5", { metalness: 0.5, roughness: 0.3 }), HW + 0.05, 0.1, 0.1));
  const lever = at(box(0.06, 0.009, 0.014, C.arterial), HW + 0.05, 0.123, 0.1);
  lever.rotation.y = 0.35;
  valve.add(lever, at(cyl(0.008, 0.03, "#c9ced3"), HW + 0.05, 0.135, 0.1));
  g.add(valve);

  const SX = 0.98;
  g.add(at(cyl(0.16, 0.02, "#5d6169"), SX, AQ.floor + 0.01, -0.02));
  g.add(at(cyl(0.012, 1.45, "#9aa1a8", { metalness: 0.5, roughness: 0.35 }), SX, AQ.floor + 0.725, -0.02));
  const pumpC = V(SX, 0.02, 0.1);
  g.add(at(box(0.17, 0.17, 0.1, C.machine), SX, pumpC.y, 0.05));
  g.add(at(box(0.06, 0.03, 0.04, C.machineLine), SX, pumpC.y, -0.01));
  g.add(at(cyl(0.055, 0.012, C.machineLine), pumpC.x, pumpC.y, pumpC.z + 0.006).rotateX(Math.PI / 2));
  const rotor = at(new THREE.Group(), pumpC.x, pumpC.y, pumpC.z + 0.016);
  rotor.add(box(0.09, 0.016, 0.012, "#6b7178"));
  for (const s of [-1, 1]) rotor.add(at(cyl(0.012, 0.022, "#d7dadd"), s * 0.04, 0, 0).rotateX(Math.PI / 2));
  g.add(rotor);

  const FX = SX, FZ = 0.1, F0 = 0.17, F1 = 0.53;
  const big = at(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, F1 - F0, 28, 1, true), glass("#e6f3f8", 0.35)), FX, (F0 + F1) / 2, FZ);
  big.renderOrder = 5;
  g.add(big);
  const straws = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0034, 0.0034, F1 - F0 - 0.02, 8), mat("#f4ebe6", { transparent: true, opacity: 0.85 }), 19);
  const m4 = new THREE.Matrix4();
  let k = 0;
  for (const [r, n] of [[0, 1], [0.012, 6], [0.026, 12]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    m4.makeTranslation(FX + r * Math.cos(a), (F0 + F1) / 2, FZ + r * Math.sin(a));
    straws.setMatrixAt(k++, m4);
  }
  g.add(straws);
  g.add(at(cyl(0.045, 0.03, C.arterial), FX, F1 + 0.012, FZ), at(cyl(0.045, 0.03, C.venous), FX, F0 - 0.012, FZ));
  g.add(at(box(0.05, 0.03, 0.12, "#5d6169"), FX, 0.35, 0.035));
  for (const y of [0.22, 0.48]) g.add(at(cyl(0.008, 0.04, "#e6f3f8"), FX + 0.055, y, FZ).rotateZ(Math.PI / 2));

  const jugAt = V(1.18, AQ.floor + 0.09, -0.12);
  const jug = at(box(0.12, 0.18, 0.1, C.dialysate, { transparent: true, opacity: 0.8 }), jugAt.x, jugAt.y, jugAt.z);
  g.add(jug, at(cyl(0.02, 0.025, "#2f6f97"), jugAt.x, jugAt.y + 0.1, jugAt.z));
  const bucketAt = V(1.2, AQ.floor + 0.07, 0.2);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.14, 28, 1, true), mat("#8fa3b3", { side: THREE.DoubleSide })), bucketAt.x, bucketAt.y, bucketAt.z));
  g.add(at(cyl(0.065, 0.004, "#8fa3b3"), bucketAt.x, AQ.floor + 0.002, bucketAt.z));
  g.add(at(cyl(0.074, 0.004, C.waste, { transparent: true, opacity: 0.8 }), bucketAt.x, bucketAt.y + 0.01, bucketAt.z));

  const r = 0.058;
  const arc = [];
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    arc.push(V(pumpC.x + r * Math.cos(a), pumpC.y + r * Math.sin(a), pumpC.z + 0.02));
  }
  const out = curveOf([V(HW + 0.075, 0.1, 0.1), V(0.76, 0.05, 0.14), ...arc, V(SX + 0.085, 0.14, 0.13), V(SX + 0.07, 0.5, 0.13), V(SX + 0.03, 0.6, 0.11), V(FX, F1 + 0.02, FZ)]);
  const back = curveOf([V(FX, F0 - 0.02, FZ), V(FX - 0.05, 0.13, 0.16), V(0.78, 0.3, 0.17), V(0.62, AQ.h + 0.08, 0.14), V(0.52, AQ.h + 0.02, 0.13), V(0.5, 0.42, 0.12)]);
  const dIn = curveOf([V(jugAt.x, jugAt.y + 0.11, jugAt.z), V(1.15, 0.0, 0.0), V(FX + 0.09, 0.2, FZ), V(FX + 0.06, 0.22, FZ)]);
  const dOut = curveOf([V(FX + 0.06, 0.48, FZ), V(FX + 0.13, 0.46, 0.13), V(1.22, -0.2, 0.2), V(bucketAt.x, bucketAt.y + 0.06, bucketAt.z)]);
  const line = (c, color, flowColor) => {
    g.add(tubeOf(c, 0, 1, 0.006, glass(color, 0.35)));
    const f = flow(c, 26, 0.0045, flowColor, 5);
    g.add(f.mesh);
    return f;
  };
  const flows = [line(out, C.arterial, C.arterial), line(back, C.venous, C.venous), line(dIn, C.dialysateLine, "#2f6f97"), line(dOut, C.waste, C.waste)];

  // Le robinet aspire une partie des saletés qui passent devant lui.
  catchers.push({ u: nearestU(V(0.3, 0.2, 0.05)), to: V(HW - 0.01, 0.1, 0.1), p: () => 0.45, keep: false });

  tickers.push((t, dt) => {
    rotor.rotation.z -= dt * 3;
    for (const f of flows) f.tick(t);
  });

  const tank = around([V(-HW, -0.02, -HD), V(HW, AQ.h, HD)], 0.02);
  rig.anchors.valve = around([valveAt.clone().add(V(-0.12, -0.08, 0)), V(0.82, 0.12, 0.12)], 0.08);
  rig.anchors.pump = around([V(0.66, -0.08, 0.1), V(1.08, 0.14, 0.14)], 0.08);
  rig.anchors.big = around([V(FX - 0.06, F0 - 0.04, FZ), V(FX + 0.1, F1 + 0.08, FZ)], 0.1);
  rig.anchors.back = around([V(0.45, 0.35, 0.12), V(FX, 0.1, FZ), V(0.62, AQ.h + 0.1, 0.14)], 0.08);
  rig.anchors.hd = tank.clone().union(around([V(1.28, AQ.floor, 0.2), V(SX, 0.8, -0.02)], 0.04));
  rig.pins.push(
    [1, V(HW + 0.05, 0.18, 0.12)],
    [2, V(SX + 0.1, -0.02, 0.15)],
    [3, V(FX - 0.08, 0.42, FZ + 0.02)],
    [4, V(0.55, 0.52, 0.15)],
  );
}

// Dialyse péritonéale : un petit bac collé contre la vitre de gauche (le ventre). La paroi
// commune est une grille très fine (le péritoine) : les saletés de l'aquarium la traversent.
// Un seul tuyau plonge dans le bac (le cathéter) : il le remplit depuis une poche en
// hauteur et le vide dans un seau ; la nuit, une petite machine fait les échanges.
function buildBac(g, rig, catchers, tickers, nearestU, inBac) {
  const C = CFG.colors;
  const W = 0.28, X0 = -HW - W, XC = -HW - W / 2, H = AQ.h;
  const trim = "#272b33";

  // Le petit meuble sous le bac, accolé au grand.
  g.add(at(box(W + 0.02, 0.62, AQ.d + 0.1, "#7a5a42", { roughness: 0.75 }), XC - 0.05, AQ.floor + 0.31, 0));
  g.add(at(box(W - 0.06, 0.5, 0.012, "#8b6b50", { roughness: 0.7 }), XC - 0.05, AQ.floor + 0.31, HD + 0.055));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), mat("#cdb57e", { metalness: 0.6, roughness: 0.3 })), XC + 0.03, AQ.floor + 0.36, HD + 0.067));

  // Le bac : fond, cadre, vitres de devant, de derrière et du côté.
  g.add(at(box(W + 0.02, 0.03, AQ.d + 0.03, trim), XC, -0.005, 0));
  for (const z of [-1, 1]) g.add(at(box(W + 0.02, 0.022, 0.016, trim), XC, H, z * (HD + 0.008)));
  g.add(at(box(0.016, 0.022, AQ.d + 0.03, trim), X0 - 0.008, H, 0));
  for (const z of [-1, 1]) g.add(at(box(0.016, H, 0.016, trim), X0 - 0.008, H / 2, z * (HD + 0.008)));
  const pane = glass("#dff2f8", 0.1);
  for (const z of [-1, 1]) {
    const p = at(new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.004), pane), XC, H / 2, z * HD);
    p.renderOrder = 5;
    g.add(p);
  }
  const side = at(new THREE.Mesh(new THREE.BoxGeometry(0.004, H, AQ.d), pane), X0, H / 2, 0);
  side.renderOrder = 5;
  g.add(side);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(W - 0.004, 0.006, AQ.d - 0.004), mat("#e9e4da")), XC, 0.013, 0));

  // La grille : la vitre commune, percée de trous minuscules.
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d");
  // Une plaque perforée : teinte bleutée, trous ronds en quinconce.
  x.fillStyle = "rgba(120,170,200,0.7)";
  x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    x.beginPath();
    x.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 19, 0, Math.PI * 2);
    x.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(AQ.d / 0.06, H / 0.06);
  const grid = at(new THREE.Mesh(new THREE.PlaneGeometry(AQ.d, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })), -HW, H / 2, 0);
  grid.rotation.y = Math.PI / 2;
  grid.renderOrder = 5;
  g.add(grid);

  // L'eau du bac : son niveau suit l'étape, sa couleur vire au violet avec les saletés.
  const liquidMat = mat(C.dialysate, { transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.2 });
  const liquid = new THREE.Mesh(new THREE.BoxGeometry(W - 0.008, 1, AQ.d - 0.01), liquidMat);
  liquid.renderOrder = 3;
  const topMat = mat("#eef8fc", { transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.008, AQ.d - 0.01), topMat);
  top.rotation.x = -Math.PI / 2;
  top.renderOrder = 3;
  g.add(liquid, top);
  const fresh = new THREE.Color(C.dialysate), used = new THREE.Color("#a07cc8");
  const FULL = AQ.water * 0.9;
  const bac = { level: 0.6 };
  bac.inside = (local) => V(XC + local.x * (W / 2 - 0.03), 0.02 + (0.5 + local.y * 0.8) * Math.max(0.01, FULL * bac.level - 0.03), local.z * (HD - 0.04));
  const applyBac = () => {
    const h = Math.max(0.004, FULL * bac.level);
    liquid.scale.y = h;
    liquid.position.set(XC, 0.016 + h / 2, 0);
    top.position.set(XC, 0.016 + h, 0);
    liquidMat.color.copy(fresh).lerp(used, Math.min(1, inBac() / 20));
    topMat.color.copy(liquidMat.color).offsetHSL(0, 0, 0.08);
  };

  // Le tuyau (cathéter) plonge jusqu'au fond du bac ; le raccord en Y est au-dessus.
  const tip = V(XC + 0.02, 0.04, 0.06);
  const Y = V(XC - 0.02, H + 0.17, 0.16);
  const cath = [tip, V(XC + 0.02, H * 0.6, 0.08), V(XC + 0.01, H + 0.06, 0.12), Y];
  g.add(tubeOf(curveOf(cath), 0, 1, 0.006, glass("#f2f4f5", 0.9)));
  g.add(at(box(0.03, 0.03, 0.03, "#e8eef2"), Y.x, Y.y, Y.z));

  const capd = new THREE.Group(), apd = new THREE.Group();
  g.add(capd, apd);
  const PX = X0 - 0.3;
  capd.add(at(cyl(0.15, 0.02, "#5d6169"), PX, AQ.floor + 0.01, 0.05));
  capd.add(at(cyl(0.012, 1.8, "#9aa1a8", { metalness: 0.5, roughness: 0.35 }), PX, AQ.floor + 0.9, 0.05));
  capd.add(at(cyl(0.008, 0.14, "#9aa1a8", { metalness: 0.5 }), PX + 0.06, AQ.floor + 1.79, 0.05).rotateZ(Math.PI / 2));
  const pouchAt = V(PX + 0.12, 1.0, 0.05);
  const pouch = at(new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.17, 0.04, 2, 0.015), mat(C.dialysate, { transparent: true, opacity: 0.85 })), pouchAt.x, pouchAt.y, pouchAt.z);
  capd.add(pouch, at(cyl(0.004, 0.06, "#9aa1a8"), pouchAt.x, pouchAt.y + 0.11, pouchAt.z));
  const bucketAt = V(X0 - 0.12, AQ.floor + 0.07, 0.42);
  capd.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.14, 28, 1, true), mat("#8fa3b3", { side: THREE.DoubleSide })), bucketAt.x, bucketAt.y, bucketAt.z));
  capd.add(at(cyl(0.065, 0.004, "#8fa3b3"), bucketAt.x, AQ.floor + 0.002, bucketAt.z));
  const sludge = at(cyl(0.072, 0.004, C.waste, { transparent: true, opacity: 0.8 }), bucketAt.x, bucketAt.y, bucketAt.z);
  capd.add(sludge);

  const tableTop = AQ.floor + 0.42;
  const MX = X0 - 0.3, MZ = -0.02;
  apd.add(at(box(0.32, 0.025, 0.28, "#b48a66"), MX, tableTop, MZ));
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) apd.add(at(cyl(0.012, 0.41, "#8b6b50"), MX + sx * 0.13, AQ.floor + 0.205, MZ + sz * 0.11));
  apd.add(at(box(0.24, 0.13, 0.2, C.machine), MX, tableTop + 0.078, MZ));
  apd.add(at(box(0.2, 0.02, 0.16, C.machineLine), MX, tableTop + 0.153, MZ));
  apd.add(at(box(0.18, 0.025, 0.14, C.dialysate, { transparent: true, opacity: 0.9 }), MX, tableTop + 0.175, MZ));
  apd.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.05), mat("#cfe3f1", { emissive: "#8fb8d8", emissiveIntensity: 0.6 })), MX - 0.04, tableTop + 0.09, MZ + 0.101));
  const port = V(MX + 0.12, tableTop + 0.06, MZ + 0.08);

  const reversed = [...cath].reverse();
  const fillPath = curveOf([V(pouchAt.x, pouchAt.y - 0.09, pouchAt.z), V(PX + 0.2, 0.92, 0.12), V(Y.x - 0.08, Y.y + 0.04, Y.z), ...reversed]);
  const drainPath = curveOf([...cath, V(Y.x - 0.1, H + 0.05, 0.3), V(bucketAt.x + 0.02, 0.0, bucketAt.z), V(bucketAt.x, bucketAt.y + 0.05, bucketAt.z)]);
  const apdPath = curveOf([port, V(MX + 0.2, 0.25, 0.14), V(Y.x - 0.08, Y.y + 0.02, Y.z), ...reversed]);
  capd.add(tubeOf(fillPath, 0, nearestOn(fillPath, Y), 0.005, glass(C.dialysateLine, 0.6)));
  capd.add(tubeOf(drainPath, nearestOn(drainPath, Y), 1, 0.005, glass(C.waste, 0.45)));
  apd.add(tubeOf(apdPath, 0, nearestOn(apdPath, Y), 0.005, glass(C.dialysateLine, 0.6)));
  const flows = { fill: flow(fillPath, 26, 0.0048, "#2f6f97", 6), drain: flow(drainPath, 26, 0.0048, C.waste, 6), apd: flow(apdPath, 26, 0.0048, "#2f6f97", 6) };
  capd.add(flows.fill.mesh, flows.drain.mesh);
  apd.add(flows.apd.mesh);
  Object.values(flows).forEach((f) => f.empty());

  // Les saletés qui passent près de la grille la traversent quand le bac est assez plein.
  catchers.push({ u: nearestU(V(-0.45, 0.2, 0)), to: V(XC, 0.2, 0), p: () => (bac.level > 0.4 ? 0.6 : 0), keep: true });
  catchers.push({ u: nearestU(V(-0.4, 0.07, -0.2)), to: V(XC, 0.1, 0), p: () => (bac.level > 0.4 ? 0.5 : 0), keep: true });

  rig.level = 0.6;
  rig.target = 0.6;
  rig.setView = (view, now) => {
    rig.mode = view.mode ?? "capd";
    capd.visible = rig.mode === "capd";
    apd.visible = rig.mode === "apd";
    const [from, to] = Array.isArray(view.level) ? view.level : [null, view.level ?? 0.6];
    if (from !== null && !now) rig.level = from;
    rig.target = to;
    rig.flow = view.flow ?? null;
    if (now || still.matches) { rig.level = to; Object.values(flows).forEach((f) => f.empty()); }
  };
  tickers.push((t, dt) => {
    const moving = Math.abs(rig.target - rig.level) > 0.002;
    if (moving) rig.level += Math.sign(rig.target - rig.level) * Math.min(Math.abs(rig.target - rig.level), dt / 6);
    bac.level = rig.level;
    applyBac();
    pouch.scale.y = 0.25 + 0.75 * (1 - rig.level);
    pouch.position.y = pouchAt.y - (0.17 * (1 - pouch.scale.y)) / 2;
    sludge.position.y = AQ.floor + 0.02 + 0.09 * (1 - rig.level);
    for (const [name, f] of Object.entries(flows)) {
      f.active = moving && rig.flow === name;
      f.tick(t);
    }
  });

  const tank = around([V(X0, -0.02, -HD), V(HW, AQ.h, HD)], 0.02);
  rig.anchors.capd = tank.clone().union(around([V(PX, AQ.floor, 0.05), V(PX, AQ.floor + 1.82, 0.05), bucketAt], 0.06));
  rig.anchors.exit = around([V(XC, H * 0.5, 0.06), Y, V(XC, H + 0.06, 0.12)], 0.12);
  rig.anchors.bac = around([V(X0, -0.02, -HD), V(-HW + 0.2, H, HD)], 0.04);
  rig.anchors.apd = tank.clone().union(around([V(MX, AQ.floor, MZ), V(MX, tableTop + 0.2, MZ)], 0.18));
  rig.pins.push(
    [1, V(XC + 0.07, H + 0.08, 0.12)],
    [2, V(pouchAt.x + 0.09, pouchAt.y + 0.04, pouchAt.z), "capd"],
    [3, V(-HW + 0.01, H * 0.62, HD - 0.04)],
    [4, V(bucketAt.x + 0.1, bucketAt.y + 0.08, bucketAt.z), "capd"],
    [5, V(MX, tableTop + 0.26, MZ), "apd"],
  );
  applyBac();
  return bac;
}
const nearestOn = (curve, p) => tAt(curve, p);

class AquaViewer extends Viewer {
  async wear() {
    if (!this.ready || this.rig) return;
    this.rig = buildAquarium(this.section.mode);
    this.body = { root: this.rig.group, all: [], meshes: {} };
    this.scene.add(this.rig.group);
    this.makePins();
    this.status.classList.add("done");
    this.show(this.step, true);
  }
}

for (const [id, section] of Object.entries(CFG.aqua ?? {})) {
  const plan = document.getElementById(id);
  const box3d = plan?.querySelector(".aqua3d");
  if (box3d) viewers.push(new AquaViewer(plan, section, box3d));
}
