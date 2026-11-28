# Plan — exploration-kidney

## Contexte

Support pédagogique que des soignants utilisent **pour expliquer l'hémodialyse aux
patients**. Double niveau de lecture : texte patient vulgarisé avec le terme médical en
regard, détails chiffrés dans des encarts « Pour le soignant ». Schémas simplifiés en
SVG, animés, sans dépendance. Site statique (thème clair) sur GitHub Pages, repo public
`fgeronimi/exploration-kidney`.

## Historique des choix (27/11/2026)

- Premier jet : néphron en banc hydraulique avec le skill anatomy → rejeté,
  incompréhensible pour un patient. Kit anatomy retiré du repo.
- Deuxième jet : page rein en zoom progressif (corps → rein → néphron) + page dialyse
  → on ne garde que **l'hémodialyse**, la page rein est supprimée.
- Retour sur le sang : le sang garde ses éléments (urée et potassium présents même à
  DFG normal, rien ne disparaît en plein champ dans les animations).

- 28/11/2026 : passage en **une seule page** (sections à la suite, sans onglets) et
  ajout d'une section 3D « Où » avec open-anatomy-3d (reins, cœur, aorte, veine cave,
  vaisseaux du bras).

- 28/11/2026 : ajout de la **dialyse péritonéale** (DPCA et DPA) : section commune
  « Deux façons de dialyser » puis les deux parcours à la suite, fond teinté par parcours ; échanges en 3D,
  membrane du péritoine en SVG ; modèle `model-dp.mjs`, sources P1–P8.

## Fait

- `figures/dialyse/model.mjs` : stades KDIGO, réglages de séance, clairance
  (Michaels), Kt/V et URR à un compartiment, UF, composition du dialysat.
- `figures/dialyse/build.mjs` → `dialyse.html` (dossier renommé le 28/11/2026, page HD + DP) :
  0. **Où** (`corps3d.mjs`) : corps 3D, peau transparente ; étapes reins, sang
     (aorte, veine cave). La fistule, propre à l'HD, n'est plus que dans le circuit.
  1. **Pourquoi** : curseur de DFG, accumulation d'urée, potassium, eau ; échelle G1–G5.
  2. **Le circuit** (3D, sans 2D depuis le 28/11/2026) : corps branché à une machine
     construite en Three.js ; fistule, pompe à galets qui tourne, héparine, dialyseur à
     contre-courant, piège à bulles, retour ; 4 étapes qui cadrent la caméra.
  3. **Le filtre** : fibre en gros plan, diffusion, contre-courant, ultrafiltration,
     bicarbonate ; curseurs durée et Qb → URR et Kt/V.
- `figures/shared/page.mjs` : gabarit (plans, étapes, encarts, couleurs).
- `references/sources.md` : sources D1–D13, toutes « à vérifier ».

## Reste à faire

1. **Relecture médicale** des chiffres et des textes par un néphrologue ou une IDE de
   dialyse. Bloquant avant de diffuser.
2. **Site** : `site/build.mjs` copie la page dans `docs/index.html`, ajoute
   `docs/sources.html` (rendu de `references/sources.md`) et `.nojekyll`.
3. **Publication** : commit (message proposé, sans Co-Authored-By), push, activation de
   Pages sur `main` / `docs` :
   `gh api repos/fgeronimi/exploration-kidney/pages -X POST -f 'source[branch]=main' -f 'source[path]=/docs'`,
   puis vérifier `https://fgeronimi.github.io/exploration-kidney/` (curl 200).
4. Pistes : version imprimable A4 de chaque plan ; plan « Ce que je ressens pendant la
   séance » (crampes, hypotension, fatigue) si les soignants le demandent.

## Vérification

- Captures desktop (1100) et téléphone (390) de chaque plan avec `scripts/capture.mjs`
  (`--select "#corps"` etc., `?dfg=N`, `--wait 9000` pour la 3D), console propre, pas de défilement horizontal, aucune étiquette
  coupée ou chevauchante.
- Chiffres affichés = valeurs de `model.mjs` (URR ≈ 78 %, Kt/V ≈ 1,52 à 4 h, Qb 350).
