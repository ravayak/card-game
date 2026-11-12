import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import {
  CHANGES,
  DOES,
  ITEM_KINDS,
  MOVE_KINDS,
  MUSTS,
  SHAPES,
  WHENS,
  type Card,
} from '@card/engine';
import { cardsOnDisk } from '@card/simulation';
import { describe, expect, it } from 'vitest';

import { GENDERS, NOUNS, PHRASES, type Dictionary } from './dictionary';
import { LANGUAGES, languageCalled } from './languages';

/**
 * **Le test qui empêche le dictionnaire de pourrir — le cœur de la story.**
 *
 * Pour chaque mot de chaque liste du moteur, **chaque langue** a une phrase.
 * Un effet ajouté au moteur casse ce test jusqu'à ce que quelqu'un ait écrit
 * ce qu'il raconte au joueur. Sans lui, la quinzième carte qui emploie un
 * effet neuf s'afficherait avec un trou, et personne ne le verrait.
 *
 * ⚠️ **Et il nomme la langue qui manque.** Une langue à moitié traduite est
 * pire qu'une langue absente : l'écran montrerait un mélange des deux sans
 * rien dire.
 */
const LISTS: Readonly<Record<string, readonly string[]>> = {
  does: DOES,
  musts: MUSTS,
  changes: CHANGES,
  whens: WHENS,
  shapes: SHAPES,
  moves: MOVE_KINDS,
  items: ITEM_KINDS,
  says: PHRASES,
};

const CARDS: readonly Card[] = cardsOnDisk().everything();

describe.each(LANGUAGES.map((language) => [language.code, language] as const))(
  'the %s dictionary',
  (code, language: Dictionary) => {
    it.each(Object.keys(LISTS))('has a sentence for every %s of the engine', (table) => {
      const written = language[table as keyof Dictionary] as Readonly<Record<string, string>>;
      const missing = (LISTS[table] as readonly string[]).filter(
        (word) => written[word] === undefined || written[word] === '',
      );

      expect(missing, `${code} says nothing for ${table}: ${missing.join(', ')}`).toEqual([]);
    });

    it('has a noun — named, referred back to, and in the plural — for each of the four', () => {
      for (const key of NOUNS) {
        const noun = language.nouns[key];
        expect(noun?.says, `${code} has no noun for ${key}`).toBeTruthy();
        expect(noun?.again, `${code} cannot refer back to ${key}`).toBeTruthy();
        expect(noun?.many, `${code} has no plural for ${key}`).toBeTruthy();
        expect(GENDERS, `${code} gives ${key} a gender that is not one`).toContain(noun?.gender);
      }
    });

    it('names every card of the repository', () => {
      const unnamed = CARDS.filter((card) => language.cards[card.id] === undefined).map((card) => card.id);

      expect(unnamed, `${code} names none of: ${unnamed.join(', ')}`).toEqual([]);
    });

    it('gives every name a gender the language knows', () => {
      const wrong = Object.entries(language.cards)
        .filter(([, noun]) => !GENDERS.includes(noun.gender))
        .map(([id]) => id);

      expect(wrong).toEqual([]);
    });

    it('names no card the repository does not hold', () => {
      const ids = CARDS.map((card) => card.id);
      const ghosts = Object.keys(language.cards).filter((id) => !ids.includes(id));

      expect(ghosts, `${code} names cards that are gone: ${ghosts.join(', ')}`).toEqual([]);
    });
  },
);

describe('the list of languages', () => {
  it('holds French, and finds it by its code', () => {
    expect(languageCalled('fr')?.code).toBe('fr');
  });

  it('finds nothing for a language nobody wrote', () => {
    expect(languageCalled('ru')).toBeUndefined();
  });
});

/**
 * **Les noms français existent déjà dans les documents de conception**, à côté
 * de leur `id` — `**Onction** \`anointing\``. Les recopier à la main est
 * l'erreur à ne pas faire : ce test confronte les deux, sinon le jeu et les
 * documents diront deux noms différents sans que personne s'en aperçoive.
 */
/**
 * ⚠️ **Ce test ne vaut QUE pour le français.** Les documents de conception sont
 * écrits en français ; l'anglais, qui est pourtant la langue de base du jeu,
 * n'y est écrit nulle part. Ses noms sont posés dans `en.ts`, et `en.ts` est
 * leur seule source.
 */
describe('the French names, against the design documents', () => {
  const DOCS = join(import.meta.dirname, '../../../Docs');
  const NAMED = /\*\*([^*]+)\*\*\s*`([a-z0-9-]+)`/g;

  const inTheDocuments = (): Readonly<Record<string, string>> => {
    const files = [
      join(DOCS, 'cartes-communes.md'),
      ...readdirSync(join(DOCS, 'classes'))
        .filter((name) => name.endsWith('.md'))
        .map((name) => join(DOCS, 'classes', name)),
    ];
    const found: Record<string, string> = {};
    for (const file of files) {
      for (const [, name, id] of readFileSync(file, 'utf8').matchAll(NAMED)) {
        if (found[id as string] === undefined) found[id as string] = name as string;
      }
    }
    return found;
  };

  it('say the same thing, card for card', () => {
    const documents = inTheDocuments();
    const french = languageCalled('fr') as Dictionary;
    const differ = CARDS.filter((card) => documents[card.id] !== french.cards[card.id]?.says).map(
      (card) => `${card.id}: Docs says "${documents[card.id]}", the game says "${french.cards[card.id]?.says}"`,
    );

    expect(differ).toEqual([]);
  });
});
