/**
 * **English — the base language of the game.**
 *
 * *Settled 2026-11-03: « les cartes doivent toutes être écrites en anglais de
 * base et ensuite avec des traductions proposées en français. Le jeu sera
 * international. »*
 *
 * Nothing here is executed. Every sentence a player reads lives in a file like
 * this one, and the reader only fills the holes.
 *
 * ⚠️ **The templates decide the word order, and that is the whole point.**
 * English puts the adjective before the noun and picks its article — « an
 * enemy minion » — where French puts it after and agrees with the gender —
 * « un minion ennemi ». Same holes, two sentences.
 *
 * ⚠️ **A « turn » is one camp's turn**, the way a player counts: yours, then
 * the one facing you. The engine calls it a hand-over; a full turn is two.
 */
import { type Dictionary, NEUTER } from '../dictionary';

export const ENGLISH: Dictionary = {
  code: 'en',
  locale: 'en-GB',
  capitalizes: true,
  vowels: '',

  // ⚠️ **English has none.** `empty` reads *« that is empty »* here — a
  // clause, like all the others —, so they all take « and » between them.
  // French says *« libre »*, an adjective, and attaches it to the noun: that
  // is why this list belongs to the language and not to the composer.
  attaches: [],

  does: {
    summon: 'Summon {name} on {where}.',
    ground: '{where} becomes {ground}.',
    raze: 'Destroy the terrain on {where}.',
    raise: '{where} rises as {name}.',
    lay: '{where} gets {item}{hidden}.',
    armor: 'Give {count, plural, one {an armour token} other {# armour tokens}} to {to}.',
    kill: 'Destroy {what}.',
    teleport: 'Teleport your hero to {to}.',
    push: 'Push {who} back one square.',
    swapPlaces: '{same, select, yes {Swap the places of {a}.} other {Swap the places of {a} and {b}.}}',
    giveActivation: 'Give {count, plural, one {one activation} other {# activations}} to {to}.',
    face: 'Turn {who} to face any direction.',
    hold: '{on} {change}.',
    discard: 'Throw away the card you just drew and draw another.',
    watch: '{hangs}{when}{within}:',
  },

  musts: {
    empty: 'empty',
    uncontrolled: 'not held by the other camp',
    homeZone: 'in your own camp',
    awayFromEnemies: 'further from every enemy',
    hidesNothing: 'with no trap on it yet',
    hasGround: 'carrying terrain',
    protectsNobody: 'sheltering nobody',
  },

  changes: {
    range:
      '{sign, select, minus {loses {amount, plural, one {one square of reach} other {# squares of reach}}} other {gains {amount, plural, one {one square of reach} other {# squares of reach}}}} {duration}',
    controlsNothing: 'holds no square {duration}',
    cannotAct: 'can neither walk nor strike {duration}',
    cannotWalk: 'cannot walk {duration}',
    dies: 'dies at the end {endOf}',
    unground: 'gets its original terrain back at the end {endOf}',
    freed: 'is no longer held by the other camp {duration}',
  },

  whens: {
    killed: 'whenever {what} dies',
    entered: 'whenever {what} arrives on a square',
    summoned: 'whenever {what} is summoned',
    turnBegan: 'at the start of your turn',
  },

  shapes: {
    ray: 'ray',
    forwardDiagonals: 'forward diagonals',
    cone: 'cone',
    cross: 'cross',
    star: 'star',
    nothing: 'none',
  },

  moves: {
    walk: 'square by square',
    line: 'in a straight line, leaping over whatever stands in the way',
  },

  items: {
    killer: 'a trap that kills the first enemy minion to step on it',
  },

  says: {
    'type.unit': 'Creature',
    'type.spell': 'Spell',

    cost: '{count, plural, one {# {color} crystal} other {# {color} crystals}}',

    'stat.reach': 'Reach {shape} {range}',
    'stat.speed': 'Speed {speed}',
    'stat.armor': 'Armour {armor}',

    'keyword.obstacle': 'Obstacle',

    'reach.ray': 'Has a reach of {range, plural, one {# square} other {# squares}} in one direction.',
    'reach.forwardDiagonals':
      'Has a reach of {range, plural, one {# square} other {# squares}} on both its forward diagonals.',
    'reach.cone': 'Has a reach of {range, plural, one {# square} other {# squares}} in a cone in front of it.',
    'reach.cross': 'Has a reach of {range, plural, one {# square} other {# squares}} in all four directions.',
    'reach.star': 'Has a reach of {range, plural, one {# square} other {# squares}} in all eight directions.',
    'reach.nothing': 'Has no reach: it holds no square and strikes nothing.',

    'unit.controlsNothingAfterMoving': 'Holds no square on a turn it walked.',
    'unit.followsHero': 'Walks along with your hero, for free.',
    'unit.letsHeroThrough': 'Steps aside for your hero when he is in check.',
    'unit.moves': 'Moves {moves}.',
    'unit.gives.speed':
      'Your neighbouring units gain {speed, plural, one {one square of movement} other {# squares of movement}}.',
    'unit.gives.crystalsIfHeroStayed':
      'Gain {crystals, plural, one {one crystal} other {# crystals}} on every turn your hero did not move.',
    'unit.power': 'Once a turn, for free:',

    target: '{whose, select, friend {a friendly} enemy {an enemy} other {a}} {noun}{must}{where}{sight}{ground}',
    'target.range': ' within {range} of {from}',
    'target.range.of': ' within {range} of {from}',
    'target.at.hero': ' on your hero’s square',
    'target.at.self': ' on its own square',
    'target.at.event': ' where it just happened',
    'target.at.target': ' where {from} stands',
    'target.same': '{from}{must}',
    'target.two': 'two{whose, select, friend { friendly} enemy { enemy} other {}} {noun}',
    'target.from.hero': 'your hero',
    'target.from.self': 'this piece',
    'target.from.event': 'where it just happened',
    'target.sight': ', in line of sight',
    'target.must': ' that is {must}',
    'target.ground': 'carrying {name}',
    'target.named': ', of the terrain called {name}',

    'zone.each': 'each{whose, select, friend { friendly} enemy { enemy} other {}} {noun}{must}',
    'zone.centre.square': '{around}',
    'zone.centre.unit': 'the square {around} stands on',
    'zone.neighbours.square': '{what} among {middle} and its neighbours',
    'zone.neighbours.unit': '{what} on {middle} and on its neighbours',
    'zone.shape.square': '{what} among {middle} and the squares in a {shape} within {range}',
    'zone.shape.unit': '{what} on {middle} and in a {shape} within {range}',

    'trigger.piece': 'a piece',
    'trigger.within': ' within {within}',
    'watch.while': 'While {target} is alive, and ',
    'watch.there': 'On {target}, {duration}, ',
    'watch.turns': '{duration}, ',
    endOf:
      '{turns, plural, =1 {of your turn} =2 {of the opposing turn} =3 {of your second turn} =4 {of the second opposing turn} other {of the {turns}th turn to come}}',
    duration: 'until the end {endOf}',

    hidden: ', hidden from the other camp',
    ground: '{named}{traits}',
    'ground.traits': ' {traits}',
    'ground.blocksNobody': 'anybody may cross',
    'ground.blocksEverybody': 'nobody may cross',
    'ground.blocksEnemies': 'the enemy may not cross',
    'ground.blocksSight': 'that stops shots',
    'ground.moveCost': 'that costs {moveCost} to leave',
    'ground.rangeBonus':
      'that gives {rangeBonus, plural, one {one square of reach} other {# squares of reach}} to whoever stands on it',
    'ground.named': '{name}',
    'ground.anonymous': 'terrain',

    choose: 'Choose {target}.',
  },

  nouns: {
    square: { says: 'square', again: 'that square', bare: 'square', many: 'squares', gender: NEUTER },
    unit: { says: 'unit', again: 'that unit', bare: 'unit', many: 'units', gender: NEUTER },
    hero: { says: 'hero', again: 'that hero', bare: 'hero', many: 'heroes', gender: NEUTER },
    minion: { says: 'minion', again: 'that minion', bare: 'minion', many: 'minions', gender: NEUTER },
  },

  colors: {
    generic: 'grey',
    white: 'white',
    blue: 'blue',
    black: 'black',
    green: 'green',
    red: 'red',
  },

  grounds: {
    wood: 'a wood',
    fortress: 'a fortress',
    marsh: 'a marsh',
  },

  cards: {
    anointing: { says: 'Anointing', gender: NEUTER },
    archer: { says: 'Archer', gender: NEUTER },
    arquebusier: { says: 'Arquebusier', gender: NEUTER },
    awaken: { says: 'Awaken', gender: NEUTER, instead: { raise: '{where} awakens.' } },
    banneret: { says: 'Banneret', gender: NEUTER },
    bark: { says: 'Bark', gender: NEUTER },
    bastion: { says: 'Bastion', gender: NEUTER },
    blink: { says: 'Blink', gender: NEUTER },
    bolt: { says: 'Bolt', gender: NEUTER },
    chamberlain: { says: 'Chamberlain', gender: NEUTER },
    confessor: { says: 'Confessor', gender: NEUTER },
    cycle: { says: 'Cycle', gender: NEUTER },
    dispel: { says: 'Dispel', gender: NEUTER },
    escort: { says: 'Escort', gender: NEUTER },
    'force-wall': { says: 'Force Wall', gender: NEUTER, instead: { unground: 'loses its force wall at the end {endOf}' } },
    'frost-chains': { says: 'Frost Chains', gender: NEUTER },
    grove: { says: 'Grove', gender: NEUTER },
    halberdier: { says: 'Halberdier', gender: NEUTER },
    hardwood: { says: 'Hardwood', gender: NEUTER },
    herald: { says: 'Herald', gender: NEUTER },
    'hunters-eye': { says: 'Hunter’s Eye', gender: NEUTER },
    jester: { says: 'Jester', gender: NEUTER },
    necrosis: { says: 'Necrosis', gender: NEUTER },
    'old-stump': { says: 'Old Stump', gender: NEUTER },
    pavise: { says: 'Pavise', gender: NEUTER },
    pikeman: { says: 'Pikeman', gender: NEUTER },
    'precision-shot': { says: 'Precision Shot', gender: NEUTER },
    'push-back': { says: 'Push Back', gender: NEUTER },
    ram: { says: 'Ram', gender: NEUTER },
    retreat: { says: 'Retreat', gender: NEUTER },
    rider: { says: 'Rider', gender: NEUTER },
    scout: { says: 'Scout', gender: NEUTER },
    'second-wind': { says: 'Second Wind', gender: NEUTER },
    slinger: { says: 'Slinger', gender: NEUTER },
    snare: { says: 'Snare', gender: NEUTER },
    swap: { says: 'Swap', gender: NEUTER },
    watchtower: { says: 'Watchtower', gender: NEUTER },
    wildfire: { says: 'Wildfire', gender: NEUTER },
  },
};
