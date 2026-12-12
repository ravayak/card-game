/**
 * **French — a translation of English**, which is the game's base language
 * *(settled on 2026-11-03)*.
 *
 * Nothing in this file is executed: not a line, not a condition. It is a table
 * of templates, and the reader only fills their holes.
 *
 * ⚠️ **It is the templates that decide the order of the words.** French puts
 * the adjective after the noun and makes it agree — « une unité amie », « un
 * minion ennemi » — where English puts it before and picks its article. Same
 * holes, two sentences; it is the only shape that survives a second language.
 *
 * ⚠️ **A « tour » is one camp's turn**, the way a player counts: yours, then
 * the one facing you. The engine calls it a hand-over, and a full turn is
 * worth two.
 */
import { EMPTY } from '@card/engine';

import { type Dictionary, FEMININE, MASCULINE } from '../dictionary';

export const FRENCH: Dictionary = {
  code: 'fr',
  locale: 'fr-FR',
  capitalizes: true,
  vowels: 'aàâeéèêëiîïoôuûùy',

  // « libre » is an adjective: it sticks to the noun. Every other condition is
  // a clause — *« qui porte un bois »* — and they take « et » between them.
  // Pointed out by the user on 2026-11-13.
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
    // ⚠️ **The complement comes before the target** *(2026-12-07)*: the target
    // carries its distance clause, so « Repoussez {who} d'une case » threw
    // « d'une case » eleven words away from its verb.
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
    exposed: 'peut être atteinte de loin {duration}, abritée ou non',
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
    // ⚠️ **« à N cases ou moins », as a set-off clause** — settled by the user
    // on 2026-12-07, twice. First because « à portée 4 » states an exact
    // distance where it is a maximum; then because the « jusqu'à portée 4 »
    // that had replaced it collided with its surroundings in five sentences —
    // *« une case libre que l'autre camp ne tient pas jusqu'à portée 3 »* reads
    // as « ne tient pas jusqu'à une distance de 3 ». The comma detaches the
    // distance from the group it was qualifying by mistake.
    'target.range': ', à {range, plural, one {# case} other {# cases}} ou moins de {from},',
    'target.at.hero': ' sur la case de votre héros',
    'target.at.self': ' sur sa propre case',
    'target.at.event': ' là où ça vient de se passer',
    // ⚠️ **« qu'occupait », and not « où se tient »**: this turn of phrase
    // serves only a reaction to a death, and *« une case libre où se tient ce
    // minion »* contradicted itself — review of 2026-12-07, finding 23.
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
    // ⚠️ **The SECOND branch of the user's pattern** *(2026-12-08, STORY-4.5
    // décision D8)*: *« sur cette case et ses voisines (si ce sont toutes les
    // cases voisines) ou sur cette case et la zone représentée »*. The two
    // templates above state the first branch, the star of 1; these two state
    // the second, for **any other shape**. They said « jusqu'à portée N », then
    // « les cases en croix à 2 cases ou moins »: both are rejected, the first
    // by D3, the second by D8.
    //
    // ⚠️ **No card reaches them today** — measured: the repository's three
    // zones are **stars of 1**. They are kept and held by a test, not deleted:
    // the path is alive, `text.ts` builds the key at run time, so the first
    // card to carry another shape will use them without anyone having to think
    // about it.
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
    // ⚠️ **Who gets the reach, and what it costs** (4.9): a positive bonus goes
    // to shooters and casters only, and the ground takes its occupant's
    // neighbouring squares away. This sentence said « à qui s’y tient » until
    // 2026-12-12, which was wrong on both counts — review pass 7, major 39.
    'ground.rangeBonus':
      'qui donne {rangeBonus, plural, one {une case de portée} other {# cases de portée}} à qui tire ou lance des sorts, et empêche son occupant de frapper les cases voisines',
    // A ground that HAMPERS hampers everybody, and it takes no neighbour away.
    'ground.rangeMalus':
      'qui retire {rangeBonus, plural, one {une case de portée} other {# cases de portée}} à qui s’y tient',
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
    // ⚠️ **« un bois », in the singular**: every sentence speaks of **one**
    // square, and it is the word of the design documents — *« Détruisez un bois
    // à portée 4 »*, *« une case portant un bois »*. The only « des bois » they
    // write is the Futaie's, which lays some on **several** squares.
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
      // ⚠️ **Dictated by the user**, after **four** rejected formulations — the
      // decision, his words in full and his reason are in
      // [STORY-4.5](../../../../artifacts/stories/STORY-4.5-le-texte-des-cartes.md),
      // décisions D5 et D7.
      //
      // ⚠️ **REWRITTEN on 2026-12-08.** The previous version promised
      // *« arbres qui marchent »* and the card printed **no** `speed`: they
      // reached no square *(major 43 of the review)*. It is the **card** that
      // changed, not the sentence — the trees walk one square and take
      // **three** blows *(5 under D7, brought down to 3 by **D11** the same day
      // — « Un arbre doit être solide donc 3 armure minimum »)* — and the user
      // took the opportunity to give the verb: **animer**, and the word
      // **bois**. His reason, his words: *« Lever une futaie en arbres n'a pas
      // de sens, une futaie est composée d'arbres »*.
      //
      // They **name** the creature the woods become, which is what he expressly
      // asked for; its figures, for their part, are already on the card's
      // label, and repeating them was minor 14 of the review.
      //
      //
      // ⚠️ **The plural, and the zone STATED** — ruling of 2026-12-08,
      // STORY-4.5 décision **D8**. *« vos bois »* in the plural: several trees
      // rise. And **every zone spell states its zone on the card**, his words:
      // *« LEs sorts de zone doivent préciser qu'ils sont des sorts de zone sur
      // la carte, c'est pourtant clair »*. *« vos bois »* says **what** the
      // effect bears on, never **where** — *« ca cible rien »*.
      //
      // ⚠️ **And the ending depends on the shape**: *« sur cette case et ses
      // voisines »* when the zone is the star of 1 — *« si ce sont toutes les
      // cases voisines »*, his words —, *« sur cette case et la zone
      // représentée »* otherwise.
      //
      // ⚠️ **This card went through BOTH branches in one day.** It carried a
      // cross of 1 for a few hours, to hold its price *(D7)*, and said at the
      // time *« la zone représentée »* — *« ses voisines »* would have been
      // false there, a cross touches only four out of eight. The user came back
      // to the star: *« retire la forme de la croix finalement, il faut que ce
      // soit une zone complète autour »* — **D11** —, so the first branch
      // applies again.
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
      // ⚠️ **The card was REMADE at story 4.7**, and its sentence with it.
      // Version 1 said *« une créature identique à celle-ci pousse sur sa case
      // au début de votre tour suivant »* — four mistakes in one sentence,
      // because the card used its own printed body as a model. The user, on
      // 2026-12-09: *« Bref tout est faux et extremement mal concu. »*
      //
      // ⚠️ **« à mana vert » and not « vertes »** — the user's words, on
      // 2026-12-09. A creature is not green: it is **its price** that is in
      // green mana, and that is what the engine reads. Saying « verte » would
      // make the player look for a color on the creature, where there is none.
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
      // The card summons itself, and its body has NO characteristic at all: it
      // had to say what appears. The user: *« il manque un morceau »*
      // (2026-11-13).
      instead: { summon: 'Un spore pousse sur {where} : il bloque le passage et ne bougera jamais.' },
      // The word of its own sentence, picked up by the damage line — 4.6, H.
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
      // ⚠️ **« Brûlez », not « Détruisez »** — settled by the user on
      // 2026-12-08, STORY-4.5 décision **D9**. His words: *« Détruisez ce
      // bois. => Brulez ce bois. »* The generic template of `raze` holds for
      // **every** card that destroys a terrain, so it can say no more than
      // *« Détruisez »*; a wildfire, for its part, burns. The circumflex is
      // mine: he did not type it, and French calls for it.
      //
      // ⚠️ **And it is `spellSays`, not `instead` — MEASURED.** His dictation
      // carries **two** sentences: *« Choisissez une case qui porte un bois, à
      // 4 cases ou moins de votre héros. Brulez ce bois. »* But `instead`
      // replaces the `raze` template, **which carries the choice inside its
      // sentence** — `'Détruisez le terrain {vowel}{where}.'` —, so an
      // `instead` of *« Brûlez ce bois. »* returned the whole card as a single
      // line and **the player no longer knew where to click**: tried, and read.
      // Only `spellSays` writes the two lines.
      //
      // *« ce bois »* refers back to the choice's line, which has just named it
      // — like *« cette unité »* elsewhere.
      //
      // ⚠️ **And « qui porte » has become the generic template's word too**
      // *(minor 52 of pass 5)*. The template said *« qui contient »*, so the
      // Bélier said *« une case qui contient une forteresse »* while the
      // Incendie, dictated by the user, said *« qui porte »*: **one concept,
      // two words**. The glossary settles it — *« le sol **porte** du
      // terrain »*, `language.md` — and English already said *« carrying »* in
      // both.
      spellSays: [
        'Choisissez une case qui porte un bois, à 4 cases ou moins de votre héros.',
        'Brûlez ce bois.',
      ],
    },
  },
};
