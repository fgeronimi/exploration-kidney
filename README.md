# Comment marche la dialyse

Support visuel pour les soignants, à utiliser avec les patients, sur une seule page :
où sont les reins (corps en 3D), pourquoi on a besoin de la dialyse, puis
l'hémodialyse (circuit, filtre) ou la dialyse péritonéale (échanges DPCA et DPA,
membrane du péritoine), au choix.
Schémas interactifs, texte patient et encarts « Pour le soignant ».

> Support pédagogique. Ne remplace ni l'avis du médecin ni les recommandations en vigueur.
> Chiffres en attente de relecture médicale : voir [`references/sources.md`](references/sources.md).

```sh
node figures/dialyse/build.mjs   # écrit figures/dialyse/dialyse.html
```

Script de capture repris d'[anatomy](https://github.com/wheresryan22/anatomy) (MIT, voir `scripts/LICENSE-anatomy`).

Corps en 3D : [open-anatomy-3d](https://github.com/MervinR07/open-anatomy-3d), d'après
BodyParts3D © The Database Center for Life Science (CC BY 4.0) ; organes féminins : Human
Reference Atlas 3D, HuBMAP (CC BY 4.0) ; corps féminin : MakeHuman (CC0). Modèle sous
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), modifié ici (couleurs,
transparence, structures masquées), chargé depuis jsDelivr.
