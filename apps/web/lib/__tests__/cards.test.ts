/**
 * **Ce que l'index des cartes décide** — story 4.1.5.
 *
 * Trois choses, et ce sont les trois que le composant ne saurait pas tenir :
 * ranger les cartes par classe, résumer un prix, et découper le JSON en
 * morceaux colorés.
 *
 * ⚠️ **Le catalogue réel ET un catalogue fabriqué.** Les faits du dépôt — sept
 * sections, dix-sept cartes communes — se lisent sur les vraies cartes, parce
 * que c'est ce que la page montrera. Les numéros de version, eux, se vérifient
 * sur un catalogue fabriqué à la main : épingler « archer est en v1 » rendrait
 * le jour où l'archer passe en v2 indistinguable d'une panne.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import { type Card, type CardId, GENERIC, HERO_CLASSES } from '@card/engine';
import { cardRoots, cardStore, cardsOnDisk } from '@card/simulation';
import {
  COMMON,
  KEY,
  MORSELS,
  NUMBER,
  PLAIN,
  TEXT,
  WORD,
  cardsByClass,
  jsonOf,
  piecesOf,
  priceOf,
  shownCards,
  whatItIs,
} from '../cards';

const SHOWN = shownCards(cardsOnDisk());
const called = (id: CardId): Card => (SHOWN.find((one) => one.card.id === id) as { card: Card }).card;

describe('the catalogue as the page shows it', () => {
  it('holds every card of the repository, each with the number of its version', () => {
    expect(SHOWN.length).toBe(cardsOnDisk().everything().length);
    expect(SHOWN.every((one) => Number.isInteger(one.v) && one.v >= 1)).toBe(true);
  });

  /**
   * **Le numéro est celui de la version COURANTE**, et son cas témoin est la
   * carte restée en v1 : sans lui, une lecture qui rendrait toujours `1`
   * passerait.
   */
  it('gives the newest version of each card, not the first', () => {
    const one = (v: number, card: Card) => [v, card] as const;
    const store = cardStore(
      new Map([
        ['moved-on', new Map([one(1, { id: 'moved-on', cost: { [GENERIC]: 1 } }), one(3, { id: 'moved-on', cost: { [GENERIC]: 2 } })])],
        ['stayed', new Map([one(1, { id: 'stayed', cost: { [GENERIC]: 1 } })])],
      ]),
    );

    const shown = shownCards(store);

    expect(shown.find((each) => each.card.id === 'moved-on')?.v).toBe(3);
    expect(shown.find((each) => each.card.id === 'stayed')?.v).toBe(1);
    // Et c'est bien le CORPS de la v3 qui est montré, pas celui de la v1.
    expect(shown.find((each) => each.card.id === 'moved-on')?.card.cost).toEqual({ [GENERIC]: 2 });
  });
});

describe('the cards ranked by class', () => {
  const sections = cardsByClass(SHOWN, HERO_CLASSES);

  /**
   * ⚠️ **Toutes les classes, même vides.** Le Guerrier et le Voleur n'ont
   * aucune carte, et une page qui les cacherait laisserait croire que le jeu en
   * compte quatre.
   */
  it('makes one section for the common cards and one per class, empty ones included', () => {
    expect(sections).toHaveLength(HERO_CLASSES.length + 1);
    expect(sections.map((one) => one.title)).toEqual([
      COMMON,
      'Guerrier',
      'Mage',
      'Chasseur',
      'Voleur',
      'Prêtre',
      'Druide',
    ]);
    // La classe sans carte a bien sa section, et elle est vide.
    expect(sections.find((one) => one.title === 'Guerrier')?.cards).toEqual([]);
  });

  it('puts a card that names no class among the common ones, and nowhere else', () => {
    const common = sections[0] as { cards: readonly { card: Card }[] };

    expect(common.cards.map((one) => one.card.id)).toContain('archer');
    expect(common.cards.every((one) => one.card.heroClass === undefined)).toBe(true);
    // Le cas témoin : une carte de classe n'y est pas, elle est dans la sienne.
    expect(common.cards.map((one) => one.card.id)).not.toContain('snare');
    expect(
      (sections.find((one) => one.title === 'Chasseur')?.cards ?? []).map((one) => one.card.id),
    ).toContain('snare');
  });

  it('counts the cards the repository holds, section by section', () => {
    const count = (title: string) => sections.find((one) => one.title === title)?.cards.length;

    expect(count(COMMON)).toBe(17);
    expect(count('Chasseur')).toBe(6);
    expect(count('Mage')).toBe(7);
    expect(count('Druide')).toBe(8);
    expect(count('Prêtre')).toBe(1);
    // Et la somme est le catalogue entier : aucune carte ne tombe à côté.
    expect(sections.reduce((all, one) => all + one.cards.length, 0)).toBe(SHOWN.length);
  });

  it('orders the cards of a section by their id', () => {
    const hunter = (sections.find((one) => one.title === 'Chasseur')?.cards ?? []).map((one) => one.card.id);

    expect(hunter).toEqual([...hunter].sort((a, b) => a.localeCompare(b)));
  });
});

describe('what a card is, and what it costs', () => {
  it.each([
    ['archer', 'unité'],
    ['snare', 'sort'],
    // ⚠️ **La Nécrose et non le Cycle** : le Cycle était la carte à deux
    // natures du dépôt, et la story 4.7 en a fait un sort pur. La Nécrose,
    // elle, imprime un corps **et** porte un sort.
    ['necrosis', 'unité et sort'],
  ])('says %s is a %s', (id, said) => {
    expect(whatItIs(called(id))).toBe(said);
  });

  it('writes a price as one pill per colour, with the card’s own word for it', () => {
    expect(priceOf(called('archer').cost)).toEqual([{ color: GENERIC, count: 3, says: '3 generic' }]);
    expect(priceOf(called('snare').cost)).toEqual([{ color: 'white', count: 2, says: '2 white' }]);
  });

  /**
   * **Un coût à deux couleurs est légal** — le validateur ne vérifie que deux
   * choses : chaque couleur est connue des réglages, et le total vaut de 1 au
   * plafond de cristaux *(`problemsWith`, `badCost`)*. Aucune carte du dépôt
   * n'en porte aujourd'hui, donc **rien d'autre n'éprouve l'ordre des
   * pastilles** : il est celui du fichier, clé par clé, et c'est le seul ordre
   * que la carte écrive.
   */
  it('writes one pill per colour of a cost that names two, in the order the card writes them', () => {
    expect(priceOf({ white: 2, blue: 1 })).toEqual([
      { color: 'white', count: 2, says: '2 white' },
      { color: 'blue', count: 1, says: '1 blue' },
    ]);
  });

  /**
   * ⚠️ **La couleur n'est pas traduite, et c'est voulu** : la liste des
   * couleurs n'est pas fermée, elle vient des réglages. Une couleur qu'aucune
   * carte du dépôt ne porte s'écrit donc telle quelle, sans rien casser.
   */
  it('writes a colour nothing in the repository uses, just as it is spelt', () => {
    expect(priceOf({ chartreuse: 4 })).toEqual([{ color: 'chartreuse', count: 4, says: '4 chartreuse' }]);
  });
});

describe('the json of a card, cut into coloured pieces', () => {
  const json = jsonOf(called('sentinel'));

  it('is indented with two spaces, as the file is', () => {
    expect(json.split('\n')[1]).toBe('  "id": "sentinel",');
  });

  /**
   * **Rien ne se perd** — mais ce test ne prouve que ça : il passerait aussi
   * si tout était rendu en un seul morceau sans couleur. Les deux suivants
   * sont ceux qui tiennent la couleur.
   */
  it('loses nothing: the pieces put back together are the json again', () => {
    expect(piecesOf(json).map((one) => one.text).join('')).toBe(json);
  });

  it('calls a key a key, and the string beside it a text', () => {
    const pieces = piecesOf('{\n  "id": "sentinel"\n}');

    expect(pieces.find((one) => one.text === '"id"')?.is).toBe(KEY);
    expect(pieces.find((one) => one.text === '"sentinel"')?.is).toBe(TEXT);
    // Les accolades et l'indentation sont du texte nu, et elles sont là.
    expect(pieces.filter((one) => one.is === PLAIN).map((one) => one.text)).toEqual(['{\n  ', ': ', '\n}']);
  });

  it('calls a number a number, and the three bare words of json words', () => {
    const pieces = piecesOf('{\n  "range": 2,\n  "follows": true,\n  "gone": null,\n  "cold": false,\n  "below": -1.5\n}');
    const is = (text: string) => pieces.find((one) => one.text === text)?.is;

    expect(is('2')).toBe(NUMBER);
    expect(is('-1.5')).toBe(NUMBER);
    expect(is('true')).toBe(WORD);
    expect(is('false')).toBe(WORD);
    expect(is('null')).toBe(WORD);
  });

  /**
   * ⚠️ **Un mot de JSON écrit DANS une chaîne reste une chaîne**, et deux
   * points dans une chaîne n'en font pas une clé. Sans ça, une carte dont une
   * valeur contient un `:` — une notation de position, un jour — se colorerait
   * de travers.
   */
  it('is not fooled by a json word or a colon inside a string', () => {
    const pieces = piecesOf('{\n  "says": "true: null"\n}');

    expect(pieces.find((one) => one.text === '"true: null"')?.is).toBe(TEXT);
    expect(pieces.some((one) => one.is === WORD)).toBe(false);
  });

  /**
   * ⚠️ **Aucun morceau vide.** Un JSON qui commence par une valeur — `"x"`, et
   * non une accolade — n'a rien avant son premier jeton : sans le garde, un
   * morceau de texte vide partirait devant, et la page dessinerait un `<span>`
   * pour rien. C'est la seule entrée qui le montre, et c'est pour elle que le
   * garde existe.
   */
  it('yields no empty piece, even when the json begins with a value', () => {
    expect(piecesOf('"x"')).toEqual([{ text: '"x"', is: TEXT }]);
    expect(piecesOf('42')).toEqual([{ text: '42', is: NUMBER }]);
    expect(piecesOf(json).every((one) => one.text.length > 0)).toBe(true);
  });

  it('never gives a piece a kind that is not one of the five', () => {
    expect(piecesOf(json).every((one) => (MORSELS as readonly string[]).includes(one.is))).toBe(true);
  });

  /**
   * **« de manière brute ce que présente la carte dans le json »** — les mots
   * de l'utilisateur, le 2026-10-28. Donc ce que la page montre doit être le
   * fichier, et pas une réécriture qui lui ressemble.
   *
   * ⚠️ **Ce que ce test attrape, et que rien d'autre n'attrape.** La page
   * n'affiche pas le fichier : elle affiche `JSON.stringify` de ce que le store
   * a chargé. Les deux coïncident **parce que les 39 fichiers sont écrits comme
   * `JSON.stringify(…, 2)` les écrit** — un fichier indenté à quatre espaces,
   * ou avec ses clés dans un autre ordre, ferait mentir la page en silence. Ce
   * test est ce qui rend la promesse vraie, carte par carte.
   */
  it('is the file itself, character for character, for every card of the repository', () => {
    const [root] = cardRoots();

    for (const one of SHOWN) {
      const where = join(root as string, one.card.id, `${one.v}.json`);
      expect(jsonOf(one.card), where).toBe(readFileSync(where, 'utf8').trimEnd());
    }
    expect(SHOWN.length).toBeGreaterThan(0);
  });
});
