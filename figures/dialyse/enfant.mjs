// Mode « Aquarium » : la même page racontée aux 6-10 ans. Le sang est l'eau d'un aquarium
// qui tourne en boucle, le cœur sa pompe, les reins ses deux filtres ; l'hémodialyse branche
// un grand filtre à côté, la dialyse péritonéale colle un petit bac d'eau propre contre
// l'aquarium, derrière une grille fine.
// La métaphore simplifie sans rien dire de faux ; les encarts soignant restent ceux du réel.
import * as M from "./model.mjs";
import * as P from "./model-dp.mjs";
import { aquaArt } from "./corps3d.mjs";

export const HERO = {
  title: "Tes reins, | comme un aquarium",
  intro: "Dans ton corps, le sang tourne sans arrêt, comme l'eau d'un aquarium. Les reins sont ses filtres. Voici ce qui se passe quand ils se fatiguent, et comment on les aide.",
};

export const CORPS = {
  title: "Un aquarium | dans ton corps",
  svg: aquaArt("Un aquarium en 3D : une pompe rouge fait tourner l'eau, qui passe dans deux filtres au fond. Des poissons nagent, des plantes bougent, quelques petites saletés violettes et vertes flottent puis sont attrapées par les filtres."),
  patient: `<p>Imagine que ton sang, c'est l'eau d'un aquarium. Elle fait le tour sans jamais s'arrêter. Touche les numéros pour découvrir l'aquarium.</p>`,
  steps: [
    {
      title: "Les deux filtres",
      term: "tes reins",
      patient: "Au fond de l'aquarium, deux filtres attrapent les petites saletés que font les poissons, jour et nuit. Il en reste toujours un peu dans l'eau, c'est normal. Dans ton corps, ces filtres sont tes deux <b>reins</b>, dans ton dos. Ce qu'ils attrapent s'en va dans le pipi.",
    },
    {
      title: "La pompe",
      term: "ton cœur",
      patient: "La pompe fait tourner l'eau : elle passe et repasse dans les filtres. Dans ton corps, la pompe, c'est ton <b>cœur</b>. C'est toujours la même eau qui fait le tour, encore et encore.",
    },
  ],
};

// Phrase sous le curseur, par stade (les stades du réel, mots d'enfant).
export const STAGE = {
  G1: "Les filtres marchent bien : l'eau reste claire.",
  G2: "Les filtres marchent bien : l'eau reste claire.",
  G3a: "Les filtres se fatiguent un peu : quelques saletés restent dans l'eau. Les médecins surveillent.",
  G3b: "Les filtres se fatiguent un peu : quelques saletés restent dans l'eau. Les médecins surveillent.",
  G4: "Les filtres sont très fatigués : l'eau se trouble. On prépare de quoi les aider.",
  G5: "Les filtres n'y arrivent plus : l'eau est trouble et monte. Il est temps de les aider.",
};

export const POURQUOI = {
  title: "Quand les filtres | sont fatigués",
  svg: aquaArt("L'aquarium en 3D : quand les filtres marchent moins bien, les saletés violettes et vertes s'accumulent, l'eau devient trouble et son niveau monte. Les poissons nagent plus lentement."),
  patient: `<p>Parfois, les filtres se fatiguent. Ils attrapent moins de saletés : l'eau devient trouble. Elle monte aussi, parce que l'eau en trop ne s'en va plus. Les poissons nagent moins bien. Fais glisser le curseur.</p>
      <p data-kid-stage>${STAGE.G1}</p>
      <p>Quand les filtres n'y arrivent presque plus, il faut les aider : c'est la <b>dialyse</b>. Il y a deux façons de faire.</p>`,
};

const ROWS = [
  ["Comment", "Un grand filtre branché à côté nettoie l'eau", "De l'eau propre dans le ventre attrape les saletés, puis on la vide"],
  ["Où", "À l'hôpital, ou dans un centre", "À la maison"],
  ["Quand", "3 fois par semaine, quelques heures", "Tous les jours, ou la nuit pendant que tu dors"],
  ["Branché par", "Un « robinet » dans le bras", "Un petit tuyau qui sort du ventre"],
];

export const CHOIX = {
  title: "Deux façons | d'aider les filtres",
  svg: `<div class="compare">
  <div class="compare-head"><span></span><b>Le grand filtre</b><b>L'eau dans le ventre</b></div>
  ${ROWS.map(([k, a, b]) => `<div class="compare-row"><span>${k}</span><p>${a}</p><p>${b}</p></div>`).join("")}
</div>`,
  patient: `<p>Quand les filtres sont trop fatigués, on peut les aider de deux façons. Les deux nettoient l'eau et enlèvent l'eau en trop.</p>
  <p>Les médecins choisissent avec toi et ta famille celle qui te va le mieux. Plus tard, on peut aussi recevoir un rein donné par quelqu'un : c'est la <b>greffe</b>.</p>`,
};

export const CIRCUIT = {
  kicker: "Le grand filtre",
  title: "On branche | un grand filtre",
  svg: aquaArt("L'aquarium en 3D avec un grand filtre à côté : l'eau sort par un robinet, une pompe la pousse dans un tuyau rouge jusqu'au grand filtre plein de pailles, puis elle revient propre par un tuyau bleu. De l'eau toute propre coule autour des pailles et repart chargée de saletés dans un seau."),
  patient: `<p>${M.REGLAGES.seancesParSemaine} fois par semaine, on branche un grand filtre à côté de l'aquarium. L'eau sort, passe dans le filtre et revient toute propre. Ça dure environ ${M.REGLAGES.dureeMin / 60} heures : on peut lire, jouer ou dormir pendant ce temps.</p>`,
  steps: [
    {
      title: "Le robinet",
      term: "la fistule",
      patient: "Pour brancher le tuyau, on a installé un robinet spécial. Dans ton corps, c'est la <b>fistule</b> : une petite opération dans le bras rend une veine plus grosse et plus solide. On la pique pour brancher le tuyau, et une crème peut endormir la peau avant.",
    },
    {
      title: "La pompe",
      term: "la machine",
      patient: "Une pompe tire doucement l'eau dans le tuyau rouge. Dans la vraie machine, c'est ton sang qui sort, un tout petit peu à la fois.",
    },
    {
      title: "Le grand filtre",
      term: "le dialyseur",
      patient: "Dans le grand filtre, il y a des milliers de pailles avec des trous minuscules. Les saletés passent à travers et partent avec de l'eau toute propre qui coule autour. Ce qui est utile reste dans l'eau de l'aquarium.",
    },
    {
      title: "Le retour",
      term: "l'eau revient",
      patient: "L'eau nettoyée retourne dans l'aquarium par le tuyau bleu. C'est toujours la même eau qui fait le tour, et elle devient de plus en plus propre.",
    },
  ],
};

export const FILTRE = {
  kicker: "Le grand filtre",
  title: "Dans une paille | du grand filtre",
  patient: `<p>Regarde de très près une paille du grand filtre. Fais varier le temps du nettoyage.</p>`,
  steps: [
    {
      title: "Les saletés passent",
      term: "à travers les trous",
      patient: "La paroi de la paille est pleine de trous minuscules. Les petites saletés passent à travers et partent dans l'eau propre. Les globules, trop gros, restent dans le sang.",
    },
    {
      title: "L'eau propre arrive en face",
      term: "dans l'autre sens",
      patient: "L'eau propre coule dans l'autre sens que le sang. Comme ça, elle a toujours de la place pour attraper des saletés.",
    },
    {
      title: "L'eau en trop",
      term: "on l'enlève",
      patient: "La machine tire aussi un peu d'eau à travers la paille : c'est l'eau en trop que les reins n'enlèvent plus.",
    },
    {
      title: "Ce qui manque",
      term: "on le rajoute",
      patient: "L'eau propre apporte aussi au sang ce qui lui manque, comme le bicarbonate, qui aide le corps à rester en équilibre.",
    },
  ],
};

export const ECHANGES = {
  kicker: "L'eau dans le ventre",
  title: "Un petit bac | collé à l'aquarium",
  svg: aquaArt("L'aquarium en 3D avec un petit bac collé contre sa vitre de gauche, remplacée par une grille aux trous minuscules. Un tuyau remplit le petit bac d'eau propre depuis une poche en hauteur, les saletés de l'aquarium traversent la grille et l'eau du bac devient violette, puis on le vide dans un seau posé par terre. La nuit, une petite machine fait les échanges toute seule."),
  patient: `<p>Autre façon d'aider : on colle un petit bac contre l'aquarium. Entre les deux, il n'y a pas de vitre mais une grille aux trous minuscules. On remplit le petit bac d'eau toute propre, les saletés de l'aquarium traversent la grille, puis on le vide et on recommence.</p>
  <p>Dans ton corps, le petit bac, c'est ton <b>ventre</b>, et la grille, c'est la paroi de ton ventre.</p>`,
  steps: [
    {
      title: "Le petit tuyau",
      term: "le cathéter",
      patient: "Un chirurgien installe un petit tuyau souple qui sort du ventre, sous le nombril. On le cache sous un pansement et on en prend soin tous les jours.",
    },
    {
      title: "Remplir",
      term: "l'eau propre entre",
      patient: "On accroche une poche d'eau propre en hauteur. L'eau descend toute seule dans le ventre par le tuyau, en quelques minutes. Le ventre est un peu plus rond, mais ça ne fait pas mal.",
    },
    {
      title: "Attendre",
      term: "l'eau se charge",
      patient: `L'eau reste ${P.DPCA.stase[0]} à ${P.DPCA.stase[1]} heures dans le ventre. Pendant ce temps, tu peux jouer ou aller à l'école. Les saletés passent du sang dans l'eau, petit à petit : regarde-les traverser la grille, et l'eau du petit bac changer de couleur.`,
    },
    {
      title: "Vider",
      term: "l'eau sale s'en va",
      patient: "On vide l'eau, chargée de saletés, dans une poche posée par terre. Puis on remet de l'eau propre : on fait ça plusieurs fois par jour.",
    },
    {
      title: "La nuit, une machine",
      term: "pendant que tu dors",
      patient: "Une petite machine peut aussi faire tout ça la nuit, pendant que tu dors. Le matin, on se débranche et la journée est libre.",
    },
  ],
};

export const MEMBRANE = {
  kicker: "L'eau dans le ventre",
  title: "À travers | le ventre",
  patient: `<p>Regarde de très près la paroi du ventre, là où l'eau propre touche le sang. Fais varier le temps.</p>`,
  steps: [
    {
      title: "Les saletés passent",
      term: "à travers la paroi",
      patient: "La paroi du ventre est très fine et pleine de petits vaisseaux. Les saletés du sang passent à travers, dans l'eau propre.",
    },
    {
      title: "Le sucre attire l'eau",
      term: "l'eau en trop",
      patient: "L'eau propre contient du sucre. Le sucre attire l'eau en trop du sang, qui part avec elle.",
    },
    {
      title: "L'eau est pleine",
      term: "on la change",
      patient: "Au bout de quelques heures, l'eau a attrapé presque autant de saletés qu'elle peut. C'est pour ça qu'on la change.",
    },
    {
      title: "Un peu de sucre passe",
      term: "dans le sang",
      patient: "Un peu de sucre passe aussi dans le sang. Les médecins le savent et en tiennent compte.",
    },
  ],
};

