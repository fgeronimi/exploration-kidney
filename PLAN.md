# Plan — exploration-kidney

## Context

Support pédagogique utilisé par des professionnels de santé **pour expliquer aux patients** comment fonctionne un rein, et comment l'hémodialyse le remplace. Double niveau de lecture : vulgarisation pour le patient, terme médical en regard, détails chiffrés dans des encarts « Pour le soignant ». Figures interactives isométriques générées avec le skill **anatomy** (wheresryan22/anatomy, MIT). Livraison : site HTML statique (thème clair) + fiches A4 PDF, publié sur GitHub (repo public + GitHub Pages).

Choix tranchés :
- **Rein = néphron-machine.** Anatomy dessine des machines, pas des organes (cf. ses Limits). On représente le néphron comme un banc hydraulique dont chaque pièce correspond à un segment réel. Pas de rein entier stylisé.
- **Hémodialyse seule.** C'est une vraie machine, cas idéal pour le skill. Pas de dialyse péritonéale.
- **Thème clair uniquement** (projection + impression).

## Étape 0 — Setup

1. `git init` dans `~/dev/perso/exploration-kidney`.
2. Installer le skill globalement : `git clone https://github.com/wheresryan22/anatomy.git ~/.claude/skills/anatomy` (puis `/reload-skills` si besoin).
3. Copier `kit/` et `scripts/` du skill dans le repo (`kit/`, `scripts/`) + `LICENSE-anatomy` — les figures sont du source qu'on possède, le build doit tourner sans le skill installé.
4. Vérifier Node ≥ 20.10 (v26 présent) et Chrome pour `capture.mjs` / `lines.mjs`.

## Étape 1 — CLAUDE.md du repo

Contenu (en français, court) :
- **But** : support que les soignants utilisent **face aux patients** pour expliquer le rein et l'hémodialyse. Texte vulgarisé d'abord, terme médical juste à côté quand il sert (« le filtre du rein (glomérule) », « la vitesse de filtration (DFG) »). Phrases courtes, pas de jargon nu, mais jamais faux. Les valeurs chiffrées détaillées vont dans des encarts « Pour le soignant » repliables.
- **Commandes** : `node figures/nephron/build.mjs --light`, `node figures/hemodialyse/build.mjs --light`, `node site/build.mjs` (assemble `docs/`), `node figures/<x>/build.mjs --audit`, `node scripts/lines.mjs docs/<page>.html`, `node scripts/print.mjs figures/<x>/sheet.mjs --format all`.
- **Architecture** (5 lignes) : `figures/<nom>/` = `model.mjs` (chiffres physiologiques, pur) + `build.mjs` (géométrie anatomy) + `sheet.mjs` (PDF) ; `content/` = textes des pages ; `docs/` = site généré servi par GitHub Pages (commité) ; `kit/` + `scripts/` = copie d'anatomy, ne pas modifier ; `site/` = assemblage du site ; `references/sources.md` = sources de chaque chiffre.
- **Règles** : tout chiffre affiché vient de `model.mjs` et a une source dans `references/sources.md` (HAS, KDIGO, Guyton/Boron, Société Francophone de Néphrologie Dialyse Transplantation) ; chaque page porte l'avertissement « support pédagogique, ne remplace pas les recommandations » ; l'analogie mécanique est toujours nommée comme analogie dans la légende ; pas de Co-Authored-By.
- **Pièges** : `docs/` est généré, ne pas l'éditer à la main ; audit et line check doivent finir à 0 ; une figure Hero prend 2-4 h.

## Étape 2 — Modèles (vérité d'abord)

`figures/nephron/model.mjs` — valeurs à sourcer :
- Débit sanguin rénal ~1,1–1,2 L/min (20–25 % du débit cardiaque), ~1 M néphrons/rein.
- DFG ~120 mL/min → ~180 L/j filtrés, ~1,5 L/j d'urine (≥ 99 % réabsorbés).
- Tube proximal ~65 % Na⁺/eau, glucose 100 % (seuil ~10 mmol/L) ; anse de Henle ~25 % Na⁺, ~15 % eau ; osmolalité médullaire jusqu'à ~1200 mOsm/kg ; TCD/collecteur : aldostérone, ADH.
- Readout live : DFG, débit urinaire, osmolalité urinaire selon un curseur (ADH, ou pression de perfusion).

`figures/hemodialyse/model.mjs` :
- Qb 300–400 mL/min, Qd 500 mL/min, contre-courant ; séance ~4 h × 3/sem ; Kt/V cible ≥ 1,2 ; UF ≤ ~13 mL/kg/h ; dialysat Na⁺ ~138–140, K⁺ 2, HCO₃⁻ ~32–35 mmol/L ; héparine ; FAV.
- Readout live : clairance urée, URR, Kt/V cumulé, poids retiré, selon Qb/Qd/temps.

## Étape 3 — Figures (workflow du SKILL.md, taille **Hero** chacune)

**Fig 1 — Néphron-machine** : un banc hydraulique. Artère afférente → **glomérule = filtre sous pression** dans sa cloche (capsule de Bowman), manomètre de pression glomérulaire ; artère efférente ; **tube proximal = rampe de pompes** de réabsorption ; **anse de Henle = échangeur à contre-courant** en U avec règle d'osmolalité graduée 300→1200 ; tube distal + vanne aldostérone ; **canal collecteur avec vanne ADH** ; bocal de recueil gradué (urine). Interaction : curseur ADH (et/ou pression) ; l'eau circule (tube.mjs), le readout suit.

**Fig 2 — Générateur d'hémodialyse** : bras avec FAV stylisée en raccord (pas de personne), ligne artérielle → pompe à sang péristaltique (galets qui tournent à Qb), seringue d'héparine, **dialyseur à fibres creuses** en coupe (sang/dialysat à contre-courant), piège à bulles + capteur, ligne veineuse ; côté dialysat : bidons acide/bicarbonate, préparation, pompe dialysat, pompe d'UF, balance. Interaction : boutons Qb/Qd/UF, timeline de séance ; readout Kt/V, URR, UF.

Pour chaque figure : parts list ≥ 80, `A.recorder` / `A.settle` / `A.auditOrExit`, `--light`.

## Étape 4 — Site

`site/build.mjs` assemble dans `docs/` :
- `index.html` : sommaire, public visé, avertissement, crédits anatomy.
- `rein.html` : Fig 1 + texte patient (à quoi sert le rein, le trajet du sang au pipi, ce qui se passe quand il fatigue) avec termes médicaux en regard (néphron, glomérule, DFG, ADH…) ; encart soignant : segments, régulation, valeurs normales.
- `hemodialyse.html` : Fig 2 + texte patient (pourquoi la dialyse, le trajet du sang dans la machine, ce que je ressens pendant la séance, la fistule à protéger) ; encart soignant : diffusion/convection/UF, paramètres, Kt/V, surveillance, complications per-dialytiques.
- Légendes des figures et readouts en double libellé (« Eau retirée (UF) »).
- Petit glossaire commun patient ↔ terme médical.
- `sources.html` : sources de chaque chiffre.
- `pdf/` : fiches A4 (poster, schéma technique, fiche détaillée) via `scripts/print.mjs`.
- `.nojekyll`.

## Étape 5 — Publication GitHub

Demandée explicitement par François.
1. `.gitignore` (node_modules, shots/, .DS_Store).
2. Commit initial (sans Co-Authored-By), message proposé avant exécution.
3. `gh repo create exploration-kidney --public --source . --push`.
4. Activer Pages sur `main` / `docs` : `gh api repos/{owner}/exploration-kidney/pages -X POST -f 'source[branch]=main' -f 'source[path]=/docs'`.
5. Donner l'URL `https://<owner>.github.io/exploration-kidney/`.

## Vérification

- `node figures/*/build.mjs --light --audit` → `audit passed`.
- `node scripts/lines.mjs docs/rein.html` et `hemodialyse.html` → `line ends: 0`.
- `scripts/capture.mjs` desktop + mobile 390 + survol, close-ups 4× des jonctions ; lire chaque PNG.
- Readouts cohérents avec `model.mjs` aux valeurs normales (DFG 120, Kt/V ≥ 1,2 à 4 h / Qb 350).
- Les PDF s'ouvrent et tiennent sur A4.
- Après push : la page Pages répond (curl 200) et les figures s'affichent.

## Durée estimée

2 figures Hero ≈ 4–8 h au total + site/PDF/publication ~1 h. Une page qui s'ouvre dans le navigateur dès la première heure de chaque figure.
