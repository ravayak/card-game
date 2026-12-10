import { describe, expect, it } from 'vitest';

import { type Card, GENERIC, cardCalled, cardOfUnit, colorsOf, totalCost } from './card';

/** Made-up cards, at made-up prices — see the note at the top of play.test.ts. */
const CARDS: readonly Card[] = [
  { id: 'pike', cost: { generic: 2 }, unit: { coverage: { shape: 'cross', range: 1 }, speed: 1 } },
  { id: 'wall', cost: { generic: 1 }, unit: {} },
  { id: 'rite', cost: { white: 2, black: 2 }, unit: {} },
];

describe('finding a card by its id', () => {
  it('gives the card, or nothing — the list is what it was handed', () => {
    expect(cardCalled('wall', CARDS)).toEqual({ id: 'wall', cost: { generic: 1 }, unit: {} });
    expect(cardCalled('ghost', CARDS)).toBeUndefined();
    expect(cardCalled('wall', [])).toBeUndefined();
  });
});

describe('what a card costs in all', () => {
  it('adds up the crystals of every colour — generic or not', () => {
    expect(totalCost(CARDS[0]!)).toBe(2);
    expect(totalCost(CARDS[2]!)).toBe(4);
    expect(totalCost({ id: 'free', cost: {}, unit: {} })).toBe(0);
  });

  it('names the colour anything may pay in clear', () => {
    expect(GENERIC).toBe('generic');
  });
});

/**
 * **Les couleurs d'un prix** (4.7) — ce qui s'écrit sur une pièce quand on la
 * pose, et ce que `same` et `other` comparent.
 *
 * ⚠️ **Les trois règles de cette fonction sont éprouvées une par une**, parce
 * que son commentaire les énonce comme des règles et que **deux d'entre elles
 * ne faisaient rougir personne** — relecture du 2026-12-10, majeur 4. Une ligne
 * exécutée à 100 % n'est pas une ligne éprouvée.
 */
describe('the colours a cost is made of', () => {
  it('gives the colours, and nothing for a cost of nothing', () => {
    expect(colorsOf({ green: 3 })).toEqual(['green']);
    expect(colorsOf({})).toEqual([]);
  });

  /**
   * **Triées**, parce qu'une position canonique est unique : deux pièces aux
   * mêmes couleurs doivent s'écrire de la même façon, quel que soit l'ordre
   * dans lequel leur carte a écrit son prix.
   */
  it('sorts them, whatever order the cost was written in', () => {
    expect(colorsOf({ white: 1, green: 2, black: 1 })).toEqual(['black', 'green', 'white']);
    // Le témoin : l'ordre d'écriture est bien l'inverse de celui qu'on obtient.
    expect(Object.keys({ white: 1, green: 2, black: 1 })).toEqual(['white', 'green', 'black']);
  });

  /**
   * **Une couleur à zéro n'est pas une couleur.** Le validateur refuse
   * `{ green: 0 }` sur une carte, mais un prix monté à la main peut le dire, et
   * une pièce ne doit pas en sortir verte.
   */
  it('leaves out a colour the cost asks none of', () => {
    expect(colorsOf({ green: 0 })).toEqual([]);
    expect(colorsOf({ green: 0, black: 2 })).toEqual(['black']);
  });

  /**
   * ⚠️ **Le gris n'est pas une couleur** — c'est l'absence de couleur. Donc la
   * créature d'une carte commune n'en porte aucune, exactement comme le héros,
   * et `same` comme `other` ne la désignent jamais.
   */
  it('leaves out `generic` — grey is the absence of a colour', () => {
    expect(colorsOf({ generic: 3 })).toEqual([]);
    expect(colorsOf({ generic: 1, red: 2 })).toEqual(['red']);
  });
});

/**
 * **La carte dont une pièce est faite** (4.7) — son identifiant, puis son
 * identifiant sans son numéro, parce qu'une pièce posée est numérotée.
 */
describe('the card a piece was made from', () => {
  it('reads the id, then the id without its number', () => {
    expect(cardOfUnit('wall', CARDS)?.id).toBe('wall');
    expect(cardOfUnit('wall-3', CARDS)?.id).toBe('wall');
    // Le témoin : un nom que la liste ne connaît pas ne rend rien.
    expect(cardOfUnit('ghost-1', CARDS)).toBeUndefined();
  });

  it('strips only the number at the END, never a dash inside a name', () => {
    const dashed: readonly Card[] = [{ id: 'old-stump', cost: { generic: 1 }, unit: {} }];

    expect(cardOfUnit('old-stump-2', dashed)?.id).toBe('old-stump');
    expect(cardOfUnit('old-stump', dashed)?.id).toBe('old-stump');
  });
});
