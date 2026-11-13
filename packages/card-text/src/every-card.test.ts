import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { type Card } from '@card/engine';
import { cardsOnDisk } from '@card/simulation';
import { describe, expect, it } from 'vitest';

import type { Dictionary } from './dictionary';
import { LANGUAGES } from './languages';
import { cardSheet, cardsSheet } from './sheet';
import { cardText } from './text';

/**
 * **Les 38 cartes du dépôt, rendues pour de vrai** — pas une carte d'essai, pas
 * une carte fabriquée pour l'occasion.
 *
 * Le critère est celui de l'utilisateur, le 2026-10-28 : *« langage humain
 * compréhensible »*. Il ne se mesure pas, il se lit — d'où `cards.fr.txt`,
 * commité à côté, que ce test refabrique et confronte au fichier. Une tournure
 * qui se dégrade se voit dans le diff du commit.
 */
const CARDS: readonly Card[] = cardsOnDisk().everything();

/** L'anglais est la langue de base, le francais la premiere traduction. */
const EN = LANGUAGES[0] as Dictionary;
const FR = LANGUAGES[1] as Dictionary;

describe.each(LANGUAGES.map((language) => [language.code, language] as const))('every card, in %s', (code, words) => {
  it('is read without a single hole left unfilled', () => {
    // Un `{` survivant est la trace d'un trou que personne n'a rempli, ou d'une
    // clé qu'une langue n'a pas. C'est le garde-fou qui attrape ce que le test
    // de complétude ne peut pas voir : une clé que le lecteur demande et que
    // `PHRASES` aurait oublié de lister.
    const holes = CARDS.filter((card) => cardSheet(card, words).includes('{')).map((card) => card.id);

    expect(holes, `${code} leaves a hole on: ${holes.join(', ')}`).toEqual([]);
  });

  it('is read without an empty sentence anywhere', () => {
    const empty = CARDS.filter((card) => cardText(card, words).text.some((line) => line.says.trim() === ''));

    expect(empty.map((card) => card.id)).toEqual([]);
  });

  it('ends every sentence it writes, and starts it with a capital', () => {
    const wrong = CARDS.flatMap((card) =>
      cardText(card, words)
        .text.filter((line) => !/^[A-ZÀ-Þ]/u.test(line.says) || !/[.:]$/u.test(line.says))
        .map((line) => `${card.id}: ${line.says}`),
    );

    expect(wrong).toEqual([]);
  });

  it('carries a name and a price for every card', () => {
    for (const card of CARDS) {
      const said = cardText(card, words);
      expect(said.name, `${card.id} has no name in ${code}`).not.toBe(card.id);
      expect(said.cost.length, `${card.id} has no price`).toBe(Object.keys(card.cost).length);
    }
  });

  it('never says a word of the code to a player', () => {
    // Les mots du JSON — « cible 1 », « surveille », « zone » — sont
    // exactement ce que la premiere version disait, et ce qui l'a fait
    // refuser le 2026-11-03.
    // ⚠️ **Sur les PHRASES, jamais sur l'en-tête** : l'en-tête porte l'id de la
    // carte, et `watchtower` contient `watch`.
    const banned = /cible \d|surveille|unité et sort|\bwatch\b|\bzone\b|à portée 0|within 0/iu;
    const slips = CARDS.flatMap((card) =>
      cardText(card, words)
        .text.map((line) => line.says)
        .filter((says) => banned.test(says))
        .map((says) => `${card.id}: ${says}`),
    );

    expect(slips).toEqual([]);
  });
});

describe('a card with no price at all', () => {
  it('is written without a dangling dash', () => {
    // Aucune des 38 n'est gratuite, et le validateur l'interdirait. La ligne
    // existe quand même, parce qu'une carte est une valeur et qu'on peut en
    // recevoir une d'ailleurs — c'est tout le propos du paquet.
    expect(cardSheet({ id: 'archer', cost: {} }, LANGUAGES[0]!)).toBe('Archer (archer) — Spell');
  });
});

describe.each(LANGUAGES.map((language) => [language.code, language] as const))(
  'the %s sheet committed beside this package',
  (code, words) => {
    const sheet = () => readFileSync(join(import.meta.dirname, '..', `cards.${code}.txt`), 'utf8');

    it('is what the reader produces today, card for card', () => {
      // Si ce test tombe : relire la différence, et si elle est voulue,
      // réécrire le fichier. C'est la relecture de la langue, et elle passe
      // par un diff de commit.
      expect(cardsSheet(CARDS, words)).toBe(sheet());
    });

    it('holds the 38 cards of the repository', () => {
      expect(sheet().split('\n\n')).toHaveLength(CARDS.length);
    });
  },
);

describe('Cycle, the hardest card to read', () => {
  it('reads as drawers, in both languages', () => {
    // Si elle se lit, les 37 autres se lisent.
    expect(cardSheet(CARDS.find((card) => card.id === 'cycle') as Card, LANGUAGES[1]!)).toBe(
      [
        'Cycle (cycle) — Créature — 3 cristaux blancs',
        '  Portée croix 1 · Déplacement 1',
        '  A une portée de 1 case dans les quatre directions.',
        '  Jusqu’à la fin du deuxième tour adverse, chaque fois qu’une unité amie meurt :',
        '    Sur une case où se tient cette unité, jusqu’à la fin de votre deuxième tour, au début de votre tour :',
        '      Un nouveau Cycle pousse sur cette case libre.',
      ].join('\n'),
    );
  });
});

describe('the two cards that write their own sentence', () => {
  /**
   * **Une langue n'est pas générique, et un mot du moteur l'est.** `raise` vaut
   * pour toute carte qui lève un terrain en créature, donc son modèle ne sait
   * dire que *« se lève en X »* ; `unground` vaut pour tout terrain qui s'en
   * va, donc il ne sait dire que *« perd son terrain »*.
   *
   * Les deux étaient refusés par l'utilisateur à la recette du 2026-11-05 :
   * *« S'animer et pas se lever en animation, on ne traduit pas
   * littéralement »* et, sur le Mur de force, *« cette case perd son mur de
   * force »*. D'où `CardName.instead`, et ces deux phrases **épinglées sur des
   * littéraux** : c'est lui qui les a écrites, aucun symbole du code ne les
   * redit.
   *
   * ⚠️ **Et le Mur de force disait FAUX, pas seulement mal** : le moteur garde
   * ce que le mur recouvrait et le remet au balayage *(`restores`,
   * `end-of-turn.ts`)*, donc une case qui portait un bois ne « perd » rien —
   * elle retrouve son bois.
   */
  const said = (id: string, words: Dictionary): readonly string[] =>
    cardText(CARDS.find((card) => card.id === id) as Card, words).text.map((line) => line.says);

  it('makes the Druid’s woods awaken, in both languages', () => {
    expect(said('awaken', FR)).toContain(
      'Chaque case libre qui contient un bois parmi cette case et ses voisines se lève en arbre qui marche.',
    );
    expect(said('awaken', EN)).toContain(
      'Each square that is empty and carrying a wood among that square and its neighbours awakens.',
    );
  });

  it('makes the Mage’s wall lose the WALL, not “its terrain”', () => {
    expect(said('force-wall', FR)).toContain('Cette case perd son mur de force à la fin du tour adverse.');
    expect(said('force-wall', EN)).toContain('That square loses its force wall at the end of the opposing turn.');
  });

  it('keeps a card with no sentence of its own on the engine’s template', () => {
    // La Futaie pose du terrain comme l'Animation en lève, et elle n'a aucune
    // phrase à elle : elle reste sur le modèle générique.
    //
    // ⚠️ **Ce test tient le REPLI, pas le cloisonnement par carte** — et son
    // premier titre, *« leaves every other card on the engine's own words »*,
    // promettait le second. Mesuré le 2026-11-05, en cassant la ligne de
    // `text.ts` :
    //
    // | La ligne cassée | Ce qui rougit |
    // |---|---|
    // | le repli pointe sur un autre mot du moteur | **46**, dont celui-ci par son nom |
    // | la phrase de l'Animation est appliquée à toute carte | **1**, et ce n'est pas celui-ci : c'est *« each read as one imperative sentence »*, dans `text.test.ts` |
    //
    // Le cloisonnement est donc tenu, mais ailleurs — et le titre dit
    // maintenant ce que ce test-ci prouve.
    expect(said('grove', FR)).toContain(
      'Chaque case libre parmi la case de ce minion et ses voisines devient un bois qui arrête les tirs.',
    );
  });
});
