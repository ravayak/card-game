/**
 * **Le test qui tient la story 4.1.4, et il n'y en a qu'un qui compte** :
 *
 * > Une partie jouée aujourd'hui rejoue pareil après qu'on a corrigé une de ses
 * > cartes.
 *
 * Tout le reste de la story — un dossier par carte, un fichier par version, un
 * store, des références sur une partie gardée — n'existe que pour ça. Sans cette
 * assertion-là, tout peut être vert et la conception ne servir à rien.
 *
 * ⚠️ **Et son cas témoin**, sinon le test ment : une partie **neuve** sur la
 * même position doit, elle, prendre la v2.
 *
 * Chaque test travaille dans un dossier temporaire, par `CARD_SIMULATION`.
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type Card, type Rules } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import { CARDS, HOME_VARIABLE } from './home';
import { cardsOnDisk } from './card-store';
import { type Context, type SavedMatch, answer, cardsOfMatch } from './saved-match';

const RULES = defaultRules as Rules;
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'versions-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** Une carte posée dans le dossier détourné, à cette version. */
const write = (id: string, v: number, card: Card): void => {
  mkdirSync(join(home, CARDS, id), { recursive: true });
  writeFileSync(join(home, CARDS, id, `${v}.json`), `${JSON.stringify(card, null, 2)}\n`);
};

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
const A_TRAP = (cost: number): Card => ({
  id: 'my-trap',
  cost: { white: cost },
  spell: {
    choices: [{ what: 'square', must: ['empty', 'homeZone', 'hidesNothing', 'protectsNobody'] }],
    effects: [{ does: 'lay', where: 0, item: 'killer' }],
  },
});

const noFile = (): string => {
  throw new Error('no such file');
};

/** Une session, jouée sur un contexte qui lit le disque détourné pour ses cartes. */
const session = (lines: readonly string[][]): SavedMatch => {
  let saved: SavedMatch | undefined;
  for (const typed of lines) {
    const context: Context = {
      rules: RULES,
      store: cardsOnDisk(),
      inPlay: { cards: ['my-trap'] },
      readPosition: noFile,
      positions: [], shippedPositions: [],
      read: () => JSON.stringify(saved),
      now: 'a-match',
      seed: 2026,
    };
    const args = saved === undefined ? typed : [saved.id, ...typed];
    saved = answer(args, context).match ?? saved;
  }
  return saved as SavedMatch;
};

describe('a card corrected after a match was played', () => {
  it('does not change that match — it replays the version it wrote down', () => {
    write('my-trap', 1, A_TRAP(2));
    const played = session([['start-game', BARE], ['lower', 'deck', 'my-trap']]);

    // Ce que le fichier porte : un nom et un numéro, et rien du corps.
    expect(played.cards).toEqual([{ id: 'my-trap', v: 1 }]);

    // On corrige la carte : une v2, et la v1 ne bouge pas.
    write('my-trap', 2, A_TRAP(9));

    // ⚠️ **L'assertion qui tient toute la story** : la partie d'hier lit la v1.
    expect(cardsOfMatch(played, cardsOnDisk())[0]?.cost).toEqual({ white: 2 });
  });

  /** **Le cas témoin.** Sans lui, un store qui rendrait toujours la v1 passerait. */
  it('IS taken by a match begun after it, on the very same position', () => {
    write('my-trap', 1, A_TRAP(2));
    session([['start-game', BARE], ['lower', 'deck', 'my-trap']]);
    write('my-trap', 2, A_TRAP(9));

    const after = session([['start-game', BARE], ['lower', 'deck', 'my-trap']]);

    expect(after.cards).toEqual([{ id: 'my-trap', v: 2 }]);
    expect(cardsOfMatch(after, cardsOnDisk())[0]?.cost).toEqual({ white: 9 });
  });

  it('says so when the version a match named has been deleted', () => {
    write('my-trap', 1, A_TRAP(2));
    const played = session([['start-game', BARE], ['lower', 'deck', 'my-trap']]);
    rmSync(join(home, CARDS, 'my-trap', '1.json'));
    write('my-trap', 2, A_TRAP(9));

    expect(() => cardsOfMatch(played, cardsOnDisk())).toThrow('my-trap v1 is gone: a version is never deleted');
  });
});

describe('what a match writes down', () => {
  it('is empty while its decks are, and carries only what it uses after', () => {
    write('my-trap', 1, A_TRAP(2));

    expect(session([['start-game', BARE]]).cards).toEqual([]);
    expect(session([['start-game', BARE], ['lower', 'deck', 'my-trap']]).cards).toHaveLength(1);
  });

  /**
   * **Les pièces déjà sur le plateau sont des cartes aussi.** Un Chambellan
   * posé par la position a besoin de sa carte : sans elle le moteur n'a rien
   * où lire son pouvoir, et le plateau ne sait même pas le nommer.
   */
  it('holds the cards of the pieces the position puts down, deck or no deck', () => {
    write('my-trap', 1, A_TRAP(2));
    write('pikeman', 1, { id: 'pikeman', cost: { generic: 2 }, unit: { speed: 2 } });

    const saved = session([['start-game', `b2:pikeman@lower ${BARE}`]]);

    expect(saved.cards).toEqual([{ id: 'pikeman', v: 1 }]);
  });

  /** Un minion invoqué s'appelle `pikeman-2` : la carte est le radical. */
  it('undoes the number a summoned piece carries, and names the card once', () => {
    write('my-trap', 1, A_TRAP(2));
    write('pikeman', 1, { id: 'pikeman', cost: { generic: 2 }, unit: { speed: 2 } });

    const saved = session([['start-game', `b2:pikeman@lower c2:pikeman-2@lower ${BARE}`]]);

    expect(saved.cards).toEqual([{ id: 'pikeman', v: 1 }]);
  });

  /**
   * ⚠️ **La condition du rejeu, de bout en bout.** Une carte qui tire dans une
   * forme emporte **la liste** résolue au moment où la pioche est donnée. Le
   * catalogue grossit ensuite : la partie ne bouge pas.
   */
  it('freezes what a drawing card may draw, so a bigger catalogue changes nothing', () => {
    write('my-trap', 1, A_TRAP(2));
    // ⚠️ **Une classe qu'aucune carte du dépôt ne porte** : le store lit aussi
    // `packages/cards/`, donc une forme large attraperait les vraies cartes et
    // le test ne dirait plus rien de ce qu'il annonce.
    write('wolf', 1, { id: 'wolf', heroClass: 'thief', cost: { generic: 2 }, unit: { speed: 2 } });
    write('caller', 1, { id: 'caller', cost: { generic: 3 }, brings: { heroClass: 'thief' }, unit: { speed: 1 } });

    let saved: SavedMatch | undefined = undefined;
    const play = (lines: readonly string[][]): SavedMatch => {
      saved = undefined;
      for (const typed of lines) {
        const context: Context = {
          rules: RULES,
          store: cardsOnDisk(),
          inPlay: { cards: ['caller'] },
          readPosition: noFile,
          positions: [], shippedPositions: [],
          read: () => JSON.stringify(saved),
          now: 'a-match',
          seed: 2026,
        };
        const held: SavedMatch | undefined = saved;
        const args: readonly string[] = held === undefined ? typed : [held.id, ...typed];
        saved = answer(args, context).match ?? held;
      }
      return saved as unknown as SavedMatch;
    };

    const before = play([['start-game', BARE], ['lower', 'deck', 'caller']]);
    expect(before.cards.map((ref) => (ref as { id: string }).id)).toEqual(['caller', 'wolf']);

    // Une carte neuve entre dans la forme. ⚠️ **On relit la partie AU TRAVERS
    // du store**, sur le catalogue grossi — relire le tableau déjà rendu serait
    // une tautologie : un tableau JavaScript ne change pas parce qu'on a écrit
    // un fichier *(constat 7, relecture 4.1.4)*.
    write('cub', 1, { id: 'cub', heroClass: 'thief', cost: { generic: 1 }, unit: { speed: 2 } });
    expect(cardsOfMatch(before, cardsOnDisk()).map((card) => card.id)).toEqual(['caller', 'wolf']);

    // Et une partie neuve, elle, l'emporte — c'est le cas témoin.
    const after = play([['start-game', BARE], ['lower', 'deck', 'caller']]);
    expect(after.cards.map((ref) => (ref as { id: string }).id)).toEqual(['caller', 'cub', 'wolf']);
  });
});
