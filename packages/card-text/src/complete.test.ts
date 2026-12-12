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
 * **The test that keeps the dictionary from rotting — the heart of the story.**
 *
 * For every word of every list of the engine, **each language** has a sentence.
 * An effect added to the engine breaks this test until someone has written what
 * it tells the player. Without it, the fifteenth card using a new effect would
 * show up with a hole in it, and nobody would see it.
 *
 * ⚠️ **And it names the language that is missing.** A half-translated language
 * is worse than a missing one: the screen would show a mix of the two without
 * saying anything.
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
 * **The French names already exist in the design documents**, next to their
 * `id` — `**Anointing** \`anointing\``. Copying them by hand is the mistake not
 * to make: this test confronts the two, otherwise the game and the documents
 * would state two different names without anyone noticing.
 */
/**
 * ⚠️ **This test holds ONLY for French.** The design documents are written in
 * French; English, which is nonetheless the game's base language, is written
 * nowhere in them. Its names are laid down in `en.ts`, and `en.ts` is their
 * only source.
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
