// Modèle d'une séance d'hémodialyse, pur et sans dépendance. Sources dans
// references/sources.md sous la même clé (ex. [D1]).

// [D11] Stades de maladie rénale chronique selon le DFG (KDIGO), en mL/min/1,73 m².
export const STADES = [
  { stade: "G1", min: 90, patient: "normal", soignant: "normal ou élevé" },
  { stade: "G2", min: 60, patient: "légère baisse", soignant: "légèrement diminué" },
  { stade: "G3a", min: 45, patient: "baisse modérée", soignant: "légèrement à modérément diminué" },
  { stade: "G3b", min: 30, patient: "baisse modérée", soignant: "modérément à sévèrement diminué" },
  { stade: "G4", min: 15, patient: "baisse sévère", soignant: "sévèrement diminué" },
  { stade: "G5", min: 0, patient: "insuffisance rénale terminale", soignant: "défaillance rénale" },
];

// [D1] Réglages courants d'une séance (adulte).
export const REGLAGES = { qb: 350, qd: 500, dureeMin: 240, seancesParSemaine: 3 };

// [D2] Coefficient de transfert de masse de l'urée du dialyseur (KoA, mL/min),
// valeur effective in vivo d'un dialyseur haut flux, volontairement prudente.
export const KOA_UREE = 700;

// [D3] Volume de distribution de l'urée ≈ eau totale ≈ 0,58 × poids (L/kg).
export const EAU_TOTALE_PAR_KG = 0.58;

// [D4] Cibles d'adéquation : spKt/V minimal par séance (3 séances/sem) et cible.
export const KTV = { minimum: 1.2, cible: 1.4 };

// [D5] Vitesse d'ultrafiltration à ne pas dépasser (mL/kg/h).
export const UF_MAX = 13;

// [D6] Composition habituelle du dialysat (mmol/L).
export const DIALYSAT = { sodium: 140, potassium: 2, bicarbonate: 35, calcium: 1.5 };

// [D7] Volume de sang hors du corps dans le circuit (lignes + dialyseur), mL.
export const VOLUME_CIRCUIT = 200;

// [D8] Dialyseur à fibres creuses : nombre de fibres et surface de membrane (m²).
export const DIALYSEUR = { fibres: 10_000, surface: [1.5, 2.2] };

// Clairance de l'urée par un dialyseur à contre-courant (Michaels), mL/min.
export function clairance(qb = REGLAGES.qb, qd = REGLAGES.qd, koa = KOA_UREE) {
  const z = (koa * (qd - qb)) / (qb * qd);
  if (Math.abs(z) < 1e-9) return (qb * koa) / (qb + koa);
  const e = Math.exp(z);
  return (qb * (e - 1)) / (e - qb / qd);
}

// Kt/V et taux de réduction de l'urée après `minutes`, modèle à un compartiment
// sans génération d'urée ni rebond : il surestime un peu le Kt/V réel.
export function seance({ poids = 70, minutes = REGLAGES.dureeMin, qb = REGLAGES.qb, qd = REGLAGES.qd, prise = 2 } = {}) {
  const v = EAU_TOTALE_PAR_KG * poids * 1000;
  const k = clairance(qb, qd);
  const ktv = (k * minutes) / v;
  const urr = 1 - Math.exp(-ktv);
  const ufParHeure = (prise * 1000) / (REGLAGES.dureeMin / 60);
  const retire = (ufParHeure * minutes) / 60 / 1000;
  return { k, ktv, urr, ufParHeure, ufParKgHeure: ufParHeure / poids, retire };
}

// Litres de sang passés dans le filtre au cours d'une séance.
export const sangTraite = (qb = REGLAGES.qb, minutes = REGLAGES.dureeMin) => (qb * minutes) / 1000;
