/**
 * **Le disque, lu et écrit** — story 4.1.1.
 *
 * Ce fichier est la seule chose qui touche aux fichiers de la simulation, donc
 * les deux commandes et la route web en dépendent toutes les trois. Chaque test
 * ici travaille dans un dossier temporaire, par `CARD_SIMULATION` : rien
 * n'atterrit dans le dépôt.
 */
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CARDS_IN_PLAY, HOME_VARIABLE, cardsInPlayAt } from './home';
import { CURSOR, type SavedMatch, answer } from './saved-match';
import { cardsOnDisk } from './card-store';
import {
  RULES,
  contextOnDisk,
  keepCursor,
  cursorAt,
  replayingOnDisk,
} from './on-disk';

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'on-disk-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** Une partie gardée, la plus petite qui soit. */
const saveOne = (id: string): SavedMatch => {
  // `cards: []` et `rules` ne sont pas décoratifs : `checkedLog` les exige
  // tous les deux, donc sans eux cette partie n'est pas une partie et tout ce
  // qui lit son journal — le rejeu, son état — répond « rien ». Attrapé par
  // le test de `standingOnDisk`, les deux fois : `cards` à la 4.1.4, `rules`
  // à la 4.2, où retirer cette clé a fait échouer deux tests de ce fichier.
  // ⚠️ **Elle n'écrit plus rien** *(4.3)* : une partie est une ligne de la
  // base. Ce qu'on en fait ici, c'est la donner au contexte.
  return { id, position: BARE, opening: 'lower', rules: RULES, decks: { lower: [], upper: [] }, cards: [], played: [], seed: 1 } as unknown as SavedMatch;
};

/**
 * ### ⚠️ **Quatre sections sont parties avec les fichiers** *(4.3)*
 *
 * « a match kept on the disk », « erasing a match from the disk », « what the
 * disk says of the matches and the replay » et « the reference matches of the
 * repository » éprouvaient des fonctions qui écrivaient et lisaient les
 * parties sur le disque. **Les parties vivent en base**, et ces fonctions
 * n'existent plus.
 *
 * Ce qu'elles prouvaient est éprouvé là où ça vit maintenant :
 * `match-store-db.test.ts` et `seed.test.ts`, contre la vraie base.
 */

describe('the settings and the cards a simulation plays with', () => {
  it('are the PRD’s numbers and every card of the packages', () => {
    // Pas de recalcul : des faits qu'on lit. 10 est le plafond du PRD §6.3.
    expect(RULES.crystalCap).toBe(10);
    // ⚠️ **`theCards()` est parti** *(4.4)* : plus rien ne lit `packages/cards/`
    // à l'exécution, les cartes viennent de la base. Ce test lit donc le
    // disque en le nommant, parce que c'est le disque qu'il juge.
    const held = cardsOnDisk().everything();
    expect(held.map((card) => card.id)).toContain('archer');
    expect(held.map((card) => card.id)).toContain('bolt');
    // Aucun identifiant deux fois : un dossier par carte, donc un id par carte.
    expect(new Set(held.map((card) => card.id)).size).toBe(held.length);
  });
});

/**
 * ⚠️ **`nameForNow` est parti avec les fichiers** *(4.3)*. Le nom daté était
 * le nom du dossier d'une partie ; une partie neuve porte maintenant un
 * `uuid` de version 7, fabriqué par `newMatchId()` — éprouvé dans
 * `packages/match-log`.
 */

describe('the context a line is answered with', () => {
  it('reads the cards of the diverted folder, and nothing else', () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare'] })}\n`);
    saveOne('a-match');

    const context = contextOnDisk('a-name', 7, cardsOnDisk());

    expect(context.now).toBe('a-name');
    expect(context.seed).toBe(7);
    expect(context.inPlay).toEqual({ cards: ['snare'] });
    // ⚠️ **Deux choses que l'appelant pose** *(4.3)* : un début de partie et
    // la partie nommée viennent de la base, chargés avant `answer()`. Ce que
    // le contexte met là casse, pour qu'on sache tout de suite qu'on les a
    // oubliés.
    expect(() => context.readPosition('here')).toThrow('handed in by the caller');
    expect(() => context.read('a-match')).toThrow('handed in by the caller');
  });

  it('answers a real line, end to end', () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: [] })}\n`);

    const begun = answer(['start-game', BARE], contextOnDisk('a-match', 1, cardsOnDisk()));
    expect(begun.match?.id).toBe('a-match');

    // ⚠️ **La partie revient par le CONTEXTE**, pas par le disque *(4.3)* :
    // c'est le point d'entrée qui la charge, depuis la base, et la donne.
    const held = JSON.stringify(begun.match);
    const played = answer(['a-match', 'lower', 'consecrate:white'], {
      ...contextOnDisk('ignored', 1, cardsOnDisk()),
      read: () => held,
    });
    expect(played.match?.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
  });
});

describe('a replay on the disk', () => {
  it('shows no cursor before the first one, and the one written after', () => {
    saveOne('a-match');
    expect(replayingOnDisk(cardsOnDisk()).cursor).toBeUndefined();

    keepCursor('a-match', 2);

    expect(replayingOnDisk(cardsOnDisk()).cursor).toEqual({ id: 'a-match', at: 2 });
    // La partie, elle, est posée par l'appelant depuis la base (4.3).
    expect(() => replayingOnDisk(cardsOnDisk()).read('a-match')).toThrow('handed in by the caller');
    expect(replayingOnDisk(cardsOnDisk()).rules.crystalCap).toBe(10);
  });

  /**
   * **Un rejeu à la fois, et plus rien à effacer** (4.1.7).
   *
   * ⚠️ **Et il ne va plus dans le dossier de la partie** — il n'y a plus de
   * dossier du tout *(4.3, 4.3.1)*. À la 4.1.7, celui d'une partie livrée avec
   * le jeu était dans git, donc un signet dedans salissait `git status` à
   * chaque `replay --from` : c'est la raison du déménagement, et le signet
   * unique à la racine reste la forme la plus simple.
   */
  it('is one file at the root, which the next cursor writes over', () => {
    saveOne('one');
    saveOne('two');
    keepCursor('one', 1);
    expect(existsSync(join(home, CURSOR))).toBe(true);

    keepCursor('two', 3);

    expect(replayingOnDisk(cardsOnDisk()).cursor).toEqual({ id: 'two', at: 3 });
  });

});

// --------------------------------------------------------------- story 4.1.3

describe('the replay cursor, against git itself', () => {
  it('is ignored by git where the package writes it, with no detour', () => {
    delete process.env[HOME_VARIABLE];
    const where = cursorAt();

    const asked = spawnSync('git', ['check-ignore', where], { cwd: process.cwd(), encoding: 'utf8' });

    expect(asked.status, `git does not ignore ${where} — git status goes dirty at every replay`).toBe(0);
  });

  /**
   * **Le cas témoin.** Sans lui, le test ci-dessus passerait aussi avec un
   * `.gitignore` qui ignore le dépôt entier : il faut qu'un fichier voisin,
   * lui, ne soit PAS ignoré.
   */
  it('and the committed list of cards beside it is NOT ignored', () => {
    delete process.env[HOME_VARIABLE];
    // ⚠️ **C'était le dossier d'une partie livrée jusqu'à la 4.3.1** ; il
    // n'existe plus, les parties livrées étant écrites dans le fichier de
    // seed. La liste des cartes est la seule donnée commitée du paquet, donc
    // c'est elle qui sert de témoin.
    const committed = cardsInPlayAt();

    const asked = spawnSync('git', ['check-ignore', committed], { cwd: process.cwd(), encoding: 'utf8' });

    expect(asked.status, `${committed} is ignored by git — it would never be committed`).toBe(1);
  });
});
