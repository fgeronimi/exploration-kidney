# Sources des chiffres

Chaque clé renvoie à une constante d'un `model.mjs`. **Statut** : `à vérifier` tant
qu'un néphrologue n'a pas relu la valeur et l'édition exacte de la source. Les
valeurs ont été posées d'après les références classiques ci-dessous, sans relecture
de la page précise : ne pas diffuser le site comme validé avant ce passage.

## Hémodialyse — `figures/hemodialyse/model.mjs`

| Clé | Valeur | Source | Statut |
|---|---|---|---|
| D1 | Qb 300–400 mL/min, Qd 500 mL/min, 4 h × 3/semaine | Daugirdas, *Handbook of Dialysis* | à vérifier |
| D2 | KoA urée effectif ~700 mL/min (dialyseur haut flux, valeur prudente) | Daugirdas ; fiches fabricants (KoA in vitro souvent 1 000–1 400) | à vérifier |
| D3 | Volume de l'urée ≈ 0,58 × poids | Watson ; Daugirdas | à vérifier |
| D4 | spKt/V minimal 1,2, cible 1,4 par séance (3 séances/semaine) | KDOQI Hemodialysis Adequacy, mise à jour 2015 | à vérifier |
| D5 | Ultrafiltration à garder sous ~13 mL/kg/h | KDOQI 2015 | à vérifier |
| D7 | ≈ 200 mL de sang hors du corps dans le circuit | Daugirdas ; notices des lignes et dialyseurs | à vérifier |
| D8 | ≈ 10 000 fibres creuses, 1,5–2,2 m² de membrane | Daugirdas ; fiches fabricants | à vérifier |
| D9 | Début de dialyse décidé sur les symptômes et la clinique plutôt que sur un seuil de DFG seul | KDIGO 2024 CKD ; Cooper et al., essai IDEAL, *NEJM* 2010 | à vérifier |
| D10 | Fistule : pas de tension, de prélèvement ni de garrot sur ce bras ; contrôle quotidien du frémissement | SFNDT ; KDOQI Vascular Access 2019 | à vérifier |
| D11 | Stades G1–G5 de la MRC selon le DFG (≥ 90, 60, 45, 30, 15, < 15 mL/min/1,73 m²) | KDIGO 2024 Clinical Practice Guideline for CKD ; HAS, guide du parcours de soins MRC | à vérifier |
| D12 | Reins rétropéritonéaux en regard de T12–L3, rein droit plus bas ; artères rénales vers L1–L2 | Kamina, *Anatomie clinique* ; *Gray's Anatomy* | à vérifier |
| D13 | FAV radio-céphalique distale en première intention, bras non dominant | KDOQI Vascular Access 2019 ; HAS | à vérifier |
| D6 | Dialysat Na⁺ ~138–140, K⁺ 2, HCO₃⁻ 32–35, Ca²⁺ 1,25–1,5 mmol/L | Daugirdas ; pratiques SFNDT | à vérifier |

## Simplifications assumées (à dire dans les encarts soignant)

- Accumulation d'urée, de potassium et d'eau au plan 1 : schématique, pas proportionnelle.
- Séance de dialyse modélisée à un compartiment, sans génération d'urée, sans rebond
  ni recirculation : le Kt/V affiché est un peu optimiste.
- Les dessins sont des schémas simplifiés (proportions indicatives).
- Machine 3D : générateur générique, proportions indicatives (pas un modèle de marque).
- Corps 3D : modèle open-anatomy-3d (BodyParts3D, CC BY 4.0), corps masculin moyen ;
  vaisseaux rénaux non isolés dans le modèle.
