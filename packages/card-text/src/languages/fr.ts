/**
 * **Le français — une traduction de l'anglais**, qui est la langue de base du
 * jeu *(tranché le 2026-11-03)*.
 *
 * Rien de ce fichier n'est exécuté : pas une ligne, pas une condition. C'est
 * une table de modèles, et le lecteur ne fait qu'en remplir les trous.
 *
 * ⚠️ **Ce sont les modèles qui décident de l'ordre des mots.** Le français
 * pose l'adjectif après le nom et l'accorde — « une unité amie », « un minion
 * ennemi » — là où l'anglais le pose avant et choisit son article. Mêmes
 * trous, deux phrases ; c'est la seule forme qui survive à une deuxième
 * langue.
 *
 * ⚠️ **Un « tour » est le tour d'un camp**, comme un joueur compte : le tien,
 * puis celui d'en face. Le moteur appelle ça une prise de main, et un tour
 * plein en vaut deux.
 */
import { EMPTY } from '@card/engine';

import { type Dictionary, FEMININE, MASCULINE } from '../dictionary';

export const FRENCH: Dictionary = {
  code: 'fr',
  locale: 'fr-FR',
  capitalizes: true,
  vowels: 'aàâeéèêëiîïoôuûùy',

  // « libre » est un adjectif : il se colle au nom. Toutes les autres
  // conditions sont des propositions — *« qui porte un bois »* — et
  // prennent « et » entre elles. Relevé par l'utilisateur le 2026-11-13.
  attaches: [EMPTY],

  does: {
    summon: 'Invoquez {name} sur {where}.',
    ground: '{where} devient {ground}.',
    raze: 'Détruisez le terrain {vowel, select, yes {d’} other {de }}{where}.',
    raise: '{where} se lève en {name}.',
    lay: '{where} reçoit {item}{hidden}.',
    armor: 'Donnez {count, plural, one {un jeton} other {# jetons}} d’armure à {to}.',
    kill: 'Tuez {what}.',
    teleport: 'Téléportez votre héros sur {to}.',
    // ⚠️ **Le complément passe devant la cible** *(2026-12-07)* : la cible
    // porte son incise de distance, donc « Repoussez {who} d'une case »
    // rejetait « d'une case » à onze mots de son verbe.
    push: 'Repoussez d’une case {who}.',
    swapPlaces:
      '{same, select, yes {Échangez les places de {a}.} other {Échangez les places {aVowel, select, yes {d’} other {de }}{a} et {bVowel, select, yes {d’} other {de }}{b}.}}',
    giveActivation: 'Donnez {count, plural, one {une activation} other {# activations}} à {to}.',
    face: 'Tournez {who} dans la direction de votre choix.',
    hold: '{on} {change}.',
    discard: 'Jetez la carte que vous venez de piocher et piochez-en une autre.',
    watch: '{hangs}{when}{within} :',
  },

  musts: {
    empty: 'libre',
    uncontrolled: 'que l’autre camp ne tient pas',
    homeZone: 'dans votre camp',
    awayFromEnemies: 'plus loin de chaque ennemi que la case quittée',
    hidesNothing: 'où aucun piège n’est déjà posé',
    hasGround: 'qui porte du terrain',
    protectsNobody: 'hors d’une forteresse',
  },

  changes: {
    range:
      '{sign, select, minus {perd {amount, plural, one {une case de portée} other {# cases de portée}}} other {gagne {amount, plural, one {une case de portée} other {# cases de portée}}}} {duration}',
    controlsNothing: 'ne tient plus aucune case {duration}',
    cannotAct: 'ne peut plus ni marcher ni frapper {duration}',
    cannotWalk: 'ne peut plus marcher {duration}',
    dies: 'meurt à la fin {endOf}',
    unground: 'retrouve son terrain d’origine à la fin {endOf}',
    freed: 'devient accessible à votre héros {duration}, même si l’ennemi la tient',
  },

  whens: {
    killed: 'chaque fois qu’{what} meurt',
    entered: 'chaque fois qu’{what} arrive sur une case',
    summoned: 'chaque fois qu’{what} est invoquée',
    turnBegan: 'au début de votre tour',
  },

  shapes: {
    ray: 'rayon',
    forwardDiagonals: 'diagonales avant',
    cone: 'cône',
    cross: 'croix',
    star: 'étoile',
    nothing: 'aucune',
  },

  moves: {
    walk: 'de case en case',
    line: 'en ligne droite, en sautant ce qui est en chemin',
  },

  items: {
    killer: 'un piège qui tue le premier minion ennemi qui y entre',
  },

  says: {
    'type.unit': 'Créature',
    'type.spell': 'Sort',

    cost: '{count, plural, one {# cristal} other {# cristaux}} {color}',

    'stat.reach': 'Portée {shape} {range}',
    'stat.speed': 'Déplacement {speed}',
    'stat.armor': 'Armure {armor}',
    'stat.damage': 'Dégâts {damage}',
    'summons.stats':
      'Chaque {name} a {damage, plural, one {# dégât} other {# dégâts}} et {armor, plural, =0 {aucune armure} one {# jeton d’armure} other {# jetons d’armure}}.',

    'keyword.obstacle': 'Obstacle',

    'unit.controlsNothingAfterMoving': 'Ne tient aucune case le tour où elle s’est déplacée.',
    'unit.followsHero': 'Avance gratuitement avec votre héros.',
    'unit.letsHeroThrough': 'S’écarte pour votre héros quand il est en échec.',
    'unit.moves': 'Se déplace {moves}.',
    'unit.gives.speed':
      'Vos unités voisines gagnent {speed, plural, one {une case de déplacement} other {# cases de déplacement}}.',
    'unit.gives.crystalsIfHeroStayed':
      'Rapporte {crystals, plural, one {un cristal} other {# cristaux}} à chaque tour où votre héros n’a pas bougé.',
    'unit.power': 'Une fois par tour, gratuitement :',

    target:
      '{noun}{whose, select, friend {{gender, select, f { amie} other { ami}}} enemy {{gender, select, f { ennemie} other { ennemi}}} other {}}{must}{where}{sight}{ground}',
    // ⚠️ **« à N cases ou moins », en incise** — tranché par l'utilisateur le
    // 2026-12-07, deux fois. D'abord parce qu'« à portée 4 » dit une distance
    // exacte là où c'est un maximum ; puis parce que le « jusqu'à portée 4 »
    // qui l'avait remplacé se percutait avec ce qui l'entoure dans cinq
    // phrases — *« une case libre que l'autre camp ne tient pas jusqu'à portée
    // 3 »* se lit « ne tient pas jusqu'à une distance de 3 ». La virgule
    // détache la distance du groupe qu'elle qualifiait par erreur.
    'target.range': ', à {range, plural, one {# case} other {# cases}} ou moins de {from},',
    'target.at.hero': ' sur la case de votre héros',
    'target.at.self': ' sur sa propre case',
    'target.at.event': ' là où ça vient de se passer',
    // ⚠️ **« qu'occupait », et non « où se tient »** : cette tournure ne sert
    // qu'à une réaction à une mort, et *« une case libre où se tient ce
    // minion »* se contredisait — relecture du 2026-12-07, constat 23.
    'target.at.target': ' qu’occupait {from}',
    'target.same': '{from}{must}',
    'target.two':
      'deux {noun}{whose, select, friend {{gender, select, f { amies} other { amis}}} enemy {{gender, select, f { ennemies} other { ennemis}}} other {}}',
    'target.from.hero': 'votre héros',
    'target.from.self': 'cette pièce',
    'target.from.event': 'là où ça vient de se passer',
    'target.sight': ', en ligne de vue',
    'target.must': ' {must}',
    'target.ground': 'qui porte {name}',
    'target.named': ', du terrain appelé {name}',

    'zone.each':
      'chaque {noun}{whose, select, friend {{gender, select, f { amie} other { ami}}} enemy {{gender, select, f { ennemie} other { ennemi}}} other {}}{must}',
    'zone.centre.square': '{around}',
    'zone.centre.unit': 'la case {vowel, select, yes {d’} other {de }}{around}',
    'zone.neighbours.square': '{what} parmi {middle} et ses voisines',
    'zone.neighbours.unit': '{what} sur {middle} et sur ses voisines',
    // ⚠️ **La SECONDE branche du patron de l'utilisateur** *(2026-12-08,
    // STORY-4.5 décision D8)* : *« sur cette case et ses voisines (si ce sont
    // toutes les cases voisines) ou sur cette case et la zone représentée »*.
    // Les deux modèles au-dessus disent la première branche, l'étoile de 1 ;
    // ces deux-ci disent la seconde, pour **toute autre forme**. Ils ont dit
    // « jusqu'à portée N », puis « les cases en croix à 2 cases ou moins » :
    // les deux sont refusés, le premier par D3, le second par D8.
    //
    // ⚠️ **Aucune carte ne les atteint aujourd'hui** — mesuré : les trois
    // zones du dépôt sont des **étoiles de 1**. Ils sont gardés et tenus par un
    // test, et non supprimés : le chemin est vivant, `text.ts` construit la
    // clé à l'exécution, donc la première carte à porter une autre forme les
    // emploiera sans que personne n'ait à y penser.
    'zone.shape.square': '{what} parmi {middle} et la zone représentée',
    'zone.shape.unit': '{what} sur {middle} et la zone représentée',

    'trigger.piece': 'une pièce',
    'trigger.within': ' à {within, plural, one {# case} other {# cases}} ou moins',
    'watch.while': 'Tant que {target} est en vie, et ',
    'watch.there': 'Sur {target}, {duration}, ',
    'watch.turns': '{duration}, ',
    endOf:
      '{turns, plural, =1 {de votre tour} =2 {du tour adverse} =3 {de votre deuxième tour} =4 {du deuxième tour adverse} other {du {turns}e tour à venir}}',
    duration: 'jusqu’à la fin {endOf}',

    hidden: ', que l’autre camp ne voit pas',
    ground: '{named}{traits}',
    'ground.traits': ' {traits}',
    'ground.blocksNobody': 'que tout le monde traverse',
    'ground.blocksEverybody': 'que personne ne traverse',
    'ground.blocksEnemies': 'que l’ennemi ne traverse pas',
    'ground.blocksSight': 'qui arrête les tirs',
    'ground.moveCost': 'qui coûte {moveCost} à quitter',
    'ground.rangeBonus':
      'qui donne {rangeBonus, plural, one {une case de portée} other {# cases de portée}} à qui s’y tient',
    'ground.named': '{name}',
    'ground.anonymous': 'un terrain',

    choose: 'Choisissez {target}.',
  },

  nouns: {
    square: { says: 'une case', again: 'cette case', bare: 'case', many: 'cases', gender: FEMININE },
    unit: { says: 'une unité', again: 'cette unité', bare: 'unité', many: 'unités', gender: FEMININE },
    hero: { says: 'un héros', again: 'ce héros', bare: 'héros', many: 'héros', gender: MASCULINE },
    minion: { says: 'un minion', again: 'ce minion', bare: 'minion', many: 'minions', gender: MASCULINE },
  },

  colors: {
    generic: '{count, plural, one {gris} other {gris}}',
    white: '{count, plural, one {blanc} other {blancs}}',
    blue: '{count, plural, one {bleu} other {bleus}}',
    black: '{count, plural, one {noir} other {noirs}}',
    green: '{count, plural, one {vert} other {verts}}',
    red: '{count, plural, one {rouge} other {rouges}}',
  },

  grounds: {
    // ⚠️ **« un bois », au singulier** : chaque phrase parle d'**une** case, et
    // c'est le mot des documents de conception — *« Détruisez un bois à portée
    // 4 »*, *« une case portant un bois »*. Le seul « des bois » qu'ils
    // écrivent est celui de la Futaie, qui en pose sur **plusieurs** cases.
    wood: 'un bois',
    fortress: 'une forteresse',
    marsh: 'un marais',
  },

  cards: {
    anointing: { says: 'Onction', gender: FEMININE },
    archer: { says: 'Archer', gender: MASCULINE },
    arquebusier: { says: 'Arquebusier', gender: MASCULINE },
    awaken: {
      says: 'Animation',
      gender: FEMININE,
      // ⚠️ **Dictées par l'utilisateur**, après **quatre** formulations
      // refusées — la décision, ses mots entiers et sa raison sont dans
      // [STORY-4.5](../../../../artifacts/stories/STORY-4.5-le-texte-des-cartes.md),
      // décisions D5 et D7.
      //
      // ⚠️ **RÉCRITES le 2026-12-08.** La version précédente promettait des
      // *« arbres qui marchent »* et la carte n'imprimait **aucun** `speed` :
      // ils n'atteignaient aucune case *(majeur 43 de la relecture)*. C'est la
      // **carte** qui a changé, pas la phrase — les arbres marchent d'une case
      // et encaissent **trois** coups *(5 sous D7, ramenés à 3 par **D11** le
      // même jour — « Un arbre doit être solide donc 3 armure minimum »)* —
      // et l'utilisateur a profité de l'occasion
      // pour donner le verbe : **animer**, et le mot **bois**. Sa raison, ses
      // mots : *« Lever une futaie en arbres n'a pas de sens, une futaie est
      // composée d'arbres »*.
      //
      // Elles **nomment** la créature que les bois deviennent, ce qu'il a
      // demandé expressément ; ses chiffres, eux, sont déjà sur l'étiquette de
      // la carte, et les répéter était le mineur 14 de la relecture.
      //
      //
      // ⚠️ **Le pluriel, et la zone DITE** — arbitrage du 2026-12-08,
      // STORY-4.5 décision **D8**. *« vos bois »* au pluriel : plusieurs arbres
      // se lèvent. Et **tout sort de zone dit sa zone sur la carte**, ses
      // mots : *« LEs sorts de zone doivent préciser qu'ils sont des sorts de
      // zone sur la carte, c'est pourtant clair »*. *« vos bois »* dit sur
      // **quoi** l'effet porte, jamais **où** — *« ca cible rien »*.
      //
      // ⚠️ **Et la fin dépend de la forme** : *« sur cette case et ses
      // voisines »* quand la zone est l'étoile de 1 — *« si ce sont toutes
      // les cases voisines »*, ses mots —, *« sur cette case et la zone
      // représentée »* sinon.
      //
      // ⚠️ **Cette carte est repassée par les DEUX branches en un jour.** Elle
      // a porté une croix de 1 quelques heures, pour tenir son prix *(D7)*, et
      // disait alors *« la zone représentée »* — *« ses voisines »* y aurait
      // été faux, une croix n'en touche que quatre sur huit. L'utilisateur est
      // revenu à l'étoile : *« retire la forme de la croix finalement, il faut
      // que ce soit une zone complète autour »* — **D11** —, donc la première
      // branche s'applique de nouveau.
      spellSays: [
        'Choisissez une case, à 4 cases ou moins de votre héros.',
        'Animez vos bois sur cette case et ses voisines.',
        'Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer.',
      ],
    },
    banneret: { says: 'Banneret', gender: MASCULINE },
    bark: { says: 'Écorce', gender: FEMININE },
    blink: { says: 'Clignotement', gender: MASCULINE },
    bolt: { says: 'Foudre', gender: FEMININE },
    chamberlain: { says: 'Chambellan', gender: MASCULINE },
    confessor: { says: 'Confesseur', gender: MASCULINE },
    cycle: {
      says: 'Cycle',
      gender: MASCULINE,
      // ⚠️ **La carte a été REFAITE à la story 4.7**, et sa phrase avec elle.
      // La version 1 disait *« une créature identique à celle-ci pousse sur sa
      // case au début de votre tour suivant »* — quatre fautes dans une
      // phrase, parce que la carte se servait de son propre corps imprimé
      // comme modèle. L'utilisateur, le 2026-12-09 : *« Bref tout est faux et
      // extremement mal concu. »*
      //
      // ⚠️ **« à mana vert » et non « vertes »** — les mots de l'utilisateur,
      // le 2026-12-09. Une créature n'est pas verte : c'est **son prix** qui
      // est en mana vert, et c'est ce que le moteur lit. Dire « verte » ferait
      // chercher au joueur une couleur sur la créature, où il n'y en a pas.
      spellSays: [
        'Choisissez une case, à 4 cases ou moins de votre héros.',
        'Jusqu’au début de votre tour suivant, chacune de vos créatures à mana vert qui meurt sur cette case ou sur une case voisine repousse aussitôt sur sa case.',
      ],
    },
    dispel: { says: 'Dissipation', gender: FEMININE },
    escort: { says: 'Escorte', gender: FEMININE },
    'force-wall': { says: 'Mur de force', gender: MASCULINE, instead: { unground: 'perd son mur de force à la fin {endOf}' } },
    'frost-chains': { says: 'Chaînes de givre', gender: FEMININE },
    grove: { says: 'Futaie', gender: FEMININE },
    halberdier: { says: 'Hallebardier', gender: MASCULINE },
    hardwood: { says: 'Bois dur', gender: MASCULINE },
    herald: { says: 'Héraut', gender: MASCULINE },
    'hunters-eye': { says: 'Œil du chasseur', gender: MASCULINE },
    jester: { says: 'Fou du Roi', gender: MASCULINE },
    necrosis: {
      says: 'Nécrose',
      gender: FEMININE,
      // La carte s'invoque elle-même, et son corps n'a AUCUNE caractéristique :
      // il fallait dire ce qui apparaît. L'utilisateur : *« il manque un
      // morceau »* (2026-11-13).
      instead: { summon: 'Un spore pousse sur {where} : il bloque le passage et ne bougera jamais.' },
      // Le mot de sa propre phrase, repris par la ligne des dégâts — 4.6, H.
      creature: 'spore',
    },
    'old-stump': {
      says: 'Vieille souche',
      gender: FEMININE,
      instead: { summon: 'Une souche pousse sur {where} : elle bloque le passage et ne bougera jamais.' },
      creature: 'souche',
    },
    pavise: { says: 'Pavois', gender: MASCULINE },
    pikeman: { says: 'Piquier', gender: MASCULINE },
    'precision-shot': { says: 'Tir de précision', gender: MASCULINE },
    'push-back': { says: 'Repousser', gender: MASCULINE },
    ram: { says: 'Bélier', gender: MASCULINE },
    retreat: { says: 'Retraite', gender: FEMININE },
    rider: { says: 'Cavalier', gender: MASCULINE },
    scout: { says: 'Éclaireur', gender: MASCULINE },
    'second-wind': { says: 'Second souffle', gender: MASCULINE },
    sentinel: { says: 'Sentinelle', gender: FEMININE },
    slinger: { says: 'Frondeur', gender: MASCULINE },
    snare: { says: 'Piège', gender: MASCULINE },
    swap: { says: 'Permutation', gender: FEMININE },
    tree: { says: 'Arbre', gender: MASCULINE },
    watchtower: { says: 'Tour de guet', gender: FEMININE },
    wildfire: {
      says: 'Incendie',
      gender: MASCULINE,
      // ⚠️ **« Brûlez », pas « Détruisez »** — tranché par l'utilisateur le
      // 2026-12-08, STORY-4.5 décision **D9**. Ses mots : *« Détruisez ce
      // bois. => Brulez ce bois. »* Le modèle générique de `raze` vaut pour
      // **toute** carte qui détruit un terrain, donc il ne sait dire que
      // *« Détruisez »* ; un incendie, lui, brûle. L'accent circonflexe est de
      // moi : il ne l'a pas tapé, et le français le demande.
      //
      // ⚠️ **Et c'est `spellSays`, pas `instead` — MESURÉ.** Sa dictée porte
      // **deux** phrases : *« Choisissez une case qui porte un bois, à 4 cases
      // ou moins de votre héros. Brulez ce bois. »* Or `instead` remplace le
      // modèle de `raze`, **qui porte le choix à l'intérieur de sa phrase**
      // — `'Détruisez le terrain {vowel}{where}.'` —, donc un `instead` de
      // *« Brûlez ce bois. »* rendait la carte entière à une seule ligne et
      // **le joueur ne savait plus où cliquer** : essayé, et lu. Seul
      // `spellSays` écrit les deux lignes.
      //
      // *« ce bois »* renvoie à la ligne du choix, qui vient de le nommer —
      // comme *« cette unité »* ailleurs.
      //
      // ⚠️ **Et « qui porte » est devenu le mot du modèle générique aussi**
      // *(mineur 52 de la passe 5)*. Le modèle disait *« qui contient »*, donc
      // le Bélier disait *« une case qui contient une forteresse »* pendant que
      // l'Incendie, dicté par l'utilisateur, disait *« qui porte »* : **un
      // concept, deux mots**. Le glossaire tranche — *« le sol **porte** du
      // terrain »*, `language.md` — et l'anglais disait déjà *« carrying »*
      // dans les deux.
      spellSays: [
        'Choisissez une case qui porte un bois, à 4 cases ou moins de votre héros.',
        'Brûlez ce bois.',
      ],
    },
  },
};
