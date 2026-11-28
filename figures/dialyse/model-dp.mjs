// Modèle de la dialyse péritonéale, pur et sans dépendance. Sources dans
// references/sources.md sous la même clé (ex. [P1]).

// [P1] Volume d'un échange chez l'adulte (mL) et fourchette usuelle.
export const VOLUME_ECHANGE = 2000;
export const VOLUME_PLAGE = [1500, 2500];

// [P2] DPCA : échanges manuels par jour et durée de stase (h).
export const DPCA = { echangesParJour: 4, stase: [4, 6], dureeEchangeMin: 30 };

// [P3] DPA : la cycleuse travaille la nuit (h), en plusieurs cycles.
export const DPA = { nuit: [8, 10], cycles: [3, 5] };

// [P4] Rapports dialysat/plasma (D/P) moyens à 4 h au test d'équilibration péritonéale
// (PET) : créatinine et urée. D/P vaut 0 au départ (le liquide neuf n'en contient pas).
export const PET_4H = { creatinine: 0.65, uree: 0.9 };

// [P5] Cible d'adéquation : Kt/V urée hebdomadaire total (péritonéal + rénal résiduel).
export const KTV_HEBDO_MIN = 1.7;

// [P6] Concentrations de glucose des poches (%) ; icodextrine pour la longue stase.
export const GLUCOSE = [1.36, 2.27, 3.86];

// [P7] Délai conseillé entre la pose du cathéter et la première utilisation (jours).
export const DELAI_CATHETER_J = 14;

// D/P(t) = 1 − e^(−t/τ) : une exponentielle calée pour passer par la valeur moyenne du PET
// à 4 h. Simplification : le vrai profil dépend du transport péritonéal de chacun.
const tau = (dp4) => -4 / Math.log(1 - dp4);
export function dp(heures, soluté = "uree") {
  return 1 - Math.exp(-heures / tau(PET_4H[soluté]));
}
