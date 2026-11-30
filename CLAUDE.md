# exploration-kidney

Support visuel que des soignants utilisent **face aux patients** pour expliquer
la dialyse : où sont les reins, pourquoi on a besoin de la dialyse, puis les deux
techniques. Une seule page qui défile, sans onglets : 3 sections communes (Où, Pourquoi,
Deux façons), puis les deux **parcours** à la suite, hémodialyse (circuit, filtre) et
dialyse péritonéale (échanges, membrane), chacun sur un fond teinté (rosé, bleu dialysat)
qui s'allume au défilement. Les vues « Où », « Le circuit » et « Les échanges » sont
en 3D (corps open-anatomy-3d, machine, poches et cycleuse construites en Three.js) ; les
autres en SVG fait main, animés en CSS/SMIL. Aucune dépendance npm. Site statique servi par GitHub Pages depuis `docs/`. Plan : `PLAN.md`.

## Ton et contenu

- Vulgarisé d'abord, terme médical juste à côté quand il sert :
  « le liquide de nettoyage (dialysat) », « le débit de filtration (DFG) ». Phrases
  courtes, pas de jargon nu, jamais faux pour autant.
- Deux niveaux : le texte patient, puis un encart repliable « Pour le soignant »
  avec les valeurs chiffrées et les paramètres.
- **Pas de métaphore machine** pour le corps en mode réel : essayé avec le skill anatomy
  (banc hydraulique), rejeté car incompréhensible pour un patient. Le seul objet technique
  dessiné est le vrai générateur de dialyse (en 3D, section circuit).
- **Mode « Aquarium »** (6-10 ans), choisi par l'interrupteur du bandeau fixe ou
  `?mode=enfant` : le sang est l'eau d'un aquarium qui tourne en boucle, le cœur la
  pompe, les reins deux filtres ; l'hémodialyse branche un grand filtre à côté, la DP met
  un petit bac d'eau propre contre l'aquarium, derrière une grille fine (le péritoine) ;
  le sachet en filet a été essayé et rejeté (un filet ne retient pas l'eau, peu lisible). Tutoiement, phrases courtes. La
  métaphore simplifie sans rien dire de faux ; les encarts soignant restent ceux du réel,
  et les étapes gardent les mêmes numéros dans les deux modes.
- **Le sang garde ses éléments** : le sang normal contient déjà urée et potassium, seul
  l'excès s'accumule. Dans les animations, aucune particule ne disparaît en plein
  champ : elle entre et sort par les bords, ou traverse la membrane. Le sang du
  corps n'est pas un flux infini : au plan 1, il tourne dans une boucle fermée.
- Code couleur fixe : rouge = artères / sang qui sort du bras, bleu = veines / sang qui revient, bleu clair
  = dialysat / liquide de DP, violet = urée (et liquide de DP usé), vert = potassium,
  bleu = eau, orange = bicarbonate, doré = glucose.
- Thème clair uniquement (projection, impression).
- La page porte : « Support pédagogique. Ne remplace ni l'avis du médecin ni les
  recommandations en vigueur. »
- Le rein seul (anatomie, néphron) a été retiré du périmètre le 27/11/2026 ; la section
  3D montre seulement où sont les reins et le trajet du sang.
- Le modèle 3D est sous CC BY 4.0 : la ligne de crédit (`CREDIT` dans `corps3d.mjs`)
  reste dans le pied de page, avec la mention des modifications.

## Vérité des chiffres

- Tout chiffre affiché vient de `figures/dialyse/model.mjs` (HD, stades) ou
  `figures/dialyse/model-dp.mjs` (DP).
- Chaque valeur a sa source dans `references/sources.md` (KDIGO, KDOQI, ISPD,
  SFNDT, Daugirdas). Pas de source = pas de chiffre.

## Commandes

```sh
node figures/dialyse/build.mjs         # écrit figures/dialyse/dialyse.html
node site/build.mjs                    # reconstruit la page puis assemble docs/
node scripts/capture.mjs "file://$PWD/figures/dialyse/dialyse.html" --select "#circuit" --out shots/circuit.png
```

Node ≥ 20.10, aucune dépendance npm. Chrome requis pour `capture.mjs`. Sections :
`#corps`, `#pourquoi`, `#choix`, puis `#circuit`, `#filtre` (HD) et
`#echanges`, `#membrane` (DP) ; `?mode=enfant` ouvre le mode Aquarium ; `?dfg=12` règle le curseur de
`#pourquoi`. Les vues 3D chargent Three.js (import map) et le modèle `.glb` (homme ≈ 7,6 Mo, femme
≈ 8,1 Mo, chargée au premier clic sur « Femme ») depuis jsDelivr, versions figées : il faut le réseau, et `--wait 12000` en capture. Chaque vue ne crée son
contexte WebGL qu'à l'approche de sa section.

## Architecture

- `figures/shared/page.mjs` : gabarit (couleurs, CSS, plans, étapes cliquables).
- `figures/dialyse/model.mjs` : modèle pur HD (stades, réglages, clairance, Kt/V).
- `figures/dialyse/model-dp.mjs` : modèle pur DP (volumes, rythmes, D/P du PET).
- `figures/dialyse/dp.mjs` : comparatif, étapes DP, dessin de la membrane du péritoine.
- `figures/dialyse/corps3d.mjs` : textes, couleurs, cadrages et balisage des vues 3D, crédit.
- `figures/dialyse/scene3d.js` : module navigateur inliné tel quel (Three.js) : chargement
  du corps, une vue par section ; machine HD calée sur l'avant-bras gauche ; cathéter,
  liquide, poches et cycleuse de DP calés sur les reins, la vessie et la peau du ventre.
- `figures/dialyse/enfant.mjs` : textes du mode Aquarium, section par section (`plan.kid`).
- `figures/dialyse/aquarium.js` : l'aquarium 3D (Three.js, rien à télécharger), inliné à la
  suite de `scene3d.js` dans le même module ; un montage par section (filtres, curseur du
  DFG, grand filtre, petit bac).
- `figures/dialyse/build.mjs` : dessins SVG, textes patient/soignant, page autonome.
- `site/build.mjs` : reconstruit la page, assemble `docs/` (index, sources.html rendu de
  `references/sources.md`, .nojekyll) et ajoute en pied de page le lien vers les sources.
- `docs/` : site **généré** servi par GitHub Pages (branche `main`, dossier `/docs`).
- `scripts/capture.mjs` : captures headless Chrome, reprises d'anatomy (MIT, `scripts/LICENSE-anatomy`).

## Pièges

- `docs/` est généré : ne jamais l'éditer à la main, relancer `site/build.mjs`.
- Étiquettes SVG : viewBox 400 × 360, garder 8 px de marge ; vérifier par capture
  qu'aucune ne sort du cadre ni ne chevauche un trait.
- Capturer une section avec `--select "#id"`. Les étapes 3D se testent en cliquant leur
  bouton depuis un script injecté dans une copie de la page.
- Le circuit 3D se cale sur `arteries_arm_l` : fistule à ~22 cm au-dessus du bout des
  doigts. Vérifier homme et femme après tout changement de cadrage.
- Dans le modèle 3D, `veins_abdomen` contient aussi le système porte du foie (grosse
  masse bleue) : le laisser en retrait. Les vaisseaux rénaux n'y sont pas isolés.
- Le péritoine n'existe pas dans le modèle : le liquide de DP est un volume approché entre
  reins et vessie, rempli par un plan de coupe (`localClippingEnabled`).
- Toujours regarder les captures desktop (1100) et téléphone (390) avant de montrer.
- `shots/` est jetable et ignoré par git.
- Les vues 3D ne démarrent qu'à l'approche de leur section et se mettent en pause hors
  écran ; `capture.mjs` remonte la page pendant l'attente. Pour capturer une vue animée,
  utiliser une copie de la page qui refait `scrollIntoView` sur la section toutes les
  300 ms (et clique l'étape voulue).
- La classe `.kid` est déjà prise par les reins du dessin « Pourquoi » : les deux modes
  utilisent `.m-real` et `.m-kid`.
