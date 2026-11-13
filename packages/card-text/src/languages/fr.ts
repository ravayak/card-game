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
  // conditions sont des propositions — *« qui contient un bois »* — et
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
    push: 'Repoussez {who} d’une case.',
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
    awayFromEnemies: 'plus loin de chaque ennemi',
    hidesNothing: 'où aucun piège n’est déjà posé',
    hasGround: 'qui contient du terrain',
    protectsNobody: 'qui n’abrite personne',
  },

  changes: {
    range:
      '{sign, select, minus {perd {amount, plural, one {une case de portée} other {# cases de portée}}} other {gagne {amount, plural, one {une case de portée} other {# cases de portée}}}} {duration}',
    controlsNothing: 'ne tient plus aucune case {duration}',
    cannotAct: 'ne peut plus ni marcher ni frapper {duration}',
    cannotWalk: 'ne peut plus marcher {duration}',
    dies: 'meurt à la fin {endOf}',
    unground: 'retrouve son terrain d’origine à la fin {endOf}',
    freed: 'n’est plus tenue par l’autre camp {duration}',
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

    'keyword.obstacle': 'Obstacle',

    // ⚠️ **Les mots de l'utilisateur**, le 2026-11-13 : *« "A une portée de 4
    // cases ou de x cases dans une direction" est correct »*.
    'reach.ray': 'A une portée de {range, plural, one {# case} other {# cases}} dans une direction.',
    'reach.forwardDiagonals':
      'A une portée de {range, plural, one {# case} other {# cases}} sur ses deux diagonales avant.',
    'reach.cone': 'A une portée de {range, plural, one {# case} other {# cases}} dans un cône devant elle.',
    'reach.cross': 'A une portée de {range, plural, one {# case} other {# cases}} dans les quatre directions.',
    'reach.star': 'A une portée de {range, plural, one {# case} other {# cases}} dans les huit directions.',
    'reach.nothing': 'N’a aucune portée : elle ne tient aucune case et ne frappe rien.',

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
    'target.range': ' à portée {range} de {from}',
    'target.range.of': ' à portée {range} d’{from}',
    'target.at.hero': ' sur la case de votre héros',
    'target.at.self': ' sur sa propre case',
    'target.at.event': ' là où ça vient de se passer',
    'target.at.target': ' où se tient {from}',
    'target.same': '{from}{must}',
    'target.two':
      'deux {noun}{whose, select, friend {{gender, select, f { amies} other { amis}}} enemy {{gender, select, f { ennemies} other { ennemis}}} other {}}',
    'target.from.hero': 'votre héros',
    'target.from.self': 'cette pièce',
    'target.from.event': 'là où ça vient de se passer',
    'target.sight': ', en ligne de vue',
    'target.must': ' {must}',
    'target.ground': 'qui contient {name}',
    'target.named': ', du terrain appelé {name}',

    'zone.each':
      'chaque {noun}{whose, select, friend {{gender, select, f { amie} other { ami}}} enemy {{gender, select, f { ennemie} other { ennemi}}} other {}}{must}',
    'zone.centre.square': '{around}',
    'zone.centre.unit': 'la case {vowel, select, yes {d’} other {de }}{around}',
    'zone.neighbours.square': '{what} parmi {middle} et ses voisines',
    'zone.neighbours.unit': '{what} sur {middle} et sur ses voisines',
    'zone.shape.square': '{what} parmi {middle} et les cases en {shape} à portée {range}',
    'zone.shape.unit': '{what} sur {middle} et en {shape} à portée {range}',

    'trigger.piece': 'une pièce',
    'trigger.within': ' à portée {within}',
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
      // « s'anime » ne dit pas ce que devient le bois — relevé le 2026-11-13.
      instead: { raise: '{where} se lève en arbre qui marche.' },
    },
    banneret: { says: 'Banneret', gender: MASCULINE },
    bark: { says: 'Écorce', gender: FEMININE },
    bastion: { says: 'Bastion', gender: MASCULINE },
    blink: { says: 'Clignotement', gender: MASCULINE },
    bolt: { says: 'Foudre', gender: FEMININE },
    chamberlain: { says: 'Chambellan', gender: MASCULINE },
    confessor: { says: 'Confesseur', gender: MASCULINE },
    cycle: {
      says: 'Cycle',
      gender: MASCULINE,
      instead: { summon: 'Un nouveau Cycle pousse sur {where}.' },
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
    },
    'old-stump': {
      says: 'Vieille souche',
      gender: FEMININE,
      instead: { summon: 'Une souche pousse sur {where} : elle bloque le passage et ne bougera jamais.' },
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
    slinger: { says: 'Frondeur', gender: MASCULINE },
    snare: { says: 'Piège', gender: MASCULINE },
    swap: { says: 'Permutation', gender: FEMININE },
    watchtower: { says: 'Tour de guet', gender: FEMININE },
    wildfire: { says: 'Incendie', gender: MASCULINE },
  },
};
