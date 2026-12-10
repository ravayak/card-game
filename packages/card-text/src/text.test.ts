import { type Card } from '@card/engine';
import { describe, expect, it } from 'vitest';

import { ENGLISH, FRENCH } from './languages';
import { cardText } from './text';

/**
 * **Tout se juge par la valeur.** Pas une assertion ne compte des lignes ni ne
 * mesure une longueur : chacune nomme la phrase attendue, pour qu'un effet
 * rendu sur la mauvaise cible fasse rougir quelque chose.
 *
 * ⚠️ **Et les deux langues sont éprouvées sur les mêmes cartes**, parce que
 * c'est là que la conception se prouve : l'anglais pose l'adjectif avant le
 * nom, le français après et l'accorde. Un lecteur qui concatènerait rendrait
 * l'un des deux faux.
 */
const fr = (card: Card) => cardText(card, FRENCH);
const en = (card: Card) => cardText(card, ENGLISH);
const saidFr = (card: Card) => fr(card).text.map((line) => line.says);
const saidEn = (card: Card) => en(card).text.map((line) => line.says);
const firstFr = (card: Card) => saidFr(card)[0] as string;
const firstEn = (card: Card) => saidEn(card)[0] as string;

describe('what a card is', () => {
  it('is a creature as soon as it prints one, spell or no spell', () => {
    // « unité et sort » ne voulait rien dire pour un joueur. Un serviteur avec
    // un cri de guerre reste un serviteur.
    expect(fr({ id: 'cycle', cost: {}, unit: {}, spell: { choices: [], effects: [] } }).type).toBe('Créature');
    expect(fr({ id: 'archer', cost: {}, unit: {} }).type).toBe('Créature');
    expect(fr({ id: 'bolt', cost: {}, spell: { choices: [], effects: [] } }).type).toBe('Sort');
    expect(en({ id: 'bolt', cost: {}, spell: { choices: [], effects: [] } }).type).toBe('Spell');
  });

  it('writes its price with the colour where the language puts it', () => {
    const card: Card = { id: 'archer', cost: { generic: 1, white: 3 } };

    expect(fr(card).cost.map((price) => price.says)).toEqual(['1 cristal gris', '3 cristaux blancs']);
    expect(en(card).cost.map((price) => price.says)).toEqual(['1 grey crystal', '3 white crystals']);
  });

  it('falls back on English words rather than breaking', () => {
    expect(fr({ id: 'wolf', cost: { purple: 2 } }).name).toBe('wolf');
    expect(fr({ id: 'wolf', cost: { purple: 2 } }).cost[0]?.says).toBe('2 cristaux purple');
  });
});

describe('a creature’s labels', () => {
  const card = (unit: NonNullable<Card['unit']>): Card => ({ id: 'archer', cost: {}, unit });

  it('are labels, not sentences — the « 3/4 » of this game', () => {
    const unit = { coverage: { shape: 'cross', range: 2 }, speed: 3, armor: 1 } as const;

    // ⚠️ **La portée est une étiquette, et elle n'a plus de phrase** — tranché
    // le 2026-12-07, après trois formulations refusées. La carte dit sa portée
    // comme son déplacement et son armure.
    // ⚠️ **Les dégâts et l'armure s'écrivent toujours** *(4.7)*, dans cet
    // ordre : ce qu'elle donne, puis ce qu'elle encaisse. Cette carte ne dit
    // aucun dégât, donc l'étiquette dit **le défaut du moteur**, un.
    expect(fr(card(unit)).stats).toEqual(['Portée croix 2', 'Déplacement 3', 'Dégâts 1', 'Armure 1']);
    expect(en(card(unit)).stats).toEqual(['Reach cross 2', 'Speed 3', 'Damage 1', 'Armour 1']);
    // le cas témoin : plus une seule phrase de portée, dans aucune langue
    expect(fr(card(unit)).text).toEqual([]);
  });

  it('say « Obstacle » for a body that prints nothing at all', () => {
    // « un corps : il n'atteint aucune case et ne se déplace pas » ne voulait
    // rien dire. Un mot-clé s'explique une fois, pas sur chaque carte.
    expect(fr(card({})).keywords).toEqual(['Obstacle']);
    expect(en(card({})).keywords).toEqual(['Obstacle']);
    // ⚠️ **Mais elle dit quand même ses deux chiffres** *(4.7)* : un corps qui
    // n'imprime rien retire un jeton et n'en porte aucun, et un joueur ne peut
    // le deviner d'aucune autre façon.
    expect(fr(card({})).stats).toEqual(['Dégâts 1', 'Armure 0']);
    expect(en(card({})).stats).toEqual(['Damage 1', 'Armour 0']);
  });

  it('keep the three traits that are not labels as sentences', () => {
    expect(saidFr(card({ controlsNothingAfterMoving: true, followsHero: true, letsHeroThrough: true }))).toEqual([
      'Ne tient aucune case le tour où elle s’est déplacée.',
      'Avance gratuitement avec votre héros.',
      'S’écarte pour votre héros quand il est en échec.',
    ]);
  });

  it('say how the piece moves when that is not walking', () => {
    expect(saidFr(card({ moves: 'line' }))).toEqual([
      'Se déplace en ligne droite, en sautant ce qui est en chemin.',
    ]);
  });

  it('say what the piece gives while it stands there', () => {
    expect(saidFr(card({ gives: { speed: 1, crystalsIfHeroStayed: 2 } }))).toEqual([
      'Vos unités voisines gagnent une case de déplacement.',
      'Rapporte 2 cristaux à chaque tour où votre héros n’a pas bougé.',
    ]);
  });

  it('indent what a power does under the line that announces it', () => {
    const said = fr(
      card({
        power: {
          choices: [{ what: 'unit', whose: 'friend', from: 'self', range: 1 }],
          effects: [{ does: 'giveActivation', to: 0, count: 1 }],
        },
      }),
    ).text;

    expect(said.map((line) => [line.depth, line.says])).toEqual([
      [0, 'Une fois par tour, gratuitement :'],
      [1, 'Donnez une activation à une unité amie, à 1 case ou moins de cette pièce.'],
    ]);
  });

  it('indent what a piece printed to react does', () => {
    const said = fr(
      card({ triggers: [{ when: 'summoned', within: 2, does: { choices: [], effects: [{ does: 'discard' }] } }] }),
    ).text;

    expect(said.map((line) => [line.depth, line.says])).toEqual([
      [0, 'Chaque fois qu’une pièce est invoquée à 2 cases ou moins :'],
      [1, 'Jetez la carte que vous venez de piocher et piochez-en une autre.'],
    ]);
    // ⚠️ **Et la même distance en anglais**, qui n'était tenue par rien
    // *(mineur 45 du 2026-12-07)*.
    expect(
      en(card({ triggers: [{ when: 'summoned', within: 2, does: { choices: [], effects: [{ does: 'discard' }] } }] }))
        .text.map((line) => [line.depth, line.says]),
    ).toEqual([
      [0, 'Whenever a piece is summoned within 2 squares:'],
      [1, 'Throw away the card you just drew and draw another.'],
    ]);
  });
});

describe('the target, inside the sentence that touches it', () => {
  const spell = (choice: Record<string, unknown>, effect: Record<string, unknown>): Card => ({
    id: 'probe',
    cost: {},
    spell: { choices: [choice] as never, effects: [effect] as never },
  });
  const kill = (choice: Record<string, unknown>) => spell(choice, { does: 'kill', what: 0 });

  it('is never announced and then pointed at by a number', () => {
    // « 1. Choisissez un minion ennemi · → tue la cible 1 » : deux phrases pour
    // une idée, et un numéro de JSON au milieu.
    expect(firstFr(kill({ what: 'unit', role: 'minion', whose: 'enemy', range: 4 }))).toBe(
      'Tuez un minion ennemi, à 4 cases ou moins de votre héros.',
    );
    expect(firstEn(kill({ what: 'unit', role: 'minion', whose: 'enemy', range: 4 }))).toBe(
      'Destroy an enemy minion, within 4 squares of your hero.',
    );
  });

  it('agrees in French and takes its article in English', () => {
    expect(firstFr(kill({ what: 'unit', whose: 'friend' }))).toBe('Tuez une unité amie.');
    expect(firstEn(kill({ what: 'unit', whose: 'friend' }))).toBe('Destroy a friendly unit.');
    expect(firstFr(kill({ what: 'unit', role: 'hero', whose: 'enemy' }))).toBe('Tuez un héros ennemi.');
    expect(firstEn(kill({ what: 'unit', role: 'minion', whose: 'enemy' }))).toBe('Destroy an enemy minion.');
  });

  it('is named once, then referred back to', () => {
    const said = saidFr({
      id: 'frost-chains',
      cost: {},
      spell: {
        choices: [{ what: 'unit', whose: 'enemy' }],
        effects: [
          { does: 'hold', change: { does: 'cannotAct' }, on: 0, turns: 2 },
          { does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns: 2 },
        ],
      },
    });

    expect(said).toEqual([
      'Une unité ennemie ne peut plus ni marcher ni frapper jusqu’à la fin du tour adverse.',
      'Cette unité ne tient plus aucune case jusqu’à la fin du tour adverse.',
    ]);
  });

  it('never says « à 0 case ou moins »: zero is the square itself', () => {
    expect(firstFr(kill({ what: 'unit', range: 0, from: 'event' }))).toBe('Tuez une unité là où ça vient de se passer.');
    expect(firstFr(kill({ what: 'square', range: 0, from: 'self' }))).toBe('Tuez une case sur sa propre case.');
    expect(firstFr(kill({ what: 'square', range: 0, from: 'hero' }))).toBe('Tuez une case sur la case de votre héros.');
  });

  it('says a square at range zero of a unit is the square that unit stands on', () => {
    // ⚠️ **Deux phrases depuis le 2026-12-07** : l'unité est annoncée d'abord,
    // parce qu'un autre choix compte sa distance depuis elle, et la case qu'elle
    // occupe est dite ensuite. `firstFr` ne rend que la première ligne, d'où
    // `saidFr` ici.
    expect(saidFr({
      id: 'probe',
      cost: {},
      spell: {
        choices: [
          { what: 'unit', whose: 'friend' },
          { what: 'square', from: 0, range: 0 },
        ],
        effects: [{ does: 'summon', where: 1 }],
      },
    })).toEqual(['Choisissez une unité amie.', 'Invoquez probe sur une case qu’occupait cette unité.']);
  });

  it('says a square at range zero of ANOTHER square is that same square', () => {
    // La forme exacte de *Cycle* : le filtre nomme la case, et la seconde
    // n'est pas une autre case — c'est la même.
    const said = saidFr({
      id: 'probe',
      cost: {},
      spell: {
        choices: [],
        effects: [
          {
            does: 'watch',
            turns: 1,
            trigger: {
              when: 'killed',
              does: {
                choices: [
                  { what: 'square', from: 'event', range: 0 },
                  { what: 'square', from: 0, range: 0, must: ['empty'] },
                ],
                effects: [{ does: 'summon', where: 1 }],
              },
            },
          },
        ],
      },
    });

    expect(said[1]).toBe('Invoquez probe sur cette case libre.');
  });

  it('puts the conditions where its own language wants them', () => {
    const choice = { what: 'square', must: ['empty'], range: 1, from: 'self' };

    expect(firstFr(kill(choice))).toBe('Tuez une case libre, à 1 case ou moins de cette pièce.');
    expect(firstEn(kill(choice))).toBe('Destroy a square that is empty, within 1 square of this piece.');
  });

  it('joins several conditions the way the language joins a list', () => {
    // ⚠️ **Et un choix à plus d'une condition se dit dans sa propre phrase**
    // *(2026-12-07)* : c'est ce qui a sorti les 27 mots du Piège de sa phrase
    // unique. La liste, elle, se joint toujours comme la langue le veut.
    expect(saidFr(kill({ what: 'square', must: ['empty', 'homeZone', 'hidesNothing'] }))).toEqual([
      'Choisissez une case libre dans votre camp et où aucun piège n’est déjà posé.',
      'Tuez cette case.',
    ]);
  });

  it('says the terrain’s name WITH the condition, never twice', () => {
    expect(firstFr(kill({ what: 'square', must: ['hasGround'], name: 'wood' }))).toBe('Tuez une case qui porte un bois.');
    expect(firstFr(kill({ what: 'square', must: ['hasGround'], name: 'swamp' }))).toBe('Tuez une case qui porte swamp.');
  });

  it('says a terrain name on its own when the card asks for no ground', () => {
    expect(firstFr(kill({ what: 'square', name: 'fortress' }))).toBe(
      'Tuez une case, du terrain appelé une forteresse.',
    );
  });

  it('asks for a clear line only when the card does', () => {
    expect(firstFr(kill({ what: 'unit', range: 2, sight: true }))).toBe(
      'Tuez une unité, à 2 cases ou moins de votre héros, en ligne de vue.',
    );
  });

  it('elides where the language says it elides, and only there', () => {
    const raze: Card = {
      id: 'probe',
      cost: {},
      spell: { choices: [{ what: 'square', must: ['hasGround'], name: 'wood' }], effects: [{ does: 'raze', where: 0 }] },
    };

    expect(firstFr(raze)).toBe('Détruisez le terrain d’une case qui porte un bois.');
    expect(firstEn(raze)).toBe('Destroy the terrain on a square that is carrying a wood.');
  });

  it('does not elide before a zone, which starts with a consonant', () => {
    const raze: Card = {
      id: 'probe',
      cost: {},
      spell: {
        choices: [{ what: 'square' }],
        effects: [{ does: 'raze', where: 0, zone: { what: 'square', shape: 'star', range: 1 } }],
      },
    };

    expect(saidFr(raze)[1]).toBe('Détruisez le terrain de chaque case parmi cette case et ses voisines.');
  });

  it('says two identical choices as a pair, not twice the same words', () => {
    const swap: Card = {
      id: 'swap',
      cost: {},
      spell: {
        choices: [
          { what: 'unit', whose: 'friend' },
          { what: 'unit', whose: 'friend' },
        ],
        effects: [{ does: 'swapPlaces', a: 0, b: 1 }],
      },
    };

    expect(saidFr(swap)).toEqual(['Échangez les places de deux unités amies.']);
    expect(saidEn(swap)).toEqual(['Swap the places of two friendly units.']);
  });

  it('keeps two different choices apart', () => {
    const said = firstFr({
      id: 'swap',
      cost: {},
      spell: {
        choices: [
          { what: 'unit', whose: 'friend' },
          { what: 'unit', role: 'minion', whose: 'enemy' },
        ],
        effects: [{ does: 'swapPlaces', a: 0, b: 1 }],
      },
    });

    expect(said).toBe('Échangez les places d’une unité amie et d’un minion ennemi.');
  });
});

describe('what an effect touches around its target', () => {
  const bark = (zone: Record<string, unknown>): Card => ({
    id: 'bark',
    cost: {},
    spell: { choices: [{ what: 'square', range: 4 }], effects: [{ does: 'armor', to: 0, count: 1, zone } as never] },
  });

  it('touches the ZONE, and the target is only its centre', () => {
    // « la cible, ainsi que les unités voisines » disait que la cible était
    // touchée aussi. Elle ne l'est pas : elle n'est que le centre.
    // ⚠️ **La forme RÉELLE de la carte** — `whose: 'friend'`. Sans lui, le test
    // portait le nom de l'Écorce sans éprouver l'Écorce, et c'est ce qui a
    // rendu le défaut invisible *(relecture du 2026-11-03, constat 10)*.
    const real = { what: 'unit', whose: 'friend', shape: 'star', range: 1 };

    expect(saidFr(bark(real))[1]).toBe(
      'Donnez un jeton d’armure à chaque unité amie sur cette case et sur ses voisines.',
    );
    expect(saidEn(bark(real))[1]).toBe(
      'Give an armour token to each friendly unit on that square and on its neighbours.',
    );
  });

  it('keeps the zone’s OWN conditions — they are not the choice’s', () => {
    // ⚠️ Une fiche attrape une dérive, jamais une erreur du jour : le bloquant
    // de la première relecture était invisible **alors que la fiche existait**
    // *(2e passe, 2026-11-03)*. Ces conditions sont donc tenues ici, par la
    // valeur.
    expect(saidFr(bark({ what: 'square', must: ['empty'], shape: 'star', range: 1 }))[1]).toContain('chaque case libre');
    expect(saidFr(bark({ what: 'unit', role: 'minion', whose: 'enemy', shape: 'star', range: 1 }))[1]).toContain(
      'chaque minion ennemi',
    );
  });

  it('keeps the terrain a zone names, and says it with its condition', () => {
    expect(
      saidFr(bark({ what: 'square', must: ['empty', 'hasGround'], name: 'wood', shape: 'star', range: 1 }))[1],
    ).toContain('chaque case libre qui porte un bois');
  });

  it('names the centre first, then refers back to it — two sentences, as the documents do', () => {
    const said = saidFr(bark({ what: 'unit', whose: 'friend', shape: 'star', range: 1 }));

    expect(said).toEqual([
      'Choisissez une case, à 4 cases ou moins de votre héros.',
      'Donnez un jeton d’armure à chaque unité amie sur cette case et sur ses voisines.',
    ]);
  });

  it('elides before the centre, or not, depending on what the centre is', () => {
    const grove = (choice: Record<string, unknown>) =>
      saidFr({
        id: 'grove',
        cost: {},
        spell: {
          choices: [choice] as never,
          effects: [{ does: 'raze', where: 0, zone: { what: 'square', shape: 'star', range: 1 } } as never],
        },
      });

    // « sur la case de ce minion », jamais « d’ce minion ».
    expect(grove({ what: 'unit', role: 'minion', whose: 'friend' })[1]).toBe(
      'Détruisez le terrain de chaque case parmi la case de ce minion et ses voisines.',
    );
  });

  it('says a zone that is not the neighbours by pointing at what the screen draws', () => {
    // ⚠️ **Les cinq assertions de ce test datent du mineur 45** *(2026-12-07)* :
    // les six modèles de distance avaient été récrits ensemble et **deux
    // seulement** étaient tenus par un test. Elles ont changé de valeur le
    // 2026-12-08, pas de raison d'être.
    //
    // ⚠️ **La seconde branche du patron de l'utilisateur** *(D8)* : *« sur
    // cette case et ses voisines (si ce sont toutes les cases voisines) ou sur
    // cette case et la zone représentée »*. Une croix n'est pas toutes les
    // voisines, donc la phrase renvoie à ce que l'écran dessine — elle disait
    // *« les cases en croix à 2 cases ou moins »* jusqu'à cette décision.
    //
    // ⚠️ **Aucune carte du dépôt ne passe par ici** — mesuré le 2026-12-08 :
    // les trois zones sont des étoiles de 1. Le chemin est vivant pour autant,
    // `text.ts` construit la clé à l'exécution, donc ce test est **tout ce qui
    // tient ces deux modèles**.
    expect(saidFr(bark({ what: 'square', shape: 'cross', range: 2 }))[1]).toBe(
      'Donnez un jeton d’armure à chaque case parmi cette case et la zone représentée.',
    );
    expect(saidEn(bark({ what: 'square', shape: 'cross', range: 2 }))[1]).toBe(
      'Give an armour token to each square among that square and the zone shown.',
    );
    // Ce que la zone TOUCHE est une unité : l'autre modèle, *« sur »* et non
    // *« parmi »*.
    expect(saidFr(bark({ what: 'unit', whose: 'friend', shape: 'cross', range: 2 }))[1]).toBe(
      'Donnez un jeton d’armure à chaque unité amie sur cette case et la zone représentée.',
    );
    expect(saidEn(bark({ what: 'unit', whose: 'friend', shape: 'cross', range: 2 }))[1]).toBe(
      'Give an armour token to each friendly unit on that square and in the zone shown.',
    );
    // ⚠️ **Et la première branche est juste à côté** : la même carte en
    // étoile de 1 nomme les voisines, parce qu'elles y sont toutes.
    expect(saidFr(bark({ what: 'unit', whose: 'friend', shape: 'star', range: 1 }))[1]).toBe(
      'Donnez un jeton d’armure à chaque unité amie sur cette case et sur ses voisines.',
    );
  });
});

describe('the terrain a card lays', () => {
  const lay = (ground: Record<string, unknown>) =>
    firstFr({
      id: 'force-wall',
      cost: {},
      spell: { choices: [{ what: 'square' }], effects: [{ does: 'ground', where: 0, ground } as never] },
    });

  it('reads as a sentence about the square, the way the design documents write it', () => {
    expect(lay({ blocksMovement: 'everybody', blocksSight: true })).toBe(
      'Une case devient un terrain que personne ne traverse et qui arrête les tirs.',
    );
  });

  it('joins the traits with the language’s own list', () => {
    expect(lay({ name: 'marsh', blocksMovement: 'nobody', moveCost: 2, rangeBonus: 1 })).toBe(
      'Une case devient un marais que tout le monde traverse, qui coûte 2 à quitter et qui donne une case de portée à qui s’y tient.',
    );
  });

  it('says the third way a card may bar a square', () => {
    expect(lay({ blocksMovement: 'enemies' })).toBe('Une case devient un terrain que l’ennemi ne traverse pas.');
  });

  it('says a bare terrain when the card prints no trait at all', () => {
    expect(lay({})).toBe('Une case devient un terrain.');
  });
});

describe('a reaction', () => {
  const watching = (more: Record<string, unknown>): Card => ({
    id: 'old-stump',
    cost: {},
    spell: {
      choices: [{ what: 'unit', whose: 'friend' }],
      effects: [
        {
          does: 'watch',
          trigger: { when: 'killed', does: { choices: [], effects: [{ does: 'discard' }] } },
          ...more,
        } as never,
      ],
    },
  });

  it('names the piece it hangs from, then refers back to it — never « depuis la cible 1 »', () => {
    expect(saidFr(watching({ on: 0 }))).toEqual([
      'Choisissez une unité amie.',
      'Tant que cette unité est en vie, et chaque fois qu’une pièce meurt :',
      'Jetez la carte que vous venez de piocher et piochez-en une autre.',
    ]);
  });

  it('says a square holds it for a time, because a square does not die', () => {
    expect(saidFr(watching({ where: 0, turns: 3 }))[1]).toBe(
      'Sur cette unité, jusqu’à la fin de votre deuxième tour, chaque fois qu’une pièce meurt :',
    );
  });

  it('says only its own duration when it hangs from nothing', () => {
    expect(saidFr(watching({ turns: 2 }))[1]).toBe(
      'Jusqu’à la fin du tour adverse, chaque fois qu’une pièce meurt :',
    );
  });

  it('says neither when the card prints neither', () => {
    expect(saidFr(watching({}))[1]).toBe('Chaque fois qu’une pièce meurt :');
  });

  it('weaves the event filter INTO the sentence when it names a piece', () => {
    // Le premier choix d'un déclencheur n'est pas un choix du joueur : c'est
    // le filtre de l'événement.
    const said = saidFr({
      id: 'necrosis',
      cost: {},
      spell: {
        choices: [],
        effects: [
          {
            does: 'watch',
            turns: 2,
            trigger: {
              when: 'killed',
              does: {
                choices: [{ what: 'unit', role: 'minion', whose: 'enemy', from: 'event', range: 0 }],
                effects: [{ does: 'discard' }],
              },
            },
          },
        ],
      },
    });

    expect(said[0]).toBe('Jusqu’à la fin du tour adverse, chaque fois qu’un minion ennemi meurt :');
    expect(said).toHaveLength(2);
  });

  it('keeps « une pièce » when the filter only names a square', () => {
    const said = saidFr({
      id: 'old-stump',
      cost: {},
      spell: {
        choices: [],
        effects: [
          {
            does: 'watch',
            turns: 2,
            trigger: {
              when: 'killed',
              does: { choices: [{ what: 'square', from: 'event', range: 0 }], effects: [{ does: 'discard' }] },
            },
          },
        ],
      },
    });

    expect(said[0]).toBe('Jusqu’à la fin du tour adverse, chaque fois qu’une pièce meurt :');
    expect(said).toHaveLength(2);
  });

  it('reads Nécrose in English without piling two relatives', () => {
    // *« on a square that is empty that minion stands on »* empilait deux
    // relatives *(relecture, constat 5, traité à moitié la première fois)*.
    //
    // ⚠️ **Et l'anglais ne dit plus « Summon Necrosis on … »** — un verbe du
    // code et un nom de carte donnés comme instruction, là où le français
    // disait ce qui pousse *(relecture du 2026-12-07, constat 23)*. La langue
    // de base ne peut pas être plus pauvre que sa traduction.
    const said = saidEn({
      id: 'necrosis',
      cost: {},
      spell: {
        choices: [],
        effects: [
          {
            does: 'watch',
            turns: 2,
            trigger: {
              when: 'killed',
              does: {
                choices: [
                  { what: 'unit', role: 'minion', whose: 'enemy', from: 'event', range: 0 },
                  { what: 'square', from: 0, range: 0, must: ['empty'] },
                ],
                effects: [{ does: 'summon', where: 1 }],
              },
            },
          },
        ],
      },
    });

    expect(said[1]).toBe('A spore grows on a square that is empty where that minion was standing: it blocks the way and will never move.');
  });

  it('indents a reaction inside a reaction rather than flattening it', () => {
    // ⚠️ **Un id qu'aucune langue ne nomme**, et c'est voulu : le Cycle écrit
    // sa propre phrase depuis le 2026-12-07 *(`CardName.spellSays`)*, donc un
    // test qui porterait son id mesurerait cette phrase et non l'emboîtement.
    const said = fr({
      id: 'nested-reaction',
      cost: {},
      spell: {
        choices: [],
        effects: [
          {
            does: 'watch',
            turns: 4,
            trigger: {
              when: 'killed',
              does: {
                choices: [{ what: 'square', from: 'event', range: 0 }],
                effects: [
                  {
                    does: 'watch',
                    where: 0,
                    turns: 3,
                    trigger: { when: 'turnBegan', does: { choices: [], effects: [{ does: 'discard' }] } },
                  },
                ],
              },
            },
          },
        ],
      },
    }).text;

    expect(said.map((line) => line.depth)).toEqual([0, 1, 2]);
    expect(said[1]?.says).toBe('Sur cette case, jusqu’à la fin de votre deuxième tour, au début de votre tour :');
  });

  it('says the fourth moment a card may react to', () => {
    const said = saidFr({
      id: 'probe',
      cost: {},
      unit: { triggers: [{ when: 'entered', does: { choices: [], effects: [{ does: 'discard' }] } }] },
    });

    // ⚠️ **La première ligne, et plus la seconde** *(2026-12-07)* : la portée
    // n'écrit plus de phrase, donc une créature qui n'en imprime pas n'écrit
    // plus rien avant son déclencheur.
    expect(said[0]).toBe('Chaque fois qu’une pièce arrive sur une case :');
  });
});

describe('the effects that only move pieces about', () => {
  const one = (effect: Record<string, unknown>, choice: Record<string, unknown> = { what: 'unit' }) =>
    firstFr({ id: 'probe', cost: {}, spell: { choices: [choice] as never, effects: [effect] as never } });

  it('each read as one imperative sentence', () => {
    expect(one({ does: 'summon', where: 0 }, { what: 'square' })).toBe('Invoquez probe sur une case.');
    expect(one({ does: 'raise', where: 0 }, { what: 'square' })).toBe('Une case se lève en probe.');
    expect(one({ does: 'teleport', who: 'hero', to: 0 }, { what: 'square' })).toBe('Téléportez votre héros sur une case.');
    expect(one({ does: 'push', who: 0 })).toBe('Repoussez d’une case une unité.');
    // La même place en anglais : la particule et la distance devant la cible.
    expect(
      saidEn({ id: 'probe', cost: {}, spell: { choices: [{ what: 'unit' }] as never, effects: [{ does: 'push', who: 0 }] as never } })[0],
    ).toBe('Push back by one square a unit.');
    expect(one({ does: 'face', who: 0 })).toBe('Tournez une unité dans la direction de votre choix.');
    expect(one({ does: 'giveActivation', to: 0, count: 2 })).toBe('Donnez 2 activations à une unité.');
    expect(
      firstFr({ id: 'probe', cost: {}, spell: { choices: [], effects: [{ does: 'discard' }] } }),
    ).toBe('Jetez la carte que vous venez de piocher et piochez-en une autre.');
    expect(one({ does: 'lay', where: 0, item: 'killer' }, { what: 'square' })).toBe(
      'Une case reçoit un piège qui tue le premier minion ennemi qui y entre.',
    );
  });

  it('says when the other camp cannot see what was laid', () => {
    expect(one({ does: 'lay', where: 0, item: 'killer', hidden: true }, { what: 'square' })).toBe(
      'Une case reçoit un piège qui tue le premier minion ennemi qui y entre, que l’autre camp ne voit pas.',
    );
  });

  it('counts armour tokens, one and many', () => {
    expect(one({ does: 'armor', to: 0, count: 1 })).toBe('Donnez un jeton d’armure à une unité.');
    expect(one({ does: 'armor', to: 0, count: 3 })).toBe('Donnez 3 jetons d’armure à une unité.');
  });

  it('says a reach given and a reach taken away', () => {
    expect(one({ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 2 })).toBe(
      'Une unité gagne 2 cases de portée jusqu’à la fin du tour adverse.',
    );
    expect(one({ does: 'hold', change: { does: 'range', by: -1 }, on: 0, turns: 1 })).toBe(
      'Une unité perd une case de portée jusqu’à la fin de votre tour.',
    );
  });

  it('says the four other things a change may do', () => {
    const held = (change: Record<string, unknown>) => one({ does: 'hold', change, on: 0, turns: 1 });

    expect(held({ does: 'cannotWalk' })).toBe('Une unité ne peut plus marcher jusqu’à la fin de votre tour.');
    // ⚠️ Une DATE, pas une durée : ces deux-là n'arrivent qu'au bout.
    expect(held({ does: 'dies' })).toBe('Une unité meurt à la fin de votre tour.');
    expect(held({ does: 'unground' })).toBe('Une unité retrouve son terrain d’origine à la fin de votre tour.');
    // ⚠️ **`freed` se pose sur une CASE, jamais sur une unité** : il dit que
    // le camp d'en face ne la tient plus, donc que votre héros peut y entrer.
    // Sa phrase a donc une case pour sujet depuis le 2026-12-07, et la lire
    // sur une unité ne voulait rien dire — ni avant, ni après.
    expect(one({ does: 'hold', change: { does: 'freed' }, on: 0, turns: 1 }, { what: 'square' })).toBe(
      'Une case devient accessible à votre héros jusqu’à la fin de votre tour, même si l’ennemi la tient.',
    );
  });
});

describe('what a card written wrong does not do', () => {
  it('still says what a zone touches when the choice at its centre is missing', () => {
    const missing: Card = {
      id: 'probe',
      cost: {},
      spell: {
        choices: [],
        effects: [{ does: 'raze', where: 2, zone: { what: 'square', shape: 'star', range: 1 } } as never],
      },
    };

    expect(saidFr(missing)).toEqual(['Détruisez le terrain de chaque case parmi  et ses voisines.']);
  });

  it('reads a zone that names a terrain without asking for one', () => {
    const said = saidFr({
      id: 'probe',
      cost: {},
      spell: {
        choices: [{ what: 'square' }],
        effects: [
          { does: 'raze', where: 0, zone: { what: 'square', shape: 'star', range: 1, name: 'wood' } } as never,
        ],
      },
    });

    expect(said[1]).toBe('Détruisez le terrain de chaque case parmi cette case et ses voisines.');
  });

  it('says nothing for an effect that points at a choice the card does not carry', () => {
    // Le validateur refuse une telle carte. Le lecteur, lui, en reçoit une
    // comme valeur — d'où ce garde : il écrit moins, il ne tombe pas.
    expect(firstFr({ id: 'probe', cost: {}, spell: { choices: [], effects: [{ does: 'kill', what: 3 }] } })).toBe(
      'Tuez .',
    );
  });
});

describe('the corners each language turns on its own', () => {
  it('counts a range from where the event happened', () => {
    const said = firstFr({
      id: 'probe',
      cost: {},
      spell: { choices: [{ what: 'unit', from: 'event', range: 2 }], effects: [{ does: 'kill', what: 0 }] },
    });

    expect(said).toBe('Tuez une unité, à 2 cases ou moins de là où ça vient de se passer.');
  });

  it('says a pair of twins that belong to nobody', () => {
    const said = firstFr({
      id: 'swap',
      cost: {},
      spell: {
        choices: [{ what: 'unit', role: 'minion' }, { what: 'unit', role: 'minion' }],
        effects: [{ does: 'swapPlaces', a: 0, b: 1 }],
      },
    });

    expect(said).toBe('Échangez les places de deux minions.');
  });

  it('leaves a sentence lowercase in a language that does not capitalise', () => {
    // La majuscule est de la TYPOGRAPHIE, et elle appartient à la langue :
    // une écriture sans casse dirait non.
    // Sur une phrase qui COMMENCE par sa cible : c'est le seul cas où la
    // majuscule ne peut pas vivre dans le modèle.
    const flat = { ...FRENCH, capitalizes: false };
    const card: Card = {
      id: 'dispel',
      cost: {},
      spell: {
        choices: [{ what: 'unit', whose: 'enemy' }],
        effects: [{ does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns: 1 }],
      },
    };

    expect(cardText(card, FRENCH).text[0]?.says).toBe(
      'Une unité ennemie ne tient plus aucune case jusqu’à la fin de votre tour.',
    );
    expect(cardText(card, flat).text[0]?.says).toBe(
      'une unité ennemie ne tient plus aucune case jusqu’à la fin de votre tour.',
    );
  });
});

/**
 * ⚠️ **`turns` compte des PRISES DE MAIN, pas des tours de jeu.**
 *
 * `Docs/classes/mage.md` l'a acté le 2026-09-26 : *« "2 tours" se lit ainsi,
 * et pas "deux tours pleins", qui en ferait quatre »*. Les imprimer tels quels
 * annonçait des durées **deux fois trop longues** sur sept cartes — relevé par
 * la relecture du 2026-11-03.
 */
describe('how long a change lasts, in a player’s words', () => {
  const held = (turns: number) =>
    firstFr({
      id: 'dispel',
      cost: {},
      spell: {
        choices: [{ what: 'unit', whose: 'enemy' }],
        effects: [{ does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns }],
      },
    });

  it('never prints a hand-over as if it were a turn', () => {
    expect(held(1)).toContain('jusqu’à la fin de votre tour');
    expect(held(2)).toContain('jusqu’à la fin du tour adverse');
    expect(held(3)).toContain('jusqu’à la fin de votre deuxième tour');
    // Cycle imprime 4, et `Docs/classes/druid.md` dit « pendant deux de tes
    // tours » : c'est le même moment, et c'est le facteur deux.
    expect(held(4)).toContain('jusqu’à la fin du deuxième tour adverse');
  });

  it('never says « pendant N tours », which is what was wrong', () => {
    for (const turns of [1, 2, 3, 4]) expect(held(turns)).not.toMatch(/pendant \d+ tours/u);
  });

  it('still says something for a duration no card prints yet', () => {
    // ⚠️ Le recours de la table : `turns` au-delà de 4. Aucune carte ne
    // l'imprime, et c'est **exactement** pourquoi il faut un test — sans lui,
    // la branche n'est jamais jouée et le jour où une carte l'emploie
    // personne ne l'aura lue *(relecture du 2026-11-03, 3e passe)*.
    expect(held(5)).toContain('jusqu’à la fin du 5e tour à venir');
    expect(held(7)).toContain('jusqu’à la fin du 7e tour à venir');
  });

  it('says a DATE, not a span, for what only happens at the end', () => {
    const dies = firstFr({
      id: 'probe',
      cost: {},
      spell: {
        choices: [{ what: 'unit', whose: 'enemy' }],
        effects: [{ does: 'hold', change: { does: 'dies' }, on: 0, turns: 2 }],
      },
    });

    expect(dies).toBe('Une unité ennemie meurt à la fin du tour adverse.');
  });
});

describe('a choice no effect ever names', () => {
  it('is still said, because the player will have to make it', () => {
    expect(
      saidFr({ id: 'probe', cost: {}, spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [] } }),
    ).toEqual(['Choisissez une case libre.']);
  });
});

/**
 * **Ce qu'une carte dit de la créature qu'elle invoque** — ses dégâts et son
 * armure *(4.6, décision G)*. Les mots de l'utilisateur, le 2026-12-09 :
 * *« la carte indique qu'elle invoque des arbres 3/3 3 attaque 3 armure. point
 * final »*.
 *
 * ⚠️ **La ligne est engendrée, lue sur la carte nommée**, et c'est tout son
 * intérêt : elle ne peut pas mentir quand la créature change, là où une phrase
 * écrite à la main le peut.
 */
describe('what a card says of the creature it summons', () => {
  const tree = (unit: Record<string, unknown>): Card => ({ id: 'tree', cost: { green: 3 }, unit } as never);
  const namer = (card = 'tree'): Card =>
    ({
      id: 'namer',
      cost: { green: 6 },
      brings: [card],
      spell: {
        choices: [{ what: 'square', must: ['empty', 'hasGround'] }],
        effects: [{ does: 'raise', where: 0, card }],
      },
    }) as never;

  const full = { coverage: { shape: 'cross', range: 1 }, speed: 1, armor: 3, damage: 3 };

  it('says its damage and its armour, in both languages — and names it in that language', () => {
    expect(cardText(namer(), FRENCH, [tree(full)]).text.map((one) => one.says)).toContain(
      'Chaque Arbre a 3 dégâts et 3 jetons d’armure.',
    );
    expect(cardText(namer(), ENGLISH, [tree(full)]).text.map((one) => one.says)).toContain(
      'Each Tree has 3 damage and 3 armour tokens.',
    );
  });

  it('falls back on the rule when the creature prints neither — one damage, no armour', () => {
    // ⚠️ **Les deux défauts du jeu, dits en clair** : un coup retire **un**
    // jeton, et une créature sans armure n'en a **aucune**. La ligne les écrit
    // plutôt que de les taire, puisque le joueur ne les devine pas.
    const bare = [tree({ coverage: { shape: 'cross', range: 1 } })];

    expect(cardText(namer(), FRENCH, bare).text.map((one) => one.says)).toContain(
      'Chaque Arbre a 1 dégât et aucune armure.',
    );
    expect(cardText(namer(), ENGLISH, bare).text.map((one) => one.says)).toContain(
      'Each Tree has 1 damage and no armour.',
    );
  });

  it('says it once when two effects name the same creature', () => {
    const twice = {
      id: 'namer',
      cost: { green: 6 },
      brings: ['tree'],
      spell: {
        choices: [{ what: 'square', must: ['empty', 'hasGround'] }],
        effects: [
          { does: 'raise', where: 0, card: 'tree' },
          { does: 'summon', where: 0, card: 'tree' },
        ],
      },
    } as never as Card;

    const lines = cardText(twice, FRENCH, [tree(full)]).text.map((one) => one.says);
    expect(lines.filter((one) => one.startsWith('Chaque Arbre'))).toHaveLength(1);
  });

  it('falls back on the id when the language does not name the creature', () => {
    // ⚠️ **Aucune carte du dépôt n'est dans ce cas** — un test l'interdit, et
    // il doit l'interdire. Mais le recours est une branche vivante : le paquet
    // reçoit **une carte comme valeur**, et rien ne l'empêche d'en recevoir une
    // que la langue ne connaît pas. Sans ce `?? named`, la phrase écrirait
    // *« Chaque undefined »*.
    const ghost = { id: 'ghost', cost: { green: 1 }, unit: { armor: 2 } } as never as Card;

    expect(cardText(namer('ghost'), FRENCH, [ghost]).text.map((one) => one.says)).toContain(
      'Chaque ghost a 1 dégât et 2 jetons d’armure.',
    );
  });

  it('says nothing when the named card is not handed over, or prints no unit', () => {
    // ⚠️ **Et la carte se lit quand même.** Le paquet ne sait pas où les cartes
    // vivent : on les lui donne, et un appelant qui n'en donne aucune obtient
    // la carte sans cette ligne, jamais une carte cassée.
    expect(cardText(namer(), FRENCH).text.map((one) => one.says).join(' ')).not.toContain('dégâts');
    expect(
      cardText(namer(), FRENCH, [{ id: 'tree', cost: { green: 3 } } as never])
        .text.map((one) => one.says)
        .join(' '),
    ).not.toContain('dégâts');
  });

  /**
   * **Une carte qui imprime sa propre unité le dit aussi** — décision H,
   * tranchée par l'utilisateur le 2026-12-09.
   *
   * ⚠️ **Ce test disait l'inverse jusqu'à cette date**, et sa raison était
   * **fausse** : *« son étiquette le montre déjà »*. Mesuré sur les feuilles,
   * elle ne le montre pas — l'étiquette des dégâts ne s'écrit que quand la
   * carte porte `damage`, et celle de l'armure que quand elle porte `armor`.
   * Les trois cartes du dépôt dans ce cas n'en portent aucun, donc elles ne
   * disaient ni l'un ni l'autre *(relecture du 2026-12-09, constat 22)*.
   *
   * ⚠️ **Et c'est le MÊME chemin** : une seule fonction écrit la phrase, pour
   * la créature nommée comme pour celle que la carte imprime.
   */
  it('says it for a card that prints its OWN unit, by the same path', () => {
    const own = {
      id: 'own',
      cost: { green: 3 },
      unit: full,
      spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
    } as never as Card;

    // Les chiffres sont lus sur SON unité, pas sur l'Arbre qu'on lui donne en
    // plus — le cas témoin est que l'Arbre est là et n'est pas nommé.
    expect(cardText(own, FRENCH, [tree({ damage: 5, armor: 1 })]).text.map((one) => one.says)).toContain(
      'Chaque own a 3 dégâts et 3 jetons d’armure.',
    );
  });

  /**
   * **Les deux défauts du jeu se disent en clair** — une créature sans
   * `damage` retire **un** jeton, et une créature sans `armor` n'en porte
   * aucun. C'est le cas des trois cartes du dépôt qui impriment leur unité.
   */
  it('says the two defaults in plain words for a body with neither', () => {
    const body = {
      id: 'body',
      cost: { black: 2 },
      unit: {},
      spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
    } as never as Card;

    expect(cardText(body, FRENCH).text.map((one) => one.says)).toContain('Chaque body a 1 dégât et aucune armure.');
  });

  /**
   * **Le nom que la langue donne à la créature**, quand ce n'est pas celui de
   * la carte : la Nécrose fait pousser *« un spore »*, pas *« une Nécrose »*.
   *
   * ⚠️ **Et le cas témoin est dans le même test** : sans ce mot, c'est le nom
   * de la carte qui sert — jamais son identifiant.
   */
  it('names the creature as the language names it, and falls back on the card’s name', () => {
    const grows = (id: string) =>
      ({
        id,
        cost: { black: 2 },
        unit: {},
        spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
      }) as never as Card;

    // `necrosis` porte `creature: 'spore'` en français ; `archer`, non.
    expect(cardText(grows('necrosis'), FRENCH).text.map((one) => one.says)).toContain(
      'Chaque spore a 1 dégât et aucune armure.',
    );
    expect(cardText(grows('archer'), FRENCH).text.map((one) => one.says)).toContain(
      'Chaque Archer a 1 dégât et aucune armure.',
    );
  });

  /**
   * **Une carte qui pose une COPIE ne dit aucun chiffre** — et c'est lu sur la
   * donnée depuis la story 4.7, plus sur une liste de noms.
   *
   * La décision de l'utilisateur, le 2026-12-09 : *« ca n'a absolument aucun
   * sens »*, parce que les chiffres *« sont ceux de la créature ciblée »*,
   * inconnus au moment où la carte s'écrit. La story 4.6 l'avait tenue par une
   * liste d'un seul nom — `COPIES` —, **parce que la donnée du Cycle mentait** :
   * son `summon` ne nommait personne, donc elle disait *« pose le corps que
   * j'imprime »*. Le `like` de la 4.7 dit enfin *« une copie »*, et la liste
   * est supprimée.
   *
   * ⚠️ **Et le cas témoin est dans le même test** : la Nécrose, qui pose le
   * corps qu'elle imprime, garde sa ligne. Sans lui, un lecteur qui n'écrirait
   * plus jamais cette ligne passerait.
   */
  it('says nothing for a card that poses a COPY of another creature', () => {
    const body = { coverage: { shape: 'cross', range: 1 }, speed: 1 } as const;
    const copies = {
      id: 'cycle',
      cost: { green: 4 },
      spell: {
        choices: [{ what: 'unit' }, { what: 'square', must: ['empty'] }],
        effects: [{ does: 'summon', where: 1, like: 0 }],
      },
    } as never as Card;
    const prints = {
      id: 'necrosis',
      cost: { black: 2 },
      unit: body,
      spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
    } as never as Card;

    expect(cardText(copies, FRENCH).text.map((one) => one.says).join(' ')).not.toContain('Chaque');
    expect(cardText(prints, FRENCH).text.map((one) => one.says).join(' ')).toContain('Chaque spore');
  });
});
