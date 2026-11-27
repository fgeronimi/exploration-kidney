# exploration-kidney

Support visuel que des soignants utilisent **face aux patients** pour expliquer comment
marche un rein, et comment l'hémodialyse prend le relais. Figures interactives
isométriques faites avec le skill `anatomy` (wheresryan22/anatomy, MIT), site statique
servi par GitHub Pages depuis `docs/`, fiches A4 en PDF. Plan détaillé : `PLAN.md`.

## Ton et contenu

- Vulgarisé d'abord, terme médical juste à côté quand il sert :
  « le filtre du rein (glomérule) », « la vitesse de filtration (DFG) ». Phrases courtes,
  pas de jargon nu, jamais faux pour autant.
- Deux niveaux par page : le texte patient, puis un encart repliable « Pour le soignant »
  avec les valeurs chiffrées, la régulation, les paramètres.
- Légendes et readouts en double libellé : « Eau retirée (UF) ».
- Le néphron est dessiné comme une **machine hydraulique** : c'est une analogie, la
  légende le dit toujours explicitement. Anatomy ne sait pas dessiner d'organes ni de
  personnes, ne pas essayer.
- Thème clair uniquement (projection, impression).
- Chaque page porte : « Support pédagogique. Ne remplace ni l'avis du médecin ni les
  recommandations en vigueur. »

## Vérité des chiffres

- Tout chiffre affiché (readout, légende, texte) vient du `model.mjs` de la figure.
- Chaque valeur du modèle a sa source dans `references/sources.md` (HAS, KDIGO,
  SFNDT, manuels de physiologie type Guyton/Boron). Pas de source = pas de chiffre.

## Commandes

```sh
node figures/nephron/build.mjs --light            # écrit la page de la figure
node figures/hemodialyse/build.mjs --light
node figures/<nom>/build.mjs --light --audit      # doit finir par "audit passed"
node site/build.mjs                               # assemble docs/ (pages + figures + pdf)
node scripts/lines.mjs docs/rein.html --out shots/lines.png   # doit afficher "line ends: 0"
node scripts/capture.mjs docs/rein.html --out shots/rein.png  # captures headless Chrome
node scripts/print.mjs figures/<nom>/sheet.mjs --format all   # fiches A4
```

Node ≥ 20.10, aucune dépendance npm. Chrome requis pour capture/lines/print.

## Architecture

- `figures/<nom>/` : `model.mjs` (modèle physiologique pur) + `build.mjs` (géométrie
  anatomy) + `sheet.mjs` (mise en page PDF).
- `content/` : textes des pages (patient + encart soignant), glossaire.
- `site/build.mjs` : assemble `docs/` à partir de `content/` et des figures construites.
- `docs/` : site **généré** servi par GitHub Pages (branche `main`, dossier `/docs`), commité.
- `kit/`, `scripts/` : copie du kit et des scripts d'anatomy (licence `LICENSE-anatomy`).

## Pièges

- `docs/` est généré : ne jamais l'éditer à la main, relancer `site/build.mjs`.
- `kit/` et `scripts/` sont une copie d'anatomy : ne pas les modifier, les remplacer
  en bloc depuis `~/.claude/skills/anatomy` pour mettre à jour.
- Ne jamais lancer de publication vers la galerie communautaire anatomy.
- Audit et line check à zéro avant tout commit d'une figure. Fixer la géométrie,
  jamais un biais de clé de profondeur.
- Une figure Hero prend 2 à 4 h : avoir une page qui s'ouvre dans la première heure.
- `shots/` est jetable et ignoré par git.
