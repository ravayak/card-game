import { type Card } from '@card/engine';
import { describe, expect, it } from 'vitest';

import { ENGLISH, FRENCH } from './languages';
import { cardText } from './text';

/**
 * **Everything is judged by value.** Not one assertion counts lines or measures
 * a length: each names the expected sentence, so that an effect rendered on the
 * wrong target makes something go red.
 *
 * ⚠️ **And both languages are put to the test on the same cards**, because that
 * is where the design proves itself: English puts the adjective before the
 * noun, French after it and makes it agree. A reader that concatenated would
 * make one of the two wrong.
 */
const fr = (card: Card) => cardText(card, FRENCH);
const en = (card: Card) => cardText(card, ENGLISH);
const saidFr = (card: Card) => fr(card).text.map((line) => line.says);
const saidEn = (card: Card) => en(card).text.map((line) => line.says);
const firstFr = (card: Card) => saidFr(card)[0] as string;
const firstEn = (card: Card) => saidEn(card)[0] as string;

describe('what a card is', () => {
  it('is a creature as soon as it prints one, spell or no spell', () => {
    // « unité et sort » meant nothing to a player. A minion with a battlecry
    // is still a minion.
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

    // ⚠️ **The reach is a label, and it no longer has a sentence** — settled
    // on 2026-12-07, after three rejected formulations. The card states its
    // reach as it states its movement and its armour.
    // ⚠️ **Damage and armour are always written** *(4.7)*, in this order: what
    // it deals, then what it takes. This card states no damage, so the label
    // states **the engine's default**, one.
    expect(fr(card(unit)).stats).toEqual(['Portée croix 2', 'Déplacement 3', 'Dégâts 1', 'Armure 1']);
    expect(en(card(unit)).stats).toEqual(['Reach cross 2', 'Speed 3', 'Damage 1', 'Armour 1']);
    // the control case: not a single reach sentence left, in either language
    expect(fr(card(unit)).text).toEqual([]);
  });

  it('say « Obstacle » for a body that prints nothing at all', () => {
    // « un corps : il n'atteint aucune case et ne se déplace pas » meant
    // nothing. A keyword is explained once, not on every card.
    expect(fr(card({})).keywords).toEqual(['Obstacle']);
    expect(en(card({})).keywords).toEqual(['Obstacle']);
    // ⚠️ **But it states its two numbers all the same** *(4.7)*: a body that
    // prints nothing takes one token away and carries none, and a player has
    // no other way of guessing it.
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
    // ⚠️ **And the same distance in English**, which nothing was holding
    // *(mineur 45 of 2026-12-07)*.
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
    // « 1. Choisissez un minion ennemi · → tue la cible 1 »: two sentences for
    // one idea, with a JSON number in the middle.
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
    // ⚠️ **Two sentences since 2026-12-07**: the unit is announced first,
    // because another choice counts its distance from it, and the square it
    // occupies is stated afterwards. `firstFr` returns only the first line,
    // hence `saidFr` here.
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
    // The exact shape of *Cycle*: the filter names the square, and the second
    // is not another square — it is the same one.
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
    // ⚠️ **And a choice with more than one condition is stated in a sentence
    // of its own** *(2026-12-07)*: that is what took the Piège's 27 words out
    // of its single sentence. The list, for its part, is still joined the way
    // the language wants it.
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
    // « la cible, ainsi que les unités voisines » said the target was touched
    // too. It is not: it is only the centre.
    // ⚠️ **The card's REAL shape** — `whose: 'friend'`. Without it, the test
    // bore the Écorce's name without putting the Écorce to the test, and that
    // is what made the defect invisible *(review of 2026-11-03, finding 10)*.
    const real = { what: 'unit', whose: 'friend', shape: 'star', range: 1 };

    expect(saidFr(bark(real))[1]).toBe(
      'Donnez un jeton d’armure à chaque unité amie sur cette case et sur ses voisines.',
    );
    expect(saidEn(bark(real))[1]).toBe(
      'Give an armour token to each friendly unit on that square and on its neighbours.',
    );
  });

  it('keeps the zone’s OWN conditions — they are not the choice’s', () => {
    // ⚠️ A sheet catches a drift, never the day's mistake: the blocker of the
    // first review was invisible **even though the sheet existed** *(2nd pass,
    // 2026-11-03)*. So these conditions are held here, by value.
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

    // « sur la case de ce minion », never « d’ce minion ».
    expect(grove({ what: 'unit', role: 'minion', whose: 'friend' })[1]).toBe(
      'Détruisez le terrain de chaque case parmi la case de ce minion et ses voisines.',
    );
  });

  it('says a zone that is not the neighbours by pointing at what the screen draws', () => {
    // ⚠️ **This test's five assertions date from mineur 45** *(2026-12-07)*:
    // the six distance templates had been rewritten together and **only two**
    // were held by a test. They changed value on 2026-12-08, not their reason
    // for being.
    //
    // ⚠️ **The second branch of the user's pattern** *(D8)*: *« sur cette case
    // et ses voisines (si ce sont toutes les cases voisines) ou sur cette case
    // et la zone représentée »*. A cross is not all the neighbours, so the
    // sentence refers to what the screen draws — it said *« les cases en croix
    // à 2 cases ou moins »* until that decision.
    //
    // ⚠️ **No card in the repository goes through here** — measured on
    // 2026-12-08: the three zones are stars of 1. The path is alive all the
    // same, `text.ts` builds the key at run time, so this test is **all that
    // holds these two templates**.
    expect(saidFr(bark({ what: 'square', shape: 'cross', range: 2 }))[1]).toBe(
      'Donnez un jeton d’armure à chaque case parmi cette case et la zone représentée.',
    );
    expect(saidEn(bark({ what: 'square', shape: 'cross', range: 2 }))[1]).toBe(
      'Give an armour token to each square among that square and the zone shown.',
    );
    // What the zone TOUCHES is a unit: the other template, *« sur »* and not
    // *« parmi »*.
    expect(saidFr(bark({ what: 'unit', whose: 'friend', shape: 'cross', range: 2 }))[1]).toBe(
      'Donnez un jeton d’armure à chaque unité amie sur cette case et la zone représentée.',
    );
    expect(saidEn(bark({ what: 'unit', whose: 'friend', shape: 'cross', range: 2 }))[1]).toBe(
      'Give an armour token to each friendly unit on that square and in the zone shown.',
    );
    // ⚠️ **And the first branch is right next door**: the same card as a star
    // of 1 names the neighbours, because they are all in it.
    expect(saidFr(bark({ what: 'unit', whose: 'friend', shape: 'star', range: 1 }))[1]).toBe(
      'Donnez un jeton d’armure à chaque unité amie sur cette case et sur ses voisines.',
    );
  });
});

describe('the terrain a card lays', () => {
  const grounding = (ground: Record<string, unknown>): Card => ({
    id: 'force-wall',
    cost: {},
    spell: { choices: [{ what: 'square' }], effects: [{ does: 'ground', where: 0, ground } as never] },
  });
  const lay = (ground: Record<string, unknown>) => firstFr(grounding(ground));
  const layEn = (ground: Record<string, unknown>) => firstEn(grounding(ground));

  it('reads as a sentence about the square, the way the design documents write it', () => {
    expect(lay({ blocksMovement: 'everybody', blocksSight: true })).toBe(
      'Une case devient un terrain que personne ne traverse et qui arrête les tirs.',
    );
  });

  it('joins the traits with the language’s own list', () => {
    expect(lay({ name: 'marsh', blocksMovement: 'nobody', moveCost: 2, rangeBonus: 1 })).toBe(
      'Une case devient un marais que tout le monde traverse, qui coûte 2 à quitter et qui donne une case de portée à qui tire ou lance des sorts, et empêche son occupant de frapper les cases voisines.',
    );
  });

  /**
   * **Who the reach is for, and what standing there costs** — story 4.9, and the
   * only finding of the whole review that touched a sentence a PLAYER reads.
   *
   * Two things were wrong, and both were in the printed card: the reach went
   * « à qui s’y tient », where it reaches shooters and casters only, and
   * nothing said that the ground takes its occupant's neighbouring squares
   * away. A pikeman on a watchtower holds **nothing at all** — measured — and
   * the card invited the player to put one there.
   *
   * ⚠️ **Nothing pinned this template before** *(review pass 7, major 39)*. The
   * sentence above does test it, but inside a four-trait list, where a reader
   * checks the commas; this one names the two facts on their own, in both
   * languages, so that losing either goes red by itself.
   */
  it('gives the reach to shooters and casters only, and takes the neighbours away — story 4.9', () => {
    expect(lay({ rangeBonus: 2 })).toBe(
      'Une case devient un terrain qui donne 2 cases de portée à qui tire ou lance des sorts, et empêche son occupant de frapper les cases voisines.',
    );
    expect(layEn({ rangeBonus: 2 })).toBe(
      'A square becomes terrain that gives 2 squares of reach to whoever shoots or casts from it, and stops its occupant striking the squares beside it.',
    );
    // The plural of the first half still comes from the language, not from a
    // concatenation: one square, not « 1 cases ».
    expect(lay({ rangeBonus: 1 })).toContain('une case de portée');
    expect(layEn({ rangeBonus: 1 })).toContain('one square of reach');
  });

  /**
   * **A ground that HAMPERS is a different sentence** — story 4.9, found by the
   * review at pass 8 (minor 48): the sentence above was applied to a negative
   * bonus too, which made it wrong three times over. It gave the reach to
   * shooters « qui tire ou lance des sorts » where a marsh hampers **everybody**,
   * it claimed the neighbours were taken away where nothing is, and the plural
   * read the negative number raw — « -1 cases de portée ».
   *
   * ⚠️ **No card of the repository prints one**, and that is exactly why it is
   * pinned here: `problemsWith` accepts any whole number, and a card is a value
   * that may come from anywhere — the whole point of this package. It is also
   * the case I had just handled, four files away, in the terminal legend.
   */
  it('takes the reach from everybody when the ground hampers — story 4.9', () => {
    expect(lay({ rangeBonus: -2 })).toBe('Une case devient un terrain qui retire 2 cases de portée à qui s’y tient.');
    expect(layEn({ rangeBonus: -2 })).toBe('A square becomes terrain that takes 2 squares of reach from whoever stands on it.');
    // Singular, and the minus sign nowhere in the sentence.
    expect(lay({ rangeBonus: -1 })).toBe('Une case devient un terrain qui retire une case de portée à qui s’y tient.');
    expect(layEn({ rangeBonus: -1 })).toBe('A square becomes terrain that takes one square of reach from whoever stands on it.');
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
    // A trigger's first choice is not a choice of the player's: it is the
    // event's filter.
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
    // *« on a square that is empty that minion stands on »* piled up two
    // relative clauses *(review, finding 5, half-handled the first time)*.
    //
    // ⚠️ **And English no longer says « Summon Necrosis on … »** — a word of
    // the code and a card name given as an instruction, where the French said
    // what grows *(review of 2026-12-07, finding 23)*. The base language
    // cannot be poorer than its own translation.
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
    // ⚠️ **An id no language names**, and that is wanted: the Cycle writes its
    // own sentence since 2026-12-07 *(`CardName.spellSays`)*, so a test
    // bearing its id would measure that sentence and not the nesting.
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

    // ⚠️ **The first line, and no longer the second** *(2026-12-07)*: the
    // reach no longer writes a sentence, so a creature that prints none writes
    // nothing at all before its trigger.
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
    // The same placement in English: the particle and the distance before the target.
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
    // ⚠️ A DATE, not a duration: these two only happen at the end.
    expect(held({ does: 'dies' })).toBe('Une unité meurt à la fin de votre tour.');
    expect(held({ does: 'unground' })).toBe('Une unité retrouve son terrain d’origine à la fin de votre tour.');
    // ⚠️ **`freed` is laid on a SQUARE, never on a unit**: it says the camp
    // facing you no longer holds it, so your hero may step onto it. Its
    // sentence therefore has a square for a subject since 2026-12-07, and
    // reading it on a unit meant nothing — neither before nor after.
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
    // The validator rejects such a card. The reader, for its part, receives
    // one as a value — hence this guard: it writes less, it does not fall over.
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
    // The capital is TYPOGRAPHY, and it belongs to the language: a caseless
    // script would say no.
    // On a sentence that STARTS with its target: it is the only case where the
    // capital cannot live in the template.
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
 * ⚠️ **`turns` counts HAND-OVERS, not turns of play.**
 *
 * `Docs/classes/mage.md` settled it on 2026-09-26: *« "2 tours" se lit ainsi,
 * et pas "deux tours pleins", qui en ferait quatre »*. Printing them as they
 * stand announced durations **twice too long** on seven cards — found by the
 * review of 2026-11-03.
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
    // Cycle prints 4, and `Docs/classes/druid.md` says « pendant deux de tes
    // tours »: it is the same moment, and that is the factor of two.
    expect(held(4)).toContain('jusqu’à la fin du deuxième tour adverse');
  });

  it('never says « pendant N tours », which is what was wrong', () => {
    for (const turns of [1, 2, 3, 4]) expect(held(turns)).not.toMatch(/pendant \d+ tours/u);
  });

  it('still says something for a duration no card prints yet', () => {
    // ⚠️ The table's fallback: `turns` beyond 4. No card prints it, and that
    // is **exactly** why a test is needed — without it, the branch is never
    // played and the day a card uses it nobody will have read it *(review of
    // 2026-11-03, 3rd pass)*.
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
 * **What a card says of the creature it summons** — its damage and its armour
 * *(4.6, décision G)*. The user's words, on 2026-12-09: *« la carte indique
 * qu'elle invoque des arbres 3/3 3 attaque 3 armure. point final »*.
 *
 * ⚠️ **The line is generated, read off the named card**, and that is its whole
 * point: it cannot lie when the creature changes, where a hand-written
 * sentence can.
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
    // ⚠️ **The two defaults of the game, said in plain words**: a blow takes
    // **one** token away, and a creature with no armour has **none**. The line
    // writes them rather than keeping quiet, since the player cannot guess them.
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
    // ⚠️ **No card in the repository is in this case** — a test forbids it,
    // and it must forbid it. But the fallback is a living branch: the package
    // receives **a card as a value**, and nothing stops it from receiving one
    // the language does not know. Without this `?? named`, the sentence would
    // write *« Chaque undefined »*.
    const ghost = { id: 'ghost', cost: { green: 1 }, unit: { armor: 2 } } as never as Card;

    expect(cardText(namer('ghost'), FRENCH, [ghost]).text.map((one) => one.says)).toContain(
      'Chaque ghost a 1 dégât et 2 jetons d’armure.',
    );
  });

  it('says nothing when the named card is not handed over, or prints no unit', () => {
    // ⚠️ **And the card still reads.** The package does not know where the
    // cards live: they are given to it, and a caller that gives none gets the
    // card without this line, never a broken card.
    expect(cardText(namer(), FRENCH).text.map((one) => one.says).join(' ')).not.toContain('dégâts');
    expect(
      cardText(namer(), FRENCH, [{ id: 'tree', cost: { green: 3 } } as never])
        .text.map((one) => one.says)
        .join(' '),
    ).not.toContain('dégâts');
  });

  /**
   * **A card that prints its own unit says it too** — décision H, settled by
   * the user on 2026-12-09.
   *
   * ⚠️ **This test said the opposite until that date**, and its reason was
   * **false**: *« son étiquette le montre déjà »*. Measured on the sheets, it
   * does not show it — the damage label is written only when the card carries
   * `damage`, and the armour one only when it carries `armor`. The three cards
   * of the repository in this case carry neither, so they stated neither one
   * nor the other *(review of 2026-12-09, finding 22)*.
   *
   * ⚠️ **And it is the SAME path**: a single function writes the sentence, for
   * the named creature as for the one the card prints.
   */
  it('says it for a card that prints its OWN unit, by the same path', () => {
    const own = {
      id: 'own',
      cost: { green: 3 },
      unit: full,
      spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
    } as never as Card;

    // The numbers are read off ITS unit, not off the Arbre handed over as
    // well — the control case is that the Arbre is there and is not named.
    expect(cardText(own, FRENCH, [tree({ damage: 5, armor: 1 })]).text.map((one) => one.says)).toContain(
      'Chaque own a 3 dégâts et 3 jetons d’armure.',
    );
  });

  /**
   * **The game's two defaults are said in plain words** — a creature with no
   * `damage` takes **one** token away, and a creature with no `armor` carries
   * none. That is the case of the three cards of the repository that print
   * their own unit.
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
   * **The name the language gives the creature**, when it is not the card's:
   * the Nécrose grows *« un spore »*, not *« une Nécrose »*.
   *
   * ⚠️ **And the control case is in the same test**: without that word, it is
   * the card's name that serves — never its identifier.
   */
  it('names the creature as the language names it, and falls back on the card’s name', () => {
    const grows = (id: string) =>
      ({
        id,
        cost: { black: 2 },
        unit: {},
        spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
      }) as never as Card;

    // `necrosis` carries `creature: 'spore'` in French; `archer` does not.
    expect(cardText(grows('necrosis'), FRENCH).text.map((one) => one.says)).toContain(
      'Chaque spore a 1 dégât et aucune armure.',
    );
    expect(cardText(grows('archer'), FRENCH).text.map((one) => one.says)).toContain(
      'Chaque Archer a 1 dégât et aucune armure.',
    );
  });

  /**
   * **A card that lays down a COPY states no number** — and that is read off
   * the data since story 4.7, no longer off a list of names.
   *
   * The user's decision, on 2026-12-09: *« ca n'a absolument aucun sens »*,
   * because the numbers *« sont ceux de la créature ciblée »*, unknown at the
   * moment the card is written. Story 4.6 had held it by a list of a single
   * name — `COPIES` —, **because the Cycle's data was lying**: its `summon`
   * named nobody, so it said *« pose le corps que j'imprime »*. The `like` of
   * 4.7 says *« une copie »* at last, and the list is removed.
   *
   * ⚠️ **And the control case is in the same test**: the Nécrose, which lays
   * down the body it prints, keeps its line. Without it, a reader that never
   * wrote this line again would pass.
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
